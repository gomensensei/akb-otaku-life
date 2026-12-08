import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const historyMatrix = read('config/qa/history-interaction-matrix.json');

const sourceId = 'AKB15-S903';
const claimId = 'AKB15-C902';
const eventId = 'akb-2017-team8-kimi8-sep23-attendee-reported-show-and-shitao-center';
const topic = 'akb_2017_team8_kimi8_sep23_1130_shared_performance_and_shitao_center';
const existingSizes = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length };

const cast = ['岡部麟','本田仁美','清水麻璃亜','高橋彩音','左伴彩佳','服部有菜','橋本陽菜','平野ひかる','永野芹佳','山田菜々美','濵咲友菜','人見古都音','下尾みう','行天優莉奈','寺田美咲','下青木香鈴'];
const frontAct = '川原美咲';
const allNames = [...cast, frontAct];
const aliases = new Map([['高橋彩音', '髙橋彩音'], ['濱咲友菜', '濵咲友菜']]);
const byName = (name) => {
  const lookup = aliases.get(name) ?? name;
  const matches = stagedMembers.filter((row) => row.name_ja === lookup || row.name_ja === name);
  if (matches.length !== 1) throw new Error(`Expected one canonical staged identity for ${name}; found ${matches.length}`);
  return matches[0];
};
const people = allNames.map((name) => ({ name, person: byName(name) }));

const sourceRow = {
  id: sourceId,
  title: 'MCNP／RENSA：2017-09-23 Team 8「君も8で泣こうじゃないか」11:30場單一觀眾觀演記錄',
  url: 'https://ameblo.jp/ma7360/entry-12313639513.html',
  published_at: '2017-09-24',
  publication_date_status: 'Ameba page is dated 2017-09-24 and identifies the described performance as 2017-09-23 at 11:30.',
  retrieved_at: '2026-10-28',
  source_level: 'C_contemporaneous_first_person_theatre_attendee_report_single_observer',
  observed_via: 'Opened the full attendee report. The author states they attended the 2017-09-23 11:30 AKB48 Theater performance, lists 16 Team 8 performers and 川原美咲 as the front-stage performer/helper, and explicitly describes 下尾みう as the center for that show. The author records their own travel from 伊勢崎, departure before 7:00, a Mobile member lottery result and third entry order, and a seat with restricted lower-stage visibility. This is one self-described attendee account, not an official report, independent cast audit, representative experience or evidence of general lottery odds.',
  content_sensitivity: 'publicly posted theatre review and one attendee’s own access narrative; no private audience identities ingested',
  rights_status: 'metadata_and_limited_paraphrase_only; no photographs, full setlist text or extensive quotation mirrored',
  claims: [claimId],
};

const claimRow = {
  id: claimId,
  claim: '一篇2017-09-24刊出的單一觀眾第一身記錄稱，作者於2017-09-23到場觀看11:30的Team 8「君も8で泣こうじゃないか」公演，列出16名主演成員及前座／協助成員川原美咲，並稱當場Center為下尾みう。作者另記自己由群馬縣伊勢崎清晨出發、搭車前往東京、抽選入場為第三順及坐在第三列左側而受柱位遮擋視線。此來源只證明一名觀演者的個別敘述，不等於官方演後紀錄、全場完整獨立驗證、普遍抽選率、其他場次Center或一般觀眾反應。',
  source_ids: [sourceId],
  event_date: '2017-09-23',
  known_since: '2017-09-24',
  date_precision: 'The first-person report identifies the 11:30 show on 2017-09-23; article publication is 2017-09-24. It provides no independent confirmation of other showtimes or later center rotations.',
  verification_status: 'verified_single_contemporaneous_firsthand_attendee_report_of_one_completed_performance; the claimed lineup and 下尾みう center assignment remain attributed to this one observer, not an official post-event record',
  claim_type: 'TEAM8_KIMI8_ONE_COMPLETED_SHOW_ATTENDEE_CAST_AND_CENTER_REPORT',
  module: 'THEATRE_ATTENDANCE_TRAVEL_LOTTERY_SIGHTLINE_AND_ATTRIBUTED_CENTER_OBSERVATION',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Use only as one attendee’s dated report. Do not infer the author identity, other attendees’ experiences, universal lottery odds, full membership intervals, attendance at other shows, or an official center date for 小田えりな. Player vignettes must remain fictional and conditional.',
};

const groupEventRow = {
  id: eventId,
  generation: null,
  group_relation: 'A single first-person attendee report says the 2017-09-23 11:30 performance took place, names 16 Team 8 performers plus front-stage performer/helper 川原美咲, and identifies 下尾みう as this show’s center. The same report describes one observer’s travel from 伊勢崎, Mobile-member lottery and third entry order, and partial view obstruction from the seat. These details are attributed to this observer only.',
  member_ids: people.map(({ person }) => person.id),
  member_names_ja: allNames,
  scheduled_member_ids: [],
  scheduled_member_names_ja: [],
  event_date: '2017-09-23',
  known_since: '2017-09-24',
  kind: 'team8_kimi8_completed_show_reported_by_one_firsthand_attendee',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'One contemporaneous attendee reports the 11:30 show, a named cast and 下尾みう as center. This is a single-observer account, not an official post-event cast confirmation.',
  actual_attendance: 'The author’s own report says they attended. The report names the lineup and front-act performer; no attendance or access by the player is implied, and no other show or audience member is established.',
  playability: 'research_only; ticket lottery, travel, work/school schedule, physical sightline, and player memory are not implemented',
  scope_note: 'Attribute travel, lottery result, entry order and pillar-obstructed sightline only to this report author. Preserve the actual date as one-show evidence. Keep the announced later center rotation separate from verified actual dates; H165 scheduled cast remains scheduled-only except for the one show and names explicitly reported here.',
  related_event_ids: ['akb-2017-team8-kimi8-september-weekend-scheduled-performances', 'akb-2017-team8-kimi8-opening-cast-announced'],
};

const memberRows = people.map(({ name, person }) => ({
  id: `akb15-member-h166-attendee-${person.id.split(':')[1]}`,
  generation: null,
  cohort: 'チーム8',
  member_id: person.id,
  member_name_ja: name,
  event_date: '2017-09-23',
  known_since: '2017-09-24',
  kind: name === '下尾みう' ? 'single_attendee_reported_public_theatre_center_performance' : name === frontAct ? 'single_attendee_reported_front_act_and_helper_performance' : 'single_attendee_reported_shared_team8_theatre_performance',
  topic_group: topic,
  related_event_id: eventId,
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: name === '下尾みう'
    ? 'One contemporaneous attendee states that she centered this specific performance; the official source confirms only that she had been announced for a later center turn, while the date-specific assignment remains this attendee’s account.'
    : name === frontAct
      ? 'One contemporaneous attendee lists her as the front-stage performer/helper for this show; this is one public activity slice, not a formal membership interval.'
      : 'One contemporaneous attendee includes the member in the named cast for this specific completed show; no other performance or individual highlight inferred.',
  content_sensitivity: 'public stage participation only; no private traits, member-to-player interaction or audience consensus inferred',
  member_year_counted: true,
  research_target_tier: 'one source-traceable shared public performance topic; does not imply the member reaches any annual research-density reference target',
  participation_role: name === '下尾みう' ? 'Named in the reported cast and attributed by the attendee as this performance’s center.' : name === frontAct ? 'Listed by the attendee as the pre-show front-stage performer and helper member.' : 'Named in one reported Team 8 performance cast; shared group topic only.',
  playability: 'research_only; player access, choice, memory and event mechanics are not implemented',
  date_precision: 'A single attendee identifies the performance as 2017-09-23 at 11:30; this row does not represent other shows that day.',
  scope_note: 'Keep this single shared topic distinct from H165 pre-event scheduled-only rows. Attribute exact center assignment and travel/seat details to the one report; do not infer formal start/end dates, continuous membership, audience response or general lottery chances.',
}));

function upsert(rows, row, label) {
  const old = rows.find((item) => item.id === row.id);
  if (old && JSON.stringify(old) !== JSON.stringify(row)) throw new Error(`Refusing to overwrite different ${label} ${row.id}`);
  if (!old) rows.push(row);
}

upsert(sources, sourceRow, 'source');
upsert(claims, claimRow, 'claim');
upsert(events, groupEventRow, 'event');
for (const row of memberRows) upsert(memberEvents, row, 'member event');

const interval = {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2017-09-23',
  interval_type: 'date-specific public performance presence named by one contemporaneous first-person attendee report; no formal accession or continuous membership inferred',
  source_ids: [sourceId],
  verification_status: 'single_contemporaneous_attendee_report_names_this_person_at_one_2017-09-23_performance_only',
  scope: 'This exact-date report supports activity presence on one date only; it does not establish formal membership dates or uninterrupted service.',
};
const updatedPeople = new Set(people.map(({ person }) => person.id));
const updatedStaged = stagedMembers.map((person) => {
  if (!updatedPeople.has(person.id)) return person;
  const prior = person.membership_intervals_verified ?? [];
  const sameDate = prior.filter((row) => row.activity_presence_at === '2017-09-23');
  const merged = { ...interval, source_ids: [...new Set([...interval.source_ids, ...sameDate.flatMap((row) => row.source_ids ?? [])])] };
  return {
    ...person,
    source_ids: [...new Set([...(person.source_ids ?? []), sourceId])],
    membership_years_verified: [...new Set([...(person.membership_years_verified ?? []), 2017])].sort((a, b) => a - b),
    membership_intervals_verified: [...prior.filter((row) => row.activity_presence_at !== '2017-09-23'), merged],
  };
});

const matrixRow = {
  id: 'H166',
  subject: '2017 Team 8「君も8（エイト）で泣こうじゃないか」9月23日11:30場單一觀眾親歷報告與下尾みうCenter記錄',
  year_range: '2017',
  claim_ids: [claimId],
  claim_source: pack + '/claims.json',
  research_status: 'A contemporaneous first-person attendee report dated Sep. 24 says the author attended the Sep. 23 11:30 show, records one named 16-person lineup plus front-act 川原美咲, and describes 下尾みう as center. The report also gives the author’s own early departure from 伊勢崎, mobile-member lottery and seat sightline. This is one observer’s account; it is not an official post-event record or a general audience experience. H165’s planned cast and H164’s official center rotation announcement remain separate evidence layers. No sourced actual Center date for 小田えりな is established here.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Add one shared dated show topic for the 16 members and one front-act participant named by a single contemporaneous attendee; count exact-date presence only, with no continuous membership intervals inferred. Attribute 下尾みう’s Sep. 23 center assignment and travel/lottery/sightline details to this one author. Do not mark the attendee’s personal lottery order as a general odds rule or infer consensus. Keep 小田えりな’s Oct. 29 attendance scheduled-only and leave her actual center date unverified. All content remains research-only; runtime/save/replay/frozen 0.11 untouched.',
  evidence: [
    pack + '/sources.json#' + sourceId,
    pack + '/claims.json#' + claimId,
    pack + '/events.json#' + eventId,
    ...memberRows.map((row) => pack + '/member-events.json#' + row.id),
    'docs/research/akb-2017-team8-center-rotation-media-access-h165.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'One dated attendee narrative supports a sourced player-life research seed connecting geography, early departure, event draw, seat sightline and one actual center observation. It does not implement gameplay or prove another center date.',
};
upsert(historyMatrix.rows, matrixRow, 'history matrix row');
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;

write(pack + '/sources.json', sources);
write(pack + '/claims.json', claims);
write(pack + '/events.json', events);
write(pack + '/member-events.json', memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', updatedStaged);
write('config/qa/history-interaction-matrix.json', historyMatrix);
write('output/r15-h166-apply-summary.json', {
  batch: 'H166', research_only: true, runtime_changed: false,
  sources_added: sources.length - existingSizes.sources,
  claims_added: claims.length - existingSizes.claims,
  group_events_added: events.length - existingSizes.events,
  member_event_rows_added: memberEvents.length - existingSizes.memberEvents,
  actual_cast_names: cast,
  front_act_name: frontAct,
  source_ids: [sourceId], claim_ids: [claimId], group_event_ids: [eventId],
  new_member_year_slices: allNames,
  member_year_denominator: null,
  matrix: historyMatrix.counts,
});
console.log(JSON.stringify({ batch: 'H166', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, actual_reported_names: allNames.length, new_date_presence_rows: allNames.length, matrix: historyMatrix.counts }));
