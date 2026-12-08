import { readFileSync, writeFileSync } from "node:fs";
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
const reportPath = "docs/research/akb-2013-summer-dome-tour-h124.md";

const sourceRows = [
  { id:"AKB15-S710", title:"ORICON同期報道：AKB48於日本武道館公布首次五大巨蛋巡演", url:"https://www.oricon.co.jp/news/2024088/full/?cat_id=trcd007", published_at:"2013-04-28", source_level:"B_contemporary_entertainment_report_directly_opened", observed_via:"直接開啟ORICON於2013-04-28 20:42發布的同期報道。報道指消息於日本武道館四日活動最後一場宣布，並列福岡、札幌、大阪、名古屋、東京五個巨蛋共11場；1萬1000是報道所述當晚現場觀眾估算，不當作當時全國粉絲或稍後巡演觀眾母數。", claims:["AKB15-C700"] },
  { id:"AKB15-S711", title:"AKB48官方：2013真夏のドームツアー詳細、售票條件及五地11場日程", url:"https://www.akb48.co.jp/news/detailpage/11352", published_at:"2013-06-14", source_level:"A_official_ticket_notice_directly_opened", observed_via:"直接開啟官方售票公告。列出福岡、札幌、大阪、名古屋、東京的11個日期與開演時間、先行席種、8,500日圓票價、會員先行資格、抽選而非先到先得、取消候補第二輪及身分核驗規則；公告把45萬以上列為事前預測，非最後實績。", claims:["AKB15-C701","AKB15-C707"] },
  { id:"AKB15-S712", title:"AKB48官方：真夏のドームツアー票務網站故障及申請期限延長", url:"https://www.akb48.co.jp/news/detailpage/11358", published_at:"2013-06-15", source_level:"A_official_service_notice_directly_opened", observed_via:"官方於2013-06-15記錄先行受付開始時遇到高流量及伺服器問題，10:45左右恢復連線；票務曾為調查而暫停，公告稱約停兩小時，並把截止由6月20日10:00延至12:00。這只證明服務事件，不知道任何玩家是否登入、申請或受影響。", claims:["AKB15-C702"] },
  { id:"AKB15-S713", title:"AKB48官方：三名成員巡演畢業典禮與前田敦子札幌嘉賓安排", url:"https://www.akb48.co.jp/news/detail.php?id=11361", published_at:"2013-06-15", source_level:"A_official_event_schedule_directly_opened", observed_via:"官方公告列篠田麻里子於7月21日福岡、秋元才加於8月22日東京、板野友美於8月25日東京舉行畢業典禮；同時預告前田敦子7月31日札幌演出及新組合初披露。這是6月15日已公布的安排，實際出席另以演後資料核實。", claims:["AKB15-C703"] },
  { id:"AKB15-S714", title:"AKB48官方：東京巨蛋一般第三輪售票及各日當時狀態", url:"https://www.akb48.co.jp/news/detailpage/12057", published_at:"2013-08-09", source_level:"A_official_ticket_notice_directly_opened", observed_via:"官方2013-08-09第三輪公告稱東京巨蛋8月24、25日已售罄；8月22、23日尚餘有限名額，這一輪只開放22、23日的8,500日圓指定席抽選，不供家庭區或着席觀賞席。只記錄該公告當時的售票狀態與這輪席種，不泛化為整個巡演所有場次已售罄。", claims:["AKB15-C705"] },
  { id:"AKB15-S715", title:"AKB48官方：札幌巨蛋2013巡演場地、開演及交通資訊", url:"https://www.akb48.co.jp/page/dometour_2013/tour_sapporo.html", published_at:null, source_level:"A_official_event_guide_directly_opened_undated_page", observed_via:"官方靜態場地頁列2013-07-31札幌巨蛋開場16:00、開演18:00、地址北海道札幌市豊平区羊ケ丘1，並指地下鐵東豊線福住駅3號出口步行約10分鐘。頁面沒有可核的發布日期，2013-07-31只作演出日期，不冒充頁面刊登日。", claims:["AKB15-C704"] },
  { id:"AKB15-S716", title:"ORICON同期專訪：前田敦子於札幌巨蛋實際登台與演後訪問", url:"https://www.oricon.co.jp/news/2027160/", published_at:"2013-07-31", source_level:"B_contemporary_entertainment_report_directly_opened", observed_via:"直接開啟ORICON於2013-07-31 22:42發布的演後訪問，報道已畢業的前田敦子於札幌登台，演唱三首solo曲並與一期生對談；稱現場有約三萬聲「あっちゃん」呼喊。呼喊數是報道的現場描述，不當作售票數或獨立觀眾調查；引句只保留可追溯公開訪問內容。", claims:["AKB15-C704"] },
  { id:"AKB15-S717", title:"AKB48官方：2013-08-24 Team 4成立、16名研究生昇格及峯岸みなみ任隊長", url:"https://www.akb48.co.jp/news/detail.php?id=12224", published_at:"2013-08-24", source_level:"A_official_announcement_directly_opened", observed_via:"直接開啟官方當日公告，逐名列出相笠萌、岩立沙穂、梅田綾乃、岡田彩花、北澤早紀、篠崎彩奈、高島祐利奈、村山彩希、茂木忍、內山奈月、岡田奈々、小嶋真子、西野未姫、橋本耀、前田美月，並任峯岸みなみ為隊長。公告亦稱跨越正規隊伍／研究生的代役制度調整；Team 4正式活動開始時間與細節當時尚待後續公告。", claims:["AKB15-C706"] },
  { id:"AKB15-S718", title:"AKB48官方生日專題：髙島祐利奈為13期生Team 4", url:"https://www.akb48.co.jp/news/detailpage/17810", published_at:"2014-09-16", source_level:"A_official_member_feature_directly_opened", observed_via:"官方生日專題明稱髙島祐利奈為AKB48 13期生Team 4，與2013-08-24公告中「高島」字形差異一起用於核對H118已存在的13期候選記錄。此頁為2014年人物身分／組別交叉核實，不改寫成2013當日的新說話或當時已正式開始Team 4活動。", claims:["AKB15-C706"] },
  { id:"AKB15-S719", title:"日刊スポーツ同期報道：五城11場巡演結束及約40萬人動員報道", url:"https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20130825-1178751.html", published_at:"2013-08-25", source_level:"B_contemporary_sports_entertainment_report_directly_opened", observed_via:"直接開啟日刊スポーツ2013-08-25 21:02報道，稱巡演於東京最終日結束，五城市11公演約動員40萬。這是同期媒體對規模的報道，不是官方最後核定數；與官方6月事前預測45萬以上分開保留，不能判斷兩者統計定義是否完全一致。", claims:["AKB15-C707"] },
  { id:"AKB15-S720", title:"AKB48官方唱片目錄：2013真夏のドームツアー Blu-ray Special Box", url:"https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=57&po=2", published_at:null, source_level:"A_official_discography_directly_opened", observed_via:"官方商品目錄列Blu-ray Special Box發售日2013-12-18，記錄精選演出及篠田麻里子、秋元才加、板野友美的畢業典禮影像、unit disc、幕後making與三人紀錄片；頁面列10碟。商品發售日不是其頁面發布日，也不證明玩家購買或觀看。", claims:["AKB15-C708"] },
  { id:"AKB15-S721", title:"HKT48官方唱片目錄：真夏のドームツアー DVD及SINGLE SELECTION", url:"https://www.hkt48.jp/discography/group/37/", published_at:null, source_level:"A_sister_group_official_discography_directly_opened", observed_via:"HKT48官方目錄列2013-12-18 DVD Special Box與DVD SINGLE SELECTION，並說明SKE48歌曲取自名古屋、NMB48取自大阪、HKT48取自福岡公演。使用此來源是記錄可回看內容和地域剪輯方式；不把姊妹團地區表演混成AKB個人成員出席名單。", claims:["AKB15-C708"] }
];

const claimRows = [
  { id:"AKB15-C700", claim:"ORICON於2013-04-28報道，AKB48在日本武道館四日活動最終場公布七至八月首次五大巨蛋巡演，預定福岡、札幌、大阪、名古屋、東京共11場。報道所述當晚約1萬1000名觀眾只指該場現場規模，並非巡演觀眾或粉絲總數。", source_ids:["AKB15-S710"], event_date:"2013-04-28", known_since:"2013-04-28", verification_status:"Contemporaneous ORICON announcement report directly opened; the announcement is kept as a plan, separate from completed shows.", scope:"A player may hear the announcement at school, work, a live venue or much later; no awareness is presumed." },
  { id:"AKB15-C701", claim:"AKB官方2013-06-14先行公告列出五地11場的日期與開演時間，席種均為8,500日圓；列AKB48 Mobile、二本柱の会、SKE48 Mobile、NMB48 Mobile及HKT48 Mobile的先行受付，採抽選而非先到先得，另有取消候補第二輪、每人申請上限與本人／同行者資料核驗。家庭區席需要2至4席，未就學兒童不可入場。這是特定先行階段的規則，不等於所有售票階段或海外地域皆同一條件；中選率、個人抽選結果、交通住宿及玩家是否有假均未知。", source_ids:["AKB15-S711"], event_date:"2013-06-14", known_since:"2013-06-14", verification_status:"Official event and ticket notice directly opened; seat types and rules are attributed to this presale notice.", scope:"Build eligibility, fare, timing, leave and household trade-offs as separate player conditions; a valid application does not ensure a ticket." },
  { id:"AKB15-C702", claim:"AKB官方於2013-06-15記錄票務系統於10:00受付開始時遇到連線及伺服器問題，約10:45恢復連線，之後曾暫停巡演受付作調查；公告稱受付約停兩小時，故把截止由6月20日10:00延至12:00。來源只證明公開服務事故和調整，不知道個別申請人是否受阻、重試或成功抽票。", source_ids:["AKB15-S712"], event_date:"2013-06-15", known_since:"2013-06-15", verification_status:"Official service incident notice directly opened; no individual user or application result inferred.", scope:"A player may retry, wait for the later deadline, use the official support information, stop applying or never encounter the outage; success is not guaranteed." },
  { id:"AKB15-C703", claim:"AKB官方於2013-06-15預告篠田麻里子7月21日福岡、秋元才加8月22日東京、板野友美8月25日東京的巡演畢業典禮，並排定前田敦子7月31日札幌作特別嘉賓及新組合初披露。這些是當時的公布日程；三名成員的儀式完成情況另由正式商品回顧交叉核實，前田實際演出另由演後報道確認。", source_ids:["AKB15-S713"], event_date:"2013-06-15", known_since:"2013-06-15", verification_status:"Official schedule announcement directly opened; scheduled and completed statuses remain separate.", scope:"The player can choose one farewell, several if feasible, a local screening, news coverage or no contact; no itinerary is assumed." },
  { id:"AKB15-C704", claim:"前田敦子已於2012年畢業；ORICON於2013-07-31報道她在札幌巨蛋實際登台，唱三首solo曲並與一期生對談，並把現場約三萬聲「あっちゃん」及其演後「感極まってしまいました」歸於報道。官方札幌指南列當天18:00開演、福住駅步行約10分鐘及前田為嘉賓。她是畢業後回場嘉賓，不計為2013 AKB現役成員年，也不推玩家在場或她對任何玩家有私人回應。", source_ids:["AKB15-S715","AKB15-S716"], event_date:"2013-07-31", known_since:"2013-07-31", verification_status:"Official event guide plus directly opened same-night ORICON report confirm scheduled and actual guest appearance; attendance count and public words remain attributed to the report.", scope:"This alumni return may reach a first-time viewer or a returning fan through the concert, local coverage or a later recap; no individual interaction is invented." },
  { id:"AKB15-C705", claim:"AKB官方2013-08-09公告稱東京巨蛋8月24、25日已售罄，8月22、23日只餘有限名額並開放一般第三輪抽選；該輪席種為8,500日圓指定席，沒有家庭區或着席觀賞席，未就學兒童不可入場。售票狀態以8月9日公告為準，不等於每個日期、每個席種或整個巡演一概售罄，也不保證申請者中選。", source_ids:["AKB15-S714"], event_date:"2013-08-09", known_since:"2013-08-09", verification_status:"Official late-sale notice directly opened; status is time- and sale-round-specific.", scope:"A family or worker may reject the remaining dates or seat types, choose another city, wait for a later medium, or skip without a penalty." },
  { id:"AKB15-C706", claim:"AKB官方2013-08-24公布16名研究生昇格並成立Team 4，由峯岸みなみ任隊長，同時公布跨隊伍／研究生代役制度方向；公告明言Team 4活動開始時間及制度細節將另行通知。名單只支持每人一個共享的官方職涯／隊伍變動題材，不提供16人各自私下反應或個人名場面。官方2014人物專題另將髙島祐利奈標為13期Team 4，與2013公告中「高島」字形差異保留為同一既存H118候選的來源交叉核對。", source_ids:["AKB15-S717","AKB15-S718"], event_date:"2013-08-24", known_since:"2013-08-24", verification_status:"Official promotion announcement and later official 13期 profile directly opened; date-specific announcement presence does not establish all accession or departure intervals.", scope:"A player who follows Team 4, a recently promoted trainee, or the new under system can notice a group change; no compulsory favorite or response is assigned." },
  { id:"AKB15-C707", claim:"日刊スポーツ於2013-08-25報道五城11場巡演結束並估計約40萬人次；AKB官方六月公告先前預測觀眾總動員超過45萬。兩個數字分別標為事前預測與同期媒體報道，來源未交代完全可比的計數口徑，不推斷落差原因、官方終值或成功／失敗。", source_ids:["AKB15-S711","AKB15-S719"], event_date:"2013-08-25", known_since:"2013-08-25", verification_status:"Official presale notice and contemporaneous Nikkan Sports completion report directly opened; projection and reported estimate are kept separate.", scope:"Later fans may remember the scale, compare reports or ignore attendance debates; no attendance figure controls player affection." },
  { id:"AKB15-C708", claim:"AKB48及HKT48官方唱片目錄均列巡演DVD／Blu-ray於2013-12-18發售；Special Box收錄部分城市與三名畢業儀式、unit及幕後內容，十碟規格只按相應Special Box來源記載；SINGLE SELECTION則從11場選取單曲舞台，並按SKE48名古屋、NMB48大阪、HKT48福岡公演收錄姊妹團歌曲。這是可在事後重新接觸的官方內容目錄，不代表玩家購買、借到、看完或海外寄送成功。", source_ids:["AKB15-S720","AKB15-S721"], event_date:"2013-12-18", known_since:"2013-12-18", verification_status:"AKB48 and HKT48 official discography entries directly opened; release and listed contents are verified, personal access is not.", scope:"A viewer may buy, borrow, watch a clip, ask a friend, postpone until adulthood or skip; no purchase is a progression requirement." }
];

const eventRows = [
  { id:"akb-2013-five-dome-tour-announcement", generation:null, group_relation:"Five-dome tour announced during the final performance of the 2013 AKB48 Group Budokan series", member_ids:[], member_names_ja:[], event_date:"2013-04-28", known_since:"2013-04-28", kind:"tour_announcement_and_future_route", source_ids:["AKB15-S710"], claim_ids:["AKB15-C700"], verification_status:"Contemporaneous report confirms the announcement and planned route; later show outcomes are separate records.", actual_attendance:"ORICON reports about 11,000 at the announcement-night Budokan performance; this is not the tour audience.", playability:"research_only; no fan-awareness or travel plan is implemented", scope_note:"An early announcement can become a distant promise, workplace chatter, a shared plan, or pass unnoticed.", related_event_ids:[] },
  { id:"akb-2013-five-dome-tour-ticket-presale-and-route", generation:null, group_relation:"Official five-city, eleven-show schedule and member presale rules", member_ids:[], member_names_ja:[], event_date:"2013-06-14", known_since:"2013-06-14", kind:"tour_schedule_ticket_eligibility_and_lottery", source_ids:["AKB15-S711","AKB15-S715"], claim_ids:["AKB15-C701"], verification_status:"Official notice gives each city/date/time and this presale stage; Sapporo guide supplies local access details.", actual_attendance:"Applications, lottery outcomes, travel, leave approval and individual attendance are unknown.", playability:"research_only; no ticket draw, expense, leave or travel system is implemented", scope_note:"Venue proximity, 8,500 yen seat price, membership eligibility, dates, childcare and other household costs are separate factors.", related_event_ids:["akb-2013-five-dome-tour-announcement"] },
  { id:"akb-2013-ticket-center-outage-and-deadline-extension", generation:null, group_relation:"Ticket Center outage during the first presale morning and revised deadline", member_ids:[], member_names_ja:[], event_date:"2013-06-15", known_since:"2013-06-15", kind:"ticket_service_outage_and_application_window_change", source_ids:["AKB15-S712"], claim_ids:["AKB15-C702"], verification_status:"Official notice records recovery, temporary pause and two-hour deadline extension.", actual_attendance:"Affected users and application results are not identified.", playability:"research_only; retry, wait, stop and no-contact are draft branches only", scope_note:"The documented incident can create a player interruption without making a retry or successful draw inevitable.", related_event_ids:["akb-2013-five-dome-tour-ticket-presale-and-route"] },
  { id:"akb-2013-dome-tour-farewell-and-alumni-sapporo-schedule", generation:null, group_relation:"Three tour graduation-ceremony dates and former member Maeda Atsuko scheduled for Sapporo", member_ids:[], member_names_ja:[], event_date:"2013-06-15", known_since:"2013-06-15", kind:"graduation_ceremonies_and_alumni_guest_schedule", source_ids:["AKB15-S713"], claim_ids:["AKB15-C703"], verification_status:"Official announcement confirms the planned dates and guest schedule; completed appearances are documented separately.", actual_attendance:"The schedule does not establish who learned about, applied for or attended any date.", playability:"research_only; no farewell itinerary or ticket access is implemented", scope_note:"Three members' ceremonies occurred on different dates and cities; following all three is not presumed.", related_event_ids:["akb-2013-five-dome-tour-ticket-presale-and-route"] },
  { id:"akb-2013-sapporo-maeda-alumni-guest-performance", generation:null, group_relation:"Graduated member Maeda Atsuko appears as a Sapporo Dome special guest", member_ids:[], member_names_ja:[], event_date:"2013-07-31", known_since:"2013-07-31", kind:"alumni_guest_performance_and_reported_audience_call", source_ids:["AKB15-S715","AKB15-S716"], claim_ids:["AKB15-C704"], verification_status:"Official guide scheduled the guest; ORICON's same-night report confirms the performance and attributed stage details.", actual_attendance:"ORICON reports approximately 30,000 calls; no individual player is identified.", playability:"research_only; no real member-player reply or active-member-year is inferred", scope_note:"Maeda is an alumna returning for one event, not a current 2013 AKB member.", related_event_ids:["akb-2013-dome-tour-farewell-and-alumni-sapporo-schedule"] },
  { id:"akb-2013-team4-relaunch-and-promotions", generation:null, group_relation:"Sixteen named research students are promoted into the newly announced Team 4, with Minegishi Minami as captain", member_ids:[], member_names_ja:["相笠萌","岩立沙穂","梅田綾乃","岡田彩花","北澤早紀","篠崎彩奈","高島祐利奈","村山彩希","茂木忍","内山奈月","岡田奈々","小嶋真子","西野未姫","橋本耀","前田美月","峯岸みなみ"], event_date:"2013-08-24", known_since:"2013-08-24", kind:"team_formation_and_research_student_promotions", source_ids:["AKB15-S717","AKB15-S718"], claim_ids:["AKB15-C706"], verification_status:"Official notice names sixteen promotions and captain; later official profile corroborates Takashima's cohort spelling. Team start date remains unknown in the announcement.", actual_attendance:"The public announcement is documented; audience membership, personal awareness and individual reactions are unknown.", playability:"research_only; no real-member conversation, favorability or Team 4 career outcome is implemented", scope_note:"All named people share the official roster-change topic only. Their separate member-year rows do not claim sixteen independent highlights.", related_event_ids:["akb-2013-five-dome-tour-ticket-presale-and-route"] },
  { id:"akb-2013-tokyo-dome-third-sale-status", generation:null, group_relation:"Tokyo Dome later-sale notice with date-specific sold-out and remaining-seat status", member_ids:[], member_names_ja:[], event_date:"2013-08-09", known_since:"2013-08-09", kind:"tour_ticket_round_status_and_seat_constraints", source_ids:["AKB15-S714"], claim_ids:["AKB15-C705"], verification_status:"Official notice gives status at the time of this third general sale only.", actual_attendance:"Ticket allocation and player outcome remain unknown.", playability:"research_only; ticket purchase, draw and household decision are not implemented", scope_note:"The two late dates, restricted seat types and childcare rule can change feasibility without forcing attendance.", related_event_ids:["akb-2013-five-dome-tour-ticket-presale-and-route"] },
  { id:"akb-2013-five-dome-tour-completion-and-reported-scale", generation:null, group_relation:"Five-city, eleven-show tour concludes at Tokyo Dome; contemporaneous reported audience scale", member_ids:[], member_names_ja:[], event_date:"2013-08-25", known_since:"2013-08-25", kind:"tour_completion_and_media_attendance_estimate", source_ids:["AKB15-S711","AKB15-S719"], claim_ids:["AKB15-C707"], verification_status:"Official source is a pre-tour forecast; Nikkan Sports is a directly opened same-day completion report.", actual_attendance:"Nikkan Sports reports about 400,000; the official June figure above 450,000 was a forecast, and no reconciled final count is asserted.", playability:"research_only; scale has no automatic effect on player interest", scope_note:"Keep media estimate, official forecast, personal memory and direct attendance as distinct facts.", related_event_ids:["akb-2013-five-dome-tour-announcement"] },
  { id:"akb-2013-dome-tour-home-video-release", generation:null, group_relation:"Official retrospective discs preserve selected concerts, farewell ceremonies, backstage material and regional sister-group stages", member_ids:[], member_names_ja:[], event_date:"2013-12-18", known_since:"2013-12-18", kind:"concert_discography_and_later_media_access", source_ids:["AKB15-S720","AKB15-S721"], claim_ids:["AKB15-C708"], verification_status:"Official AKB48 Blu-ray and HKT48 DVD catalog entries identify the release date and different selected content.", actual_attendance:"Catalog availability is documented; player purchase, loan, home video access and viewing completion are unknown.", playability:"research_only; no purchase gate or automatic replay is implemented", scope_note:"The SINGLE SELECTION regional sister-group recordings are not a complete performance roster or evidence of the player attending.", related_event_ids:["akb-2013-five-dome-tour-completion-and-reported-scale"] }
];

const team4 = [
  { name:"相笠萌", cohort:"13期", generation:13, member_id:"akb-person:d01d31879b5c", role:"One of the named 13期 research students promoted in the official Team 4 announcement." },
  { name:"岩立沙穂", cohort:"13期", generation:13, member_id:"akb-person:970d4c9e44b3", role:"One of the named 13期 research students promoted in the official Team 4 announcement." },
  { name:"梅田綾乃", cohort:"13期", generation:13, member_id:"akb-person:d29365cdf6af", role:"One of the named 13期 research students promoted in the official Team 4 announcement." },
  { name:"岡田彩花", cohort:"13期", generation:13, member_id:"akb-person:2e690b83e5ee", role:"One of the named 13期 research students promoted in the official Team 4 announcement." },
  { name:"北澤早紀", cohort:"13期", generation:13, member_id:"akb-person:ee538c20d01d", role:"One of the named 13期 research students promoted in the official Team 4 announcement." },
  { name:"篠崎彩奈", cohort:"13期", generation:13, member_id:"akb-person:cc58c08322ee", role:"One of the named 13期 research students promoted in the official Team 4 announcement." },
  { name:"高島祐利奈", cohort:"13期", generation:13, member_id:"akb-candidate:13ki-takashima-yurina", role:"Use the 2013 official list spelling 高島 for this dated event; retain the same source-discovered 13期 candidate linked to the 2014 profile spelling 髙島." },
  { name:"村山彩希", cohort:"13期", generation:13, member_id:"akb-candidate:13ki-murayama-yuiri", role:"One of the named 13期 research students promoted in the official Team 4 announcement; existing source-discovered identity is reused." },
  { name:"茂木忍", cohort:"13期", generation:13, member_id:"akb-person:68cf443eb772", role:"One of the named 13期 research students promoted in the official Team 4 announcement." },
  { name:"内山奈月", cohort:"14期", generation:14, member_id:"akb-person:53067f8d49e6", role:"One of the named 14期 research students promoted in the official Team 4 announcement." },
  { name:"岡田奈々", cohort:"14期", generation:14, member_id:"akb-person:3f9643b6390a", role:"One of the named 14期 research students promoted in the official Team 4 announcement." },
  { name:"小嶋真子", cohort:"14期", generation:14, member_id:"akb-person:bb28a665f56a", role:"One of the named 14期 research students promoted in the official Team 4 announcement." },
  { name:"西野未姫", cohort:"14期", generation:14, member_id:"akb-person:37dd5b1c5442", role:"One of the named 14期 research students promoted in the official Team 4 announcement." },
  { name:"橋本耀", cohort:"14期", generation:14, member_id:"akb-person:b377f8a35f72", role:"One of the named 14期 research students promoted in the official Team 4 announcement." },
  { name:"前田美月", cohort:"14期", generation:14, member_id:"akb-person:16f70260c59d", role:"One of the named 14期 research students promoted in the official Team 4 announcement." },
  { name:"峯岸みなみ", cohort:"1期", generation:1, member_id:"akb-person:268d09987699", role:"Named captain of the newly announced Team 4; one shared group-topic row only." }
];

const memberRows = team4.map((person) => ({
  id:"akb15-member-h124-team4-2013-08-24-" + person.member_id.replace(/[^A-Za-z0-9-]/g, "-"),
  generation:person.generation,
  cohort:person.cohort,
  member_id:person.member_id,
  member_name_ja:person.name,
  event_date:"2013-08-24",
  announcement_date:"2013-08-24",
  known_since:"2013-08-24",
  kind:"team4_formation_and_research_student_promotion",
  topic_group:"akb_2013_team4_relaunch_promotions",
  related_event_id:"akb-2013-team4-relaunch-and-promotions",
  related_event_ids:["akb-2013-team4-relaunch-and-promotions"],
  source_ids:["AKB15-S717","AKB15-S718"],
  claim_ids:["AKB15-C706"],
  verification_status:"officially_named_shared_team_change_topic; one source-supported public career event only; no individual reaction or personal scene inferred",
  content_sensitivity:"public_member_career_and_group_activity; no private motives or member-player relationship inferred",
  member_year_counted:true,
  research_target_tier:person.generation >= 1 && person.generation <= 7 ? "generation_1_to_7_5_topics" : "other_generations_2_topics",
  participation_role:person.role,
  playability:"research_only; this shared official roster change is not an implemented individual encounter",
  date_precision:"The official promotion announcement is dated 2013-08-24; it does not establish a full accession or continuous membership interval.",
  scope_note:"Count only the shared Team 4 formation topic for this member-year. Do not infer individual stage appearances, private feelings, the exact Team 4 start date, or player awareness."
}));

const graduationSpecs = [
  { id:"akb15-member-h124-shinoda-fukuoka-graduation-2013-07-21", generation:1.5, cohort:"1.5期", member_id:"akb-person:fa184c895afe", member_name_ja:"篠田麻里子", event_date:"2013-07-21", role:"Official discography confirms her scheduled Fukuoka Dome graduation ceremony was included as a completed tour event." },
  { id:"akb15-member-h124-akimoto-tokyo-graduation-2013-08-22", generation:2, cohort:"2期", member_id:"akb-person:b264a34e48ed", member_name_ja:"秋元才加", event_date:"2013-08-22", role:"Official discography confirms her scheduled Tokyo Dome graduation ceremony was included as a completed tour event." }
];
const graduationRows = graduationSpecs.map((person) => ({
  id:person.id,
  generation:person.generation,
  cohort:person.cohort,
  member_id:person.member_id,
  member_name_ja:person.member_name_ja,
  event_date:person.event_date,
  announcement_date:"2013-06-15",
  known_since:"2013-06-15",
  kind:"dome_tour_graduation_ceremony_completed",
  topic_group:"akb_2013_" + person.member_name_ja + "_dome_tour_farewell",
  related_event_id:"akb-2013-dome-tour-farewell-and-alumni-sapporo-schedule",
  related_event_ids:["akb-2013-dome-tour-farewell-and-alumni-sapporo-schedule","akb-2013-dome-tour-home-video-release"],
  source_ids:["AKB15-S713","AKB15-S720"],
  claim_ids:["AKB15-C703","AKB15-C708"],
  verification_status:"officially_announced_and_later_official_discography_confirms_recorded_graduation_ceremony; one farewell topic only",
  content_sensitivity:"public_member_career_and_graduation_event; no private motive inferred",
  member_year_counted:true,
  research_target_tier:"generation_1_to_7_5_topics",
  participation_role:person.role,
  playability:"research_only; schedule, ticket, leave and player attendance are not implemented",
  date_precision:"Official June schedule and December product catalog identify the event date; no other membership dates inferred.",
  scope_note:"Use the public ceremony as one member topic. It is not evidence the player attended or purchased a recording."
}));

const maedaRow = {
  id:"akb15-member-h124-maeda-sapporo-alumni-guest-2013-07-31",
  generation:1,
  cohort:"1期",
  member_id:"akb-person:6df6b6046973",
  member_name_ja:"前田敦子",
  event_date:"2013-07-31",
  announcement_date:"2013-06-15",
  known_since:"2013-07-31",
  kind:"graduated_alumna_sapporo_guest_performance",
  topic_group:"akb_2013_maeda_sapporo_alumni_guest",
  related_event_id:"akb-2013-sapporo-maeda-alumni-guest-performance",
  related_event_ids:["akb-2013-sapporo-maeda-alumni-guest-performance"],
  source_ids:["AKB15-S713","AKB15-S715","AKB15-S716"],
  claim_ids:["AKB15-C703","AKB15-C704"],
  verification_status:"former_member_guest_appearance_confirmed_by_same_night_report; not active AKB membership",
  content_sensitivity:"public_alumni_work_and_attributed_stage_report; no private interaction inferred",
  member_year_counted:false,
  research_target_tier:"generation_1_to_7_5_topics",
  participation_role:"Alumna scheduled as a Sapporo special guest; ORICON reports three solo songs and a talk with 1期 members.",
  playability:"research_only; alumni appearance is not an active 2013 membership or a real member-player exchange",
  date_precision:"A single public Sapporo appearance on 2013-07-31; do not extend the active interval.",
  scope_note:"Keep former-member guest status separate from current AKB member-year counting."
};
memberRows.push(...graduationRows, maedaRow);

const report = [
"# H124｜2013「真夏のドームツアー」：十一場、票務、畢業回場與Team 4",
"",
"- 資料狀態：已核實來源＋原創玩法研究草稿；所有玩家遭遇仍為 research-only。",
"- 研究範圍：2013-04-28巡演宣布至2013-12-18影像商品目錄；這批不是整個2013年資料全集。",
"- 本批更新：12來源、9主張、9團體事件、19筆新成員題材、補強既有板野友美題材1筆；成員完整母數及逐年題材需求仍 unknown。",
"",
"## 核實時間線",
"",
"1. 2013-04-28：ORICON報道，五大巨蛋巡演在日本武道館系列活動最終場宣布。報道列11場預定日程，並稱當晚日本武道館約有1萬1000名觀眾；這不是巡演觀眾數。",
"2. 2013-06-14：AKB官方公布五地11場完整時間表，先行票價為8,500日圓。AKB48 Mobile、二本柱の会、SKE48 Mobile、NMB48 Mobile、HKT48 Mobile先行採抽選；同頁列取消候補抽選、家庭區、未就學兒童限制與本人資料核驗。先行資格和公開一般售票須分階段記錄，中選率與個人結果未知。",
"3. 2013-06-15：票務中心受負荷及伺服器問題影響，官方稱約10:45恢復連線；巡演受付曾暫停調查，期限從6月20日10:00延至12:00。公告不辨認個別受影響者。",
"4. 同日公布三場畢業典禮：篠田麻里子在7月21日福岡、秋元才加在8月22日東京、板野友美在8月25日東京；前田敦子排定7月31日作札幌特別嘉賓。後來官方唱片目錄收錄畢業典禮，ORICON演後報道確認前田實際登台。",
"5. 札幌場於平日18:00開演；官方指南列北海道札幌市豊平区羊ケ丘1，地下鐵東豊線福住駅3號出口步行約10分鐘。ORICON報道前田唱三首solo曲並和一期生對談，描述約三萬聲「あっちゃん」；這是媒體現場描述，不能當獨立觀眾調查。",
"6. 2013-08-09東京一般第三輪只接受8月22、23日抽選；官方當時稱24、25日已售罄，22、23日餘額有限。此輪沒有家庭區或着席觀賞席，未就學兒童不可入場。這不等於整個巡演五地在同一時間均售罄。",
"7. 2013-08-24，官方公布16名研究生昇格、新Team 4成立，由峯岸みなみ任隊長，代役制度也將跨越隊伍與研究生界線。官方明言Team 4正式活動開始日尚待另行通知。這16人共享一項有來源的隊伍變動題材，不替每人編一段個人名場面。",
"8. 2013-08-25巡演完結。日刊スポーツ報道五城市11場約40萬人；官方六月的45萬以上是事前預測，兩個口徑分開保留，不推測差異或勝負。",
"9. 官方唱片目錄列2013-12-18發行DVD／Blu-ray。Special Box記錄部分演出、畢業典禮、unit與幕後；SINGLE SELECTION以各姊妹團所在地巨蛋演出收錄歌曲。商品目錄只證明推出與所列內容，不代表玩家買過或看完。",
"",
"## 原創遭遇草稿（未實裝）",
"",
"### 四月消息先來，生活安排還未跟上",
"",
"> 你在新聞或朋友轉來的摘要看到「夏季五大巨蛋、十一場」。七月還很遠：可以先收藏日期、問朋友是否有興趣、盤算最近的城市，也可以滑過去，直到六月細節公布才再看。這條路線不把你自動變成老飯。",
"",
"### 抽選表與班表放在同一張桌上",
"",
"> 六月的先行申請要符合指定會員渠道，還要在截止前填寫同行者資料。你可能住在札幌附近，卻要面對平日開演；也可能離東京較近但要付跨縣交通和住宿。你可選一場、先申請取消候補、請假後再決定、留錢給家人或完全不申請。申請不是中籤保證，會員資格也不等於一定能抽到票。",
"",
"### 受付畫面停住的那個早上",
"",
"> 你按下申請時網站連不上。官方後來公告恢復並延長兩小時：你可以稍後重試、確認期限、請朋友幫你看公告、放棄申請，或根本沒有遇到故障。若抽選未中，取消候補仍是另一輪機會；它也不保證成功。事件可留下「差點趕不上」的記憶，不扣角色努力或粉絲度。",
"",
"### 三個城市的畢業日，未必能全部同行",
"",
"> 你最初只打算看一場，看到篠田麻里子、秋元才加與板野友美的畢業典禮分在福岡與東京不同日期。工作輪值、學校考試、照顧責任、交通費與票券結果會改變可行路線。你可以記住其中一日、看後來的剪輯、寫下同學的談話，或把三場都留給其他觀眾。",
"",
"### 札幌新聞把舊名字帶回來",
"",
"> 前田敦子以已畢業成員身份回到札幌巨蛋。你可能第一次聽見她的名字，也可能想起自己早年的生活；報道中的現場呼喊和短訪是公開媒體記錄，不代表台下每個人有相同感受。對她的熟悉可以延後形成，也可以沒有形成。",
"",
"### Team 4 一次公布十六人",
"",
"> 八月底，你讀到十六名研究生昇格、Team 4再次成立、峯岸みなみ任隊長，代役制度也將跨越隊伍與研究生界線。你可以開始留意劇場新聞、只記得其中一兩個名字、等正式活動日期公布，或繼續關心自己的工作和朋友。名單是共同事件，不推定每人都在當晚說了同一番話。",
"",
"### 東京剩下的日期與家庭席",
"",
"> 八月初第三輪售票的公告顯示24、25日已售罄，22、23日只餘有限抽選，而且這輪沒有家庭區或着席觀賞席。你可以選較早的場、把孩子留在家而不去、找其他照顧方式、等影像商品、或不再追。條件影響一條可行路，不決定你愛不愛AKB。",
"",
"### 十二月的影像把五座城市剪在一起",
"",
"> 冬天的商品目錄列出不同版本：Special Box整理部分演出、三人的畢業典禮和幕後；SINGLE SELECTION以各姊妹團所在地的巨蛋演出收錄歌曲。你可以借來看、只看朋友分享的短片、等日後重播、看完仍不購買，或略過這次回顧。沒有購買不會清除你的現場記憶。",
"",
"### 稱號與記憶只由實際經歷生成",
"",
"- 「十一場行程簿」：玩家確實記過至少兩個城市或場次，不因買票數而授予。",
"- 「差兩小時的申請」：玩家確實遇到票務事故並選擇重試或等待；不暗示事故人人遇到。",
"- 「回到巨蛋的一聲」：玩家接觸到前田回場報道或影像；不寫成她記住玩家。",
"- 「Team 4 新聞剪報」：玩家確實讀到或保存成立公告；不要求當晚在東京巨蛋。",
"- 「在家補完一站」：玩家後來看過巡演影像片段；不要求買下商品。",
"",
"稱號是玩家的個人回憶，不是現實成員給予的認可；免費觀看、略過、延期和對其他興趣投入都屬正常分支。",
"",
"## 成員軸與身份核對",
"",
"- Team 4公告中16名成員各加一筆同一topic_group的官方團體變動題材，日期切片限於2013-08-24；不把一個隊伍公告拆成十六段個人名場面。",
"- 峯岸みなみ的角色是隊長，不寫成研究生昇格；其1期高優先級只增加一個共享題材。",
"- 篠田麻里子與秋元才加各新增一筆已由官方目錄回顧的畢業典禮題材；板野友美既有畢業告別topic只補來源，不重複新增。",
"- 前田敦子以2012年已畢業的嘉賓身份記錄，member_year_counted=false。",
"- 官方2013名單寫「高島」，2014官方人物頁寫「髙島」並列13期Team 4；沿用H118原有13期source-discovered候選，不另建同名人物，也不推定完整在籍期間。",
"- 1.5期、2期、13期、14期與其他 cohort 全部使用同一成員／人年資料結構；各共享topic仍需來源支持，母數仍未知。",
"",
"## 尚未核實",
"",
"- 11場的逐場最終出演名單、觀眾實際售票口徑與巡演最後官方結算數。",
"- 個別先行抽選中選率、各地域實際售票／售罄日期、候補抽選結果、當時海外申請資格差異。",
"- 三名畢業儀式以外完整內容、家庭席細則在各輪是否相同、玩家實際入場與收看。",
"- Team 4在8月24日公告後的正式活動起始日；本批不以成立公告推定其首次公演。",
"",
"## 驗收與界線",
"",
"- 12來源、9主張、9團體事件；Team 4 16筆共享成員題材、篠田麻里子與秋元才加各1筆、前田敦子1筆校友回場；另補強既有板野友美題材1筆。",
"- 成員身份與人年以官方具名活動切片記錄；未知的加入／離隊日維持未知，不把活動日推成完整期間。",
"- 驗收矩陣新增H124一列，runtime_status=gap；原創遭遇與稱號未接入runtime、存檔或舊版replay。",
"- 未改成員runtime名單、v0.11凍結檔、遊戲測試／瀏覽器結果或玩家狀態。",
"",
"## 來源",
"",
"- [ORICON：AKB48公布首次五大巨蛋巡演](https://www.oricon.co.jp/news/2024088/full/?cat_id=trcd007)",
"- [AKB48官方：先行票務、11場日程與席種規則](https://www.akb48.co.jp/news/detailpage/11352)",
"- [AKB48官方：票務中心故障與期限更改](https://www.akb48.co.jp/news/detailpage/11358)",
"- [AKB48官方：畢業儀式與札幌嘉賓預告](https://www.akb48.co.jp/news/detail.php?id=11361)",
"- [AKB48官方：札幌場地與交通指南](https://www.akb48.co.jp/page/dometour_2013/tour_sapporo.html)",
"- [ORICON：前田敦子札幌回場演後報道](https://www.oricon.co.jp/news/2027160/)",
"- [AKB48官方：東京巨蛋第三輪售票狀態](https://www.akb48.co.jp/news/detailpage/12057)",
"- [AKB48官方：Team 4成立及昇格名單](https://www.akb48.co.jp/news/detail.php?id=12224)",
"- [AKB48官方：髙島祐利奈13期Team 4人物頁](https://www.akb48.co.jp/news/detailpage/17810)",
"- [日刊スポーツ：巡演完成及約40萬人報道](https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20130825-1178751.html)",
"- [AKB48官方Blu-ray目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=57&po=2)",
"- [HKT48官方DVD及SINGLE SELECTION目錄](https://www.hkt48.jp/discography/group/37/)"
].join("\n") + "\n";

const oldReport = (() => { try { return readFileSync(resolve(root, reportPath), "utf8"); } catch { return null; } })();
if (oldReport && oldReport !== report) throw new Error("H124 report already exists with different contents; inspect before changing");
if (!oldReport) writeFileSync(resolve(root, reportPath), report, "utf8");

for (const row of sourceRows) addExact(sources, row, "source");
for (const row of claimRows) addExact(claims, row, "claim");
for (const row of eventRows) addExact(events, row, "group event");
for (const row of memberRows) addExact(memberEvents, row, "member event");

function addPresence(person, eventDate, sourceIds, description) {
  if (!person) throw new Error("Missing identity record for " + description);
  person.source_ids = person.source_ids ?? [];
  for (const sourceId of sourceIds) appendUnique(person.source_ids, sourceId);
  person.membership_years_verified = person.membership_years_verified ?? [];
  appendUnique(person.membership_years_verified, Number(eventDate.slice(0, 4)));
  person.membership_years_verified.sort((a, b) => a - b);
  person.membership_intervals_verified = person.membership_intervals_verified ?? [];
  const existing = person.membership_intervals_verified.find((interval) => interval.activity_presence_at === eventDate);
  if (existing) {
    existing.source_ids = existing.source_ids ?? [];
    for (const sourceId of sourceIds) appendUnique(existing.source_ids, sourceId);
    existing.scope = existing.scope || "One dated official event slice only; formal accession and continuous interval remain unknown.";
  } else {
    person.membership_intervals_verified.push({
      valid_from:null, valid_to:null, activity_presence_at:eventDate,
      interval_type:description, source_ids:sourceIds,
      verification_status:"officially_named_activity_on_one_date_only; no formal accession, departure or continuous membership interval inferred",
      scope:"This event supports a date-specific AKB48 activity slice only; it does not establish when membership began, ended or continued."
    });
  }
  person.verification_status = appendText(person.verification_status, "H124 official public activity supports " + eventDate + " only; no continuous membership interval inferred");
}

for (const member of team4) {
  const record = staged.find((row) => row.id === member.member_id) || discoveries.find((row) => row.id === member.member_id);
  addPresence(record, "2013-08-24", ["AKB15-S717"], "Official Team 4 promotion / captain announcement; date-specific public AKB48 activity only");
}
for (const person of graduationSpecs) {
  const record = staged.find((row) => row.id === person.member_id) || discoveries.find((row) => row.id === person.member_id);
  addPresence(record, person.event_date, ["AKB15-S720"], "Official discography confirms the dated Dome tour graduation ceremony as a public member event; date-specific presence only");
}
const itano = memberEvents.find((row) => row.id === "akb15-member-itano-dome-ceremony-2013-08-25");
if (!itano) throw new Error("Existing Itano Dome ceremony row is missing");
for (const sourceId of ["AKB15-S713","AKB15-S720"]) appendUnique(itano.source_ids, sourceId);
for (const claimId of ["AKB15-C703","AKB15-C708"]) appendUnique(itano.claim_ids, claimId);
itano.verification_status = appendText(itano.verification_status, "H124 official schedule and discography reconfirm the existing 2013-08-25 ceremony; no duplicate farewell topic added");
const maeda = discoveries.find((row) => row.id === "akb-person:6df6b6046973") || staged.find((row) => row.id === "akb-person:6df6b6046973");
if (maeda) {
  maeda.source_ids = maeda.source_ids ?? [];
  for (const sourceId of ["AKB15-S713","AKB15-S716"]) appendUnique(maeda.source_ids, sourceId);
  maeda.verification_status = appendText(maeda.verification_status, "H124 documents a 2013-07-31 alumna guest performance; not an active-member-year");
}

const h124 = {
  id:"H124",
  subject:"2013年「真夏のドームツアー」：十一場日程、票務故障、三場畢業、札幌校友回場、Team 4昇格及影像回看",
  year_range:"2013",
  claim_ids:claimRows.map((row) => row.id),
  claim_source:pack + "/claims.json",
  research_status:"Official ticket notices, a same-day outage notice, the Team 4 promotion announcement, official discographies and contemporaneous ORICON/Nikkan Sports reports establish planned routes, dated ceremony and guest events, later product contents and separately attributed attendance figures. Original player stories remain research drafts.",
  runtime_status:"gap",
  runtime_verified:false,
  acceptance_contract:"Keep the April tour announcement, June presale, lottery eligibility, outage and extension, scheduled ceremonies, completed Maeda alumna appearance, August 9 Tokyo sale status, August 24 Team 4 announcement, August 25 completion report and December video catalog as separate dated facts. Do not convert the 450,000 official forecast and 400,000 media estimate into a reconciled official count. Do not infer player application, draw, leave, travel, attendance, awareness, purchases or member reactions. Preserve the three graduation dates, reuse Itano's existing farewell topic, count Maeda as an alumna, record only one shared Team 4 topic per named member, and retain unknown membership intervals and Team 4 start date. All player branches are research-only and allow skip, delay, no purchase and return through later media.",
  evidence:[
    ...claimRows.map((row) => pack + "/claims.json#" + row.id),
    ...sourceRows.map((row) => pack + "/sources.json#" + row.id),
    ...eventRows.map((row) => pack + "/events.json#" + row.id),
    ...memberRows.map((row) => pack + "/member-events.json#" + row.id),
    reportPath
  ],
  partial_mechanism_verified:false,
  tested_engine:"growth-0.12.0",
  note:"Adds twelve sources, nine claims, nine group events and nineteen new member topic rows, enriches one existing Itano farewell row, and adds sourced date-only 2013 membership presence where verified. Maeda remains an alumna; no independent Team 4 member scenes, runtime/save/replay changes or game playability are asserted."
};
addExact(matrix.rows, h124, "history matrix");
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== "H19").length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === "gap").length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === "partial_mechanism").length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ["not_applicable_reference_study","reference_study_only"].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === "full" && row.runtime_verified === true).length;

const summary = { batch:"H124", sources_added:sourceRows.length, claims_added:claimRows.length, group_events_added:eventRows.length, member_topic_rows_added:memberRows.length, team4_shared_member_rows:team4.length, existing_member_rows_enriched:1, research_only:true };
for (const [path, value] of [
  [pack + "/sources.json", sources],
  [pack + "/claims.json", claims],
  [pack + "/events.json", events],
  [pack + "/member-events.json", memberEvents],
  [pack + "/member-discoveries.json", discoveries],
  [chronology + "/staged-members.json", staged],
  ["config/qa/history-interaction-matrix.json", matrix],
  ["output/r15-h124-apply-summary.json", summary]
]) write(path, value);
console.log(JSON.stringify(summary));

