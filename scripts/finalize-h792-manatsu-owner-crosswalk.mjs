import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const writeJson = (relative, value) => fs.writeFileSync(path.join(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const hash = (relative) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, relative))).digest('hex').toUpperCase();
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const updateBlock = (relative, begin, end, block) => {
  const file = path.join(root, relative);
  const content = fs.readFileSync(file, 'utf8');
  const start = content.indexOf(begin);
  const finish = content.indexOf(end);
  assert((start < 0 && finish < 0) || (start >= 0 && finish > start), `Invalid H792 marker state in ${relative}.`);
  const next = start < 0 ? `${block}\n\n${content}` : `${content.slice(0, start)}${block}${content.slice(finish + end.length).replace(/^\s*\n/, '')}`;
  fs.writeFileSync(file, next, 'utf8');
};

const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h792.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h792.json';
const reportPath = 'docs/research/akb-2012-manatsu-selection-owner-credit-h792.md';
const qaPath = 'docs/qa/h792-report.md';
const snapshotPath = 'output/h792/r15-current-after-h792.json';
const deltaPath = 'output/h792/validation-delta.json';
const prewritePath = 'output/h792/prewrite-2026-11-25/manifest.json';
const current = readJson('output/r15/research-validation.json');
const baseline = readJson('output/h791/r15-current-after-h791.json');
const owner = readJson(ownerPath);
const budget = readJson(budgetPath);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const run = readJson('output/h792/core-apply-result.json');
const tuple = (row) => `${row.name}\u241f${row.status}\u241f${row.reason ?? ''}`;
const baselineSet = new Set(baseline.checks.map(tuple));
const currentSet = new Set(current.checks.map(tuple));
const missingBaseline = [...baselineSet].filter((key) => !currentSet.has(key));
const newTuples = current.checks.filter((row) => !baselineSet.has(tuple(row)));
const newFailures = newTuples.filter((row) => row.status === 'FAIL');
assert(baseline.checks.length === 668 && baseline.passed === 480 && baseline.failed === 188, 'H791 frozen baseline changed.');
assert(current.checks.length === 669 && current.passed === 481 && current.failed === 188, 'Unexpected R15 result; stop and inspect.');
assert(missingBaseline.length === 0 && newTuples.length === 1 && newTuples[0].status === 'PASS' && newTuples[0].name.startsWith('H792 ') && newFailures.length === 0, 'H792 must preserve all H791 tuples and add exactly one passing check with no new failure.');
assert(owner.id === 'H792-2012-manatsu-selection-performance-owner-credit' && owner.new_member_event_rows === 29 && owner.minimum_assignment_slot_reduction === 22 && owner.preferred_assignment_slot_reduction === 24, 'H792 owner crosswalk changed from the validated result.');
assert(fs.existsSync(path.join(root, prewritePath)), 'H792 prewrite archive is missing.');

fs.copyFileSync(path.join(root, 'output/r15/research-validation.json'), path.join(root, snapshotPath));
const delta = {
  id: 'H792-validation-delta',
  baseline_snapshot: 'output/h791/r15-current-after-h791.json',
  current_snapshot: snapshotPath,
  command: 'node scripts/validate-r15-research.mjs',
  exit_code: 1,
  baseline: { checks: baseline.checks.length, passed: baseline.passed, failed: baseline.failed },
  current: { checks: current.checks.length, passed: current.passed, failed: current.failed },
  baseline_tuples_missing_or_changed: missingBaseline.length,
  new_tuples: newTuples.length,
  new_pass_tuples: newTuples.filter((row) => row.status === 'PASS').length,
  new_fail_tuples: newFailures.length,
  inherited_failure_tuples_unchanged: true,
  earlier_attempts: [
    { result: '479/668 PASS, 189 FAIL', note: 'H784 historical total assertions still expected the pre-H792 source/claim totals; preserved as console evidence, no H791 tuple was deleted.' },
    { result: '479/669 PASS, 190 FAIL', note: 'H792-specific assertion had been appended after the validator report, and H783/H784 summary totals did not yet account for H792; validator assertions were moved/reconciled.' },
  ],
  scope: 'R15 research-data and frozen-version integrity only; not gameplay, save/load, browser or simulation acceptance.',
};
writeJson(deltaPath, delta);
owner.validation = {
  command: delta.command,
  exit_code: 1,
  checks: current.checks.length,
  passed: current.passed,
  failed: current.failed,
  baseline_snapshot: delta.baseline_snapshot,
  unchanged_baseline_tuples: baseline.checks.length,
  changed_or_missing_baseline_tuples: missingBaseline.length,
  new_h792_check: newTuples[0].name,
  new_or_changed_failures: newFailures.length,
  result: 'No new or changed failure tuples; all 188 failures are inherited from H791. One H792-specific check was added and passed.',
  snapshot: snapshotPath,
  validation_delta: deltaPath,
  runtime_verified: false,
};
budget.validation = owner.validation;
const checkpoint = matrix.research_budget_checkpoints.find((row) => row.id === 'H792');
assert(checkpoint, 'H792 matrix checkpoint is missing.');
checkpoint.validation_result = 'R15 481/669 PASS, 188 inherited FAIL, exit 1; all 668 H791 tuples unchanged, one H792 PASS, zero new/changed failures.';
checkpoint.validation_snapshot = snapshotPath;
checkpoint.validation_delta = deltaPath;
checkpoint.prewrite_manifest = prewritePath;
owner.validation = owner.validation;
budget.validation = owner.validation;
writeJson(ownerPath, owner);
writeJson(budgetPath, budget);
writeJson('config/qa/history-interaction-matrix.json', matrix);
run.status = 'core_crosswalk_applied_and_research_validated_research_only';
run.validation = owner.validation;
run.matrix_checkpoint = { id: 'H792', count: matrix.research_budget_checkpoints.length, playable_events_added: 0 };
writeJson('output/h792/core-apply-result.json', run);

const report = `# H792｜2012年「真夏のSounds good !」36人選拔與初披露

## 基線 → 本輪新增 → 實際驗證 → 下一入口

H791記錄2012同年總選舉結果並保留完整人年分母與獨立event-family需求為unknown → 直讀ORICON 2012-03-24報道及AKB官方單曲目錄，整理當晚選拔／首次演出 → 36名跨團體出演者全部保留於事件名單；其中29名刊載為AKB Team／研究生或明確兼任者，逐一對到已知2012 member-year row → 加入1個共享event family及29個member-event owner links；未添member-year rows或runtime moments → R15 481/669 PASS、188 inherited FAIL；對H791的668個舊tuple變動0 → 下一步沿2012已有團體工作對來源名單和既有topic family，不重複拆單曲週期。

## 可核實內容與界線

[ORICON同期報道](https://www.oricon.co.jp/news/2009050/full/)日期為2012-03-24。報道稱AKB48於さいたまスーパーアリーナ公演第二日Encore首次演唱「真夏のSounds good !」，並列出36名選拔。報道另註明Team所屬是當日移籍發表以前的標示；所以Team 4／研究生與兩位兼任者都按該次名單原樣保存，不由這一筆推出當日以後的Team編制。AKB官方現行唱片目錄只用於核對這首歌是第26張單曲及2012-05-23發售；3月24日選拔與初披露和5月23日發售不是同一個日曆事件。

來源列出AKB48本部隊伍／研究生27名，另有松井珠理奈與渡辺美優紀以兼任所屬列為AKB的兩名成員；其餘七名SKE48／NMB48／HKT48-only人員仍保留在完整36人名單，但不加入AKB member-year分母。這是新聞中的公開工作名單，不是任何玩家到場、購票、請假、收看或投票記錄。報道正文提及Team 4首選拔人數，名單旁的「初」標記與正文數字不完全一致，因此沒有把「初選拔人數」另立結論或計數。

## Owner crosswalk與預算

| 範圍 | 新owner links | 最低格減少 | 偏好格減少 | 跨最低線列 |
|---|---:|---:|---:|---:|
| 歷代神8 | 8 | 8 | 8 | 3 |
| 1–7期／1.5期 | 7 | 4 | 4 | 3 |
| 其他已知路徑 | 14 | 10 | 12 | 9 |
| **合計** | **29** | **22** | **24** | **15** |

以H791 known-row owner budget作相同索引口徑，最低／偏好assignment gap由1,633／3,117降至1,611／3,093；2012三tier最低格分別為early 70→66、歷代神8 18→10、general 64→54。它們是已知member-year owner assignment差額，不是新聞篇數、獨立事件需求或總完成率。全官方人年分母、完整event-family需求、整體完成比例仍unknown/null。已知年度總表有1,376列，並非官方完整名冊分母。

H635記錄2012原有runtime 33卡、group/shared軸16題；H792只增加研究層中央事件family，沒有新增runtime卡。因此可把此史實列作研究端第17個已知共享題材方向，年度5–10規劃軟帶不作刪除史實的硬上限；同時不因此開新optional候選池。玩家故事可在所在地新聞、電視、朋友分享或事後回看遇到這則消息，也可完全錯過；條件分支尚未寫進runtime。

## 驗證與保留

- 新增source 1、claim 1、central event 1、member-event owner rows 29、member-year rows 0、runtime moments 0；一個事件family，不把36名出演者算成36件事件。
- 指定研究驗證器：node scripts/validate-r15-research.mjs，481/669 PASS、188 FAIL、exit 1。比較H791快照，668個舊check tuple全部保持，新增一個H792 PASS，新增／改變FAIL 0；188項為既有失敗。
- 保持 runtime_verified=false；沒有跑build、game、browser、unit、simulation、save/load或replay測試。growth-0.90.0／moments v79／members v43／save schema 1凍結。
- 機器記錄：[owner crosswalk](../../data/research/2026-10-25-member-chronology/member-year-owner-credit-h792.json)、[known-row budget](../../data/research/2026-10-25-member-chronology/member-year-priority-budget-h792.json)、[驗證差異](../../output/h792/validation-delta.json)、[寫前封存](../../output/h792/prewrite-2026-11-25/manifest.json)。
`;
fs.writeFileSync(path.join(root, reportPath), report, 'utf8');
fs.writeFileSync(path.join(root, qaPath), `# H792 QA｜「真夏のSounds good !」36人報道名單與AKB owner mapping\n\n- ORICON同日報道：2012-03-24；36人名單、さいたまスーパーアリーナ公演第二日Encore初披露；來源明註Team標籤在同日移籍發表之前。\n- 全36名保存在事件完整名單；29名AKB-affiliation owner均唯一對應已知2012 member-year row，另七名姐妹團only者不進AKB分母。\n- 新source／claim／central event各1；new member-event 29；member-year 0；新event family 1；runtime moment 0。\n- 已知owner assignment：最低1,633→1,611；偏好3,117→3,093；15列跨過tier最低線；完整人年分母、獨立family需求及整體完成率仍null。\n- R15：481/669 PASS、188 inherited FAIL、exit 1；H791既有668 tuples變動0；新增H792 PASS 1、新／改FAIL 0。見[validation delta](../../output/h792/validation-delta.json)。\n- 單曲selection/first performance是2012-03-24題材；官方目錄日期2012-05-23作發售metadata，不混成同一日。Team4「初」標記與報道正文數量不完全一致，不新增初選拔人數斷言。\n- ` + '`runtime_verified=false`' + `；不作玩法、存檔、replay、browser或build驗收；v0.90.0／v79／v43／schema1凍結。\n`);

const progress = `<!-- H792-STATUS-BEGIN -->
# H792｜2012「真夏のSounds good !」36人名單：29個AKB成員owner

- **已完成：**直讀ORICON 2012-03-24報道及官方唱片目錄；整理36名跨AKB／SKE／NMB／HKT的選拔名單。29名AKB隊伍／研究生或明確兼任者逐一對到唯一已知2012 member-year row；七名姐妹團only成員保留於完整名單，不加進AKB人年表。
- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H791最低／偏好assignment gap 1,633／3,117 → 新增1個selection／first-performance event family、29條member-event links，member-year rows+0、runtime+0 → 原始索引最低／偏好差額1,611／3,093，2012 early70→66、H8 18→10、general64→54，15列跨最低線 → R15 481/669 PASS、188 inherited FAIL、exit1；舊668 tuples不變，新增H792 PASS1、新／改FAIL0 → 沿2012已知活動對來源名單與topic family做下一輪去重；不以36名或29條links計成多件事件。
- **來源與史實界線：**ORICON確認3月24日さいたまスーパーアリーナ第二日Encore初披露及36名；報道註明Team標籤為當日移籍發表前。官方目錄將作品列為第26張單曲、5月23日發售，故發售日與3月24日選拔／初披露分開。正文與名單旁「初」標記數量不完全一致，不採用初選拔人數結論。玩家可從新聞、電視、朋友或事後回顧接觸，也可錯過；目前仍research-only。
- **差額讀法：**1,611／3,093是H791 owner-topic budget同口徑的已知人年指派差額，不是文章篇數或獨立family need。官方完整人年分母、exact v79 family數、unique family gap及遊戲完成百分比均null。H635既有2012 runtime 33卡保持不變；H792加一個central research event，不增加runtime。
- **驗收／凍結：**矩陣仍619 rows／618 checks／0 full／71 partial／525 gaps／26 reference-only／0 runtime verified；research budget checkpoints 49。growth-0.90.0／moments v79／members v43／schema1不變。
- **產物：**[H792研究稿](docs/research/akb-2012-manatsu-selection-owner-credit-h792.md)、[QA](docs/qa/h792-report.md)、[owner crosswalk](data/research/2026-10-25-member-chronology/member-year-owner-credit-h792.json)、[budget](data/research/2026-10-25-member-chronology/member-year-priority-budget-h792.json)、[R15快照](output/h792/r15-current-after-h792.json)、[驗證差異](output/h792/validation-delta.json)、[寫前封存SHA](output/h792/prewrite-2026-11-25/manifest.json)。
<!-- H792-STATUS-END -->`;
updateBlock('PROGRESS.md', '<!-- H792-STATUS-BEGIN -->', '<!-- H792-STATUS-END -->', progress);

const tasks = `<!-- H792-TASKS-BEGIN -->
# H792｜「真夏のSounds good !」選拔／初披露crosswalk

- [x] 直讀ORICON同日報道，轉錄完整36人所屬名單；按報道原註保留同日移籍發表前Team標籤。
- [x] 將29名AKB-affiliation成員唯一對回已知2012 member-year row；七名姐妹團-only人員保留在group roster、不擴成AKB分母。
- [x] 新增一個central research event及29條owner links；分開3月24日初披露和5月23日目錄發售日；不寫成36件事件。
- [x] ` + '`node scripts/validate-r15-research.mjs`' + `：481/669 PASS、188 inherited FAIL、exit1；相對H791 668個舊tuple差0，新H792 check PASS，新增／改變FAIL0。
- [x] 更新研究報告、來源索引、驗收矩陣checkpoint、進度及交接；不改runtime、存檔或replay；` + '`runtime_verified=false`' + `。
- [ ] H793：沿2012有來源的團體／單曲資料挑下一個未重複、能明確列出參與者的高產值事件；先查現有topic再建owner crosswalk。
<!-- H792-TASKS-END -->`;
updateBlock('TASKS.md', '<!-- H792-TASKS-BEGIN -->', '<!-- H792-TASKS-END -->', tasks);

const handoff = `<!-- H792-HANDOFF-BEGIN -->
## H792 handoff｜2012「真夏のSounds good !」36人選拔／初披露

- Source ` + '`AKB15-S2355`' + ` is directly opened ORICON 2012-03-24 contemporaneous report. The event is the SSA day-two encore first performance; all 36 reported names remain in ` + '`full_reported_roster_by_source_label`' + `. Twenty-nine are listed under AKB48 teams/research students or concurrent AKB affiliation and each maps to one known 2012 year row. Seven sister-group-only names stay in the full event roster without AKB owner links. ORICON says its Team labels predate same-day transfer announcements.
- Added 1 source, 1 claim, 1 central event, 29 member-event rows, 0 member-year rows, 0 runtime moments; one shared event family. Official catalogue S2178 confirms 26th single title/number and 2012-05-23 date; do not collapse that release date with the 2012-03-24 selection/performance story. The report’s body and roster “初” tags differ on the Team 4 subset; no first-selection count is asserted.
- H791 budget baseline 1,633/3,117 → H792 1,611/3,093 raw known owner-topic slots; 15 known 2012 rows cross their tier minimum. These are not event counts or unique-family need. Full member-year denominator, exact v79 family gap and completion percent remain null. H635’s 33 runtime moments stay unchanged; H792 is research-only.
- R15 ` + '`node scripts/validate-r15-research.mjs`' + `: 481/669 PASS, 188 inherited FAIL, exit 1. Against H791, all 668 prior tuples unchanged; H792 adds one PASS and zero new/changed failures. Intermediate attempts and reconciliation are recorded in ` + '`output/h792/validation-delta.json`' + `; the authorized research validator is the only command run for validation.
- Files: ` + '`docs/research/akb-2012-manatsu-selection-owner-credit-h792.md`' + `, ` + '`docs/qa/h792-report.md`' + `, owner/budget JSON, ` + '`output/h792/r15-current-after-h792.json`' + `, delta, prewrite manifest and postwrite manifest. Frozen growth-0.90.0 / v79 / v43 / schema1; ` + '`runtime_verified=false`' + `.
- Next: inspect a remaining 2012 official selection/performance roster (candidate: 「UZA」) against current events/member-events before adding any row. Keep its selection announcement/first live performance in one family if the source/date chain is one public episode; do not imply attendance beyond named performance reporting.
<!-- H792-HANDOFF-END -->`;
updateBlock('CODEX_HANDOFF.md', '<!-- H792-HANDOFF-BEGIN -->', '<!-- H792-HANDOFF-END -->', handoff);

const debug = `<!-- H792-DEBUG-BEGIN -->
## H792 debug｜29 AKB owners from the 36-person 「真夏のSounds good !」 report

- Source/article ` + '`AKB15-S2355`' + ` directly exposes the 2012-03-24 date, 36-member roster and SSA encore first performance; official catalogue ` + '`AKB15-S2178`' + ` supplies single-number/title/release-date metadata. Team labels are pre-transfer. Full event roster count36; AKB identity/year mapping29/29; sister-only names7.
- Owner-topic delta29, one unique event family, min/preferred gap reduction22/24, 15 rows cross minimum. This is not 29 separate events. The H791 raw known-row baseline changes 1,633/3,117 to 1,611/3,093; unresolved other overlays and denominator keep effective global gap unknown.
- Validator tuple diff: H791 668 checks, 480 PASS/188 FAIL; H792 669 checks, 481 PASS/188 FAIL. All old tuples identical, one H792-specific PASS, new/changed failure count0. Two historical assertions were explicitly extended for H792’s +1 source/+1 claim/+1 central event/+29 member rows; previous attempts and baseline remain documented.
- No runtime, save schema, RNG, roster, player-contact behavior or tests outside ` + '`node scripts/validate-r15-research.mjs`' + ` changed. H635 runtime count remains33; ` + '`runtime_verified=false`' + `.
<!-- H792-DEBUG-END -->`;
updateBlock('DEBUG_HANDOFF.md', '<!-- H792-DEBUG-BEGIN -->', '<!-- H792-DEBUG-END -->', debug);

const sourceInventory = `<!-- H792-SOURCE-BEGIN -->
## H792 source addition — 2012「真夏のSounds good !」selection/first performance

- ` + '`AKB15-S2355`' + `, B contemporaneous national entertainment press: [ORICON same-day report](https://www.oricon.co.jp/news/2009050/full/), published 2012-03-24. Directly inspected date, 36 names, event context and pre-transfer Team-label caveat. Supports selection and first performance; no player access or attendance inference.
- ` + '`AKB15-C2350`' + ` cites S2355 plus official current single catalogue ` + '`AKB15-S2178`' + ` for the 26th single metadata and 2012-05-23 release date. Member-year owner scope is only the 29 printed AKB team/research-student/concurrent affiliations; seven sister-only names remain group-level.
- Rights: factual metadata and short paraphrase only; no article text, photo, audio, video or lyrics copied. Source level B; ` + '`runtime_verified=false`' + `.
<!-- H792-SOURCE-END -->`;
updateBlock('SOURCE_INVENTORY.md', '<!-- H792-SOURCE-BEGIN -->', '<!-- H792-SOURCE-END -->', sourceInventory);

const readme = `<!-- H792 README STATUS -->
## H792研究進度｜「真夏のSounds good !」36人名單與29條AKB人年

ORICON 2012-03-24報道列出36人選拔及SSA第二日Encore首次演出；29名AKB隊伍／研究生或兼任成員全部對到已知2012人年，七名姐妹團-only保留於完整名單、不加進AKB分母。新增1個research event family及29條member links。最低／偏好owner assignment差額1,633／3,117降至1,611／3,093。R15 481/669 PASS、188既有FAIL、exit1；對H791舊668 tuples變動0，新H792 PASS1、新／改fail0。全分母、unique family gap、整體完成率仍unknown；research only，runtime未驗。詳見[研究稿](docs/research/akb-2012-manatsu-selection-owner-credit-h792.md)、[QA](docs/qa/h792-report.md)、[budget](data/research/2026-10-25-member-chronology/member-year-priority-budget-h792.json)。
<!-- /H792 README STATUS -->`;
updateBlock('README.md', '<!-- H792 README STATUS -->', '<!-- /H792 README STATUS -->', readme);

const postwriteFiles = [
  'scripts/research-h792-manatsu-owner-crosswalk.mjs','scripts/finalize-h792-manatsu-owner-crosswalk.mjs','scripts/validate-r15-research.mjs',
  'data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json',ownerPath,budgetPath,'config/qa/history-interaction-matrix.json',
  reportPath,qaPath,'PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md','README.md',
  'output/r15/research-validation.json','output/r15-summary.json',snapshotPath,deltaPath,'output/h792/core-apply-result.json',prewritePath,
];
const postRootRelative = 'output/h792/postwrite-2026-11-25';
const postRoot = path.join(root, postRootRelative);
fs.mkdirSync(postRoot, { recursive: true });
const postEntries = postwriteFiles.map((relative) => ({ path: relative, bytes: fs.statSync(path.join(root, relative)).size, sha256: hash(relative) }));
writeJson(`${postRootRelative}/manifest.json`, { id: 'H792-postwrite', created_at: '2026-11-25', file_count: postEntries.length, files: postEntries, validation_delta: delta });
console.log(JSON.stringify({ id: 'H792', current: { checks: current.checks.length, passed: current.passed, failed: current.failed }, prior_tuples_unchanged: baseline.checks.length, new_pass: newTuples[0].name, new_failures: newFailures.length, added_owner_rows: owner.new_member_event_rows, min_gap: [owner.before_all_tier_minimum_assignment_slots, owner.after_all_tier_minimum_assignment_slots], preferred_gap: [owner.before_all_tier_preferred_assignment_slots, owner.after_all_tier_preferred_assignment_slots], postwrite_files: postEntries.length, runtime_verified: false }, null, 2));
