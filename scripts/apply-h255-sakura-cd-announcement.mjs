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
const claimId = 'AKB15-C1275';
const eventId = 'akb-2006-sakura-no-hanabiratachi-first-single-announcement';

if (claims.some((row) => row.id === claimId) || events.some((row) => row.id === eventId)) {
  if (claims.some((row) => row.id === claimId) && events.some((row) => row.id === eventId) && source?.claims.includes(claimId)) {
    console.log('H255 data already applied.');
    process.exit(0);
  }
  throw new Error('H255 data is partially present; inspect before changing it.');
}
if (sources.length !== 1273 || claims.length !== 1274 || events.length !== 1023 || memberEvents.length !== 3804 || !source) {
  throw new Error('H255 expected H254 checkpoint is missing or changed.');
}

const claim = {
  id: claimId,
  claim: 'AKB48現行官方Chronicle的2006-01-06條目記載，因「ファンの方の強い要望により」，「桜の花びらたち」決定於2月1日作為AKB48第一張單曲發行。此為官方後來年表回顧；本次未取回同期1月6日原始公告，因此這句只按年表字面保存，不推請求人數、成員或營運方的實際反應、個別玩家當時知悉與否。2月1日實際發售與當日發布活動另有同期報道及商品目錄記錄；此處不把「第一張單曲」誤寫成10月DefSTAR主流出道。',
  source_ids: ['AKB15-S01'],
  event_date: '2006-01-06',
  known_since: null,
  date_precision: 'Exact date as listed in the current official retrospective Chronicle; the contemporaneous Jan. 6 notice and the date individual fans could learn of it were not retrieved.',
  verification_status: 'verified_current_official_retrospective_announcement_entry; contemporaneous_notice_and_individual_awareness_unknown',
  claim_type: 'OFFICIAL_RETROSPECTIVE_SINGLE_RELEASE_ANNOUNCEMENT',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Group-only dated announcement entry. Do not infer the number or identity of requesting fans, decision-maker response, original notice route, player awareness, purchase or instant popularity.'
};

const event = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-01-06',
  known_since: null,
  kind: 'official_retrospective_first_single_release_announcement',
  source_ids: ['AKB15-S01'],
  claim_ids: [claimId],
  group_relation: '現行官方Chronicle將2006-01-06列為因粉絲強烈要求，決定於2月1日發行「桜の花びらたち」作為AKB48第一張單曲的日期。',
  verification_status: 'Current official retrospective index entry only; contemporaneous announcement text, request details and individual knowledge time are unknown.',
  actual_attendance: 'Not an attendance event. No requesting fan, audience, member response or individual player is identified.',
  playability: 'research_only; original information route and player exposure are not established or implemented',
  scope_note: 'Keep the Jan. 6 release-decision announcement separate from the verified Feb. 1 CD release and press events. The official retrospective wording does not quantify requests or identify who made the decision. Do not award automatic fan affinity, require a purchase, or infer that all fans heard the announcement.'
};

if (!source.claims.includes(claimId)) source.claims.push(claimId);
source.observed_via += ' H255 checked the current official AKB48 Chronicle search result on 2026-11-06; its 2006 January section lists 1.6 as the decision to release 「桜の花びらたち」 on Feb. 1 as the first single, attributed to strong fan requests. The old year-specific URL was not directly retrievable in this pass, and no contemporaneous Jan. 6 notice was found. This is retained as a dated current retrospective entry; it does not establish request counts, an individual knowledge route or player awareness. The official discography and contemporary ORICON record separately support the Feb. 1 release date.';
claims.push(claim);
events.push(event);
write('sources.json', sources);
write('claims.json', claims);
write('events.json', events);
console.log(JSON.stringify({ batch: 'H255 data applied', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, addedMemberRows: 0 }, null, 2));
