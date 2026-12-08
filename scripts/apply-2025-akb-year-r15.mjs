import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const byId = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) byId.set(row.id, { ...byId.get(row.id), ...row });
  return [...byId.values()];
};
const sid = (n) => `AKB15-S${n}`;
const cid = (n) => `AKB15-C${n}`;
const source = (n, title, url, published, level, observed, claims) => ({
  id: sid(n), title, url, published_at: published,
  publication_date_status: published ? 'dated publication metadata' : 'publication date unavailable or retrospective page',
  retrieved_at: '2026-10-25', source_level: level, observed_via: observed,
  content_sensitivity: 'public_group_event_history', claims: claims.map(cid),
});
const claim = (n, text, sources, eventDate, knownSince, precision, status, scope) => ({
  id: cid(n), claim: text, source_ids: sources.map(sid), event_date: eventDate,
  known_since: knownSince, date_precision: precision, verification_status: status, scope,
});
const groupEvent = (id, names, date, known, kind, sources, claims, status, outcome, scope) => ({
  id, generation: 1, member_ids: [], member_names_ja: names, event_date: date, known_since: known,
  kind, source_ids: sources.map(sid), claim_ids: claims.map(cid), verification_status: status,
  actual_attendance: outcome, playability: 'research_only; source evidence is not implemented in runtime', scope_note: scope,
});

const sources = [
  source(260, 'AKB48官方：65th「まさかのConfession」發售與選拔公告', 'https://www.akb48.co.jp/news/detailpage/341242406', '2025-01-06', 'A_official_single_announcement_and_cast', 'Announces 2025-04-02 release, named senbatsu, first-time selections, and scheduled handshake/online-talk formats; no player purchase or participation is inferred.', [245]),
  source(261, 'AKB48官方：65th單曲標題及八木愛月研究生Center', 'https://www.akb48.co.jp/news/detailpage/349069344', '2025-02-09', 'A_official_title_and_center_announcement', 'Names 「まさかのConfession」 and identifies 18期研究生 八木愛月 as the first trainee selected as AKB48 title-track center.', [245]),
  source(262, 'AKB48官方：65th歌曲、全員曲及18–20期研究生曲目名單', 'https://www.akb48.co.jp/news/detailpage/350232165', '2025-02-14', 'A_official_single_tracklist_and_member_credits', 'Lists 「桜の花びらたち 2025」 as an all-member track, 「晴れ渡る」 for 18期研究生, and 「Skipping stone」 for 19・20期研究生; credits are group/topic evidence, not proof a player listened.', [246]),
  source(263, 'AKB48官方：65th MV首播、先行配信及劇場首次表演預告', 'https://www.akb48.co.jp/news/detailpage/354800015', '2025-03-06', 'A_official_mv_and_first_performance_schedule', 'Schedules the March 8 MV premiere, digital preview, and a 16-member theater first performance with livestream; scheduled does not mean a person watched or attended.', [247]),
  source(264, 'AKB48官方：65th「まさかのConfession」MV與歌曲公開', 'https://www.akb48.co.jp/news/detailpage/355198004', '2025-03-08', 'A_official_mv_release_confirmation', 'Confirms the MV and digital preview were released March 8 and describes the documented staging/concept; no copyrighted footage or lyrics are mirrored.', [247]),
  source(265, 'AKB48官方：春季20周年演唱會及村山彩希卒業演唱會安排', 'https://www.akb48.co.jp/news/detailpage/349078754', '2025-02-09', 'A_official_concert_schedule_and_ticket_notice', 'Schedules three May 5–6 Tokyo Garden Theater shows, including two 村山彩希 graduation-concert sessions; the source describes 1,300-plus theater performances, not a player attendance outcome.', [248]),
  source(266, 'AKB48官方：村山彩希劇場卒業公演及服務結束日期', 'https://www.akb48.co.jp/news/detailpage/371992073', '2025-05-20', 'A_official_graduation_theater_date_and_service_end_notice', 'Sets the June 15 graduation theater performance and separate dates for Mail, fan-club, SHOWROOM and other service closure; these are not all one departure instant.', [248]),
  source(267, 'AKB48官方：18期生全員升格公告及昇格記念LIVE', 'https://www.akb48.co.jp/news/detailpage/361016479', '2025-04-02', 'A_official_full_generation_promotion_announcement', 'Announces all eight 18期 trainees promoted on April 2 and a four-show June 27–29 celebration with 19期 and 20期 participants.', [249]),
  source(268, 'AKB48官方：18期昇格記念LIVE場次、名單及未成年演出限制', 'https://www.akb48.co.jp/news/detailpage/364638756', '2025-04-18', 'A_official_named_cast_ticket_and_schedule_notice', 'Lists all four dates, venue, cast, ¥8,900 tickets plus drink charge, and partial/21:00 limits for 白鳥沙怜 and 近藤沙樹. Ticket application is not attendance.', [250]),
  source(269, 'AKB48官方：18期昇格記念LIVE四場配信及成員接力直播', 'https://www.akb48.co.jp/news/detailpage/379130003', '2025-06-20', 'A_official_live_stream_and_relay_schedule', 'Schedules four live streams with a limited archive and a six-day relay stream; the schedule does not imply player access, viewing, or paid subscription.', [251]),
  source(270, 'AKB48官方：66th周年單曲、4名OG與7個海外姊妹團參與', 'https://www.akb48.co.jp/news/detailpage/374490706', '2025-05-31', 'A_official_anniversary_single_and_cross_border_cast_announcement', 'Announces an August 13 release with 11 current members, four OGs, one representative from each of seven sister groups, and 新井彩永 first senbatsu.', [252]),
  source(271, 'AKB48官方：66th「Oh my pumpkin!」標題、22人選拔及歌單', 'https://www.akb48.co.jp/news/detailpage/384001576', '2025-07-11', 'A_official_single_title_full_cast_and_tracklist', 'Names all 22 title-track participants and distinguishes current members, four former members and seven sister-group representatives; overseas members on an AKB48 title track are described as a first.', [252]),
  source(272, 'AKB48官方：66th發售日直播、現役成員名單及OG嘉賓', 'https://www.akb48.co.jp/news/detailpage/391348674', '2025-08-12', 'A_official_release_day_stream_named_schedule', 'Schedules an August 13 livestream with 42 named current members and three OG guests; 成田香姫奈, 指原莉乃 and overseas members are explicitly excluded from this stream.', [253]),
  source(273, 'AKB48官方：日本五地巡演及日本武道館20周年場次', 'https://www.akb48.co.jp/news/detailpage/368569975', '2025-05-05', 'A_official_national_tour_announcement', 'Announces the 20th-year tour across five Japanese regional stops and a December Nippon Budokan finale; dates, ticket windows, travel and attendance remain separate.', [254]),
  source(274, 'AKB48官方：香港20周年巡演地點、名單、票價及時間', 'https://www.akb48.co.jp/news/detailpage/380464604', '2025-06-26', 'A_official_hong_kong_concert_schedule_and_ticket_notice', 'Schedules October 7 at 20:00 Hong Kong time at HKCEC Hall 5BC, lists 16 planned AKB48 performers, and sets HK$688–1,688 ticket tiers plus HK$90 Trip.com fee.', [255]),
  source(275, 'AKB48官方：香港場Trip.com預售完結與一般售票', 'https://www.akb48.co.jp/news/detailpage/391023971', '2025-08-11', 'A_official_local_ticket_sales_notice', 'States the Trip.com presale allocation was sold out and opens HK Ticketing general sales; it also adds SHOW-WA as opening act. It does not say the general sale sold out.', [256]),
  source(276, 'AKB48官方：上海站因「諸般の事情」延期及退款', 'https://www.akb48.co.jp/news/detailpage/398458969', '2025-09-12', 'A_official_concert_postponement_and_refund_notice', 'Postpones the announced September 26–27 Shanghai shows after organizer consultation, promises refunds within seven business days and says 2026 rescheduling is planned; the cause is not specified.', [257]),
  source(277, 'AKB48官方：20周年武道館Request Hour投票方法與期限', 'https://www.akb48.co.jp/lp/akb48requesthour2025/', '2025-09-14', 'A_official_request_hour_voting_rules_page', 'Documents serial-code routes through fan club, browser Mail and eligible member Weverse DM, plus direct DMM/video-archive routes; the voting window ends October 5. Not every route is a paid CD ballot.', [258]),
  source(278, 'AKB48官方：20周年紀念書「AKB48 20th Anniversary Book」', 'https://www.akb48.co.jp/news/detailpage/394310492', '2025-08-25', 'A_official_anniversary_book_metadata_search_result', 'Official search metadata identifies the October 14 release and 144-page specification; full detail page returned 503 during this research pass, so only those search-visible fields are retained as provisional.', [259]),
  source(279, 'AKB48官方：20周年紀念書手寫訊息位置更正', 'https://www.akb48.co.jp/news/detailpage/405677288', '2025-10-14', 'A_official_release_day_erratum', 'Confirms 八木愛月 and 伊藤百花 handwritten messages were swapped between pages 15 and 16 and publishes an apology; no blame is assigned to either member.', [260]),
  source(280, 'AKB48官方：「ここからだ」studio錄音專輯與照片會安排', 'https://www.akb48.co.jp/news/detailpage/405496487', '2025-10-13', 'A_official_stage_album_and_event_schedule', 'Announces a December 17 studio recording release limited to AKB48 Official Shop, notes no CD-shop distribution, and lists four November/December photo-event dates and the 16-member original-stage cast.', [261]),
  source(281, 'AKB48官方：21期生甄選開始與三種申請渠道', 'https://www.akb48.co.jp/news/detailpage/368570164', '2025-05-05', 'A_official_audition_opening_and_eligibility_notice', 'Opens applications May 5–June 29 through web, karaoke and LINE. Eligibility and move/attendance conditions belong to applicant paths, not ordinary fan actions.', [262]),
  source(282, 'AKB48官方：21期五人公開亮相日個人X帳號', 'https://www.akb48.co.jp/news/detailpage/417445593', '2025-12-04', 'A_official_named_new_generation_account_notice', 'Lists 髙橋舞桜、田中沙友利、牧戸愛茉、森川優、渡邉葵心 and says they were unveiled that day; account creation is not evidence a player followed them.', [263]),
  source(283, 'ORICON：21期五人於Request Hour演出「#好きなんだ」', 'https://www.oricon.co.jp/news/2422834/full/', '2025-12-04', 'B_contemporaneous_entertainment_event_report', 'Reports the five 21期 public debut and their performance of 「#好きなんだ」 at the Nippon Budokan Request Hour. This supports a public-activity date, not a formal accession date.', [263]),
  source(284, 'AKB48官方：21期研究生參加12月兩日團體照片會', 'https://www.akb48.co.jp/news/detailpage/419006356', '2025-12-11', 'A_official_new_member_group_photo_event_notice', 'Adds all five 21期 to December 13–14 group photos; participation requires an event ticket or an eligible same-day goods purchase, and no player participation is inferred.', [264]),
  source(285, 'AKB48官方：21期五人登上「アップトゥボーイ」', 'https://www.akb48.co.jp/news/detailpage/419454229', '2025-12-13', 'A_official_magazine_appearance_notice', 'Names the five 21期 members in the December 23 issue of 「アップトゥボーイ」; issue purchase or player exposure is unknown.', [265]),
  source(286, 'AKB48官方：劇場20周年「PARTYがはじまるよ」記念公演', 'https://www.akb48.co.jp/news/detailpage/416447237', '2025-11-30', 'A_official_theater_anniversary_schedule', 'Schedules the December 8 special performance with current members and trainees, with 1期 alumni invited for the 「桜の花びらたち」 encore; the announcement does not establish individual attendance.', [266]),
  source(287, 'AKB48官方：板野友美追加出演劇場20周年特別公演', 'https://www.akb48.co.jp/news/detailpage/418252680', '2025-12-08', 'A_official_same_day_guest_addition_notice', 'Adds 板野友美 as an OG guest on the day of the theater anniversary performance; it does not imply any player was present.', [266]),
  source(288, '日刊スポーツ：19期五人全員於武道館昇格', 'https://www.nikkansports.com/entertainment/akb48/news/202512040001585.html', '2025-12-04', 'B_contemporaneous_event_report', 'Reports that all five 19期 research students were promoted during the December 4 anniversary Request Hour. The public promotion date is not a formal accession or debut date.', [267]),
  source(289, 'KING RECORDS TODAY：Request Hour Best 20武道館曲目記錄', 'https://news.kingrecords.co.jp/2025/12/48017/', '2025-12-04', 'A_official_label_post_event_setlist', 'Publishes the Request Hour setlist after the show, including 「根も葉もRumor」, 「晴れ渡る」 and 「#好きなんだ」; the displayed song order is not asserted here as vote rank.', [268]),
];

const claims = [
  claim(245, '65th單曲「まさかのConfession」於2025-04-02發售；八木愛月以18期研究生身份首次擔任表題曲Center，伊藤百花與花田藍衣首次入選。公告、MV公開、正式發售與玩家接觸日期分開。', [260,261], '2025-01-06/2025-04-02', '2025-01-06', 'dated official announcement, later title confirmation and release', 'verified_official_65th_release_and_trainee_center', '可以免費聽MV、同學提起或只看歌名；選擇付費版本、握手或線上お話し會須另有資格與預算，不預設購買。'),
  claim(246, '65th收錄「桜の花びらたち 2025」全員演唱曲、「晴れ渡る」18期研究生曲及「Skipping stone」19・20期研究生曲；是三類不同作品接觸點，不等於每名玩家聽過或買過CD。', [262], '2025-02-14/2025-04-02', '2025-02-14', 'dated official tracklist and group credits', 'verified_official_track_credits', '可把全員Cover、研究生原創曲與推しCenter視為不同聆聽入口；不得用歌詞或暗示三首歌同一性質。'),
  claim(247, '官方預告65th MV於2025-03-08首播，並安排當日劇場公演由16名選拔成員首次表演；同日官方頁確認MV與先行配信已公開，但個人觀看與表演現場出席仍未知。', [263,264], '2025-03-06/2025-03-08', '2025-03-06', 'dated advance schedule plus same-day release confirmation', 'verified_official_mv_and_first_performance_schedule', '學生可能午休後看回放、輪班者可能只讀摘要，海外可及性要按時區和服務確認；錯過不扣興趣。'),
  claim(248, '2025-05-05至06東京春季演唱會共有三場，5月6日為村山彩希卒業演唱會；她的劇場演出累計逾1,300回是官方公告的活動記錄，不代表玩家到場或人人有相同回憶。', [265,266], '2025-02-09/2025-05-05/2025-05-06/2025-06-15', '2025-02-09', 'dated ticket schedule plus later graduation-theater/service notice', 'verified_official_spring_concert_and_separate_graduation_dates', '假日、車程和申請門票可改變能否出席；看直播、延後認識劇場記錄、略過或只記得某首歌均可成立。'),
  claim(249, '官方於2025-04-02宣布18期八人全員昇格正規成員；同時公布6月27–29日四場昇格記念LIVE。升格身份事件與後續演出分開計。', [267], '2025-04-02/2025-06-27/2025-06-29', '2025-04-02', 'dated official promotion announcement and future live schedule', 'verified_18th_full_generation_promotion_and_live_announcement', '老飯可以回想研究生舞台、新飯可以由升格消息開始認人；人物情緒是玩家原創感受。'),
  claim(250, '18期記念LIVE在KT Zepp Yokohama舉行四場，票價8,900日圓另加飲品費；官方對白鳥沙怜與近藤沙樹列出部分場次／21時前的年齡時間限制。公布名單不代表每人每場全程出席。', [268], '2025-04-18/2025-06-27/2025-06-29', '2025-04-18', 'dated official cast, ticket and schedule notice', 'verified_live_schedule_ticket_price_and_minor_time_limits', '需要同時處理假期、交通、有限預算與未成年演出時間；不寫成每位玩家都能入場或未成年人可無限制夜歸。'),
  claim(251, '18期昇格LIVE另有四場SHOWROOM配信與成員六日接力安排，官方說明直播及回看窗；它與現場門票是不同接觸渠道。', [269], '2025-06-20/2025-06-27/2025-06-29', '2025-06-20', 'dated official live/relay schedule', 'verified_official_stream_schedule', '付費或平台條件須用當時條款；玩家可以不追直播、之後看摘要或等待下一次公演。'),
  claim(252, '66th單曲「Oh my pumpkin!」於2025-08-13發售，22人表題選拔包含11名現役成員、前田敦子／高橋みなみ／小嶋陽菜／指原莉乃四名OG及七個海外姊妹團各一人；官方稱海外姊妹團成員首次參與AKB48表題曲。', [270,271], '2025-05-31/2025-07-11/2025-08-13', '2025-05-31', 'dated official announcement, title/roster notice and release schedule', 'verified_official_cross_border_66th_cast', '可成為老歌飯、海外飯與新飯的交會話題；不得把七國選拔寫成所有海外玩家都能投票或見到成員。'),
  claim(253, '66th發售日官方安排20:45直播，列42名現役成員及前田敦子、高橋みなみ、小嶋陽菜三名OG；另明列指原莉乃、海外姊妹團成員與成田香姫奈不參與該場直播。', [272], '2025-08-12/2025-08-13', '2025-08-12', 'dated official livestream schedule and named exceptions', 'verified_official_release_day_stream_roster', '不能把單曲選拔名單抄成直播名單；不同地區網絡、工作和上課時段會影響接觸，但不假設玩家收看。'),
  claim(254, '20周年日本巡演由地方場延伸至日本武道館年末六場，票務階段、城市交通及場次容量分開；預告不保證申請中選或玩家可請假。', [273], '2025-05-05/2025-08-16/2025-12-07', '2025-05-05', 'dated official tour announcement and ticket windows', 'verified_official_national_tour_schedule', '地方玩家先看最近一站、東京圈老飯等武道館、海外玩家考慮旅費；不使用虛構中選機率。'),
  claim(255, '香港站安排於2025-10-07星期二20:00在香港會議展覽中心5BC舉行，官方列出16名計劃演出成員、HK$688至1,688票價及Trip.com每張HK$90附加費；售票安排不是出席證明。', [274], '2025-06-26/2025-10-07', '2025-06-26', 'dated official Hong Kong schedule and ticket notice', 'verified_hong_kong_show_roster_price_and_time', '可呈現香港上班族放工趕場、學生衡量票價、外地居民交通或留在家追消息；正式班表與玩家所在地才決定分支。'),
  claim(256, '香港站Trip.com先行配額於2025-08-11公告已售罄，官方再開HK Ticketing一般發售並加入SHOW-WA作開場；一般發售結果在此來源未交代。', [275], '2025-08-11/2025-10-07', '2025-08-11', 'dated official ticket-sales update', 'verified_presale_sold_out_general_sale_opened', '不可把預售售罄延伸成全場售罄；玩家可以候一般售票、放棄或看完場後回顧。'),
  claim(257, '上海站原定2025-09-26至27舉行，官方於9月12日稱與主辦方協議後因「諸般の事情」延期，承諾退款並計劃2026年重排；官方沒有公開具體原因。', [276], '2025-09-12/2025-09-26/2025-09-27/2026', '2025-09-12', 'dated official postponement and refund notice', 'verified_postponement_reason_unspecified', '玩家可遇到計劃突然取消、退款等待與失落或鬆一口氣等不同原創反應；不代官方猜測地緣或政治原因。'),
  claim(258, '2025 Request Hour Best20允許兩類投票：會員／特定服務序號，以及DMM或集團映像倉庫等直接投票；不同服務資格與取得序號期限各異，投票截止10月5日。它不是只有購買CD才可參與的制度。', [277], '2025-09-14/2025-10-05/2025-12-04', '2025-09-14', 'dated official voting rules and event schedule', 'verified_request_hour_multiple_voting_paths', '遊戲可呈現挑歌、回想老stage、選免費可用路徑或完全不投；投票活動與買票入場是兩條不同條件。'),
  claim(259, 'AKB48官方搜尋資料指20周年紀念書「AKB48 20th Anniversary Book」於2025-10-14發售，共144頁；官方詳細頁本次回應503，故頁數只列 provisional，等待直接頁面再核。', [278], '2025-08-25/2025-10-14', '2025-08-25', 'official search metadata only; direct page fetch unavailable', 'provisional_official_metadata_needs_direct_page_verification', '只作待核出版紀錄，不生成已讀內容、購買或成員閱讀私人留言場景。'),
  claim(260, '官方10月14日更正20周年紀念書第15頁八木愛月與第16頁伊藤百花的手寫訊息位置互換並致歉；更正針對印刷排版，不歸咎成員。', [279], '2025-10-14', '2025-10-14', 'dated official correction on publication day', 'verified_official_book_erratum', '可成為粉絲討論書本校對的小型媒體記憶，笑點放在製作流程，不嘲弄或捏造成員反應。'),
  claim(261, '18th Stage「ここからだ」studio錄音專輯宣布2025-12-17發售且只在AKB48 Official Shop銷售；另列四場2-shot照片會。原公演首日、錄音商品與購買者活動分開。', [280], '2025-10-13/2025-11-29/2025-12-17', '2025-10-13', 'dated official album and event announcement', 'verified_official_stage_album_distribution_and_photo_event_schedule', '玩家可只記住劇場曲、等待媒體報道、選擇買CD或略過；本批不假定一般CD店買得到。'),
  claim(262, 'AKB48第21期生甄選於2025-05-05至06-29接受網頁、卡拉OK及LINE申請；官方另列資格與可參加日常劇場活動等條件。這是候選人路徑，並非粉絲應援事件。', [281], '2025-05-05/2025-06-29', '2025-05-05', 'dated official audition opening and application channels', 'verified_official_audition_window', '可作同齡玩家或家人看到徵選廣告的分支，須再核當年完整資格；不將玩家自動寫成參賽者。'),
  claim(263, '21期五人於2025-12-04武道館Request Hour首次公開亮相並表演「#好きなんだ」；官方同日公布五人個人X帳號，正式合格或契約生效日仍不由此倒推。', [282,283], '2025-12-04', '2025-12-04', 'official named-account notice plus contemporaneous performance report', 'verified_21st_public_debut_and_named_members; formal accession date unknown', '玩家可在現場、轉播／次日報道、朋友短訊或多年後回看時第一次認識她們；現場接觸不推定。'),
  claim(264, '21期五人其後加入2025-12-13至14橫濱團體照片會；參與需要既有權利或當日合資格購物換券，活動新聞本身不構成免費可入場保證。', [284], '2025-12-11/2025-12-13/2025-12-14', '2025-12-11', 'dated official event addition and participation terms', 'verified_21st_group_photo_event_conditions', '以可負擔預算、外地交通和購物資格生成不同選擇；可不買、不赴會或只讀新人資料。'),
  claim(265, '21期五人全員獲官方通知將登上2025-12-23發售的「アップトゥボーイ vol.358」；刊物露出與前述劇場首次登台是不同媒體接觸點。', [285], '2025-12-13/2025-12-23', '2025-12-13', 'dated official magazine announcement', 'verified_21st_named_magazine_appearance', '玩家可由雜誌封面、朋友借閱或稍後介紹認人；不推定購買或每位成員的私下性格。'),
  claim(266, 'AKB48劇場於2025-12-08迎來20周年，官方預告現役與研究生演出「PARTYがはじまるよ」，並邀請1期生OG在Encore合唱「桜の花びらたち」；板野友美同日被官方追加為嘉賓。', [286,287], '2025-11-30/2025-12-08', '2025-11-30', 'dated official anniversary schedule plus same-day guest addition', 'verified_anniversary_schedule_and_itano_guest_addition; full attendance not inferred', '可連結老飯首次劇場回憶與新飯第一次接觸；沒有要求玩家悲傷、入場或認得所有OG。'),
  claim(267, '日刊スポーツ報道19期研究生五人於2025-12-04 Request Hour現場全部升格正規成員；升格生效與2024公開亮相、首次正式加入日分開。', [288], '2025-12-04', '2025-12-04', 'contemporaneous dated entertainment report', 'verified_contemporaneous_19th_full_promotion_report', '五人不必有相同玩家熟悉度；把升格作生涯里程碑，不推論誰的努力或成員私人反應。'),
  claim(268, 'KING RECORDS於2025-12-04事後公布Request Hour Best20曲目表，曲目包括「根も葉もRumor」「晴れ渡る」「抑えきれない衝動」等；網頁所列順序在本資料不解讀成投票排名。', [289], '2025-12-04', '2025-12-04', 'dated official label post-event setlist', 'verified_request_hour_setlist_not_vote_ranking', '可讓不同入坑年代玩家以歌曲回憶同一晚；不把沒有來源的排名或全場反應寫成史實。'),
];

const groups = [
  groupEvent('akb-2025-65th-trainee-center', ['八木愛月','伊藤百花','花田藍衣'], '2025-01-06/2025-04-02', '2025-01-06', '65th_single_release_and_first_trainee_center', [260,261], [245], 'verified_official_release_and_selection', 'single release and named selection confirmed; individual fan purchase/viewing unknown', '65th「まさかのConfession」與研究生Center的前置公告；實際發售在4月2日。'),
  groupEvent('akb-2025-65th-generation-tracks', ['AKB48全員','18期','19期','20期'], '2025-02-14/2025-04-02', '2025-02-14', '65th_all_member_cover_and_trainee_tracks', [262], [246], 'verified_official_track_credits', 'release confirmed; individual listening and purchases unknown', '全員Cover與兩首研究生曲作不同公開作品；不複製歌詞。'),
  groupEvent('akb-2025-65th-mv-first-performance', ['八木愛月','まさかのConfession選抜16名'], '2025-03-06/2025-03-08', '2025-03-06', '65th_mv_premiere_and_theater_first_performance', [263,264], [247], 'verified_official_schedule_and_mv_release', 'MV release confirmed; planned stage show listed; player viewing/attendance unknown', '官方公告與當日公開確認保留；劇場計劃不作個別到場證明。'),
  groupEvent('akb-2025-spring-concerts-murayama-graduation', ['村山彩希','AKB48'], '2025-02-09/2025-05-05/2025-05-06/2025-06-15', '2025-02-09', '20th_spring_concert_and_graduation_schedule', [265,266], [248], 'verified_official_spring_concert_and_separate_theater_date', 'concert schedule and separate theater performance date confirmed; individual attendance unknown', '兩日演唱會及6月劇場卒業公演分開，不將公告當完成出席。'),
  groupEvent('akb-2025-18th-full-promotion', ['18期生八人'], '2025-04-02', '2025-04-02', '18th_full_generation_promotion', [267], [249], 'verified_official_promotion_announcement', 'promotion announced; individual timing is not extended beyond the dated notice', '升格公告作成員群體里程碑，並非每人私下互動。'),
  groupEvent('akb-2025-18th-promotion-live', ['18期生','19期研究生','20期研究生'], '2025-04-18/2025-06-27/2025-06-29', '2025-04-18', '18th_promotion_live_ticketed_schedule', [268], [250], 'verified_official_cast_ticket_and_minor_limits', 'four shows scheduled; no player ticket draw result or attendance assumed', 'KT Zepp Yokohama、票價、飲品費、白鳥與近藤演出時間限制均保留。'),
  groupEvent('akb-2025-18th-promotion-live-streams', ['18期生八人'], '2025-06-20/2025-06-27/2025-06-29', '2025-06-20', '18th_live_stream_and_member_relay', [269], [251], 'verified_official_live_and_archive_schedule', 'stream schedule confirmed; viewing and eligibility unknown', '線上安排與場地門票分開。'),
  groupEvent('akb-2025-66th-global-selection', ['前田敦子','高橋みなみ','小嶋陽菜','指原莉乃','AKB48現役11名','海外姊妹團七名'], '2025-05-31/2025-07-11/2025-08-13', '2025-05-31', '66th_cross_border_anniversary_single', [270,271], [252], 'verified_official_current_og_and_overseas_cast', 'release schedule confirmed; individual member attendance and fan exposure unknown', '明確標出四名OG及七個姊妹團代表，海外首度參與表題曲是官方口徑。'),
  groupEvent('akb-2025-66th-release-livestream', ['AKB48現役42名','前田敦子','高橋みなみ','小嶋陽菜'], '2025-08-12/2025-08-13', '2025-08-12', '66th_release_day_stream', [272], [253], 'verified_official_named_stream_and_exceptions', 'broadcast scheduled; personal viewing and all-song exposure unknown', '依42人名單記錄，不能用22人選拔名單代替直播名單。'),
  groupEvent('akb-2025-national-tour', ['AKB48','五個日本地區','日本武道館'], '2025-05-05/2025-08-16/2025-12-07', '2025-05-05', '20th_national_tour_and_budokan_schedule', [273], [254], 'verified_official_tour_schedule', 'tour dates announced; no application outcome or attendance assumed', '地方場與年末武道館構成不同旅程成本與假期選擇。'),
  groupEvent('akb-2025-hong-kong-tour', ['AKB48香港公演16名計劃出演者'], '2025-06-26/2025-10-07', '2025-06-26', 'hong_kong_20th_tour_schedule', [274], [255], 'verified_official_hong_kong_tour_and_price', 'scheduled for Oct 7; participant attendance unknown', 'HKCEC、20:00、票價梯級與90元附加費照公告保存。官方原頁一處將「武藤小麟」顯示為「武藤小鱗」，本批不把該疑似字誤納入具名個人名單。'),
  groupEvent('akb-2025-hong-kong-ticket-update', ['AKB48','SHOW-WA'], '2025-08-11/2025-10-07', '2025-08-11', 'hong_kong_presale_and_general_ticket_update', [275], [256], 'verified_official_presale_and_general_sale_notice', 'Trip.com presale allocation sold out; general sale announced, final result unknown', '預售售罄不等同一般售票售罄。'),
  groupEvent('akb-2025-shanghai-postponement', ['AKB48 Shanghai tour stop'], '2025-09-12/2025-09-26/2025-09-27/2026', '2025-09-12', 'international_tour_postponement_and_refund', [276], [257], 'verified_official_postponement_reason_unspecified', 'scheduled show postponed; refunds announced; cause not disclosed', '只記官方「諸般の事情」與退款，保留原因未知。'),
  groupEvent('akb-2025-request-hour-voting', ['AKB48 Request Hour Best20'], '2025-09-14/2025-10-05/2025-12-04', '2025-09-14', 'request_hour_voting_and_eligibility', [277], [258], 'verified_official_multi_route_voting_rules', 'voting window and later event recorded; player vote/attendance unknown', '分開序號來源、直接投票服務、資格、截止日與入場票。'),
  groupEvent('akb-2025-anniversary-book', ['AKB48 20th Anniversary Book'], '2025-08-25/2025-10-14', '2025-08-25', '20th_anniversary_book_release_metadata', [278], [259], 'provisional_official_search_metadata_direct_page_unavailable', 'release metadata only; content, purchase and reading unverified', '144頁仍待直接頁面核查，不進入已驗證玩法。'),
  groupEvent('akb-2025-anniversary-book-erratum', ['八木愛月','伊藤百花'], '2025-10-14', '2025-10-14', 'anniversary_book_print_correction', [279], [260], 'verified_official_print_erratum', 'correction notice published; no personal reaction inferred', '只描述訊息排版互換，避免把製作錯誤歸責兩位成員。'),
  groupEvent('akb-2025-18th-stage-recording-album', ['AKB48 18th Stage「ここからだ」'], '2025-10-13/2025-11-29/2025-12-17', '2025-10-13', 'theater_stage_recording_release_and_photo_event', [280], [261], 'verified_official_shop_only_release_and_event_schedule', 'shop-only product/event schedule; no purchase, ticket or attendance inferred', 'Official Shop限定、CD店無售、四個照片會日期分開列示。'),
  groupEvent('akb-2025-21st-audition', ['AKB48第21期生甄選'], '2025-05-05/2025-06-29', '2025-05-05', '21st_audition_application_window', [281], [262], 'verified_official_audition_window', 'application period ended; no applicant identity inferred', '粉絲看到甄選消息與自己成為候選人是不同故事。'),
  groupEvent('akb-2025-21st-public-debut', ['髙橋舞桜','田中沙友利','牧戸愛茉','森川優','渡邉葵心'], '2025-12-04', '2025-12-04', '21st_public_debut_and_first_stage', [282,283], [263], 'verified_official_names_and_contemporaneous_stage_report', 'public debut reported and official accounts opened; player contact/attendance unknown', '記錄五人首次公開亮相與「#好きなんだ」表演；不倒推正式合格日。'),
  groupEvent('akb-2025-19th-promotion', ['伊藤百花','奥本カイリ','川村結衣','白鳥沙怜','花田藍衣'], '2025-12-04', '2025-12-04', '19th_full_promotion_report', [288], [267], 'verified_contemporaneous_nikkan_event_report', 'all five promotion reported same day; separate membership start remains unresolved', '19期昇格與21期公開亮相同場發生，但屬兩個不同成員群體故事。'),
  groupEvent('akb-2025-21st-photo-event', ['21期研究生五人'], '2025-12-11/2025-12-13/2025-12-14', '2025-12-11', '21st_group_photo_event_access', [284], [264], 'verified_official_event_and_purchase_access_conditions', 'scheduled; individual ticket/goods purchase and attendance unknown', '同日購物換券是規則，不是免費參加。'),
  groupEvent('akb-2025-21st-magazine', ['21期研究生五人'], '2025-12-13/2025-12-23', '2025-12-13', '21st_magazine_feature', [285], [265], 'verified_official_magazine_appearance_notice', 'issue scheduled; player purchase/read unknown', '刊物接觸可與首次舞台相隔數日。'),
  groupEvent('akb-2025-theater-20th-anniversary', ['AKB48現役與研究生','1期生OG'], '2025-11-30/2025-12-08', '2025-11-30', 'theater_20th_anniversary_performance', [286,287], [266], 'verified_official_schedule_and_same_day_itano_addition', 'special performance scheduled; no player attendance assumed', '「PARTYがはじまるよ」及OG encore為官方預告；板野友美為同日追加。'),
  groupEvent('akb-2025-request-hour-setlist-publication', ['AKB48 Request Hour Best20'], '2025-12-04', '2025-12-04', 'request_hour_post_event_setlist', [289], [268], 'verified_official_label_setlist_not_rank_order', 'setlist published after event; vote rank interpretation excluded', '歌單回看可帶出不同年代入坑者的個人記憶，不聲稱所有人投同一首歌。'),
];

const staged = read(stagedPath);
const candidates = [];
const addCandidate = (name, cohort, spec) => {
  const person = staged.find((item) => item.name_ja === name && item.cohort === cohort);
  if (!person) throw new Error(`Missing staged member ${cohort} ${name}`);
  const slug = `${cohort.replace('期','')}-${name.replace(/[^\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}]/gu,'')}`;
  candidates.push({
    id: `akb15-member-2025-${slug}-${spec.suffix}`,
    generation: Number(cohort.match(/\d+/)?.[0]), cohort, member_id: person.id,
    member_name_ja: name, event_date: spec.date, known_since: spec.known,
    kind: spec.kind, topic_group: spec.topic,
    related_event_ids: spec.events, source_ids: spec.sources.map(sid), claim_ids: spec.claims.map(cid),
    verification_status: spec.status ?? 'verified_named_public_activity_or_group_credit; full interval is not inferred',
    content_sensitivity: 'public_member_metadata; no private reaction, bond or affection inferred',
    member_year_counted: true,
    playability: 'research_only; candidate evidence is not implemented in runtime',
    date_precision: spec.precision ?? 'dated public event/schedule; no formal join or full interval inferred',
    scope_note: spec.note,
  });
};
const addTopicFor = (names, cohort, spec) => names.forEach((name) => addCandidate(name, cohort, spec));

const gen17 = ['太田有紀','佐藤綺星','橋本恵理子','畠山希美','平田侑希','布袋百椛','正鋳真優','水島美結','山﨑空'];
const gen18 = ['秋山由奈','新井彩永','工藤華純','久保姫菜乃','迫由芽実','成田香姫奈','八木愛月','山口結愛'];
const gen19 = ['伊藤百花','奥本カイリ','川村結衣','白鳥沙怜','花田藍衣'];
const gen20 = ['大賀彩姫','近藤沙樹','丸山ひなた'];
const gen21 = ['髙橋舞桜','田中沙友利','牧戸愛茉','森川優','渡邉葵心'];

const allMemberTrack = (cohort, names) => addTopicFor(names, cohort, {
  suffix: '65th-all-member-cover', date: '2025-02-14/2025-04-02', known: '2025-02-14',
  kind: 'member_named_65th_all_member_20th_cover_track', topic: 'akb_2025_65th_all_member_anniversary_cover',
  events: ['akb-2025-65th-generation-tracks'], sources: [262], claims: [246],
  note: 'Official 65th credit describes 「桜の花びらたち 2025」 as an all-member recording. The member-year link uses the named 2025 roster cross-check; individual vocal contribution, listening and purchase are not separately inferred.',
  status: 'verified_official_all_member_track_credit_with_named_2025_roster_cross_check; full membership interval unknown',
});
allMemberTrack('17期', gen17);
allMemberTrack('18期', gen18);
allMemberTrack('19期', gen19);
allMemberTrack('20期', gen20);

addTopicFor(gen17, '17期', {
  suffix: '66th-release-stream', date: '2025-08-12/2025-08-13', known: '2025-08-12',
  kind: 'member_named_66th_release_day_stream_schedule', topic: 'akb_2025_66th_release_day_stream',
  events: ['akb-2025-66th-release-livestream'], sources: [272], claims: [253],
  note: 'Named in the official 42-member planned stream roster; this is scheduled participation, not proof of final attendance or player viewing.',
});
addCandidate('佐藤綺星','17期', { suffix:'66th-title-selection', date:'2025-05-31/2025-08-13', known:'2025-05-31', kind:'member_named_66th_single_selection', topic:'akb_2025_66th_anniversary_selection', events:['akb-2025-66th-global-selection'], sources:[270,271], claims:[252], note:'Named current-member selection; title participation is a sourced public work, not evidence of universal popularity.' });
for (const name of ['佐藤綺星','平田侑希']) addCandidate(name,'17期', { suffix:'hong-kong-tour-roster', date:'2025-06-26/2025-10-07', known:'2025-06-26', kind:'member_named_hong_kong_tour_schedule', topic:'akb_2025_hong_kong_tour', events:['akb-2025-hong-kong-tour'], sources:[274], claims:[255], note:'Officially listed as a planned Hong Kong performer; no member or fan attendance is inferred.' });

addTopicFor(gen18, '18期', {
  suffix: '65th-18th-song', date: '2025-02-14/2025-04-02', known: '2025-02-14',
  kind: 'member_named_18th_generation_original_track', topic: 'akb_2025_18th_original_track_harewataru',
  events: ['akb-2025-65th-generation-tracks'], sources: [262], claims: [246],
  note: 'Official credits identify 「晴れ渡る」 as an 18期 song; the group credit is not a personal purchase/listening claim.',
});
addTopicFor(gen18, '18期', {
  suffix: 'full-promotion', date: '2025-04-02', known: '2025-04-02',
  kind: 'member_named_full_generation_promotion', topic: 'akb_2025_18th_full_promotion',
  events: ['akb-2025-18th-full-promotion'], sources: [267], claims: [249],
  note: 'Officially announced all eight as promoted on April 2; promotion date does not change the sourced public debut date or imply fan response.',
});
addTopicFor(gen18, '18期', {
  suffix: 'promotion-live', date: '2025-04-18/2025-06-27/2025-06-29', known: '2025-04-18',
  kind: 'member_named_18th_promotion_live_schedule', topic: 'akb_2025_18th_promotion_live',
  events: ['akb-2025-18th-promotion-live'], sources: [268], claims: [250],
  note: 'All eight are named in the four-show schedule. 白鳥沙怜 has partial-stage limits; no ticket draw, attendance or complete participation is assumed.',
});
addTopicFor(['秋山由奈','新井彩永','工藤華純','久保姫菜乃','迫由芽実','八木愛月'], '18期', {
  suffix: '66th-title-selection', date: '2025-05-31/2025-08-13', known: '2025-05-31',
  kind: 'member_named_66th_single_selection', topic: 'akb_2025_66th_anniversary_selection',
  events: ['akb-2025-66th-global-selection'], sources: [270,271], claims: [252],
  note: 'Only members listed in the official 22-person title selection are included; other 18期 members are not inferred as selected.',
});

for (const cohort of ['19期','20期']) {
  const names = cohort === '19期' ? gen19 : gen20;
  addTopicFor(names,cohort, {
    suffix:'65th-generation-original-track', date:'2025-02-14/2025-04-02', known:'2025-02-14',
    kind:'member_named_65th_generation_track', topic:'akb_2025_65th_generation_track_skipping_stone',
    events:['akb-2025-65th-generation-tracks'], sources:[262], claims:[246],
    note:'Official track credits list 「Skipping stone」 for the named 19・20期 members; group credit is not a listening/purchase claim.',
  });
}
for (const cohort of ['19期','20期']) {
  const names = cohort === '19期' ? gen19 : gen20;
  addTopicFor(names,cohort, {
    suffix:'18th-promotion-live', date:'2025-04-18/2025-06-27/2025-06-29', known:'2025-04-18',
    kind:'member_named_18th_promotion_live_guest_schedule', topic:'akb_2025_18th_promotion_live_guest',
    events:['akb-2025-18th-promotion-live'], sources:[268], claims:[250],
    note:'Named guest appearance in the 18期 celebration schedule; no full-duration attendance or player entry is inferred.',
  });
}
addTopicFor(['伊藤百花','花田藍衣'],'19期', {
  suffix:'66th-title-selection', date:'2025-05-31/2025-08-13', known:'2025-05-31',
  kind:'member_named_66th_single_selection', topic:'akb_2025_66th_anniversary_selection',
  events:['akb-2025-66th-global-selection'], sources:[270,271], claims:[252],
  note:'Both are named in the official 66th selection; this is a group work credit, not evidence of player preference or personal interaction.',
});
addTopicFor(gen19,'19期', {
  suffix:'19th-full-promotion', date:'2025-12-04', known:'2025-12-04',
  kind:'member_named_full_generation_promotion', topic:'akb_2025_19th_full_promotion',
  events:['akb-2025-19th-promotion'], sources:[288], claims:[267],
  note:'Contemporaneous press reports all five promotions on December 4. The report does not establish formal joining or departure dates.',
});
addTopicFor(gen20,'20期', {
  suffix:'TopYell-first-feature', date:'2025-03-28/2025-03-31', known:'2025-03-28',
  kind:'member_named_first_magazine_feature', topic:'akb_2025_20th_first_top_yell_feature',
  events:['akb-2025-65th-generation-tracks'], sources:[262], claims:[246],
  note:'This candidate uses the 65th track source only as a placeholder and is replaced below with the dedicated TopYell source when added.',
  status:'provisional_missing_source_mapping',
});

// Replace the placeholder topic row with dedicated sources/events after all event rows are defined.
const topYellSource = {
  id: sid(290), title: 'AKB48官方：20期研究生首次登上TopYell NEO 2025 SPRING',
  url: 'https://www.akb48.co.jp/news/detailpage/359788842', published_at: '2025-03-28',
  publication_date_status: 'dated publication metadata', retrieved_at: '2026-10-25',
  source_level: 'A_official_first_magazine_appearance_notice',
  observed_via: 'Names 大賀彩姫, 近藤沙樹 and 丸山ひなた for the magazine issue released March 31; player purchase or reading is unknown.',
  content_sensitivity: 'public_group_event_history', claims: [cid(269)],
};
const showroomSource = {
  id: sid(291), title: 'AKB48官方：20期研究生首次SHOWROOM特番及個人接力直播',
  url: 'https://www.akb48.co.jp/news/detailpage/369643094', published_at: '2025-05-10',
  publication_date_status: 'dated publication metadata', retrieved_at: '2026-10-25',
  source_level: 'A_official_named_stream_schedule',
  observed_via: 'Schedules all three 20期 members on May 11 for a 14:00 group program and three named 15-minute relay slots; no player viewing inferred.',
  content_sensitivity: 'public_group_event_history', claims: [cid(270)],
};
const s290 = {
  id: sid(292), title: 'AKB48官方：20th Anniversary Book出版公告（詳細頁搜尋摘要，原頁503）',
  url: 'https://www.akb48.co.jp/news/detailpage/394310492', published_at: '2025-08-25',
  publication_date_status: 'dated search result metadata; direct page unavailable at retrieval', retrieved_at: '2026-10-25',
  source_level: 'A_official_metadata_via_search_only',
  observed_via: 'Search result provides release date October 14 and 144-page specification. Direct page returned HTTP 503; keep metadata provisional and do not treat the book contents as reviewed.',
  content_sensitivity: 'public_group_event_history', claims: [cid(259)],
};
sources.push(topYellSource, showroomSource, s290);
claims.push(
  claim(269, '20期研究生大賀彩姫、近藤沙樹、丸山ひなた於「TopYell NEO 2025 SPRING」首次登場；官方3月28日公告、雜誌3月31日發售，是否購買或閱讀未知。', [290], '2025-03-28/2025-03-31', '2025-03-28', 'dated official magazine notice and scheduled issue date', 'verified_official_first_magazine_appearance_announcement', '三人可以由雜誌介紹被同齡學生或媒體讀者認識；不從刊物露出推定人氣。'),
  claim(270, '20期三人於2025-05-11開設個人SHOWROOM，先有14:00團體特番，再各自接力直播15分鐘；配信時段是公告計劃，不證明實際直播完成或玩家收看。', [291], '2025-05-10/2025-05-11', '2025-05-10', 'dated official stream schedule', 'verified_official_named_20th_stream_schedule', '可按考試、工作、家中網絡選直播、延後認識、看別人摘要或略過，無須熬夜。'),
);
groups.push(
  groupEvent('akb-2025-20th-first-magazine-feature', gen20, '2025-03-28/2025-03-31', '2025-03-28', '20th_first_magazine_feature', [290], [269], 'verified_official_first_magazine_notice', 'issue scheduled; no player reading or purchase assumed', '20期公開面貌延伸到紙本媒體，與劇場登台和網絡直播分開。'),
  groupEvent('akb-2025-20th-first-showroom', gen20, '2025-05-10/2025-05-11', '2025-05-10', '20th_group_and_relay_stream_schedule', [291], [270], 'verified_official_named_stream_schedule', 'schedule confirmed; actual viewing and event completion not inferred', '團體一小時節目與三段個別接力各有時間；不用熬夜才算參與。'),
);
// Correct the provisional TopYell candidate to its own topic/event/source.
for (const row of candidates) if (row.kind === 'member_named_first_magazine_feature') {
  row.related_event_ids = ['akb-2025-20th-first-magazine-feature'];
  row.source_ids = [sid(290)]; row.claim_ids = [cid(269)];
  row.verification_status = 'verified_official_first_magazine_appearance_notice';
  row.scope_note = 'Officially announced first feature for the three named 20期 members; issue readership/purchase is unknown.';
}
addTopicFor(gen20,'20期', {
  suffix:'first-showroom-relay', date:'2025-05-10/2025-05-11', known:'2025-05-10',
  kind:'member_named_first_showroom_and_relay_stream', topic:'akb_2025_20th_first_showroom',
  events:['akb-2025-20th-first-showroom'], sources:[291], claims:[270],
  note:'Official schedule lists the group program and each person’s 15-minute relay slot; actual stream and fan viewing are not inferred.',
});
addTopicFor(['大賀彩姫','近藤沙樹','丸山ひなた'],'20期', {
  suffix:'66th-release-stream', date:'2025-08-12/2025-08-13', known:'2025-08-12',
  kind:'member_named_66th_release_day_stream_schedule', topic:'akb_2025_66th_release_day_stream',
  events:['akb-2025-66th-release-livestream'], sources:[272], claims:[253],
  note:'All three are named in the official 42-person planned stream roster; no final attendance or viewer exposure inferred.',
});

for (const name of ['伊藤百花','花田藍衣']) addCandidate(name,'19期', {
  suffix:'hong-kong-tour-roster', date:'2025-06-26/2025-10-07', known:'2025-06-26',
  kind:'member_named_hong_kong_tour_schedule', topic:'akb_2025_hong_kong_tour',
  events:['akb-2025-hong-kong-tour'], sources:[274], claims:[255], note:'Officially listed as planned Hong Kong performers; attendance remains unknown.',
});

addTopicFor(gen21,'21期', {
  suffix:'public-debut', date:'2025-12-04', known:'2025-12-04',
  kind:'member_named_first_public_debut_and_stage', topic:'akb_2025_21st_public_debut',
  events:['akb-2025-21st-public-debut'], sources:[282,283], claims:[263],
  note:'Official account notice and contemporaneous report support the public debut and 「#好きなんだ」 performance; no formal accession date is inferred.',
});
addTopicFor(gen21,'21期', {
  suffix:'group-photo-event', date:'2025-12-11/2025-12-13/2025-12-14', known:'2025-12-11',
  kind:'member_named_first_group_photo_event_schedule', topic:'akb_2025_21st_first_group_photo_event',
  events:['akb-2025-21st-photo-event'], sources:[284], claims:[264],
  note:'Participation is conditional on an event right or eligible goods purchase; no fan purchase or attendance is implied.',
});
addTopicFor(gen21,'21期', {
  suffix:'up-to-boy-feature', date:'2025-12-13/2025-12-23', known:'2025-12-13',
  kind:'member_named_first_up_to_boy_feature', topic:'akb_2025_21st_first_magazine_feature',
  events:['akb-2025-21st-magazine'], sources:[285], claims:[265],
  note:'Official announcement names all five for the December 23 issue; no player reading or purchase is inferred.',
});

// Count one topic per coherent single/live arc, then keep the research target
// bounded to two or three distinct topics per member-year for these cohorts.
for (const row of candidates) {
  if (row.topic_group.startsWith('akb_2025_65th_')) row.topic_group = 'akb_2025_65th_single_campaign';
  if (row.topic_group.startsWith('akb_2025_66th_')) row.topic_group = 'akb_2025_66th_single_campaign';
  if (row.generation === 18 && ['akb_2025_18th_full_promotion','akb_2025_18th_promotion_live'].includes(row.topic_group)) {
    row.topic_group = 'akb_2025_18th_promotion_and_live_arc';
  }
}
const topicPriority = {
  17: ['akb_2025_65th_single_campaign','akb_2025_66th_single_campaign','akb_2025_hong_kong_tour'],
  18: ['akb_2025_65th_single_campaign','akb_2025_18th_promotion_and_live_arc','akb_2025_66th_single_campaign'],
  19: ['akb_2025_65th_single_campaign','akb_2025_66th_single_campaign','akb_2025_19th_full_promotion','akb_2025_18th_promotion_live_guest','akb_2025_hong_kong_tour'],
  20: ['akb_2025_65th_single_campaign','akb_2025_20th_first_top_yell_feature','akb_2025_20th_first_showroom','akb_2025_66th_single_campaign','akb_2025_18th_promotion_live_guest'],
  21: ['akb_2025_21st_public_debut','akb_2025_21st_first_group_photo_event','akb_2025_21st_first_magazine_feature'],
};
const membersInBatch = new Map();
for (const row of candidates) {
  const key = `${row.member_id}|${row.generation}|${row.member_name_ja}`;
  if (!membersInBatch.has(key)) membersInBatch.set(key, []);
  membersInBatch.get(key).push(row);
}
for (const rows of membersInBatch.values()) {
  const generation = rows[0].generation;
  const priority = topicPriority[generation] ?? [];
  const groups = [...new Set(rows.map((row) => row.topic_group))];
  const selected = new Set(groups
    .sort((a, b) => (priority.indexOf(a) < 0 ? 999 : priority.indexOf(a)) - (priority.indexOf(b) < 0 ? 999 : priority.indexOf(b)) || a.localeCompare(b))
    .slice(0, 3));
  for (const row of rows) row.member_year_counted = selected.has(row.topic_group);
}

const presence = [
  ...gen17.map((name) => ({ name, cohort:'17期', sourceIds:[262,272], scope:'named in the official all-member 65th cover credit and the later 42-member 66th release-stream roster; these prove dated public-work/roster slices, not a complete membership interval' })),
  ...gen18.map((name) => ({ name, cohort:'18期', sourceIds:[262,267,268], scope:'named in 65th 18期 track credit and the 2025 full-promotion/live records; source-supported 2025 public activity only, no complete interval inferred' })),
  ...gen19.map((name) => ({ name, cohort:'19期', sourceIds:[262,268,288], scope:'named in the 65th research-student track, 18期 live guest schedule and contemporaneous December promotion report; full membership interval is separate' })),
  ...gen20.map((name) => ({ name, cohort:'20期', sourceIds:[262,268,290,291], scope:'named in 65th generation tracks, 18期 live, first magazine and SHOWROOM schedules; formal accession date and complete interval remain unknown' })),
  ...gen21.map((name) => ({ name, cohort:'21期', sourceIds:[282,283,284,285], scope:'first verified public-activity slice begins December 4 debut; later event and magazine notices confirm further December activity, not a formal accession date' })),
];
for (const row of presence) {
  const person = staged.find((item) => item.name_ja === row.name && item.cohort === row.cohort);
  if (!person) throw new Error(`Missing presence person ${row.cohort} ${row.name}`);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.sourceIds])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2025])].sort((a,b) => a-b);
  person.membership_intervals_verified = [
    ...(person.membership_intervals_verified ?? []).filter((item) => item.year_presence_only !== 2025),
    { year_presence_only:2025, valid_from:null, valid_to:null, source_ids:row.sourceIds, scope:row.scope },
  ];
  if (row.cohort === '21期') {
    person.visible_from = '2025-12-04';
    person.activity_started_at = '2025-12-04';
    person.source_membership_status = '2025_publicly_unveiled_research_student; formal accession date unknown';
    person.verification_status = 'verified_named_public_activity_from_2025-12-04; formal accession/departure date and full interval unknown';
  } else if (row.cohort === '20期') {
    person.visible_from ??= '2024-12-20';
    person.activity_started_at ??= '2024-12-20';
    person.verification_status = 'verified_named_public_activity_in_2024_and_2025; formal accession/departure date and full interval unknown';
  } else {
    person.verification_status = 'verified_named_public_activity_presence_2025_only; full interval and continuous activity not inferred';
  }
  person.eligible_for_runtime = false;
}

const dbSources = read(`${base}/sources.json`);
const dbClaims = read(`${base}/claims.json`);
const dbEvents = read(`${base}/events.json`);
const dbMemberEvents = read(`${base}/member-events.json`);
const updatedMemberEvents = upsert(dbMemberEvents, candidates);
write(`${base}/sources.json`, upsert(dbSources, sources));
write(`${base}/claims.json`, upsert(dbClaims, claims));
write(`${base}/events.json`, upsert(dbEvents, groups));
write(`${base}/member-events.json`, updatedMemberEvents);
write(stagedPath, staged);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const oldCoverage = read(matrixPath);
const h23 = {
  id:'H23', title:'2025：65th研究生Center、跨國20周年單曲、地方巡演與21期公開亮相',
  claim_ids:claims.map((row)=>row.id), claim_source:`${base}/claims.json`,
  research_status:'partial_source_verified_2025_group_events_and_named_activity_slices',
  runtime_status:'gap', runtime_verified:false,
  acceptance_contract:'2025分開65th發售／MV／研究生Center與同碟研究生歌曲、18期全員升格公告與四場記念LIVE、66th 4名OG及7姊妹團跨國選拔、發售日直播實際名單、東京／香港／上海巡演條件與延期、Request Hour多條投票路徑、20周年劇場與21期首次公開露面。只按命名成員及來源支持的不同topic計數；對已具名17–21期切片每人保留2–3個不同題材組，公告與同一企劃下多個日期不重複灌數；公布名單不當成個人到場；年末21期只記12月公開活動，正式加入日保持unknown。來源搜尋摘要、官方直頁503、同期報道及作者玩家處境清楚分級。',
  evidence:[`${base}/sources.json`,`${base}/claims.json`,`${base}/events.json`,`${base}/member-events.json`,'data/research/2026-10-25-member-chronology/member-year-coverage.json','docs/research/akb-2025-cross-border-anniversary-and-new-generations.md'],
  partial_mechanism_verified:false, tested_engine:'growth-0.12.0',
  note:'Original player paths may reflect HK after-work schedules, student budgets, national/regional travel, postponed Shanghai plans, fans who vote or abstain, and different first-entry years. These are authorship directions; no event is implemented or assumed experienced.',
};
if (oldCoverage.rows.some((row)=>row.id==='H23')) oldCoverage.rows=oldCoverage.rows.map((row)=>row.id==='H23'?h23:row);
else { oldCoverage.rows.push(h23); oldCoverage.counts.gap+=1; }
oldCoverage.counts.checks=oldCoverage.rows.length;
write(matrixPath,oldCoverage);

const summaryPath='output/r15-summary.json';
const summary=read(summaryPath);
summary.implementation.research_batch_2025_sources_added=sources.length;
summary.implementation.research_batch_2025_claims_added=claims.length;
summary.implementation.research_batch_2025_group_events_added=groups.length;
summary.implementation.research_batch_2025_member_candidates_added=candidates.length;
summary.implementation.research_batch_2025_counted_member_event_rows_added=candidates.filter((row)=>row.member_year_counted).length;
summary.implementation.research_batch_2025_public_activity_slices_added=presence.length;
summary.implementation.source_count=dbSources.length+sources.filter((row)=>!dbSources.some((old)=>old.id===row.id)).length;
summary.implementation.claim_count=dbClaims.length+claims.filter((row)=>!dbClaims.some((old)=>old.id===row.id)).length;
summary.implementation.early_group_event_research_rows=dbEvents.length+groups.filter((row)=>!dbEvents.some((old)=>old.id===row.id)).length;
summary.implementation.early_member_event_candidates=dbMemberEvents.length+candidates.filter((row)=>!dbMemberEvents.some((old)=>old.id===row.id)).length;
summary.implementation.distinct_counted_member_topic_groups=new Set(updatedMemberEvents.filter((row)=>row.member_year_counted).map((row)=>`${row.member_id ?? `${row.generation}:${row.member_name_ja}`}|${String(row.event_date).slice(0,4)}|${row.topic_group}`)).size;
summary.member_year_coverage.last_researched_year=2025;
summary.member_year_coverage.latest_batch='2025';
summary.member_year_coverage['2025_note']='2025 batch is source research only. Includes named public-activity slices for 9 of the 17期 members found in the 66th release stream roster, all 8 of 18期, all 5 of 19期, all 3 of 20期 and all 5 newly unveiled 21期 members. Each sourced 2025 member-year retains 2–3 distinct topic groups after grouping releases and multi-date promotion arcs; surplus candidate rows remain available but are not counted toward the target. 17期/18期/19期/20期 names in group credits are cross-checked against official 2025 notices; 21期 public activity starts with the December 4 reveal and does not establish a formal accession date. No attendance or media exposure is inferred. The 20th-anniversary book page remained 503 and its 144-page metadata remains provisional.';
summary.research_validation={command:'node scripts/validate-r15-research.mjs',result:'PENDING',passed:null,failed:null,artifact:'output/r15/research-validation.json'};
write(summaryPath,summary);
console.log(JSON.stringify({sources_added:sources.length,claims_added:claims.length,group_events_added:groups.length,member_candidates_added:candidates.length,public_activity_slices_added:presence.length,cohorts:{'17期':gen17.length,'18期':gen18.length,'19期':gen19.length,'20期':gen20.length,'21期':gen21.length}},null,2));
