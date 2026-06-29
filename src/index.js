const CHECKS = [
  { id: 'amount-representation', points: 10, message: 'States how monetary amounts are represented.', test: t => /(minor unit|minor units|cents|integer amount|decimal string|amount)/i.test(t) && /(integer|string|decimal|not float|floating point)/i.test(t) },
  { id: 'currency-code', points: 9, message: 'Documents currency code standard.', test: t => /(currency|currencies)/i.test(t) && /(ISO\s*4217|USD|EUR|JPY|GBP|three-letter|3-letter)/i.test(t) },
  { id: 'zero-decimal', points: 7, message: 'Mentions zero-decimal/special currencies.', test: t => /(zero[- ]decimal|JPY|KRW|minor units vary|currency exponent|no decimal)/i.test(t) },
  { id: 'precision-rounding', points: 10, message: 'Explains precision and rounding rules.', test: t => /(rounding|round|precision|scale|decimal places|banker|half up|truncate)/i.test(t) },
  { id: 'no-floats', points: 8, message: 'Warns against floating point amounts or explains decimal strings.', test: t => /(floating point|float|not use floats|decimal string|BigDecimal|arbitrary precision)/i.test(t) },
  { id: 'min-max', points: 7, message: 'States min/max amount constraints.', test: t => /(minimum|min\b|maximum|max\b|amount limit|too small|too large)/i.test(t) },
  { id: 'negative-refunds', points: 7, message: 'Clarifies negative amounts, refunds, credits, or adjustments.', test: t => /(negative|refund|credit|debit|adjustment|reversal|chargeback)/i.test(t) },
  { id: 'tax-fee-discount', points: 7, message: 'Explains totals, tax, fees, discounts, or line item math.', test: t => /(tax|fee|fees|discount|subtotal|total|line item|inclusive|exclusive)/i.test(t) },
  { id: 'exchange-rates', points: 6, message: 'Mentions exchange rates/conversion or says not supported.', test: t => /(exchange rate|FX|conversion|converted|multi-currency|not support currency conversion)/i.test(t) },
  { id: 'validation-errors', points: 9, message: 'Shows invalid amount/currency errors.', test: t => /(invalid_amount|invalid_currency|400|422|validation error|bad request|unsupported currency)/i.test(t) },
  { id: 'examples', points: 9, message: 'Includes concrete request/response examples.', test: t => /(curl|POST\s+\/|```json|```http)/i.test(t) && /(amount|currency|USD|EUR|JPY)/i.test(t) },
  { id: 'sdk-db', points: 5, message: 'Mentions SDK/database/storage type guidance.', test: t => /(SDK|database|storage|BigInt|BigDecimal|decimal|client)/i.test(t) },
  { id: 'formatting-display', points: 6, message: 'Distinguishes API values from localized display formatting.', test: t => /(display|formatting|localized|locale|symbol|commas|presentation)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditMoneyDocs(markdown, options = {}) {
  const text = String(markdown || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const warnings = buildWarnings(text);
  return {
    score,
    minScore: options.minScore ?? 80,
    passed: score >= (options.minScore ?? 80),
    earned,
    possible,
    checks,
    warnings,
    recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id))
  };
}

function buildWarnings(text) {
  const warnings = [];
  if (/(amount|money|price)/i.test(text) && !/(minor unit|integer|decimal string|not float)/i.test(text)) warnings.push('Money docs should avoid ambiguous amount representation; specify integer minor units or decimal strings.');
  if (/(round|precision|decimal)/i.test(text) && !/(currency|ISO|JPY|minor unit)/i.test(text)) warnings.push('Rounding docs should connect precision to currency exponent/minor units.');
  if (/(currency|multi-currency)/i.test(text) && !/(ISO\s*4217|USD|EUR|JPY|supported currencies)/i.test(text)) warnings.push('Currency docs should mention ISO 4217 or supported currency list.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'amount-representation': 'State whether amounts are integer minor units or decimal strings.',
    'currency-code': 'Document ISO 4217 three-letter currency codes and supported currencies.',
    'zero-decimal': 'Mention zero-decimal currencies like JPY and currency exponent differences.',
    'precision-rounding': 'Explain precision, rounding mode, and truncation behavior.',
    'no-floats': 'Warn users not to send floating point money values or document decimal strings.',
    'min-max': 'Publish minimum and maximum amount constraints.',
    'negative-refunds': 'Clarify whether negative amounts are allowed for refunds, credits, or adjustments.',
    'tax-fee-discount': 'Explain how totals, tax, fees, discounts, and line items are calculated.',
    'exchange-rates': 'Document currency conversion/exchange rates or say conversion is not supported.',
    'validation-errors': 'Show invalid_amount/invalid_currency errors with status and hints.',
    examples: 'Add request/response examples with amount and currency.',
    'sdk-db': 'Mention SDK/database storage types such as BigInt, decimal, or BigDecimal.',
    'formatting-display': 'Separate API values from localized display formatting.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-money-amount-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
