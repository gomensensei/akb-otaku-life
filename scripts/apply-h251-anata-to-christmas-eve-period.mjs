import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
};
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const staged = read(paths.staged);

if (sources.length !== 1270 || claims.length !== 1266 || events.length !== 1016 || memberEvents.length !== 3802) {
  throw new Error('H251 source corpus is not at the expected H250 checkpoint.');
}
const source = sources.find((row) => row.id === 'AKB15-S01');
if (!source || source.url !== 'https://www.akb48.co.jp/about/chronicle/') throw new Error('The directly reopened official Chronicle source is missing.');

const claimId = 'AKB15-C1267';
const eventId = 'akb-2005-anata-to-christmas-eve-performance-period-ended';
const topicGroup = '2005_anata_to_christmas_eve_unit_performance_period';
const people = [
  { id: 'akb-person:1a462cc17203', name: '折井あゆみ' },
  { id: 'akb-person:f9f105bde854', name: '星野みちる' },
];
for (const person of people) {
  const record = staged.find((row) => row.id === person.id && row.name_ja === person.name);
  if (!record) throw new Error(`Canonical staged member missing: ${person.name}`);
}

const claim = {
  id: claimId,
  claim: 'AKB48現行官方Chronicle在2005年12月25日條目記載：由折井あゆみ與星野みちる演出的unit曲「あなたとクリスマスイブ」之演出期間於該日結束。這支持兩位成員各一筆2005年度公開活動存在切片；不表示兩人在12月25日當天演出，也沒有提供演出期間起日、每場出演資料或玩家接觸證據。',
  source_ids: ['AKB15-S01'],
  event_date: '2005-12-25',
  known_since: null,
  date_precision: 'Official retrospective uses 2005-12-25 as the performance-period end marker; it is not asserted as either member’s exact performance date. The period start and original publication date are unknown.',
  verification_status: 'verified_current_official_retrospective_named_unit_performance_period_end; individual_performance_dates_period_start_and_player_exposure_unknown',
  claim_type: 'AKB48_OFFICIAL_CHRONICLE_NAMED_UNIT_PERFORMANCE_PERIOD_END',
  module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'One shared unit-performance topic for each of the two named members, with 2005 year-level presence only; no exact per-show appearance or continuous membership inferred.',
};
if (!claims.some((row) => row.id === claimId)) claims.push(claim);
else throw new Error(`${claimId} already exists; inspect for duplicate work before applying.`);

const event = {
  id: eventId,
  generation: 1,
  member_ids: people.map((person) => person.id),
  member_names_ja: people.map((person) => person.name),
  event_date: '2005-12-25',
  known_since: null,
  kind: 'official_retrospective_unit_song_performance_period_end',
  source_ids: ['AKB15-S01'],
  claim_ids: [claimId],
  group_relation: '官方回顧年表以折井あゆみ與星野みちる兩人演出的unit曲「あなたとクリスマスイブ」標記一段演出期間於2005-12-25結束。',
  verification_status: 'Official current retrospective identifies both performers and the period end; it does not provide the period start or exact individual performance dates.',
  actual_attendance: 'This is a retrospective group-performance-period record, not a claim that either member performed on December 25. No venue, per-show cast, audience, ticketing or individual player attendance is established by this entry.',
  playability: 'research_only; the retrospective page publication date and each player’s exposure are unknown; no runtime event or memory behavior is implemented',
  scope_note: 'Keep one shared unit-song topic for each named member. Do not infer an exact performance date, period start, complete cast, formal accession or continuous membership.',
};
if (!events.some((row) => row.id === eventId)) events.push(event);
else throw new Error(`${eventId} already exists; inspect for duplicate work before applying.`);

for (const person of people) {
  const memberRecord = staged.find((row) => row.id === person.id && row.name_ja === person.name);
  const memberEventId = `akb15-member-2005-${person.id.slice(-12)}-anata-to-christmas-eve-period`;
  if (memberEvents.some((row) => row.id === memberEventId || (row.member_id === person.id && row.topic_group === topicGroup))) {
    throw new Error(`Existing member topic found for ${person.name}; inspect before applying.`);
  }
  memberEvents.push({
    id: memberEventId,
    generation: 1,
    cohort: '1期',
    member_id: person.id,
    member_name_ja: person.name,
    event_date: '2005-12-25',
    known_since: null,
    kind: 'named_member_in_official_unit_song_performance_period_retrospective',
    topic_group: topicGroup,
    related_event_id: eventId,
    source_ids: ['AKB15-S01'],
    claim_ids: [claimId],
    verification_status: 'Official retrospective names this member as a performer of the unit song and dates the period end; this supports a 2005 public-activity year slice only, not an appearance on the end date.',
    content_sensitivity: 'public_member_metadata; no private motive, reaction or player relationship inferred',
    member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics',
    playability: 'research_only; no in-year access, player viewing, runtime trigger or memory effect established',
    date_precision: '2005-12-25 is the official chronology’s period-end marker, not this member’s confirmed performance date; only 2005 year-level activity is counted.',
    scope_note: 'Count one shared unit-performance-period topic for this named member in 2005. Do not infer the period start, a particular show, same-day performance, formal joining date, continuous membership or player exposure.',
  });
  memberRecord.source_ids = [...new Set([...(memberRecord.source_ids ?? []), 'AKB15-S01'])];
  memberRecord.membership_years_verified = [...new Set([...(memberRecord.membership_years_verified ?? []), 2005])].sort((a, b) => a - b);
  memberRecord.membership_intervals_verified ??= [];
  memberRecord.membership_intervals_verified.push({
    year_presence_only: 2005,
    interval_type: 'official current retrospective names this member as a performer of an AKB48 unit song whose performance period ended in 2005; year-level presence only',
    source_ids: ['AKB15-S01'],
    verification_status: 'verified_official_retrospective_named_unit_performance_period_year_presence_only; exact_show_date_period_start_and_continuity_not_inferred',
  });
  memberRecord.verification_status = `${memberRecord.verification_status ?? ''}; H251: official Chronicle names this member as a performer of 「あなたとクリスマスイブ」 and records the period end in 2005; year-level presence only, no continuous interval inferred`.replace(/^; /, '');
}

source.claims = [...new Set([...(source.claims ?? []), claimId])];
source.observed_via = `${source.observed_via ?? ''} H251 directly reopened the current official Chronicle on 2026-11-06: the 2005-12-25 entry says the period during which unit song 「あなたとクリスマスイブ」 was performed by Ayumi Orii and Michiru Hoshino was over. This identifies both performers and a period-end marker, not their individual last performance date or every show; the period start and original page publication date remain unknown.`.trim();

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.memberEvents, memberEvents);
write(paths.staged, staged);
console.log(JSON.stringify({ batch: 'H251 research-only', source_reused: 'AKB15-S01', claim_added: claimId, group_event_added: eventId, shared_member_topics_added: people.map((person) => person.name), year_presence_only_added: 2005, exact_performance_day_or_continuity_inferred: false }, null, 2));
