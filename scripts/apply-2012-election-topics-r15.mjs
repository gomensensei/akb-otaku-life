import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${base}/sources.json`);
const claims = read(`${base}/claims.json`);
const events = read(`${base}/events.json`);
const memberEvents = read(`${base}/member-events.json`);
const historyMatrix = read('config/qa/history-interaction-matrix.json');

function upsert(rows, row) {
  const index = rows.findIndex((existing) => existing.id === row.id);
  if (index === -1) rows.push(row);
  else rows[index] = { ...rows[index], ...row };
}

const sourceAdditions = [
  {
    id: 'AKB15-S64',
    title: 'AKB48公式：27th單曲／第4回選拔總選舉歷屆結果索引',
    url: 'https://www.akb48.co.jp/sousenkyo/37thsingle/history.html',
    published_at: null,
    publication_date_status: 'official retrospective election-history index; page currently returns 503 to direct fetch; current indexed text exposes the 2012 results but page publication date is unknown',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_retrospective_history_index_with_direct_fetch_limitation',
    observed_via: 'The official election-history search index labels the fourth election as「ファンが選ぶ64議席」and lists the 2012-06-06 日本武道館 event and final rankings. Direct page extraction returned HTTP 503; rankings and reported totals are crosschecked against contemporaneous ORICON reporting, and the archive limitation remains explicit.',
    content_sensitivity: 'public_election_results_and_member_metadata',
    claims: ['AKB48公式歷屆索引列出2012年第4回總選舉日期、會場及結果；頁面直接取用暫時回傳503，結果另以同期報道交叉核對。'],
  },
  {
    id: 'AKB15-S65',
    title: 'ORICON同期報道：第4回AKB總選舉1–64名開票結果',
    url: 'https://www.oricon.co.jp/news/2012628/full/',
    published_at: '2012-06-06',
    publication_date_status: 'contemporaneous article timestamp visible on page',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporaneous_national_entertainment_press',
    observed_via: 'ORICON reports the 2012-06-06 日本武道館 count and lists the final standings and vote totals, including 大島優子 #1 (108,837), 高橋みなみ #6 (65,480), 小嶋陽菜 #7 (54,483), 板野友美 #8 (50,483), and 峯岸みなみ #14 (26,038). Results are public records, not evidence of private feelings or an individual player ballot.',
    content_sensitivity: 'public_election_results_and_member_metadata',
    claims: ['ORICON同期報道確認2012-06-06開票日期、會場及五名已核在籍成員的名次與票數。'],
  },
  {
    id: 'AKB15-S66',
    title: 'AKB48官方：第4回總選舉概要及前田敦子不參選公告',
    url: 'https://www.akb48.co.jp/news/detail.php?id=1159',
    published_at: '2012-03-25',
    publication_date_status: 'official notice dated 2012-03-25',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_election_notice',
    observed_via: 'The official notice names the event as the AKB48 27th single senbatsu election (also called the fourth election), says 64 seats are selected, and explicitly states 前田敦子 will decline candidacy. It lists voting channels and the May 22–June 5 voting period. It does not give a reason for her decision; none is inferred.',
    content_sensitivity: 'public_election_rules_and_member_metadata',
    claims: ['AKB48官方於2012-03-25公布第4回總選舉概要及投票期，並明確記錄前田敦子辭退立候補；公告沒有說明原因。'],
  },
];
sourceAdditions.forEach((row) => upsert(sources, row));

const claimAdditions = [
  {
    id: 'AKB15-C75',
    claim: '第4回AKB48選拔總選舉於2012-06-06在日本武道館開票。同期ORICON報道及AKB48官方歷屆索引列大島優子第1名（108,837票）、高橋みなみ第6名（65,480票）、小嶋陽菜第7名（54,483票）、板野友美第8名（50,483票）、峯岸みなみ第14名（26,038票）。前田敦子不在候選名單，官方另有辭退公告；不把結果推論為任何人或粉絲的私人反應。',
    source_ids: ['AKB15-S64', 'AKB15-S65', 'AKB15-S66'],
    event_date: '2012-06-06',
    known_since: '2012-06-06',
    date_precision: 'contemporaneous same-day report and official history index; direct official archive extraction currently returns 503',
    verification_status: 'contemporaneous press result list crosschecked with official history index; individual interval independently verified',
    scope: 'One shared election-cycle topic for six interval-verified members. Five have public rank records; Maeda is separately documented as declining candidacy before the event. Do not imply she was a candidate or infer her reason, player votes, attendance, or universal fan response.',
  },
  {
    id: 'AKB15-C76',
    claim: 'AKB48官方2012-03-25總選舉概要列出前田敦子辭退本屆立候補；同一公告預告6月6日在日本武道館開票及64個名額。官方公告沒有交代辭退原因，故只記公開決定本身。',
    source_ids: ['AKB15-S66'],
    event_date: '2012-03-25',
    known_since: '2012-03-25',
    date_precision: 'dated contemporaneous official announcement',
    verification_status: 'verified_official_contemporaneous_announcement; no reason inferred',
    scope: 'This is Maeda’s publicly documented election-cycle status, not a ballot result or evidence about her personal motive. Keep the later group count and graduation events distinct.',
  },
];
claimAdditions.forEach((row) => upsert(claims, row));

const electionMembers = [
  ['大島優子', 'akb-person:1cf17106cc30', 2, 1, '1st', '108,837'],
  ['高橋みなみ', 'akb-person:b74d55ad9b06', 1, 6, '6th', '65,480'],
  ['小嶋陽菜', 'akb-person:d49b6f930135', 1, 7, '7th', '54,483'],
  ['板野友美', 'akb-person:58aae5951bd8', 1, 8, '8th', '50,483'],
  ['峯岸みなみ', 'akb-person:268d09987699', 1, 14, '14th', '26,038'],
];
const topicGroup = '2012_27th_single_senbatsu_election_cycle';
const electionEvent = {
  id: 'akb-4th-senbatsu-election-results-2012-06-06',
  generation: null,
  member_ids: electionMembers.map(([, id]) => id),
  member_names_ja: electionMembers.map(([name]) => name),
  event_date: '2012-06-06',
  known_since: '2012-06-06',
  kind: '27th_single_4th_selection_general_election_counting',
  source_ids: ['AKB15-S64', 'AKB15-S65'],
  claim_ids: ['AKB15-C75'],
  verification_status: 'same-day ORICON report plus official retrospective index; direct official index currently returns 503',
  actual_attendance: 'not_assumed',
  playability: 'research_only; no runtime election interaction or player ballot outcome implemented',
  scope_note: 'One group result event. The five named members were active in the independently verified year; Maeda’s official candidacy decline is recorded as a separate March announcement. No player ballot, purchase, venue attendance, or universal fan reaction is inferred.',
};
upsert(events, electionEvent);

const maedaDeclineEvent = {
  id: 'akb-maeda-declines-4th-election-candidacy-2012-03-25',
  generation: 1,
  member_ids: ['akb-person:6df6b6046973'],
  member_names_ja: ['前田敦子'],
  event_date: '2012-03-25',
  known_since: '2012-03-25',
  kind: 'election_candidacy_decline_public_announcement',
  source_ids: ['AKB15-S66'],
  claim_ids: ['AKB15-C76'],
  verification_status: 'official contemporaneous announcement; stated reason not present and not inferred',
  actual_attendance: 'not_applicable',
  playability: 'research_only; no runtime player election choice implemented',
  scope_note: 'The official notice says Maeda declined to stand as a candidate. It does not state why. Keep this dated announcement distinct from the June results event and her other 2012 career events.',
};
upsert(events, maedaDeclineEvent);

const resultCandidates = electionMembers.map(([name, memberId, generation, rank, rankLabel, votes]) => ({
  id: `akb15-member-sousenkyo-2012-${memberId.split(':')[1]}`,
  generation,
  member_id: memberId,
  member_name_ja: name,
  event_date: '2012-06-06',
  known_since: '2012-06-06',
  kind: 'member_final_election_rank_candidate',
  topic_group: topicGroup,
  related_event_id: electionEvent.id,
  source_ids: ['AKB15-S64', 'AKB15-S65'],
  claim_ids: ['AKB15-C75'],
  verification_status: 'same-day ORICON ranking and vote total crosschecked with official history index; active interval separately verified',
  content_sensitivity: 'public_election_result_and_member_metadata',
  member_year_counted: true,
  playability: 'research_only; no player purchase, ballot, attendance, or private reaction implemented',
  date_precision: 'event and same-day report both dated 2012-06-06',
  scope_note: `ORICON’s same-day list reports ${name} at ${rankLabel} with ${votes} votes. This belongs to one shared 2012 election-cycle topic; it is not evidence about an individual player's ballot or a universal fan response.`,
}));

const maedaDeclineCandidate = {
  id: 'akb15-member-maeda-election-decline-2012',
  generation: 1,
  member_id: 'akb-person:6df6b6046973',
  member_name_ja: '前田敦子',
  event_date: '2012-03-25',
  known_since: '2012-03-25',
  kind: 'member_declined_election_candidacy_candidate',
  topic_group: topicGroup,
  related_event_id: maedaDeclineEvent.id,
  source_ids: ['AKB15-S66'],
  claim_ids: ['AKB15-C76'],
  verification_status: 'official notice names the candidacy decline; reason not stated and not inferred',
  content_sensitivity: 'public_election_status_and_member_metadata',
  member_year_counted: true,
  playability: 'research_only; no player purchase, ballot, attendance, or interpretation of private motive implemented',
  date_precision: 'official notice dated 2012-03-25',
  scope_note: 'The official notice says Maeda declined candidacy. This is her public status in the election cycle, not a result rank; the notice gives no reason for the decision.',
};
resultCandidates.forEach((row) => upsert(memberEvents, row));
upsert(memberEvents, maedaDeclineCandidate);

const h20 = historyMatrix.rows.find((row) => row.id === 'H20');
if (!h20) throw new Error('H20 member-year acceptance contract is missing');
h20.claim_ids = [...new Set([...h20.claim_ids, 'AKB15-C75', 'AKB15-C76'])];
if (!h20.acceptance_contract.includes('2012年第4回')) {
  h20.acceptance_contract += ' 2012年第4回總選舉為六名已核區間成員各記一個年度topic；前田敦子是官方公告的棄權候選，不編造原因，其餘五人名次以同期ORICON報道及官方歷屆索引核對。';
}
if (h20.note.includes('2011年總選結果與握手會預定日程令六人的2011年度各有兩個不同topic，但仍只是research-only。')) {
  h20.note = h20.note.replace(
    '2011年總選結果與握手會預定日程令六人的2011年度各有兩個不同topic，但仍只是research-only。',
    '2011六人的年度各有兩個不同topic；2012六人各有一個總選週期topic，目前來源支持一個總選週期topic；不代表缺漏或待辦。前田敦子為官方棄權公告對象，沒有補寫動機。所有候選仍research-only。',
  );
}

write(`${base}/sources.json`, sources);
write(`${base}/claims.json`, claims);
write(`${base}/events.json`, events);
write(`${base}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', historyMatrix);
console.log(JSON.stringify({
  source_ids: sourceAdditions.map((row) => row.id),
  claim_ids: claimAdditions.map((row) => row.id),
  group_event_ids: [electionEvent.id, maedaDeclineEvent.id],
  result_members: resultCandidates.map((row) => ({ member: row.member_name_ja, rank: row.scope_note.match(/at (.*?) with/)?.[1] })),
  maeda_candidate_status: 'declined; no reason inferred',
  one_shared_2012_cycle_topic: new Set([...resultCandidates, maedaDeclineCandidate].map((row) => row.topic_group)).size === 1,
}, null, 2));
