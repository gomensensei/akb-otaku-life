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
const sourceId = 'AKB15-S920';
const claimId = 'AKB15-C921';
const electionEventId = 'akb-2018-election-voting-window-and-routes';
const source = {
  id: sourceId,
  title: 'AKB48 Official Blog：2018世界選拔總選舉投票權／海外居住者指引',
  url: 'https://ameblo.jp/akihabara48/entry-12371102703.html',
  published_at: '2018-04-25', publication_date_status: 'Official Blog article dated 2018-04-25; lists updated routes and voting period.',
  retrieved_at: '2026-10-28', source_level: 'A_official_contemporaneous_voting_rules_blog_copy',
  observed_via: 'Opened the full AKB48 Official Blog post. It lists ten ballot routes. Route ④ (app-version group Mail) required a Japanese domestic voice-call SIM for phone-number verification; route ⑨ was the “Teacher Teacher” CD serial and included the Taiwan local-license edition; route ⑩ recommended overseas residents use the CD serial purchase via Buyee. The notice says links/routes might later be added or changed and details should be checked with each service. The listed route is evidence of an offered/recommended channel, not successful purchase, delivery, individual eligibility, or access from every country.',
  content_sensitivity: 'official voting rules and channel availability constraints',
  rights_status: 'metadata_and_limited_paraphrase_only; no article text mirrored', claims: [claimId],
};

function upsert(rows, row, key, label) {
  const i = rows.findIndex((item) => item[key] === row[key]);
  if (i === -1) rows.push(row);
  else if (JSON.stringify(rows[i]) !== JSON.stringify(row)) rows[i] = row;
  if (rows.filter((item) => item[key] === row[key]).length !== 1) throw new Error(`Duplicate ${label}: ${row[key]}`);
}
upsert(sources, source, 'id', 'source');

const claim = {
  id: claimId,
  claim: 'AKB48 Official Blog於2018-04-25列出十條第10回世界選拔總選舉投票途徑：④各團Mail App版須以日本國內簽約的語音通話SIM作電話號碼認證；⑨「Teacher Teacher」投票序號途徑包括台灣現地授權盤；⑩則建議海外居住者經Buyee購買CD序號。公告同時說明投票連結可能追加或變更、各服務細節須向服務方確認。因此可知當年曾列出有限的海外／台灣渠道，但不能推論所有國家都有相同資格、付款物流可用或任何玩家完成投票。',
  source_ids: [sourceId], event_date: '2018-04-25', known_since: '2018-04-25',
  date_precision: 'Official blog announcement dated 2018-04-25; routes could later change according to the same notice.',
  verification_status: 'verified_official_contemporaneous_route_list_with_country_specific_notes_and_change_caveat',
  claim_type: '2018_WORLD_ELECTION_CHANNEL_SPECIFIC_OVERSEAS_VOTING_ACCESS', module: 'REGIONAL_ACCESS_AND_BALLOT_ELIGIBILITY',
  sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Preserve this as three route-specific notes, not a complete global access matrix; no order, fees, successful purchase, shipping coverage or individual vote is inferred.',
};
upsert(claims, claim, 'id', 'claim');

const electionEvent = events.find((row) => row.id === electionEventId);
if (!electionEvent) throw new Error('H174 must extend the already sourced election voting-window event');
electionEvent.source_ids = [...new Set([...(electionEvent.source_ids ?? []), sourceId])];
electionEvent.claim_ids = [...new Set([...(electionEvent.claim_ids ?? []), claimId])];
electionEvent.verification_status = 'Official contemporaneous rules: ten voting routes listed, with Japanese SIM requirement, Taiwan local-license inclusion, overseas-resident Buyee recommendation, and a notice that links/details could change.';
electionEvent.playability = 'research_only; each route requires historical date and player-region eligibility checks; offered route does not prove access or successful vote';
electionEvent.scope_note = 'Keep member candidacy separate from fan voting. One listed overseas recommendation and one Taiwan local-license edition do not prove universal global availability; app Mail route required a Japanese domestic voice-call SIM.';

const h173 = historyMatrix.rows.find((row) => row.id === 'H173');
if (h173) {
  h173.claim_ids = [...new Set([...(h173.claim_ids ?? []), claimId])];
  h173.evidence = [...new Set([...(h173.evidence ?? []), `${pack}/sources.json#${sourceId}`, `${pack}/claims.json#${claimId}`])];
  h173.acceptance_contract = 'The staged story must follow the real dated sequence, keep member-candidacy and fan-vote eligibility separate, and model channels individually: the Mail App route required a Japanese domestic voice-call SIM; the Teacher Teacher serial route included a Taiwan local-license edition; and the notice recommended Buyee purchase for overseas residents. These routes do not establish availability in every country, fees, successful delivery or completed voting. Options may include follow/read without spending, checking one eligible route, considering event travel and a school/work schedule, watching only if the announced service is available, or not encountering the event. For Japan-based elementary/middle-school applicants, the cited free pass carried no ballot and still had ticketing fees; do not generalize it to overseas applicants. JKT48’s decision remains at management level; never invent individual member motives or fan consensus. Results remain fixed; player funds, interest, exposure and memory may affect only the fictional player’s path. Design draft only; runtime/save/replay/frozen 0.11 untouched.';
  h173.note = 'Original player-lifecycle draft; the H174 official blog copy provides three route-specific overseas/Taiwan/Japan-SIM details, but not a complete international voting-eligibility matrix or verified player access.';
}

const matrixRow = {
  id: 'H174', subject: '2018總選投票渠道的日本SIM、台灣現地授權盤與海外居住者指引', year_range: '2018',
  claim_ids: [claimId], claim_source: `${pack}/claims.json`,
  research_status: 'A complete official-blog copy of the April 25 rules lists ten ballot routes and specifically notes a Japan-contracted voice-call SIM for the Mail App route, a Taiwan local-license edition in the Teacher Teacher serial route, and a Buyee purchase recommendation for overseas residents. The same notice allows routes/details to change and directs users to each service. This is a partial historical channel map, not universal access.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Display voting channels separately with their dated conditions: Japan voice-call SIM for Mail App; Taiwan local-license disc within the Teacher Teacher serial route; Buyee-recommended CD serial purchase for overseas residents. Do not infer every country can pay, receive delivery, use the platform or complete a vote. Keep voting separate from member candidacy, event attendance, broadcast access and the child ticket with no ballot. No probability or spending-to-result guarantee. Research-only; runtime/save/replay/frozen 0.11 untouched.',
  evidence: [`${pack}/sources.json#${sourceId}`, `${pack}/claims.json#${claimId}`, `${pack}/events.json#${electionEventId}`, 'docs/research/akb-2018-world-election-overseas-vote-routes-h174.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Official rule list gives three country-sensitive route details, but no complete country-by-country eligibility or delivery matrix.',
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
console.log(JSON.stringify({ batch: 'H174', before, after: { sources: sources.length, claims: claims.length, events: events.length }, sourcesAdded: 1, claimsAdded: 1, groupEventsAdded: 0, updatedEvents: 1, memberYearsAdded: 0, matrix: historyMatrix.counts }));
