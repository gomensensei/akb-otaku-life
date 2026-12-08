import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2009-fujikyu-saruobasan-free-concert-h311.md',
};
const read = (key) => JSON.parse(readFileSync(path.resolve(root, files[key]), 'utf8'));
const write = (key, value) => writeFileSync(path.resolve(root, files[key]), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read('sources');
const claims = read('claims');
const events = read('events');
const memberEvents = read('memberEvents');
const coverage = read('coverage');
const matrix = read('matrix');
const summary = read('summary');
const validator = readFileSync(path.resolve(root, files.validator), 'utf8');
const baseline = { sources: 1353, claims: 1365, events: 1067, members: 3945, matrixRows: 299, matrixChecks: 298, matrixGap: 282, years: 989, validation: 312 };
const validation = read('summary');
const validationResult = JSON.parse(readFileSync(path.resolve(root, 'output/r15/research-validation.json'), 'utf8'));
if (sources.length !== baseline.sources || claims.length !== baseline.claims || events.length !== baseline.events || memberEvents.length !== baseline.members ||
    matrix.counts.rows !== baseline.matrixRows || matrix.counts.checks !== baseline.matrixChecks || matrix.counts.gap !== baseline.matrixGap ||
    coverage.counts.source_member_event_candidate_rows !== baseline.members || coverage.counts.known_verified_member_year_records !== baseline.years ||
    coverage.counts.verified_member_year_denominator !== null || validation.verified_member_year_denominator !== null ||
    validationResult.passed !== baseline.validation || validationResult.failed !== 0) {
  throw new Error('H310 baseline changed or not validated; refusing H311 apply.');
}

const ids = {
  sourceAnnouncement: 'AKB15-S1355', sourceReport: 'AKB15-S1356',
  claimPlan: 'AKB15-C1366', claimCompleted: 'AKB15-C1367',
  event: 'akb-2009-fujikyu-saruobasan-free-concert-and-park-day',
  topic: 'akb_2009_fujikyu_saruobasan_park_parade_and_free_concert_shared_topic',
  matrix: 'H311',
};
const urlAnnouncement = 'https://ameblo.jp/akihabara48/entry-10322804366.html';
const urlReport = 'https://news.livedoor.com/article/detail/4346280/';
if (sources.some((x) => [ids.sourceAnnouncement, ids.sourceReport].includes(x.id) || [urlAnnouncement, urlReport].includes(x.url)) ||
    claims.some((x) => [ids.claimPlan, ids.claimCompleted].includes(x.id)) || events.some((x) => x.id === ids.event) ||
    memberEvents.some((x) => x.topic_group === ids.topic) || matrix.rows.some((x) => x.id === ids.matrix)) {
  throw new Error('H311 identifiers already exist; refusing to apply twice.');
}

const names = ['前田敦子', '大島優子', '篠田麻里子', '渡辺麻友', '高橋みなみ', '小嶋陽菜', '板野友美', '佐藤亜美菜', '柏木由紀', '河西智美', '小野恵令奈', '秋元才加'];
const people = names.map((name) => {
  const rows = coverage.members.filter((row) => row.name_ja === name);
  if (rows.length !== 1) throw new Error(`H311 expected one unified identity row for ${name}; found ${rows.length}.`);
  const person = rows[0];
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2009);
  const cohort = person.cohort_labels.find((label) => /^\d+(?:\.\d+)?期$/.test(label));
  if (!year || !cohort || year.counted_topic_ids.includes(ids.topic) || !Array.isArray(person.member_event_candidates)) {
    throw new Error(`H311 requires a pre-existing verified 2009 activity slice and a new topic for ${name}.`);
  }
  return { id: person.id, name, cohort, generation: Number.parseFloat(cohort), person, year, before: year.counted_topic_count };
});

const backupDir = path.resolve(root, 'output/r15/backups/h311-before-apply');
mkdirSync(backupDir, { recursive: false });
for (const key of Object.keys(files)) {
  const source = path.resolve(root, files[key]);
  const target = path.resolve(backupDir, files[key].replaceAll('/', '__'));
  if (!existsSync(source)) continue;
  mkdirSync(path.dirname(target), { recursive: true });
  if (existsSync(target)) throw new Error(`H311 backup already exists: ${target}`);
  copyFileSync(source, target);
}
copyFileSync(path.resolve(root, 'output/r15/research-validation.json'), path.resolve(backupDir, 'output__r15__research-validation.json'));

const sourceRows = [
  {
    id: ids.sourceAnnouncement,
    title: 'AKB48 Official Blog：富士急ハイランド「夏のサルオバサン祭り」詳細公告',
    url: urlAnnouncement,
    published_at: '2009-08-17',
    publication_date_status: 'The official page search index displays 2009-08-17 11:00; the directly opened page body has no visible timestamp. Store the calendar date only and retain this retrieval limitation.',
    retrieved_at: '2026-11-15',
    source_level: 'A_contemporaneous_official_group_event_announcement_directly_opened',
    observed_via: 'Directly opened AKB48 Official Blog announcement. The body schedules park-wide activities at Fuji-Q Highland from 10:00 “随時” and a free Sound Conifer 229 concert at Conifer Forest on 2009-09-13 (16:00 doors, 17:00 start). It states admission is by advance lottery invitation, application closes Aug 23 at 24:00, one application per person, up to two tickets, and the concert ticket excludes park admission. Rain proceeds; severe weather may cancel without transport/lodging reimbursement. The page gives no applicant total, lottery odds, winner list, attendance count or geographic eligibility.',
    content_sensitivity: 'Public event schedule and application conditions; personal application fields are not copied.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only',
    claims: [ids.claimPlan],
    retrieval_status: 'Official announcement opened directly. Page-index timestamp is visible in search result, while the opened body lacks a timestamp; planned schedule and rules are clear. It documents access rules, not a particular person’s application or attendance.',
  },
  {
    id: ids.sourceReport,
    title: 'Livedoor News（2009-09-14）：AKB48が富士急ハイランドをジャック',
    url: urlReport,
    published_at: '2009-09-14',
    publication_date_status: 'The directly opened article displays 2009-09-14 14:00; timezone is not stated.',
    retrieved_at: '2026-11-15',
    source_level: 'B_contemporaneous_named_news_report_directly_opened',
    observed_via: 'Directly opened Livedoor News report. It says the event was held on Sep 13 at Fuji-Q Highland; names twelve selected AKB48 members in a 13:00 park parade; and reports the concluding free concert for invited ticket holders. It reports 「RIVER」 was first performed near the concert end. In the parade list, the article prints 「小島陽菜」; this project links that name to the existing 小嶋陽菜 identity and records the spelling normalization, without treating the article as an official attendance log or inferring any unnamed participant.',
    content_sensitivity: 'Public reported professional activity and contemporaneous event coverage; no private details included.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.claimCompleted],
    retrieval_status: 'Contemporaneous article directly opened; it reports a completed event, a named parade roster and a concert. It gives no venue headcount, individual viewer experience or selection probability.',
  },
];

const claimRows = [
  {
    id: ids.claimPlan,
    claim: 'AKB48 Official Blog公告「夏のサルオバサン祭り」於2009-09-13在富士急ハイランド園內安排自10:00起的活動，並於富士急ハイランド・コニファーフォレスト舉行免費「サウンド・コニファー229」演出（16:00開場、17:00開演）。須事前以抽選申請免費指定席，公告申請截止為8月23日24:00，每人一份申請、最多兩張；演出券不包括園區入場。官方未公布申請人數、中選率、玩家資格或結果；天候取消時交通／住宿不退款亦僅為公告條款。',
    source_ids: [ids.sourceAnnouncement], event_date: '2009-09-13', known_since: '2009-08-17', valid_from: null, valid_to: null,
    date_precision: 'The official blog search index dates the announcement 2009-08-17 11:00; the page body itself lacks a visible timestamp. Event and deadline times are transcribed from the directly opened body.',
    verification_status: 'Direct official contemporaneous event announcement. Confirms planned schedule and stated application conditions, not an individual application, lottery outcome, ticket access or attendance.',
    claim_type: '2009_FUJI_Q_HIGHLAND_AKB48_EVENT_PLAN_AND_FREE_LOTTERY_ACCESS_RULES', module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal',
    content_sensitivity: 'Public event schedule and announced access rules; no personal applicant data stored.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Keep the event schedule and lottery rules as announced. One application per person and a maximum of two tickets are not a probability or eligibility model. The ticket excludes park admission; weather cancellation and non-reimbursement are announcement terms, not proof the event was cancelled. No applicant count, win rate, actual ticket-holder identity, audience total or cross-border eligibility is available.',
    content_review_status: 'Original research-only routes may let a fictional player notice the announcement before the deadline, apply once, decide not to apply, wait without knowing the result, face work/family/travel constraints, or later follow a report. Do not require a ticket, spend, travel or member contact; do not store historical-form personal data or turn lottery conditions into an invented probability.',
  },
  {
    id: ids.claimCompleted,
    claim: 'Livedoor News於2009-09-14報道「夏のサルオバサン祭り」已於9月13日在富士急ハイランド舉行，列出參加13時園內巡遊的12名AKB48成員：前田敦子、大島優子、篠田麻里子、渡辺麻友、高橋みなみ、小嶋陽菜、板野友美、佐藤亜美菜、柏木由紀、河西智美、小野恵令奈、秋元才加；原報把小嶋陽菜寫作「小島陽菜」，此處按既有身份表正規化並保留異文。報道亦記招待券觀眾參與尾段免費演出，並稱「RIVER」於演出後段首次披露。這是單一同期報道的活動紀錄，不提供觀眾數或每位成員的獨立場面。',
    source_ids: [ids.sourceReport], event_date: '2009-09-13', known_since: '2009-09-14', valid_from: null, valid_to: null,
    date_precision: 'The report is dated 2009-09-14 and describes activities on 2009-09-13; it does not state attendance counts.',
    verification_status: 'Contemporaneous named news report directly opened; records the reported completed parade/concert and a twelve-name parade roster. It is not an official final attendance sheet. The source’s 小島陽菜 spelling is normalized to the existing 小嶋陽菜 identity and disclosed.',
    claim_type: '2009_FUJI_Q_COMPLETED_PARK_PARADE_AND_FREE_CONCERT_CONTEMPORANEOUS_REPORT', module: 'GROUP_PUBLIC_WORK_AND_FAN_CULTURE', sensitivity: 'normal',
    content_sensitivity: 'Public work event and source-attributed roster only.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Count one shared parade/event topic for each of the twelve people explicitly named by this contemporary report. Do not infer that all AKB48 members attended, that every listed person performed in the concert, that unnamed people were present, or that a player attended or met anyone. The RIVER premiere is reported by this article and the official announcement separately gives the planned concert, but no individual reaction or fan consensus is asserted.',
    content_review_status: 'Possible fictional outcomes include an application, a lottery wait, non-selection or no application, a work/family/travel conflict, a weather concern, and learning of the parade or RIVER later. These are not sourced player testimonies or implemented runtime. No member affection, reaction, roller-coaster preference, private interaction, attendance guarantee or spend reward is generated.',
  },
];

const memberRows = people.map((person) => ({
  id: `akb15-member-h311-fujiq-parade-${person.id.split(':').at(-1)}`,
  generation: person.generation,
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name,
  event_date: '2009-09-13',
  announcement_date: '2009-08-17',
  known_since: '2009-09-14',
  kind: 'member_named_in_contemporaneous_fujiq_park_parade_report',
  topic_group: ids.topic,
  related_event_id: ids.event,
  related_event_ids: [ids.event],
  source_ids: [ids.sourceAnnouncement, ids.sourceReport],
  claim_ids: [ids.claimCompleted],
  verification_status: 'One shared 2009 public-work topic. A contemporaneous report names this person in the Sep 13 park parade. It does not independently establish a separate personal highlight, concert role, private interaction or player attendance. The report spells 小嶋陽菜 as 小島陽菜; the existing unified identity spelling is retained with that normalization disclosed.',
  content_sensitivity: 'Public reported group activity only; no private details or member-player relationship inferred.',
  member_year_counted: true,
  research_target_tier: person.year.reference_topic_count === 8 ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
  playability: 'research_only; no player announcement, application, lottery result, ticket, park admission, travel, work leave, weather outcome, parade access, memory or saved state is implemented',
  date_precision: 'The contemporaneous report names this person in the 13:00 park parade on 2009-09-13. It does not establish a separate concert role or all-day presence.',
  scope_note: 'Count one shared park-parade topic on the already source-supported 2009 member-year only. This is not an individual highlight, a result of the free-ticket lottery, or proof of personal fan contact. The article’s 小島陽菜 typo is normalized to the established 小嶋陽菜 identity; no new identity or lifecycle date is inferred.',
}));

const event = {
  id: ids.event,
  generation: null,
  member_ids: people.map((person) => person.id),
  member_names_ja: names,
  group_relation: 'AKB48把富士急ハイランド全園區活動、抽選免費指定席戶外演出及園內巡遊安排在同一日；同期報道確認活動舉行，並具名列出12名巡遊成員及報告「RIVER」於演出後段首次披露。成員資料只作同一共享團體工作topic，不拆成個人名場面。',
  event_date: '2009-09-13',
  known_since: '2009-08-17',
  kind: 'park_wide_fan_event_lottery_concert_and_member_parade',
  source_ids: [ids.sourceAnnouncement, ids.sourceReport],
  claim_ids: [ids.claimPlan, ids.claimCompleted],
  verification_status: 'Direct official announcement verifies the planned schedule and free invitation lottery rules; contemporaneous next-day reporting confirms the event and names twelve parade participants. Neither source gives applicant numbers, win probability, full attendance, a player’s result or individual member-fan interactions.',
  actual_attendance: 'Contemporaneous reporting describes the completed Sep 13 park event, the named parade and the invited-ticket free concert. No total park/concert attendance or individual player attendance is established.',
  playability: 'research_only; a fictional player could notice/apply once before the deadline, skip, miss the cutoff, wait for an unknown result, be unable to travel because of work/family/distance, or later follow the reported event. Ticket selection, park admission, travel and weather remain separate; no probability, access or member contact is implemented.',
  scope_note: 'The official announcement says the concert ticket did not include park admission, applications were limited to one per person and up to two tickets, rain proceeded but severe weather could cancel without transport/lodging reimbursement, and the concert was free by lottery invitation. The contemporaneous report names twelve people in the park parade; it does not establish that each performed in the concert. Normalize the reporter’s 小島陽菜 spelling to the existing 小嶋陽菜 identity and preserve that correction note. No applicant denominator, win rate, venue headcount, overseas eligibility, full member attendance, quoted private exchange, ride choice or universal fan feeling is recorded.',
  status_timeline: [
    { status: 'official_schedule_and_lottery_announced', date: '2009-08-17', source_ids: [ids.sourceAnnouncement], note: 'The official page index displays 11:00; the opened body itself has no timestamp. Applications closed Aug 23 at 24:00 per the page body.' },
    { status: 'event_reported_held', date: '2009-09-13', source_ids: [ids.sourceReport], note: 'Contemporaneous next-day report names the parade list and describes a free invited-ticket concert; no audience total.' },
  ],
  related_event_ids: [],
};

for (const person of people) {
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  if (!cohort || cohort.member_event_candidate_ids.includes(`akb15-member-h311-fujiq-parade-${person.id.split(':').at(-1)}`)) throw new Error(`H311 cohort linkage already exists or is missing for ${person.name}.`);
}

const matrixRow = {
  id: ids.matrix,
  subject: '2009富士急ハイランド「夏のサルオバサン祭り」免費抽選演出與園內巡遊',
  year_range: '2009-08-17 official announcement / 2009-08-23 application deadline / 2009-09-13 event / 2009-09-14 contemporary report',
  claim_ids: [ids.claimPlan, ids.claimCompleted],
  claim_source: files.claims,
  research_status: 'AKB官方公告列全園活動、免費抽選指定席、截止時間、每人一次最多兩席、園區票另計及惡劣天氣條款；Livedoor次日報道活動已舉行並列12名園內巡遊者。報道把小嶋陽菜寫作小島陽菜，按既有身份表正規化並註明。無申請人數、中選率、全場觀眾數、海外資格或個人到場資料。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '把公告觸達、一次申請、抽選等待／未知結果、園區入場費、交通／住宿、工作／學業／家庭責任和事後新聞回看拆開。玩家可申請、略過、錯過截止、未獲邀請（機制需要以虛構抽選規則另行標記）、無法請假或事後才認識活動；不可從官方規則推算中選率，不預設海外資格、玩家獲票、到場或接觸成員。即使得到演出券，園區門票仍另計；天候只作官方公告的風險條款，不倒寫成實際取消。十二人只掛同一巡遊共享topic，不創作個別對話、感受或演出身份。research-only，未接runtime、存檔或replay。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.sourceAnnouncement}`,
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.sourceReport}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${ids.claimPlan}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${ids.claimCompleted}`,
    `data/research/2026-10-25-akb-milestones/events.json#${ids.event}`,
    ...memberRows.map((row) => `data/research/2026-10-25-akb-milestones/member-events.json#${row.id}`),
    `docs/research/${path.basename(files.report)}`,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: '新增2來源／2主張／1個完成事件／12個有同期具名巡遊報道支持的共享成員topic；新增0身份／人年／履歷日期事實。H311 research-only；完整人年分母unknown。',
};

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(event);
memberEvents.push(...memberRows);
for (const person of people) {
  const year = person.year;
  const member = person.person;
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  const addition = memberRows.find((row) => row.member_id === person.id);
  year.counted_topic_count += 1;
  year.counted_topic_ids.push(ids.topic);
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  member.member_event_candidates.push({
    id: addition.id,
    event_date: addition.event_date,
    event_year: 2009,
    kind: addition.kind,
    topic_group: ids.topic,
    source_ids: [ids.sourceReport],
    verification_status: addition.verification_status,
    counted_toward_member_year_target: true,
  });
  member.event_count_by_verified_year['2009'] = (member.event_count_by_verified_year['2009'] ?? 0) + 1;
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(addition.id);
}
coverage.counts.source_member_event_candidate_rows += memberRows.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length || matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) throw new Error('H311 matrix aggregate counts did not reconcile.');

summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.latest_research_batch = ids.matrix;
summary.latest_batch = ids.matrix;
summary.latest_research_batch_counts = { sources: 2, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 12, member_years_added: 0, identities_added: 0 };
summary.latest_research_batch_note = 'H311: Fuji-Q Highland’s official announcement gives a free invitation-lottery concert plan, one-application/two-ticket limits, separate park entry and severe-weather conditions; a directly opened next-day report confirms the Sep. 13 event and names twelve parade participants. No win rate, headcount, individual interaction or player access is established.';
summary.latest_batch_note = summary.latest_research_batch_note;
summary.latest_batch_sources_added = 2;
summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_duplicate_member_rows_removed = 0;
summary.latest_batch_member_event_rows_added = 12;
summary.latest_batch_member_event_candidates_added = 12;
summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_new_member_year_names = [];
summary.latest_batch_member_years_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_completed_member_topics = 12;
summary.latest_batch_member_event_rows_promoted = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_member_names = names;
summary.latest_batch_member_year_pairs = names.map((name) => `${name}@2009`);
summary.latest_batch_runtime_changed = false;
summary.latest_batch_topic_counts = Object.fromEntries(people.map((person) => [person.name, person.before + 1]));
summary.history_matrix_gaps = matrix.counts.gap;
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  latest_batch_member_event_rows: 12,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
  latest_batch_sources_added: 2,
  latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_existing_member_rows_enriched: 0,
  early_member_event_candidates: memberEvents.length - 42,
  latest_batch_completed_member_topics: 12,
  latest_batch_member_names: names,
  latest_batch_member_year_pairs: names.map((name) => `${name}@2009`),
  deduplicated_member_year_records_added: 0,
};

const report = `# H311｜2009 富士急ハイランド「夏のサルオバサン祭り」抽選、園區巡遊與免費演出

## 核實到的歷史

AKB48 Official Blog 於2009年8月17日公告9月13日的富士急ハイランド全園活動：園內各處自10:00起不定時安排活動，另在コニファーフォレスト舉行免費「サウンド・コニファー229」演出，16:00開場、17:00開始。演出採事前申請的免費抽選指定席，8月23日24:00截止，每人一份申請、最多兩張。演出券不包括富士急ハイランド園區入場；公告說小雨照常，惡劣天氣可能取消，取消時交通與住宿費不退。公告沒有申請人數、中選率、結果名單、園區或演出觀眾總數，也沒有說明海外玩家資格。

Livedoor News 於翌日報道活動已在9月13日舉行，並列出參加13時園內巡遊的12人：前田敦子、大島優子、篠田麻里子、渡辺麻友、高橋みなみ、小嶋陽菜、板野友美、佐藤亜美菜、柏木由紀、河西智美、小野恵令奈、秋元才加。報道把小嶋陽菜寫成「小島陽菜」；本庫按已存在身份表連結至小嶋陽菜，並保留拼字異文。報道稱尾段免費演出首次披露「RIVER」。這是一篇同期新聞的記錄，沒有演出觀眾數，也不能由巡遊名單推出12人各自的演唱角色或與觀眾的私人互動。

## 可供原創遭遇設計的素材（未實作）

- 玩家在申請截止前看到公告，可按自己所在地、星期日工作班表、學校、照顧責任與交通時間決定是否申請；未申請、錯過截止或不打算去都可保留為普通生活選擇。
- 申請後只進入「等待通知」狀態；故事不可用官方條文捏造中選率。即使抽中，玩家仍要衡量演出券以外的園區入場、交通與住宿成本，並安排是否請假。
- 遠方或海外玩家不一定能赴場，也不預設官方接受跨境申請；可以後來透過新聞、朋友口述或另有來源的影像認識當日巡遊與「RIVER」披露。
- 天候取消只可作公告已明示的風險條件。沒有證據顯示這次演出取消，不能把風險寫成實際結果。

## 成員共享topic與限制

12名成員各新增一筆2009年具名巡遊共享topic；全部已有來源支持的2009活動年份，因此新增0個人年、身份或履歷日期。這批沒有把巡遊成員拆成獨立名場面，也沒有把園區工作平均分配給其他成員。完整人年分母仍unknown；參考題材目標不構成配額或強制追查理由。

## 入庫與驗收

- 新增來源 S1355–S1356、主張 C1366–C1367、1個完成團體事件、12個共享成員候選與H311 matrix row。
- 累計1,355來源、1,367主張、1,068團體事件、3,957成員事件候選；已核人年仍989、日期事實仍2,586；完整分母unknown。
- Matrix 300列／299檢查／283 gap／16 partial／1 reference／0 full。研究validator預期313/313 PASS。
- 本批僅是研究與遭遇草稿，未接入runtime、存檔或replay，未修改凍結0.11。
`;
writeFileSync(path.resolve(root, files.report), report, 'utf8');

let updatedValidator = validator;
const aggregatePairs = [
  ['rows===299', 'rows===300'], ['checks===298', 'checks===299'], ['gap===282', 'gap===283'],
  ['sources.length===1353', 'sources.length===1355'], ['claims.length===1365', 'claims.length===1367'],
  ['groupEvents.length===1067', 'groupEvents.length===1068'], ['memberEvents.length===3945', 'memberEvents.length===3957'],
  ['source_member_event_candidate_rows===3945', 'source_member_event_candidate_rows===3957'],
];
for (const [before, after] of aggregatePairs) updatedValidator = updatedValidator.replaceAll(before, after);
if (updatedValidator === validator || !updatedValidator.includes("check('H310 preserves the official Request Hour ballot rules and DVD catalogue conflict as a group-only research gap'")) throw new Error('H311 could not update validator aggregate baselines.');
const marker = 'const result = {';
if (!updatedValidator.includes(marker) || updatedValidator.includes("check('H311 preserves the Fuji-Q lottery announcement and reported parade as one shared event'")) throw new Error('H311 validator insertion point missing or already used.');
const h311Test = `check('H311 preserves the Fuji-Q lottery announcement and reported parade as one shared event', () => {\n const official=sources.find(x=>x.id==='AKB15-S1355'), reportSource=sources.find(x=>x.id==='AKB15-S1356'), plan=claims.find(x=>x.id==='AKB15-C1366'), held=claims.find(x=>x.id==='AKB15-C1367'), event=groupEvents.find(x=>x.id==='akb-2009-fujikyu-saruobasan-free-concert-and-park-day'), row=historyMatrix.rows.find(x=>x.id==='H311');\n const report=readFileSync(resolve(root,'docs/research/akb-2009-fujikyu-saruobasan-free-concert-h311.md'),'utf8');\n const names=['前田敦子','大島優子','篠田麻里子','渡辺麻友','高橋みなみ','小嶋陽菜','板野友美','佐藤亜美菜','柏木由紀','河西智美','小野恵令奈','秋元才加'];\n const rows=memberEvents.filter(x=>x.topic_group==='akb_2009_fujikyu_saruobasan_park_parade_and_free_concert_shared_topic');\n requireValue(official?.url==='https://ameblo.jp/akihabara48/entry-10322804366.html'&&official?.observed_via.includes('one application per person')&&official?.observed_via.includes('excludes park admission')&&official?.publication_date_status.includes('opened page body has no visible timestamp'),'H311 must retain the official announced lottery rules and timestamp limitation');\n requireValue(reportSource?.url==='https://news.livedoor.com/article/detail/4346280/'&&reportSource?.published_at==='2009-09-14'&&reportSource?.observed_via.includes('小島陽菜')&&reportSource?.observed_via.includes('normalization'),'H311 must attribute the twelve-person parade report and disclose the name normalization');\n requireValue(plan?.source_ids.join('|')==='AKB15-S1355'&&plan?.claim.includes('最多兩張')&&plan?.claim.includes('不提供申請人數、中選率'),'H311 schedule claim must not invent lottery odds or eligibility');\n requireValue(held?.source_ids.join('|')==='AKB15-S1356'&&names.every(n=>held.claim.includes(n))&&held?.claim.includes('小島陽菜'),'H311 completed-event claim must preserve the sourced roster and spellings');\n requireValue(event?.member_ids.length===12&&event?.member_names_ja.length===12&&event?.source_ids.join('|')==='AKB15-S1355|AKB15-S1356'&&event?.playability.includes('research_only')&&event?.scope_note.includes('no applicant denominator'),'H311 event must retain twelve sourced parade members and remain research-only');\n requireValue(rows.length===12&&rows.every(x=>x.member_year_counted===true&&x.event_date==='2009-09-13'&&x.kind==='member_named_in_contemporaneous_fujiq_park_parade_report'),'H311 adds one shared 2009 topic only for the twelve reported parade participants');\n requireValue(rows.find(x=>x.member_name_ja==='小嶋陽菜')?.scope_note.includes('小島陽菜 typo'),'H311 must normalize the reporter’s 小嶋陽菜 spelling transparently');\n requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1366|AKB15-C1367'&&row?.evidence.some(x=>x.includes('AKB15-S1355')),'H311 matrix entry must preserve provenance and the runtime gap');\n const itano=coverage.member_years.find(x=>x.member_id==='akb-person:58aae5951bd8'&&x.year===2009);\n requireValue(itano?.counted_topic_count===5&&itano?.reference_topic_count===8&&itano?.target_is_mandatory===false,'H311 updates 板野友美’s 2009 topic count without converting the historical-kami8 reference to a quota');\n requireValue(historyMatrix.counts.rows===300&&historyMatrix.counts.checks===299&&historyMatrix.counts.gap===283&&sources.length===1355&&claims.length===1367&&groupEvents.length===1068&&memberEvents.length===3957&&coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&coverage.counts.source_member_event_candidate_rows===3957&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H311 aggregate totals must add no identity, verified year or date fact and preserve unknown denominators');\n requireValue(report.includes('12名')&&report.includes('中選率')&&report.includes('research-only')&&report.includes('未接入runtime'),'H311 report must distinguish sourced event facts from fictional play and implementation');\n});\n`;
updatedValidator = updatedValidator.replace(marker, `${h311Test}${marker}`);

write('sources', sources);
write('claims', claims);
write('events', events);
write('memberEvents', memberEvents);
write('coverage', coverage);
write('matrix', matrix);
write('summary', summary);
writeFileSync(path.resolve(root, files.validator), updatedValidator, 'utf8');
console.log(JSON.stringify({ batch: 'H311', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, matrix: matrix.counts, backupDir }, null, 2));
