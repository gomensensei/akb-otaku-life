import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
};
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const source = sources.find((row) => row.id === 'AKB15-S01');
if (!source) throw new Error('H247 requires the existing official AKB Chronicle source.');
const claimId = 'AKB15-C1263';
const eventId = 'akb-2005-first-generation-vocal-dance-lessons-start';
if (!source.observed_via.includes('H247')) source.observed_via += ' H247 directly reopened the current official Chronicle and verified its November 2005 entry: vocal and dance lessons began toward the December theater opening. The timeline supplies month-level group context only; it does not identify trainees, dates, attendance, or what players knew at the time.';
source.claims = [...new Set([...(source.claims ?? []), claimId])];

const claim = {
  id: claimId,
  claim: 'AKB48現行官方Chronicle在2005年11月條目記載，劇場預定於12月開幕之前，成員開始聲樂與舞蹈課程。年表沒有列明學員姓名、首堂課日期、每人參加情況或玩家何時得知。',
  source_ids: ['AKB15-S01'],
  event_date: '2005-11',
  known_since: null,
  date_precision: 'Month-level date from the current retrospective Chronicle heading; exact lesson date and participants are not given.',
  verification_status: 'verified_current_official_retrospective_group_training_start_month_only; named_members_and_player_exposure_unknown',
  claim_type: 'AKB48_OFFICIAL_CHRONICLE_PREOPENING_VOCAL_AND_DANCE_LESSONS',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Group-level month-only preparation record. Do not assign the lessons to all audition passers or a named individual.',
};
const oldClaim = claims.find((row) => row.id === claimId);
if (oldClaim) {
  if (oldClaim.claim !== claim.claim || oldClaim.source_ids.join('|') !== 'AKB15-S01') throw new Error(`${claimId} exists with conflicting content.`);
} else claims.push(claim);

const event = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2005-11',
  known_since: null,
  kind: 'first_generation_group_vocal_and_dance_lessons_begin_before_theater_opening',
  source_ids: ['AKB15-S01'],
  claim_ids: [claimId],
  verification_status: 'current_official_retrospective_confirms_month_level_group_training_start; no named participants or exact day',
  actual_attendance: 'Not an audience event. The chronology only says vocal and dance lessons began toward the December theater opening.',
  playability: 'research_only; month-only preparation history with unnamed participants and unknown player exposure; not implemented in runtime',
  scope_note: 'Keep this as a group-only November 2005 preparation point. The source does not name the trainees, state their number or attendance, give a precise first-lesson date, connect later withdrawals to these lessons, or show what any player knew then. Do not turn the month heading into a precise rehearsal calendar.',
};
const oldEvent = events.find((row) => row.id === eventId);
if (oldEvent) {
  if (oldEvent.claim_ids?.join('|') !== claimId || oldEvent.event_date !== '2005-11') throw new Error(`${eventId} exists with conflicting content.`);
  Object.assign(oldEvent, event);
} else events.push(event);

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
console.log(JSON.stringify({ batch: 'H247 research-only', source_reused: 'AKB15-S01', claims_added: oldClaim ? 0 : 1, group_events_added: oldEvent ? 0 : 1, member_rows_added: 0, member_years_added: 0, date_precision: 'month', named_participants: 'unknown' }, null, 2));
