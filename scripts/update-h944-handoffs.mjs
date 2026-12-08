import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX_PATH = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE_PATH = path.join(ROOT, 'output', 'h944', 'prewrite', 'playable-slice-matrix.json');
const evidence = [
  'scripts/audit-h944-v124-import-closure.mjs',
  'docs/research/akb-h877-v124-import-closure-h944.md',
  'docs/qa/h944-v124-import-closure-static-acceptance.md',
  'output/h944/v124-import-closure-h944.json',
  'docs/research/akb-h877-defer-implementation-checklist-h943.md',
];
const criterion = 'H944 maps literal static/dynamic import closure from active .124 engine/life to 456 project modules and 10,081 references with zero unresolved paths; distinguishes the 398 version-suffixed TS modules from 8 shared unversioned TS and 48 JSON inputs. The graph is an overapproximation, not runtime reachability or a frozen closure.';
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
  if (matrix.features?.length !== 187) throw new Error('feature count changed; refusing H944 matrix update');
  const target = matrix.features.find((feature) => feature.acceptance?.some((row) => row.id === 'H877-S'));
  if (!target) throw new Error('H877-S not found; H943 baseline mismatch');
  if (target.acceptance.some((row) => row.id === 'H877-T')) throw new Error('H877-T already exists; refusing overwrite');
  target.acceptance.push({ id: 'H877-T', criterion, implemented: true, runtime_verified: false, evidence });
  matrix.updated_at = '2026-12-01';
  fs.writeFileSync(MATRIX_PATH, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  return target.acceptance.length;
}

const count = updateMatrix();
replaceTop('README.md', '# 最新進度｜H943', `# 最新進度｜H944（2026-12-01：active .124 import closure）

- H944 靜態解析active engine.ts／akb-life.ts的literal import closure：456個TS/JSON模組、10,081條引用、0未解析相對路徑；其中398個版本化TS、8個未版本化共享TS及48個JSON。
- 這是靜態依賴上界；engine dispatcher同時import多代舊版本，不能把456當成.124實際執行模組數。active直接依賴random、geography、history、jobs、workload、workplace及未版本化akb-life；未來凍結要pin active life，並明確管理shared資料hash。
- 矩陣新增H877-T，feature187、H877 acceptance20。沒有改原始碼、凍結檔、schema、RNG、依賴或存檔。H877 runtime仍未驗證。見[H944研究](docs/research/akb-h877-v124-import-closure-h944.md)、[QA](docs/qa/h944-v124-import-closure-static-acceptance.md)、[JSON](output/h944/v124-import-closure-h944.json)。
- 下一入口H945：唯讀分辨.124 current create/command路徑與只供舊版save dispatch的分支，精簡 must-pin freeze list；不複製runtime。
- 內容基線：2005–2025 inventory21/21；2026公告投影至12/31為simulation假設；H865 known-row floor 918/1,413（65.0%），full denominator unknown，overall completion null。

## H943 已完成

- 完成向前延期提醒checklist；確認月步進可能越過11/25，必須精確日期中斷或將功能定義為過期回顧。`);
replaceTop('PROGRESS.md', '# 最新進度｜H943', `# 最新進度｜H944（2026-12-01：active .124 import closure）

## 基線 → 本輪新增 → 實際驗證 → 下一入口

- **基線：**H943列出.124凍結及向前defer提醒的設計條件；目前沒有engine-v124／akb-life-v124快照。
- **本輪新增：**H944新增literal ES import walker、H877-T、研究／QA／JSON。Root為active engine.ts與akb-life.ts；無runtime或資料修改。
- **實際核對：**node scripts/audit-h944-v124-import-closure.mjs --run：PASS_STATIC_IMPORT_CLOSURE；456模組、10,081引用、220 type-only edge、44 literal dynamic import、0未解析相對路徑。
- **組成：**398 version-suffixed TS，2 active root，8 shared unversioned TS，48 JSON。8個shared TS包括random/geography/jobs/workload/workplace/history/geography-catalog/school-exposure；48 JSON包含各國region/city、geo weights、歷史claims/sources及school exposure data。
- **重要解讀：**engine.ts靜態匯入大量舊engine版本，因此閉包是過度包含的依賴上界，不是每局的runtime reachability。active engine/life直接使用未版本化模組；凍結前須把版本化engine→life關聯固定，shared deps則hash並明訂不變界線或版本化。
- **驗收界線：**scanner只解析literal import並檢查檔案存在；沒有執行compiler、bundler、module resolution、game、save/replay。沒有證明任一module被實際載入。
- **進度：**matrix187 features、H877 acceptance20；H877仍runtime_code_wired_unverified／runtime_verified=false。年度內容基線不變：2005–2025 inventory21/21；2026投影到12/31是假設；H865已知row下限918/1,413（65.0%），完整分母unknown。
- **下一入口：**H945讀active create／command dispatch條件，區分.124本人路徑與更舊engine的靜態分支，縮小freeze guard清單；保持唯讀。`);
replaceTop('TASKS.md', '# 最新任務｜H943', `# 最新任務｜H944｜active .124 import closure

- [x] 以active engine.ts與akb-life.ts為root遞迴掃literal static/dynamic imports。
- [x] 確認456模組、10,081引用、0 unresolved；分類versioned TS、shared TS與JSON資料。
- [x] 列出active direct shared dependencies及dispatcher overapprox限制。
- [x] 新增H944 runner、研究／QA／JSON與H877-T；matrix187 features、acceptance20。
- [ ] 更新handoff並封存postwrite manifest。
- [ ] 下一入口H945：唯讀追create／command version branch，精簡.124 freeze guard must-pin清單。

---

# 歷史任務｜H943｜H877 defer/reminder前置清單

- [x] 完成凍結次序、候選文件清單、日期中斷風險與9個future acceptance案例；未改runtime。`);
replaceTop('CODEX_HANDOFF.md', '# Latest handoff｜H943', `# Latest handoff｜H944 active .124 import closure

- Artifacts: scripts/audit-h944-v124-import-closure.mjs, docs/research/akb-h877-v124-import-closure-h944.md, docs/qa/h944-v124-import-closure-static-acceptance.md, output/h944/v124-import-closure-h944.json.
- Literal static/dynamic import graph passed: 456 modules, 10,081 relative import occurrences, 220 type-only edges, 44 literal dynamic imports, 0 unresolved project-relative paths.
- Composition: 398 version-suffixed TS files, 2 active roots, 8 shared unversioned TS files and 48 JSON data/config modules. The graph statically includes historical engine dispatcher branches and is not a growth-0.124.0 runtime reachability map.
- Active growth-0.124.0 directly binds to mutable akb-life.ts, plus shared random/geography/history/jobs/workload/workplace. Any new snapshot must pin its life module and either hash-lock or version shared dependencies before changing them.
- H877-T static-only; features187, H877 acceptance20, runtime_code_wired_unverified and runtime_verified=false. No source, schema, RNG, dependency or save changed; no build/test/browser/game/replay ran.
- Next H945: read-only classify growth-0.124.0 create/command path versus only-legacy dispatch branches and narrow the freeze guard list.
- Historical content baseline unchanged: 2005–2025 inventory21/21; 2026 projection to Dec 31 remains a simulation assumption; H865 known-row floor 918/1,413 (65.0%), full denominator unknown.

## H943 archive

- Defer/reminder design-only checklist completed; exact-day interrupt required to promise pre-deadline reminder across month-step time.`);
replaceTop('DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H943', `# 最新DEBUG／驗收交接｜H944 active .124 import map

- H944 static import scanner: 456 modules／10,081 reference edges／0 unresolved; 398 versioned TS、2 roots、8 shared unversioned TS、48 JSON。
- Graph includes inactive conditional legacy dispatcher edges; do not label 456 as runtime-loaded module count.
- Active engine imports active akb-life and shared random/geography/history/jobs/workload/workplace. Freeze .124 must pin life and hash/guard shared modules; actual parser/bundler/replay not tested.
- H877-T static-only；matrix187／H877 acceptance20；runtime_code_wired_unverified／runtime_verified=false。
- 下一入口H945：唯讀縮小.124 freeze guard paths，區分active path及legacy-only imports。
- 未改runtime／frozen code／存檔；未跑compiler、build、tests、browser、gameplay或replay。`);
process.stdout.write(`H944 import map and matrix updated; H877 acceptance rows=${count}; 187 features preserved.\n`);
