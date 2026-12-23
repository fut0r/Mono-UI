# Contributing to Mono UI

Use Node 24 and a current npm CLI. Install dependencies with `npm ci`, then run `npx playwright install chromium firefox webkit`. Run `npm test` before sending changes.

## Components

Keep the runtime dependency-free and safe to import on a server. Add namespaced styles under packages/core/src/ui. Prefer native behavior, visible focus and accessible names. Define selectors and controller exports together, and include keyboard, disposal and repeated initialization tests. Keep the catalog’s example and both language versions in sync. Check all five themes, compact density, Arabic direction, long content and reduced motion.

## Formatting and quality

Use `npm ci` with Node 24. Run `npm run format` for a mechanical formatting pass before reviewing the diff. Keep functional changes separate where possible. Run `npm run format:check` and `npm run lint` before integration. The CI test command enforces both, then builds, verifies the package and runs browser checks. Keep vendored, generated and lock files out of formatting changes.

## Visual changes

Use semantic tokens and the 4px and 8px spacing grid. Compare screenshots at all documented widths. Review the actual changed pixels before changing the Windows Chromium reference images. Explain why each changed view is intentional. Preserve third-party licenses and record the original source of each new asset.

## API and release

Namespaced CSS classes and properties, data attributes, events, module exports and package paths comprise the supported public API. Breaking changes following 1.0 require a new major version. Experimental APIs may change earlier. For a release, synchronize both package versions and the lockfile, update the changelog, run a clean build and test the generated tarball. Confirm registry ownership, provenance and the hosted download links before tagging a stable version.
