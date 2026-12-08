import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const discoveriesPath = `${base}/member-discoveries.json`;
const read = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const write = (p, v) => writeFileSync(resolve(root, p), `${JSON.stringify(v, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const byId = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) byId.set(row.id, { ...byId.get(row.id), ...row });
  return [...byId.values()];
};
const source = (n, title, url, published, level, observed, claimNumbers) => ({
  id: `AKB15-S${n}`, title, url, published_at: published,
  publication_date_status: published ? 'dated publication metadata' : 'publication date not retained or retrospective page',
  retrieved_at: '2026-10-25', source_level: level, observed_via: observed,
  content_sensitivity: 'public_group_event_history', claims: claimNumbers.map((id) => `AKB15-C${id}`),
});
const claim = (n, text, sourceIds, eventDate, knownSince, precision, status, scope) => ({
  id: `AKB15-C${n}`, claim: text, source_ids: sourceIds, event_date: eventDate,
  known_since: knownSince, date_precision: precision, verification_status: status, scope,
});
const event = (id, generation, names, date, known, kind, sourceIds, claimIds, status, attendance, scope) => ({
  id, generation, member_ids: [], member_names_ja: names, event_date: date, known_since: known,
  kind, source_ids: sourceIds, claim_ids: claimIds, verification_status: status,
  actual_attendance: attendance, playability: 'research_only; source evidence is not implemented in runtime', scope_note: scope,
});

const sources = [
  source(232, 'AKB48官方：63rd「カラコンウインク」MV與內容公布', 'https://www.akb48.co.jp/news/detailpage/266376042', '2024-02-12', 'A_official_music_and_mv_notice', 'Confirms 63rd single title, scheduled March 13 release, MV/publication and song concept; it does not show an individual fan watched or purchased it.', [225]),
  source(233, 'AKB48官方：63rd發售日生配信與CD購買活動', 'https://www.akb48.co.jp/news/detailpage/273002205', '2024-03-11', 'A_official_release_stream_and_campaign_notice', 'Schedules a March 13 release-day stream with six songs and a CD-purchase campaign; purchase and stream access remain optional.', [226]),
  source(234, 'AKB48官方：2024春季演唱會及柏木由紀指定出演安排', 'https://www.akb48.co.jp/news/detailpage/268593909', '2024-02-22', 'A_official_concert_ticket_and_named_schedule', 'Lists March 16 graduation concert and March 17 day/night shows, ticket terms, concert announcement and 柏木由紀 planned for the new-single segments only.', [227]),
  source(235, 'AKB48官方：17期全員升格與新成員挨拶巡演公布', 'https://www.akb48.co.jp/news/detailpage/274174874', '2024-03-17', 'A_official_promotion_and_tour_announcement', 'Confirms all 17期 were promoted at the March 17 concert and announces a five-venue tour with 18期 and 19期; photographer-seat access is a ticket category, not a general camera permission.', [228, 235]),
  source(236, 'AKB48官方：19期研究生個人X帳號公開', 'https://www.akb48.co.jp/news/detailpage/274381906', '2024-03-18', 'A_official_member_account_notice', 'Official notice lists all five new 19期 names and opens individual accounts; does not prove a player followed them.', [229]),
  source(237, '日刊スポーツ：19期五人於3月17日春演唱會公開亮相', 'https://www.nikkansports.com/m/entertainment/akb48/news/amp/202403170000459.html', '2024-03-17', 'B_contemporaneous_entertainment_press', 'Contemporaneous report dates the five-member public introduction to the March 17 daytime concert; names the members and describes their stage introduction.', [229]),
  source(238, 'AKB48官方Blog：19期個別SHOWROOM開始日程', 'https://ameblo.jp/akihabara48/entry-12846141362.html', '2024-03-28', 'A_official_group_blog_stream_schedule', 'Schedules the five individual rooms from March 29; platform access and personal viewing are unknown.', [230]),
  source(239, 'AKB48官方：19期劇場初日出演名單', 'https://www.akb48.co.jp/news/detailpage/287145060', '2024-05-13', 'A_official_theater_cast_schedule', 'Schedules all five 19期 members in their May 19 first theater performance; schedule is not personal attendance or completion proof.', [231]),
  source(240, '日刊スポーツ：19期五人完成劇場公演初日', 'https://www.nikkansports.com/entertainment/akb48/news/202405190001281.html', '2024-05-19', 'B_contemporaneous_event_report', 'Confirms the five 19期 members performed 「ただいま 恋愛中」 on May 19 and made their theater-performance debut.', [231]),
  source(241, 'AKB48官方：17期・18期「あの夏の防波堤」MV首播預告', 'https://www.akb48.co.jp/news/detailpage/291425725', '2024-06-01', 'A_official_mv_premiere_schedule', 'Schedules a June 4 MV premiere and follow-up stream. The song existed on the 2023 61st single; this is a 2024 MV premiere, not a new 2024 release.', [232]),
  source(242, 'AKB48官方唱片目錄： 「あの夏の防波堤」17／18期具名演唱者', 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=409&po=6', null, 'A_official_discography_member_credits', 'Lists the 18 singers for the 2023 track; used only to resolve the named 17期/18期 cast for the 2024 MV premiere.', [232]),
  source(243, 'AKB48官方：64th「恋 詰んじゃった」與佐藤綺星Center公告', 'https://www.akb48.co.jp/news/detailpage/285504109', '2024-05-06', 'A_official_single_selection_announcement', 'Sets July 17 release; names 17期佐藤綺星 as first solo center, 德永羚海 and 正鋳真優 as first selections, and explains 2024 handshake format.', [233]),
  source(244, 'AKB48官方：64th歌曲、MV及「君と僕のポールスター」名單', 'https://www.akb48.co.jp/news/detailpage/296714519', '2024-06-24', 'A_official_single_track_and_cast_notice', 'Lists 「君と僕のポールスター」 as an 18期・19期研究生 song with 八木愛月 center; track and MV are one topic.', [234]),
  source(245, 'AKB48官方：17期昇格記念巡演日期、場地與出演名單', 'https://www.akb48.co.jp/news/detailpage/294185805', '2024-06-13', 'A_official_regional_tour_schedule_and_cast', 'Gives dates, ticket categories and named 17期/18期/19期 performers for the five-prefecture tour; tickets do not guarantee a draw or attendance.', [235]),
  source(246, 'Music Natalie：行天優莉奈、黒須遥香、山根涼羽移籍KLP48報道', 'https://natalie.mu/music/news/565477', '2024-03-18', 'B_contemporaneous_music_press', 'Reports that the three AKB48 members’ KLP48 moves were announced at the March 17 spring concert. It also discusses a separate STU48 member; that person is not counted as an AKB48 member here.', [236]),
  source(247, 'AKB48官方：三名KLP48移籍成員壯行會日期', 'https://www.akb48.co.jp/news/detailpage/287107318', '2024-05-13', 'A_official_sendoff_schedule_and_service_endings', 'Officially confirms the already-announced transfer and separately schedules 山根涼羽 May 24, 行天優莉奈 May 29 and 黒須遥香 May 31 send-off performances.', [237]),
  source(248, 'AKB48官方：柏木由紀最後握手、線上會、韓國Fan Meeting、畢業公演與服務期限', 'https://www.akb48.co.jp/news/detailpage/279418915', '2024-04-09', 'A_official_named_member_final_activity_schedule', 'Schedules April 13/14/21 online talks, April 20 Korean fan meeting, April 27/28 in-person handshakes, April 30 theater graduation show and service closure dates. It is a schedule, not attendance proof.', [238]),
  source(249, 'AKB48官方：柏木由紀4月30日畢業公演名單與票務', 'https://www.akb48.co.jp/news/detailpage/282792209', '2024-04-24', 'A_official_theater_cast_and_ticket_notice', 'Names the cast and scheduled start time for 柏木由紀’s April 30 graduation performance.', [239]),
  source(250, 'AKB48官方：劇場9月1日最終公演、9月2日開始翻新及出張公演', 'https://www.akb48.co.jp/news/detailpage/303970168', '2024-07-26', 'A_official_venue_renovation_and_tour_notice', 'Schedules the last performance at the then-current theater on September 1, renovation from September 2, and 20 out-of-town shows; confirms ¥6,900 assigned seats and draw-based applications.', [240]),
  source(251, 'AKB48官方：秋葉原劇場翻新前限定見學日', 'https://www.akb48.co.jp/news/detailpage/308907555', '2024-08-16', 'A_official_theater_memorial_visit_notice', 'Offers August 18 timed visits for ¥300, 25 minutes each, with finite capacity; viewing from the stage is not allowed.', [241]),
  source(252, 'AKB48官方：翻新劇場12月8日重開及「ここからだ」初日安排', 'https://www.akb48.co.jp/news/detailpage/333272889', '2024-12-02', 'A_official_theater_reopening_schedule', 'Schedules the renewed theater and 「ここからだ」 first performance for December 8; it is an advance schedule.', [242]),
  source(253, 'AKB48官方：20期生12月20日首演YouTube直播公告', 'https://www.akb48.co.jp/news/detailpage/336834642', '2024-12-18', 'A_official_new_generation_stream_schedule', 'Schedules the 20期 first-stage introduction for December 20 at 18:30 on the official YouTube channel, before the 「ここからだ」 performance.', [243]),
  source(254, '日刊スポーツ：20期大賀彩姫、近藤沙樹、丸山ひなた公開亮相', 'https://www.nikkansports.com/entertainment/akb48/news/202412200001222.html', '2024-12-20', 'B_contemporaneous_entertainment_press', 'Names the three 20期研究生 introduced at AKB48劇場 on December 20. This proves a named public-activity slice, not a complete cohort denominator or formal accession interval.', [243]),
  source(255, 'AKB48官方：第10張專輯首度採昭和・平成・令和偶像Cover概念', 'https://www.akb48.co.jp/news/detailpage/321231397', '2024-10-06', 'A_official_album_concept_and_lead_selection_announcement', 'Announces a December 25 album, first AKB48 idol-cover concept, roughly seven-year gap from its prior album, and 村山彩希 as lead center. No sales or listening is inferred.', [244]),
  source(256, 'Universal Music官方：專輯曲目、演唱者與9月1日劇場最終公演回顧', 'https://www.universal-music.co.jp/akb48/news/2024-11-19/', '2024-11-19', 'A_official_label_album_tracklist_and_event_retrospective', 'Names the 14 cover songs and singers and states that the September 1 theater-final performance was held; do not reproduce lyrics or infer fan attendance/purchase.', [240, 244]),
  source(257, 'AKB48官方：柏木由紀卒業コンサート舉辦後的官方同時視聽回顧', 'https://www.youtube.com/watch?v=bv5-D5aEzyM', '2024-04-05', 'A_official_post_event_stream_notice', 'Official channel description states the March 16 graduation concert had taken place and offers a later paid archive/watch-along; it does not establish any player’s view or purchase.', [227]),
  source(258, 'AKB48官方：第10張專輯於12月25日正式發行', 'https://www.akb48.co.jp/news/detailpage/338485299', '2024-12-25', 'A_official_album_release_day_confirmation', 'Confirms the album was released on December 25 and describes it as AKB48’s first cover album; no individual purchase or listening is implied.', [244]),
  source(259, 'AKB48官方20周年回顧：2024-12-08劇場重開與「ここからだ」開幕', 'https://www.akb48.co.jp/lp/akb48_20thyear/', '2025-05-05', 'A_official_anniversary_retrospective', 'The official 20th-year timeline records the renewed theater reopening and 「ここからだ」 stage opening on December 8, 2024; use as retrospective completion evidence, not as a 2024 advance notice.', [242]),
];

const claims = [
  claim(225, '63rd單曲『カラコンウインク』MV於2024-02-12公開，單曲預定2024-03-13發售；PV公開、正式發售及玩家接觸是不同時間。', ['AKB15-S232'], '2024-02-12/2024-03-13', '2024-02-12', 'dated official announcement and release schedule', 'verified_official_mv_and_future_release', '可作免費接觸入口；不推定觀看、購買或當地可接收媒體。'),
  claim(226, '官方安排2024-03-13『カラコンウインク』發售記念生配信，含六曲表演及CD購買者活動；購買、抽獎資格、觀看與結果不可互相推定。', ['AKB15-S233'], '2024-03-11/2024-03-13', '2024-03-11', 'dated official advance schedule', 'verified_official_stream_and_campaign_schedule', '可免費接觸、只讀消息、延後觀看或略過；沒有必買CD的分支。'),
  claim(227, '柏木由紀卒業演唱會於2024-03-16舉行；3月17日春演唱會兩場原只預定她出演新單曲部分，演出名單、實際演出與粉絲到場要分層記錄。', ['AKB15-S234','AKB15-S257'], '2024-02-22/2024-03-17', '2024-02-22', 'advance schedule plus official post-event concert confirmation', 'verified_graduation_concert_and_limited_following_day_schedule', '工作／家庭／交通改變能否出席；在家得知、事後回看及未追蹤同樣可成立。'),
  claim(228, '17期十人於2024-03-17在春演唱會公布全員升格正規成員，並同場公布昇格記念LIVE企劃；公告、正式身份生效日與後續巡演分開。', ['AKB15-S235'], '2024-03-17', '2024-03-17', 'dated official announcement at event', 'verified_official_full_cohort_promotion_announcement', '可寫成新飯認人、老飯回看成長或只讀短訊；主觀情緒屬虛構玩家反應。'),
  claim(229, '19期五名研究生於2024-03-17春演唱會公開亮相，3月18日官方公布個人X帳號；名單與正式加入日／完整在籍起點並不相同。', ['AKB15-S236','AKB15-S237'], '2024-03-17/2024-03-18', '2024-03-17', 'contemporaneous report plus next-day official named account notice', 'verified_public_introduction_and_named_roster; formal interval unknown', '只將五人記作2024可證公開活動；不倒推招募、合格或正式加入日。'),
  claim(230, '官方於2024-03-28公布19期個人SHOWROOM自3月29日開始；活動時間提供接觸機會，不證明玩家有帳戶、熬夜或看過直播。', ['AKB15-S238'], '2024-03-28/2024-03-29', '2024-03-28', 'dated official stream schedule', 'verified_official_individual_stream_schedule', '可按上學／輪班／時差選擇直播、翌日回看、只看摘要或放棄。'),
  claim(231, '19期五人於2024-05-19在「ただいま 恋愛中」完成劇場公演初日；5月13日官方預告與同日新聞報道相互支持。', ['AKB15-S239','AKB15-S240'], '2024-05-13/2024-05-19', '2024-05-13', 'dated cast schedule plus same-day event report', 'verified_five_member_theater_debut', '門票抽選、秋葉原交通、官方配信與事後報導是不同可行路徑。'),
  claim(232, '『あの夏の防波堤』原於2023年發行；其17期・18期MV於2024-06-04首播。不得寫成2024新歌發售。', ['AKB15-S241','AKB15-S242'], '2024-06-01/2024-06-04', '2024-06-01', 'dated official MV schedule plus official discography cast list', 'verified_2024_mv_premiere_for_2023_track', '同一歌的2023發行與2024影像公開分屬不同事件；不得重複算成同一年度新發售。'),
  claim(233, '64th單曲『恋 詰んじゃった』於2024-05-06公布、7月17日發售；佐藤綺星首度單獨擔任表題曲Center，徳永羚海與正鋳真優首次入選。', ['AKB15-S243'], '2024-05-06/2024-07-17', '2024-05-06', 'dated official announcement and release schedule', 'verified_64th_center_and_first_selections', '故事可呈現推し轉換或同學討論，不能把選拔自動等同人氣或個人接觸。'),
  claim(234, '64th收錄『君と僕のポールスター』由18期、19期研究生演唱，八木愛月Center；歌曲與MV同算一項公開作品話題。', ['AKB15-S244'], '2024-06-24/2024-07-17', '2024-06-24', 'dated official track and cast notice', 'verified_18th_19th_original_track_cast', '特定歌曲可成為新飯認人入口；不推定所有成員已有選拔或粉絲喜好一致。'),
  claim(235, '17期昇格記念巡演於宮城、大阪、愛知、福岡、神奈川五地安排，17期、18期、19期合計23人；攝影席只授權該票種拍攝，票價及抽選限制不能略去。', ['AKB15-S235','AKB15-S245'], '2024-03-17/2024-06-13/2024-07-07/2024-08-25', '2024-03-17', 'dated official announcement and later cast/ticket schedule', 'verified_five_prefecture_tour_and_ticket_scope', '工作假期、居住地、車資、住宿和抽選可能改變目標場次；不假設到場或攝影。'),
  claim(236, '行天優莉奈、黒須遥香、山根涼羽移籍KLP48的消息由同期媒體報道為3月17日春演唱會公布；官方5月通知確認先前已宣布，但本批不推定精確移籍生效日。', ['AKB15-S246','AKB15-S247'], '2024-03-17/2024-05-13', '2024-03-18', 'contemporaneous press report and later official confirmation', 'verified_transfer_announcement; effective date unresolved here', '跨國移動可改變應援距離與語言需求；不把STU48成員併為AKB48，也不虛構本人私人情緒。'),
  claim(237, '三名KLP48移籍成員分別安排5月24日、29日、31日壯行會；壯行會日期和AKB48完整在籍終止日不可混為一談。', ['AKB15-S247'], '2024-05-13/2024-05-31', '2024-05-13', 'dated official individual send-off schedule', 'verified_three_sendoff_dates; full interval unresolved', '遠方玩家可選擇記下行程、請假、看後續資料或未能趕上；不推定親身道別。'),
  claim(238, '柏木由紀最後活動安排包括4月線上お話し会、韓國Fan Meeting、橫濱個別握手會與4月30日劇場畢業公演；Mail、柱の会、SHOWROOM等服務各有不同截止時間。', ['AKB15-S248'], '2024-04-09/2024-05-31', '2024-04-09', 'dated official final-activity and service schedule', 'verified_scheduled_final_activity_types_and_deadlines', '活動類型不可合併成一個「最後握手」事件；活動參加、票券、購買與觀看皆未知。'),
  claim(239, '官方於2024-04-24公布柏木由紀4月30日畢業公演出演名單及申請條件；正式離隊日期與當晚玩家是否在場需另作紀錄。', ['AKB15-S249'], '2024-04-24/2024-04-30', '2024-04-24', 'dated official cast and ticket notice', 'verified_official_graduation_theater_schedule', '可有現場、配信、下班後讀消息、家庭回憶或略過等不同分支，不能寫成必然購物或傷心。'),
  claim(240, '現AKB48劇場最終公演排於2024-09-01，官方唱片公司其後確認該場已舉行；9月2日起翻新，工事期間安排全國20場出張公演，指定席6900日圓，申請後抽選且全席着席指定。', ['AKB15-S250','AKB15-S256'], '2024-07-26/2024-09-01/2024-09-02', '2024-07-26', 'dated advance schedule plus later official label retrospective', 'verified_final_show_completion_renovation_and_tour_conditions', '劇場關閉不是團體活動停止；玩家可選出張、配信／報導或等待重開。'),
  claim(241, '官方提供2024-08-18翻新前劇場限定見學，每節25分鐘、300日圓並限額；規則不准登上舞台觀看。', ['AKB15-S251'], '2024-08-16/2024-08-18', '2024-08-16', 'dated official paid timed-visit schedule and rules', 'verified_limited_theater_memorial_visit', '可成為有預算與時間上限的場景；不代表所有老飯都能抽中或入場。'),
  claim(242, '官方於2024-12-02預告翻新後AKB48劇場於12月8日重開及18th Stage「ここからだ」初日；官方20周年年表其後確認該日已重開並開演。', ['AKB15-S252','AKB15-S259'], '2024-12-02/2024-12-08', '2024-12-02', 'dated official advance schedule plus later official anniversary retrospective', 'verified_theater_reopening_schedule_and_completion', '2024年12月2日只知道預告；實際完成訊息需等12月8日後。個人觀看及入場未知。'),
  claim(243, '第20期生三名於2024-12-20在「ここからだ」公演前公開首演；官方預告提供18:30 YouTube直播，日刊スポーツ報出大賀彩姫、近藤沙樹、丸山ひなた。', ['AKB15-S253','AKB15-S254'], '2024-12-18/2024-12-20', '2024-12-18', 'dated official stream schedule and same-day named news report', 'verified_three_named_20th_generation_public_activity; cohort denominator unknown', '以2024公開亮相作活動年度切片；正式加入日期、完整在籍區間與完整期別名冊仍待查。'),
  claim(244, 'AKB48第10張專輯『なんてったってAKB48』於2024-12-25發行，為首張偶像歌曲Cover概念專輯；以昭和・平成・令和歌曲構成「アイドル タイムマシン」，リード曲Center為村山彩希。', ['AKB15-S255','AKB15-S256','AKB15-S258'], '2024-10-06/2024-12-25', '2024-10-06', 'dated official album announcement, tracklist and release-day confirmation', 'verified_first_cover_album_concept_and_release', '可設計家人／朋友跨年代分享歌名或記憶的原創場景，但不複製歌詞、封面或影像，也不推定購買。'),
];

const groups = [
  event('akb-2024-63rd-mv', 1, ['AKB48'], '2024-02-12/2024-03-13', '2024-02-12', '63rd_single_mv_and_release_schedule', ['AKB15-S232'], ['AKB15-C225'], 'verified_official_advance_notice', 'MV public; individual viewing and purchase unknown', 'The MV precedes the single release; keep release-day memory separate.'),
  event('akb-2024-63rd-release-live', 1, ['AKB48'], '2024-03-11/2024-03-13', '2024-03-11', '63rd_release_day_livestream_and_cd_campaign', ['AKB15-S233'], ['AKB15-C226'], 'verified_official_campaign_schedule', 'stream and campaign offered; player participation unknown', 'A non-purchase path and delayed discovery remain valid.'),
  event('akb-2024-spring-concerts', 1, ['柏木由紀','AKB48'], '2024-02-22/2024-03-17', '2024-02-22', 'spring_concert_and_graduation_concert_schedule', ['AKB15-S234','AKB15-S257'], ['AKB15-C227'], 'official_schedule_and_official_post_event_reference', 'March 16 concert held; March 17 柏木出演 was announced only for new-single segments; player access unknown', 'Keep the graduation concert and next-day spring shows as separate plans.'),
  event('akb-2024-17th-promotion', 17, ['太田有紀','小濱心音','佐藤綺星','橋本恵理子','畠山希美','平田侑希','布袋百椛','正鋳真優','水島美結','山﨑空'], '2024-03-17', '2024-03-17', 'all_17th_members_promotion_announcement', ['AKB15-S235'], ['AKB15-C228'], 'verified_official_all_member_promotion_announcement', 'announcement occurred at concert; player presence unknown', 'Cohort-wide announcement; do not infer each member’s private reaction.'),
  event('akb-2024-19th-public-introduction', 19, ['伊藤百花','奥本カイリ','川村結衣','白鳥沙怜','花田藍衣'], '2024-03-17/2024-03-18', '2024-03-17', '19th_generation_public_introduction_and_roster', ['AKB15-S236','AKB15-S237'], ['AKB15-C229'], 'official_named_accounts_and_same_day_contemporaneous_report', 'public introduction reported; player awareness unknown', 'Names do not validate formal accession date or the full 19期 roster denominator.'),
  event('akb-2024-19th-showroom', 19, ['伊藤百花','奥本カイリ','川村結衣','白鳥沙怜','花田藍衣'], '2024-03-28/2024-03-29', '2024-03-28', '19th_individual_showroom_start', ['AKB15-S238'], ['AKB15-C230'], 'verified_official_stream_schedule', 'rooms scheduled; player account and viewing unknown', 'Do not turn the published schedule into mandatory late-night viewing.'),
  event('akb-2024-19th-theater-debut', 19, ['伊藤百花','奥本カイリ','川村結衣','白鳥沙怜','花田藍衣'], '2024-05-13/2024-05-19', '2024-05-13', '19th_first_theater_performance', ['AKB15-S239','AKB15-S240'], ['AKB15-C231'], 'official_cast_notice_and_contemporaneous_completion_report', 'five-member first theater performance confirmed; fan attendance unknown', 'Theater draw, official media and later recap are distinct routes.'),
  event('akb-2024-anonatsu-mv', 17, ['17期・18期研究生'], '2024-06-01/2024-06-04', '2024-06-01', '2023_track_2024_music_video_premiere', ['AKB15-S241','AKB15-S242'], ['AKB15-C232'], 'verified_official_mv_schedule_and_discography_cast', 'MV premiere scheduled; individual viewing unknown', 'The track was released in 2023; this is the 2024 video premiere.'),
  event('akb-2024-64th-single', 17, ['佐藤綺星','徳永羚海','正鋳真優','AKB48'], '2024-05-06/2024-07-17', '2024-05-06', '64th_single_center_and_first_selection_announcement', ['AKB15-S243'], ['AKB15-C233'], 'verified_official_single_announcement', 'future release announced; listening and purchase unknown', 'Single announcement, MV, release and fan interaction are separate moments.'),
  event('akb-2024-kimi-to-pole-star', 18, ['18期・19期研究生','八木愛月'], '2024-06-24/2024-07-17', '2024-06-24', '64th_18th_19th_original_track_and_center', ['AKB15-S244'], ['AKB15-C234'], 'verified_official_track_and_named_center', 'release scheduled; player exposure unknown', 'One song/MV topic; no assumed popularity or universal favorite.'),
  event('akb-2024-17th-roadshow', 17, ['17期・18期・19期研究生'], '2024-03-17/2024-06-13/2024-07-07/2024-08-25', '2024-03-17', 'five_prefecture_promotion_tour_and_ticket_scope', ['AKB15-S235','AKB15-S245'], ['AKB15-C235'], 'verified_official_tour_and_named_cast_schedule', 'venues and tickets announced; draw result and attendance unknown', 'Five local routes let region, leave and travel budget alter a player’s viable show.'),
  event('akb-2024-klp-transfer-announcement', 0, ['行天優莉奈','黒須遥香','山根涼羽'], '2024-03-17/2024-03-18', '2024-03-18', 'reported_akb48_member_transfer_announcement_to_klp48', ['AKB15-S246','AKB15-S247'], ['AKB15-C236'], 'contemporaneous_report_with_later_official_confirmation', 'announcement reported; transfer effective date not asserted', 'One name is Team 8 rather than a numbered 期; do not fold her into 8期.'),
  event('akb-2024-klp-sendoffs', 0, ['山根涼羽','行天優莉奈','黒須遥香'], '2024-05-24/2024-05-29/2024-05-31', '2024-05-13', 'three_individual_klp_transfer_sendoff_schedules', ['AKB15-S247'], ['AKB15-C237'], 'verified_official_three_individual_sendoff_dates', 'scheduled events; player attendance unknown', 'Individual send-off date is not a complete AKB48 membership end date.'),
  event('akb-2024-kashiwagi-final-activities', 3, ['柏木由紀'], '2024-04-09/2024-04-13/2024-04-14/2024-04-20/2024-04-21/2024-04-27/2024-04-28/2024-05-01', '2024-04-09', 'kashiwagi_last_online_in_person_korea_and_service_schedule', ['AKB15-S248'], ['AKB15-C238'], 'verified_official_named_final_activity_schedule', 'scheduled opportunities and service closures; participation unknown', 'Keep online talk, Korea fan meeting, physical handshakes and account closure distinct.'),
  event('akb-2024-kashiwagi-graduation-theater', 3, ['柏木由紀','大盛真歩','小栗有以','倉野尾成美','佐藤綺星','下尾みう','田口愛佳','千葉恵里','長友彩海','平田侑希','水島美結','向井地美音','村山彩希','山内瑞葵','秋山由奈','八木愛月'], '2024-04-24/2024-04-30', '2024-04-24', 'kashiwagi_graduation_theater_cast_and_ticket_schedule', ['AKB15-S249'], ['AKB15-C239'], 'verified_official_cast_and_application_details', 'graduation event scheduled; individual fan attendance unknown', 'A named cast is not a claim that any fan entered the theater.'),
  event('akb-2024-theater-renovation', 1, ['AKB48劇場','AKB48'], '2024-07-26/2024-09-01/2024-09-02', '2024-07-26', 'last_current_theater_show_renovation_and_outbound_performances', ['AKB15-S250'], ['AKB15-C240'], 'verified_official_venue_schedule_and_ticket_terms', 'future dates and 20 out-of-town shows announced', 'A pause at one venue is not a group hiatus.'),
  event('akb-2024-theater-memorial-viewing', 1, ['AKB48劇場'], '2024-08-16/2024-08-18', '2024-08-16', 'limited_paid_pre_renovation_theater_visit', ['AKB15-S251'], ['AKB15-C241'], 'verified_official_time_limit_fee_and_entry_rules', 'visit offered by reservation; no attendance assumed', '300 yen, 25-minute slots, capped capacity, no standing on stage.'),
  event('akb-2024-theater-reopen-schedule', 1, ['AKB48劇場','AKB48'], '2024-12-02/2024-12-08', '2024-12-02', 'renewed_theater_and_18th_stage_first_performance_schedule', ['AKB15-S252','AKB15-S259'], ['AKB15-C242'], 'official_advance_schedule_and_later_completion_retrospective', 'reopening and first stage confirmed; personal attendance unknown', 'A new room can be a callback for former visitors or a first step for new fans.'),
  event('akb-2024-20th-public-introduction', 20, ['大賀彩姫','近藤沙樹','丸山ひなた'], '2024-12-18/2024-12-20', '2024-12-18', '20th_generation_first_stage_youtube_schedule_and_roster', ['AKB15-S253','AKB15-S254'], ['AKB15-C243'], 'official_stream_notice_and_named_same_day_report', 'introduction reported; player viewing unknown', 'Only a 2024 activity-year slice; full 20期 roster denominator and formal intervals remain unknown.'),
  event('akb-2024-10th-cover-album', 1, ['AKB48','村山彩希'], '2024-10-06/2024-11-19/2024-12-25', '2024-10-06', 'first_cover_album_release_and_decade_bridge_concept', ['AKB15-S255','AKB15-S256','AKB15-S258'], ['AKB15-C244'], 'verified_official_album_announcement_tracklist_and_release', 'album release confirmed; player purchase/listening unknown', 'The decades concept supports original intergenerational listening scenes; do not reproduce lyrics or art.'),
];

const staged = read(stagedPath);
const discoveries = read(discoveriesPath);
const gen17 = ['太田有紀','小濱心音','佐藤綺星','橋本恵理子','畠山希美','平田侑希','布袋百椛','正鋳真優','水島美結','山﨑空'];
const gen18 = ['秋山由奈','新井彩永','工藤華純','久保姫菜乃','迫由芽実','成田香姫奈','八木愛月','山口結愛'];
const gen19 = ['伊藤百花','奥本カイリ','川村結衣','白鳥沙怜','花田藍衣'];
const gen20 = ['大賀彩姫','近藤沙樹','丸山ひなた'];
const newDiscoveries = gen20.map((name) => {
  const idHash = createHash('sha256').update(`20期:${name}`).digest('hex').slice(0, 12);
  return {
    id: `akb-candidate:g20-${idHash}`, name_ja: name, cohort: '20期',
    source_ids: ['AKB15-S253','AKB15-S254'],
    verification_status: 'verified_2024_public_introduction_presence_only; complete cohort denominator and formal interval unknown',
    joined_at: null, last_enrolled_at: null,
    membership_years_verified: [2024],
    membership_intervals_verified: [{ year_presence_only: 2024, valid_from: null, valid_to: null, source_ids: ['AKB15-S253','AKB15-S254'], scope: 'named public stage on 2024-12-20; this does not establish a formal accession day or the full generation roster' }],
    content_sensitivity: 'public_member_metadata', eligible_for_runtime: false,
    research_priority_groups: [], research_priority_note: null,
    next_action: 'verify the complete 20期 roster and formal audition/public-introduction/entry dates against primary records; do not infer an interval from the stage appearance',
  };
});
const findPerson = (name) => staged.find((p) => p.name_ja === name) ?? discoveries.find((p) => p.name_ja === name) ?? newDiscoveries.find((p) => p.name_ja === name);
const candidateRows = [];
const addCandidate = ({ name, suffix, date, known, kind, topic, eventId, sourceIds, claimIds, counted = true, note }) => {
  const person = findPerson(name);
  if (!person) throw new Error(`Missing source-discovered/staged member: ${name}`);
  const generation = person.cohort === 'チーム8' ? 0 : Number.parseInt((person.cohort ?? '').replace(/\D/g, ''), 10) || 0;
  const hash = createHash('sha256').update(name).digest('hex').slice(0, 8);
  candidateRows.push({
    id: `akb15-member-2024-${suffix}-${hash}`, generation, cohort: person.cohort,
    member_id: person.id, member_name_ja: name, event_date: date, known_since: known,
    kind, topic_group: topic, related_event_ids: [eventId], source_ids: sourceIds,
    claim_ids: claimIds, verification_status: 'source-supported 2024 public activity or scheduled named participation; full formal membership interval unknown',
    content_sensitivity: 'public_member_metadata; no private reaction, bond or affection inferred',
    member_year_counted: counted, playability: 'research_only; candidate evidence is not implemented in runtime',
    date_precision: 'dated event/schedule; no full membership start or end inferred', scope_note: note,
  });
};
const addTopicForAll = (names, spec) => names.forEach((name) => addCandidate({ name, ...spec }));

addTopicForAll(gen17, { suffix: '17th-promotion', date: '2024-03-17', known: '2024-03-17', kind: 'member_named_full_17th_promotion_announcement', topic: '17th_all_member_regular_promotion', eventId: 'akb-2024-17th-promotion', sourceIds: ['AKB15-S235'], claimIds: ['AKB15-C228'], note: 'Officially confirms the whole generation’s promotion announcement; personal response and fan presence are unknown.' });
addTopicForAll(gen17, { suffix: '17th-anonatsu-mv', date: '2024-06-04', known: '2024-06-01', kind: 'member_named_2024_mv_premiere_for_2023_track', topic: '17th_18th_ano_natsu_2024_mv_premiere', eventId: 'akb-2024-anonatsu-mv', sourceIds: ['AKB15-S241','AKB15-S242'], claimIds: ['AKB15-C232'], note: 'Named as a singer of the track; the 2024 event is its MV premiere, not the song’s 2023 release.' });
addTopicForAll(gen17, { suffix: '17th-roadshow', date: '2024-07-07/2024-08-25', known: '2024-03-17', kind: 'member_named_five_prefecture_promotion_tour_schedule', topic: '17th_promotion_tour_five_prefectures', eventId: 'akb-2024-17th-roadshow', sourceIds: ['AKB15-S235','AKB15-S245'], claimIds: ['AKB15-C235'], note: 'Named scheduled tour participation; do not imply ticket win, travel or attendance.' });
addTopicForAll(gen18, { suffix: '18th-anonatsu-mv', date: '2024-06-04', known: '2024-06-01', kind: 'member_named_2024_mv_premiere_for_2023_track', topic: '17th_18th_ano_natsu_2024_mv_premiere', eventId: 'akb-2024-anonatsu-mv', sourceIds: ['AKB15-S241','AKB15-S242'], claimIds: ['AKB15-C232'], note: 'Named on the official 2023 discography cast list; 2024 counts the MV premiere, not a new 2024 track release.' });
addTopicForAll(gen18, { suffix: '18th-roadshow', date: '2024-07-07/2024-08-25', known: '2024-03-17', kind: 'member_named_five_prefecture_promotion_tour_schedule', topic: '17th_promotion_tour_five_prefectures', eventId: 'akb-2024-17th-roadshow', sourceIds: ['AKB15-S235','AKB15-S245'], claimIds: ['AKB15-C235'], note: 'Named scheduled tour participation; do not imply ticket win, travel or attendance.' });
addTopicForAll(gen18, { suffix: '18th-pole-star', date: '2024-06-24/2024-07-17', known: '2024-06-24', kind: 'member_named_18th_19th_original_track', topic: '18th_19th_kimi_to_boku_no_pole_star', eventId: 'akb-2024-kimi-to-pole-star', sourceIds: ['AKB15-S244'], claimIds: ['AKB15-C234'], note: 'Official track credit; song and MV are one topic, with no presumed listener response.' });
addTopicForAll(gen19, { suffix: '19th-introduction', date: '2024-03-17', known: '2024-03-17', kind: 'member_named_public_introduction', topic: '19th_generation_public_introduction', eventId: 'akb-2024-19th-public-introduction', sourceIds: ['AKB15-S236','AKB15-S237'], claimIds: ['AKB15-C229'], note: 'Five names and public introduction are sourced; formal audition/pass/join day and full interval remain unknown.' });
addTopicForAll(gen19, { suffix: '19th-showroom', date: '2024-03-29', known: '2024-03-28', kind: 'member_named_individual_showroom_schedule', topic: '19th_individual_showroom_launch', eventId: 'akb-2024-19th-showroom', sourceIds: ['AKB15-S238'], claimIds: ['AKB15-C230'], note: 'Scheduled stream only; no claim that a player had access, followed or stayed awake to watch.' });
addTopicForAll(gen19, { suffix: '19th-theater-debut', date: '2024-05-19', known: '2024-05-13', kind: 'member_named_first_theater_performance', topic: '19th_generation_first_theater_performance', eventId: 'akb-2024-19th-theater-debut', sourceIds: ['AKB15-S239','AKB15-S240'], claimIds: ['AKB15-C231'], note: 'Official cast schedule plus same-day event report; player ticket and attendance unknown.' });
addTopicForAll(gen19, { suffix: '19th-pole-star', date: '2024-06-24/2024-07-17', known: '2024-06-24', kind: 'member_named_18th_19th_original_track', topic: '18th_19th_kimi_to_boku_no_pole_star', eventId: 'akb-2024-kimi-to-pole-star', sourceIds: ['AKB15-S244'], claimIds: ['AKB15-C234'], note: 'Official track credit; do not infer private interaction, universal popularity or player purchase.' });
addTopicForAll(gen19, { suffix: '19th-roadshow', date: '2024-07-07/2024-08-25', known: '2024-03-17', kind: 'member_named_five_prefecture_promotion_tour_schedule', topic: '17th_promotion_tour_five_prefectures', eventId: 'akb-2024-17th-roadshow', sourceIds: ['AKB15-S235','AKB15-S245'], claimIds: ['AKB15-C235'], note: 'Named tour participation; 白鳥沙怜’s age-related schedule limits must be respected in any later playable event.' });

const kashiwagiTopics = [
  ['63rd-mv','2024-02-12','2024-02-12','member_named_63rd_graduation_single_mv','kashiwagi_63rd_graduation_single_mv','akb-2024-63rd-mv',['AKB15-S232'],['AKB15-C225'],'Official MV release; individual exposure unknown.'],
  ['release-live','2024-03-13','2024-03-11','member_named_release_day_livestream_campaign','kashiwagi_63rd_release_day_stream','akb-2024-63rd-release-live',['AKB15-S233'],['AKB15-C226'],'Stream and CD campaign are optional; purchase/viewing unknown.'],
  ['graduation-concert','2024-03-16','2024-02-22','member_named_graduation_concert','kashiwagi_2024_graduation_concert','akb-2024-spring-concerts',['AKB15-S234','AKB15-S257'],['AKB15-C227'],'Concert occurrence has official post-event evidence; fan attendance unknown.'],
  ['spring-concert-new-song','2024-03-17','2024-02-22','member_named_scheduled_new_single_appearance','kashiwagi_2024_spring_concert_new_single','akb-2024-spring-concerts',['AKB15-S234'],['AKB15-C227'],'Officially scheduled for new-song portions only; no broader show participation is inferred.'],
  ['online-talk','2024-04-13/2024-04-14/2024-04-21','2024-04-09','member_named_final_online_talk_schedule','kashiwagi_2024_final_online_talks','akb-2024-kashiwagi-final-activities',['AKB15-S248'],['AKB15-C238'],'Schedule includes a rescheduled date; ticket ownership and attendance unknown.'],
  ['korea-fanmeeting','2024-04-20','2024-04-09','member_named_korea_fan_meeting_schedule','kashiwagi_2024_korea_fanmeeting','akb-2024-kashiwagi-final-activities',['AKB15-S248'],['AKB15-C238'],'Scheduled Korea fan meeting; travel, eligibility and attendance unknown.'],
  ['handshake','2024-04-27/2024-04-28','2024-04-09','member_named_final_in_person_handshake_schedule','kashiwagi_2024_final_handshakes','akb-2024-kashiwagi-final-activities',['AKB15-S248'],['AKB15-C238'],'Scheduled individual handshakes; no conversation or attendance is invented.'],
  ['graduation-theater','2024-04-30','2024-04-24','member_named_theater_graduation_cast','kashiwagi_2024_graduation_theater','akb-2024-kashiwagi-graduation-theater',['AKB15-S249'],['AKB15-C239'],'Named cast and application schedule; player entry unknown.'],
  ['service-end','2024-05-01/2024-05-31','2024-04-09','member_named_fan_service_end_dates','kashiwagi_2024_service_endings','akb-2024-kashiwagi-final-activities',['AKB15-S248'],['AKB15-C238'],'Several services had different ending times; do not collapse them into one departure date.'],
];
for (const [suffix,date,known,kind,topic,eventId,sourceIds,claimIds,note] of kashiwagiTopics) addCandidate({ name: '柏木由紀', suffix: `kashiwagi-${suffix}`, date, known, kind, topic, eventId, sourceIds, claimIds, note });

for (const name of ['黒須遥香','山根涼羽']) {
  addCandidate({ name, suffix: `klp-transfer-${name}`, date: '2024-03-17/2024-03-18', known: '2024-03-18', kind: 'member_named_reported_transfer_announcement', topic: 'akb_to_klp48_transfer_announcement', eventId: 'akb-2024-klp-transfer-announcement', sourceIds: ['AKB15-S246','AKB15-S247'], claimIds: ['AKB15-C236'], note: 'Contemporaneous report plus later official reference; effective transfer date is not asserted.' });
  addCandidate({ name, suffix: `klp-sendoff-${name}`, date: name === '山根涼羽' ? '2024-05-24' : '2024-05-31', known: '2024-05-13', kind: 'member_named_klp_sendoff_schedule', topic: 'akb_to_klp48_sendoff', eventId: 'akb-2024-klp-sendoffs', sourceIds: ['AKB15-S247'], claimIds: ['AKB15-C237'], note: 'Individual scheduled send-off; it is not a verified full membership interval end.' });
}
for (const name of ['行天優莉奈']) {
  addCandidate({ name, suffix: `klp-transfer-${name}`, date: '2024-03-17/2024-03-18', known: '2024-03-18', kind: 'member_named_reported_transfer_announcement', topic: 'akb_to_klp48_transfer_announcement', eventId: 'akb-2024-klp-transfer-announcement', sourceIds: ['AKB15-S246','AKB15-S247'], claimIds: ['AKB15-C236'], note: 'Team 8 is retained as her recruitment/affiliation path in the shared member table; this dated announcement does not establish a complete membership interval.' });
  addCandidate({ name, suffix: `klp-sendoff-${name}`, date: '2024-05-29', known: '2024-05-13', kind: 'member_named_klp_sendoff_schedule', topic: 'akb_to_klp48_sendoff', eventId: 'akb-2024-klp-sendoffs', sourceIds: ['AKB15-S247'], claimIds: ['AKB15-C237'], note: 'Team 8 path uses the same source threshold as numbered generations; scheduled send-off is not a complete membership interval or proof of fan attendance.' });
}
addTopicForAll(gen20, { suffix: '20th-introduction', date: '2024-12-20', known: '2024-12-18', kind: 'member_named_20th_first_stage_public_introduction', topic: '20th_generation_first_public_stage', eventId: 'akb-2024-20th-public-introduction', sourceIds: ['AKB15-S253','AKB15-S254'], claimIds: ['AKB15-C243'], note: 'Only a source-supported public-activity slice. Full 20期 roster denominator and formal membership intervals remain unknown.' });

const existingSources = read(`${base}/sources.json`);
const existingClaims = read(`${base}/claims.json`);
const existingEvents = read(`${base}/events.json`);
const existingMemberEvents = read(`${base}/member-events.json`);
write(`${base}/sources.json`, upsert(existingSources, sources));
write(`${base}/claims.json`, upsert(existingClaims, claims));
write(`${base}/events.json`, upsert(existingEvents, groups));
write(`${base}/member-events.json`, upsert(existingMemberEvents, candidateRows));

const presence = [
  ...gen17.map((name) => ({ name, cohort: '17期', sourceIds: ['AKB15-S235','AKB15-S241','AKB15-S242','AKB15-S245'], scope: 'officially named in 2024 promotion, 2024 MV premiere of a 2023 track, and five-prefecture tour schedule; full membership interval not verified here' })),
  ...gen18.map((name) => ({ name, cohort: '18期', sourceIds: ['AKB15-S241','AKB15-S242','AKB15-S244','AKB15-S245'], scope: 'officially named in 2024 track/MV/tour records; full membership interval not verified here' })),
  ...gen19.map((name) => ({ name, cohort: '19期', sourceIds: ['AKB15-S236','AKB15-S237','AKB15-S238','AKB15-S239','AKB15-S240','AKB15-S244','AKB15-S245'], scope: 'named public introduction, stream schedule, theater debut and tour records establish 2024 public activity only; formal accession date and complete interval remain unknown' })),
  { name: '柏木由紀', cohort: '3期', sourceIds: ['AKB15-S232','AKB15-S233','AKB15-S234','AKB15-S248','AKB15-S249','AKB15-S257'], scope: 'official 2024 single, concert and final-activity records establish public activity; the exact complete historical interval is not verified in this batch' },
  ...['黒須遥香','山根涼羽'].map((name) => ({ name, cohort: '16期', sourceIds: ['AKB15-S246','AKB15-S247'], scope: 'official transfer-referenced send-off schedule plus contemporaneous report establishes 2024 AKB48 public activity; exact effective transfer and full interval unresolved' })),
  { name: '行天優莉奈', cohort: 'チーム8', sourceIds: ['AKB15-S246','AKB15-S247'], scope: 'contemporaneous report and official AKB send-off schedule establish a dated 2024 AKB public-activity slice under her Team 8 path; this is not a full membership interval or proof of player attendance' },
];
for (const row of presence) {
  const person = staged.find((item) => item.name_ja === row.name && item.cohort === row.cohort);
  if (!person) throw new Error(`Missing staged presence row: ${row.name} (${row.cohort})`);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...row.sourceIds])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2024])].sort((a, b) => a - b);
  person.membership_intervals_verified = [
    ...(person.membership_intervals_verified ?? []).filter((item) => item.year_presence_only !== 2024),
    { year_presence_only: 2024, valid_from: null, valid_to: null, source_ids: row.sourceIds, scope: row.scope },
  ];
  person.verification_status = 'verified_2024_public_activity_presence_only; formal accession/departure date and complete interval unknown';
  person.eligible_for_runtime = false;
}

const updatedDiscoveries = upsert(discoveries, newDiscoveries);
write(discoveriesPath, updatedDiscoveries);
write(stagedPath, staged);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const h22 = {
  id: 'H22', title: '2024跨世代互動、卒業最後行程、KLP移籍與劇場翻新',
  claim_ids: claims.map((row) => row.id), claim_source: `${base}/claims.json`,
  research_status: 'partial_source_verified_2024_activity_slices_and_group_events',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '2024以研究候選分開單曲MV／正式發售、17期全員升格、17/18期已於2023發行的「あの夏の防波堤」之2024 MV首播、18/19期「君と僕のポールスター」、19期公開亮相／SHOWROOM／劇場初日、20期公開亮相、柏木由紀最後活動類型、三名轉KLP48成員、劇場翻新見學日／出張公演／重開及十周年Cover專輯。只採具名來源；官方排程不當完成到場；新聞來源等級明示；有效在籍僅記具名公開活動年切片，不推定完整加入／離隊日期。',
  evidence: [`${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, `${base}/member-events.json`, `${base}/member-year-coverage.json`, 'docs/research/akb-2024-generation-theater-and-cross-border.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: '研究批次不接入runtime。候選事件容納免費觀看、預算與休假阻礙、錯過後看摘要、跨縣遠征、海外移動及家庭跨年代聽歌；所有人物感受均屬待創作的玩家視角，無真實成員私下回應。',
};
if (matrix.rows.some((row) => row.id === 'H22')) matrix.rows = matrix.rows.map((row) => row.id === 'H22' ? h22 : row);
else { matrix.rows.push(h22); matrix.counts.gap += 1; }
matrix.counts.checks = matrix.rows.length;
write(matrixPath, matrix);

const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
summary.implementation.source_count = existingSources.length + sources.length - sources.filter((row) => existingSources.some((old) => old.id === row.id)).length;
summary.implementation.claim_count = existingClaims.length + claims.length - claims.filter((row) => existingClaims.some((old) => old.id === row.id)).length;
summary.implementation.early_group_event_research_rows = existingEvents.length + groups.length - groups.filter((row) => existingEvents.some((old) => old.id === row.id)).length;
summary.implementation.early_member_event_candidates = existingMemberEvents.length + candidateRows.length - candidateRows.filter((row) => existingMemberEvents.some((old) => old.id === row.id)).length;
summary.implementation.source_discovered_member_candidates = updatedDiscoveries.length;
summary.implementation.research_batch_2024_sources_added = sources.length;
summary.implementation.research_batch_2024_claims_added = claims.length;
summary.implementation.research_batch_2024_group_events_added = groups.length;
summary.implementation.research_batch_2024_member_candidates_added = candidateRows.length;
summary.implementation.research_batch_2024_counted_member_event_rows_added = candidateRows.filter((row) => row.member_year_counted).length;
summary.implementation.research_batch_2024_presence_only_member_years_added = presence.length + newDiscoveries.length;
summary.implementation.research_batch_2024_team8_rows_counted_in_shared_member_year_table = candidateRows.filter((row) => row.cohort === 'チーム8' && row.member_year_counted).length;
summary.implementation.distinct_counted_member_topic_groups = 166 + candidateRows.filter((row) => row.member_year_counted).length;
summary.member_year_coverage.last_researched_year = 2024;
summary.member_year_coverage.latest_batch = '2024';
summary.member_year_coverage['2024_note'] = '2024 batch: 28 sources, 20 claims, 20 group-event rows and 97 member-event candidates (97 counted in the shared member-year process, including the Team 8 route under the same evidence rules). Source-supported public-activity slices cover 10 members in 17期, 8 in 18期, 5 in 19期, 柏木由紀, all three KLP48 transfer members (two 16期 and one Team 8), and three 20期 public introductions. The 19期 five are retained; 20期 names are sourced discoveries, not a complete roster. 17期/18期 MV 「あの夏の防波堤」 was originally a 2023 track with a 2024 MV premiere. All new material is research-only; formal intervals and player exposure remain unknown.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
write(summaryPath, summary);
console.log(JSON.stringify({ sources_added: sources.length, claims_added: claims.length, group_events_added: groups.length, member_candidates_added: candidateRows.length, counted_member_topic_rows_added: candidateRows.filter((row) => row.member_year_counted).length, presence_only_member_years_added: presence.length + newDiscoveries.length, source_discovered_names_added: newDiscoveries.map((row) => row.name_ja) }, null, 2));
