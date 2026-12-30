# KNOWLEDGE — `es-maternidad-guarderia`

## 🎯 願景、憲法與真人原話
- **最高原則（2026-12-27）**：「真人比評審團更貴。減少真人的介入」——出廠前須在 AI 內部完成硬防線全綠與獨立評審閉環。
- **Truth-First Constitution (R274)**：沒有經過查核的真實法規規格不開發；Oracle 必須獨立推導自一次官方法源（BOE / AEAT）。

## 💡 給人看的技術真相與決策依據
- **月度區間交集模型（P1-01）**：在 `descriptor.json` 內以三個整數區間 `[ageStart, ageEnd] ∩ [eligStart, eligEnd] ∩ [attStart, attEnd]` 純 BigInt 運算求得完整合格托兒月數，徹底避免浮點誤差與「要求基礎月數 > 0」的邏輯陷阱（P0）。
- **比例上限精確算術**：以 `round_half_up(100000n * m / 12n)` 直接計算，確保 12 個月精確為 `€1,000.00`、8 個月為 `€666.67`，消除 `€83.33 × 12 = €999.96` 的累積截斷誤差。
- **隱私與儲存策略**：因涉及子女出生年月與托育稅務金額，採 `storage: "optIn"` 與 `share: "none"` 預設；未經使用者明確開啟「Guardar en este dispositivo」前零寫入 `localStorage`。

## ⭐ 核心決策與踩坑解法
- **2023 年 1 月出生邊界（Codex R0 P0）**：不可用 `eligibleMaternityMonths > 0` 作為托兒加碼前提；Art. 81.2 第 2 段明確允許滿 3 歲當年延至 2.º ciclo de Educación Infantil 開學前一個月。
- **`+€150` 加成上限（Codex R0 P1-02）**：Art. 81.3 第 2 段規定觸發月上限可達 `€1,350.00`（如 2025 年 12 月出生、2026 年 1 月達 30 天門檻），但 Modelo 140 預領上限仍為每月 `€100`（不含 `+€150` 與托兒加碼）。

## 📥 近期收件區
- `2026-12-30`：完成 `calculator-kit` v1.1.0 建置、28 筆獨立手算 Oracle、15 項 R230 探針與雙語（`es-ES` / `en`）介面。
