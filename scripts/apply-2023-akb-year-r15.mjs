import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const write = (p, v) => writeFileSync(resolve(root, p), JSON.stringify(v, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => {
  const byId = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) byId.set(row.id, { ...byId.get(row.id), ...row });
  return [...byId.values()];
};
const base = 'data/research/2026-10-25-akb-milestones';
const S = (n, title, url, published, dateStatus, level, observed, claimNumbers, sensitivity = 'public_group_event_history') => ({
  id: 'AKB15-S' + n, title, url, published_at: published, publication_date_status: dateStatus,
  retrieved_at: '2026-10-25', source_level: level, observed_via: observed,
  content_sensitivity: sensitivity, claims: claimNumbers.map((id) => 'AKB15-C' + id),
});
const C = (n, text, sourceNumbers, eventDate, knownSince, precision, status, scope) => ({
  id: 'AKB15-C' + n, claim: text,
  source_ids: sourceNumbers.map((id) => typeof id === 'number' ? 'AKB15-S' + id : id),
  event_date: eventDate, known_since: knownSince, date_precision: precision,
  verification_status: status, scope,
});
const sources = [
  S(206, 'AKB48官方：61st單曲與EMI移籍、選拔名單', 'https://www.akb48.co.jp/news/detailpage/185934309', '2023-02-27', 'dated official single announcement', 'A_official_music_announcement', 'Sets April 26 release, Universal Music/EMI Records transfer, 16 selections, 本田仁美 center and first selections 平田侑希、山﨑空. 柏木由紀 appears in the lineup. It proves neither listening nor purchase.', [202]),
  S(207, 'AKB48官方：18期生公開亮相直播預告', 'https://www.akb48.co.jp/news/detailpage/194197339', '2023-04-04', 'dated official advance schedule', 'A_official_cohort_introduction_schedule', 'Schedules the 18期 unveiling for April 9; this is a public notice, not proof a player could access every platform.', [203]),
  S(208, 'AKB48官方：18期生公開亮相名單回顧', 'https://www.akb48.co.jp/news/detailpage/195320812', '2023-04-10', 'dated official post-event roster notice', 'A_official_cohort_roster_and_event_recap', 'Confirms the April 9 event and names 秋山由奈、新井彩永、工藤華純、久保姫菜乃、迫由芽実、成田香姫奈、八木愛月、山口結愛. Individual player viewing is unknown.', [203, 205]),
  S(209, 'AKB48官方：17期各成員SNS帳號公開', 'https://www.akb48.co.jp/news/detailpage/195581060', '2023-04-10', 'dated official social-account notice', 'A_official_member_social_account_notice', 'Lists individual Instagram accounts for 17期 and their generation TikTok channel. Account publication is not evidence of a fan follow.', [204]),
  S(210, 'AKB48官方：18期生個別SHOWROOM開始', 'https://www.akb48.co.jp/news/detailpage/200636325', null, 'official notice; original publication date not retained in accessible metadata', 'A_official_member_stream_schedule', 'Schedules individual 18期 SHOWROOM streams from May 3. Keep the activity date, not an invented notice or discovery date.', [206]),
  S(211, 'AKB48官方：18期「ただいま 恋愛中」劇場初日及八人名單', 'https://www.akb48.co.jp/news/detailpage/211843392', '2023-06-20', 'dated official schedule and cast notice', 'A_official_theater_schedule_and_cast', 'Announces July 2 as the 18期 first theater appearance and names eight; lists DMM and VR SQUARE live/archive routes.', [207]),
  S(212, 'AKB48官方：7月2日18期公演配信存檔索引', 'https://www.akb48.co.jp/news/?date=2023-07-03', '2023-07-03', 'dated official archive index', 'A_official_theater_archive_confirmation', 'Official index lists the July 2 「ただいま 恋愛中」 performance for distribution; it does not prove individual viewing.', [207]),
  S(213, 'AKB48官方：17期與18期六人各自參加SPARK2023', 'https://www.akb48.co.jp/news/detailpage/212530281', '2023-06-23', 'dated official regional event schedule', 'A_official_regional_event_and_named_cast_notice', 'Names six members from each generation for the July 15 SPARK2023 Yamanakako event. It is not a full-generation lineup.', [208]),
  S(214, 'AKB48官方：17期初單獨LIVE與付費方案票務抽選', 'https://www.akb48.co.jp/news/detailpage/207237595', '2023-05-31', 'dated official ticket lottery notice', 'A_official_live_and_ticket_eligibility_notice', 'Announces the August 6 first 17期 standalone live at KT Zepp Yokohama; the first ticket lottery rounds require a paid 「17研究所！」 plan.', [209]),
  S(215, 'AKB48官方：17期LIVE方案達2,000及出演名單', 'https://www.akb48.co.jp/news/detailpage/215072954', null, 'official event details; original publication date not retained in accessible metadata', 'A_official_paid_channel_milestone_and_live_details', 'Says the paid plan reached 2,000 members and lists all ten 17期 performers. This is not a total fan count or proof of anyone’s causal support.', [209]),
  S(216, 'AKB48官方：17期單獨LIVE配信與回看期限', 'https://www.akb48.co.jp/news/detailpage/221939363', '2023-08-03', 'dated official livestream sale notice', 'A_official_livestream_and_archive_terms', 'Offers the August 6 show stream for ¥3,500 to anyone; sale and archive close September 5 at 21:00 and 23:59. This differs from venue ticket eligibility.', [210]),
  S(217, 'AKB48官方：「Do the dance!」MV與17／18期名單', 'https://www.akb48.co.jp/news/detailpage/234181555', '2023-09-25', 'dated official MV and cast notice', 'A_official_track_mv_and_cast', 'Publishes the 62nd coupling MV 「Do the dance!」 with 18 named 17／18期 members and 佐藤綺星 as center. Song and MV form one topic.', [211]),
  S(218, 'AKB48官方：17期「ロケロケ!! 3」日光外景', 'https://www.akb48.co.jp/news/detailpage/227944043', '2023-08-29', 'dated official broadcast notice', 'A_official_regional_tv_program_notice', 'Names 佐藤綺星、橋本恵理子、山﨑空 for the September 29 日光東照宮 broadcast with a 17期 group; unnamed members are not inferred.', [212]),
  S(219, 'AKB48 Team 8官方：9周年劇場公演回顧', 'https://www.akb48team8.jp/news/kanto/20230407-283443496569768.php', '2023-04-07', 'dated official Team 8 retrospective', 'A_official_team8_event_report', 'Reports the ninth-anniversary theater performance occurred on April 6 and mentions the April 30 concert. It does not show player attendance.', [213]),
  S(220, 'AKB48官方：Team 8最後演唱會前的VR配信安排', 'https://www.akb48.co.jp/news/detailpage/195849001', '2023-04-11', 'dated official stream offer', 'A_official_live_and_stream_schedule', 'Lists shows across April 29 and April 30, the last Team 8 concert before pause, and a VR viewing offer. Service and account access vary.', [214]),
  S(221, 'AKB48官方：Team 8活動休止前後記錄片公告', 'https://www.akb48.co.jp/news/detailpage/200205372', '2023-04-30', 'dated official post-event documentary notice', 'A_official_event_completion_and_retrospective', 'Describes Team 8 as having paused activities with the April 30 concert. The pause is not each member leaving AKB48.', [214]),
  S(222, 'AKB48官方：舊Team最後演唱會日程及柏木由紀Team B名單', 'https://cdn.akb48.co.jp/news/detailpage/208448939', null, 'official team-final schedule; original publication date not retained', 'A_official_team_final_schedule_and_cast', 'Schedules the existing-team final concerts August 4–6 and names 柏木由紀 in the August 5 Team B program. This is scheduled cast, not individual performance proof.', [215]),
  S(223, 'AKB48官方：62nd單曲選拔、發售及復辦握手會', 'https://www.akb48.co.jp/news/detailpage/220606500', '2023-07-28', 'dated official single announcement', 'A_official_music_and_event_format_announcement', 'Sets September 27 release; names 16 selections, 小栗有以 as center, 橋本恵理子 first selection, and in-person handshakes returning after 3 years 10 months alongside online talks.', [216, 217]),
  S(224, 'AKB48官方：62nd個別握手會及Onlineお話し会日程', 'https://www.akb48.co.jp/news/detailpage/220615881', '2023-07-28', 'dated official event terms and schedule', 'A_official_paid_event_schedule_and_terms', 'Lists the in-person and online routes, event dates, and participant schedule attachment. It does not guarantee ticket eligibility or attendance.', [217]),
  S(225, 'AKB48官方：日本武道館三日演唱會主題', 'https://www.akb48.co.jp/news/detailpage/220606788', null, 'official concert schedule; publication date not retained', 'A_official_concert_schedule', 'Lists the October 20 old/new fan special, October 21 Request Hour and October 22 new-team program. These are distinct shows, not guaranteed access.', [218]),
  S(226, 'AKB48官方：柏木由紀於10月20日武道館宣布畢業', 'https://cdn.akb48.co.jp/news/detailpage/239936957', '2023-10-20', 'dated same-day official announcement', 'A_official_member_graduation_announcement', 'Confirms the announcement at the October 20 Budokan show and describes March 2024 concert/April graduation as future plans. Announcement is not effective departure or player attendance.', [219]),
  S(227, 'AKB48官方：18周年Member of the Year活動名單', 'https://www.akb48.co.jp/news/detailpage/249772799', null, 'official anniversary schedule; publication date not retained', 'A_official_anniversary_program_and_cast', 'Lists member-voted anniversary categories and includes 柏木由紀, 17期 and 18期 in the program cast. Cast list is not an award result or viewer record.', [220]),
  S(228, 'AKB48官方：63rd單曲與柏木由紀畢業單曲Center', 'https://www.akb48.co.jp/news/detailpage/251194250', '2023-12-08', 'dated official single announcement', 'A_official_graduation_single_and_center_announcement', 'Announces March 13, 2024 release with 柏木由紀 as graduation-single center and 18期 first selections. Release is future relative to the notice.', [221]),
  S(229, 'AKB48官方：武藤十夢畢業公演配信存檔', 'https://www.akb48.co.jp/news/detailpage/188032584', '2023-03-09', 'dated official post-event archive notice', 'A_official_graduation_performance_archive', 'Confirms 武藤十夢’s graduation performance occurred March 8. Her 2022 announcement is not the same date as the final performance.', [222]),
  S(230, 'AKB48官方：柏木由紀劇場16周年Solo公演', 'https://cdn.akb48.co.jp/news/detailpage/193709277', null, 'official show schedule; original publication date not retained', 'A_official_theater_anniversary_schedule', 'Lists two April 8 solo performances marking 柏木由紀’s 16th theater-debut anniversary. Ticket lottery and attendance remain separate.', [223]),
  S(231, 'AKB48官方：柏木由紀Solo Fanclub開設及月費', 'https://www.akb48.co.jp/news/detailpage/253472980', null, 'official launch and fee notice; original publication date not retained', 'A_official_paid_fanclub_notice', 'States a solo fanclub opened December 18 with a ¥550 monthly plan. This optional paid route does not imply membership or personal closeness.', [224], 'public_paid_fanclub_terms'),
];

const claims = [
  C(202, '61st單曲於2023-02-27公布、4月26日發售，並移籍Universal Music／EMI Records；本田仁美任Center，平田侑希與山﨑空首次入選。公告、收聽與購買分開。', [206], '2023-02-27/2023-04-26', '2023-02-27', 'dated official announcement and release date', 'verified_official_single_lineup_and_label_move', '柏木由紀在名單內；不由此推定玩家曾聽或購買。'),
  C(203, '18期生於2023-04-09公開亮相；4月4日先公告直播，4月10日官方名單列八人。名單、玩家知道及觀看是不同狀態。', [207, 208], '2023-04-04/2023-04-09', '2023-04-04', 'dated advance notice and post-event roster', 'verified_official_18th_debut_and_roster', '可作為新飯、老飯或 casual viewer 各自不同的初次接觸入口。'),
  C(204, '17期十名成員的社交帳號由官方於2023-04-10整理公開，包括個人Instagram及世代TikTok渠道。公布不等於玩家追蹤。', [209], '2023-04-10', '2023-04-10', 'dated official account listing', 'verified_official_named_social_account_listing', '可免費接觸或略過；不推定玩家有帳號、追蹤或平台地域可用。'),
  C(205, '官方安排18期首次世代SHOWROOM節目；2023-04-10頁面列相關配信機會。它與公開亮相、個人SHOWROOM及劇場初日分開。', [208], '2023-04-10', '2023-04-10', 'dated official stream listing', 'verified_official_stream_opportunity', '可免費看、稍後讀報導或不追；不虛構成員與玩家對話。'),
  C(206, '18期個別SHOWROOM自2023-05-03起開始；原始公告日期未在保留頁面中核實，故只記活動日。', [210], '2023-05-03', null, 'event date verified; initial notice date unknown', 'verified_activity_date_publication_date_unknown', '未核公告時間前，不作有日期保證的事前彈窗。'),
  C(207, '18期八人於2023-07-02首次參演劇場「ただいま 恋愛中」；6月20日公告列出演者與DMM／VR SQUARE直播，7月3日官方索引列前一日配信。', [211, 212], '2023-06-20/2023-07-02', '2023-06-20', 'dated official cast notice and archive index', 'verified_theater_debut_and_stream_listing', '門票、現場、付費配信、回看與錯過分開；不假設玩家觀看。'),
  C(208, '17期、18期各有六名具名研究生被安排出席2023-07-15山中湖SPARK2023；不能把部分陣容擴成世代全員。', [213], '2023-06-23/2023-07-15', '2023-06-23', 'dated official regional event and named cast', 'verified_partial_named_cohort_cast', '可寫遠征、串流或只看報導，不由所在地推定玩家參與。'),
  C(209, '17期首次單獨LIVE排於2023-08-06 KT Zepp Yokohama；早期票務抽選要求加入付費「17研究所！」方案，官方後續稱付費方案達2,000人並列出十名出演者。非全體粉絲數或中籤保證。', [214, 215], '2023-05-31/2023-08-06', '2023-05-31', 'dated ticket notice and event details', 'verified_first_live_and_paid_lottery_terms', '班表、旅行與費用可以改變選擇；免費或略過同樣成立。'),
  C(210, '17期LIVE另有任何人可買的¥3,500線上配信；銷售及回看分別在2023-09-05 21:00與23:59截止。', [216], '2023-08-03/2023-09-05', '2023-08-03', 'dated official price and archive deadline', 'verified_remote_stream_terms', '與現場票抽選分開；不推定海外平台或付款可用。'),
  C(211, '「Do the dance!」MV於2023-09-25公開，官方列17期與18期共18名及佐藤綺星Center；歌曲及其MV只算一個topic。', [217], '2023-09-25', '2023-09-25', 'dated official MV and named cast', 'verified_official_track_mv_and_cast', '分享、重看、略過都是玩家分支，不宣稱全民熱潮。'),
  C(212, '17期「ロケロケ!! 3」日光東照宮外景的官方播出預告具名佐藤綺星、橋本恵理子、山﨑空；不能把未具名的世代群體擴成全十人。', [218], '2023-08-29/2023-09-29', '2023-08-29', 'dated official broadcast and partial named cast', 'verified_regional_tv_appearance_partial_names', '區域電視接觸與海外可看性不推定。'),
  C(213, 'Team 8九周年劇場公演於2023-04-06舉行；官方4月7日回顧確認。', [219], '2023-04-06', '2023-04-07', 'dated official retrospective after event', 'verified_team8_anniversary_performance', '與4月30日Team 8最後演唱會分開，個人到場未知。'),
  C(214, 'Team 8於2023-04-30最後演唱會後活動休止；2022年先有公告，2023年官方記錄片預告再次確認。活動休止不是成員全部退出AKB48。', ['AKB15-S204', 220, 221], '2023-04-29/2023-04-30', '2022-10-07', 'prior official notice plus post-event confirmation', 'verified_team8_last_concert_and_pause', '遠距離、工作假期與推し都影響個人記憶；不強制告別。'),
  C(215, '既有Team構成於2023-08-04至06舉行最後演唱會；官方日程列柏木由紀在8月5日Team B名單。此為排定陣容證據，不獨立證明個人登台。', [222], '2023-08-04/2023-08-06', null, 'official schedule and cast; notice date not retained', 'verified_legacy_team_final_schedule', '是舊制度結束而非AKB48解散；可選看熟悉Team或轉看新體制。'),
  C(216, '62nd單曲於2023-07-28公布、9月27日發售；小栗有以Center、橋本恵理子首次入選。', [223], '2023-07-28/2023-09-27', '2023-07-28', 'dated official selection and release notice', 'verified_62nd_single_and_selection', '柏木由紀為選拔成員；不推定購買或接觸。'),
  C(217, '62nd Official Shop盤公告復辦個別握手會，稱相隔3年10個月，並安排實體握手與Onlineお話し会的2023年日期；參與仍須票券與可行時間。', [223, 224], '2023-07-28/2023-12-24', '2023-07-28', 'dated official event format and schedule', 'verified_handshake_return_and_online_alternative', '交通、排班、預算及線上設備會影響選擇；沒有必然握手或購買。'),
  C(218, '2023-10-20至22日本武道館安排「古参も新規も大集合」特別場、Request Hour及新體制場三個不同節目；官方日程不證明個人到場。', [225], '2023-10-20/2023-10-22', null, 'official program schedule; publication date not retained', 'verified_three_day_budokan_program', '可以選一場、遠端看、請假失敗、延後回看或略過。'),
  C(219, '柏木由紀於2023-10-20武道館場宣布畢業；當日官方將畢業演唱會及2024年4月畢業描述為預定，非離隊生效日期。', [226], '2023-10-20/2024-03/2024-04', '2023-10-20', 'dated same-day announcement with future plans', 'verified_graduation_announcement_not_departure', '玩家可即時得知、下班後讀到、回看或不追；不設必然悲傷反應。'),
  C(220, '18周年節目預告由成員互選多個Member of the Year獎項，出演名單包括柏木由紀、17期及18期。預告陣容不等於獲獎或粉絲觀看。', [227], '2023-12-08', null, 'official anniversary schedule; notice date not retained', 'verified_anniversary_program_and_cast', '新飯與老飯可各自留意不同名字，主觀反應屬遊戲虛構。'),
  C(221, '2023-12-08公布63rd單曲預定2024-03-13發售，柏木由紀任畢業單曲Center並有18期首次入選；發售在公告當時仍屬未來。', [228], '2023-12-08/2024-03-13', '2023-12-08', 'dated announcement of future single', 'verified_graduation_single_announcement', '不把2024結果倒灌到2023公告之前。'),
  C(222, '武藤十夢畢業公演於2023-03-08完成；官方3月9日配信存檔公告確認，與2022畢業宣布分開。', [229], '2023-03-08', '2023-03-09', 'dated post-event archive notice', 'verified_graduation_performance_date', '出席、觀看與只讀報導為不同分支。'),
  C(223, '柏木由紀劇場16周年紀念Solo演出於2023-04-08舉行兩場；原始公告日未核實，僅記活動日。', [230], '2023-04-08', null, 'event date verified; original notice date unknown', 'verified_solo_theater_anniversary_date_unknown_notice', '可作回顧題材；未核公告時間前不設定精確事前觸發。'),
  C(224, '柏木由紀Solo Fanclub於2023-12-18開設，官方列出每月550日圓方案。付費服務是選項，不表示玩家已加入或與成員建立私人關係。', [231], '2023-12-18', null, 'official opening and fee; original notice date unknown', 'verified_official_paid_fanclub_offer', '可支援預算選擇，也須保留免費觀看公開資料與不加入分支。'),
];

const E = (id, generation, names, eventDate, knownSince, kind, sourceIds, claimIds, verification, attendance, scope) => ({
  id, generation, member_ids: [], member_names_ja: names, event_date: eventDate, known_since: knownSince, kind,
  source_ids: sourceIds, claim_ids: claimIds, verification_status: verification,
  actual_attendance: attendance, playability: 'research_only; source evidence is not implemented in runtime', scope_note: scope,
});
const events = [
  E('akb-2023-61st-single', 1, ['AKB48'], '2023-02-27/2023-04-26', '2023-02-27', '61st_single_label_move_selection_release', ['AKB15-S206'], ['AKB15-C202'], 'verified_official_announcement_and_release_schedule', 'release announced; individual listening and purchase unknown', '柏木由紀 is listed; do not assume exposure or spending.'),
  E('akb-2023-18th-public-introduction', 18, ['秋山由奈','新井彩永','工藤華純','久保姫菜乃','迫由芽実','成田香姫奈','八木愛月','山口結愛'], '2023-04-04/2023-04-09', '2023-04-04', '18th_generation_public_introduction', ['AKB15-S207','AKB15-S208'], ['AKB15-C203'], 'verified_official_schedule_and_roster', 'event held; player viewing unknown', 'New fans and long-time fans may meet this roster through different age, region and media paths.'),
  E('akb-2023-17th-social-launch', 17, ['太田有紀','小濱心音','佐藤綺星','橋本恵理子','畠山希美','平田侑希','布袋百椛','正鋳真優','水島美結','山﨑空'], '2023-04-10', '2023-04-10', '17th_generation_social_account_listing', ['AKB15-S209'], ['AKB15-C204'], 'verified_official_named_accounts', 'accounts published; personal follows unknown', 'No invented private messages or account usage.'),
  E('akb-2023-18th-showroom-and-individual', 18, ['AKB48 18期研究生'], '2023-04-10/2023-05-03', '2023-04-10', '18th_generation_group_and_individual_streams', ['AKB15-S208','AKB15-S210'], ['AKB15-C205','AKB15-C206'], 'official stream dates; individual notice date partly unknown', 'streams offered; personal viewing unknown', 'Keep the May notice date unknown; stream access differs from theater access.'),
  E('akb-2023-18th-first-theater-stage', 18, ['秋山由奈','新井彩永','工藤華純','久保姫菜乃','迫由芽実','成田香姫奈','八木愛月','山口結愛'], '2023-06-20/2023-07-02', '2023-06-20', '18th_first_theater_cast_and_archive', ['AKB15-S211','AKB15-S212'], ['AKB15-C207'], 'verified_official_cast_notice_and_archive_listing', 'official archive listed; player attendance unknown', 'Ticket, DMM/VR route, archive and miss are separate possibilities.'),
  E('akb-2023-spark-yamanakako', 17, ['17期・18期具名研究生'], '2023-06-23/2023-07-15', '2023-06-23', 'regional_festival_partial_cohort_cast', ['AKB15-S213'], ['AKB15-C208'], 'verified_official_partial_named_cast', 'scheduled performance; player attendance unknown', 'Only six named members per cohort; do not expand to full generations.'),
  E('akb-2023-17th-first-solo-live', 17, ['太田有紀','小濱心音','佐藤綺星','橋本恵理子','畠山希美','平田侑希','布袋百椛','正鋳真優','水島美結','山﨑空'], '2023-05-31/2023-08-06', '2023-05-31', '17th_first_solo_live_paid_ticket_route', ['AKB15-S214','AKB15-S215'], ['AKB15-C209'], 'verified_official_live_and_ticket_eligibility', 'event occurrence does not establish individual fan ticket or attendance', 'The 2,000 paid-plan figure is not a total fan count or personal causal attribution.'),
  E('akb-2023-17th-solo-live-stream', 17, ['AKB48 17期研究生'], '2023-08-03/2023-09-05', '2023-08-03', 'paid_stream_and_archive_window', ['AKB15-S216'], ['AKB15-C210'], 'verified_official_stream_price_and_deadline', 'stream offered; purchase/view unknown', 'Remote paid viewing differs from venue lottery.'),
  E('akb-2023-do-the-dance', 17, ['17期・18期研究生'], '2023-09-25', '2023-09-25', '62nd_coupling_track_mv', ['AKB15-S217'], ['AKB15-C211'], 'verified_official_release_and_cast', 'MV public; individual viewing unknown', 'One track/MV topic, not two.'),
  E('akb-2023-17th-nikko-tv', 17, ['佐藤綺星','橋本恵理子','山﨑空'], '2023-08-29/2023-09-29', '2023-08-29', 'named_regional_tv_location', ['AKB15-S218'], ['AKB15-C212'], 'verified_official_notice_and_three_named_members', 'broadcast announced; individual viewing unknown', 'Do not generalize named cast to all 17期.'),
  E('akb-2023-team8-anniversary', 8, ['AKB48 Team 8'], '2023-04-06', '2023-04-07', 'team8_ninth_anniversary_theater_performance', ['AKB15-S219'], ['AKB15-C213'], 'verified_official_post_event_report', 'reported held; player attendance unknown', 'Distinct from April 30 final concert.'),
  E('akb-2023-team8-last-concert-and-pause', 8, ['AKB48 Team 8'], '2023-04-29/2023-04-30', '2022-10-07', 'team8_last_concert_and_activity_pause', ['AKB15-S204','AKB15-S220','AKB15-S221'], ['AKB15-C214'], 'verified_prior_announcement_and_post_event_confirmation', 'pause point confirmed; individual attendance unknown', 'Activity pause is not every member departing AKB48.'),
  E('akb-2023-old-team-final-shows', 1, ['AKB48 Team A','AKB48 Team K','AKB48 Team B','AKB48 Team 4'], '2023-08-04/2023-08-06', null, 'existing_team_structure_final_schedule', ['AKB15-S222'], ['AKB15-C215'], 'verified_official_schedule_and_cast', '柏木由紀 listed for Team B Aug 5; personal performance attendance not asserted', 'Old team structure ended; AKB48 did not end.'),
  E('akb-2023-62nd-single', 1, ['AKB48'], '2023-07-28/2023-09-27', '2023-07-28', '62nd_single_selection_and_release', ['AKB15-S223'], ['AKB15-C216'], 'verified_official_selection_and_release', 'purchase and listening unknown', '柏木由紀 is named in the official selection.'),
  E('akb-2023-handshake-return', 1, ['AKB48'], '2023-07-28/2023-12-24', '2023-07-28', 'physical_handshake_and_online_talk_schedule', ['AKB15-S223','AKB15-S224'], ['AKB15-C217'], 'verified_official_format_and_schedule', 'individual ticket and attendance unknown', 'Ticket eligibility and individual attendance are not guaranteed; work leave, travel, budget, device, and regional access can change available choices.'),
  E('akb-2023-budokan-three-programs', 1, ['AKB48'], '2023-10-20/2023-10-22', null, 'three_day_budokan_program_schedule', ['AKB15-S225'], ['AKB15-C218'], 'verified_official_three_program_schedule', 'programs announced; player ticket and attendance unknown', 'Separate each day; the first show title is not a universal fan opinion.'),
  E('akb-2023-kashiwagi-graduation-announcement', 3, ['柏木由紀'], '2023-10-20', '2023-10-20', 'graduation_announcement_at_budokan', ['AKB15-S226'], ['AKB15-C219'], 'verified_official_same_day_announcement', 'announcement occurred; player presence unknown', 'Announcement, later concert and actual departure are separate dates.'),
  E('akb-2023-18th-anniversary-awards', 18, ['AKB48 18周年公演'], '2023-12-08', null, 'anniversary_member_voted_awards_program', ['AKB15-S227'], ['AKB15-C220'], 'verified_official_program_and_cast', 'cast listed; viewing and award outcomes unknown', 'No inference that every member won or viewer watched.'),
  E('akb-2023-63rd-graduation-single', 3, ['柏木由紀','AKB48'], '2023-12-08/2024-03-13', '2023-12-08', 'graduation_single_center_announcement', ['AKB15-S228'], ['AKB15-C221'], 'verified_official_future_release_announcement', 'future release not yet occurred at announcement', 'Do not reveal future result before the official notice.'),
  E('akb-2023-muto-graduation-performance', 12, ['武藤十夢'], '2023-03-08/2023-03-09', '2023-03-09', 'graduation_performance_and_archive', ['AKB15-S229'], ['AKB15-C222'], 'verified_official_post_event_archive', 'performance confirmed; player attendance unknown', 'Separate the prior graduation announcement from final performance.'),
  E('akb-2023-kashiwagi-solo-theater', 3, ['柏木由紀'], '2023-04-08', null, 'solo_theater_16th_anniversary_schedule', ['AKB15-S230'], ['AKB15-C223'], 'verified_official_schedule; original notice date unknown', 'two shows listed; ticket and attendance unknown', 'No dated pre-event trigger until source publication date is recovered.'),
  E('akb-2023-kashiwagi-solo-fanclub', 3, ['柏木由紀'], '2023-12-18', null, 'solo_fanclub_launch_and_fee', ['AKB15-S231'], ['AKB15-C224'], 'verified_official_service_and_monthly_fee', 'service opened; individual membership unknown', 'Optional paid service; public/free paths remain valid.'),
];

const gen17 = ['太田有紀','小濱心音','佐藤綺星','橋本恵理子','畠山希美','平田侑希','布袋百椛','正鋳真優','水島美結','山﨑空'];
const gen18 = ['秋山由奈','新井彩永','工藤華純','久保姫菜乃','迫由芽実','成田香姫奈','八木愛月','山口結愛'];
const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const staged = read(stagedPath);
const candidateRows = [];
const addCandidate = (name, generation, cohort, suffix, date, known, kind, topic, eventId, sourceIds, claimIds, note) => {
  const person = staged.find((row) => row.name_ja === name && row.cohort === cohort);
  if (!person) throw new Error('Missing staged member row: ' + name + ' (' + cohort + ')');
  const hash = createHash('sha256').update(name).digest('hex').slice(0, 8);
  candidateRows.push({
    id: 'akb15-member-2023-' + suffix + '-' + hash, generation, cohort, member_id: person.id,
    member_name_ja: name, event_date: date, known_since: known, kind, topic_group: topic,
    related_event_ids: [eventId], source_ids: sourceIds, claim_ids: claimIds,
    verification_status: 'source-supported public 2023 activity; full formal membership interval unknown',
    content_sensitivity: 'public_member_metadata; no private reaction, bond or affection inferred',
    member_year_counted: true, playability: 'research_only; candidate evidence is not implemented in runtime',
    date_precision: 'event/announcement date sourced; do not infer full membership start or end',
    scope_note: note,
  });
};
for (const name of gen17) {
  addCandidate(name, 17, '17期', 'social', '2023-04-10', '2023-04-10', 'member_named_17th_social_account_listing', '17th_generation_social_accounts', 'akb-2023-17th-social-launch', ['AKB15-S209'], ['AKB15-C204'], 'Official notice names this member; account publication does not imply a fan followed or viewed.');
  addCandidate(name, 17, '17期', 'first-live', '2023-08-06', '2023-05-31', 'member_named_first_17th_standalone_live', '17th_generation_first_solo_live', 'akb-2023-17th-first-solo-live', ['AKB15-S214','AKB15-S215'], ['AKB15-C209'], 'Official live details name this performer; paid channel, ticket, travel and attendance remain distinct.');
  addCandidate(name, 17, '17期', 'do-the-dance', '2023-09-25', '2023-09-25', 'member_named_17th_18th_coupling_mv', '17th_18th_Do_the_dance_mv', 'akb-2023-do-the-dance', ['AKB15-S217'], ['AKB15-C211'], 'Official notice names this member. Song and MV count as one topic.');
}
for (const name of gen18) {
  addCandidate(name, 18, '18期', 'debut', '2023-04-09', '2023-04-04', 'member_named_18th_public_introduction', '18th_generation_public_introduction', 'akb-2023-18th-public-introduction', ['AKB15-S207','AKB15-S208'], ['AKB15-C203'], 'Official post-event roster names this member; the dated schedule establishes when the public could know the date.');
  addCandidate(name, 18, '18期', 'theater', '2023-07-02', '2023-06-20', 'member_named_first_18th_theater_performance', '18th_generation_theater_debut', 'akb-2023-18th-first-theater-stage', ['AKB15-S211','AKB15-S212'], ['AKB15-C207'], 'Official cast/archive sources name this member; fan attendance/viewing unknown.');
  addCandidate(name, 18, '18期', 'do-the-dance', '2023-09-25', '2023-09-25', 'member_named_17th_18th_coupling_mv', '17th_18th_Do_the_dance_mv', 'akb-2023-do-the-dance', ['AKB15-S217'], ['AKB15-C211'], 'Official notice names this member. Song and MV count as one topic.');
}
const yukiTopics = [
  ['61st','2023-02-27/2023-04-26','2023-02-27','member_named_61st_selection','kashiwagi_61st_selection','akb-2023-61st-single',['AKB15-S206'],['AKB15-C202'],'Named in official selection; no purchase or listening inferred.'],
  ['solo-theater','2023-04-08',null,'member_named_solo_theater_anniversary','kashiwagi_16th_theater_anniversary','akb-2023-kashiwagi-solo-theater',['AKB15-S230'],['AKB15-C222'],'Two solo shows listed; initial notice date and attendance unknown.'],
  ['62nd','2023-07-28/2023-09-27','2023-07-28','member_named_62nd_selection','kashiwagi_62nd_selection','akb-2023-62nd-single',['AKB15-S223'],['AKB15-C216'],'Named in official selection; release and listening remain separate.'],
  ['team-final','2023-08-04/2023-08-06',null,'member_named_team_b_final_schedule','kashiwagi_team_b_final_schedule','akb-2023-old-team-final-shows',['AKB15-S222'],['AKB15-C215'],'Listed in Team B scheduled cast; not proof of individual performance attendance.'],
  ['handshake-return','2023-07-28/2023-12-24','2023-07-28','member_named_handshake_schedule','kashiwagi_handshake_event_format','akb-2023-handshake-return',['AKB15-S223','AKB15-S224'],['AKB15-C217'],'Records the return format and schedule only; no private interaction or attendance inferred.'],
  ['graduation','2023-10-20','2023-10-20','member_graduation_announcement','kashiwagi_graduation_announcement','akb-2023-kashiwagi-graduation-announcement',['AKB15-S225','AKB15-S226'],['AKB15-C218','AKB15-C219'],'Announcement occurred at the show; live player awareness and reaction are unknown.'],
  ['anniversary','2023-12-08',null,'member_named_18th_anniversary_cast','kashiwagi_18th_anniversary_program','akb-2023-18th-anniversary-awards',['AKB15-S227'],['AKB15-C220'],'Official cast listing; no award result or player view inferred.'],
  ['63rd','2023-12-08/2024-03-13','2023-12-08','member_named_63rd_graduation_single_center','kashiwagi_63rd_center_announcement','akb-2023-63rd-graduation-single',['AKB15-S228'],['AKB15-C221'],'Future graduation single center announced in December; 2024 release is not backdated.'],
];
for (const row of yukiTopics) addCandidate('柏木由紀', 3, '3期', row[0], row[1], row[2], row[3], row[4], row[5], row[6], row[7], row[8]);

const sourcePath = base + '/sources.json';
const claimPath = base + '/claims.json';
const eventPath = base + '/events.json';
const memberPath = base + '/member-events.json';
const oldSources = read(sourcePath);
const oldClaims = read(claimPath);
const oldEvents = read(eventPath);
const oldMembers = read(memberPath);
write(sourcePath, upsert(oldSources, sources));
write(claimPath, upsert(oldClaims, claims));
write(eventPath, upsert(oldEvents, events));
write(memberPath, upsert(oldMembers, candidateRows));

const presence = [
  ...gen17.map((name) => ({ name, cohort: '17期', sources: ['AKB15-S209','AKB15-S214','AKB15-S215','AKB15-S217'], scope: 'officially named in 2023 social-account, standalone-live and MV notices; formal accession date and complete interval unknown' })),
  ...gen18.map((name) => ({ name, cohort: '18期', sources: ['AKB15-S208','AKB15-S211','AKB15-S217'], scope: 'officially named in 2023 public introduction, theater cast and MV notices; formal accession date and complete interval unknown' })),
  { name: '柏木由紀', cohort: '3期', sources: ['AKB15-S206','AKB15-S222','AKB15-S223','AKB15-S225','AKB15-S226','AKB15-S227','AKB15-S228','AKB15-S230'], scope: 'official 2023 selection, team schedule, graduation and anniversary announcements establish public activity; complete historical interval not validated here' },
];
for (const row of presence) {
  const person = staged.find((item) => item.name_ja === row.name && item.cohort === row.cohort);
  if (!person) throw new Error('Missing staged presence row: ' + row.name);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.sources])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2023])].sort((a,b) => a-b);
  person.membership_intervals_verified = [
    ...(person.membership_intervals_verified ?? []).filter((item) => item.year_presence_only !== 2023),
    { year_presence_only: 2023, valid_from: null, valid_to: null, source_ids: row.sources, scope: row.scope },
  ];
  person.verification_status = 'verified_2023_public_activity_presence_only; formal accession date and complete interval unknown';
  person.eligible_for_runtime = false;
}
write(stagedPath, staged);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const h20 = matrix.rows.find((row) => row.id === 'H20');
h20.claim_ids = [...new Set([...h20.claim_ids, ...claims.map((row) => row.id)])];
if (!h20.acceptance_contract.includes('2023批新增18期')) h20.acceptance_contract += ' 2023批新增18期八人公開亮相及劇場初日、具名17期首場單獨LIVE、Team 8活動休止、舊Team最後演出、62nd握手活動復辦及柏木由紀宣布畢業。人年只計有來源具名且不同topic；在籍只標2023公開活動存在，不猜正式加入日與完整有效區間；全部research-only。';
if (!h20.note.includes('2023批新增26來源')) h20.note += ' 2023批新增26來源、23主張、22團體事件及62筆成員候選：十名17期與八名18期各有三個不同具名topic；柏木由紀新增八個topic，符合專案歷代priority目標。場次與配信不等於玩家購票、出席或觀看；無日期公告保持unknown，runtime未改。';
const h21 = {
  id: 'H21', title: '2023世代更替、Team 8活動休止、握手復辦與柏木由紀畢業宣布',
  claim_ids: claims.map((row) => row.id), claim_source: base + '/claims.json',
  research_status: 'partial_source_verified_2023_archive_and_membership_year_slices',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '區分公告日、活動日、完成證據及玩家得知日；分別核對18期及具名17期活動、Team 8最後演唱會與活動休止、舊Team最後演出、62nd實體握手回歸、武道館三場及柏木由紀畢業宣布。人年只依有來源具名且互異topic計數；到場、購票、觀看皆不推定。未知公告時間保持null。內容需容納新飯、老飯、學生、工作者、遠距玩家、免費接觸、延期與略過；沒有接入runtime。',
  evidence: [base + '/sources.json', base + '/claims.json', base + '/events.json', base + '/member-events.json', base + '/member-year-coverage.json', 'docs/research/akb-2023-generation-transition-and-handshake-return.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: '研究資料完整性可驗；未作browser實玩、分支或存檔重播。新增26來源、23主張、22團體列及62成員候選均research-only。',
};
const hadH21 = matrix.rows.some((row) => row.id === 'H21');
if (hadH21) matrix.rows = matrix.rows.map((row) => row.id === 'H21' ? h21 : row);
else { matrix.rows.push(h21); matrix.counts.gap += 1; }
matrix.counts.checks = matrix.rows.length;
write(matrixPath, matrix);

const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
summary.implementation.source_count = oldSources.length + sources.length - sources.filter((row) => oldSources.some((old) => old.id === row.id)).length;
summary.implementation.claim_count = oldClaims.length + claims.length - claims.filter((row) => oldClaims.some((old) => old.id === row.id)).length;
summary.implementation.early_group_event_research_rows = oldEvents.length + events.length - events.filter((row) => oldEvents.some((old) => old.id === row.id)).length;
summary.implementation.early_member_event_candidates = oldMembers.length + candidateRows.length - candidateRows.filter((row) => oldMembers.some((old) => old.id === row.id)).length;
summary.implementation.research_batch_2023_sources_added = sources.length;
summary.implementation.research_batch_2023_claims_added = claims.length;
summary.implementation.research_batch_2023_group_events_added = events.length;
summary.implementation.research_batch_2023_member_candidates_added = candidateRows.length;
summary.implementation.research_batch_2023_counted_member_event_rows_added = candidateRows.filter((row) => row.member_year_counted).length;
summary.implementation.research_batch_2023_presence_only_member_years_added = presence.length;
summary.member_year_coverage.last_researched_year = 2023;
summary.member_year_coverage.latest_batch = '2023';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
write(summaryPath, summary);
console.log(JSON.stringify({ sources_added: sources.length, claims_added: claims.length, group_events_added: events.length, member_candidates_added: candidateRows.length, counted_member_topic_rows_added: candidateRows.length, presence_only_member_years_added: presence.length }, null, 2));
