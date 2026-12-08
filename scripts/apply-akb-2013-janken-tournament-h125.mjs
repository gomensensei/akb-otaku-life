import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const pack = "data/research/2026-10-25-akb-milestones";
const chronology = "data/research/2026-10-25-member-chronology";
const read = (path) => JSON.parse(readFileSync(resolve(root, path), "utf8"));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + "\n", "utf8");
const addExact = (rows, row, label) => {
  const old = rows.find((item) => item.id === row.id);
  if (old) {
    if (JSON.stringify(old) !== JSON.stringify(row)) throw new Error(label + " " + row.id + " differs; inspect before applying");
    return false;
  }
  rows.push(row);
  return true;
};
const appendUnique = (list, value) => { if (!list.includes(value)) list.push(value); };
const appendText = (value, addition) => {
  const old = value || "";
  return old.includes(addition) ? old : (old ? old + "; " : "") + addition;
};

const sources = read(pack + "/sources.json");
const claims = read(pack + "/claims.json");
const events = read(pack + "/events.json");
const memberEvents = read(pack + "/member-events.json");
const discoveries = read(pack + "/member-discoveries.json");
const staged = read(chronology + "/staged-members.json");
const matrix = read("config/qa/history-interaction-matrix.json");
const coveragePath = chronology + "/member-year-coverage.json";
const coverageBefore = read(coveragePath);
const reportPath = "docs/research/akb-2013-fourth-janken-tournament-h125.md";
const applySummaryPath = "output/r15-h125-apply-summary.json";
const previousApplySummary = existsSync(resolve(root, applySummaryPath)) ? read(applySummaryPath) : null;

if (matrix.rows.some((row) => row.id === "H125") !== Boolean(previousApplySummary)) {
  throw new Error("H125 matrix and apply summary disagree; inspect both before rerunning");
}

const sourceRows = [
  { id:"AKB15-S722", title:"AKB48官方：第4回じゃんけん大会日期、直入成員與預賽名額配置", url:"https://www.akb48.co.jp/news/detail.php?id=11508", published_at:"2013-06-26", source_level:"A_official_announcement_directly_opened", observed_via:"直接開啟AKB48官方2013-06-26公告。明定9月18日日本武道館、8名兼任成員直入本戰、各團預賽人數與本戰名額，並記錄早前公告的研究生預賽名額文字有誤及更正。公告說明以各階段晉級選拔的機率近似相等作名額條件；不把它簡化成玩家自己的固定勝率。", claims:["AKB15-C709"] },
  { id:"AKB15-S723", title:"AKB48官方搜尋索引：2013研究生予備戦四名晉級", url:"https://www.akb48.co.jp/news/detail.php?id=11662", published_at:"2013-07-06", source_level:"A_official_search_result_only_direct_article_cache_miss", observed_via:"官方搜尋索引可讀到2013-07-06 AKB48劇場研究生予備戦結果：24名研究生分四組比賽，湯本亜美、小嶋真子、土保瑞希、大和田南那四人晉級。原頁本次直接開啟回傳Cache miss；只採索引可見的日期、名單與賽制摘要，不聲稱讀過完整原頁或比賽逐場結果。", claims:["AKB15-C710"] },
  { id:"AKB15-S724", title:"AKB48官方：SKE48研究生／本體預賽與八名代表", url:"https://www.akb48.co.jp/page/janken_2013/yobisen_ske.html", published_at:null, source_level:"A_official_group_prelim_report_directly_opened", observed_via:"直接開啟SKE48專頁，正文記7月3日預賽及八名晉級者，並列44名正規成員、4名研究生和3名AKB兼任直入的口徑。專頁刊登日期未核，7月3日只作預賽日期，不填成出版日。主公告把此預賽誤列為2012年，分團頁則明確提供2013日期。", claims:["AKB15-C711"] },
  { id:"AKB15-S725", title:"AKB48官方：NMB48預賽日期、名額與賽後公開紀錄", url:"https://www.akb48.co.jp/page/janken_2013/yobisen_nmb.html", published_at:null, source_level:"A_official_group_prelim_report_directly_opened", observed_via:"直接開啟官方分團頁。正文列NMB48於2013-07-04舉行預賽、43名正規成員加研究生預賽勝出3名爭8席，並列出小柳有沙、村上文香、沖田彩華、小林莉加子、白間美瑠、上枝恵美加、鵜野みずき、森田彩花。頁面刊登日期未核；7月4日是活動日期。", claims:["AKB15-C711"] },
  { id:"AKB15-S726", title:"AKB48官方：HKT48預賽、三名代表與朝長美桜連勝紀錄", url:"https://www.akb48.co.jp/page/janken_2013/yobisen_hkt.html", published_at:null, source_level:"A_official_group_prelim_report_directly_opened", observed_via:"直接開啟官方分團頁。正文列HKT48於2013-07-10在HKT48劇場預賽、田中菜津美、宮脇咲良、朝長美桜三名晉級；頁面記錄朝長自研究生預賽起五連勝及指原莉乃在A區決賽落敗後的公開加油說法。頁面刊登日期未核，7月10日只作活動日期。", claims:["AKB15-C711"] },
  { id:"AKB15-S727", title:"AKB48官方：第4回猜拳大會門票先行抽選與入場條件", url:"https://www.akb48.co.jp/news/detailpage/12410", published_at:"2013-09-07", source_level:"A_official_ticket_notice_directly_opened", observed_via:"直接開啟官方9月7日票務公告。列9月18日16:30開場、17:30開演、日本武道館，指定席3,000日圓、2階後方立見2,000日圓；AKB48 Mobile、二本柱の会、SKE48／NMB48／HKT48 Mobile先行，9月8至10日申請、11日公布抽選，非先到先得，每筆最多兩張、未就學兒童不可入場並需同行者資料。這只代表公告列出的先行輪次，不推個人資格、抽選結果或所有地域規則。", claims:["AKB15-C712"] },
  { id:"AKB15-S728", title:"AKB48官方典藏頁：34th單曲選拔猜拳賽果及完整對陣", url:"https://www.akb48.co.jp/page/janken_2013/", published_at:null, source_level:"A_official_tournament_archive_directly_opened", observed_via:"直接開啟AKB48官方2013年大會典藏頁，頁面稱34th單曲選拔條件僅為猜拳勝出，並列決勝、各輪對陣及AKB／姊妹團標示。典藏頁沒有本次可核的原始發布日期；將比賽日期依同期報道記為9月18日，不把目前網頁日期當歷史刊登日。", claims:["AKB15-C714","AKB15-C715","AKB15-C716"] },
  { id:"AKB15-S729", title:"ORICON同期報道：松井珠理奈優勝、83人參賽及16人選拔", url:"https://www.oricon.co.jp/news/2028818/full/", published_at:"2013-09-18", source_level:"B_same_night_entertainment_report_directly_opened", observed_via:"直接開啟ORICON於2013-09-18 21:10發布的演後報道。報道稱AKB兼任SKE48松井珠理奈勝上枝恵美加，首次單獨任中心；她以パー一路勝出。報道計參賽者83人（AKB65含兼任者及三個姊妹團預賽勝出者），並列16人選拔及島崎遥香第三回合出局。人數與官方賽前85人計畫不同，保留兩種時間點，不推測差額成因。", claims:["AKB15-C714","AKB15-C715","AKB15-C716"] },
  { id:"AKB15-S730", title:"日刊スポーツ賽事典藏：松井珠理奈連續出パー與83人決勝", url:"https://www.nikkansports.com/entertainment/akb48/janken/archives/", published_at:null, source_level:"B_contemporary_event_archive_directly_opened", observed_via:"直接開啟日刊スポーツ猜拳大會典藏。2013年條目列9月18日日本武道館，稱松井珠理奈從首輪起每輪均出パー並在83人中勝出，島崎遥香於第三回合落敗。此為同期媒體典藏敘述，典藏頁未提供本次可確認的原始發稿時間。", claims:["AKB15-C714","AKB15-C716"] },
  { id:"AKB15-S731", title:"富士電視台：第4回大會轉播與資料播送「推しメン投票」", url:"https://www.fujitv.co.jp/b_hp/130918akb-jyanken/", published_at:null, source_level:"A_broadcaster_program_archive_directly_opened", observed_via:"直接開啟富士電視台節目典藏頁，列2013-09-18節目已播出。頁面介紹資料播送「推しメン投票」：觀眾可在對戰兩人中以電視遙控器選支持者，若所選者勝出，畫面會顯示該成員圖片及致謝訊息。頁面不證明每個地區、有線服務、電視設備或家庭都可使用，也不代表成員直接辨認投票者。", claims:["AKB15-C713"] },
  { id:"AKB15-S732", title:"AKB48官方：34th單曲發售前介紹、中心、版本及隨機封入特典", url:"https://www.akb48.co.jp/news/detail.php?id=13717", published_at:"2013-12-10", source_level:"A_official_release_preview_directly_opened", observed_via:"直接開啟AKB官方12月10日發售前公告。稱次日發行、由猜拳選出的16人演唱、松井珠理奈任中心，正式標題為《鈴懸の木の道で「君の微笑みを夢に見る」と言ってしまったら僕たちの関係はどう変わってしまうのか、僕なりに何日か考えた上でのやや気恥ずかしい結論のようなもの》，官方稱76文字；四種類各1,600日圓。初回盤含Request Hour 2014投票券和隨機生寫真，並非購買必得指定成员。", claims:["AKB15-C717"] },
  { id:"AKB15-S733", title:"AKB48官方唱片目錄：34th單曲《鈴懸》發售日", url:"https://www.akb48.co.jp/about/discography/", published_at:null, source_level:"A_official_discography_directly_opened", observed_via:"直接開啟AKB48官方唱片目錄；2013年條目列34th single《鈴懸(すずかけ)の木の道で「君の微笑みを夢に見る」と言ってしまったら僕たちの関係はどう変わってしまうのか、僕なりに何日か考えた上でのやや気恥ずかしい結論のようなもの》於2013-12-11發售。目錄證明目錄所列發售日，不證明玩家看見、購買、借閱或投票。", claims:["AKB15-C717"] }
];

const claimRows = [
  { id:"AKB15-C709", claim:"AKB官方2013-06-26公告定第4回34th單曲選拔じゃんけん大会於9月18日在日本武道館舉行，列8名兼任者直入本戰、各團預賽名額及本戰名額，並更正早前公告內一處研究生預賽名額誤記。官方說名額安排的數理目標，是使各階段進入選拔的機率近似相等；不代表各人歷史勝率、玩家抽票率或未來比賽結果。", source_ids:["AKB15-S722"], event_date:"2013-06-26", known_since:"2013-06-26", verification_status:"Official event announcement directly opened; corrected planning figures and stated allocation principle are retained as published.", scope:"The player may first hear of the tournament through a friend, a music program or a later recap; awareness is not guaranteed." },
  { id:"AKB15-C710", claim:"AKB48官方索引記錄2013-07-06於AKB48劇場舉行研究生預賽，24名研究生分為四個六人區塊；湯本亜美、小嶋真子、土保瑞希、大和田南那晉級本戰。原頁直接讀取本次失敗，因此賽制與名單只按官方索引可見文字，不聲稱核讀完整頁面或逐場勝負。", source_ids:["AKB15-S723"], event_date:"2013-07-06", known_since:"2013-07-06", verification_status:"Official search-index result only; direct article fetch returned cache miss; no complete bracket transcription.", scope:"A local fan may follow a research-student route, notice only a new name, find the result later or miss this preliminary entirely." },
  { id:"AKB15-C711", claim:"AKB48官方分團頁分別記SKE48於7月3日選出八名代表、NMB48於7月4日選出八名、HKT48於7月10日選出三名。各頁各自列候選數、晉級者及部分賽後描述；AKB主公告把SKE48及HKT48預賽日期寫作2012年，分團活動頁卻分別明列2013年日期，故採分團頁並保留主公告文字差異。姊妹團預賽名額不等於AKB本部候選身份。", source_ids:["AKB15-S724","AKB15-S725","AKB15-S726"], event_date:"2013-07-10", known_since:"2013-07-10", verification_status:"Three directly opened official group pages establish event dates; the parent AKB announcement has 2012 date entries for SKE and HKT, retained as source discrepancies.", scope:"A player can discover a group through the local theater route or a later selected-member result; the group identity must remain clear." },
  { id:"AKB15-C712", claim:"AKB官方9月7日先行票務公告列出9月18日日本武道館16:30開場、17:30開演，指定席3,000日圓、2階後方立見2,000日圓；五個指定會員渠道於9月8日至10日申請、9月11日抽選公布，非先到先得，每筆最多兩張且未就學兒童不可入場。這是指定先行輪次的條件，不推定玩家會員資格、抽選結果、一般售票規則或海外地域權限。", source_ids:["AKB15-S727"], event_date:"2013-09-07", known_since:"2013-09-07", verification_status:"Official ticket notice directly opened; conditions are bounded to the listed presale stage.", scope:"Work shifts, school exams, childcare, age, travel distance, budget and membership eligibility affect feasibility separately; application is not a ticket guarantee." },
  { id:"AKB15-C713", claim:"富士電視台2013-09-18節目典藏介紹資料播送「推しメン投票」：觀眾在電視遙控器上選對戰者之一，若所選成員獲勝，畫面顯示該成員圖片與致謝訊息。這是廣播介面上的回饋，不是成員私訊或私人認得玩家；節目頁沒有證明每個地域、電視服務或設備均能使用。", source_ids:["AKB15-S731"], event_date:"2013-09-18", known_since:"2013-09-18", verification_status:"Broadcaster archive directly opened; interaction described by the program listing, user reach and device compatibility unknown.", scope:"A household with compatible access may vote during a matchup; another viewer may watch without voting, follow text coverage, change channel, or have no reception." },
  { id:"AKB15-C714", claim:"官方賽前公告與票務介紹計畫85名本戰參賽者；ORICON同夜及日刊スポーツ典藏對完成大會的報道均稱83人。松井珠理奈勝上枝恵美加，媒體報道其首輪至決勝每輪均出パー並首度單獨任34th單曲中心。85是賽前計畫、83是同期報道所述實際參賽數；差額原因未核實，不推斷兩人退出或缺席原因。", source_ids:["AKB15-S722","AKB15-S727","AKB15-S728","AKB15-S729","AKB15-S730"], event_date:"2013-09-18", known_since:"2013-09-18", verification_status:"Official pre-event plan compared with two directly opened same-date or archived reports; numerical discrepancy remains unresolved.", scope:"A player may expect one bracket and watch another; no prediction, attendance or personal reaction is presumed." },
  { id:"AKB15-C715", claim:"ORICON演後名單與AKB官方對陣頁列出16名34th單曲選拔。按當時公開兼任／團體標示，名單包含14位AKB本部或AKB兼任成員、兩位NMB48成員（鵜野みずき、上枝恵美加）；這個團體分類不把所有姊妹團預賽者轉成AKB本部身份。每一位具名AKB關係成員只共享同一項「進入猜拳選拔」團體題材，沒有推導個人私下對白。", source_ids:["AKB15-S728","AKB15-S729"], event_date:"2013-09-18", known_since:"2013-09-18", verification_status:"Official bracket and same-night ORICON roster directly opened; group affiliations are retained as reported.", scope:"A viewer can follow one name, several, all finalists or none; the final selection does not require the player to choose a single push." },
  { id:"AKB15-C716", claim:"ORICON與日刊スポーツ記錄上一回優勝者島崎遥香於本屆第三回合落敗，未進入16人選拔。媒體可證賽果，不能代表所有粉絲的情緒或詮釋，也不推她個人私下反應。", source_ids:["AKB15-S729","AKB15-S730"], event_date:"2013-09-18", known_since:"2013-09-18", verification_status:"Two contemporaneous report/archive sources directly opened; only the match result is asserted.", scope:"A returning fan may compare champion years; a new viewer may simply follow the bracket; the player may also ignore the prior-year link." },
  { id:"AKB15-C717", claim:"AKB官方12月10日發售前公告稱34th單曲翌日推出，由猜拳選出的16人演唱、松井珠理奈任中心，正式歌名為《鈴懸の木の道で「君の微笑みを夢に見る」と言ってしまったら僕たちの関係はどう変わってしまうのか、僕なりに何日か考えた上でのやや気恥ずかしい結論のようなもの》，並稱76文字；四版本各1,600日圓，初回盤有Request Hour投票券與隨機生寫真。官方唱片目錄列發售日2013-12-11。隨機特典不保證指定成員，也不要求買齊版本。", source_ids:["AKB15-S732","AKB15-S733"], event_date:"2013-12-11", known_since:"2013-12-11", verification_status:"Official release preview and official discography directly opened; price and inserts are attributed to the release preview.", scope:"The player can hear the unusually long title at school or work, buy one version, borrow or hear the song elsewhere, vote if eligible, postpone, or skip without losing the earlier event memory." }
];

const eventRows = [
  { id:"akb-2013-janken-announcement-and-quota", generation:null, group_relation:"Fourth AKB48 34th-single selection tournament announced with AKB and sister-group routes", member_ids:[], member_names_ja:[], event_date:"2013-06-26", known_since:"2013-06-26", kind:"tournament_announcement_and_quota_allocation", source_ids:["AKB15-S722"], claim_ids:["AKB15-C709"], verification_status:"Official announcement directly opened; it documents planned entrants, direct-entry concurrency and a corrected quota notice.", actual_attendance:"The event had not occurred on announcement day; audience reach and player awareness are unknown.", playability:"research_only; no eligibility engine or randomized bracket is implemented", scope_note:"Keep AKB main members, AKB research students, sister-group qualifiers and concurrent direct entrants as separate routes.", related_event_ids:[] },
  { id:"akb-2013-janken-akb-research-prelim", generation:null, group_relation:"AKB48 research students compete for four main-draw places", member_ids:[], member_names_ja:[], event_date:"2013-07-06", known_since:"2013-07-06", kind:"akb_research_student_preliminary", source_ids:["AKB15-S723"], claim_ids:["AKB15-C710"], verification_status:"Official search-index result only; 24-person format and four qualifiers are visible, direct page cache miss retained.", actual_attendance:"Public audience, broadcast and player access are unknown.", playability:"research_only; the research-student route is not an implemented encounter", scope_note:"Only four named qualifiers are individually listed in this batch; the other twenty entrants are not individually expanded.", related_event_ids:["akb-2013-janken-announcement-and-quota"] },
  { id:"akb-2013-janken-ske-prelim", generation:null, group_relation:"SKE48 preliminary selects eight representatives; concurrent members have separate direct-entry status", member_ids:[], member_names_ja:[], event_date:"2013-07-03", known_since:"2013-07-03", kind:"ske48_preliminary", source_ids:["AKB15-S724"], claim_ids:["AKB15-C711"], verification_status:"SKE48-specific official page directly opened and dated 2013-07-03.", actual_attendance:"Audience and player awareness are unknown.", playability:"research_only; regional qualifying paths are not playable yet", scope_note:"SKE48 qualifiers do not become AKB member identities merely by entering the AKB single tournament.", related_event_ids:["akb-2013-janken-announcement-and-quota"] },
  { id:"akb-2013-janken-nmb-prelim", generation:null, group_relation:"NMB48 preliminary selects eight representatives", member_ids:[], member_names_ja:[], event_date:"2013-07-04", known_since:"2013-07-04", kind:"nmb48_preliminary", source_ids:["AKB15-S725"], claim_ids:["AKB15-C711"], verification_status:"NMB48 official page directly opened and dated 2013-07-04.", actual_attendance:"Audience and player awareness are unknown.", playability:"research_only; regional qualifying paths are not playable yet", scope_note:"NMB48 qualifiers remain in NMB48 cohort records unless a separate AKB affiliation is sourced.", related_event_ids:["akb-2013-janken-announcement-and-quota"] },
  { id:"akb-2013-janken-hkt-prelim", generation:null, group_relation:"HKT48 preliminary selects three representatives", member_ids:[], member_names_ja:[], event_date:"2013-07-10", known_since:"2013-07-10", kind:"hkt48_preliminary", source_ids:["AKB15-S726"], claim_ids:["AKB15-C711"], verification_status:"HKT48 official page directly opened and dated 2013-07-10.", actual_attendance:"Audience and player awareness are unknown.", playability:"research_only; regional qualifying paths are not playable yet", scope_note:"Sashihara's publicly reported encouragement is a sourced event detail, not proof of private intimacy.", related_event_ids:["akb-2013-janken-announcement-and-quota"] },
  { id:"akb-2013-janken-ticket-lottery", generation:null, group_relation:"Nippon Budokan access through listed member presale lottery and dated application window", member_ids:[], member_names_ja:[], event_date:"2013-09-07", known_since:"2013-09-07", kind:"ticket_presale_and_access_conditions", source_ids:["AKB15-S727"], claim_ids:["AKB15-C712"], verification_status:"Official ticket notice directly opened; event date and access terms are stage-specific.", actual_attendance:"Applications, draw outcomes, travel, leave and individual attendance are unknown.", playability:"research_only; ticket eligibility, leave and lottery mechanics are not implemented", scope_note:"Event-day ticket prices and application eligibility affect feasibility independently; no route guarantees attendance.", related_event_ids:["akb-2013-janken-announcement-and-quota"] },
  { id:"akb-2013-janken-fujitv-data-broadcast", generation:null, group_relation:"Fuji TV broadcast lists an interactive remote-control vote for one of each matchup's two members", member_ids:[], member_names_ja:[], event_date:"2013-09-18", known_since:"2013-09-18", kind:"television_data_broadcast_viewer_vote", source_ids:["AKB15-S731"], claim_ids:["AKB15-C713"], verification_status:"Broadcaster's program archive directly opened and identifies the interaction; geographic and device availability unknown.", actual_attendance:"The page documents an offered broadcast interface, not an individual player's access or vote.", playability:"research_only; no broadcast-reach or voting interface is implemented", scope_note:"A screen acknowledgement is a program response, not a personal reply from the selected member.", related_event_ids:["akb-2013-janken-main-event-and-selection"] },
  { id:"akb-2013-janken-main-event-and-selection", generation:null, group_relation:"Tournament result sets 34th single's sixteen-person selection; reported field size differs from the pre-event plan", member_ids:[], member_names_ja:[], event_date:"2013-09-18", known_since:"2013-09-18", kind:"tournament_results_and_single_selection", source_ids:["AKB15-S728","AKB15-S729","AKB15-S730"], claim_ids:["AKB15-C714","AKB15-C715","AKB15-C716"], verification_status:"Official bracket and two contemporaneous report/archive sources; planned 85 versus reported 83 remains unresolved.", actual_attendance:"The final event and results are reported; audience total, player attendance and media access are not established here.", playability:"research_only; no deterministic tournament play, player vote or fan response is implemented", scope_note:"Keep 85 as the pre-event plan and 83 as contemporaneous reported attendance; do not invent the cause of the difference.", related_event_ids:["akb-2013-janken-announcement-and-quota","akb-2013-janken-fujitv-data-broadcast"] },
  { id:"akb-2013-suzukake-release-and-randomized-inserts", generation:null, group_relation:"The tournament's sixteen selected members appear on the 34th single, followed by Request Hour ballot and randomized photo inserts", member_ids:[], member_names_ja:[], event_date:"2013-12-11", known_since:"2013-12-11", kind:"single_release_and_randomized_product_inserts", source_ids:["AKB15-S732","AKB15-S733"], claim_ids:["AKB15-C717"], verification_status:"Official release preview and discography directly opened; release date and preview contents documented.", actual_attendance:"Player awareness, purchase, eligibility, random insert outcome and later listening are unknown.", playability:"research_only; no purchase, random collectible or vote requirement is implemented", scope_note:"One copy, listening elsewhere, later access and no purchase are all valid player routes.", related_event_ids:["akb-2013-janken-main-event-and-selection"] }
];

const preliminary = [
  { name:"湯本亜美", cohort:"15期", generation:15, member_id:"akb-person:09aa2a38b50a" },
  { name:"小嶋真子", cohort:"14期", generation:14, member_id:"akb-person:bb28a665f56a" },
  { name:"土保瑞希", cohort:"15期", generation:15, member_id:"akb-person:0598701f1d99" },
  { name:"大和田南那", cohort:"15期", generation:15, member_id:"akb-person:e154c19fc42d" }
];
const finalists = [
  { name:"松井珠理奈", cohort:"SKE48 1期", generation:null, member_id:"akb-person:d6bade0931c7", role:"SKE48 member concurrently listed with AKB48; won the tournament and became the 34th single's center." },
  { name:"田野優花", cohort:"12期", generation:12, member_id:"akb-person:0c0fa9e4aee8", role:"AKB48 Team A finalist selected for the 34th single." },
  { name:"古畑奈和", cohort:"SKE48 5期", generation:null, member_id:"akb-person:ef43fa83715f", role:"SKE48 member concurrently listed with AKB48; reached the sixteen-person selection." },
  { name:"阿部マリア", cohort:"10期", generation:10, member_id:"akb-person:9eaa4a1b979b", role:"AKB48 Team K finalist selected for the 34th single." },
  { name:"北原里英", cohort:"5期", generation:5, member_id:"akb-person:b44351c409fd", role:"AKB48 Team K finalist selected for the 34th single." },
  { name:"土保瑞希", cohort:"15期", generation:15, member_id:"akb-person:0598701f1d99", role:"AKB48 research-student qualifier and finalist selected for the 34th single." },
  { name:"平田梨奈", cohort:"12期", generation:12, member_id:"akb-person:5136d6e240a9", role:"AKB48 Team K finalist selected for the 34th single." },
  { name:"藤江れいな", cohort:"4期", generation:4, member_id:"akb-person:e61474d7bdcf", role:"AKB48 Team B finalist selected for the 34th single." },
  { name:"菊地あやか", cohort:"7期", generation:7, member_id:"akb-person:67e340476ea3", role:"AKB48 Team A finalist selected for the 34th single." },
  { name:"佐々木優佳里", cohort:"12期", generation:12, member_id:"akb-person:19e990671058", role:"AKB48 Team A finalist selected for the 34th single." },
  { name:"名取稚菜", cohort:"11期", generation:11, member_id:"akb-person:49281d430e8c", role:"AKB48 Team B finalist selected for the 34th single." },
  { name:"湯本亜美", cohort:"15期", generation:15, member_id:"akb-person:09aa2a38b50a", role:"AKB48 research-student qualifier and finalist selected for the 34th single." },
  { name:"大場美奈", cohort:"9期", generation:9, member_id:"akb-person:929437455f6b", role:"AKB48 member concurrently assigned to SKE48; selected for the 34th single." },
  { name:"大家志津香", cohort:"4期", generation:4, member_id:"akb-person:87231df49b63", role:"AKB48 Team B finalist selected for the 34th single." }
];
const shimazaki = { name:"島崎遥香", cohort:"9期", generation:9, member_id:"akb-person:952eeb36702b" };

const preliminaryRows = preliminary.map((person) => ({
  id:"akb15-member-h125-akb-prelim-2013-07-06-" + person.member_id.replace(/[^A-Za-z0-9-]/g, "-"),
  generation:person.generation, cohort:person.cohort, member_id:person.member_id, member_name_ja:person.name,
  event_date:"2013-07-06", announcement_date:"2013-07-06", known_since:"2013-07-06",
  kind:"akb_research_student_preliminary_qualification",
  topic_group:"akb_2013_janken_akb_research_preliminary_qualifiers",
  related_event_id:"akb-2013-janken-akb-research-prelim",
  related_event_ids:["akb-2013-janken-akb-research-prelim","akb-2013-janken-main-event-and-selection"],
  source_ids:["AKB15-S723"], claim_ids:["AKB15-C710"],
  verification_status:"one of four official-index-listed AKB research-student qualifiers; full original article could not be directly opened",
  content_sensitivity:"public_group_competition_result; no private response inferred",
  member_year_counted:true,
  research_target_tier:person.generation >= 1 && person.generation <= 7 ? "generation_1_to_7_5_topics" : "other_generations_2_topics",
  participation_role:"One of four AKB research students who won the official preliminary route to the 34th-single tournament.",
  playability:"research_only; group qualification is not an implemented personal scene",
  date_precision:"The official search result gives the preliminary event date only; no full membership interval is inferred.",
  scope_note:"Count one shared AKB research-student qualifier topic for this person-year; do not infer the player's awareness or the other twenty entrants' identities."
}));

const finalistRows = finalists.map((person) => ({
  id:"akb15-member-h125-selected-2013-09-18-" + person.member_id.replace(/[^A-Za-z0-9-]/g, "-"),
  generation:person.generation, cohort:person.cohort, member_id:person.member_id, member_name_ja:person.name,
  event_date:"2013-09-18", announcement_date:"2013-09-18", known_since:"2013-09-18",
  kind:"janken_tournament_finalist_selected_for_34th_single",
  topic_group:"akb_2013_janken_34th_single_selection",
  related_event_id:"akb-2013-janken-main-event-and-selection",
  related_event_ids:["akb-2013-janken-main-event-and-selection","akb-2013-suzukake-release-and-randomized-inserts"],
  source_ids:["AKB15-S728","AKB15-S729"], claim_ids:["AKB15-C714","AKB15-C715"],
  verification_status:"one shared official-bracket and same-night reported selection topic; no independent personal highlight inferred",
  content_sensitivity:"public_competition_and_career_event; no private relationship or personal reaction inferred",
  member_year_counted:true,
  research_target_tier:person.generation >= 1 && person.generation <= 7 ? "generation_1_to_7_5_topics" : "other_generations_2_topics",
  participation_role:person.role,
  playability:"research_only; no individual dialogue, center guarantee or fan access is implemented",
  date_precision:"Tournament result is dated 2013-09-18; this one-date activity slice does not establish a full membership interval.",
  scope_note:"The 16-person selection is one shared group result. Keep SKE/AKB concurrent affiliations distinct from AKB-only membership; do not claim identical fan reactions."
}));

const shimazakiRow = {
  id:"akb15-member-h125-shimazaki-third-round-loss-2013-09-18",
  generation:9, cohort:"9期", member_id:shimazaki.member_id, member_name_ja:shimazaki.name,
  event_date:"2013-09-18", announcement_date:"2013-09-18", known_since:"2013-09-18",
  kind:"previous_janken_champion_third_round_exit",
  topic_group:"akb_2013_janken_shimazaki_title_defense",
  related_event_id:"akb-2013-janken-main-event-and-selection",
  related_event_ids:["akb-2013-janken-main-event-and-selection"],
  source_ids:["AKB15-S729","AKB15-S730"], claim_ids:["AKB15-C716"],
  verification_status:"same-night ORICON report and Nikkan Sports archive confirm third-round loss; no personal response inferred",
  content_sensitivity:"public_competition_result; no private motive inferred",
  member_year_counted:true, research_target_tier:"other_generations_2_topics",
  participation_role:"The previous tournament champion lost in the third round and did not enter the 34th-single selection.",
  playability:"research_only; prior-year continuity is a possible player memory, not an automatic emotion",
  date_precision:"One reported tournament result on 2013-09-18 only.",
  scope_note:"This result does not describe the response of every fan or predict a later career outcome."
};
const memberRows = [...preliminaryRows, ...finalistRows, shimazakiRow];
const report = readFileSync(resolve(root, reportPath), "utf8");

for (const row of sourceRows) addExact(sources, row, "source");
for (const row of claimRows) addExact(claims, row, "claim");
for (const row of eventRows) addExact(events, row, "group event");
for (const row of memberRows) addExact(memberEvents, row, "member event");

function addPresence(person, eventDate, sourceIds, description) {
  if (!person) throw new Error("Missing canonical identity for " + description);
  person.source_ids = person.source_ids ?? [];
  for (const sourceId of sourceIds) appendUnique(person.source_ids, sourceId);
  person.membership_years_verified = person.membership_years_verified ?? [];
  appendUnique(person.membership_years_verified, Number(eventDate.slice(0, 4)));
  person.membership_years_verified.sort((a, b) => a - b);
  person.membership_intervals_verified = person.membership_intervals_verified ?? [];
  const existing = person.membership_intervals_verified.find((interval) => interval.activity_presence_at === eventDate);
  let eventSlice = existing;
  if (existing) {
    existing.source_ids = existing.source_ids ?? [];
    for (const sourceId of sourceIds) appendUnique(existing.source_ids, sourceId);
    existing.scope = existing.scope || "One dated public activity slice only; formal accession and continuous interval remain unknown.";
  } else {
    eventSlice = {
      valid_from:null, valid_to:null, activity_presence_at:eventDate,
      interval_type:description, source_ids:sourceIds,
      verification_status:"source-supported event-day activity only; no formal accession, departure or continuous membership interval inferred",
      scope:"This dated event establishes public participation on this date only; it does not establish when membership began, ended or continued."
    };
    person.membership_intervals_verified.push(eventSlice);
  }
  const cohortPath = person.cohort_memberships?.find((path) => path.cohort_label === person.cohort);
  if (cohortPath) {
    cohortPath.source_ids = cohortPath.source_ids ?? [];
    for (const sourceId of sourceIds) appendUnique(cohortPath.source_ids, sourceId);
    cohortPath.membership_years_verified = cohortPath.membership_years_verified ?? [];
    appendUnique(cohortPath.membership_years_verified, Number(eventDate.slice(0, 4)));
    cohortPath.membership_years_verified.sort((a, b) => a - b);
    cohortPath.membership_intervals_verified = cohortPath.membership_intervals_verified ?? [];
    const pathSlice = cohortPath.membership_intervals_verified.find((interval) => interval.activity_presence_at === eventDate);
    if (pathSlice) {
      pathSlice.source_ids = pathSlice.source_ids ?? [];
      for (const sourceId of sourceIds) appendUnique(pathSlice.source_ids, sourceId);
    } else {
      cohortPath.membership_intervals_verified.push({ ...eventSlice, source_ids:[...eventSlice.source_ids] });
    }
    const pathNote = "H125 source-supported public activity on " + eventDate + " only; no continuous interval inferred";
    cohortPath.verification_status = Array.isArray(cohortPath.verification_status)
      ? cohortPath.verification_status
      : (cohortPath.verification_status ? [cohortPath.verification_status] : []);
    appendUnique(cohortPath.verification_status, pathNote);
  }
  person.verification_status = appendText(person.verification_status, "H125 supports public activity on " + eventDate + " only; no continuous interval inferred");
}

for (const person of preliminary) {
  const record = staged.find((row) => row.id === person.member_id) || discoveries.find((row) => row.id === person.member_id);
  addPresence(record, "2013-07-06", ["AKB15-S723"], "Official-index-listed AKB research-student qualification; event-day presence only");
}
for (const person of finalists) {
  const record = staged.find((row) => row.id === person.member_id) || discoveries.find((row) => row.id === person.member_id);
  addPresence(record, "2013-09-18", ["AKB15-S728","AKB15-S729"], "Official bracket and contemporaneous report confirm participation in the AKB48 34th-single tournament; date-specific activity only");
}
const shimazakiRecord = staged.find((row) => row.id === shimazaki.member_id) || discoveries.find((row) => row.id === shimazaki.member_id);
addPresence(shimazakiRecord, "2013-09-18", ["AKB15-S729","AKB15-S730"], "Contemporaneous reports confirm tournament participation; date-specific activity only");

const h125 = {
  id:"H125",
  subject:"2013年第4回34th單曲選拔じゃんけん大会：地域預賽、電視投票、83／85人數差與《鈴懸》",
  year_range:"2013",
  claim_ids:claimRows.map((row) => row.id),
  claim_source:pack + "/claims.json",
  research_status:"Official event, group-preliminary, ticket, broadcaster, bracket and discography sources plus same-night reports establish announced routes, dated access rules, the reported result and later single release. The 85 planned versus 83 reported participant counts remain unreconciled; player stories are research-only.",
  runtime_status:"gap",
  runtime_verified:false,
  acceptance_contract:"Keep the June quota plan, AKB research-student result, SKE/NMB/HKT regional preliminaries, September presale lottery, Fuji TV data-broadcast vote, main-draw result and December single release as separate dated events. Preserve 85 as the official pre-event plan and 83 as same-night reported participation; do not infer the cause. Count only the four named AKB research qualifiers, fourteen AKB or AKB-concurrent members in the sixteen-person selection and Shimazaki's sourced third-round exit. Do not fold NMB-only finalists into the AKB member cohort. Keep direct article cache miss for the AKB preliminary visible. Do not infer player access, voting device, television reach, ticket draw, leave, travel, purchase or member-player relationship. Allow attend, watch, follow remotely, postpone, skip or miss; all stories remain research-only.",
  evidence:[
    ...claimRows.map((row) => pack + "/claims.json#" + row.id),
    ...sourceRows.map((row) => pack + "/sources.json#" + row.id),
    ...eventRows.map((row) => pack + "/events.json#" + row.id),
    ...memberRows.map((row) => pack + "/member-events.json#" + row.id),
    reportPath
  ],
  partial_mechanism_verified:false,
  tested_engine:"growth-0.12.0",
  note:"Adds twelve sources, nine claims, nine group events and nineteen shared member-topic rows across four research qualifiers, fourteen AKB-related finalists and one previous-champion result. Date-specific membership evidence only; no runtime, save or replay change."
};
addExact(matrix.rows, h125, "history matrix");
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== "H19").length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === "gap").length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === "partial_mechanism").length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ["not_applicable_reference_study","reference_study_only"].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === "full" && row.runtime_verified === true).length;

const summary = {
  batch:"H125", sources_added:sourceRows.length, claims_added:claimRows.length,
  group_events_added:eventRows.length, member_topic_rows_added:memberRows.length,
  preliminary_member_rows:preliminaryRows.length, finalist_member_rows:finalistRows.length,
  separate_previous_champion_result_rows:1, new_unique_member_years_pending_builder:false,
  prior_known_member_year_records:previousApplySummary?.prior_known_member_year_records ?? coverageBefore.counts.known_verified_member_year_records,
  new_unique_member_years:coverageBefore.counts.known_verified_member_year_records - (previousApplySummary?.prior_known_member_year_records ?? coverageBefore.counts.known_verified_member_year_records),
  research_only:true, runtime_changed:false
};
for (const [path, value] of [
  [pack + "/sources.json", sources], [pack + "/claims.json", claims],
  [pack + "/events.json", events], [pack + "/member-events.json", memberEvents],
  [pack + "/member-discoveries.json", discoveries],
  [chronology + "/staged-members.json", staged],
  ["config/qa/history-interaction-matrix.json", matrix],
  ["output/r15-h125-apply-summary.json", summary]
]) write(path, value);
console.log(JSON.stringify(summary));
