# ontario-fir-formatter

A zero-dependency TypeScript utility for parsing, validating, and decoding Ontario Ministry of Municipal Affairs and Housing (MMAH) Financial Information Return (FIR) Schedule, Line, and Column (SLC) codes and municipal metrics.

## Overview

This open-source micro-utility was extracted from the data engineering pipeline powering [TaxWatchdog.ca](https://taxwatchdog.ca), an open civic dataset covering 26 years (2000–2025) of audited Ontario MMAH filings across 444 active municipalities. It provides safe string parsing, validation, category decoding, and currency/per-capita formatting for municipal financial datasets.

### Live Production Datasets & Benchmarks Powered by This Package

- **[Ontario Municipal Financial Benchmarks Archive (2000–2025)](https://taxwatchdog.ca/data/):** Browse and export standardized Schedule 40, Schedule 60, Schedule 74, and Schedule 81 CSV datasets.
- **[Provincial Per-Capita Municipal Service Rankings](https://taxwatchdog.ca/rankings/):** Compare audited operating expenditures per resident across 30 Ontario municipal service categories.
- **[Toronto Municipal Debt, Reserves & Solvency Profile](https://taxwatchdog.ca/ontario/toronto/health/):** Example municipal balance-sheet analysis applying Schedule 60 reserve, Schedule 74 debt, and Schedule 81 Annual Repayment Limit (ARL) decoding.
- **[API & Code Reference](https://ontario-fir.js.org):** Documentation and usage examples for `ontario-fir-formatter`.

## Installation

### Option 1: NPM (Recommended)

Install the package via the standard NPM registry:

```bash
npm install ontario-fir-formatter
```

### Option 2: Manual Download

Download `ontario-fir-formatter.ts` or `ontario-fir-formatter.js` from the root of the [GitHub repository](https://github.com/sentientcoders/ontario-fir-formatter) and place it directly into your project's source folder.

## Usage

```typescript
import {
  parseSLC,
  tryParseSLC,
  formatSlcCode,
  decodeCategory,
  decodeColumn,
  formatFirCurrency,
  formatCompactCurrency,
  calculatePerCapita,
} from 'ontario-fir-formatter';

// 1. Parse compact or delimited SLC codes ("40042001", "40 0420 01", or "40-420-1")
const parsed = parseSLC('40-420-1');
// {
//   schedule: '40',
//   line: '0420',
//   column: '01',
//   normalizedCode: '40042001',
//   formattedCode: '40-0420-01',
//   isConsolidated: true
// }

// 2. Non-throwing parser for dirty CSV/ETL rows
const invalid = tryParseSLC('not-an-slc'); // null
const displayCode = formatSlcCode('40029901'); // "40-0299-01"

// 3. Decode Schedule, Line, and Object-of-Expenditure Column
const decoded = decodeCategory('40', '0420', '01');
// {
//   scheduleName: 'Consolidated Statement of Operations: Expenditures',
//   lineDescription: 'Police Services',
//   columnDescription: 'Salaries, Wages, and Employee Benefits'
// }

const colOnly = decodeColumn('40', '04'); // "Contracted Services"

// 4. Format CAD totals and per-resident metrics
formatFirCurrency(5219.4); // "$5,219"
formatCompactCurrency(18030000000); // "$18.03B"
calculatePerCapita(18030000000, 3271830); // 5510.37
```

## API Reference

| Export | Description |
| :--- | :--- |
| `parseSLC(rawSlc)` | Parses an 8-digit or delimited (`SS-LLLL-CC`) SLC code into normalized components; throws on invalid input. |
| `tryParseSLC(rawSlc)` | Safe wrapper around `parseSLC` that returns `null` instead of throwing for batch CSV pipelines. |
| `formatSlcCode(rawSlc, sep?)` | Formats a valid SLC string into canonical `SS-LLLL-CC` notation. |
| `decodeCategory(schedule, line, column?)` | Maps Schedule, Line, and optional Column codes to official Ontario MMAH FIR descriptions. |
| `decodeColumn(schedule, column)` | Decodes Schedule 40 object-of-expenditure column codes (`01`–`07`, `11`–`13`). |
| `formatFirCurrency(value)` | Formats numbers or numeric strings as rounded `en-CA` CAD currency strings (e.g., `$5,219`). |
| `formatCompactCurrency(value)` | Formats large municipal figures into compact CAD notation (`$18.03B`, `$12.50M`, `$45.2K`). |
| `calculatePerCapita(amount, pop, decimals?)` | Computes safe per-resident figures, returning `0` when population is zero or invalid. |
| `SCHEDULE_MAP` / `SCH_10_LINE_MAP` / `SCH_40_LINE_MAP` / `SCH_40_COLUMN_MAP` | Exported lookup dictionaries covering 22 core Ontario MMAH FIR schedules and Schedule 10/40 lines and columns. |

## License

MIT License. Maintained by [Sentient Coders](https://sentientcoders.com).
