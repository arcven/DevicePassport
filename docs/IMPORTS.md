# Local diagnostic imports

Both parsers accept files up to 4 MiB. They read plain text in memory. UTF-8 and UTF-16LE with BOM are supported. No HTML is mounted, no embedded scripts run and no file is uploaded. Only selected measurements go into the report. The source files may contain private information. Keep them local.

## Windows battery report

On the inspected Windows laptop, open Command Prompt and run

```cmd
powercfg /batteryreport
```

Select the HTML file at the path printed by Windows. Open the Laptop → Battery report check and choose the file. The English table labels DESIGN CAPACITY and FULL CHARGE CAPACITY must each have a positive whole-number first value in mWh. The reader accepts comma or space thousands separators. It uses the first battery column only. It rejects missing values, different units and ambiguous numbers. The ratio is 100 × full-charge capacity / design capacity, rounded to one decimal place. Estimates can exceed 100%. The live Battery status check shows charge, a separate property.

## smartctl JSON

Use an existing report or the smartctl utility from [smartmontools](https://www.smartmontools.org/) on a machine you are permitted to inspect. In Command Prompt or a Unix terminal, list visible drives with `smartctl --scan`. Replace the example path below with the drive returned by the scan. Reading status may need administrator access.

```sh
smartctl -a -j /dev/sda > smart.json
```

Select smart.json in Storage report on a desktop or laptop. A smartctl.version array with major and minor numbers and at least one supported reading are required. The parser recognizes smart_status.passed, temperature.current (°C), power_on_time.hours, NVMe percentage_used, available_spare, media_errors, critical_warning and ATA raw values for IDs 5, 197 and 198. Raw attributes can be vendor-specific. A successful status alone cannot predict reliability. Drive model, serial and file path are ignored.

These are user-provided snapshots. An unsupported file does not mean a failed battery or drive.
