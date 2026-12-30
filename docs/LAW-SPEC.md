# LAW-SPEC — `es-maternidad-guarderia` (`Spain (ES)` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `es-maternidad-guarderia`
- **Primary Model / Region**: `M14` · `ES` (`timeZone`: `Europe/Madrid`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
- **R0 Status**: `R0-VERIFIED`（Codex R0 session `01a2c724-4bbd-7932-b0cb-81dd9a3c64f9` · 5/5 spot checks PASS + P0/P1/P2 fixes applied · Checked At: `2026-12-30`）
- **Rule pin**:
  - `es.irpf.art81.maternidad.2026` (`v2026.1`): LIRPF Art. 81.1 & Art. 81.3 para. 2 base maternity deduction (`€1,200/yr` = `€100/mo` per eligible month; up to `€1,350/yr` when the `+€150` post-birth 30-day threshold boost triggers in the threshold month), effective `2026-01-01`–`2026-12-31`, common-territory Spain (*territorio común*; excludes Foral Basque Country & Navarra IRPF regimes).
  - `es.irpf.art81.guarderia.2026` (`v2026.1`): LIRPF Art. 81.2 additional childcare (*guardería*) increment (`€1,000/yr` max, proportional `1,000 × completeMonths / 12`), effective `2026-01-01`–`2026-12-31`, incorporating *Tribunal Supremo* STS 7/2024 & STS 8/2024 + RD 253/2025 / Orden HAC/682/2025 authorized-center scope.
  - `es.irpf.modelo140.reconciliation.2026` (`v2026.1`): LIRPF Art. 81.3 para. 3 & Art. 81.4 Modelo 140 monthly advance (`€100/mo` max on base deduction only) vs. annual *Declaración de la Renta* net settlement reconciliation.
  - Offline snapshot scope: deterministic 2026 common-territory IRPF ruleset for biological birth age window (`< 3` years + year-turning-3 guardería extension); rejects out-of-window tax years or unsupported foral territories with explicit disclosure.
- **Review**: Verified against consolidated BOE statutory text (Ley 35/2006 Art. 81, DT 37 & Art. 42.3, Ley 31/2022 Art. 64, RD 253/2025, Orden HAC/682/2025) and AEAT Sede Electrónica guidance (Manual Práctico de Renta, Modelo 140 & Modelo 233). Statutory rules are strictly separated from product UI conveniences (e.g., default September start for 2nd cycle of Educación Infantil).

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | BOE — *Ley 35/2006, de 28 de noviembre, del Impuesto sobre la Renta de las Personas Físicas (LIRPF)*, Art. 81 (81.1 base, 81.2 guardería, 81.3 para. 2 `+€150` boost & para. 3 Modelo 140 advance), **Disposición transitoria trigésima séptima (DT 37)** (pre-2023 IMV child supplement transitional rule) & Art. 42.3.b)/d) (exempt employer childcare in kind) | `2007-01-01` – `2026-12-31` (consolidated) | `in-force` | https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764 |
| S2 | BOE — *Ley 31/2022, de 23 de diciembre, de Presupuestos Generales del Estado para el año 2023*, Art. 64 (reform of LIRPF Art. 81 & addition of LIRPF DT 37: unemployment benefit at birth, removal of Social Security contribution cap, 30-day post-birth path + `€150` boost in Art. 81.3 para. 2, IMV child supplement incompatibility) | `2023-01-01` – `2026-12-31` | `in-force` | https://www.boe.es/buscar/act.php?id=BOE-A-2022-22128 |
| S3 | BOE — *Real Decreto 253/2025, de 1 de abril* (`BOE-A-2025-6599`), amending Art. 69.9 RIRPF (Modelo 233) to codify *Tribunal Supremo* **STS 7/2024** & **STS 8/2024** (`2024-01-08`) recognizing municipal/sectoral opening-license *guarderías* alongside educational-authority centers | `2025-04-03` – `2026-12-31` | `in-force` | https://www.boe.es/buscar/doc.php?id=BOE-A-2025-6599 |
| S4 | BOE — *Orden HAC/682/2025, de 27 de junio* (`BOE-A-2025-13411`), adapting **Modelo 233** informative return record layout to report both educational and municipal/other authorization types (effective FY 2025 onwards, filed in 2026+) | `2025-07-03` – `2026-12-31` | `in-force` | https://www.boe.es/eli/es/o/2025/06/27/hac682 |
| S5 | Agencia Estatal de Administración Tributaria (AEAT) — *Manual Práctico de Renta*: Deducción por maternidad & Incremento por gastos de guardería | `2026-01-01` – `2026-12-31` | `in-force` | https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2024/c18-cuota-diferencial-resultado-declaracion/deduccion-maternidad.html |
| S6 | Agencia Estatal de Administración Tributaria (AEAT) — *Deducción por maternidad: Abono anticipado (Modelo 140)* | `2026-01-01` – `2026-12-31` | `in-force` | https://sede.agenciatributaria.gob.es/Sede/irpf/deducciones-familiares/deduccion-maternidad/abono-anticipado-deduccion.html |
| S7 | Agencia Estatal de Administración Tributaria (AEAT) — *Incremento por gastos de guardería (Modelo 233 — ejemplos prácticos)*: centers report gross qualifying expenses and subsidized amounts separately | `2026-01-01` – `2026-12-31` | `in-force` | https://sede.agenciatributaria.gob.es/Sede/irpf/deducciones-familiares/deduccion-maternidad/incremento-gastos-guarderia/ejemplos.html |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (2026 Common-Territory IRPF, `EUR`)

| Parameter | Statutory Value (2026) | Legal Basis |
|---|---|---|
| Base *Deducción por maternidad* standard annual maximum (per qualifying child) | **`€1,200.00 / year`** | LIRPF Art. 81.1 (S1, S2) |
| Base *Deducción por maternidad* annual ceiling when `+€150` boost triggers in same tax year | **`€1,350.00 / year`** (`12 × €100 + €150`) | LIRPF Art. 81.3 para. 2 (S1, S2, S5) |
| Base *Deducción por maternidad* monthly rate | **`€100.00 / eligible month`** | LIRPF Art. 81.1, AEAT Manual (S1, S5) |
| Post-birth 30-day qualification one-time boost (in the month 30 contributed days are reached) | **`+€150.00`** (that month = `€250.00`; annual base ceiling becomes **`€1,350.00`** in that tax year) | LIRPF Art. 81.3 para. 2 (S1, S2, S5) |
| Minimum Social Security / *mutualidad* contributed days for post-birth registration path | **`30 days`** (includes days contributed prior to birth) | LIRPF Art. 81.1 (S2, S5) |
| Social Security contributions cap (pre-2023 cap) | **Eliminated (`None`)** effective `2023-01-01` for both Art. 81.1 and Art. 81.2 | Ley 31/2022 Art. 64 (S2, S5) |
| *Incremento adicional por gastos de guardería* annual maximum (per qualifying child) | **`€1,000.00 / year`** | LIRPF Art. 81.2 (S1, S2) |
| *Incremento por gastos de guardería* monthly proportional unit | **`€1,000.00 / 12` (`≈ €83.3333…/complete month`)** | LIRPF Art. 81.2, AEAT Manual (S1, S5) |
| *Modelo 140* monthly advance ceiling (base deduction ONLY) | **`€100.00 / eligible month`** (`€1,200.00/yr` max; **€0.00** advance for guardería increment or `+€150` boost) | LIRPF Art. 81.3 para. 3 & Art. 81.4 (S1, S5, S6) |
| Qualifying age window (base maternity deduction — biological birth, v1 scope) | From **month of birth** through **month prior to 3rd birthday**, inclusive (**36 months total**) | LIRPF Art. 81.1, AEAT Manual (S1, S5) |
| Qualifying age window (*guardería* increment in the year child turns 3) | Extended past 3rd birthday through **month prior to start of 2nd cycle of Educación Infantil** (typically August when Infantil starts in September), **even if `maternityEligibleMonths = 0`** (e.g., child born in January 2023) | LIRPF Art. 81.2 para. 2 (S1, S5) |
| IMV child supplement transitional coexistence rule | Pre-`2023-01-01` concurrent right to *complemento de ayuda para la infancia* (IMV) preserved only under **LIRPF DT 37**; otherwise IMV months are incompatible | LIRPF Art. 81.1 & DT 37 (S1, S2) |

### 3.2 Formula, Calculation Order & Statutory Rounding

All monetary outputs are expressed in **EUR (`€`)** and computed in exact integer euro-cents (`BigInt`) with standard **`HALF_UP`** rounding at statutory line-item totals:

1. **Eligibility Gate (`isEligible`) & Month-by-Month Statutory Mask (`m = 1..12`)**:
   - Must hold right to *mínimo por descendientes* (Art. 58 LIRPF) for the child AND satisfy at least one Art. 81.1 labor/benefit path:
     - `ss_at_birth`: registered in Social Security or alternative *mutualidad* at the moment of birth (Art. 81 eligibility holds from birth month onward); OR
     - `unemployment_at_birth`: receiving contributory or assistential unemployment benefit (*prestación contributiva o asistencial de desempleo*) at the moment of birth (Art. 81 eligibility holds from birth month onward); OR
     - `ss_post_birth_30d`: registered in Social Security or *mutualidad* at any time after birth with `≥ 30` contributed days (counting days prior to birth); Art. 81 eligibility begins in the calendar month `thresholdMonth` when the 30-day threshold is reached (or Jan if reached prior to 2026).
   - **IMV Exclusion**: Months in which either parent receives the *complemento de ayuda para la infancia* (IMV child supplement) for the same child are excluded (unless pre-2023 transitional coexistence applies under **LIRPF DT 37**, which is outside this 2026 child `< 3` cohort and explicitly noted in exclusions).
   - If ineligible (`!isEligible`, e.g. `none` or IMV active all year), all deductions equal `€0.00` (and any Modelo 140 advance received becomes a negative settlement / clawback owed to AEAT).

2. **Base Maternity Deduction (`maternityDeduction`)**:
   - For each calendar month `m ∈ [1..12]` in 2026, month `m` is an eligible base maternity month iff:
     - Child is under age 3 in month `m` (from birth month inclusive through the **month prior to 3rd birthday**; month of 3rd birthday is **excluded**); AND
     - Art. 81 labor/benefit eligibility holds in month `m` (for `ss_post_birth_30d`, `m ≥ thresholdMonth` if reached in 2026); AND
     - No IMV child-supplement incompatibility applies in month `m`.
   - `eligibleMaternityMonths` ∈ `[0, 12]` = count of eligible base maternity months in 2026.
   - `postBirthBoost`: under **LIRPF Art. 81.3 para. 2**, if `eligibilityPath === 'ss_post_birth_30d'` and the 30-day threshold is reached during a month in 2026 where the child is eligible for base maternity (`eligibleMaternityMonths > 0`), a one-time **`+€150.00`** boost applies in that threshold month.
   - `maternityDeduction = min(annualBaseCap, eligibleMaternityMonths * €100.00 + postBirthBoost)`, where `annualBaseCap = postBirthBoost > 0 ? €1,350.00 : €1,200.00` (Art. 81.1 & Art. 81.3 para. 2).

3. **Guardería Increment (`guarderiaIncrement`) — Month-by-Month Intersection & Year-Turning-3 Extension**:
   - **Critical Statutory Rule (Art. 81.2 para. 2)**: In the tax year the child turns 3, the guardería age window extends through `infantilStartMonth - 1` (e.g., Jan–Aug when 2nd cycle of Educación Infantil starts in September). **Do NOT require `eligibleMaternityMonths > 0`** — a child born in **January 2023** turns 3 in January 2026 (`eligibleMaternityMonths = 0`), yet still qualifies for up to **8 complete guardería months (Jan–Aug 2026 = `€666.67`)** provided the mother met Art. 81 eligibility (e.g., registered at birth or reached 30 days prior to the extended months).
   - **Month-by-Month Intersection (P1-01)**: `eligibleGuarderiaMonths` ∈ `[0, 12]` is the count of **complete calendar months** (*meses completos*) of paid attendance at an authorized *guardería* / *centro de educación infantil* that **intersect** with months meeting both:
     1. the qualifying guardería age window (birth month through `infantilStartMonth - 1` in the year turning 3, or Dec for `< 3`), AND
     2. Art. 81 labor/benefit eligibility in that month (e.g., if `ss_post_birth_30d` reaches 30 days in May 2026 and the child attends guardería Jan–Jun 2026, only May–Jun = **2 complete months** intersect → `round2(€1,000 × 2 / 12) = €166.67`), AND
     3. no IMV exclusion in that month.
   - `guarderiaStatutoryCap = round2(€1,000.00 × eligibleGuarderiaMonths / 12)` (`HALF_UP` in integer euro-cents: `(100000n * BigInt(m) + 6n) / 12n`).
     - *Statutory rounding note*: Using exact rational `1,000 × m / 12` yields exact `€1,000.00` at `12` months and `€666.67` at `8` months, avoiding the `€0.04` cumulative truncation drift of `83.33 × 12 = €999.96`.
   - **Annual Expense Cap (P1-01)**: `netEligibleGuarderiaExpense = max(€0.00, grossGuarderiaPaid - exemptChequeGuarderia - publicSubsidies)` includes **all qualifying annual expenses paid in the tax year** (pre-enrolment *preinscripción*, registration *matrícula*, general/extended-hours attendance, and meals *alimentación*, including amounts paid in months prior to the 30-day threshold or partial months), strictly reduced by employer-funded Art. 42.3 exempt *cheque guardería* and public subsidies/grants.
   - `guarderiaIncrement = min(guarderiaStatutoryCap, netEligibleGuarderiaExpense)` (note: if `eligibleGuarderiaMonths === 0`, `guarderiaStatutoryCap = €0.00`, so `guarderiaIncrement = €0.00`).

4. **Annual Entitlement & Renta Reconciliation (`netAnnualRentaSettlement`)**:
   - `totalAnnualEntitlement = maternityDeduction + guarderiaIncrement`
   - `totalMonthlyAdvancesReceived = modelo140AdvancesEur` (user-entered exact EUR received via Modelo 140; statutory advance is up to `€100/mo` on base deduction only — neither guardería increment nor the `+€150` boost is paid in advance via Modelo 140 per Art. 81.3 para. 3).
   - `netAnnualRentaSettlement = totalAnnualEntitlement - totalMonthlyAdvancesReceived`
     - Positive (`> 0`): net IRPF tax credit / refund (*a devolver* or reduces *cuota diferencial*) upon filing annual *Declaración de la Renta*.
     - Zero (`= 0`): fully reconciled.
     - Negative (`< 0`): excess Modelo 140 advance received that must be regularized (*a ingresar*) in annual *Renta*.

- **Statutory Rules vs Local Conventions / Product Assumptions**:
  - **Statutory**: `€1,200/yr` (`€100/mo`), `+€150` post-birth 30-day boost raising annual base cap to `€1,350/yr` (Art. 81.3 para. 2), `€1,000/yr` proportional by complete eligible months (`1,000 × m / 12`), exclusion of 3rd birthday month from base maternity deduction, extension of guardería through `infantilStartMonth - 1` even when `eligibleMaternityMonths = 0`, month-by-month eligibility intersection for complete months while annual expenses count year-round, exclusion of Art. 42.3 exempt *cheque guardería* and subsidies, elimination of SS contribution cap, non-advanceability of guardería increment, and inclusion of municipal-license guarderías (STS 7/2024 & 8/2024, RD 253/2025).
  - **Product / Local Convention**: Defaulting `infantilStartMonth = 9` (September, standard Spanish school-year start across all Autonomous Communities) as an editable UI preset; single-child per-scenario calculation.

### 3.3 Eligibility, Exceptions & Exclusions
- **Beneficiaries**: Primarily mothers; also the father or guardian in case of the mother's death or exclusive custody (*guarda y custodia exclusiva*), or both parents in same-sex female couples (allocated per AEAT rules).
- **Authorized Centers (Post-STS 7/2024 & 8/2024 / RD 253/2025)**: Both centers authorized by regional educational authorities AND *guarderías* holding municipal/sectoral opening and operating licenses for childcare qualify; centers file **Modelo 233** (updated by Orden HAC/682/2025), reporting **gross qualifying annual expenses** and **subsidized/exempt amounts** separately so AEAT computes net non-subsidized expense.
- **Complete Months Only**: Partial months (e.g., enrolling mid-month) do not increment `eligibleGuarderiaMonths`, though paid full-month fees that include holiday periods still count as complete months.
- **Explicit Out-of-Scope Exclusions (v1)**:
  - **Partial-year IMV child supplement (*complemento de ayuda para la infancia*)**: v1 models full-year IMV absence (`0`) or full-year IMV receipt (`1` → `€0.00`). Partial-year IMV receipt (requiring a month-by-month IMV calendar mask) is explicitly blocked (`partial_year`) in v1 with a statutory disclosure directing the taxpayer to AEAT Renta WEB.
  - **Adoption / foster care (*adopción o acogimiento*) registration-date window**: Under Art. 81.1, adoption/foster care uses a 36-month window from Civil Registry inscription or judicial/administrative decision regardless of the child's age; this registration-date window is **explicitly excluded from v1 scope** (v1 models biological birth age windows only).
  - **Pre-2023 IMV transitional coexistence (LIRPF DT 37)**: Applies only where concurrent right to IMV child supplement and Art. 81 existed prior to `2023-01-01`; excluded from v1 interactive toggle.
  - **Regional/autonomic IRPF childcare deductions** (*deducciones autonómicas* in Madrid, Cataluña, Andalucía, Valencia, etc., which stack separately from state Art. 81).
  - **Foral tax territories** (*País Vasco* and *Navarra*), which have separate IRPF statutes.
  - **Multi-year retroactive rectification claims** for pre-2024 denied guardería deductions.

---

## 4. Independent Ground-Truth Spot Checks（8 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (Default / Representative — Full 12 Months Both + €100/mo Modelo 140 Advance)**: Child `< 3` all of 2026 (born `2024-06`), mother registered in SS at birth, attends guardería Jan–Dec (`12` complete months), `grossGuarderiaPaid = €3,600.00`, `exemptChequeGuarderia = €0.00`, `publicSubsidies = €0.00`, `modelo140Advances = €1,200.00` → `maternityDeduction = 12 × €100.00 = €1,200.00`; `guarderiaStatutoryCap = round2(€1,000.00 × 12 / 12) = €1,000.00`; `guarderiaIncrement = min(€1,000.00, €3,600.00) = €1,000.00`; `totalAnnualEntitlement = €2,200.00`; `netAnnualRentaSettlement = €2,200.00 - €1,200.00` = **`€1,000.00` Renta credit/refund**.
2. **Case 2 (Age-3 & Educación Infantil Boundary — Child Turns 3 in March 2026, Starts 2nd Cycle Infantil in September 2026)**: Child born `2023-03` (turns 3 in March 2026), starts 2nd cycle Educación Infantil in September 2026, mother registered in SS at birth, attends authorized guardería Jan–Aug (`8` complete months), `grossGuarderiaPaid = €2,400.00`, `exemptChequeGuarderia = €0.00`, `publicSubsidies = €0.00`, `modelo140Advances = €200.00` (Jan–Feb) → Base maternity runs Jan–Feb = **2 months** (`€200.00`; March excluded); guardería extends Jan–Aug = **8 complete months** (`round2(€1,000.00 × 8 / 12) = €666.67`); `totalAnnualEntitlement = €866.67`; `netAnnualRentaSettlement = €866.67 - €200.00` = **`€666.67` Renta credit/refund**.
3. **Case 3 (Cap / Exempt Cheque Guardería Reduction)**: Child `< 3` all of 2026 (born `2024-06`), mother registered in SS at birth, guardería Jan–Dec (`12` complete months), `grossGuarderiaPaid = €3,000.00`, `exemptChequeGuarderia = €2,400.00` (Art. 42.3 exempt), `publicSubsidies = €0.00`, `modelo140Advances = €1,200.00` → `maternityDeduction = €1,200.00`; `netEligibleGuarderiaExpense = €600.00`; `guarderiaIncrement = min(€1,000.00, €600.00) = €600.00`; `totalAnnualEntitlement = €1,800.00`; `netAnnualRentaSettlement = €1,800.00 - €1,200.00` = **`€600.00` Renta credit/refund**.
4. **Case 4 (Partial Year — Birth in July 2026, Guardería Starts November 2026, No Modelo 140 Advance)**: Child born `2026-07`, mother registered in SS at birth, `maternityEligibleMonths = 6` (Jul–Dec, birth month inclusive), guardería Nov–Dec (`2` complete months), `grossGuarderiaPaid = €700.00`, `exemptChequeGuarderia = €0.00`, `publicSubsidies = €0.00`, `modelo140Advances = €0.00` → `maternityDeduction = €600.00`; `guarderiaStatutoryCap = round2(€1,000.00 × 2 / 12) = €166.67`; `guarderiaIncrement = €166.67`; `totalAnnualEntitlement = €766.67`; `netAnnualRentaSettlement` = **`€766.67` Renta credit/refund**.
5. **Case 5 (Post-2023 Reform Eligibility — Unemployment Benefit at Birth, Zero SS Contributions)**: Child `< 3` all of 2026 (born `2024-06`), `eligibilityPath = "unemployment_at_birth"`, guardería Jan–Oct (`10` complete months), `grossGuarderiaPaid = €2,500.00`, `exemptChequeGuarderia = €0.00`, `publicSubsidies = €0.00`, `modelo140Advances = €1,200.00` → `maternityDeduction = €1,200.00`; `guarderiaStatutoryCap = round2(€1,000.00 × 10 / 12) = €833.33`; `guarderiaIncrement = €833.33`; `totalAnnualEntitlement = €2,033.33`; `netAnnualRentaSettlement` = **`€833.33` Renta credit/refund**.
6. **Case 6 (P0 — January 3rd-Birthday Guardería Extension with `0` Base Maternity Months)**: Child born `2023-01` (turns 3 in January 2026 → `maternityEligibleMonths = 0`), starts 2nd cycle Educación Infantil in September 2026, mother registered in SS at birth, attends authorized guardería Jan–Aug (`8` complete months), `grossGuarderiaPaid = €2,400.00`, `exemptChequeGuarderia = €0.00`, `publicSubsidies = €0.00`, `modelo140Advances = €0.00` → `maternityDeduction = €0.00`; under Art. 81.2 para. 2, guardería STILL applies for Jan–Aug = **8 complete months**, so `guarderiaStatutoryCap = round2(€1,000.00 × 8 / 12) = €666.67`, `guarderiaIncrement = min(€666.67, €2,400.00) = €666.67`; `totalAnnualEntitlement = €666.67`; `netAnnualRentaSettlement` = **`€666.67` Renta credit/refund**.
7. **Case 7 (P1-01 — Mid-Year 30-Day Threshold Month-by-Month Intersection + Year-Round Expense Cap)**: Child born `2025-06` (`< 3` all of 2026), `eligibilityPath = "ss_post_birth_30d"`, reaches 30 contributed days in **May 2026** (`thresholdMonth = 5`), attends guardería Jan–Jun (`6` attended complete months), `grossGuarderiaPaid = €1,800.00` (paid Jan–Jun), `exemptChequeGuarderia = €0.00`, `publicSubsidies = €0.00`, `modelo140Advances = €0.00` → Base maternity months = May–Dec (`8` months) + `€150.00` boost (Art. 81.3 para. 2) = `€950.00`; guardería months = intersection of attended `{1..6}` and eligible `{5..12}` = `{5, 6}` (**2 complete months**), so `guarderiaStatutoryCap = round2(€1,000.00 × 2 / 12) = €166.67`; annual qualifying expense cap = `€1,800.00` (all qualifying 2026 expenses); `guarderiaIncrement = min(€166.67, €1,800.00) = €166.67`; `totalAnnualEntitlement = €1,116.67`; `netAnnualRentaSettlement` = **`€1,116.67` Renta credit/refund**.
8. **Case 8 (P1-02 — `+€150` Post-Birth Boost Raising Annual Base Ceiling to `€1,350.00`)**: Child born `2025-12` (`< 3` all of 2026), `eligibilityPath = "ss_post_birth_30d"`, reaches 30 contributed days in **January 2026** (`thresholdMonth = 1`), no guardería (`0` months, `€0.00` paid), `modelo140Advances = €1,200.00` (max `€100/mo × 12`, since `+€150` boost is not paid via Modelo 140) → `maternityEligibleMonths = 12` (Jan–Dec) + `€150.00` boost = **`€1,350.00`** (capped at `€1,350.00` per Art. 81.3 para. 2); `guarderiaIncrement = €0.00`; `totalAnnualEntitlement = €1,350.00`; `netAnnualRentaSettlement = €1,350.00 - €1,200.00` = **`€150.00` Renta credit/refund**.

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 baseline for 2026 Spain AEAT Deducción por maternidad + Incremento por gastos de guardería (LIRPF Art. 81 as amended by Ley 31/2022, STS 7/2024 & 8/2024, RD 253/2025, Orden HAC/682/2025) | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6 | Codex R0 audited (`01a2c724-4bbd-7932-b0cb-81dd9a3c64f9`, 5/5 PASS); applied P0 (Jan 3rd-birthday `0m+8m = €666.67`), P1-01 (month-by-month eligibility intersection + annual expense cap), P1-02 (`+€150` boost & `€1,350` ceiling per Art. 81.3 para. 2), P1-03 (explicit adoption/foster-care exclusion from v1), P2-01..03 (Art. 81.3 para. 2/3, LIRPF DT 37, deep AEAT Manual & Modelo 233 URLs); marked `R0-VERIFIED` |

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
