# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools==4.69.1", "brotli==1.2.1"]
# ///
"""Refresh the vendored Google Fonts snapshot. Run with uv run tools/fonts/update.py.

The CSS API negotiates by user agent and can change releases over time. Review
changes to the resulting source lock, licenses and notices before committing.
Neither the site nor normal package builds run this networked maintainer tool.
"""

from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen

from fontTools.ttLib import TTFont


ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "packages/fonts"
REV = "ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36")
FAMILIES = {
    "Roboto": "100..900",
    "Roboto Condensed": "100..900",
    "Roboto Slab": "100..900",
    "Roboto Mono": "100..700",
    "Open Sans": "300..800",
    "Lato": "100;300;400;700;900",
    "Source Sans 3": "200..900",
    "Noto Sans": "100..900",
    "Noto Sans Arabic": "100..900",
    "Special Elite": "400",
    "Alexandria": "100..900",
    "Tajawal": "200;300;400;500;700;800;900",
}


def download(url):
    with urlopen(Request(url, headers={"User-Agent": UA}), timeout=45) as response:
        return response.read()


def field(metadata, key):
    return json.loads(re.search(rf'^ *{key}: (".*")', metadata, re.M)[1]).strip()


def read_font(data, name, weights, subset):
    """Read, never resave, the binary. The cmap and axes verify the API response."""
    font = TTFont(BytesIO(data))
    family = font["name"].getBestFamilyName()
    # A few faces use style-specific internal names in the Google CDN subset.
    internal_names = {
        ("Lato", 100): "Lato Hairline",
        ("Lato", 300): "Lato Light",
        ("Lato", 900): "Lato Black",
        ("Source Sans 3", 200): "Source Sans 3 ExtraLight",
        ("Tajawal", 200): "Tajawal ExtraLight",
        ("Tajawal", 300): "Tajawal Light",
        ("Tajawal", 500): "Tajawal Medium",
        ("Tajawal", 800): "Tajawal ExtraBold",
        ("Tajawal", 900): "Tajawal Black",
    }
    if font.flavor != "woff2" or family != internal_names.get((name, weights[0]), name):
        raise ValueError(f"{name}: unexpected face {family} ({font.flavor})")
    if len(weights) == 1:
        actual = [font["OS/2"].usWeightClass]
    else:
        axis = next(a for a in font["fvar"].axes if a.axisTag == "wght")
        actual = [axis.minValue, axis.maxValue]
    # The CDN's CSS maps the legacy OS/2 values 250 and 275 to 100 and 200.
    expected = {"Lato Hairline": [250], "Tajawal ExtraLight": [275]}.get(family, weights)
    if actual != expected:
        raise ValueError(f"{name}: expected {expected}, received {actual}")
    cmap = font.getBestCmap()
    sample = {"latin": "Mono UI 0123", "arabic": "العربية", "greek": "Αθήνα",
              "cyrillic": "Ж", "hebrew": "שלום", "devanagari": "हिन्दी"}
    if not cmap or not all(ord(c) in cmap for c in sample.get(subset, "")):
        raise ValueError(f"{name}: missing {subset} glyphs")
    copyright_text = " ".join(font["name"].getDebugName(0).split())
    version = font["name"].getDebugName(5).split(";")[0].removeprefix("Version ")
    return copyright_text, version


def acquire(name):
    slug = name.lower().replace(" ", "-")
    apache = name in ("Roboto Slab", "Special Elite")
    path = ("apache/" if apache else "ofl/") + slug.replace("-", "")
    repo = f"https://raw.githubusercontent.com/google/fonts/{REV}/{path}"
    metadata = download(f"{repo}/METADATA.pb").decode()
    if field(metadata, "name") != name or field(metadata, "license") != ("APACHE2" if apache else "OFL"):
        raise ValueError(f"{name}: review metadata and license")
    license_file = "LICENSE.txt" if apache else "OFL.txt"
    license_id = "Apache-2.0" if apache else "OFL-1.1"
    locked = {}
    files = {}

    def record(filename, url):
        data = download(url)
        files[filename] = data
        locked[filename] = {"url": url, "sha256": sha256(data).hexdigest()}
        return data

    license_text = record(license_file, f"{repo}/{license_file}").decode()
    if ("Version 2.0, January 2004" if apache else "SIL OPEN FONT LICENSE Version 1.1") not in license_text:
        raise ValueError(f"{name}: unexpected license")
    if name == "Lato":
        record("FONTLOG.txt", f"{repo}/FONTLOG.txt")

    request = FAMILIES[name]
    variable = ".." in request
    if variable:
        start, end = map(int, request.split(".."))
        weights = list(range(start, end + 1, 100))
    else:
        weights = list(map(int, request.split(";")))
    query = f"https://fonts.googleapis.com/css2?family={name.replace(' ', '+')}:wght@{request}&display=swap"
    css = download(query).decode()
    subsets = []
    credits = set()
    releases = set()
    faces = re.findall(r"/\* ([a-z-]+) \*/\s*@font-face\s*\{([^}]+)\}", css)
    if not faces or len(faces) != css.count("@font-face"):
        raise ValueError(f"{name}: CSS API response missing subsets")
    for subset, rules in faces:
        weight = re.search(r"font-weight: ([\d ]+);", rules)[1]
        url = re.search(r"url\((https://fonts\.gstatic\.com/s/[^)]+\.woff2)\)", rules)[1]
        releases.add(url.split("/")[-2])
        filename = f"{subset}.woff2" if variable else f"{subset}-{weight}.woff2"
        if filename in files:
            raise ValueError(f"Duplicate file {slug}/{filename}")
        binary = record(filename, url)
        credits.add(read_font(binary, name, list(map(int, weight.split())), subset))
        if subset not in subsets:
            subsets.append(subset)
        css = css.replace(url, f"./{filename}")
    (attribution, version), = credits
    release, = releases
    source = f"https://github.com/google/fonts/tree/{REV}/{path}"
    header = f"/*! {name} {version} | {attribution} | {license_id} (see {license_file}) */\n"
    files["index.css"] = (header + css).encode()
    entry = dict(slug=slug, name=name, weights=weights, variable=variable, subsets=subsets,
                 designer=field(metadata, "designer"), attribution=attribution, version=version,
                 license=license_id, licenseFile=license_file, source=source)
    lock = dict(css=query, release=release, files=locked)
    return entry, lock, files


def write_json(path, value):
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=5) as pool:
        results = list(pool.map(acquire, FAMILIES))
    # Do not update any files until every network request and font check has succeeded.
    for entry, _, files in results:
        directory = DEST / entry["slug"]
        directory.mkdir(parents=True, exist_ok=True)
        for filename, data in files.items():
            (directory / filename).write_bytes(data)
    write_json(DEST / "catalog.json", [entry for entry, _, _ in results])
    write_json(DEST / "sources.json", {entry["slug"]: lock for entry, lock, _ in results})
