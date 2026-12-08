import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE = path.join(ROOT, 'output', 'h947', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h947-v124-snapshot-isolation.mjs',
  'docs/research/akb-h877-v124-snapshot-isolation-h947.md',
  'docs/qa/h947-v124-snapshot-isolation-static-acceptance.md',
  'output/h947/v124-snapshot-isolation-h947.json',
  'output/h946/freeze-pair-h946.json',
  'output/h944/v124-import-closure-h944.json',
];
const criterion = 'H947 statically verifies H946 frozen-pair hashes, paired version bindings, 154/154 direct import-edge projection and target existence, source-tree isolation from active references, and current H946 shared hashes. This is literal-source analysis only; no parser, module resolution, runtime, save or replay verification.';
const separator = /\r?\n---\r?\n/;
function assert(ok, message) { if (!ok) throw new Error(message); }
function replaceTop(fileName, expectedHeading, body) {
  const file = path.join(ROOT, fileName);
  const original = fs.readFileSync(file, 'utf8');
  assert(original.startsWith(expectedHeading), `${fileName}: unexpected heading`);
  const boundary = separator.exec(original);
  assert(boundary, `${fileName}: historical boundary missing`);
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(file, body.trimEnd().replace(/\r?\n/g, eol) + eol + eol + original.slice(boundary.index).replace(/^\r?\n/, ''), 'utf8');
}

try {
  const raw = fs.readFileSync(MATRIX);
  const matrix = JSON.parse(raw.toString('utf8'));
  assert(matrix.features?.length === 187, 'matrix feature count changed; refusing H947 update');
  const feature = matrix.features.find((row) => row.acceptance?.some((item) => item.id === 'H877-V'));
  assert(feature, 'H877-V missing; H946 baseline mismatch');
  assert(!feature.acceptance.some((item) => item.id === 'H877-W'), 'H877-W already exists; refusing overwrite');
  assert(!fs.existsSync(PREWRITE), 'H947 prewrite matrix snapshot already exists');
  const targets = [
    ['README.md', '# 最新進度｜H946'],
    ['PROGRESS.md', '# 最新進度｜H946'],
    ['TASKS.md', '# 最新任務｜H946｜growth-0.124.0 unwired freeze pair'],
    ['CODEX_HANDOFF.md', '# Latest handoff｜H946 growth-0.124.0 unwired freeze pair'],
    ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H946 unwired freeze pair'],
  ];
  for (const [name, heading] of targets) {
    const text = fs.readFileSync(path.join(ROOT, name), 'utf8');
    assert(text.startsWith(heading) && separator.test(text), `${name}: header/boundary validation failed`);
    separator.lastIndex = 0;
  }
  fs.mkdirSync(path.dirname(PREWRITE), { recursive: true });
  fs.writeFileSync(PREWRITE, raw, { flag: 'wx' });
  feature.acceptance.push({ id: 'H877-W', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  const eol = raw.toString('utf8').includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(MATRIX, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  const count = feature.acceptance.length;

  const readme = [
    '# 最新進度｜H947（2026-12-01：.124 凍結副本隔離）', '',
    '- H947以H944圖比對H946兩份snapshot的direct import：154/154 edge與target相符，只有兩條paired version bindings改寫；`src/` 429個TS source中，副本以外0處引用兩個新檔名。',
    '- `PASS_STATIC_SNAPSHOT_ISOLATION` 7/7；56個shared hash 0 drift。這是literal source trace，不等同module resolver、compiler、runtime或replay。',
    '- Matrix features 187、H877 acceptance' + count + '，新增H877-W；`runtime_verified=false`。見[研究](docs/research/akb-h877-v124-snapshot-isolation-h947.md)、[QA](docs/qa/h947-v124-snapshot-isolation-static-acceptance.md)、[manifest](output/h947/postwrite-2026-12-01/manifest.json)。',
    '- **下一入口H948：**從重綁後兩個root重算projected transitive closure，量化靜態舊版dispatch扇出、共同依賴及差異；保持唯讀，不聲稱執行時可達。',
    '- 歷史內容基線不變：2005–2025 inventory21/21；2026 projection至12/31為simulation assumption；H865 known-row floor 918/1,413（65.0%），完整分母unknown。',
    '', '## H946 已完成', '',
    '- 兩份raw originals逐位元封存，兩個unwired `.124` snapshots各只有一條paired import rewrite；56項shared dependencies hash相符。',
  ].join('\n');
  const progress = [
    '# 最新進度｜H947（2026-12-01：.124 凍結副本隔離）', '',
    '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
    '- **基線：**H946建立未接線engine/life snapshots；H944提供從原active roots建立的literal static graph。',
    '- **本輪新增：**H947逐項投影兩個root的H944 direct edges，掃描`src/`以確認未被active或其他source引用，重核H946 pair與56項shared hashes；新增H877-W。',
    '- **實際驗證：**runner `node --check` exit 0；`node scripts/audit-h947-v124-snapshot-isolation.mjs --run` 得7/7 `PASS_STATIC_SNAPSHOT_ISOLATION`，154/154 imports及targets、429 source files、56 hashes、0 mismatch。',
    '- **未完成：**未跑parser/compiler/module resolution/build/tests/browser/gameplay/save/load/replay；static graph不代表runtime reachability。',
    '- **進度：**matrix187 features，H877 acceptance' + count + '；H877 `runtime_code_wired_unverified`、`runtime_verified=false`。年度與內容進度沿用H946基線，分母unknown。',
    '- **下一入口：**H948重建兩個snapshot roots的projected transitive closure，列出靜態扇出與共用資料上界；不改source。',
  ].join('\n');
  const tasks = [
    '# 最新任務｜H947｜.124 凍結副本隔離', '',
    '- [x] 將H944 engine/life直接import邊投影到H946版本化pair：154/154吻合，僅兩條允許綁定改寫。',
    '- [x] 確認154個literal import targets存在，且其他429個`src/` TypeScript source不引用pair名稱。',
    '- [x] 重核兩份snapshot hashes及56個shared dependency hashes；新增H877-W、matrix187／acceptance' + count + '。',
    '- [x] 更新handoff並封存H947 postwrite manifest。',
    '- [ ] 下一入口H948：計算projected transitive closure與版本化／共用依賴組成；靜態唯讀。',
    '', '---', '', '# 歷史任務｜H946｜growth-0.124.0 unwired freeze pair', '',
    '- [x] 保存active engine/life原件的byte-exact raw copies。',
    '- [x] 建立只改兩個成對版本import的unwired `.124` snapshots。',
    '- [x] 核對56個共享dependency SHA-256；H946 postwrite manifest 22 files、0 mismatch。',
  ].join('\n');
  const codex = [
    '# Latest handoff｜H947 growth-0.124.0 snapshot isolation', '',
    '- Artifacts: `scripts/audit-h947-v124-snapshot-isolation.mjs`, `output/h947/v124-snapshot-isolation-h947.json`, research/QA docs, and the postwrite manifest.',
    '- `PASS_STATIC_SNAPSHOT_ISOLATION`: 7/7 assertions; 154/154 direct import occurrences and targets match the H944 graph after the two intended pair bindings; 429 source files scanned with no external reference to either snapshot name; 56 shared hashes unchanged.',
    '- The snapshots remain unwired. Literal import comparison does not establish parser/compiler/module resolution, runtime reachability, save compatibility or replay. No tests/build/browser/gameplay/save/replay ran.',
    '- H877-W static-only; 187 features, H877 acceptance' + count + ', runtime_code_wired_unverified, runtime_verified=false.',
    '- Next H948: compute the projected transitive static closure from the renamed roots, identify shared-data/versioned module counts and branch fanout, without changing source or claiming runtime reachability.',
    '', '## Historical handoff｜H946 unwired freeze pair',
  ].join('\n');
  const debug = [
    '# 最新DEBUG／驗收交接｜H947 snapshot isolation', '',
    '- H947 7/7 `PASS_STATIC_SNAPSHOT_ISOLATION`；兩個凍結root共154個literal import occurrences，逐行投影H944 edge並確認targets存在。',
    '- 429個`src/` TS檔中，pair之外沒有提及`engine-v124`／`akb-life-v124`；56項H946 shared hashes無漂移。',
    '- 只屬靜態source核對；H877仍`runtime_verified=false`，未作compiler、module resolver、runtime、舊save/replay驗收。',
    '- 下一入口H948計算projected transitive static closure；不接dispatcher。',
  ].join('\n');
  replaceTop('README.md', targets[0][1], readme);
  replaceTop('PROGRESS.md', targets[1][1], progress);
  replaceTop('TASKS.md', targets[2][1], tasks);
  replaceTop('CODEX_HANDOFF.md', targets[3][1], codex);
  replaceTop('DEBUG_HANDOFF.md', targets[4][1], debug);
  process.stdout.write(`H947 handoffs updated; H877 acceptance rows=${count}; features=187.\n`);
} catch (error) {
  process.stderr.write(`H947 handoff update failed: ${error.message}\n`);
  process.exitCode = 1;
}
