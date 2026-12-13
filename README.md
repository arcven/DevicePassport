# DevicePassport

**Know the device. Trust the evidence.**

Run a guided inspection of a used laptop, desktop, smartphone, tablet, monitor or game controller. Share a portable condition report and repeat the same checks as a buyer.

[Open the app](https://arcven.github.io/DevicePassport/) · [Open specification](specification/README.md) · [JSON Schema](specification/passport.schema.json) · [Fictional example](specification/laptop.json)

![Keyboard inspection in DevicePassport](public/keyboard-preview.png)

## Try it

1. Choose **Inspect my device**, select a category and start. Manufacturer and model are optional. Omit serial numbers, contact details and other identifying information.
2. Open individual checks. Interact with the test, choose a finding, add observations and save. Choose Unsupported when an API is missing or Skip check to leave a component untested. Completed checks and saved drafts remain in this browser.
3. Under Laptop, use **Battery report** or **Storage report** for local imports. See the [format guide](docs/IMPORTS.md).
4. Generate a passport. Choose **Report card** to preview and download a picture, or **Review & export** for JSON, PDF and QR options.
5. On the buyer’s browser, use **Open a passport** to read the JSON, then **Reinspect device**. Repeat checks and generate a second report to compare. You can also compare two existing JSON files. A QR summary alone does not contain test details.
6. Use **History** to resume, delete individual entries or clear everything. A reinspection draft contains a copy of its reference report. Clear all history to remove every local copy.

## Picture reports

Open a saved passport from **History** or import a JSON file. Choose **Report card** and review the picture. You can hide the device name, selected numeric readings or QR summary. Free-text observations, repair notes, raw diagnostic files and key lists are excluded. The report ID and a shortened checksum remain visible.

Use **Download PNG** to save the 1,620-pixel-wide card. Its height adapts to the checklist. Where supported, use **Copy picture** or **Share picture**. Rendering happens in this browser. Sharing opens the system share sheet only when you request it.

**Open a passport** can read the QR summary in an original PNG card or standalone QR image up to 6 MiB, 4,096 pixels per side and 8 megapixels. The code carries counts and a digest. It cannot verify the surrounding image or supply detailed evidence. Keep the JSON file for comparisons. A card without a QR is a view-only picture.

## Development

Use Node.js 24 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Use the localhost URL printed by Vite. Hardware access requires localhost or HTTPS. For production output run

```sh
npm run build
npm run preview
```

Build output is in `dist/`. The production service worker caches only the static app. Open once online, then use the browser’s install option if available. Close all tabs for an existing installation to let an updated worker take over. Do not open the HTML directly from disk.

### Validation

```sh
npx playwright install chromium
npm run check
```

The suite runs ESLint, TypeScript, Vitest, the production build and Playwright. On Windows the default local browser is installed Google Chrome if found. CI uses Playwright Chromium. See the [manual testing matrix](docs/COMPATIBILITY.md). Regenerate the schema, examples and static copies with `npm run spec` after editing the format. Use `node scripts/licenses.mjs` after dependency changes.

## Evidence and trust

Browser observations, manual confirmations and imported files have different limits. A user chooses each verdict. No universal score is calculated. A missing API cannot establish failure. A passed browser check does not prove every part is healthy. A self-contained SHA-256 digest detects accidental changes. Anyone can recompute it. Check an independently trusted reference before relying on a digest. A matching report cannot establish device identity, ownership or authenticity.

All inspection logic runs locally. No accounts, analytics, uploads, background monitoring or external runtime services are needed. The static host receives standard page requests. Reports include manual input. Review it before sharing. IndexedDB is local to this browser profile and origin. It is neither encrypted application storage nor a backup.

## Structure

- `src/diagnostics` contains active browser probes and event visualizations. `src/parsers` extracts supported diagnostic readings.
- `src/reports` holds the device plans, Zod definitions, canonical serialization, SHA-256, QR payloads and comparison functions.
- `src/storage` and `src/hooks` manage IndexedDB and local history. `src/pages`, `src/components` and `src/styles` render the interface.
- `specification` is the portable format. `tests` uses test-only hardware doubles.
- `scripts/offline.mjs` hashes the Vite build and creates a scope-specific static asset cache.

## Publishing a fork

Create an empty public GitHub repository. Push this checkout to its main branch, then open Settings → Pages and set Source to GitHub Actions. Open Actions → Validate and deploy → Run workflow on main. The pipeline checks generated files and runs the suite before uploading only `dist` and deploying it to Pages. Find the actual site link in the deployment job. Relative asset paths and hash routes support both domain roots and project subpaths. See [GitHub’s Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Credits and license

MIT for the application and specification. See [third-party notices](public/THIRD-PARTY-NOTICES.txt) and [acknowledgments](docs/ACKNOWLEDGMENTS.md). See [status](STATUS.md), [security](SECURITY.md) and [contributing](CONTRIBUTING.md).
