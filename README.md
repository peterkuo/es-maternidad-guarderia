# es-maternidad-guarderia

Offline-first **Spain 2026 AEAT Deducción por maternidad + Incremento por gastos de guardería** calculator (LIRPF Art. 81, common territory).

## Features
- Exact `BigInt` euro-cent (`HALF_UP`) calculation powered by `calculator-kit` v1.1.0.
- Base maternity deduction (`€1,200/yr` = `€100/mo`) + post-birth 30-day threshold `+€150` boost (`€1,350/yr` annual ceiling, Art. 81.3 para. 2).
- Guardería increment (`€1,000/yr` proportional `1,000 × m / 12`) with year-turning-3 extension through `infantilStartMonth - 1` (including January 3rd-birthday `0m base + 8m guardería = €666.67`), month-by-month Art. 81 eligibility intersection, and year-round qualifying expense cap minus exempt Art. 42.3 *cheque guardería* and public subsidies.
- Modelo 140 monthly advance reconciliation (Renta credit/refund vs. clawback *a ingresar*) and IMV child supplement incompatibility check.
- Bilingual `es-ES` (primary) + `en`, strict opt-in local storage, clean share link, CSV export with UTF-8 BOM, and A4 print stylesheet.
- Single-file offline distribution (`offline.html`).

## Scope & Exclusions (v1)
- Common-territory Spain (*territorio común*) only; excludes País Vasco, Navarra, regional autonomic deductions, pre-2023 LIRPF DT 37 IMV transitional coexistence, and adoption/foster-care registration-date windows.

## Verification
```bash
node --test tools/verify.mjs
```
