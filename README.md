# ontario-fir-formatter

A zero-dependency TypeScript utility for parsing and decoding Ontario Financial Information Return (FIR) Schedule, Line, and Column (SLC) codes.

## Overview
This open-source micro-utility was extracted from the data engineering pipeline powering [TaxWatchdog.ca](https://taxwatchdog.ca). It provides safe string parsing, validation, and category decoding for municipal financial datasets.

### Live Production Datasets & Benchmarks Powered by This Package

* **[Ontario Municipal Financial Benchmarks Archive (2000–2025)](https://taxwatchdog.ca/data/):** Browse and export standardized Schedule 40, Schedule 60, Schedule 74, and Schedule 81 CSV datasets.
* **[Provincial Per-Capita Municipal Service Rankings](https://taxwatchdog.ca/rankings/):** Compare audited operating expenditures per resident across 30 Ontario municipal service categories.
* **[Toronto Municipal Debt, Reserves & Solvency Profile](https://taxwatchdog.ca/ontario/toronto/health/):** Example municipal balance-sheet analysis applying Schedule 60 reserve, Schedule 74 debt, and Schedule 81 Annual Repayment Limit (ARL) decoding.
* **[API & Code Reference](https://ontario-fir.js.org):** Documentation and usage examples for `ontario-fir-formatter`.

## Installation

### Option 1: NPM (Recommended)
Install the package via the standard NPM registry:
bash
npm install ontario-fir-formatter

### Option 2: Manual Download
Simply download ontario-fir-formatter.ts or ontario-fir-formatter.js from the root of this repository and place it directly into your project's source code folder.

## License
MIT License. Maintained by [Sentient Coders](https://sentientcoders.com).
