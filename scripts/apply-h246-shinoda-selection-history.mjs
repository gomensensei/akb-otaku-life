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
  stagedMembers: 'data/research/2026-10-25-member-chronology/staged-members.json',
};
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const stagedMembers = read(paths.stagedMembers);

const source = sources.find((row) => row.id === 'AKB15-S01');
const person = stagedMembers.find((row) => row.id === 'akb-person:fa184c895afe' && row.name_ja === '篠田麻里子');
const groupEvent = events.find((row) => row.id === 'akb-shinoda-team-a-selection');
if (!source || !person || !groupEvent) throw new Error('H246 requires the existing official Chronicle source, canonical 1.5期 identity, and selection event.');
if (person.cohort !== '1.5期' || !person.membership_years_verified?.includes(2006)) throw new Error('H246 must remain on the shared 1.5期 identity/year path.');

const claimId = 'AKB15-C1262';
const eventId = 'akb15-member-h246-shinoda-20060122-cafe-to-team-a-selection';
const observedNote = ' H246 directly reopened the 2006 section: the official Chronicle lists on 2006-01-22 that 48 CAFE staff member 篠田麻里子 was selected as a Team A member, learned the dances in four days, and brought the member count to 21. This is a current retrospective entry, not a formal contract start date or proof of an individual player seeing the news that day.';
if (!source.observed_via.includes('H246 directly reopened')) source.observed_via += observedNote;
source.claims = [...new Set([...(source.claims ?? []), claimId])];

const claim = {
  id: claimId,
  claim: 'AKB48現行官方Chronicle的2006-01-22條目記載，48 CAFE職員篠田麻里子獲選為Team A成員，並在四天內學會舞蹈；同條目稱AKB48成員數增至21人。這是官方後來年表所列的選出事件日期，不等同合約生效／正式加入日，也不證明玩家在當日已知悉。',
  source_ids: ['AKB15-S01'],
  event_date: '2006-01-22',
  known_since: null,
  date_precision: 'Exact day displayed in the current official retrospective Chronicle; original notice time, formal membership effective date, and player exposure are unknown.',
  verification_status: 'verified_current_official_retrospective_named_team_a_selection_and_four_day_dance_preparation; formal_membership_boundary_and_player_exposure_unknown',
  claim_type: 'AKB48_OFFICIAL_CHRONICLE_NAMED_MEMBER_SELECTION_EVENT',
  module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'One dated public career topic for the existing 1.5期 identity; do not infer a formal contract date, same-day public disclosure, or individual fan encounter.',
};
const existingClaim = claims.find((row) => row.id === claimId);
if (existingClaim) {
  if (existingClaim.claim !== claim.claim || existingClaim.source_ids.join('|') !== claim.source_ids.join('|')) throw new Error(`${claimId} exists with conflicting content.`);
} else claims.push(claim);

groupEvent.member_ids = [...new Set([...(groupEvent.member_ids ?? []), person.id])];
groupEvent.member_names_ja = [...new Set([...(groupEvent.member_names_ja ?? []), person.name_ja])];
groupEvent.claim_ids = [...new Set([...(groupEvent.claim_ids ?? []), claimId])];
groupEvent.source_ids = [...new Set([...(groupEvent.source_ids ?? []), 'AKB15-S01'])];
groupEvent.verification_status = 'verified_current_official_retrospective_selection_date_and_four_day_dance_preparation; canonical identity crosswalk is 1.5期; no formal contract date inferred';
groupEvent.scope_note = 'The current official Chronicle dates the selection to 2006-01-22 and says she learned the dance in four days. Keep this as one named career topic on 篠田麻里子’s existing 1.5期 path. Do not infer the formal contract/effective date, the original announcement time, any fan-vote cause, or that a player personally encountered the café worker or saw the announcement that day.';

const memberEvent = {
  id: eventId,
  generation: 1.5,
  cohort: '1.5期',
  member_id: person.id,
  member_name_ja: person.name_ja,
  event_date: '2006-01-22',
  known_since: null,
  kind: 'official_retrospective_cafe_staff_member_join_selection_and_four_day_dance_preparation',
  topic_group: '2006_shinoda_cafe_staff_to_team_a_selection',
  related_event_id: 'akb-shinoda-team-a-selection',
  source_ids: ['AKB15-S01'],
  claim_ids: [claimId],
  verification_status: 'official_current_chronicle_named_selection_entry; one dated topic on the existing 1.5期 path; contract boundary and contemporaneous player exposure unknown',
  content_sensitivity: 'public_professional_context; no private motive or reaction inferred',
  member_year_counted: true,
  research_target_tier: 'historical_kami8_priority_8_topics',
  playability: 'research_only; original announcement timing and player exposure are unknown; no runtime behavior implemented',
  date_precision: 'Exact selection-event date as displayed in the current official retrospective Chronicle.',
  scope_note: 'The source says 篠田麻里子 was a 48 CAFE staff member selected for Team A and learned the dances in four days. Count one public career topic in 2006 on her 1.5期 identity. Do not treat this as a formal contract start date, attribute the selection to a fan vote, or assume the player was a café patron or knew the news on 2006-01-22.',
};
const existingMemberEvent = memberEvents.find((row) => row.id === eventId);
if (existingMemberEvent) {
  if (existingMemberEvent.member_id !== memberEvent.member_id || existingMemberEvent.claim_ids.join('|') !== claimId) throw new Error(`${eventId} exists with conflicting content.`);
  Object.assign(existingMemberEvent, memberEvent);
} else memberEvents.push(memberEvent);

person.source_ids = [...new Set([...(person.source_ids ?? []), 'AKB15-S01'])];

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.memberEvents, memberEvents);
write(paths.stagedMembers, stagedMembers);
console.log(JSON.stringify({ batch: 'H246 research-only', source_reused: 'AKB15-S01', claims_added: existingClaim ? 0 : 1, existing_group_event_updated: groupEvent.id, member_event_rows_added: existingMemberEvent ? 0 : 1, identity: person.name_ja, cohort_path: '1.5期', counted_topic_added: true, new_member_year_added: false, formal_join_date_inferred: false }, null, 2));
