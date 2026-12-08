import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE = path.join(ROOT, 'output', 'h954', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h954-save-dispatch-version-coverage.mjs',
  'docs/research/akb-save-engine-allowlist-dispatch-crosswalk-h954.md',
  'docs/qa/h954-save-engine-dispatch-coverage-static-acceptance.md',
  'output/h954/save-dispatch-version-coverage-h954-r4.json',
  'output/h953/akb-create-save-static-trace-h953.json',
  'output/h950/legacy-life-call-sites-h950.json',
];
const criterion = 'H954 reconciles all 122 schema-1 engine values with source modules and active dispatcher routes. All 121 legacy create and command routes are present; resources/choiceReason direct routes are absent for growth-0.116.0 and growth-0.11.0. This inventory does not establish fallback semantic equivalence or runtime/save compatibility.';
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
  assert(matrix.features?.length === 187, 'feature count changed; refusing H954 update');
  const feature = matrix.features.find((row) => row.acceptance?.some((item) => item.id === 'H877-AC'));
  assert(feature && !feature.acceptance.some((item) => item.id === 'H877-AD'), 'H877-AC missing or H877-AD already exists');
  assert(feature.acceptance.length === 29, `unexpected H877 acceptance count ${feature.acceptance.length}`);
  assert(!fs.existsSync(PREWRITE), 'H954 prewrite matrix already exists');
  const targets = [
    ['README.md', '# 最新進度｜H953'],
    ['PROGRESS.md', '# 最新進度｜H953'],
    ['TASKS.md', '# 最新任務｜H953｜AKB create／save replay static trace'],
    ['CODEX_HANDOFF.md', '# Latest handoff｜H953 AKB create and save replay static trace'],
    ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H953 AKB create／save路徑'],
  ];
  for (const [name, heading] of targets) {
    const text = fs.readFileSync(path.join(ROOT, name), 'utf8');
    assert(text.startsWith(heading) && sep.test(text), `${name}: header/boundary validation failed`);
    sep.lastIndex = 0;
  }
  fs.mkdirSync(path.dirname(PREWRITE), { recursive: true });
  fs.writeFileSync(PREWRITE, raw, { flag: 'wx' });
  feature.acceptance.push({ id: 'H877-AD', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  const eol = raw.toString('utf8').includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(MATRIX, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  const count = feature.acceptance.length;
  const readme = [
    '# 最新進度｜H954（2026-12-01：schema-1 engine allowlist／dispatcher coverage）', '',
    '- H954核對存檔engine enum 122個唯一版本與123個engine source；active `create`／`command`各有121/121舊版route。`resources`及`choiceReason`各缺 `.116`、`.11` 兩個直接route，未見重複或錯指。',
    `- 靜態報告` + '`FINDINGS_STATIC_SAVE_DISPATCH_VERSION_COVERAGE` 5/6' + `；r4為正式輸出。新增研究／QA及H877-AD；matrix187／acceptance${count}。`,
    '- 缺route可能落入active fallback；是否改變資源顯示／選項理由尚未比對，因此不是已確認故障。沒有改runtime／save／schema，未跑compiler/build/tests/browser/gameplay/save-load/replay/R15。',
    '- **下一入口H955：**對照`.116`、`.11`在active fallback與各自舊engine中的resources／choiceReason邏輯，定位公式或依賴差異；仍只做靜態核查。',
    '- H877 runtime acceptance 仍`runtime_verified=false`；內容統計沿用H951/H952/H953，完整分母unknown。',
    '', '## H953 已完成', '',
    '- 五個create初始化AKB；save decode按版本create後重播commands並精確比對checkpoint及checksum，沒有可見的AKB缺欄migration。',
  ].join('\n');
  const progress = [
    '# 最新進度｜H954（2026-12-01：schema-1 engine allowlist／dispatcher coverage）', '',
    '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
    '- **基線：**H953確認四個重點legacy版本的create route及schema allowlist；尚未量出全體存檔版本與active dispatcher各API route的差異。',
    '- **本輪新增：**掃描schema-1 enum與active engine version constants，將版本映射至source modules，分開盤點create、resources、choiceReason、command直接route；涵蓋braced command形式。r2/r3解析校準保留，正式報告為r4。',
    '- **實際驗證：**`node --check scripts/audit-h954-save-dispatch-version-coverage.mjs` exit 0；122/122 enum值唯一且各有相同版本module；create及command對121個舊版本全覆蓋。',
    '- **發現：**resources與choiceReason各在`.116`及`.11`缺直接route；未見重複／錯指route。source control flow會落入active實作，但是否與舊版語義一致未知，未定義為bug。',
    '- **限制：**有限pattern scan，不是AST或runtime；沒有compile/build/tests/browser/gameplay/save-load/replay/R15。沒有source或player data修改；H877仍runtime_verified=false。',
    `- **進度：**matrix187、H877 acceptance${count}；歷史內容分母及整體完成率unknown。`,
    '- **下一入口：**H955靜態比較`.116`／`.11`的active fallback與舊engine resources／choiceReason body，確認是否出現實質計算差異。',
  ].join('\n');
  const tasks = [
    '# 最新任務｜H954｜schema-1 save engine allowlist／dispatcher coverage', '',
    '- [x] 解析122個唯一save engine版本及同版source modules。',
    '- [x] 核active create／command全覆蓋；辨識resources／choiceReason各缺`.116`與`.11` direct route。',
    '- [x] 修正enum常數與braced `.03` command解析；正式r4報告、H877-AD、matrix187／acceptance' + count + '。',
    '- [x] 更新研究／QA、handoff及postwrite manifest；不把fallback等同性寫成已驗。',
    '- [ ] 下一入口H955：比對兩個缺direct route版本與active fallback之resources／choiceReason語義。',
    '', '---', '', '# 歷史任務｜H953｜AKB create／save replay static trace', '',
    '- [x] 五個engine的AKB create default、schema-1 route與checkpoint replay順序已記錄。',
  ].join('\n');
  const codex = [
    '# Latest handoff｜H954 save allowlist and active dispatcher coverage', '',
    '- Artifacts: `scripts/audit-h954-save-dispatch-version-coverage.mjs`, authoritative `output/h954/save-dispatch-version-coverage-h954-r4.json`, research/QA docs.',
    '- 122 unique schema-1 engine values map to matching engine sources. Active create and command have direct routes for all 121 legacy versions. Resources and choiceReason each lack direct routes for growth-0.116.0 and growth-0.11.0; no duplicate or mismatched direct targets.',
    '- Missing direct accessors fall through to active wrapper implementations by source structure; historical semantic equivalence is unknown. H954 result is `FINDINGS_STATIC_SAVE_DISPATCH_VERSION_COVERAGE` 5/6, not a runtime failure finding.',
    `- H877-AD static-only; matrix187, acceptance${count}; runtime_verified=false. No runtime/schema/save modification or compiler/build/test/browser/gameplay/save-load/replay/R15.`,
    '- Next H955: compare active fallback bodies to v116/v11 accessor bodies and their older-version routing; do not add routes without evidence.',
    '', '## Historical handoff｜H953 AKB create and save replay static trace',
  ].join('\n');
  const debug = [
    '# 最新DEBUG／驗收交接｜H954 allowlist／dispatcher coverage', '',
    '- H954 r4：122個save enum版本全數唯一並有同版source；active create 121/121、command 121/121舊版route。resources／choiceReason各缺`.116`、`.11` direct route；無重複／錯指。',
    '- 報告為`FINDINGS_STATIC_SAVE_DISPATCH_VERSION_COVERAGE` 5/6；只代表route inventory揭示缺口，不代表實際遊戲故障。active fallback是否與舊版計算一致待H955。',
    '- H877-AD已入矩陣；features187／acceptance' + count + '；runtime_verified=false。無source/schema/save改動；未跑compiler/build/tests/browser/gameplay/save-load/replay/R15。',
  ].join('\n');
  replaceTop('README.md', targets[0][1], readme);
  replaceTop('PROGRESS.md', targets[1][1], progress);
  replaceTop('TASKS.md', targets[2][1], tasks);
  replaceTop('CODEX_HANDOFF.md', targets[3][1], codex);
  replaceTop('DEBUG_HANDOFF.md', targets[4][1], debug);
  process.stdout.write(`H954 handoffs updated; H877 acceptance rows=${count}; features=187.\n`);
} catch (error) {
  process.stderr.write(`H954 handoff update failed: ${error.message}\n`);
  process.exitCode = 1;
}
