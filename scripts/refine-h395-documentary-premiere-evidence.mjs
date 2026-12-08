import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`,
  members: `${base}member-events.json`, summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  coverage: `${chronology}member-year-coverage.json`, register: `${chronology}member-roster-register.json`,
};
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const writeJson = (file, value) => write(file, `${JSON.stringify(value, null, 2)}\n`);
const need = (condition, message) => { if (!condition) throw new Error(message); };
const backupDir = resolve(root, 'output/r15/backups/H395-premiere-refinement-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files).filter((x) => x !== files.validator)) {
  const from = resolve(root, file), to = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(from), `Required input missing: ${file}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sources = JSON.parse(read(files.sources));
const claims = JSON.parse(read(files.claims));
const events = JSON.parse(read(files.events));
const memberEvents = JSON.parse(read(files.members));
const summary = JSON.parse(read(files.summary));
const matrix = JSON.parse(read(files.matrix));
const coverage = JSON.parse(read(files.coverage));
const register = JSON.parse(read(files.register));
let validator = read(files.validator);
need(summary.latest_research_batch === 'H395' && sources.length === 1543 && claims.length === 1576
  && events.length === 1156 && memberEvents.length === 4176 && register.counts.member_date_evidence_facts === 2712
  && matrix.counts.rows === 383 && matrix.counts.checks === 382 && matrix.counts.gap === 365,
  'Expected the validated initial H395 snapshot before premiere refinement.');

const sourceIds = ['AKB15-S1546', 'AKB15-S1547'];
const claimIds = ['AKB15-C1577', 'AKB15-C1578'];
const sourceUrls = [
  'https://www.akb48.co.jp/news/detailpage/5127',
  'https://eiga.com/news/20110122/2/',
];
const eventId = 'akb-2011-documentary-one-millimeter-nhk-and-dvd-catch-up';
const topic = '2011_documentary_opening_day_greeting_and_screening_relays';
const names = ['大島優子', '前田敦子', '篠田麻里子', '板野友美', '渡辺麻友', '高橋みなみ', '小嶋陽菜', '柏木由紀', '宮澤佐江', '河西智美', '峯岸みなみ', '北原里英', '秋元才加', '指原莉乃', '横山由依'];
need(!sources.some((row) => sourceIds.includes(row.id) || sourceUrls.includes(row.url))
  && !claims.some((row) => claimIds.includes(row.id))
  && !memberEvents.some((row) => row.topic_group === topic),
  'Premiere sources, claims, or member rows already exist; inspect before reuse.');

sources.push({
  id: sourceIds[0], title: 'AKB48公式ニュース：初日舞台挨拶・劇場中継・先行上映の事前案内',
  url: sourceUrls[0], published_at: '2011-01-09',
  publication_date_status: 'The official AKB48 news page displays 2011-01-09.',
  retrieved_at: '2026-11-16', source_level: 'A_contemporaneous_official_event_and_screening_plan_directly_opened',
  observed_via: 'Directly opened AKB48 official news. It schedules a 2011-01-22 opening-day greeting at TOHO Cinemas Roppongi Hills after the 08:50 screening and before the 12:10 screening, with a live relay at some theaters; lists fifteen planned members and the director; schedules advance screenings on Jan 20–21 at Roppongi Hills and some theaters; and says those advance-screening theaters also relay Request Hour during Jan 20–23. The page is a plan, not an as-run report, ticket result, complete theater list or proof that any player attended.',
  content_sensitivity: 'public_screening_plan_and_named_scheduled_attendees',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[0]],
  retrieval_status: 'directly_opened_official_announcement',
});
sources.push({
  id: sourceIds[1], title: '映画.com：紀錄片首映日報道與首映問候出席名單',
  url: sourceUrls[1], published_at: '2011-01-22T12:37:00+09:00',
  publication_date_status: 'The contemporaneous movie-news report displays 2011-01-22 12:37.',
  retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_movie_press_report_directly_opened',
  observed_via: 'Directly opened the same-day Eiga.com report. It says the documentary opened that day on 91 screens, reports the opening-day greeting was relayed to 52 theaters, and names fifteen AKB48 members and director 寒竹ゆり as present at TOHO Cinemas Roppongi Hills. This is contemporaneous press reporting, not an official box-office audit, a theater-by-theater log, audience count or film-scene cast list.',
  content_sensitivity: 'public_film_release_and_named_stage_greeting_attendance',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: claimIds,
  retrieval_status: 'directly_opened_contemporaneous_report',
});

claims.push({
  id: claimIds[0],
  claim: 'AKB48公式於2011-01-09公布：2011-01-22的TOHOシネマズ 六本木ヒルズ首映日場次安排舞台挨拶，並計劃在部分上映影院直播轉播；1月20–21日有部分影院先行上映，而有先行上映的影院亦計劃於1月20–23日同步轉播「AKB48 リクエストアワー セットリストベスト100 2011」。這是可及安排公告，未提供完整影院清單、各影院實際轉播、票券結果或個別玩家接觸。',
  source_ids: [sourceIds[0]], event_date: '2011-01-20', known_since: '2011-01-09',
  date_precision: 'Official plan dated 2011-01-09; advance screenings 2011-01-20/21, Request Hour relay window 2011-01-20 to 23, and opening-day greeting on 2011-01-22.',
  verification_status: 'direct_official_advance_access_and_opening_day_plan;_as_run_and_ticket_results_unknown',
  valid_from: null, valid_to: null, claim_type: 'DOCUMENTARY_OPENING_AND_REQUEST_HOUR_THEATER_RELAY_PLAN',
  module: 'AKB48_REGIONAL_MEDIA_ACCESS_AND_LIVE_EVENT_CROSSOVER', sensitivity: 'normal',
  content_sensitivity: 'public_screening_and_live_relay_plan', rights_status: 'limited_factual_paraphrase_only',
  scope: 'The official page specifies a partial-theater live relay and named planned Roppongi attendees. It does not give the whole receiving-theater list, local access in every region, actual relay completion, ticket inventory, application rules, audience size or player viewing.',
  content_review_status: 'A fictional player can choose a nearby early screening, the opening-day film, a relay if locally offered, Request Hour instead, later home video or none. Distance, school/work/family time and funds can condition the choice; actual player access and outcomes remain game assumptions.',
});
claims.push({
  id: claimIds[1],
  claim: '映画.com於2011-01-22 12:37的同期報道稱紀錄片當日在日本91個銀幕上映，並稱首映日問候於52家影院轉播；報道點名15位AKB48成員及寒竹ゆり監督在TOHOシネマズ 六本木ヒルズ出席問候。這支持一場實際首映日公開活動的媒體記錄，不能推成91個場館均有活動、52場以外沒有轉播、觀眾人數、電影出演名單或普遍觀眾反應。',
  source_ids: [sourceIds[1]], event_date: '2011-01-22', known_since: '2011-01-22T12:37:00+09:00',
  date_precision: 'Same-day movie-news report timestamped 2011-01-22 12:37; it reports the release and greeting as completed.',
  verification_status: 'contemporaneous_same_day_media_report_of_release_and_greeting;_venue_and_audience_scope_bounded',
  valid_from: null, valid_to: null, claim_type: 'DOCUMENTARY_OPENING_DAY_RELEASE_AND_GREETING_REPORT',
  module: 'AKB48_MEDIA_RELEASE_HISTORY_AND_MEMBER_SHARED_PUBLIC_WORK', sensitivity: 'normal',
  content_sensitivity: 'public_release_and_named_member_event', rights_status: 'limited_factual_paraphrase_only',
  scope: 'Eiga.com reports 91 screens and 52 live-relay theaters, and names fifteen members at the Roppongi greeting. It does not establish all screening venues, the film’s scene-by-scene cast, attendance counts, other showings, local audience exposure, or universal reception.',
  content_review_status: 'Count at most one shared 2011 public-work topic for each named participant. Keep the greeting roster separate from the documentary’s film cast; do not invent member-to-player dialogue or fan feelings.',
});

const releaseClaim = claims.find((x) => x.id === 'AKB15-C1576');
need(releaseClaim, 'H395 theatrical-release claim must exist before refinement.');
releaseClaim.claim = '映画.com於2011-01-22的同期報道記錄「DOCUMENTARY of AKB48 to be continued」當日已在日本91個銀幕公開。這是已發生上映的同期媒體報道；不代表每家影院均有上映、持續場次或個別觀眾，並非官方售後公告。';
releaseClaim.source_ids = [sourceIds[1]];
releaseClaim.verification_status = 'same_day_contemporaneous_movie_press_report_confirms_opening_on_2011-01-22_at_91_screens;_not_a_full_venue_log';
releaseClaim.scope = 'The same-day report says 91 screens opened the film on 2011-01-22. It does not establish the whole cinema list, duration, attendance or access outside Japan.';

const filmEvent = events.find((x) => x.id === 'akb-2010-documentary-to-be-continued-trailer-photo-diary-presale');
need(filmEvent?.planned_release?.date === '2011-01-22', 'H394 advance release plan must exist.');
filmEvent.source_ids = [...new Set([...filmEvent.source_ids, sourceIds[1]])];
filmEvent.claim_ids = [...new Set([...filmEvent.claim_ids, releaseClaim.id])];
filmEvent.planned_release.status = 'Eiga.com contemporaneous same-day report says the film opened on 2011-01-22 across 91 screens in Japan; this is a media report, not a full cinema-by-cinema log or attendance record.';
filmEvent.scope_note += ' H395 adds Eiga.com same-day reporting that the film opened on 91 screens; it does not establish every venue or attendance.';

const memberRows = [];
const dateFacts = [];
const identities = [];
for (const name of names) {
  const identity = coverage.members.find((x) => x.name_ja === name);
  need(identity, `Missing canonical or provisional cohort identity for ${name}.`);
  const year = coverage.member_years.find((x) => x.member_id === identity.id && x.year === 2011);
  need(year && !year.counted_topic_ids.includes(topic), `Missing 2011 member-year or duplicate topic for ${name}.`);
  const cohort = year.cohort_labels?.[0] ?? year.cohort_label ?? identity.cohort_labels?.[0];
  const generation = year.generation ?? identity.cohort_memberships?.find((x) => x.cohort_label === cohort)?.generation;
  need(cohort && typeof generation === 'number' && Number.isFinite(generation), `Cannot resolve cohort for ${name}.`);
  const coverageCohort = coverage.cohorts.find((x) => x.cohort_label === cohort && x.generation === generation);
  const registerCohort = register.cohorts.find((x) => x.cohort_label === cohort && x.generation === generation);
  need(coverageCohort && registerCohort, `Cannot resolve cohort indexes for ${name}.`);
  const id = `akb15-member-h395-documentary-opening-${identity.id.split(':')[1]}-2011`;
  const status = 'Eiga.com same-day report names this member among the fifteen AKB48 members present at the 2011-01-22 Roppongi opening-day greeting; point presence only, not film-scene cast or attendance at any other theater.';
  const priority = year.assigned_priority_groups?.includes('historical_kami8')
    ? 'historical_kami8_priority_8_topics'
    : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'shared_public_work_research';
  const row = {
    id, generation, cohort, member_id: identity.id, member_name_ja: name,
    event_date: '2011-01-22', announcement_date: '2011-01-09', known_since: '2011-01-22T12:37:00+09:00',
    kind: 'shared_2011_documentary_opening_day_greeting_and_theater_relays', topic_group: topic,
    related_event_id: eventId, related_event_ids: [eventId], source_ids: sourceIds, claim_ids: claimIds,
    verification_status: status,
    content_sensitivity: 'public_group_event_presence; no private reaction or member-to-player feeling inferred',
    member_year_counted: true, research_target_tier: priority,
    participation_role: 'Eiga.com names the member at the Roppongi opening-day stage greeting; not a film-scene cast credit.',
    playability: 'research_only; a fictional player may hear about the nationwide release through local media, try a nearby screening or listed relay if available, be blocked by work/school/family timing or travel cost, choose Request Hour instead, skip, or catch up on DVD. Actual player access is not evidenced.',
    date_precision: 'One exact point-presence date from same-day Eiga.com coverage; no other theater or screening attendance inferred.',
    scope_note: 'Count one shared 2011 group-work topic for this named participant. The report supports attendance at the Roppongi greeting only; the 91-screen release and 52-theater relay are separate group-level scope. Do not treat the greeting list as the documentary film cast.',
  };
  memberRows.push(row);
  identities.push(identity);
  dateFacts.push({
    member_id: identity.id, cohort_label: cohort, cohort_path_labels: [cohort],
    fact_type: 'date_specific_public_activity_presence', date_value: '2011-01-22', date_precision: 'day',
    source_ids: [sourceIds[1]], status,
    interpretation: 'One same-day media-reported public greeting only. Does not establish film-scene participation, formal accession, continuous membership, other venues or audience response.',
  });

  year.counted_topic_ids = [...new Set([...year.counted_topic_ids, topic])].sort();
  year.counted_topic_count = year.counted_topic_ids.length;
  year.assigned_target_status = year.counted_topic_count >= (year.reference_topic_count ?? year.required_topic_count)
    ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  identity.event_count_by_verified_year ??= {};
  identity.event_count_by_verified_year['2011'] = year.counted_topic_count;
  identity.source_ids = [...new Set([...(identity.source_ids ?? []), ...sourceIds])];
  identity.roster_source_status = `${identity.roster_source_status ?? ''}; H395: Eiga.com same-day report names this person at the 2011-01-22 Roppongi opening-day greeting; exact point presence only, not film cast or a continuous membership boundary.`;
  identity.member_event_candidates.push({
    id, event_date: '2011-01-22', event_year: 2011, kind: row.kind, topic_group: topic,
    source_ids: sourceIds, verification_status: status, counted_toward_member_year_target: true,
  });
  const existingPresence = identity.membership_intervals_verified.some((x) => x.activity_presence_at === '2011-01-22');
  need(!existingPresence, `A 2011-01-22 presence interval already exists for ${name}; inspect before adding.`);
  identity.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2011-01-22',
    interval_type: 'one-date contemporaneously reported opening-day stage-greeting presence; no continuous membership interval inferred',
    source_ids: [sourceIds[1]], verification_status: status,
    scope: 'Point presence at the Roppongi opening-day greeting only; do not extend to other screenings or film-scene cast.',
  });
  coverageCohort.member_event_candidate_ids.push(id);
  coverageCohort.member_event_candidate_record_count = coverageCohort.member_event_candidate_ids.length;
  registerCohort.date_specific_presence_fact_count += 1;
}
memberEvents.push(...memberRows);
register.date_evidence.push(...dateFacts);
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
register.counts.member_date_evidence_facts = register.date_evidence.length;

const documentary = events.find((x) => x.id === eventId);
need(documentary && documentary.member_ids.length === 0, 'Initial H395 documentary event must exist and must not imply a film cast.');
documentary.source_ids = [...new Set([...documentary.source_ids, ...sourceIds])];
documentary.claim_ids = [...new Set([...documentary.claim_ids, ...claimIds])];
documentary.member_ids = memberRows.map((x) => x.member_id);
documentary.member_names_ja = names;
documentary.actual_attendance = 'Eiga.com same-day coverage reports the 2011-01-22 release on 91 screens, the opening greeting relay at 52 theaters, and names these fifteen members at TOHO Cinemas Roppongi Hills. This is evidence of the greeting participants only, not the documentary’s film-scene cast, audience totals, every local relay or any player viewing.';
documentary.scope_note += ' H395 refinement distinguishes official scheduled early screenings/relay plans (S1546) from Eiga.com same-day reported opening and greeting (S1547). Its fifteen names are stage-greeting participants, not film-cast credits; no complete theater list or player access is inferred.';
documentary.opening_day_access_plan = {
  source_id: sourceIds[0], event_date: '2011-01-22', venue: 'TOHOシネマズ 六本木ヒルズ',
  scheduled_greetings: ['08:50 screening ends', '12:10 screening begins'],
  advance_screening_dates: ['2011-01-20', '2011-01-21'],
  reported_attendees_planned: names,
  planned_relays: ['opening-day greeting at some theaters', 'Request Hour 2011 relays at advance-screening theaters during 2011-01-20 to 2011-01-23'],
  status: 'official advance plan; theater list and as-run outcomes unknown',
};
documentary.opening_day_media_report = {
  source_id: sourceIds[1], date: '2011-01-22', release_screens_reported: 91,
  greeting_relay_theaters_reported: 52, greeting_attendees_reported: names,
  status: 'same-day Eiga.com report; point event and reported counts, not complete venue or audience ledger',
};
documentary.film_release = {
  date: '2011-01-22', status: 'same-day Eiga.com report says the film opened on 91 screens; no complete venue log', source_id: sourceIds[1],
};
documentary.home_video_route.source_id = 'AKB15-S1545';
documentary.member_event_scope = 'The fifteen named people are Roppongi opening-day greeting attendees. They are not asserted to be the film-scene cast.';

const h394Row = matrix.rows.find((x) => x.id === 'H394');
need(h394Row, 'H394 matrix row is needed for release-source reconciliation.');
h394Row.evidence = [...new Set([...h394Row.evidence, `${base}sources.json#${sourceIds[1]}`, `${base}claims.json#AKB15-C1576`])];
h394Row.research_status = h394Row.research_status.replace('No direct NHK as-run log, reception study, named cast, or individual viewer evidence was located.', 'A 2011-01-22 Eiga.com same-day report confirms a 91-screen opening; theater-by-theater attendance and any individual viewing remain unknown.');
h394Row.acceptance_contract = h394Row.acceptance_contract.replace('preserve the official retrospective confirmation of the theatrical film’s Japan release', 'preserve the contemporaneous Eiga.com report of a 91-screen Japan opening').replace('the opening is now retrospectively confirmed by an official 2011-02-19 notice, while individual venue showings remain unknown', 'the 91-screen opening is reported by Eiga.com on the day, while individual venue showings remain unknown');
h394Row.note = h394Row.note.replace('H395 adds a later official release confirmation without inferring attendance.', 'H395 adds a contemporaneous same-day media report of a 91-screen opening without inferring attendance.');
const h395Row = matrix.rows.find((x) => x.id === 'H395');
need(h395Row, 'H395 matrix row is needed for premiere evidence.');
h395Row.claim_ids = [...new Set([...h395Row.claim_ids, ...claimIds])];
h395Row.evidence = [...new Set([...h395Row.evidence,
  ...sourceIds.map((id) => `${base}sources.json#${id}`),
  ...claimIds.map((id) => `${base}claims.json#${id}`),
  ...memberRows.map((x) => `${base}member-events.json#${x.id}`),
])];
h395Row.research_status = 'The film leaflet and ORICON/Nihon Monitor TV index list the planned 2011-01-08 24:00 NHK General slot, with 24:45 end in the index; actual NHK as-run and reception remain unknown. Official AKB48 news announced Jan 20–21 advance screenings, a Jan 22 Roppongi greeting and partial theater relays; same-day Eiga.com reports the movie opened on 91 screens, the greeting relayed to 52 theaters, and fifteen members present at Roppongi. Official DVD news describes two editions and the current official discography lists 2011-04-22. No complete venue list, audience count, member film-cast list or individual player viewing is established.';
h395Row.note = 'H395 now includes an evidenced opening-day public-work topic for fifteen named members, each shared once in 2011. These are greeting attendees, not a film-scene cast or proof of audience access.';

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = register.date_evidence.length;
summary.early_member_event_candidates += 15;
summary.latest_batch_sources_added = 5; summary.latest_batch_claims_added = 5;
summary.latest_batch_member_event_rows_added = 15; summary.latest_batch_member_event_candidates_added = 15;
summary.latest_batch_date_presence_facts_added = 15; summary.latest_batch_date_evidence_facts_added = 15; summary.latest_batch_date_evidence_rows_added = 15;
summary.latest_batch_new_member_years_added = 0; summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 5, claims: 5, group_events_added: 1, group_events_updated: 1,
  member_event_candidates_added: 15, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: 15, date_evidence_rows_added: 15, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h395_sources_added = 5; summary.h395_claims_added = 5; summary.h395_group_events_added = 1;
summary.h395_existing_group_events_updated = 1; summary.h395_member_event_candidates_added = 15;
summary.h395_member_years_added = 0; summary.h395_date_presence_facts_added = 15; summary.h395_date_evidence_facts_added = 15;
summary.h395_runtime_changed = false;
summary.latest_research_batch_note = 'H395 adds a scheduled NHK companion documentary, documented early-screening and partial-relay plans, an actual same-day report of the film’s 91-screen opening and a 52-theater greeting relay, fifteen shared member work topics, and the later DVD route. NHK as-run, complete theater coverage, player access and film-scene cast remain unknown.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'S1543 film leaflet and S1544 ORICON TV archive list the scheduled NHK slot; S1545 is the official DVD edition notice; S1546 is the official advance-screening/opening-day plan; S1547 is Eiga.com same-day release and greeting coverage; existing S120 is reused for the 4/22 catalogue date.';
summary.latest_batch_member_names = names; summary.latest_batch_member_year_pairs = names.map((name) => `${name}@2011`);
summary.latest_batch_new_member_year_names = []; summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_event_rows = 15; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_topic_counts = { shared_2011_documentary_opening_day_greeting_and_theater_relays: 15 };

const h395Check = `check('H395 separates NHK schedule, cinema access plan, same-day opening report and shared greeting attendees',()=>{
  const ids=['AKB15-S1543','AKB15-S1544','AKB15-S1545','AKB15-S1546','AKB15-S1547'], claimIds=['AKB15-C1574','AKB15-C1575','AKB15-C1576','AKB15-C1577','AKB15-C1578'];
  const event=groupEvents.find(x=>x.id==='akb-2011-documentary-one-millimeter-nhk-and-dvd-catch-up'), row=historyMatrix.rows.find(x=>x.id==='H395');
  const film=groupEvents.find(x=>x.id==='akb-2010-documentary-to-be-continued-trailer-photo-diary-presale');
  const topic='2011_documentary_opening_day_greeting_and_screening_relays', names=${JSON.stringify(names)};
  const people=memberEvents.filter(x=>x.topic_group===topic), dateRows=memberRosterRegister.date_evidence.filter(x=>x.source_ids.includes('AKB15-S1547')&&x.date_value==='2011-01-22');
  requireValue(ids.every(id=>sources.some(x=>x.id===id))&&sources.some(x=>x.id==='AKB15-S120'&&x.claims.includes('AKB15-C1575'))&&claimIds.every(id=>claims.some(x=>x.id===id)),'H395 must retain five direct sources, the reused official catalogue and five claims.');
  requireValue(event?.broadcast_schedule?.billing_date==='2011-01-08'&&event?.broadcast_schedule?.start.includes('2011-01-09 00:00')&&event?.broadcast_schedule?.status.includes('as-run unknown'),'H395 must preserve the midnight billing date and scheduled-only NHK status.');
  requireValue(event?.home_video_route?.editions.length===2&&event?.home_video_route?.editions[0].price_yen===5040&&event?.home_video_route?.editions[1].distribution.includes('official shop only'),'H395 must preserve the two distinct DVD access/price routes.');
  requireValue(event?.opening_day_access_plan?.source_id==='AKB15-S1546'&&event?.opening_day_media_report?.release_screens_reported===91&&event?.opening_day_media_report?.greeting_relay_theaters_reported===52&&names.every(n=>event?.member_names_ja.includes(n))&&event?.member_event_scope.includes('not asserted to be the film-scene cast'),'H395 must separate the official plan, same-day media result and greeting roster from film cast.');
  requireValue(film?.planned_release?.status.includes('91 screens')&&claims.find(x=>x.id==='AKB15-C1576')?.source_ids.includes('AKB15-S1547'),'H395 must refine H394 using the same-day Eiga.com report, not the DVD announcement.');
  requireValue(people.length===15&&people.every(x=>x.member_year_counted===true&&x.event_date==='2011-01-22'&&x.source_ids.includes('AKB15-S1547'))&&new Set(people.map(x=>x.member_name_ja)).size===15,'H395 must index one shared public-work topic for the fifteen reported greeting attendees.');
  requireValue(dateRows.length===15&&register.counts.member_date_evidence_facts===2727&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null,'H395 must add fifteen point-presence facts without inventing new member-years or a full denominator.');
  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===383&&historyMatrix.counts.checks===382&&historyMatrix.counts.gap===365&&sources.length===1545&&claims.length===1578&&groupEvents.length===1156&&memberEvents.length===4191&&researchSummary.latest_research_batch==='H395'&&researchSummary.latest_batch_runtime_changed===false,'H395 totals must reconcile while remaining research-only.');
  requireValue(matrixCountsAreCoherent&&coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421,'H395 counters must reconcile with canonical member rows and matrix status counts.');
});
`;
const checkPattern = /check\('H395 separates the listed NHK late-night slot[\s\S]*?\n\}\);\n/;
need(checkPattern.test(validator), 'Cannot locate initial H395 validator check for replacement.');
validator = validator.replace(checkPattern, `${h395Check}\n`);
validator = validator.replace('memberEvents.length===4176&&!memberEvents.some(x=>x.source_ids?.some(id=>ids.includes(id)))', 'memberEvents.length>=4191&&!memberEvents.some(x=>x.source_ids?.some(id=>ids.includes(id)))');

writeJson(files.sources, sources); writeJson(files.claims, claims); writeJson(files.events, events);
writeJson(files.members, memberEvents); writeJson(files.summary, summary); writeJson(files.matrix, matrix);
writeJson(files.coverage, coverage); writeJson(files.register, register); write(files.validator, validator);
console.log(JSON.stringify({ batch: 'H395-premiere-refinement', sourcesAdded: 2, claimsAdded: 2,
  memberCandidatesAdded: memberRows.length, datePresenceFactsAdded: dateFacts.length,
  totalSources: sources.length, totalClaims: claims.length, totalMembers: memberEvents.length,
  totalDateFacts: register.date_evidence.length, backupDir }, null, 2));
