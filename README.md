# api-money-amount-doctor

A zero-dependency CLI that audits API docs for money, currency, price, and amount fields.

It catches costly ambiguity around integer minor units, decimal strings, ISO 4217 currency codes, zero-decimal currencies, rounding, floats, min/max amounts, refunds/credits, taxes/fees/discounts, exchange rates, validation errors, SDK/database types, and localized display formatting.

## Quickstart

```bash
npx api-money-amount-doctor docs/money.md
```

## Usage

```text
api-money-amount-doctor <file.md> [--min-score 80] [--json] [--expect-fail]
```

## Options

| Option | Default | Description |
|---|---:|---|
| `--min-score <0-100>` | `80` | Minimum score needed for exit code 0. |
| `--json` | `false` | Print machine-readable output. |
| `--expect-fail` | `false` | Invert exit status for bad fixture tests. |
| `--help` | `false` | Print help. |

## Checks

- amount representation
- currency code standard
- zero-decimal currencies
- precision and rounding
- no floating point money values
- min/max constraints
- negative amounts, refunds, credits, adjustments
- taxes, fees, discounts, totals
- exchange rates/conversion
- validation errors
- examples
- SDK/database type guidance
- localized display formatting separation

## CI usage

```yaml
- name: Audit API money docs
  run: npx api-money-amount-doctor docs/money.md --min-score 85
```

## Examples

```bash
node bin/api-money-amount-doctor.js examples/good.md --min-score 90
node bin/api-money-amount-doctor.js examples/bad.md --min-score 90 --expect-fail
```

## Exit codes

| Code | Meaning |
|---:|---|
| 0 | Score met the threshold. |
| 1 | Score was below the threshold. |
| 2 | Missing file, invalid option, or unreadable file. |

## Development

```bash
npm test
npm run check
```

## License

MIT
