import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const unique = (rows) => [...new Map(rows.map((row) => [JSON.stringify(row), row])).values()];

const sources = [
  {
    id: 'AKB15-S386',
    title: 'AKB48公式：歷代選拔總選舉結果資料庫（第1回／第2回）',
    url: 'https://www.akb48.co.jp/sousenkyo_45th/history.php',
    published_at: null,
    publication_date_status: 'Current official retrospective archive; original publication date unknown. Direct fetch returned HTTP 503; official search index exposes the dated event and result lists.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_retrospective_archive_index_limited_fetch',
    observed_via: 'The official AKB48 election-history search listing identifies the 2009 first election as 2009-07-08 at 赤坂BLITZ and the 2010 second election as 2010-06-09 at JCB HALL. The indexed 2010 list names the first 40 results and labels ranks 1–12 as media selection. Direct page fetch returned HTTP 503, so use contemporaneous reports for result details and retain the extraction limitation.',
    content_sensitivity: 'public_group_event_history; no private reaction inference',
    claims: ['AKB15-C375', 'AKB15-C376'],
  },
  {
    id: 'AKB15-S387',
    title: '日刊スポーツ：第1回AKB48選抜総選挙の開票結果（2009-07-08）',
    url: 'https://www.nikkansports.com/entertainment/news/f-et-tp0-20090708-515854.html',
    published_at: '2009-07-08T20:59:00+09:00',
    publication_date_status: 'Contemporaneous news report timestamp shown by the article.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_news_report',
    observed_via: 'Read the contemporaneous report. It describes the 2009-07-08 count event, the 15-day voting period, and the top rankings. It identifies 前田敦子 1st, 大島優子 2nd, 篠田麻里子 3rd, 渡辺麻友 4th, 高橋みなみ 5th, 小嶋陽菜 6th, 板野友美 7th, 佐藤亜美菜 8th, and 柏木由紀 9th. It also distinguishes top-12 media selection, 21 main-song members, and ranks 22–30 for a coupling song; these rules are reported as the 2009 format and are not carried into later elections without evidence.',
    content_sensitivity: 'public_election_results_and_rules; paraphrase only',
    claims: ['AKB15-C375'],
  },
  {
    id: 'AKB15-S388',
    title: 'AKB48公式：2010年選拔總選舉結果公告',
    url: 'https://org.akb48.co.jp/news/detailpage/5543',
    published_at: '2010-06-09',
    publication_date_status: 'Official result notice dated 2010-06-09 in the official archive/search listing; direct fetch returned HTTP 503.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_results_notice_limited_fetch',
    observed_via: 'The official result notice indexed for 2010-06-09 lists the second-election rankings and vote totals, including 大島優子 31,448, 前田敦子 30,851, 篠田麻里子 23,139, 板野友美 20,513, 渡辺麻友 20,088, 高橋みなみ 17,787, 小嶋陽菜 16,231 and 柏木由紀 15,466. Direct fetch returned HTTP 503; rankings and the close top-two result are independently confirmed by the accessible same-day ORICON report.',
    content_sensitivity: 'public_election_results_and_member_metadata',
    claims: ['AKB15-C376'],
  },
  {
    id: 'AKB15-S389',
    title: 'ORICON NEWS：第2回選拔總選舉結果與即時報道',
    url: 'https://www.oricon.co.jp/news/77055/full/',
    published_at: '2010-06-09T21:00:00+09:00',
    publication_date_status: 'Contemporaneous report published 2010-06-09 21:00 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_news_report',
    observed_via: 'Read the contemporaneous report. It says the count event took place at JCB HALL on June 9, describes the reversal between 前田敦子 and 大島優子 as an upset in the reporter’s framing, gives the top results and a 597-vote gap, and reports that the count was shown at 29 cinemas. It says voting used serial-number cards enclosed with the 16th single ポニーテールとシュシュ from May 25 through the day before the count. The report does not establish that every region received the same coverage, that every player could buy/submit a ballot, or that all fans shared its framing.',
    content_sensitivity: 'public_election_results_and_media_framing; paraphrase only',
    claims: ['AKB15-C376'],
  },
];

const claims = [
  {
    id: 'AKB15-C375',
    claim: 'AKB48官方歷屆選拔總選舉索引列第1回活動於2009-07-08在赤坂BLITZ舉行；同期日刊體育報道公布名次，前田敦子第1、大島優子第2、篠田麻里子第3、渡辺麻友第4、高橋みなみ第5、小嶋陽菜第6、板野友美第7、佐藤亜美菜第8、柏木由紀第9。該同期報道把上位12位描述為媒體選拔、21人參與主打曲、22至30位演唱c/w曲；只按2009規則記錄，不推成往後每屆皆相同。',
    source_ids: ['AKB15-S386', 'AKB15-S387'],
    event_date: '2009-07-08',
    known_since: '2009-07-08',
    date_precision: 'official retrospective index gives date/venue; contemporaneous report timestamped 2009-07-08 20:59 JST records results',
    verification_status: 'official_event_index_crosschecked_with_contemporaneous_named_results_report; direct official archive fetch unavailable',
    scope: 'One shared election-results topic. The named rank is an outcome, not evidence that a player voted, purchased a CD, attended, or agreed with any member’s position. Candidate identities are linked only where the source names them and active AKB48 affiliation at the event is supported.',
  },
  {
    id: 'AKB15-C376',
    claim: 'AKB48官方歷屆索引列第2回選拔總選舉於2010-06-09在JCB HALL舉行；官方結果公告及同期ORICON報道確認大島優子以31,448票第1、前田敦子以30,851票第2，差597票，並列篠田麻里子第3、板野友美第4、渡辺麻友第5、高橋みなみ第6、小嶋陽菜第7、柏木由紀第8。ORICON稱結果活動在29間電影院同步放映，並記載投票權序號卡來自5月25日起發售的16th單曲《ポニーテールとシュシュ》；這些是該年度報道所述規則，不代表所有玩家可購買、投票或收到同等地區報道。',
    source_ids: ['AKB15-S386', 'AKB15-S388', 'AKB15-S389'],
    event_date: '2010-06-09',
    known_since: '2010-06-09',
    date_precision: 'official dated result notice and contemporaneous report on the event date; ORICON published at 21:00 JST',
    verification_status: 'official_result_notice_crosschecked_with_contemporaneous_report; direct official notice fetch unavailable',
    scope: 'The 597-vote difference and ORICON’s “upset” framing are source-attributed. Do not turn them into a universal fan reaction or infer a private relationship between members. Treat the election outcome as one 2010 member-year topic, not separate countable topics for速報, 中間, 開票 and media reactions.',
  },
];

const stagedPath = `${chronology}/staged-members.json`;
const staged = read(stagedPath);
const discoveriesPath = `${milestones}/member-discoveries.json`;
const discoveries = read(discoveriesPath);
const personRows = [...staged, ...discoveries];
const tiers = read(`${milestones}/member-priority-tiers.json`).historical_kami8.member_names_ja;
const candidateSpecs = [
  { year: 2009, rank: 1, name: '前田敦子', member_id: 'akb-person:6df6b6046973', result: '1st', source_ids: ['AKB15-S386', 'AKB15-S387'] },
  { year: 2009, rank: 2, name: '大島優子', member_id: 'akb-person:1cf17106cc30', result: '2nd', source_ids: ['AKB15-S386', 'AKB15-S387'] },
  { year: 2009, rank: 3, name: '篠田麻里子', member_id: 'akb-person:fa184c895afe', result: '3rd', source_ids: ['AKB15-S386', 'AKB15-S387'] },
  { year: 2009, rank: 4, name: '渡辺麻友', member_id: 'akb-candidate:g3-watanabe-mayu', result: '4th', source_ids: ['AKB15-S386', 'AKB15-S387'] },
  { year: 2009, rank: 5, name: '高橋みなみ', member_id: 'akb-person:b74d55ad9b06', result: '5th', source_ids: ['AKB15-S386', 'AKB15-S387'] },
  { year: 2009, rank: 6, name: '小嶋陽菜', member_id: 'akb-person:d49b6f930135', result: '6th', source_ids: ['AKB15-S386', 'AKB15-S387'] },
  { year: 2009, rank: 7, name: '板野友美', member_id: 'akb-person:58aae5951bd8', result: '7th', source_ids: ['AKB15-S386', 'AKB15-S387'] },
  { year: 2009, rank: 8, name: '佐藤亜美菜', member_id: 'akb-person:4be98a066377', result: '8th', source_ids: ['AKB15-S386', 'AKB15-S387'] },
  { year: 2009, rank: 9, name: '柏木由紀', member_id: 'akb-person:d05fc2cc24fd', result: '9th', source_ids: ['AKB15-S386', 'AKB15-S387'] },
  { year: 2010, rank: 1, name: '大島優子', member_id: 'akb-person:1cf17106cc30', result: '1st', votes: '31,448', source_ids: ['AKB15-S386', 'AKB15-S388', 'AKB15-S389'] },
  { year: 2010, rank: 2, name: '前田敦子', member_id: 'akb-person:6df6b6046973', result: '2nd', votes: '30,851', source_ids: ['AKB15-S386', 'AKB15-S388', 'AKB15-S389'] },
  { year: 2010, rank: 3, name: '篠田麻里子', member_id: 'akb-person:fa184c895afe', result: '3rd', votes: '23,139', source_ids: ['AKB15-S386', 'AKB15-S388', 'AKB15-S389'] },
  { year: 2010, rank: 4, name: '板野友美', member_id: 'akb-person:58aae5951bd8', result: '4th', votes: '20,513', source_ids: ['AKB15-S386', 'AKB15-S388', 'AKB15-S389'] },
  { year: 2010, rank: 5, name: '渡辺麻友', member_id: 'akb-candidate:g3-watanabe-mayu', result: '5th', votes: '20,088', source_ids: ['AKB15-S386', 'AKB15-S388', 'AKB15-S389'] },
  { year: 2010, rank: 6, name: '高橋みなみ', member_id: 'akb-person:b74d55ad9b06', result: '6th', votes: '17,787', source_ids: ['AKB15-S386', 'AKB15-S388', 'AKB15-S389'] },
  { year: 2010, rank: 7, name: '小嶋陽菜', member_id: 'akb-person:d49b6f930135', result: '7th', votes: '16,231', source_ids: ['AKB15-S386', 'AKB15-S388', 'AKB15-S389'] },
  { year: 2010, rank: 8, name: '柏木由紀', member_id: 'akb-person:d05fc2cc24fd', result: '8th', votes: '15,466', source_ids: ['AKB15-S386', 'AKB15-S388', 'AKB15-S389'] },
];

const candidates = candidateSpecs.map((spec) => {
  const member = personRows.find((row) => row.id === spec.member_id);
  if (!member || member.name_ja !== spec.name) throw new Error(`Unresolved canonical member ${spec.name} (${spec.member_id})`);
  const generation = Number(String(member.cohort).match(/^(\d+(?:\.\d+)?)期$/)?.[1]);
  if (!Number.isFinite(generation)) throw new Error(`Unknown numeric cohort for ${spec.name}: ${member.cohort}`);
  const eventId = `akb-${spec.year}-senbatsu-election-results`;
  const topicGroup = `akb_${spec.year}_senbatsu_election_final_results`;
  const sources = [...spec.source_ids];
  const slice = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: `${spec.year === 2009 ? '2009-07-08' : '2010-06-09'}`,
    interval_type: 'date-specific public election result names this person as an active AKB48 member with team affiliation; confirms presence on event date only, not formal accession or a continuous membership interval',
    source_ids: sources,
    verification_status: 'verified_contemporaneous_named_election_result_and_team_affiliation; no continuous membership interval inferred',
  };
  member.source_ids = [...new Set([...(member.source_ids ?? []), ...sources])];
  member.membership_years_verified = [...new Set([...(member.membership_years_verified ?? []), spec.year])].sort((a, b) => a - b);
  member.membership_intervals_verified = unique([...(member.membership_intervals_verified ?? []), slice]);
  member.verification_status = `${member.verification_status}; contemporaneous named election result verifies date-specific active AKB48 member presence in ${spec.year}; no additional interval inferred`;
  const path = member.cohort_memberships?.find((row) => row.cohort_label === member.cohort);
  if (path) {
    path.source_ids = [...new Set([...(path.source_ids ?? []), ...sources])];
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), spec.year])].sort((a, b) => a - b);
    path.membership_intervals_verified = unique([...(path.membership_intervals_verified ?? []), slice]);
    path.verification_status = [...new Set([...(Array.isArray(path.verification_status) ? path.verification_status : [path.verification_status]), `contemporaneous election result verifies ${spec.year} date-specific activity only; no continuous interval inferred`])];
  }
  const tier = tiers.includes(spec.name) ? 'historical_kami8_8_topics' : (generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generation_2_topics');
  const voteText = spec.votes ? `, ${spec.votes} reported votes` : '';
  return {
    id: `akb15-member-sousenkyo-${spec.year}-${spec.member_id.split(':')[1]}`,
    generation,
    cohort: member.cohort,
    member_id: spec.member_id,
    member_name_ja: spec.name,
    event_date: spec.year === 2009 ? '2009-07-08' : '2010-06-09',
    announcement_date: null,
    known_since: spec.year === 2009 ? '2009-07-08' : '2010-06-09',
    kind: 'member_final_election_rank_candidate',
    topic_group: topicGroup,
    related_event_id: eventId,
    related_event_ids: [eventId],
    source_ids: sources,
    claim_ids: [spec.year === 2009 ? 'AKB15-C375' : 'AKB15-C376'],
    verification_status: 'contemporaneous result identifies member, team and final rank; active interval is date-specific only where not otherwise established',
    content_sensitivity: 'public_election_result_and_member_metadata',
    member_year_counted: true,
    research_target_tier: tier,
    playability: 'research_only; no player purchase, ballot eligibility, attendance, information access or private reaction implemented',
    date_precision: spec.year === 2009 ? 'event and result report dated 2009-07-08' : 'event 2010-06-09; official result notice and ORICON report dated the same day',
    scope_note: `The sourced result lists ${spec.name} at ${spec.result}${voteText}. This is one shared election topic for this member-year; do not infer the player's vote, spend, member contact, or a universal fan response.`,
  };
});

const eventSpecs = [
  {
    id: 'akb-2009-senbatsu-election-results', year: 2009, date: '2009-07-08', venue: '赤坂BLITZ', claim: 'AKB15-C375', source_ids: ['AKB15-S386', 'AKB15-S387'],
    names: candidateSpecs.filter((row) => row.year === 2009),
    framing: 'The contemporaneous report presents the rank allocation and different song positions; it does not establish universal public attention or any player’s participation.',
  },
  {
    id: 'akb-2010-senbatsu-election-results', year: 2010, date: '2010-06-09', venue: 'JCB HALL', claim: 'AKB15-C376', source_ids: ['AKB15-S386', 'AKB15-S388', 'AKB15-S389'],
    names: candidateSpecs.filter((row) => row.year === 2010),
    framing: 'ORICON described the reversal as an upset and reported 29 cinema simulcasts; preserve that as a source’s framing and do not assume uniform local access.',
  },
].map((spec) => ({
  id: spec.id,
  generation: null,
  member_ids: spec.names.map((row) => row.member_id),
  member_names_ja: spec.names.map((row) => row.name),
  event_date: spec.date,
  known_since: spec.date,
  kind: `${spec.year}_senbatsu_election_final_results`,
  source_ids: spec.source_ids,
  claim_ids: [spec.claim],
  verification_status: 'dated official retrospective event index crosschecked with contemporaneous result reporting; direct official page fetch limitations retained',
  actual_attendance: 'not_assumed',
  playability: 'research_only; the player may learn through a locally available channel, attend/watch only if access is separately modelled, defer, skip, or hear about it later',
  scope_note: `${spec.year} election result at ${spec.venue}; ${spec.framing} Results and any voting channel are year-specific. No player purchase, ballot, attendance, region-wide media availability or private member response is inferred.`,
}));

const sourcePath = `${milestones}/sources.json`;
const claimPath = `${milestones}/claims.json`;
const eventPath = `${milestones}/events.json`;
const memberEventPath = `${milestones}/member-events.json`;
write(sourcePath, upsert(read(sourcePath), sources));
write(claimPath, upsert(read(claimPath), claims));
write(eventPath, upsert(read(eventPath), eventSpecs));
write(memberEventPath, upsert(read(memberEventPath), candidates));
write(stagedPath, staged);
write(discoveriesPath, discoveries);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixRow = {
  id: 'H49',
  subject: '第1回／第2回選拔總選舉：順位變化、早期成員切片與玩家接觸差異',
  year_range: '2009–2010',
  claim_ids: ['AKB15-C375', 'AKB15-C376'],
  research_status: '2009 contemporaneous results report and 2010 official result notice/ORICON report verify dates, named top ranks, event details and selected access mechanics; official historic page direct-fetch limitation retained.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '將第1回與第2回分作年度事件，附來源日期與當年具名結果；同一成員同一屆只算一個年度topic，速報／中間／開票或媒體標題不重複灌數。為當年名次來源直接點名並顯示Team身份的成員建立日期限定活動切片，不能推加入日或連續在籍。篠田麻里子仍走1.5期路徑，渡辺麻友及柏木由紀沿既有canonical ID／3期履歷保存；不得複製成另外的成員表。玩法應可按地區可得媒體、上課／輪班／家庭責任、收入與玩家當年是否已入坑，選擇追速報、等結果、討論、略過或稍後回看；購買CD、投票、收看影院直播及普遍情緒均須另有可用性條件，不能由結果倒推。2010的597票差及「大波亂」只歸因同期ORICON；全部research-only，未接runtime、browser、存檔replay。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json',
    'data/research/2026-10-25-akb-milestones/claims.json',
    'data/research/2026-10-25-akb-milestones/events.json',
    'data/research/2026-10-25-akb-milestones/member-events.json',
    'data/research/2026-10-25-member-chronology/staged-members.json',
    'docs/research/akb-2009-2010-senbatsu-elections.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research coverage objective only: do not create vote-spend guarantees, member affection, national consensus, or unverified local broadcasts. The historical_kami8 tier remains a project-defined research group rather than an official fixed category.',
};
const existing = matrix.rows.findIndex((row) => row.id === 'H49');
if (existing < 0) matrix.rows.push(matrixRow); else matrix.rows[existing] = matrixRow;
matrix.counts.checks = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
write(matrixPath, matrix);

console.log(JSON.stringify({ sources_added: sources.length, claims_added: claims.length, group_events_added: eventSpecs.length, member_candidates_added: candidates.length, member_year_slices_added: unique(candidateSpecs.map((row) => `${row.member_id}@${row.year}`)).length, matrix_checks: matrix.counts.checks }, null, 2));
