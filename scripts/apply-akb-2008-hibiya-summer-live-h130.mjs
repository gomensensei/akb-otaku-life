import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const summaryPath = 'output/r15-h130-apply-summary.json';
const previous = existsSync(resolve(root, summaryPath)) ? read(summaryPath) : null;
if (matrix.rows.some((row) => row.id === 'H130') !== Boolean(previous)) throw new Error('H130 matrix and apply summary disagree; inspect before applying');

const sourceRows = [
  {
    id: 'AKB15-S748',
    title: 'AKB48 Official Blog：2008年日比谷夏祭り及び69名出演計畫公告',
    url: 'https://ameblo.jp/akihabara48/entry-10130483538.html',
    published_at: '2008-08-23',
    publication_date_status: 'The official archive lists the article in August 2008 and the article says the event is on August 23; no publication time is established here.',
    source_level: 'A_official_contemporary_event_announcement_directly_opened',
    observed_via: '直接開啟AKB48官方Blog。正文稱8月23日為夏祭り演出日，列Team A 18、Team K 16、Team B 17、研究生18、合計69名為總出演計畫，並預告SKE48公開介紹。本文是活動日前後公告，不獨立證明所有預定成員最後均上台。',
    claims: ['AKB15-C739'],
  },
  {
    id: 'AKB15-S749',
    title: 'AKB48 Official Blog：日比谷初野外演出完成及雨天後記',
    url: 'https://ameblo.jp/akihabara48/entry-10131145227.html',
    published_at: '2008-08-24T12:22:10+09:00',
    publication_date_status: 'The page displays 2008-08-24 12:22:10 JST.',
    source_level: 'A_official_next_day_event_follow_up_directly_opened',
    observed_via: '直接開啟AKB48官方Blog翌日文章。管理方稱「昨日」在雨天舉行的日比谷野外ライブ，向到場者致謝，也提到未能到場者，並記錄中西優香當日宣布移籍SKE48及其公開留言。官方文章支持演出已發生及雨天，不列最終出演名單、觀眾數或票務條件。',
    claims: ['AKB15-C740'],
  },
  {
    id: 'AKB15-S750',
    title: 'AKB48官方唱片目錄：NATSUMATSURI HIBIYAYAON Live DVD',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=86',
    published_at: null,
    publication_date_status: 'Current official catalogue page; it states the product release date as 2008-11-22.',
    source_level: 'A_official_product_catalogue_directly_opened',
    observed_via: '直接開啟AKB48官方DVD目錄。商品標示發售日2008-11-22、兩張DVD、本篇109分鐘及特典43分鐘，並列演出曲目。頁面說明句卻寫成「2009年8月23日」演出，與同頁2008-11-22發售資料及2008-08-23同期官方／觀演記錄矛盾；本批把該句保留為頁面日期錯置，不用來改寫演出日期。',
    claims: ['AKB15-C741'],
  },
  {
    id: 'AKB15-S751',
    title: 'AKB48＠メモリスト：日比谷夏祭り同日觀演與座席視角報告',
    url: 'https://akb48.blog.fc2.com/blog-entry-1422.html',
    published_at: '2008-08-23',
    publication_time: '23:58 as displayed on page; timezone not stated',
    publication_date_status: 'The page displays August 23, 2008 at 23:58; timezone is not stated.',
    source_level: 'C_contemporaneous_single_attendee_report_directly_opened',
    observed_via: '直接開啟演出同日的觀演報告。作者明言成員名單只限其從觀眾席確認的範圍，列出團隊／研究生分組，記錄雨天、舞台時間和最後「BINGO!」約69名同台。此為一名觀眾的視角，不是官方最終cast、觀眾調查或完整活動紀錄；只摘要共同演出，不複製完整setlist。',
    claims: ['AKB15-C742'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C739',
    claim: 'AKB48官方活動前後Blog把2008-08-23列為「ライブDVDは出るだろうけどやっぱり生に限るぜ！AKB48夏まつり」演出日，並把Team A 18、Team K 16、Team B 17、研究生18，合計69名列作總出演計畫；SKE48公開介紹亦列在預告中。預告人數及跨團介紹不單獨證明所有名單成員均完成演出。',
    source_ids: ['AKB15-S748'], event_date: '2008-08-23', known_since: '2008-08-23',
    verification_status: 'Directly inspected official contemporary announcement; scheduled group sizes and event date are supported, while the announcement alone is not final cast evidence.',
    scope: 'Keep the 69 as the official planned count. Do not infer attendance or individual stage participation from the advance roster.',
  },
  {
    id: 'AKB15-C740',
    claim: 'AKB48官方2008-08-24翌日文章稱日比谷野外ライブ已於前一日雨中舉行，向到場者致謝並提到未能到場者；因此演出完成與雨天有官方翌日記錄，但沒有最終觀眾數、個人到場或完整演出名單。',
    source_ids: ['AKB15-S749'], event_date: '2008-08-23', known_since: '2008-08-24',
    verification_status: 'Official next-day follow-up confirms that the outdoor event took place in rain; no audience measurement or participant-level attendance is given.',
    scope: 'Use rain only as event context. Do not infer illness, travel cancellation, transport failure or player attendance.',
  },
  {
    id: 'AKB15-C741',
    claim: 'AKB48官方目錄把日比谷夏祭りLive DVD發售日列為2008-11-22，載有109分鐘本篇、43分鐘特典及曲目metadata；同頁宣傳說明將演出日期寫成2009-08-23，與發售日期、2008-08-23官方記錄及同期觀演報告矛盾，故2009日期視為目錄文字錯誤，保留原文差異而採2008演出日。',
    source_ids: ['AKB15-S748', 'AKB15-S749', 'AKB15-S750', 'AKB15-S751'], event_date: '2008-11-22', known_since: null,
    verification_status: 'Official catalogue directly confirms the 2008 product release and programme metadata; its prose date conflicts with the same page and contemporary 2008 records.',
    scope: 'DVD release is a later optional route, not proof that a player bought, borrowed, could access, or watched it.',
  },
  {
    id: 'AKB15-C742',
    claim: '一名2008-08-23同日觀眾在席位視角報告中列出AKB48 Team A 18、Team K 16、Team B 17及研究生18名，並稱最後「BINGO!」約69人同台；報告明言名單以作者從觀眾席能確認的範圍為限。這可作來源歸因的共享演出題材，不是官方final cast、個人名場面或連續在籍證據。',
    source_ids: ['AKB15-S748', 'AKB15-S751'], event_date: '2008-08-23', known_since: '2008-08-23',
    verification_status: 'Contemporaneous attendee report names a seat-observed event roster and shared final number; the official advance total matches the reported scale but does not make the attendee roster an official final cast.',
    scope: 'Count at most one shared event topic per named AKB48 person. Do not reproduce the full setlist or infer private reactions.',
  },
  {
    id: 'AKB15-C743',
    claim: 'NaKaMaism一名觀眾記錄其本人於2008-08-23取得轉讓票、作者自述原價4,800円而以4,500円成交、坐C區第8列並遇雨；這是個人轉讓票經驗，不代表主辦方正式票價、一般轉售或任何人的入場資格。',
    source_ids: ['AKB15-S635'], event_date: '2008-08-23', known_since: '2008-08-23',
    verification_status: 'Single contemporaneous first-person account; the transaction and seat belong only to that author.',
    scope: 'May inform a fictional route about uncertain ticket access. Never turn the one-person resale story into a public ticketing rule or player entitlement.',
  },
];

const akbRoster = [
  ['Team A', ['板野友美','大江朝美','大島麻衣','川崎希','小嶋陽菜','駒谷仁美','佐藤亜美菜','佐藤由加理','篠田麻里子','高橋みなみ','戸島花','中西里菜','成田梨紗','藤江れいな','前田敦子','峯岸みなみ','北原里英','宮崎美穂']],
  ['Team K', ['秋元才加','梅田彩佳','大島優子','大堀恵','奥真奈美','小野恵令奈','河西智美','倉持明日香','小林香菜','佐藤夏希','成瀬理沙','野呂佳代','早野薫','増田有華','松原夏海','宮澤佐江']],
  ['Team B', ['井上奈瑠','浦野一美','多田愛佳','柏木由紀','片山陽加','佐伯美香','早乙女美樹','指原莉乃','田名部生来','仲川遥香','仲谷明香','野口玲菜','平嶋夏海','松岡由紀','米沢瑠美','渡辺麻友','仁藤萌乃']],
  ['AKB48研究生', ['有馬優茄','石田晴香','内田眞由美','瓜屋茜','大家志津香','小原春香','鈴木菜絵','近野莉菜','冨田麻友','中田ちさと','中塚智実','中西優香','畑山亜梨紗','藤本紗羅','村中聡美','高城亜樹','片野友里恵','野中美郷']],
];
const cohortByMemberId = new Map();
for (const cohort of coverage.cohorts) {
  for (const id of cohort.member_ids ?? []) cohortByMemberId.set(id, cohort);
}
const memberByName = new Map((coverage.members ?? []).map((member) => [member.name_ja, member]));
const people = akbRoster.flatMap(([reportedTeam, names]) => names.map((name) => {
  const member = memberByName.get(name);
  if (!member) throw new Error(`No unified identity for reported attendee ${name}`);
  const cohort = cohortByMemberId.get(member.id);
  return { ...member, reportedTeam, generation: cohort?.generation ?? null, cohort: cohort?.label ?? (cohort?.generation === null || cohort?.generation === undefined ? '期別未核實' : `${cohort.generation}期`) };
}));
if (people.length !== 69 || new Set(people.map((person) => person.id)).size !== 69) throw new Error('H130 must resolve exactly 69 unique AKB48 people from the seat-observed roster');

const eventId = 'akb48-natsumatsuri-hibiya-outdoor-live-2008-08-23';
const dvdEventId = 'akb48-natsumatsuri-hibiya-live-dvd-release-2008-11-22';
const eventRow = {
  id: eventId,
  generation: null,
  group_relation: 'AKB48初次大型野外演出與Team A／K／B／研究生共同舞台；同場SKE48公開介紹由既有事件獨立記錄。',
  member_ids: people.map((person) => person.id),
  member_names_ja: people.map((person) => person.name_ja),
  event_date: '2008-08-23',
  known_since: '2008-08-23',
  kind: 'completed_outdoor_group_live_with_contemporaneous_attendee_roster',
  source_ids: ['AKB15-S748', 'AKB15-S749', 'AKB15-S751', 'AKB15-S635'],
  claim_ids: ['AKB15-C739', 'AKB15-C740', 'AKB15-C742', 'AKB15-C743'],
  verification_status: 'Official next-day report confirms the rainy August 23 event occurred; an official advance post planned 69 AKB48 participants and a contemporaneous attendee separately reported a seat-observed 69-person final number and roster. The observer roster is not an official final cast.',
  actual_attendance: 'The event occurred. No public audience count, individual player presence, or official final attendee roster is established.',
  playability: 'research_only; rain, live attendance, transfer ticket, merchandise, setlist, member familiarity and later DVD access are not player outcomes unless a future runtime models verified conditions and explicit choices',
  scope_note: 'Keep the Tokyo AKB48 outdoor live and the separately indexed SKE48 public introduction linked but distinct. The 69-person AKB list is one contemporaneous observer’s claimed visible roster; each named AKB identity receives at most one shared event-work topic. No audience-wide reaction, individual member scene, official ticket rule or continuous membership interval is inferred.',
  related_event_ids: ['ske48-first-public-introduction-at-akb48-summer-festival-2008-08-23', dvdEventId],
};
const dvdEventRow = {
  id: dvdEventId,
  generation: null,
  group_relation: 'AKB48官方推出2008年日比谷夏祭りLive DVD，可成為演出後自行取得的回看入口。',
  member_ids: [],
  member_names_ja: [],
  event_date: '2008-11-22',
  known_since: '2008-11-22',
  kind: 'official_live_dvd_release_followup',
  source_ids: ['AKB15-S750'],
  claim_ids: ['AKB15-C741'],
  verification_status: 'The current official catalogue lists the DVD release as 2008-11-22; its event-date sentence contains a conflicting 2009-08-23 date, retained as a page error.',
  actual_attendance: 'Not an event attendance record; later product availability does not establish purchase, distribution region, stock, or viewing.',
  playability: 'research_only; a player may later encounter, borrow, buy, or skip archival footage only if future access rules are sourced and implemented',
  scope_note: 'Keep 2008 live attendance and 2008-11-22 DVD publication separate. The erroneous 2009 date printed in the product description is not accepted as the concert date.',
  related_event_ids: [eventId],
};

const memberRows = people.map((person) => ({
  id: `akb15-member-h130-hibiya-live-${person.id.split(':')[1]}`,
  generation: person.generation,
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name_ja,
  event_date: '2008-08-23',
  announcement_date: null,
  known_since: '2008-08-23',
  kind: 'named_participant_in_contemporaneous_seat_observer_report_of_hibiya_summer_live',
  topic_group: 'akb_2008_natsumatsuri_hibiya_outdoor_live',
  related_event_id: eventId,
  related_event_ids: [eventId, 'ske48-first-public-introduction-at-akb48-summer-festival-2008-08-23'],
  source_ids: ['AKB15-S748', 'AKB15-S751'],
  claim_ids: ['AKB15-C739', 'AKB15-C742'],
  verification_status: 'named_in_one_contemporaneous_attendee_report_as_part_of_the_seat_observed_group_roster; the official source corroborates only the planned team-size total; no individual highlight or continuous membership interval inferred',
  content_sensitivity: 'public_group_performance_metadata_from_one_named_attendee_report',
  member_year_counted: true,
  research_target_tier: person.generation === null ? 'generation_unknown_shared_topic' : (person.generation >= 1 && person.generation <= 7.5 ? 'generation_1_to_7_5_topics' : 'non_numbered_or_special_cohort_shared_topic'),
  playability: 'research_only; the entry is one shared AKB48 group-performance topic, not a personalized encounter or evidence that a player attended, watched, chose this person, or changed interests',
  date_precision: 'Exact event day is supported by official event records; per-person appearance is limited to the contemporary attendee’s observed roster and is not an official final cast list.',
  scope_note: `One shared event topic for ${person.name_ja}. The attendee’s listed group is ${person.reportedTeam}; this is not an individually distinctive scene, a confirmed full-year membership interval, or a basis to infer private response.`,
}));

const historyRow = {
  id: 'H130',
  subject: '2008年日比谷野外夏祭り：雨天現場、69名共享演出與DVD後看',
  year_range: '2008',
  claim_ids: claimRows.map((row) => row.id),
  claim_source: pack + '/claims.json',
  research_status: 'The August 23 live is confirmed by the official next-day rain report. The official pre-event post planned 69 AKB48 members across teams and research students; a same-night attendee described a seat-observed member roster and 69-person final number, not an official final cast. The official DVD catalogue lists an 2008-11-22 release but contains a conflicting 2009-08-23 event date in prose. Ticket access and player attendance remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the August 23 outdoor live, the separate SKE48 introduction, the 2008-11-22 optional DVD release, and any player memory as distinct records. Treat rain as historical context, not an automatic cancellation, sickness or transport effect. Count one common group-performance topic for each of the 69 AKB48 people explicitly listed by the contemporaneous attendee; keep the official 69-person figure as planned count and the observer roster as source-attributed, not official final cast. The 4,800/4,500-yen transfer is one person’s account, not a ticket rule. Preserve the official DVD page’s 2009 date typo; do not use it as history. Research-only; no runtime/save/replay changes.',
  evidence: [
    ...claimRows.map((row) => pack + '/claims.json#' + row.id),
    ...sourceRows.map((row) => pack + '/sources.json#' + row.id),
    pack + '/sources.json#AKB15-S635',
    pack + '/events.json#' + eventId,
    pack + '/events.json#' + dvdEventId,
    ...memberRows.slice(0, 5).map((row) => pack + '/member-events.json#' + row.id),
    'docs/research/akb-2008-hibiya-summer-live-h130.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: `Adds four sources/five claims/two group-event records and ${memberRows.length} same-event shared member topics, with only genuinely new source-backed member-years counted by the chronology builder. Rain, ticket access, ticket resale, goods purchase, individual reception and DVD viewing remain research-only.`,
};

for (const [rows, newRows, label] of [
  [sources, sourceRows, 'source'],
  [claims, claimRows, 'claim'],
  [events, [eventRow, dvdEventRow], 'event'],
  [memberEvents, memberRows, 'member event'],
]) {
  const existing = new Set(rows.map((row) => row.id));
  for (const row of newRows) {
    if (existing.has(row.id)) throw new Error(`Duplicate ${label} ID: ${row.id}`);
    rows.push(row);
  }
}
const naKaMaism = sources.find((row) => row.id === 'AKB15-S635');
if (!naKaMaism) throw new Error('H130 expects existing H114 eyewitness source AKB15-S635');
naKaMaism.claims = [...new Set([...(naKaMaism.claims ?? []), 'AKB15-C743'])];
const existingMatrixRow = matrix.rows.find((row) => row.id === 'H130');
if (existingMatrixRow && JSON.stringify(existingMatrixRow) !== JSON.stringify(historyRow)) throw new Error('Conflicting H130 acceptance row');
if (!existingMatrixRow) matrix.rows.push(historyRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = Math.max(matrix.counts.checks, matrix.rows.filter((row) => row.id !== 'H19').length);
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;

write(pack + '/sources.json', sources);
write(pack + '/claims.json', claims);
write(pack + '/events.json', events);
write(pack + '/member-events.json', memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
const result = {
  batch: 'H130', sources_added: sourceRows.length, claims_added: claimRows.length,
  group_events_added: 2, member_topics_added: memberRows.length,
  member_roster_size: people.length, cohort_counts: Object.fromEntries([...new Set(people.map((person) => person.cohort))].map((cohort) => [cohort, people.filter((person) => person.cohort === cohort).length])),
  new_unique_member_years: null, matrix_rows: matrix.rows.length,
  research_only: true,
};
write(summaryPath, result);
console.log(JSON.stringify(result));
