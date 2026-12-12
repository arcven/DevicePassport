# Security and privacy

For a suspected vulnerability, use the repository’s private vulnerability reporting option if available. Otherwise contact a maintainer privately before disclosing details. Do not upload real reports, serial numbers, recordings or private data to a public issue.

The application accepts untrusted local files. Preserve file limits, strict passport validation, locally bundled assets, plain-text rendering and the production content security policy. The development server relaxes the HTML policy for hot reload and is intended for local use only. Serve production builds over HTTPS.

IndexedDB is browser-profile storage. A shared profile or another application on the same origin may access it. Prefer a dedicated origin for sensitive deployments. Clear all history after use on a borrowed device. Deleting one report may leave a reference inside a reinspection draft. Downloads, browser backups and print files must be managed separately.

A checksum does not certify origin or accuracy. An attacker can alter the data and generate a matching checksum. Avoid relying on an untrusted summary alone.
