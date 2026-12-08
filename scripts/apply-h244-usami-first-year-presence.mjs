import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimPath = 'data/research/2026-10-25-akb-milestones/claims.json';
const memberEventPath = 'data/research/2026-10-25-akb-milestones/member-events.json';
const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const sources = read(sourcePath);
const claims = read(claimPath);
const memberEvents = read(memberEventPath);
const stagedMembers = read(stagedPath);

const source = sources.find((row) => row.id === 'AKB15-S1209');
const member = stagedMembers.find((row) => row.id === 'akb-person:8087b2744722' && row.name_ja === '宇佐美友紀');
if (!source || !member) throw new Error('Expected official retrospective source and canonical staged member are missing.');

const claimId = 'AKB15-C1260';
const memberEventId = 'akb15-member-2005-usami-official-first-anniversary-retrospective-presence';
const sourceRetrievedToday = source.retrieved_at === '2026-11-06';
if (!sourceRetrievedToday) {
  source.retrieved_at = '2026-11-06';
  source.observed_via += ' Reopened directly on 2026-11-06: the anniversary retrospective says that in the preceding year 20 members, including 宇佐美友紀, stood on the AKB48 Theater stage. Its timestamp is not visible in the retrieved page. This supports a year-level 2005 point-presence only; the sentence does not name the other 19 or certify a complete opening-day cast.';
}
source.claims = [...new Set([...(source.claims ?? []), claimId])];

const existingClaim = claims.find((row) => row.id === claimId);
const claim = {
  id: claimId,
  claim: 'AKB48官方一周年回顧明確把宇佐美友紀列入前一年曾站上AKB48劇場舞台的20人之中。這支持她在2005年的來源限定舞台存在切片；原文沒有列出其餘19人，也不證明完整初日cast、正式加入日、連續在籍期間或玩家到場。',
  source_ids: ['AKB15-S1209'],
  event_date: '2005',
  known_since: null,
  date_precision: 'Year-level retrospective reference: the anniversary post refers to the preceding year, while its original publication timestamp is not visible; no individual exact activity day is asserted.',
  verification_status: 'verified_official_retrospective_named_member_year_presence_only; exact_day_full_cast_membership_boundary_and_player_exposure_unknown',
  claim_type: 'MEMBER_PUBLIC_ACTIVITY_YEAR_PRESENCE',
  module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'One year-level named point-presence record; not a complete cast or continuous membership interval.',
};
if (existingClaim) {
  if (existingClaim.claim !== claim.claim || existingClaim.source_ids.join('|') !== claim.source_ids.join('|')) throw new Error(`${claimId} exists with conflicting content.`);
} else claims.push(claim);

const event = {
  id: memberEventId,
  generation: 1,
  cohort: '1期',
  member_id: member.id,
  member_name_ja: member.name_ja,
  event_date: '2005',
  known_since: null,
  kind: 'official_anniversary_retrospective_named_year_level_theater_stage_presence',
  topic_group: '2005_first_year_theater_stage_presence',
  source_ids: ['AKB15-S1209'],
  claim_ids: [claimId],
  verification_status: 'one source-supported 2005 point-presence topic; retrospective names 宇佐美友紀 among 20 stage performers from the preceding year; exact date, other identities, complete opening cast, accession and continuity are not inferred',
  content_sensitivity: 'public_professional_context',
  member_year_counted: true,
  research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; publication timestamp and player exposure are unknown; no runtime behavior implemented',
  date_precision: 'Year-level only; the source sentence gives no individual exact stage date.',
  scope_note: 'Count one shared first-year theater-stage topic for 宇佐美友紀 in 2005. Do not infer a complete 20-person identity list, formal opening-day cast, joined_at, a continuous interval, or player attendance/knowledge in 2005.',
};
const existingEvent = memberEvents.find((row) => row.id === memberEventId);
if (existingEvent) {
  if (existingEvent.member_id !== event.member_id || existingEvent.claim_ids.join('|') !== event.claim_ids.join('|')) throw new Error(`${memberEventId} exists with conflicting content.`);
} else memberEvents.push(event);

member.source_ids = [...new Set([...(member.source_ids ?? []), 'AKB15-S1209'])];
member.membership_years_verified = [...new Set([...(member.membership_years_verified ?? []), 2005])].sort((a, b) => a - b);
const yearSlice = {
  year_presence_only: 2005,
  interval_type: 'official first-anniversary retrospective names her among members who stood on the theater stage in the preceding year; year-level point presence only',
  source_ids: ['AKB15-S1209'],
  verification_status: 'verified_official_retrospective_year_presence_only; exact activity date, complete opening cast and continuous membership not inferred',
};
member.membership_intervals_verified ??= [];
if (!member.membership_intervals_verified.some((row) => row.year_presence_only === 2005 && row.source_ids?.includes('AKB15-S1209'))) member.membership_intervals_verified.push(yearSlice);

write(sourcePath, sources);
write(claimPath, claims);
write(memberEventPath, memberEvents);
write(stagedPath, stagedMembers);
console.log(JSON.stringify({ batch: 'H244 research-only', source_reused: 'AKB15-S1209', claims_added: existingClaim ? 0 : 1, member_event_rows_added: existingEvent ? 0 : 1, member: '宇佐美友紀', verified_year_presence_added: 2005, exact_day_or_continuity_inferred: false }, null, 2));
