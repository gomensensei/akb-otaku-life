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
const source = sources.find((row) => row.id === 'AKB15-S01');
const claimId = 'AKB15-C1276';
const eventId = 'akb-2006-local-fan-vote-used-for-stage-arrangement';
const event = events.find((row) => row.id === eventId);

if (claims.some((row) => row.id === claimId)) {
  if (source?.claims.includes(claimId) && event?.claim_ids.includes(claimId)) {
    console.log('H256 data already applied.');
    process.exit(0);
  }
  throw new Error('H256 data is partially present; inspect before changing it.');
}
if (sources.length !== 1273 || claims.length !== 1275 || events.length !== 1024 || memberEvents.length !== 3804 || !source || !event) {
  throw new Error('H256 expected H255 checkpoint is missing or changed.');
}

const claim = {
  id: claimId,
  claim: 'AKB48現行官方Chronicle的2006年1月欄將1月25日列為「AKB48人気投票」開始，並說投票持續至2月底，結果供4月起的新公演構成參考。同期官方Blog於2006-03-29追述「1月末からのファン投票」，明言截至2月底的結果參考於4月15日Team A新公演的unit編成及立ち位置；同文另回應此投票沒有改變A／K隊伍編成。精確1月25日起始日來自現行回顧年表，原始投票公告、規則、票數、個人效果與玩家是否得知均未知；不等同2009年後的單曲選拔總選舉。',
  source_ids: ['AKB15-S01', 'AKB15-S547'],
  event_date: '2006-01-25/2006-02',
  known_since: null,
  date_precision: 'Current official Chronicle specifies Jan. 25 through the end of February; the contemporaneous March 29 official blog independently describes a late-January vote and its use for the Apr. 15 stage. The original ballot notice is not located.',
  verification_status: 'official_retrospective_start_and_end_crosschecked_with_contemporary_official_followup; ballot_rules_totals_and_player_access_unknown',
  claim_type: 'EARLY_THEATER_POPULARITY_VOTE_PERIOD_AND_USE',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Group-level theater poll and later stage-arrangement reference only. Do not infer team formation, individual vote totals, causal member rankings, ballot eligibility, vote limits or player participation.'
};

if (!source.claims.includes(claimId)) source.claims.push(claimId);
source.observed_via += ' H256 checked the current official Chronicle search result on 2026-11-06; its January 2006 section lists a popularity vote beginning Jan. 25 and says it ran through February, with results used as a reference for April performances. The old year-specific page was not directly retrievable. Cross-reference the directly accessed contemporary official Blog S547 (2006-03-29), which says voting began in late January, the through-February results were referenced for the Apr. 15 Team A stage units and positions, and the poll did not change A/K team composition. Do not apply the Apr. 8 support-card/one-vote rules from a later poll to this one.';
if (!event.source_ids.includes('AKB15-S01')) event.source_ids.push('AKB15-S01');
if (!event.claim_ids.includes(claimId)) event.claim_ids.push(claimId);
event.verification_status = 'Current official Chronicle gives Jan. 25 through end-February; contemporary 2006-03-29 official blog confirms late-January poll and use of its results as reference for Apr. 15 Team A units/positions. Poll mechanics, results and individual effects remain unknown.';
event.scope_note = 'Keep this theater poll distinct from the later 2009 single-selection election and from the separate Apr. 8 popularity-vote box. The March 29 official blog says the Jan./Feb. result was a reference for April 15 unit arrangement and positions, not A/K team formation. Do not borrow Apr. 8 ticket-linked supporter-card eligibility or one-vote rules backward; no original ballot rules, totals, named impact or player participation are established.';

claims.push(claim);
write('sources.json', sources);
write('claims.json', claims);
write('events.json', events);
console.log(JSON.stringify({ batch: 'H256 data applied', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, newGroupEvents: 0, addedMemberRows: 0 }, null, 2));
