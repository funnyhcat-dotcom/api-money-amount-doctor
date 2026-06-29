# Money and currency amounts

The API represents money amounts as integer minor units. Do not send floating point values. For example, `$10.99 USD` is `amount: 1099`, `currency: "USD"`.

## Currency codes

Currencies use ISO 4217 three-letter codes such as `USD`, `EUR`, `GBP`, and `JPY`. Supported currencies are listed in `/v1/currencies`.

Zero-decimal currencies such as `JPY` and `KRW` have no decimal minor unit, so `amount: 1000` means ¥1000, not ¥10.00. Currency exponent/minor units vary by currency.

## Precision and rounding

The API stores integer minor units. When converting a decimal string to minor units, round half up to the currency exponent. Values with more decimal places than the currency supports are rejected unless explicitly rounded by the client. Never use binary floating point for money; use BigInt, BigDecimal, decimal, or SDK helpers.

## Limits and negative amounts

Minimum charge amount is 50 minor units for USD and EUR. Maximum amount is 99999999 minor units. Negative amounts are not allowed for charges, but refunds, credits, adjustments, and reversals expose signed amounts.

## Taxes, fees, discounts, and totals

Line item totals are calculated as `subtotal - discount + tax + fees`. Tax can be inclusive or exclusive. The response includes `subtotal_amount`, `tax_amount`, `fee_amount`, `discount_amount`, and `total_amount`.

## Exchange rates

Currency conversion is not supported on create-payment requests. For multi-currency reporting, the `exchange_rate` and converted amount are returned in reports with the rate timestamp.

## API values vs display formatting

API amounts never include symbols, commas, or localized formatting. Format display strings like `$10.99` or `10,99 €` in the client using the user's locale.

## Request example

```http
POST /v1/payments
Content-Type: application/json
```

```json
{
  "amount": 1099,
  "currency": "USD",
  "description": "T-shirt"
}
```

## Validation errors

```json
{
  "error": {
    "code": "invalid_amount",
    "message": "amount must be an integer minor-unit value greater than or equal to 50",
    "field": "amount"
  }
}
```

Unsupported currency codes return `400 invalid_currency`.

## SDK and database guidance

SDK clients accept integer minor units and provide helpers for decimal strings. Store amounts as integer minor units or fixed-precision decimal columns in your database.
