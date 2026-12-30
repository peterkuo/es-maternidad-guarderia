'use strict';

// Single-source-of-truth adapter delegating all Spain 2026 AEAT Deducción por maternidad
// & Incremento por gastos de guardería (LIRPF Art. 81) exact BigInt euro-cent calculations
// to calculator-kit v1.1.0 + calc-descriptor.js.
const EsMaternidadCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const P = DESCRIPTOR.params.es2026;

const LAW_META = Object.freeze({
  region: 'ES',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('isLawReviewDue requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('es-ES', {
      timeZone: LAW_META.timeZone || 'Europe/Madrid',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const MAX_GUARDERIA_EXPENSE_CENTS = Number(P.maxGuarderiaExpenseCents); // 10000000 (€100,000.00)
const MAX_MODELO140_CENTS = Number(P.maxModelo140Cents); // 120000 (€1,200.00)
const MONTHLY_BASE_CENTS = Number(P.monthlyBaseCents); // 10000 (€100.00)
const POST_BIRTH_BOOST_CENTS = Number(P.postBirthBoostCents); // 15000 (€150.00)
const GUARDERIA_ANNUAL_MAX_CENTS = Number(P.guarderiaAnnualMaxCents); // 100000 (€1,000.00)

const VALID_BIRTH_YEARS = Object.freeze(['2023', '2024', '2025', '2026']);
const VALID_ELIGIBILITY_PATHS = Object.freeze([
  'ss_at_birth',
  'unemployment_at_birth',
  'ss_post_birth_30d',
  'none'
]);
const VALID_IMV_FLAGS = Object.freeze(['0', '1', 'partial_year']);
const DEFAULT_EVAL_DATE = '2026-06-15';

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze([
  'birthYear',
  'birthMonth',
  'eligibilityPath',
  'thresholdMonth',
  'imvIncompatible',
  'infantilStartMonth',
  'guarderiaStartMonth',
  'guarderiaEndMonth',
  'grossGuarderiaPaidCents',
  'exemptChequeGuarderiaCents',
  'publicSubsidiesCents',
  'modelo140AdvancesCents'
]);
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'grossGuarderiaPaidEur',
  'exemptChequeGuarderiaEur',
  'publicSubsidiesEur',
  'modelo140AdvancesEur'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const COMPUTE_INPUT_ALLOWED_KEYS = Object.freeze([
  'birthYear',
  'birthMonth',
  'eligibilityPath',
  'thresholdMonth',
  'imvIncompatible',
  'infantilStartMonth',
  'guarderiaStartMonth',
  'guarderiaEndMonth',
  'grossGuarderiaPaidEur',
  'grossGuarderiaPaidCents',
  'exemptChequeGuarderiaEur',
  'exemptChequeGuarderiaCents',
  'publicSubsidiesEur',
  'publicSubsidiesCents',
  'modelo140AdvancesEur',
  'modelo140AdvancesCents',
  'evaluationDate'
]);
const COMPUTE_INPUT_KEY_SET = new Set(COMPUTE_INPUT_ALLOWED_KEYS);

const OPTIONS_ALLOWED_KEYS = Object.freeze(['evaluationDate', 'now']);
const OPTIONS_KEY_SET = new Set(OPTIONS_ALLOWED_KEYS);

const HASH_ALLOWED_KEYS = Object.freeze([
  'by', 'bm', 'ep', 'tm', 'imv', 'is', 'gs', 'ge', 'gp', 'cg', 'ps', 'm140'
]);
const HASH_KEY_SET = new Set(HASH_ALLOWED_KEYS);

const DEFAULT_STATE = Object.freeze({
  birthYear: '2024',
  birthMonth: 6,
  eligibilityPath: 'ss_at_birth',
  thresholdMonth: 0,
  imvIncompatible: '0',
  infantilStartMonth: 9,
  guarderiaStartMonth: 1,
  guarderiaEndMonth: 12,
  grossGuarderiaPaidCents: 360000,
  exemptChequeGuarderiaCents: 0,
  publicSubsidiesCents: 0,
  modelo140AdvancesCents: 120000
});

const SCENARIO_PRESETS = Object.freeze({
  fullYearBoth: DEFAULT_STATE,
  turn3JanGuarderia: Object.freeze({
    birthYear: '2023',
    birthMonth: 1,
    eligibilityPath: 'ss_at_birth',
    thresholdMonth: 0,
    imvIncompatible: '0',
    infantilStartMonth: 9,
    guarderiaStartMonth: 1,
    guarderiaEndMonth: 8,
    grossGuarderiaPaidCents: 240000,
    exemptChequeGuarderiaCents: 0,
    publicSubsidiesCents: 0,
    modelo140AdvancesCents: 0
  }),
  chequeGuarderiaCap: Object.freeze({
    birthYear: '2024',
    birthMonth: 6,
    eligibilityPath: 'ss_at_birth',
    thresholdMonth: 0,
    imvIncompatible: '0',
    infantilStartMonth: 9,
    guarderiaStartMonth: 1,
    guarderiaEndMonth: 12,
    grossGuarderiaPaidCents: 300000,
    exemptChequeGuarderiaCents: 240000,
    publicSubsidiesCents: 0,
    modelo140AdvancesCents: 120000
  }),
  postBirth30dBoost: Object.freeze({
    birthYear: '2025',
    birthMonth: 6,
    eligibilityPath: 'ss_post_birth_30d',
    thresholdMonth: 5,
    imvIncompatible: '0',
    infantilStartMonth: 9,
    guarderiaStartMonth: 1,
    guarderiaEndMonth: 6,
    grossGuarderiaPaidCents: 180000,
    exemptChequeGuarderiaCents: 0,
    publicSubsidiesCents: 0,
    modelo140AdvancesCents: 0
  })
});

function isSpanishLocale(lang) {
  return typeof lang === 'string' && lang.toLowerCase().startsWith('es');
}

function fmtEurCents(cents, lang = 'es-ES') {
  const es = isSpanishLocale(lang);
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: es ? ',' : '.',
    group: es ? '.' : ',',
    symbol: '€',
    symbolPosition: es ? 'suffix' : 'prefix',
    space: es ? '\u00a0' : '',
    signed: false
  });
}

function fmtSignedEurCents(cents, lang = 'es-ES') {
  const es = isSpanishLocale(lang);
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: es ? ',' : '.',
    group: es ? '.' : ',',
    symbol: '€',
    symbolPosition: es ? 'suffix' : 'prefix',
    space: es ? '\u00a0' : '',
    signed: true
  });
}

function fmtEur(major, lang = 'es-ES') {
  const minor = CK.roundMajorNumberToMinorBigInt(major, 2, 'HALF_UP');
  return fmtEurCents(minor, lang);
}

function fmtSignedEur(major, lang = 'es-ES') {
  const minor = CK.roundMajorNumberToMinorBigInt(major, 2, 'HALF_UP');
  return fmtSignedEurCents(minor, lang);
}

function formatCentsForInput(cents) {
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: '.',
    group: '',
    symbol: '',
    signed: false
  });
}

function parseEurCentsStrict(raw, { min = 0, max = MAX_GUARDERIA_EXPENSE_CENTS } = {}) {
  if (raw === undefined || raw === null || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const normalized = trimmed.includes(',') && !trimmed.includes('.') ? trimmed.replace(',', '.') : trimmed;
  const parsed = CK.parseStrictInputNumber(normalized, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function parseIntStrict(raw, { min = 0, max = 12 } = {}) {
  if (raw === undefined || raw === null) return null;
  const str = typeof raw === 'number' && Number.isSafeInteger(raw) ? String(raw) : raw;
  if (typeof str !== 'string') return null;
  const parsed = CK.parseStrictInputNumber(str, {
    digits: 0,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function assertSafeIntInRange(val, min, max, label) {
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < min || val > max) {
    throw new RangeError(`${label} must be a safe integer in [${min}, ${max}]`);
  }
  return val;
}

function normalizeStateRuntime(input = {}) {
  CK.assertPlainObjectKeys(input, RUNTIME_STATE_KEY_SET, {
    allowUndefinedValues: false,
    rejectAccessors: true,
    label: 'state'
  });
  const m = { ...DEFAULT_STATE, ...input };
  if (!VALID_BIRTH_YEARS.includes(m.birthYear)) throw new RangeError(`Invalid birthYear: ${m.birthYear}`);
  if (!VALID_ELIGIBILITY_PATHS.includes(m.eligibilityPath)) throw new RangeError(`Invalid eligibilityPath: ${m.eligibilityPath}`);
  if (!VALID_IMV_FLAGS.includes(m.imvIncompatible)) throw new RangeError(`Invalid imvIncompatible: ${m.imvIncompatible}`);

  assertSafeIntInRange(m.birthMonth, 1, 12, 'birthMonth');
  assertSafeIntInRange(m.thresholdMonth, 0, 12, 'thresholdMonth');
  assertSafeIntInRange(m.infantilStartMonth, 1, 12, 'infantilStartMonth');
  assertSafeIntInRange(m.guarderiaStartMonth, 0, 12, 'guarderiaStartMonth');
  assertSafeIntInRange(m.guarderiaEndMonth, 0, 12, 'guarderiaEndMonth');
  assertSafeIntInRange(m.grossGuarderiaPaidCents, 0, MAX_GUARDERIA_EXPENSE_CENTS, 'grossGuarderiaPaidCents');
  assertSafeIntInRange(m.exemptChequeGuarderiaCents, 0, MAX_GUARDERIA_EXPENSE_CENTS, 'exemptChequeGuarderiaCents');
  assertSafeIntInRange(m.publicSubsidiesCents, 0, MAX_GUARDERIA_EXPENSE_CENTS, 'publicSubsidiesCents');
  assertSafeIntInRange(m.modelo140AdvancesCents, 0, MAX_MODELO140_CENTS, 'modelo140AdvancesCents');

  return Object.freeze({
    birthYear: m.birthYear,
    birthMonth: m.birthMonth,
    eligibilityPath: m.eligibilityPath,
    thresholdMonth: m.thresholdMonth,
    imvIncompatible: m.imvIncompatible,
    infantilStartMonth: m.infantilStartMonth,
    guarderiaStartMonth: m.guarderiaStartMonth,
    guarderiaEndMonth: m.guarderiaEndMonth,
    grossGuarderiaPaidCents: m.grossGuarderiaPaidCents,
    exemptChequeGuarderiaCents: m.exemptChequeGuarderiaCents,
    publicSubsidiesCents: m.publicSubsidiesCents,
    modelo140AdvancesCents: m.modelo140AdvancesCents
  });
}

function encodeScenarioHash(stateInput) {
  const s = normalizeStateRuntime(stateInput);
  const parts = [
    `by=${encodeURIComponent(s.birthYear)}`,
    `bm=${encodeURIComponent(String(s.birthMonth))}`,
    `ep=${encodeURIComponent(s.eligibilityPath)}`,
    `tm=${encodeURIComponent(String(s.thresholdMonth))}`,
    `imv=${encodeURIComponent(s.imvIncompatible)}`,
    `is=${encodeURIComponent(String(s.infantilStartMonth))}`,
    `gs=${encodeURIComponent(String(s.guarderiaStartMonth))}`,
    `ge=${encodeURIComponent(String(s.guarderiaEndMonth))}`,
    `gp=${encodeURIComponent(formatCentsForInput(s.grossGuarderiaPaidCents))}`,
    `cg=${encodeURIComponent(formatCentsForInput(s.exemptChequeGuarderiaCents))}`,
    `ps=${encodeURIComponent(formatCentsForInput(s.publicSubsidiesCents))}`,
    `m140=${encodeURIComponent(formatCentsForInput(s.modelo140AdvancesCents))}`
  ];
  return '#' + parts.join('&');
}

function parseScenarioHashStatus(rawHash) {
  const parsed = CK.parseStrictScenarioHash(rawHash, HASH_KEY_SET);
  if (parsed.status === 'empty') {
    return { status: 'empty', state: null, reason: null };
  }
  if (parsed.status !== 'valid') {
    return { status: 'invalid', state: null, reason: parsed.reason || 'invalid-hash' };
  }
  const p = parsed.params;
  const next = { ...DEFAULT_STATE };

  if (Object.prototype.hasOwnProperty.call(p, 'by')) {
    if (!VALID_BIRTH_YEARS.includes(p.by)) return { status: 'invalid', state: null, reason: 'invalid-birth-year' };
    next.birthYear = p.by;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'bm')) {
    const v = parseIntStrict(p.bm, { min: 1, max: 12 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-birth-month' };
    next.birthMonth = v;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'ep')) {
    if (!VALID_ELIGIBILITY_PATHS.includes(p.ep)) return { status: 'invalid', state: null, reason: 'invalid-eligibility-path' };
    next.eligibilityPath = p.ep;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'tm')) {
    const v = parseIntStrict(p.tm, { min: 0, max: 12 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-threshold-month' };
    next.thresholdMonth = v;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'imv')) {
    if (!VALID_IMV_FLAGS.includes(p.imv)) return { status: 'invalid', state: null, reason: 'invalid-imv-flag' };
    next.imvIncompatible = p.imv;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'is')) {
    const v = parseIntStrict(p.is, { min: 1, max: 12 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-infantil-start' };
    next.infantilStartMonth = v;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'gs')) {
    const v = parseIntStrict(p.gs, { min: 0, max: 12 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-guarderia-start' };
    next.guarderiaStartMonth = v;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'ge')) {
    const v = parseIntStrict(p.ge, { min: 0, max: 12 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-guarderia-end' };
    next.guarderiaEndMonth = v;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'gp')) {
    const v = parseEurCentsStrict(p.gp, { min: 0, max: MAX_GUARDERIA_EXPENSE_CENTS });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-gross-guarderia' };
    next.grossGuarderiaPaidCents = v;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'cg')) {
    const v = parseEurCentsStrict(p.cg, { min: 0, max: MAX_GUARDERIA_EXPENSE_CENTS });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-exempt-cheque' };
    next.exemptChequeGuarderiaCents = v;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'ps')) {
    const v = parseEurCentsStrict(p.ps, { min: 0, max: MAX_GUARDERIA_EXPENSE_CENTS });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-public-subsidies' };
    next.publicSubsidiesCents = v;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'm140')) {
    const v = parseEurCentsStrict(p.m140, { min: 0, max: MAX_MODELO140_CENTS });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-modelo140' };
    next.modelo140AdvancesCents = v;
  }

  return { status: 'valid', state: Object.freeze(next), reason: null };
}

function parseScenarioHash(rawHash) {
  const res = parseScenarioHashStatus(rawHash);
  return res.status === 'valid' ? res.state : null;
}

function makeFail(errorField, reason) {
  return Object.freeze({
    ok: false,
    actionsAllowed: false,
    errorField,
    reason,
    snapshot: null
  });
}

function resolveMoneyField(rawInput, eurKey, centsKey, defaultCents, maxCents) {
  const hasEur = Object.prototype.hasOwnProperty.call(rawInput, eurKey);
  const hasCents = Object.prototype.hasOwnProperty.call(rawInput, centsKey);
  if (hasEur && hasCents) {
    return { ok: false, errorField: eurKey, reason: `conflicting-${eurKey}-fields` };
  }
  if (hasCents) {
    const v = rawInput[centsKey];
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0 || v > maxCents) {
      return { ok: false, errorField: centsKey, reason: `invalid-${centsKey}` };
    }
    return { ok: true, str: formatCentsForInput(v) };
  }
  if (hasEur) {
    if (typeof rawInput[eurKey] !== 'string') {
      return { ok: false, errorField: eurKey, reason: `invalid-${eurKey}-string` };
    }
    const v = parseEurCentsStrict(rawInput[eurKey], { min: 0, max: maxCents });
    if (v === null) return { ok: false, errorField: eurKey, reason: `invalid-${eurKey}` };
    return { ok: true, str: formatCentsForInput(v) };
  }
  return { ok: true, str: formatCentsForInput(defaultCents) };
}

function computeEsMaternidad(rawInput = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(rawInput, COMPUTE_INPUT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'input'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return makeFail('input', err.message);
  }

  const dateRes = CK.resolveEvaluationDateStrict(rawInput.evaluationDate, options.evaluationDate, DEFAULT_EVAL_DATE);
  if (!dateRes.ok) {
    return makeFail('evaluationDate', dateRes.reason);
  }
  const evalDate = dateRes.date;

  const birthYear = Object.prototype.hasOwnProperty.call(rawInput, 'birthYear')
    ? rawInput.birthYear
    : DEFAULT_STATE.birthYear;
  if (!VALID_BIRTH_YEARS.includes(birthYear)) {
    return makeFail('birthYear', 'invalid-birth-year');
  }

  const birthMonthVal = Object.prototype.hasOwnProperty.call(rawInput, 'birthMonth')
    ? parseIntStrict(rawInput.birthMonth, { min: 1, max: 12 })
    : DEFAULT_STATE.birthMonth;
  if (birthMonthVal === null) return makeFail('birthMonth', 'invalid-birth-month');

  const eligibilityPath = Object.prototype.hasOwnProperty.call(rawInput, 'eligibilityPath')
    ? rawInput.eligibilityPath
    : DEFAULT_STATE.eligibilityPath;
  if (!VALID_ELIGIBILITY_PATHS.includes(eligibilityPath)) {
    return makeFail('eligibilityPath', 'invalid-eligibility-path');
  }

  const thresholdMonthVal = Object.prototype.hasOwnProperty.call(rawInput, 'thresholdMonth')
    ? parseIntStrict(rawInput.thresholdMonth, { min: 0, max: 12 })
    : DEFAULT_STATE.thresholdMonth;
  if (thresholdMonthVal === null) return makeFail('thresholdMonth', 'invalid-threshold-month');

  const imvIncompatible = Object.prototype.hasOwnProperty.call(rawInput, 'imvIncompatible')
    ? rawInput.imvIncompatible
    : DEFAULT_STATE.imvIncompatible;
  if (!VALID_IMV_FLAGS.includes(imvIncompatible)) {
    return makeFail('imvIncompatible', 'invalid-imv-flag');
  }
  if (imvIncompatible === 'partial_year') {
    return makeFail('imvIncompatible', 'imv-partial-year-out-of-scope');
  }

  const infantilStartVal = Object.prototype.hasOwnProperty.call(rawInput, 'infantilStartMonth')
    ? parseIntStrict(rawInput.infantilStartMonth, { min: 1, max: 12 })
    : DEFAULT_STATE.infantilStartMonth;
  if (infantilStartVal === null) return makeFail('infantilStartMonth', 'invalid-infantil-start');

  const grdStartVal = Object.prototype.hasOwnProperty.call(rawInput, 'guarderiaStartMonth')
    ? parseIntStrict(rawInput.guarderiaStartMonth, { min: 0, max: 12 })
    : DEFAULT_STATE.guarderiaStartMonth;
  if (grdStartVal === null) return makeFail('guarderiaStartMonth', 'invalid-guarderia-start');

  const grdEndVal = Object.prototype.hasOwnProperty.call(rawInput, 'guarderiaEndMonth')
    ? parseIntStrict(rawInput.guarderiaEndMonth, { min: 0, max: 12 })
    : DEFAULT_STATE.guarderiaEndMonth;
  if (grdEndVal === null) return makeFail('guarderiaEndMonth', 'invalid-guarderia-end');

  // Cross-field contradiction guards (Codex R1 P1-03):
  if ((grdStartVal === 0) !== (grdEndVal === 0)) {
    return makeFail('guarderiaStartMonth', 'half-specified-guarderia-range');
  }
  if (grdStartVal > 0 && grdEndVal > 0 && grdStartVal > grdEndVal) {
    return makeFail('guarderiaEndMonth', 'guarderia-start-after-end');
  }
  if (eligibilityPath === 'ss_post_birth_30d' && birthYear === '2026' && thresholdMonthVal < birthMonthVal) {
    return makeFail('thresholdMonth', 'threshold-before-birth-month');
  }

  const grossRes = resolveMoneyField(rawInput, 'grossGuarderiaPaidEur', 'grossGuarderiaPaidCents', DEFAULT_STATE.grossGuarderiaPaidCents, MAX_GUARDERIA_EXPENSE_CENTS);
  if (!grossRes.ok) return makeFail(grossRes.errorField, grossRes.reason);

  const chequeRes = resolveMoneyField(rawInput, 'exemptChequeGuarderiaEur', 'exemptChequeGuarderiaCents', DEFAULT_STATE.exemptChequeGuarderiaCents, MAX_GUARDERIA_EXPENSE_CENTS);
  if (!chequeRes.ok) return makeFail(chequeRes.errorField, chequeRes.reason);

  const subsidyRes = resolveMoneyField(rawInput, 'publicSubsidiesEur', 'publicSubsidiesCents', DEFAULT_STATE.publicSubsidiesCents, MAX_GUARDERIA_EXPENSE_CENTS);
  if (!subsidyRes.ok) return makeFail(subsidyRes.errorField, subsidyRes.reason);

  const m140Res = resolveMoneyField(rawInput, 'modelo140AdvancesEur', 'modelo140AdvancesCents', DEFAULT_STATE.modelo140AdvancesCents, MAX_MODELO140_CENTS);
  if (!m140Res.ok) return makeFail(m140Res.errorField, m140Res.reason);

  const engineInput = {
    birthYear,
    birthMonth: String(birthMonthVal),
    eligibilityPath,
    thresholdMonth: String(thresholdMonthVal),
    imvIncompatible,
    infantilStartMonth: String(infantilStartVal),
    guarderiaStartMonth: String(grdStartVal),
    guarderiaEndMonth: String(grdEndVal),
    grossGuarderiaPaidEur: grossRes.str,
    exemptChequeGuarderiaEur: chequeRes.str,
    publicSubsidiesEur: subsidyRes.str,
    modelo140AdvancesEur: m140Res.str
  };

  const res = kitEngine.evaluate(engineInput, { evaluationDate: evalDate });
  if (!res.actionsAllowed || !res.snapshot) {
    return makeFail(res.errorField || 'input', res.reason || 'evaluation-failed');
  }

  const o = res.snapshot.outputs;
  const num = v => (typeof v === 'bigint' ? Number(v) : v);

  return Object.freeze({
    ok: true,
    actionsAllowed: true,
    errorField: null,
    reason: null,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: evalDate,
    snapshot: res.snapshot,
    eligibleMaternityMonths: num(o.eligibleMaternityMonths),
    postBirthBoostApplied: Boolean(o.postBirthBoostApplied),
    postBirthBoostCents: num(o.postBirthBoostCents),
    maternityAnnualCapCents: num(o.maternityAnnualCapCents),
    maternityDeductionCents: num(o.maternityDeductionCents),
    eligibleGuarderiaMonths: num(o.eligibleGuarderiaMonths),
    guarderiaStatutoryCapCents: num(o.guarderiaStatutoryCapCents),
    netEligibleGuarderiaExpenseCents: num(o.netEligibleGuarderiaExpenseCents),
    guarderiaIncrementCents: num(o.guarderiaIncrementCents),
    totalAnnualEntitlementCents: num(o.totalAnnualEntitlementCents),
    maxStatutoryModelo140Cents: num(o.maxStatutoryModelo140Cents),
    modelo140AdvancesCents: parseEurCentsStrict(m140Res.str, { min: 0, max: MAX_MODELO140_CENTS }),
    netAnnualRentaSettlementCents: num(o.netAnnualRentaSettlementCents),
    isClawback: Boolean(o.isClawback),
    isEligibleAny: Boolean(o.isEligibleAny)
  });
}

function evaluateRuntimeWithDrafts(stateInput = {}, drafts = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(stateInput, RUNTIME_STATE_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'state'
    });
    CK.assertPlainObjectKeys(drafts, RUNTIME_DRAFT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'drafts'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return makeFail('input', err.message);
  }

  let s;
  try {
    s = normalizeStateRuntime(stateInput);
  } catch (err) {
    return makeFail('state', err.message);
  }

  const input = {
    birthYear: s.birthYear,
    birthMonth: s.birthMonth,
    eligibilityPath: s.eligibilityPath,
    thresholdMonth: s.thresholdMonth,
    imvIncompatible: s.imvIncompatible,
    infantilStartMonth: s.infantilStartMonth,
    guarderiaStartMonth: s.guarderiaStartMonth,
    guarderiaEndMonth: s.guarderiaEndMonth
  };

  if (Object.prototype.hasOwnProperty.call(drafts, 'grossGuarderiaPaidEur')) {
    input.grossGuarderiaPaidEur = drafts.grossGuarderiaPaidEur;
  } else {
    input.grossGuarderiaPaidCents = s.grossGuarderiaPaidCents;
  }

  if (Object.prototype.hasOwnProperty.call(drafts, 'exemptChequeGuarderiaEur')) {
    input.exemptChequeGuarderiaEur = drafts.exemptChequeGuarderiaEur;
  } else {
    input.exemptChequeGuarderiaCents = s.exemptChequeGuarderiaCents;
  }

  if (Object.prototype.hasOwnProperty.call(drafts, 'publicSubsidiesEur')) {
    input.publicSubsidiesEur = drafts.publicSubsidiesEur;
  } else {
    input.publicSubsidiesCents = s.publicSubsidiesCents;
  }

  if (Object.prototype.hasOwnProperty.call(drafts, 'modelo140AdvancesEur')) {
    input.modelo140AdvancesEur = drafts.modelo140AdvancesEur;
  } else {
    input.modelo140AdvancesCents = s.modelo140AdvancesCents;
  }

  return computeEsMaternidad(input, options);
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  MAX_GUARDERIA_EXPENSE_CENTS,
  MAX_MODELO140_CENTS,
  MONTHLY_BASE_CENTS,
  POST_BIRTH_BOOST_CENTS,
  GUARDERIA_ANNUAL_MAX_CENTS,
  VALID_BIRTH_YEARS,
  VALID_ELIGIBILITY_PATHS,
  VALID_IMV_FLAGS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtEur,
  fmtSignedEur,
  fmtEurCents,
  fmtSignedEurCents,
  formatCentsForInput,
  parseEurCentsStrict,
  parseIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeEsMaternidad,
  evaluateRuntimeWithDrafts
});
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EsMaternidadCalc;
}
