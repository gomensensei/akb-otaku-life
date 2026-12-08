import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const putBlock = (rel, begin, end, body) => {
  const file = path.join(root, rel);
  let text = fs.readFileSync(file, 'utf8');
  const start = text.indexOf(begin);
  if (start >= 0) {
    const stop = text.indexOf(end, start);
    assert(stop >= 0, 'Unclosed block in ' + rel + ': ' + begin);
    text = text.slice(0, start) + text.slice(stop + end.length).replace(/^\r?\n/, '');
  }
  fs.writeFileSync(file, body + '\n\n' + text, 'utf8');
};

const id = 'H801';
const date = '2026-11-26';
const outRoot = 'output/h801';
const preRoot = outRoot + '/prewrite-2026-11-26';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h801.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h801.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';
const prior = read('output/h800/r15-current-after-h800.json');
const current = read('output/r15/research-validation.json');
const owner = read(ownerPath);
const budget = read(budgetPath);
const matrix = read(matrixPath);
const summary = read(summaryPath);
const pre = read(preRoot + '/manifest.json');
const key = (x) => JSON.stringify({ status: x.status, reason: x.reason || null });
const before = new Map(prior.checks.map((x) => [x.name, key(x)]));
const after = new Map(current.checks.map((x) => [x.name, key(x)]));
const changed = [...before].filter(([name, value]) => after.get(name) !== value).map(([name]) => name);
const removed = prior.checks.filter((x) => !after.has(x.name));
const added = current.checks.filter((x) => !before.has(x.name));
const newFailures = current.checks.filter((x) => x.status === 'FAIL' && (!before.has(x.name) || after.get(x.name) !== key(x)));
assert(prior.checks.length === 677 && prior.passed === 489 && prior.failed === 188 &&
  current.checks.length === 678 && current.passed === 490 && current.failed === 188 &&
  changed.length === 0 && removed.length === 0 && added.length === 1 &&
  added[0].name.startsWith('H801 ') && added[0].status === 'PASS' && newFailures.length === 0,
  'H801 must retain all 677 H800 tuples and add exactly one passing research check.');
assert(pre.id === 'H801-prewrite' && pre.files.length === pre.file_count, 'H801 prewrite manifest is missing or malformed.');
for (const item of pre.files) {
  const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
  assert(fs.existsSync(archived) && fs.statSync(archived).size === item.bytes && sha(archived) === item.sha256,
    'H801 prewrite SHA mismatch: ' + item.path);
}
assert(owner.id === 'H801-2019-kyushu-handshake-schedule-owner-credit' &&
  owner.official_scheduled_roster_count === 32 && owner.mapped_identity_count === 32 &&
  owner.preexisting_2019_member_year_rows === 31 && owner.new_date_specific_member_year_rows === 1 &&
  owner.new_member_event_rows === 32 && owner.newly_added_sources === 0 && owner.newly_added_claims === 0 &&
  owner.newly_added_events === 0 && owner.event_families_reused === 1 && owner.existing_candidate_identity_owner_rows === 3 &&
  budget.known_member_year_rows.total_rows === 1377 &&
  budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1537 &&
  budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 2985,
  'H801 owner crosswalk or measured budget changed.');
assert(matrix.counts.rows === 619 && matrix.counts.checks === 618 && matrix.counts.fully_verified_contracts === 0 &&
  matrix.counts.partial_mechanism === 71 && matrix.counts.gap === 525 && matrix.counts.reference_study_only === 26 &&
  matrix.counts.runtime_verified_contracts === 0 && matrix.research_budget_checkpoints.length === 58,
  'H801 must add only one research checkpoint while gameplay acceptance remains unchanged.');

const validation = {
  command: 'node scripts/validate-r15-research.mjs', checks: current.checks.length, passed: current.passed,
  inherited_failures: current.failed, prior_tuples_unchanged: prior.checks.length,
  prior_tuples_changed: changed.length, prior_tuples_removed: removed.length,
  h801_new_check: added[0].status, new_or_changed_failures: newFailures.length,
  exit_code: 1, runtime_verified: false,
};
owner.validation = validation;
budget.validation = validation;
const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === id);
assert(checkpoint, 'H801 research checkpoint missing.');
checkpoint.validation_result = 'R15 490/678 PASS, 188 inherited FAIL, exit 1; all 677 H800 tuples unchanged; H801 check PASS; new/changed failures 0.';
checkpoint.validation_scope = 'Research-index and frozen-version validation only; no runtime event trigger, save/replay, purchase, admission or player exposure verification.';
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);

summary.date = date;
summary.latest_research_batch = id;
summary.latest_research_batch_date = date;
summary.latest_batch_member_event_rows_added = 32;
summary.latest_batch_new_member_years = 1;
summary.latest_batch_runtime_changed = false;
summary.research_validation_passed = current.passed;
summary.research_validation_failed = current.failed;
summary.latest_research_batch_counts = {
  sources_added: 0, claims_added: 0, group_event_records_updated: 0, group_events_added: 0,
  member_event_rows_added: 32, member_year_rows_added: 1, minimum_slots_reduced: 1,
  preferred_slots_reduced: 11, runtime_moments_added: 0, playable_events_added: 0,
};
summary.h801 = {
  ...summary.h801, official_scheduled_roster_count: 32, mapped_member_years: 32,
  member_event_rows_added: 32, member_year_rows_added: 1, sources_added: 0, claims_added: 0,
  central_events_added: 0, event_families_reused: 1,
  minimum_assignment_gap_before_after: [1538, 1537], preferred_assignment_gap_before_after: [2996, 2985],
  rows_crossing_minimum: 2, runtime_moments_added: 0, playable_events_added: 0,
  runtime_changed: false, runtime_verified: false, complete_member_year_denominator: null,
  unique_event_family_need: null, overall_completion_percent: null, validation,
};
summary.research_validation_note = '490/678 after H801; 188 inherited research-corpus checks remain failed; all 677 H800 tuples are unchanged and H801 adds one passing check. Research-index/frozen-version validation only, not gameplay or browser verification.';
write(summaryPath, summary);

const reportPath = 'docs/research/akb-2019-kyushu-national-handshake-owner-crosswalk-h801.md';
const qaPath = 'docs/qa/h801-report.md';
const report = [
  '# H801｜2019年九州全國握手會預定名單與owner crosswalk', '',
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
  'H800結束時，已知1,376個member-year row的最低／偏好owner-topic gap為1,538／2,996。本批重用AKB48官方2019-03-25握手會公告及既有活動事件，把32名預定名單逐名連到32個既有身份記錄；其中31個已有2019 member-year row，另按官方預定角色為後藤萌咲補一條日期限定的2019 point-year。新增32條共享topic owner rows、1個member-year row，沒有新增source、claim、中央event、event family或runtime事件。最低／偏好gap減1／11至1,537／2,985，2列跨最低線。',
  '',
  '## 官方公告所能支持的事', '',
  '[AKB48官方公告（2019-03-25）](https://www.akb48.co.jp/news/detailpage/34158637)預告4月13日在北九州市西日本総合展示場 新館舉行九州全國握手會，列出32名預定參加者，並明言名單可能急改。公告列出《NO WAY MAN》及《ジワるDAYS》初回限定盤的活動參加券，以及現場CD限量販售；公告亦列出開場、live、握手輪次、入場截止和活動結束時刻。這些是事前規則及安排，不是實際演出名單、玩家買到CD、抽中或到場的證據。',
  '',
  '32名名單按公告所列チーム分組保留在既有中央event。owner index把32個來源姓名映到32個已有身份；其中3個繼續保留既有candidate identity標記，沒有借此更改身份解析。後藤萌咲的2019人年只由4月13日官方預定角色支持，valid_from／valid_to維持null；不得讀成連續在籍區間或確認實際出演。',
  '',
  '## 可供日後玩法設計的接觸條件（research-only）', '',
  '若玩家當時住在九州或能安排遠征，事件可以根據可支配金錢、交通距離、學生／輪班／照護時間、是否已取得合資格參加券，以及能否趕及入場截止而分流。玩家可以查詢、存錢、請假、只看新聞、延期遠征、放棄CD購買、錯過時段或完全略過；沒有任何單一路徑等於更忠誠，也不能把消費換成成員私人好感。這些是待實作的虛構玩家選項；本批只建立來源交叉索引，尚無條件觸發、資源結算或實玩驗收。',
  '',
  '## 驗收與整體進度口徑', '',
  '- H801：官方名單32；來源姓名／既有身份32；已存在2019人年31；新增日期限定年1；新增owner rows32；來源／claim／中央event／event family／runtime新增0。',
  '- `node scripts/validate-r15-research.mjs`：490/678 PASS、188 inherited FAIL、exit 1。與H800快照相比，677個舊name/status/reason tuples全不變；H801專項check PASS；新增／改變FAIL 0。exit 1由先前188項FAIL造成。',
  '- Matrix維持619 rows／618 checks／0 fully verified／71 partial／525 gap／26 reference-only／0 runtime verified；research checkpoints 57→58，沒有新增玩法驗收列。',
  '- 已知人年row下界1,376→1,377；最低／偏好owner-topic assignment gap 1,538／2,996→1,537／2,985。完整member-year denominator、unique event-family need與overall completion仍null。',
  '- 凍結growth-0.90.0／moments v79／members v43／save schema 1。沒有改runtime或存檔，沒有跑build、gameplay、browser或save/replay測試。',
].join('\n');
fs.writeFileSync(path.join(root, reportPath), report + '\n', 'utf8');
fs.writeFileSync(path.join(root, qaPath), [
  '# H801 QA｜九州全國握手會預定名單owner crosswalk', '',
  '- 直接開啟AKB48官方2019-03-25公告；核對活動日期4/13、北九州會場、32名預定名單、公告註明名單可能變更及公告內的參加券／限量現場販售／時間安排。',
  '- 32個來源姓名各自映到唯一既有身份；31列已有2019人年。後藤萌咲新增一個由預定角色支持的date-specific point-year，joined_at／last_enrolled_at和valid_from／valid_to均未推定。',
  '- 新增32條scheduled-roster shared owner rows；新增source／claim／central event／event family為0；保留3個既有candidate identity。未把預定名單當成as-run名單。',
  '- 最低／偏好owner-topic assignment gap：1,538／2,996→1,537／2,985；2列跨最低線。已知member-year rows：1,376→1,377。',
  '- R15：490/678 PASS、188 inherited FAIL、exit1；677個H800舊tuples不變；H801新check PASS；新／改FAIL 0。',
  '- Matrix acceptance維持619/618，research checkpoints 57→58；0 runtime/playable additions。Frozen growth0.90/v79/v43/schema1。',
].join('\n') + '\n', 'utf8');

putBlock('PROGRESS.md', '<!-- H801-STATUS-BEGIN -->', '<!-- H801-STATUS-END -->', [
  '<!-- H801-STATUS-BEGIN -->', '# H801｜2019九州握手會預定名單owner crosswalk', '',
  '- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H800最低／偏好gap 1,538／2,996 → 32個預定姓名映到32個既有身份，新增32 owner rows及1個後藤萌咲日期限定人年，source／claim／中央event／runtime皆0 → R15 490/678 PASS、188 inherited FAIL、exit1；H800全部677 tuples不變，H801新check PASS，新／改FAIL0 → 下一步先對照2019官方單曲與已存owner topics，挑一個有不同接觸條件的缺覆蓋日期，不把已知作品硬拆成多個故事。',
  '- **範圍：**AKB48官方2019-03-25公告列4月13日西日本総合展示場 新館九州全國握手會32名預定參加者，註明名單可能急改。31名已有2019年列；後藤萌咲只按預定角色增加date-specific point-year，沒有推定as-run出演或連續在籍。',
  '- **差額：**已知人年1,376→1,377；最低／偏好owner-topic gap 1,538／2,996→1,537／2,985，2列跨最低線。完整分母、unique event-family need及overall completion仍null。',
  '- **整體／凍結：**matrix 619／618／0 full／71 partial／525 gap／26 reference-only／0 runtime；research checkpoint 57→58。H801 research-only；growth0.90.0／moments v79／members v43／schema1凍結。',
  '- **產物：**H801 research／QA、owner與budget JSON、validator修正、snapshot／delta、prewrite／postwrite SHA、source inventory及handoff已更新。',
  '<!-- H801-STATUS-END -->',
].join('\n'));
putBlock('TASKS.md', '<!-- H801-TASKS-BEGIN -->', '<!-- H801-TASKS-END -->', [
  '<!-- H801-TASKS-BEGIN -->', '# H801｜2019九州握手會預定名單crosswalk', '',
  '- [x] 直讀AKB48官方2019-03-25公告；核對4/13會場、32名預定名單及參加規則，保留「名單可能急改」限制。',
  '- [x] 32個姓名各映到既有identity；31個使用既有人年，後藤萌咲只新增一個date-specific scheduled-role point-year。',
  '- [x] 新增32 shared topic owner rows；source／claim／central event／new event family／runtime均0；保留3個candidate identities。',
  '- [x] 修正H783 descendant accounting及H801日期證據欄位口徑；R15 490/678 PASS、188 inherited FAIL、677舊tuples不變、新H801 check PASS。',
  '- [x] 更新H801 research／QA、matrix checkpoint、summary、PROGRESS／handoffs／source inventory及pre/postwrite SHA。',
  '- [ ] 下一步：對照2019已收官方唱片／結果事件，量出未映射的獨立接觸題材；保留活動預告與實際出場的證據差別。',
  '<!-- H801-TASKS-END -->',
].join('\n'));
putBlock('CODEX_HANDOFF.md', '<!-- H801-HANDOFF-BEGIN -->', '<!-- H801-HANDOFF-END -->', [
  '<!-- H801-HANDOFF-BEGIN -->', '## H801 handoff｜2019-04-13九州全國握手會預定名單', '',
  '- Direct source: [AKB48 official notice, 2019-03-25](https://www.akb48.co.jp/news/detailpage/34158637). It lists the 2019-04-13 event at 西日本総合展示場 新館 in Kitakyushu, 32 planned members and the warning that lineup could change. Access/ticket/schedule details are advance rules; no as-run roster, member appearance, player purchase, admission or attendance is established.',
  '- Existing event/source/claim reused: `akb-2019-kyushu-national-handshake-schedule-2019-04-13`, AKB15-S1834, AKB15-C1897. Added 32 scheduled-roster owner rows; 31 existing 2019 year rows; one date-specific year for 後藤萌咲. Three existing named candidates remain unresolved. No source/claim/central event/event family/runtime additions.',
  '- Gap: minimum/preferred owner-topic slots 1,538/2,996 → 1,537/2,985; two rows cross minimum. Known year rows 1,376→1,377; complete denominator/unique event-family need/overall completion remain null.',
  '- R15 490/678 PASS, 188 inherited FAIL, exit1; all 677 H800 tuples unchanged; H801 adds one PASS and zero new/changed failures. Matrix acceptance 619/618 unchanged; research checkpoints 58. Frozen growth0.90.0 / moments v79 / members v43 / schema1.',
  '- Main report `docs/research/akb-2019-kyushu-national-handshake-owner-crosswalk-h801.md`; QA `docs/qa/h801-report.md`; owner/budget JSON and pre/postwrite manifests under `output/h801`. Research-only; no playable event or runtime acceptance.',
  '- Next: compare already indexed 2019 official single/result events to source-backed owner topics; select one independent access/story family rather than multiplying release/MV/chart records. Only run `node scripts/validate-r15-research.mjs`; no build, game, browser, or save tests.',
  '<!-- H801-HANDOFF-END -->',
].join('\n'));
putBlock('DEBUG_HANDOFF.md', '<!-- H801-DEBUG-BEGIN -->', '<!-- H801-DEBUG-END -->', [
  '<!-- H801-DEBUG-BEGIN -->', '## H801 debug｜R15 ancestry and scheduled-year check', '',
  '- Generator: `node scripts/research-h801-kyushu-handshake-owner-crosswalk.mjs`; only permitted validator: `node scripts/validate-r15-research.mjs`; finalizer: `node scripts/finalize-h801-kyushu-handshake-owner-crosswalk.mjs`.',
  '- Initial validator deltas were caused by the H783 historical descendant switch not recognizing H801 and a mismatched register metric. Added H801 as a descendant, reconciled +32 owner rows/+1 date-specific year/+1 date evidence, and compared `known_date_presence_member_year_records` against 1,334 (not the separate total 1,377 known member-year records).',
  '- Final R15 490/678 PASS, 188 inherited FAIL, exit1. All 677 H800 status/reason tuples unchanged; one new H801 check PASS; new/changed failures0. Do not hide the inherited corpus failures.',
  '- Prewrite H801 manifest: 19 files, all archived byte counts/SHA-256 match. Matrix rows/checks stay 619/618; checkpoint count 57→58 only. Runtime, save/replay, browser, build and gameplay were not tested.',
  '<!-- H801-DEBUG-END -->',
].join('\n'));
putBlock('SOURCE_INVENTORY.md', '<!-- H801-SOURCE-BEGIN -->', '<!-- H801-SOURCE-END -->', [
  '<!-- H801-SOURCE-BEGIN -->', '## H801 source crosswalk｜2019-04-13九州全國握手會預告', '',
  '- Existing source AKB15-S1834, directly reopened: [AKB48 official 2019-03-25 event notice](https://www.akb48.co.jp/news/detailpage/34158637). It schedules the 2019-04-13 event at 西日本総合展示場 新館, lists 32 planned participants, ticket/access conditions and event times, and warns the lineup may change.',
  '- Existing claim AKB15-C1897 and central event `akb-2019-kyushu-national-handshake-schedule-2019-04-13` reused. The source supports a scheduled roster, not a completed as-run appearance or player attendance. H801 adds owner links and one scheduled-role point-year only; no source, claim or central event duplicated.',
  '<!-- H801-SOURCE-END -->',
].join('\n'));
putBlock('README.md', '<!-- H801 README STATUS -->', '<!-- /H801 README STATUS -->', [
  '<!-- H801 README STATUS -->', '## H801研究進度｜2019九州全國握手會預定名單', '',
  '沿用AKB48官方2019-03-25公告與既有事件，將32名預定參加者映到32個身份；新增32 owner rows及後藤萌咲一條日期限定人年。最低／偏好owner-topic gap 1,538／2,996→1,537／2,985。R15 490/678 PASS、188 inherited FAIL；舊677 tuples全不變。research-only，沒有推定實際出演、玩家購買或到場；matrix 619/618，checkpoint58。完整分母仍unknown。詳見docs/research/akb-2019-kyushu-national-handshake-owner-crosswalk-h801.md及docs/qa/h801-report.md。',
  '<!-- /H801 README STATUS -->',
].join('\n'));

write(outRoot + '/r15-current-after-h801.json', current);
write(outRoot + '/validation-delta.json', {
  id: 'H801-validation-delta', as_of: date, command: 'node scripts/validate-r15-research.mjs',
  scope: 'R15 research-index and frozen-version integrity; not gameplay, event triggers, save/replay, purchase, admission or player-exposure verification.',
  prior: { batch: 'H800', checks: prior.checks.length, passed: prior.passed, failed: prior.failed, exit_code: 1 },
  current: { batch: 'H801', checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1 },
  prior_tuples_unchanged: prior.checks.length - changed.length, prior_tuples_changed: changed.length,
  prior_tuples_removed: removed.length,
  new_checks: added.map((x) => ({ name: x.name, status: x.status, reason: x.reason || null })),
  new_or_changed_failures: newFailures.length,
  interpretation: 'All 677 H800 name/status/reason tuples are unchanged. H801 adds one passing research-specific check. The same 188 inherited corpus checks remain failed; exit 1 is inherited and does not certify gameplay.',
});
const researchEvents = read('data/research/2026-10-25-akb-milestones/events.json');
const researchMemberEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
write(outRoot + '/core-apply-result.json', {
  id, counts_after: {
    sources: read('data/research/2026-10-25-akb-milestones/sources.json').length,
    claims: read('data/research/2026-10-25-akb-milestones/claims.json').length,
    events: researchEvents.length, member_event_rows: researchMemberEvents.length,
    member_year_rows: read('data/research/2026-10-25-member-chronology/member-year-coverage.json').member_years.length,
  },
  added: { sources: 0, claims: 0, central_events: 0, owner_rows: 32, member_year_rows: 1, event_families: 0, reused_families: 1, runtime_moments: 0, playable_events: 0 },
  roster: { official_scheduled_names: 32, mapped_identities: 32, preexisting_2019_year_rows: 31, date_specific_year_rows_added: 1, existing_candidate_rows: 3 },
  gap: { minimum: [1538, 1537], preferred: [2996, 2985], rows_crossing_minimum: 2 },
  validation: { prior_checks: prior.checks.length, prior_tuples_unchanged: prior.checks.length - changed.length, prior_tuples_changed: changed.length, current_checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, new_check: added[0], new_or_changed_failures: newFailures.length, exit_code: 1 },
  runtime_verified: false, full_denominator: null, unique_event_family_need: null, overall_completion_percent: null,
});

const files = [
  'scripts/research-h801-kyushu-handshake-owner-crosswalk.mjs', 'scripts/finalize-h801-kyushu-handshake-owner-crosswalk.mjs', 'scripts/validate-r15-research.mjs',
  ownerPath, budgetPath, 'data/research/2026-10-25-akb-milestones/events.json', 'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-akb-milestones/sources.json', 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  'data/research/2026-10-25-member-chronology/member-roster-register.json', matrixPath, summaryPath, 'output/r15/research-validation.json',
  reportPath, qaPath, 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
  outRoot + '/core-apply-result.json', outRoot + '/r15-current-after-h801.json', outRoot + '/validation-delta.json', preRoot + '/manifest.json',
];
fs.mkdirSync(path.join(root, outRoot + '/postwrite-2026-11-26'), { recursive: true });
const post = { id: 'H801-postwrite', created_at: date, file_count: files.length,
  files: files.map((rel) => ({ path: rel, bytes: fs.statSync(path.join(root, rel)).size, sha256: sha(path.join(root, rel)) })) };
write(outRoot + '/postwrite-2026-11-26/manifest.json', post);
console.log(JSON.stringify({ id, validation, prior_tuples_unchanged: prior.checks.length - changed.length,
  prior_tuples_removed: removed.length, new_check: added[0].status, new_or_changed_failures: newFailures.length,
  owner_rows: owner.new_member_event_rows, new_member_year_rows: owner.new_date_specific_member_year_rows,
  minimum_gap: [1538, 1537], preferred_gap: [2996, 2985], matrix: matrix.counts,
  research_checkpoints: matrix.research_budget_checkpoints.length, prewrite_files: pre.file_count,
  postwrite_files: post.file_count, runtime_verified: false }, null, 2));
