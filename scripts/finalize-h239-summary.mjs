import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = readJson('output/r15-summary.json');
const register = readJson('data/research/2026-10-25-member-chronology/member-roster-register.json');
const validation = readJson('output/r15/research-validation.json');
if (validation.failed !== 0 || validation.passed !== 241) throw new Error('Expected the H239 research validator to pass 241/241 before finalizing summary.');
const note = 'H239 directly opens the current official AKB48 Chronicle and records its 2005-10-30 count of 24 final-audition passes without names. It distinguishes this intake count from the 20 Team A members on stage at the 2005-12-07 public rehearsal and the 72 attendees at the 2005-12-08 theater opening ceremony. Adds one bounded count-evidence record, zero sources, zero member identities, zero events/member candidates and zero member-years. Full 1期 roster and member-year denominators remain unknown. Research-only; runtime, save/replay and frozen 0.11 are unchanged.';
summary.latest_research_batch = 'H239';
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
summary.h239_sources_added = 0;
summary.h239_claims_added = 0;
summary.h239_group_events_added = 0;
summary.h239_member_event_candidates_added = 0;
summary.h239_scoped_count_records_added = 1;
summary.h239_new_member_years_added = 0;
summary.h239_runtime_changed = false;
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

const updateText = (path, from, to) => {
  const absolute = resolve(root, path);
  const text = readFileSync(absolute, 'utf8');
  if (text.includes(to)) return;
  if (!text.includes(from)) throw new Error(`Could not find expected text in ${path}: ${from.slice(0, 90)}`);
  writeFileSync(absolute, text.replace(from, to), 'utf8');
};
updateText('PROGRESS.md',
  '範圍證據共5筆／涵蓋3條cohort路徑／3份活動範圍內具名名單；22期完整歷史名冊分母仍null，不把四人公開亮相升格為完整名冊。研究validator 240/240 PASS、0 FAIL；沒有改runtime、存檔／replay或0.11凍結。',
  '範圍證據共5筆／涵蓋3條cohort路徑／3份活動範圍內具名名單；另有1期24人最終甄選通過數，沒有姓名，完整歷史名冊分母仍null。H239研究validator 241/241 PASS、0 FAIL；沒有改runtime、存檔／replay或0.11凍結。');
updateText('PROGRESS.md',
  '24人合格；另將12月7日公開排練首登台20名Team A與12月8日開幕典禮72名出席者分開，三者不能互作名冊或推算缺席／離隊。新增1筆匿名範圍人數證據、0新增來源／主張／活動候選／人年；完整1期名冊與人年分母仍unknown。',
  '24人合格；另將12月7日公開排練首登台20名Team A與12月8日開幕典禮72名出席者分開，三者不能互作名冊或推算缺席／離隊。新增1筆匿名範圍人數證據、0新增來源／主張／活動候選／人年；完整1期名冊與人年分母仍unknown。驗收241/241 PASS。');
updateText('README.md',
  '研究validator 240/240 PASS，H234–H238均research-only',
  '研究validator 241/241 PASS，H234–H239均research-only');
updateText('SOURCE_INVENTORY.md',
  'research validator 240/240 PASS',
  'research validator 241/241 PASS');
updateText('TASKS.md',
  '- [x] H238（2026-11-06）',
  '- [x] H239（2026-11-06）：直讀官方Chronicle，記錄2005-10-30最終甄選24人合格；與12月7日公開排練Team A 20人及12月8日開幕典禮72名出席者分開。建立1筆匿名甄選人數範圍證據，不建立人物或人年；1期完整分母unknown。新增0來源／主張／事件／成員候選／人年；研究驗收241/241 PASS。研究稿：docs/research/akb-2005-first-generation-final-audition-count-h239.md。\n- [x] H238（2026-11-06）');
updateText('CODEX_HANDOFF.md',
  '`member-roster-register.json`含49條路徑及420個canonical身份引用、972筆日期／年度存在人年和2,493筆日期事實；範圍證據4筆、涵蓋2條路徑，3份具名快照均只限局部事件；完整名冊／人年分母仍未知。',
  '`member-roster-register.json`含49條路徑及420個canonical身份引用、972筆日期／年度存在人年和2,493筆日期事實；範圍計數證據5筆、涵蓋3條路徑，3份為有界具名名單；1期24人記錄只有最終甄選通過數，無姓名；完整名冊／人年分母仍未知。');
updateText('CODEX_HANDOFF.md',
  '研究驗證器 node scripts/validate-r15-research.mjs：240/240 PASS、0 FAIL',
  `研究驗證器 node scripts/validate-r15-research.mjs：${validation.passed}/${validation.passed + validation.failed} PASS、0 FAIL`);
updateText('DEBUG_HANDOFF.md',
  '- H238：AKB15-S304',
  '- H239：AKB15-S01官方Chronicle於2026-11-06直讀，2005-10-30記24名最終甄選合格者但不列姓名；另列12月7日公開排練Team A 20人首次登台、12月8日開幕典禮72名出席者，三個口徑互不替代。新增一筆匿名1期甄選數範圍記錄，無新增身份、人年或runtime；完整分母unknown。\n- 當前來源／主張／團體事件／成員候選／已核人年：1,262／1,253／1,010／3,797／972；範圍計數記錄5筆／3條路徑／3份完整具名範圍名單。研究validator 241/241 PASS；runtime未改。\n- H238：AKB15-S304');
updateText('DEBUG_HANDOFF.md',
  '範圍名冊4筆／2條路徑／3份有界具名快照。驗證器240/240 PASS',
  '範圍名冊4筆／2條路徑／3份有界具名快照。H238當時驗證器240/240 PASS');
console.log(JSON.stringify({
  latest_research_batch: summary.latest_research_batch,
  corpus: { sources: summary.sources, claims: summary.claims, group_events: summary.group_event_research_rows, member_events: summary.member_event_candidates, member_years: summary.verified_member_years },
  rosterScope: { records: register.counts.roster_scope_count_records, cohortPaths: register.counts.cohort_paths_with_scoped_count_evidence, namedLists: register.counts.scopes_with_complete_named_list, fullDenominatorsKnown: register.counts.cohort_paths_with_verified_full_roster_denominator },
  validation: { passed: validation.passed, failed: validation.failed },
}, null, 2));
