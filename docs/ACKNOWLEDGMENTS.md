# Acknowledgments and license review

Hardware tests, keyboard maps, display patterns, Gamepad API plots and used-device condition reports have established precedents. Related work includes [CheckMyDevice](https://github.com/yuan05-afk/CheckMyDevice) for local browser checks, [Laptop Inspector](https://github.com/shasan731/laptopinspector) for evidence-oriented Windows inspections, [LaptopChecker](https://github.com/h4mmad07/LaptopChecker) for used-laptop workflows and [JoyCheck](https://github.com/Joycheck) for gamepad visualization. These are independent projects. No code or assets were incorporated from them. No affiliation or endorsement is implied.

## Runtime packages

The lockfile’s runtime dependencies and distributed notices were reviewed for this release. React, React DOM, scheduler, QRCode and Zod use MIT terms. Lucide React includes ISC terms and the Feather license. Inter and IBM Plex Mono are bundled through Fontsource under SIL OFL 1.1. Runtime transitive packages are covered by MIT or ISC licenses. The [distributed notices](../public/THIRD-PARTY-NOTICES.txt) include full texts from installed runtime packages, including packages only used by command-line entry points. The build and test toolchain is separate from the deployed site.

The optional PNG reader uses jsQR 1.4.0 under Apache License 2.0. Its license is included in the distributed notices. The module loads locally when a PNG is opened.

Update notices when the dependency graph changes. Check that any new license allows static redistribution before release.
