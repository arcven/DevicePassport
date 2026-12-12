# DevicePassport Open Specification 1.0

A passport is UTF-8 JSON of at most 1,048,576 bytes. Validate against [passport.schema.json](passport.schema.json) (JSON Schema 2020-12) and the rules below. Conforming readers reject malformed submissions, unknown versions, extra fields and checksum mismatches. Readers must render all text as plain text. Producers must use unique object keys. Use finite IEEE-754 binary64 numbers, Unicode strings, UTC ISO 8601 times, and a random version 4 UUID per generated report. The ID refers only to this report.

## Device plans

Use the exact category strings and one unique result for every listed ID. Order is conventional and significant to the checksum. Missing measurements use an empty array. Use a unique measurement name per check, numeric values where possible and an empty unit for unitless values.

| device.category | tests[].id |
| --- | --- |
| Laptop | display, keyboard, pointer, touch, camera, microphone, speakers, system, battery, capacity, storage, physical |
| Desktop computer | display, keyboard, pointer, camera, microphone, speakers, system, storage, physical |
| Smartphone, Tablet (two separate categories) | display, touch, camera, microphone, speakers, system, battery, physical |
| Monitor | display, speakers, physical |
| Gaming controller | gamepad, physical |

Device manufacturer and model are optional claims. Never include contact details, serials, IMEIs, media, input sequences or raw diagnostic files. Use repairNotes for optional repair history. sample may only be true when present. Treat examples as fictional.

## Results

Record each test's version, timestamp, method, limitations, measurements, notes, source and result. Source describes the primary evidence or intended method for an unperformed test. Browser observed means an API reading or event, Manually confirmed means human observation, Imported diagnostic report means user-supplied measurements. The inspector chooses the verdict. A nonmanual Passed finding must contain observations. Unsupported means unavailable. Not tested includes skipped checks and uses the report timestamp if never started.

Completed coverage counts Passed, Potential issue and Failed over all planned checks. Keep Unsupported and Not tested separate. No aggregate health score. Compare by ID, measurement name and unit. Flag source, method, version and limitation changes before interpreting deltas.

## Integrity

Remove only the top-level checksum. Serialize the rest recursively, sorting object keys lexicographically by UTF-16 code units. Emit JSON.stringify string and finite-number representations (including zero for negative zero), literal true, false and null, no optional whitespace, no Unicode normalization. Keep array order. UTF-8 encode without BOM. SHA-256 the result and put 64 lowercase hexadecimal digits in checksum. Both examples are reference vectors.

Anyone can edit and rehash a file. A match only checks consistency unless a trusted digest is obtained independently. Neither a match nor a comparison proves identity, authenticity, ownership or condition.

## QR summary

Encode a JSON object of at most 480 UTF-8 bytes. Required fields are format ("DP1"), id (report UUID), category, date (inspectedAt), counts (five nonnegative integers in Passed, Potential issue, Failed, Unsupported, Not tested order, summing to plan length), sha256 (full passport checksum) and sample (boolean). No other fields. The summary is unverified. Transfer the full JSON separately for validation or comparison.

## Implementations

See the [laptop](laptop.json) and [controller](controller.json) examples. A 1.0 reader must reject a newer schema until it explicitly supports it. Test version changes do not change the wire schema.
