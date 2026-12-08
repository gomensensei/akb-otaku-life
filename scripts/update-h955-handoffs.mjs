import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE = path.join(ROOT, 'output', 'h955', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h955-resource-reason-fallback-comparison.mjs',
  'docs/research/akb-resource-reason-fallback-equivalence-h955.md',
  'docs/qa/h955-resource-reason-fallback-static-acceptance.md',
  'output/h955/resource-reason-fallback-comparison-h955.json',
  'output/h954/save-dispatch-version-coverage-h954-r4.json',
];
const criterion = 'H955 compares route-stripped active .124 resources/choiceReason text with v117/v116/v12/v11 counterparts: 8/8 normalized bodies match and unique logic line deltas are zero. This bounds the H954 direct-route gaps to identical visible fallback text; helper/import runtime equivalence and save replay remain unverified.';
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
  assert(matrix.features?.length === 187, 'feature count changed; refusing H955 update');
  const feature = matrix.features.find((row) => row.acceptance?.some((item) => item.id === 'H877-AD'));
  assert(feature && !feature.acceptance.some((item) => item.id === 'H877-AE'), 'H877-AD missing or H877-AE already exists');
  assert(feature.acceptance.length === 30, `unexpected H877 acceptance count ${feature.acceptance.length}`);
  assert(!fs.existsSync(PREWRITE), 'H955 prewrite matrix already exists');
  const targets = [
    ['README.md', '# 最新進度｜H954'],
    ['PROGRESS.md', '# 最新進度｜H954'],
    ['TASKS.md', '# 最新任務｜H954｜schema-1 save engine allowlist／dispatcher coverage'],
    ['CODEX_HANDOFF.md', '# Latest handoff｜H954 save allowlist and active dispatcher coverage'],
    ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H954 allowlist／dispatcher coverage'],
  ];
  for (const [name, heading] of targets) {
    const text = fs.readFileSync(path.join(ROOT, name), 'utf8');
    assert(text.startsWith(heading) && sep.test(text), `${name}: header/boundary validation failed`);
    sep.lastIndex = 0;
  }
  fs.mkdirSync(path.dirname(PREWRITE), { recursive: true });
  fs.writeFileSync(PREWRITE, raw, { flag: 'wx' });
  feature.acceptance.push({ id: 'H877-AE', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  const eol = raw.toString('utf8').includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(MATRIX, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  const count = feature.acceptance.length;
  const readme = [
    '# 最新進度｜H955（2026-12-01：legacy accessor fallback body comparison）', '',
    '- H955比較active .124與v117／v116／v12／v11的`resources`及`choiceReason`：8/8移除舊版route行後的函式文字相同，唯一logic行差異0。',
    '- 因此H954報出的`.116`、`.11` direct route空位未顯示不同fallback計算本體；本批不加重複route。這不涵蓋helper/import語義，也不證明runtime。',
    `- 新增靜態研究／QA及H877-AE；matrix187／acceptance${count}；H877 runtime_verified=false。未改runtime／schema/save，未跑compiler/build/tests/browser/gameplay/save-load/replay/R15。`,
    '- **下一入口H956：**追resources／choiceReason所用helper與import的來源版本，尤其age、JOBS/resource constants與AKB choice reason，補足body比對未涵蓋的依賴。',
    '- 完整內容分母仍unknown；2005–2025 current-index inventory21/21，2026排程投影只作simulation assumption。',
    '', '## H954 已完成', '',
    '- 122個save enum版本唯一且都有engine source；create／command 121/121舊版route；resources／choiceReason各缺`.116`與`.11` direct route，fallback語義待核。',
  ].join('\n');
  const progress = [
    '# 最新進度｜H955（2026-12-01：legacy accessor fallback body comparison）', '',
    '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
    '- **基線：**H954於active dispatcher的`resources`與`choiceReason`發現`.116`與`.11`缺direct route；當時未知落入active fallback是否改變計算。',
    '- **本輪新增：**比對active .124及鄰接／目標v117、v116、v12、v11的accessor body；剔除版本route return行後再對文字signature與logic行集合。',
    '- **實際驗證：**`node --check scripts/audit-h955-resource-reason-fallback-comparison.mjs` exit 0；runner 4/4 `PASS_STATIC_FALLBACK_BODY_COMPARISON`；共8組，8/8 normalized body相同，unique line delta 0。',
    '- **結果：**兩個缺direct route的fallback計算本體與其舊版、相鄰版可見文字相同；不需要依本證據新增重複dispatcher branch。',
    '- **限制：**helper/import依賴、型別、parser、runtime、UI與舊save replay仍未驗。沒有改source或schema；無compiler/build/tests/browser/gameplay/save-load/replay/R15。',
    `- **進度：**matrix187、H877 acceptance${count}、runtime_verified=false；完整歷史成員／事件family分母及整體完成率unknown。`,
    '- **下一入口：**H956追accessor依賴helper／imports的版本來源與文字差異，不將函式body相同說成完整等價。',
  ].join('\n');
  const tasks = [
    '# 最新任務｜H955｜resource／choiceReason fallback comparison', '',
    '- [x] active .124對照v117/v116/v12/v11的resources及choiceReason body；8/8 normalized exact match。',
    '- [x] 唯一logic line差異0；記錄H954缺direct route但不加重複分支；新增H877-AE、matrix187／acceptance' + count + '。',
    '- [x] 更新研究／QA、handoffs與postwrite manifest；標出helper/import及runtime未驗範圍。',
    '- [ ] 下一入口H956：對照accessor dependencies／imports；靜態source only。',
    '', '---', '', '# 歷史任務｜H954｜save allowlist／active dispatcher coverage', '',
    '- [x] 122個unique engine enum；create／command 121/121；兩個accessor各有`.116`、`.11`缺direct route記錄。',
  ].join('\n');
  const codex = [
    '# Latest handoff｜H955 legacy accessor fallback body comparison', '',
    '- Artifacts: `scripts/audit-h955-resource-reason-fallback-comparison.mjs`, `output/h955/resource-reason-fallback-comparison-h955.json`, research/QA docs.',
    '- Active .124 `resources` and `choiceReason` compared to engine-v117/v116/v12/v11: 8/8 route-stripped normalized bodies match exactly; unique logic-line deltas 0. H954 `.116`/`.11` direct-route omissions therefore show no difference in the remaining function text.',
    '- This is not AST/type/runtime equivalence; helper/import versions remain to inspect. No dispatcher changes; H877-AE static-only, matrix187, acceptance' + count + ', runtime_verified=false.',
    '- No compiler/build/test/browser/gameplay/save-load/replay/R15. Next H956 traces accessor helper/import dependencies and their versions.',
    '', '## Historical handoff｜H954 save allowlist and active dispatcher coverage',
  ].join('\n');
  const debug = [
    '# 最新DEBUG／驗收交接｜H955 accessor fallback body', '',
    '- H955 4/4 `PASS_STATIC_FALLBACK_BODY_COMPARISON`；8/8 active-vs-v117/v116/v12/v11 resources／choiceReason normalized function texts match; unique line delta 0.',
    '- H954 direct-route inventory still stands historically; H955 means no visible fallback-body difference found. No helper/type/runtime proof; do not add redundant branches on textual count alone.',
    '- H877-AE新增；matrix187／acceptance' + count + '；runtime_verified=false。未改dispatcher／schema／save，未跑compiler/build/tests/browser/gameplay/save-load/replay/R15。',
    '- Next H956: inspect shared and module-specific helper/import dependencies used by these accessors.',
  ].join('\n');
  replaceTop('README.md', targets[0][1], readme);
  replaceTop('PROGRESS.md', targets[1][1], progress);
  replaceTop('TASKS.md', targets[2][1], tasks);
  replaceTop('CODEX_HANDOFF.md', targets[3][1], codex);
  replaceTop('DEBUG_HANDOFF.md', targets[4][1], debug);
  process.stdout.write(`H955 handoffs updated; H877 acceptance rows=${count}; features=187.\n`);
} catch (error) {
  process.stderr.write(`H955 handoff update failed: ${error.message}\n`);
  process.exitCode = 1;
}
