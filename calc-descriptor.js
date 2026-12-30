'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "es-maternidad-guarderia",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ES",
    "jurisdiction": "ES-Territorio-Comun",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Agencia Estatal de Administración Tributaria (AEAT) — Ley 35/2006 (LIRPF Art. 81, DT 37 & Art. 42.3), Ley 31/2022 Art. 64, STS 7/2024 & 8/2024, RD 253/2025 & Orden HAC/682/2025",
    "officialUrl": "https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2024/c18-cuota-diferencial-resultado-declaracion/deduccion-maternidad.html",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Madrid",
    "sources": [
      "BOE — Ley 35/2006 (LIRPF) Art. 81 (81.1 base €1,200/yr = €100/mo, 81.2 guardería €1,000/yr proportional by complete months & year-turning-3 extension through month prior to 2nd cycle Educación Infantil, 81.3 para. 2 +€150 post-birth 30-day boost raising annual base cap to €1,350, 81.3 para. 3 Modelo 140 monthly advance), DT 37 (pre-2023 IMV transitional rule) & Art. 42.3.b/d (exempt employer cheque guardería).",
      "BOE — Ley 31/2022 Art. 64 (PGE 2023): Unemployment benefit at birth eligibility, elimination of Social Security contribution cap, 30-day post-birth registration path + €150 boost, and IMV child supplement incompatibility.",
      "BOE — Real Decreto 253/2025 (BOE-A-2025-6599) & Tribunal Supremo STS 7/2024 & STS 8/2024: Municipal/sectoral opening-license guarderías qualify alongside educational-authority centers for the Art. 81.2 increment.",
      "BOE — Orden HAC/682/2025 (BOE-A-2025-13411) & AEAT Sede Electrónica (Manual Práctico de Renta, Modelo 140 & Modelo 233): Informative reporting of complete months and non-subsidized childcare expenses."
    ],
    "exclusions": [
      "Common-territory Spain (territorio común) IRPF Art. 81 only — excludes Foral tax territories (País Vasco and Navarra) and autonomic/regional IRPF childcare deductions (deducciones autonómicas).",
      "Biological birth age window (< 3 years + year-turning-3 guardería extension) only in v1 — adoption and foster-care (adopción o acogimiento) 36-month registration-date windows and partial-year IMV child supplement calendars are explicitly excluded from v1 scope.",
      "Pre-2023 IMV child supplement transitional coexistence (LIRPF DT 37) and retroactive pre-2024 rectification claims are excluded from v1."
    ],
    "assumptions": [
      "All monetary amounts are computed in exact integer euro-cents using BigInt with statutory HALF_UP rounding (zero floating-point drift).",
      "Guardería increment uses exact proportional math (€1,000 × eligibleCompleteMonths / 12) intersected month-by-month with Art. 81 eligibility, while annual qualifying expense cap includes all qualifying expenses paid in the tax year.",
      "Default 2nd cycle Educación Infantil start month is September (9), editable for local/autonomous community schedules; single-child per scenario."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "es-irpf-art81-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "es2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "birthYear",
      "type": "enum",
      "options": [
        "2023",
        "2024",
        "2025",
        "2026"
      ],
      "default": "2024",
      "privacy": "private",
      "required": true
    },
    {
      "id": "birthMonth",
      "type": "integer",
      "min": "1",
      "max": "12",
      "default": "6",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "eligibilityPath",
      "type": "enum",
      "options": [
        "ss_at_birth",
        "unemployment_at_birth",
        "ss_post_birth_30d",
        "none"
      ],
      "default": "ss_at_birth",
      "privacy": "private",
      "required": true
    },
    {
      "id": "thresholdMonth",
      "type": "integer",
      "min": "0",
      "max": "12",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "imvIncompatible",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "infantilStartMonth",
      "type": "integer",
      "min": "1",
      "max": "12",
      "default": "9",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "guarderiaStartMonth",
      "type": "integer",
      "min": "0",
      "max": "12",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "guarderiaEndMonth",
      "type": "integer",
      "min": "0",
      "max": "12",
      "default": "12",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "grossGuarderiaPaidEur",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "3600.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "exemptChequeGuarderiaEur",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "publicSubsidiesEur",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "modelo140AdvancesEur",
      "type": "money",
      "min": "0",
      "max": "120000",
      "default": "1200.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "fullYearBoth",
      "kind": "official",
      "values": {
        "birthYear": "2024",
        "birthMonth": "6",
        "eligibilityPath": "ss_at_birth",
        "thresholdMonth": "0",
        "imvIncompatible": "0",
        "infantilStartMonth": "9",
        "guarderiaStartMonth": "1",
        "guarderiaEndMonth": "12",
        "grossGuarderiaPaidEur": "3600.00",
        "exemptChequeGuarderiaEur": "0.00",
        "publicSubsidiesEur": "0.00",
        "modelo140AdvancesEur": "1200.00"
      }
    },
    {
      "id": "turn3JanGuarderia",
      "kind": "official",
      "values": {
        "birthYear": "2023",
        "birthMonth": "1",
        "eligibilityPath": "ss_at_birth",
        "thresholdMonth": "0",
        "imvIncompatible": "0",
        "infantilStartMonth": "9",
        "guarderiaStartMonth": "1",
        "guarderiaEndMonth": "8",
        "grossGuarderiaPaidEur": "2400.00",
        "exemptChequeGuarderiaEur": "0.00",
        "publicSubsidiesEur": "0.00",
        "modelo140AdvancesEur": "0.00"
      }
    },
    {
      "id": "chequeGuarderiaCap",
      "kind": "official",
      "values": {
        "birthYear": "2024",
        "birthMonth": "6",
        "eligibilityPath": "ss_at_birth",
        "thresholdMonth": "0",
        "imvIncompatible": "0",
        "infantilStartMonth": "9",
        "guarderiaStartMonth": "1",
        "guarderiaEndMonth": "12",
        "grossGuarderiaPaidEur": "3000.00",
        "exemptChequeGuarderiaEur": "2400.00",
        "publicSubsidiesEur": "0.00",
        "modelo140AdvancesEur": "1200.00"
      }
    },
    {
      "id": "postBirth30dBoost",
      "kind": "official",
      "values": {
        "birthYear": "2025",
        "birthMonth": "6",
        "eligibilityPath": "ss_post_birth_30d",
        "thresholdMonth": "5",
        "imvIncompatible": "0",
        "infantilStartMonth": "9",
        "guarderiaStartMonth": "1",
        "guarderiaEndMonth": "6",
        "grossGuarderiaPaidEur": "1800.00",
        "exemptChequeGuarderiaEur": "0.00",
        "publicSubsidiesEur": "0.00",
        "modelo140AdvancesEur": "0.00"
      }
    }
  ],
  "params": {
    "es2026": {
      "monthlyBaseCents": "10000",
      "baseAnnualCapCents": "120000",
      "postBirthBoostCents": "15000",
      "boostedAnnualCapCents": "135000",
      "guarderiaAnnualMaxCents": "100000",
      "maxGuarderiaExpenseCents": "10000000",
      "maxModelo140Cents": "120000"
    }
  },
  "nodes": [
    {
      "id": "isBirth2023",
      "op": "logic.eq",
      "args": [
        "$in.birthYear",
        "2023"
      ]
    },
    {
      "id": "isBirth2026",
      "op": "logic.eq",
      "args": [
        "$in.birthYear",
        "2026"
      ]
    },
    {
      "id": "matAgeStart",
      "op": "logic.if",
      "args": [
        "$n.isBirth2026",
        "$in.birthMonth",
        "1"
      ]
    },
    {
      "id": "birthMonthMinus1",
      "op": "math.sub",
      "args": [
        "$in.birthMonth",
        "1"
      ]
    },
    {
      "id": "matAgeEnd",
      "op": "logic.if",
      "args": [
        "$n.isBirth2023",
        "$n.birthMonthMinus1",
        "12"
      ]
    },
    {
      "id": "grdAgeStart",
      "op": "logic.if",
      "args": [
        "$n.isBirth2026",
        "$in.birthMonth",
        "1"
      ]
    },
    {
      "id": "infantilMinus1",
      "op": "math.sub",
      "args": [
        "$in.infantilStartMonth",
        "1"
      ]
    },
    {
      "id": "grdAgeEnd",
      "op": "logic.if",
      "args": [
        "$n.isBirth2023",
        "$n.infantilMinus1",
        "12"
      ]
    },
    {
      "id": "isPathNone",
      "op": "logic.eq",
      "args": [
        "$in.eligibilityPath",
        "none"
      ]
    },
    {
      "id": "isImv",
      "op": "logic.eq",
      "args": [
        "$in.imvIncompatible",
        "1"
      ]
    },
    {
      "id": "isExcluded",
      "op": "logic.or",
      "args": [
        "$n.isPathNone",
        "$n.isImv"
      ]
    },
    {
      "id": "notExcluded",
      "op": "logic.not",
      "args": [
        "$n.isExcluded"
      ]
    },
    {
      "id": "isPostBirth30d",
      "op": "logic.eq",
      "args": [
        "$in.eligibilityPath",
        "ss_post_birth_30d"
      ]
    },
    {
      "id": "hasThreshold2026",
      "op": "logic.gte",
      "args": [
        "$in.thresholdMonth",
        "1"
      ]
    },
    {
      "id": "useThresholdStart",
      "op": "logic.and",
      "args": [
        "$n.isPostBirth30d",
        "$n.hasThreshold2026"
      ]
    },
    {
      "id": "eligStartActive",
      "op": "logic.if",
      "args": [
        "$n.useThresholdStart",
        "$in.thresholdMonth",
        "1"
      ]
    },
    {
      "id": "eligStart",
      "op": "logic.if",
      "args": [
        "$n.isExcluded",
        "13",
        "$n.eligStartActive"
      ]
    },
    {
      "id": "eligEnd",
      "op": "logic.if",
      "args": [
        "$n.isExcluded",
        "0",
        "12"
      ]
    },
    {
      "id": "matEffStart",
      "op": "math.max",
      "args": [
        "$n.matAgeStart",
        "$n.eligStart"
      ]
    },
    {
      "id": "matEffEnd",
      "op": "math.min",
      "args": [
        "$n.matAgeEnd",
        "$n.eligEnd"
      ]
    },
    {
      "id": "matSpanRaw",
      "op": "math.sub",
      "args": [
        "$n.matEffEnd",
        "$n.matEffStart"
      ]
    },
    {
      "id": "matSpanPlus1",
      "op": "math.add",
      "args": [
        "$n.matSpanRaw",
        "1"
      ]
    },
    {
      "id": "eligibleMaternityMonths",
      "op": "math.max",
      "args": [
        "0",
        "$n.matSpanPlus1"
      ]
    },
    {
      "id": "threshGeMatStart",
      "op": "logic.gte",
      "args": [
        "$in.thresholdMonth",
        "$n.matAgeStart"
      ]
    },
    {
      "id": "threshLeMatEnd",
      "op": "logic.lte",
      "args": [
        "$in.thresholdMonth",
        "$n.matAgeEnd"
      ]
    },
    {
      "id": "threshInMatAge",
      "op": "logic.and",
      "args": [
        "$n.threshGeMatStart",
        "$n.threshLeMatEnd"
      ]
    },
    {
      "id": "boostCheck1",
      "op": "logic.and",
      "args": [
        "$n.useThresholdStart",
        "$n.notExcluded"
      ]
    },
    {
      "id": "postBirthBoostApplied",
      "op": "logic.and",
      "args": [
        "$n.boostCheck1",
        "$n.threshInMatAge"
      ]
    },
    {
      "id": "postBirthBoostCents",
      "op": "logic.if",
      "args": [
        "$n.postBirthBoostApplied",
        "$p.postBirthBoostCents",
        "0"
      ]
    },
    {
      "id": "maternityAnnualCapCents",
      "op": "logic.if",
      "args": [
        "$n.postBirthBoostApplied",
        "$p.boostedAnnualCapCents",
        "$p.baseAnnualCapCents"
      ]
    },
    {
      "id": "maternityBaseRawCents",
      "op": "math.mul",
      "args": [
        "$n.eligibleMaternityMonths",
        "$p.monthlyBaseCents"
      ]
    },
    {
      "id": "maternityPlusBoostCents",
      "op": "math.add",
      "args": [
        "$n.maternityBaseRawCents",
        "$n.postBirthBoostCents"
      ]
    },
    {
      "id": "maternityDeductionCents",
      "op": "math.min",
      "args": [
        "$n.maternityAnnualCapCents",
        "$n.maternityPlusBoostCents"
      ]
    },
    {
      "id": "attStartPos",
      "op": "logic.gte",
      "args": [
        "$in.guarderiaStartMonth",
        "1"
      ]
    },
    {
      "id": "attEndPos",
      "op": "logic.gte",
      "args": [
        "$in.guarderiaEndMonth",
        "1"
      ]
    },
    {
      "id": "attOrderOk",
      "op": "logic.gte",
      "args": [
        "$in.guarderiaEndMonth",
        "$in.guarderiaStartMonth"
      ]
    },
    {
      "id": "attBothPos",
      "op": "logic.and",
      "args": [
        "$n.attStartPos",
        "$n.attEndPos"
      ]
    },
    {
      "id": "attValid",
      "op": "logic.and",
      "args": [
        "$n.attBothPos",
        "$n.attOrderOk"
      ]
    },
    {
      "id": "attStart",
      "op": "logic.if",
      "args": [
        "$n.attValid",
        "$in.guarderiaStartMonth",
        "13"
      ]
    },
    {
      "id": "attEnd",
      "op": "logic.if",
      "args": [
        "$n.attValid",
        "$in.guarderiaEndMonth",
        "0"
      ]
    },
    {
      "id": "grdAgeEligStart",
      "op": "math.max",
      "args": [
        "$n.grdAgeStart",
        "$n.eligStart"
      ]
    },
    {
      "id": "grdEffStart",
      "op": "math.max",
      "args": [
        "$n.grdAgeEligStart",
        "$n.attStart"
      ]
    },
    {
      "id": "grdAgeEligEnd",
      "op": "math.min",
      "args": [
        "$n.grdAgeEnd",
        "$n.eligEnd"
      ]
    },
    {
      "id": "grdEffEnd",
      "op": "math.min",
      "args": [
        "$n.grdAgeEligEnd",
        "$n.attEnd"
      ]
    },
    {
      "id": "grdSpanRaw",
      "op": "math.sub",
      "args": [
        "$n.grdEffEnd",
        "$n.grdEffStart"
      ]
    },
    {
      "id": "grdSpanPlus1",
      "op": "math.add",
      "args": [
        "$n.grdSpanRaw",
        "1"
      ]
    },
    {
      "id": "eligibleGuarderiaMonths",
      "op": "math.max",
      "args": [
        "0",
        "$n.grdSpanPlus1"
      ]
    },
    {
      "id": "guarderiaStatutoryCapCents",
      "op": "math.mulDivRound",
      "args": [
        "$p.guarderiaAnnualMaxCents",
        "$n.eligibleGuarderiaMonths",
        "12"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nonEligibleOffsetsCents",
      "op": "math.add",
      "args": [
        "$in.exemptChequeGuarderiaEur",
        "$in.publicSubsidiesEur"
      ]
    },
    {
      "id": "netExpenseRawCents",
      "op": "math.sub",
      "args": [
        "$in.grossGuarderiaPaidEur",
        "$n.nonEligibleOffsetsCents"
      ]
    },
    {
      "id": "netEligibleGuarderiaExpenseCents",
      "op": "math.max",
      "args": [
        "0",
        "$n.netExpenseRawCents"
      ]
    },
    {
      "id": "guarderiaIncrementCents",
      "op": "math.min",
      "args": [
        "$n.guarderiaStatutoryCapCents",
        "$n.netEligibleGuarderiaExpenseCents"
      ]
    },
    {
      "id": "totalAnnualEntitlementCents",
      "op": "math.add",
      "args": [
        "$n.maternityDeductionCents",
        "$n.guarderiaIncrementCents"
      ]
    },
    {
      "id": "maxStatutoryModelo140Cents",
      "op": "math.mul",
      "args": [
        "$n.eligibleMaternityMonths",
        "$p.monthlyBaseCents"
      ]
    },
    {
      "id": "netAnnualRentaSettlementCents",
      "op": "math.sub",
      "args": [
        "$n.totalAnnualEntitlementCents",
        "$in.modelo140AdvancesEur"
      ]
    },
    {
      "id": "isClawback",
      "op": "logic.lt",
      "args": [
        "$n.netAnnualRentaSettlementCents",
        "0"
      ]
    },
    {
      "id": "isEligibleAny",
      "op": "logic.gt",
      "args": [
        "$n.totalAnnualEntitlementCents",
        "0"
      ]
    }
  ],
  "outputs": [
    {
      "id": "eligibleMaternityMonths",
      "ref": "$n.eligibleMaternityMonths",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "postBirthBoostApplied",
      "ref": "$n.postBirthBoostApplied",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "postBirthBoostCents",
      "ref": "$n.postBirthBoostCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "maternityAnnualCapCents",
      "ref": "$n.maternityAnnualCapCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "maternityDeductionCents",
      "ref": "$n.maternityDeductionCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "eligibleGuarderiaMonths",
      "ref": "$n.eligibleGuarderiaMonths",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "guarderiaStatutoryCapCents",
      "ref": "$n.guarderiaStatutoryCapCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "netEligibleGuarderiaExpenseCents",
      "ref": "$n.netEligibleGuarderiaExpenseCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "guarderiaIncrementCents",
      "ref": "$n.guarderiaIncrementCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalAnnualEntitlementCents",
      "ref": "$n.totalAnnualEntitlementCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "maxStatutoryModelo140Cents",
      "ref": "$n.maxStatutoryModelo140Cents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "netAnnualRentaSettlementCents",
      "ref": "$n.netAnnualRentaSettlementCents",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "isClawback",
      "ref": "$n.isClawback",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "isEligibleAny",
      "ref": "$n.isEligibleAny",
      "type": "boolean",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "netAnnualRentaSettlementCents",
          "maternityDeductionCents",
          "guarderiaIncrementCents",
          "totalAnnualEntitlementCents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "es-r0-case1-default-full-year",
      "es-r0-case2-turn3-march-infantil-sep",
      "es-r0-case3-exempt-cheque-guarderia-cap",
      "es-r0-case4-birth-july-2026-nov-dec",
      "es-r0-case5-unemployment-at-birth-10m",
      "es-p0-jan-2023-zero-mat-8m-guarderia",
      "es-p1-01-may-30d-threshold-jan-jun-intersection",
      "es-p1-02-jan-30d-boost-1350-cap",
      "es-imv-incompatibility-zero-entitlement",
      "es-imv-incompatibility-m140-clawback",
      "es-ineligible-path-none",
      "es-cheque-plus-subsidy-exceeds-gross",
      "es-public-subsidy-reduces-below-cap",
      "es-guarderia-1-month-half-up",
      "es-guarderia-3-months-exact-quarter",
      "es-guarderia-4-months-rounding",
      "es-guarderia-5-months-half-up",
      "es-guarderia-6-months-exact-half",
      "es-guarderia-7-months-rounding",
      "es-guarderia-9-months-exact-three-quarters",
      "es-guarderia-11-months-half-up",
      "es-turn3-dec-2023-11m-mat-8m-grd",
      "es-turn3-oct-infantil-9m-grd",
      "es-birth-dec-2026-1m-mat-0m-grd",
      "es-birth-jan-2026-12m-mat-4m-grd",
      "es-post-birth-30d-prior-year-no-boost",
      "es-post-birth-30d-birth-2026-jul-thresh-oct",
      "es-post-birth-30d-after-3rd-birthday-no-boost"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
