import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  fmtEur,
  fmtSignedEur,
  fmtEurCents,
  fmtSignedEurCents,
  formatCentsForInput,
  parseEurCentsStrict,
  parseIntStrict,
  normalizeStateRuntime,
  parseScenarioHash,
  parseScenarioHashStatus,
  encodeScenarioHash,
  evaluateRuntimeWithDrafts,
  computeEsMaternidad
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and distinguishes draft from verified coverage', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'planned') t.diagnostic('R219 scope pending. Run test-profile.mjs --require-confirmed before delivery.');
});

test('manual update instructions, static traceRuleVal = —, and offline bundle invariants', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="es-ES"[^>]*\bdata-region="ES"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('bilingual es-ES (primary) + en dictionary, complete labels, safe fallback', () => {
  assert.deepEqual(Object.keys(messages), ['es-ES', 'en']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages['es-ES'])) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], field);
  }
  assert.equal(matchLanguage('es'), 'es-ES');
  assert.equal(matchLanguage('es-ES'), 'es-ES');
  assert.equal(matchLanguage('en-GB'), 'en');
  assert.equal(detectLanguage(['es-MX']), 'es-ES');
  assert.equal(detectLanguage(['en-US']), 'en');
  assert.equal(detectLanguage(['fr-FR']), 'es-ES');
});

test('all 28 independent-hand-calculation Oracles in tools/oracles/index.json match computeEsMaternidad exactly', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  assert.equal(oracleDoc.cases.length, 28);
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeEsMaternidad(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} should evaluate ok (got ${res.reason})`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
      }
    }
  }
});

test('strict API validation: *Cents safe-int only, unknown/Symbol/non-enum/undefined rejected, exact BigInt HALF_UP formatters', () => {
  for (const badVal of ['360000', '3600.00', ['360000'], 36.5, null, true, NaN, -1, 10000001]) {
    const r = computeEsMaternidad({ grossGuarderiaPaidCents: badVal });
    assert.equal(r.ok, false, `should reject grossGuarderiaPaidCents=${JSON.stringify(badVal)}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, 'grossGuarderiaPaidCents');
  }

  // Conflicting *Eur + *Cents rejected
  assert.equal(computeEsMaternidad({ grossGuarderiaPaidEur: '3600.00', grossGuarderiaPaidCents: 360000 }).ok, false);
  assert.equal(computeEsMaternidad({ modelo140AdvancesEur: '1200.00', modelo140AdvancesCents: 120000 }).ok, false);

  // Conflicting evaluationDate rejected
  assert.equal(computeEsMaternidad({ evaluationDate: '2026-06-15' }, { evaluationDate: '2026-07-01' }).ok, false);
  assert.equal(computeEsMaternidad({ evaluationDate: '2026-06-15' }, { evaluationDate: '2026-06-15' }).ok, true);

  // Unknown keys strictly rejected across all paths
  for (const badObj of [{ foo: 1 }, { taxYear: 2026 }]) {
    assert.equal(computeEsMaternidad(badObj).ok, false);
    assert.equal(evaluateRuntimeWithDrafts(badObj, {}).ok, false);
    assert.equal(evaluateRuntimeWithDrafts({}, badObj).ok, false);
    assert.throws(() => normalizeStateRuntime(badObj), TypeError);
    assert.throws(() => encodeScenarioHash(badObj), TypeError);
  }
  assert.equal(computeEsMaternidad({}, { bogusOpt: true }).ok, false);
  assert.equal(evaluateRuntimeWithDrafts({}, {}, { bogusOpt: true }).ok, false);

  // Explicit undefined rejected
  assert.equal(computeEsMaternidad({ evaluationDate: undefined }).ok, false);
  assert.equal(computeEsMaternidad({}, { evaluationDate: undefined }).ok, false);
  assert.equal(computeEsMaternidad({ grossGuarderiaPaidCents: undefined }).ok, false);
  assert.throws(() => normalizeStateRuntime({ grossGuarderiaPaidCents: undefined }), TypeError);

  // Non-enumerable & Symbol keys rejected
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'birthYear', { value: '2024', enumerable: false });
  assert.equal(computeEsMaternidad(nonEnum).ok, false);
  assert.throws(() => normalizeStateRuntime(nonEnum), TypeError);
  const symObj = { [Symbol('x')]: 1 };
  assert.equal(computeEsMaternidad(symObj).ok, false);
  assert.throws(() => normalizeStateRuntime(symObj), TypeError);

  // Exact BigInt HALF_UP formatters (ES + EN)
  assert.equal(fmtEurCents(100000, 'es-ES'), '1.000,00\u00a0€');
  assert.equal(fmtEurCents(100000, 'en'), '€1,000.00');
  assert.equal(fmtSignedEurCents(66667, 'en'), '+€666.67');
  assert.equal(fmtSignedEurCents(-120000, 'en'), '−€1,200.00');
  assert.equal(fmtEur(666.665, 'en'), '€666.67');
  assert.equal(fmtSignedEur(-12.5, 'en'), '−€12.50');
  assert.equal(formatCentsForInput(360000), '3600.00');
  assert.equal(parseEurCentsStrict('3600.00'), 360000);
  assert.equal(parseEurCentsStrict('3,600.00'), null);
  assert.equal(parseIntStrict('9', { min: 1, max: 12 }), 9);
  assert.equal(parseIntStrict('9.5', { min: 1, max: 12 }), null);
});

test('strict scenario hash round-trip, malformed hash rejection, and empty-# recovery', () => {
  const hash = encodeScenarioHash({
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
  });
  const parsed = parseScenarioHashStatus(hash);
  assert.equal(parsed.status, 'valid');
  assert.equal(parsed.state.birthYear, '2023');
  assert.equal(parsed.state.birthMonth, 1);
  assert.equal(parsed.state.grossGuarderiaPaidCents, 240000);
  assert.deepEqual(parseScenarioHash(hash), parsed.state);

  assert.equal(parseScenarioHashStatus('').status, 'empty');
  assert.equal(parseScenarioHashStatus('#').status, 'empty');

  for (const bad of ['#?by=2024', '#by=2024&&bm=6', '#by=2024&by=2023', '#bogus=1', '#gp=3,600.00', '#bm=13', '#m140=1200.01']) {
    assert.equal(parseScenarioHashStatus(bad).status, 'invalid', `should reject ${bad}`);
    assert.equal(parseScenarioHash(bad), null);
  }
});

test('LAW_META & Europe/Madrid reviewDue boundary + directory/preview/offline/sw checks', () => {
  assert.equal(LAW_META.region, 'ES');
  assert.equal(LAW_META.timeZone, 'Europe/Madrid');
  assert.equal(LAW_META.reviewDue, '2027-01-01');
  assert.equal(isLawReviewDue(new Date('2026-12-31T22:59:00Z')), false); // 23:59 CET in Madrid
  assert.equal(isLawReviewDue(new Date('2026-12-31T23:01:00Z')), true);  // 00:01 CET Jan 1 in Madrid

  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
  assert.equal(isAllowedPreviewFile('index.html'), true);
  assert.equal(isAllowedPreviewFile('calc.js'), true);
  assert.equal(isAllowedPreviewFile('../secret'), false);

  const off = read('offline.html');
  assert.equal(off, offlineHTML(), 'Rebuild offline.html with node tools/offline.mjs');
  assert.ok(fixedHTML(off, 'v001', read('LICENSE')).includes('es-maternidad-guarderia'));

  const files = new Set();
  const selfObj = { registration: { scope: 'https://example.org/es-maternidad-guarderia/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self: selfObj, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('real app.js workbench lifecycle: opt-in storage (0 writes), clean share + AbortError, draft preservation on select change, R266 retraction/recovery, Copy/CSV/Print onclick', async () => {
  const html = read('index.html');
  const nodes = new Map();
  const makeNode = (id, tag = 'div') => {
    const listeners = new Map();
    const classes = new Set();
    const attrs = new Map();
    const node = {
      id,
      tagName: tag.toUpperCase(),
      value: '',
      textContent: '',
      innerHTML: '',
      hidden: false,
      disabled: false,
      open: false,
      dataset: {},
      style: {},
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (force ? classes.add(c) : classes.delete(c))),
        contains: c => classes.has(c)
      },
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: k => attrs.get(k) ?? null,
      removeAttribute: k => attrs.delete(k),
      appendChild() {},
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      dispatch(ev) {
        if (typeof node['on' + ev] === 'function') node['on' + ev]({ target: node, preventDefault() {} });
        for (const fn of listeners.get(ev) || []) fn({ target: node, preventDefault() {} });
      },
      showModal() { node.open = true; },
      close() { node.open = false; }
    };
    nodes.set(id, node);
    return node;
  };

  for (const [, tag, id] of html.matchAll(/<([a-z0-9-]+)\b[^>]*\bid="([^"]+)"/gi)) {
    if (!nodes.has(id)) makeNode(id, tag);
  }
  const winListeners = new Map();
  const storageMap = new Map();
  let storageWriteCount = 0;
  const clipboardWrites = [];
  const shareCalls = [];
  let shareThrowAbort = false;
  const csvDownloads = [];
  let printCount = 0;
  const loc = { hash: '', search: '', pathname: '/es-maternidad-guarderia/', protocol: 'https:', origin: 'https://peterkuo.github.io' };

  const ctx = {
    RELEASE: 'v001',
    console,
    setTimeout,
    clearTimeout,
    Blob,
    URL: Object.assign(URL, {
      createObjectURL: blob => { csvDownloads.push(blob); return 'blob:mock-csv'; },
      revokeObjectURL: () => {}
    }),
    URLSearchParams,
    location: loc,
    history: { state: null, replaceState(_s, _t, u) { if (typeof u === 'string' && !u.includes('#')) loc.hash = ''; } },
    navigator: {
      languages: ['es-ES'],
      language: 'es-ES',
      clipboard: { writeText: async txt => { clipboardWrites.push(txt); } },
      share: async payload => {
        shareCalls.push(payload);
        if (shareThrowAbort) {
          const e = new Error('User cancelled');
          e.name = 'AbortError';
          throw e;
        }
      }
    },
    localStorage: {
      getItem: k => (storageMap.has(k) ? storageMap.get(k) : null),
      setItem: (k, v) => { storageWriteCount += 1; storageMap.set(k, String(v)); },
      removeItem: k => storageMap.delete(k)
    },
    document: {
      title: 'Deducción por Maternidad y Guardería (ES · IRPF 2026)',
      documentElement: { lang: 'es-ES', dir: 'ltr' },
      body: { append: () => {}, appendChild: () => {} },
      getElementById: id => nodes.get(id) || null,
      querySelector: sel => (sel === 'dialog' ? nodes.get('helpDialog') : null),
      querySelectorAll: () => [],
      createElement: tag => ({ tagName: tag.toUpperCase(), href: '', download: '', style: {}, setAttribute(k, v) { this[k] = v; }, click() { csvDownloads.push(this.download); }, remove() {} }),
      addEventListener: () => {}
    },
    window: null
  };
  ctx.window = {
    location: loc,
    addEventListener(ev, fn) {
      if (!winListeners.has(ev)) winListeners.set(ev, []);
      winListeners.get(ev).push(fn);
    },
    dispatch(ev) {
      for (const fn of winListeners.get(ev) || []) fn({ target: ctx.window });
    },
    print() { printCount += 1; }
  };
  ctx.print = () => { printCount += 1; };
  ctx.globalThis = ctx;
  ctx.self = ctx;

  for (const file of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
    runInNewContext(read(file), ctx, { filename: file });
  }

  // 1. Strict opt-in storage: 0 localStorage writes on boot or on normal edits before opt-in!
  assert.equal(storageWriteCount, 0, 'Must perform 0 localStorage writes before user opts in');
  assert.equal(nodes.get('traceRuleVal').textContent, 'es-irpf-art81-2026');
  assert.equal(nodes.get('heroNetOut').textContent, '+1.000,00\u00a0€');

  // Edit a dropdown & numeric input — still 0 localStorage writes!
  nodes.get('birthYearIn').value = '2023';
  nodes.get('birthYearIn').dispatch('change');
  nodes.get('birthMonthIn').value = '1';
  nodes.get('birthMonthIn').dispatch('change');
  nodes.get('modelo140In').value = '0.00';
  nodes.get('modelo140In').dispatch('input');
  assert.equal(storageWriteCount, 0, 'Still 0 writes before opt-in');
  assert.equal(nodes.get('heroNetOut').textContent, '+666,67\u00a0€');

  // 2. Preserve invalid draft on select/toggle changes!
  nodes.get('grossGuarderiaIn').value = 'abc-invalid';
  nodes.get('grossGuarderiaIn').dispatch('input');
  assert.equal(nodes.get('heroNetOut').textContent, '—');
  assert.equal(nodes.get('traceRuleVal').textContent, '—');
  assert.equal(nodes.get('exportCsvBtn').disabled, true);
  assert.equal(nodes.get('printBtn').disabled, true);

  nodes.get('birthMonthIn').value = '3';
  nodes.get('birthMonthIn').dispatch('change');
  assert.equal(nodes.get('heroNetOut').textContent, '—', 'Invalid draft must stay retracted across select change');
  assert.equal(nodes.get('grossGuarderiaIn').value, 'abc-invalid', 'Invalid draft text must be preserved');

  // Restore valid input
  nodes.get('grossGuarderiaIn').value = '2400.00';
  nodes.get('grossGuarderiaIn').dispatch('input');
  assert.equal(nodes.get('heroNetOut').textContent, '+866,67\u00a0€');

  // 3. Invalid hash retracts & empty-# recovers!
  loc.hash = '#bad=1';
  ctx.window.dispatch('hashchange');
  assert.equal(nodes.get('heroNetOut').textContent, '—');
  assert.equal(nodes.get('traceRuleVal').textContent, '—');

  loc.hash = '';
  ctx.window.dispatch('hashchange');
  assert.equal(nodes.get('heroNetOut').textContent, '+866,67\u00a0€');

  // 4. Clean share (default OFF) sends ONLY title + clean URL (no text/summary, no # hash)
  await nodes.get('shareBtn').onclick();
  assert.equal(shareCalls.length, 1);
  assert.equal(shareCalls[0].text, undefined, 'Clean share must NOT include private summary');
  assert.equal(shareCalls[0].url, 'https://peterkuo.github.io/es-maternidad-guarderia/');

  // AbortError returns cleanly with ZERO clipboard fallback!
  shareThrowAbort = true;
  const clipBefore = clipboardWrites.length;
  await nodes.get('shareBtn').onclick();
  assert.equal(clipboardWrites.length, clipBefore, 'AbortError must not fall back to clipboard');
  shareThrowAbort = false;

  // Enable #shareIncludeScenarioBtn -> includes summary + scenario hash
  nodes.get('shareIncludeScenarioBtn').dispatch('click');
  await nodes.get('shareBtn').onclick();
  assert.ok(shareCalls.at(-1).text.includes('es-irpf-art81-2026'));
  assert.ok(shareCalls.at(-1).url.includes('#by=2023'));

  // 5. Copy Summary, Export CSV, and Print onclick handlers work
  assert.equal(typeof nodes.get('copySummaryBtn').onclick, 'function');
  assert.equal(typeof nodes.get('exportCsvBtn').onclick, 'function');
  assert.equal(typeof nodes.get('printBtn').onclick, 'function');

  await nodes.get('copySummaryBtn').onclick();
  assert.equal(clipboardWrites.length, 1);
  assert.match(clipboardWrites[0], /es-irpf-art81-2026/);

  nodes.get('exportCsvBtn').onclick();
  assert.ok(csvDownloads.includes('es-maternidad-guarderia-es-irpf-art81-2026.csv'));
  const csvBlob = csvDownloads.find(x => x instanceof Blob);
  assert.ok(csvBlob);
  assert.match(await csvBlob.text(), /Net Annual Renta Settlement,866\.67,EUR/);

  nodes.get('printBtn').onclick();
  assert.equal(printCount, 1);

  // 6. Opt-in storage toggle writes on enable and clears completely + resets Undo/Redo on disable (P1-01)
  nodes.get('saveLocalBtn').dispatch('click');
  assert.ok(storageWriteCount > 0);
  assert.equal(storageMap.get('es-maternidad-guarderia.storageOptIn'), '1');
  nodes.get('saveLocalBtn').dispatch('click');
  assert.equal(storageMap.has('es-maternidad-guarderia.storageOptIn'), false);
  assert.equal(storageMap.has('es-maternidad-guarderia.state.v1'), false);
  assert.equal(nodes.get('undoStepBtn').disabled, true, 'Opt-out must clear undo stack');

  // 7. P0-01: Keystroke-by-keystroke typing of 1234.56 and 1234,56 must NEVER reformat mid-typing!
  const grossEl = nodes.get('grossGuarderiaIn');
  grossEl.dispatch('focus');
  for (const step of ['1', '12', '123', '1234', '1234.', '1234.5', '1234.56']) {
    grossEl.value = step;
    grossEl.dispatch('input');
    assert.equal(grossEl.value, step, `Mid-typing "${step}" must not be overwritten`);
  }
  grossEl.dispatch('blur');
  assert.equal(grossEl.value, '1234.56');

  grossEl.dispatch('focus');
  for (const step of ['1', '12', '123', '1234', '1234,', '1234,5', '1234,56']) {
    grossEl.value = step;
    grossEl.dispatch('input');
    assert.equal(grossEl.value, step, `Mid-typing comma "${step}" must not be overwritten`);
  }
  grossEl.dispatch('blur');
  assert.equal(grossEl.value, '1234.56');

  // 8. P1-01: Clear Saved clears Undo/Redo & Toast Undo so €1,234.56 cannot be resurrected!
  nodes.get('saveLocalBtn').dispatch('click');
  nodes.get('clearSavedBtn').dispatch('click');
  assert.equal(nodes.get('undoStepBtn').disabled, true, 'Clear Saved must disable Undo');
  assert.equal(nodes.get('redoStepBtn').disabled, true, 'Clear Saved must disable Redo');
  nodes.get('undoStepBtn').dispatch('click');
  assert.equal(nodes.get('grossGuarderiaIn').value, '3600.00', 'Undo after Clear Saved must not resurrect €1,234.56');

  // 9. P1-02: Partial-year IMV retracts outputs cleanly with statutory notice
  nodes.get('imvIncompatibleIn').value = 'partial_year';
  nodes.get('imvIncompatibleIn').dispatch('change');
  assert.equal(nodes.get('heroNetOut').textContent, '—');
  assert.equal(nodes.get('traceRuleVal').textContent, '—');
  assert.equal(nodes.get('validationMsg').hidden, false);
  nodes.get('imvIncompatibleIn').value = '0';
  nodes.get('imvIncompatibleIn').dispatch('change');
  assert.equal(nodes.get('heroNetOut').textContent, '+1.000,00\u00a0€');
});

test('P1-03 cross-field contradictions strictly rejected in computeEsMaternidad', () => {
  // 1. guarderiaStartMonth > guarderiaEndMonth (both > 0)
  const r1 = computeEsMaternidad({ guarderiaStartMonth: 9, guarderiaEndMonth: 6 });
  assert.equal(r1.ok, false);
  assert.equal(r1.reason, 'guarderia-start-after-end');

  // 2. Half-specified guardería range (0 + 8, or 1 + 0)
  const r2a = computeEsMaternidad({ guarderiaStartMonth: 0, guarderiaEndMonth: 8 });
  assert.equal(r2a.ok, false);
  assert.equal(r2a.reason, 'half-specified-guarderia-range');
  const r2b = computeEsMaternidad({ guarderiaStartMonth: 1, guarderiaEndMonth: 0 });
  assert.equal(r2b.ok, false);
  assert.equal(r2b.reason, 'half-specified-guarderia-range');

  // 3. ss_post_birth_30d + birthYear 2026 + thresholdMonth < birthMonth
  const r3a = computeEsMaternidad({
    birthYear: '2026',
    birthMonth: 7,
    eligibilityPath: 'ss_post_birth_30d',
    thresholdMonth: 5
  });
  assert.equal(r3a.ok, false);
  assert.equal(r3a.reason, 'threshold-before-birth-month');

  const r3b = computeEsMaternidad({
    birthYear: '2026',
    birthMonth: 7,
    eligibilityPath: 'ss_post_birth_30d',
    thresholdMonth: 0
  });
  assert.equal(r3b.ok, false);
  assert.equal(r3b.reason, 'threshold-before-birth-month');

  // 4. IMV partial_year explicitly blocked
  const r4 = computeEsMaternidad({ imvIncompatible: 'partial_year' });
  assert.equal(r4.ok, false);
  assert.equal(r4.reason, 'imv-partial-year-out-of-scope');
});

test('P1-04 corrupted stored snapshot rejected as a whole, shows storageBanner, retracts, and recovers on click', () => {
  const html = read('index.html');
  const nodes = new Map();
  for (const [, tag, id] of html.matchAll(/<([a-z0-9-]+)\b[^>]*\bid="([^"]+)"/gi)) {
    const listeners = new Map();
    const classes = new Set();
    const node = {
      id,
      tagName: tag.toUpperCase(),
      value: '',
      textContent: '',
      innerHTML: '',
      hidden: id === 'storageBanner',
      disabled: false,
      dataset: {},
      style: {},
      classList: { add: c => classes.add(c), remove: c => classes.delete(c), toggle: () => {} },
      setAttribute() {},
      appendChild() {},
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      dispatch(ev) {
        for (const fn of listeners.get(ev) || []) fn({ target: node, preventDefault() {} });
      }
    };
    nodes.set(id, node);
  }
  const storageMap = new Map([
    ['es-maternidad-guarderia.storageOptIn', '1'],
    ['es-maternidad-guarderia.state.v1', JSON.stringify({
      schemaVersion: 1,
      state: {
        birthYear: '2024',
        birthMonth: 99, // CORRUPTED field!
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
      }
    })]
  ]);
  const loc = { hash: '', search: '', pathname: '/', protocol: 'https:', origin: 'https://peterkuo.github.io' };
  const ctx = {
    RELEASE: 'v001',
    console,
    setTimeout,
    clearTimeout,
    URLSearchParams,
    location: loc,
    history: { state: null, replaceState() {} },
    navigator: { languages: ['es-ES'], language: 'es-ES' },
    localStorage: {
      getItem: k => (storageMap.has(k) ? storageMap.get(k) : null),
      setItem: (k, v) => storageMap.set(k, String(v)),
      removeItem: k => storageMap.delete(k)
    },
    document: {
      title: 'Test',
      documentElement: { lang: 'es-ES', dir: 'ltr' },
      body: { append() {} },
      getElementById: id => nodes.get(id) || null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ setAttribute() {}, style: {} }),
      addEventListener() {}
    },
    window: { location: loc, addEventListener() {} }
  };
  ctx.globalThis = ctx;
  ctx.self = ctx;

  for (const file of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
    runInNewContext(read(file), ctx, { filename: file });
  }

  assert.equal(nodes.get('storageBanner').hidden, false, 'Corrupted snapshot must reveal #storageBanner');
  assert.equal(nodes.get('heroNetOut').textContent, '—', 'Corrupted snapshot must retract derived outputs');
  assert.equal(nodes.get('traceRuleVal').textContent, '—');

  nodes.get('recoverStorageBtn').dispatch('click');
  assert.equal(nodes.get('storageBanner').hidden, true);
  assert.equal(storageMap.has('es-maternidad-guarderia.state.v1'), false);
  assert.equal(nodes.get('heroNetOut').textContent, '+1.000,00\u00a0€');
});
