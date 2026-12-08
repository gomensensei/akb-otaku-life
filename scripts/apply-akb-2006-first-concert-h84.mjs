import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const dataDir = 'data/research/2026-10-25-akb-milestones';
const chronologyDir = 'data/research/2026-10-25-member-chronology';
const ids = {
  report: 'AKB15-S524',
  schedule: 'AKB15-S525',
  performanceClaim: 'AKB15-C509',
  scheduleClaim: 'AKB15-C510',
  event: 'akb-2006-first-nippon-seinenkan-concert-night1',
};
const names = [
  '高橋みなみ','増田有華','河西智美','中西里菜','大島優子','前田敦子','小野恵令奈','小嶋陽菜',
  '星野みちる','平嶋夏海','大江朝美','宮澤佐江','峯岸みなみ','板野友美','秋元才加','篠田麻里子',
  '折井あゆみ','奥真奈美','野呂佳代','松原夏海','成田梨紗','大島麻衣','小林香菜','戸島花',
  '梅田彩佳','早野薫','川崎希','渡邊志穂','増山加弥乃','佐藤夏希','浦野一美','大堀恵',
  '駒谷仁美','高田彩奈','佐藤由加理','今井優',
];
const sources = [
  {
    id: ids.report,
    title: 'AKB48＠メモリスト：ファーストコンサート in 日本青年館（11月3日）',
    url: 'https://akb48.blog.fc2.com/blog-entry-302.html',
    published_at: '2006-11-03T23:37:00+09:00',
    publication_date_status: 'The directly accessed contemporaneous report page displays 2006-11-03 23:37 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'C_contemporaneous_attendee_report_directly_retrieved',
    observed_via: 'Directly accessed on 2026-10-26. One attendee report of the Nov. 3, 2006 first-night concert records a scheduled 18:00 start and the reporter’s observed 18:39 start after a 15-minute delayed door opening; the cause is phrased speculatively as longer venue checks. It describes three opening songs performed in 36-member versions, two large stage pillars removed during the first song, a later named 36-member MC sequence, unit-song formations and crowd responses. The 36 names are source-linked. Reported stage dialogue is an attendee’s transcription, not an official transcript or independently checked audio; the account does not establish the whole audience’s reaction, audited attendance, ticket terms, or any player’s attendance.',
    content_sensitivity: 'public_group_performance_and_attributed_audience_observation; quote text paraphrased in project notes',
    claims: [ids.performanceClaim],
  },
  {
    id: ids.schedule,
    title: '夏まゆみ official site：2006年11月日本青年館初演唱會預告',
    url: 'https://www.natsufun-keyhearts.co.jp/andnow_2006.html',
    published_at: '2006-11-01',
    publication_date_status: 'The page explicitly labels the concert item 掲載日:2006年11月1日.',
    retrieved_at: '2026-10-26',
    source_level: 'A_choreographer_first_party_contemporary_schedule_notice',
    observed_via: 'Directly opened 夏まゆみ’s official site. The Nov. 1 dated item announces the first concert at Nippon Seinenkan, describes 36 members, and lists Nov. 3 at 18:00 and Nov. 4 at 14:30/18:30. This is pre-event schedule information and does not prove any performance completed.',
    content_sensitivity: 'public_group_event_schedule',
    claims: [ids.scheduleClaim],
  },
];
const claims = [
  {
    id: ids.performanceClaim,
    claim: '2006-11-03 23:37 JST公開のAKB48＠メモリスト観覧記は、同日の日本青年館初夜公演について、開場予定17:30／開演予定18:00に対し、筆者が開場約15分遅れ・実開演18:39と記す。遅延理由は会場内確認に時間がかかったらしいという筆者の推測である。筆者は「PARTYが始まるよ」「Dear my teacher」「会いたかった」を36人版で見たと報告し、最初の曲中に舞台の大きな柱が撤去されたこと、36人のMC名簿と個別発言の転記を掲載する。記事は一人の同時期観覧者による記録であり、公式進行表、公式逐語録、監査済み観客数または全観客の共通反応ではない。',
    source_ids: [ids.report],
    event_date: '2006-11-03',
    known_since: '2006-11-03',
    date_precision: 'Concert report page displays publication time 2006-11-03 23:37 JST; actual start time is the attendee’s observation.',
    verification_status: 'directly_accessed_same_day_attendee_report_names_36_mcs_and_observes_18_39_start; no_venue_log_or_official_transcript',
    scope: 'Count one shared first-night concert topic per source-named person. Keep individual dialogue attributed to the attendee transcription and paraphrase it in narrative design. Do not infer ticket availability, player attendance, universal audience response, or venue-confirmed delay cause.',
  },
  {
    id: ids.scheduleClaim,
    claim: '振付師・夏まゆみの公式サイトに掲載日2006-11-01と明記された予告は、AKB48初の日本青年館公演を36名で行うとし、11-03 18:00、11-04 14:30／18:30を予定時刻として列記する。これは公演前の予定であり、各場の完了や出演者個別出席を単独で証明しない。',
    source_ids: [ids.schedule],
    event_date: '2006-11-03/2006-11-04',
    known_since: '2006-11-01',
    date_precision: 'First-party schedule notice explicitly dated Nov. 1, 2006; listed times are plans.',
    verification_status: 'dated_choreographer_official_pre_event_notice_for_two_day_schedule_and_36_member_count; completion_unconfirmed_by_this_source',
    scope: 'Use for advance planning knowledge only. Do not merge the second-day schedule with the first-night attendee report or infer ticket purchase/access.',
  },
];
const event = {
  id: ids.event,
  generation: null,
  member_ids: [],
  member_names_ja: names,
  event_date: '2006-11-03',
  known_since: '2006-11-03',
  kind: 'first_theater_external_concert_first_night',
  source_ids: [ids.report, ids.schedule],
  claim_ids: [ids.performanceClaim, ids.scheduleClaim],
  verification_status: 'official_pre_event_schedule_separated_from_one_directly_read_same_day_attendee_report; named_36_person_mcs_is_observer_evidence',
  actual_attendance: 'One same-day attendee report describes completion of the Nov. 3 show and lists 36 members in the MC. The reported start time and speculative delay cause are not corroborated by a venue log. The Nov. 4 schedule is not represented as verified attendance here.',
  scope_note: 'The report notes that the venue stage opened with two large pillars which were removed during the first song, and describes one audience call-and-response observed by the writer. These are one account, not universal fan experience. The scheduled start was 18:00; this writer reports 18:39. No end time, last-train cutoff, ticket rules, ticket availability, attendance total or player access is established.',
  playability: 'research_only; could inspire an optional theater-to-hall first concert choice shaped by advance notice, work/school time, travel and a reported late start; no ticket, attendance or schedule-response runtime is implemented',
};

const staged = read(`${chronologyDir}/staged-members.json`);
const discoveries = read(`${dataDir}/member-discoveries.json`);
const people = [...staged, ...discoveries];
const byName = new Map(people.map((person) => [person.name_ja, person]));
const generationOf = (person) => Number(String(person.cohort).match(/^([\d.]+)期$/)?.[1] ?? 0);
const presence = {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2006-11-03',
  interval_type: 'date-specific public concert performance/MC named by one same-day attendee report; no continuous membership interval inferred',
  source_ids: [ids.report],
  verification_status: 'same_day_attendee_report_lists_named_member_in_36_person_MCs_and_describes_36_member_opening_performance; no official stage log',
  scope: 'One date-specific public performance/MC presence slice. Do not use this as a formal joining date or continuous membership interval; reported words remain attendee-transcribed.',
};
const mergePresence = (intervals, addition) => {
  const matching = intervals.filter((row) => row.activity_presence_at === addition.activity_presence_at);
  if (!matching.length) return [...intervals, addition];
  const merged = {
    ...matching[0],
    source_ids: [...new Set([...matching.flatMap((row) => row.source_ids ?? []), ...addition.source_ids])],
    verification_status: [...new Set([...matching.map((row) => row.verification_status).filter(Boolean), addition.verification_status])].join('; '),
    scope: [...new Set([...matching.map((row) => row.scope).filter(Boolean), addition.scope])].join('; '),
  };
  return [...intervals.filter((row) => row.activity_presence_at !== addition.activity_presence_at), merged];
};
const candidates = names.map((name) => {
  const person = byName.get(name);
  if (!person) throw new Error(`No shared canonical/source-discovered identity for H84 name ${name}`);
  const generation = generationOf(person);
  if (!generation) throw new Error(`No numbered cohort for H84 member ${name}: ${person.cohort}`);
  const priority = (person.research_priority_groups ?? []).includes('historical_kami8');
  const row = {
    id: `akb15-member-2006-nipponseinenkan-${person.id.split(':')[1]}`,
    generation,
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: name,
    event_date: '2006-11-03',
    known_since: '2006-11-03',
    kind: 'member_named_in_same_day_first_concert_attendee_report',
    topic_group: '2006_first_nippon_seinenkan_concert_night1',
    related_event_id: ids.event,
    source_ids: [ids.report, ids.schedule],
    claim_ids: [ids.performanceClaim, ids.scheduleClaim],
    verification_status: 'direct_same_day_attendee_report_names_member_in_public_first_concert_mcs; dialogue_is_attendee_transcription; one_shared_topic_only',
    content_sensitivity: 'public_professional_group_performance_and_attributed_audience_observation; no private member-player relation inferred',
    member_year_counted: true,
    research_target_tier: priority ? 'historical_kami8_priority_8_topics' : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
    playability: 'research_only; ticket access, player attendance, end time, travel and work/school response are not implemented or verified',
    date_precision: 'The same-day report shows publication at 2006-11-03 23:37 JST and names this member in the MC for the Nov. 3 show; this is not a continuous membership period.',
    scope_note: 'One shared first-night concert topic for this named member-year. The attendee report attributes performance and audience details to its writer; do not convert a transcribed line into a fan-wide consensus or private conversation.',
  };
  person.membership_intervals_verified = mergePresence(person.membership_intervals_verified ?? [], presence);
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2006])].sort((a, b) => a - b);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ids.report, ids.schedule])];
  person.verification_status = [...new Set([person.verification_status, 'H84 same-day attendee report provides date-specific 2006 public performance/MC presence; no continuous interval inferred'].filter(Boolean))].join('; ');
  for (const path of person.cohort_memberships ?? []) {
    if (path.cohort_label !== person.cohort) continue;
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2006])].sort((a, b) => a - b);
    path.membership_intervals_verified = mergePresence(path.membership_intervals_verified ?? [], presence);
    path.source_ids = [...new Set([...(path.source_ids ?? []), ids.report, ids.schedule])];
    path.verification_status = [...new Set([...(Array.isArray(path.verification_status) ? path.verification_status : path.verification_status ? [path.verification_status] : []), 'H84 date-specific same-day attendee report; no continuous interval inferred'])];
  }
  return row;
});
event.member_ids = candidates.map((row) => row.member_id);

const existingSources = read(`${dataDir}/sources.json`);
write(`${chronologyDir}/staged-members.json`, staged);
write(`${dataDir}/member-discoveries.json`, discoveries);
write(`${dataDir}/sources.json`, upsert(existingSources, sources));
write(`${dataDir}/claims.json`, upsert(read(`${dataDir}/claims.json`), claims));
write(`${dataDir}/events.json`, upsert(read(`${dataDir}/events.json`), [event]));
write(`${dataDir}/member-events.json`, upsert(read(`${dataDir}/member-events.json`), candidates));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.rows = upsert(matrix.rows, [{
  id: 'H84',
  title: '2006 first Nippon Seinenkan concert and first-night crowd experience',
  year_range: '2006',
  claim_ids: [ids.performanceClaim, ids.scheduleClaim],
  research_status: '夏まゆみ’s official site, dated Nov. 1, schedules 36 members at Nippon Seinenkan on Nov. 3 at 18:00 and Nov. 4 at 14:30/18:30. A directly retrieved same-day report, posted Nov. 3 at 23:37 JST, describes first-night completion, a 18:39 actual start, three all-36 opening songs, the removal of two stage pillars, and a named 36-member MC sequence. The reported cause for the delay is speculative and crowd reactions/MC are one attendee’s account. H84 adds one one-date presence slice and one shared topic for each of 36 named members.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the Nov. 1 official schedule distinct from the Nov. 3 report. Preserve planned 18:00 versus one attendee’s 18:39 observation; do not present the suspected venue-check delay as confirmed. Treat the MC and audience response as one attributed attendee report, not an official transcript or fan-wide consensus. Count one shared topic per named member. Do not infer ticket rules, individual purchases, audited attendance, end time, travel feasibility or a player’s attendance. Any later design must allow decline, no-ticket/no-attendance, leaving early, lateness and learning about the event afterward. Research-only.',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.report}`,
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.schedule}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${ids.performanceClaim}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${ids.scheduleClaim}`,
    'docs/research/akb-2006-first-nippon-seinenkan-concert.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds 36 source-backed named-member topics and date-presence slices; no concert ticket or attendance mechanic is implemented.',
}]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => ['full', 'fully_verified'].includes(row.runtime_status)).length;
write(matrixPath, matrix);

console.log(JSON.stringify({
  acceptance: 'H84',
  source_ids: sources.map((row) => row.id),
  claims_added: claims.length,
  group_events_added: 1,
  member_event_candidates_added: candidates.length,
  counted_member_topics_added: candidates.filter((row) => row.member_year_counted).length,
  names: names.length,
  matrix: matrix.counts,
}, null, 2));
