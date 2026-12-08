import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const base = 'data/research/2026-10-25-akb-milestones';
const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const staged = read(stagedPath);
const member = staged.find((row) => row.name_ja === '篠田麻里子' && row.cohort === '1.5期');
if (!member) throw new Error('Expected unified 1.5期 member record for 篠田麻里子');

const presence = [
  {
    activity_presence_at: '2006-08-30',
    valid_from: null,
    valid_to: null,
    interval_type: 'date-specific public AKB48 selection announcement presence; not a continuous membership interval',
    source_ids: ['AKB15-S308'],
    scope: 'AKB48 official Chronicle names 篠田麻里子 among the announced Team A selections for「会いたかった」. Original Chronicle publication date is unknown; do not infer prior or later continuous activity from this one dated entry.',
  },
  {
    activity_presence_at: '2006-10-25',
    valid_from: null,
    valid_to: null,
    interval_type: 'date-specific public interview and completed AKB48 stage presence; no continuous membership interval inferred',
    source_ids: ['AKB15-S312', 'AKB15-S319'],
    scope: 'A dated interview and the contemporaneously reported completed DoCoMo×AKB48 stage both name her on this date. These remain two distinct topics but one active-calendar-year presence slice.',
  },
  {
    activity_presence_at: '2007-04-17',
    valid_from: null,
    valid_to: null,
    interval_type: 'date-specific completed AKB48 handshake-event presence; no continuous membership interval inferred',
    source_ids: ['AKB15-S320'],
    scope: 'A contemporaneous report names her in a completed April 17 session. No admission, ticket allocation, purchase, or player attendance is inferred.',
  },
  {
    activity_presence_at: '2007-12-31',
    valid_from: null,
    valid_to: null,
    interval_type: 'date-specific public AKB48 interview presence; no continuous membership interval inferred',
    source_ids: ['AKB15-S323'],
    scope: 'A dated contemporaneous article identifies her as one of three AKB48 member representatives and records an interview. Its publication date is known; the interview capture date is not.',
  },
];
member.membership_years_verified = [2006, 2007];
member.membership_intervals_verified = presence;
member.verification_status = 'verified date-specific AKB48 public activity in 2006 and 2007; formal accession and uninterrupted membership intervals remain unknown';
member.next_action = 'Verify formal 1.5期 accession and separation dates independently; retain the four date-bounded activity records and do not interpolate between them.';
write(stagedPath, staged);

const memberEventPath = `${base}/member-events.json`;
const events = read(memberEventPath);
const countedIds = [
  'akb15-member-2006-篠田麻里子-named_team_a_first_major_label_selection',
  'akb15-member-2006-篠田麻里子-named_contemporary_media_interview',
  'akb15-member-2006-篠田麻里子-completed_docomo_akiba_square_stage',
  'akb15-member-keibetsu-april-2007-篠田麻里子',
];
for (const id of countedIds) {
  const row = events.find((event) => event.id === id);
  if (!row) throw new Error(`Missing dated member topic ${id}`);
  row.member_year_counted = true;
  row.research_target_tier = 'historical_kami8_priority_8_topics';
  row.playability = 'research_only; historical fact not integrated into runtime';
  row.content_sensitivity = 'public_member_work_metadata; no private motive or member-to-player contact inferred';
}
const selection = events.find((row) => row.id === countedIds[0]);
Object.assign(selection, {
  verification_status: 'verified_official_retrospective_named_selection_record; event date is explicit but first-publication date is unknown',
  scope_note: 'Counts one 2006 public-selection topic for the named member. The source is a later official Chronicle with an unknown original publication date; it does not establish what a player knew on 2006-08-30 or prove continuous activity.',
});
const interview = events.find((row) => row.id === countedIds[1]);
Object.assign(interview, {
  verification_status: 'verified_contemporaneous_named_public_interview_on_2006-10-25',
  known_since: '2006-10-25',
  scope_note: 'Counts one public interview topic and one date-specific 2006 activity slice. Her interview remarks are attributed statements, not evidence of private personality or universal team experience.',
});
const docomo = events.find((row) => row.id === countedIds[2]);
Object.assign(docomo, {
  verification_status: 'verified_contemporaneous_named_presence_at_completed_2006-10-25_AKB48_stage',
  scope_note: 'The report names her among the 17 participants in the completed stage and describes three songs, CD sales and handshake interaction. Counts one shared 2006 stage topic; reported crowd size is not independent attendance data and no player attendance is inferred.',
});
const handshake = events.find((row) => row.id === countedIds[3]);
Object.assign(handshake, {
  verification_status: 'verified_contemporary_named_presence_at_completed_2007-04-17_handshake_session',
  scope_note: 'Counts one named completed-event topic on 2007-04-17. Later sessions in the same report were only scheduled; do not infer guaranteed admission, player purchase, ticket allocation, or player attendance.',
});
const yearEnd = events.find((row) => row.id === 'akb15-member-2007-yearend-interview-篠田麻里子');
if (!yearEnd) throw new Error('Missing dated year-end interview topic');
yearEnd.research_target_tier = 'historical_kami8_priority_8_topics';
yearEnd.scope_note = 'Counts one shared year-end interview topic. The article identifies her as an AKB48 member representative and is dated 2007-12-31; interview capture date and continuous membership interval remain unknown. Player reading and memory are fictional, conditional encounters.';

for (const row of events) {
  if (row.member_name_ja !== '篠田麻里子') continue;
  if (row.id !== countedIds[0] && row.id !== countedIds[1] && row.id !== countedIds[2] && row.id !== countedIds[3] && row.id !== yearEnd.id) {
    row.research_target_tier = 'historical_kami8_priority_8_topics';
  }
}
write(memberEventPath, events);

const tiersPath = `${base}/member-priority-tiers.json`;
const tiers = read(tiersPath);
tiers.topic_target_rules.generation_1_to_7.applies_to = 'AKB48 numbered 1期 through 7期 and the retained 1.5期 member-path label; project historical_kami8 tier overrides this five-topic target.';
tiers.topic_target_rules.reference_semantics = 'The numeric tiers are non-mandatory planning references, not individual highlight quotas or automatic follow-up tasks. Accept sparse records unless a concrete reliable source lead exists; evidenced participants may share one group topic.';
tiers.topic_target_rules.target_is_mandatory = false;
tiers.topic_target_rules.requires_forced_follow_up = false;
tiers.owner_target_update.generation_1_to_7 = 'Use five distinct sourced public topics as a planning reference for verified active member-years of numbered 1期–7期 and the retained 1.5期 label; do not force individual moments or mark below-reference years pending.';
tiers.owner_target_update.historical_kami8 = 'Use eight distinct sourced public topics as a planning reference, not a requirement to find individual highlights for every person-year.';
tiers.owner_target_update.scope = 'Non-mandatory reference lines only; apply identical evidence rules across all intake paths. Do not infer continuity or invent facts; shared group topics require sourced member participation.';
write(tiersPath, tiers);

console.log(JSON.stringify({
  member: member.name_ja,
  cohort: member.cohort,
  verified_years: member.membership_years_verified,
  date_specific_presence_slices: presence.map((row) => row.activity_presence_at),
  newly_counted_topics: countedIds,
  still_uncounted_candidates: events.filter((row) => row.member_name_ja === '篠田麻里子' && row.member_year_counted !== true).map((row) => row.id),
}, null, 2));
