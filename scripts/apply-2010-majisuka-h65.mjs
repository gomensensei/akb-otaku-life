import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S445', title: 'AKB48官方新聞：ドラマ24《マジすか学園》記者發表及播出預告',
    url: 'https://www.akb48.co.jp/news/detailpage/6004', published_at: '2009-12-03',
    publication_date_status: 'Official AKB48 news page dated 2009-12-03; announces the press event held that day and a planned January 8, 2010 broadcast.',
    retrieved_at: '2026-10-26', source_level: 'A_official_group_announcement',
    observed_via: 'The official notice says a press conference was held that day, announces the planned January 8, 2010 start on TV Tokyo network every Friday 00:12–00:53, states TV Osaka would air Mondays three days later, and names 前田敦子、大島優子、篠田麻里子、小嶋陽菜 among the main cast. The schedule is an advance announcement; it does not prove reception in every prefecture or country.',
    content_sensitivity: 'public_broadcast_announcement_and_named_main_cast', claims: ['AKB15-C427'],
  },
  {
    id: 'AKB15-S446', title: 'テレビ東京《マジすか学園》NEWS官方歷史頁',
    url: 'https://www.tv-tokyo.co.jp/majisuka/news/index.html', published_at: null,
    publication_date_status: 'Archived page contains individual date labels from 2009-12 through 2010-03; original page publication/update history is not separately captured. Each dated entry is recorded at claim level.',
    retrieved_at: '2026-10-26', source_level: 'A_official_broadcaster_news_archive',
    observed_via: 'Official broadcaster entries cover the planned start, post-first-episode cast updates, mobile-site content, a Kanto-only Shinoda promo appearance, program songs, and final-episode mobile voice content. The site’s descriptions of board messages and downloads are attributed to its own staff, not independent audience measurement. Archived material metadata only; no page images or full protected media copied.',
    content_sensitivity: 'official_program_archive_and_audience_interaction_reporting', claims: ['AKB15-C428','AKB15-C429','AKB15-C431','AKB15-C436','AKB15-C437','AKB15-C438','AKB15-C441'],
  },
  {
    id: 'AKB15-S447', title: 'テレビ東京《マジすか学園》SPECIAL官方製作日誌',
    url: 'https://www.tv-tokyo.co.jp/majisuka/special/index.html', published_at: null,
    publication_date_status: 'Official archive with dated entries; original archive publication timestamp is unknown. Use only entry-level date labels visible on the page.',
    retrieved_at: '2026-10-26', source_level: 'A_official_broadcaster_production_diary',
    observed_via: 'Dated posts from 2010-01-13 to 2010-03-30 discuss the show launch, specific episode/story beats, staff-described viewer comments, named performers in fictional roles, the February 28 filming wrap reported March 5, and completion of the final broadcast. Staff commentary and feedback descriptions are not population-level fan consensus. No still images or full episode content copied.',
    content_sensitivity: 'official_production_commentary_and_public_role_coverage', claims: ['AKB15-C428','AKB15-C430','AKB15-C432','AKB15-C433','AKB15-C434','AKB15-C435','AKB15-C439'],
  },
  {
    id: 'AKB15-S448', title: 'テレビ東京《マジすか学園》CAST：学ラン（宮澤佐江）',
    url: 'https://www.tv-tokyo.co.jp/majisuka/cast/gakuran.html', published_at: null,
    publication_date_status: 'Official archived cast page; original publication date not stated. Used only to map the fictional role 学ラン to 宮澤佐江.',
    retrieved_at: '2026-10-26', source_level: 'A_official_cast_crosswalk',
    observed_via: 'The page labels 学ラン as 宮澤佐江 and gives a fictional character description. It does not establish the performer’s private personality.',
    content_sensitivity: 'fictional_character_to_performer_mapping', claims: ['AKB15-C430'],
  },
  {
    id: 'AKB15-S449', title: 'テレビ東京《マジすか学園》CAST：ブラック（柏木由紀）',
    url: 'https://www.tv-tokyo.co.jp/majisuka/cast/black.html', published_at: null,
    publication_date_status: 'Official archived cast page; original publication date not stated. Used only to map the fictional role ブラック to 柏木由紀.',
    retrieved_at: '2026-10-26', source_level: 'A_official_cast_crosswalk',
    observed_via: 'The page labels ブラック as 柏木由紀 and describes the fictional role. It is not evidence of the performer’s real personality.',
    content_sensitivity: 'fictional_character_to_performer_mapping', claims: ['AKB15-C433'],
  },
  {
    id: 'AKB15-S450', title: 'テレビ東京《マジすか学園》CAST：サド（篠田麻里子）',
    url: 'https://www.tv-tokyo.co.jp/majisuka/cast/sado.html', published_at: null,
    publication_date_status: 'Official archived cast page; original publication date not stated. Used only to map the fictional role サド to 篠田麻里子.',
    retrieved_at: '2026-10-26', source_level: 'A_official_cast_crosswalk',
    observed_via: 'The page labels サド as 篠田麻里子 and describes a fictional character. It does not prove private traits or actual member-to-fan behavior.',
    content_sensitivity: 'fictional_character_to_performer_mapping', claims: ['AKB15-C433'],
  },
  {
    id: 'AKB15-S451', title: 'テレビ東京《マジすか学園》CAST：優子（大島優子）',
    url: 'https://www.tv-tokyo.co.jp/majisuka/cast/yuko.html', published_at: null,
    publication_date_status: 'Official archived cast page; original publication date not stated. Used only to map the fictional role 優子 to 大島優子.',
    retrieved_at: '2026-10-26', source_level: 'A_official_cast_crosswalk',
    observed_via: 'The page labels 優子 as 大島優子 and describes the fictional role. Its plot description is not a statement about the actor’s health.',
    content_sensitivity: 'fictional_character_to_performer_mapping', claims: ['AKB15-C433'],
  },
  {
    id: 'AKB15-S452', title: 'テレビ東京《マジすか学園》CAST：トリゴヤ（小嶋陽菜）',
    url: 'https://www.tv-tokyo.co.jp/majisuka/cast/torigoya.html', published_at: null,
    publication_date_status: 'Official archived cast page; original publication date not stated. Used only to map the fictional role トリゴヤ to 小嶋陽菜.',
    retrieved_at: '2026-10-26', source_level: 'A_official_cast_crosswalk',
    observed_via: 'The page labels トリゴヤ as 小嶋陽菜 and describes the fictional role. The description must not be generalized to the performer.',
    content_sensitivity: 'fictional_character_to_performer_mapping', claims: ['AKB15-C435'],
  },
  {
    id: 'AKB15-S453', title: 'テレビ東京《マジすか学園》CAST：ゲキカラ（松井玲奈）',
    url: 'https://www.tv-tokyo.co.jp/majisuka/cast/gekikara.html', published_at: null,
    publication_date_status: 'Official archived cast page; original publication date not stated. Used only to map the fictional role ゲキカラ to 松井玲奈.',
    retrieved_at: '2026-10-26', source_level: 'A_official_cast_crosswalk',
    observed_via: 'The page labels ゲキカラ as 松井玲奈. Matsui Rena is an SKE48 performer and is not added to the AKB numbered-generation candidate matrix by this report; a separate canonical membership path is not present in the current ledger.',
    content_sensitivity: 'fictional_character_to_performer_mapping_and_membership_scope_gap', claims: ['AKB15-C434'],
  },
  {
    id: 'AKB15-S454', title: 'AKB48官方新聞：豪華版《マジすか学園》DVD-BOX會場預約及限定特典',
    url: 'https://www.akb48.co.jp/news/detailpage/5733', published_at: '2010-03-21',
    publication_date_status: 'Official AKB48 notice dated 2010-03-21; says advance booking starts March 22 at listed shops and venues.',
    retrieved_at: '2026-10-26', source_level: 'A_official_product_and_sales_notice',
    observed_via: 'Lists the ¥21,000 tax-included / ¥20,000 pre-tax deluxe box, five DVDs, 86-page making booklet, 48-page character guide, ten random photos, and a student-handbook preorder bonus. Named booking routes include the Akihabara shop, Big Sight photo-event sales (photo-session ticket required), and Yokohama Arena concert booths. The page documents announced access and price, not each person’s purchase, stock, travel, or receipt.',
    content_sensitivity: 'historical_product_price_random_goods_and_location_gated_booking', claims: ['AKB15-C440'],
  },
  {
    id: 'AKB15-S455', title: 'AKB48官方產品頁：《マジすか学園》スペシャルDVD-BOX',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=158', published_at: '2010-05-28',
    publication_date_status: 'Official discography page gives 2010-05-28 as release date; page archival timestamp itself is not specified.',
    retrieved_at: '2026-10-26', source_level: 'A_official_discography_and_product_contents',
    observed_via: 'The official product page lists five discs: episodes 1–12 across four discs and a fifth making disc. It also describes bonus items for deluxe editions. No protected video, stills, or booklet pages are copied.',
    content_sensitivity: 'historical_release_date_and_official_product_contents', claims: ['AKB15-C441'],
  },
];

const claims = [
  {
    id: 'AKB15-C427', claim: 'AKB48官方頁於2009-12-03記錄《マジすか学園》記者發表，預告節目於2010-01-08起逢星期五深夜0:12至0:53在テレビ東京系列播出，TV大阪安排星期一、即三日後播出；主要出演者列前田敦子、大島優子、篠田麻里子、小嶋陽菜。這是播出安排及記者發表記錄，不能推出所有日本都可當晚收看。',
    source_ids: ['AKB15-S445'], event_date: '2009-12-03', known_since: '2009-12-03', date_precision: 'Official announcement date and planned time slot are explicit; local reception outside the named Osaka delay is not mapped.', verification_status: 'verified_official_advance_announcement; actual_future_broadcast_not_yet_observable_at_notice_date',
    scope: 'Use 2009 as the announcement year. Do not move the premiere to December 2009 or assume overseas availability; the source explicitly gives a three-day TV Osaka delay.',
  },
  {
    id: 'AKB15-C428', claim: '電視東京NEWS於2010-01-10明言首集已播，配合AKB48官方此前公告的2010-01-08深夜0:12首播安排，確認首集按預告窗口前後播出；電視東京1月13日製作日誌亦稱節目已開始。這只能確認節目首播，不能推論每一集都在每個地域按原表播映。',
    source_ids: ['AKB15-S445','AKB15-S446','AKB15-S447'], event_date: '2010-01-08', known_since: '2010-01-10', date_precision: 'Official advance schedule is Jan 8; Jan 10 post-first-episode and Jan 13 launch posts confirm broadcast had started, but this batch does not establish exact local transmission logs.', verification_status: 'official_schedule_and_post-premiere_archive_confirm_first_episode; prefecture_level_carriage_unknown',
    scope: 'Model a premiere as a shared cultural window with individual reception conditional on local channel, household access, sleep, school/work and later catch-up; do not assume every episode or household could receive the show.',
  },
  {
    id: 'AKB15-C429', claim: '2010-01-10電視東京官方頁表示首集後收到「何時會有那位成員出場」等留言，並稱會在每回播出後更新CAST；部分角色因劇情安排會在登場回播後才更新。這是官方網站對其留言板反應的自我報告，不是粉絲普查或留言總數。',
    source_ids: ['AKB15-S446'], event_date: '2010-01-10', known_since: '2010-01-10', date_precision: 'The page carries an explicit 2010-01-10 archive date.', verification_status: 'official_site_reports_cast_questions_and_update_policy; audience_scale_unmeasured',
    scope: 'A player can follow official cast reveals, avoid spoilers, trade guesses with friends, discover the update later, or not follow the website. The game should not assert the player authored a real archived post.',
  },
  {
    id: 'AKB15-C430', claim: '電視東京官方製作日誌於2010-01-26以「前田vs学ラン」回顧一場已播情節，稱有觀眾留言讚學ラン帥氣、前田強，並由官方文字稱讚宮澤佐江演繹學ラン。這是官方網站歸述的觀眾留言與製作方評語；角色設定不等於宮澤本人的私人性格。',
    source_ids: ['AKB15-S447','AKB15-S448'], event_date: '2010-01-26', known_since: '2010-01-26', date_precision: 'Dated post follows the episode and describes the completed fictional matchup.', verification_status: 'official_post_episode_story_and_attributed_viewer_comment; not_population_consensus',
    scope: 'Keep the in-drama rivalry distinct from the performers. Player reactions are fictional personal responses; no member speaks directly to the player.',
  },
  {
    id: 'AKB15-C431', claim: '電視東京官方NEWS於2010-02-02預告篠田麻里子出演《イツザイS》，安排2月8日深夜1時播出並標明只在關東地域播映；2月8日頁面再次作當日提醒。這證明官方宣傳及地域標示，不是獨立播後監測或關東所有家庭都能收看的證據。',
    source_ids: ['AKB15-S446','AKB15-S450'], event_date: '2010-02-08', known_since: '2010-02-02', date_precision: 'Advance notice is dated Feb 2; same-day official reminder is dated Feb 8; no separate post-broadcast confirmation located in this batch.', verification_status: 'official_regional_appearance_announcement_and_same_day_listing; actual_transmission_unverified',
    scope: 'This is a Kanto-only scheduled media path. Other regions may hear about it later; do not turn the official schedule into confirmed viewing or nationwide access.',
  },
  {
    id: 'AKB15-C432', claim: '電視東京官方日誌於2010-02-17回顧第6話的シブヤ登場與前田／だるま故事，並稱扮演シブヤ的板野友美演繹出色、其簽名色紙是當週官方問答贈品。這是製作方的公開稱讚及一項節目贈品公告；未提供応募資格、応募數或中選率。',
    source_ids: ['AKB15-S447'], event_date: '2010-02-17', known_since: '2010-02-17', date_precision: 'Dated post explicitly discusses the completed sixth episode and a current-week quiz gift.', verification_status: 'official_post_episode_commentary_and_gift_notice; draw_rules_and_outcome_unknown',
    scope: 'A player might watch, read the recap, enter only if eligible, or skip it. Do not infer that the player entered/won or that official praise represents all viewers.',
  },
  {
    id: 'AKB15-C433', claim: '電視東京官方日誌2010-02-25稱第7話已播，並回顧ブラック由柏木由紀演繹、前田首次微笑，以及優子與サド關係的起點。優子、サド、ブラック的演員對照由電視東京官方角色頁補足。故事關係是虛構角色設定，不是成員真實關係或私人性格。',
    source_ids: ['AKB15-S447','AKB15-S449','AKB15-S450','AKB15-S451'], event_date: '2010-02-25', known_since: '2010-02-25', date_precision: 'Official diary identifies the completed seventh episode and the character beats on Feb 25.', verification_status: 'official_post_episode_summary_and_official_role_crosswalk; fictional_roles_only',
    scope: 'Allow different players to latch onto an ensemble, one performance, or the serialized relationship; never model the fictional role bond as the actors’ real relationship.',
  },
  {
    id: 'AKB15-C434', claim: '電視東京官方日誌於2010-03-03回顧前田與ゲキカラ一戰，稱松井さん演繹ゲキカラ出色，並貼出拍攝後的笑容照片。角色頁將ゲキカラ對應松井玲奈；她在此屬SKE48出演者，本批未把她新增為AKB數字期別成員，因目前canonical membership ledger沒有相應路徑。',
    source_ids: ['AKB15-S447','AKB15-S453'], event_date: '2010-03-03', known_since: '2010-03-03', date_precision: 'Dated official post recaps the preceding episode; character page identifies Matsui Rena but gives no original publication date.', verification_status: 'official_story_and_role_mapping_verified; akb_member_path_not_in_current_ledger',
    scope: 'Retain 松井玲奈 in group/episode research and mark the cross-group roster gap; do not invent an AKB cohort or imply the fictional character is the real member.',
  },
  {
    id: 'AKB15-C435', claim: '電視東京官方日誌於2010-03-10回顧トリゴヤ相關故事，並直接稱小嶋陽菜完成了角色的兩面性演繹；官方角色頁亦把トリゴヤ對應小嶋陽菜。這是戲劇角色與官方製作方評語，不是對成員私人性格的判斷。',
    source_ids: ['AKB15-S447','AKB15-S452'], event_date: '2010-03-10', known_since: '2010-03-10', date_precision: 'Official post is dated March 10 and describes the aired story and character performer.', verification_status: 'official_post_episode_commentary_and_role_crosswalk_verified',
    scope: 'A fan-life event may arise through an episode, recap, or later DVD; use role-language as fictional media context only.',
  },
  {
    id: 'AKB15-C436', claim: '電視東京官方NEWS記錄專屬手機頁於2010-01-29開始提供第一批《マジすか学園》內容，並明言該批免費；2月5日第二批包括語音與圖像，官方亦稱免費。公告沒有列出玩家的手機相容性、流量費、海外可用性或各電訊商條件。',
    source_ids: ['AKB15-S446'], event_date: '2010-01-29', known_since: '2010-01-29', date_precision: 'First and second content-drop dates are explicitly labelled in the official archive.', verification_status: 'official_mobile_content_release_and_free_content_announcement; device_carrier_data_costs_unknown',
    scope: 'Keep content price as announced while leaving access and connectivity conditional. A player may save a low-cost ringtone/image, borrow no one’s device, or discover the archive later.',
  },
  {
    id: 'AKB15-C437', claim: '電視東京官方NEWS於2010-02-12推介手機「着うた」配信，並稱《桜の栞》及《マジスカロックンロール》已提供。頁面沒有說明本次着うた是否免費、付費方式、流量費或境外接取條件，因此不把1月免費圖片／語音公告套用到此內容。',
    source_ids: ['AKB15-S446'], event_date: '2010-02-12', known_since: '2010-02-12', date_precision: 'Official archive entry is dated 2010-02-12.', verification_status: 'official_mobile_music_content_notice; price_and_access_terms_unknown',
    scope: 'A song becoming a phone alarm or ringtone can be a small fan-life touchpoint, but the game must leave cost, carrier access and player choice open.',
  },
  {
    id: 'AKB15-C438', claim: '電視東京官方NEWS記錄由2010-02-20開始逐話追加劇中着ボイス與待ち受け，3月5日及12日再分批追加，3月19日及最終回3月26日亦有新配信公告；3月26日頁面稱可能是最後一次此類通知。這是節目官方網站列出的內容發佈節奏，不證明每位玩家實際下載或無限期可取。',
    source_ids: ['AKB15-S446'], event_date: '2010-02-20', known_since: '2010-02-20', date_precision: 'Archive contains dated release notices on Feb 20, Feb 26, Mar 5, Mar 12, Mar 19 and Mar 26.', verification_status: 'official_serial_mobile_release_notices; individual_download_and_long_term_availability_unknown',
    scope: 'This is an episodic follow-along mechanic: tune in, check updates later, wait for several episodes, or let the window pass. Do not invent member-specific replies or assume the service remains available today.',
  },
  {
    id: 'AKB15-C439', claim: '電視東京官方製作日誌於2010-03-05表示拍攝已於2月28日完成，並提到動作場面令拍攝者與演員都更辛苦。這是製作日誌的工作量描述，沒有提供逐人排班、受傷資料或實際工時，亦不應推成所有演員的私人經歷。',
    source_ids: ['AKB15-S447'], event_date: '2010-02-28', known_since: '2010-03-05', date_precision: 'Production diary dates the wrap to Feb 28 and reports it on Mar 5.', verification_status: 'official_production_wrap_report; per_member_work_hours_and_health_details_unknown',
    scope: 'May support a later reflection about an ambitious project reaching completion; not a player-facing member message or a medical/workload claim about an individual.',
  },
  {
    id: 'AKB15-C440', claim: 'AKB48官方於2010-03-21公布豪華版《マジすか学園》DVD-BOX自翌日起於秋葉原店、指定活動／演唱會會場預約，售價21,000円含稅；東京ビッグサイト會場預約須持攝影會參加券，橫浜アリーナ只在公告時段設會場商品櫃位。豪華版含隨機生寫真，預約特典是附角色貼紙的學生手冊。這些安排有價格和地點門檻，不保證有貨、購買或玩家能到場。',
    source_ids: ['AKB15-S454'], event_date: '2010-03-22', known_since: '2010-03-21', date_precision: 'Notice is March 21; listed sales begin March 22 at specific windows/venues.', verification_status: 'official_product_preorder_terms_verified; player_access_purchase_and_stock_unknown',
    scope: 'Separate collecting pressure from story attachment: an admirer may buy, budget for a future release, choose standard edition, borrow/watch elsewhere, or pass. Random photos are not guaranteed member contact or investment value.',
  },
  {
    id: 'AKB15-C441', claim: 'AKB48官方唱片頁列《マジすか学園》スペシャルDVD-BOX於2010-05-28發售，五張DVD把全12話分在前四張，另有一張making映像。作品由深夜播映延伸到可保存的商品媒體；官方產品文案不證明每個家庭都購買或觀看。',
    source_ids: ['AKB15-S455','AKB15-S446'], event_date: '2010-05-28', known_since: '2010-05-28', date_precision: 'Official discography gives the release date and disc breakdown; official archive notes the release on that date.', verification_status: 'official_release_date_and_product_structure_verified; individual_purchase_unknown',
    scope: 'Allow a later catch-up route for a fan who missed midnight television, while retaining budget, region, playback device, household and no-purchase branches.',
  },
];

const memberIndex = new Map(read('data/research/2026-10-25-member-chronology/staged-members.json').map((row) => [row.name_ja, row]));
const tierNames = new Set(read(`${base}/member-priority-tiers.json`).historical_kami8.member_names_ja);
const membership = new Map();
for (const name of ['前田敦子','大島優子','篠田麻里子','小嶋陽菜','板野友美','宮澤佐江','柏木由紀']) {
  const person = memberIndex.get(name);
  if (!person?.id) throw new Error(`Missing canonical member identity for ${name}`);
  membership.set(name, {
    id: person.id,
    cohort: person.cohort,
    generation: Number.parseInt(person.cohort, 10),
    tier: tierNames.has(name) ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
  });
}

const definitions = [
  { id:'akb-2009-majisuka-press-announcement', date:'2009-12-03', known:'2009-12-03', kind:'official_drama_press_announcement_and_main_cast', names:['前田敦子','大島優子','篠田麻里子','小嶋陽菜'], sources:['AKB15-S445'], claims:['AKB15-C427'], status:'official_advance_announcement; named cast and planned schedules verified', access:'The official notice names a TV Tokyo network schedule and a TV Osaka three-day delay; other regional carriage and international access remain unknown.' },
  { id:'akb-2010-majisuka-premiere-and-serial-cast-reveal', date:'2010-01-08', known:'2010-01-10', kind:'first_broadcast_and_following_cast_reveal_loop', names:['前田敦子','大島優子','篠田麻里子','小嶋陽菜'], sources:['AKB15-S445','AKB15-S446','AKB15-S447'], claims:['AKB15-C428','AKB15-C429'], status:'planned Jan 8 slot plus official post-premiere entries; region-level access unknown', access:'A player may watch the midnight slot if locally available, wait for the named three-day TV Osaka delay where applicable, follow web cast updates, avoid spoilers, or miss the series.' },
  { id:'akb-2010-majisuka-maeda-vs-gakuran', date:'2010-01-26', known:'2010-01-26', kind:'post_episode_maeda_vs_gakuran_and_site_reported_reactions', names:['前田敦子','宮澤佐江'], sources:['AKB15-S447','AKB15-S448'], claims:['AKB15-C430'], status:'official post-episode story and attributed feedback; fictional roles only', access:'The reported excitement belongs to the official site’s account of comments, not a universal fan response.' },
  { id:'akb-2010-shinoda-itsuzai-s-kanto-promo', date:'2010-02-08', known:'2010-02-02', kind:'scheduled_kanto_only_external_program_promotion', names:['篠田麻里子'], sources:['AKB15-S446','AKB15-S450'], claims:['AKB15-C431'], status:'official advance and same-day notices; actual telecast not independently verified', access:'Source explicitly says Kanto-region only; other places may encounter a later recap, hear a friend discuss it, or have no access.' },
  { id:'akb-2010-majisuka-episode6-shibuya', date:'2010-02-17', known:'2010-02-17', kind:'episode6_shibuya_performance_and_official_gift_quiz', names:['板野友美'], sources:['AKB15-S447'], claims:['AKB15-C432'], status:'official post-episode story and performer praise; quiz outcome and player entry unknown', access:'Local late-night viewing, next-day production notes, a friend’s spoiler, or no encounter are all plausible.' },
  { id:'akb-2010-majisuka-episode7-black-yuko-sado', date:'2010-02-25', known:'2010-02-25', kind:'episode7_black_performance_and_yuko_sado_story_origin', names:['柏木由紀','大島優子','篠田麻里子','前田敦子'], sources:['AKB15-S447','AKB15-S449','AKB15-S450','AKB15-S451'], claims:['AKB15-C433'], status:'official post-episode story and official role crosswalks; drama characters are fictional', access:'An ensemble story can spark interest in one performance or in the serial plot; never convert character bonds into real-member relationships.' },
  { id:'akb-2010-majisuka-maeda-vs-gekikara', date:'2010-03-03', known:'2010-03-03', kind:'post_episode_maeda_vs_gekikara_and_matsui_role_praise', names:['前田敦子'], sources:['AKB15-S447','AKB15-S453'], claims:['AKB15-C434'], status:'official story and role mapping verified; Matsui Rena is outside the current AKB cohort ledger', access:'Group-level episode topic includes 松井玲奈; no unsupported AKB cohort record is created.' },
  { id:'akb-2010-majisuka-torigoya-kojima-performance', date:'2010-03-10', known:'2010-03-10', kind:'torigoya_story_and_official_kojima_performance_comment', names:['小嶋陽菜','前田敦子'], sources:['AKB15-S447','AKB15-S452'], claims:['AKB15-C435'], status:'official post-episode commentary and role crosswalk verified; role remains fictional', access:'The player may meet this through the broadcast, staff diary or later DVD; no player-to-member contact is implied.' },
  { id:'akb-2010-majisuka-free-mobile-content', date:'2010-01-29', known:'2010-01-29', kind:'first_and_second_free_mobile_content_drops', names:[], sources:['AKB15-S446'], claims:['AKB15-C436'], status:'official site reports first and second content drops as free; actual user reach/access unknown', access:'Free content is distinct from mobile data, device compatibility, network fees or overseas access.' },
  { id:'akb-2010-majisuka-mobile-chakuuta', date:'2010-02-12', known:'2010-02-12', kind:'official_mobile_chakuuta_song_distribution_notice', names:[], sources:['AKB15-S446'], claims:['AKB15-C437'], status:'official content notice; price and carrier requirements unknown', access:'A player can make a song part of an everyday phone routine only if the feature and access are available to them.' },
  { id:'akb-2010-majisuka-mobile-voice-serial', date:'2010-02-20', known:'2010-02-20', kind:'episode_voice_and_wallpaper_mobile_release_series', names:[], sources:['AKB15-S446'], claims:['AKB15-C438'], status:'multiple dated official release notices; long-term availability and individual downloads unknown', access:'Follow each weekly drop, collect a few, wait until the finale, or miss the temporary-feeling rhythm; do not imply today’s service is still active.' },
  { id:'akb-2010-majisuka-filming-wrap', date:'2010-02-28', known:'2010-03-05', kind:'official_production_wrap_report', names:[], sources:['AKB15-S447'], claims:['AKB15-C439'], status:'official diary reports a Feb 28 wrap on Mar 5; individual schedules and health not supplied', access:'A later behind-the-scenes reflection can deepen a fan’s sense of production scale without asserting private knowledge.' },
  { id:'akb-2010-majisuka-dvd-preorder', date:'2010-03-22', known:'2010-03-21', kind:'deluxe_dvd_preorder_with_venue_and_price_gates', names:[], sources:['AKB15-S454'], claims:['AKB15-C440'], status:'official preorder price, terms and location windows; individual availability/purchase unknown', access:'An expensive deluxe set, random bonus photos and a photo-ticket-gated venue create budget/travel trade-offs; standard edition and no-buy paths remain.' },
  { id:'akb-2010-majisuka-dvd-release', date:'2010-05-28', known:'2010-05-28', kind:'official_five_disc_twelve_episode_dvd_release', names:[], sources:['AKB15-S446','AKB15-S455'], claims:['AKB15-C441'], status:'official release date and contents verified; individual purchase and viewing unknown', access:'A later viewing route can reconnect a fan who missed late-night television, subject to budget, device and household access.' },
];

const events = definitions.map((row) => ({
  id: row.id, generation: null,
  member_ids: row.names.map((name) => membership.get(name).id), member_names_ja: row.names,
  event_date: row.date, known_since: row.known, kind: row.kind,
  source_ids: row.sources, claim_ids: row.claims,
  verification_status: row.status,
  actual_attendance: 'No evidence here establishes any fictional player’s viewing, purchase, mobile access, entry, or attendance.',
  playability: 'research_only; media access depends on time, channel, device, household, local carriage, cost and the player’s choices; later discovery, no exposure and opt-out remain valid.',
  scope_note: row.access,
}));

const memberSpecs = [
  ['2009-12-03','official_drama_main_cast_announcement','akb-2009-majisuka-press-announcement',['AKB15-S445'],['AKB15-C427'],'Named in official advance cast announcement; this is the announcement topic, not proof of watching the drama.'],
  ['2010-01-08','first_episode_and_serial_cast_reveal_topic','akb-2010-majisuka-premiere-and-serial-cast-reveal',['AKB15-S445','AKB15-S446'],['AKB15-C428','AKB15-C429'],'Named in official main-cast notice linked to the completed premiere and official cast-update loop; no player viewing inferred.'],
];
const memberRows = [];
const makeCandidate = (name, eventDate, topic, sourceIds, claimIds, role, knownSince = eventDate, status = 'official_public_topic_verified; player exposure not inferred') => {
  const person = membership.get(name);
  const group = definitions.find((row) => row.id === topic);
  memberRows.push({
    id: `akb15-member-${topic}-${name}`, generation: person.generation, cohort: person.cohort,
    member_id: person.id, member_name_ja: name, event_date: eventDate, announcement_date: group.known, known_since: knownSince,
    kind: group.kind, participation_role: role,
    topic_group: topic, related_event_id: topic, related_event_ids: [topic],
    source_ids: sourceIds, claim_ids: claimIds, verification_status: status,
    content_sensitivity: 'publicly_reported_fictional_role_or_official_group_media_topic', member_year_counted: true,
    research_target_tier: person.tier,
    playability: 'research_only; public media topic only; do not infer player exposure, private personality, member-to-player dialogue, affection or actual attendance.',
    date_precision: 'Event or announcement timing follows the cited official page; where an original archive publication timestamp is not stated, the claim-level dated entry is used.',
    scope_note: `${role} Drama character descriptions and audience response remain fictional or source-attributed; they are not claims about ${name}’s private self or personal relationship with a fan.`,
  });
};

for (const name of ['前田敦子','大島優子','篠田麻里子','小嶋陽菜']) makeCandidate(name, '2009-12-03', 'akb-2009-majisuka-press-announcement', ['AKB15-S445'], ['AKB15-C427'], 'Named as a principal cast member in the dated official drama announcement.');
for (const name of ['前田敦子','大島優子','篠田麻里子','小嶋陽菜']) makeCandidate(name, '2010-01-08', 'akb-2010-majisuka-premiere-and-serial-cast-reveal', ['AKB15-S445','AKB15-S446'], ['AKB15-C428','AKB15-C429'], 'Named principal cast linked to the officially reported premiere and cast-reveal cycle.', '2010-01-10', 'official_post-premiere_cycle_and_advance_cast_names_verified; viewer access not inferred');
makeCandidate('前田敦子','2010-01-26','akb-2010-majisuka-maeda-vs-gakuran',['AKB15-S447'],['AKB15-C430'],'Central performer in the officially recapped fictional matchup.');
makeCandidate('宮澤佐江','2010-01-26','akb-2010-majisuka-maeda-vs-gakuran',['AKB15-S447','AKB15-S448'],['AKB15-C430'],'Performer named in the official post-episode praise for the fictional role 学ラン.');
makeCandidate('篠田麻里子','2010-02-08','akb-2010-shinoda-itsuzai-s-kanto-promo',['AKB15-S446','AKB15-S450'],['AKB15-C431'],'Subject of an official scheduled external-program announcement explicitly limited to Kanto; counted as the public announcement topic, not confirmed viewing.','2010-02-02','official_regional_appearance_announcement; actual_transmission_not_independently_verified');
makeCandidate('板野友美','2010-02-17','akb-2010-majisuka-episode6-shibuya',['AKB15-S447'],['AKB15-C432'],'Performer praised by the official diary for the fictional role シブヤ.');
for (const name of ['柏木由紀','大島優子','篠田麻里子','前田敦子']) makeCandidate(name,'2010-02-25','akb-2010-majisuka-episode7-black-yuko-sado',['AKB15-S447',...(name==='柏木由紀'?['AKB15-S449']:[]),...(name==='篠田麻里子'?['AKB15-S450']:[]),...(name==='大島優子'?['AKB15-S451']:[])],['AKB15-C433'],`Named in the official diary’s episode-seven fictional-story/performance recap${name==='柏木由紀'?' and official role crosswalk':''}.`);
makeCandidate('前田敦子','2010-03-03','akb-2010-majisuka-maeda-vs-gekikara',['AKB15-S447'],['AKB15-C434'],'Named in the official diary’s recap of the fictional matchup; Matsui Rena is kept in the group event but outside the current AKB cohort ledger.');
for (const name of ['小嶋陽菜','前田敦子']) makeCandidate(name,'2010-03-10','akb-2010-majisuka-torigoya-kojima-performance',['AKB15-S447',...(name==='小嶋陽菜'?['AKB15-S452']:[])],['AKB15-C435'],name==='小嶋陽菜'?'Performer praised for the fictional role トリゴヤ.':'Named as the other performer in the official fictional-episode recap.');

write(`${base}/sources.json`, upsert(read(`${base}/sources.json`), sources));
write(`${base}/claims.json`, upsert(read(`${base}/claims.json`), claims));
write(`${base}/events.json`, upsert(read(`${base}/events.json`), events));
write(`${base}/member-events.json`, upsert(read(`${base}/member-events.json`), memberRows));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H65', subject: '2009–2010年《マジすか学園》：深夜ドラマ、CAST留言更新、官方製作日誌、地域宣傳、手機內容與DVD延伸', year_range: '2009–2010',
  claim_ids: claims.map((row) => row.id),
  research_status: 'Eleven official sources cover the 2009 main-cast announcement, planned/confirmed series run, official post-episode audience/cast-update commentary, five named AKB performers’ fictional-role topics, a Kanto-only Shinoda promotion, mobile content cadence, wrap date, venue-gated DVD preorder and five-disc release. Matsui Rena is named and role-mapped but not forced into the AKB cohort ledger. Scheduled reception, region carriage, mobile access, player viewing/purchase and audience scale remain unresolved.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep Dec 3 2009 announcement separate from Jan 8 2010 premiere; preserve TV Osaka’s stated three-day delay and do not infer full Japan/overseas reception. Treat website comments as TV Tokyo’s report, not population consensus. Separate fictional character concepts from the real performers. Count only the dated announcement, post-episode coverage and reported media topics; do not claim player viewing or member-private interaction. Keep Kanto-only ItuzaiS notice schedule distinct from confirmed transmission. Mobile first/second-wave content was announced free, but device/carrier/data/overseas terms remain unknown; do not extend free terms to chakuuta. DVD deluxe preorder costs ¥21,000 tax-included, includes random photos and named venue/time gates; preserve cheaper/no-buy/catch-up routes, budget and schedule constraints. The DVD page confirms a May 28 release with 12 episodes and a making disc, but not individual purchase. Creative player branches are research-only; runtime unchanged.',
  evidence: [`${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, `${base}/member-events.json`, 'docs/research/akb-2009-2010-majisuka-gakuen-cross-media.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. No episode stills or full protected media are copied. Exact prefecture-level original-broadcast access, overseas access, board archive, viewer counts, mobile service terms, episode-by-episode full cast and individual player exposure are unknown.',
}]);
matrix.counts = {
  ...matrix.counts,
  checks: matrix.rows.length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length,
};
write(matrixPath, matrix);

console.log(JSON.stringify({
  sources_added: sources.length,
  claims_added: claims.length,
  group_events_added: events.length,
  member_event_candidates_added: memberRows.length,
  counted_topics_added: memberRows.filter((row) => row.member_year_counted).length,
  topic_groups: [...new Set(memberRows.map((row) => row.topic_group))].length,
  matrix: matrix.counts,
}, null, 2));
