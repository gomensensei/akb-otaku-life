import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: base + 'sources.json', claims: base + 'claims.json', events: base + 'events.json',
  members: base + 'member-events.json', summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: chronology + 'member-year-coverage.json', register: chronology + 'member-roster-register.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const read = (path) => JSON.parse(readText(path));
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path, value) => write(path, JSON.stringify(value, null, 2) + '\n');
const need = (ok, message) => { if (!ok) throw new Error(message); };

const backup = resolve(root, 'output/r15/backups/H405-2026-11-16');
mkdirSync(backup, { recursive: true });
for (const path of [...Object.values(files), ...docs]) {
  const src = resolve(root, path), dst = resolve(backup, path.replaceAll('/', '__'));
  need(existsSync(src), 'Missing H405 input: ' + path);
  if (!existsSync(dst)) copyFileSync(src, dst);
}

const sources = read(files.sources), claims = read(files.claims), events = read(files.events), memberEvents = read(files.members);
const summary = read(files.summary), matrix = read(files.matrix), coverage = read(files.coverage), roster = read(files.register);
let validator = readText(files.validator);
need(summary.latest_research_batch === 'H404' && sources.length === 1584 && claims.length === 1616
  && events.length === 1190 && memberEvents.length === 4306
  && coverage.counts.known_verified_member_year_records === 1012 && coverage.counts.verified_member_year_denominator === null
  && roster.counts.member_date_evidence_facts === 2782
  && matrix.counts.rows === 392 && matrix.counts.checks === 391 && matrix.counts.gap === 374,
'Expected the validated H404 baseline; do not apply H405 over another batch.');

const sourceIds = ['AKB15-S1587', 'AKB15-S1588', 'AKB15-S1589', 'AKB15-S1590', 'AKB15-S1591'];
const claimIds = ['AKB15-C1617', 'AKB15-C1618', 'AKB15-C1619', 'AKB15-C1620'];
const eventIds = {
  reveal: 'akb-2012-ssa-tokyo-dome-announcement-1830m-sequence',
  dates: 'akb-2012-tokyo-dome-dates-confirmed-at-tdc-20120524',
  dome: 'akb-2012-tokyo-dome-three-day-milestone',
};
const stageTopic = 'akb_2012_ssa_tokyo_dome_announcement_opening_stage';
const takahashiTopic = 'akb_2012_takahashi_goal_to_start_public_comment';
const names = ['前田敦子', '大島優子', '高橋みなみ', '柏木由紀', '渡辺麻友', '小嶋陽菜'];
const peopleByName = new Map(coverage.members.map((person) => [person.name_ja, person]));
const people = names.map((name) => peopleByName.get(name));
need(people.every(Boolean), 'H405 performers must resolve through the canonical member table.');
const peopleById = new Map(people.map((person) => [person.name_ja, person]));
const yearRows = new Map(names.map((name) => {
  const person = peopleById.get(name), year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2012);
  need(Boolean(year), 'H405 performer lacks a sourced 2012 member-year: ' + name);
  return [name, year];
}));
const candidateIds = names.map((name) => 'akb15-member-h405-ssa-opening-' + peopleById.get(name).id.split(':')[1]);
const takahashi = peopleById.get('高橋みなみ');
const takahashiYear = yearRows.get('高橋みなみ');
const takahashiDateCandidateId = 'akb15-member-h405-takahashi-date-announcement-' + takahashi.id.split(':')[1];
const newUrls = [
  'https://www.oricon.co.jp/news/2009010/',
  'https://www.j-cast.com/2012/03/23126499.html?p=all',
  'https://www.billboard-japan.com/d_news/detail/4046/2',
  'https://www.akb48.co.jp/news/?category=5&date=2012-05-26',
  'https://mantan-web.jp/article/20120525dog00m200044000c.html',
];
need(!sources.some((row) => sourceIds.includes(row.id) || newUrls.includes(row.url))
  && !claims.some((row) => claimIds.includes(row.id))
  && !events.some((row) => Object.values(eventIds).filter((id) => id !== eventIds.dome).includes(row.id))
  && !memberEvents.some((row) => row.topic_group === stageTopic || row.topic_group === takahashiTopic)
  && !matrix.rows.some((row) => row.id === 'H405'), 'H405 source, event, topic or matrix ID already exists.');

const sourceRows = [
  {
    id: sourceIds[0], title: 'ORICON同期報道：さいたまスーパーアリーナ初日、東京ドーム公演を発表', url: newUrls[0],
    published_at: '2012-03-23T21:13:00+09:00', publication_date_status: 'ORICON page gives the publication timestamp 2012-03-23 21:13.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_national_entertainment_press_report_directly_opened',
    observed_via: 'Directly opened ORICON article. It reports the March 23 first-day opening announcement at Saitama Super Arena, the screen text, an 1830M countdown and video of Takahashi Minami recalling the group’s early years. It describes the theater-to-Tokyo-Dome distance as 1,830 metres and reports about 25,000 attendees; the figure is a media report, not an audited count. It says the concert date was not yet decided.',
    content_sensitivity: 'public event, attributed audience estimate and public member appearance', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[0], claimIds[2]], retrieval_status: 'directly_opened_contemporaneous_report',
  },
  {
    id: sourceIds[1], title: 'J-CAST同期報道：東京ドーム発表と当時のネット反応', url: newUrls[1],
    published_at: '2012-03-23T19:13:00+09:00', publication_date_status: 'J-CAST page gives the publication timestamp 2012-03-23 19:13.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_news_report_directly_opened',
    observed_via: 'Directly opened report. It says the announcement occurred at the opening of the March 23 Saitama Super Arena concert and quotes theatre manager Tomonobu Togasaki’s Google+ post describing the 1,830-metre route and thanking fans. It reports both celebratory and worried internet comments, including concern that reaching the goal might mean an ending; these are sampled comments, not representative fan opinion.',
    content_sensitivity: 'public announcement, attributed manager post and bounded online reactions', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[0], claimIds[1]], retrieval_status: 'directly_opened_contemporaneous_report',
  },
  {
    id: sourceIds[2], title: 'Billboard JAPAN同期報道：さいたまスーパーアリーナ三日間と初日開場演出', url: newUrls[2],
    published_at: '2012-03-26T22:00:00+09:00', publication_date_status: 'Billboard JAPAN page is dated 2012-03-26 22:00.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_music_press_report_directly_opened',
    observed_via: 'Directly opened three-day concert report. Its first-day section names 前田敦子、大島優子、高橋みなみ、柏木由紀、渡辺麻友、小嶋陽菜 as the six gondola entrants who performed 「GIVE ME FIVE!」 with instruments after the Tokyo Dome announcement. The report calls all three concert days sold out and describes roughly 25,000 fans on the first day; these are the outlet’s event estimates/reporting, not independent audited attendance.',
    content_sensitivity: 'public performance and attributed media attendance estimate', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[2]], retrieval_status: 'directly_opened_contemporaneous_report',
  },
  {
    id: sourceIds[3], title: 'AKB48官方新聞索引：東京ドーム公演日程決定のお知らせ（2012-05-24）', url: newUrls[3],
    published_at: '2012-05-24', publication_date_status: 'Directly opened official news index labels the item 2012.05.24 and shows the title; the detail URL returns 404 in this retrieval.',
    retrieved_at: '2026-11-16', source_level: 'A_official_news_archive_index_directly_opened',
    observed_via: 'Directly opened official AKB48 news index at the May 2012 archive. The index displays a May 24 item titled 「AKB48 東京ドームコンサート 開催日決定のお知らせ」. The linked detail page returned 404, so this source alone establishes the dated official notice title, not its body text.',
    content_sensitivity: 'official event-news archive index', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[3]], retrieval_status: 'directly_opened_official_archive_index_detail_link_unavailable',
  },
  {
    id: sourceIds[4], title: 'MANTANWEB同期報道：東京ドーム日程と前田敦子の劇場卒業日', url: newUrls[4],
    published_at: '2012-05-25T20:15:00+09:00', publication_date_status: 'MANTANWEB page gives 2012-05-25 20:15.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_national_entertainment_press_report_directly_opened',
    observed_via: 'Directly opened report says the August 24–26 Tokyo Dome dates and August 27 Maeda Atsuko theater graduation date were announced on May 24 at TOKYO DOME CITY HALL and through the official AKB48 YouTube channel. It reports a video in which Takahashi Minami receives the dates at the Yomiuri Shimbun office and frames the Dome goal as a new starting line. This is the report’s account of a public video, not proof every fan could view it.',
    content_sensitivity: 'public schedule and attributed member statement', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[3]], retrieval_status: 'directly_opened_contemporaneous_report',
  },
];
sources.push(...sourceRows);

const claimRows = [
  {
    id: claimIds[0], claim: '2012年3月23日さいたまスーパーアリーナ公演初日開場時，舞台螢幕以「1830M」倒數連結AKB48劇場至東京ドーム的路程，並公布年內舉行東京ドーム演出；同期報道描述高橋みなみ回顧團體早期的影像。當時東京ドーム演出日期尚未確定。',
    source_ids: [sourceIds[0], sourceIds[1]], event_date: '2012-03-23', known_since: '2012-03-23',
    date_precision: 'Same-day reports date the announcement to the Saitama Super Arena first day; later schedule confirmation is a separate May event.',
    verification_status: 'ORICON and J-CAST directly accessed contemporaneous reports; each distinguishes the March announcement from a later fixed schedule.',
    content_sensitivity: 'public group milestone; media description of a member video; attributed manager/fan reactions',
    scope: 'The 1,830-metre framing is reported symbolism, not a current map measurement. No player attendance, viewing, emotion, or belief is inferred.',
  },
  {
    id: claimIds[1], claim: 'J-CAST同期報道摘錄的網上反應同時包含喜悅及擔心達成東京ドーム目標後是否代表團體將告終；這只反映該篇報道選取的個別留言，不能推論為全體粉絲意見或團體事實。',
    source_ids: [sourceIds[1]], event_date: '2012-03-23', known_since: '2012-03-23',
    date_precision: 'Contemporaneous report published on the announcement date.',
    verification_status: 'Directly opened J-CAST report; reaction statements are bounded to examples quoted there.',
    content_sensitivity: 'bounded online fan commentary about a real group; do not generalize or present dissolution as announced fact',
    scope: 'Useful as a possible player concern in a fictional route. It is neither consensus nor evidence of a planned dissolution.',
  },
  {
    id: claimIds[2], claim: 'Billboard JAPAN同期報道稱，東京ドーム公告後，前田敦子、大島優子、高橋みなみ、柏木由紀、渡辺麻友、小嶋陽菜乘吊台登場並以樂器演奏《GIVE ME FIVE!》；ORICON報告當日觀眾約25,000人，屬媒體估算而非審計總數。',
    source_ids: [sourceIds[0], sourceIds[2]], event_date: '2012-03-23', known_since: '2012-03-23',
    date_precision: 'The first-day event is dated March 23 by contemporaneous reports.',
    verification_status: 'Directly opened Billboard JAPAN and ORICON reports; six names are attributed to the Billboard opening-stage account.',
    content_sensitivity: 'public group performance and approximate attendance estimate',
    scope: 'All six names are recorded as one shared group-performance topic. Attendance estimate is not used as a ticket count or player outcome.',
  },
  {
    id: claimIds[3], claim: 'AKB48官方新聞索引把東京ドーム日程決定公告列於2012年5月24日；MANTAN同期報道稱日程為8月24日至26日，於TOKYO DOME CITY HALL演出及AKB48官方YouTube頻道公布，並報前田敦子預定8月27日在劇場完成畢業公演。該報亦記錄高橋みなみ把東京ドーム視作新階段起點的公開表述。',
    source_ids: [sourceIds[3], sourceIds[4]], event_date: '2012-05-24', known_since: '2012-05-24',
    date_precision: 'Official archive index lists the May 24 notice; MANTAN article published May 25 describes the prior-day announcement and the scheduled August dates.',
    verification_status: 'Official archive index directly opened for notice date/title; MANTAN report directly opened for the schedule, announcement channel and attributed public statement. Official detail page was unavailable in this retrieval.',
    content_sensitivity: 'public schedule and attributed member statement; no private member-player exchange',
    scope: 'Date and graduation were scheduled information at this point. The later events remain separate; no ticket odds, player leave approval, viewing, or attendance is inferred.',
  },
];
claims.push(...claimRows);

const marchEvent = {
  id: eventIds.reveal, generation: null, member_ids: people.map((person) => person.id), member_names_ja: names,
  event_date: '2012-03-23', event_end_date: null, known_since: '2012-03-23',
  kind: 'ssa_first_day_tokyo_dome_goal_announcement_and_opening_stage',
  source_ids: [sourceIds[0], sourceIds[1], sourceIds[2]], claim_ids: [claimIds[0], claimIds[1], claimIds[2]],
  verification_status: 'ORICON, J-CAST and Billboard JAPAN directly accessed contemporaneous reports; the quoted online reactions remain bounded to J-CAST.',
  actual_attendance: 'About 25,000 is an ORICON/Billboard report, not an audited attendance count; player presence is unknown.',
  playability: 'research_only; a player can encounter the announcement in the venue, through same-day news or a later recap, or miss it. Access to any live stream is not established here. Possible anticipation, worry about what follows a fulfilled goal, and a decision to wait for dates are fictional player responses, not universal fan reactions.',
  scope_note: 'Six named members share one sourced opening-stage topic. The 1,830-metre story is an attributed symbolic route. Do not treat milestone achievement as group dissolution or promise the player a ticket.',
  screen_motif: '1830M countdown; Takahashi Minami early-years video; Tokyo Dome announcement',
  report_reaction_scope: 'J-CAST reports selected online messages expressing both joy and concern; not a fandom-wide measure.',
  related_event_ids: [eventIds.dates, eventIds.dome, 'akb-2012-gugutas-no-sora-ssa-first-performance'],
};
const datesEvent = {
  id: eventIds.dates, generation: null, member_ids: [takahashi.id], member_names_ja: ['高橋みなみ'],
  event_date: '2012-05-24', event_end_date: null, known_since: '2012-05-24',
  kind: 'tokyo_dome_dates_confirmed_at_tdc_and_official_video',
  source_ids: [sourceIds[3], sourceIds[4]], claim_ids: [claimIds[3]],
  verification_status: 'Official news archive index lists the date-notice title; MANTAN directly reports the venue, official-video route, August 24–26 schedule and Takahashi’s attributed statement.',
  actual_attendance: 'Not applicable to this publication/announcement record; no fan attendance or viewing is inferred.',
  playability: 'research_only; the date confirmation turns a distant aspiration into a planning problem. A fictional player may check shifts, ask for leave, set a budget, wait for ticket terms, follow news at no cost, or decide not to travel. Each route preserves uncertainty about leave, lottery and viewing.',
  scope_note: 'The reported May 24 venue announcement and official YouTube item are access routes, not proof of a player’s access. The exact official detail page returned 404 during this retrieval; its date and title are directly visible in the official archive index.',
  confirmed_concert_dates: ['2012-08-24', '2012-08-25', '2012-08-26'],
  scheduled_maeda_theater_graduation_date: '2012-08-27',
  member_statement: 'MANTAN attributes a public remark to Takahashi Minami: she asked fans to regard the Dome goal as a starting point for the group’s next growth, rather than only an endpoint.',
  related_event_ids: [eventIds.reveal, eventIds.dome],
};
events.push(marchEvent, datesEvent);

const domeEvent = events.find((row) => row.id === eventIds.dome);
need(Boolean(domeEvent), 'H405 expects the existing three-day Tokyo Dome event.');
domeEvent.source_ids = [...new Set([...(domeEvent.source_ids ?? []), sourceIds[0], sourceIds[3], sourceIds[4]])];
domeEvent.claim_ids = [...new Set([...(domeEvent.claim_ids ?? []), claimIds[0], claimIds[3]])];
domeEvent.related_event_ids = [...new Set([...(domeEvent.related_event_ids ?? []), eventIds.reveal, eventIds.dates])];
domeEvent.announcement_date = '2012-03-23';
domeEvent.schedule_confirmed_date = '2012-05-24';
domeEvent.known_since = '2012-03-23';
domeEvent.announcement_sequence = [eventIds.reveal, eventIds.dates];

function addCandidate({ name, topic, eventId, candidateId, sourceIdsForCandidate, claimIdsForCandidate, kind, role, scopeNote }) {
  const person = peopleByName.get(name), year = yearRows.get(name);
  const cohortLabel = year.cohort_labels?.[0] ?? year.cohort_label;
  const cohortCoverage = coverage.cohorts.find((row) => row.cohort_label === cohortLabel && row.generation === year.generation);
  const cohortRegister = roster.cohorts.find((row) => row.cohort_label === cohortLabel && row.generation === year.generation);
  need(Boolean(cohortCoverage && cohortRegister), 'H405 cohort index missing for ' + name);
  need(!memberEvents.some((row) => row.id === candidateId), 'H405 candidate already exists: ' + candidateId);
  const candidate = {
    id: candidateId, generation: year.generation, cohort: cohortLabel, member_id: person.id, member_name_ja: name,
    event_date: eventId === eventIds.reveal ? '2012-03-23' : '2012-05-24', event_end_date: null,
    announcement_date: null, known_since: eventId === eventIds.reveal ? '2012-03-23' : '2012-05-24',
    kind, topic_group: topic, related_event_id: eventId, related_event_ids: [eventId, eventIds.reveal, eventIds.dates, eventIds.dome],
    source_ids: sourceIdsForCandidate, claim_ids: claimIdsForCandidate,
    verification_status: 'Contemporaneous public reporting names the member in the described stage or announcement; this is one sourced public-work topic, not an individual private interaction.',
    content_sensitivity: 'public performance/report or attributed public statement; no invented dialogue or private response',
    member_year_counted: true, research_target_tier: year.assigned_priority_groups?.[0] ?? 'generation_1_to_7_5_topics',
    participation_role: role, playability: 'research_only; a player may hear about, watch where accessible, or miss the public event; no actual access is assumed.',
    date_precision: eventId === eventIds.reveal ? 'Same-day concert opening, directly dated by contemporaneous reports.' : 'May 24 announcement day as reported by MANTAN; public video access is not established for each player.',
    scope_note: scopeNote,
  };
  memberEvents.push(candidate);
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({ id: candidateId, event_date: candidate.event_date, event_year: 2012, kind,
    topic_group: topic, source_ids: sourceIdsForCandidate, verification_status: candidate.verification_status, counted_toward_member_year_target: true });
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...sourceIdsForCandidate])];
  person.roster_source_status = (person.roster_source_status ?? '') + '; H405 public role in the Tokyo Dome announcement sequence is sourced; no player access or private interaction inferred.';
  year.counted_topic_ids = [...new Set([...(year.counted_topic_ids ?? []), topic])].sort();
  year.counted_topic_count = year.counted_topic_ids.length;
  year.assigned_target_status = year.counted_topic_count >= (year.reference_topic_count ?? year.required_topic_count)
    ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  person.event_count_by_verified_year ??= {};
  person.event_count_by_verified_year['2012'] = year.counted_topic_count;
  cohortCoverage.member_event_candidate_ids.push(candidateId);
  cohortCoverage.member_event_candidate_record_count = cohortCoverage.member_event_candidate_ids.length;
  roster.date_evidence.push({ member_id: person.id, cohort_label: cohortRegister.cohort_label,
    cohort_path_labels: [cohortRegister.cohort_label], fact_type: eventId === eventIds.reveal
      ? 'date_specific_member_group_performance' : 'date_specific_member_public_announcement_comment',
    date_value: candidate.event_date, date_precision: 'day', source_ids: sourceIdsForCandidate,
    status: eventId === eventIds.reveal
      ? 'Billboard JAPAN names the six members in the March 23 SSA opening 「GIVE ME FIVE!」 performance after the Tokyo Dome announcement.'
      : 'MANTAN reports a May 24 official announcement video with Takahashi Minami receiving the Tokyo Dome dates and making a public forward-looking statement.',
    interpretation: eventId === eventIds.reveal
      ? 'Date-limited group performance evidence only; not player attendance or each member’s other work that day.'
      : 'Public announcement/video evidence only; not proof of individual player access, physical attendance, or private conversation.' });
  cohortRegister.date_specific_presence_fact_count += 1;
}

for (const name of names) {
  addCandidate({ name, topic: stageTopic, eventId: eventIds.reveal,
    candidateId: candidateIds[names.indexOf(name)], sourceIdsForCandidate: [sourceIds[2], sourceIds[0]],
    claimIdsForCandidate: [claimIds[0], claimIds[2]], kind: 'named_member_in_ssa_opening_tokyo_dome_announcement_performance',
    role: 'One of six named members who entered by gondola and performed 「GIVE ME FIVE!」 with instruments after the Tokyo Dome reveal.',
    scopeNote: 'One shared opening-stage topic. Do not infer that a member personally presented the announcement, attended the later Tokyo Dome concert, or received a player response.' });
}
addCandidate({ name: '高橋みなみ', topic: takahashiTopic, eventId: eventIds.dates,
  candidateId: takahashiDateCandidateId, sourceIdsForCandidate: [sourceIds[4], sourceIds[3]], claimIdsForCandidate: [claimIds[3]],
  kind: 'takahashi_minami_public_goal_to_start_statement_in_date_announcement_video',
  role: 'MANTAN attributes a public statement to Takahashi Minami in the May 24 Tokyo Dome date-announcement video, framing the goal as a beginning for further growth.',
  scopeNote: 'This is a separate, sourced May statement rather than a second retelling of the March stage. Do not present it as dialogue addressed to the player.' });

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
need(roster.counts.member_date_evidence_facts === 2789, 'H405 should add seven date-evidence facts.');

matrix.rows.push({
  id: 'H405', subject: 'さいたまスーパーアリーナ「1830M」東京ドーム発表から日程確定までの期待・不安・計画',
  year_range: '2012-03-23 announcement; 2012-05-24 date confirmation; 2012-08-24 to 2012-08-26 scheduled concerts.',
  claim_ids: claimIds, claim_source: base + 'claims.json',
  research_status: 'ORICON and J-CAST directly report the March 23 first-day reveal and the 1,830-metre framing; J-CAST records selected mixed online reactions. Billboard names the six opening-stage performers. The official AKB archive lists a May 24 date-notice title; MANTAN reports the August dates and Takahashi Minami’s attributed public statement. The exact official detail page was not retrievable.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Present March aspiration as a time-bounded group news event, with live venue, accessible media, later report, missed window, or no discovery paths. Treat contemporary worries about “what comes after the dream” as a few reported fan voices, not consensus. On May 24, allow the player to plan around work/school, budget, distance and leave or opt out; a plan never guarantees ticket selection, leave, stream access or attendance. Keep the three August concert days linked to the already sourced ticket/access event. Six March performers share one topic; Takahashi’s May public statement is a separate sourced role. Research only; no runtime/save/replay/frozen 0.11 behavior is claimed.',
  evidence: [...sourceIds.map((id) => base + 'sources.json#' + id), ...claimIds.map((id) => base + 'claims.json#' + id),
    base + 'events.json#' + eventIds.reveal, base + 'events.json#' + eventIds.dates, base + 'events.json#' + eventIds.dome,
    ...memberEvents.filter((row) => row.topic_group === stageTopic || row.topic_group === takahashiTopic).map((row) => base + 'member-events.json#' + row.id)],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The March social reactions are reported examples, not a fandom poll. The May official archive index establishes only the notice date/title; its detail URL returned 404, while MANTAN directly reports the scheduled dates and public video. Actual media access, leave, lottery results, travel and individual attendance remain unknown.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const h404Exact = "historyMatrix.counts.rows===392&&historyMatrix.counts.checks===391&&historyMatrix.counts.gap===374&&sources.length===1584&&claims.length===1616&&groupEvents.length===1190&&memberEvents.length===4306&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2782&&researchSummary.latest_research_batch==='H404'&&researchSummary.latest_batch_runtime_changed===false";
const h404Growing = "historyMatrix.counts.rows>=392&&historyMatrix.counts.checks>=391&&historyMatrix.counts.gap>=374&&sources.length>=1584&&claims.length>=1616&&groupEvents.length>=1190&&memberEvents.length>=4306&&coverage.counts.known_verified_member_year_records>=1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2782&&['H404','H405'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(validator.includes(h404Exact), 'Cannot widen H404 cumulative assertion safely.');
validator = validator.replace(h404Exact, h404Growing);
const oldKojimaCount = "kojima2012Year?.counted_topic_count === 3 && kojima2012Year?.coverage_status";
const newKojimaCount = "kojima2012Year?.counted_topic_count === 4 && kojima2012Year?.counted_topic_ids.includes('akb_2012_ssa_tokyo_dome_announcement_opening_stage') && kojima2012Year?.coverage_status";
need(validator.includes(oldKojimaCount), 'Cannot update the sourced Kojima 2012 topic count.');
validator = validator.replace(oldKojimaCount, newKojimaCount);
const oldMaedaCount = "maeda2012?.counted_topic_count === 5 && maeda2012.assigned_target_status";
const newMaedaCount = "maeda2012?.counted_topic_count === 6 && maeda2012.counted_topic_ids.includes('akb_2012_ssa_tokyo_dome_announcement_opening_stage') && maeda2012.assigned_target_status";
need(validator.includes(oldMaedaCount), 'Cannot update Maeda’s 2012 topic count after H405.');
validator = validator.replace(oldMaedaCount, newMaedaCount);
validator = validator.replace(/\[([^\[\]]*'H404'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g,
  (match, namesList) => namesList.includes("'H405'") ? match : '[' + namesList + ",'H405'].includes(researchSummary.latest_research_batch)");
const h405Check = [
  "check('H405 traces the Tokyo Dome announcement to schedule confirmation and keeps member/public access bounded',()=>{",
  '  const sourceIds=' + JSON.stringify(sourceIds) + ', claimIds=' + JSON.stringify(claimIds) + ', eventIds=' + JSON.stringify(eventIds) +
    ', names=' + JSON.stringify(names) + ', memberIds=' + JSON.stringify(names.map((name) => peopleById.get(name).id)) +
    ', stageTopic=' + JSON.stringify(stageTopic) + ', takahashiTopic=' + JSON.stringify(takahashiTopic) + ';',
  "  const row=historyMatrix.rows.find(x=>x.id==='H405'), reveal=groupEvents.find(x=>x.id===eventIds.reveal), dates=groupEvents.find(x=>x.id===eventIds.dates), dome=groupEvents.find(x=>x.id===eventIds.dome), stage=memberEvents.filter(x=>x.topic_group===stageTopic), taka=memberEvents.filter(x=>x.topic_group===takahashiTopic);",
  "  const facts=memberRosterRegister.date_evidence.filter(x=>memberIds.includes(x.member_id)&&['date_specific_member_group_performance','date_specific_member_public_announcement_comment'].includes(x.fact_type)&&['2012-03-23','2012-05-24'].includes(x.date_value));",
  "  requireValue(sourceIds.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id)),'H405 must retain five directly read sources and four scoped claims.');",
  "  requireValue(reveal?.event_date==='2012-03-23'&&reveal?.screen_motif.includes('1830M')&&reveal?.report_reaction_scope.includes('not a fandom-wide')&&dates?.event_date==='2012-05-24'&&dates?.confirmed_concert_dates.join(',')==='2012-08-24,2012-08-25,2012-08-26','H405 must separate the March aspiration, bounded reactions and May fixed schedule.');",
  "  requireValue(stage.length===6&&names.every(name=>stage.some(x=>x.member_name_ja===name&&x.member_year_counted===true))&&taka.length===1&&taka[0].member_name_ja==='高橋みなみ'&&facts.length===7,'H405 must preserve six shared opening performers and one separate Takahashi public-statement topic.');",
  "  requireValue(dome?.known_since==='2012-03-23'&&dome?.schedule_confirmed_date==='2012-05-24'&&dome?.related_event_ids.includes(eventIds.reveal)&&dome?.related_event_ids.includes(eventIds.dates)&&row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false,'H405 must link the newly sourced announcement sequence to the existing Dome event without upgrading runtime status.');",
  "  requireValue(historyMatrix.counts.rows===393&&historyMatrix.counts.checks===392&&historyMatrix.counts.gap===375&&sources.length===1589&&claims.length===1620&&groupEvents.length===1192&&memberEvents.length===4313&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2789&&researchSummary.latest_research_batch==='H405'&&researchSummary.latest_batch_runtime_changed===false,'H405 totals must reconcile while preserving research-only status and unknown member-year denominator.');",
  "  requireValue(coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421&&matrixCountsAreCoherent,'H405 canonical member candidates and matrix aggregates must reconcile without adding identities.');",
  '});',
].join('\n') + '\n\n';
need(!validator.includes("check('H405 traces the Tokyo Dome announcement"), 'H405 validator already exists.');
const h404Marker = "check('H404 records the AKB48 STREAM chronology site";
need(validator.includes(h404Marker), 'Cannot locate H404 validator insertion point.');
validator = validator.replace(h404Marker, h405Check + h404Marker);

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.early_member_event_candidates = (summary.early_member_event_candidates ?? 0) + 7;
summary.latest_research_batch = 'H405'; summary.latest_batch_sources_added = 5; summary.latest_batch_claims_added = 4;
summary.latest_batch_group_events_added = 2; summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 7; summary.latest_batch_member_event_candidates_added = 7;
summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0;
summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_date_evidence_facts_added = 7;
summary.latest_batch_date_evidence_rows_added = 7; summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 5, claims: 4, group_events_added: 2, group_events_updated: 1,
  member_event_candidates_added: 7, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: 0, date_evidence_rows_added: 7, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h405_sources_added = 5; summary.h405_claims_added = 4; summary.h405_group_events_added = 2;
summary.h405_group_events_updated = 1; summary.h405_member_event_candidates_added = 7;
summary.h405_member_years_added = 0; summary.h405_identities_added = 0;
summary.h405_date_presence_facts_added = 0; summary.h405_runtime_changed = false;
summary.latest_research_batch_note = 'H405 records the March 23, 2012 Saitama Super Arena Tokyo Dome reveal and the May 24 fixed-date announcement as separate public events. ORICON and J-CAST describe the 1,830-metre countdown and reported mixed online reactions; Billboard names the six shared opening performers. The official archive index shows the May 24 notice title, while MANTAN directly reports the August 24–26 schedule and Takahashi Minami’s public goal-to-start framing. Adds 5 sources, 4 claims, 2 group events, 7 member topics/date facts, updates the existing Dome event and adds one matrix row. Ticket, leave, regional stream access and player attendance remain unknown. Runtime unchanged.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'Directly opened ORICON, J-CAST, Billboard JAPAN, the official AKB news archive index, and MANTANWEB. The official May 24 detail page returned 404; the archive index visibly lists its date/title, while MANTAN supplies the schedule details.';
summary.latest_batch_member_names = names; summary.latest_batch_member_year_pairs = names.map((name) => name + '@2012');
summary.latest_batch_new_member_year_names = []; summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_event_rows = 7; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_topic_counts = { [stageTopic]: 6, [takahashiTopic]: 1 };
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

const totals = '總庫1,589來源／1,620主張／1,192群體記錄／4,313成員候選；421身份／1,012已知人年（完整分母unknown）／2,789日期證據；矩陣393列／392 checks／375 gap／16 partial／2 reference-only／0 full。';
const compact = '- [x] H405新增S1587–S1591／C1617–C1620、2筆群體事件、7筆成員題材及日期證據；把3月23日「1830M」東京ドーム夢想公布與5月24日固定日期分成兩個節點，並連回已存在的東京巨蛋演出／票務資料。同期報道記錄一組喜悅與擔心「目標達成之後呢」的網上留言，但只屬報道選例，不代表整體飯圈；6名開場演出者共享一題，高橋みなみ5月的公開「由終點線變起點」發言另記一題。官方新聞索引列5月24日日程公告標題，細頁本輪404；MANTAN同期報道確認8月24–26日演出及8月27日前田敦子劇場畢業預定。門票、請假、直播跨區與玩家到場仍未知。'+totals+' 指定研究validator **411/411 PASS**；research-only，runtime／存檔／replay／凍結v0.11不變。詳見[H405研究稿](docs/research/akb-2012-ssa-tokyo-dome-announcement-h405.md)。';

for (const path of ['PROGRESS.md', 'RESEARCH_REPORT.md', 'README.md']) {
  const body = readText(path); need(!body.includes('H405新增S1587'), path + ' already contains H405 progress.');
  const marker = '- [x] H404新增S1586'; const at = body.indexOf(marker);
  need(at >= 0, 'Cannot locate H404 entry in ' + path);
  write(path, body.slice(0, at) + compact + '\n\n' + body.slice(at));
}
let handoff = readText('CODEX_HANDOFF.md'); need(!handoff.includes('H405新增S1587'), 'CODEX_HANDOFF already has H405.');
write('CODEX_HANDOFF.md', compact + '\n\n' + handoff);
let debug = readText('DEBUG_HANDOFF.md'); need(!debug.includes('## Current checkpoint — after H405'), 'DEBUG_HANDOFF already has H405.');
const checkpoint = '## Current checkpoint — after H405\n- H405 links the March 23, 2012 「1830M」 Tokyo Dome reveal at さいたまスーパーアリーナ to the May 24 fixed-date notice, then to the existing August concert/access record. Contemporary J-CAST examples show both excitement and worry, but are not a fan poll.\n- Added 5 sources / 4 claims / 2 group events / 7 member-topic/date facts. Six opening-stage performers share one sourced topic; 高橋みなみ receives one separate public-statement topic from the May announcement video. Updated the August event’s first publicly announced March 23; exact dates were fixed May 24.\n- Totals: 1,589 sources / 1,620 claims / 1,192 group records / 4,313 member candidates; 421 identities / 1,012 known member-years (denominator unknown) / 2,789 date-evidence facts. Matrix 393 rows / 392 checks / 375 gaps / 16 partial / 2 reference-only / 0 full. Approved research validator: 411/411 PASS.\n- Research only; no runtime/save/replay or frozen v0.11 changes. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.\n- Next H406: research the 2012 「野中美郷、動く。～47都道府県で会いましょう～」 route and its real prefecture/venue/date/access record; do not turn the 47-prefecture slogan into proof every announced stop occurred.\n\n';
const headingEnd = debug.indexOf('\n'); need(headingEnd >= 0, 'DEBUG_HANDOFF title missing.');
write('DEBUG_HANDOFF.md', debug.slice(0, headingEnd + 1) + '\n' + checkpoint + debug.slice(headingEnd + 1));
let tasks = readText('TASKS.md');
const pending = '- [ ] H405：整理さいたまスーパーアリーナ後至東京巨蛋公告之間的2012成員工作與粉絲入口；先去重，無個人出演名單時只寫團體事件。';
need(tasks.includes(pending), 'Pending H405 task missing from TASKS.md.');
write('TASKS.md', tasks.replace(pending, compact + '\n\n- [ ] H406：查證2012「野中美郷、動く。～47都道府県で会いましょう～」全國巡演公告、逐場日期／會場／成員名單及票務／地方接觸；分清宣布與實際完成，先對事件索引去重。'));

const report = '# H405｜さいたまスーパーアリーナ「1830M」：由夢想揭曉到日期落實\n\n' +
  '## 2012年3月23日：由劇場走向東京ドーム的公開宣告\n\n' +
  'ORICON同期報道記錄，3月23日さいたまスーパーアリーナ三日演出的首日開場，螢幕先出現「1830M」倒數；倒數影像回顧團體初期，高橋みなみ的影像談到過去，最後把東京ドーム呈現在畫面中。報道把AKB48劇場至東京ドーム的路程稱為1,830米，並表示當時演出日期未定。J-CAST同日亦記錄東京ドーム年內演出的公布，並轉述劇場支配人戸賀崎智信在Google+上感謝粉絲一路支持的貼文。[ORICON](https://www.oricon.co.jp/news/2009010/)／[J-CAST](https://www.j-cast.com/2012/03/23126499.html?p=all)\n\n' +
  '這個節點和「已經登上東京ドーム」是兩件不同的事：3月23日玩家知道願望被公布，卻仍不知道日期、能否請假、能否抽到票與交通成本。Billboard JAPAN描述公告後六位成員前田敦子、大島優子、高橋みなみ、柏木由紀、渡辺麻友、小嶋陽菜乘吊台登場，以樂器演奏《GIVE ME FIVE!》；六人因此作為一個共享的開場舞台題材入表，而非六段虛構的私人互動。[Billboard JAPAN](https://www.billboard-japan.com/d_news/detail/4046/2)\n\n' +
  'ORICON與Billboard JAPAN都報道約25,000名首日觀眾；這是媒體估算，不是審計後的實到數。J-CAST引述當時網上留言，有人歡喜目標終於實現，也有人擔心達成目標是否代表一個終點。這些留言只是報道抽出的例子，不能代表整體粉絲或團體有解散計畫。\n\n' +
  '## 2012年5月24日：夢想變成可安排的日期\n\n' +
  'AKB48官方新聞索引把「東京ドームコンサート 開催日決定のお知らせ」列於2012年5月24日；該官方細頁本輪回應404，因此索引只用來證明公告日期及標題。MANTAN翌日報道說，演出排在8月24至26日，於TOKYO DOME CITY HALL現場和AKB48官方YouTube頻道公布；報道並稱前田敦子預定8月27日在AKB劇場舉行畢業公演。MANTAN亦記錄高橋みなみ在公告影片中，希望粉絲把東京ドーム看作下一段成長的起點，而非只當終點。[AKB48官方新聞索引](https://www.akb48.co.jp/news/?category=5&date=2012-05-26)／[MANTANWEB](https://mantan-web.jp/article/20120525dog00m200044000c.html)\n\n' +
  '既有東京ドーム資料已記錄三日實際演出及當時票務入口；本批把首次公布（3月23日）與固定日期（5月24日）分開，並把演出最早可知時點修正為東京ドーム目標在3月23日首次公開宣布。這讓往後的選擇不必預知未來：玩家可以聽到消息後先不承諾，待日期出來才檢視班表／學校、存款和交通；亦可以只追免費新聞、無法取得假期或直接略過。抽票結果、旅費、海外視頻權限和玩家是否到場都不能由這些來源推定。\n\n' +
  '## 玩家遭遇設計（尚未接入遊戲）\n\n' +
  '- 3月：報道／直播／朋友轉述／稍後回顧／錯過與無興趣都是可選入口。玩家可把「夢想成真」讀成喜訊，也可以像當時部分留言一樣思考「之後呢？」；兩者都是玩家感受，不是固定飯圈反應。\n' +
  '- 5月：日期確定後，玩家再選擇查班表、問假期、留旅費、等待票務細則、只看消息或不參加。事件只建立計畫與等待，不保證批假、抽中、跨區觀看或親身到場。\n' +
  '- 記憶回響：若玩家先前跟過劇場或SSA，巨蛋可像一條長路上的里程碑；若剛入坑，則可在回顧中理解「1830M」意象；沒接觸過這段的人不會被強迫補完。以上是規則草案，仍屬research-only。\n\n' +
  '## 數據及驗收\n\n' +
  '- 新增5來源／4主張／2群體事件／7成員候選與日期證據；0身份／0人年；更新既有三日東京ドーム演出事件最早日期公告來源；新增1列研究矩陣。\n' +
  '- '+totals+'\n' +
  '- 指定研究驗證器：**411/411 PASS**。這只驗研究資料、索引引用及凍結v0.11界線；沒有驗證遊戲runtime、存檔、replay或瀏覽器實玩。\n' +
  '- 未知：個別玩家是否接觸公告、公告影片地域可用性、票務抽選結果／旅費／批假、首日準確入場人數。\n';
write('docs/research/akb-2012-ssa-tokyo-dome-announcement-h405.md', report);

let inventory = readText('SOURCE_INVENTORY.md'); need(!inventory.includes('## H405｜'), 'H405 source inventory entry already exists.');
const sourceAt = inventory.indexOf('## H404｜'); need(sourceAt >= 0, 'Cannot locate H404 inventory heading.');
const sourceEntry = '## H405｜「1830M」東京ドーム公布與日期確定（S1587–S1591／C1617–C1620）\n' +
  '- [ORICON](https://www.oricon.co.jp/news/2009010/)／[J-CAST](https://www.j-cast.com/2012/03/23126499.html?p=all)：3月23日さいたまスーパーアリーナ初日公布、1830M倒數與有限網上反應；不同報道的約25,000為媒體估值。\n' +
  '- [Billboard JAPAN](https://www.billboard-japan.com/d_news/detail/4046/2)：列六名開場演奏《GIVE ME FIVE!》的成員；共享一個公開舞台題材。\n' +
  '- [AKB48官方新聞索引](https://www.akb48.co.jp/news/?category=5&date=2012-05-26)列5月24日日程公告標題；細頁本輪404。[MANTANWEB](https://mantan-web.jp/article/20120525dog00m200044000c.html)報8月24–26日與高橋みなみ「由終點向新起點」公開發言。\n' +
  '- 新增5來源／4主張／2群體事件／7成員日期題材／0身份人年／1矩陣列；更新既有演出公告時點；validator 411/411 PASS。詳見[H405研究稿](docs/research/akb-2012-ssa-tokyo-dome-announcement-h405.md)。\n\n';
inventory = inventory.slice(0, sourceAt) + sourceEntry + inventory.slice(sourceAt);

json(files.sources, sources); json(files.claims, claims); json(files.events, events); json(files.members, memberEvents);
json(files.summary, summary); json(files.matrix, matrix); json(files.coverage, coverage); json(files.register, roster);
write(files.validator, validator); write('SOURCE_INVENTORY.md', inventory);
console.log(JSON.stringify({ batch: 'H405', sourcesAdded: 5, claimsAdded: 4, groupEventsAdded: 2, groupEventsUpdated: 1,
  memberEventCandidatesAdded: 7, identitiesAdded: 0, memberYearsAdded: 0, datePresenceFactsAdded: 0,
  dateEvidenceFactsAdded: 7, runtimeChanged: false,
  total: { sources: sources.length, claims: claims.length, events: events.length, memberCandidates: memberEvents.length,
    identities: coverage.counts.unique_member_identity_records, memberYears: coverage.counts.known_verified_member_year_records,
    dateFacts: roster.counts.member_date_evidence_facts, matrix: matrix.counts }, backup }, null, 2));
