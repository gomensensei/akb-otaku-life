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
    id: 'AKB15-S67',
    title: 'AKB48官方：第5回總選舉5月22日初次速報',
    url: 'https://www.akb48.co.jp/news/detail.php?id=10991',
    published_at: '2013-05-22',
    publication_date_status: 'dated official first-bulletin notice; later corrected on 2013-05-27',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_preliminary_results_notice',
    observed_via: 'Official notice publishes the first 1–64 interim ranking at AKB48 Theater on May 22. For the five interval-verified members it lists 大島優子 #3/14,000; 板野友美 #14/7,407; 高橋みなみ #18/6,598; 小嶋陽菜 #20/6,502; 峯岸みなみ #26/4,875. This is an initial bulletin, not the later corrected figures or final result.',
    content_sensitivity: 'public_election_preliminary_results_and_member_metadata',
    claims: ['AKB48官方於2013-05-22公布第5回總選舉首次速報，並列五名已核區間成員當時暫定名次與票數。'],
  },
  {
    id: 'AKB15-S68',
    title: 'AKB48官方：速報重複票修正說明與NMB48 MOBILE投票暫停',
    url: 'https://www.akb48.co.jp/news/detail.php?id=11066',
    published_at: '2013-05-26',
    publication_date_status: 'dated official notice; correction notice states investigation findings and planned later publication',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_vote-system_correction_notice',
    observed_via: 'Official notice says a software issue affected NMB48 MOBILE voting from SoftBank Android/iOS devices. It reports 545 duplicate votes in the preliminary count and 1,129 detected by May 26 at 16:30, says duplicate votes beyond one per phone contract would be invalidated, and notes the affected mobile voting was temporarily suspended while a third-party count correction was prepared. Do not infer a member caused or benefited from the issue.',
    content_sensitivity: 'public_voting_process_correction_and_member_metadata',
    claims: ['AKB48官方於2013-05-26說明速報重複票及NMB48 MOBILE投票問題，並表示將發布修正版；不得推論任何成員造成或操控問題。'],
  },
  {
    id: 'AKB15-S69',
    title: 'AKB48官方：第5回總選舉速報修正版',
    url: 'https://www.akb48.co.jp/news/detailpage/11067',
    published_at: '2013-05-27',
    publication_date_status: 'dated official corrected-results notice; explicitly identifies itself as the corrected 2013-05-22 count',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_corrected_preliminary_results',
    observed_via: 'Official correction states it reflects invalid duplicate votes from NMB48 MOBILE and calls itself the corrected May 22 count. For the five interval-verified members it lists 大島優子 #3/13,993; 板野友美 #14/7,406; 高橋みなみ #18/6,596; 小嶋陽菜 #20/6,495; 峯岸みなみ #26/4,866. Preserve the original May 22 values separately; no reason to infer a changed fan reaction.',
    content_sensitivity: 'public_corrected_preliminary_results_and_member_metadata',
    claims: ['AKB48官方於2013-05-27發布修正版速報，明言修正2013-05-22集計；五名成員修正後名次與票數與初報分開保存。'],
  },
  {
    id: 'AKB15-S70',
    title: 'AKB48官方：第5回選拔總選舉投票結果檔案',
    url: 'https://www.akb48.co.jp/sousenkyo/32ndsingle/result.php',
    published_at: null,
    publication_date_status: 'official archived final-results page; original publication timestamp not displayed on the page',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_election_results_archive',
    observed_via: 'Official results archive lists final standings and vote totals, including 大島優子 #2/136,503; 高橋みなみ #8/68,681; 小嶋陽菜 #9/67,424; 板野友美 #11/63,547; 峯岸みなみ #18/38,985. The result page labels Minegishi as AKB48 研究生 at that event; no private interpretation is added.',
    content_sensitivity: 'public_final_election_results_and_member_metadata',
    claims: ['AKB48官方結果檔案記錄第5回總選舉五名成員的最終名次與票數。'],
  },
  {
    id: 'AKB15-S71',
    title: 'ORICON同期報道：第5回總選舉開票結果與活動日期',
    url: 'https://www.oricon.co.jp/news/2025436/full/',
    published_at: '2013-06-08',
    publication_date_status: 'contemporaneous article timestamp visible on page',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporaneous_national_entertainment_press',
    observed_via: 'ORICON reports the 2013-06-08 final event and the results for all five individually verified members, matching the official archive ranks and totals. Results are public counts and do not evidence any player ballot or private feelings.',
    content_sensitivity: 'public_final_election_results_and_event_date',
    claims: ['ORICON同期報道確認2013-06-08為第5回總選舉開票日，並交叉核對五名已核區間成員最終名次與票數。'],
  },
];
sourceAdditions.forEach((row) => upsert(sources, row));

const claimAdditions = [
  {
    id: 'AKB15-C77',
    claim: 'AKB48官方於2013-05-22公布第5回32nd單曲選拔總選舉首次速報：大島優子第3名14,000票、板野友美第14名7,407票、高橋みなみ第18名6,598票、小嶋陽菜第20名6,502票、峯岸みなみ第26名4,875票。這是後來修正前的速報版本，不能當作最終結果。',
    source_ids: ['AKB15-S67'],
    event_date: '2013-05-22',
    known_since: '2013-05-22',
    date_precision: 'dated official initial bulletin; later corrected five days afterward',
    verification_status: 'verified_official_initial_preliminary_results; do not use as corrected or final results',
    scope: 'One member-year preliminary-results topic shared by the five interval-verified members. Keep the initial and corrected values as separate dated records within one topic; player voting, viewing, and reaction are not inferred.',
  },
  {
    id: 'AKB15-C78',
    claim: 'AKB48官方於2013-05-26說明NMB48 MOBILE在SoftBank智能手機上的投票系統問題，速報集計時發現545張重複票、截至5月26日16:30發現1,129張重複票；官方表示將無效化每手機合約一票以外的重複票並暫停相關投票，後於5月27日發布修正版速報。修正後大島優子第3名13,993票、板野友美第14名7,406票、高橋みなみ第18名6,596票、小嶋陽菜第20名6,495票、峯岸みなみ第26名4,866票。此修正與5月22初報同屬一個年度topic，不推論成員責任或粉絲反應。',
    source_ids: ['AKB15-S68', 'AKB15-S69'],
    event_date: '2013-05-26/2013-05-27',
    known_since: '2013-05-26',
    date_precision: 'dated official system notice followed by corrected bulletin; corrected values publicly known 2013-05-27',
    verification_status: 'verified_official_duplicate_vote_notice_and_corrected_preliminary_results',
    scope: 'The original bulletin and corrected values are separate source records but one preliminary-election topic. Do not imply any member manipulated voting or that every fan used the affected service.',
  },
  {
    id: 'AKB15-C79',
    claim: '第5回AKB48選拔總選舉於2013-06-08開票；AKB48官方結果檔案及ORICON同期報道列大島優子第2名136,503票、高橋みなみ第8名68,681票、小嶋陽菜第9名67,424票、板野友美第11名63,547票、峯岸みなみ第18名38,985票。名次只記公開結果，不推演成員或粉絲的私人感受。',
    source_ids: ['AKB15-S70', 'AKB15-S71'],
    event_date: '2013-06-08',
    known_since: '2013-06-08',
    date_precision: 'official archived results crosschecked with same-day contemporaneous report',
    verification_status: 'verified_official_final_results_and_same_day_event_report',
    scope: 'One shared final-results member-year topic, distinct from the preliminary/corrected bulletin topic. No player ballot, attendance, or universal fan reaction is inferred.',
  },
];
claimAdditions.forEach((row) => upsert(claims, row));

const members = [
  ['大島優子', 'akb-person:1cf17106cc30', 2, 3],
  ['板野友美', 'akb-person:58aae5951bd8', 1, 14],
  ['高橋みなみ', 'akb-person:b74d55ad9b06', 1, 18],
  ['小嶋陽菜', 'akb-person:d49b6f930135', 1, 20],
  ['峯岸みなみ', 'akb-person:268d09987699', 1, 26],
];
const groups = {
  preliminary: '2013_32nd_single_senbatsu_election_flash_results',
  final: '2013_32nd_single_senbatsu_election_final_results',
};
const initialEvent = {
  id: 'akb-5th-senbatsu-first-flash-results-2013-05-22',
  generation: null,
  member_ids: members.map(([, id]) => id),
  member_names_ja: members.map(([name]) => name),
  event_date: '2013-05-22',
  known_since: '2013-05-22',
  kind: '32nd_single_selection_election_initial_flash_results',
  source_ids: ['AKB15-S67'],
  claim_ids: ['AKB15-C77'],
  verification_status: 'official first bulletin; values later corrected on May 27',
  actual_attendance: 'not_assumed',
  playability: 'research_only; no runtime election interaction or player ballot outcome implemented',
  scope_note: 'Initial flash results only. A later official correction to NMB48 MOBILE duplicate votes follows; the two snapshots are preserved separately and counted as one preliminary-results topic.',
};
const correctionEvent = {
  id: 'akb-5th-senbatsu-flash-correction-2013-05-26-27',
  generation: null,
  member_ids: members.map(([, id]) => id),
  member_names_ja: members.map(([name]) => name),
  event_date: '2013-05-26/2013-05-27',
  known_since: '2013-05-26',
  kind: '32nd_single_selection_election_flash_duplicate_vote_correction',
  source_ids: ['AKB15-S68', 'AKB15-S69'],
  claim_ids: ['AKB15-C78'],
  verification_status: 'official system notice and dated corrected bulletin',
  actual_attendance: 'not_assumed',
  playability: 'research_only; no runtime vote or member reaction implemented',
  scope_note: 'The May 26 notice reports duplicated NMB48 MOBILE votes and says correction is underway; the corrected interim figures are published May 27. No member is blamed or presumed to use the affected service.',
};
const finalEvent = {
  id: 'akb-5th-senbatsu-election-final-results-2013-06-08',
  generation: null,
  member_ids: members.map(([, id]) => id),
  member_names_ja: members.map(([name]) => name),
  event_date: '2013-06-08',
  known_since: '2013-06-08',
  kind: '32nd_single_selection_election_final_counting',
  source_ids: ['AKB15-S70', 'AKB15-S71'],
  claim_ids: ['AKB15-C79'],
  verification_status: 'official final results archive crosschecked with same-day press report',
  actual_attendance: 'not_assumed',
  playability: 'research_only; no runtime election interaction or player ballot outcome implemented',
  scope_note: 'Final result is a separate topic from the preliminary/corrected bulletin; public rank and vote total do not imply player voting, attendance, or private feelings.',
};
[initialEvent, correctionEvent, finalEvent].forEach((row) => upsert(events, row));

const initialFigures = [
  ['大島優子', '3rd', '14,000'],
  ['板野友美', '14th', '7,407'],
  ['高橋みなみ', '18th', '6,598'],
  ['小嶋陽菜', '20th', '6,502'],
  ['峯岸みなみ', '26th', '4,875'],
];
const correctedFigures = [
  ['大島優子', '3rd', '13,993'],
  ['板野友美', '14th', '7,406'],
  ['高橋みなみ', '18th', '6,596'],
  ['小嶋陽菜', '20th', '6,495'],
  ['峯岸みなみ', '26th', '4,866'],
];
const finalFigures = [
  ['大島優子', '2nd', '136,503'],
  ['板野友美', '11th', '63,547'],
  ['高橋みなみ', '8th', '68,681'],
  ['小嶋陽菜', '9th', '67,424'],
  ['峯岸みなみ', '18th', '38,985'],
];
const memberMap = new Map(members.map(([name, id, generation]) => [name, { id, generation }]));
function makeRows(figures, { stage, date, knownSince, topic, eventId, sourceIds, claimId, precision }) {
  return figures.map(([name, rank, votes]) => {
    const member = memberMap.get(name);
    return {
      id: `akb15-member-sousenkyo-2013-${stage}-${member.id.split(':')[1]}`,
      generation: member.generation,
      member_id: member.id,
      member_name_ja: name,
      event_date: date,
      known_since: knownSince,
      kind: `member_2013_election_${stage}_rank_candidate`,
      topic_group: topic,
      related_event_id: eventId,
      source_ids: sourceIds,
      claim_ids: [claimId],
      verification_status: 'official public result; member active interval separately verified',
      content_sensitivity: 'public_election_result_and_member_metadata',
      member_year_counted: true,
      playability: 'research_only; no player purchase, ballot, attendance, or private reaction implemented',
      date_precision: precision,
      scope_note: `Official ${stage} list reports ${name} at ${rank} with ${votes} votes. This is one source-traceable public result record; the preliminary and corrected snapshots share one topic group, separate from the final count.`,
    };
  });
}
const candidateRows = [
  ...makeRows(initialFigures, {
    stage: 'initial_flash', date: '2013-05-22', knownSince: '2013-05-22', topic: groups.preliminary,
    eventId: initialEvent.id, sourceIds: ['AKB15-S67'], claimId: 'AKB15-C77', precision: 'first official interim count published 2013-05-22; later corrected',
  }),
  ...makeRows(correctedFigures, {
    stage: 'corrected_flash', date: '2013-05-27', knownSince: '2013-05-27', topic: groups.preliminary,
    eventId: correctionEvent.id, sourceIds: ['AKB15-S68', 'AKB15-S69'], claimId: 'AKB15-C78', precision: 'official corrected interim count published 2013-05-27 for the May 22 snapshot',
  }),
  ...makeRows(finalFigures, {
    stage: 'final_result', date: '2013-06-08', knownSince: '2013-06-08', topic: groups.final,
    eventId: finalEvent.id, sourceIds: ['AKB15-S70', 'AKB15-S71'], claimId: 'AKB15-C79', precision: 'final count published on event day, 2013-06-08',
  }),
];
candidateRows.forEach((row) => upsert(memberEvents, row));

const h20 = historyMatrix.rows.find((row) => row.id === 'H20');
if (!h20) throw new Error('H20 member-year acceptance contract is missing');
h20.claim_ids = [...new Set([...h20.claim_ids, 'AKB15-C77', 'AKB15-C78', 'AKB15-C79'])];
if (!h20.acceptance_contract.includes('2013年第5回')) {
  h20.acceptance_contract += ' 2013年第5回總選舉須分清5月22日首次速報、5月27日重複票修正版與6月8日最終結果；初報及修正版是同一個速報topic，最終結果為另一個topic。不得把速報數字當最終名次，或推論個人使用受影響投票服務。';
}
if (!h20.note.includes('2013五名成員')) {
  h20.note += ' 2013五名成員的速報（初報與修正版合一topic）及最終結果各成一題；同年板野友美既有畢業topic仍獨立計算。';
}

write(`${base}/sources.json`, sources);
write(`${base}/claims.json`, claims);
write(`${base}/events.json`, events);
write(`${base}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', historyMatrix);
console.log(JSON.stringify({
  source_ids: sourceAdditions.map((row) => row.id),
  claim_ids: claimAdditions.map((row) => row.id),
  event_ids: [initialEvent.id, correctionEvent.id, finalEvent.id],
  member_candidate_rows_added: candidateRows.length,
  preliminary_and_correction_share_one_topic: candidateRows.filter((row) => row.topic_group === groups.preliminary).length === 10,
  final_results_topic_rows: candidateRows.filter((row) => row.topic_group === groups.final).length,
}, null, 2));
