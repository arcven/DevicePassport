# Contributing

Use Node.js 24. Install with npm ci, install Playwright Chromium and run npm run check. Open a focused pull request with the reason for the change, test evidence and any remaining hardware or browser limitations.

Keep probes local and permission-gated. Stop streams and animation loops on cleanup. Keep simulated readings in tests only. Avoid device identifiers in reports, logs, examples and screenshots. Treat every imported field as untrusted.

If a test method changes, bump its version. For format changes, document compatibility in the specification, regenerate the schema and examples with npm run spec and add a round-trip test. Record real manual tests separately from mocked tests. See the [matrix](docs/COMPATIBILITY.md).
