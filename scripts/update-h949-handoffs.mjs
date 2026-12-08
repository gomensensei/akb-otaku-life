import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE = path.join(ROOT, 'output', 'h949', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h949-v124-backreference-owners.mjs',
  'docs/research/akb-h877-v124-backreference-owners-h949.md',
  'docs/qa/h949-v124-backreference-owner-static-acceptance.md',
  'output/h949/v124-backreference-owners-h949.json',
  'output/h948/v124-projected-closure-h948.json',
  'output/h946/freeze-pair-h946.json',
  'output/h944/v124-import-closure-h944.json',
];
const criterion = 'H949 inventories all 85 literal-source edges into the mutable active roots: 80 type-only references to engine.ts and 5 value/runtime references to akb-life.ts, with source owner/version, line, specifier and source excerpt. The inventory does not prove compiler binding or runtime execution.';
const sep = /\r?\n---\r?\n/;
function assert(ok, message) { if (!ok) throw new Error(message); }
function replaceTop(name, heading, body) {
  const file = path.join(ROOT, name);
  const original = fs.readFileSync(file, 'utf8');
  assert(original.startsWith(heading), `${name}: unexpected current heading`);
  const boundary = sep.exec(original);
  assert(boundary, `${name}: historical boundary missing`);
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(file, body.trimEnd().replace(/\r?\n/g, eol) + eol + eol + original.slice(boundary.index).replace(/^\r?\n/, ''), 'utf8');
}

try {
  const raw = fs.readFileSync(MATRIX);
  const matrix = JSON.parse(raw.toString('utf8'));
  assert(matrix.features?.length === 187, 'feature count changed; refusing H949 update');
  const feature = matrix.features.find((row) => row.acceptance?.some((item) => item.id === 'H877-X'));
  assert(feature && !feature.acceptance.some((item) => item.id === 'H877-Y'), 'H877-X baseline missing or H877-Y already exists');
  assert(!fs.existsSync(PREWRITE), 'H949 prewrite matrix already exists');
  const targets = [
    ['README.md', '# 最新進度｜H948'],
    ['PROGRESS.md', '# 最新進度｜H948'],
    ['TASKS.md', '# 最新任務｜H948｜.124 projected static closure'],
    ['CODEX_HANDOFF.md', '# Latest handoff｜H948 projected .124 closure and mutable back-references'],
    ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H948 projected closure'],
  ];
  for (const [name, heading] of targets) {
    const text = fs.readFileSync(path.join(ROOT, name), 'utf8');
    assert(text.startsWith(heading) && sep.test(text), `${name}: header/boundary validation failed`);
    sep.lastIndex = 0;
  }
  fs.mkdirSync(path.dirname(PREWRITE), { recursive: true });
  fs.writeFileSync(PREWRITE, raw, { flag: 'wx' });
  feature.acceptance.push({ id: 'H877-Y', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  const eol = raw.toString('utf8').includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(MATRIX, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  const count = feature.acceptance.length;

  const readme = [
    '# 最新進度｜H949（2026-12-01：.124 active-root back-reference owners）', '',
    '- H949逐項清點H944指回active roots的85條edge／85個owner：80條來自79個版本化life＋active life，均為同一組State／Choice／Pending／LogEntry type import；5條來自4個歷史engine＋active engine，均為AKB life value/runtime import。',
    '- H948指出的閉包耦合已可按owner追查；僅憑source line仍不能判斷compiler binding或舊engine實際呼叫。未改任何歷史source／runtime。',
    '- `PASS_STATIC_BACKREFERENCE_OWNER_INVENTORY` 7/7；active/raw/frozen hashes及56個shared hashes一致。matrix187、H877 acceptance' + count + '，新增H877-Y；`runtime_verified=false`。',
    '- 見[研究](docs/research/akb-h877-v124-backreference-owners-h949.md)、[QA](docs/qa/h949-v124-backreference-owner-static-acceptance.md)、[清單](output/h949/v124-backreference-owners-h949.json)、[manifest](output/h949/postwrite-2026-12-01/manifest.json)。',
    '- **下一入口H950：**追查engine-v76／v77／v78／v113對active life五個imported symbols的call sites與版本dispatch條件，確認source-level usage；不執行舊版遊戲或改source。',
    '- 年度／內容基線不變：2005–2025 inventory21/21；2026 projection至12/31為simulation assumption；H865 known-row floor 918/1,413（65.0%），完整分母unknown。',
    '', '## H948 已完成', '',
    '- Projected closure 458 nodes／10,235 edges，保留active roots；engine回指80條type-only，life回指5條value/runtime。這不是完整凍結或runtime closure證明。',
  ].join('\n');
  const progress = [
    '# 最新進度｜H949（2026-12-01：.124 active-root back-reference owners）', '',
    '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
    '- **基線：**H948 projected closure為458 nodes／10,235 edges，含80條type-only回指active engine與5條value/runtime回指active life。',
    '- **本輪新增：**H949逐條列出85條edge的owner、source version、line、specifier、kind與source excerpt；新增H877-Y。',
    '- **實際驗證：**runner `node --check` exit 0；`node scripts/audit-h949-v124-backreference-owners.mjs --run` 得7/7 `PASS_STATIC_BACKREFERENCE_OWNER_INVENTORY`。active/raw/frozen hash吻合；shared56/56。',
    '- **發現：**80個life owners（79 versioned、1 active）採同一`import type {State,Choice,Pending,LogEntry}`；5個engine owners（4舊版、1 active）採同一AKB life value import。這只是source-level usage signature，尚未盤函式call sites。',
    '- **未完成：**無compiler/module-resolution/runtime/save/replay evidence；未改runtime與舊版source。',
    '- **進度：**matrix187、H877 acceptance' + count + '；H877 `runtime_code_wired_unverified`／`runtime_verified=false`；整體內容分母unknown。',
    '- **下一入口：**H950追四個舊engine importer的symbol call sites與dispatcher guard，量化哪些呼叫可由舊版create/command分支抵達，但只作靜態分析。',
  ].join('\n');
  const tasks = [
    '# 最新任務｜H949｜.124 active-root back-reference owners', '',
    '- [x] 列出85條active root inbound edges與85個owner檔案、版本、行號及原import行。',
    '- [x] 分清engine 80條type-only（79 versioned life＋active life）與life 5條value/runtime（4舊engine＋active engine）。',
    '- [x] 重核H946 hashes及56 shared deps；新增H877-Y，matrix187／acceptance' + count + '。',
    '- [x] 更新handoff、研究／QA與write-once manifest。',
    '- [ ] 下一入口H950：定位四個legacy engine的AKB life symbols call sites與版本dispatch條件；靜態only。',
    '', '---', '', '# 歷史任務｜H948｜.124 projected static closure', '',
    '- [x] 保留舊圖回指，得到458 nodes／10,235 edges並量出mutable-root back-reference。',
  ].join('\n');
  const codex = [
    '# Latest handoff｜H949 .124 active-root back-reference owners', '',
    '- Artifacts: `scripts/audit-h949-v124-backreference-owners.mjs`, `output/h949/v124-backreference-owners-h949.json`, research/QA docs and postwrite manifest.',
    '- `PASS_STATIC_BACKREFERENCE_OWNER_INVENTORY`: 7/7; 85 edges across 85 source files. 80 type-only edges point to active `engine.ts` from 79 versioned life modules plus active life. Five non-type static imports point to active `akb-life.ts` from engine v76/v77/v78/v113 plus active engine.',
    '- Signatures are source lines only; imported-symbol call sites and version guards are not yet traced. Hashes unchanged; no runtime/frozen source edits. No compiler/resolver/build/tests/browser/gameplay/save/replay ran.',
    '- H877-Y static-only; 187 features, H877 acceptance' + count + ', runtime_code_wired_unverified, runtime_verified=false.',
    '- Next H950: trace the four legacy engine modules’ AKB life symbol call sites against version-dispatch conditions; static analysis only.',
    '', '## Historical handoff｜H948 projected closure and mutable back-references',
  ].join('\n');
  const debug = [
    '# 最新DEBUG／驗收交接｜H949 back-reference owners', '',
    '- H949 7/7 `PASS_STATIC_BACKREFERENCE_OWNER_INVENTORY`；85條incoming edges／85個owner source。',
    '- 指向active engine.ts：80條type-only，79個versioned life＋active life；指向active akb-life.ts：5條value/runtime，engine v76/v77/v78/v113＋active engine。',
    '- 只核source import行及hash；symbol callsites、dispatch reachability、compiler/runtime／舊save replay仍未驗。',
    '- 下一入口H950分析四個legacy engine callsites和version guards，不改source。H877仍`runtime_verified=false`。',
  ].join('\n');
  replaceTop('README.md', targets[0][1], readme);
  replaceTop('PROGRESS.md', targets[1][1], progress);
  replaceTop('TASKS.md', targets[2][1], tasks);
  replaceTop('CODEX_HANDOFF.md', targets[3][1], codex);
  replaceTop('DEBUG_HANDOFF.md', targets[4][1], debug);
  process.stdout.write(`H949 handoffs updated; H877 acceptance rows=${count}; features=187.\n`);
} catch (error) {
  process.stderr.write(`H949 handoff update failed: ${error.message}\n`);
  process.exitCode = 1;
}
