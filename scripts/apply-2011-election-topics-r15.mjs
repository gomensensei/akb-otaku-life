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

function upsert(rows, row) {
  const index = rows.findIndex((existing) => existing.id === row.id);
  if (index === -1) rows.push(row);
  else rows[index] = { ...rows[index], ...row };
}

const sourceAdditions = [
  {
    id: 'AKB15-S60',
    title: 'AKB48公式：22nd單曲選拔總選舉結果',
    url: 'https://www.akb48.co.jp/news/detail.php?id=4761',
    published_at: '2011-06-10',
    publication_date_status: 'official result notice indexed as 2011-06-10; page body gives the results but the original event date is separately crosschecked',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_results_notice',
    observed_via: 'Official AKB48 result notice lists the final ranking and reported vote totals, including 前田敦子 1st, 大島優子 2nd, 小嶋陽菜 6th, 高橋みなみ 7th, 板野友美 8th, and 峯岸みなみ 15th. Results are public counts, not evidence about any player or member private feelings.',
    content_sensitivity: 'public_election_results_and_member_metadata',
    claims: ['AKB48官方結果頁記錄2011年22nd單曲選拔總選舉多名成員名次及票數。'],
  },
  {
    id: 'AKB15-S61',
    title: 'AKB48公式總選舉歷史：第3回選拔總選舉日期與會場',
    url: 'https://www.akb48.co.jp/sousenkyo/37thsingle/history.html',
    published_at: null,
    publication_date_status: 'current official retrospective archive; original publication date unknown; event date exposed in official search index',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_retrospective_archive_index',
    observed_via: 'Official AKB48 election-history page search listing identifies the 3rd election as 2011-06-09 at 日本武道館 and names the 22nd single election. Direct page extraction was unavailable, so this source is used only for date/venue crosscheck, not newly transcribed full roster.',
    content_sensitivity: 'public_group_event_metadata',
    claims: ['AKB48官方歷屆總選舉索引列第3屆活動日為2011-06-09，會場為日本武道館。'],
  },
  {
    id: 'AKB15-S62',
    title: 'AKB48公式：22nd單曲選拔總選舉概要與投票資格',
    url: 'https://www.akb48.co.jp/news/detailpage/4942',
    published_at: '2011-04-11',
    publication_date_status: 'official notice dated 2011-04-11',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_rule_notice',
    observed_via: 'Official notice states that the 22nd single senbatsu is decided by fan voting; lists 152 eligible candidates as of April 11, 21 selected places (1–12 media selection), six voting-right channels, and the May 24–June 8 voting window before the June 9 count. Overseas eligibility and each player’s account access are not established.',
    content_sensitivity: 'public_election_rules_and_eligibility_channels',
    claims: ['AKB48官方於2011-04-11公布第3回總選舉候選、名額、投票權渠道及截止時間。'],
  },
  {
    id: 'AKB15-S63',
    title: 'AKB48公式：《Everyday、カチューシャ》劇場盤抽選購買與大握手會日程',
    url: 'https://www.akb48.co.jp/news/detailpage/4952',
    published_at: '2011-04-06',
    publication_date_status: 'official notice dated 2011-04-06; schedule notice, not an event completion report',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_product_and_event_schedule_notice',
    observed_via: 'Official notice describes 21st single「Everyday、カチューシャ」theater edition, 2011-05-25 release, ¥1,000 price, one handshake ticket and a random election-poster-style member photo. It schedules the handshake event for July 2, 3 and 10 at 東京ビッグサイト, says AKB48 members from 1–12期 participate across the event, and states that theater-edition purchase applications are lottery-based; it does not give each member’s specific date/session or prove event completion.',
    content_sensitivity: 'public_product_price_purchase_lottery_and_event_schedule',
    claims: ['AKB48官方於2011-04-06公布《Everyday、カチューシャ》劇場盤價格、抽選購買方式、附券及握手會日程。'],
  },
];
sourceAdditions.forEach((row) => upsert(sources, row));

const claimAdditions = [
  {
    id: 'AKB15-C72',
    claim: 'AKB48第3回選拔總選舉於2011-06-09在日本武道館舉行；AKB48官方翌日結果公告列前田敦子第1名、大島優子第2名、小嶋陽菜第6名、高橋みなみ第7名、板野友美第8名、峯岸みなみ第15名及其票數。名次只記官方公布結果，不延伸成各成員或粉絲的私人感受。',
    source_ids: ['AKB15-S60', 'AKB15-S61'],
    event_date: '2011-06-09',
    known_since: '2011-06-10',
    date_precision: 'official retrospective index for event date/venue; official contemporaneous result notice dated the following day',
    verification_status: 'official_contemporaneous_rankings_crosschecked_with_official_retrospective_event_date_index; archive body extraction unavailable',
    scope: 'One shared election-results topic for the six already interval-verified members. Do not duplicate it as a separate topic for each announcement, ballot count, or fan reaction; player voting eligibility, purchase, participation, and event attendance are not inferred.',
  },
  {
    id: 'AKB15-C73',
    claim: 'AKB48官方於2011-04-11公布22nd單曲選拔總選舉概要：當時列候選152人、選出21名（1–12位為媒體選拔）；投票期間為5月24日10時至6月8日15時，列出21st單曲《Everyday、カチューシャ》通常盤投票序號及柱の会、AKB48 Mobile、AKB48 LIVE!! ON DEMAND、SKE48 Mobile、NMB48 Mobile等投票權渠道。海外玩家是否符合資格或能用相關服務，公告未證明。',
    source_ids: ['AKB15-S62'],
    event_date: '2011-04-11',
    known_since: '2011-04-11',
    date_precision: 'dated official eligibility and schedule notice; rules are a 2011 snapshot',
    verification_status: 'verified_official_contemporaneous_election_rule_notice; overseas access not inferred',
    scope: 'This is the rule-announcement stage of the same election cycle, not a second member-year topic. Preserve the distinct regular-edition ballot and do not transfer voting rights to the theater edition.',
  },
  {
    id: 'AKB15-C74',
    claim: 'AKB48官方於2011-04-06公布21st單曲《Everyday、カチューシャ》劇場盤預定5月25日發售、定價1,000円、附一張大握手會參加券及隨機總選海報風生寫真；劇場盤以抽選申購，並預定7月2、3、10日在東京ビッグサイト舉行握手會，公告稱AKB48 1–12期成員將參加，但未在該頁逐人分派日期／部次，也未證明活動最終完成。',
    source_ids: ['AKB15-S63'],
    event_date: '2011-07-02/2011-07-10',
    known_since: '2011-04-06',
    date_precision: 'official schedule announcement; individual member session assignments and completion report not present in this source',
    verification_status: 'verified_official_product_and_group_schedule_notice; do not infer individual session or player attendance',
    scope: 'Separate from election voting rights: this theater edition advertises a handshake ticket, while the contemporaneous election rules name the regular-edition ballot. Treat the lottery as purchase access, not guaranteed participation.',
  },
];
claimAdditions.forEach((row) => upsert(claims, row));

const memberIds = [
  ['前田敦子', 'akb-person:6df6b6046973', 1, 1, '1st', '139,892'],
  ['大島優子', 'akb-person:1cf17106cc30', 2, 2, '2nd', '122,843'],
  ['小嶋陽菜', 'akb-person:d49b6f930135', 1, 6, '6th', '52,920'],
  ['高橋みなみ', 'akb-person:b74d55ad9b06', 1, 7, '7th', '52,790'],
  ['板野友美', 'akb-person:58aae5951bd8', 1, 8, '8th', '50,403'],
  ['峯岸みなみ', 'akb-person:268d09987699', 1, 15, '15th', '26,070'],
];
const topicGroup = '2011_22nd_single_senbatsu_election_results';
const groupEvent = {
  id: 'akb-3rd-senbatsu-election-result-2011-06-09',
  generation: null,
  member_ids: memberIds.map(([, id]) => id),
  member_names_ja: memberIds.map(([name]) => name),
  event_date: '2011-06-09',
  known_since: '2011-06-10',
  kind: '22nd_single_selection_general_election_counting',
  source_ids: ['AKB15-S60', 'AKB15-S61'],
  claim_ids: ['AKB15-C72'],
  verification_status: 'official contemporaneous results and official retrospective date/venue index; archive extraction limitation retained',
  actual_attendance: 'not_assumed',
  playability: 'research_only; no runtime election interaction or player ballot outcome implemented',
  scope_note: 'One shared group election event; results do not imply a player bought a CD, had an eligible ballot, voted for anyone, attended the venue, or shares a universal fan reaction.',
};
upsert(events, groupEvent);

const electionRulesEvent = {
  id: 'akb-22nd-single-election-rules-announced-2011-04-11',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2011-04-11',
  known_since: '2011-04-11',
  kind: 'selection_election_rules_and_voting_window_announcement',
  source_ids: ['AKB15-S62'],
  claim_ids: ['AKB15-C73'],
  verification_status: 'verified_official_contemporaneous_announcement',
  actual_attendance: 'not_applicable',
  playability: 'research_only; no runtime election choice or player voting eligibility implemented',
  scope_note: 'Same 2011 election campaign as the June results event; ballot channels, dates, and eligible overseas access must remain separate, with no implied player purchase or vote.',
};
upsert(events, electionRulesEvent);

const handshakeEvent = {
  id: 'akb-everyday-kachuusha-theater-edition-handshake-schedule-2011-04-06',
  generation: null,
  member_ids: memberIds.map(([, id]) => id),
  member_names_ja: memberIds.map(([name]) => name),
  event_date: '2011-07-02/2011-07-10',
  known_since: '2011-04-06',
  kind: 'theater_edition_handshake_event_schedule',
  source_ids: ['AKB15-S63'],
  claim_ids: ['AKB15-C74'],
  verification_status: 'official_schedule_notice_for_members_1_to_12; individual session assignment and completed event not verified in this source',
  actual_attendance: 'not_assumed',
  playability: 'research_only; no player purchase lottery, ticket, leave, travel, or event attendance implemented',
  scope_note: 'Theater edition price, ticket, purchase lottery, and three Tokyo Big Sight dates are documented. Official notice states AKB48 1–12期 members participate across the event, without per-member dates; no ballot right is attributed to this edition.',
};
upsert(events, handshakeEvent);

const candidateAdditions = memberIds.map(([name, memberId, generation, rank, rankLabel, votes]) => ({
  id: `akb15-member-sousenkyo-2011-${memberId.split(':')[1]}`,
  generation,
  member_id: memberId,
  member_name_ja: name,
  event_date: '2011-06-09',
  known_since: '2011-06-10',
  kind: 'member_final_election_rank_candidate',
  topic_group: topicGroup,
  related_event_id: groupEvent.id,
  source_ids: ['AKB15-S60', 'AKB15-S61'],
  claim_ids: ['AKB15-C72'],
  verification_status: 'official final ranking and vote total; member active interval independently verified',
  content_sensitivity: 'public_election_result_and_member_metadata',
  member_year_counted: true,
  playability: 'research_only; no player purchase, ballot, attendance, or private reaction implemented',
  date_precision: 'event 2011-06-09; results publicly reported 2011-06-10',
  scope_note: `Official result lists ${name} at ${rankLabel} with ${votes} reported votes. This is a single shared 2011 election topic, not proof about an individual player's ballot or a universal fan response.`,
}));
const handshakeCandidates = memberIds.map(([name, memberId, generation]) => ({
  id: `akb15-member-theater-handshake-schedule-2011-${memberId.split(':')[1]}`,
  generation,
  member_id: memberId,
  member_name_ja: name,
  event_date: '2011-07-02/2011-07-10',
  known_since: '2011-04-06',
  kind: 'member_in_cohort_named_for_group_handshake_schedule_candidate',
  topic_group: 'everyday_kachuusha_theater_edition_handshake_schedule_2011',
  related_event_id: handshakeEvent.id,
  source_ids: ['AKB15-S63'],
  claim_ids: ['AKB15-C74'],
  verification_status: 'official notice says AKB48 1–12期 members participate across the scheduled event; individual session and actual completion remain unverified',
  content_sensitivity: 'public_product_price_access_rules_and_member_metadata',
  member_year_counted: true,
  playability: 'research_only; no player purchase lottery, ticket, leave, travel, or event attendance implemented',
  date_precision: 'scheduled for 2011-07-02, 2011-07-03, and 2011-07-10; source does not assign a member to a specific date/session',
  scope_note: `Official notice includes AKB48 1–12期 members in the group-wide schedule; ${name} was active in this verified year. Do not infer exact session, completed performance, a player's purchase, lottery result, or attendance.`,
}));

groupEvent.member_ids.forEach((id) => {
  if (!id) throw new Error('unexpected missing member ID');
});
candidateAdditions.forEach((row) => upsert(memberEvents, row));
handshakeCandidates.forEach((row) => upsert(memberEvents, row));

write(`${base}/sources.json`, sources);
write(`${base}/claims.json`, claims);
write(`${base}/events.json`, events);
write(`${base}/member-events.json`, memberEvents);
console.log(JSON.stringify({
  source_ids: sourceAdditions.map((row) => row.id),
  claim_ids: claimAdditions.map((row) => row.id),
  group_event_ids: [groupEvent.id, electionRulesEvent.id, handshakeEvent.id],
  election_member_candidates: candidateAdditions.map((row) => ({ member: row.member_name_ja, rank: row.scope_note.match(/at (.*?) with/)?.[1] })),
  handshake_schedule_member_candidates: handshakeCandidates.map((row) => row.member_name_ja),
  all_six_share_one_topic_group: new Set(candidateAdditions.map((row) => row.topic_group)).size === 1,
  ranking_only_known_from: '2011-06-10',
}, null, 2));
