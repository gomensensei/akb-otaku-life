import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX_PATH = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE_PATH = path.join(ROOT, 'output', 'h946', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/prepare-h946-v124-freeze-pair.mjs',
  'docs/research/akb-h877-v124-freeze-pair-h946.md',
  'docs/qa/h946-v124-freeze-pair-static-acceptance.md',
  'output/h946/freeze-pair-h946.json',
  'output/h946/freeze-guard-candidates-h946.json',
  'output/h944/v124-import-closure-h944.json',
];
const criterion = 'H946 preserves raw growth-0.124.0 engine/life originals byte-exactly, prepares two unwired snapshots with only their paired runtime/type-only import retargets, and records 56 shared dependency hashes. Static byte/hash verification only; no parsing, binding, module resolution, runtime, save or replay verification.';
const separatorPattern = /\r?\n---\r?\n/;

function assert(condition, message) { if (!condition) throw new Error(message); }

function replaceTop(name, expectedHeading, body) {
  const file = path.join(ROOT, name);
  const original = fs.readFileSync(file, 'utf8');
  assert(original.startsWith(expectedHeading), `${name}: unexpected current heading`);
  const separator = separatorPattern.exec(original);
  assert(separator, `${name}: historical section boundary missing`);
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const content = body.trimEnd().replace(/\r?\n/g, eol) + eol + eol + original.slice(separator.index).replace(/^\r?\n/, '');
  fs.writeFileSync(file, content, 'utf8');
}

function updateMatrix() {
  const original = fs.readFileSync(MATRIX_PATH);
  const matrix = JSON.parse(original.toString('utf8'));
  assert(matrix.features?.length === 187, 'feature count changed; refusing H946 matrix update');
  const target = matrix.features.find((feature) => feature.acceptance?.some((row) => row.id === 'H877-U'));
  assert(target, 'H877-U not found; H945 baseline mismatch');
  assert(!target.acceptance.some((row) => row.id === 'H877-V'), 'H877-V already exists; refusing overwrite');
  assert(!fs.existsSync(PREWRITE_PATH), `Refusing to overwrite ${path.relative(ROOT, PREWRITE_PATH)}`);
  fs.mkdirSync(path.dirname(PREWRITE_PATH), { recursive: true });
  fs.writeFileSync(PREWRITE_PATH, original, { flag: 'wx' });
  target.acceptance.push({ id: 'H877-V', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  const eol = original.toString('utf8').includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(MATRIX_PATH, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  return target.acceptance.length;
}

try {
  const count = updateMatrix();
  const readmeBody = [
    '# 最新進度｜H946（2026-12-01：growth-0.124.0 unwired freeze pair)',
    '',
    '- H946封存active engine/life原件並建立兩份未接線副本；每份只改一處版本綁定import，raw bytes與active source吻合，56個共享TS／JSON依賴hash為0 mismatch。',
    '- 靜態驗證：node --check、--prepare、--verify通過，最後回報PASS_STATIC_FREEZE_PAIR。未解析TypeScript、未測module/runtime/save/replay；dispatcher仍未引用副本。',
    '- 矩陣新增H877-V，features維持187、H877 acceptance' + count + '；H877仍runtime_code_wired_unverified、runtime_verified=false。見[H946研究](docs/research/akb-h877-v124-freeze-pair-h946.md)、[QA](docs/qa/h946-v124-freeze-pair-static-acceptance.md)、[manifest](output/h946/postwrite-2026-12-01/manifest.json)。',
    '- **下一入口H947：**靜態核對凍結副本沒有回指active engine/life、active dispatcher沒有引用凍結副本，且其對外import集合符合H944 dependency baseline；不做parser或runtime聲稱。',
    '- 歷史內容基線不變：2005–2025 inventory21/21；2026 projection through 12/31 is a simulation assumption; H865 known-row floor 918/1,413 (65.0%), denominator unknown.',
    '', '## H945 已完成', '',
    '- 8/8 source assertions區分active growth-0.124.0 fall-through與110個舊版dispatcher guards；靜態路徑不代表實際runtime reachability。',
  ].join('\n');
  const progressBody = [
    '# 最新進度｜H946（2026-12-01：growth-0.124.0 unwired freeze pair)', '',
    '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
    '- **基線：**H945確立active .124 engine/life需用成對版本import凍結；H944給出456模組靜態closure與56個shared dependency hash候選。',
    '- **本輪新增：**byte-exact封存active engine/life originals；建立`engine-v124.ts`／`akb-life-v124.ts`兩個未接線副本，只改一個runtime及一個type-only import；增加shared dependency baseline、研究稿、QA、H877-V及matrix prewrite snapshot。',
    '- **實際驗證：**runner語法檢查exit 0；`--prepare`成功；`--verify`回報2份raw archives、2項允許改寫、56個hash、0 mismatch。H946 postwrite manifest另行驗證。',
    '- **未完成：**未跑parser/compiler、module resolution、build、test、browser、gameplay、save/load/replay；未將快照接入dispatcher。`runtime_verified=false`。',
    '- **進度：**matrix187 features、H877 acceptance' + count + '；H877維持`runtime_code_wired_unverified`。2005–2025 inventory21/21；2026 projection至12/31是simulation assumption；H865 known-row floor 918/1,413（65.0%），完整分母unknown。',
    '- **下一入口：**H947靜態隔離審查凍結pair import與active dispatcher邊界；不把hash閉包檢查描述成module/runtime驗證。',
  ].join('\n');
  const tasksBody = [
    '# 最新任務｜H946｜growth-0.124.0 unwired freeze pair', '',
    '- [x] 保存active engine/life原件的byte-exact raw copies。',
    '- [x] 建立只改兩個成對版本import的unwired .124 snapshots。',
    '- [x] 核對兩份raw archives、兩項import rewrite及56個共享dependency SHA-256；0 mismatch。',
    '- [x] 新增H946研究／QA／JSON、H877-V與matrix prewrite snapshot；features187、H877 acceptance' + count + '。',
    '- [x] 更新進度與handoff、建立postwrite manifest。',
    '- [ ] 下一入口H947：檢查snapshot isolation、active dispatcher不回接及import target集合；仍只作靜態核對。',
    '', '---', '', '# 歷史任務｜H945｜.124 active與legacy route', '',
    '- [x] 讀create／command active版本fallback及110/110 legacy dispatch guards。',
    '- [x] 對照H944 hash圖與active runtime/type-only engine-life import方向。',
    '- [x] 新增H945 runner、研究／QA／JSON、H877-U；matrix187 features、acceptance21。',
    '- [x] 更新handoff並封存postwrite manifest。',
  ].join('\n');
  const codexBody = [
    '# Latest handoff｜H946 growth-0.124.0 unwired freeze pair', '',
    '- Artifacts: `scripts/prepare-h946-v124-freeze-pair.mjs`, `src/sim/engine-v124.ts`, `src/sim/akb-life-v124.ts`, raw originals under `output/h946/raw-active-0.124/`, `output/h946/freeze-pair-h946.json`, and the 56-file dependency hash guard.',
    '- Static verification: raw bytes match active originals; each frozen copy contains exactly its one approved import retarget; 56 shared TS/JSON hashes match; PASS_STATIC_FREEZE_PAIR, 0 mismatches.',
    '- The pair remains unwired: active `engine.ts` does not import the snapshots; no dispatcher, save schema or command path changed. H877-V is static-only; feature187, H877 acceptance' + count + ', runtime_code_wired_unverified, runtime_verified=false.',
    '- No parser/compiler/module-resolution/build/test/browser/gameplay/save/load/replay ran. This work does not establish type safety, runtime behavior or old-save compatibility.',
    '- Next H947: statically verify snapshot isolation and the active-dispatcher boundary. Keep shared dependencies external and treat H944’s 56-file set as a guarded candidate set, not proven runtime reachability.',
    '- Content baseline unchanged: 2005–2025 inventory21/21; 2026 projection through Dec 31 remains a simulation assumption; H865 known-row floor 918/1,413 (65.0%), denominator unknown.',
    '', '## Historical handoff｜H945 active/legacy path trace',
  ].join('\n');
  const debugBody = [
    '# 最新DEBUG／驗收交接｜H946 unwired freeze pair', '',
    '- H946 PASS_STATIC_FREEZE_PAIR：raw originals與active bytes相同；副本各只有一項指定import rewrite；56 shared dependencies 0 hash mismatch。',
    '- .124 snapshots：`src/sim/engine-v124.ts`及`src/sim/akb-life-v124.ts`，尚未被active dispatcher引用；不得當成已接線runtime。',
    '- matrix187／H877 acceptance' + count + '；H877-V static-only；`runtime_code_wired_unverified`／`runtime_verified=false`。',
    '- 下一入口H947靜態查回指、dispatcher未接線與import target集合；不作compiler/runtime/replay宣稱。',
    '- 未跑parser/compiler/module resolution/build/tests/browser/gameplay/save/load/replay；無schema或玩家存檔修改。',
  ].join('\n');

  replaceTop('README.md', '# 最新進度｜H945', readmeBody);
  replaceTop('PROGRESS.md', '# 最新進度｜H945', progressBody);
  replaceTop('TASKS.md', '# 最新任務｜H945｜.124 active與legacy route', tasksBody);
  replaceTop('CODEX_HANDOFF.md', '# Latest handoff｜H945 growth-0.124.0 active/legacy path trace', codexBody);
  replaceTop('DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H945 active／legacy路徑', debugBody);
  process.stdout.write(`H946 handoffs updated; H877 acceptance rows=${count}; 187 features preserved.\n`);
} catch (error) {
  process.stderr.write(`H946 handoff update failed: ${error.message}\n`);
  process.exitCode = 1;
}
