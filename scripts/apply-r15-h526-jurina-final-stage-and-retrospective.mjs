import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H526-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  dateRegister: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', sourceInventory: 'SOURCE_INVENTORY.md',
  researchReport: 'RESEARCH_REPORT.md', codexHandoff: 'CODEX_HANDOFF.md', debugHandoff: 'DEBUG_HANDOFF.md', readme: 'README.md',
};
if (existsSync(backup)) throw new Error(`Refusing to overwrite existing backup: ${backup}`);
mkdirSync(backup, { recursive: true });
for (const relative of Object.values(paths)) {
  const destination = resolve(backup, relative.replaceAll('/', '__'));
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, relative), destination);
}
const readJson = (relative) => JSON.parse(readFileSync(resolve(root, relative), 'utf8'));
const writeJson = (relative, value) => writeFileSync(resolve(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const appendUnique = (array, item, key, label) => {
  if (array.some((existing) => existing[key] === item[key])) throw new Error(`Duplicate ${label}: ${item[key]}`);
  array.push(item);
};
const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents);
const coverage = readJson(paths.coverage);
const dateRegister = readJson(paths.dateRegister);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
if (summary.latest_research_batch !== 'H525' || sources.length !== 2102 || claims.length !== 2217 || events.length !== 1573 || memberEvents.length !== 5460 || coverage.counts.source_member_event_candidate_rows !== memberEvents.length || coverage.members.length !== 421 || coverage.member_years.length !== 1302 || coverage.counts.verified_member_year_denominator !== null || dateRegister.date_evidence.length !== 3642 || matrix.counts.rows !== 510 || matrix.counts.checks !== 509 || matrix.counts.gap !== 492) {
  throw new Error('Unexpected H526 pre-apply baseline; inspect current state before applying.');
}

const memberId = 'akb-person:d6bade0931c7';
const featureEventId = 'ske48-2021-jurina-tokai-tv-retrospective-feature';
const stageEventId = 'ske48-2021-jurina-final-theater-graduation-performance';
const topicFeature = 'ske48_jurina_2021_tokai_tv_retrospective_interview';
const topicStage = 'ske48_jurina_2021_final_theater_graduation_performance';
if (events.some((row) => [featureEventId, stageEventId].includes(row.id)) || claims.some((row) => ['AKB15-C2226', 'AKB15-C2227'].includes(row.id)) || memberEvents.some((row) => ['akb15-member-h526-tokai-tv-retro-d6bade0931c7', 'akb15-member-h526-final-stage-d6bade0931c7'].includes(row.id))) throw new Error('Possible duplicate H526 record exists.');
const member = coverage.members.find((row) => row.id === memberId && row.name_ja === '松井珠理奈');
const cohort = coverage.cohorts.find((row) => row.cohort_label === 'SKE48 1期');
if (!member || !cohort || coverage.member_years.some((row) => row.member_id === memberId && row.year === 2021)) throw new Error('H526 expected existing identity/cohort and no pre-existing Matsui 2021 point-year.');

const sourceRecords = [
  {
    id: 'AKB15-S2107',
    title: '東海テレビ NEWS ONE：松井珠理奈畢業前回顧專題及公開訪問',
    url: 'https://www.tokai-tv.com/newsone/corner/20210419-specialmaterial.html',
    published_at: null,
    publication_date_status: 'The page body displays April 20; the URL slug includes 20210419. The exact posting date/time and the relationship between the body date and path slug are unresolved; retain the visible metadata without asserting that readers saw it before any same-week deadline.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly opened the Tokai TV feature. It recaps the April 11, 2021 graduation concert and attributes retrospective comments to Matsui about her 2008 selection/center role at age 11, pressure, and her hometown connection. This is a later regional-media feature, not evidence of how she or fans felt in 2008 and not an as-run broadcast record.',
    source_level: 'B_regional_broadcaster_member_retrospective_feature',
    observed_via: 'Directly opened on 2026-11-19. Page heading date: 4月20日; URL path: /20210419-specialmaterial.html. The article discusses the April 11 concert and 2008/2018 career reflections. Exact web publication timestamp, television transmission schedule and regional household reception are not shown.',
    content_sensitivity: 'public_member_media_and_career_reflection; paraphrase only; no private medical details inferred',
    rights_status: 'Title, date metadata and concise paraphrase only; no full interview transcript, lyrics, video, or photographs copied.',
    claims: ['AKB15-C2226'],
  },
  {
    id: 'AKB15-S2108',
    title: 'SKE48官方：松井珠理奈卒業公演日期、申請窗口及最終活動日',
    url: 'https://ske48.co.jp/news/detail/1295',
    published_at: '2021-04-14',
    publication_date_status: 'Official SKE48 notice is dated 2021.04.14.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly opened the official SKE48 notice. It announces the theater graduation performance for April 29 at 17:00, gives an application window from April 19 18:00 through April 20 23:59, and lists April 30 as the final activity day. The notice does not establish a player’s eligibility, application, ticket result or travel.',
    source_level: 'A_official_group_ticket_and_lifecycle_notice',
    observed_via: 'Official page dated 2021.04.14; directly reopened 2026-11-19. It lists the graduation stage date/time, application-window timestamps and final activity date separately.',
    content_sensitivity: 'public_event_schedule_and_activity_end_date; no private departure reason inferred',
    rights_status: 'Event metadata and concise paraphrase only.',
    claims: ['AKB15-C2227'],
  },
  {
    id: 'AKB15-S2109',
    title: '株式会社ゼスト：松井珠理奈SKE48劇場卒業公演完成報告',
    url: 'https://www.zest-corp.com/wp/wp-content/uploads/2021/04/7039b6ff4a651d68837c0f6181f48e19.pdf',
    published_at: '2021-04-29',
    publication_date_status: 'The official release header is dated 2021-04-29 and its first event paragraph says the performance took place “today, April 29.” A later set-list footer line instead prints April 27; preserve this internal discrepancy and rely on the header, body and SKE48 advance notice for the event date.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'Directly opened the official Zest PDF. It reports the completed SKE48 theater graduation performance, states that attendance was capped at 110 (venue capacity 299), names the seven listed performers and a secret 福士奈央 appearance, and says a DMM LIVE!! ON DEMAND stream was provided. The release footer’s set-list heading conflicts on date (April 27 versus the header/body April 29).',
    source_level: 'A_official_group_post_event_release',
    observed_via: 'Directly opened on 2026-11-19. PDF header/date, first paragraph and official advance notice agree on 2021-04-29; footer line 37 prints 2021-04-27. The same release reports 110 visitors, capacity 299, streaming and named on-stage roles. Retain the conflict rather than silently correcting the source.',
    content_sensitivity: 'public_performance_and_media_access_metadata; paraphrase only',
    rights_status: 'Metadata and concise paraphrase only; no full press release, set list or images copied.',
    claims: ['AKB15-C2227'],
  },
];
const newClaims = [
  {
    id: 'AKB15-C2226',
    claim: '東海テレビ NEWS ONE 的松井珠理奈畢業前專題回顧她於2008年、11歲時以SKE48成員身分在AKB48「大声ダイヤモンド」擔任Center；在2021年的回顧訪問中，她描述當時未理解這項安排的分量，也曾在家哭泣。文章亦回顧2021-04-11畢業演唱會及她對名古屋／愛知工作的公開想法。頁面正文日期顯示4月20日，但URL路徑含20210419，精確刊出日及時間未核；此為事後公開回望，不能倒置為2008年粉絲或成員當時已知的情緒，也不能證明電視播出、每區收視或玩家曾看。',
    source_ids: ['AKB15-S2107'],
    event_date: '2021-04',
    known_since: null,
    date_precision: 'Month-level topic date. The page body displays April 20 while its URL path contains 20210419; exact posting date/time unresolved.',
    verification_status: 'Direct Tokai TV web feature identifies Matsui, recaps the April 11, 2021 graduation concert and attributes its retrospective comments to her; no as-run television transmission is established.',
    claim_type: 'TOKAI_TV_REGIONAL_RETROSPECTIVE_MEMBER_FEATURE_AND_PUBLIC_REFLECTION',
    module: 'MEMBER_PUBLIC_MEDIA_AND_RETROSPECTIVE_MEMORY',
    sensitivity: 'normal',
    content_sensitivity: 'public_member_media_and_career_reflection',
    rights_status: 'Paraphrase only; no extended quote or video copied.',
    content_review_status: 'Separate retrospective public comments from 2008 contemporaneous knowledge and from private personality or diagnosis. Do not infer article exposure, broadcast, regional reach or fan consensus.',
  },
  {
    id: 'AKB15-C2227',
    claim: 'SKE48官方於2021-04-14公布松井珠理奈劇場卒業公演將於4月29日17:00舉行，申請窗口為4月19日18:00至4月20日23:59，並分開列最終活動日為4月30日。株式会社ゼスト的4月29日官方完成報告稱公演實際舉行，現場名額限至110人（頁面列場地容量299），並有DMM LIVE!! ON DEMAND配信。完成報告的標題、日期標頭與正文寫4月29日，但其後set-list頁腳一行誤列4月27日；保留此來源內部矛盾，依官方事前公告與完成報告多處一致資訊採4月29日。票務資格、抽選機率、票價、個人中選、配信收費／地區可及／實際觀看均未由此組來源確定。',
    source_ids: ['AKB15-S2108', 'AKB15-S2109'],
    event_date: '2021-04-29',
    known_since: '2021-04-14',
    date_precision: 'Official advance notice names 2021-04-29 at 17:00; completed company report header/body confirm it, while a footer row says April 27 and remains recorded as a source anomaly.',
    verification_status: 'SKE48 official notice establishes the scheduled date, application window and final activity date; Zest official post-event release confirms the show occurred, reports 110 attendees out of a listed capacity of 299, and mentions streaming. Ticket access and individual participation remain unknown.',
    claim_type: 'SKE48_JURINA_THEATER_GRADUATION_PERFORMANCE_AND_ACCESS_WINDOW',
    module: 'GROUP_EVENTS_AND_MEMBER_PUBLIC_WORK',
    sensitivity: 'normal',
    content_sensitivity: 'public_performance_and_ticket_access_metadata',
    rights_status: 'Concise metadata and paraphrase only.',
    content_review_status: 'Preserve advance notice versus as-run evidence and the Zest footer date anomaly. Do not infer ticket eligibility, odds, price, attendance by any player, or worldwide DMM access.',
  },
];
const featureEvent = {
  id: featureEventId,
  generation: null,
  member_ids: [memberId],
  member_names_ja: ['松井珠理奈'],
  event_date: '2021-04',
  known_since: null,
  kind: 'regional_broadcaster_web_retrospective_interview',
  source_ids: ['AKB15-S2107'],
  claim_ids: ['AKB15-C2226'],
  verification_status: 'Tokai TV’s web feature discusses Matsui’s April 2021 graduation and attributes retrospective comments to her about her 2008 early-career center assignment. The page body says April 20 but its URL slug says 20210419; exact publication date/time and television as-run are unresolved.',
  actual_attendance: 'Not an attendance event. The record is a regional broadcaster’s web feature; it does not establish a broadcast time, household reception or a player’s viewing.',
  event_access: 'The article is on Tokai TV’s public news site. Historical household access, local broadcast scheduling, foreign access and any player encounter are unknown.',
  scope_note: 'One source-backed public media/reflection topic for 松井珠理奈 in 2021. The member’s later recollection is not evidence of general fan memory or information known in 2008.',
  playability: 'research_only; possible fictional routes include seeing a regional news webpage, encountering it while following graduation coverage, hearing about the retrospective from another fan, finding it later in an archive, or missing/skipping it. The page date/time and TV transmission are unresolved; no runtime behavior is implemented.',
};
const stageEvent = {
  id: stageEventId,
  generation: null,
  member_ids: [memberId],
  member_names_ja: ['松井珠理奈'],
  event_date: '2021-04-29',
  known_since: '2021-04-14',
  kind: 'completed_member_theater_graduation_performance_with_limited_in_person_and_online_access',
  source_ids: ['AKB15-S2108', 'AKB15-S2109'],
  claim_ids: ['AKB15-C2227'],
  verification_status: 'The SKE48 notice scheduled a 17:00 performance on April 29 and a ticket-request window ending April 20 23:59; the official Zest report says it was held and names Matsui among the performers. The release footer has a conflicting April 27 date in one set-list heading; the notice, release header and first paragraph align on April 29.',
  actual_attendance: 'The post-event release reports 110 in-person attendees against its listed venue capacity of 299 and states that DMM LIVE!! ON DEMAND streaming was provided. This does not establish the number of applicants, an individual player’s entry/viewing, or stream availability by region.',
  event_access: 'Official notice: 2021-04-29 17:00 at SKE48 Theater; ticket application window 2021-04-19 18:00 to 2021-04-20 23:59; final activity day 2021-04-30. Zest later reports 110 admitted against a listed 299 capacity and DMM streaming. Application eligibility, allocation/odds, price, travel cost, stream payment/access/regions/archive term and individual outcome are unknown.',
  scope_note: 'The official Zest report names the main seven stage performers and separately a secret 福士奈央 appearance. This batch indexes only the existing canonical 松井珠理奈 identity; it does not create identities for the other named SKE members or infer full audience response. Event day is April 29; one footer date anomaly remains documented.',
  playability: 'research_only; a player may see the April 14 notice and decide whether to request a ticket before the April 20 deadline if eligible, weigh work/school/care, travel and cost, wait for an online stream, follow later reports, or skip it. The Tokai web feature is not guaranteed to appear before the ticket cutoff because its page date/time is unresolved. There is no sourced ticket probability or user-specific access result; no runtime behavior is implemented.',
};
const candidates = [
  {
    id: 'akb15-member-h526-tokai-tv-retro-d6bade0931c7', generation: null, cohort: 'SKE48 1期', member_id: memberId,
    member_name_ja: '松井珠理奈', source_name_form: '松井珠理奈', event_date: '2021-04', event_year: 2021,
    announcement_date: null, known_since: null, kind: 'regional_broadcaster_web_retrospective_interview', topic_group: topicFeature,
    related_event_id: featureEventId, related_event_ids: [featureEventId], source_ids: ['AKB15-S2107'], claim_ids: ['AKB15-C2226'],
    verification_status: 'Tokai TV’s feature names Matsui and presents her later public recollection of her 2008 early-career assignment. Page body and URL slug differ by one day; retain month precision and do not claim when any fan saw it.',
    content_sensitivity: 'public_member_media_and_career_reflection; no private traits or diagnosis inferred', member_year_counted: true,
    research_target_tier: 'one public 2021 SKE48 1期 member media topic; do not force additional independent topics without sources',
    participation_role: 'Named subject and quoted interviewee in a regional broadcaster’s web feature; television as-run is not established.',
    playability: 'research_only; media encounter may be local, delayed, shared by peers, unavailable or skipped; no universal reception or emotional response is asserted.',
    date_precision: '2021-04 topic month; page body displays April 20 while URL path contains 20210419, exact publication time/date relation unresolved.',
    scope_note: 'One later retrospective topic only; do not treat the attributed reflection as contemporaneous 2008 knowledge or shared fan memory.',
  },
  {
    id: 'akb15-member-h526-final-stage-d6bade0931c7', generation: null, cohort: 'SKE48 1期', member_id: memberId,
    member_name_ja: '松井珠理奈', source_name_form: '松井珠理奈', event_date: '2021-04-29', event_year: 2021,
    announcement_date: '2021-04-14', known_since: '2021-04-14', kind: 'officially_reported_completed_theater_graduation_performance', topic_group: topicStage,
    related_event_id: stageEventId, related_event_ids: [stageEventId], source_ids: ['AKB15-S2108', 'AKB15-S2109'], claim_ids: ['AKB15-C2227'],
    verification_status: 'Official notice schedules the stage and application window; official post-event report confirms Matsui performed on April 29. Its footer also prints April 27 once; body/header/notice support April 29.',
    content_sensitivity: 'public_performance_and_access_metadata; no private relationship inferred', member_year_counted: true,
    research_target_tier: 'one shared 2021 SKE48 1期 final-stage topic; other identified-cohort members may share only with canonical identity/source linkage',
    participation_role: 'Main named performer in the completed theater graduation show.',
    playability: 'research_only; event access varies by application eligibility, ticket outcome, work/care schedule, regional travel or online access; exact odds, price and player result unknown.',
    date_precision: '2021-04-29, supported by the official advance notice and Zest release title/body; the release footer’s April 27 anomaly is preserved.',
    scope_note: 'One shared performance topic for the indexed member. The 110/299 capacity report and DMM stream do not imply user access, sold-out demand or universal viewership.',
  },
];
const topicCandidates = member.member_event_candidates;
for (const candidate of candidates) {
  appendUnique(memberEvents, candidate, 'id', 'member event ID');
  topicCandidates.push({
    id: candidate.id, event_date: candidate.event_date, event_year: 2021, kind: candidate.kind,
    topic_group: candidate.topic_group, source_ids: candidate.source_ids,
    verification_status: candidate.verification_status, counted_toward_member_year_target: true,
  });
}
const newYear = {
  member_id: memberId, name_ja: '松井珠理奈', year: 2021,
  interval_source_ids: ['AKB15-S2108', 'AKB15-S2109'],
  preserved_evidence_record_ids: [`${memberId}@2021`],
  supporting_date_facts: [
    { fact_type: 'source_linked_lifecycle_topic_date', date_value: '2021-04', date_precision: 'month', source_ids: ['AKB15-S2107'], status: 'The directly opened Tokai TV feature’s body displays April 20 and URL slug contains 20210419; exact posting date/time unresolved.', interpretation: 'A 2021 public-media topic only; no precise page publication date, television airing or continuous membership span inferred.' },
    { fact_type: 'date_specific_public_activity_presence', date_value: '2021-04-29', date_precision: 'day', source_ids: ['AKB15-S2109'], status: 'Official Zest as-run release names 松井珠理奈 among performers; header/body and the SKE notice confirm April 29, while one footer heading says April 27.', interpretation: 'One date-specific public performance; does not establish formal joining date or continuous membership before or after.' },
    { fact_type: 'source_recorded_activity_end_date', date_value: '2021-04-30', date_precision: 'day', source_ids: ['AKB15-S2108'], status: 'SKE48 official notice records April 30 as her final activity date; not treated as a contract-termination date.', interpretation: 'Official last-activity boundary only; no exact accession date or uninterrupted earlier interval inferred.' },
  ],
  cohort_label: 'SKE48 1期', counted_topic_count: 2, counted_topic_ids: [topicFeature, topicStage], generation: null,
  assigned_priority_groups: [], reference_topic_count: 2, required_topic_count: 2, target_is_mandatory: false,
  coverage_status: 'meets_minimum_topic_target', assigned_target_status: 'meets_assigned_topic_target', id: `${memberId}@2021`, cohort_labels: ['SKE48 1期'],
};
coverage.member_years.push(newYear);
coverage.member_years.sort((a, b) => a.year - b.year || a.name_ja.localeCompare(b.name_ja, 'ja'));
member.membership_years_verified.push(2021);
member.membership_years_verified.sort((a, b) => a - b);
member.coverage_status_by_year['2021'] = 'meets_minimum_topic_target';
member.event_count_by_verified_year['2021'] = 2;
member.roster_source_status += '; H526 adds a 2021 SKE48 public-media feature, a date-specific final theater performance, and the official 2021-04-30 final activity date; no formal join date or continuous earlier interval inferred';
cohort.member_event_candidate_record_count += candidates.length;
cohort.member_event_candidate_ids.push(...candidates.map((row) => row.id));
cohort.member_year_record_ids.push(`${memberId}@2021`);
cohort.known_verified_member_year_count += 1;

const dateFacts = [
  { member_id: memberId, cohort_label: 'SKE48 1期', cohort_path_labels: ['SKE48 1期'], fact_type: 'source_linked_lifecycle_topic_date', date_value: '2021-04', date_precision: 'month', source_ids: ['AKB15-S2107'], status: 'Tokai TV web feature body displays April 20 while URL slug contains 20210419; exact posting day/time unresolved.', interpretation: 'A month-precision media-topic date only; no exact broadcast, page-publication time or continuous membership interval inferred.' },
  { member_id: memberId, cohort_label: 'SKE48 1期', cohort_path_labels: ['SKE48 1期'], fact_type: 'date_specific_public_activity_presence', date_value: '2021-04-29', date_precision: 'day', source_ids: ['AKB15-S2109'], status: 'Official Zest post-event report names 松井珠理奈 among stage performers; page header/body and official SKE notice support April 29; one footer heading says April 27.', interpretation: 'One date-specific public performance; not a formal join date or continuous membership span.' },
  { member_id: memberId, cohort_label: 'SKE48 1期', cohort_path_labels: ['SKE48 1期'], fact_type: 'source_recorded_activity_end_date', date_value: '2021-04-30', date_precision: 'day', source_ids: ['AKB15-S2108'], status: 'Official SKE48 notice records this as 松井珠理奈’s final activity day.', interpretation: 'Public activity-end date only; do not relabel as contract termination or infer an exact join date.' },
];
for (const fact of dateFacts) {
  if (dateRegister.date_evidence.some((row) => row.member_id === fact.member_id && row.fact_type === fact.fact_type && row.date_value === fact.date_value && row.source_ids.some((id) => fact.source_ids.includes(id)))) throw new Error(`Duplicate H526 date fact: ${fact.fact_type} ${fact.date_value}`);
  dateRegister.date_evidence.push(fact);
}
dateRegister.counts.known_date_presence_member_year_records += 1;
dateRegister.counts.member_date_evidence_facts = dateRegister.date_evidence.length;
dateRegister.counts.date_specific_presence_fact_count = dateRegister.date_evidence.filter((row) => row.fact_type === 'date_specific_public_activity_presence').length;
dateRegister.counts.sourced_lifecycle_topic_date_fact_count = dateRegister.date_evidence.filter((row) => row.fact_type === 'source_linked_lifecycle_topic_date').length;
const skePath = dateRegister.cohorts.find((row) => row.cohort_label === 'SKE48 1期');
if (!skePath) throw new Error('H526 SKE48 1期 date-register cohort path missing.');
skePath.date_presence_member_year_records += 1;
skePath.date_specific_presence_fact_count += 1;
skePath.sourced_lifecycle_topic_date_fact_count += 1;
dateRegister.updated_at = '2026-11-19';

coverage.counts.source_member_event_candidate_rows += candidates.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years = coverage.member_years.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
if (coverage.counts.source_member_event_candidate_rows !== memberEvents.length) throw new Error('H526 member-event candidate count failed to reconcile.');
dateRegister.counts.known_date_presence_member_year_records = coverage.counts.known_verified_member_year_records;

appendUnique(sources, sourceRecords[0], 'id', 'source ID');
appendUnique(sources, sourceRecords[1], 'id', 'source ID');
appendUnique(sources, sourceRecords[2], 'id', 'source ID');
for (const claim of newClaims) appendUnique(claims, claim, 'id', 'claim ID');
appendUnique(events, featureEvent, 'id', 'group event ID');
appendUnique(events, stageEvent, 'id', 'group event ID');
matrix.rows.push({
  id: 'H526',
  subject: '2021松井珠理奈地方媒體回望與SKE48劇場卒業公演限額／線上入口',
  year_range: 'Tokai TV feature page: 2021-04 (body displays Apr 20; URL path includes 20210419); stage scheduled 2021-04-29 17:00; official last activity day 2021-04-30',
  claim_ids: ['AKB15-C2226', 'AKB15-C2227'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: '東海テレビ網頁回顧松井珠理奈在2008年「大声ダイヤモンド」的經歷，屬2021年事後公開反思；網頁正文顯示4月20日、URL slug含20210419，精確刊出時間未核。SKE48官方公告列2021-04-29 17:00劇場卒業公演、4/19 18:00至4/20 23:59申請窗口及4/30最終活動日。株式会社ゼスト完成報告記錄現場限110名、標示場地容量299及DMM配信；其標題／正文寫4/29但頁腳一行寫4/27，按官方公告與報告多處一致記4/29並保留異文。未核票務資格、機率、票價、個人交通、配信地域／費用／實際收看；松井本年新增兩個有來源題材、不推正式加入日或更早連續在籍。全部仍research-only，未接runtime、存檔、replay或凍結v0.11。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2107–S2109',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2226–C2227',
    `data/research/2026-10-25-akb-milestones/events.json#${featureEventId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${stageEventId}`,
    'data/research/2026-10-25-akb-milestones/member-events.json#松井珠理奈-2021-two-topics',
    'data/research/2026-10-25-member-chronology/member-year-coverage.json#akb-person:d6bade0931c7@2021',
    'data/research/2026-10-25-member-chronology/member-roster-register.json#2021-04-topic-performance-and-activity-end',
    'docs/research/akb-2021-jurina-tokai-retrospective-and-ske-theater-graduation-h526.md',
  ],
  research_status: 'Two distinct source-backed 2021 topics are counted for the existing SKE48 1期 identity 松井珠理奈. The member-year remains one dated activity year, not a continuous 2008–2021 membership interval; exact early accession date and all individual ticket/media access remain outside this evidence.',
});
matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

Object.assign(summary, {
  date: '2026-11-19', latest_research_batch: 'H526', latest_research_batch_date: '2026-11-19', latest_research_batch_runtime_changed: false,
  latest_research_batch_note: 'H526 links a Tokai TV retrospective web feature about 松井珠理奈’s 2008 大声ダイヤモンド experience with SKE48’s 2021 final theater performance, its application window and online option. The feature body date/URL slug conflict and Zest report’s April 27 footer anomaly remain explicit. Two distinct Matsui topics create one source-supported 2021 point-year; no continuous earlier membership interval or guaranteed fan access is inferred.',
  latest_research_batch_counts: { sources: 3, claims: 2, group_events_added: 2, group_events_updated: 0, member_event_candidates_added: 2, shared_member_topic_groups: 2, member_years_added: 1, identities_added: 0, date_evidence_facts_added: 3, runtime_changed: false },
  latest_batch_sources_added: 3, latest_batch_sources_reused: 0, latest_batch_claims_added: 2,
  latest_batch_group_events_added: 2, latest_batch_group_events_updated: 0, latest_batch_member_event_rows: 2, latest_batch_member_event_rows_added: 2,
  latest_batch_member_event_candidates_added: 2, latest_batch_member_event_candidates_count: 2, latest_batch_member_event_candidates_counted: 2,
  latest_batch_member_years_added: 1, latest_batch_new_member_years: 1, latest_batch_new_member_year_names: ['松井珠理奈'],
  latest_batch_member_year_names: ['松井珠理奈'], latest_batch_member_year_pairs: ['松井珠理奈@2021'],
  latest_batch_member_topic_names: ['松井珠理奈'], latest_batch_existing_member_topic_year_pairs: [], latest_batch_completed_member_topics: 2,
  latest_batch_member_topic_groups_added: 2, latest_batch_topic_counts: { '松井珠理奈': 2 }, latest_batch_identity_records_added: 0,
  latest_batch_identities_added: 0, latest_batch_date_evidence_facts_added: 3, latest_batch_date_presence_facts_added: 1,
  latest_batch_runtime_changed: false,
  latest_batch_source_note: 'Tokai TV web retrospective, SKE48 official advance notice, and Zest official as-run press release. Preserve both the page-date/URL-slug mismatch and the as-run PDF footer anomaly.',
  latest_batch_note: 'Two distinct research-only topics for 松井珠理奈 in 2021: a retrospective web feature and a final theater performance. The latter has an April 20 application cutoff, 110/299 reported audience cap and DMM stream; player eligibility/access remains unknown.',
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism, history_matrix_reference_only: matrix.counts.reference_study_only,
  history_matrix_reference_study_only: matrix.counts.reference_study_only, history_matrix_full: matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...matrix.counts }, member_date_evidence_facts: dateRegister.date_evidence.length,
  member_year_coverage: {
    ...summary.member_year_coverage,
    known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
    verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
    source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
    member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
    member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
    member_years_with_at_least_two_topics_legacy_baseline: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
    latest_batch_member_event_rows: 2, latest_batch_new_member_years: 1, latest_batch_member_year_names: ['松井珠理奈'], latest_batch_member_topic_names: ['松井珠理奈'],
  },
  h526_sources_added: 3, h526_claims_added: 2, h526_group_events_added: 2, h526_member_event_candidates_added: 2,
  h526_new_member_years_added: 1, h526_date_evidence_facts_added: 3, h526_identity_records_added: 0, h526_runtime_changed: false,
  h526_validated: false, h526_validation_passed: null, h526_validation_failed: null,
  h526_validation_scope: 'R15 source/event/member-year/date-boundary and frozen-version integrity only; not simulation or browser access tests',
});
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = coverage.counts.verified_member_year_denominator;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.distinct_counted_member_topic_groups = new Set(memberEvents.filter((row) => row.member_year_counted).map((row) => row.topic_group)).size;

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.memberEvents, memberEvents);
writeJson(paths.coverage, coverage);
writeJson(paths.dateRegister, dateRegister);
writeJson(paths.matrix, matrix);
writeJson(paths.summary, summary);
console.log(JSON.stringify({
  batch: 'H526', backup,
  additions: { sources: 3, claims: 2, groupEvents: 2, memberCandidates: 2, memberYears: 1, dateFacts: 3, identities: 0, runtimeChanged: false },
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: dateRegister.date_evidence.length, matrix: matrix.counts },
}, null, 2));
