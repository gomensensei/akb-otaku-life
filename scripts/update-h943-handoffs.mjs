import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX_PATH = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE_PATH = path.join(ROOT, 'output', 'h943', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'docs/research/akb-h877-defer-implementation-checklist-h943.md',
  'docs/qa/h943-h877-defer-implementation-checklist.md',
  'docs/research/akb-h877-save-forward-compat-h942.md',
  'output/h942/save-forward-compat-h942.json',
];
const criterion = 'H943 defines a design-only forward checklist for H877 defer/reminder: freeze active .124 before edits, audit its transitive import closure, preserve per-engine replay, use deterministic bounded optional state and enumerate date-boundary/deadline/save cases. No runtime implementation or compatibility pass is claimed.';
const separatorPattern = /\r?\n---\r?\n/;

function replaceTop(name, expectedHeading, body) {
  const file = path.join(ROOT, name);
  const original = fs.readFileSync(file, 'utf8');
  if (!original.startsWith(expectedHeading)) throw new Error(`${name}: unexpected current heading`);
  const separator = separatorPattern.exec(original);
  if (!separator) throw new Error(`${name}: historical section boundary missing`);
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const content = body.trimEnd().replace(/\r?\n/g, eol) + eol + eol + original.slice(separator.index).replace(/^\r?\n/, '');
  fs.writeFileSync(file, content, 'utf8');
}

function updateMatrix() {
  const original = fs.readFileSync(MATRIX_PATH);
  fs.mkdirSync(path.dirname(PREWRITE_PATH), { recursive: true });
  fs.writeFileSync(PREWRITE_PATH, original, { flag: 'wx' });
  const text = original.toString('utf8');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const matrix = JSON.parse(text);
  if (matrix.features?.length !== 187) throw new Error('feature count changed; refusing H943 matrix update');
  const target = matrix.features.find((feature) => feature.acceptance?.some((row) => row.id === 'H877-R'));
  if (!target) throw new Error('H877-R not found; H942 baseline mismatch');
  if (target.acceptance.some((row) => row.id === 'H877-S')) throw new Error('H877-S already exists; refusing overwrite');
  target.acceptance.push({ id: 'H877-S', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  fs.writeFileSync(MATRIX_PATH, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  return target.acceptance.length;
}

const count = updateMatrix();
replaceTop('README.md', '# 最新進度｜H942', `# 最新進度｜H943（2026-12-01：H877 defer/reminder 實作前清單）

- H943 已列出forward-only延期提醒的凍結順序、檔案清單、dependency closure需求及9個未執行驗收案例；H877-S是設計文件驗收，不是功能已實作。
- 新發現：現行月步進會由11月中直接到12月中，可能越過11/25截止。僅在nextAkbPending比對due date不足以確保截止前提醒；未來須明確採日期中斷，或只稱作到期後回顧。
- 下一入口H944：唯讀建立active .124的transitive import closure與凍結可行性圖，特別查random/RNG、geography、world/member資料與State/AkbLife型別。未freeze或改runtime。
- 矩陣feature187、H877 acceptance19；H877仍runtime_code_wired_unverified／runtime_verified=false。歷史內容基線仍2005–2025 inventory21/21；2026公告投影至12/31屬simulation假設；H865 918/1,413（65.0%）僅是known-row下限，完整分母unknown。
- 見[H943研究](docs/research/akb-h877-defer-implementation-checklist-h943.md)及[驗收說明](docs/qa/h943-h877-defer-implementation-checklist.md)。

## H942 已完成

- 8/8 save/replay source assertions；schema 1 roundtrip未執行。active .124 immutable pair仍缺。`);
replaceTop('PROGRESS.md', '# 最新進度｜H942', `# 最新進度｜H943（2026-12-01：H877 defer/reminder 實作前清單）

## 基線 → 本輪新增 → 實際驗證 → 下一入口

- **基線：**H942 8/8靜態核對確認save v1依存檔engine replay；目前active .124未有版本化engine/life pair。H877延期選項沒有實作。
- **本輪新增：**H943寫入凍結順序、候選檔案、transitive dependency要求、deterministic deferred record候選、9個未執行驗收案例，並新增H877-S。沒有改source、save、schema、RNG、UI、router、dependency或玩家資料。
- **重要日曆問題：**月tick可能由11月中跳至12月中，越過H877 11/25申請截止。若要「截止前提醒」，新版須加入精確日期中斷且不重複結算月度資源；否則只能稱「下一決策時回顧」，不能聲稱期限內通知。
- **驗證：**文件與H941/H942證據人工對照；此批沒有新增runner或執行自動測試。9個案例均明確列作future acceptance，未實玩。
- **進度：**matrix 187 features、H877 acceptance19；H877 runtime_code_wired_unverified／runtime_verified=false。內容基線不變：2005–2025 inventory21/21；2026公告投影至12/31作simulation假設；H865 known-row floor 918/1,413（65.0%），full denominator unknown，overall completion null。
- **下一入口：**H944唯讀盤點active .124 transitive imports與舊版freeze可行性，先找shared RNG/geography/world/member/types是否會被新版本改動。不改runtime。`);
replaceTop('TASKS.md', '# 最新任務｜H942', `# 最新任務｜H943｜H877 defer/reminder前置清單

- [x] 記錄active .124 engine/life快照缺口及版本凍結順序。
- [x] 列candidate source files、dependency closure、版本dispatch、save schema與deterministic state不變量。
- [x] 識別月tick跨越11/25截止風險，列日期中斷／到期回顧兩種可驗收方案。
- [x] 新增9項未執行future acceptance案例，H877-S；matrix187 features、acceptance19。
- [ ] 更新handoff並封存postwrite manifest。
- [ ] 下一入口H944：唯讀盤點 .124 import closure與freeze feasibility；不複製或改寫runtime。

---

# 歷史任務｜H942｜H877 save/replay相容契約

- [x] 8/8靜態核schema 1、commands、checkpoint/hash、engine-pinned replay及.120 dispatcher；roundtrip未做。
- [x] 確認active .124 pair尚未凍結，設計-only forward contract。`);
replaceTop('CODEX_HANDOFF.md', '# Latest handoff｜H942', `# Latest handoff｜H943 H877 defer/reminder pre-implementation checklist

- Artifacts: docs/research/akb-h877-defer-implementation-checklist-h943.md, docs/qa/h943-h877-defer-implementation-checklist.md.
- H943 is design-only. H877-S records the checklist, not an implemented reminder. Feature count 187; H877 acceptance count 19; runtime_code_wired_unverified and runtime_verified=false.
- Critical scheduling constraint: ordinary month ticks can move mid-November to mid-December, past the Nov 25 invitation close. A due-date comparison inside nextAkbPending alone cannot promise a pre-deadline reminder; add a deterministic exact-date interruption or describe the outcome as a late recap.
- Before any code, capture current .124 engine/life bytes and hash, produce a dispatchable frozen pair and audit the full transitive import closure. No such immutable pair exists now.
- Next H944: read-only dependency/freeze feasibility map for .124 shared RNG, geography, world/member data and State/AkbLife ownership. No runtime change.
- No source/runtime/save/schema/RNG/UI/router/dependency or player data changed; no build, tests, browser, game or replay ran.
- Historical baseline unchanged: 2005–2025 inventory21/21; 2026 projection through Dec 31 is a simulation assumption; H865 known-row floor 918/1,413 (65.0%), full denominator unknown.

## H942 archive

- Save compatibility static audit 8/8; no schema-1 roundtrip or legacy replay was executed.`);
replaceTop('DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H942', `# 最新DEBUG／驗收交接｜H943 defer/reminder設計清單

- H943為design-only；H877-S確認前置檔案／驗收清單存在，不代表實作。
- 最重要時間邊界：月步進可能跳過11/25；只加due-date selector不能保證窗口內提示。必須新增日期中斷，或明確將功能定義為過期後回顧。
- active .124沒有engine-v124／akb-life-v124快照；freeze之前須核transitive import closure及可replay基線。
- matrix187 features／H877 acceptance19；runtime_code_wired_unverified／runtime_verified=false。
- 下一入口H944：唯讀盤點 .124 dependencies；不要複製／改runtime。
- 未跑tests、build、gameplay、browser、save/load/replay；沒有runtime修改。`);
process.stdout.write(`H943 checklist and matrix updated; H877 acceptance rows=${count}; 187 features preserved.\n`);
