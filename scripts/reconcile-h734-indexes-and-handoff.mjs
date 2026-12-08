import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const write = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const requireValue = (condition, message) => { if (!condition) throw new Error(message); };
const addSortedYear = (array, year) => {
  if (!array.includes(year)) array.push(year);
  array.sort((a, b) => Number(a) - Number(b));
};
const prepend = (path, block, marker) => {
  const current = existsSync(path) ? readFileSync(path, 'utf8') : '';
  if (current.includes(marker)) return;
  writeFileSync(path, current ? `${block.trimEnd()}\n\n---\n\n${current}` : `${block.trimEnd()}\n`, 'utf8');
};

const sourceId = 'AKB15-S364';
const claimId = 'AKB15-C2316';
const eventId = 'ske48-2015-jurina-ske-only-radio-announcement';
const memberEventId = 'akb15-member-ske48-only-announcement-d6bade0931c7';
const memberId = 'akb-person:d6bade0931c7';
const personYearId = `${memberId}@2015`;
const topicGroup = 'ske48_2015_exclusive_focus_announcement';

// H734 added a date-specific member-year record. Synchronize its duplicated
// person/cohort/candidate/date indexes without converting point presence into tenure.
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const coverage = read(coveragePath);
const person = coverage.members.find((row) => row.id === memberId);
const yearRow = coverage.member_years.find((row) => row.id === personYearId);
const skeCohort = coverage.cohorts.find((row) => row.cohort_label === 'SKE48 1期');
requireValue(person && yearRow && skeCohort, 'H734 member/year/cohort rows must exist before index reconciliation.');
requireValue(yearRow.counted_topic_ids?.length === 1 && yearRow.counted_topic_ids[0] === topicGroup, 'H734 must contribute exactly one source-backed topic to the 2015 person-year.');
requireValue(yearRow.required_topic_count === 2 && yearRow.coverage_status === 'below_minimum_no_forced_followup', 'H734 must remain below the shared two-topic target without forcing more research.');

addSortedYear(person.membership_years_verified, 2015);
person.coverage_status_by_year['2015'] = 'below_minimum_no_forced_followup';
person.event_count_by_verified_year['2015'] = 1;
person.event_count_by_verified_year = Object.fromEntries(Object.entries(person.event_count_by_verified_year).sort(([a], [b]) => Number(a) - Number(b)));
const candidate = {
  id: memberEventId,
  event_date: '2015-10-21',
  event_year: 2015,
  kind: 'public_radio_announcement_of_ske48_exclusive_direction',
  topic_group: topicGroup,
  source_ids: [sourceId],
  verification_status: 'Contemporaneous ORICON report; one public radio activity and statement date only; formal end of concurrent AKB48 affiliation was undecided.',
  counted_toward_member_year_target: true,
};
const candidateAlreadyPresent = person.member_event_candidates.some((row) => row.id === memberEventId);
if (!candidateAlreadyPresent) person.member_event_candidates.push(candidate);

const activity = {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2015-10-21',
  interval_type: 'one-date publicly reported radio appearance during SKE48/AKB48 concurrent affiliation; SKE48-focused direction announced',
  source_ids: [sourceId],
  verification_status: 'Contemporaneous ORICON report; one event-day activity and public statement only; the administrative end date of the concurrent AKB48 assignment was undecided in the article.',
  scope: 'This point presence does not establish a formal joining or departure date, year-round service, or continuous membership before or after October 21, 2015.',
};
if (!person.membership_intervals_verified.some((row) => row.activity_presence_at === activity.activity_presence_at && row.source_ids.includes(sourceId))) person.membership_intervals_verified.push(activity);
const cohortMembership = person.cohort_memberships.find((row) => row.cohort_label === 'SKE48 1期');
if (cohortMembership) {
  addSortedYear(cohortMembership.membership_years_verified, 2015);
  if (!cohortMembership.membership_intervals_verified.some((row) => row.activity_presence_at === activity.activity_presence_at && row.source_ids.includes(sourceId))) cohortMembership.membership_intervals_verified.push(structuredClone(activity));
  if (!cohortMembership.verification_status.some((item) => item.includes('2015-10-21 ORICON'))) cohortMembership.verification_status.push('2015-10-21 ORICON reports one public radio appearance and an announced SKE48-focused direction; the concurrent AKB48 appointment end date was undecided, and no continuous interval is inferred.');
}
skeCohort.member_event_candidate_record_count = person.member_event_candidates.length;
skeCohort.member_event_candidate_ids = person.member_event_candidates.map((row) => row.id);
addSortedYear(skeCohort.member_year_record_ids, personYearId);
skeCohort.known_verified_member_year_count = skeCohort.member_year_record_ids.length;
coverage.counts.source_member_event_candidate_rows += candidateAlreadyPresent ? 0 : 1;
coverage.updated_at = '2026-11-24';
write(coveragePath, coverage);
const r15SummaryPath = 'output/r15-summary.json';
if (existsSync(r15SummaryPath)) {
  const summary = read(r15SummaryPath);
  summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
  summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
  summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
  summary.member_year_coverage.source_member_event_candidate_rows = coverage.counts.source_member_event_candidate_rows;
  write(r15SummaryPath, summary);
}

// The comparison and assignment ceiling are recorded as actually used: one
// source-complete family was assessed, with no invented alternatives.
const reconciliationPath = 'data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h734.json';
const reconciliation = read(reconciliationPath);
reconciliation.selection.candidate_families_compared = 1;
reconciliation.selection.alternatives_considered = [];
reconciliation.budget.candidate_comparison_pool = 1;
reconciliation.budget.remaining_topic_assignment_slots_before = 1688;
reconciliation.budget.remaining_topic_assignment_slots_after = 1689;
reconciliation.member_year_delta.Matsui_2015.status = 'below_minimum_no_forced_followup';
write(reconciliationPath, reconciliation);

// Date register: one public-work topic point, no membership interval.
const registerPath = 'data/research/2026-10-25-member-chronology/member-roster-register.json';
const roster = read(registerPath);
const registerFact = {
  member_id: memberId,
  cohort_label: 'SKE48 1期',
  cohort_path_labels: ['SKE48 1期'],
  fact_type: 'source_linked_lifecycle_topic_date',
  date_value: '2015-10-21',
  date_precision: 'day',
  event_kind: 'public_radio_announcement_of_ske48_exclusive_direction',
  topic_group: topicGroup,
  source_ids: [sourceId],
  status: 'Contemporaneous ORICON report records a live radio appearance and public SKE48-focused direction; one date only, with the concurrent appointment end date undecided.',
  interpretation: 'This is one source-linked public activity/topic date, not a joining/departure date, confirmed administrative change date, or continuous membership interval.',
};
const registerFactAlreadyPresent = roster.date_evidence.some((row) => row.member_id === memberId && row.topic_group === topicGroup);
if (!registerFactAlreadyPresent) roster.date_evidence.push(registerFact);
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.sourced_lifecycle_topic_date_fact_count = roster.date_evidence.filter((row) => row.fact_type === 'source_linked_lifecycle_topic_date').length;
const rosterCohort = roster.cohorts.find((row) => row.cohort_label === 'SKE48 1期');
requireValue(rosterCohort, 'H734 SKE48 1期 canonical cohort row is missing from the date register.');
rosterCohort.date_presence_member_year_records += registerFactAlreadyPresent ? 0 : 1;
rosterCohort.sourced_lifecycle_topic_date_fact_count = roster.date_evidence.filter((row) => row.cohort_label === 'SKE48 1期' && row.fact_type === 'source_linked_lifecycle_topic_date').length;
roster.updated_at = '2026-11-24';
write(registerPath, roster);

// Internal date-evidence decision ledger.
const approvalsPath = 'data/research/2026-10-25-member-chronology/member-date-evidence-approvals.json';
const approvals = read(approvalsPath);
if (!approvals.records.some((row) => row.id === 'H734-jurina-2015-radio-activity')) approvals.records.push({
  id: 'H734-jurina-2015-radio-activity',
  event_date: '2015-10-21',
  topic_group: topicGroup,
  kind: 'date_specific_public_member_media_work_and_career_direction_statement',
  source_ids: [sourceId],
  claim_ids: [claimId],
  expected_member_names_ja: ['松井珠理奈'],
  decision: 'approved_as_single_day_public_activity_presence',
  scope_note: 'ORICON directly reports one live radio appearance and public statement. The article says the date for ending her concurrent AKB48 assignment was undecided; preserve one date only and do not infer continuous membership, private motivation, or universal fan response.',
});
write(approvalsPath, approvals);

const acceptance = [
  ['H734-A', '先凍結growth-0.83及其life snapshot，再啟用0.84；save schema維持1，所有舊版本路由保留。', 'output/h734/frozen-v83-sha256.json; src/sim/engine.ts; src/sim/save.ts'],
  ['H734-B', '只在2015-10-22報道公開後提供新聞遭遇，並把10月21日深夜電台事件日與10月22日刊出日分開。', 'AKB15-S364; src/world/akb-moments-v73.ts'],
  ['H734-C', '公開引語及職涯方向歸因ORICON；正式解除AKB48兼任日期仍標示當時未定。', 'AKB15-S364; AKB15-C2316; src/world/akb-moments-v73.ts'],
  ['H734-D', '2008《大声ダイヤモンド》W Center只作2015文章的回顧，不倒灌成每位玩家當年已知。', 'AKB15-S364; src/sim/akb-life.ts'],
  ['H734-E', '保留松井珠理奈的SKE48 1期出身／活動路徑；event roster只增一日日期scope，不將她改列AKB48 numbered generation。', 'src/world/akb-members-v43.ts; member-events.json'],
  ['H734-F', '玩家可免費讀報、並列2008與2015個人時間線、保存日期或略過；無出席、收聽、消費或請假結果假設。', 'src/sim/akb-life.ts'],
  ['H734-G', '既有2008讀報記憶只開啟玩家自有回憶分支；2015新飯有不補造早年入坑的獨立入口。', 'src/sim/akb-life.ts'],
  ['H734-H', '選項只改變玩家興趣／讀報記憶；沒有真實成員對玩家的私人回應或全體粉絲一致反應。', 'src/sim/akb-life.ts'],
  ['H734-I', '遊戲觸發機率明示為參數，不冒充日本收聽率、新聞觸及率或粉絲比例；海外即時可達性維持unknown。', 'src/world/akb-moments-v73.ts'],
  ['H734-J', '新增松井珠理奈2015人年只計一個有來源的日期topic，2-topic最低參考線仍未達，不強迫追補。', 'member-year-coverage.json; member-roster-register.json'],
  ['H734-K', 'coverage人年、成員候選清單、日期名冊與SKE48 1期 cohort計數一致，保留完整分母unknown。', 'member-year-coverage.json; member-roster-register.json'],
  ['H734-L', '重用S364；本批新增0 source、1 claim、1 group event、1 member event、1 member-year及1 moment。', 'sources.json; claims.json; events.json; member-events.json'],
  ['H734-M', '中央歷史事件仍標research_only；只有runtime互動matrix標partial mechanism。', 'events.json; config/qa/history-interaction-matrix.json'],
  ['H734-N', '新增獨立H734 playable/history matrix列，所有criteria均runtime_verified=false。', 'config/qa/playable-slice-matrix.json; config/qa/history-interaction-matrix.json'],
  ['H734-O', '候選比較如實只計1個有來源的family；不虛構三個比較對象，reserve維持18 families／50 leads。', reconciliationPath],
  ['H734-P', '2015人年低於最低題材參考數；總人年下界與完整分母不混寫，research-only不算玩法完成。', 'member-year-coverage.json; runtime-vertical-slice-h734.json'],
  ['H734-Q', 'code-wired、靜態核對、R15研究驗證與真正遊戲實玩／存檔驗證分開報告。', 'docs/qa/h734-ske-exclusive-report.md'],
];
const feature = {
  id: 'H734-2015-jurina-ske-exclusive-report-callback',
  title: 'Connect Matsui Jurina’s 2015 public SKE48-focused announcement to her 2008 W Center history as optional player-specific news memories',
  status: 'runtime_code_wired_unverified',
  scope: 'A Japan-scope, 2015-10-22 ORICON news encounter reports a late-night 2015-10-21 public radio statement. The player can read, compare dates, save, or skip. The article states that the formal end date for the concurrent AKB48 affiliation was undecided. The 2008 W Center connection is a retrospective within the 2015 article; it is not universal knowledge or player memory.',
  acceptance: acceptance.map(([id, criterion, source]) => ({ id, criterion, source, implemented: true, runtime_verified: false })),
  runtime_verified: false,
  evidence: [sourceId, claimId, eventId, memberEventId, personYearId, 'src/world/akb-moments-v73.ts', 'src/world/akb-members-v43.ts', 'src/sim/akb-life.ts', 'src/sim/engine-v83.ts', 'src/sim/akb-life-v83.ts', 'src/sim/engine.ts', 'src/sim/save.ts'],
  verification_note: 'Static source/data/code/route/matrix/backup audit only; no TypeScript compile, build, tests, browser, gameplay, save/load, old-save import, or replay verification.',
};
const playablePath = 'config/qa/playable-slice-matrix.json';
const playable = read(playablePath);
playable.engine_version = 'growth-0.84.0';
playable.updated_at = '2026-11-24';
const featureIndex = playable.features.findIndex((row) => row.id === feature.id);
if (featureIndex >= 0) playable.features[featureIndex] = feature;
else playable.features.unshift(feature);
write(playablePath, playable);

const historyPath = 'config/qa/history-interaction-matrix.json';
const history = read(historyPath);
history.date = '2026-11-24';
history.runtime = 'growth-0.84.0';
const h734HistoryRow = {
  id: 'H734',
  title: '2015 松井珠理奈公開宣布以SKE48專任方向發展：回看2008 W Center的新飯／老飯分岔',
  year_range: '2008–2015',
  claim_ids: [claimId],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '重開既有ORICON同期報道S364，新增一項claim、group event、member event及松井珠理奈2015一日活動topic；未建立行政離任日期或連續在籍。',
  runtime_status: 'partial_mechanism',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.84.0',
  acceptance_contract: 'At 2015-10-22 or later, offer optional reading of ORICON’s report of Matsui Jurina’s late-night 2015-10-21 live-radio appearance and SKE48-focused public direction. Preserve the article’s statement that the formal end date of her concurrent AKB48 affiliation was undecided. The 2008 大声ダイヤモンド W Center appears only as a retrospective in the 2015 report; show a callback only if the player has a 2008 personal memory, while a 2015 new fan may discover the history then. Add only an event-scoped SKE48 1期 member appearance, not an AKB48 generation reassignment or tenure interval. Choices are free read/compare/save/skip; no listening, attendance, travel, purchase, leave approval, private member reaction, universal fan response, or overseas reach is inferred. Exposure chance 0.24 is a simulation parameter, not historical audience data. Static code-wired only; runtime/save/replay/build/browser/gameplay unverified.',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${claimId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    `data/research/2026-10-25-akb-milestones/member-events.json#${memberEventId}`,
    `data/research/2026-10-25-member-chronology/member-year-coverage.json#${personYearId}`,
    'data/research/2026-10-25-member-chronology/member-roster-register.json',
    'src/world/akb-moments-v73.ts',
    'src/world/akb-members-v43.ts',
    'src/sim/akb-life.ts',
  ],
  note: 'One source-backed member-year topic out of a non-mandatory two-topic reference target. It does not count as 1期–7期 AKB generation work; 松井珠理奈 remains under SKE48 1期. Full roster and member-year denominators remain unknown.',
};
const historyIndex = history.rows.findIndex((row) => row.id === 'H734');
if (historyIndex >= 0) history.rows[historyIndex] = h734HistoryRow;
else history.rows.unshift(h734HistoryRow);
history.counts.rows = history.rows.length;
history.counts.checks = history.rows.length;
history.counts.fully_verified_contracts = history.rows.filter((row) => row.runtime_status === 'full').length;
history.counts.partial_mechanism = history.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
history.counts.gap = history.rows.filter((row) => row.runtime_status === 'gap').length;
history.counts.reference_study_only = history.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
history.counts.runtime_verified_contracts = history.rows.filter((row) => row.runtime_verified === true).length;
write(historyPath, history);

const vertical = {
  id: 'H734',
  date: '2026-11-24',
  status: 'runtime_code_wired_unverified',
  runtime_verified: false,
  base_to_addition: {
    baseline: { package: '0.83.0', engine: 'growth-0.83.0', moments: 'v72', members: 'v42', playable_features: 150, history: { rows: 588, checks: 588, partial_mechanism: 64, gap: 522, reference_study_only: 2, runtime_verified: 0 }, known_member_year_rows: 1330, known_lower_bound_meeting_reference_target: 526, remaining_topic_assignment_slots: 1688, candidate_reserve: { families: 18, assignment_leads: 50 } },
    additions: { package: '0.84.0', engine: 'growth-0.84.0', moments: 'v73', members: 'v43', new_runtime_moments: 1, playable_features: 151, history: { rows: 589, checks: 589, partial_mechanism: 65, gap: 522, reference_study_only: 2, runtime_verified: 0 }, sources_added: 0, sources_updated: 1, claims_added: 1, group_events_added: 1, member_events_added: 1, member_year_rows_added: 1, member_year_topic_credit_added: 1, member_year_rows_after: 1331, known_lower_bound_meeting_reference_target_after: 526, remaining_topic_assignment_slots_after: 1689, candidate_reserve: { families: 18, assignment_leads: 50 }, candidate_families_compared: 1 },
  },
  slice: { event_id: eventId, moment_id: 'ske48-jurina-exclusive-announcement-2015', member_event_id: memberEventId, member_year_id: personYearId, member: '松井珠理奈', cohort: 'SKE48 1期', counted_topics: 1, reference_target: 2, status: 'below_minimum_no_forced_followup', formal_concurrent_assignment_end_date: 'unknown_in_2015_ORICON_article', continuous_membership_interval_added: false, exposure: { countries: ['JP'], chance: 0.24, chance_semantics: 'simulation parameter only' } },
  compatibility: { frozen_version: 'growth-0.83.0', frozen_files: ['src/sim/engine-v83.ts', 'src/sim/akb-life-v83.ts'], freeze_hash_manifest: 'output/h734/frozen-v83-sha256.json', engine_dispatchers: ['create', 'resources', 'choiceReason', 'command'], save_schema: 1, previous_version_allowlist_kept: true, old_save_or_replay_loaded: false },
  candidate_budget: { existing_reserve_before: { families: 18, assignment_leads: 50 }, existing_reserve_after: { families: 18, assignment_leads: 50 }, comparison_pool: 1, hard_cap: 3, full_member_year_denominator: null },
  criteria: acceptance.map(([id, criterion, source]) => ({ id, criterion, source, implemented: true, runtime_verified: false })),
  verification: { static_audit: 'pending', r15_research_validator: 'pending', r15_baseline_failures: { passed: 433, failed: 221 }, new_failures: 'pending', cleared_failures: 'pending', gameplay: false, save_load: false, replay: false, build_or_test_suite: false },
  limits: ['The central group-history row remains research_only.', 'The 2015 member-year row has one topic and remains below the non-mandatory two-topic reference target.', 'The member-year denominator and overall completion percentage are unknown.', 'Code wiring and static checks are not runtime/gameplay/save/replay verification.'],
};
const verticalPath = 'data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h734.json';
if (existsSync(verticalPath)) requireValue(read(verticalPath).id === 'H734', 'Refusing to replace a different vertical-slice manifest.');
write(verticalPath, vertical);

const researchDoc = `# H734 研究｜松井珠理奈的「SKE専任」公開方向與2008 W Center回望\n\n## 史實與來源\n\n- **AKB15-S364｜ORICON，2015-10-22 04:10 JST**：[松井珠理奈、AKB兼任辞退「SKE専任、一本で行く」](https://www.oricon.co.jp/news/2061058/full/)。原文報道她於10月21日深夜直播出演《AKB48のオールナイトニッポン》，公開宣布以SKE48專任方向活動；並清楚寫明正式解除AKB48兼任的時期未定。本文將直播事件日和文章公開日分開，將公開方向和行政生效日分開。\n- 同篇ORICON文章回顧：松井珠理奈11歲加入SKE48後，於2008-10-22發售的AKB48第10張單曲《大声ダイヤモンド》與前田敦子擔任W Center。這是2015年文章提供的回顧，不表示每位玩家在2008年已知。\n- 可用短引句：**「SKE専任、SKE一本で行く」**。引句只呈現媒體記錄的公開發言，不延伸成對AKB48的否定、私人動機或所有粉絲的一致態度。\n\n## 玩法接線\n\n2015-10-22起，玩家可免費讀報、把2008與2015兩段公開時間線並列、保存報道日期，或略過。若玩家在2008年曾選擇《大声ダイヤモンド》消息，2015年能接回自己當年的閱讀記憶；若2015年才入坑，這則新聞會成為首次認識七年前W Center的入口。沒有前置記憶的玩家不會被補造早年經歷。\n\n卡片只在日本境內即時候選池；0.24是遊戲抽選參數，不代表歷史收聽率、全國觸及或粉絲比例。海外玩家即時接觸途徑未由S364確認。所有選項無消費、入場、請假、成員私人回應或現場收聽結果。\n\n## 成員／人年記錄\n\n松井珠理奈仍以「SKE48 1期」保存在統一名冊，不另建一個AKB48世代。加入一個2015-10-21的來源支持、日期限定公開活動scope；不設定加入／離隊／兼任解除日期，也不推定連續在籍。2015人年只記一個topic，低於非強制的2-topic參考目標，狀態保留below_minimum_no_forced_followup；不為湊數追問或重複計算。\n\n## 來源層級與驗證界線\n\n- 固定史實：同期ORICON對公開直播發言與正式日期未定的報道；2008 W Center屬同篇回顧。\n- 玩家記憶：完全由遊戲中的讀報／保存選擇構成。\n- 模擬參數：0.24遭遇權重，不能當作實際媒體觸及率。\n- 人年矩陣與中央事件資料仍保留research_only；本批已接入文字runtime code，但未實玩、未載入舊存檔、未測replay。\n\n資料與驗收：data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h734.json、config/qa/playable-slice-matrix.json、config/qa/history-interaction-matrix.json。`;
const qaDoc = `# H734 QA｜2015 松井珠理奈 SKE専任報道互動\n\n## 結果\n\n- **Static audit：待執行。**\n- **R15 research validator：待執行。** H733基線為433/654通過、221失敗；需按failure identity比較，不能只比較總數。\n- **runtime/gameplay/save/replay/build/tests：未執行。** 本文件不是實玩或相容性驗收。\n\n## 靜態驗收範圍\n\n1. 0.83 engine/life snapshot與SHA manifest完整；0.84 package／engine、moments v73、members v43為active，save schema仍1。\n2. 0.83舊版本仍可由四個dispatcher靜態路由；舊save allowlist保留，沒有實際載入。\n3. moment公開日不早於2015-10-22，並保留2015-10-21深夜事件日；來源短引句、官方日期未定及2008回顧有依據。\n4. 三種新response均接到interest／memory處理；2008回憶分支有條件，2015新飯可獨立讀報，並保留skip。\n5. 松井珠理奈只加SKE48 1期的一日event scope；無AKB generation重分類、離隊日或持續在籍假設。\n6. 成員摘要、2015 member-year、日期名冊、SKE cohort及global counters互相一致；reserve18/50、完整分母null。\n7. Playable／history matrix各新增H734一列；central event仍research_only，runtime_verified=0。\n\n## Known gaps\n\n2015人年1/2 topics；成員全體年度分母unknown；R15全庫已有221項failure，需要比對本批新增／清除項。沒有端到端事件、遊戲流程、存檔或replay證據。`;
prepend('docs/research/akb-2015-ske-exclusive-runtime-h734.md', researchDoc, '# H734 研究｜');
prepend('docs/qa/h734-ske-exclusive-report.md', qaDoc, '# H734 QA｜');

const progress = `# H734 最新進度｜2015 松井珠理奈宣布SKE48專任方向\n\n## 基線 → 本輪新增 → 實際驗證 → 下一個入口\n\nH733基線：active .83／moments v72／members v42、Playable150、History588/588/64/522/2/0、candidate reserve18/50、known member-years1,330、完整分母unknown → 重開既有ORICON同期報道S364，將2015-10-21深夜公開發言／10-22報道公開分開；新增一項claim、group event、member event、一個松井珠理奈2015人年topic與一張新moment；保留2008 W Center為報道回顧、兼任解除日期未定，並接入早飯回憶與2015新飯兩條免費讀報路 → 凍結.83後啟用.84／moments v73／members v43，schema1與舊版路由保留；成員摘要、date register、member-year與兩個QA矩陣已同步。**H734 static audit與R15 validator仍待本輪執行** → 下一入口：比較最多3個已索引候選，優先可直接覆蓋必然團體工作（單曲／作品紀錄／公開成員工作）且能接成玩家不同入坑時間的來源完整family；候選量不足即停止，不硬湊。\n\n## 已完成\n\n- ORICON原文直接重開：[2015-10-22報道](https://www.oricon.co.jp/news/2061058/full/)。文章載明珠理奈於前一晚直播電台宣布以SKE48專任方向活動，正式結束AKB48兼任的日期當時未定；同篇回顧2008《大声ダイヤモンド》W Center。未把公開意向寫成已生效離任。\n- 新增三個免費response：讀報、並列2008／2015個人時間線、保存日期；另保留一般略過。曾有2008個人讀報記憶者會接出自己的前後閱讀線；2015新飯可由文章回顧獨立認識2008。0.24抽選權重是遊戲參數；不推定收聽、粉絲情緒、全國觸及或海外即時可達。\n- 成員仍在統一成員資料表，cohort為SKE48 1期；新增一日activity scope，沒有新造正式加入／離隊／兼任解除日期。2015人年1個topic／最低參考2，標記below minimum且不強迫追補。\n- H734研究與QA：[研究稿](docs/research/akb-2015-ske-exclusive-runtime-h734.md)、[QA](docs/qa/h734-ske-exclusive-report.md)、[runtime manifest](data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h734.json)、[candidate reconciliation](data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h734.json)。\n\n## 計數、缺口與驗證\n\n- Active package／engine .84、moments v73、members v43、schema1；H734新增1 runtime moment；Playable151。\n- History589 rows／589 checks／65 partial mechanism／522 gap／2 reference-study-only／0 runtime-verified。H734列為partial mechanism，central event本身仍research_only。\n- 已知人年1,331；參考下限已達總數維持526；任務slot差額1689；candidate reserve18 families／50 leads；H734只比較1個family；完整人年分母及整體完成率unknown。\n- 寫前凍結.83 hash及29檔備份見output/h734/。本輪audit／R15尚待執行，不報PASS；其後也不得宣稱實玩、build、舊save載入或replay驗證。\n\n## 下一步\n\n執行專項靜態audit和指定R15 research validator；逐項比較H733 failure identity。然後依現有索引優先接一個有充分來源、能加快可玩核心的不同事件family；繼續把研究草稿與runtime完成分開。`;
prepend('PROGRESS.md', progress, '# H734 最新進度｜');

const tasks = `# 最新任務狀態 H734\n\n- [x] 重開ORICON 2015-10-22原文，分清10-21深夜公開發言、10-22文章日期、當時未定的AKB48兼任解除日期及2008 W Center回顧。\n- [x] 新增0.84 runtime code slice、三個免費新response及早飯／新飯記憶分支；freeze .83、保留四路舊版本入口與save schema1。此項僅code-wired，未實玩。\n- [x] 新增claim、group-event、member-event、date evidence及松井珠理奈@2015人年一個topic；成員仍列SKE48 1期，不推定連續在籍。\n- [x] 校正member-year人年摘要、topic候選、SKE cohort計數、date register與QA矩陣；H734人年1/2，below minimum，不強行湊數。\n- [x] H734 criteria 17項；Playable151；History589/589/65/522/2/0；完整分母unknown；candidate reserve18/50。\n- [ ] 執行H734 static audit並存檔。\n- [ ] 執行node scripts/validate-r15-research.mjs；對比H733的433/654 PASS、221 FAIL失敗集合，更新差異檔與report。\n- [ ] 繼續從既有索引最多比較3個候選family；按必納作品／工作與玩家不同入坑時間的可玩性優先，不作無界研究。\n- [ ] runtime verified仍0；沒有執行build、tests、browser、gameplay、save/load、舊存檔或replay。\n`;
prepend('TASKS.md', tasks, '# 最新任務狀態 H734');

const handoff = `# 最新交接 H734｜growth-0.84：2015 松井珠理奈公開SKE專任方向\n\n- Active package/engine 0.84／moments v73／members v43／schema1。growth-0.83固定於src/sim/engine-v83.ts及src/sim/akb-life-v83.ts；SHA見output/h734/frozen-v83-sha256.json；H734寫前29檔備份見output/h734/prewrite-2026-11-24/manifest.json。\n- S364 ORICON原文於2026-11-24直接重開；正文標2015-10-22 04:10，記前一晚直播發言並明言兼任解除日期未定。2008 W Center是同篇回顧。只引短語SKE専任、SKE一本で行く，不推定普遍粉絲情緒或私人動機。\n- 0.84 moment在2015-10-22可用，JP immediate audience；0.24是模擬抽選權重，不是歷史觸及率。三個response連到interest、read/save memory、conditional 2008 callback；2015新飯無前置記憶仍可第一次認識回顧，skip可用。沒有媒體觀看、入場、請假、購買或成員私人互動假設。\n- Members v43只新增松井珠理奈的SKE48 1期 event-day scope。人年@2015以一個ske48_2015_exclusive_focus_announcement topic計入，要求2、狀態below_minimum_no_forced_followup；沒有加入／兼任解除／離隊的連續日期。\n- Reconciliation與coverage、member roster date evidence/cohort、member-year lists已同步；candidate family比較數實為1，reserve維持18/50。Playability151；History589/589/65/522/2/0；已知人年1331／參考下界526／1689 slots，分母null。\n- 本輪H734 static audit與R15 validator待跑。H733 baseline為433/654 PASS、221 FAIL，H119/H624/H347 PASS；R15報告需逐項ID對比，不可只看總數。output/h734/' + 。\n- Details: docs/research/akb-2015-ske-exclusive-runtime-h734.md、docs/qa/h734-ske-exclusive-report.md、data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h734.json。\n\n## 下一入口\n\n跑完本批專項靜態audit及R15研究驗證後，從已索引題材比較最多3個來源完整family；優先作品發布／銷量紀錄／公開成員工作與成員年分布有關內容。只需達成目前玩家內容品質的足量，不追求把所有member-year slot補滿。不要跑build、TypeScript、tests、browser、gameplay、save/load、舊存檔或replay。\n`;
prepend('CODEX_HANDOFF.md', handoff, '# 最新交接 H734｜');

const debug = `# 最新Debug交接 H734｜growth-0.84\n\n- src/sim/engine-v83.ts、src/sim/akb-life-v83.ts於H734寫前凍結；hash在output/h734/frozen-v83-sha256.json。.83為.84前版本，create/resources/choiceReason/command四路及save schema1 aliases保留；只靜態檢查，未載入舊檔。\n- Active moment chain v73 adds ske48-jurina-exclusive-announcement-2015；member v43 clones v42 and adds only a date-bounded event scope. akb-life.ts adds 3 typed response IDs, response set, choice logic, interest handling, event handler, personal memory echo, and 2008/new-fan branch.\n- 史實日期：live radio 2015-10-21 late night, article available 2015-10-22; formal end date undecided. Event remains research_only in central history corpus.\n- member-year-coverage.json now aligns person-year @2015, profile years/status/event count/member candidates, SKE48 1期 cohort IDs/counts, and member-roster-register.json date evidence counts. Topic count 1/2; do not change to 2 without new source and distinct event.\n- Matrices and H734 manifests have 17 criteria; all runtime_verified=false. Playable151; History589/589/65/522/2/0.\n- Static audit/R15 validator not yet run as of handoff authoring. After running, compare report identities with H733; expected baseline 433 PASS/221 FAIL is historical, not H734 result.\n- Do not run TypeScript/build/tests/browser/gameplay/save-load/replay under the active project constraints. No runtime compatibility claim.\n`;
prepend('DEBUG_HANDOFF.md', debug, '# 最新Debug交接 H734｜');

const sourceSummary = `# H734來源狀態｜2015 松井珠理奈公開SKE專任方向\n\n- **AKB15-S364**：[ORICON，2015-10-22 04:10](https://www.oricon.co.jp/news/2061058/full/)，2026-11-24直接重開。文章記錄松井珠理奈在10月21日深夜直播《AKB48のオールナイトニッポン》時宣布以SKE48專任方向活動，並寫明正式解除AKB48兼任時期未定；同篇回顧2008-10-22發售的「大声ダイヤモンド」由前田敦子與松井擔任W Center。引文限短語，其他敘述用歸因轉述。\n- **AKB15-C2316**將直播事件日、文章刊出日、公開方向和行政效期分開；不建立連續在籍、不推定全體粉絲反應。\n- 重用S364；新增claim、group event、member event、2015 date-presence/member-year各1。成員仍以SKE48 1期 cohort保存；一年topic 1/2，無強制追補；候選reserve18/50。central event仍research_only。\n- 詳細見[H734研究](docs/research/akb-2015-ske-exclusive-runtime-h734.md)、[QA](docs/qa/h734-ske-exclusive-report.md)及runtime-vertical-slice-h734.json。\n`;
prepend('SOURCE_INVENTORY.md', sourceSummary, '# H734來源狀態｜');

const researchSummary = `# H734研究批次｜2015松井珠理奈公開SKE專任方向與2008回顧\n\nORICON 2015-10-22報道回顧松井珠理奈於前一晚直播發言、宣布以SKE48專任方向活動，正式解除AKB48兼任的時期未定；同篇將2008年《大声ダイヤモンド》W Center串回2015的讀報上下文。三個免費選項把已在2008留有記憶的老飯與2015新飯分開處理；玩家只能改變自己的注意、讀報或保存記憶。\n\nH734 active .84／moment v73／member v43；新增一張新聞moment與一個松井珠理奈2015 date-specific public-activity member-year topic。歷史列保持research_only；人年1/2，candidate reserve18/50，完整分母unknown。研究、靜態接線、實玩分開：H734具體驗證結果見PROGRESS.md及docs/qa/h734-ske-exclusive-report.md。\n`;
prepend('RESEARCH_REPORT.md', researchSummary, '# H734研究批次｜');

const readme = `# 最新版本｜H734 active growth-0.84\n\nH734把ORICON 2015-10-22對松井珠理奈前一晚《AKB48のオールナイトニッポン》公開聲明的報道，做成可選讀報遭遇；正式解除AKB48兼任日期仍保留當時未定。文章回顧她在2008《大声ダイヤモンド》與前田敦子擔任W Center：若玩家當年留有自己的讀報記憶，會接成七年後回聲；2015新飯則可在此首次認識往事。玩家可免費讀報、比較時間線、保存日期或略過；不推定收聽、入場、購買、假期、私人成員反應、粉絲共識或海外即時到達。\n\nActive growth-0.84.0／moments v73／members v43／save schema 1；凍結.83並保留舊版路由。H734新增1 moment、3個response、17項靜態acceptance criteria；重用1筆ORICON source，新增1 claim／1 group event／1 member event／1 member-year topic。松井珠理奈仍以SKE48 1期來源路徑保存；2015一日activity scope只提供一個topic，低於非強制2-topic參考線。Playable151；History589/589/65/522/2/0；candidate reserve18/50；已知人年1,331／526／1,689，完整分母與整體完成率unknown。H734 audit及R15驗證結果稍後更新；目前不宣稱實玩或存檔驗證。\n\n詳見[H734研究](docs/research/akb-2015-ske-exclusive-runtime-h734.md)、[QA](docs/qa/h734-ske-exclusive-report.md)、[來源索引](SOURCE_INVENTORY.md)、[進度](PROGRESS.md)及[交接](CODEX_HANDOFF.md)。\n`;
prepend('README.md', readme, '# 最新版本｜H734 active growth-0.84');

console.log('H734 chronology, roster, candidate budget, playable/history matrices and handoff documents reconciled.');
