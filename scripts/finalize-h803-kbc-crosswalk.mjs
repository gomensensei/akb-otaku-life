import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, x) => fs.writeFileSync(path.join(root, p), JSON.stringify(x, null, 2) + '\n', 'utf8');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, p))).digest('hex').toUpperCase();
const date = '2026-11-26';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-event-crosswalk-reconciliation-h803.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h803.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';
const validationPath = 'output/r15/research-validation.json';
const outputRoot = 'output/h803';

const owner = read(ownerPath);
const budget = read(budgetPath);
const matrix = read(matrixPath);
const summary = read(summaryPath);
const current = read(validationPath);
const prior = read('output/h802/r15-current-after-h802.json');
const byName = new Map(current.checks.map((x) => [x.name, x]));
const oldMissing = prior.checks.filter((x) => !byName.has(x.name));
const oldChanged = prior.checks.filter((x) => {
  const now = byName.get(x.name);
  return now && JSON.stringify([x.status, x.reason ?? null]) !== JSON.stringify([now.status, now.reason ?? null]);
});
const addedChecks = current.checks.filter((x) => !prior.checks.some((y) => y.name === x.name));
if (oldMissing.length || oldChanged.length || addedChecks.length !== 1 || addedChecks[0].status !== 'PASS' ||
    current.checks.length !== 680 || current.passed !== 492 || current.failed !== 188 ||
    owner.id !== 'H803-2007-kbc-campaign-event-crosswalk-reconciliation') {
  throw new Error('H803 validator delta is not the expected one new PASS and 188 unchanged inherited FAILs.');
}

const validation = {
  status: 'validated_with_188_inherited_failures', checks: current.checks.length,
  passed: current.passed, failed: current.failed, exit_code: 1,
  previous_h802_checks_unchanged: prior.checks.length,
  previous_h802_status_reason_changes: oldChanged.length,
  new_check: { name: addedChecks[0].name, status: addedChecks[0].status },
  runtime_verified: false,
};
owner.validation = validation;
budget.validation = validation;
const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === 'H803');
if (!checkpoint) throw new Error('H803 matrix checkpoint is missing.');
checkpoint.validation_result = '680 checks: 492 PASS, 188 unchanged inherited FAIL; H803-specific check PASS; validator exit 1 due to inherited failures.';
summary.h803.validation_status = validation.status;
summary.h803.validator_checks = validation.checks;
summary.h803.validator_passed = validation.passed;
summary.h803.validator_inherited_failures = validation.failed;
summary.h803.validator_new_or_changed_failures = 0;
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);
write(summaryPath, summary);

fs.mkdirSync(path.join(root, outputRoot), { recursive: true });
const afterPath = `${outputRoot}/r15-current-after-h803.json`;
const deltaPath = `${outputRoot}/validation-delta.json`;
write(afterPath, current);
write(deltaPath, {
  id: 'H803-R15-validation-delta', created_at: date,
  before: { checks: prior.checks.length, passed: prior.passed, failed: prior.failed },
  after: { checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1 },
  old_checks_missing: oldMissing.map((x) => x.name),
  old_status_or_reason_changes: oldChanged.map((x) => ({ before: x, after: byName.get(x.name) })),
  new_checks: addedChecks,
  new_or_changed_failures: 0,
  conclusion: 'All 679 H802 tuples retain identical status/reason. H803 adds one PASS. The 188 existing failures remain unchanged and cause exit code 1.',
});

const report = `# H803｜2007年福岡KBCキャンペーン radio 子事件 owner crosswalk 修復

## 基線 → 本輪新增 → 實際驗證 → 下一入口

H802 後已知 member-year rows 為 1,377，最低／偏好 owner-topic assignment 缺額為 1,511／2,959。核對 KBC 福岡活動時，4 位 radio guest 看似未連到 campaign 主事件；逐條檢查後確認，4 列早已在同一個 campaign-day topic 計入。H803 只補主事件／claim crosslink，更新 4 列既有 owner 及 2 個事件的 owner metadata；不新增來源、claim、事件、owner、人年或 topic credit，缺額不變。

R15 驗證為 680 項：492 PASS、188 FAIL、exit 1。對照 H802 的 679 項，舊有 status/reason 完全不變；新增 H803 專項檢查 PASS，新增或改變失敗為 0。188 項仍是歷史既有失敗，並非 H803 新增問題。

## 來源與活動範圍

本批重用 [AKB48＠メモリスト 的 2007-08-08 radio 報道](https://akb48.blog.fc2.com/blog-entry-663.html)（AKB15-S521）、[2007-08-09 福岡活動總覽](https://akb48.blog.fc2.com/blog-entry-665.html)（AKB15-S522），以及既有 claims AKB15-C505、C506、C598。兩篇屬同期參與者／投稿者記述，非 KBC 官方錄音紀錄或完整演出名冊。S522 當前只能取得搜尋索引文字，直接開頁回傳 HTTP 403；S521 與總覽對 radio 時段記錄的結束時間亦有 12:35–12:55 與 12:35–12:50 差異，維持未解。

總覽列出 14 個姓名字串，其中 12 個可對應現有 AKB identity；「中里里菜」及「峰岸みなみ」仍未解析。四位 radio guest 是子事件明確點名的人員；其餘 campaign-day 名稱不代表 Canal City 每個節目的完整 cast。活動主題保留為同一日共享 topic：12 個 unique existing owner；radio 子事件有 4 個明確 guest owner。它不代表 12 人全部出席每一個活動環節。

總覽中一位 18 歲福岡高中生投稿者表示自己尚未去過 AKB48 劇場。這是一個有來源限制的個人觀點，不推成當地粉絲普遍經歷，也不能證明玩家能免費入場、買到票或到場。

## 資料修復與去重結果

- 保留 4 條 radio owner 的 primary related_event_id；另外加入 campaign 主事件 ID 到 related_event_ids，並連結既有 campaign claim AKB15-C506。
- campaign event 標記 12 個 unique shared-topic owners；radio 子事件標記 4 位明確 guest。8 條原有直接 campaign owner 加上 4 條 radio guest crosslink 後，仍只有 12 位 unique campaign-day topic owners。
- 題材仍只在每位 member-year 計一次。新增 owner rows 0、topic assignments 0、gap reduction 0；不新增可玩事件或 runtime trigger。

## 驗收與凍結線

- R15：492/680 PASS，188 unchanged inherited FAIL，exit 1；679 個 H802 舊 status/reason tuples 不變；H803 新檢查 PASS，新增／改變 FAIL 0。
- 矩陣維持 619 rows／618 checks／0 fully verified／71 partial／525 gaps／26 reference-only／0 runtime；research checkpoints 59→60。
- Known member-year rows 1,377；完整分母、unique event-family need、整體完成百分比仍為 null。最低／偏好 assignment 缺額維持 1,511／2,959；這不是獨立故事數或完成率。
- 凍結線為 growth-0.90.0／moments v79／members v43／save schema 1。沒有更改 runtime、save/replay 或介面；本批 research-only，沒有把索引修復當成可玩內容。

## 下一入口

從尚有 measured owner-topic gap、來源可追而且不是同一 topic 重覆列目的年份，挑一條既有必納作品或公開事件做名冊 crosswalk。2005–2008 已封閉的 optional group-event pool 不因本批而重開；先看已存在來源與 owner 的缺口，再選一項有明確增加價值的補齊。
`;
const qa = `# H803 QA｜2007 KBC campaign／radio owner crosswalk

- Reused the two contemporaneous contributor reports and existing claims; S522 is currently available as a search-index excerpt because direct requests return HTTP 403. The reported radio segment end times differ (12:35 vs 12:50); left unresolved.
- Verified that the four named radio guests already had counted owner rows under the shared KBC campaign-day topic. Added parent campaign links and claim C506 to those four existing rows; kept the radio event as their primary relation.
- Campaign topic count remains 12 unique owners; radio subevent count is four named guests. Added 0 sources, claims, central events, member-event rows, member-year rows, or year-topic credits; both measured assignment gaps unchanged.
- Two of 14 indexed campaign roster name strings remain unresolved; the event report does not establish a complete cast for each activity. One high-school writer's first-person account is not generalized to other fans.
- R15: 492/680 PASS, 188 unchanged inherited FAIL, exit 1. All 679 H802 status/reason tuples unchanged; H803-specific check PASS; new/changed failures 0.
- Matrix remains 619/618 with 0 runtime verified; 60 research checkpoints. Known-year lower bound 1,377; denominator and overall completion remain null. Frozen runtime/save line unchanged.
`;
fs.writeFileSync(path.join(root, 'docs/research/akb-2007-kbc-campaign-event-crosswalk-reconciliation-h803.md'), report, 'utf8');
fs.writeFileSync(path.join(root, 'docs/qa/h803-report.md'), qa, 'utf8');

function replaceTopBlock(file, begin, end, anchor, body) {
  const p = path.join(root, file);
  let text = fs.readFileSync(p, 'utf8');
  const start = text.indexOf(begin);
  if (start >= 0) {
    const finish = text.indexOf(end, start);
    if (finish < 0) throw new Error(`Missing closing marker in ${file}`);
    text = text.slice(0, start) + body.trimEnd() + '\n\n' + text.slice(finish + end.length).replace(/^\r?\n+/, '');
  } else {
    const index = text.indexOf(anchor);
    if (index < 0) throw new Error(`Missing insertion anchor in ${file}: ${anchor}`);
    text = text.slice(0, index) + body.trimEnd() + '\n\n' + text.slice(index);
  }
  fs.writeFileSync(p, text, 'utf8');
}

replaceTopBlock('PROGRESS.md', '<!-- H803-STATUS-BEGIN -->', '<!-- H803-STATUS-END -->', '<!-- H802-STATUS-BEGIN -->', `<!-- H803-STATUS-BEGIN -->
# H803｜福岡KBC campaign／radio既有owner交叉連結

- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H802最低／偏好assignment gap 1,511／2,959 → 4條radio guest owner rows連回既有campaign主事件，仍為12位unique shared-topic owners；新增來源／claims／events／member rows／member-years／topic credits全為0，gap不變 → R15 492/680 PASS、188個舊有FAIL、exit1；H802的679個status/reason tuples全不變，H803新check PASS、新／改FAIL0 → 下一步在仍有量化缺額的年份選一項已有來源可定位、且未計過的必納題材交叉對照。
- **來源限制：**同時期投稿者記述，不是KBC官方紀錄；S522直接讀取回403，只留搜尋索引片段。總覽14個字串中12個可映射、2個未解；radio四位嘉賓與整體campaign名單分層，未推成每個環節完整演出名單。radio時段結束時間保留來源差異。
- **整體／凍結：**矩陣619／618、0 fully verified／71 partial／525 gap／26 reference-only／0 runtime；research checkpoints 59→60。已知人年1,377；分母、獨立event-family need及overall completion仍null。growth-0.90.0／moments v79／members v43／schema1凍結；research-only，無可玩內容。
- **產物：**H803研究稿、QA、owner/budget JSON、R15 snapshot/delta、pre/postwrite SHA及交接文件。
<!-- H803-STATUS-END -->`);

replaceTopBlock('TASKS.md', '<!-- H803-TASKS-BEGIN -->', '<!-- H803-TASKS-END -->', '<!-- H802-TASKS-BEGIN -->', `<!-- H803-TASKS-BEGIN -->
# H803｜2007 KBC campaign／radio owner crosswalk

- [x] 核對表面缺失的4位radio guest是否已透過同一campaign-day topic計入；確認4條owner rows及member-year只計一次。
- [x] 保留radio子事件primary ID，將既有campaign主事件及claim C506連回4列；更新兩個中央event的owner metadata，不新增owner或topic credit。
- [x] 保留14個索引名字符串中的2個未解析、同時期投稿來源限制、radio時段結束時間差異及各活動cast未知。
- [x] R15 492/680 PASS、188既有FAIL；679個H802 tuples不變，H803新check PASS，新／改FAIL0。
- [x] 更新研究稿、QA、matrix checkpoint、summary、progress/handoffs/source inventory及pre/postwrite SHA；runtime/save/replay維持凍結。
- [ ] 下一步：以量化member-year gap及既有來源為入口，在未封閉的年份補一項必納且去重後仍缺的作品／公開事件，不重開已封閉的2005–2008 optional pool。
<!-- H803-TASKS-END -->`);

replaceTopBlock('CODEX_HANDOFF.md', '<!-- H803-HANDOFF-BEGIN -->', '<!-- H803-HANDOFF-END -->', '<!-- H802-HANDOFF-BEGIN -->', `<!-- H803-HANDOFF-BEGIN -->
## H803 handoff｜2007 KBC campaign／radio crosswalk repair

- Reused AKB15-S521/S522 and claims C505/C506/C598. These are contemporaneous contributor accounts, not KBC station logs. S522 remains a search-index excerpt due HTTP 403; two of 14 literal names remain unresolved; radio timing differs by five minutes across the reports.
- The four radio guest rows already shared one counted KBC day topic with the overall 12-person resolved owner set. H803 adds the parent campaign ID and C506 to those four existing rows, preserves their radio primary IDs, and labels the shared 12-owner / four-guest scopes. It adds no sources, claims, events, owner rows, member-years, assignments, or playable content.
- R15: 492/680 PASS, 188 unchanged inherited FAIL, exit1; all 679 H802 tuples unchanged, H803 check PASS, new/changed failures 0. Matrix 619/618, 60 research checkpoints, 0 runtime. Known-year rows 1,377; complete denominator and overall completion remain null. Frozen growth0.90.0 / moments v79 / members v43 / schema1.
- Artifacts: docs/research/akb-2007-kbc-campaign-event-crosswalk-reconciliation-h803.md, docs/qa/h803-report.md, H803 owner/budget JSON, R15 snapshot/delta and SHA manifests.
- Next: choose one source-backed, deduplicated mandatory event in a year with measurable remaining owner gaps; do not reopen the closed 2005–2008 optional group-event pool. Only run node scripts/validate-r15-research.mjs; no build/game/browser/save tests.
<!-- H803-HANDOFF-END -->`);

replaceTopBlock('DEBUG_HANDOFF.md', '<!-- H803-DEBUG-BEGIN -->', '<!-- H803-DEBUG-END -->', '<!-- H802-DEBUG-BEGIN -->', `<!-- H803-DEBUG-BEGIN -->
## H803 debug｜lineage and duplicate-credit guard

- Validator ancestry was extended to H803 without changing the frozen research/acceptance totals. One first run exposed H784's known-year historical branch omitting a zero-row H803 descendant; that branch was corrected to recognize H803.
- Final allowed validator run: 680 checks / 492 PASS / 188 inherited FAIL / exit1. Compared with H802, all 679 old name/status/reason tuples are identical; the H803 check passes; new/changed failures 0.
- KBC crosswalk semantics are distinct from counting: four radio rows retain primary subevent IDs and add a parent campaign crosslink; shared topic remains 12 people once each. Do not count the 4 again or infer a 12-person Canal City per-slot cast.
- Runtime, save/replay, build, browser and gameplay checks were not run. Only the AGENTS-designated R15 research validator was run.
<!-- H803-DEBUG-END -->`);

replaceTopBlock('README.md', '<!-- H803-README-BEGIN -->', '<!-- H803-README-END -->', '<!-- H802-README-BEGIN -->', `<!-- H803-README-BEGIN -->
### H803 research update｜2007 KBC shared campaign/radio crosswalk

Reconciled four already-counted radio guest records with the existing KBC campaign-day topic. The unique owner set remains 12 people; zero new source, event, member row, year row, or topic credit was added. The indexed contributor report has two unresolved name spellings and does not establish a complete cast for every programme. R15 492/680 PASS, 188 unchanged inherited failures; all 679 H802 tuples retained their status/reason. Research-only; frozen runtime/save line unchanged. See [H803 research](docs/research/akb-2007-kbc-campaign-event-crosswalk-reconciliation-h803.md) and [QA](docs/qa/h803-report.md).
<!-- H803-README-END -->`);

replaceTopBlock('SOURCE_INVENTORY.md', '<!-- H803-SOURCE-BEGIN -->', '<!-- H803-SOURCE-END -->', '<!-- H802-SOURCE-BEGIN -->', `<!-- H803-SOURCE-BEGIN -->
## H803 reused-source crosswalk｜2007 KBC Fukuoka campaign

- AKB15-S521 [AKB48＠メモリスト, Fukuoka event (8/4) part 2, radio talk](https://akb48.blog.fc2.com/blog-entry-663.html), contemporaneous attendee-contributor report; existing claims AKB15-C505/C598.
- AKB15-S522 [AKB48＠メモリスト, Fukuoka event (8/4) part 3, campaign overview](https://akb48.blog.fc2.com/blog-entry-665.html), contemporaneous contributor report available as indexed excerpt; direct page returned HTTP 403; existing claims AKB15-C506/C598.
- H803 adds no source or claim. Keep the unresolved 12:35–12:50/12:55 end-time discrepancy, two unresolved roster spellings, and activity-specific cast uncertainty.
<!-- H803-SOURCE-END -->`);

const touched = [
  'scripts/research-h803-kbc-campaign-owner-crosswalk.mjs', 'scripts/finalize-h803-kbc-crosswalk.mjs', 'scripts/validate-r15-research.mjs',
  ownerPath, budgetPath, matrixPath, summaryPath, validationPath, afterPath, deltaPath,
  'data/research/2026-10-25-akb-milestones/events.json', 'data/research/2026-10-25-akb-milestones/member-events.json',
  'docs/research/akb-2007-kbc-campaign-event-crosswalk-reconciliation-h803.md', 'docs/qa/h803-report.md',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md',
  'output/h802/r15-current-after-h802.json', 'output/h803/prewrite-2026-11-26/manifest.json',
];
const manifestPath = `${outputRoot}/postwrite-2026-11-26/manifest.json`;
fs.mkdirSync(path.dirname(path.join(root, manifestPath)), { recursive: true });
const files = touched.filter((p) => fs.existsSync(path.join(root, p))).map((p) => ({ path: p, bytes: fs.statSync(path.join(root, p)).size, sha256: sha(p) }));
write(manifestPath, { id: 'H803-postwrite', created_at: date, file_count: files.length, files });
console.log(JSON.stringify({ validation, old_check_changes: oldChanged.length, new_checks: addedChecks.length, manifest_files: files.length, runtime_verified: false }, null, 2));
