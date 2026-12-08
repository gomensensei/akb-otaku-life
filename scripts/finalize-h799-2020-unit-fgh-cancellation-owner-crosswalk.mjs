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

const id = 'H799';
const date = '2026-11-26';
const outRoot = 'output/h799';
const preRoot = outRoot + '/prewrite-2026-11-26';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h799.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h799.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const prior = read('output/h798/r15-current-after-h798.json');
const current = read('output/r15/research-validation.json');
const owner = read(ownerPath);
const budget = read(budgetPath);
const matrix = read(matrixPath);
const summary = read('output/r15-summary.json');
const pre = read(preRoot + '/manifest.json');
const key = (x) => JSON.stringify({ status: x.status, reason: x.reason || null });
const before = new Map(prior.checks.map((x) => [x.name, key(x)]));
const after = new Map(current.checks.map((x) => [x.name, key(x)]));
const changed = [...before].filter(([name, value]) => after.get(name) !== value).map(([name]) => name);
const removed = prior.checks.filter((x) => !after.has(x.name));
const added = current.checks.filter((x) => !before.has(x.name));
const newFailures = current.checks.filter((x) => x.status === 'FAIL' && (!before.has(x.name) || after.get(x.name) !== key(x)));
assert(prior.checks.length === 675 && prior.passed === 487 && prior.failed === 188 && current.checks.length === 676 && current.passed === 488 && current.failed === 188 &&
  changed.length === 0 && removed.length === 0 && added.length === 1 && added[0].name.startsWith('H799 ') && added[0].status === 'PASS' && newFailures.length === 0,
  'H799 must preserve all 675 H798 tuples and add exactly one passing research check.');
assert(pre.id === 'H799-prewrite' && pre.files.length === pre.file_count, 'H799 prewrite manifest is missing or malformed.');
for (const item of pre.files) {
  const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
  assert(fs.existsSync(archived) && sha(archived) === item.sha256, 'H799 prewrite SHA mismatch: ' + item.path);
}
const preSummary = JSON.parse(fs.readFileSync(path.join(root, preRoot, 'output__r15-summary.json'), 'utf8'));
assert(preSummary.latest_research_batch === 'H798', 'H799 prewrite summary must retain the H798 baseline.');
assert(matrix.counts.rows === 619 && matrix.counts.checks === 618 && matrix.counts.fully_verified_contracts === 0 &&
  matrix.counts.partial_mechanism === 71 && matrix.counts.gap === 525 && matrix.counts.reference_study_only === 26 &&
  matrix.counts.runtime_verified_contracts === 0 && matrix.research_budget_checkpoints.length === 56,
  'H799 must add only its research checkpoint and preserve gameplay acceptance counts.');
assert(owner.id === 'H799-2020-unit-fgh-cancellation-owner-credit' && owner.new_member_event_rows === 18 && owner.new_member_year_rows === 0 &&
  owner.canonical_identity_owner_rows === 17 && owner.existing_candidate_identity_owner_rows === 1 && owner.minimum_assignment_slot_reduction === 18 &&
  owner.preferred_assignment_slot_reduction === 18 && owner.rows_crossing_minimum_target === 2 &&
  budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1543 && budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 3003,
  'H799 owner crosswalk or measured budget changed.');

const validation = {
  command: 'node scripts/validate-r15-research.mjs', checks: current.checks.length, passed: current.passed,
  inherited_failures: current.failed, prior_tuples_unchanged: prior.checks.length, h799_new_check: added[0].status,
  new_or_changed_failures: 0, exit_code: 1, runtime_verified: false,
};
owner.validation = validation;
budget.validation = validation;
const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === id);
assert(checkpoint, 'H799 research checkpoint missing.');
checkpoint.validation_result = 'R15 488/676 PASS, 188 inherited FAIL, exit 1; all 675 H798 tuples unchanged; H799 check PASS; new/changed failures 0.';
checkpoint.validation_scope = 'Research-index and frozen-version validation only; no runtime, event trigger, save/replay or player access verification.';
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);

summary.date = date;
summary.latest_research_batch = id;
summary.latest_research_batch_date = date;
summary.latest_batch_member_event_rows_added = 18;
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = {
  sources_added: 0, claims_added: 0, group_event_records_updated: 1, group_events_added: 0,
  member_event_rows_added: 18, member_year_rows_added: 0, minimum_slots_reduced: 18,
  preferred_slots_reduced: 18, runtime_moments_added: 0, playable_events_added: 0,
};
summary.h799 = {
  ...summary.h799,
  member_event_rows_added: 18, member_year_rows_added: 0, sources_added: 0, claims_added: 0,
  central_events_added: 0, event_families_reused: 1, minimum_assignment_slots_reduced: 18,
  preferred_assignment_slots_reduced: 18, rows_crossing_minimum: 2, minimum_assignment_gap_before_after: [1561, 1543],
  preferred_assignment_gap_before_after: [3021, 3003], runtime_moments_added: 0, playable_events_added: 0,
  runtime_changed: false, runtime_verified: false, complete_member_year_denominator: null,
  unique_event_family_need: null, overall_completion_percent: null, validation,
};
summary.research_validation_note = '488/676 after H799; 188 inherited research-corpus checks remain failed; H798 prior tuples unchanged. Research index/frozen-version validation only, not gameplay or browser verification.';
write('output/r15-summary.json', summary);

const reportPath = 'docs/research/akb-2020-unit-fgh-cancellation-owner-crosswalk-h799.md';
const qaPath = 'docs/qa/h799-report.md';
const report = [
  '# H799｜2020新ユニット F/G/H公演取消與成員名單對照', '',
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
  'H798完成時，已知人年最低／偏好owner-topic assignment gap為1,561／3,021。本批重用既有2020年新ユニット F/G/H取消事件與AKB48官方公告，將18名預定出演者對應至18筆既有2020 member-year；按三個單位分別記錄原訂日期與取消狀態。新增18條共享topic owner rows、0 member-year／source／claim／中央event／event family；最低及偏好assignment gap各減18至1,543／3,003，2筆人年列跨過最低線。',
  '',
  '## 已核實的日期、名單與取消界線', '',
  '[AKB48官方公告（2020-02-26）](https://www.akb48.co.jp/news/detailpage/40311779)載明，因應政府的新型冠狀病毒感染對策要求，ユニットF場次起取消，並承諾另行安排振替。公告將原訂時段及名單分列：F為2月26日、G為2月27日、H為2月28日；各場開場17:30、開演18:30，各列六名成員。三場是「原定出演名單＋取消」，不是三場完成演出。',
  '',
  '18名均能對到既有2020 member-year row。17筆使用既有canonical identity；吉橋柚花沿用既有ドラフト3期 candidate ID，沒有提升或合併身份。單一topic group代表這一次官方預定名單／取消公告，不拆成18個獨立歷史事件，也不把預定表演算作實演。',
  '',
  '## 遊戲遭遇設計備忘（research-only，未接入runtime）', '',
  '這可以成為不同生活軌跡會以不同方式得知同一新聞的群體遭遇：本地學生可能在放學後看到通知；輪班者先收到訊息、再確認原訂日期；遠方或海外玩家可能只在稍後讀到名單；已淡出的玩家也可能在年末整理新聞時才知道取消。若玩家當時曾為活動預留時間，選項可以是等候後續改期通知、把空出的假日／班表用在日常生活、免費看其他已公開的AKB資料，或略過這則消息，之後再由回顧重新接上。這些是可分支合流的玩家故事提案，不是公告裡的粉絲反應或任何玩家必然經歷。',
  '',
  '不能由這則公告推定玩家曾抽中、買票、到場、退款、跨境觀看或收到成員個別回應。公告只說會另行通知振替細節；本批不補造當時未公布的改期資訊。所有遭遇仍為研究筆記，沒有新增遊戲trigger或playable moment。',
  '',
  '## 驗收與整體進度口徑', '',
  '- H799新增0 source、0 claim、0 central event、18 member-event owner rows、0 member-year rows；重用1個事件family。官方roster為18人，其中17 canonical identities、1既有candidate identity。',
  '- `node scripts/validate-r15-research.mjs`：488/676 PASS、188 inherited FAIL、exit 1。與H798快照比較，675個舊name/status/reason tuple全部不變；新增H799專項check PASS；新增／變更FAIL為0。exit 1來自已存在的188項FAIL。',
  '- 矩陣維持619 rows／618 checks／0 fully verified／71 partial／525 gap／26 reference-only／0 runtime verified；research checkpoints 55→56，沒有新增acceptance row。',
  '- 已知1,376條member-year rows的最低／偏好assignment gap現為1,543／3,003。這是目標題材分配格缺口，不是unique事件數或完成率；完整member-year分母、unique event-family need及overall completion仍null。',
  '- 凍結growth-0.90.0／moments v79／members v43／save schema 1；沒有更動runtime、存檔、replay或可玩事件，也沒有執行build、gameplay或browser驗證。',
  '- 機器產物：owner crosswalk及budget JSON、R15 delta/current snapshot、H799 prewrite/postwrite SHA manifests。',
].join('\n');
fs.writeFileSync(path.join(root, reportPath), report + '\n', 'utf8');
fs.writeFileSync(path.join(root, qaPath), [
  '# H799 QA｜2020 Unit F/G/H取消公告與名單crosswalk', '',
  '- 直讀AKB48官方2020-02-26公告；核對F/G/H三個原訂日期、17:30開場、18:30開演及各6名預定出演者。',
  '- 18個來源姓名對到18筆既有2020 member-year；17 canonical、吉橋柚花沿用既有ドラフト3期candidate ID。官方公告確認三場取消，未當成已演出。',
  '- 新增18條共享owner rows；source／claim／central event／member-year／new event family均新增0；重用既有取消事件及AKB15-S1946／C2036。',
  '- 最低／偏好assignment gap：1,561／3,021 → 1,543／3,003；兩列跨最低線。',
  '- `node scripts/validate-r15-research.mjs`：488/676 PASS、188 inherited FAIL、exit1；H798的675個舊tuple不變；唯一新增H799 check PASS，新／改FAIL 0。',
  '- Matrix acceptance維持619/618，research checkpoint 55→56；0 runtime/playable additions。growth-0.90.0／v79／v43／schema1凍結。',
].join('\n') + '\n', 'utf8');

putBlock('PROGRESS.md', '<!-- H799-STATUS-BEGIN -->', '<!-- H799-STATUS-END -->', [
  '<!-- H799-STATUS-BEGIN -->', '# H799｜2020新ユニット F/G/H取消名單owner crosswalk', '',
  '- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H798最低／偏好known-year gap 1,561／3,021 → 重用既有取消event，新增18條owner links，source／claim／central event／member-year／new family／runtime皆0 → R15 488/676 PASS、188 inherited FAIL、exit1；H798全部675個tuple不變，H799新check PASS，新／改FAIL0 → 下一步從已去重的必納單曲／活動索引量出仍欠的unique題材family，再用真實需求限制2–3倍候選池。',
  '- **已核實範圍：**AKB48官方2020-02-26公告列ユニットF（2/26）、G（2/27）、H（2/28）各六名預定出演者，三場因政府感染對策要求取消；公告所列開場17:30、開演18:30。預定名單不等於完成出演。',
  '- **名單／差額：**18名對應既有2020人年：17 canonical、吉橋柚花保留既有ドラフト3期candidate。最低／偏好assignment gap 1,561／3,021→1,543／3,003，2列跨最低線。',
  '- **整體口徑：**matrix 619／618／0 full／71 partial／525 gap／26 reference-only／0 runtime；research checkpoints 55→56。已知1,376人年row；完整分母、unique family need及overall completion仍null。',
  '- **限制：**research-only；不推玩家中籤、購票、到場、退款、跨境存取或成員回應，不將取消場次算成實演。凍結growth-0.90.0／moments v79／members v43／schema1。',
  '- **產物：**H799研究稿／QA／owner與budget JSON／generator與finalizer／R15 snapshot與delta／prewrite及postwrite SHA／matrix與handoff已更新。',
  '<!-- H799-STATUS-END -->',
].join('\n'));
putBlock('TASKS.md', '<!-- H799-TASKS-BEGIN -->', '<!-- H799-TASKS-END -->', [
  '<!-- H799-TASKS-BEGIN -->', '# H799｜2020新ユニット F/G/H取消公告crosswalk', '',
  '- [x] 直讀AKB48官方取消公告，分開2/26公告、2/26–28三個原訂場次及取消狀態。',
  '- [x] 核對F/G/H各6名、開場／開演時間，將18人連到既有2020人年；吉橋柚花保留candidate identity。',
  '- [x] 新增18條單一共享取消topic owner rows；0來源／claim／中央event／新family／member-year／runtime additions；gap 1,561／3,021→1,543／3,003，2列跨最低線。',
  '- [x] R15 488/676 PASS、188 inherited FAIL、exit1；675個H798 tuples不變，H799 check PASS，新／改FAIL0。',
  '- [x] 更新H799研究／QA、matrix checkpoint、summary、progress/handoffs/source inventory及pre/postwrite SHA。',
  '- [ ] 下一步：依H755/H785已對照年度團體題材地板的索引，量必納單曲／chart／作品家族去重後的真實缺口；只在獨立family數可量時啟動封頂候選池。',
  '<!-- H799-TASKS-END -->',
].join('\n'));
putBlock('CODEX_HANDOFF.md', '<!-- H799-HANDOFF-BEGIN -->', '<!-- H799-HANDOFF-END -->', [
  '<!-- H799-HANDOFF-BEGIN -->', '## H799 handoff｜2020新ユニット F/G/H取消與18人crosswalk', '',
  '- Directly reopened [AKB48 official notice, 2020-02-26](https://www.akb48.co.jp/news/detailpage/40311779). It lists F (Feb 26), G (Feb 27), H (Feb 28), six planned members each, doors 17:30/start 18:30 JST, and says all three shows were cancelled before performance following the government infection-control request. The notice promised rescheduling but did not give replacement dates.',
  '- Reused existing event `akb-2020-new-unit-fgh-cancellation` and source/claim AKB15-S1946/C2036. Added 18 shared-topic owner rows to existing 2020 member-years; 17 canonical, 吉橋柚花 stays on existing draft-3 candidate identity. No source, claim, central event, event-family or year rows added; no performance, ticket, refund, attendance, cross-border access or private response inferred.',
  '- Known minimum/preferred assignment gaps: 1,561/3,021 → 1,543/3,003; two rows cross minimum. R15: 488/676 PASS, 188 inherited FAIL, exit1. All 675 H798 name/status/reason tuples unchanged; H799 adds one PASS, no new/changed failure.',
  '- Matrix acceptance remains 619/618/0 full/71 partial/525 gap/26 reference-only/0 runtime; research checkpoints 56. Full member-year denominator, unique family need and overall completion remain null. Frozen growth-0.90.0 / moments v79 / members v43 / schema1.',
  '- Files: report `docs/research/akb-2020-unit-fgh-cancellation-owner-crosswalk-h799.md`, QA `docs/qa/h799-report.md`, owner/budget JSON, generator/finalizer, validation delta/snapshot, and prewrite/postwrite manifests. Research-only; no runtime trigger or playable event.',
  '<!-- H799-HANDOFF-END -->',
].join('\n'));
putBlock('DEBUG_HANDOFF.md', '<!-- H799-DEBUG-BEGIN -->', '<!-- H799-DEBUG-END -->', [
  '<!-- H799-DEBUG-BEGIN -->', '## H799 debug｜取消公告owner crosswalk與R15差異', '',
  '- Generator: `node scripts/research-h799-2020-unit-fgh-cancellation-owner-crosswalk.mjs`; sole permitted validator: `node scripts/validate-r15-research.mjs`; finalizer: `node scripts/finalize-h799-2020-unit-fgh-cancellation-owner-crosswalk.mjs`.',
  '- Official notice array order in the existing event is F/H/G, while the directly inspected page presents F/G/H. Generator compares unique names and maps by unit, not by array position. The three official dates and 17:30/18:30 times were checked directly.',
  '- First R15 run exposed an overly strict H799 assertion: existing source metadata uses `A_official_cancellation_notice_directly_opened`, and the claim is Chinese paraphrase rather than Japanese unit labels. Assertion was corrected to the stored official provenance/claim; no historical data changed in response.',
  '- Final R15: 488/676 PASS, 188 inherited FAIL, exit1. Against H798, all 675 prior tuples unchanged; one H799 PASS, new/changed failures0. Preserve all 188 corpus failures.',
  '- H799 adds 18 owner rows, no sources/claims/events/year rows; 17 canonical plus one existing unresolved candidate; 2 known rows cross minimum. Matrix checkpoints 55→56 only; runtime/save/replay/game/browser/build checks were not run.',
  '<!-- H799-DEBUG-END -->',
].join('\n'));
putBlock('SOURCE_INVENTORY.md', '<!-- H799-SOURCE-BEGIN -->', '<!-- H799-SOURCE-END -->', [
  '<!-- H799-SOURCE-BEGIN -->', '## H799 source crosswalk｜2020 Unit F/G/H cancellation', '',
  '- Existing official source AKB15-S1946, directly reopened: [AKB48 official notice, 2020-02-26](https://www.akb48.co.jp/news/detailpage/40311779). It says the F, G and H performances scheduled for Feb 26, 27 and 28 were cancelled following the government infection-control request; six planned members per unit; doors 17:30/start 18:30 JST; replacement details to follow.',
  '- Existing claim AKB15-C2036 attributes those scheduled names and cancellations to the notice. Keep planned roster separate from performed casts; no dates or member access inferred beyond the notice.',
  '- H799 adds one shared cancellation topic to 18 existing 2020 member-years. No new source/claim/event or copied article content; no runtime trigger. Roster contains 17 canonical identities and one unresolved existing draft-3 candidate ID.',
  '<!-- H799-SOURCE-END -->',
].join('\n'));
putBlock('README.md', '<!-- H799 README STATUS -->', '<!-- /H799 README STATUS -->', [
  '<!-- H799 README STATUS -->', '## H799研究進度｜2020新ユニット F/G/H取消', '',
  '重開AKB48官方2020-02-26公告：F/G/H原訂2月26–28日、各六名預定成員，三場全部取消，公告所列開場17:30／開演18:30。本輪沿用既有取消event及來源claim，新增18條shared owner links；17 canonical，吉橋柚花保留既有candidate ID。最低／偏好known-row gap 1,561／3,021→1,543／3,003；R15 488/676 PASS，188 inherited FAIL，H798舊675 tuples全不變。Research-only，0 runtime/playable additions；matrix 619/618，checkpoint56。完整分母與整體完成率仍unknown；見docs/research/akb-2020-unit-fgh-cancellation-owner-crosswalk-h799.md及docs/qa/h799-report.md。',
  '<!-- /H799 README STATUS -->',
].join('\n'));

write(outRoot + '/r15-current-after-h799.json', current);
write(outRoot + '/validation-delta.json', {
  id: 'H799-validation-delta', as_of: date, command: 'node scripts/validate-r15-research.mjs',
  scope: 'R15 research-index and frozen-version integrity; not gameplay, event triggers, save/replay, attendance or player exposure verification.',
  prior: { batch: 'H798', checks: prior.checks.length, passed: prior.passed, failed: prior.failed, exit_code: 1 },
  current: { batch: 'H799', checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1 },
  prior_tuples_changed: changed.length, prior_tuples_removed: removed.length,
  new_checks: added.map((x) => ({ name: x.name, status: x.status, reason: x.reason || null })),
  new_or_changed_failures: newFailures.length,
  interpretation: 'All 675 H798 name/status/reason tuples are unchanged. H799 adds one passing research-specific check. The same 188 inherited corpus checks remain failing; exit 1 is inherited and does not certify gameplay.',
});
const researchSources = read('data/research/2026-10-25-akb-milestones/sources.json');
const researchClaims = read('data/research/2026-10-25-akb-milestones/claims.json');
const researchEvents = read('data/research/2026-10-25-akb-milestones/events.json');
const researchMemberEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
write(outRoot + '/core-apply-result.json', {
  id, counts_after: { sources: researchSources.length, claims: researchClaims.length, central_events: researchEvents.length, member_event_rows: researchMemberEvents.length, member_year_rows: read('data/research/2026-10-25-member-chronology/member-year-coverage.json').member_years.length },
  added: { sources: 0, claims: 0, central_event_records: 0, owner_rows: 18, member_year_rows: 0, event_families: 0, reused_families: 1, runtime_moments: 0, playable_events: 0 },
  roster: { total: 18, canonical: 17, existing_candidate: 1, unit_count: 3, planned_performers_per_unit: 6 },
  gap: { minimum: [1561, 1543], preferred: [3021, 3003], rows_crossing_minimum: 2 },
  validation: { prior_checks: prior.checks.length, prior_tuples_unchanged: changed.length, current_checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, new_check: added[0], new_or_changed_failures: newFailures.length, exit_code: 1 },
  runtime_verified: false, full_denominator: null, unique_family_need: null, overall_completion_percent: null,
});

const files = [
  'scripts/research-h799-2020-unit-fgh-cancellation-owner-crosswalk.mjs', 'scripts/finalize-h799-2020-unit-fgh-cancellation-owner-crosswalk.mjs', 'scripts/validate-r15-research.mjs',
  ownerPath, budgetPath, 'data/research/2026-10-25-akb-milestones/events.json', 'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json', matrixPath, 'output/r15-summary.json', 'output/r15/research-validation.json',
  reportPath, qaPath, 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
  outRoot + '/core-apply-result.json', outRoot + '/r15-current-after-h799.json', outRoot + '/validation-delta.json', preRoot + '/manifest.json',
];
fs.mkdirSync(path.join(root, outRoot + '/postwrite-2026-11-26'), { recursive: true });
const post = { id: 'H799-postwrite', created_at: date, file_count: files.length,
  files: files.map((rel) => ({ path: rel, bytes: fs.statSync(path.join(root, rel)).size, sha256: sha(path.join(root, rel)) })) };
write(outRoot + '/postwrite-2026-11-26/manifest.json', post);
console.log(JSON.stringify({ id, validation: { checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, exit_code: 1 },
  prior_tuples_unchanged: changed.length, prior_tuples_removed: removed.length, new_check: added[0].status, new_or_changed_failures: newFailures.length,
  owner_rows: 18, minimum_gap: [1561, 1543], preferred_gap: [3021, 3003], matrix: matrix.counts,
  research_checkpoints: matrix.research_budget_checkpoints.length, prewrite_files: pre.file_count, postwrite_files: post.file_count,
  runtime_verified: false }, null, 2));
