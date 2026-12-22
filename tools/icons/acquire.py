# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools==4.69.1", "brotli==1.2.1"]
# ///
"""Refresh locked icon inputs. Only maintainers need uv and network access.

Run uv run tools/icons/acquire.py from a clean checkout. Before updating pins
review the upstream licenses, catalogs and advisories. Neither npm builds nor
library consumers run this script.
"""

from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
import tarfile
from urllib.request import urlopen

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont


OUT = Path(__file__).resolve().parents[2] / "packages/icons"
REV = "10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7"
RAW = "https://raw.githubusercontent.com/google/material-design-icons/" + REV
API = "https://api.github.com/repos/google/material-design-icons/git/trees/"
TREE = "7162535d3a7d67d25490e5e19a52c1e402ec9d2b"
LOCK = {
    "material": ("https://fonts.gstatic.com/s/materialicons/v145/flUhRq6tzZclQEJ-Vdg-IuiaDsNc.woff2",
                 "8265f64786397d6b832d1ca0aafdf149ad84e72759fffa9f7272e91a0fb015d1"),
    "names": (RAW + "/font/MaterialIcons-Regular.codepoints",
              "530f25bf7b2d71c8e1da9476d53f9a9bb6b7e187bff69bb7128bb679b8194894"),
    "license": (RAW + "/LICENSE",
                "58d1e17ffe5109a7ae296caafcadfdbe6a7d176f0bc4ab01e12a689b0499d8bd"),
    "blueprint": ("https://registry.npmjs.org/@blueprintjs/icons/-/icons-6.17.0.tgz",
                  "0ddaf8e82def9ca0c7bf9441eb2527bf56e902c360a70707a46a8dbc04a2995f"),
    "glyphicons": ("https://registry.npmjs.org/bootstrap/-/bootstrap-3.4.1.tgz",
                   "990c17dbc1560f3262b6a5404c6ed01ff5a58487b8f553663a284c37fb8ec5cc")
}


def download(url):
    with urlopen(url, timeout=60) as response:
        return response.read()


def locked(key):
    url, digest = LOCK[key]
    data = download(url)
    if sha256(data).hexdigest() != digest:
        raise ValueError(f"Checksum mismatch for {key}")
    return data


def encode(value, pretty=False):
    opts = {"indent": 2} if pretty else {"separators": (",", ":")}
    return (json.dumps(value, ensure_ascii=False, **opts) + "\n").encode()


def collection(binary, license_file, rows, paths=None):
    cmap = TTFont(BytesIO(binary)).getBestCmap()
    if len(set(row[0] for row in rows)) != len(rows):
        raise ValueError("Duplicate icon name")
    for name, code, *_ in rows:
        if code not in cmap or not re.fullmatch("[a-z0-9_-]+", name):
            raise ValueError(f"Invalid icon {name} or missing codepoint {code}")
    files = {"icons.woff2": binary, "LICENSE.txt": license_file, "names.json": encode(sorted(rows))}
    if paths is not None:
        files["paths.json"] = encode(dict(sorted(paths.items())))
    return files


def material():
    binary = locked("material")
    font = TTFont(BytesIO(binary))
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()
    height = font["head"].unitsPerEm
    if height != 512 or font["name"].getDebugName(1) != "Material Icons":
        raise ValueError("Expected classic Material Icons 512-unit glyphs")

    # Cache the source directory list to avoid consuming 19 API requests for
    # every refresh. Each key is a directory in Google's src tree at TREE
    # and each array contains its child folder names from GitHub's tree API.
    group_data = json.loads(Path(__file__).with_name("categories.json").read_text())
    categories = {name: group for group, names in group_data.items() for name in names}

    # The official map lists "flourescent" twice. As in repeated CSS
    # declarations the last mapping wins. Keep every distinct identifier.
    names = {k: int(v, 16) for k, v in (ln.split() for ln in locked("names").decode().splitlines())}
    aliases = {v: categories[k] for k, v in names.items() if k in categories}
    paths, rows = {}, []
    for name, code in names.items():
        group = categories.get(name, aliases.get(code, "other"))
        rows.append([name, code, group])
        # Font coordinates start at the bottom. Flip the vertical axis only.
        pen = SVGPathPen(glyphs)
        glyphs[cmap[code]].draw(TransformPen(pen, (1, 0, 0, -1, 0, height)))
        paths[name] = [pen.getCommands()]
    return collection(binary, locked("license"), rows, paths)


def blueprint():
    rows, paths = [], {}
    with tarfile.open(fileobj=BytesIO(locked("blueprint"))) as archive:
        def read(name):
            return archive.extractfile("package/" + name).read()
        for item in json.loads(read("icons.json")):
            name = item["iconName"]
            rows.append([name, item["codepoint"], item["group"], item["tags"]])
            if name == "blank":  # Intentional spacing placeholder, no drawing.
                continue
            # Read only the literal JSON array. Never execute package JS.
            source = read("lib/esm/generated/16px/paths/" + name + ".js").decode()
            paths[name] = json.loads(source.splitlines()[0].removeprefix("export default ").rstrip(";"))
        return collection(read("lib/css/blueprint-icons-16.woff2"), read("LICENSE"), rows, paths)


def glyph_group(name):
    # Bootstrap publishes the mappings without categories.
    groups = {
        "navigation": "arrow|triangle|menu|chevron|hand|home|level-up|move|road|expand|collapse|resize",
        "media": "film|play|pause|picture|video|camera|fast|step|volume|music|stop|forward|backward|record|hd-|sd-|sound|subtitles|headphones|eject|cd",
        "editor": "text|bold|font|italic|list|align|header|paste|copy|object|indent|pencil|edit|erase|scissors|superscript|subscript",
        "file": "folder|file|download|upload|save|open|floppy|import|export|hdd|cloud|compressed",
        "communication": "phone|envelope|comment|inbox|send|share|bullhorn|user|earphone|retweet",
        "commerce": "currency|cart|shopping|eur|piggy-bank|gift|credit|barcode|usd|gbp|tag|yen|jpy|ruble|rub|bitcoin|btc|xbt",
        "interface": "ok|remove|warning|info|plus|minus|question|alert|check|unchecked|sort|search|cog|filter|zoom|lock",
    }
    return next((group for group, pattern in groups.items() if re.match(pattern, name)), "miscellaneous")


def glyphicons():
    with tarfile.open(fileobj=BytesIO(locked("glyphicons"))) as archive:
        def read(name):
            return archive.extractfile("package/" + name).read()
        less = read("less/glyphicons.less").decode()
        icons = dict(re.findall(r'\.glyphicon-([a-z0-9-]+)\s*\{.*?\\([0-9a-fA-F]+)', less))
        icons["euro"] = icons["eur"]
        if set(icons) != set(re.findall(r"\.glyphicon-([a-z0-9-]+)", less)):
            raise ValueError("Unmapped Halflings icon")
        rows = [[k, int(v, 16), glyph_group(k)] for k, v in icons.items()]
        return collection(read("fonts/glyphicons-halflings-regular.woff2"), read("LICENSE"), rows)


if __name__ == "__main__":
    collections = {"material": material(), "blueprint": blueprint(), "glyphicons": glyphicons()}
    digests = {}
    for slug, files in collections.items():
        (OUT / slug).mkdir(parents=True, exist_ok=True)
        for fname, data in files.items():
            (OUT / slug / fname).write_bytes(data)
            digests[slug + "/" + fname] = sha256(data).hexdigest()
        print(slug, len(json.loads(files["names.json"])), "names")
    sources = {key: {"url": url, "sha256": digest} for key, (url, digest) in LOCK.items()}
    (OUT / "sources.json").write_bytes(encode({
        "inputs": sources, "materialGroups": API + TREE, "sha256": digests
    }, pretty=True))
