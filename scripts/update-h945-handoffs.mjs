import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX_PATH = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE_PATH = path.join(ROOT, 'output', 'h945', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h945-v124-active-paths.mjs',
  'docs/research/akb-h877-v124-active-paths-h945.md',
  'docs/qa/h945-v124-active-paths-static-acceptance.md',
  'output/h945/v124-active-paths-h945.json',
  'output/h944/v124-import-closure-h944.json',
];
const criterion = 'H945 distinguishes active growth-0.124.0 create/command fall-through from 110 explicit previous-engine dispatch guards, verifies active engine-to-life runtime binding and life-to-engine type-only binding, and records the 56 shared dependency hash candidates. Static path trace only; no .124 freeze, parser, runtime or replay verification.';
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
  if (matrix.features?.length !== 187) throw new Error('feature count changed; refusing H945 matrix update');
  const target = matrix.features.find((feature) => feature.acceptance?.some((row) => row.id === 'H877-T'));
  if (!target) throw new Error('H877-T not found; H944 baseline mismatch');
  if (target.acceptance.some((row) => row.id === 'H877-U')) throw new Error('H877-U already exists; refusing overwrite');
  target.acceptance.push({ id: 'H877-U', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  fs.writeFileSync(MATRIX_PATH, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  return target.acceptance.length;
}

const count = updateMatrix();
replaceTop('README.md', '# 最新進度｜H944', `# 最新進度｜H945（2026-12-01：.124 active path／legacy dispatch）

- H945 8/8 source assertions通過：目前growth-0.124.0的create／command先檢查110個舊版dispatch分支，再由active .124路徑fall through；H944的456模組只屬靜態上界。
- 確認凍結pair須同時重綁engine.ts→akb-life.ts的runtime import，以及akb-life.ts→engine.ts的type-only import；H945未複製source。H944列出的56個shared unversioned TS/JSON有bytes/SHA候選表。
- 矩陣新增H877-U，feature187、H877 acceptance21；H877仍runtime未驗證。見[H945研究](docs/research/akb-h877-v124-active-paths-h945.md)、[QA](docs/qa/h945-v124-active-paths-static-acceptance.md)、[JSON](output/h945/v124-active-paths-h945.json)。
- 下一入口H946：保存active raw originals，產生僅含兩項import retarget的unwired growth-0.124.0 pair，逐項驗hash與diff，並封存56個共享dependency baseline；不接dispatcher、不宣稱runtime/replay通過。
- 歷史內容基線不變：2005–2025 inventory21/21；2026 projection through 12/31 is a simulation assumption; H865 known-row floor 918/1,413 (65.0%), denominator unknown.

## H944 已完成

- 456模組／10,081引用／0 unresolved；靜態圖包括大量legacy dispatcher branch，非runtime reachability。`);
replaceTop('PROGRESS.md', '# 最新進度｜H944', `# 最新進度｜H945（2026-12-01：.124 active path／legacy dispatch）

## 基線 → 本輪新增 → 實際驗證 → 下一入口

- **基線：**H944解析出456個靜態模組，包含dispatcher的舊engine分支；尚未分辨哪些是當前.124路徑。
- **本輪新增：**H945按active create／command條件區分 growth-0.124.0 fall-through與歷史engine explicit dispatch，記錄110/110舊版guards、active life runtime binding、type-only engine edge及56 shared dependency hash candidates；新增H877-U。
- **實際驗證：**node scripts/audit-h945-v124-active-paths.mjs --run：8/8 PASS_STATIC_VERSION_PATH_TRACE。source hashes與H944 snapshot一致。
- **凍結含義：**未來版本的 growth-0.124.0 pair要同時把engine runtime life import指向akb-life-v124，並把life的engine type-only import指向engine-v124。只改一邊會留下active/mutable binding。
- **未完成：**目前仍未建立engine-v124／akb-life-v124；未比較copy diff，未freeze shared data，也未對save做任何往返。
- **進度：**matrix187 features、H877 acceptance21；H877 runtime_code_wired_unverified、runtime_verified=false。歷史baseline仍2005–2025 inventory21/21；2026 projection至12/31為simulation假設；H865 known-row floor 918/1,413（65.0%），完整分母unknown。
- **下一入口：**H946準備unwired freeze pair與raw backups；逐檔保留source hashes、限定import path rewrite，且不接active dispatcher。`);
replaceTop('TASKS.md', '# 最新任務｜H944', `# 最新任務｜H945｜.124 active與legacy route

- [x] 讀create／command active版本fallback及110/110 legacy dispatch guards。
- [x] 對照H944 hash圖與active runtime/type-only engine-life import方向。
- [x] 新增H945 runner、研究／QA／JSON、H877-U；matrix187 features、acceptance21。
- [ ] 更新handoff並封存postwrite manifest。
- [ ] 下一入口H946：備份raw .124 active pair、只重綁兩條版本import、記錄逐檔hash/diff及56個shared dependency候選；保持unwired。

---

# 歷史任務｜H944｜active .124 import closure

- [x] 456個literal-import模組、10,081引用、0 unresolved；8 unversioned TS、48 JSON，作靜態上界而非runtime清單。`);
replaceTop('CODEX_HANDOFF.md', '# Latest handoff｜H944', `# Latest handoff｜H945 growth-0.124.0 active/legacy path trace

- Artifacts: scripts/audit-h945-v124-active-paths.mjs, docs/research/akb-h877-v124-active-paths-h945.md, docs/qa/h945-v124-active-paths-static-acceptance.md, output/h945/v124-active-paths-h945.json.
- Static route assertions passed 8/8; active growth-0.124.0 create and command fall through after 110 previous-engine guards each. The H944 graph statically includes many legacy branches that do not run for this active engine path.
- Exact frozen-pair binding needs two deliberate path changes: engine runtime import to akb-life-v124 and life type-only import to engine-v124. Current active source hashes still match H944.
- 56 shared unversioned dependencies remain a hash-guard candidate, not yet a final behavior-critical list. No snapshots or source copies were created in H945.
- H877-U static-only; feature187, H877 acceptance21, runtime_code_wired_unverified and runtime_verified=false.
- Next H946: preserve raw .124 active sources, prepare only import-retargeted unwired snapshots, verify exact two-diff rule/hashes and record shared dependency baseline; do not wire dispatcher or claim runtime/replay.
- No runtime/schema/RNG/router/dependency/player save changed; no compiler/build/test/browser/game/save/replay ran.
- Content baseline unchanged: 2005–2025 inventory21/21; 2026 projection through Dec 31 remains simulation assumption; H865 known-row floor 918/1,413 (65.0%), denominator unknown.

## H944 archive

- Literal static closure: 456 modules, 10,081 references, 0 unresolved; not active 0.124 runtime reachability.`);
replaceTop('DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H944', `# 最新DEBUG／驗收交接｜H945 active／legacy路徑

- H945 8/8 PASS_STATIC_VERSION_PATH_TRACE；create舊版branch110、command舊版branch110；active.124由fall-through處理。
- engine-v124需綁akb-life-v124 runtime import；akb-life-v124需把type-only engine import綁engine-v124。
- 56 shared dependency hash仍屬候選基線；目前沒有freeze pair、copy diff或replay證據。
- H877-U static-only；matrix187／H877 acceptance21；runtime_code_wired_unverified／runtime_verified=false。
- 下一入口H946準備raw backup與兩個unwired pair files；不接dispatcher。
- 未跑compiler、module resolution、build、tests、browser、gameplay或save/replay；沒有runtime改動。`);
process.stdout.write(`H945 active-path matrix updated; H877 acceptance rows=${count}; 187 features preserved.\n`);
