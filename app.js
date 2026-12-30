'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof EsMaternidadCalc !== 'undefined' ? EsMaternidadCalc : null);

if (!calcMod) {
  throw new Error('EsMaternidadCalc (calc.js) must be loaded before app.js');
}

const {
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
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  // R266 guardrail: EVERY derived output node (including traceRuleVal) retracts to '—' on invalid state/draft/hash.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroNetOut', 'heroSubOut',
    'barBaseVal', 'barGrdVal', 'barM140Val', 'barNetVal',
    'baseOut', 'baseSub',
    'grdOut', 'grdSub',
    'totalOut', 'totalSub',
    'm140Out', 'm140Sub',
    'ageWindowOut', 'expenseCapOut', 'boostCapOut',
    'traceRuleVal'
  ]);

  const OPTIN_KEY = 'es-maternidad-guarderia.storageOptIn';
  const STORAGE_KEY = 'es-maternidad-guarderia.state.v1';
  const LANG_STORAGE_KEY = 'es-maternidad-guarderia.language';

  let storageOptIn = false;
  let shareIncludeScenario = false;
  let langPref = 'auto';
  let activeLang = 'es-ES';
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let storageCorruptError = false;
  let undoStack = [];
  let redoStack = [];
  let toastUndoSnapshot = null;
  let lastValidResult = null;
  let activeHashError = null;
  let toastTimer = null;

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[activeLang] || messages['es-ES'])) || {};
    return dict[key] ?? (typeof messages !== 'undefined' && messages['es-ES']?.[key]) ?? key;
  }

  // P1-04: Strict whole-snapshot storage validation — reject entire snapshot if ANY field is corrupted/unknown/out-of-range!
  function safeStorageNormalize(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const proto = Object.getPrototypeOf(raw);
    if (proto !== Object.prototype && proto !== null) return null;
    const expectedKeys = Object.keys(DEFAULT_STATE);
    const ownKeys = Object.keys(raw);
    if (ownKeys.length !== expectedKeys.length) return null;
    for (const k of expectedKeys) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return null;
    }
    const validInt = (v, min, max) => typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max;
    if (!VALID_BIRTH_YEARS.includes(raw.birthYear)) return null;
    if (!validInt(raw.birthMonth, 1, 12)) return null;
    if (!VALID_ELIGIBILITY_PATHS.includes(raw.eligibilityPath)) return null;
    if (!validInt(raw.thresholdMonth, 0, 12)) return null;
    if (!VALID_IMV_FLAGS.includes(raw.imvIncompatible)) return null;
    if (!validInt(raw.infantilStartMonth, 1, 12)) return null;
    if (!validInt(raw.guarderiaStartMonth, 0, 12)) return null;
    if (!validInt(raw.guarderiaEndMonth, 0, 12)) return null;
    if (!validInt(raw.grossGuarderiaPaidCents, 0, MAX_GUARDERIA_EXPENSE_CENTS)) return null;
    if (!validInt(raw.exemptChequeGuarderiaCents, 0, MAX_GUARDERIA_EXPENSE_CENTS)) return null;
    if (!validInt(raw.publicSubsidiesCents, 0, MAX_GUARDERIA_EXPENSE_CENTS)) return null;
    if (!validInt(raw.modelo140AdvancesCents, 0, MAX_MODELO140_CENTS)) return null;
    return {
      birthYear: raw.birthYear,
      birthMonth: raw.birthMonth,
      eligibilityPath: raw.eligibilityPath,
      thresholdMonth: raw.thresholdMonth,
      imvIncompatible: raw.imvIncompatible,
      infantilStartMonth: raw.infantilStartMonth,
      guarderiaStartMonth: raw.guarderiaStartMonth,
      guarderiaEndMonth: raw.guarderiaEndMonth,
      grossGuarderiaPaidCents: raw.grossGuarderiaPaidCents,
      exemptChequeGuarderiaCents: raw.exemptChequeGuarderiaCents,
      publicSubsidiesCents: raw.publicSubsidiesCents,
      modelo140AdvancesCents: raw.modelo140AdvancesCents
    };
  }

  function clearHistory() {
    undoStack = [];
    redoStack = [];
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    syncUndoButtons();
  }

  function clearAllAppStorage() {
    try {
      for (const k of [
        OPTIN_KEY,
        STORAGE_KEY,
        LANG_STORAGE_KEY,
        'es-maternidad-guarderia.state.v2',
        'es-maternidad-guarderia.state.v2.mirror'
      ]) {
        localStorage.removeItem(k);
      }
    } catch { /* ignore */ }
  }

  // Strict opt-in storage: NEVER write localStorage unless user explicitly enabled Save on this device!
  function saveStateIfOptIn() {
    if (!storageOptIn) return;
    try {
      localStorage.setItem(OPTIN_KEY, '1');
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 1, state }));
    } catch { /* ignore */ }
  }

  function loadInitialStorageAndLang() {
    const urlLang = typeof matchLanguage === 'function'
      ? matchLanguage(new URLSearchParams(location.search).get('lang'))
      : null;
    try {
      if (localStorage.getItem(OPTIN_KEY) === '1') {
        storageOptIn = true;
        const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
        if (savedLang === 'es-ES' || savedLang === 'en' || savedLang === 'auto') {
          langPref = savedLang;
        }
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          const normalized = parsed && parsed.schemaVersion === 1 ? safeStorageNormalize(parsed.state) : null;
          if (normalized) {
            state = normalized;
          } else {
            storageCorruptError = true;
            if (el('storageBanner')) el('storageBanner').hidden = false;
          }
        }
      }
    } catch {
      storageCorruptError = true;
      if (el('storageBanner')) el('storageBanner').hidden = false;
    }

    if (urlLang) {
      langPref = urlLang;
      activeLang = urlLang;
    } else if (langPref === 'auto') {
      activeLang = typeof detectLanguage === 'function'
        ? detectLanguage(navigator.languages || [navigator.language || 'es-ES'], 'es-ES')
        : 'es-ES';
    } else {
      activeLang = langPref;
    }

    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  function applyLanguage() {
    document.documentElement.lang = activeLang;
    document.documentElement.dir = 'ltr';
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (key && messages[activeLang] && messages[activeLang][key]) {
        node.textContent = messages[activeLang][key];
      }
    }
    const langSel = el('language');
    if (langSel && typeof document.createElement === 'function') {
      langSel.innerHTML = '';
      const opts = [
        ['auto', t('auto')],
        ['es-ES', messages['es-ES'].name],
        ['en', messages.en.name]
      ];
      for (const [val, label] of opts) {
        const o = document.createElement('option');
        o.value = val;
        o.textContent = label;
        if (val === langPref) o.selected = true;
        if (typeof langSel.appendChild === 'function') langSel.appendChild(o);
      }
      langSel.value = langPref;
    }
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'es-maternidad-guarderia', v: ver, lang: activeLang });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    const moreApps = el('moreApps');
    if (moreApps) moreApps.setAttribute('aria-label', t('moreAppsAria'));
    if (el('version') && typeof RELEASE === 'string') el('version').textContent = RELEASE;
    if (el('activeVersion') && typeof RELEASE === 'string') el('activeVersion').textContent = RELEASE;
  }

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 2800);
  }

  function pushUndo(prev) {
    undoStack.push({ ...prev });
    if (undoStack.length > 40) undoStack.shift();
    redoStack = [];
    syncUndoButtons();
  }

  function syncUndoButtons() {
    if (el('undoStepBtn')) el('undoStepBtn').disabled = undoStack.length === 0;
    if (el('redoStepBtn')) el('redoStepBtn').disabled = redoStack.length === 0;
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['fullYearBoth', 'presetFullYearBtn'],
    ['turn3JanGuarderia', 'presetTurn3JanBtn'],
    ['chequeGuarderiaCap', 'presetChequeCapBtn'],
    ['postBirth30dBoost', 'presetBoost30dBtn']
  ];

  function statesMatch(a, b) {
    return a.birthYear === b.birthYear &&
      a.birthMonth === b.birthMonth &&
      a.eligibilityPath === b.eligibilityPath &&
      a.thresholdMonth === b.thresholdMonth &&
      a.imvIncompatible === b.imvIncompatible &&
      a.infantilStartMonth === b.infantilStartMonth &&
      a.guarderiaStartMonth === b.guarderiaStartMonth &&
      a.guarderiaEndMonth === b.guarderiaEndMonth &&
      a.grossGuarderiaPaidCents === b.grossGuarderiaPaidCents &&
      a.exemptChequeGuarderiaCents === b.exemptChequeGuarderiaCents &&
      a.publicSubsidiesCents === b.publicSubsidiesCents &&
      a.modelo140AdvancesCents === b.modelo140AdvancesCents;
  }

  function syncControlsFromState() {
    if (el('birthYearIn')) el('birthYearIn').value = state.birthYear;
    if (el('birthMonthIn')) el('birthMonthIn').value = String(state.birthMonth);
    if (el('eligibilityPathIn')) el('eligibilityPathIn').value = state.eligibilityPath;
    if (el('thresholdMonthIn')) el('thresholdMonthIn').value = String(state.thresholdMonth);
    if (el('imvIncompatibleIn')) el('imvIncompatibleIn').value = state.imvIncompatible;
    if (el('infantilStartIn')) el('infantilStartIn').value = String(state.infantilStartMonth);
    if (el('grdStartIn')) el('grdStartIn').value = String(state.guarderiaStartMonth);
    if (el('grdEndIn')) el('grdEndIn').value = String(state.guarderiaEndMonth);

    if (el('thresholdRow')) el('thresholdRow').hidden = state.eligibilityPath !== 'ss_post_birth_30d';
    if (el('infantilRow')) el('infantilRow').hidden = state.birthYear !== '2023';

    if (el('grossGuarderiaIn') && editingDomId !== 'grossGuarderiaIn' && !Object.prototype.hasOwnProperty.call(drafts, 'grossGuarderiaPaidEur')) {
      el('grossGuarderiaIn').value = formatCentsForInput(state.grossGuarderiaPaidCents);
    }
    if (el('exemptChequeIn') && editingDomId !== 'exemptChequeIn' && !Object.prototype.hasOwnProperty.call(drafts, 'exemptChequeGuarderiaEur')) {
      el('exemptChequeIn').value = formatCentsForInput(state.exemptChequeGuarderiaCents);
    }
    if (el('publicSubsidiesIn') && editingDomId !== 'publicSubsidiesIn' && !Object.prototype.hasOwnProperty.call(drafts, 'publicSubsidiesEur')) {
      el('publicSubsidiesIn').value = formatCentsForInput(state.publicSubsidiesCents);
    }
    if (el('modelo140In') && editingDomId !== 'modelo140In' && !Object.prototype.hasOwnProperty.call(drafts, 'modelo140AdvancesEur')) {
      el('modelo140In').value = formatCentsForInput(state.modelo140AdvancesCents);
    }

    el('grossGuarderiaIn')?.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, 'grossGuarderiaPaidEur'));
    el('exemptChequeIn')?.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, 'exemptChequeGuarderiaEur'));
    el('publicSubsidiesIn')?.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, 'publicSubsidiesEur'));
    el('modelo140In')?.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, 'modelo140AdvancesEur'));

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barBaseFill', 'barGrdFill', 'barM140Fill', 'barNetFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    if (reason === 'imv-partial-year-out-of-scope') return t('errImvPartialYear');
    if (reason === 'half-specified-guarderia-range') return t('errGrdRangeHalf');
    if (reason === 'guarderia-start-after-end') return t('errGrdRangeOrder');
    if (reason === 'threshold-before-birth-month') return t('errThresholdBeforeBirth');
    return t('errInvalidInput');
  }

  function render() {
    syncControlsFromState();

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return { ok: false, retracted: true };
    }

    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return { ok: false, retracted: true };
    }

    const res = evaluateRuntimeWithDrafts(state, drafts);
    if (!res.ok) {
      setRetracted(errorMessageForReason(res.reason));
      return { ok: false, retracted: true };
    }

    lastValidResult = res;
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = '';
      msgEl.hidden = true;
    }
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const isEs = activeLang === 'es-ES';
    const fmt = c => fmtEurCents(c, activeLang);
    const fmtS = c => fmtSignedEurCents(c, activeLang);

    // Hydrate #traceRuleVal strictly from snapshot.ruleSetId
    if (el('traceRuleVal')) el('traceRuleVal').textContent = res.snapshot.ruleSetId;

    const pill = el('statusPill');
    const heroOut = el('heroNetOut');
    if (res.isClawback) {
      pill.textContent = t('statusClawback');
      pill.dataset.status = 'error';
      heroOut.dataset.tone = 'clawback';
    } else if (res.netAnnualRentaSettlementCents > 0) {
      pill.textContent = t('statusCredit');
      pill.dataset.status = 'ok';
      heroOut.dataset.tone = 'credit';
    } else if (!res.isEligibleAny) {
      pill.textContent = t('statusIneligible');
      pill.dataset.status = 'warn';
      heroOut.dataset.tone = 'neutral';
    } else {
      pill.textContent = t('statusSettled');
      pill.dataset.status = 'neutral';
      heroOut.dataset.tone = 'neutral';
    }

    heroOut.textContent = fmtS(res.netAnnualRentaSettlementCents);
    el('heroSubOut').textContent = isEs
      ? `Derecho total ${fmt(res.totalAnnualEntitlementCents)} − Modelo 140 ${fmt(res.modelo140AdvancesCents)}`
      : `Total entitlement ${fmt(res.totalAnnualEntitlementCents)} − Modelo 140 ${fmt(res.modelo140AdvancesCents)}`;

    const maxBar = Math.max(
      res.totalAnnualEntitlementCents,
      res.modelo140AdvancesCents,
      Math.abs(res.netAnnualRentaSettlementCents),
      220000
    );
    const pct = v => `${Math.min(100, Math.max(0, (Math.abs(v) / maxBar) * 100)).toFixed(1)}%`;
    el('barBaseVal').textContent = fmt(res.maternityDeductionCents);
    el('barGrdVal').textContent = fmt(res.guarderiaIncrementCents);
    el('barM140Val').textContent = res.modelo140AdvancesCents > 0 ? `−${fmt(res.modelo140AdvancesCents)}` : fmt(0);
    el('barNetVal').textContent = fmtS(res.netAnnualRentaSettlementCents);
    el('barBaseFill').style.width = pct(res.maternityDeductionCents);
    el('barGrdFill').style.width = pct(res.guarderiaIncrementCents);
    el('barM140Fill').style.width = pct(res.modelo140AdvancesCents);
    el('barNetFill').style.width = pct(res.netAnnualRentaSettlementCents);

    el('baseOut').textContent = fmt(res.maternityDeductionCents);
    el('baseSub').textContent = res.postBirthBoostApplied
      ? (isEs ? `${res.eligibleMaternityMonths} meses × 100 € + 150 € (Art. 81.3)` : `${res.eligibleMaternityMonths}m × €100 + €150 boost (Art. 81.3)`)
      : (isEs ? `${res.eligibleMaternityMonths} meses elegibles × 100 €` : `${res.eligibleMaternityMonths} eligible months × €100`);

    el('grdOut').textContent = fmt(res.guarderiaIncrementCents);
    el('grdSub').textContent = isEs
      ? `${res.eligibleGuarderiaMonths} meses completos · tope ${fmt(res.guarderiaStatutoryCapCents)}`
      : `${res.eligibleGuarderiaMonths} complete months · cap ${fmt(res.guarderiaStatutoryCapCents)}`;

    el('totalOut').textContent = fmt(res.totalAnnualEntitlementCents);
    el('totalSub').textContent = isEs
      ? `Base ${fmt(res.maternityDeductionCents)} + Guardería ${fmt(res.guarderiaIncrementCents)}`
      : `Base ${fmt(res.maternityDeductionCents)} + Guardería ${fmt(res.guarderiaIncrementCents)}`;

    el('m140Out').textContent = fmt(res.modelo140AdvancesCents);
    el('m140Sub').textContent = isEs
      ? `Máx. anticipo legal: ${fmt(res.maxStatutoryModelo140Cents)} (sin guardería)`
      : `Max statutory advance: ${fmt(res.maxStatutoryModelo140Cents)} (base only)`;

    el('ageWindowOut').textContent = state.birthYear === '2023'
      ? (isEs
        ? `Base: ${res.eligibleMaternityMonths}m · Guardería hasta mes ${state.infantilStartMonth - 1} (${res.eligibleGuarderiaMonths}m)`
        : `Base: ${res.eligibleMaternityMonths}m · Guardería thru mo ${state.infantilStartMonth - 1} (${res.eligibleGuarderiaMonths}m)`)
      : (isEs
        ? `Nac. ${state.birthYear}-${String(state.birthMonth).padStart(2, '0')} · Base ${res.eligibleMaternityMonths}m · Guardería ${res.eligibleGuarderiaMonths}m`
        : `Born ${state.birthYear}-${String(state.birthMonth).padStart(2, '0')} · Base ${res.eligibleMaternityMonths}m · Guardería ${res.eligibleGuarderiaMonths}m`);

    el('expenseCapOut').textContent = `${fmt(res.netEligibleGuarderiaExpenseCents)} (${isEs ? 'tope' : 'cap'} ${fmt(res.guarderiaStatutoryCapCents)})`;
    el('boostCapOut').textContent = res.postBirthBoostApplied
      ? `${fmt(res.maternityAnnualCapCents)} (Art. 81.3 · +${fmt(res.postBirthBoostCents)})`
      : `${fmt(res.maternityAnnualCapCents)} (Art. 81.1)`;

    return res;
  }

  function buildSummaryText() {
    if (!lastValidResult) return '';
    const r = lastValidResult;
    const fmt = c => fmtEurCents(c, activeLang);
    const fmtS = c => fmtSignedEurCents(c, activeLang);
    return [
      `${t('appTitle')} (${r.snapshot.ruleSetId})`,
      `${t('kpiBaseLabel')}: ${fmt(r.maternityDeductionCents)} (${r.eligibleMaternityMonths}m${r.postBirthBoostApplied ? ' + €150' : ''})`,
      `${t('kpiGuarderiaLabel')}: ${fmt(r.guarderiaIncrementCents)} (${r.eligibleGuarderiaMonths}m, cap ${fmt(r.guarderiaStatutoryCapCents)}, net exp ${fmt(r.netEligibleGuarderiaExpenseCents)})`,
      `${t('kpiTotalLabel')}: ${fmt(r.totalAnnualEntitlementCents)}`,
      `${t('kpiM140Label')}: ${fmt(r.modelo140AdvancesCents)}`,
      `${t('heroLabel')}: ${fmtS(r.netAnnualRentaSettlementCents)}`
    ].join('\n');
  }

  function buildCleanUrl() {
    return /^https?:$/.test(location.protocol) ? `${location.origin}${location.pathname}` : '';
  }

  async function copyTextSafe(text, successMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return true;
      } catch { /* fallback below */ }
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
      area.remove();
      showToast(ok ? successMsg : t('shareFailed'));
      return ok;
    } catch {
      showToast(t('shareFailed'));
      return false;
    }
  }

  function exportCsv() {
    if (!lastValidResult) return;
    const r = lastValidResult;
    const rows = [
      [{ kind: 'text', value: 'Metric' }, { kind: 'text', value: 'Value' }, { kind: 'text', value: 'Unit' }],
      [{ kind: 'text', value: 'Rule Set' }, { kind: 'text', value: r.snapshot.ruleSetId }, { kind: 'text', value: 'code' }],
      [{ kind: 'text', value: 'Eligible Maternity Months' }, { kind: 'validated-number', minor: BigInt(r.eligibleMaternityMonths), digits: 0 }, { kind: 'text', value: 'months' }],
      [{ kind: 'text', value: 'Post-Birth 30d Boost (Art. 81.3)' }, { kind: 'validated-number', minor: BigInt(r.postBirthBoostCents), digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Base Maternity Deduction' }, { kind: 'validated-number', minor: BigInt(r.maternityDeductionCents), digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Eligible Guarderia Months' }, { kind: 'validated-number', minor: BigInt(r.eligibleGuarderiaMonths), digits: 0 }, { kind: 'text', value: 'months' }],
      [{ kind: 'text', value: 'Guarderia Statutory Cap' }, { kind: 'validated-number', minor: BigInt(r.guarderiaStatutoryCapCents), digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Net Eligible Guarderia Expense' }, { kind: 'validated-number', minor: BigInt(r.netEligibleGuarderiaExpenseCents), digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Guarderia Increment' }, { kind: 'validated-number', minor: BigInt(r.guarderiaIncrementCents), digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Total Annual Entitlement' }, { kind: 'validated-number', minor: BigInt(r.totalAnnualEntitlementCents), digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Modelo 140 Advances Received' }, { kind: 'validated-number', minor: BigInt(r.modelo140AdvancesCents), digits: 2 }, { kind: 'text', value: 'EUR' }],
      [{ kind: 'text', value: 'Net Annual Renta Settlement' }, { kind: 'validated-number', minor: BigInt(r.netAnnualRentaSettlementCents), digits: 2 }, { kind: 'text', value: 'EUR' }]
    ];
    const csvText = CalculatorKit.serializeCsvWithBom(rows);
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `es-maternidad-guarderia-${r.snapshot.ruleSetId}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  }

  // Mutate state while PRESERVING any active invalid numeric drafts!
  function commitStatePatch(patch) {
    clearHashErrorOnUserAction();
    const prev = { ...state };
    state = { ...state, ...patch };
    pushUndo(prev);
    saveStateIfOptIn();
    render();
  }

  function wireMoneyInput(domId, draftKey, stateKey, maxCents) {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => {
      editingDomId = domId;
    });
    inp.addEventListener('input', e => {
      editingDomId = domId;
      clearHashErrorOnUserAction();
      const raw = e.target.value;
      const parsed = parseEurCentsStrict(raw, { min: 0, max: maxCents });
      if (parsed === null) {
        drafts[draftKey] = raw;
      } else {
        delete drafts[draftKey];
        if (state[stateKey] !== parsed) {
          pushUndo(state);
          state = { ...state, [stateKey]: parsed };
          saveStateIfOptIn();
        }
      }
      render();
    });
    inp.addEventListener('blur', () => {
      if (editingDomId === domId) editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatCentsForInput(state[stateKey]);
      }
    });
  }

  function wireEvents() {
    el('birthYearIn')?.addEventListener('change', e => commitStatePatch({ birthYear: e.target.value }));
    el('birthMonthIn')?.addEventListener('change', e => commitStatePatch({ birthMonth: Number(e.target.value) }));
    el('eligibilityPathIn')?.addEventListener('change', e => commitStatePatch({ eligibilityPath: e.target.value }));
    el('thresholdMonthIn')?.addEventListener('change', e => commitStatePatch({ thresholdMonth: Number(e.target.value) }));
    el('imvIncompatibleIn')?.addEventListener('change', e => commitStatePatch({ imvIncompatible: e.target.value }));
    el('infantilStartIn')?.addEventListener('change', e => commitStatePatch({ infantilStartMonth: Number(e.target.value) }));
    el('grdStartIn')?.addEventListener('change', e => commitStatePatch({ guarderiaStartMonth: Number(e.target.value) }));
    el('grdEndIn')?.addEventListener('change', e => commitStatePatch({ guarderiaEndMonth: Number(e.target.value) }));

    wireMoneyInput('grossGuarderiaIn', 'grossGuarderiaPaidEur', 'grossGuarderiaPaidCents', MAX_GUARDERIA_EXPENSE_CENTS);
    wireMoneyInput('exemptChequeIn', 'exemptChequeGuarderiaEur', 'exemptChequeGuarderiaCents', MAX_GUARDERIA_EXPENSE_CENTS);
    wireMoneyInput('publicSubsidiesIn', 'publicSubsidiesEur', 'publicSubsidiesCents', MAX_GUARDERIA_EXPENSE_CENTS);
    wireMoneyInput('modelo140In', 'modelo140AdvancesEur', 'modelo140AdvancesCents', MAX_MODELO140_CENTS);

    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.addEventListener('click', () => {
        editingDomId = null;
        clearHashErrorOnUserAction();
        drafts = {};
        const prev = { ...state };
        state = { ...SCENARIO_PRESETS[presetKey] };
        pushUndo(prev);
        saveStateIfOptIn();
        render();
      });
    }

    el('undoStepBtn')?.addEventListener('click', () => {
      if (!undoStack.length) return;
      editingDomId = null;
      redoStack.push({ ...state });
      state = undoStack.pop();
      drafts = {};
      clearHashErrorOnUserAction();
      syncUndoButtons();
      saveStateIfOptIn();
      render();
    });

    el('redoStepBtn')?.addEventListener('click', () => {
      if (!redoStack.length) return;
      editingDomId = null;
      undoStack.push({ ...state });
      state = redoStack.pop();
      drafts = {};
      clearHashErrorOnUserAction();
      syncUndoButtons();
      saveStateIfOptIn();
      render();
    });

    el('saveLocalBtn')?.addEventListener('click', () => {
      storageOptIn = !storageOptIn;
      el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
      if (storageOptIn) {
        saveStateIfOptIn();
        try { localStorage.setItem(LANG_STORAGE_KEY, langPref); } catch {}
      } else {
        clearAllAppStorage();
        clearHistory();
      }
    });

    el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
      shareIncludeScenario = !shareIncludeScenario;
      el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
    });

    // Clean share: NEVER include private summary or # scenario hash unless #shareIncludeScenarioBtn is ON.
    // Catch AbortError and return immediately without clipboard fallback!
    if (el('shareBtn')) {
      el('shareBtn').onclick = async () => {
        if (!lastValidResult) return;
        const base = buildCleanUrl();
        const url = shareIncludeScenario && base ? `${base}${encodeScenarioHash(state)}` : base;
        const title = document.title;
        const payload = shareIncludeScenario
          ? (url ? { title, text: buildSummaryText(), url } : { title, text: buildSummaryText() })
          : (url ? { title, url } : { title });
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(payload);
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        const fallback = shareIncludeScenario
          ? (url ? `${buildSummaryText()}\n${url}` : buildSummaryText())
          : (url || title);
        await copyTextSafe(fallback, t('shareCopied'));
      };
    }

    if (el('share')) {
      el('share').onclick = async () => {
        const cleanUrl = buildCleanUrl();
        const title = document.title;
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(cleanUrl ? { title, url: cleanUrl } : { title });
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        await copyTextSafe(cleanUrl || title, t('shareCopied'));
      };
    }

    if (el('copySummaryBtn')) {
      el('copySummaryBtn').onclick = () => copyTextSafe(buildSummaryText(), t('copied'));
    }
    if (el('exportCsvBtn')) {
      el('exportCsvBtn').onclick = () => exportCsv();
    }
    if (el('printBtn')) {
      el('printBtn').onclick = () => window.print();
    }

    const doReset = () => {
      editingDomId = null;
      storageCorruptError = false;
      if (el('storageBanner')) el('storageBanner').hidden = true;
      toastUndoSnapshot = { ...state };
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      saveStateIfOptIn();
      render();
      showToast(t('toastReset'), { withUndo: true });
    };
    el('resetBtn')?.addEventListener('click', doReset);
    el('errorReset')?.addEventListener('click', () => {
      if (el('errorBanner')) el('errorBanner').hidden = true;
      doReset();
    });

    el('undoBtn')?.addEventListener('click', () => {
      if (!toastUndoSnapshot) return;
      editingDomId = null;
      state = { ...toastUndoSnapshot };
      toastUndoSnapshot = null;
      drafts = {};
      saveStateIfOptIn();
      render();
    });

    const clearSaved = () => {
      editingDomId = null;
      storageOptIn = false;
      storageCorruptError = false;
      clearAllAppStorage();
      clearHistory();
      if (el('storageBanner')) el('storageBanner').hidden = true;
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      render();
      showToast(t('toastSavedClear'));
    };
    el('clearSavedBtn')?.addEventListener('click', clearSaved);
    el('recoverStorageBtn')?.addEventListener('click', clearSaved);

    el('help')?.addEventListener('click', () => {
      const dlg = el('helpDialog');
      if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
    });

    el('language')?.addEventListener('change', e => {
      const val = e.target.value;
      langPref = (val === 'es-ES' || val === 'en') ? val : 'auto';
      activeLang = langPref === 'auto'
        ? detectLanguage(navigator.languages || [navigator.language || 'es-ES'], 'es-ES')
        : langPref;
      if (storageOptIn) {
        try { localStorage.setItem(LANG_STORAGE_KEY, langPref); } catch {}
      }
      applyLanguage();
      render();
    });

    // Mobile tabs
    const grid = document.querySelector('.workbench-grid');
    for (const btn of document.querySelectorAll('.tab-btn')) {
      btn.addEventListener('click', () => {
        if (grid) grid.dataset.activeTab = btn.dataset.tab;
        for (const b of document.querySelectorAll('.tab-btn')) {
          b.classList.toggle('is-active', b === btn);
        }
      });
    }

    // Empty-# recovery & hashchange support (R266)
    window.addEventListener('hashchange', () => {
      const status = parseScenarioHashStatus(location.hash);
      if (status.status === 'empty') {
        activeHashError = null;
        render();
      } else if (status.status === 'invalid') {
        activeHashError = status.reason || 'invalid-hash';
        render();
      } else if (status.status === 'valid' && status.state) {
        editingDomId = null;
        activeHashError = null;
        drafts = {};
        state = { ...status.state };
        render();
      }
    });
  }

  loadInitialStorageAndLang();
  applyLanguage();
  if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());
  wireEvents();
  syncUndoButtons();
  render();

  globalThis.webAppCanReload = () => Object.keys(drafts).length === 0;
}

if (isNodeCjs) {
  module.exports = {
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
  };
}
})();
