#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { auditMoneyDocs, formatReport, parseArgs } from '../src/index.js';

function main(argv) {
  let options;
  try { options = parseArgs(argv); } catch (error) { console.error(error.message); return 2; }
  if (options.help) {
    console.log(`api-money-amount-doctor

Usage:
  api-money-amount-doctor <file.md> [--min-score 80] [--json] [--expect-fail]

Checks API docs for money/currency/amount clarity:
  - minor units, decimal precision, currency code, rounding, min/max, negative amounts
  - taxes/fees/discounts, exchange rates, validation errors, examples

Examples:
  api-money-amount-doctor docs/money.md
  api-money-amount-doctor README.md --min-score 90 --json`);
    return 0;
  }
  if (!options.file) { console.error('Missing file. Run: api-money-amount-doctor <file.md>'); return 2; }
  let text;
  try { text = readFileSync(resolve(options.file), 'utf8'); } catch (error) { console.error(`Cannot read ${options.file}: ${error.message}`); return 2; }
  const report = auditMoneyDocs(text, options);
  console.log(options.json ? JSON.stringify(report, null, 2) : formatReport(report));
  const passed = report.score >= options.minScore;
  if (options.expectFail) return passed ? 1 : 0;
  return passed ? 0 : 1;
}
process.exitCode = main(process.argv.slice(2));
