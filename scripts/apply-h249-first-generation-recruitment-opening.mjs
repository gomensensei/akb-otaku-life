import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimPath = 'data/research/2026-10-25-akb-milestones/claims.json';
const eventPath = 'data/research/2026-10-25-akb-milestones/events.json';
const sources = read(sourcePath);
const claims = read(claimPath);
const events = read(eventPath);
const source = sources.find((row) => row.id === 'AKB15-S01');
const finalAudition = claims.find((row) => row.id === 'AKB15-C01');
if (!source || !finalAudition || finalAudition.event_date !== '2005-10-30') throw new Error('H249 requires the original final-audition count claim and official chronology source.');
const claimId = 'AKB15-C1265';
const eventId = 'akb-2005-first-generation-audition-applications-open';

finalAudition.claim = 'AKB48官方Chronicle記載，2005年10月30日第1期最終甄選有24人合格。這是最終甄選通過數，不提供24人姓名；它與12月7日公開排練首次登台的Team A 20人及12月8日劇場開幕典禮72名出席者（含相關人士與粉絲）屬不同範圍，也不是完整歷史在籍名冊。';
finalAudition.date_precision = 'Exact date shown in the current official retrospective Chronicle; this claim covers final-audition passes only.';
finalAudition.scope = 'Final-audition pass count only; not a named roster, active-stage-member count, or the full historical 1期 denominator.';

if (!source.observed_via.includes('H249')) source.observed_via += ' H249 directly reopened the current 2005 Chronicle section: July says first-generation applications began. This month-level entry does not identify the exact publication day, applicant count, application closing date, applicants, or player exposure.';
source.claims = [...new Set([...(source.claims ?? []), claimId])];
const claim = {
  id: claimId,
  claim: 'AKB48現行官方Chronicle在2005年7月欄記載，第一期成員募集開始受理。年表沒有給出精確日期、應募人數、截止日、具名應募者或玩家何時得知。',
  source_ids: ['AKB15-S01'],
  event_date: '2005-07',
  known_since: null,
  date_precision: 'Month-level from the current official retrospective Chronicle heading; exact application-opening day, announcement and closing date are unknown.',
  verification_status: 'verified_current_official_retrospective_first_generation_application_start_month_only; applicant_count_and_player_exposure_unknown',
  claim_type: 'AKB48_OFFICIAL_CHRONICLE_FIRST_GENERATION_RECRUITMENT_START',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Group recruitment timeline only; no named applicants or fan awareness inferred.',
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
  event_date: '2005-07',
  known_since: null,
  kind: 'first_generation_recruitment_applications_begin',
  source_ids: ['AKB15-S01'],
  claim_ids: [claimId],
  verification_status: 'current_official_retrospective_confirms_month_level_recruitment_start; exact day_and_participants_unknown',
  actual_attendance: 'Not an attended fan event. The chronology marks the beginning of first-generation member applications.',
  playability: 'research_only; no individual applicant or same-month player knowledge is established; not implemented in runtime',
  scope_note: 'Keep this as the month-level start of first-generation applications. The source gives no applicant total, named applicants, exact opening/closing day, public advertising route, or player awareness. Do not merge it with the October final-audition pass count, December rehearsal, or opening ceremony.',
};
const oldEvent = events.find((row) => row.id === eventId);
if (oldEvent) {
  if (oldEvent.claim_ids?.join('|') !== claimId || oldEvent.event_date !== '2005-07') throw new Error(`${eventId} exists with conflicting content.`);
  Object.assign(oldEvent, event);
} else events.push(event);

write(sourcePath, sources);
write(claimPath, claims);
write(eventPath, events);
console.log(JSON.stringify({ batch: 'H249 research-only', source_reused: 'AKB15-S01', original_final_audition_claim_narrowed: true, claims_added: oldClaim ? 0 : 1, group_events_added: oldEvent ? 0 : 1, member_rows_added: 0, member_years_added: 0, separation: 'July recruitment month vs October final-audition count' }, null, 2));
