import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE = path.join(ROOT, 'output', 'h948', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h948-v124-projected-closure.mjs',
  'docs/research/akb-h877-v124-projected-closure-h948.md',
  'docs/qa/h948-v124-projected-closure-static-acceptance.md',
  'output/h948/v124-projected-closure-h948.json',
  'output/h947/v124-snapshot-isolation-h947.json',
  'output/h946/freeze-pair-h946.json',
  'output/h944/v124-import-closure-h944.json',
];
const criterion = 'H948 constructs a static projected closure from H944 plus cloned H946 engine/life roots while retaining old graph edges. It reports 458 nodes/10,235 edges and makes active-root back-references explicit: 80 type-only edges to active engine.ts and 5 value/runtime edges to active akb-life.ts. Static graph only; no compiler/module-resolution/runtime/save/replay verification.';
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
  const matrixBytes = fs.readFileSync(MATRIX);
  const matrix = JSON.parse(matrixBytes.toString('utf8'));
  assert(matrix.features?.length === 187, 'feature count changed; refusing H948 update');
  const feature = matrix.features.find((row) => row.acceptance?.some((item) => item.id === 'H877-W'));
  assert(feature && !feature.acceptance.some((item) => item.id === 'H877-X'), 'H877-W baseline missing or H877-X already exists');
  assert(!fs.existsSync(PREWRITE), 'H948 prewrite matrix already exists');
  const targets = [
    ['README.md', '# 最新進度｜H947'],
    ['PROGRESS.md', '# 最新進度｜H947'],
    ['TASKS.md', '# 最新任務｜H947｜.124 凍結副本隔離'],
    ['CODEX_HANDOFF.md', '# Latest handoff｜H947 growth-0.124.0 snapshot isolation'],
    ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H947 snapshot isolation'],
  ];
  for (const [name, heading] of targets) {
    const text = fs.readFileSync(path.join(ROOT, name), 'utf8');
    assert(text.startsWith(heading) && sep.test(text), `${name}: header/boundary validation failed`);
    sep.lastIndex = 0;
  }
  fs.mkdirSync(path.dirname(PREWRITE), { recursive: true });
  fs.writeFileSync(PREWRITE, matrixBytes, { flag: 'wx' });
  feature.acceptance.push({ id: 'H877-X', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  const eol = matrixBytes.toString('utf8').includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(MATRIX, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  const count = feature.acceptance.length;

  const readme = [
    '# 最新進度｜H948（2026-12-01：.124 projected closure）', '',
    '- H948由H944靜態圖加上H946兩個snapshot roots及154條複製direct edges後，得到458 nodes／10,235 edges；包括398個versioned modules、56個shared files及2個mutable active roots。',
    '- 發現transitive back-references：active `engine.ts` 80條type-only incoming edges；active `akb-life.ts` 5條runtime/value incoming edges。故只凍結兩個檔案不等於完整dependency closure凍結。',
    '- `PASS_STATIC_PROJECTED_CLOSURE_WITH_MUTABLE_BACKREFS` 7/7，hash drift 0；只屬literal static graph，不是module resolver或runtime驗證。新增H877-X；matrix187、acceptance' + count + '，`runtime_verified=false`。',
    '- 見[研究](docs/research/akb-h877-v124-projected-closure-h948.md)、[QA](docs/qa/h948-v124-projected-closure-static-acceptance.md)、[audit](output/h948/v124-projected-closure-h948.json)、[manifest](output/h948/postwrite-2026-12-01/manifest.json)。',
    '- **下一入口H949：**盤點84條反向引用的owner與是否type-only/value import，提出保留歷史語義的凍結選項；先不改舊source或接dispatcher。',
    '- 年度／內容基線不變：2005–2025 inventory21/21；2026 projection至12/31為simulation assumption；H865 known-row floor 918/1,413（65.0%），完整分母unknown。',
    '', '## H947 已完成', '',
    '- 154/154 literal imports/targets匹配；`src/` 429 TS files scanned，frozen roots外沒有直接引用新snapshot名稱。該結果只檢查source name references，未排除歷史source經active roots形成的transitive back-references。',
  ].join('\n');
  const progress = [
    '# 最新進度｜H948（2026-12-01：.124 projected closure）', '',
    '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
    '- **基線：**H947確認兩個凍結root的154條direct edges投影相符，但還未計算保留全部歷史imports後的transitive closure。',
    '- **本輪新增：**H948保留H944原圖及反向edge，複製兩個H946 root的154條outgoing edges並做靜態BFS；新增H877-X。',
    '- **實際驗證：**runner `node --check` exit 0；`node scripts/audit-h948-v124-projected-closure.mjs --run` 得7/7 `PASS_STATIC_PROJECTED_CLOSURE_WITH_MUTABLE_BACKREFS`；458 nodes、10,235 edges、56 hashes、0 drift。',
    '- **關鍵發現：**active engine root收80條type-only回指；active life root收5條runtime/value回指。歷史模組仍令兩個新root的靜態closure回到mutable active roots。',
    '- **未完成：**沒有compiler／module resolution／runtime／save/replay驗證；projected graph不等於實際打包或執行closure。',
    '- **進度：**matrix187 features、H877 acceptance' + count + '；H877 `runtime_code_wired_unverified`／`runtime_verified=false`。年度內容完整分母沿用unknown。',
    '- **下一入口：**H949分類84條回指的來源版本、import kind與實際type/value符號；評估不改舊replay語義的凍結方案。',
  ].join('\n');
  const tasks = [
    '# 最新任務｜H948｜.124 projected static closure', '',
    '- [x] 以H944 literal graph保留歷史節點／反向引用，加入H946 pair的154 outgoing edges並重算兩roots closure。',
    '- [x] 靜態閉包458 nodes／10,235 edges；分類398 versioned、56 shared、2 active、2 frozen nodes。',
    '- [x] 明列engine.ts 80條type-only與akb-life.ts 5條runtime/value反向引用；H877-X、matrix187／acceptance' + count + '。',
    '- [x] 更新handoff、研究／QA、write-once manifest。',
    '- [ ] 下一入口H949：逐項分類84條回指owner與符號，形成凍結策略，不改歷史runtime source。',
    '', '---', '', '# 歷史任務｜H947｜.124 凍結副本隔離', '',
    '- [x] 154/154 direct import edges/targets通過；source tree掃描429檔、shared hashes 56/56。',
  ].join('\n');
  const codex = [
    '# Latest handoff｜H948 projected .124 closure and mutable back-references', '',
    '- Artifacts: `scripts/audit-h948-v124-projected-closure.mjs`, `output/h948/v124-projected-closure-h948.json`, research/QA docs, and postwrite manifest.',
    '- PASS_STATIC_PROJECTED_CLOSURE_WITH_MUTABLE_BACKREFS: 7/7. Projected graph contains 458 reachable nodes and 10,235 edges (H944 456/10,081 plus 154 cloned root edges); 398 versioned modules, 56 shared files, 2 frozen roots and 2 old active roots.',
    '- Coupling: 80 incoming type-only references still target active `engine.ts`; 5 incoming value/runtime references target active `akb-life.ts`, including four legacy engine modules plus active engine. The two snapshots are not a frozen transitive closure.',
    '- Static graph only. No TS compiler/resolver/build/tests/browser/gameplay/save/load/replay ran; no runtime changed. H877-X static-only; 187 features, acceptance' + count + ', runtime_verified=false.',
    '- Next H949: classify all 84 back-references by owner/version/import semantics and outline freeze choices that preserve old replay behavior. Do not blindly retarget old life modules to v124.',
    '', '## Historical handoff｜H947 snapshot isolation',
  ].join('\n');
  const debug = [
    '# 最新DEBUG／驗收交接｜H948 projected closure', '',
    '- 7/7 `PASS_STATIC_PROJECTED_CLOSURE_WITH_MUTABLE_BACKREFS`；458 nodes／10,235 edges。',
    '- 80條incoming edge指向active `engine.ts`，全部type-only；5條指向active `akb-life.ts`，全部value/runtime。凍結pair尚非完整transitive freeze。',
    '- H944是literal source graph，非compiler/bundler/runtime reachability。無runtime、schema、save、RNG變更；未跑build/tests/browser/save/replay。',
    '- 下一入口H949逐項分類84條回指，提出保留legacy行為的隔離方案；H877仍`runtime_verified=false`。',
  ].join('\n');
  replaceTop('README.md', targets[0][1], readme);
  replaceTop('PROGRESS.md', targets[1][1], progress);
  replaceTop('TASKS.md', targets[2][1], tasks);
  replaceTop('CODEX_HANDOFF.md', targets[3][1], codex);
  replaceTop('DEBUG_HANDOFF.md', targets[4][1], debug);
  process.stdout.write(`H948 handoffs updated; H877 acceptance rows=${count}; features=187.\n`);
} catch (error) {
  process.stderr.write(`H948 handoff update failed: ${error.message}\n`);
  process.exitCode = 1;
}
