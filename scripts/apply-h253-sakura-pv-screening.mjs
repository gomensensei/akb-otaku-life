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
if (claims.some((row) => row.id === 'AKB15-C1271') || events.some((row) => row.id === 'akb-2005-post-performance-sakura-no-hanabiratachi-pv-screening')) {
  if (claims.some((row) => row.id === 'AKB15-C1271') && events.some((row) => row.id === 'akb-2005-post-performance-sakura-no-hanabiratachi-pv-screening') && source?.claims.includes('AKB15-C1271')) {
    console.log('H253 data already applied.');
    process.exit(0);
  }
  throw new Error('H253 data is partially present; inspect before changing it.');
}
if (sources.length !== 1272 || claims.length !== 1270 || events.length !== 1019 || memberEvents.length !== 3804 || !source) {
  throw new Error('H253 expected H252 data checkpoint is missing or changed.');
}

const claim = {
  id: 'AKB15-C1271',
  claim: 'AKB48現行官方Chronicle的2005-12-27條目記載，劇場公演結束後上映「桜のはなびらたち」PV。這是後來年表對團體活動的回顧；未證明當日所有公演均上映、具體場次或出演者、觀眾數、入場條件、PV初版／對外發布日，亦不證個別玩家在場或已看過。',
  source_ids: ['AKB15-S01'],
  event_date: '2005-12-27',
  known_since: null,
  date_precision: 'Exact date as listed in the current official retrospective Chronicle; original notice, screening time, PV publication date, access conditions and player exposure are not established.',
  verification_status: 'verified_current_official_retrospective_entry; contemporaneous_source_and_individual_exposure_unknown',
  claim_type: 'OFFICIAL_RETROSPECTIVE_GROUP_PV_SCREENING',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Group-only screening record. Do not infer a specific show cast, audience, admission rule, PV release date or player attendance.'
};
const event = {
  id: 'akb-2005-post-performance-sakura-no-hanabiratachi-pv-screening',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2005-12-27',
  known_since: null,
  kind: 'official_retrospective_post_performance_pv_screening',
  source_ids: ['AKB15-S01'],
  claim_ids: ['AKB15-C1271'],
  group_relation: '現行官方Chronicle回顧記錄：2005-12-27劇場公演結束後上映「桜のはなびらたち」PV。',
  verification_status: 'Current official retrospective entry surfaced in the official Chronicle index; original 2005 notice, exact show and audience are unknown.',
  actual_attendance: 'No audience, cast or individual viewer is named. Do not infer that any specific person or player attended or watched the screening.',
  playability: 'research_only; no contemporaneous access route or runtime trigger is established or implemented',
  scope_note: 'The old year-specific Chronicle URL currently redirects to the official homepage. Preserve the event only as stated in the current official retrospective index; screening time, admission conditions, PV version/release date and player exposure remain unknown.'
};

if (!source.claims.includes('AKB15-C1271')) source.claims.push('AKB15-C1271');
source.observed_via += ' H253 checked the current official Chronicle search index on 2026-11-06, which surfaced its 2005-12-27 post-performance 「桜のはなびらたち」 PV entry. Opening the old year-specific URL during this check redirected to the official homepage, so this pass adds no contemporaneous 2005 source; the event is retained only as the official retrospective states it, without a show cast, audience or player-access inference.';
claims.push(claim);
events.push(event);
write('sources.json', sources);
write('claims.json', claims);
write('events.json', events);
console.log(JSON.stringify({ batch: 'H253 data applied', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, addedMemberRows: 0 }, null, 2));
