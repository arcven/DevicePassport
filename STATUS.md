# DevicePassport 1.1.0 status

## Implemented

- Six inspection plans, thirteen check types, category-specific condition prompts, repeat and skip controls, local drafts and history.
- Display patterns and frame intervals, keyboard, pointer, touch, camera, microphone, speakers, controller, browser system information and battery status. Local Windows battery and smartctl report import.
- Open 1.0 specification, strict schema validation, canonical SHA-256, example files and portability tests.
- Privacy review, PNG report cards, JSON and QR exports, print styling, buyer reinspection and side-by-side comparison.
- Local QR decoding from PNG cards, optional native image sharing and copying, per-check guidance and a shortcut to the next unanswered check.
- Responsive light and dark themes, offline production cache, PWA manifest and GitHub Pages workflow.

## Validation

Run `npm run check` for linting, type checking, unit tests, production build and end-to-end browser checks. The [Actions log](https://github.com/arcven/DevicePassport/actions) records results for each push. The app has been visually reviewed at desktop and phone viewport sizes in Chrome. Tests simulate peripheral data and interaction. They do not establish the condition of physical devices.

## Remaining work and limitations

- Run the [physical browser matrix](docs/COMPATIBILITY.md), including actual permission prompts, audio routing, multi-touch and installed-app behavior.
- The Windows parser reads English labels and the first listed battery. The storage reader supports selected smartctl JSON fields. Browser APIs and permission policies vary.
- Keyboard diagrams use common Latin key layouts and physical codes. OS keys and shortcuts may be unavailable. Gamepad views use the first connected pad, up to 12 axes and 32 displayed buttons. Nonstandard mappings need manual interpretation.
- Reports are unsigned. No physical identity check or universal health score is provided. A PNG with a QR code supplies a summary. Keep JSON for independent review. Sharing and clipboard access depend on the browser.
- Current tests are saved on Save result, Save & continue or Skip check. A draft is local to the current browser profile. If storage is disabled, export before closing.
