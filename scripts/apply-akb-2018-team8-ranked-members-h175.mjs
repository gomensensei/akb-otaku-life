import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const historyMatrix = read('config/qa/history-interaction-matrix.json');
const before = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length };
const sourceId = 'AKB15-S119';
const claimId = 'AKB15-C127';
const eventId = 'akb-2018-team8-prefecture-result-snapshot';
const topic = 'team8_2018_world_election_nine_ranked_members_and_prefectures';
const ranked = [
  ['小栗有以','東京都',25,31359], ['大西桃香','奈良県',38,26363], ['坂口渚沙','北海道',47,24298],
  ['倉野尾成美','熊本県',49,24228], ['岡部麟','茨城県',58,21798], ['小田えりな','神奈川県',60,21519],
  ['太田奈緒','京都府',62,21416], ['本田仁美','栃木県',82,17656], ['山田菜々美','兵庫県',95,15174],
];

function upsert(rows, row, key, label) {
  const i = rows.findIndex((item) => item[key] === row[key]);
  if (i === -1) rows.push(row);
  else if (JSON.stringify(rows[i]) !== JSON.stringify(row)) rows[i] = row;
  if (rows.filter((item) => item[key] === row[key]).length !== 1) throw new Error(`Duplicate ${label}: ${row[key]}`);
}

const source = sources.find((row) => row.id === sourceId);
if (!source || source.url !== 'https://www.akb48team8.jp/news/list/20180616-882513360443653.php') throw new Error('H175 must reuse the verified official Team 8 result page S119');
source.observed_via = 'Opened the official result page published the same day. It says nine Team 8 members ranked and lists all nine final ranks, vote totals and representative prefectures. The official list is a nine-person result slice, not a full roster of all Team 8 members or all fans. Vote totals are ballot counts, not unique voters, individual fan counts, or player purchases.';

const claim = claims.find((row) => row.id === claimId);
if (!claim) throw new Error('H175 requires existing claim C127');
claim.claim = 'AKB48 Team 8官方2018-06-16同日結果頁列出九名入榜成員的名次、得票及代表都道府縣：小栗有以（東京都）第25位31,359票、大西桃香（奈良県）第38位26,363票、坂口渚沙（北海道）第47位24,298票、倉野尾成美（熊本県）第49位24,228票、岡部麟（茨城県）第58位21,798票、小田えりな（神奈川県）第60位21,519票、太田奈緒（京都府）第62位21,416票、本田仁美（栃木県）第82位17,656票、山田菜々美（兵庫県）第95位15,174票。這是官方列出的九名入榜者，不是完整Team 8名冊；得票是選票數，不是獨立投票人、粉絲數或玩家購買量。';
claim.content_review_status = 'Keep the prefectures as official member-representation labels, not player birthplaces or fan distribution. All nine share one group result topic. Vote totals are not unique-voter counts or purchases.';

const event = events.find((row) => row.id === eventId);
if (!event) throw new Error('H175 requires the existing official Team 8 result snapshot event');
event.member_ids = ranked.map(([name]) => {
  const member = stagedMembers.find((row) => row.name_ja === name);
  if (!member) throw new Error(`H175 unresolved member: ${name}`);
  return member.id;
});
event.member_names_ja = ranked.map(([name]) => name);
event.playability = 'research_only; a player may notice a hometown or nearby representative in results, but never infer the player lives in that prefecture or voted';
event.scope_note = 'The official source names nine Team 8 ranked members with prefecture labels. These nine share one result topic; no omitted member is assigned an unreported rank. Prefectures are group representative labels, not player location or fan-distribution evidence.';

const memberRows = ranked.map(([name, prefecture, rank, votes]) => {
  const member = stagedMembers.find((row) => row.name_ja === name);
  const suffix = member.id.replace('akb-person:', '');
  return {
    id: `akb15-member-h175-team8-election-${suffix}`, generation: null, cohort: 'チーム8',
    member_id: member.id, member_name_ja: name, event_date: '2018-06-16', known_since: '2018-06-16',
    kind: 'official_team8_world_election_rank_and_prefecture', topic_group: topic,
    related_event_id: eventId, source_ids: [sourceId], claim_ids: [claimId],
    verification_status: 'Official same-day Team 8 results list confirms this member’s rank, vote total and prefectural representative label.',
    content_sensitivity: 'public election result and region-representation label; do not infer fan count, purchase or player location',
    member_year_counted: true, research_target_tier: 'One shared Team 8 election-results topic; annual target is non-mandatory.',
    participation_role: `Official result list: ${prefecture} representative; rank ${rank}; ${votes.toLocaleString('en-US')} ballots.`,
    playability: 'research_only; player awareness, voting, attendance and emotional response are unknown',
    date_precision: 'Official result page published 2018-06-16.',
    scope_note: 'Prefecture is the member’s Team 8 representative label, not evidence that the player was born, lives or votes there. Ballots are not unique voter counts.',
  };
});
for (const row of memberRows) upsert(memberEvents, row, 'id', 'member event');

for (const [name] of ranked) {
  const member = stagedMembers.find((row) => row.name_ja === name);
  const presence = {
    valid_from: null, valid_to: null, activity_presence_at: '2018-06-16',
    interval_type: 'date-specific official Team 8 election-ranked-member result; does not establish continuous membership interval',
    source_ids: [sourceId], verification_status: `H175 official result supports ${name} as a Team 8 ranked member on 2018-06-16`,
    scope: 'This source supports a dated 2018 result presence only; it does not fill unreported membership start/end dates.',
  };
  member.membership_intervals_verified = (member.membership_intervals_verified ?? []).filter((x) => !(x.activity_presence_at === '2018-06-16' && (x.source_ids ?? []).includes(sourceId)));
  member.membership_intervals_verified.push(presence);
  member.membership_years_verified = [...new Set([...(member.membership_years_verified ?? []), 2018])].sort((a,b) => a-b);
  member.source_ids = [...new Set([...(member.source_ids ?? []), sourceId])];
  const note = 'H175 official Team 8 result adds a date-specific 2018 ranked-member presence slice; no continuous interval inferred';
  if (!member.verification_status.includes(note)) member.verification_status = `${member.verification_status}; ${note}`;
}

const matrixRow = {
  id: 'H175', subject: '2018世界選拔總選舉Team 8九名入榜者、代表都道府縣及成員年度共享topic', year_range: '2018',
  claim_ids: [claimId], claim_source: `${pack}/claims.json`,
  research_status: 'The official Team 8 result page lists nine ranked members with final rank, ballot total and representative prefecture. The nine names form a documented slice, not the full 47-member roster. Every name receives one shared results topic; ballots are not unique voter or fan counts.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the nine official names, ranks, ballot totals and prefectures exactly as listed. Treat all nine as participants in one shared group-result topic, not nine independent scenes. Do not infer player birthplace, residence, support, ballot purchase, attendance, fan population by prefecture, or results for the other 38 Team 8 members. Create only a date-specific 2018 presence slice; no continuous membership dates. Research-only; runtime/save/replay/frozen 0.11 untouched.',
  evidence: [`${pack}/sources.json#${sourceId}`, `${pack}/claims.json#${claimId}`, `${pack}/events.json#${eventId}`, ...memberRows.map((row) => `${pack}/member-events.json#${row.id}`), 'docs/research/akb-2018-team8-election-results-and-prefectures-h175.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'One sourced group result can be shared by the nine evidenced members; no independent fame or player reaction is implied.',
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
write(`${pack}/member-events.json`, memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', historyMatrix);
console.log(JSON.stringify({ batch: 'H175', before, after: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length }, individualRows: memberRows.length, names: ranked.map((row) => row[0]), matrix: historyMatrix.counts }));
