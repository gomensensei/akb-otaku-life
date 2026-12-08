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
if (!source) throw new Error('H248 requires the existing current official Chronicle source.');
const claimId = 'AKB15-C1264';
const eventId = 'akb-2005-theater-location-selected-don-quijote-8f';
if (!source.observed_via.includes('H248')) source.observed_via += ' H248 directly reopened the 2005 section: the current official Chronicle places the decision to establish the AKB48 Theater on the eighth floor of Don Quijote Akihabara in August. This is a month-level site-selection record; it does not date a lease, construction, public announcement or any individual player visit.';
source.claims = [...new Set([...(source.claims ?? []), claimId])];

const claim = {
  id: claimId,
  claim: 'AKB48現行官方Chronicle的2005年8月欄記載，決定把AKB48劇場設於ドン・キホーテ秋葉原店8樓。年表沒有提供決定的精確日、租約／工程日期、當時對外公告時間或玩家到訪記錄。',
  source_ids: ['AKB15-S01'],
  event_date: '2005-08',
  known_since: null,
  date_precision: 'Month-level date from the current retrospective Chronicle heading; exact decision and announcement dates are unknown.',
  verification_status: 'verified_current_official_retrospective_theater_site_decision_month_only; public_notice_and_player_exposure_unknown',
  claim_type: 'AKB48_OFFICIAL_CHRONICLE_THEATER_SITE_DECISION',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Group location fact only. Distinguish the site decision from construction, opening, ticketing and any player visit.',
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
  event_date: '2005-08',
  known_since: null,
  kind: 'theater_site_decided_for_don_quijote_akihabara_eighth_floor',
  source_ids: ['AKB15-S01'],
  claim_ids: [claimId],
  verification_status: 'current_official_retrospective_identifies_month_and_location_only; decision_day_and_public_notice_unknown',
  actual_attendance: 'Not an audience event. The source records a theater-site decision, not a public visit or completed opening.',
  playability: 'research_only; no player visit or same-month public knowledge is established; location scene is a future design reference only',
  scope_note: 'Record the decision to place the theater on the eighth floor of Don Quijote Akihabara in August 2005. Do not infer a precise day, lease, renovation, access route, contemporaneous public announcement, or a player’s shopping/commuting visit. Keep this separate from the December opening and later theater attendance.',
};
const oldEvent = events.find((row) => row.id === eventId);
if (oldEvent) {
  if (oldEvent.claim_ids?.join('|') !== claimId || oldEvent.event_date !== '2005-08') throw new Error(`${eventId} exists with conflicting content.`);
  Object.assign(oldEvent, event);
} else events.push(event);

write(sourcePath, sources);
write(claimPath, claims);
write(eventPath, events);
console.log(JSON.stringify({ batch: 'H248 research-only', source_reused: 'AKB15-S01', claims_added: oldClaim ? 0 : 1, group_events_added: oldEvent ? 0 : 1, member_rows_added: 0, member_years_added: 0, fact: 'theater site selected on Don Quijote Akihabara 8F', date_precision: 'month' }, null, 2));
