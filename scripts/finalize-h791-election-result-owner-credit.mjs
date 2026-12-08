import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
const writeJson = (relativePath, value) => fs.writeFileSync(path.join(root, relativePath), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const updateText = (relativePath, begin, end, replacement) => {
  const file = path.join(root, relativePath);
  const text = fs.readFileSync(file, 'utf8');
  const start = text.indexOf(begin);
  const finish = text.indexOf(end);
  if (start < 0 || finish < start) throw new Error(`Missing markers in ${relativePath}: ${begin}`);
  fs.writeFileSync(file, `${text.slice(0, start)}${replacement}${text.slice(finish + end.length)}`, 'utf8');
};
const prependMarkerBlock = (relativePath, begin, end, block) => {
  const file = path.join(root, relativePath);
  const text = fs.readFileSync(file, 'utf8');
  const start = text.indexOf(begin);
  const finish = text.indexOf(end);
  if (start >= 0 && finish > start) {
    fs.writeFileSync(file, `${text.slice(0, start)}${block}${text.slice(finish + end.length).replace(/^\s*\n/, '')}`, 'utf8');
  } else {
    fs.writeFileSync(file, `${block}${text}`, 'utf8');
  }
};
function assert(condition, message) { if (!condition) throw new Error(message); }

const current = readJson('output/r15/research-validation.json');
const baseline = readJson('output/h790/r15-current-after-h790.json');
const run = readJson('output/h791/core-apply-result.json');
const owner = readJson('data/research/2026-10-25-member-chronology/member-year-owner-credit-h791.json');
const budget = readJson('data/research/2026-10-25-member-chronology/member-year-priority-budget-h791.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
assert(run.id === 'H791' && current.checks.length === 668 && current.passed === 480 && current.failed === 188, 'Unexpected current R15 result; stop and inspect before finalizing.');
const tuple = (row) => `${row.name}\u241f${row.status}\u241f${row.reason ?? ''}`;
const currentSet = new Set(current.checks.map(tuple));
const baselineSet = new Set(baseline.checks.map(tuple));
const absentBaseline = [...baselineSet].filter((key) => !currentSet.has(key));
const newTuples = current.checks.filter((row) => !baselineSet.has(tuple(row)));
const changedFailureTuples = current.checks.filter((row) => row.status === 'FAIL' && !baselineSet.has(tuple(row)));
const baselineFailures = baseline.checks.filter((row) => row.status === 'FAIL').length;
assert(baseline.checks.length === 667 && baselineFailures === 188 && absentBaseline.length === 0, 'R15 H790 baseline tuples changed; do not mark H791 accepted.');
assert(newTuples.length === 1 && newTuples[0].name.startsWith('H791 ') && newTuples[0].status === 'PASS' && changedFailureTuples.length === 0, 'H791 must add one passing check and introduce no new failure tuple.');

const snapshotPath = 'output/h791/r15-current-after-h791.json';
writeJson(snapshotPath, current);
const delta = {
  id: 'H791-validation-delta',
  baseline_snapshot: 'output/h790/r15-current-after-h790.json',
  current_snapshot: snapshotPath,
  command: 'node scripts/validate-r15-research.mjs',
  exit_code: 1,
  baseline: { checks: baseline.checks.length, passed: baseline.passed, failed: baseline.failed },
  current: { checks: current.checks.length, passed: current.passed, failed: current.failed },
  baseline_tuples_missing_or_changed: absentBaseline.length,
  new_tuples: newTuples.length,
  new_pass_tuples: newTuples.filter((row) => row.status === 'PASS').length,
  new_fail_tuples: changedFailureTuples.length,
  inherited_failure_tuples_unchanged: true,
  historical_exact_count_reconciliation: 'H783/H784 assertions now include the independently recorded H791 40-row descendant addition; their prior exact batch deltas remain separately asserted.',
  scope: 'Research-data and frozen-version integrity only; not gameplay, save/load, browser or simulation acceptance.',
};
writeJson('output/h791/validation-delta.json', delta);

const reducedEarly2012 = budget.target_tiers.early_1_to_7_and_1_5.yearly_deficits['2012'].topic_assignment_slots_remaining;
const reducedKami2012 = budget.target_tiers.historical_kami8.yearly_deficits['2012'].topic_assignment_slots_remaining;
const reducedGeneral2012 = budget.target_tiers.general_member_year.yearly_deficits['2012'].topic_assignment_slots_remaining;
owner.validation = {
  command: delta.command,
  exit_code: delta.exit_code,
  checks: current.checks.length,
  passed: current.passed,
  failed: current.failed,
  baseline_snapshot: delta.baseline_snapshot,
  unchanged_baseline_tuples: baseline.checks.length,
  changed_or_missing_baseline_tuples: absentBaseline.length,
  new_h791_check: newTuples[0].name,
  new_or_changed_failures: changedFailureTuples.length,
  result: 'No new or changed failure tuples; the 188 current failures are inherited from H790. One H791-specific check was added and passed.',
  snapshot: snapshotPath,
  validation_delta: 'output/h791/validation-delta.json',
  runtime_verified: false,
};
budget.validation = owner.validation;
const checkpoint = matrix.research_budget_checkpoints.find((row) => row.id === 'H791');
assert(checkpoint, 'H791 matrix checkpoint missing.');
checkpoint.validation_result = `R15 ${current.passed}/${current.checks.length} PASS, ${current.failed} inherited FAIL, exit 1; all ${baseline.checks.length} H790 tuples unchanged, one new H791 PASS, zero new/changed failures.`;
checkpoint.validation_snapshot = snapshotPath;
checkpoint.validation_delta = 'output/h791/validation-delta.json';
checkpoint.prewrite_manifest = 'output/h791/prewrite-2026-11-25/manifest.json';
writeJson('data/research/2026-10-25-member-chronology/member-year-owner-credit-h791.json', owner);
writeJson('data/research/2026-10-25-member-chronology/member-year-priority-budget-h791.json', budget);
writeJson('config/qa/history-interaction-matrix.json', matrix);

const progress = `<!-- H791-STATUS-BEGIN -->
# H791｜2012第四回總選舉：64名次表對回45條AKB人年

- **已完成：**直讀ORICON同期1–64名次表及刊載團體／Team標籤；45條帶AKB affiliation的結果全部一對一對到已知2012人年。既有5個owner更新為明確名次證據，新增40個member-event owner links；這是同一個選舉結果family，沒有新增40個事件。
- **基線 → 本輪新增 → 實際驗證 → 下一個入口：**H790後最低／偏好指派差額1,666／3,152 → 本輪新連40人年、同一題材 → 最低降至1,633、偏好3,117；2012早期tier 94→70、歷代神8 21→18、其他tier 70→64；5列跨過最低線 → node scripts/validate-r15-research.mjs為480/668 PASS、188 FAIL、exit 1；H790既有667個check tuple全部保持一致，新增1個H791 PASS，新增／改變失敗0 → 沿2012已有高產值官方作品與公演來源做精確參與者映射；沒有source-backed參與資料時保留unknown。
- **證據界線：**ORICON名次表確認公開結果參與及刊載所屬，不是東京武道館出席表。前田敦子辭退公告保留為此前另一日期題材；不推測原因。玩家投票、買CD、現場到場、成員私下回應與全體粉絲感受都沒有被推定。研究only，並未加入runtime trigger。
- **未完成／缺漏：**完整官方人年分母、exact active-v79 family數、unique event-family gap及overall completion均unknown/null；1,633/3,117是已知人年owner assignment差額，不能換算為新聞篇數或百分比。
- **凍結／矩陣：**growth-0.90.0／moments v79／members v43／schema1不變；矩陣驗收619 rows／618 checks／0 full／71 partial／525 gaps／26 reference-only／0 runtime verified不變，研究budget checkpoint共48項。
- **產物：**[H791研究稿](docs/research/akb-2012-fourth-election-owner-credit-h791.md)、[QA](docs/qa/h791-report.md)、[owner JSON](data/research/2026-10-25-member-chronology/member-year-owner-credit-h791.json)、[預算JSON](data/research/2026-10-25-member-chronology/member-year-priority-budget-h791.json)、[R15快照](output/h791/r15-current-after-h791.json)、[驗收差異](output/h791/validation-delta.json)、[prewrite SHA](output/h791/prewrite-2026-11-25/manifest.json)。
<!-- H791-STATUS-END -->`;
updateText('PROGRESS.md', '<!-- H791-STATUS-BEGIN -->', '<!-- H791-STATUS-END -->', progress);

const tasks = `<!-- H791-TASKS-BEGIN -->
# H791｜第四回選拔總選舉1–64名次表crosswalk

- [x] 直讀ORICON同日結果表，逐一核對排名、刊載Team與45條AKB affiliation；精確對到45個唯一已知2012 member-year identities。
- [x] 沿同一既有選舉family增40個source-backed owner links；更新既有5列與event/claim範圍；不新增event family或人年。
- [x] 5／8／3 tier重算：總最低1,666→1,633；偏好3,152→3,117；2012各tier差額有明確回算。
- [x] ` + '`node scripts/validate-r15-research.mjs`' + `：480/668 PASS，188 inherited FAIL，exit 1；比較H790全部667個tuple沒有變動，新加H791 check通過，新增／改變失敗0。
- [x] 保留R15快照、validator prewrite、H791 prewrite及postwrite SHA；更新progress/source/QA/handoff與checkpoint。
- [ ] 下一批先比對2012 janken賽與其他官方作品的member-owner映射；先去重topic再估unique-family缺口，不乘2–3個人年格。
- Runtime verification remains false；growth-0.90.0 / moments v79 / members v43 / schema1 frozen。
<!-- H791-TASKS-END -->`;
updateText('TASKS.md', '<!-- H791-TASKS-BEGIN -->', '<!-- H791-TASKS-END -->', tasks);

const reportPath = path.join(root, 'docs/research/akb-2012-fourth-election-owner-credit-h791.md');
let report = fs.readFileSync(reportPath, 'utf8');
report = report.replace('R15研究驗證待跑', `R15 research validator ${current.passed}/${current.checks.length} PASS、${current.failed} FAIL、exit 1`);
report = report.replace('## 驗收與保留限制\n\n- 新增member-event', `## 驗收與保留限制

- ` + '`node scripts/validate-r15-research.mjs`' + `：${current.passed}/${current.checks.length} PASS、${current.failed} FAIL、exit 1。與H790凍結快照相比，舊667個check tuple逐項完全相同；新增一項H791專用PASS，沒有新增／改變FAIL。188個FAIL全部是既有項目，exit 1不表示全綠。
- 首次累積執行曾令H783／H784兩項硬編碼member-event總數檢查因H791新增40列而轉FAIL；已封存該中間結果，將validator的後續列數計算改為同時核對H791 owner JSON的40列，保留H783／H784原批次差額檢查，並新增H791逐項來源與人年檢查。本次重跑三項均通過。
- 新增member-event`);
report = report.replace('R15 research validator：pending；記錄實際exit、tuple比較與SHA後更新。', `R15快照：\`${snapshotPath}\`；tuple差異：\`output/h791/validation-delta.json\`。`);
fs.writeFileSync(reportPath, report, 'utf8');

fs.writeFileSync(path.join(root, 'docs/qa/h791-report.md'), `# H791 QA｜總選結果owner crosswalk（研究資料）

- ORICON同日來源逐行覆核：64名次；45條刊載所屬含AKB；45/45唯一identity且對到一條已知2012人年。
- 新member-event rows 40；舊結果member-event rows更新5；新source／claim／event／member-year／runtime moment 0；新增獨立event family 0。
- 已知owner assignment：最低${run.minimum_assignment_slots_before_after[0]}→${run.minimum_assignment_slots_before_after[1]}；偏好${run.preferred_assignment_slots_before_after[0]}→${run.preferred_assignment_slots_before_after[1]}；5個人年列跨過最低tier線。
- R15 validator：${current.passed}/${current.checks.length} PASS、${current.failed} FAIL、exit 1。相對H790的667個舊tuple變動0；新增H791 PASS 1；新增／改變FAIL 0；188項fail均屬既有。詳見[驗收差異](../../output/h791/validation-delta.json)與[快照](../../output/h791/r15-current-after-h791.json)。
- 原始中間run也留在` + '`output/h791/r15-after-core-pre-reconciliation.json`' + `，供審計歷史總數假設被新列觸發的兩項fail；最終validator已把40列明確列入後續總數並另加H791專屬PASS。
- 新增40列是同一個結果表family的owner link；排名不是出席表，不能推出現場到場、玩家投票／購買或私人互動。
- ` + '`runtime_verified=false`' + `；不執行build/game/browser/unit/save/replay。growth0.90 / v79 / v43 / schema1凍結。
`, 'utf8');

const handoff = `<!-- H791-HANDOFF-BEGIN -->
## H791 handoff｜2012第四回總選舉名次表對回45條AKB人年

- 直接閱讀[ORICON 2012-06-06同日結果表](https://www.oricon.co.jp/news/2012628/full/)：1–64位名次和刊載affiliation；其中45名標示包含AKB（含兼任），全部對到目前已知且日期支持的2012 member-year rows。五筆結果owner原已存在，本輪更新明確rank；新增40個member-event owner links。
- 同一個topic "2012_27th_single_senbatsu_election_cycle"，新增event family 0。45筆owner-link不等於45篇新聞，總選榜單不等於武道館現場出席名單。前田敦子辭退是既有另一日期公告，不推測私人原因。
- Tier回算：2012早期1–7期／1.5期最低差額94→70；歷代神8 21→18；一般tier70→64。全已知最低差額1,666→1,633、偏好3,152→3,117；五個已知人年列跨過tier最低線。完整人年分母、unique family need、overall percentage仍null。
- R15 ` + '`node scripts/validate-r15-research.mjs`' + `為480/668 PASS、188 FAIL、exit1。相較H790，原667個tuple全部不變；新H791專屬檢查1項PASS；新／改failures 0，188均是既有fail。H783/H784的historical row-count assertions已用H791 owner JSON計入後續40列，原獨立prewrite delta檢查保留。首次中間run已存於` + '`output/h791/r15-after-core-pre-reconciliation.json`' + `。
- [研究稿](docs/research/akb-2012-fourth-election-owner-credit-h791.md)、[QA](docs/qa/h791-report.md)、[owner JSON](data/research/2026-10-25-member-chronology/member-year-owner-credit-h791.json)、[budget](data/research/2026-10-25-member-chronology/member-year-priority-budget-h791.json)、[generator](scripts/research-h791-election-result-owner-credit.mjs)、[validator reconciliation diff](scripts/validate-r15-research.mjs)、[snapshot](output/h791/r15-current-after-h791.json)、[delta](output/h791/validation-delta.json)、[prewrite](output/h791/prewrite-2026-11-25/manifest.json)、[postwrite SHA](output/h791/postwrite-2026-11-25/manifest.json)。
- 研究only；` + '`runtime_verified=false`' + `，growth0.90/v79/v43/schema1凍結。矩陣619/618/0-full/71-partial/525-gap/26-reference/0-runtime unchanged。下一批：對照2012 janken官方結果及既有單曲／公演資料的重用owner links，嚴格區分winner／選拔與上台出席。
<!-- H791-HANDOFF-END -->`;
prependMarkerBlock('CODEX_HANDOFF.md', '<!-- H791-HANDOFF-BEGIN -->', '<!-- H791-HANDOFF-END -->', handoff);

const debug = `<!-- H791-DEBUG-BEGIN -->
## H791 debug｜總選名次表owner scope與驗證差異

- Source ` + '`AKB15-S65`' + `是2012-06-06同日ORICON頁；名次1–64都能直接見到姓名及affiliation。45項含AKB並對到唯一known 2012 year row。賽事同日、公演結果可作結果參與題材；不等於每位上榜者現場出席。
- Central event roster 45、new member-event rows40、existing final result rows5、new year rows0、new event family0；前田辭退為另一event。
- 新owner links中最低格−33、偏好格−35；未以assignment gap乘2–3，因是已知題材reconciliation。
- R15 ` + '`480/668 PASS, 188 FAIL, exit1`' + `；H790原667 tuples missing/changed=0；新tuple=1且PASS；new/changed failures=0。中間run 477/667、190 FAIL已封存，原因是H783/H784 global exact row totals未計H791+40，已在validator明確增加該descendant delta並新加H791檢查；重跑時H783/H784/H791均PASS。
- Runtime/save/browser/game checks未跑，` + '`runtime_verified=false`' + `；frozen growth0.90/v79/v43/schema1。Prewrite manifest包含validator3.1MB修改前備份與SHA。
<!-- H791-DEBUG-END -->`;
prependMarkerBlock('DEBUG_HANDOFF.md', '<!-- H791-DEBUG-BEGIN -->', '<!-- H791-DEBUG-END -->', debug);

const sourceInventoryBlock = `<!-- H791-SOURCES-BEGIN -->
# H791 sources｜2012第四回選拔總選舉排名

- **同期結果表：**[ORICON，2012-06-06 21:06](https://www.oricon.co.jp/news/2012628/full/)；本輪重新直接開啟並讀取1–64位姓名／名次／所屬欄位；45行affiliation包含AKB，包含兼任成員。用來確認公開排名參與，不用作現場出席名單。
- **官方交叉參照：**AKB48官方歷屆結果索引[AKB15-S64](https://www.akb48.co.jp/sousenkyo/37thsingle/history.html)保留在source ledger；原直取暫回503，排名仍以ORICON同期原頁直接核對。官方第4回選舉當日後記[AKB48 News，2012-06-07](https://www.akb48.co.jp/news/detailpage/7144)記錄大島優子回歸首位及典禮公開發言，後續可另作 speech story candidate，今批不新增該事件。
- **Data IDs：**已有AKB15-S65及AKB15-C75、central event ` + '`akb-4th-senbatsu-election-results-2012-06-06`' + `；本批來源／claim/event新增0，只把現有claim/event與40個現有member-event owner row links擴充明確。
- **資料界線：**沒有得出AKB以外單獨所屬成員的owner credit，沒有把前田敦子辭退併作最終上榜，沒有推定榜上者到場、玩家投票、購買或粉絲普遍反應。
<!-- H791-SOURCES-END -->

`;
prependMarkerBlock('SOURCE_INVENTORY.md', '<!-- H791-SOURCES-BEGIN -->', '<!-- H791-SOURCES-END -->', sourceInventoryBlock);

const readmeBlock = `<!-- H791 README STATUS -->
## H791研究進度｜2012第四回總選舉45名AKB affiliation對照

同日ORICON 1–64名次表中45行的affiliate含AKB，45/45對到已知2012人年；在既有一個總選舉題材新增40個owner links，新增 event family 0。最低／偏好人年指派差額1,666／3,152降至1,633／3,117。R15 480/668 PASS、188 inherited FAIL、exit1；對H790 667舊tuple差異0，新H791 check PASS，新增／改變fail 0。完整分母、獨立family gap及完成百分比unknown。研究only，runtime凍結。詳見[研究稿](docs/research/akb-2012-fourth-election-owner-credit-h791.md)、[QA](docs/qa/h791-report.md)、[budget](data/research/2026-10-25-member-chronology/member-year-priority-budget-h791.json)。
<!-- /H791 README STATUS -->

`;
prependMarkerBlock('README.md', '<!-- H791 README STATUS -->', '<!-- /H791 README STATUS -->', readmeBlock);

const result = { ...run, validation: { pass: true, checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1, new_or_changed_failures: changedFailureTuples.length, baseline_tuples_unchanged: baseline.checks.length }, snapshot: snapshotPath };
writeJson('output/h791/core-apply-result.json', result);

const postwritePaths = [
  'scripts/research-h791-election-result-owner-credit.mjs',
  'scripts/finalize-h791-election-result-owner-credit.mjs',
  'scripts/validate-r15-research.mjs',
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  'data/research/2026-10-25-member-chronology/member-year-owner-credit-h791.json',
  'data/research/2026-10-25-member-chronology/member-year-priority-budget-h791.json',
  'config/qa/history-interaction-matrix.json',
  'docs/research/akb-2012-fourth-election-owner-credit-h791.md',
  'docs/qa/h791-report.md',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
  'output/r15/research-validation.json', 'output/r15-summary.json', snapshotPath, 'output/h791/validation-delta.json', 'output/h791/core-apply-result.json',
];
const postwriteFiles = postwritePaths.map((relativePath) => ({ path: relativePath, bytes: fs.statSync(path.join(root, relativePath)).size, sha256: sha256(path.join(root, relativePath)) }));
fs.mkdirSync(path.dirname(path.join(root, 'output/h791/postwrite-2026-11-25/manifest.json')), { recursive: true });
writeJson('output/h791/postwrite-2026-11-25/manifest.json', { id: 'H791-postwrite', created_at: '2026-11-25', file_count: postwriteFiles.length, files: postwriteFiles, validation_delta: delta });
console.log(JSON.stringify({ id: 'H791', ...result.validation, r15_exit_code: 1, validation_delta: delta, tier_2012_minimum_slots_after: { early: reducedEarly2012, kami8: reducedKami2012, general: reducedGeneral2012 }, postwrite_file_count: postwriteFiles.length, postwrite_manifest: 'output/h791/postwrite-2026-11-25/manifest.json' }, null, 2));
