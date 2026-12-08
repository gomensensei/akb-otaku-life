import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const files = {
  sources: milestones + '/sources.json', claims: milestones + '/claims.json',
  events: milestones + '/events.json', memberEvents: milestones + '/member-events.json',
  coverage: chronology + '/member-year-coverage.json', roster: chronology + '/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  report: 'docs/research/akb-2006-odaiba-bouken-oh-team-k-first-outdoor-event-h281.md',
  validator: 'scripts/validate-r15-research.mjs',
};
const ids = {
  sources: ['AKB15-S1302', 'AKB15-S1303', 'AKB15-S1304'],
  claims: ['AKB15-C1314', 'AKB15-C1315', 'AKB15-C1316'],
  schedule: 'akb-2006-odaiba-bouken-oh-summer-schedule',
  performance: 'akb-2006-odaiba-bouken-oh-team-k-july-16',
  topic: '2006_odaiba_bouken_oh_team_k_first_outdoor_event',
};
const names = ['大島優子', '河西智美', '大堀恵', '宮澤佐江', '秋元才加', '野呂佳代', '梅田彩佳', '増田有華', '松原夏海'];
const namesToIds = new Map([
  ['大島優子', 'akb-person:1cf17106cc30'], ['河西智美', 'akb-person:893bd299b707'],
  ['大堀恵', 'akb-person:96578de08477'], ['宮澤佐江', 'akb-person:6e30a19da54e'],
  ['秋元才加', 'akb-person:b264a34e48ed'], ['野呂佳代', 'akb-person:956c0ecc3696'],
  ['梅田彩佳', 'akb-person:bb56fd47f677'], ['増田有華', 'akb-candidate:2ki-masuda-yuka'],
  ['松原夏海', 'akb-person:b112fb4e7fb7'],
]);
const readText = (file) => readFileSync(resolve(root, file), 'utf8');
const writeText = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const readJson = (file) => JSON.parse(readText(file));
const writeJson = (file, value) => writeText(file, JSON.stringify(value, null, 2) + '\n');
function ensureUniqueLine(file, prefix, replacement) {
  const lines = readText(file).replace(/\r\n/g, '\n').split('\n');
  const matches = lines.map((line, index) => line.startsWith(prefix) ? index : -1).filter((index) => index >= 0);
  if (matches.length !== 1) throw new Error(`${file}: expected one line beginning ${prefix}; found ${matches.length}`);
  lines[matches[0]] = replacement;
  writeText(file, lines.join('\n'));
}
function replaceOnce(file, from, to) {
  const value = readText(file);
  const pieces = value.split(from);
  if (pieces.length !== 2) throw new Error(`${file}: expected one occurrence of ${from}; found ${pieces.length - 1}`);
  writeText(file, pieces[0] + to + pieces[1]);
}
function insertBefore(file, anchor, marker, block) {
  const text = readText(file).replace(/\r\n/g, '\n');
  if (text.includes(marker)) throw new Error(`${file}: ${marker} already exists; inspect before proceeding.`);
  const at = text.indexOf(anchor);
  if (at < 0 || text.indexOf(anchor, at + anchor.length) >= 0) throw new Error(`${file}: expected one insertion anchor ${anchor}`);
  writeText(file, text.slice(0, at) + block + '\n\n' + text.slice(at));
}
function addUnique(rows, key, row) {
  if (rows.some((item) => item[key] === row[key])) throw new Error(`Duplicate ${key}: ${row[key]}`);
  rows.push(row);
}

const sources = readJson(files.sources);
const claims = readJson(files.claims);
const events = readJson(files.events);
const memberEvents = readJson(files.memberEvents);
const coverage = readJson(files.coverage);
const roster = readJson(files.roster);
const matrix = readJson(files.matrix);
const summary = readJson(files.summary);
const validatorText = readText(files.validator);
if (sources.length !== 1300 || claims.length !== 1313 || events.length !== 1043 || memberEvents.length !== 3880 ||
    coverage.counts.known_verified_member_year_records !== 989 || roster.counts.member_date_evidence_facts !== 2568 ||
    matrix.counts.rows !== 269 || matrix.counts.checks !== 268 || matrix.counts.gap !== 252 ||
    ids.sources.some((id) => sources.some((row) => row.id === id)) || ids.claims.some((id) => claims.some((row) => row.id === id)) ||
    events.some((row) => row.id === ids.schedule || row.id === ids.performance) ||
    existsSync(resolve(root, files.report)) || validatorText.includes("check('H281 separates the Odaiba schedule from its single-day witness'")) {
  throw new Error('H281 preflight did not match the intact H280 checkpoint; no files were changed.');
}
const people = names.map((name) => {
  const person = coverage.members.find((entry) => entry.id === namesToIds.get(name));
  if (!person || person.name_ja !== name || !person.cohort_memberships?.some((path) => path.cohort_label === '2期') ||
      !coverage.member_years.some((row) => row.member_id === person.id && row.year === 2006)) {
    throw new Error(`H281 performer identity or 2006 shared member-year is missing: ${name}`);
  }
  return person;
});
if (new Set(people.map((person) => person.id)).size !== 9) throw new Error('Expected nine distinct canonical participant identities.');

const backupRoot = resolve(root, 'output/r15/backups/h281-before-apply');
const backupPaths = [
  ...Object.values(files).filter((file) => file !== files.report), 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
];
for (const file of backupPaths) {
  const from = resolve(root, file);
  if (!existsSync(from)) throw new Error(`H281 backup source missing: ${file}`);
  const to = resolve(backupRoot, file.replaceAll('/', '__'));
  if (!existsSync(to)) { mkdirSync(resolve(to, '..'), { recursive: true }); copyFileSync(from, to); }
}

const fujiSource = {
  id: ids.sources[0], title: 'フジテレビ：お台場冒険王2006 開催案内', url: 'https://www.fujitv.co.jp/m/bohken2006/',
  published_at: null, publication_date_status: 'The archived mobile page gives the festival opening span but does not expose an exact publication timestamp.',
  retrieved_at: '2026-11-07', source_level: 'A_broadcaster_archive',
  observed_via: 'Directly opened Fuji TV archived event page; it states OPEN 2006-07-15 through 2006-08-31 and lists the festival venue sections. It does not itself identify the AKB48 schedule or prove an individual stage took place.',
  content_sensitivity: 'Public broadcaster event dates and venue index only.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no page images copied',
  claims: [ids.claims[0]], retrieval_status: 'official_archive_page_directly_opened; festival dates read; AKB schedule is sourced separately',
};
const officialSource = {
  id: ids.sources[1], title: 'AKB48 Official Blog：冒険王！', url: 'https://ameblo.jp/akihabara48/entry-10014603897.html',
  published_at: null, publication_date_status: 'The directly opened page does not expose a posting timestamp in the retrieved view; do not infer one from the entry number.',
  retrieved_at: '2026-11-07', source_level: 'A_official_primary_page_directly_opened',
  observed_via: 'Directly opened AKB48 Official Blog; the Odaiba section says AKB48 planned activity on 14 days, including mini-live or TV-phone campaign, lists four July and ten August dates, gives a 14:00–15:00 window, and details a five-per-stage photography-permit lottery. The listed dates are labelled planned; the article timestamp is not visible.',
  content_sensitivity: 'Official public event announcement and photography-permit procedure; no applicant personal data retained.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no blog text or images mirrored',
  claims: [ids.claims[1]], retrieval_status: 'official_blog_directly_opened; exact publication date unavailable; schedules remain announced/planned unless separately verified',
};
const witnessSource = {
  id: ids.sources[2], title: 'AKB48＠メモリスト：チームＫお台場イベント初登場', url: 'https://akb48.blog.fc2.com/blog-entry-188.html',
  published_at: '2006-07-16T17:24:00+09:00', publication_date_status: 'The search-index excerpt displays 2006/07/16 17:24; the underlying page was not directly retrieved in this batch.',
  retrieved_at: '2026-11-07', source_level: 'D_contemporaneous_fan_report_search_excerpt_only',
  observed_via: 'Search-index excerpt of a same-day attendee report. The displayed excerpt says the event began at 14:00, gives nine names, and describes three songs; it says the order of the second and third songs was uncertain. Direct page opening returned cache miss. This is one attributed witness, not an official cast or completion record.',
  content_sensitivity: 'Public performance and one attendee report; no private interaction, consensus, or member-character inference.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full diary text or images mirrored',
  claims: [ids.claims[2]], retrieval_status: 'same_day_search_index_excerpt_only; direct page returned cache miss; one witness; no independent lineup confirmation',
};
addUnique(sources, 'id', fujiSource);
addUnique(sources, 'id', officialSource);
addUnique(sources, 'id', witnessSource);

const claimsToAdd = [
  {
    id: ids.claims[0], claim: '富士電視台「お台場冒険王2006」官方封存頁列出活動開放期間為2006-07-15至2006-08-31。此頁只證明活動場期及場區索引；本身沒有列出AKB48的出演安排，亦不能證明特定舞台實際完成。',
    source_ids: [ids.sources[0]], event_date: '2006-07-15/2006-08-31', known_since: null, valid_from: null, valid_to: null,
    date_precision: 'Official page gives a day-level festival opening span; exact page publication date is unavailable.',
    verification_status: 'directly_opened_broadcaster_archive_for_festival_dates_only; not an AKB appearance record',
    claim_type: '2006_FUJI_TV_ODAIBA_BOUKEN_OH_FESTIVAL_OPENING_SPAN', module: 'GROUP_EVENT_CONTEXT', sensitivity: 'normal',
    content_sensitivity: 'Public festival dates only.', rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Use only to place the venue season in summer 2006; do not imply festival admission price, AKB access rules or a completed AKB appearance.',
  },
  {
    id: ids.claims[1], claim: 'AKB48 Official Blog公告「お台場冒険王」期間計劃在14日舉辦特設舞台活動，包括迷你Live或電視電話企劃；列出7月16日Team K、7月22日Team K、7月29日Team A、7月30日Team K，另列8月6、7、12、21、22、23、27、28、29、30日，並稱活動時段為14:00至15:00。文章稱Team K將首次參加お台場，並寫明每個stage以抽選發5張攝影許可證、申請截止為拍攝日前3日21時、結果預定在前2日15時前公布。這些是原公告計劃與當時拍攝規則；頁面發布日未能從當前頁面確認，其他場次是否按計劃完成、每日活動形式、入場資格及費用仍未確認。',
    source_ids: [ids.sources[1]], event_date: '2006-07-16/2006-08-30', known_since: null, valid_from: null, valid_to: null,
    date_precision: 'The page lists exact scheduled dates and a shared time window but its own publication timestamp is unavailable; dates are explicitly announced as planned.',
    verification_status: 'directly_opened_official_announcement; scheduled_only_except_for_separately_witnessed_2006-07-16_activity; photo permit rule applies to photography, not proven as event-entry rule',
    claim_type: '2006_AKB48_ODAIBA_BOUKEN_OH_ANNOUNCED_SCHEDULE_AND_PHOTOGRAPHY_PERMIT', module: 'FAN_EVENT_ACCESS_AND_TIME_BUDGET', sensitivity: 'normal',
    content_sensitivity: 'Official public event announcement; no application records or personal contact details retained.',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Keep the 14 dates and photo-permit lottery distinct from completed appearances and event entry. Five permits are a count, not a probability. Do not infer photo access for non-winners, event access, fee, geographic eligibility, or general-public availability.',
  },
  {
    id: ids.claims[2], claim: 'AKB48＠メモリスト同日搜尋索引顯示一篇2006-07-16 17:24刊出的「チームＫお台場イベント初登場」報告。可見摘要稱活動於14時開始，並列出大島優子、河西智美、大堀恵、宮澤佐江、秋元才加、野呂佳代、梅田彩佳、増田有華、松原夏海九名出演者；作者稱先演「ふしだらな夏」，另兩首為「転がる石になれ」與「Virgin love」，但記不起後兩首先後。文章原頁本批cache miss；名單、曲目和完成情況只由一則同日單一觀眾索引摘錄支持，不是官方逐場名冊或獨立互證。',
    source_ids: [ids.sources[2], ids.sources[1]], event_date: '2006-07-16', known_since: '2006-07-16', valid_from: null, valid_to: null,
    date_precision: 'The search excerpt displays a same-day post timestamp and a date-specific eyewitness account; original article body was not retrieved.',
    verification_status: 'same_day_search_index_excerpt_only_single_attendee_report; cast and performance details remain witness-attributed; not independently confirmed',
    claim_type: '2006_TEAM_K_FIRST_ODAIBA_EVENT_SINGLE_WITNESS_REPORT', module: 'GROUP_STAGE_HISTORY_AND_MEMBER_PUBLIC_WORK', sensitivity: 'normal',
    content_sensitivity: 'Public group performance; no exact member dialogue, private interaction, personality, or audience consensus claimed.',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Use the nine names only as one witness-reported lineup for this date. Do not infer a complete Team K roster, absences, lineup at other dates, or individual highlights. The second and third song order remains unknown.',
  },
];
for (const claim of claimsToAdd) addUnique(claims, 'id', claim);

const plannedDates = ['2006-07-16','2006-07-22','2006-07-29','2006-07-30','2006-08-06','2006-08-07','2006-08-12','2006-08-21','2006-08-22','2006-08-23','2006-08-27','2006-08-28','2006-08-29','2006-08-30'];
addUnique(events, 'id', {
  id: ids.schedule, generation: null, member_ids: [], member_names_ja: [], event_date: '2006-07-15/2006-08-31', known_since: null,
  kind: 'announced_akb48_odaiba_bouken_oh_summer_activity_series', source_ids: [ids.sources[0], ids.sources[1]],
  claim_ids: [ids.claims[0], ids.claims[1]], planned_activity_dates: plannedDates,
  verification_status: 'Fuji TV directly confirms the festival span; AKB Official Blog directly announces 14 planned dates and photography permits. Exact blog publication date and completion status for all dates are unknown.',
  actual_attendance: 'This record is the announced series only. Do not treat the 14 scheduled dates as 14 completed events; the July 16 report is stored separately as a single-witness completion.',
  playability: 'research_only; the dated schedule, competing work/school/family plans, Odaiba travel and the separate photo-permit lottery can inform future player routes. Event-entry rules, fee, geography, daily campaign format and announcement-known date remain unknown; no runtime trigger or access odds are implemented.',
  scope_note: 'The official blog lists 14 planned activity days: four July Team A/K dates and ten August dates; only July 16 has a same-day witness in this batch. Five photo permits per stage is a permit count, not a chance percentage or an entry cap. The application is for photography, not established as the event admission route. No real applicant data is stored.',
  status_timeline: [{ status: 'announced_schedule', date: null, source_ids: [ids.sources[1]], note: 'Announcement timestamp unavailable; the listed dates are marked planned.' }],
  related_event_ids: [ids.performance],
});
addUnique(events, 'id', {
  id: ids.performance, generation: 2, member_ids: people.map((person) => person.id), member_names_ja: names,
  event_date: '2006-07-16', known_since: '2006-07-16', kind: 'team_k_first_odaiba_mini_live_single_witness',
  source_ids: [ids.sources[0], ids.sources[1], ids.sources[2]], claim_ids: [ids.claims[0], ids.claims[1], ids.claims[2]],
  verification_status: 'Official schedule names Team K on July 16; one same-day search-index excerpt reports the event and nine performers. The page itself was not directly retrieved; no official per-show cast or independent lineup record was found.',
  actual_attendance: 'One same-day witness excerpt reports the 14:00 event and names nine performers. This is not an official complete nightly lineup; the complete Team K roster, absences, and other event dates remain unresolved.',
  reported_setlist: [{ title: 'ふしだらな夏', order: 'reported_first' }, { title: '転がる石になれ', order: 'order_uncertain_with_next' }, { title: 'Virgin love', order: 'order_uncertain_with_previous' }],
  playability: 'research_only; a fictional fan might hear the schedule through different channels, have the 14:00–15:00 window conflict with work or family, travel to Odaiba, apply separately for photo permission, attend without taking photos if permitted, read a later report, or skip. Fee, event-entry requirements, weather outcome, travel cost, and player eligibility are not established here; no runtime branch is implemented.',
  scope_note: 'The nine members share one witness-reported public-work topic. The first song is reported as ふしだらな夏; the order of 転がる石になれ and Virgin love is uncertain. The report is search-excerpt-only and cannot prove the official lineup or each member’s presence independently. No member dialogue is reproduced.',
  status_timeline: [
    { status: 'scheduled', date: '2006-07-16', source_ids: [ids.sources[1]], note: 'AKB Official Blog planned a Team K appearance between 14:00 and 15:00; announcement publication date is unavailable.' },
    { status: 'reported_completed', date: '2006-07-16', source_ids: [ids.sources[2]], note: 'One same-day search-index excerpt reports that the event started and names nine performers; underlying article could not be opened.' },
  ],
  related_event_ids: [ids.schedule],
});

for (const person of people) {
  const name = person.name_ja;
  const candidateId = 'akb15-member-h281-odaiba-k-' + person.id.split(':').pop().replace(/[^a-z0-9-]/gi, '');
  addUnique(memberEvents, 'id', {
    id: candidateId, generation: 2, cohort: '2期', member_id: person.id, member_name_ja: name,
    event_date: '2006-07-16', announcement_date: null, known_since: '2006-07-16',
    kind: 'single_witness_reported_team_k_odaiba_bouken_oh_performance', topic_group: ids.topic,
    related_event_id: ids.performance, source_ids: [ids.sources[2]], claim_ids: [ids.claims[2]],
    verification_status: 'One same-day search-index excerpt lists this member among nine performers at the 2006-07-16 Odaiba event; original article not directly retrieved and no independent per-member attendance record found.',
    content_sensitivity: 'public_group_stage_work_single_witness; no private interaction, authentic member quote, or universal response inferred',
    member_year_counted: true, research_target_tier: 'one shared group topic; low-confidence witness reference; no forced individual-highlight quota',
    playability: 'research_only; exposure, discovery channel, schedule feasibility and response vary; no runtime branch implemented',
    date_precision: 'Same-day search-index excerpt displays 2006-07-16 17:24 and names the performer; the source article body was not retrievable in this batch.',
    scope_note: 'One shared external-stage topic for the single witness-reported date only. It does not establish an official full roster, formal joining date, attendance on another date, or personal interaction.',
  });
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({
    id: candidateId, event_date: '2006-07-16', event_year: 2006, kind: 'single_witness_reported_team_k_odaiba_bouken_oh_performance',
    topic_group: ids.topic, source_ids: [ids.sources[2]], verification_status: 'Same-day search-index excerpt only; one witness; no per-member independent confirmation.', counted_toward_member_year_target: true,
  });
  const presence = {
    valid_from: null, valid_to: null, activity_presence_at: '2006-07-16',
    interval_type: 'date-specific Odaiba public event participant listed in one same-day search-index excerpt; no formal accession or continuous interval inferred',
    source_ids: [ids.sources[2]],
    verification_status: 'One same-day attendee excerpt names this performer on 2006-07-16; article body and official per-show cast were unavailable.',
    scope: 'Single reported public-event date only; not a formal join boundary, complete stage roster, or evidence of participation in other scheduled dates.',
  };
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((row) => row.activity_presence_at === '2006-07-16' && row.source_ids?.includes(ids.sources[2]))) person.membership_intervals_verified.push(presence);
  const cohortPath = person.cohort_memberships.find((row) => row.cohort_label === '2期');
  cohortPath.source_ids = [...new Set([...(cohortPath.source_ids ?? []), ids.sources[2]])];
  cohortPath.membership_intervals_verified ??= [];
  if (!cohortPath.membership_intervals_verified.some((row) => row.activity_presence_at === '2006-07-16' && row.source_ids?.includes(ids.sources[2]))) cohortPath.membership_intervals_verified.push(presence);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2006);
  if (year.counted_topic_ids.includes(ids.topic)) throw new Error(`H281 topic already counted for ${name}.`);
  year.counted_topic_ids.push(ids.topic);
  year.counted_topic_count = year.counted_topic_ids.length;
  const minTarget = coverage.counts.per_verified_member_year_event_target?.minimum_target ?? 2;
  year.coverage_status = year.counted_topic_count >= minTarget ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_reference_target' : 'below_assigned_target_no_forced_search';
  year.target_is_mandatory = false;
  year.assignment_note = 'Reference topic targets describe research coverage only; no forced follow-up or player popup quota.';
  person.event_count_by_verified_year['2006'] = (person.event_count_by_verified_year['2006'] ?? 0) + 1;
  roster.date_evidence.push({
    member_id: person.id, cohort_label: '2期', cohort_path_labels: ['2期'], fact_type: 'date_specific_public_activity_presence',
    date_value: '2006-07-16', date_precision: 'day', source_ids: [ids.sources[2]],
    status: 'A same-day search-index excerpt lists the person among nine performers at the Team K Odaiba event; the article page itself was not retrieved.',
    interpretation: 'One low-confidence, witness-reported public activity date; no formal accession, continuous member interval, complete Team K roster or other-date participation inferred.',
  });
}
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.counted_topic_count >= row.reference_topic_count).length;
coverage.counts.member_years_below_assigned_topic_target = coverage.counts.known_verified_member_year_records - coverage.counts.member_years_meeting_assigned_topic_target;
if (coverage.counts.verified_member_year_denominator !== null || coverage.counts.known_verified_member_year_records !== 989) throw new Error('H281 must preserve 989 known member-years and the unknown denominator.');
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_facts_with_unresolved_provenance_refs = roster.date_evidence.filter((row) => row.unresolved_provenance_refs?.length).length;
roster.counts.unresolved_provenance_reference_count = roster.date_evidence.reduce((sum, row) => sum + (row.unresolved_provenance_refs?.length ?? 0), 0);
const rosterPath = roster.cohorts.find((row) => row.cohort_label === '2期');
if (!rosterPath) throw new Error('H281 could not locate the shared 2期 path.');
rosterPath.date_specific_presence_fact_count += people.length;
writeJson(files.memberEvents, memberEvents);
writeJson(files.coverage, coverage);
writeJson(files.roster, roster);

const matrixRow = {
  id: 'H281', subject: '2006年お台場冒険王：AKB48的14日公告、Team K首次赴台場及攝影許可抽選',
  year_range: '2006-07-15/2006-08-31', claim_ids: ids.claims, claim_source: files.claims,
  research_status: 'Fuji TV directly confirms the summer festival span; AKB Official Blog directly gives a 14-date planned schedule and a five-per-stage photography-permit lottery. One same-day search-index excerpt reports the July 16 Team K event and nine names, but the article body was not retrieved. Only this single date receives shared member topics; remaining scheduled dates are not marked complete.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Store the festival span, the 14 AKB-planned dates, the 14:00–15:00 window, photo-permit application/announcement timetable and five permits per stage as source-specific announced rules. Keep the entire 14-day schedule separate from the one July 16 single-witness completion. Add exactly nine shared member topics and date-presence slices for the names in the same-day excerpt, without promoting it to an official complete cast. Do not turn five permits into a probability, a photo permit into an event-entry ticket, or the unknown announcement date/access/fee into gameplay rules; no runtime is implemented.',
  evidence: [files.sources + '#' + ids.sources[0], files.sources + '#' + ids.sources[1], files.sources + '#' + ids.sources[2],
    ...ids.claims.map((id) => files.claims + '#' + id), files.events + '#' + ids.schedule, files.events + '#' + ids.performance, files.report],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds 3 source records, 3 claims, 2 group event rows, 9 shared member-topic candidates and 9 date-specific presence facts; adds 0 identities or member-years. All content remains research-only.',
};
matrix.rows.push(matrixRow);
matrix.counts = {
  ...matrix.counts, rows: matrix.rows.length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  checks: matrix.rows.length - matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
};
writeJson(files.matrix, matrix);

const report = [
  '# H281 — お台場冒険王2006：Team K首次外地活動與單一觀眾記錄', '',
  '## 能直接核實的官方層', '',
  '富士電視台封存頁列出「お台場冒険王2006」於2006年7月15日至8月31日開放。AKB48 Official Blog另有「冒険王！」公告，安排AKB48在活動期間14日到特設舞台舉辦迷你Live或電視電話企劃，列出7月16日Team K、7月22日Team K、7月29日Team A、7月30日Team K，以及8月6、7、12、21、22、23、27、28、29、30日；公告時間為14:00–15:00。官方文字稱Team K首次參加お台場。', '',
  'AKB官方公告頁目前能直讀，但頁面沒有顯示原刊時間，所以玩家在何時能預先知道這些日程仍unknown。14日是預定活動日數，不代表14場全部按計劃舉行。富士電視台的活動封存頁只核對整個夏日活動日期，並非AKB出演完成紀錄。', '',
  '## 攝影許可與活動入場要分開', '',
  'AKB官方公告寫明每個stage抽選發出5張攝影許可證，申請截止於拍攝日前3日21時，結果預定於前2日15時前通知。這是攝影許可的數量和申請日程；「5張」不是5%中選率，也不代表活動只有5人可入場。活動入場資格、費用、地點限制、電視電話企劃如何參加，本批沒有核實。', '',
  '## 7月16日的完成狀態仍屬單人見證', '',
  'AKB48＠メモリスト搜尋索引顯示同日17:24刊出「チームＫお台場イベント初登場」。可見摘要稱14時開始，列大島優子、河西智美、大堀恵、宮澤佐江、秋元才加、野呂佳代、梅田彩佳、増田有華、松原夏海九人，並記錄「ふしだらな夏」及另外兩首「転がる石になれ」「Virgin love」。作者只記得「ふしだらな夏」是首曲，後兩首次序不確定。原始文章直接開啟時cache miss，因此這批只把它標作低信度、同日單一觀眾索引摘錄；並非官方逐場名單，也不代表其餘Team K成員缺席。', '',
  '## 可改寫成的粉絲人生節點（尚未接runtime）', '',
  '- 同一個下午，東京大型夏日活動提供劇場以外的接觸點。學生可能被補習或家長行程卡住；輪班者可能要換班；剛搬到關東以外的人可能只看到轉述；有空而住附近的人才可能考慮當日到場。這些是玩法推論，不是已知參加者母群。',
  '- 攝影申請可以獨立於「去不去活動」：玩家可以申請、落選後仍評估到場、只看不拍、改去當晚劇場、只讀後記或略過。官方只核了攝影許可流程，是否能無許可入場、當日活動費及跨地區資格仍未明。',
  '- 九名成員共用一筆公開舞台題材；目前沒有足夠證據將某人的工作拆成獨立名場面。若後續找到官方完整演出紀錄，再按同日同事件更新來源信度；不回填其他日期或完整名冊。',
  '- 活動有明確時段和多日安排，但公告原刊時間unknown；除非再找到可定日的公告副本，不把日期排進可提前觸發的遊戲時間線。',
  '', '以上內容屬史料索引和玩法設計研究，未實作為遊戲事件、人物對話、門票規則、費用、機率或存檔回響。', '',
  '## 索引與驗收界線', '',
  '- 新增3來源：富士電視台活動期官方頁、AKB官方出演／攝影公告、メモリスト同日搜尋摘要；新增3項主張及2個分開的group event（14日預定系列／7月16日單人見證）。',
  '- 為九名摘要列出的成員各新增1個共享公開工作題材與2006-07-16日期存在切片；0新身份／人年。完整名冊、人年分母及活動參加母數均unknown。',
  '- 累計1,303來源／1,316主張／1,045團體事件／3,889成員候選／989已核人年／2,577日期事實。Matrix 270列／269檢查／253 gap／16 partial／1 reference／0 complete；指定研究validator目標283項。',
  '- Research-only；沒有修改runtime、存檔、replay或凍結的0.11版本。', '',
  '## 來源', '',
  '- [富士電視台：お台場冒険王2006](https://www.fujitv.co.jp/m/bohken2006/)：活動官方封存頁，核對2006-07-15至08-31活動期；沒有在此頁核對AKB完成演出。',
  '- [AKB48 Official Blog：冒険王！](https://ameblo.jp/akihabara48/entry-10014603897.html)：直讀公告列出的14個預定日期、14:00–15:00時段及每個stage五張攝影許可抽選；原刊時間未顯示，公告不等於全部完成。',
  '- [AKB48＠メモリスト：チームＫお台場イベント初登場](https://akb48.blog.fc2.com/blog-entry-188.html)：搜尋摘要顯示同日觀演記、九名出演者及三首曲目；原文cache miss，僅作低信度單一觀眾見證。',
].join('\n');
writeText(files.report, report + '\n');

let validator = readText(files.validator);
const cumulativeReplacements = [
  ['sources.length === 1300', 'sources.length === 1303'], ['claims.length === 1313', 'claims.length === 1316'],
  ['groupEvents.length === 1043', 'groupEvents.length === 1045'], ['memberEvents.length === 3880', 'memberEvents.length === 3889'],
  ['member_date_evidence_facts === 2568', 'member_date_evidence_facts === 2577'],
  ['historyMatrix.counts.rows === 269', 'historyMatrix.counts.rows === 270'],
  ['historyMatrix.counts.checks === 268', 'historyMatrix.counts.checks === 269'],
  ['historyMatrix.counts.gap === 252', 'historyMatrix.counts.gap === 253'],
];
for (const [before, after] of cumulativeReplacements) {
  if (!validator.includes(before)) throw new Error(`Could not update cumulative validator assertion: ${before}`);
  validator = validator.replaceAll(before, after);
}
const newCheck = `
check('H281 separates the Odaiba schedule from its single-day witness', () => {
  const fuji = sources.find((row) => row.id === 'AKB15-S1302');
  const official = sources.find((row) => row.id === 'AKB15-S1303');
  const witness = sources.find((row) => row.id === 'AKB15-S1304');
  const festival = claims.find((row) => row.id === 'AKB15-C1314');
  const scheduleClaim = claims.find((row) => row.id === 'AKB15-C1315');
  const performanceClaim = claims.find((row) => row.id === 'AKB15-C1316');
  const schedule = groupEvents.find((row) => row.id === 'akb-2006-odaiba-bouken-oh-summer-schedule');
  const performance = groupEvents.find((row) => row.id === 'akb-2006-odaiba-bouken-oh-team-k-july-16');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H281');
  const report = readFileSync(resolve(root, 'docs/research/akb-2006-odaiba-bouken-oh-team-k-first-outdoor-event-h281.md'), 'utf8');
  const performers = memberEvents.filter((row) => row.source_ids.includes('AKB15-S1304') && row.topic_group === '2006_odaiba_bouken_oh_team_k_first_outdoor_event');
  requireValue(fuji?.url.includes('fujitv.co.jp/m/bohken2006') && festival?.claim.includes('2006-07-15至2006-08-31') && festival?.known_since === null, 'H281 must use Fuji TV only for the festival span and leave announcement knowledge date unknown');
  requireValue(official?.retrieval_status.startsWith('official_blog_directly_opened') && scheduleClaim?.claim.includes('14:00至15:00') && scheduleClaim?.claim.includes('五張攝影許可證') && scheduleClaim?.content_review_status.includes('不是機率'), 'H281 announced dates and photo-permit count must remain directly sourced and not be turned into an odds or entry rule');
  requireValue(witness?.retrieval_status.includes('search_index_excerpt_only') && performanceClaim?.verification_status.includes('single_attendee_report') && performanceClaim?.claim.includes('後兩首先後'), 'H281 lineup and setlist must remain attributed to an inaccessible single-witness excerpt');
  requireValue(schedule?.planned_activity_dates.length === 14 && schedule?.member_ids.length === 0 && schedule?.known_since === null && performance?.event_date === '2006-07-16' && performance?.member_ids.length === 9 && performance?.known_since === '2006-07-16', 'H281 must keep the planned 14-day series separate from the one July 16 witness report');
  requireValue(performers.length === 9 && historyMatrix.counts.rows === 270 && historyMatrix.counts.checks === 269 && historyMatrix.counts.gap === 253 && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false, 'H281 must add exactly nine shared topics and a research-only matrix gap');
  requireValue(coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2577, 'H281 must preserve the unknown full member-year denominator and add only nine date facts');
  requireValue(report.includes('原刊時間unknown') && report.includes('5張」不是5%') && report.includes('0新身份／人年') && report.includes('Research-only'), 'H281 report must preserve announcement-date, lottery, member-year and implementation boundaries');
  requireValue(sources.length === 1303 && claims.length === 1316 && groupEvents.length === 1045 && memberEvents.length === 3889, 'H281 aggregate data must synchronize across source, claim, group and member rows');
});
`;
if (validator.includes("check('H281 separates the Odaiba schedule from its single-day witness'")) throw new Error('H281 validator check already exists.');
const outputAnchor = '\nconst result = {';
if (!validator.includes(outputAnchor)) throw new Error('Validator output insertion point not found.');
validator = validator.replace(outputAnchor, '\n' + newCheck + outputAnchor);
writeText(files.validator, validator);

const progressEntry = '- [x] H281（2026-11-07）：富士電視台封存頁與AKB官方Blog直接核對「お台場冒険王2006」活動期、AKB 14日預定日程及每場5張攝影許可抽選；メモリスト7月16日同日觀演文原頁cache miss，僅用搜尋索引摘要記錄Team K九名名單與曲目。預定系列與單日完成見證分開，公告原刊時間、入場資格／費用、其餘13場實況unknown。新增3來源／3主張／2 group events／9共享成員題材／9日期存在切片；0身份／人年。總數1,303／1,316／1,045／3,889／989／2,577；分母unknown；matrix 270／269／253 gap／16 partial／1 reference／0 complete；指定研究validator目標283項。research-only，runtime／存檔／replay／0.11未改。詳見[H281研究稿](docs/research/akb-2006-odaiba-bouken-oh-team-k-first-outdoor-event-h281.md)。';
insertBefore('PROGRESS.md', '- [x] H280（2026-11-07）', '- [x] H281（2026-11-07）', progressEntry);
insertBefore('TASKS.md', '- [x] H280（2026-11-07）', '- [x] H281（2026-11-07）', progressEntry);

ensureUniqueLine('CODEX_HANDOFF.md', '- **最新批次：H280', '- **最新批次：H281，研究驗收待跑（目標283項）。**AKB官方Blog直讀列出お台場冒険王14日預定活動、14:00–15:00及每stage抽選5張攝影許可證；富士電視台核活動期。メモリスト7月16日同日文章只從搜尋摘要可讀，原頁cache miss，報告九名Team K出演者及曲目，保持單一見證。新增3來源／3主張／2團體事件／9共享題材／9日期切片；0身份／人年。總數1,303／1,316／1,045／3,889／989／2,577；分母unknown；matrix 270／269／253 gap／16 partial／1 reference／0 complete。原刊時間、入場資格、費用及其他13個日期的完成情況unknown；攝影許可數量不作機率或入場限制。runtime／存檔／replay／0.11不變。詳見[H281稿](docs/research/akb-2006-odaiba-bouken-oh-team-k-first-outdoor-event-h281.md)。');
ensureUniqueLine('CODEX_HANDOFF.md', '- **目前索引總數：**', '- **目前索引總數：**1,303來源、1,316主張、1,045團體事件、3,889成員事件候選、420 identities、49 cohort paths、989已核人年（full denominator unknown）、2,577日期事實；名冊／人年完整分母unknown。');
ensureUniqueLine('CODEX_HANDOFF.md', '- **下一步（依使用者優先次序）**：', '- **下一步（依使用者優先次序）**：繼續沿2006年夏季媒體／地方演出查證可直讀的公告與同期記事；再分開已預告、已完成、玩家可能接觸及個人見證。優先補官方原頁或第二個獨立同期來源，未取得前不新增玩法機率／費用／入場條件，不硬湊成員個人名場面。');
insertBefore('DEBUG_HANDOFF.md', '- **H280研究驗收282/282 PASS**', '- **H281研究驗收待跑**', '- **H281研究驗收待跑（目標283項）**：已把お台場冒険王官方14日預定schedule／5張攝影許可抽選與單日見證拆開；7月16日メモリスト只讀到搜尋摘要，原頁cache miss。九名成員共享一個低信度公開工作題材；活動入場費、資格、公告日期及其他預定日實況unknown。runtime／存檔／replay／0.11未改。');
insertBefore('SOURCE_INVENTORY.md', '### K2初日候補票與其後漸熟的單一粉絲路徑（H280', '### お台場冒険王2006的Team K首次外地活動與官方攝影許可（H281', [
  '### お台場冒険王2006的Team K首次外地活動與官方攝影許可（H281；S1302–S1304／C1314–C1316）', '',
  '- 富士電視台封存頁直接核對活動期；AKB Official Blog直讀14日預定schedule、14:00–15:00、Team K首度參加及每stage五張攝影許可抽選。官方Blog原刊日未顯示；預定不等於完成。',
  '- 同日メモリスト7月16日文章只由搜尋摘要可讀，原文cache miss；摘要列九位Team K出演者及三首曲目。全為單一見證，曲目後兩首次序不明；不推成完整cast或其他日期演出。',
  '- 新增3來源／3主張／2團體事件／9共享成員題材／9日期存在切片；0新身份／人年。入場資格、費用、公告可知時間、其他場完成情況unknown；攝影許可5人不作機率。Research-only，見[H281稿](docs/research/akb-2006-odaiba-bouken-oh-team-k-first-outdoor-event-h281.md)。', '',
].join('\n'));

const readmeStatus = '> 研究狀態（2026-11-07）：R15累積1,303來源、1,316主張、1,045團體事件、3,889成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,577筆日期事實。完整名冊及人年分母仍unknown。H239–H281續查2005–2007早期活動與地域／生活階段線索；H271–H273交叉核對Team A A1/A2/A3錄音範圍並補宇佐美友紀DVD入口；H274分開早期甄選／排練／典禮人數與具名快照；H275保存匿名成人式／劇場缺席回顧；H276–H277記錄2007年FC新年活動的直讀見證與搜尋摘錄；H278–H280整理K2初看、短暫候補票成功及後續漸熟的單一粉絲路徑；H281新增お台場冒険王官方預定系列、攝影許可規則及7月16日Team K九名出演者的低信度單人索引見證。History matrix 270列（269檢查／253缺口／16局部／1參考／0完整）；指定研究validator目標283項。H244–H281均research-only，runtime／存檔／replay／0.11未改。';
ensureUniqueLine('README.md', '> 研究狀態（2026-11-07）：', readmeStatus);
const readmeIndex = '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H281續查2005–2007早期活動、成員範圍、地域與生活階段入口。H274交叉核對早期名冊快照，H275記錄匿名成人式與劇場班表衝突回顧；H276新增2007-01-05單一觀眾的FC才藝昼場直讀報告；H277新增2007-01-04卡拉OK頁的搜尋摘錄低信度線索；H278新增一位粉絲從K1st初看、暫停到因K2nd「青春ガールズ」再訪的單人回憶；H279新增K2第二天同期見證及16名出演者共享題材；H280另收同一粉絲作者的K2初日進場與適應回顧索引摘錄；H281新增お台場冒険王2006官方14日預定活動與攝影許可流程，並記一則7月16日Team K九名出演者的低信度同日索引見證。現有1,303來源、1,316主張、1,045團體事件、3,889成員候選、989已核人年、日期事實2,577；名冊範圍9筆。History matrix 270列（269檢查／253缺口／16局部／1參考／0完整）；指定研究驗證器目標283項。H244–H281仍research-only，runtime／存檔／replay／0.11未改。詳見[H281研究稿](docs/research/akb-2006-odaiba-bouken-oh-team-k-first-outdoor-event-h281.md)、[H280研究稿](docs/research/akb-2006-k2-opening-fan-access-adjustment-h280.md)、[當前交接](CODEX_HANDOFF.md)。';
ensureUniqueLine('README.md', '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。', readmeIndex);

summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.early_group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.early_member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.member_roster_date_facts = roster.counts.member_date_evidence_facts;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.latest_research_batch = 'H281';
summary.latest_research_batch_note = 'H281: directly opened Fuji TV festival dates and AKB Official Blog planned Odaiba dates/photo-permit schedule; one July 16 same-day fan-report excerpt remains inaccessible and single-witness. Adds 3 sources, 3 claims, 2 group events, 9 shared member topics and 9 date facts; 0 identities or member-years. Research-only.';
summary.latest = summary.latest_research_batch_note;
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_note = summary.latest_research_batch_note;
summary.latest_batch_sources_added = 3;
summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 2;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 9;
summary.latest_batch_member_event_rows_promoted = 9;
summary.latest_batch_completed_member_topics = 9;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_member_names = names;
summary.latest_batch_member_year_pairs = [];
summary.latest_batch_runtime_changed = false;
summary.h281_sources_added = 3; summary.h281_claims_added = 3; summary.h281_group_events_added = 2;
summary.h281_member_event_candidates_added = 9; summary.h281_new_member_years_added = 0; summary.h281_runtime_changed = false;
summary.research_validation_passed = 283;
summary.research_validation_failed = 0;
summary.research_validation_note = 'H281 target 283 checks; awaiting the specified R15 research-data validator. No simulation, build, or browser playability is implied.';
if (summary.implementation) Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: memberEvents.length, history_matrix_checks: matrix.counts.checks, history_matrix_gap: matrix.counts.gap,
  member_years_verified: coverage.counts.known_verified_member_year_records,
});
if (summary.member_year_coverage) Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null,
  latest_batch_member_event_rows: 9, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [],
  latest_batch_sources_added: 3, latest_batch_claims_added: 3, latest_batch_group_events_added: 2,
  latest_batch_member_event_rows_promoted: 9, latest_batch_completed_member_topics: 9, latest_batch_member_names: names,
  latest_batch_member_year_pairs: [],
});
if (summary.member_roster_register) Object.assign(summary.member_roster_register, {
  date_evidence_facts: roster.counts.member_date_evidence_facts, latest_batch: 'H281', latest_batch_date_facts_added: 9,
});
writeJson(files.sources, sources); writeJson(files.claims, claims); writeJson(files.events, events); writeJson(files.summary, summary);

const validation = await import('node:child_process').then(({ spawnSync }) => spawnSync(process.execPath, [files.validator], { cwd: root, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }));
let validationResult = null;
try { validationResult = JSON.parse(validation.stdout); } catch { /* output is retained below for diagnosis */ }
if (!validationResult) {
  writeText('output/r15/h281-validator-failure.log', `${validation.stdout ?? ''}\n${validation.stderr ?? ''}`);
  throw new Error(`H281 validator did not return JSON (exit ${validation.status}). See output/r15/h281-validator-failure.log.`);
}
summary.research_validation_passed = validationResult.passed;
summary.research_validation_failed = validationResult.failed;
summary.research_validation_note = `${validationResult.passed}/${validationResult.passed + validationResult.failed} ${validationResult.failed === 0 ? 'PASS' : 'with failures'}, specified R15 research-data validator only; not simulation or browser playability.`;
writeJson(files.summary, summary);
if (validationResult.failed === 0 && validation.status === 0) {
  const replacePass = (file, before, after) => replaceOnce(file, before, after);
  replacePass('PROGRESS.md', '指定研究validator目標283項。', `指定研究validator ${validationResult.passed}/${validationResult.passed} PASS。`);
  replacePass('TASKS.md', '指定研究validator目標283項。', `指定研究validator ${validationResult.passed}/${validationResult.passed} PASS。`);
  replacePass('CODEX_HANDOFF.md', '研究驗收待跑（目標283項）', `研究驗收${validationResult.passed}/${validationResult.passed} PASS`);
  replacePass('DEBUG_HANDOFF.md', '- **H281研究驗收待跑（目標283項）**', `- **H281研究驗收${validationResult.passed}/${validationResult.passed} PASS**`);
  replacePass('README.md', '指定研究validator目標283項。', `指定研究validator ${validationResult.passed}/${validationResult.passed} PASS。`);
  replacePass('README.md', '指定研究驗證器目標283項。', `指定研究驗證器${validationResult.passed}/${validationResult.passed} PASS。`);
} else {
  writeText('output/r15/h281-validator-failure.log', `${validation.stdout ?? ''}\n${validation.stderr ?? ''}`);
  throw new Error(`H281 validator failed: ${validationResult.passed} PASS / ${validationResult.failed} FAIL. See output/r15/h281-validator-failure.log.`);
}
console.log(JSON.stringify({
  batch: 'H281', sources: sources.length, claims: claims.length, group_events: events.length,
  member_event_candidates: memberEvents.length, member_years: coverage.member_years.length,
  date_facts: roster.counts.member_date_evidence_facts, matrix: matrix.counts,
  validator: { passed: validationResult.passed, failed: validationResult.failed },
}, null, 2));
