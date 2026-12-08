import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (name) => JSON.parse(readFileSync(resolve(root, `${base}/${name}`), 'utf8'));
const write = (name, value) => writeFileSync(resolve(root, `${base}/${name}`), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read('sources.json');
const claims = read('claims.json');
const events = read('events.json');
const memberEvents = read('member-events.json');
const chronicle = sources.find((row) => row.id === 'AKB15-S01');
const claimId = 'AKB15-C1277';
const eventId = 'akb-2006-team-a-2nd-stage-recording-cast';
const event = events.find((row) => row.id === eventId);

if (claims.some((row) => row.id === claimId)) {
  if (chronicle?.claims.includes(claimId) && event?.claim_ids.includes(claimId)) {
    console.log('H257 data already applied.');
    process.exit(0);
  }
  throw new Error('H257 data is partially present; inspect before changing it.');
}
if (sources.length !== 1273 || claims.length !== 1276 || events.length !== 1024 || memberEvents.length !== 3804 || !chronicle || !event) {
  throw new Error('H257 expected H256 checkpoint is missing or changed.');
}

const claim = {
  id: claimId,
  claim: 'AKB48現行官方Chronicle將2006-04-15列為Team A 2nd Stage「会いたかった」初日；官方收錄公演頁列其演出期間為4月15日至8月11日，並列20名錄音收錄成員。同期官方Blog於3月28日預告A新公演初日為4月15日，3月29日再指兩隊初日均為18:00單場、沒有13:00場。這核實劇場開演日期及官方事前排程，但20名錄音cast不等於4月15日實際出演名單；票價、申請／抽選、入場名額與個別觀眾仍未知。',
  source_ids: ['AKB15-S01', 'AKB15-S309', 'AKB15-S546', 'AKB15-S547'],
  event_date: '2006-04-15',
  known_since: '2006-03-29',
  date_precision: 'The opening date appears in the current official retrospective and the official stage archive; contemporaneous official blogs scheduled it on Mar. 28 and specify a single 18:00 first show on Mar. 29. Actual opening-night cast and attendance are not established.',
  verification_status: 'opening_date_retrospectively_confirmed_and_contemporaneously_scheduled; recording_cast_not_opening_night_attendance; ticketing_unknown',
  claim_type: 'OFFICIAL_TEAM_A_STAGE_OPENING_AND_ADVANCE_SCHEDULE',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Do not treat 20 recording credits as the opening-night lineup. Preserve the one-show 18:00 schedule; admission rules, price, winner list and player access are not established.'
};

if (!chronicle.claims.includes(claimId)) chronicle.claims.push(claimId);
chronicle.observed_via += ' H257 checked the current official Chronicle search result on 2026-11-06; its April 2006 section lists Apr. 15 as the first day of Team A 2nd Stage 「会いたかった」. The old year-specific URL was not directly retrievable. Cross-checks are the official stage-recording archive’s Apr. 15–Aug. 11 period and 20 recording credits, the Mar. 28 official blog schedule and the Mar. 29 official notice specifying 18:00 and a single opening-day performance. None establishes the full opening-night cast, admission procedure, price, audience or player attendance.';
if (!event.source_ids.includes('AKB15-S01')) event.source_ids.push('AKB15-S01');
for (const id of ['AKB15-S546', 'AKB15-S547']) if (!event.source_ids.includes(id)) event.source_ids.push(id);
if (!event.claim_ids.includes(claimId)) event.claim_ids.push(claimId);
event.group_relation = 'Team A 2nd Stage「会いたかった」於2006-04-15初日；同期官方Blog預告該日18:00單場，官方收錄頁列演出期間至8月11日。';
event.verification_status = 'Current official Chronicle records Apr. 15 as first day; official archive gives Apr. 15–Aug. 11 and 20 recording credits; Mar. 29 notice scheduled one 18:00 opening performance. Opening-night cast and attendance remain unknown.';
event.actual_attendance = 'No opening-night audience count or full actual cast is established. The 20 names belong to the official recording credit list, not a per-performance attendance roster.';
event.scope_note = 'Keep the Mar. 28/29 planned opening schedule separate from retrospective confirmation that the stage opened Apr. 15. The official notice says one performance at 18:00 with no 13:00 show; ticketing, price, lottery, entry cap and individual attendance are not established. The 20 recording credits are not proof all 20 appeared on opening night.';

claims.push(claim);
write('sources.json', sources);
write('claims.json', claims);
write('events.json', events);
console.log(JSON.stringify({ batch: 'H257 data applied', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, newGroupEvents: 0, addedMemberRows: 0 }, null, 2));
