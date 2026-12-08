import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE = path.join(ROOT, 'output', 'h956', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h956-accessor-dependency-versions.mjs',
  'docs/research/akb-accessor-dependency-version-crosswalk-h956.md',
  'docs/qa/h956-accessor-dependency-version-static-acceptance.md',
  'output/h956/accessor-dependency-versions-h956.json',
  'output/h955/resource-reason-fallback-comparison-h955.json',
  'output/h954/save-dispatch-version-coverage-h954-r4.json',
];
const criterion = 'H956 inventories dependencies of active .124 and v117/v116/v12/v11 resource/reason accessors. Local age/domain helpers and resources-relevant JOBS schedule/income/leave fields match; .124/.117/.116 AKB reason bodies match, while .12/.11 share an older different body and .11 imports jobs-v11. No specific old choice impact or runtime result is asserted.';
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
  assert(matrix.features?.length === 187, 'feature count changed; refusing H956 update');
  const feature = matrix.features.find((row) => row.acceptance?.some((item) => item.id === 'H877-AE'));
  assert(feature && !feature.acceptance.some((item) => item.id === 'H877-AF'), 'H877-AE missing or H877-AF already exists');
  assert(feature.acceptance.length === 31, `unexpected H877 acceptance count ${feature.acceptance.length}`);
  assert(!fs.existsSync(PREWRITE), 'H956 prewrite matrix already exists');
  const targets = [
    ['README.md', '# 最新進度｜H955'],
    ['PROGRESS.md', '# 最新進度｜H955'],
    ['TASKS.md', '# 最新任務｜H955｜resource／choiceReason fallback comparison'],
    ['CODEX_HANDOFF.md', '# Latest handoff｜H955 legacy accessor fallback body comparison'],
    ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H955 accessor fallback body'],
  ];
  for (const [name, heading] of targets) {
    const text = fs.readFileSync(path.join(ROOT, name), 'utf8');
    assert(text.startsWith(heading) && sep.test(text), `${name}: header/boundary validation failed`);
    sep.lastIndex = 0;
  }
  fs.mkdirSync(path.dirname(PREWRITE), { recursive: true });
  fs.writeFileSync(PREWRITE, raw, { flag: 'wx' });
  feature.acceptance.push({ id: 'H877-AF', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  const eol = raw.toString('utf8').includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(MATRIX, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  const count = feature.acceptance.length;
  const readme = [
    '# 最新進度｜H956（2026-12-01：accessor helper／import dependency crosswalk）', '',
    '- H956：active與v117/v116/v12/v11的`age`、`monthsBetween`、`DOMAINS`相同；`jobs.ts`／`jobs-v11.ts`均42個job key，`resources`讀取的schedule／income／leave欄位相同。',
    '- `.124/.117/.116` AKB `akbChoiceReason`正文hash相同；`.12/.11`彼此相同但與active不同。`.11`的缺direct-route choiceReason會使用active life reason helper，實際舊Choice影響尚未確定。',
    `- 新增研究／QA與H877-AF；matrix187／acceptance${count}；runner 7/7 PASS。無runtime變更，runtime_verified=false。`,
    '- **下一入口H957：**列舉v11舊流程實際會產生的AKB choice/action類型，對照兩版reason分支，判斷有否已知choice落入不同規則；靜態only。',
    '- 未跑compiler/build/tests/browser/gameplay/save-load/replay/R15；完整內容分母仍unknown。',
    '', '## H955 已完成', '',
    '- 8/8 route-stripped resources／choiceReason函式正文在active及v117/v116/v12/v11間相同；H954缺direct route本體無文字差異。',
  ].join('\n');
  const progress = [
    '# 最新進度｜H956（2026-12-01：accessor helper／import dependency crosswalk）', '',
    '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
    '- **基線：**H955確認accessor正文文字一致；但提醒helper/import版本可能令相同本體產生不同結果。',
    '- **本輪新增：**追五個engine的JOBS／AKB life imports、本地`age`／`monthsBetween`／`DOMAINS`及所匯入life module的`akbChoiceReason`函式正文。',
    '- **實際驗證：**`node --check scripts/audit-h956-accessor-dependency-versions.mjs` exit 0；7/7 `PASS_STATIC_ACCESSOR_DEPENDENCY_INVENTORY`；2份jobs data各42 IDs；active AKB reason正文吻合3/5 life sources。',
    '- **結果：**`.11`以`jobs-v11`替代active `jobs`，但resources使用的schedule／income／leave欄位皆相同。`.11` reason helper與active不同；`.116` reason helper與active相同。',
    '- **限制：**helper函式正文差異不代表已證實具體choice錯誤；尚未將v11可能輸出的Choice與reason branches配對。無runtime/build/tests/browser/save/replay驗證。',
    `- **進度：**matrix187、H877 acceptance${count}；runtime_verified=false；完整成員／事件母數及整體完成率unknown。`,
    '- **下一入口：**H957靜態盤點v11的Choice producers與兩版AKB reason branch交集，維持不改route。',
  ].join('\n');
  const tasks = [
    '# 最新任務｜H956｜accessor dependency versions', '',
    '- [x] 核對active、v117/v116/v12/v11的JOBS、life imports及本地resource/reason helpers。',
    '- [x] jobs表皆42 IDs；resources讀取欄位無差；`.116` reason helper hash與active相同；`.11`不同。',
    '- [x] 研究／QA、H877-AF與matrix187／acceptance' + count + '、handoffs、postwrite manifest已建立。',
    '- [ ] 下一入口H957：將v11可生成的AKB effect/response與active/v11 reason branch比對。',
    '', '---', '', '# 歷史任務｜H955｜fallback body comparison', '',
    '- [x] 八組accessor function body文字一致；helper/import版本交叉表已延伸至H956。',
  ].join('\n');
  const codex = [
    '# Latest handoff｜H956 accessor helper and import dependency crosswalk', '',
    '- Artifacts: `scripts/audit-h956-accessor-dependency-versions.mjs`, `output/h956/accessor-dependency-versions-h956.json`, research/QA docs.',
    '- Five engine local age/monthsBetween/DOMAINS declarations match. `jobs.ts` and `jobs-v11.ts` each have 42 IDs; fields read by `resources` (schedule/income/leave) match for every row.',
    '- AKB `akbChoiceReason` body in .124/.117/.116 matches; .12/.11 share an older body different from active. `.11` engine imports versioned `akb-life-v11.ts` and `jobs-v11.ts`; active fallback uses active life/jobs. No specific old choice impact yet established.',
    `- H877-AF static-only; matrix187, acceptance${count}, runtime_verified=false. No code/save/schema changes or compiler/build/tests/browser/gameplay/save-load/replay/R15.`,
    '- Next H957: enumerate v11-generated AKB choice effect/response types and compare them to versioned versus active reason branches; no route change.',
    '', '## Historical handoff｜H955 legacy accessor fallback body comparison',
  ].join('\n');
  const debug = [
    '# 最新DEBUG／驗收交接｜H956 accessor dependencies', '',
    '- H956 7/7 `PASS_STATIC_ACCESSOR_DEPENDENCY_INVENTORY`；5個engine、2份jobs sources、5份life sources。',
    '- active與`.11`工作資源讀取欄位schedule/income/leave一致；`.11` `akbChoiceReason`不同於active；`.116`與active一致。函式差異尚未證實個別舊Choice有影響。',
    '- H877-AF已加入；matrix187／acceptance' + count + '；runtime_verified=false。無runtime/save/schema修改；沒有跑compiler/build/tests/browser/gameplay/save-load/replay/R15。',
    '- 下一入口H957只讀比對v11 Choice產生器和reason branches，判定可觸及的差異。',
  ].join('\n');
  replaceTop('README.md', targets[0][1], readme);
  replaceTop('PROGRESS.md', targets[1][1], progress);
  replaceTop('TASKS.md', targets[2][1], tasks);
  replaceTop('CODEX_HANDOFF.md', targets[3][1], codex);
  replaceTop('DEBUG_HANDOFF.md', targets[4][1], debug);
  process.stdout.write(`H956 handoffs updated; H877 acceptance rows=${count}; features=187.\n`);
} catch (error) {
  process.stderr.write(`H956 handoff update failed: ${error.message}\n`);
  process.exitCode = 1;
}
