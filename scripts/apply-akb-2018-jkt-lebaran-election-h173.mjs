import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const historyMatrix = read('config/qa/history-interaction-matrix.json');
const before = { sources: sources.length, claims: claims.length, events: events.length };
const sourceId = 'AKB15-S919';
const claimId = 'AKB15-C920';

function upsert(rows, row, key, label) {
  const i = rows.findIndex((item) => item[key] === row[key]);
  if (i === -1) rows.push(row);
  else if (JSON.stringify(rows[i]) !== JSON.stringify(row)) rows[i] = row;
  if (rows.filter((item) => item[key] === row[key]).length !== 1) throw new Error(`Duplicate ${label}: ${row[key]}`);
}

const source = {
  id: sourceId,
  title: 'AKB48官方：第10回世界選拔總選舉中JKT48不參加的公告',
  url: 'https://www.akb48.co.jp/news/detailpage/19702280',
  published_at: '2018-03-27', publication_date_status: 'Official news page dated 2018-03-27; discusses the June 16 count date and the expected June 13–19 Lebaran dates.',
  retrieved_at: '2026-10-28', source_level: 'A_official_contemporaneous_group_decision_notice',
  observed_via: 'Opened the official notice. It says JKT48 had been granted candidacy eligibility, but management decided not to participate in this election because the June 16 count date overlapped with Lebaran (June 13–19 expected in the notice) and management considered it difficult for all members to decide fairly whether to stand. The notice describes the JKT48 theater and businesses as closed and many people using a week or more off to return to their hometowns. This is an attributed group-management reason and social context, not a statement about every member or fan.',
  content_sensitivity: 'official group participation decision and attributed holiday context; no individual member motive inferred',
  rights_status: 'metadata_and_limited_paraphrase_only; no article text mirrored', claims: [claimId],
};
upsert(sources, source, 'id', 'source');

const claim = {
  id: claimId,
  claim: 'AKB48官方2018-03-27公告確認，JKT48原獲本屆世界選拔總選舉立候補資格，但管理團隊決定今屆不參加。公告解釋，6月16日開票日與印尼Lebaran假期（公告所列預計6月13至19日）重疊，管理方認為難以讓全體成員公平決定是否立候補；公告亦提到劇場及企業休業、多人返鄉度假。這是團體層級的營運決定與公告所述背景，不代表每位成員或粉絲的個別想法、行程或投票資格。',
  source_ids: [sourceId], event_date: '2018-03-27', known_since: '2018-03-27',
  date_precision: 'Official announcement dated 2018-03-27; holiday dates were stated as expected and are preserved as such.',
  verification_status: 'verified_official_contemporaneous_notice_of_group_nonparticipation_and_attributed_calendar_reason',
  claim_type: '2018_WORLD_ELECTION_JKT48_NONPARTICIPATION_LEBARAN_CALENDAR', module: 'REGIONAL_CALENDAR_AND_EVENT_ACCESS',
  sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Attribute the explanation to the official JKT48 management notice. Do not infer private member views, every fan’s holiday plans, or global voting rights from candidacy eligibility.',
};
upsert(claims, claim, 'id', 'claim');

const event = {
  id: 'akb-2018-jkt48-world-election-nonparticipation-lebaran', generation: null,
  group_relation: 'On 2018-03-27, an official notice said JKT48 had originally been granted eligibility to put members forward for the 53rd Single World Senbatsu Election, but the group would not participate this year. The notice attributed the decision to the June 16 count date overlapping with the expected Lebaran holiday window and the difficulty of giving every member a fair decision about candidacy. This is a management-level decision, not an individual member’s stated view.',
  member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
  event_date: '2018-03-27', known_since: '2018-03-27', kind: 'official_jkt48_nonparticipation_due_lebaran_calendar',
  source_ids: [sourceId], claim_ids: [claimId],
  verification_status: 'Official contemporaneous notice; holiday dates remain the notice’s expected range.',
  actual_attendance: 'not_applicable; group eligibility/participation notice, no candidate or player attendance roster inferred',
  playability: 'research_only; local holiday, work schedule, fan exposure and voting eligibility checks are not implemented',
  scope_note: 'Keep member candidacy eligibility distinct from fan voting eligibility. Do not assume all JKT48 members or Indonesian fans share the same opinion, holiday plan, or access route.',
  related_event_ids: ['akb-2018-53rd-world-election-announcement','akb-2018-election-voting-window-and-routes','akb-2018-nagoya-election-ticket-and-school-seat','akb-2018-election-broadcast-schedule','akb-2018-world-election-final-results'],
};
upsert(events, event, 'id', 'event');

const matrixRow = {
  id: 'H173', subject: '2018世界選拔總選舉：JKT48參選資格、Lebaran日期與不同玩家參與條件', year_range: '2018',
  claim_ids: ['AKB15-C122','AKB15-C123','AKB15-C124','AKB15-C125','AKB15-C126','AKB15-C128',claimId,'AKB15-C921'],
  claim_source: `${pack}/claims.json`,
  research_status: 'This research-backed story-design row combines the official election announcement, voting routes, ticket terms, broadcast schedule and later result with the 2018-03-27 JKT48 management notice. JKT48’s member candidacy eligibility was not equivalent to fan voting eligibility; the group cited the June 16/expected Lebaran overlap as its reason not to participate. Individual fan locations, holiday plans, job leave, access and reactions remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'The staged story must follow the real dated sequence, keep member-candidacy and fan-vote eligibility separate, and model channels individually: the Mail App route required a Japanese domestic voice-call SIM; the Teacher Teacher serial route included a Taiwan local-license edition; and the notice recommended Buyee purchase for overseas residents. These routes do not establish availability in every country, fees, successful delivery or completed voting. Options may include follow/read without spending, checking one eligible route, considering event travel and a school/work schedule, watching only if the announced service is available, or not encountering the event. For Japan-based elementary/middle-school applicants, the cited free pass carried no ballot and still had ticketing fees; do not generalize it to overseas applicants. JKT48’s decision remains at management level; never invent individual member motives or fan consensus. Results remain fixed; player funds, interest, exposure and memory may affect only the fictional player’s path. Design draft only; runtime/save/replay/frozen 0.11 untouched.',
  evidence: [
    `${pack}/sources.json#AKB15-S114`, `${pack}/sources.json#AKB15-S115`, `${pack}/sources.json#AKB15-S116`,
    `${pack}/sources.json#AKB15-S117`, `${pack}/sources.json#AKB15-S118`, `${pack}/sources.json#AKB15-S120`,
    `${pack}/sources.json#${sourceId}`, ...['AKB15-C122','AKB15-C123','AKB15-C124','AKB15-C125','AKB15-C126','AKB15-C128',claimId].map((id) => `${pack}/claims.json#${id}`),
    `${pack}/sources.json#AKB15-S920`, `${pack}/claims.json#AKB15-C921`,
    `${pack}/events.json#${event.id}`, 'docs/research/akb-2018-world-election-regional-life-paths-h173.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Original player-lifecycle draft; the H174 official blog copy provides three route-specific overseas/Taiwan/Japan-SIM details, but not a complete international voting-eligibility matrix or verified player access.',
};
upsert(historyMatrix.rows, matrixRow, 'id', 'history matrix row');
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write('config/qa/history-interaction-matrix.json', historyMatrix);
console.log(JSON.stringify({ batch: 'H173', before, after: { sources: sources.length, claims: claims.length, events: events.length }, sourcesAdded: 1, claimsAdded: 1, groupEventsAdded: 1, memberRowsAdded: 0, memberYearsAdded: 0, matrix: historyMatrix.counts }));
