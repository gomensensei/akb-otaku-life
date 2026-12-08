import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const appendUnique = (rows, value) => [...new Set([...rows, value])];

const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');

const newSources = [
  {
    id: 'AKB15-S752',
    title: '音楽ナタリー：武道館門票完售後追加8月23日午間公演',
    url: 'https://natalie.mu/music/news/18756',
    published_at: '2009-07-15T18:38:00+09:00',
    publication_date_status: 'The search-indexed article displays this publication timestamp; direct page retrieval returned HTTP 403 during this research pass.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporary_music_news_search_result_direct_fetch_403',
    observed_via: 'Search result text from the contemporary Natalie article says the originally planned August 22 and 23 Nippon Budokan concert tickets were sold out, and an added August 23 12:00 performance was decided. It says ticket sales details would follow later. Direct page opening returned 403, so the retrieved excerpt and retrieval limitation are retained.',
    content_sensitivity: 'public_group_event_and_ticket_access_notice; no individual purchase inferred',
    claims: ['AKB15-C745'],
  },
  {
    id: 'AKB15-S753',
    title: 'WOWOW：2009年日本武道館演出及10月31日播送安排',
    url: 'https://prtimes.jp/main/html/rd/p/000000093.000001355.html',
    published_at: '2009-08-31T15:06:00+09:00',
    publication_date_status: 'WOWOW press release timestamp is displayed on the publication page.',
    retrieved_at: '2026-10-27',
    source_level: 'A_broadcaster_press_release_directly_opened',
    observed_via: 'Directly opened the WOWOW press release. It describes the August 22 and 23 first Nippon Budokan concerts, gives a report of the August 23 show’s stage contents and team-reorganization announcement, and schedules exclusive WOWOW broadcast for October 31 at 20:00. A schedule does not independently prove the telecast was completed or a specific player had access.',
    content_sensitivity: 'public_group_performance_and_scheduled_broadcast; member reactions only as reported in event account',
    claims: ['AKB15-C748'],
  },
  {
    id: 'AKB15-S754',
    title: 'スポニチ：AKB48首次日本武道館演出同期報道',
    url: 'https://www.sponichi.co.jp/entertainment/news/2009/08/22/kiji/K20090822Z00001120.html',
    published_at: '2009-08-22T20:37:00+09:00',
    publication_date_status: 'The contemporaneous report displays its publication date and time.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_entertainment_news_report_directly_opened',
    observed_via: 'Directly opened the Sponichi report. It describes the August 22 first Budokan live, reports approximately 10,000 people in the venue, counts 74 participants across AKB48, research students and SKE48, and says more than 30 songs were performed over about 2 hours 40 minutes. These are the outlet’s event-reporting figures, not an audited venue count or complete roster.',
    content_sensitivity: 'public_group_event_and_media_estimates; no individual health details retained',
    claims: ['AKB15-C746'],
  },
  {
    id: 'AKB15-S755',
    title: '2009-08-23 日本武道館午間追加公演觀眾日記',
    url: 'https://uranokazumi.hatenadiary.jp/entry/20090823/p1',
    published_at: '2009-08-23',
    publication_date_status: 'The search-indexed page displays this date and the performance window; direct page retrieval returned a cache miss during this research pass.',
    retrieved_at: '2026-10-27',
    source_level: 'B_same_day_firsthand_attendee_blog_search_result_cache_miss',
    observed_via: 'The searchable post text labels the performance as the added August 23 matinee at Nippon Budokan, gives a 12:00–14:40 window, describes the author’s own Mobile Fan Club ticket/seat, and lists ceremonies for 佐伯美香, 成瀬理沙 and 高井つき奈. This is one attendee report, not a general ticket rule or complete official cast list. Direct page retrieval returned a cache miss.',
    content_sensitivity: 'public_event_account; personal ticket experience attributed to one author; no private member dialogue inferred',
    claims: ['AKB15-C747'],
  },
  {
    id: 'AKB15-S756',
    title: 'AKB48官方唱片目錄：AKB104選抜メンバー組閣祭り完整DVD',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=81',
    published_at: null,
    publication_date_status: 'The current official catalogue search result displays the product details; direct opening returned a cache miss in this research pass.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_discography_index_text_direct_page_cache_miss',
    observed_via: 'The official catalogue search result lists a November 1, 2009 release for the four-disc full version, with all three Budokan performances and making footage; it displays 15,048 yen before tax. Direct page opening returned a cache miss. Product listing proves catalogue information, not player purchase, stock or access.',
    content_sensitivity: 'public_product_metadata; historical price kept in the source’s displayed tax basis',
    claims: ['AKB15-C749'],
  },
  {
    id: 'AKB15-S757',
    title: 'AKB48官方新聞：分身の術ツアー及AKB104 DVD發售公告',
    url: 'https://www.akb48.co.jp/news/detailpage/6118',
    published_at: '2009-10-31',
    publication_date_status: 'The official search-indexed page displays this date; direct page retrieval returned HTTP 503 during this research pass.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_release_notice_search_result_direct_fetch_503',
    observed_via: 'The official news search result says the Budokan and tour DVD/photo-book products would go on sale November 1, that web/mobile orders opened immediately, and that the AKB48 Theater would begin sales at noon on November 1. The retrieved official excerpt is kept with the direct-fetch limitation; it does not show stock or any player purchase.',
    content_sensitivity: 'public_product_and_sales_schedule; no product availability generalized beyond the listed channels',
    claims: ['AKB15-C749'],
  },
  {
    id: 'AKB15-S758',
    title: 'ORICON：高井つき奈在幕張「キャラホビ2009」演出及卒業日期敘述',
    url: 'https://www.oricon.co.jp/news/68789/full/',
    published_at: '2009-08-31T13:00:00+09:00',
    publication_date_status: 'The ORICON article displays publication date and time; it was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_event_report_directly_opened_with_internal_date_conflict',
    observed_via: 'Directly opened ORICON’s August 31 report. It describes a completed August 30 SKE48 Team S performance at Charahobby 2009 and calls it 高井つき奈’s last stage, while the article text says she graduated at an “August 26” AKB48 Budokan show. The official AKB schedule in the existing April announcement lists Budokan on August 22 and 23, and a same-day attendee post places her farewell ceremony at the August 23 matinee. Preserve the conflict; do not silently correct August 26 or infer an exact activity-end date from this one sentence.',
    content_sensitivity: 'public_group_event and published activity timeline; conflict retained without private-life inference',
    claims: ['AKB15-C750'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C744',
    claim: 'AKB48官方Blog所列最初武道館安排為2009-08-22及08-23兩日，地點均為日本武道館；現存頁面未顯示原始發布時間。這是初始安排，尚未包含其後追加的08-23午間場，也不證明玩家何時看到公告。',
    source_ids: ['AKB15-S504'],
    event_date: '2009-08-22/2009-08-23',
    known_since: null,
    date_precision: 'Official blog lists the two planned dates; the page does not display its original publication timestamp.',
    verification_status: 'official_blog_schedule_directly_opened; exact publication date and player awareness unknown',
    scope: 'Keep the initial two-day schedule separate from the later sold-out notice and added August 23 matinee. Do not assume all ticket windows or performance details were public at once.',
  },
  {
    id: 'AKB15-C745',
    claim: '音樂ナタリー於2009-07-15報道，原定08-22及08-23的日本武道館演唱會門票已完售，並決定追加08-23 12:00公演；該報道表示追加場售票細節稍後公布。文章直接頁面本次回應403，保存可讀搜尋索引文字及限制。這不證明追加場售票結果、抽選率或玩家可得票。',
    source_ids: ['AKB15-S752'],
    event_date: '2009-07-15',
    known_since: '2009-07-15',
    date_precision: 'Search-indexed contemporary report displays date and time; direct fetch returned 403.',
    verification_status: 'contemporaneous_music_news_search_excerpt; direct_page_403; subsequent performance completion checked separately',
    scope: 'Treat sold out as the report’s statement about the original dates. The added matinee is a new scheduled opportunity, not a guaranteed ticket or a player’s success.',
  },
  {
    id: 'AKB15-C746',
    claim: 'スポニチ於2009-08-22報道AKB48首次日本武道館演出已完成，並把入場規模報為約1萬人、AKB48／研究生／SKE48合計74人、演出30多首及約2小時40分；報道另提及畢業成員大島麻衣與SDN48登台。這些數字與編成是該篇同期報道的口徑，不是官方完整名單或審計後人數。',
    source_ids: ['AKB15-S754'],
    event_date: '2009-08-22',
    known_since: '2009-08-22',
    date_precision: 'Contemporaneous report published at 20:37 JST on the performance date.',
    verification_status: 'contemporaneous_news_report_directly_opened; estimates and participant count attributed to outlet',
    scope: 'No complete cast is reconstructed from an aggregate count. Reported audience scale is not an independent fan count or evidence that every player knew the event.',
  },
  {
    id: 'AKB15-C747',
    claim: '一篇標示2009-08-23的觀眾日記記錄日本武道館午間追加場約12:00至14:40，作者稱自己使用Mobile Fan Club途徑並記錄個人座位；日記亦記述佐伯美香、成瀬理沙及高井つき奈的畢業相關儀式。該名作者的資格與座位是個案，不代表一般售票規則。官方回顧年表將佐伯美香的AKB48離隊日列為08-23；佐伯的期別／身份連結仍有既存衝突，故成員題材列保留不計人年。',
    source_ids: ['AKB15-S755', 'AKB15-S390'],
    event_date: '2009-08-23',
    known_since: '2009-08-23',
    date_precision: 'Same-day attendee diary search text gives 12:00–14:40; official retrospective chronology dates 佐伯美香’s AKB48 departure to August 23.',
    verification_status: 'one_attendee_diary_search_excerpt_crossreferenced_with_official_retrospective_date; exact final-cast and general ticket rules unknown',
    scope: 'Use one source-attributed shared matinee topic. 成瀬理沙 had left AKB48 earlier; 高井つき奈 belonged to SKE48. Do not treat the farewell ceremony as proof all three were current AKB48 members or assign a private reaction.',
  },
  {
    id: 'AKB15-C748',
    claim: 'WOWOW於2009-08-31發布資料，稱8月23日日本武道館公演預定於10月31日20:00獨家播送。公司回顧描述了舞台影像、歌曲、觀眾共同演唱及新隊伍公布，並把高橋みなみ的收尾發言置於該場內容。公告證明播送安排，不單獨證明節目如期播出、地方可收看或玩家有訂閱。',
    source_ids: ['AKB15-S753'],
    event_date: '2009-08-31',
    known_since: '2009-08-31',
    date_precision: 'Broadcaster press release dated August 31; event footage described as August 23 and telecast scheduled for October 31 at 20:00.',
    verification_status: 'broadcaster_press_release_directly_opened; scheduled_telecast_only',
    scope: 'Model a possible later broadcast encounter only if the runtime has sourced region, subscription, equipment and schedule conditions. Never infer an individual viewer or a completed broadcast from the announcement alone.',
  },
  {
    id: 'AKB15-C749',
    claim: 'AKB48官方唱片目錄將「AKB104選抜メンバー組閣祭り」4枚組完整DVD列為2009-11-01發售，內容含全部3場公演與making，標價15,048円（未稅）；官方10月31日新聞索引亦稱該組合將於翌日發售，網路／手機受理先行開始，劇場銷售預定11月1日12:00。官方目錄與新聞頁本次搜尋索引可讀、直接頁面分別cache miss及503；資料不證明庫存、地域供貨、玩家購買或觀看。',
    source_ids: ['AKB15-S756', 'AKB15-S757'],
    event_date: '2009-11-01',
    known_since: '2009-10-31',
    date_precision: 'Official catalogue indexes the release date; official sales notice is dated October 31 and gives a scheduled theater-sale time.',
    verification_status: 'official_catalogue_and_release_notice_search_text; direct fetch cache miss/503 explicitly retained',
    scope: 'Keep the four-disc full Budokan product distinct from the seven-disc multi-tour box and any single-show edition. Price is historical catalogue metadata, not a player budget or guarantee of affordability.',
  },
  {
    id: 'AKB15-C750',
    claim: 'ORICON於2009-08-31報道SKE48 Team S於08-30在幕張Character Hobby 2009演出，並稱該場是高井つき奈最後舞台；同一篇卻寫她在「8月26日」AKB48武道館公演畢業。AKB官方早先行程列武道館為08-22及08-23，而同期觀眾日記把高井列在08-23午間畢業儀式；08-26日期未獲其餘活動來源支持，保留原文差異，不猜作者原意或活動結束日。',
    source_ids: ['AKB15-S758', 'AKB15-S504', 'AKB15-S755'],
    event_date: '2009-08-31',
    known_since: '2009-08-31',
    date_precision: 'ORICON article dated August 31 reports an August 30 event and separately prints August 26 as the Budokan graduation date; other schedule/attendee sources differ.',
    verification_status: 'contemporaneous_report_directly_opened_with_internal_cross_source_date_conflict',
    scope: 'Preserve the ORICON wording as source history and the conflict as unresolved. Do not convert August 26 into a confirmed AKB concert date or infer 高井つき奈’s exact activity end from this article.',
  },
];

const newEvents = [
  {
    id: 'akb-2009-budokan-added-matinee-announcement',
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2009-07-15',
    known_since: '2009-07-15',
    kind: 'sold_out_original_dates_and_added_matinee_notice',
    source_ids: ['AKB15-S752', 'AKB15-S504'],
    claim_ids: ['AKB15-C744', 'AKB15-C745'],
    verification_status: 'contemporary report says the original two dates sold out and an August 23 noon performance was added; ticket detail was still pending',
    actual_attendance: 'Announcement only; the added performance later appears in an attendee report. Ticket availability and player result are unknown.',
    playability: 'research_only; a player may hear the original plan, learn of the added slot, already be unable to attend, wait for sale details, or not encounter the news',
    scope_note: 'The first official schedule lists August 22 and 23 only. The added August 23 12:00 performance is a later announcement; no draw odds, ticket price, sale result or player access is inferred.',
    related_event_ids: ['akb-2009-team-shuffle-announcement'],
  },
  {
    id: 'akb-2009-budokan-first-performance-aug-22',
    generation: null,
    group_relation: 'AKB48首次登上日本武道館演出；同期報道記錄跨團體登台及媒體估算，不建完整出演名冊。',
    member_ids: [],
    member_names_ja: [],
    event_date: '2009-08-22',
    known_since: '2009-08-22',
    kind: 'completed_first_nippon_budokan_concert_with_media_estimates',
    source_ids: ['AKB15-S754', 'AKB15-S504'],
    claim_ids: ['AKB15-C744', 'AKB15-C746'],
    verification_status: 'contemporaneous Sponichi report directly opened; audience and participant numbers are explicitly attributed media estimates',
    actual_attendance: 'Performance completed. Sponichi reported about 10,000 people and 74 participants; the figures are that report’s counts, not a full cast or audited attendance.',
    playability: 'research_only; regional news, a friend’s report, missed coverage, or later archive recognition remain unimplemented routes',
    scope_note: 'The Sponichi count spans AKB48, research students and SKE48; do not force SKE/SDN alumni into AKB membership rows or infer that every listed group person appeared in every show.',
    related_event_ids: ['akb-2009-budokan-added-matinee-aug-23', 'akb-2009-budokan-performance-with-team-reorganization-aug-23'],
  },
  {
    id: 'akb-2009-budokan-added-matinee-aug-23',
    generation: null,
    group_relation: '同期觀眾日記把第三場記為午間追加公演，並記錄一場共享舞台及畢業儀式；個人姓名身分須分別標記。',
    member_ids: ['akb-person:067916cd31fc'],
    member_names_ja: ['佐伯美香'],
    event_date: '2009-08-23',
    known_since: '2009-08-23',
    kind: 'completed_added_matinee_with_source_attributed_farewell_context',
    source_ids: ['AKB15-S755', 'AKB15-S390', 'AKB15-S752'],
    claim_ids: ['AKB15-C745', 'AKB15-C747'],
    verification_status: 'one same-day attendee report gives 12:00–14:40 and three graduation-related ceremonies; official retrospective chronology dates 佐伯美香’s AKB48 departure to August 23; unresolved identity/cohort remains uncounted',
    actual_attendance: 'The attendee reports the added matinee occurred and records their own Mobile Fan Club ticket. This is not an official full cast or a general ticket rule.',
    playability: 'research_only; no player ticket, attendance, farewell memory, or relationship to the named members is inferred',
    scope_note: '佐伯美香 is the only AKB name linked as an uncounted identity candidate. 成瀬理沙 had left AKB48 earlier, and 高井つき奈 was a SKE48 member. The three ceremonies do not make all three current AKB members.',
    related_event_ids: ['akb-2009-budokan-first-performance-aug-22', 'akb-2009-budokan-performance-with-team-reorganization-aug-23', 'ske48-charahobby-makuhari-performance-2009-08-30'],
  },
  {
    id: 'akb-2009-budokan-performance-with-team-reorganization-aug-23',
    generation: null,
    group_relation: '8月23日日本武道館公演的WOWOW報道內容包含旧影像、歌曲、全員合唱及新體制發表；官方當日另一文獨立記錄新內閣公告。',
    member_ids: [],
    member_names_ja: [],
    event_date: '2009-08-23',
    known_since: '2009-08-23',
    kind: 'completed_2009-08-23_reported_performance_with_team_reorganization',
    source_ids: ['AKB15-S753', 'AKB15-S391'],
    claim_ids: ['AKB15-C377', 'AKB15-C748'],
    verification_status: 'WOWOW directly opened press release retrospectively describes August 23 show; exact performance slot is not specified by that source; official staff blog is same-day and slot-ambiguous',
    actual_attendance: 'The performance occurred according to the broadcaster’s retrospective report. No exact cast, player attendance, or universal audience reaction is inferred.',
    playability: 'research_only; group announcement, public report, later telecast and the player’s own access are distinct possible events',
    scope_note: 'Linked to the existing team-shuffle event, but not a duplicate member-topic row. Do not assign unnamed member reactions in the staff blog to real people.',
    related_event_ids: ['akb-2009-team-shuffle-announcement', 'akb-2009-budokan-added-matinee-aug-23', 'akb-2009-budokan-wowow-broadcast-scheduled-2009-10-31'],
  },
  {
    id: 'akb-2009-budokan-wowow-broadcast-scheduled-2009-10-31',
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2009-10-31',
    known_since: '2009-08-31',
    kind: 'exclusive_broadcaster_telecast_scheduled',
    source_ids: ['AKB15-S753'],
    claim_ids: ['AKB15-C748'],
    verification_status: 'WOWOW press release scheduled the August 23 footage for October 31 at 20:00; broadcast completion and regional reception not independently verified',
    actual_attendance: 'Not an in-person event. This row is a scheduled television access opportunity, not proof of broadcast completion or a player’s ability to receive WOWOW.',
    playability: 'research_only; subscription, locality, equipment, competing duties and actual awareness are not modeled',
    scope_note: 'Keep the 10/31 scheduled telecast separate from the live event and from the 11/1 official DVD catalogue release.',
    related_event_ids: ['akb-2009-budokan-performance-with-team-reorganization-aug-23', 'akb-2009-budokan-full-dvd-release-2009-11-01'],
  },
  {
    id: 'akb-2009-budokan-full-dvd-release-2009-11-01',
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2009-11-01',
    known_since: '2009-10-31',
    kind: 'official_full_concert_dvd_catalogue_release',
    source_ids: ['AKB15-S756', 'AKB15-S757'],
    claim_ids: ['AKB15-C749'],
    verification_status: 'official catalogue and release-notice search text list November 1 release; direct page fetches were cache miss and HTTP 503 respectively',
    actual_attendance: 'Product publication only. The four-disc full version is catalogued with all three shows and making footage at 15,048 yen before tax; purchase, stock, regional distribution and viewing are unknown.',
    playability: 'research_only; a player can have a separate low/no-cost route only if later sourced, otherwise may defer, borrow, skip or never meet the product',
    scope_note: 'Do not conflate the four-disc Budokan full version with the seven-disc Bunshin tour box or the third-show-only edition. The official displayed price is not a mandatory player cost.',
    related_event_ids: ['akb-2009-budokan-first-performance-aug-22', 'akb-2009-budokan-added-matinee-aug-23', 'akb-2009-budokan-performance-with-team-reorganization-aug-23', 'akb-2009-budokan-wowow-broadcast-scheduled-2009-10-31'],
  },
  {
    id: 'ske48-charahobby-makuhari-performance-2009-08-30',
    generation: null,
    group_relation: 'SKE48 Team S於幕張舉行Character Hobby活動舞台；ORICON稱此為高井つき奈最後舞台，並在日期描述中留下與武道館行程矛盾的8月26日。',
    member_ids: [],
    member_names_ja: ['高井つき奈'],
    event_date: '2009-08-30',
    known_since: '2009-08-31',
    kind: 'completed_ske48_team_s_event_report_with_date_conflict',
    source_ids: ['AKB15-S758'],
    claim_ids: ['AKB15-C750'],
    verification_status: 'ORICON directly reports the August 30 performance; its internal reference to an August 26 Budokan graduation conflicts with the official August 22/23 schedule and a same-day attendee report',
    actual_attendance: 'ORICON reports the event occurred and calls it 高井つき奈’s final stage; the linked graduation-date clause is conflicting and not adopted as a verified AKB48 event date.',
    playability: 'research_only; SKE48 regional audience reach, exact end-of-activity status and individual player awareness remain unknown',
    scope_note: 'This is an SKE48 event, not an AKB cohort event. Keep the ORICON claim as a source statement, do not infer that 高井つき奈 was an AKB member, and leave the source conflict visible.',
    related_event_ids: ['akb-2009-budokan-added-matinee-aug-23'],
  },
];

const saekiCandidate = {
  id: 'akb15-member-h131-saeki-budokan-matinee-067916cd31fc',
  generation: null,
  cohort: null,
  member_id: 'akb-person:067916cd31fc',
  member_name_ja: '佐伯美香',
  event_date: '2009-08-23',
  announcement_date: null,
  known_since: '2009-08-23',
  kind: 'named_subject_in_one_same_day_attendee_report_of_farewell_ceremony',
  topic_group: 'akb_2009_budokan_matinee_farewell_context',
  related_event_id: 'akb-2009-budokan-added-matinee-aug-23',
  source_ids: ['AKB15-S755', 'AKB15-S390'],
  claim_ids: ['AKB15-C747'],
  verification_status: 'official retrospective chronology dates departure to this day and one attendee report names her ceremony; existing cohort/identity conflict remains unresolved',
  content_sensitivity: 'public_group_farewell_metadata; no private member dialogue or emotional state inferred',
  member_year_counted: false,
  research_target_tier: 'cohort_or_identity_unresolved_uncounted',
  playability: 'research_only; no player attendance, member relationship or private farewell response is inferred',
  date_precision: 'The date is supported by the official retrospective chronology; the ceremony appears in one same-day attendee diary excerpt.',
  scope_note: '佐伯美香 remains a canonical identity candidate with unresolved cohort conflict; do not infer her cohort or add this record to verified member-year totals until the identity reconciliation is resolved.',
};

for (const source of newSources) {
  const old = sources.find((row) => row.id === source.id);
  if (old) source.claims = appendUnique(old.claims ?? [], ...source.claims);
}
const nextSources = upsert(sources, newSources);
const nextClaims = upsert(claims, newClaims);
const cleanedEvents = events.filter((row) => row.id !== 'akb-2009-budokan-final-performance-aug-23');
const nextEvents = upsert(cleanedEvents, newEvents);
const nextMemberEvents = upsert(memberEvents, [saekiCandidate]);

const oldScheduleSource = nextSources.find((row) => row.id === 'AKB15-S504');
if (oldScheduleSource) {
  oldScheduleSource.claims = appendUnique(oldScheduleSource.claims ?? [], 'AKB15-C744');
  oldScheduleSource.observed_via = 'Directly opened the official AKB48 blog post. It lists the planned August 11 Osaka, August 12 Nagoya, August 15 Fukuoka and August 22/23 Nippon Budokan dates, and separately announces Team A’s planned July 2–5 Japan Expo appearance. The original post timestamp is not displayed; this supports the initial schedule but not the later additional matinee or a player’s awareness.';
}
const officialChronology = nextSources.find((row) => row.id === 'AKB15-S390');
if (officialChronology) {
  officialChronology.claims = appendUnique(officialChronology.claims ?? [], 'AKB15-C747');
  officialChronology.observed_via = 'Read the current official 2010 chronology page, including its 2009 section. It lists the 2009-08-23 AKB104/new Naika event, 佐伯美香’s 2009-08-23 AKB48 departure, Team K「RESET」opening on 2010-03-12, Team B「シアターの女神」opening on 2010-05-21, and other history. It is a later retrospective, not evidence of original publication timing, a full roster or fan awareness.';
}

const h131 = {
  id: 'H131',
  subject: '2009日本武道館：原定兩日完售、追加午間場、三種現場與後看入口',
  year_range: '2009',
  claim_ids: newClaims.map((row) => row.id),
  claim_source: `${pack}/claims.json`,
  research_status: 'Official initial schedule, contemporary sold-out/added-show notice, first-day report, same-day matinee diary, broadcaster schedule and official DVD catalogue create a dated live-to-delayed-access chain. Counts, ticket experience and one SKE alumni timeline clause retain source limits/conflicts. One 佐伯美香 member candidate remains uncounted because the existing cohort identity is unresolved.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '保留官方Blog最初只列8月22／23兩日、7月15日同期報道稱兩日售罄後另加8月23日12時場、8月22日首日演出、23日午間追加場及同日另一場新體制報道（時段未明）、WOWOW預定10月31日播送、11月1日完整四碟DVD等不同日期。報道估算與一名觀眾的票務經驗都不得普遍化；三場cast不可由合計人數推回。DVD15,048円未稅是官方商品資料，不能成為必需玩家支出。佐伯美香只保留不計人年候選；成瀬理沙已較早離隊，高井つき奈屬SKE48。ORICON關於高井的8月26日武道館日期與官方22／23行程相衝突，保留unknown。玩家可因學生／工作／地域／家庭／新舊飯狀態而見到公告、等售票、錯過、延後電視或DVD回看、略過或不接觸，全部research-only；未改runtime／存檔／replay。',
  evidence: [
    `${pack}/sources.json`, `${pack}/claims.json`, `${pack}/events.json`, `${pack}/member-events.json`,
    'docs/research/akb-2009-budokan-extra-matinee-and-delayed-access-h131.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Do not claim the scheduled broadcast was completed, the ticket rules were universal, or the named SKE48 member entered the AKB member ledger.',
};
matrix.rows = upsert(matrix.rows, [h131]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, nextSources);
write(`${pack}/claims.json`, nextClaims);
write(`${pack}/events.json`, nextEvents);
write(`${pack}/member-events.json`, nextMemberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h131-apply-summary.json', {
  batch: 'H131',
  sources_added: newSources.length,
  claims_added: newClaims.length,
  group_events_added: newEvents.length,
  member_event_candidates_added: 1,
  counted_member_events_added: 0,
  new_verified_member_years: 0,
  totals: { sources: nextSources.length, claims: nextClaims.length, group_events: nextEvents.length, member_event_candidates: nextMemberEvents.length, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap },
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H131', sources_added: newSources.length, claims_added: newClaims.length, group_events_added: newEvents.length, member_event_candidates_added: 1, member_years_counted: 0, sources: nextSources.length, claims: nextClaims.length, group_events: nextEvents.length, member_event_candidates: nextMemberEvents.length, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap }));
