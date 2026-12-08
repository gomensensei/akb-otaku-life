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
if (!source) throw new Error('H250 requires the existing current official Chronicle source.');
const claimId = 'AKB15-C1266';
const eventId = 'akb-2005-hot-fantasy-odaiba-two-mini-live-appearances';
if (!source.observed_via.includes('H250')) source.observed_via += ' H250 directly reopened the 2005 December section: the official chronology lists AKB48 on 2005-12-17 with a mini live at the Densha Otoko Booth within HOT☆FANTASY ODAIBA and another mini live at the first-floor special stage. It gives no named performers, set list, times, admission rules, audience count or individual viewer evidence.';
source.claims = [...new Set([...(source.claims ?? []), claimId])];

const claim = {
  id: claimId,
  claim: 'AKB48現行官方Chronicle記載，2005年12月17日AKB48在HOT☆FANTASY ODAIBA的「電車男」展區內舉行迷你Live，亦在一樓特設舞台演出迷你Live。年表沒有列具名出演者、歌單、兩場時間、入場方法、觀眾數或個別玩家到場證據。',
  source_ids: ['AKB15-S01'],
  event_date: '2005-12-17',
  known_since: null,
  date_precision: 'Exact event date as listed in the current official retrospective Chronicle; individual performance times are unknown.',
  verification_status: 'verified_current_official_retrospective_group_two_mini_live_appearances; performer_roster_access_rules_and_attendance_unknown',
  claim_type: 'AKB48_OFFICIAL_CHRONICLE_EARLY_EXTERNAL_MINI_LIVE',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Group-only event listing. Do not infer named members, set list, ticketing, attendance or what any individual fan saw.',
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
  event_date: '2005-12-17',
  known_since: null,
  kind: 'two_mini_live_appearances_at_hot_fantasy_odaiba',
  venue: 'HOT☆FANTASY ODAIBA: 電車男展區及一樓特設舞台',
  source_ids: ['AKB15-S01'],
  claim_ids: [claimId],
  verification_status: 'current_official_retrospective_lists_two_group_mini_live_appearances; individual performers and access details unknown',
  actual_attendance: 'The chronology does not report audience numbers or a specific fan’s attendance.',
  playability: 'research_only; no roster, set list, schedule, admission path or viewer exposure established; not implemented in runtime',
  scope_note: 'The official chronology places one mini live inside the Densha Otoko Booth at HOT☆FANTASY ODAIBA and another at the first-floor special stage on 2005-12-17. Treat as a group-only outing. Do not infer a member list, song sequence, exact show times, ticket rules, audience size, broadcast, or an individual player’s travel/attendance.',
};
const oldEvent = events.find((row) => row.id === eventId);
if (oldEvent) {
  if (oldEvent.claim_ids?.join('|') !== claimId || oldEvent.event_date !== '2005-12-17') throw new Error(`${eventId} exists with conflicting content.`);
  Object.assign(oldEvent, event);
} else events.push(event);

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
console.log(JSON.stringify({ batch: 'H250 research-only', source_reused: 'AKB15-S01', claims_added: oldClaim ? 0 : 1, group_events_added: oldEvent ? 0 : 1, member_rows_added: 0, member_years_added: 0, topic: 'two mini-live appearances at HOT☆FANTASY ODAIBA' }, null, 2));
