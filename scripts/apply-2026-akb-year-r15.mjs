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
  actual_attendance: outcome,
  playability: 'research_only; source evidence is not implemented in runtime', scope_note: scope,
});

const sources = [
  source(293, 'UNIVERSAL MUSIC：67th「名残り桜」曲目、成員credit與版本資訊', 'https://www.universal-music.co.jp/akb48/news/2026-01-15-6/', '2026-01-15', 'A_official_label_tracklist_and_member_credits', 'Direct official label page: confirms 2026-02-25 release, five editions, credits for title/couplings, 21期 first single participation, Mion graduation song, and Budokan archive contents. No listener purchase or exposure inferred.', [271]),
  source(294, 'AKB48官方：向井地美音卒業歌曲「向かい風」MV公開', 'https://www.akb48.co.jp/news/detailpage/436340704', '2026-02-25', 'A_official_graduation_song_mv_release', 'Official search result identifies the MV release and its connection to 「翼はいらない」/15期; no copyrighted footage or lyric text is mirrored.', [272]),
  source(295, 'AKB48官方：春コンサート2026四場標題與回歸出演安排', 'https://www.akb48.co.jp/news/detailpage/432033469', '2026-02-06', 'A_official_four_show_concert_schedule_and_titles', 'Official notice schedules four April 3-5 shows and names three KLP48 returnees for Part3. Schedules are not attendance evidence.', [273]),
  source(296, 'AKB48官方：向井地美音卒業公演的DMM archive上架', 'https://www.akb48.co.jp/news/detailpage/450832430', '2026-05-01', 'A_official_post_event_archive_notice', 'Dated post-event notice states the April 30 theater graduation performance is available as an archive for a 30-day window; does not show who watched.', [274]),
  source(297, 'AKB48官方：22期生甄選辦法、日期與地區工作坊', 'https://www.akb48.co.jp/lp/audition/', null, 'A_official_dynamic_audition_microsite', 'Directly opened official microsite: application dates, WEB/LINE age band, TikTok no-age-limit route, relocation/theater availability requirements, four regional dance workshops, no audition fee but applicant-paid travel/lodging.', [275]),
  source(298, 'AKB48官方：22期生甄選開始公告', 'https://www.akb48.co.jp/news/detailpage/445129777', '2026-04-05', 'A_official_audition_opening_notice', 'Official search result confirms 2026-04-05 to 2026-05-24 window and WEB/LINE/TikTok paths; direct page returned 503 during this pass.', [275]),
  source(299, 'AKB48官方：68th「好きish」標題與16名選拔', 'https://www.akb48.co.jp/news/detailpage/459093949', '2026-06-05', 'A_official_single_title_and_senbatsu_notice', 'Direct official page: 68th title, release date, 16 named selection members, five editions and Official Shop event rights.', [276]),
  source(300, 'UNIVERSAL MUSIC：68th「好きish」曲目、組合與歷代歌曲重演', 'https://www.universal-music.co.jp/akb48/news/2026-07-06/', '2026-07-06', 'A_official_label_tracklist_and_member_credits', 'Direct official label page: names each song unit, centers and performers, Mion lyric-writing for the 20期 song, live-band song, U-19 and Under Girls tracks, and 「会いたかった 2026」 arrangement. No full lyrics reproduced.', [277]),
  source(301, 'AKB48官方：68th發售日「握手祭」全曲舞台配信安排', 'https://www.akb48.co.jp/news/detailpage/475605158', '2026-08-17', 'A_official_release_day_event_and_free_stream_schedule', 'Official notice schedules the first 「握手祭」 on 2026-08-19 and a free livestream of the recorded-song stage performance; does not establish the event was completed or that other event components were free.', [278]),
  source(302, 'AKB48官方：THREE CONCEPTS LIVE與22期生只在首場亮相安排', 'https://www.akb48.co.jp/news/detailpage/479775888', '2026-09-05', 'A_official_three_show_schedule_and_22nd_debut_notice', 'Official notice schedules three K-Arena shows, says the 22期 debut is at the Sep26 12:30 show only, and separately reports the Sep27 show was sold out as of the notice date.', [279]),
  source(303, 'AKB48官方：22期研究生四人公開亮相與個人X帳號開設', 'https://www.akb48.co.jp/news/detailpage/484586649', '2026-09-26', 'A_official_named_debut_and_social_account_notice', 'Official search result names 大西ゆな, 長谷川百々花, 前田衣澄 and 山内利乃明, and confirms their Sep26 public unveiling and account openings; direct detail page returned 503.', [280]),
  source(304, 'AKB48官方：22期研究生10月4日東京握手會參與安排', 'https://cdn.akb48.co.jp/news/detailpage/485533917', '2026-09-30', 'A_official_named_first_handshake_schedule', 'Direct official page schedules a 22期 group handshake at Makuhari Messe on Oct4, gives limited times/eligibility and explicitly excludes them from stage performance and bulk individual handshake. Schedule is not proof of individual attendance.', [281]),
  source(305, 'AKB48官方：22期研究生追加參與劇場公演專輯照片會', 'https://cdn.akb48.co.jp/news/detailpage/484587463', '2026-09-26', 'A_official_named_future_photo_event_schedule', 'Official search-result capture names all four and schedules later photo-event windows; November/December dates fall after the 2026-10-23 world-data cutoff and remain future plans in this dataset.', [282]),
  source(306, 'AKB48官方：69th單曲預告、三作連續Center與初選名單', 'https://www.akb48.co.jp/news/detailpage/486379498', '2026-10-04', 'A_official_announcement_search_capture_direct_page_503', 'Official search capture names 16 selections, 2027-02-24 planned release, 伊藤百花 third consecutive solo center, and first selections 成田香姫奈 and 森川優. Direct page returned 503; retained as provisional official-index evidence and only as an announcement known by cutoff.', [283]),
  source(307, 'AKB48官方：2期生出道20周年劇場活動公告', 'https://www.akb48.co.jp/news/detailpage/442855422', '2026-03-26', 'A_official_former_member_anniversary_event_schedule', 'Official search result lists two April 27 shows at AKB48 Theater and 12 named 2期 alumni; planned attendance and individual audience recollections are not inferred.', [284]),
];

const claims = [
  claim(271, '67th「名残り桜」於2026-02-25發售，中心伊藤百花；五種版本有不同ジャケット，包含20周年武道館影像、21期首次參與作品「初恋に似てる」、向井地美音卒業曲「向かい風」等。作品credits不證明玩家購買或聆聽。', [293], '2026-01-15/2026-02-25', '2026-01-15', 'dated official label title/tracklist and release date', 'verified_official_67th_tracklist_and_release', '不同版本成本、抽選序號、免費MV與回看內容應分開；不要求全版本收集。'),
  claim(272, '「向かい風」於2026-02-25公開MV，屬向井地美音的卒業歌曲；作品回扣她2016年的「翼はいらない」MV設定。原句與導演描述只按官方頁轉述，不代替粉絲共同反應。', [294], '2026-02-25', '2026-02-25', 'dated official MV release notice', 'verified_official_mukaikaze_mv_and_reference', '玩家可由新MV第一次認識向井地、回想2016年或完全不熟悉舊作；年齡與入坑年影響理解。'),
  claim(273, '春コンサート2026安排四場：4月3日向井地美音卒業コンサート、4月4日Again、4月5日Kokokara與Beyond；官方把三場描述為不同主題，並安排行天優莉奈、黒須遥香、山根涼羽於Beyond出演。公告不表示玩家購票、請假或出席。', [295], '2026-02-06/2026-04-03/2026-04-05', '2026-02-06', 'dated official show schedule and named returnee notice', 'verified_official_spring_four_show_schedule', '夜場、午場、假期、上班和跨縣交通可讓玩家選不同一場、看回放、只讀歌單或錯過。'),
  claim(274, '向井地美音2026-04-30劇場卒業公演曾舉行；官方於5月1日上架DMM期間限定archive，公告的30日回看窗屬服務時間，不證明特定觀眾收看。各種服務結束日期另行記錄。', [296], '2026-04-30/2026-05-01', '2026-05-01', 'dated official post-event archive notice', 'verified_theater_graduation_performance_and_archive', '可把現場抽選、付費配信與30日後回看失效當不同資源／時間選擇；不預設悲傷或消費。'),
  claim(275, '22期生甄選於2026-04-05至05-24收件；WEB/LINE限2026-05-24時小學六年級至19歲女性，TikTok scout路徑無年齡限制，並需符合後續審查、簽約、東京移居與日常到劇場活動條件。四個沖繩、愛媛、岩手、長崎舞蹈工作坊使用「名残り桜」；甄選本身免報名／審查費，但交通住宿由參加者負擔。', [297,298], '2026-04-05/2026-05-24/2026-04-25/2026-05-23', '2026-04-05', 'dated official audition notice plus directly inspected official microsite', 'verified_official_22nd_audition_and_regional_workshops', '此為成員招募與區域舞蹈工作坊，不是粉絲活動；可供玩家在家鄉看見招募、支持朋友或略過，不將玩家自動寫成候選人。'),
  claim(276, '68th「好きish」預定2026-08-19發售，共五種版本；官方公布16名選拔，伊藤百花擔任Center。Official Shop盤握手／線上お話し會參與權與一般盤內容不同，CD銷售或參與權不代表實際會面。', [299], '2026-06-05/2026-08-19', '2026-06-05', 'dated official title, cast, and release schedule', 'verified_official_68th_selection_and_release', '可免費接觸公開MV／曲名，另選一張、等待同儕傳聞或完全不買；券、預算、地區與假期要分別判斷。'),
  claim(277, '68th各附歌帶來不同團體線索：森川優首次Center「酸っぱすぎるレモネード」、20期三人首支同期曲「君のDoodle」由向井地美音作詞並由大賀彩姫Center、Schoolbag計画原創曲「クッキーキス」、Under Girls「渦の巻き方」及生演奏重編「会いたかった 2026」。官方曲目與成員credit不推論人氣或個人性格。', [300], '2026-07-06/2026-08-19', '2026-07-06', 'dated official label tracklist and member credits', 'verified_official_68th_coupling_topics', '選擇可按熟歌／新研究生／band／U-19興趣，單曲多版本費用不等於所有內容都需收藏。'),
  claim(278, '官方預告68th發售日首次舉辦「握手祭」，並計劃免費直播收錄曲全曲舞台演出，供不能到場或沒有舞台觀覽券者觀看；握手會、舞台票和免費直播是不同部分。', [301], '2026-08-17/2026-08-19', '2026-08-17', 'dated official pre-event schedule', 'verified_official_release_day_festival_announcement', '只以公告時可知內容設觸發；活動完成及直播是否實際中斷／收看均待來源，不虛構事故。'),
  claim(279, 'THREE CONCEPTS LIVE排定2026-09-26至27在Kアリーナ横浜舉行三種不同主題場次；22期只安排在9月26日12:30首場公開亮相，且9月27日「推しが『好きish』」已於9月5日公告售罄。後兩場以外的售票與個人到場狀態不推定。', [302], '2026-09-05/2026-09-26/2026-09-27', '2026-09-05', 'dated official schedule and point-in-time ticket notice', 'verified_official_three_concepts_schedule_and_debut_slot', '多場不同setlist可做杯賽式選擇：只赴一場、看Hulu三場、選單場或不參加；截至cutoff只把已被官方後續來源確認的首場22期亮相列作完成。'),
  claim(280, '大西ゆな、長谷川百々花、前田衣澄、山内利乃明於2026-09-26在Kアリーナ首場公開亮相並各自開設個人X帳號；這證明首次公開活動及官方帳號開設，不證明粉絲已追蹤或成員私下回覆。', [303], '2026-09-26', '2026-09-26', 'dated official named debut and account notice; page captured via official search index', 'verified_official_22nd_named_public_debut', '對9月已長期追星者、剛看短影音入坑者、海外玩家可有不同熟悉度；不假定人人看首場。'),
  claim(281, '官方9月30日列明22期四人參與10月4日幕張メッセ「東京握手会」的「22期研究生グループ握手会」時段為14:45–16:30；不參加舞台演出及まとめ出し個別握手。這是活動安排，不是某玩家抽中或成員必定出席的保證。', [304], '2026-09-30/2026-10-04', '2026-09-30', 'dated official named schedule; no individual attendance inference', 'verified_official_22nd_first_handshake_schedule', '名額／時間限制、入場券資格、幕張交通與家庭安排可改變能否參加；可以只看新人介紹。'),
  claim(282, '9月26日公告22期加入之後的劇場專輯照片會：11月21–22日為22期團體照片會，另有指定2-shot照片會安排在12月；截至2026-10-23均為未來預告，不能寫成已舉行或已有玩家參加。', [305], '2026-09-26/2026-11-21/2026-12-16', '2026-09-26', 'dated official future schedule; post-cutoff activities not completed', 'verified_official_future_22nd_photo_schedule', '活動類別與握手不同，活動券／商品及到場條件另核；玩家可等下一次，不以立即消費作熟飯證明。'),
  claim(283, 'AKB48於2026-10-04公布69th預定2027-02-24發售及16名選拔；伊藤百花將繼「名残り桜」「好きish」後第三作連續單獨Center，成田香姫奈（18期）及森川優（21期研究生）首次入選。此為公告與未來計劃，不是2027作品已發售；官方原頁當次503，採用官方索引可見資料。', [306], '2026-10-04/2027-02-24', '2026-10-04', 'dated official search-index capture; direct page unavailable', 'provisional_official_69th_announcement_index_only', '可作跨年底的預告型事件，讓玩家選擇預訂、等標題與試聽資訊、為新入選者留意或無視。'),
  claim(284, 'AKB48於2026-04-27安排兩場2期生出道20周年紀念活動，公開名單含12名畢業成員，地點為AKB48劇場；票價13,500日圓含一件L碼紀念T恤。這是OG紀念場，不代表她們於2026仍是現役，也不代表玩家到場。', [307], '2026-03-26/2026-04-27', '2026-03-26', 'dated official former-member event schedule; no attendance inference', 'verified_official_second_generation_twentieth_anniversary_schedule', '可連結舊飯的年代記憶與新飯第一次聽見2期故事；不把現役玩家的履歷和OG活動混作一段在籍期。'),
];

const staged = read(stagedPath);
const candidates = [];
const personFor = (name, cohort) => {
  const person = staged.find((item) => item.name_ja === name && (!cohort || item.cohort === cohort));
  if (!person) throw new Error(`Missing staged member ${cohort ?? 'any cohort'} ${name}`);
  return person;
};
const addCandidate = (name, spec, cohort = null) => {
  const person = personFor(name, cohort);
  const generation = Number(person.cohort.match(/\d+/)?.[0]);
  const slug = `${generation}-${name.replace(/[^\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}]/gu, '')}`;
  candidates.push({
    id: `akb15-member-2026-${slug}-${spec.suffix}`,
    generation, cohort: person.cohort, member_id: person.id, member_name_ja: name,
    event_date: spec.date, known_since: spec.known, kind: spec.kind,
    topic_group: spec.topic, related_event_ids: spec.events,
    source_ids: spec.sources.map(sid), claim_ids: spec.claims.map(cid),
    verification_status: spec.status ?? 'verified_named_public_work_or_official_schedule; complete membership interval not inferred',
    content_sensitivity: 'public_member_metadata; no private reaction, bond or affection inferred',
    member_year_counted: true,
    playability: 'research_only; candidate evidence is not implemented in runtime',
    date_precision: spec.precision ?? 'dated public event/work or official schedule; no formal join or full interval inferred',
    scope_note: spec.note,
  });
};
const addAll = (names, spec, cohort = null) => names.forEach((name) => addCandidate(name, spec, cohort));

const title67 = ['伊藤百花','秋山由奈','新井彩永','小栗有以','川村結衣','工藤華純','倉野尾成美','佐藤綺星','下尾みう','田口愛佳','千葉恵里','橋本恵理子','花田藍衣','向井地美音','八木愛月','山内瑞葵'];
// 大盛真歩 is a draft-generation member, outside the numbered 1–22 cohort
// matrix, so retain her source credit at group level without inserting her into
// the numbered member-year ledger.
const graduation67 = ['向井地美音','岩立沙穂','倉野尾成美','鈴木くるみ','田口愛佳','千葉恵里','福岡聖菜','武藤小麟','花田藍衣','山内瑞葵'];
const coupling67 = ['大賀彩姫','近藤沙樹','丸山ひなた','髙橋舞桜','田中沙友利','牧戸愛茉','森川優','渡邉葵心'];
const title68 = ['秋山由奈','新井彩永','伊藤百花','小栗有以','川村結衣','工藤華純','倉野尾成美','近藤沙樹','佐藤綺星','下尾みう','千葉恵里','長友彩海','橋本恵理子','水島美結','八木愛月','山内瑞葵'];
const gen68Units = [
  '森川優','坂川陽香','髙橋舞桜','田中沙友利','徳永羚海','畠山希美','牧戸愛茉','丸山ひなた','山口結愛','渡邉葵心',
  '久保姫菜乃','成田香姫奈','奥本カイリ','福岡聖菜','大賀彩姫','新井彩永','近藤沙樹',
  '丸山ひなた','岩立沙穂','太田有紀','行天優莉奈','黒須遥香','迫由芽実','髙橋彩音','永野芹佳','橋本陽菜','平田侑希','福岡聖菜','布袋百椛','正鋳真優','武藤小麟','山﨑空','山根涼羽',
  '佐藤綺星','秋山由奈','新井彩永','伊藤百花','奥本カイリ','川村結衣','工藤華純','久保姫菜乃','田中沙友利','橋本恵理子','平田侑希','水島美結','森川優','八木愛月','山口結愛','山﨑空',
];
const sel69 = ['秋山由奈','伊藤百花','小栗有以','川村結衣','倉野尾成美','近藤沙樹','坂川陽香','佐藤綺星','下尾みう','千葉恵里','長友彩海','成田香姫奈','平田侑希','森川優','八木愛月','山内瑞葵'];
const names22 = ['大西ゆな','長谷川百々花','前田衣澄','山内利乃明'];

addAll(title67, { suffix:'67th-single', date:'2026-01-15/2026-02-25', known:'2026-01-15', kind:'member_named_67th_single_or_track_credit', topic:'akb_2026_67th_single_campaign', events:['akb-2026-67th-single'], sources:[293], claims:[271], note:'Official label credits a named selection or 67th track; this is public work credit, not inferred purchase or audience exposure.' });
addAll(graduation67.filter((name) => name !== '向井地美音'), { suffix:'67th-mukaikaze-song', date:'2026-01-15/2026-02-25', known:'2026-01-15', kind:'member_named_mukaikaze_graduation_song_credit', topic:'akb_2026_67th_single_campaign', events:['akb-2026-67th-single','akb-2026-mukaikaze-mv'], sources:[293,294], claims:[271,272], note:'Officially credited on 向井地美音’s graduation song; do not infer private closeness or fan emotion.' });
addAll(coupling67, { suffix:'67th-first-single-credit', date:'2026-01-15/2026-02-25', known:'2026-01-15', kind:'member_named_67th_research_student_track', topic:'akb_2026_67th_single_campaign', events:['akb-2026-67th-single'], sources:[293], claims:[271], note:'The 67th tracklist names this 20期/21期 research-student song credit; player exposure and formal membership dates remain separate.' });

const unique68 = [...new Set([...title68, ...gen68Units])];
addAll(unique68, { suffix:'68th-single', date:'2026-06-05/2026-07-06/2026-08-19', known:'2026-06-05', kind:'member_named_68th_selection_or_coupling_credit', topic:'akb_2026_68th_single_campaign', events:['akb-2026-68th-single'], sources:[299,300], claims:[276,277], note:'Official 68th credits include title selection and/or named coupling-song membership; per-member role is in the source, not extrapolated to attendance or popularity.' });
for (const name of ['大賀彩姫','近藤沙樹','丸山ひなた']) addCandidate(name, {
  suffix:'20th-first-dedicated-song', date:'2026-07-06/2026-08-19', known:'2026-07-06',
  kind:'member_named_first_20th_generation_song_and_center_or_credit', topic:'akb_2026_20th_generation_first_dedicated_song',
  events:['akb-2026-68th-single'], sources:[300], claims:[277],
  note:'「君のDoodle」 is described by the label as 20期’s first song performed only by its three members; Mion is named as lyricist and 大賀彩姫 as center. No personal response is inferred.',
});
addCandidate('向井地美音', {
  suffix:'68th-lyric-writing', date:'2026-07-06/2026-08-19', known:'2026-07-06',
  kind:'member_named_post_graduation_lyricist_credit', topic:'akb_2026_post_graduation_lyric_writing',
  events:['akb-2026-68th-single'], sources:[300], claims:[277],
  note:'The official label attributes 「君のDoodle」 lyrics to former member 向井地美音; this post-graduation creative credit is distinct from her membership and does not imply 2026 active status.',
  status:'verified_official_post_graduation_credit; not an active-member-year event',
});
addCandidate('向井地美音', {
  suffix:'graduation-concert-and-theater-archive', date:'2026-02-06/2026-04-03/2026-04-30/2026-05-01', known:'2026-02-06',
  kind:'member_named_graduation_concert_and_final_theater_archive', topic:'akb_2026_mion_graduation_arc',
  events:['akb-2026-spring-concerts','akb-2026-mukaichi-theater-farewell'], sources:[295,296], claims:[273,274],
  note:'Her April 3 graduation concert was scheduled and the April 30 theater farewell is confirmed by the later official archive notice. Date of final group activity is not inferred beyond separately sourced official activity records.',
  status:'verified_official_named_graduation_events; audience attendance not inferred',
});
addAll(sel69, { suffix:'69th-announcement', date:'2026-10-04/2027-02-24', known:'2026-10-04', kind:'member_named_future_69th_selection_announcement', topic:'akb_2026_69th_future_single_announcement', events:['akb-2026-69th-announcement'], sources:[306], claims:[283], note:'Official announcement known by cutoff, while release and future stage outcomes remain scheduled for 2027; full-page direct verification is pending.' });

for (const name of names22) {
  addCandidate(name, { suffix:'22nd-public-debut-and-channel', date:'2026-09-26', known:'2026-09-26', kind:'member_named_22nd_public_debut_and_social_channel_launch', topic:'akb_2026_22nd_public_debut', events:['akb-2026-22nd-public-debut'], sources:[302,303], claims:[279,280], note:'Officially named among the four 22期 unveiled at the 12:30 show; official notice also announced individual X accounts. No audience attendance or fan following inferred.' }, '22期');
  addCandidate(name, { suffix:'22nd-first-handshake-schedule', date:'2026-09-30/2026-10-04', known:'2026-09-30', kind:'member_named_first_group_handshake_schedule', topic:'akb_2026_22nd_first_group_handshake', events:['akb-2026-22nd-handshake-schedule'], sources:[304], claims:[281], note:'Official notice gave a first group-handshake time at Makuhari Messe; source is a schedule, not evidence of individual attendance.' }, '22期');
  addCandidate(name, { suffix:'22nd-future-photo-schedule', date:'2026-09-26/2026-11-21/2026-12-16', known:'2026-09-26', kind:'member_named_future_photo_event_schedule', topic:'akb_2026_22nd_future_photo_events', events:['akb-2026-22nd-photo-schedule'], sources:[305], claims:[282], note:'Official notice scheduled later group/2-shot photo sessions after the data cutoff; these remain future plans in this 2026-10-23 snapshot.' }, '22期');
}

// Keep the 2026 events in one topic group per coherent release/arc. A member
// may have more than three candidate rows, but only up to three distinct topics
// are counted for non-priority generations in this annual research pass.
const memberGroups = new Map();
for (const row of candidates) {
  const key = `${row.member_id}|${row.generation}`;
  if (!memberGroups.has(key)) memberGroups.set(key, []);
  memberGroups.get(key).push(row);
}
const priority = {
  'akb_2026_67th_single_campaign': 0,
  'akb_2026_68th_single_campaign': 1,
  'akb_2026_20th_generation_first_dedicated_song': 2,
  'akb_2026_22nd_public_debut': 0,
  'akb_2026_22nd_first_group_handshake': 1,
  'akb_2026_22nd_future_photo_events': 2,
  'akb_2026_69th_future_single_announcement': 2,
  'akb_2026_post_graduation_lyric_writing': 2,
};
for (const rows of memberGroups.values()) {
  const distinct = [...new Set(rows.map((row) => row.topic_group))];
  const allowed = rows[0].generation === 22 ? 3 : 3;
  const selected = new Set(distinct.sort((a, b) => (priority[a] ?? 20) - (priority[b] ?? 20) || a.localeCompare(b)).slice(0, allowed));
  for (const row of rows) row.member_year_counted = selected.has(row.topic_group);
}

// Record only a year-of-public-activity slice. Formal accession/departure dates
// stay untouched unless independently verified elsewhere.
const presenceByMember = new Map();
for (const row of candidates) {
  if (!presenceByMember.has(row.member_id)) presenceByMember.set(row.member_id, { name: row.member_name_ja, cohort: row.cohort, id: row.member_id, sources: new Set() });
  for (const sourceId of row.source_ids) presenceByMember.get(row.member_id).sources.add(Number(sourceId.match(/S(\d+)/)?.[1]));
}
for (const item of presenceByMember.values()) {
  const person = personFor(item.name, item.cohort);
  const sourceIds = [...item.sources].filter(Number.isFinite).sort((a, b) => a - b);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...sourceIds])];
  if (item.cohort === '22期') {
    person.visible_from = '2026-09-26';
    person.activity_started_at = '2026-09-26';
    person.source_membership_status = '2026_publicly_unveiled_22nd_generation_research_student; formal accession date unknown';
    person.verification_status = 'verified_named_public_activity_from_2026-09-26; formal accession/departure date and full interval unknown';
  } else if (person.membership_years_verified) {
    person.verification_status = `${person.verification_status ?? 'verified public activity'}; 2026 named work/activity slice added, full interval unchanged`;
  } else {
    person.verification_status = 'verified named public activity presence in 2026 only; full membership interval and continuity not inferred';
  }
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2026])].sort((a, b) => a - b);
  person.membership_intervals_verified = [
    ...(person.membership_intervals_verified ?? []).filter((interval) => interval.year_presence_only !== 2026),
    { year_presence_only: 2026, valid_from: null, valid_to: null, source_ids: sourceIds, scope: 'named public work/activity during 2026 proves year-presence only; does not establish formal accession, departure, or uninterrupted membership interval' },
  ];
  person.eligible_for_runtime = false;
}

const groups = [
  groupEvent('akb-2026-67th-single', ['伊藤百花','AKB48 67th selection','20期・21期研究生'], '2026-01-15/2026-02-25', '2026-01-15', '67th_single_release_and_generation_track_credits', [293], [271], 'verified_official_label_tracklist_and_release', 'release and listed credits confirmed; individual listening/purchase unknown', '五種版本、單曲主打、研究生歌曲、卒業曲和舊武道館影像是不同入口；不把商品數量變成玩家必買清單。'),
  groupEvent('akb-2026-mukaikaze-mv', ['向井地美音','「向かい風」演唱成員'], '2026-02-25', '2026-02-25', 'mukaikaze_graduation_song_mv_release', [294], [272], 'verified_official_mv_release', 'official MV release confirmed; individual viewing unknown', '作品回扣「翼はいらない」的MV設定，老飯與新飯可以有不同理解背景。'),
  groupEvent('akb-2026-spring-concerts', ['AKB48','向井地美音','行天優莉奈','黒須遥香','山根涼羽'], '2026-02-06/2026-04-03/2026-04-05', '2026-02-06', 'spring_four_concepts_concert_schedule', [295], [273], 'verified_official_four_show_schedule', 'scheduled; no player ticket, attendance, or complete show-by-show report inferred', '三種新時代主題加Mion卒業場的選擇，不把場次售票狀態混成共同結果。'),
  groupEvent('akb-2026-mukaichi-theater-farewell', ['向井地美音'], '2026-04-30/2026-05-01', '2026-05-01', 'mukaichi_theater_graduation_and_archive', [296], [274], 'verified_official_post_event_archive_notice', 'performance held and 30-day DMM archive notice published; viewing unknown', '劇場告別與4月3日卒業演唱會是兩次不同場合；來源只證實可回看窗口。'),
  groupEvent('akb-2026-22nd-audition', ['AKB48第22期生甄選','沖繩','愛媛','岩手','長崎'], '2026-04-05/2026-05-24', '2026-04-05', '22nd_audition_and_regional_workshops', [297,298], [275], 'verified_official_audition_window_and_workshop_sites', 'application period ended; applicant identities and selected-member paths are not inferred', '四地工作坊免審查費但自付交通住宿，為地方新生代傳播提供有來源觸發點。'),
  groupEvent('akb-2026-68th-single', ['AKB48 68th「好きish」及其公開曲目credits'], '2026-06-05/2026-07-06/2026-08-19', '2026-06-05', '68th_single_and_coupling_credits', [299,300], [276,277], 'verified_official_title_release_and_track_credits', 'release/credits confirmed; player purchase and listening unknown', '新研究生單曲、band、U-19、Under Girls、生演奏翻新提供不同歌曲入口；不猜榜單或流行度。'),
  groupEvent('akb-2026-68th-release-day-festival', ['AKB48 68th「好きish」握手祭'], '2026-08-17/2026-08-19', '2026-08-17', 'release_day_handshake_festival_and_live_stream_announcement', [301], [278], 'verified_official_pre_event_stream_schedule', 'announced for release day; event completion and any personal attendance not inferred', '握手、舞台觀覽票與免費全曲直播分開；網絡／工時可以改變接觸方式。'),
  groupEvent('akb-2026-three-concepts', ['AKB48 THREE CONCEPTS LIVE','22期研究生'], '2026-09-05/2026-09-26/2026-09-27', '2026-09-05', 'three_different_concert_concepts_and_22nd_debut_slot', [302,303], [279,280], 'verified_official_schedule_and_first_show_debut', 'three-show schedule confirmed; 22期 first-show debut confirmed by Sep26 notice; other individual attendance unknown', '演唱會可選一場或回看；22期首秀只在首場，售罄狀態只保留截至9月5日官方公告。'),
  groupEvent('akb-2026-22nd-handshake-schedule', names22, '2026-09-30/2026-10-04', '2026-09-30', '22nd_first_group_handshake_schedule', [304], [281], 'verified_official_named_schedule', 'schedule announced; per-member participation and any fan attendance not independently confirmed', '第一個握手機會有限時段、無舞台演出和特定入場要求。'),
  groupEvent('akb-2026-22nd-photo-schedule', names22, '2026-09-26/2026-11-21/2026-12-16', '2026-09-26', '22nd_future_photo_event_schedule', [305], [282], 'verified_official_future_schedule', 'future dates beyond 2026-10-23 cutoff; not completed events', '作為截止日前可知的未來預告，不寫成已舉行。'),
  groupEvent('akb-2026-69th-announcement', ['AKB48 69th單曲選拔','伊藤百花','成田香姫奈','森川優'], '2026-10-04/2027-02-24', '2026-10-04', '69th_future_single_and_selection_announcement', [306], [283], 'provisional_official_search_index_announcement', 'announced before cutoff; planned release is in 2027; underlying page direct fetch unavailable', '作為年底預告；作品名稱及2027結果保持未來資訊，不將未來寫作既成史實。'),
  groupEvent('akb-2026-second-generation-anniversary', ['秋元才加','今井優','大島優子','大堀恵','河西智美','小林香菜','佐藤夏希','高田彩奈','野呂佳代','増田有華','松原夏海','宮澤佐江'], '2026-03-26/2026-04-27', '2026-03-26', 'second_generation_twentieth_anniversary_schedule', [307], [284], 'verified_official_anniversary_event_schedule', 'two theater shows announced; no ticket outcome or player attendance inferred', 'OG紀念活動可成為回坑／家族共聽的記憶，不延長現役在籍區間。'),
];

const dbSources = read(`${base}/sources.json`);
const dbClaims = read(`${base}/claims.json`);
const dbEvents = read(`${base}/events.json`);
const dbMemberEvents = read(`${base}/member-events.json`);
write(`${base}/sources.json`, upsert(dbSources, sources));
write(`${base}/claims.json`, upsert(dbClaims, claims));
write(`${base}/events.json`, upsert(dbEvents, groups));
write(`${base}/member-events.json`, upsert(dbMemberEvents, candidates));
write(stagedPath, staged);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const h24 = {
  id: 'H24', title: '2026：67th／68th代際歌曲、向井地畢業、22期甄選與公開亮相',
  claim_ids: claims.map((row) => row.id), claim_source: `${base}/claims.json`,
  research_status: 'partial_source_verified_2026_through_2026-10-23_cutoff', runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '資料截止2026-10-23。67th「名残り桜」版本、曲目credit與「向かい風」畢業曲分開；春季四場標題與實際劇場畢業archive的公告／演出／回看狀態分開；22期甄選WEB/LINE/TikTok資格、地區工作坊交通成本、22期9/26首場亮相、個人X、10/4握手安排及cutoff後照片會預告分開；68th「好きish」選拔、coupling新團體／同期歌、release-day握手祭與免費舞台直播的門票／活動完成／觀眾狀態分開；THREE CONCEPTS三種場次與22期僅首場出演分開；69th是官方索引證據支持的2027未來預告，原頁503需保留暫定；2期生20周年活動是OG活動，不改在籍期。Named activity slices只計實際可追的工作或公開安排，正式加入／離隊日保持獨立。所有玩家選擇仍research-only，runtime未實作。',
  evidence: [`${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, `${base}/member-events.json`, 'data/research/2026-10-25-member-chronology/member-year-coverage.json', 'docs/research/akb-2026-spring-single-audition-and-new-generation.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Player-authored paths include a working adult choosing among three differently themed concerts, a student encountering regional audition workshops, a new fan learning 22期 after their debut, an overseas viewer deciding whether an online archive is accessible, and a fan with limited budget choosing one title/coupling track or waiting. These are fictional player situations, never historical audience claims or real-member private dialogue.',
};
if (matrix.rows.some((row) => row.id === 'H24')) matrix.rows = matrix.rows.map((row) => row.id === 'H24' ? h24 : row);
else { matrix.rows.push(h24); matrix.counts.gap += 1; }
matrix.counts.checks = matrix.rows.length;
write(matrixPath, matrix);

const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
const mergedCandidates = upsert(dbMemberEvents, candidates);
summary.implementation.research_batch_2026_sources_added = sources.length;
summary.implementation.research_batch_2026_claims_added = claims.length;
summary.implementation.research_batch_2026_group_events_added = groups.length;
summary.implementation.research_batch_2026_member_candidates_added = candidates.length;
summary.implementation.research_batch_2026_counted_member_event_rows_added = candidates.filter((row) => row.member_year_counted).length;
summary.implementation.source_count = dbSources.length + sources.filter((row) => !dbSources.some((old) => old.id === row.id)).length;
summary.implementation.claim_count = dbClaims.length + claims.filter((row) => !dbClaims.some((old) => old.id === row.id)).length;
summary.implementation.early_group_event_research_rows = dbEvents.length + groups.filter((row) => !dbEvents.some((old) => old.id === row.id)).length;
summary.implementation.early_member_event_candidates = dbMemberEvents.length + candidates.filter((row) => !dbMemberEvents.some((old) => old.id === row.id)).length;
summary.implementation.distinct_counted_member_topic_groups = new Set(mergedCandidates.filter((row) => row.member_year_counted).map((row) => `${row.member_id ?? `${row.generation}:${row.member_name_ja}`}|${String(row.event_date).slice(0, 4)}|${row.topic_group}`)).size;
summary.member_year_coverage.last_researched_year = 2026;
summary.member_year_coverage.latest_batch = '2026 through 2026-10-23 cutoff';
summary.member_year_coverage['2026_note'] = 'Research-only batch: official sources describe the 67th single and Mion graduation song, four spring shows, the 22nd audition and regional workshops, 68th credits and release-day stream schedule, THREE CONCEPTS, named 22期 public debut and future fan-contact schedules, the 69th 2027 announcement, and a 2期 OG anniversary. 2026 year-presence slices were added only for names in official credits or named public schedules; formal intervals remain unchanged. Future dates after 2026-10-23 remain plans. Official search-index-only items (notably the 69th announcement) are provisional. No player attendance, purchase, viewing, or private member response is inferred.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
write(summaryPath, summary);
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, group_events: groups.length, member_candidates: candidates.length, counted_member_topics: candidates.filter((row) => row.member_year_counted).length, named_2026_member_year_slices: presenceByMember.size }, null, 2));
