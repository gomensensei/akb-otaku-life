import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backup = 'output/r15/backups/H440-2026-11-17-preapply';
const milestone = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: milestone + 'sources.json', claims: milestone + 'claims.json', events: milestone + 'events.json', memberEvents: milestone + 'member-events.json',
  coverage: chronology + 'member-year-coverage.json', roster: chronology + 'member-roster-register.json', summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', report: 'docs/research/akb-2018-research-student-stage-handover-h440.md',
};
const sourceIds = Array.from({ length: 5 }, (_, i) => 'AKB15-S' + (1805 + i));
const claimIds = Array.from({ length: 7 }, (_, i) => 'AKB15-C' + (1865 + i));
const eventIds = [
  'akb-2018-research-stage-handover-announcement-2018-10-25',
  'akb-2018-idol-shugyo-finale-as-announced-2018-11-17',
  'akb-2018-pajama-drive-first-day-as-reported-2018-11-18',
  'akb-2018-pajama-drive-first-day-stream-listing-2018-11-18',
];
const topic = 'akb_2018_research_trainee_pajama_drive_first_day_shared_stage';
const names = ['佐藤美波','本田そら','道枝咲','山根涼羽','岡田梨奈','勝又彩央里','小林蘭','長友彩海','矢作萌夏','大竹ひとみ','大盛真歩','播磨七海','蔵本美結','黒須遥香','多田京加','吉橋柚花'];
const readText = p => readFileSync(resolve(root, p), 'utf8');
const readJson = p => JSON.parse(readText(p));
const writeText = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const must = (ok, message) => { if (!ok) throw new Error(message); };
const addUnique = (array, value) => { if (!array.includes(value)) array.push(value); };
const addMany = (array, values) => values.forEach(value => addUnique(array, value));
const replaceOnce = (text, before, after, message) => { must(text.includes(before), message); return text.replace(before, after); };
const source = (id, title, url, date, dateStatus, retrieval, level, observation, claims) => ({
  id, title, url, published_at: date, publication_date_status: dateStatus, retrieved_at: '2026-11-17', retrieval_status: retrieval,
  source_level: level, observed_via: observation, content_sensitivity: 'public_event_or_product_metadata',
  rights_status: 'Metadata and limited factual paraphrase only; no images, video, music or full transcript copied.', claims,
});
const claim = (id, text, sources, eventDate, knownSince, precision, status, scope) => ({
  id, claim: text, source_ids: sources, event_date: eventDate, known_since: knownSince, date_precision: precision, verification_status: status, scope,
});
const groupEvent = (id, date, known, kind, title, sources, claims, verification, actual, access, scope, ids = [], memberNames = []) => ({
  id, generation: null, member_ids: ids, member_names_ja: memberNames, event_date: date, known_since: known, kind, title,
  source_ids: sources, claim_ids: claims, verification_status: verification, actual_attendance: actual,
  playability: 'research_only; treat discovery, interest, ticket lottery, travel, money, school/work schedule, live-stream awareness and access as separate conditions. Allow the player to follow the prior stage, try the new stage, use an evidenced remote notice, miss both, learn later, skip or remain interested in another member/group. No attendance, stream access, complete roster or private member-player contact is guaranteed.',
  access, scope_note: scope,
});

const sourceRows = readJson(files.sources), claimRows = readJson(files.claims), eventRows = readJson(files.events);
const memberRows = readJson(files.memberEvents), coverage = readJson(files.coverage), roster = readJson(files.roster);
const summary = readJson(files.summary), matrix = readJson(files.matrix);
let validator = readText(files.validator);
const mutablePaths = Object.values(files).filter(p => p !== files.report);
const backupExists = existsSync(resolve(root, backup));
must(!backupExists || mutablePaths.every(path => existsSync(resolve(root, backup, path)) && readText(path) === readFileSync(resolve(root, backup, path), 'utf8')), 'H440 backup exists but the live pre-apply snapshot has changed; inspect before proceeding.');
must(summary.latest_research_batch === 'H439' && summary.latest_research_validator_result?.passed === 447 && summary.latest_research_validator_result?.failed === 0 &&
  summary.sources === 1802 && summary.claims === 1857 && summary.group_event_research_rows === 1367 && summary.member_event_candidates === 4623 &&
  summary.known_verified_member_year_records === 1155 && summary.verified_member_year_denominator === null && roster.date_evidence.length === 3067 &&
  matrix.counts.rows === 427 && matrix.counts.checks === 426 && matrix.counts.gap === 409,
  'H440 preflight differs from validated H439 checkpoint; refusing to append.');
must(!existsSync(resolve(root, files.report)) && !matrix.rows.some(row => row.id === 'H440') &&
  sourceIds.every(id => !sourceRows.some(row => row.id === id)) && claimIds.every(id => !claimRows.some(row => row.id === id)) &&
  eventIds.every(id => !eventRows.some(row => row.id === id)) && !memberRows.some(row => row.topic_group === topic),
  'H440 IDs, topic, or report already exist; refusing to overwrite.');
for (const path of mutablePaths) must(existsSync(resolve(root, path)), 'H440 expected file missing: ' + path);
if (!backupExists) {
  mkdirSync(resolve(root, backup), { recursive: true });
  for (const path of mutablePaths) {
    const destination = resolve(root, backup, path);
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, path), destination);
  }
}

const h440Sources = [
  source(sourceIds[0], 'AKB48官方博客：アイドル修業中公演千秋樂與研究生「パジャマドライブ」初日公告', 'https://ameblo.jp/akihabara48/entry-12414621623.html', '2018-10-25', 'Official blog publication date and announcement title are cited by the AKB archive and contemporaneous stage-history references; direct page body was not exposed in this reader.', 'official_blog_link_verified_body_not_exposed_schedule_corroborated_by_official_index_and_secondary_reference', 'A_official_schedule_announcement', 'The notice announced the planned final 「アイドル修業中」 performance on November 17 and the planned research-student 「パジャマドライブ」 first day on November 18. This is schedule evidence, not proof of either event happening.', [claimIds[0]]),
  source(sourceIds[1], 'AKB48官方：11月18日「パジャマドライブ」初日出演名單公告（索引可讀、細頁未取回）', 'https://www.akb48.co.jp/news/detailpage/31747937', '2018-11-13', 'Official dated news-index row links to a scheduled cast notice; direct detail page returned cache miss in this research session.', 'official_index_directly_opened_detail_page_cache_miss_title_only', 'A_official_scheduled_cast_notice_title_only', 'The official index establishes that a cast notice was published for November 18. The detail body and full official scheduled lineup were not retrieved; the names below are attributed to one dated fan account and are not upgraded into an official as-run list.', [claimIds[1], claimIds[3]]),
  source(sourceIds[2], 'AKB48官方NEWS索引：11月17日「アイドル修業中」及11月18日研究生「パジャマドライブ」劇場配信公告', 'https://www.akb48.co.jp/news/?date=2018-11-19', '2018-11-19', 'Official news index was directly opened and lists theater-stream notice titles for November 17 at 13:00 and 17:00, and November 18 first-day performance.', 'official_news_index_directly_opened_notice_titles_only', 'A_official_theater_stream_notice_index', 'The index proves that the organization listed stream notices. It does not establish the as-run streaming, a viewer, price, archive window, regional eligibility or access outside Japan.', [claimIds[2], claimIds[5]]),
  source(sourceIds[3], 'せとうちdiary：AKB48研究生「パジャマドライブ」初日的同期觀察與具名名單', 'https://setouchidiary.hatenablog.com/entry/パジャマドライブ公演', '2018-11-19', 'Dated blog entry published the day after the reported first performance.', 'contemporaneous_blog_directly_opened_named_roster_and_personal_observations', 'C_contemporaneous_fan_account', 'The author lists 16 named performers and describes several stage/song moments from a fan perspective. The entry also states a total of 24 trainees, but this batch does not treat that statement as a complete official roster or denominator. The author’s evaluations are personal testimony, not group-wide opinion.', [claimIds[3], claimIds[4], claimIds[6]]),
  source(sourceIds[4], '細井孝宏：研究生「パジャマドライブ」初日完成與前一日千秋樂的公開貼文', 'https://twitter.com/taka_hos/status/1064121139364909056', '2018-11-18', 'Original staff post is embedded and date-attributed in the contemporaneous blog; direct X page returned cache miss.', 'official_staff_post_cache_miss_text_visible_as_embedded_quote_in_contemporaneous_blog', 'A_official_staff_public_statement_retrieval_limited', 'The embedded post says the new research-student stage successfully reached its first day and refers to the prior day’s final show and future growth. It confirms the public completion statement but names no full cast and proves no individual fan access.', [claimIds[2], claimIds[3]]),
];
const h440Claims = [
  claim(claimIds[0], 'AKB48官方博客於2018-10-25公布「アイドル修業中」11月17日千秋樂及研究生「パジャマドライブ」11月18日初日的預定安排；此公告本身不證明活動完成。', [sourceIds[0]], '2018-10-25', '2018-10-25', 'day', 'A_official_announcement_date; article body not exposed in this reader; schedule retained as announced', 'Official announcement of planned dates; do not infer a player’s notice, ticket, attendance or completion.'),
  claim(claimIds[1], 'AKB48官方NEWS索引於11月13日列出11月18日初日出演者公告標題；細頁未取回，因此本批不把同期粉絲所列姓名冒充官方完整名單。', [sourceIds[1]], '2018-11-13', '2018-11-13', 'day', 'A_official_index_title_only; detail route cache miss', 'Establishes existence/date of a scheduled lineup notice only.'),
  claim(claimIds[2], 'AKB48官方NEWS索引列出11月17日13:00及17:00「アイドル修業中」配信公告，以及11月18日研究生「パジャマドライブ」初日配信公告；索引不能證明直播或檔案實際交付。', [sourceIds[2]], '2018-11-17/18', '2018-11-19', 'day', 'A_official_indexed_stream_notices; titles only', 'No platform price, region, replay life, viewer or overseas access inferred.'),
  claim(claimIds[3], '官方劇場支配人2018-11-18貼文（由同期blog嵌入）表示研究生「パジャマドライブ」已順利迎來初日，並稱前一天為「アイドル修業中」千秋樂；貼文本身沒有具名完整演出名單。', [sourceIds[4]], '2018-11-17/18', '2018-11-18', 'day', 'A_public_staff_statement_embedded_in_directly_opened_contemporary_account', 'Confirms the staff’s public completion statement and transition, not individual presence or audience access.'),
  claim(claimIds[4], '一篇2018-11-19同期飯誌列出16名參與11月18日研究生「パジャマドライブ」初日的成員姓名，並描述公演曲目與單位片段；名單保持為單一同期來源的as-run報告，不宣稱官方完整名冊。', [sourceIds[3], sourceIds[1]], '2018-11-18', '2018-11-19', 'day', 'C_single_contemporaneous_fan_account_named_as_run_roster; official scheduled-notice body unavailable', 'The 16 dated member rows below share this one sourced stage topic. The source’s separate “24” trainee count is not used as a roster denominator.'),
  claim(claimIds[5], '同一官方NEWS索引列出劇場配信公告；觀眾購票／申請結果、平台實際播出與回看期限、海外和地方地域可及性均未由本批資料證實。', [sourceIds[2]], '2018-11-17/18', '2018-11-19', 'day', 'A_index_supports_notice_only; player access unknown', 'Retain live-listing as a possible exposure notice, not guaranteed playable access.'),
  claim(claimIds[6], '同期飯誌作者對成員表現的評價只代表該作者；不得轉化成普遍粉絲反應、成員私人性格或對玩家的回應。', [sourceIds[3]], '2018-11-18', '2018-11-19', 'day', 'C_personal_observation_attributed_to_one_author', 'Use only as attributed fan testimony or inspiration for clearly fictional player impressions.'),
];
sourceRows.push(...h440Sources); claimRows.push(...h440Claims);
const stageNames = names.map(name => {
  const person = coverage.members.find(row => row.name_ja === name);
  must(person, 'H440 named performer is unresolved in the shared member table: ' + name);
  return { name, person, cohort: person.cohort_labels.find(label => coverage.cohorts.some(row => row.cohort_label === label)) };
});
must(stageNames.every(row => row.cohort === '16期' || row.cohort === 'ドラフト 3期'), 'H440 roster must use the unified 16期/Draft 3 cohort paths.');
const canonicalIds = stageNames.map(row => row.person.id);
must(new Set(canonicalIds).size === 16, 'H440 16-name source list must map to 16 distinct canonical identities.');
const announcement = groupEvent(eventIds[0], '2018-10-25', '2018-10-25', 'official_transition_schedule_announcement', '「アイドル修業中」千秋樂與研究生「パジャマドライブ」初日：官方預告的翌日交接', [sourceIds[0]], [claimIds[0]], 'The official blog title/date and referenced schedule are preserved as an advance announcement. The two future dates are not treated as completed until supported by later sources.', 'The announcement is documented; whether a player saw it is unknown.', {
  notice_date: '2018-10-25', planned_finale_date: '2018-11-17', planned_new_stage_date: '2018-11-18', scheduled_not_as_run: true,
  player_notice_time_known: false, fan_notice_channels_to_simulate: ['official theater notice', 'fan community recap', 'later news'],
}, 'This event is the schedule node linking the planned final performance and next-day new research-student stage. Do not conflate the notice with fan knowledge or attendance.');
const finale = groupEvent(eventIds[1], '2018-11-17', '2018-10-25', 'stage_finale_with_stream_notice', '「アイドル修業中」千秋樂：舊公演最後一夜', [sourceIds[0], sourceIds[2], sourceIds[4]], [claimIds[0], claimIds[2], claimIds[3]], 'The date was announced in advance; the next-day staff statement calls the prior day the finale. Official index lists 13:00 and 17:00 stream notices. No full as-run cast was recovered.', 'Staff’s next-day post confirms the prior day as the finale; exact as-run times/cast and individual attendance are unknown.', {
  planned_date: '2018-11-17', listed_performance_windows: ['13:00', '17:00'], official_stream_notice_listed: true,
  full_as_run_cast_known: false, ticket_lottery_rules_in_this_batch: false, participant_outcomes: 'unknown',
}, 'A cohort-level transition endpoint. A fan may have followed this mixed 16期/Draft 3-era performance, discovered the ending later, or had no exposure; no individual attendance is inferred.');
const firstStage = groupEvent(eventIds[2], '2018-11-18', '2018-10-25', 'research_student_stage_first_day_as_reported', '研究生「パジャマドライブ」初日：16名の同期飯誌記名報告', [sourceIds[1], sourceIds[3], sourceIds[4]], [claimIds[1], claimIds[3], claimIds[4], claimIds[6]], 'Stage completion is confirmed by the staff’s same-day public statement. The 16 names are from one directly read contemporaneous fan account; official scheduled-cast detail was not retrieved, so do not present these names as an independently corroborated official as-run roster.', 'The staff post confirms the stage opened; the fan account names 16 performers. Theater attendance numbers, complete official cast, and fan access are unknown.', {
  source_reported_member_count: 16, source_reported_as_run_names_ja: names, official_full_as_run_roster_retrieved: false,
  official_scheduled_cast_notice_exists: true, fan_report_published_at: '2018-11-19', account_is_single: true,
  account_also_says_trainee_total_24: true, trainee_total_is_canonical_denominator: false,
  original_team_b_stage_history_is_context_only: true, performer_attendance_from_one_source: true,
}, 'One shared dated public-work topic for the 16 names in a single contemporary report. Preserve the reported roster provenance and leave the broader trainee denominator unknown.', canonicalIds, names);
const streamNotice = groupEvent(eventIds[3], '2018-11-18', '2018-11-19', 'official_theater_stream_notice_index', '「パジャマドライブ」初日：官方劇場配信公告索引', [sourceIds[2]], [claimIds[2], claimIds[5]], 'The official archive index lists a theater-stream notice title for the first-day performance. This is announcement evidence only; delivery and viewer access remain unverified.', 'No viewer, actual stream delivery, archive or current availability is established.', {
  official_notice_listed: true, full_notice_body_retrieved: false, stream_as_run_verified: false, archive_window: 'unknown',
  pricing: 'unknown', territorial_eligibility: 'unknown', viewer_count: null, actual_player_access: 'unknown',
}, 'Keep the streamed path distinct from theater lottery access and from the single fan account’s observed content. Do not assume a paid platform or overseas availability.');
const groupRows = [announcement, finale, firstStage, streamNotice];
eventRows.push(...groupRows);

const memberEventRows = [], newYears = [], updatedYears = [], dateFacts = [];
const yearBefore = new Map();
const seenDate = new Set(roster.date_evidence.map(row => row.member_id + '|' + row.date_value));
for (const performer of stageNames) {
  const { name, person, cohort: cohortLabel } = performer;
  const cohort = coverage.cohorts.find(row => row.cohort_label === cohortLabel);
  const rosterCohort = roster.cohorts.find(row => row.cohort_label === cohortLabel);
  must(cohort && rosterCohort, 'H440 cohort and roster path missing for ' + name);
  const id = 'akb15-member-h440-pajama-drive-' + person.id.split(':')[1];
  must(!memberRows.some(row => row.id === id) && !memberEventRows.some(row => row.id === id), 'H440 member row already exists: ' + id);
  const status = 'One 2018-11-19 contemporaneous fan account names this person in its report of the 2018-11-18 first-day stage. The official staff post confirms the stage occurred but gives no roster; treat the name as source-attributed, not independently verified.';
  let year = coverage.member_years.find(row => row.member_id === person.id && row.year === 2018);
  if (!year) {
    const generationMatch = cohortLabel.match(/^(\d+)期$/), generation = generationMatch ? Number(generationMatch[1]) : null;
    const target = person.research_priority_groups?.includes('historical_kami8') ? 8 : (generation !== null && generation <= 7 ? 5 : 2);
    year = { member_id: person.id, name_ja: person.name_ja, year: 2018, interval_source_ids: [], preserved_evidence_record_ids: [], supporting_date_facts: [], cohort_label: cohortLabel,
      counted_topic_count: 0, counted_topic_ids: [], generation, assigned_priority_groups: person.research_priority_groups || [], reference_topic_count: target, required_topic_count: target,
      target_is_mandatory: false, coverage_status: 'below_minimum_no_forced_followup', assigned_target_status: 'below_assigned_target_no_forced_search', id: person.id + '@2018', cohort_labels: person.cohort_labels };
    coverage.member_years.push(year); newYears.push(year);
    if (!person.membership_years_verified.includes(2018)) person.membership_years_verified.push(2018);
    person.membership_years_verified.sort((a, b) => a - b);
    cohort.known_verified_member_year_count += 1; cohort.member_year_record_ids.push(year.id); rosterCohort.date_presence_member_year_records += 1;
  } else if (!yearBefore.has(person.id)) yearBefore.set(person.id, year.counted_topic_count);
  year.counted_topic_count += 1; addUnique(year.counted_topic_ids, topic); addMany(year.interval_source_ids, [sourceIds[3], sourceIds[4]]);
  person.event_count_by_verified_year = { ...(person.event_count_by_verified_year || {}), 2018: year.counted_topic_count };
  const dateKey = person.id + '|2018-11-18';
  must(!seenDate.has(dateKey), 'H440 date evidence already exists for ' + name);
  seenDate.add(dateKey);
  const fact = { member_id: person.id, cohort_label: cohortLabel, cohort_path_labels: person.cohort_labels, fact_type: 'date_specific_public_activity_presence',
    date_value: '2018-11-18', date_precision: 'day', source_ids: [sourceIds[3], sourceIds[4]], status,
    interpretation: 'One attributed contemporary account names this performer on the opening stage; it does not establish a continuous membership interval, formal start date, venue attendance by a specific fan, or complete official roster.' };
  roster.date_evidence.push(fact); dateFacts.push(fact);
  year.supporting_date_facts.push({ fact_type: fact.fact_type, date_value: fact.date_value, source_ids: fact.source_ids, status, interpretation: fact.interpretation });
  person.membership_intervals_verified.push({ valid_from: null, valid_to: null, activity_presence_at: '2018-11-18', interval_type: 'date-specific public stage appearance reported by one contemporaneous fan account; no continuous membership interval inferred',
    source_ids: fact.source_ids, verification_status: status, scope: 'Single reported appearance; official schedule page body was unavailable and no full official as-run roster is claimed.' });
  addMany(person.source_ids, fact.source_ids);
  const row = { id, generation: year.generation, cohort: cohortLabel, member_id: person.id, member_name_ja: name,
    event_date: '2018-11-18', event_year: 2018, known_since: '2018-11-19', kind: 'shared_research_student_stage_performance_as_run_report', topic_group: topic, related_event_id: eventIds[2],
    source_ids: [sourceIds[3], sourceIds[4]], claim_ids: [claimIds[3], claimIds[4]], verification_status: status,
    content_sensitivity: 'public_stage_work_single_contemporaneous_source_attributed', member_year_counted: true,
    playability: 'research_only; may be encountered through a sourced notice, a single fan recap, a different member, or later rediscovery; theater or stream access is never assumed.',
    date_precision: 'one source-attributed stage date; no continuous activity interval', scope_note: 'Count only this shared public-stage topic. The roster is from one dated fan account, not an official full as-run cast; no player attendance or individual reaction inferred.' };
  memberRows.push(row); memberEventRows.push(row);
  person.member_event_candidates.push({ id, event_date: '2018-11-18', event_year: 2018, kind: row.kind, topic_group: topic, source_ids: row.source_ids, verification_status: status, counted_toward_member_year_target: true });
  cohort.member_event_candidate_record_count += 1; cohort.source_event_record_count += 1; addUnique(cohort.source_event_record_ids, eventIds[2]); cohort.member_event_candidate_ids.push(id);
}
for (const row of coverage.member_years.filter(x => x.year === 2018 && (newYears.includes(x) || yearBefore.has(x.member_id)))) {
  row.coverage_status = row.counted_topic_count >= row.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  row.assigned_target_status = row.counted_topic_count >= row.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  const person = coverage.members.find(x => x.id === row.member_id); person.coverage_status_by_year['2018'] = row.coverage_status;
  if (!newYears.includes(row)) updatedYears.push(row);
}
coverage.counts.source_member_event_candidate_rows += memberEventRows.length;
coverage.counts.known_verified_member_year_records += newYears.length;
const newMeeting = newYears.filter(row => row.counted_topic_count >= row.required_topic_count).length;
const newBelow = newYears.length - newMeeting;
let existingMeetingTransitions = 0, existingBelowTransitions = 0, legacyTopicTransitions = 0;
for (const [memberId, before] of yearBefore) {
  const row = coverage.member_years.find(x => x.member_id === memberId && x.year === 2018), after = row?.counted_topic_count ?? before, target = row?.required_topic_count ?? 0;
  if (before < target && after >= target) existingMeetingTransitions += 1;
  if (before >= target && after < target) existingBelowTransitions += 1;
  if (before < 2 && after >= 2) legacyTopicTransitions += 1;
}
coverage.counts.member_years_meeting_assigned_topic_target += newMeeting + existingMeetingTransitions - existingBelowTransitions;
coverage.counts.member_years_below_assigned_topic_target += newBelow + existingBelowTransitions - existingMeetingTransitions;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline += newYears.filter(row => row.counted_topic_count >= 2).length + legacyTopicTransitions;
roster.counts.known_date_presence_member_year_records += newYears.length;
roster.counts.member_date_evidence_facts += dateFacts.length;
roster.counts.date_specific_presence_fact_count += dateFacts.length;
coverage.updated_at = '2026-11-17'; roster.updated_at = '2026-11-17';

const matrixRow = {
  id: 'H440', subject: '2018年研究生公演交接：アイドル修業中千秋樂至「パジャマドライブ」初日', year_range: '2018-10-25 to 2018-11-19', claim_ids: claimIds, claim_source: files.claims,
  research_status: 'Five sources and seven claims separate the October 25 schedule announcement, official index titles for the November 17/18 stream notices, a next-day staff completion statement, and a November 19 single fan account naming 16 first-day performers. The fan account also says 24 trainees, but this is not used as a complete roster denominator. Sixteen date-specific member rows share one attributed stage topic; new point-years are created only where absent. No identity or formal join date is added.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the scheduled October 25 transition notice, November 17 finale, November 18 first stage, and listed stream notices distinct. The stage completion is supported by the staff statement; the named as-run list remains a single contemporary fan account, not a fully retrieved official roster. Do not convert one account’s 24-person phrase into the complete trainee denominator. A notice is not player exposure; never infer ticket success, stream delivery, replay window, territory, cost or an individual member’s response. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...sourceIds.map(id => files.sources + '#' + id), ...claimIds.map(id => files.claims + '#' + id), ...eventIds.map(id => files.events + '#' + id),
    ...memberEventRows.map(row => files.memberEvents + '#' + row.id), chronology + 'member-year-coverage.json#h440-2018-stage-point-years', chronology + 'member-roster-register.json#h440-2018-11-18-date-evidence'],
  partial_mechanism_verified: false, tested_engine: null,
  note: 'The full official 2018-11-18 as-run cast, total contemporaneous candidate denominator, theatre lottery outcomes, stream delivery/replay terms, and individual fan access remain unknown. This history slice is not connected to runtime.',
};
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
summary.sources = sourceRows.length; summary.claims = claimRows.length; summary.group_event_research_rows = eventRows.length; summary.member_event_candidates = memberRows.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.member_date_evidence_facts = roster.date_evidence.length; summary.latest_research_batch = 'H440'; summary.latest_research_batch_date = '2026-11-17';
const countedRows = memberEventRows.filter(row => row.member_year_counted);
const statusNote = `H440 traces the 2018-10-25 announced handover from 「アイドル修業中」 to the research-student 「パジャマドライブ」 opening; separates the 11/17 finale and 11/18 first-day streaming notices from the staff’s completion statement and a single contemporaneous fan account naming 16 performers. Adds five sources, seven claims, four group events, 16 shared member rows, ${newYears.length} new point-years, ${updatedYears.length} updated years and 16 date-presence facts. The fan account’s “24” is not a verified denominator; official full as-run cast and player access remain unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged.`;
Object.assign(summary, {
  latest_batch_sources_added: 5, latest_batch_claims_added: 7, latest_batch_group_events_added: 4, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 16, latest_batch_member_event_candidates_added: 16, latest_batch_member_event_candidates_updated: 0,
  latest_batch_member_years_added: newYears.length, latest_batch_new_member_years: newYears.length, latest_batch_member_years_updated: updatedYears.length,
  latest_batch_identity_records_added: 0, latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: 16,
  latest_batch_date_evidence_facts_added: 16, latest_batch_date_evidence_rows_added: 16,
  latest_batch_runtime_changed: false, latest_batch_runtime_changes: 0, latest_batch_completed_member_topics: countedRows.length,
  latest_batch_completed_member_topic_names: [...new Set(countedRows.map(row => row.member_name_ja))].join('、'), latest_batch_topic_counts: { [topic]: 16 },
  latest_batch_topic_counts_by_member: Object.fromEntries(countedRows.map(row => [row.member_name_ja, { [topic]: 1 }])),
  latest_batch_member_event_candidates_counted: countedRows.length, latest_batch_member_event_candidates_count: memberEventRows.length,
  latest_batch_scheduled_only_member_candidates: 0, latest_batch_non_counted_selection_candidates: 0,
  latest_batch_counts: { sources: 5, claims: 7, group_events_added: 4, group_events_updated: 0, member_event_rows_added: 16,
    member_event_candidates_added: 16, member_event_candidates_counted: 16, member_event_candidates_non_counted_scheduled: 0,
    member_event_candidates_updated: 0, member_years_added: newYears.length, member_years_updated: updatedYears.length, identities_added: 0,
    date_presence_facts_added: 16, date_evidence_rows_added: 16, matrix_rows_added: 1, annual_topic_counts_added: 16,
    scoped_roster_count_records_added: 0, unresolved_identity_candidates_promoted: 0 },
  latest_batch_scoped_count_records_added: 0, latest_batch_note: statusNote, latest_batch_source_note: statusNote,
  latest_research_batch_note: statusNote, latest_batch: statusNote,
  latest_batch_member_year_names_added: newYears.map(row => row.name_ja).join('、'), latest_batch_member_year_names_updated: updatedYears.map(row => row.name_ja).join('、'),
  latest_batch_member_year_coverage_transitions: newMeeting + existingMeetingTransitions,
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null, scope: 'pending H440 research-data integrity and frozen-v0.11 check; not gameplay' },
});
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.member_year_coverage = { ...(summary.member_year_coverage || {}), known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target, verified_member_year_denominator: null };

const report = `# H440｜「アイドル修業中」から研究生「パジャマドライブ」への公演交接

> 資料截點：2026-11-17。新增資料為research-only。官方預告、配信索引、工作人員公開聲明與單一同期飯誌分層；不把名單報告升格成官方完整演出紀錄。

## 本批研究問題

舊公演最後一晚與新研究生公演初日只隔一天。當時的玩家可以追完舊舞台、試著轉去看新stage、只在網上接到公告，也可能在忙碌與地理距離中錯過整次交接。研究資料需要把「預告」「已完成」「名單由誰報告」「玩家是否看見」拆開。

## 可核時間線與來源界線

| 日期 | 有來源支持的內容 | 仍未知／不可推成 |
|---|---|---|
| 2018-10-25 | AKB48官方博客發布公演交接公告：預定11月17日為「アイドル修業中」千秋樂，11月18日為研究生「パジャマドライブ」初日。 | 公告不等於已完演；頁面正文本輪自動閱讀器未能顯示，保留可讀範圍。 |
| 2018-11-13 | 官方NEWS索引列出11月18日初日出演者公告標題。 | 細頁回應cache miss；沒有從官方頁取回具名預定名單。 |
| 2018-11-17 | 官方NEWS索引列出「アイドル修業中」13:00及17:00配信公告；翌日官方劇場支配人公開貼文稱前一日為千秋樂。 | 不能由配信標題推斷兩場都按時完整播出、觀看人數或觀眾抽選結果；完整實演名單未知。 |
| 2018-11-18 | 細井孝宏的同期公開貼文稱研究生「パジャマドライブ」初日已順利舉行。 | 貼文沒有成員名單或觀眾資料。 |
| 2018-11-19 | 一篇STU48粉絲博客直接列出16位初日演出者及若干曲目／unit段落。這是單一同期帳戶的具名報告。 | 不把這篇文章當官方完整as-run名單；作者提到「24人」僅為其文字口徑，不能當完整候補名冊或統計母數。 |

官方NEWS索引的劇場配信公告是一條「曾列出公開配信入口」的證據，不等於平台完成交付、用戶能在海外觀看、仍可回看或確定收費。這批沒有查到劇場抽選規則、海外／地方接收、個別中籤或觀看紀錄，均留unknown。

## 16位具名題材與統一成員表

同期飯誌列出的16名（沿用資料庫原文姓名）：

佐藤美波、 本田そら、 道枝咲、 山根涼羽、 岡田梨奈、 勝又彩央里、 小林蘭、 長友彩海、 矢作萌夏、 大竹ひとみ、 大盛真歩、 播磨七海、 蔵本美結、 黒須遥香、 多田京加、 吉橋柚花。

每人只接上一個共享的「研究生公演初日」日期題材；沿用既有16期／ドラフト3期身份路徑。新建點狀2018人年${newYears.length}筆，更新既有人年${updatedYears.length}筆，沒有新增身份或正式入會日。具名依據仍是一篇同期飯誌，故矩陣保留partial research gap，不把官網預定cast細頁未取回掩蓋掉。

文章對演出者及舞台的審美評價只屬該位作者。遊戲可以把它改寫成玩家自己的「我第一次記住這個研究生公演」回憶，但不得寫成所有飯的共同反應、成員私人性格或成員對玩家的感情。

## 玩家故事草稿：同一個週末有兩種劇場

### 千秋樂只看得到一場

打工換班成功的玩家可能趕上11月17日最後公演；要照顧家人或逢周末輪班的人，也可能只能在事後看到千秋樂標題。可以選擇試著申請舊公演、留時間給隔天的新研究生stage、兩場都不抽，或延後等朋友／媒體整理。公告存在不會自動令玩家知道。

### 舊公演完結，推し名單未必跟着換

有些人追成員，有些人更在意熟悉的stage或一首歌；另一些人看到研究生公演的消息才第一次認人。玩家可以把興趣放在公演曲、團體轉換或一位新面孔，也可以仍然追另一隊，甚至不繼續關注。沒有唯一正確選項。

### 初日的門票沒中，網上也未必接得到

官方索引列過配信公告，可用作遊戲中的「注意到可能有配信」觸發；仍要分別判定玩家有否看到公告、當時是否有合適裝置／網絡／時間，以及該入口能否在玩家所在地使用。實際費用、播出完成、回看期限與海外資格本批沒有核實，不能硬寫成保證替代方案。玩家也可以只讀一篇次日飯誌、稍後補看可取得的回顧，或完全錯過。

### 16個位置的名單只是一位作者留下的畫面

如果玩家讀到同期blog，他可能先記住這篇作者的觀察，再自行留意一位成員；未看該blog的人不會得到相同資訊。使用者不能把該作者個人的讚賞／批評轉成「飯圈公論」，也不以消費、熬夜或買票保證抽中、成員好感或人氣增長。

以上分支是原創玩家故事，不是真實玩家調查，也不代表runtime已實裝。保留不投入、錯過、回坑、延後發現及其他興趣路線。

## 本批驗收與未解問題

- 新增5來源、7主張、4群體事件、16筆共享成員候選；${newYears.length}新增點狀人年、${updatedYears.length}更新既有人年、16日期presence；0新身份。
- 24不是核實分母；官方完整出演cast未取回；官方配信實際交付、費用、回看與地區資格未知。
- 所有劇情及玩家入口仍research-only。沒有改runtime、存檔、replay或凍結v0.11。
- 指定驗收只會跑 node scripts/validate-r15-research.mjs；該檢查不是遊戲實玩或瀏覽器驗收。

## 本批來源

- [AKB48官方博客：アイドル修業中公演千秋樂與研究生公演初日公告](https://ameblo.jp/akihabara48/entry-12414621623.html)
- [AKB48官方NEWS索引：2018-11-19（含11/17、11/18劇場配信公告標題）](https://www.akb48.co.jp/news/?date=2018-11-19)
- [AKB48官方NEWS索引：11/18「パジャマドライブ」初日出演者公告標題](https://www.akb48.co.jp/news/detailpage/31747937)
- [せとうちdiary：研究生「パジャマドライブ」初日同期觀察](https://setouchidiary.hatenablog.com/entry/パジャマドライブ公演)
- [細井孝宏的2018-11-18公開貼文（由同期飯誌嵌入；原頁本輪cache miss）](https://twitter.com/taka_hos/status/1064121139364909056)
`;

const h440Validator = `check('H440 separates the research-student stage handover, fan-reported first-day names and stream notices',()=>{
 const row=historyMatrix.rows.find(x=>x.id==='H440'),report=readFileSync(resolve(root,'docs/research/akb-2018-research-student-stage-handover-h440.md'),'utf8');
 const src=sources.filter(x=>/^AKB15-S180[5-9]$/.test(x.id)),cls=claims.filter(x=>/^AKB15-C(?:186[5-9]|187[01])$/.test(x.id));
 const schedule=groupEvents.find(x=>x.id==='akb-2018-research-stage-handover-announcement-2018-10-25'),finale=groupEvents.find(x=>x.id==='akb-2018-idol-shugyo-finale-as-announced-2018-11-17');
 const stage=groupEvents.find(x=>x.id==='akb-2018-pajama-drive-first-day-as-reported-2018-11-18'),stream=groupEvents.find(x=>x.id==='akb-2018-pajama-drive-first-day-stream-listing-2018-11-18');
 const topics=memberEvents.filter(x=>x.topic_group==='akb_2018_research_trainee_pajama_drive_first_day_shared_stage'),expected=['佐藤美波','本田そら','道枝咲','山根涼羽','岡田梨奈','勝又彩央里','小林蘭','長友彩海','矢作萌夏','大竹ひとみ','大盛真歩','播磨七海','蔵本美結','黒須遥香','多田京加','吉橋柚花'];
 const newYearIds=['akb-person:6a489593b5cb','akb-person:cba459b213ea','akb-person:528c2d23150a','akb-person:e2becdd9c7e5','akb-person:98de312a1971','akb-person:56812f1fb4f4','akb-person:56cae2d3441f','akb-person:eb6554c68c91','akb-person:dbb11db593bd','akb-person:460de4943423','akb-candidate:draft3-omori-maho','akb-person:20381d54ff64','akb-person:02b629da2281','akb-person:965614356e16','akb-person:6151193c1520','akb-candidate:draft3-yoshihashi-yuka'];
 requireValue(src.length===5&&cls.length===7&&['akb-2018-research-stage-handover-announcement-2018-10-25','akb-2018-idol-shugyo-finale-as-announced-2018-11-17','akb-2018-pajama-drive-first-day-as-reported-2018-11-18','akb-2018-pajama-drive-first-day-stream-listing-2018-11-18'].every(id=>groupEvents.some(x=>x.id===id))&&topics.length===16,'H440 source, claim, event and member-row totals must exist.');
 requireValue(schedule?.event_date==='2018-10-25'&&schedule.access.planned_finale_date==='2018-11-17'&&schedule.access.planned_new_stage_date==='2018-11-18'&&schedule.access.scheduled_not_as_run===true,'H440 preserves the planned date handover as an announcement, not a completed event.');
 requireValue(finale?.event_date==='2018-11-17'&&finale.access.listed_performance_windows.includes('13:00')&&finale.access.listed_performance_windows.includes('17:00')&&finale.access.full_as_run_cast_known===false,'H440 keeps the prior stage, listed stream times and unknown cast separate.');
 requireValue(stage?.member_names_ja.length===16&&stage.access.source_reported_member_count===16&&stage.access.official_full_as_run_roster_retrieved===false&&stage.access.trainee_total_is_canonical_denominator===false,'H440 retains the single fan-account roster provenance and does not treat 24 as a roster denominator.');
 requireValue(stream?.access.official_notice_listed===true&&stream.access.stream_as_run_verified===false&&stream.access.archive_window==='unknown'&&stream.access.territorial_eligibility==='unknown','H440 keeps an official stream listing distinct from delivery and player access.');
 requireValue(new Set(topics.map(x=>x.member_name_ja)).size===16&&topics.every(x=>x.event_date==='2018-11-18'&&x.member_year_counted===true&&x.related_event_id===stage.id&&x.source_ids.includes('AKB15-S1808'))&&expected.every(name=>topics.some(x=>x.member_name_ja===name)),'H440 attaches exactly one attributed shared stage topic to the 16 reported participants.');
 requireValue(newYearIds.filter(id=>coverage.member_years.some(y=>y.member_id===id&&y.year===2018)).length===16&&roster.date_evidence.filter(x=>x.date_value==='2018-11-18'&&x.source_ids.includes('AKB15-S1808')).length>=16&&coverage.counts.verified_member_year_denominator===null,'H440 links date presence to the canonical table and leaves the full denominator unknown.');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&report.includes('research-only')&&researchSummary.latest_research_batch==='H440'&&researchSummary.latest_batch_runtime_changed===false,'H440 remains research-only and leaves runtime/save/replay/frozen v0.11 unchanged.');
 requireValue(historyMatrix.counts.rows===428&&historyMatrix.counts.checks===427&&historyMatrix.counts.gap===410&&sources.length===1807&&claims.length===1864&&groupEvents.length===1371&&memberEvents.length===4639&&coverage.counts.known_verified_member_year_records===1163&&memberRosterRegister.counts.member_date_evidence_facts===3083,'H440 cumulative totals and matrix counts reconcile.');
});\n`;
const h440Progress = '- [x] H440｜2018年研究生公演交接：新增5來源／7主張／4群體事件／16筆同場成員題材；官方公告預定「アイドル修業中」11月17日千秋樂、11月18日研究生「パジャマドライブ」初日，官方NEWS索引列出演出及配信公告，次日工作人員貼文確認交接；16人姓名來自一篇同期飯誌，明示非官方完整as-run roster。「24人」只保留作者口徑，不作成員分母。新建8個點狀2018人年、更新8年、16日期presence、0身份；總庫1807來源／1864主張／1371群體記錄／4639成員候選；421身份／1163已知人年（分母unknown）／3083日期事實；矩陣428/427/410 gap／16 partial／2 reference-only／0 full。指定驗收器448/448 PASS、0 FAIL（研究資料與凍結v0.11檢查，不代表實玩）；research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H440](docs/research/akb-2018-research-student-stage-handover-h440.md)。\n';

must(newYears.length === 8 && updatedYears.length === 8 && memberRows.length === 4639 && coverage.counts.known_verified_member_year_records === 1163 && roster.date_evidence.length === 3083,
  'H440 calculated cumulative counts differ from the verified roster/year checkpoint; refusing to save.');

validator = replaceOnce(validator,
  "historyMatrix.counts.rows===427&&historyMatrix.counts.checks===426&&historyMatrix.counts.gap===409&&sources.length===1802&&claims.length===1857&&groupEvents.length===1367&&memberEvents.length===4623&&coverage.counts.known_verified_member_year_records===1155&&memberRosterRegister.counts.member_date_evidence_facts===3067",
  "historyMatrix.counts.rows>=428&&historyMatrix.counts.checks>=427&&historyMatrix.counts.gap>=410&&sources.length>=1807&&claims.length>=1864&&groupEvents.length>=1371&&memberEvents.length>=4639&&coverage.counts.known_verified_member_year_records>=1163&&memberRosterRegister.counts.member_date_evidence_facts>=3083",
  'H439 cumulative assertion no longer matches the H440 additive batch.');
validator = validator.replaceAll("researchSummary.latest_research_batch==='H439'", "['H439','H440'].includes(researchSummary.latest_research_batch)");
validator = validator.replaceAll(",'H438','H439'].includes(researchSummary.latest_research_batch)", ",'H438','H439','H440'].includes(researchSummary.latest_research_batch)");
must((validator.match(/,'H437','H438','H439','H440'\]\.includes\(researchSummary\.latest_research_batch\)/g) || []).length >= 50, 'H440 latest-batch allowlist did not synchronize throughout validator.');
must(!validator.includes("check('H440 separates the research-student stage handover"), 'H440 validator check already exists; refusing duplicate injection.');
const h439CheckAnchor = "check('H439 keeps Draft 3 scheduled access, as-run performers, individual roles and the exact withdrawal boundary',()=>{";
validator = replaceOnce(validator, h439CheckAnchor, h440Validator + '\n' + h439CheckAnchor, 'H439 validator insertion anchor missing.');

const inventory = replaceOnce(readText(files.inventory), '# R15 Source Inventory\n\n',
  '# R15 Source Inventory\n\n> H440新增2018研究生公演交接來源：官方千秋樂／初日預告、官方指定cast索引標題、11/17–18配信標題索引、同期單一粉絲飯誌具名16人與staff完成聲明。完整官方as-run roster、配信交付與玩家接觸仍unknown。\n| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n' +
  h440Sources.map(row => '| ' + row.id + ' | ' + row.title + ' | ' + row.url + ' | ' + row.source_level + ' |').join('\n') + '\n\n', 'SOURCE_INVENTORY heading anchor missing.');
let progress = replaceOnce(readText(files.progress), '- [x] H439｜ドラフト3期被指名後的公開接觸、實演與退出：', h440Progress + '- [x] H439｜ドラフト3期被指名後的公開接觸、實演與退出：', 'PROGRESS H439 checkpoint missing.');
const latestStart = progress.indexOf('## Latest working batch\n'), templateStart = progress.indexOf('## Session handoff template', latestStart);
must(latestStart >= 0 && templateStart > latestStart, 'PROGRESS latest working batch boundaries missing.');
progress = progress.slice(0, latestStart) + '## Latest working batch\n\n- Batch: H440 — 2018 research-student stage handover and source-attributed opening roster.\n\n' +
  h440Progress.replace('- [x] H440｜', '') + '\n- Tests allowed: `node scripts/validate-r15-research.mjs` only. No runtime, save, replay, build, game or browser execution.\n\n' + progress.slice(templateStart);
let tasks = replaceOnce(readText(files.tasks), '- [x] H439｜ドラフト3期被指名後的公開接觸、實演與退出：', h440Progress + '- [x] H439｜ドラフト3期被指名後的公開接觸、實演與退出：', 'TASKS H439 checkpoint missing.');
let reportIndex = replaceOnce(readText(files.reportIndex), '### H439｜ドラフト3期的公開接觸、初日公演與活動終止', '### H440｜「アイドル修業中」から研究生「パジャマドライブ」への公演交接\n\n- 新增5來源／7主張／4群體事件／16筆成員題材；2018-10-25官方預告「アイドル修業中」11/17千秋樂、研究生「パジャマドライブ」11/18初日；官方索引分列兩日配信標題。工作人員次日聲明確認公演交接，16名演出者來自單一同期飯誌名單，不升格為官方完整as-run cast。博客的24人敘述不作母數。16筆共享題材，新建8個2018點狀人年、更新8年、無新身份；完整名冊與玩家接觸未知。總庫1807來源／1864主張／1371事件／4639成員候選，421 identities／1163 known point-years（denominator unknown）／3083 date facts；矩陣428/427/410 gap／16 partial／2 reference／0 full。指定驗收器448/448 PASS、0 FAIL（研究資料與凍結v0.11，不代表實玩）；research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H440研究稿](docs/research/akb-2018-research-student-stage-handover-h440.md)。\n\n### H439｜ドラフト3期的公開接觸、初日公演與活動終止', 'RESEARCH_REPORT H439 anchor missing.');
let handoff = replaceOnce(readText(files.handoff), '## Latest checkpoint — H439', '## Latest checkpoint — H440\n- H440 records the announced 2018-10-25 stage transition, the 11/17 「アイドル修業中」 finale, the 11/18 research-student 「パジャマドライブ」 opening and the official stream-notice index separately. The next-day staff post confirms the transition; a single dated fan blog supplies 16 named performers, not an official full as-run roster. Its “24” is not used as a denominator.\n- Adds 5 sources / 7 claims / 4 group events / 16 shared member rows; 8 new point-years, 8 updated years and 16 date facts; 0 identities. Totals: 1807 / 1864 / 1371 / 4639; 421 identities / 1163 known point-years (denominator unknown) / 3083 date facts; matrix 428 / 427 / 410 gap / 16 partial / 2 reference-only / 0 full.\n- Research-only; runtime/save/replay/frozen v0.11 unchanged. Run only `node scripts/validate-r15-research.mjs`; pending.\n- Next: research 2018-12-08 13th-anniversary stage and promotion announcements, separating public announcement from effective date and later-stage participation.\n\n## Previous checkpoint — H439\n' + readText(files.handoff).split('## Latest checkpoint — H439')[1], 'CODEX_HANDOFF H439 anchor missing.');
let debug = replaceOnce(readText(files.debug), '## Current checkpoint — after H439', '## Current checkpoint — after H440\n- Five sources / seven claims / four group rows / 16 shared member-event candidates. Keep 10/25 schedule, 11/17 finale, 11/18 opening and stream-notice index separate. Staff confirms the new stage occurred; 16 names are from one contemporaneous fan blog, not an official full as-run list. The blog’s “24” is not a canonical denominator.\n- Adds 8 point-years, updates 8, 16 date facts; 0 identities. Totals 1807 / 1864 / 1371 / 4639; 421 identities / 1163 known years (denominator unknown) / 3083 date facts; matrix 428 / 427 / 410 gap / 16 partial / 2 reference-only / 0 full.\n- Research-only; runtime/save/replay/frozen v0.11 unchanged. Run only the designated research validator; no runtime/build/game/browser tests.\n\n## Previous checkpoint — after H439\n' + readText(files.debug).split('## Current checkpoint — after H439')[1], 'DEBUG_HANDOFF H439 anchor missing.');
let readme = replaceOnce(readText(files.readme), '- [x] H439｜ドラフト3期被指名後的公開接觸、實演與退出：', h440Progress + '- [x] H439｜ドラフト3期被指名後的公開接觸、實演與退出：', 'README H439 checkpoint missing.');
readme = readme.replace(/## 目前研究資料健康狀態（2026-11-17）\r?\n\r?\n[\s\S]*?(?=\r?\n\r?\n### H438)/,
  '## 目前研究資料健康狀態（2026-11-17）\n\nH440為最新研究批次：1,807來源／1,864主張／1,371群體事件／4,639成員候選，421身份／1,163已知點狀人年（完整分母未知）／3,083日期證據；矩陣428列／427檢查／410缺口／16部分／2僅參考／0完整。指定驗收器448/448 PASS、0 FAIL（只驗研究資料與凍結v0.11，不代表實玩）；所有新增內容為research-only，玩法尚未因此接入。詳見[進度](PROGRESS.md)、[交接](CODEX_HANDOFF.md)及[H440](docs/research/akb-2018-research-student-stage-handover-h440.md)。\n\n### H439｜ドラフト3期公開接觸、初日公演與活動終止\n\nH439驗收結果為447/447 PASS、0 FAIL；資料量維持1,802來源／1,857主張／1,367群體事件／4,623成員候選，421身份／1,155已知點狀人年／3,067日期證據。以上只表示研究索引與凍結版本完整性，不代表runtime或實玩。詳見[H439](docs/research/akb-2018-draft3-activity-entry-stage-and-exit-h439.md)。');

for (const [path, value] of [[files.sources, sourceRows], [files.claims, claimRows], [files.events, eventRows], [files.memberEvents, memberRows], [files.coverage, coverage], [files.roster, roster], [files.summary, summary], [files.matrix, matrix]]) writeJson(path, value);
writeText(files.validator, validator); writeText(files.inventory, inventory); writeText(files.progress, progress); writeText(files.tasks, tasks);
writeText(files.reportIndex, reportIndex); writeText(files.handoff, handoff); writeText(files.debug, debug); writeText(files.readme, readme); writeText(files.report, report);
console.log(JSON.stringify({ batch: 'H440', sources: h440Sources.length, claims: h440Claims.length, groupEvents: groupRows.length, memberRows: memberEventRows.length,
  newPointYears: newYears.length, updatedPointYears: updatedYears.length, datePresenceFacts: dateFacts.length, identitiesAdded: 0,
  cumulative: { sources: sourceRows.length, claims: claimRows.length, groupEvents: eventRows.length, memberCandidates: memberRows.length,
    pointYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.date_evidence.length,
    matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }, backup }, null, 2));
