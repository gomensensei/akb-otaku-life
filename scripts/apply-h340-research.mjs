import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`, memberEvents: `${corpus}/member-events.json`,
  coverage: `${chronology}/member-year-coverage.json`, roster: `${chronology}/member-roster-register.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const data = Object.fromEntries(Object.entries(files).filter(([key]) => key !== 'validator').map(([key, file]) => [key, read(file)]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };

assert(data.sources.length === 1419 && data.claims.length === 1425 && data.events.length === 1090 && data.memberEvents.length === 4062, 'H340 corpus baseline changed; reconcile before applying.');
assert(data.coverage.counts.unique_member_identity_records === 421 && data.coverage.counts.known_verified_member_year_records === 991 && data.coverage.counts.verified_member_year_denominator === null && data.roster.counts.member_date_evidence_facts === 2607, 'H340 chronology baseline changed.');
assert(data.matrix.counts.rows === 327 && data.matrix.counts.checks === 326 && data.matrix.counts.gap === 310 && data.summary.latest_research_batch === 'H339' && data.summary.research_validation_passed === 343 && data.summary.research_validation_failed === 0, 'H340 requires the passed H339 baseline.');

const ids = {
  sources: ['AKB15-S1421', 'AKB15-S1422', 'AKB15-S1423', 'AKB15-S1424', 'AKB15-S1425'],
  claims: ['AKB15-C1426', 'AKB15-C1427', 'AKB15-C1428', 'AKB15-C1429'],
  event: 'akb-2010-beginner-saitama-nemousu-festival-first-event',
  topic: 'akb_2010_beginner_saitama_festival_mini_live_and_nemousu_ten_battle',
  matrix: 'H340',
};
const urls = [
  'https://org.akb48.co.jp/news/detailpage/5270',
  'https://www.akb48.co.jp/news/detailpage/6329',
  'https://mantan-web.jp/article/20101107dog00m200021000c.html',
  'https://www.oricon.co.jp/news/81771/',
  'https://dijpistol.pussycat.jp/narenohate/2010.11.08.html',
];
assert(!data.sources.some((row) => ids.sources.includes(row.id) || urls.includes(row.url)), 'H340 source ID or URL already exists.');
assert(!data.claims.some((row) => ids.claims.includes(row.id)) && !data.events.some((row) => row.id === ids.event) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H340 claim, group-event or matrix ID already exists.');
assert(!data.memberEvents.some((row) => row.topic_group === ids.topic), 'H340 member topic already exists.');

const rosterNames = [
  ['takahashi-minami', '高橋みなみ', 1], ['itano-tomomi', '板野友美', 1], ['kojima-haruna', '小嶋陽菜', 1], ['watanabe-mayu', '渡辺麻友', 3],
  ['tada-aika', '多田愛佳', 3], ['kuramochi-asuka', '倉持明日香', 4], ['takajo-aki', '高城亜樹', 6], ['akimoto-sayaka', '秋元才加', 2],
  ['kikuchi-ayaka', '菊地あやか', 7], ['nito-moeno', '仁藤萌乃', 5], ['minegishi-minami', '峯岸みなみ', 1], ['miyazawa-sae', '宮澤佐江', 2],
  ['yokoyama-yui', '横山由依', 9], ['kasai-tomomi', '河西智美', 2], ['kashiwagi-yuki', '柏木由紀', 3], ['kitahara-rie', '北原里英', 5],
].map(([slug, name, generation]) => ({ slug, name, generation }));
const persons = rosterNames.map((row) => {
  const identity = data.coverage.members.find((candidate) => candidate.name_ja === row.name);
  const year = identity && data.coverage.member_years.find((candidate) => candidate.member_id === identity.id && candidate.year === 2010);
  assert(identity && year, `H340 requires the existing canonical 2010 member-year for ${row.name}.`);
  assert(!year.counted_topic_ids.includes(ids.topic) && !identity.membership_intervals_verified.some((fact) => fact.activity_presence_at === '2010-11-07' && fact.source_ids.includes(ids.sources[2])), `H340 member/date fact already exists for ${row.name}.`);
  return { ...row, identity, year };
});
assert(persons.length === 16 && new Set(persons.map((row) => row.identity.id)).size === 16, 'H340 must map the sixteen reported stage members to distinct existing identities.');

const sourceRows = [
  {
    id: ids.sources[0], title: 'AKB48官方：〈Beginner〉さいたま全国握手會時間、成員與規則公告', url: urls[0], published_at: '2010-11-02',
    publication_date_status: 'Direct official page displays 2010-11-02; no publication time or timezone shown.', retrieved_at: '2026-11-16',
    source_level: 'A_official_contemporaneous_event_access_and_schedule_notice_directly_opened',
    observed_via: 'Directly opened AKB48 official notice for the 2010-11-07 Saitama Super Arena Beginner regular-edition nationwide handshake. The notice requires the specified first-press participation ticket, warns that the route is not member-selectable, states there is no CD sales at the venue, publishes the 11:30 planned start, and schedules member/research-student/SDN48 performances and talk/game segments to make the wait more enjoyable. These are advance rules and plans, not proof of a person attending or a completed lineup.',
    content_sensitivity: 'Public event rules and scheduled performers; do not turn the advance lineup into completed attendance.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[0]],
    retrieval_status: 'Official announcement directly opened; the dated schedule, ticket conditions, no-venue-CD-sales note and member-selection limitation were legible.',
  },
  {
    id: ids.sources[1], title: 'AKB48官方工作日誌：さいたまスーパーアリーナ活動後回顧', url: urls[1], published_at: '2010-11-08',
    publication_date_status: 'Direct official page displays 2010-11-08; no publication time or timezone shown.', retrieved_at: '2026-11-16',
    source_level: 'A_official_contemporaneous_post_event_operations_diary_directly_opened',
    observed_via: 'Directly opened the AKB48 official post-event diary. The staff narrator records setup and ticket exchange, a seat-repositioning decision that delayed the announced 11:30 start by 30 minutes, the 12:00 beginning, reports that some fans missed part while moving, and specific attendee complaints about calls and congestion. This is one organizer-side account with selected feedback, not a representative survey or a full operations log.',
    content_sensitivity: 'Public event operations and attributed attendee feedback; retain the source perspective and do not generalize satisfaction.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[1]],
    retrieval_status: 'Official post-event page directly opened and read through its event timeline and listed feedback; no complete attendee survey or exact audience denominator is provided.',
  },
  {
    id: ids.sources[2], title: 'MANTANWEB同期報道：さいたまBeginner活動與台上成員', url: urls[2], published_at: '2010-11-07T18:40:00+09:00',
    publication_date_status: 'Direct page displays 2010-11-07 18:40; retain the displayed local publication time.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporaneous_entertainment_press_report_directly_opened',
    observed_via: 'Directly opened MANTANWEB report. It says the Beginner release/TV-season event was held at Saitama Super Arena on Nov 7, reports about 13,000 attendees, describes a three-song mini-live (Beginner, 会いたかった, ポニーテールとシュシュ), talk and an improvisation game, and names sixteen stage members across the article. It distinguishes performers on the stage segment from research students who joined the handshake; it does not give a complete handshake roster or individual player attendance.',
    content_sensitivity: 'Public group event and member work; quote only the published facts and keep attendance approximate and source-attributed.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[2]],
    retrieval_status: 'Contemporaneous MANTANWEB article directly opened; 16 named stage members and event details read in the article body.',
  },
  {
    id: ids.sources[3], title: 'ORICON同期報道：さいたまスーパーアリーナ首次握手活動及13,000人', url: urls[3], published_at: '2010-11-07T17:45:00+09:00',
    publication_date_status: 'Direct ORICON page displays 2010-11-07 17:45; retain displayed local publication time.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporaneous_music_press_report_directly_opened',
    observed_via: 'Directly opened ORICON report. It says AKB48 held the Beginner release event at Saitama Super Arena on Nov 7, describes this as the venue’s first AKB handshake event, reports 13,000 fans, and says sixteen members appeared on stage. It quotes Takahashi Minami’s public remarks; the figure remains a press-reported event count, not a unique-person audit or the number who completed a handshake.',
    content_sensitivity: 'Public event and named public statement; paraphrase and keep the crowd count attributed to ORICON.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[2]],
    retrieval_status: 'Contemporaneous ORICON article directly opened; publication time, venue, stage count and reported audience figure were legible.',
  },
  {
    id: ids.sources[4], title: '同期個人blog搜尋索引：2010-11-07さいたまBeginner握手活動', url: urls[4], published_at: '2010-11-08',
    publication_date_status: 'Search result displays a 2010-11-08 page heading and labels the Saitama event as 11/7; the individual page body was not retrievable.', retrieved_at: '2026-11-16',
    source_level: 'C_contemporaneous_individual_fan_report_search_excerpt_direct_page_cache_miss',
    observed_via: 'The search result for a personal 2010-11-08 event diary identifies the author’s AKB nationwide handshake report as the Saitama Super Arena event on 11/7 and exposes an excerpt saying the programme ended with Beginner. The direct page returned cache miss. It is one partial personal account, not a reliable account of the entire day, a general fan reaction or evidence of the author’s identity.',
    content_sensitivity: 'One public personal fan report represented only by a search excerpt; avoid identifying details and do not generalize.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[3]],
    retrieval_status: 'Search excerpt available; direct page retrieval returned cache miss. Only the dated event label and a brief ending-song summary are retained.',
  },
];

const claimRows = [
  {
    id: ids.claims[0],
    claim: 'AKB48官方2010-11-02公告將「Beginner」通常盤全國握手活動定於11月7日さいたまスーパーアリーナ，需持指定初回生產盤附的活動券，現場不售CD；該路線不是按玩家指定成員的個別握手券。公告預定11:30開始，並規劃由AKB48、研究生及SDN48表演／談話／遊戲讓等待時間有內容。這些是事前規則與節目安排，不代表玩家已買票、到場或見到某位指定成員。',
    source_ids: [ids.sources[0]], event_date: '2010-11-07', known_since: '2010-11-02',
    date_precision: 'Official notice is dated 2010-11-02 and gives the event day and 11:30 planned start; the actual start is established separately by the next-day official account.',
    verification_status: 'Direct official advance notice; access and lineup details remain scheduled rules, not proof of completed participation.',
    valid_from: '2010-11-02', valid_to: '2010-11-07',
    content_sensitivity: 'Historical event access; no private member-to-player relationship or guaranteed favorite-member access.',
    scope: 'The official notice concerns the nationwide standard-edition ticket route. It explicitly differs from member-selectable theater-edition handshakes and says no CDs are sold at the venue. Do not infer a player’s ticket, purchase, attendance, seat or handshake result.',
  },
  {
    id: ids.claims[1],
    claim: 'AKB48官方工作日誌翌日回顧11月7日活動：安排座位轉換令預定11:30的活動延後30分鐘，記錄12:00開始，並列出有人未聽到初回握手召集、自由席開始時間不清、出入口擠塞，以及移動時活動已開始等意見；作者承認需要改善。這是主辦方一篇現場後記與所選回饋，既非完整紀錄，也不是全體觀眾滿意度統計。',
    source_ids: [ids.sources[1]], event_date: '2010-11-07', known_since: '2010-11-08',
    date_precision: 'The official post-event page is dated 2010-11-08 and gives an internal event timeline for Nov 7; exact movement times beyond those shown are not inferred.',
    verification_status: 'Direct official organizer-side account with stated timeline and selected attendee feedback.',
    valid_from: '2010-11-07', valid_to: '2010-11-07',
    content_sensitivity: 'Public event-process criticism; attribute feedback and avoid claiming a universal positive or negative fan experience.',
    scope: 'The delay and selected complaints are documented by one official staff diary. Do not turn its anecdotes into measured wait times, the frequency of complaints or universal satisfaction. A player-specific missed segment remains fictional.',
  },
  {
    id: ids.claims[2],
    claim: 'MANTANWEB與ORICON兩篇11月7日同期報道均確認AKB48在さいたまスーパーアリーナ舉行「Beginner」發售記念活動，分別寫約13,000人／13,000名觀眾及16名成員登台。MANTAN列出16名台上成員，並記三首迷你live、ネ申テレビ談話／即興遊戲；ORICON確認該場是AKB首次在該場館舉辦握手活動。這些媒體統計不等於唯一入場者審計或完成握手人數；16人是台上名單，不是完整握手名單。',
    source_ids: [ids.sources[2], ids.sources[3]], event_date: '2010-11-07', known_since: '2010-11-07',
    date_precision: 'Both articles are published on the event date; MANTAN displays 18:40 and ORICON 17:45 JST.',
    verification_status: 'Two directly opened contemporaneous media reports; attendance figures are attributed and phrased at the precision each outlet uses.',
    valid_from: '2010-11-07', valid_to: '2010-11-07',
    content_sensitivity: 'Named members’ public group work and a reported crowd figure; no private conversation is asserted.',
    scope: 'Count only the sixteen named stage participants in MANTAN’s article. Do not treat the 28-name official advance handshake roster, the 16 stage members, research trainees or the reported 13,000 crowd as interchangeable sets.',
  },
  {
    id: ids.claims[3],
    claim: '一篇刊於2010-11-08的個人blog搜尋索引，把作者的全國握手活動記錄標為11月7日さいたまスーパーアリーナ，摘要顯示作者記得活動以「Beginner」演唱作結。原文未能直讀，故只保存一名作者的短摘要，不能推成完整流程、常見粉絲評價或玩家本人出席。',
    source_ids: [ids.sources[4]], event_date: '2010-11-07', known_since: '2010-11-08',
    date_precision: 'The search result labels the event 11/7 and the diary page 2010-11-08; the original page was unavailable in this retrieval.',
    verification_status: 'Search-index excerpt only; direct personal diary body returned cache miss.',
    valid_from: '2010-11-07', valid_to: '2010-11-07',
    content_sensitivity: 'One attributed fan memory with limited retrievability; no identifying details or generalization.',
    scope: 'The indexed excerpt supports only this author’s event label and ending-song memory. No exact author identity, seat, wait, handshake, opinion distribution or audience representativeness is established.',
  },
];

const memberIds = persons.map((row) => row.identity.id);
const memberNames = persons.map((row) => row.name);
const event = {
  id: ids.event, generation: null, group_relation: 'A completed one-day event within the Beginner regular-edition nationwide handshake series; distinct from the advance series schedule and the other regional dates.',
  member_ids: memberIds, member_names_ja: memberNames, event_date: '2010-11-07', known_since: '2010-11-07',
  kind: 'completed_beginner_nationwide_handshake_with_mini_live_and_nemousu_ten_battle',
  source_ids: ids.sources, claim_ids: ids.claims,
  verification_status: 'Official advance access rules and next-day organizer diary directly opened; MANTAN and ORICON directly report the completed event; one additional fan diary is index-only. Scheduled ticket roster, confirmed on-stage cast and individual handshake completion remain separate evidence.',
  actual_attendance: 'MANTAN reports about 13,000; ORICON reports 13,000. Treat both as attributed contemporary crowd counts, not a unique-person audit or completed-handshake total. One fan diary index excerpt records only its author’s ending-song recollection.',
  playability: 'research_only; an eligible character might acquire the specified first-press ticket in advance, travel to the Saitama venue, wait through seat-block procedures, watch a mini-live or game while waiting, try the non-member-selectable handshake route, leave for work or a train, hear complaints about a missed call, or read a later account. Work shifts, school, household budget, distance, ticket access, crowd tolerance and interest can change the route. The announced 11:30 start and the official diary’s 12:00 actual start must remain distinct. No real player attendance, named-member handshake or universal fan reaction is assumed.',
  related_event_ids: ['akb-2010-beginner-national-handshake-regional-schedule', 'akb-2010-beginner-single-release'],
  scope_note: 'The event is one completed Kanto date, not the entire nationwide tour. Official advance rules require a specified first-press ticket, no venue CD sales and offer no member choice; they schedule 11:30. The post-event official diary says a seat move delayed start to 12:00 and acknowledges selected complaints. MANTAN names sixteen stage members; this is not the full handshake roster. The index-only fan diary is one incomplete memory.',
};

const eventMemberRows = persons.map(({ slug, name, generation, identity, year }) => ({
  id: `akb15-member-h340-${slug}-beginner-saitama-stage-2010-11-07`, generation, cohort: year.cohort_label,
  member_id: identity.id, member_name_ja: name, event_date: '2010-11-07', announcement_date: '2010-11-02', known_since: '2010-11-07',
  kind: 'named_member_stage_participant_in_beginner_nemousu_saitama_event',
  participation_role: 'Named in the contemporaneous MANTAN report as one of the sixteen members on the public mini-live/talk stage; this evidence does not establish a separate handshake with any player.',
  topic_group: ids.topic, related_event_id: ids.event,
  related_event_ids: [ids.event, 'akb-2010-beginner-national-handshake-regional-schedule', 'akb-2010-beginner-single-release'],
  source_ids: [ids.sources[2], ids.sources[3]], claim_ids: [ids.claims[2]],
  verification_status: 'MANTAN directly names this member among the stage participants; ORICON independently reports sixteen members on stage. No individual fan interaction, backstage activity or separate handshake outcome is inferred.',
  content_sensitivity: 'public_group_stage_work; no invented private response or member-to-player dialogue',
  member_year_counted: true,
  research_target_tier: year.assigned_priority_groups.includes('historical_kami8') ? 'historical_kami8_8_topics' : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
  playability: 'research_only; a fictional character may notice the member on stage, know only the song, attend another part of the event, miss the stage during a transition, or discover the appearance later. Exposure does not imply a handshake, personal recognition, affection or a change in the player’s favorite member.',
  date_precision: 'The MANTAN article published on 2010-11-07 names the member as a stage participant in the event; this is a date-specific public-work slice, not a continuous membership boundary.',
  scope_note: 'One shared public stage topic for the named member. Keep the mini-live/talk cast separate from the official advance handshake roster and do not assign a personal player interaction.',
}));

const matrixRow = {
  id: ids.matrix, subject: '2010さいたまスーパーアリーナ「Beginner」AKB祭り：座席流程、迷你live、ネ申10番勝負與一名觀眾回憶', year_range: '2010-11-02/2010-11-08',
  claim_ids: ids.claims, claim_source: `${corpus}/claims.json`,
  research_status: '官方11月2日公告直接列票券、成員不可指定、現場不售CD及11:30預定開始；官方11月8日工作日誌記實際12:00開始及部分座席轉換／召集／擁擠投訴。MANTAN、ORICON同日報道活動完成、13,000左右媒體口徑及16名台上成員；另有一名粉絲日誌只有搜尋索引摘要。預定握手 roster、台上 cast、媒體觀眾數與單人回憶分層保存。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '如未來實裝，先按國家／地域／通勤距離、學生或上班時間、活動券資格與家庭預算決定能否接觸；將公布11:30與官方後記所載12:00分開。可抽選／買到合資格指定盤附券後前往、只看台上演出、排握手、移動時錯過片段、因列車／返工離場、事後讀到單人感想、延期或略過。會員指定不可保證、不能假設場內買CD、握手完成、見到任一指定成員或普遍粉絲評價。MANTAN確認的16名是stage participants，不是完整握手cast。所有選擇仍research-only，未接runtime／存檔／replay。',
  evidence: [...ids.sources.map((id) => `${corpus}/sources.json#${id}`), ...ids.claims.map((id) => `${corpus}/claims.json#${id}`), `${corpus}/events.json#${ids.event}`, ...eventMemberRows.map((row) => `${corpus}/member-events.json#${row.id}`), ...persons.map(({ identity }) => `${chronology}/member-year-coverage.json#${identity.id}@2010`), `${chronology}/member-roster-register.json#2010-11-07-stage-cast`, 'docs/research/akb-2010-beginner-saitama-nemousu-festival-and-fan-access-h340.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'One completed regional event adds sixteen named public stage-work topic slices and sixteen date-specific presence facts. No new identities or person-years; all event/player interaction remains research-only.',
};

const reportPath = 'docs/research/akb-2010-beginner-saitama-nemousu-festival-and-fan-access-h340.md';
const report = `# H340｜さいたまスーパーアリーナ「Beginner」AKB祭り：先行規則、當日延誤、台上十番勝負與粉絲記憶

**研究日期：2026-11-16｜資料狀態：AKB48官方事前公告與活動後工作日誌、MANTANWEB及ORICON同期報道可直讀；一名粉絲的日誌只有搜尋索引摘要，原頁cache miss。活動規則、預定名單、完成出演與單一觀眾回憶分開。**

## 入場不是到了埼玉才買一張CD

AKB48官方2010-11-02公告把「Beginner」通常盤活動券連到11月7日さいたまスーパーアリーナ場次。它要求指定初回生產盤附券，說場內不售CD，並明示這種全國握手券不是像劇場盤活動那樣由參加者選定成員；買到票也不保證一定握到想見的成員。官方原定11:30開始，並預告AKB48、研究生和SDN48在等待期間有表演、談話與遊戲。[AKB48官方活動公告](https://org.akb48.co.jp/news/detailpage/5270)

## 報道中的熱鬧，和工作人員承認的混亂

活動翌日的AKB48官方工作日誌說，重新安排座席區域令流程延後30分鐘，12:00才開始；它亦記錄有觀眾未聽到初回握手召集、自由席何時開始不清、出入口擠塞，以及有人在移動時錯過活動片段。這是一篇主辦方視角的現場後記和被挑出的意見，不是代表性滿意度調查。[AKB48官方活動後記](https://www.akb48.co.jp/news/detailpage/6329)

MANTANWEB於當日報道約13,000人到場、16名成員參與台上迷你live／談話與即興遊戲，表演《Beginner》、《会いたかった》、《ポニーテールとシュシュ》。ORICON同日報道寫13,000名觀眾、16人登台，並稱這是AKB48首次在さいたまスーパーアリーナ舉辦握手活動；兩者都是新聞機構當時的場次口徑，不是完成握手人數或獨立入場人次審計。[MANTANWEB同期報道](https://mantan-web.jp/article/20101107dog00m200021000c.html) [ORICON同期報道](https://www.oricon.co.jp/news/81771/)

官方工作日誌另外寫到「ネ申秋の10番祭り」的舞台競賽、觀眾對「Beginner」應援聲量計分、兩隊分數拉鋸與11期研究生演出。這提供了很有畫面的「握手等候時間也可能變成節目」資料，但不等於每位持券者都看完整場，也不將個別比賽題目轉成玩家對真人的羞辱或私人互動。

一篇2010-11-08個人blog搜尋摘要把作者的活動記錄標在11月7日さいたま場，提到以《Beginner》作結；原文頁面取回失敗，故只留一個人的局部回憶。它與官方列出的部分流程問題並存，沒有必要推成「大家都玩得開心」或「大家都很失望」。[同期個人日誌索引](https://dijpistol.pussycat.jp/narenohate/2010.11.08.html)

## 玩家可有不同的一天

- 住埼玉附近、星期日有空且已持合資格活動券的人可以提早到場，選擇先看迷你live、先完成初回握手，或留在座席等下一段。這只是一種可玩假設，並非每位參加者都能選擇同一順序。
- 由遠方搭車的學生可能趕上第一段卻要提早離場；週日輪班者可能只在晚些時候聽同事講「Beginner」聲量比賽。能否接觸跟交通、工作、學校、票券及家中預算有關。
- 初次看見AKB的角色可以只記得十六人唱歌；當時已追劇場的粉絲可能比較在意迷你live與握手之間的轉場。玩家也可以覺得等候安排麻煩、選擇離開，或多年後才從報道回看。
- 官方原定11:30和官方後記所載12:00必須作為「預告／實際回顧」兩個時間保留。當日遲到和召集問題可影響某角色有沒有看見內容，但不保證每個玩家都會錯過或不滿。

以上均是原創玩家情境草稿，不是假裝的目擊者證言；玩家可不買、未抽中／沒有票、不去、離場、只看部分、之後補看或不在意。沒有消費量換成成員好感，也不創作任何具名成員對玩家的私人回應。

## 成員與入庫邊界

MANTAN的台上名單包括高橋みなみ、板野友美、小嶋陽菜、渡辺麻友、多田愛佳、倉持明日香、高城亜樹、秋元才加、菊地あやか、仁藤萌乃、峯岸みなみ、宮澤佐江、横山由依、河西智美、柏木由紀、北原里英。每人只加入一項「同一場台上工作」共享年度題材；不把官方預定握手 roster 當作實到握手名單。11期研究生只以官方日誌中的群體演出保存，沒有可確認姓名時不拆成個人候選。

- 新增5來源／4主張／1團體事件／16個成員年度題材／16筆日期限定stage-presence；0新身份／人年，完整人年分母仍unknown。
- 累計1,424來源／1,429主張／1,091團體事件／4,078成員候選、421身份、991已核來源人年、2,623日期事實；matrix 328列（327 checks／311 gap／16 partial／1 reference／0 full）。
- 指定研究validator預期於套用後執行；本稿及所有玩家路線是research-only，runtime／存檔／replay／凍結0.11未改。
`;

const backupDir = path.resolve(root, 'output/r15/backups/h340-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of [...Object.values(files), reportPath]) {
  const original = path.resolve(root, file);
  if (existsSync(original)) copyFileSync(original, path.join(backupDir, path.basename(file)));
}

data.sources.push(...sourceRows);
data.claims.push(...claimRows);
data.events.push(event);
data.memberEvents.push(...eventMemberRows);
for (const { identity, year, name, generation } of persons) {
  identity.event_count_by_verified_year['2010'] = (identity.event_count_by_verified_year['2010'] ?? 0) + 1;
  identity.source_ids = [...new Set([...identity.source_ids, ids.sources[2], ids.sources[3]])];
  identity.membership_intervals_verified.push({
    activity_presence_at: '2010-11-07', valid_from: null, valid_to: null, source_ids: [ids.sources[2], ids.sources[3]],
    interval_type: 'date-specific named on-stage public performance; no continuous membership interval inferred',
    verification_status: 'MANTAN directly names this member among the event’s sixteen stage participants; ORICON independently confirms sixteen members appeared on stage; public stage-work only',
  });
  identity.roster_source_status += '; H340 supports a 2010-11-07 named stage appearance in the Beginner Saitama event; this point presence does not extend a membership interval or imply a handshake';
  identity.member_event_candidates.push({
    id: eventMemberRows.find((row) => row.member_id === identity.id).id, event_date: '2010-11-07', event_year: 2010,
    kind: 'named_member_stage_participant_in_beginner_nemousu_saitama_event', topic_group: ids.topic,
    source_ids: [ids.sources[2], ids.sources[3]], verification_status: 'MANTAN names the member on stage; ORICON confirms sixteen stage members; no handshake inferred.', counted_toward_member_year_target: true,
  });
  year.counted_topic_ids.push(ids.topic);
  year.counted_topic_count = year.counted_topic_ids.length;
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_topic_target';
  year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  data.roster.date_evidence.push({
    member_id: identity.id, cohort_label: year.cohort_label, cohort_path_labels: [year.cohort_label], fact_type: 'date_specific_public_activity_presence',
    date_value: '2010-11-07', date_precision: 'day', source_ids: [ids.sources[2], ids.sources[3]],
    status: 'MANTAN directly names this member among the sixteen people on the public stage for the Beginner event; ORICON corroborates the sixteen-person stage count; no individual handshake is inferred',
    interpretation: `One date-specific public stage-work appearance for ${name}; it does not verify a continuous membership start/end or a separate handshake.`,
  });
  const cohort = data.roster.cohorts.find((row) => row.cohort_label === year.cohort_label);
  assert(cohort, `H340 roster cohort ${year.cohort_label} is missing for ${name}.`);
  cohort.date_specific_presence_fact_count += 1;
}

data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.counts.member_years_meeting_assigned_topic_target = data.coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
data.coverage.counts.member_years_below_assigned_topic_target = data.coverage.member_years.length - data.coverage.counts.member_years_meeting_assigned_topic_target;
data.coverage.updated_at = '2026-11-16';
data.roster.counts.member_date_evidence_facts = data.roster.date_evidence.length;
data.roster.updated_at = '2026-11-16';

data.matrix.rows.push(matrixRow);
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;

writeFileSync(path.resolve(root, reportPath), report, 'utf8');
for (const key of ['sources', 'claims', 'events', 'memberEvents', 'coverage', 'roster', 'matrix']) write(files[key], data[key]);
const latest = 'H340: The 2010-11-07 Beginner Saitama Super Arena event is separated into advance access rules, the official next-day operational account, contemporaneous reporting and one cache-missed fan diary excerpt. Sixteen named stage members receive one shared public-work topic and date-specific presence fact each. Crowd counts remain attributed, the planned 11:30 start is distinct from the official diary’s 12:00 report, and all player routes remain research-only.';
Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  member_event_candidates: data.memberEvents.length, known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: data.coverage.counts.verified_member_year_denominator,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: ids.matrix, latest_batch: ids.matrix, latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: 5, latest_batch_claims_added: 4,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_duplicate_member_rows_removed: 0,
  latest_batch_member_event_rows_added: 16, latest_batch_member_event_candidates_added: 16, latest_batch_member_event_rows_promoted: 0,
  latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [],
  latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: 16, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: memberNames, latest_batch_member_year_pairs: memberNames.map((name) => `${name}@2010`), latest_batch_topic_counts: { [ids.topic]: 16 },
  latest_batch_date_presence_facts_added: 16,
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H340 data ingested; run the permitted R15 research validator before reporting final integrity status.', research_validation_run_at: null,
});
write(files.summary, data.summary);
console.log(JSON.stringify({ batch: 'H340', added: { sources: 5, claims: 4, groupEvents: 1, memberTopics: eventMemberRows.length, identities: 0, personYears: 0, dateFacts: eventMemberRows.length }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberEvents: data.memberEvents.length, identities: data.coverage.counts.unique_member_identity_records, personYears: data.coverage.counts.known_verified_member_year_records, dateFacts: data.roster.counts.member_date_evidence_facts, matrix: data.matrix.counts }, memberYears: persons.map(({ name, year }) => ({ name, topics: year.counted_topic_count, target: year.required_topic_count, reference: year.reference_topic_count })), backup: backupDir, report: reportPath }, null, 2));
