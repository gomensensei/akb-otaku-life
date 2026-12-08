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
const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');
const discoveries = read(`${pack}/member-discoveries.json`);
const resolutions = read('data/research/2026-10-25-member-chronology/identity-resolutions.json').resolutions;
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const before = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length };
const expected = { sources: 972, claims: 968, events: 783, memberEvents: 2975 };
if (Object.keys(expected).some((key) => before[key] !== expected[key])) throw new Error(`H188 base changed: ${JSON.stringify(before)}`);
if (matrix.rows.some((row) => row.id === 'H188')) throw new Error('H188 already exists; refusing duplicate application');
for (let i = 973; i <= 979; i++) if (sources.some((row) => row.id === `AKB15-S${i}`)) throw new Error(`Source already exists: AKB15-S${i}`);
for (let i = 969; i <= 980; i++) if (claims.some((row) => row.id === `AKB15-C${i}`)) throw new Error(`Claim already exists: AKB15-C${i}`);

const visits = [
  { no: 1, date: '2011-05-22', place: '岩手県 大槌町、山田町', names: ['篠田麻里子','大島優子','柏木由紀','指原莉乃','松井玲奈','山本彩'] },
  { no: 2, date: '2011-06-11', place: '岩手県 宮古市、田老地区', names: ['高橋みなみ','峯岸みなみ','仲谷明香','渡辺麻友','高柳明音','渡辺美優紀'] },
  { no: 3, date: '2011-07-09', place: '宮城県 南三陸町（歌津、志津川）', names: ['板野友美','仲谷明香','高城亜樹','横山由依','松井珠理奈','山田菜々'] },
  { no: 4, date: '2011-08-27', place: '宮城県 亘理町、山元町', names: ['宮澤佐江','倉持明日香','指原莉乃','高城亜樹','須田亜香里','秦佐和子'] },
  { no: 5, date: '2011-09-24', place: '宮城県 気仙沼市唐桑町、西八幡町', names: ['前田敦子','柏木由紀','藤江れいな','佐藤すみれ','金子栞','木本花音'] },
  { no: 6, date: '2011-10-22', place: '宮城県 石巻市', names: ['小嶋陽菜','大家志津香','指原莉乃','岩佐美咲','向田茉夏','小木曽汐莉'] },
  { no: 7, date: '2011-11-13', place: '岩手県 陸前高田市', names: ['篠田麻里子','前田敦子','宮澤佐江','藤江れいな','仁藤萌乃','岩田華怜'] },
  { no: 8, date: '2011-12-25', place: '福島県 南相馬市', names: ['小嶋陽菜','柏木由紀','指原莉乃','永尾まりや','山内鈴蘭','市川美織'] },
];
const sourceByName = new Map([...staged, ...discoveries].map((person) => [person.name_ja.normalize('NFKC').replace(/\s/gu, ''), person]));
const canonicalId = (person) => resolutions.find((row) => row.source_member_id === person.id)?.canonical_member_id ?? person.id;
const personRows = new Map();
const visitEventIds = [];
const unique = (values) => [...new Set(values)];
const mappedFor = (names) => unique(names.map((name) => sourceByName.get(name.normalize('NFKC').replace(/\s/gu, ''))).filter(Boolean).map(canonicalId));
const yearRows = new Set(coverage.member_years.filter((row) => row.year === 2011).map((row) => row.member_id));
for (const visit of visits) for (const name of visit.names) {
  const person = sourceByName.get(name.normalize('NFKC').replace(/\s/gu, ''));
  if (!person) continue;
  const id = canonicalId(person);
  if (!personRows.has(id)) personRows.set(id, { person, id, name, firstVisit: visit, visits: [] });
  personRows.get(id).visits.push(visit);
}

const sourcesAdded = [
  {
    id: 'AKB15-S973', title: 'AKB48公式：横浜アリーナ「たかみなについて行きます」公演概要',
    url: 'https://www.akb48.co.jp/news/detailpage/5067', published_at: '2011-02-08',
    publication_date_status: 'Contemporaneous official schedule dated 2011-02-08; shows planned for 2011-03-25 through 2011-03-27.',
    retrieved_at: '2026-10-29', source_level: 'A_official_contemporaneous_concert_schedule',
    observed_via: 'Directly accessed the official notice. It schedules five performances at 横浜アリーナ across March 25–27, lists AKB48 with SKE48, SDN48 and NMB48, and gives reserved, family and side-seat prices of ¥6,800 tax-included. The later cancellation is separately documented; this schedule does not prove a character applied, won, travelled or attended.',
    content_sensitivity: 'public event schedule and nominal ticket price', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C969'],
  },
  {
    id: 'AKB15-S974', title: 'AKB48公式：横浜アリーナコンサート中止とチケット払戻案内',
    url: 'https://www.akb48.co.jp/news/detailpage/3792', published_at: '2011-03-18',
    publication_date_status: 'Official news index and contemporaneous search record date the notice 2011-03-18; the detail URL now returns 404 on direct fetch.',
    retrieved_at: '2026-10-29', source_level: 'A_official_notice_recovered_from_official_index',
    observed_via: 'The official 2011 news index/search record exposes the dated cancellation and refund notice. Its indexed body states that the March 25–27 concert was cancelled in view of electricity-supply shortage, planned rolling blackouts, difficulty securing power, continuing aftershocks and visitor safety/uncertainty; it says ticket refunds run through the original seller from March 25 to April 30, with individual handling for people in affected areas unable to refund in time. Current detail-page direct fetch returned 404, so preserve the official-index retrieval limit and do not generalize seller-specific fee handling.',
    content_sensitivity: 'public cancellation, refund route and disaster-period notice', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C970'],
  },
  {
    id: 'AKB15-S975', title: 'AKB48公式：2011年3月「誰かのために」横浜アリーナ慈善活動注意事項',
    url: 'https://www.akb48.co.jp/news/detailpage/4979', published_at: '2011-03-25',
    publication_date_status: 'Contemporaneous official notice dated 2011-03-25 for the 2011-03-26–27 event.',
    retrieved_at: '2026-10-29', source_level: 'A_official_contemporaneous_charity_event_notice',
    observed_via: 'Directly accessed official notice. It schedules Yokohama Arena opening at 10:00, final entry cutoff 15:30 and finish at 16:00 on March 26–27, subject to change. It says donations, not other relief supplies, would be accepted; overnight camping, early queueing, sitting-in and gatherings around the venue were prohibited; lighting would be reduced; and admission could be restricted, interrupted or cancelled depending on conditions. It does not provide evidence of any individual player attendance or a universal free-entry guarantee.',
    content_sensitivity: 'public event schedule and safety rules', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C973'],
  },
  {
    id: 'AKB15-S976', title: 'AKB48公式：2011年3月横浜アリーナ慈善活動來場與募金結果',
    url: 'https://www.akb48.co.jp/news/detailpage/4966', published_at: '2011-03-29',
    publication_date_status: 'Contemporaneous official result notice dated 2011-03-29.',
    retrieved_at: '2026-10-29', source_level: 'A_official_contemporaneous_event_result',
    observed_via: 'Directly accessed official post-event report. It gives an organizer-reported two-day visitor count of 8,836 and donation amount of ¥4,137,593 for the March 26–27 Yokohama Arena charity event. The notice says charity-goods accounting would be reported later; do not add the goods to the donation total or treat attendance visits as a unique-person count.',
    content_sensitivity: 'public event result and donation total', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C974'],
  },
  {
    id: 'AKB15-S977', title: 'ORICON同期報道：チャリティー曲「誰かのために」配信告知',
    url: 'https://www.oricon.co.jp/news/86218/full/', published_at: '2011-04-01T19:00:00+09:00',
    publication_date_status: 'Contemporaneous ORICON article timestamped 2011-04-01 19:00 JST; it describes that evening’s planned Mステ appearance and 21:00 digital release.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_named_entertainment_report',
    observed_via: 'ORICON search result and article text report that the Team A 3rd Stage song「誰かのために」, performed in the theater stage run from 2006-08-20 to 2007-01-25, was re-recorded as a charity song by then-current members. The notice says the 2011-04-01 Mステ 3-hour special appearance/singing was scheduled, mobile ringtone/full-ringtone downloads were to start at 21:00 that night, the video clip on April 6, and proceeds would be donated in full. Because the article time precedes the broadcast, this record preserves the scheduled performance rather than independently confirming transmission; regional/service/device access is unknown.',
    content_sensitivity: 'public song, broadcast and digital-distribution metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C976'],
  },
  {
    id: 'AKB15-S978', title: 'ORICON同期報道：2011年9月4日「風は吹いている」題名披露',
    url: 'https://www.oricon.co.jp/news/2001403/full/', published_at: '2011-09-04',
    publication_date_status: 'Contemporaneous ORICON report dated 2011-09-04 about the Nagoya handshake event; article time is not separately stored here.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_named_release_event_report',
    observed_via: 'Contemporaneous ORICON report says AKB48 announced at the Nagoya regular-edition handshake event that the 23rd single title would be「風は吹いている」and it would be released October 26. The report states 16 members appeared on stage; this is an on-stage count/list distinct from the separate 20-person scheduled handshake roster in the official notice. Its approximately 20,000 figure is not treated as unique attendees or a count of this title-announcement audience.',
    content_sensitivity: 'public release-announcement and named on-stage lineup', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C977'],
  },
  {
    id: 'AKB15-S979', title: 'AKB48公式：「風は吹いている」劇場盤抽選購入與握手會公告',
    url: 'https://www.akb48.co.jp/news/detailpage/3687', published_at: '2011-09-08',
    publication_date_status: 'Contemporaneous official notice dated 2011-09-08; product release and three handshake dates are stated in the body.',
    retrieved_at: '2026-10-29', source_level: 'A_official_contemporaneous_product_and_event_terms',
    observed_via: 'Directly accessed official notice. It states that the 23rd single theater edition「風は吹いている」was scheduled for October 26 at ¥1,000 tax-included, and that a part of proceeds would go to the relief donation as part of「誰かのために」. It describes CharA-ani lottery purchase, one member selected per CD, a handshake ticket, a randomly included individual photo, and three planned Makuhari dates: October 30, November 12 and December 11. This particular theater edition and price do not represent every product route; announcement/schedule does not prove a player could order, win or attend.',
    content_sensitivity: 'public product route, prices and event schedule', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C979'],
  },
];
const claimsAdded = [
  {
    id: 'AKB15-C969', claim: 'AKB48官方2011-02-08公告原定於3月25至27日在横浜アリーナ舉行五場「たかみなについて行きます」演唱會，出演列AKB48 with SKE48、SDN48及NMB48；三類席位公告價均為含稅6,800円。這只證明原訂安排，不能推定玩家申請、中選、交通或出席。',
    source_ids: ['AKB15-S973'], event_date: '2011-03-25/2011-03-27', known_since: '2011-02-08', date_precision: '官方公告列明五場原定日程及公布日；不代表演出實際舉行。',
    verification_status: 'direct_official_schedule; later_cancellation_is_a_separate_fact', claim_type: '2011_YOKOHAMA_ARENA_CONCERT_SCHEDULE', module: 'LIVE_EVENT_AND_CONDITIONAL_ACCESS', sensitivity: 'public event schedule and nominal price', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Player route can be application, no application, or later news; no access or affordability inferred.',
  },
  {
    id: 'AKB15-C970', claim: 'AKB48官方2011-03-18公告取消原訂3月25至27日的横浜アリーナ演唱會，理由包括電力供應不足、預定計劃停電、物理舉辦條件困難及餘震下的安全與情勢不安。退款期為3月25日至4月30日，原購買平台處理；受災地區未能如期辦理者可個別處理。不同售票路徑費用處理不概括推定。',
    source_ids: ['AKB15-S974'], event_date: '2011-03-25/2011-03-27', known_since: '2011-03-18', date_precision: '官方取消／退款公告日期及原定演出日期；當前詳情頁直連404，公告正文由官方索引與同期索引內容回收。',
    verification_status: 'official_2011_index_and_search_record; detail_page_now_404', claim_type: '2011_CONCERT_CANCELLATION_AND_REFUND', module: 'CANCELLATION_REFUND_WORK_SCHOOL_AND_SAFETY', sensitivity: 'public event cancellation and disaster-period safety notice', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Only characters with the relevant ticket face a refund task; affected-area individual handling is not guaranteed to every case.',
  },
  {
    id: 'AKB15-C971', claim: 'AKB48官方「誰かのために」歷史紀錄將AKB48プロジェクト義援金口座開設日期列為2011-03-14；此為募款入口的紀錄，不表示玩家有捐款、任何特定捐款金額或成員私人捐款。',
    source_ids: ['AKB15-S94'], event_date: '2011-03-14', known_since: '2011-03-14', date_precision: '官方歷史頁列出的日期；該頁原始發表時間未知。',
    verification_status: 'official_historical_project_chronology; contemporaneous_original_page_date_unknown', claim_type: '2011_RELIEF_DONATION_ACCOUNT_OPENING', module: 'CHARITY_OPTIONALITY_AND_NONSPENDING_PATH', sensitivity: 'public project chronology', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Donation is optional and never a score, loyalty test or route to member affection.',
  },
  {
    id: 'AKB15-C972', claim: 'AKB48官方「誰かのために」專案歷史頁將宣布捐出5億円的日期列為2011-03-16。這只記錄專案層級的公布額，不是成員個人捐款、粉絲捐款總額或可換算的人數。',
    source_ids: ['AKB15-S94'], event_date: '2011-03-16', known_since: '2011-03-16', date_precision: '官方歷史頁列出專案宣布日期；原始頁刊載時間未知。',
    verification_status: 'official_historical_project_chronology; project_level_pledge_not_individual_donation', claim_type: '2011_PROJECT_500M_DONATION_ANNOUNCEMENT', module: 'CHARITY_MEMORY_WITHOUT_SPENDING_REWARD', sensitivity: 'public project donation announcement', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'No player donation amount, member private contribution or causal popularity effect is modeled.',
  },
  {
    id: 'AKB15-C973', claim: 'AKB48官方2011-03-25公告安排3月26至27日在横浜アリーナ舉行「誰かのために」慈善活動，10:00開場、15:30停止最終入館、16:00結束（視情況調整）；公告只接受募款、不接受其他救援物資，並禁止前一晚留宿與清晨排隊，提醒可能按現場情況限制、中斷或取消入場。公告未證明免費入場或玩家到場。',
    source_ids: ['AKB15-S975'], event_date: '2011-03-26/2011-03-27', known_since: '2011-03-25', date_precision: '官方活動公告日期與列明時間；活動最終執行由3月29日結果公告另證。',
    verification_status: 'direct_official_event_notice; actual_result_separately_reported', claim_type: '2011_CHARITY_EVENT_SCHEDULE_AND_SAFETY_RULES', module: 'REGIONAL_ACCESS_WORK_HOURS_AND_SAFE_OPT_OUT', sensitivity: 'public event schedule and safety policy', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Do not reward overnight queuing, travel hardship or spending; attendance is optional and not required to care.',
  },
  {
    id: 'AKB15-C974', claim: 'AKB48官方2011-03-29活動後報告稱，3月26至27日横浜アリーナ活動兩日「來場者數」為8,836名，募金總額4,137,593円；慈善商品的結算當時仍待另行報告。保留主辦方口徑，不將來場數推成獨立人數，亦不把尚未報告的商品收入加進募款額。',
    source_ids: ['AKB15-S976'], event_date: '2011-03-26/2011-03-27', known_since: '2011-03-29', date_precision: '同期官方兩日活動後統計；不分日、也未說明是否去重人數。',
    verification_status: 'direct_official_post_event_report_with_organizer_attributed_counts', claim_type: '2011_CHARITY_EVENT_REPORTED_VISITORS_AND_DONATION', module: 'COLLECTIVE_MEMORY_AND_NONNUMERIC_PLAYER_OUTCOME', sensitivity: 'public event report and fundraiser amount', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'These totals describe the report, not an expected donation target or a player contribution requirement.',
  },
  {
    id: 'AKB15-C975', claim: 'ORICON於2011-04-01 19:00報道「誰かのために -What can I do for someone?-」為Team A 3rd Stage於2006-08-20至2007-01-25公演的歌曲，2011年以當時成員重新錄音作慈善配信曲；報道稱當晚Mステ演唱、21:00起提供手機鈴聲下載、4月6日起提供影片下載的安排，收益全額捐出。因報道早於當晚播出，Mステ僅記為預定，不當成本資料直接確認演出完成；各地服務與裝置可用性未知。',
    source_ids: ['AKB15-S977'], event_date: '2011-04-01', known_since: '2011-04-01T19:00:00+09:00', date_precision: '同期報道時間、原公演期及當日／4月6日所列配信安排；報道早於預定電視播出。',
    verification_status: 'contemporaneous_oricon_report; broadcast_is_scheduled_not_independently_confirmed', claim_type: '2011_DAREKA_NO_TAMENI_CHARITY_DIGITAL_SONG', module: 'SONG_MEMORY_DIGITAL_ACCESS_AND_OPT_OUT', sensitivity: 'public song, stage and distribution metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Do not infer universal service availability, listening, purchase or a player response.',
  },
  {
    id: 'AKB15-C976', claim: 'AKB48官方現存「誰かのために」紀錄列出2011年5月22日至12月25日八次東北訪問的日期、地點及每次六名成員名單（逐場詳列於群體事件資料）。頁面原始發表日期未知；名單是官方歷史頁列名，並不建立一般粉絲可進場、個別成員當日實際活動細節或玩家曾親歷。',
    source_ids: ['AKB15-S94'], event_date: '2011-05-22/2011-12-25', known_since: null, date_precision: '官方歷史名錄逐場標記活動日；頁面原始刊登日及玩家可知日未知。',
    verification_status: 'official_historical_rosters_with_unknown_original_publication_date', claim_type: '2011_EIGHT_TOHOKU_SUPPORT_VISITS', module: 'RETROSPECTIVE_MEMORY_REGIONAL_AND_MEMBER_SHARED_TOPIC', sensitivity: 'public member event roster and regional project metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Eight event rosters are retained as shared group work; no private scenes, beneficiary dialogue or public fan access is inferred.',
  },
  {
    id: 'AKB15-C977', claim: 'ORICON同期報道記錄AKB48於2011-09-04名古屋通常盤握手活動宣布第23張單曲標題為「風は吹いている」、預定10月26日發售，並報道16名成員登上該次標題披露舞台。此16人舞台名單與H187通常盤活動公告所列20名預定握手成員不同，不混為同一組出席紀錄。',
    source_ids: ['AKB15-S978','AKB15-S969'], event_date: '2011-09-04', known_since: '2011-09-04', date_precision: 'ORICON同期報道日與官方預定活動日；具體新聞時分未存。',
    verification_status: 'contemporaneous_oricon_stage_report_crosslinked_to_official_scheduled_handshake_event', claim_type: '2011_KAZE_TITLE_REVEAL_AT_NAGOYA_EVENT', module: 'GROUP_EVENT_ANNOUNCEMENT_AND_SCHEDULED_VS_REPORTED_CAST', sensitivity: 'public release announcement and named stage roster', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'No assumption that an individual player attended, saw the announcement or was present at either lineup.',
  },
  {
    id: 'AKB15-C978', claim: 'AKB48官方「誰かのために」歷史紀錄稱，2011-09-15新聞稿宣布持續支援，並將第23張單曲震災復興應援歌「風は吹いている」收入的一部分捐作義援金；這是部分收益承諾，與「誰かのために」數碼曲全額捐出不同。',
    source_ids: ['AKB15-S94'], event_date: '2011-09-15', known_since: '2011-09-15', date_precision: '官方歷史頁列新聞稿日期，原始新聞稿另行日期與發布時分未取回。',
    verification_status: 'official_historical_project_chronology; original_press_release_not_independently_retrieved', claim_type: '2011_KAZE_FUITEIRU_PARTIAL_PROCEEDS_PLEDGE', module: 'DONATION_MECHANISM_COMPARISON_WITHOUT_PURCHASE_SCORE', sensitivity: 'public charitable proceeds statement', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Do not label every purchase a donation of a fixed amount or reward spending as care.',
  },
  {
    id: 'AKB15-C979', claim: 'AKB48官方2011-09-08「風は吹いている」劇場盤公告列10月26日發售、含稅1,000円、キャラアニ抽選購買、每張指定一名成員及幕張メッセ三個握手日（10月30日、11月12日、12月11日）；公告稱該劇場盤收益的一部分捐作義援金。只適用於此劇場盤路徑，不證明海外可購、抽選率、玩家付款或能請假出席。',
    source_ids: ['AKB15-S979'], event_date: '2011-10-26', known_since: '2011-09-08', date_precision: '官方公告日期、產品發售日、列明活動日；沒有中選率與實際出席資料。',
    verification_status: 'direct_official_product_route_and_handshake_schedule', claim_type: '2011_KAZE_THEATER_EDITION_PURCHASE_AND_HANDSHAKE_ROUTE', module: 'CONDITIONAL_PURCHASE_WORK_TRAVEL_AND_DONATION_TERMS', sensitivity: 'public product and ticket terms', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Keep not buying, missing a slot or later encountering the song valid; no private affection or donation reward.',
  },
  {
    id: 'AKB15-C980', claim: 'AKB48官方「誰かのために」歷史紀錄列出2012-03-11於AKB48劇場舉行「東日本大震災復興支援特別公演～誰かのためにプロジェクト～」。這證明官方紀錄中的活動日期與名稱，不證明直播、完整出演名單、玩家觀賞或全國同步收看。',
    source_ids: ['AKB15-S94'], event_date: '2012-03-11', known_since: null, date_precision: '官方歷史頁列活動日；原始公告／回顧頁首次刊登時間未知。',
    verification_status: 'official_historical_project_chronology; original_publication_date_and_cast_unknown', claim_type: '2012_MARCH_11_SUPPORT_SPECIAL_PERFORMANCE', module: 'ANNIVERSARY_RECALL_AND_OPTIONAL_LATER_DISCOVERY', sensitivity: 'public theater event title and date', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'No live-stream, audience-access or required anniversary-response claim.',
  },
  {
    id: 'AKB15-C981', claim: 'AKB48官方「誰かのために」專案歷史頁將2011-03-25公布的617,691,133円記為截至當時的捐款總額，其中包括3月16日宣布的5億円專案捐款及粉絲募款。此合併總額不能再加上5億円，也不能推成獨立捐款者人數。',
    source_ids: ['AKB15-S94'], event_date: '2011-03-25', known_since: '2011-03-25', date_precision: '官方歷史頁列出的公告日期；原始新聞頁及其發布時間未知。',
    verification_status: 'official_historical_project_chronology; aggregate_scope_preserved_without_double_count', claim_type: '2011_PROJECT_AGGREGATE_DONATION_REPORT', module: 'COLLECTIVE_MEMORY_WITHOUT_DONOR_COUNT_INFERENCE', sensitivity: 'public donation aggregate', rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Do not add the pledged amount again or convert the aggregate into a player donation score.',
  },
];

const source94 = sources.find((row) => row.id === 'AKB15-S94');
if (!source94 || source94.url !== 'https://www.akb48.co.jp/darekanotameni') throw new Error('Existing official project archive source S94 missing');
source94.title = 'AKB48公式：「誰かのために」震災支援プロジェクト歷史頁（2011–2016）';
source94.retrieved_at = '2026-10-29';
source94.observed_via += ' The same official chronology records the March 14 account opening, March 16 ¥500 million project announcement, March 25 aggregate transfer report including fan donations, the first eight dated Tohoku visits from May to December 2011 with named rosters, a September 15 announcement that part of「風は吹いている」proceeds would be donated, and the March 11, 2012 support performance. These are retrospective entries: the original page publication date is unknown and is not used as a 2011 player-knowledge timestamp.';
source94.claims = [...new Set([...(source94.claims ?? []), '2011 support-project chronology: donation account and announcement dates, eight visit rosters, partial song-proceeds announcement and 2012 special performance; original page publication date unknown.'])];
sources.push(...sourcesAdded);
claims.push(...claimsAdded);

const makeEvent = (event) => ({
  generation: null,
  member_ids: [], member_names_ja: [],
  actual_attendance: 'not_inferred unless the cited source explicitly reports the event result; no player attendance or individual reaction assumed.',
  playability: 'research_only; encounter depends on the character’s age, region, work/school schedule, resources, access to media and prior interest. Ignore, miss, decline or learn later are valid paths.',
  ...event,
});
const supportEvents = [
  makeEvent({ id: 'akb-2011-yokohama-takamina-concert-scheduled-2011-03', group_relation: 'Five AKB48 / sister-group performances announced for Yokohama Arena before their later cancellation.', event_date: '2011-03-25/2011-03-27', known_since: '2011-02-08', kind: 'scheduled_yokohama_arena_concert_five_shows', source_ids: ['AKB15-S973'], claim_ids: ['AKB15-C969'], verification_status: 'official_original_schedule; later cancellation is separately recorded', related_event_ids: [], scope_note: 'The announced ¥6,800 price is nominal and does not establish affordability, ticket access, transport or attendance. The five shows did not take place as scheduled.' }),
  makeEvent({ id: 'akb-2011-yokohama-takamina-concert-cancelled-refund-2011-03', group_relation: 'The scheduled Yokohama Arena concert is cancelled; eligible ticket holders are directed to the original point of purchase for refunds.', event_date: '2011-03-25/2011-03-27', known_since: '2011-03-18', kind: 'concert_cancellation_refund_and_affected_area_individual_handling', source_ids: ['AKB15-S974'], claim_ids: ['AKB15-C970'], verification_status: 'official 2011 news index and contemporaneous indexed body; current detail page 404', related_event_ids: ['akb-2011-yokohama-takamina-concert-scheduled-2011-03'], scope_note: 'Refund window March 25–April 30; affected-area individual handling is stated. Preserve seller-specific routes, do not promise every fee back, and do not frame cancelled attendance as a fan failure.' }),
  makeEvent({ id: 'akb-2011-dareka-donation-account-opened-2011-03-14', group_relation: 'The AKB48「誰かのために」project timeline dates the relief-account opening.', event_date: '2011-03-14', known_since: '2011-03-14', kind: 'project_relief_account_opening', source_ids: ['AKB15-S94'], claim_ids: ['AKB15-C971'], verification_status: 'official historical project chronology; original first-publication timestamp unknown', related_event_ids: [], scope_note: 'No donation is required; no account details or player amounts are stored, and this is not a loyalty or affection mechanic.' }),
  makeEvent({ id: 'akb-2011-dareka-project-500m-announced-2011-03-16', group_relation: 'The project archive dates the announcement of a ¥500 million donation at project level.', event_date: '2011-03-16', known_since: '2011-03-16', kind: 'project_donation_500m_announcement', source_ids: ['AKB15-S94'], claim_ids: ['AKB15-C972'], verification_status: 'official historical project chronology; source publication date unknown', related_event_ids: ['akb-2011-dareka-donation-account-opened-2011-03-14'], scope_note: 'This is the project pledge announcement, not an individual member donation or the later aggregate total.' }),
  makeEvent({ id: 'akb-2011-dareka-project-aggregate-donation-reported-2011-03-25', group_relation: 'The project archive reports the aggregate donation figure announced March 25, explicitly including the previously announced ¥500 million and fan donations.', event_date: '2011-03-25', known_since: '2011-03-25', kind: 'project_aggregate_donation_report', source_ids: ['AKB15-S94'], claim_ids: ['AKB15-C981'], verification_status: 'official historical project chronology; source publication date unknown', related_event_ids: ['akb-2011-dareka-project-500m-announced-2011-03-16'], scope_note: '¥617,691,133 is a combined amount including the ¥500 million; do not add it again or infer unique donors.' }),
  makeEvent({ id: 'akb-2011-dareka-yokohama-charity-event-scheduled-2011-03', group_relation: 'Official safety and timing notice for the「誰かのために」charity event at Yokohama Arena.', event_date: '2011-03-26/2011-03-27', known_since: '2011-03-25', kind: 'charity_event_schedule_and_safety_rules', source_ids: ['AKB15-S975'], claim_ids: ['AKB15-C973'], verification_status: 'direct official schedule and access/safety notice', related_event_ids: ['akb-2011-yokohama-takamina-concert-cancelled-refund-2011-03'], scope_note: 'Do not infer free entry. Do not reward overnight queuing or unsafe travel. The notice allows restrictions or cancellation depending on crowd conditions.' }),
  makeEvent({ id: 'akb-2011-dareka-yokohama-charity-report-2011-03-29', group_relation: 'Official post-event report publishes the organizer’s two-day visitor count and donation amount.', event_date: '2011-03-26/2011-03-27', known_since: '2011-03-29', kind: 'charity_event_reported_visitors_and_donations', source_ids: ['AKB15-S976'], claim_ids: ['AKB15-C974'], verification_status: 'direct official post-event result', actual_attendance: 'The official report gives a two-day visitor count of 8,836 and donation total ¥4,137,593; its wording does not establish unique people. Charity-goods accounting was still pending.', related_event_ids: ['akb-2011-dareka-yokohama-charity-event-scheduled-2011-03'], scope_note: '8,836 is the organizer’s visitor-count wording for two days, not asserted unique people. ¥4,137,593 is the reported donation amount; charity-goods accounting was pending.' }),
  makeEvent({ id: 'akb-2011-dareka-charity-song-digital-route-2011-04-01', group_relation: 'The earlier Team A 3rd Stage song「誰かのために」is re-recorded as a charity digital song; a television slot and downloads are announced.', event_date: '2011-04-01', known_since: '2011-04-01T19:00:00+09:00', kind: 'charity_song_rerecording_scheduled_broadcast_and_download', source_ids: ['AKB15-S977'], claim_ids: ['AKB15-C975'], verification_status: 'contemporaneous ORICON report; Mステ transmission itself is not independently confirmed by this source', related_event_ids: [], scope_note: 'The report schedules Mステ and digital routes; device, service and region availability remain unknown. All proceeds from this digital charity song are distinct from later partial proceeds of「風は吹いている」.' }),
];
for (const visit of visits) {
  const id = `akb-2011-dareka-tohoku-visit-${String(visit.no).padStart(2,'0')}-${visit.date}`;
  visitEventIds.push(id);
  const mappedIds = mappedFor(visit.names);
  const unmapped = visit.names.filter((name) => !sourceByName.has(name.normalize('NFKC').replace(/\s/gu, '')));
  supportEvents.push(makeEvent({
    id, group_relation: `Official retrospective「誰かのために」project roster: visit ${visit.no}, ${visit.place}.`, member_ids: mappedIds, member_names_ja: visit.names,
    event_date: visit.date, known_since: null, kind: 'official_historical_tohoku_visit_roster_candidate', source_ids: ['AKB15-S94'], claim_ids: ['AKB15-C976'],
    verification_status: 'official_historical_project_log_lists_date_location_and_six_names; original publication and individual attendance details unknown', related_event_ids: [],
    actual_attendance: 'Official retrospective page presents the six names under this dated visit; it does not describe each person’s exact activity, public access or player presence.',
    playability: 'research_only; the dated visit is a retrospective memory topic, not an open event trigger. A character may learn the archived roster later if and when the source becomes available, or never encounter it.',
    scope_note: `Six official-page names retained in source order; ${unmapped.length ? `identity links unresolved for ${unmapped.join('、')};` : 'all names mapped to existing identity records;'} no additional cast or public attendance inferred. Page publication date is unknown, so no contemporaneous fan knowledge date is assigned.`,
  }));
}
supportEvents.push(makeEvent({
  id: 'akb-2011-kaze-fuiteiru-title-announcement-nagoya-2011-09-04', group_relation: 'The title「風は吹いている」is announced during the same Nagoya event already recorded by H187; the ORICON on-stage count is separate from the scheduled handshake roster.',
  member_ids: [], member_names_ja: [], event_date: '2011-09-04', known_since: '2011-09-04', kind: '23rd_single_title_announcement_at_existing_handshake_event', source_ids: ['AKB15-S978','AKB15-S969'], claim_ids: ['AKB15-C977'], verification_status: 'contemporaneous ORICON report cross-linked to H187 official schedule',
  actual_attendance: 'ORICON names 16 stage members; the separate official handshake notice lists 20 scheduled handshake members. Neither count is substituted for the other.',
  related_event_ids: ['akb-2011-flying-get-general-handshake-nagoya-2011-09-04'], scope_note: 'H187 event retains its original identity and 20 scheduled handshakers. This linked record adds the separately sourced title-announcement fact and 16-member stage list; do not create a second attendance count or merge rosters.'
}));
supportEvents.push(makeEvent({
  id: 'akb-2011-kaze-fuiteiru-partial-proceeds-support-announcement-2011-09-15', group_relation: 'The official project chronology records the September 15 announcement that part of proceeds from the 23rd single would be donated.',
  event_date: '2011-09-15', known_since: '2011-09-15', kind: '23rd_single_partial_proceeds_donation_announcement', source_ids: ['AKB15-S94'], claim_ids: ['AKB15-C978'], verification_status: 'official retrospective chronology; original press release not independently retrieved', related_event_ids: ['akb-2011-kaze-fuiteiru-title-announcement-nagoya-2011-09-04'], scope_note: 'This is a part-of-proceeds pledge, not the full-proceeds digital charity-song route. The page does not provide a per-unit donation amount.'
}));
supportEvents.push(makeEvent({
  id: 'akb-2011-kaze-fuiteiru-theater-edition-sales-handshake-route-2011-10-26', group_relation: 'Official theater-edition notice ties a limited CharA-ani purchase route and three Makuhari handshake dates to the 23rd single; only part of the proceeds is stated for donation.',
  event_date: '2011-10-26', known_since: '2011-09-08', kind: 'theater_edition_lottery_purchase_handshake_and_partial_proceeds', source_ids: ['AKB15-S979'], claim_ids: ['AKB15-C979'], verification_status: 'direct official product and event terms; no player purchase or event attendance inferred', related_event_ids: ['akb-2011-kaze-fuiteiru-partial-proceeds-support-announcement-2011-09-15','akb-2011-kaze-fuiteiru-title-announcement-nagoya-2011-09-04'], scope_note: '¥1,000 applies only to the announced theater edition. Application, member/time availability, travel and work/school schedule remain individual gates; no odds, overseas access or player attendance inferred.'
}));
supportEvents.push(makeEvent({
  id: 'akb-2012-dareka-support-special-theater-performance-2012-03-11', group_relation: 'AKB48 official project chronology records a March 11, 2012 support special performance at AKB48 Theater.',
  event_date: '2012-03-11', known_since: null, kind: 'support_anniversary_special_theater_performance', source_ids: ['AKB15-S94'], claim_ids: ['AKB15-C980'], verification_status: 'official historical project chronology; original announcement, cast and broadcast status unknown', related_event_ids: ['akb-2011-dareka-charity-song-digital-route-2011-04-01'], scope_note: 'Do not infer live stream, nationwide viewing, full member cast or mandatory player response. This is a later archive topic unless a dated contemporaneous source is added.'
}));

const existingEventId = 'akb-2011-flying-get-general-handshake-nagoya-2011-09-04';
const existingEvent = events.find((row) => row.id === existingEventId);
if (!existingEvent) throw new Error('H187 Nagoya event missing; cannot link H188 announcement safely');
existingEvent.source_ids = unique([...(existingEvent.source_ids ?? []), 'AKB15-S978']);
existingEvent.claim_ids = unique([...(existingEvent.claim_ids ?? []), 'AKB15-C977']);
existingEvent.related_event_ids = unique([...(existingEvent.related_event_ids ?? []), 'akb-2011-kaze-fuiteiru-title-announcement-nagoya-2011-09-04']);
existingEvent.scope_note += ' H188 links the ORICON title announcement at this same event. ORICON separately reports 16 members on stage; the official schedule’s 20 names are the planned handshake lineup, not the stage cast.';
events.push(...supportEvents);

const existingTopicGroups = new Set(memberEvents.map((row) => `${row.member_id}|${row.topic_group}`));
const memberRowsAdded = [];
for (const [id, item] of personRows) {
  const topicGroup = '2011_dareka_project_tohoku_visits_shared_roster';
  if (existingTopicGroups.has(`${id}|${topicGroup}`)) continue;
  const person = item.person;
  const first = item.firstVisit;
  const eventId = `akb-2011-dareka-tohoku-visit-${String(first.no).padStart(2,'0')}-${first.date}`;
  const canonical = [...staged, ...discoveries].find((row) => canonicalId(row) === id) ?? person;
  const memberName = item.name;
  const names = [...new Set(item.visits.map((visit) => visit.date))];
  const gen = Number(canonical.generation ?? Number(String(canonical.cohort ?? '').match(/^([0-9]+)期/)?.[1]));
  const cohort = canonical.cohort ?? canonical.cohort_labels?.[0] ?? (Number.isFinite(gen) ? `${gen}期` : 'unresolved_cohort');
  const row = {
    id: `akb15-member-h188-dareka-visit-${id.replace(/^akb-(?:person|candidate):/, '').replace(/[^\p{L}\p{N}-]+/gu, '-')}`,
    generation: Number.isFinite(gen) ? gen : null, cohort, member_id: id, member_name_ja: memberName,
    event_date: first.date, known_since: null, kind: 'member_named_in_official_dareka_project_visit_roster_candidate',
    topic_group: topicGroup, related_event_id: eventId, source_ids: ['AKB15-S94'], claim_ids: ['AKB15-C976'],
    verification_status: 'Official historical project page lists this name in a dated visit roster; the original publication date and individual activity details are unknown.',
    content_sensitivity: 'public roster only; no personal scene, beneficiary dialogue, or reaction inferred',
    member_year_counted: yearRows.has(id),
    research_target_tier: 'One shared 2011 project topic for a source-named participant; group work may be shared and no standalone moment is required.',
    participation_role: `Named in the official historical roster for ${item.visits.length} 2011 visit(s): ${item.visits.map((visit) => `${visit.date} ${visit.place}`).join('；')}. The roster does not establish public access, an individual activity account or a player connection.`,
    playability: 'research_only; dated activity is a retrospective group-memory topic, not a live open encounter. A character can learn the shared project history later or never see it.',
    date_precision: `First listed visit ${first.date}; original official page publication date unknown. Additional roster dates: ${names.join(', ')}.`,
    scope_note: `One shared group topic across the official visit roster; this is not an independent personal achievement. Other names remain in each group event even where identity mapping is unresolved. No private member reaction, personal relationship or guaranteed player encounter is invented.`,
  };
  memberRowsAdded.push(row);
  memberEvents.push(row);
}

const titleEvent = events.find((row) => row.id === 'akb-2011-kaze-fuiteiru-title-announcement-nagoya-2011-09-04');
titleEvent.member_names_ja = ['多田愛佳','河西智美','小嶋陽菜','大島優子','高橋みなみ','柏木由紀','指原莉乃','仁藤萌乃','島田晴香','佐藤亜美菜','横山由依','高城亜樹','倉持明日香','北原里英','峯岸みなみ','藤江れいな'];
titleEvent.member_ids = mappedFor(titleEvent.member_names_ja);
existingEvent.stage_member_names_ja = titleEvent.member_names_ja;
existingEvent.stage_member_ids = titleEvent.member_ids;
titleEvent.scope_note += ` Names are the 16 named in the ORICON stage report; the H187 official schedule separately lists 20 planned handshakers. Unmapped stage identities remain as names only: ${titleEvent.member_names_ja.filter((name) => !sourceByName.has(name.normalize('NFKC').replace(/\s/gu, ''))).join('、') || 'none'}.`;
for (const name of titleEvent.member_names_ja) {
  const person = sourceByName.get(name.normalize('NFKC').replace(/\s/gu, ''));
  if (!person) continue;
  const id = canonicalId(person);
  const topicGroup = '2011_kaze_title_announcement_shared_stage';
  if (existingTopicGroups.has(`${id}|${topicGroup}`)) continue;
  const canonical = [...staged, ...discoveries].find((row) => canonicalId(row) === id) ?? person;
  const gen = Number(canonical.generation ?? Number(String(canonical.cohort ?? '').match(/^([0-9]+)期/)?.[1]));
  const cohort = canonical.cohort ?? canonical.cohort_labels?.[0] ?? (Number.isFinite(gen) ? `${gen}期` : 'unresolved_cohort');
  const row = {
    id: `akb15-member-h188-kaze-stage-${id.replace(/^akb-(?:person|candidate):/, '').replace(/[^\p{L}\p{N}-]+/gu, '-')}`,
    generation: Number.isFinite(gen) ? gen : null, cohort, member_id: id, member_name_ja: name,
    event_date: '2011-09-04', known_since: '2011-09-04', kind: 'member_named_in_contemporaneous_title_announcement_stage_report',
    topic_group: topicGroup, related_event_id: titleEvent.id, source_ids: ['AKB15-S978'], claim_ids: ['AKB15-C977'],
    verification_status: 'Contemporaneous ORICON report names this member among the 16 on the title-announcement stage; not evidence of the 20-person handshake schedule or another interaction.',
    content_sensitivity: 'public stage report only; no dialogue or personal reaction inferred', member_year_counted: yearRows.has(id),
    research_target_tier: 'One shared source-backed stage-announcement topic; group facts may be shared and are not a per-member scene quota.',
    participation_role: 'Named in ORICON’s 16-member on-stage list when the 23rd single title「風は吹いている」was announced at Nagoya on 2011-09-04. No individual speech, attendance at the separate handshake schedule or player contact inferred.',
    playability: 'research_only; a player may learn the title from event news, a friend or later archive, or not encounter it. Work, school, region and prior interest can change access.',
    date_precision: 'Contemporaneous report dated 2011-09-04; exact posting time not recorded.',
    scope_note: 'One shared announcement-stage topic only. Preserve the separate official 20-member scheduled handshake roster; do not invent individual speech or private response.',
  };
  memberRowsAdded.push(row);
  memberEvents.push(row);
}

const visitMemberRows = [...personRows.values()].map((row) => `${row.name}:${row.id}`);
const claimIds = claimsAdded.map((row) => row.id);
const eventIds = supportEvents.map((row) => row.id);
const sourcePaths = [...sourcesAdded.map((row) => `${pack}/sources.json#${row.id}`), `${pack}/sources.json#AKB15-S94`];
const reportPath = 'docs/research/akb-2011-dareka-project-cancellation-charity-visits-h188.md';
const report = `# H188 — 2011年「誰かのために」：中止、募款、慈善曲與東北訪問\n\n**狀態：research-only。** 本批只整理可追溯的史實與遭遇設計；沒有改runtime、存檔或replay，沒有遊戲實玩證據。資料仍沿用0.11凍結版本。\n\n## 史實時間線\n\n- **2月8日：原定的五場横浜アリーナ演唱會。** 官方公告列3月25–27日五場、AKB48與SKE48／SDN48／NMB48共同出演，指定席、家庭席、側席均列含稅6,800円。這是原訂計劃，之後取消。\n- **3月14–18日：募款入口與演唱會取消。** 官方專案紀錄將義援金帳戶開設列為3月14日；3月18日公告取消原定演出，說明電力供應、計劃停電、場地電力、安全與情勢等考量，退款走原購買平台，通常期限為3月25日至4月30日，受災地區未能如期處理者可個別應對。取消詳情頁現在直連404，故保留官方索引／同期索引的證據限制。不同平台手續費不一概而論。\n- **3月16–29日：募款與橫濱慈善活動。** 官方專案紀錄稱3月16日宣布5億円，3月25日公布包括該筆與粉絲募款在內的617,691,133円總額；不可再把5億加一次。另有3月26–27日慈善活動公告：10:00開場、15:30截止入場、16:00結束，可能依情況改動；公告明確禁止留宿與清晨排隊，也保留入場限制／中止權。3月29日主辦方報告兩日來場者8,836名、募金4,137,593円；這不是去重人數，慈善商品結算另待報告。\n- **4月1日：舊劇場曲成為慈善數碼曲。** ORICON將「誰かのために」連回Team A 3rd Stage的2006–07年公演期，並報道2011年由當時成員重新錄音。當日19:00報道稱Mステ三小時特別節目預定演唱，21:00起手機鈴聲下載、4月6日起影片下載，收益全額捐出。這份來源早於節目播出，所以本資料只認定為預告，不冒充已確認播出；地域、裝置與服務可用性未核。\n- **5–12月：八次東北訪問。** 官方現存專案紀錄逐場列出2011年5月22日至12月25日的八個日期、縣市與六人名單。原頁首次發表時間未知，因此事件日不等於粉絲當時已知日；名錄也不代表普通粉絲可進場。28個已有身份記錄的姓名可共用一個團體訪問題材；另有8個姓名尚未連結現存身份，仍保留在逐場名單中，不造ID。\n- **9月4日至10月26日：由活動公布歌曲到劇場盤路徑。** ORICON報道9月4日名古屋活動宣布第23張單曲名為「風は吹いている」，10月26日發售，並列16名上台者。H187官方公告的20人是握手會預定名單，兩份名單不能互換。官方9月8日劇場盤公告列含稅1,000円、キャラアニ抽選、每張指定一名成員與三個幕張握手日，並說明該劇場盤收入一部分捐出；官方歷史頁亦把9月15日列作宣布持續支援及部分單曲收入捐款的新聞稿日期。這與4月數碼慈善曲「收益全額捐出」是不同機制。\n- **2012年3月11日：劇場特別公演。** 官方歷史頁列AKB48劇場舉行復興支援特別公演；原始公告、出演名單、直播與一般觀眾可及性未知。\n\n## 研究型遭遇草稿（未進runtime）\n\n1. **等演唱會結果的人：** 如果角色曾看見2月公告且申請，先依生活資源處理交通、票價、家庭／學校同意與工作時間；3月取消後才出現退款支線。無票者不會收到退款任務；未曾追AKB的人可完全錯過公告。\n2. **取消後的收尾：** 玩家可按原購買平台查退款、在限期前處理、受災地區依公告詢問個別安排、因生活繁忙稍後想起，或本來就沒買票。退款不是粉絲忠誠檢定，也不因沒去而扣「推し愛」。\n3. **橫濱慈善活動：** 留在地方的學生、輪班工作者、照顧家人的成年人、海外粉絲都可走不同接觸路徑；公告規則支持安全退出、捐與不捐、錯過或只從新聞得知。不能把入場免費、跨境捐款、海外觀看或每人都知道當既定規則。\n4. **歌曲如何留下記憶：** 角色可能在電視預告、數碼服務、朋友談話或後來歌單遇見「誰かのために」，也可以因裝置／地區服務限制、年齡或興趣而聽不到。對「風は吹いている」則分開歌曲曝光、劇場盤握手抽選與部分收益捐款；購買金額不轉成遊戲善款分數。\n5. **回顧才知道的地方訪問：** 不在2011年自動彈出八次活動。若角色多年後查官方歷史頁，才把日期／地點／團體名單納入回憶；也可從未發現。成員資料僅為公開名單，不加訪問現場對話、受訪者反應或成員私下言行。\n\n## 缺口與驗收界線\n\n- 橫濱取消公告的詳細頁目前直接回應404；官方日期索引及同期索引仍可回收其取消／退款內容，售票平台個別手續費細節不泛化。\n- 官方慈善活動結果的8,836只記作主辦方「來場者數」，未定義獨立人士。4,137,593円不含尚未結算的慈善商品金額。\n- 4月1日ORICON文章在當日19:00發布，不能單獨證明其後Mステ演出實際播出；數碼下載當時的國家、平台與裝置覆蓋未知。\n- 八次訪問與2012特別公演來自官方現存回顧頁，原始刊登時間未知；不能設成當年即時粉絲知情事件。28個名字連到已存身份，8個尚未映射；完整身份母數仍unknown。\n- 沒有推論未在名單中的成員「沒有工作」；本批只把有來源的同團體活動分享給可連結的名字。未新增已核人年。\n- History matrix新增H188，所有路徑仍為runtime gap；資料驗收不等於引擎實作、存檔相容或玩家實玩。\n\n## 來源\n\n${sourcePaths.map((path) => `- \`${path}\``).join('\n')}\n- [橫濱演唱會原定概要](https://www.akb48.co.jp/news/detailpage/5067)\n- [取消與退款公告（目前詳情頁404，日期索引仍可見）](https://www.akb48.co.jp/news/detailpage/3792)\n- [慈善活動時間與安全規則](https://www.akb48.co.jp/news/detailpage/4979)\n- [官方活動後募金報告](https://www.akb48.co.jp/news/detailpage/4966)\n- [ORICON：慈善曲數碼配信公告](https://www.oricon.co.jp/news/86218/full/)\n- [ORICON：名古屋活動公布「風は吹いている」](https://www.oricon.co.jp/news/2001403/full/)\n- [官方「風は吹いている」劇場盤條款](https://www.akb48.co.jp/news/detailpage/3687)\n- [AKB48官方「誰かのために」歷史頁](https://www.akb48.co.jp/darekanotameni)\n\n**新增資料：** ${sourcesAdded.length}個新來源、${claimsAdded.length}條主張、${supportEvents.length}個新團體事件（另更新H187同一名古屋事件，不複製）、${memberRowsAdded.length}筆共享成員題材候選；8個未映射身份保留原名。新增已核人年以重新生成 coverage manifest 後為準；母數維持unknown。\n`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const h188 = {
  id: 'H188', subject: '2011–2012年「誰かのために」：取消的演唱會、募款、慈善曲、東北訪問與後續單曲', year_range: '2011–2012',
  claim_ids: claimIds, claim_source: `${pack}/claims.json`,
  research_status: 'The February concert schedule and March cancellation/refund path are separately sourced. Official project chronology dates the relief account, ¥500 million announcement, aggregate transfer, eight 2011 Tohoku visit rosters, partial proceeds from「風は吹いている」and a 2012 theater performance; its original publication date is unknown. The charity event notice and official post-event count are direct sources. ORICON reports the older Team A stage song was re-recorded for digital charity distribution and schedules a television performance; its article predates the broadcast. September title announcement, theater-edition price/handshake route and partial donation terms are distinct. All player routes remain conditional, optional and research-only.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the planned five-show concert distinct from its cancellation; preserve the original-seller refund route, ordinary refund window and affected-area individual handling without generalizing platform fees. Keep the project account, ¥500 million pledge and ¥617,691,133 aggregate from double counting. The Yokohama charity notice is not evidence of free entry or player attendance; its safety rules prohibit overnight/early queuing and permit restriction/cancellation. Attribute 8,836 visitors and ¥4,137,593 to the official post-event report and do not merge pending charity-goods accounts. Treat Mステ as scheduled, not confirmed by the 19:00 ORICON report; distinguish the full-proceeds digital charity song from the later partial-proceeds「風は吹いている」edition. Eight official visit rosters and the 2012 special performance have unknown original publication time and are not immediate live triggers; keep unresolved identities unlinked. Share group work across mapped people, do not invent private scenes, feelings or attendance. No donation/purchase rewards, no member affection, no runtime/save/replay claim.',
  evidence: [...sourcesAdded.map((row) => `${pack}/sources.json#${row.id}`), `${pack}/sources.json#AKB15-S94`, ...claimsAdded.map((row) => `${pack}/claims.json#${row.id}`), ...supportEvents.map((row) => `${pack}/events.json#${row.id}`), `${pack}/events.json#akb-2011-flying-get-general-handshake-nagoya-2011-09-04`, ...memberRowsAdded.map((row) => `${pack}/member-events.json#${row.id}`)],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: `Research-only. Adds ${sourcesAdded.length} new sources, ${claimsAdded.length} claims and ${supportEvents.length} group events; updates one existing H187 event and adds ${memberRowsAdded.length} mapped shared-roster member-topic candidates. No runtime, save, replay, live access or player attendance verified.`,
};
matrix.rows.push(h188);
matrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ batch: 'H188', before, after: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length }, added: { sources: sourcesAdded.length, claims: claimsAdded.length, groupEvents: supportEvents.length, mappedMemberRows: memberRowsAdded.length }, mappedRosterMembers: personRows.size, unresolvedRosterNames: [...new Set(visits.flatMap((visit) => visit.names).filter((name) => !sourceByName.has(name.normalize('NFKC').replace(/\s/gu, ''))))], unchangedKnownMemberYearDenominator: coverage.counts.verified_member_year_denominator, visitEventIds, matrix: matrix.counts }, null, 2));
