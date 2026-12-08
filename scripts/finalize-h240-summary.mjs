import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const updateText = (path, from, to) => {
  const absolute = resolve(root, path);
  const text = readFileSync(absolute, 'utf8');
  if (text.includes(to)) return;
  if (!text.includes(from)) throw new Error(`Could not find expected text in ${path}: ${from.slice(0, 90)}`);
  writeFileSync(absolute, text.replace(from, to), 'utf8');
};

const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = readJson('output/r15-summary.json');
const register = readJson('data/research/2026-10-25-member-chronology/member-roster-register.json');
const validation = readJson('output/r15/research-validation.json');
if (validation.failed !== 0 || validation.passed !== 242) throw new Error('Expected the H240 research validator to pass 242/242 before finalizing summary.');
const note = 'H240 maps all twenty names from the Team A 1st Stage official recording-member list to twenty existing shared canonical identities, with nineteen labeled 1期 and 篠田麻里子 retained as 1.5期. The direct official URLs now return 404; a current official search-index excerpt still lists the names, alongside the earlier 2026-10-25 direct review. This recording list is not the 2005-12-07 rehearsal lineup, every nightly cast, or a complete generation roster. Adds one bounded named-list record, zero sources, claims, events, member candidates, identities, or member-years. Research-only; runtime, save/replay and frozen 0.11 are unchanged.';
summary.latest_research_batch = 'H240';
summary.latest_research_batch_note = note;
summary.latest_batch = note;
summary.latest = note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 0;
summary.latest_batch_claims_added = 0;
summary.latest_batch_group_events_added = 0;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_scoped_count_records_added = 1;
summary.latest_batch_new_member_years = 0;
summary.h240_sources_added = 0;
summary.h240_claims_added = 0;
summary.h240_group_events_added = 0;
summary.h240_member_event_candidates_added = 0;
summary.h240_scoped_count_records_added = 1;
summary.h240_new_member_years_added = 0;
summary.h240_runtime_changed = false;
summary.latest_research_batch_counts = {
  sources: 0,
  claims: 0,
  group_events_added: 0,
  group_events_updated: 0,
  member_event_candidates_added: 0,
  bounded_count_evidence_records_added: 1,
  new_member_years: 0,
};
summary.member_roster_register = {
  ...(summary.member_roster_register ?? {}),
  updated_at: register.updated_at,
  canonical_identity_records: register.counts.canonical_identity_records,
  cohort_paths: register.counts.cohort_paths,
  full_roster_denominators_known: register.counts.cohort_paths_with_verified_full_roster_denominator,
  known_date_presence_member_year_records: register.counts.known_date_presence_member_year_records,
  reviewed_continuous_activity_spans: register.counts.reviewed_continuous_public_activity_spans,
  reviewed_continuous_activity_member_year_lower_bound: register.counts.reviewed_continuous_public_activity_member_year_lower_bound,
  roster_scope_count_records: register.counts.roster_scope_count_records,
  cohort_paths_with_scoped_count_evidence: register.counts.cohort_paths_with_scoped_count_evidence,
  scopes_with_complete_named_list: register.counts.scopes_with_complete_named_list,
  cross_snapshot_unique_identity_lower_bound: register.counts.cross_snapshot_unique_identity_lower_bound,
  date_evidence_facts: register.counts.member_date_evidence_facts,
  full_member_year_denominator: null,
  full_roster_denominator: null,
  report: 'docs/research/member-roster-denominator-audit-2026-11-06.md',
  register: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
};
summary.sources = 1262;
summary.claims = 1253;
summary.group_event_research_rows = 1010;
summary.member_event_candidates = 3797;
summary.verified_member_years = register.counts.known_date_presence_member_year_records;
summary.history_matrix_checks = 233;
summary.history_matrix_gaps = 217;
summary.history_matrix_rows = 234;
summary.history_matrix_partial = 16;
summary.history_matrix_full = 0;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = `${validation.passed}/${validation.passed + validation.failed} research-data integrity and frozen-version checks pass; this is not simulation, build, save/replay or browser acceptance.`;
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

updateText('PROGRESS.md',
  '範圍證據共6筆／涵蓋3個cohort標籤／4份活動範圍內具名名單；其中Team A錄音名單含一名仍標為1.5期的既有身份。完整歷史名冊分母仍null。H240研究validator待本批重跑確認；沒有改runtime、存檔／replay或0.11凍結。',
  '範圍證據共6筆／涵蓋3個cohort標籤／4份活動範圍內具名名單；其中Team A錄音名單含一名仍標為1.5期的既有身份。完整歷史名冊分母仍null。H240研究validator 242/242 PASS、0 FAIL；沒有改runtime、存檔／replay或0.11凍結。');
updateText('PROGRESS.md',
  '此名單不等同12月7日公開排練cast、每晚出演或完整期別名冊；0新增身份／來源／主張／事件／人年。',
  '此名單不等同12月7日公開排練cast、每晚出演或完整期別名冊；0新增身份／來源／主張／事件／人年。研究驗收242/242 PASS。');
updateText('README.md', '研究validator 241/241 PASS，H234–H240均research-only', '研究validator 242/242 PASS，H234–H240均research-only');
updateText('SOURCE_INVENTORY.md', 'research validator 241/241 PASS', 'research validator 242/242 PASS');
updateText('TASKS.md',
  '0新增身份／來源／主張／事件／人年，完整分母unknown。研究稿：docs/research/akb-2005-team-a-first-stage-recording-crosswalk-h240.md。',
  '0新增身份／來源／主張／事件／人年，完整分母unknown；研究validator 242/242 PASS。研究稿：docs/research/akb-2005-team-a-first-stage-recording-crosswalk-h240.md。');
updateText('CODEX_HANDOFF.md',
  '名單不是12月7日排練cast、完整期別名冊或人年證據；沒有新增成員／人年。',
  '名單不是12月7日排練cast、完整期別名冊或人年證據；沒有新增成員／人年。研究validator 242/242 PASS。');
updateText('CODEX_HANDOFF.md', '研究驗證器 node scripts/validate-r15-research.mjs：241/241 PASS、0 FAIL', '研究驗證器 node scripts/validate-r15-research.mjs：242/242 PASS、0 FAIL');
updateText('DEBUG_HANDOFF.md', 'validator待H240重跑。', 'validator 242/242 PASS。');
updateText('DEBUG_HANDOFF.md',
  '當前來源／主張／團體事件／成員候選／已核人年：1,262／1,253／1,010／3,797／972；範圍計數記錄5筆／3條路徑／3份完整具名範圍名單。研究validator 241/241 PASS；runtime未改。',
  'H239當時來源／主張／團體事件／成員候選／已核人年：1,262／1,253／1,010／3,797／972；範圍計數記錄5筆／3條路徑／3份完整具名範圍名單，驗證241/241。\n- H240後目前索引維持1,262／1,253／1,010／3,797／972；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 242/242 PASS，runtime未改。');

console.log(JSON.stringify({
  latest_research_batch: summary.latest_research_batch,
  corpus: { sources: summary.sources, claims: summary.claims, group_events: summary.group_event_research_rows, member_events: summary.member_event_candidates, member_years: summary.verified_member_years },
  rosterScope: { records: register.counts.roster_scope_count_records, cohortLabels: register.counts.cohort_paths_with_scoped_count_evidence, namedLists: register.counts.scopes_with_complete_named_list, fullDenominatorsKnown: register.counts.cohort_paths_with_verified_full_roster_denominator },
  validation: { passed: validation.passed, failed: validation.failed },
}, null, 2));
