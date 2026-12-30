# AGENTS — `es-maternidad-guarderia`

- 本專案為西班牙 2026 AEAT 母親所得稅扣抵與托兒所加碼試算工具（`calculator-kit` v1.1.0，共通規範 `(A)` 類硬法規 App，`data-region="ES"`，`Europe/Madrid`）。
- 單一真相來源：`tools/calculator-kit/descriptor.json`（編譯輸出 `calc-descriptor.js`）與 `docs/LAW-SPEC.md`（`R0-VERIFIED`）。
- 修改任何法規參數或計算邏輯前，必先更新 `docs/LAW-SPEC.md` 變更核實紀錄並同步更新 `tools/oracles/index.json`（`"independent-hand-calculation"`）。
- 必過驗證：`upgrade-fleet.mjs --apps es-maternidad-guarderia --rebuild-offline --verify --smoke`、`verify-calc-app.mjs es-maternidad-guarderia --smoke --require-law-spec`、`stability-lint.mjs . --strict`、`test-profile.mjs . --require-confirmed`。
