import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const chronologyRoot = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const appendUnique = (array, values) => [...new Set([...(array ?? []), ...values])];
const addExact = (array, row, label) => {
  const old = array.find((candidate) => candidate.id === row.id);
  if (old) {
    if (JSON.stringify(old) !== JSON.stringify(row)) throw new Error(`${label} ${row.id} differs; inspect before applying`);
    return false;
  }
  array.push(row);
  return true;
};

const sources = read(`${dataRoot}/sources.json`);
const claims = read(`${dataRoot}/claims.json`);
const events = read(`${dataRoot}/events.json`);
const memberEvents = read(`${dataRoot}/member-events.json`);
const staged = read(`${chronologyRoot}/staged-members.json`);
const discoveries = read(`${dataRoot}/member-discoveries.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const oldCoverage = read(`${chronologyRoot}/member-year-coverage.json`);
const applySummaryPath = 'output/r15-h119-apply-summary.json';
const priorApplySummary = existsSync(resolve(root,applySummaryPath)) ? read(applySummaryPath) : null;
const baselineVerifiedMemberYears = priorApplySummary?.baseline_verified_member_year_records ?? oldCoverage.counts.known_verified_member_year_records;

const teamA = ['高橋みなみ','篠田麻里子','岩田華怜','伊豆田莉奈','入山杏奈','大島涼花','河西智美','川栄李奈','菊地あやか','小谷里歩','小林茉里奈','佐藤すみれ','佐藤夏希','高橋朱里','田野優花','中塚智実','仲俣汐里','仁藤萌乃','松井咲子','森川彩香','横山由依','渡辺麻友'];
const teamK = ['大島優子','秋元才加','阿部マリア','板野友美','内田眞由美','北原里英','倉持明日香','小林香菜','佐藤亜美菜','島田晴香','鈴木紫帆里','近野莉菜','中田ちさと','仲谷明香','永尾まりや','藤田奈那','前田亜美','増田有華','松井珠理奈','松原夏海','光宗薫','宮崎美穂','武藤十夢'];
const teamB = ['梅田彩佳','石田安奈','石田晴香','市川美織','岩佐美咲','大場美奈','大家志津香','柏木由紀','片山陽加','加藤玲奈','小嶋菜月','小嶋陽菜','小森美果','島崎遥香','竹内美宥','田名部生来','中村麻里子','名取稚菜','野中美郷','藤江れいな','峯岸みなみ','山内鈴蘭','渡辺美優紀'];
const allNewTeams = [...teamA, ...teamK, ...teamB];
if (teamA.length !== 22 || teamK.length !== 23 || teamB.length !== 23 || new Set(allNewTeams).size !== 68) throw new Error('H119 team roster counts are inconsistent');
const people = [...staged, ...discoveries];
const byName = new Map(people.map((person) => [person.name_ja, person]));
const person = (name) => {
  const found = byName.get(name);
  if (!found) throw new Error(`Missing source-backed canonical identity for ${name}`);
  return found;
};
for (const name of [...allNewTeams, '多田愛佳','高城亜樹','仲川遥香','鈴木まりや','宮澤佐江']) person(name);

const batchSources = [
  ['AKB15-S664','AKB48官方：2012-08-24組閣後新體制與完整隊伍名單','https://www.akb48.co.jp/news/detail.php?id=7929','2012-08-24','A_official_roster_announcement_directly_opened','直接開啟AKB48官方公告。記載東京ドーム首日公布新隊伍：Team 4不再列入新制，回到Team A/K/B三隊，官列人數22／23／23，每場由隊中16人演出；亦列升格、隊長、兼任、跨團移籍與前田敦子卒業。頁面個別姓名有轉錄／字形差異，與同期MANTAN名單對照；所有正式生效日期依後續官方公告另列。',['AKB15-C658','AKB15-C659','AKB15-C660']],
  ['AKB15-S665','MANTANWEB：東京ドーム首日新組閣的68人新隊伍及團體異動名單','https://mantan-web.jp/article/20120824dog00m200045000c.html','2012-08-24T22:34:00+09:00','B_contemporary_national_news_roster_directly_opened','直接開啟同期MANTANWEB完整報道。列出新Team A/K/B名單與分別22／23／23人，並報道Team 4被取消、總監督／隊長改任、四位海外移籍、多田愛佳轉HKT48及兼任安排。該文以名取稚菜作canonical拼寫；不將官方舊頁個別轉錄的「名取椎菜」另立為人物。',['AKB15-C658','AKB15-C659','AKB15-C660']],
  ['AKB15-S666','日刊スポーツ：渡辺麻友在東京ドーム組閣公布中的意外反應','https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20120825-1006084.html','2012-08-25T10:28:00+09:00','B_contemporary_national_newspaper_report_directly_opened','直接開啟翌日日刊スポーツ。報道渡辺麻友當時未被叫到名字，主動詢問後才得知調往Team A，記者描述她對宣布感到意外；只作一位成員的同期媒體場面，不推為全體反應。',['AKB15-C661']],
  ['AKB15-S667','MANTANWEB：高城亜樹、宮澤佐江、仲川遥香於組閣翌日公開說明','https://mantan-web.jp/article/20120825dog00m200010000c.html','2012-08-25T14:15:00+09:00','B_contemporary_member_statement_report_directly_opened','直接開啟MANTANWEB 2012-08-25報道。文章引用三名被宣布移籍成員在Google+或個人網誌的公開說明，呈現各自對JKT48／SNH48挑戰的說法；不把三人的公開文字推廣成所有移籍成員相同動機，也不推定實際出發／到任日。',['AKB15-C660','AKB15-C662']],
  ['AKB15-S668','AKB48官方：新Team K/A/B「ウェイティング公演」初日日期及名單','https://www.akb48.co.jp/news/detailpage/8557','2012-10-21','A_official_theater_schedule_and_starting_lineups_directly_opened','直接開啟10月21日官方劇場公告。預告Team K 11月1日、Team A 11月2日、Team B 11月3日各自18:30初日，並逐名公布每隊16人starting lineup。它是公告與名單，不單獨證明每場最終如期演出或每位成員出席。',['AKB15-C663','AKB15-C665','AKB15-C666']],
  ['AKB15-S669','AKB48官方：新Team A/K/B於11月1日生效及隊伍稱呼','https://www.akb48.co.jp/news/detail.php?id=8861','2012-11-19','A_official_effective_date_and_team_name_notice_directly_opened','直接開啟11月19日官方公告，明確回述新隊伍體制自11月1日起施行，並按新隊長稱為篠田Team A、大島Team K、梅田Team B；不將8月24日宣布日當作已生效日。',['AKB15-C664']],
  ['AKB15-S670','日刊スポーツ：新Team K於11月1日完成初日ウェイティング公演','https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20121101-1041080.html','2012-11-01T23:00:00+09:00','B_contemporary_national_newspaper_completed_stage_report_directly_opened','直接開啟11月1日日刊スポーツ報道。確認新Team K在秋葉原AKB48劇場舉行初日；新公演尚未完成期間先以成員選曲的「ウェイティング公演」呈現，包含Team 4「走れ！ペンギン」與SKE48／NMB48歌曲。記錄秋元才加勉勵新隊長大島優子及大島落淚，僅屬報道中的現場時刻。',['AKB15-C665']],
  ['AKB15-S671','AKB48官方：新生Team Kウェイティング公演11月1日實況回顧','https://www.akb48.co.jp/news/detail.php?id=8704','2012-11-03','A_official_post_event_theater_report_directly_opened','直接開啟官方11月3日相片報告，明確回述前一日11月1日演出。列出混合歷代AKB、SKE48、NMB48及SDN48歌曲的曲目片段，並稱劇場限250人入場；該容量不是抽選率或實際入場數。此報告提供Team K實際演出與新舊歌回望路徑。',['AKB15-C665']],
  ['AKB15-S672','ORICON：Team A於11月2日完成新體制下初日公演','https://www.oricon.co.jp/news/2018373/full/','2012-11-03T00:30:00+09:00','B_contemporary_entertainment_news_completed_stage_report_directly_opened','直接開啟ORICON 11月3日凌晨報道，確認Team A於11月2日在AKB48劇場完成初日ウェイティング公演；列出16名演出者、18首曲目及成員公開回應。高橋みなみ的「100點」是她對初日的自評，不代表玩家必須認同或每位觀眾一致評價。',['AKB15-C666']],
];

const batchClaims = [
  { id:'AKB15-C658', claim:'2012-08-24東京ドーム首日公布的AKB48新制取消Team 4、恢復Team A/K/B三隊；官方與同期完整名單列22／23／23人，並說每場由隊中16人站上舞台。這是新規劃及名冊，不等於每名成員都在所有演出上場。', source_ids:['AKB15-S664','AKB15-S665'], event_date:'2012-08-24', known_since:'2012-08-24', date_precision:'Official announcement and same-day full roster were published during the first Tokyo Dome show.', verification_status:'official announcement directly opened and contemporary roster independently cross-checked; one legacy page name typo is kept as a source variant, not a new identity', scope:'Treat Team 4’s removal, A/K/B headcounts and 16-person stage capacity as organizational facts. Do not infer every former Team 4 member’s feelings or exact old-team tenure from this notice.' },
  { id:'AKB15-C659', claim:'新組閣委任高橋みなみ為AKB48グループ總監督，篠田麻里子、大島優子、梅田彩佳分別成為A/K/B隊長；官方及同期名單亦記多名升格與兼任。隊長稱謂、兼任和正式所屬是不同身分欄位，不把跨團成員算成AKB數字期別的新成員。', source_ids:['AKB15-S664','AKB15-S665'], event_date:'2012-08-24', known_since:'2012-08-24', date_precision:'Appointments and assignments were announced on August 24; team system effective date is documented separately.', verification_status:'official roster announcement and same-day report agree on leadership appointments and team structure', scope:'A player may follow a changed favorite, keep watching former teammates, or ignore the news. Do not require loyalty to a team label.' },
  { id:'AKB15-C660', claim:'官方與同期名單宣布多田愛佳轉HKT48、仲川遥香與高城亜樹赴JKT48、鈴木まりや與宮澤佐江赴SNH48，亦列北原里英、松井珠理奈、石田安奈等AKB兼任安排。這些是8月24日宣布的目的地，不足以確定每人的實際出發、到任、語言學習或首次當地演出日期。', source_ids:['AKB15-S664','AKB15-S665','AKB15-S667'], event_date:'2012-08-24', known_since:'2012-08-24', date_precision:'Destination assignments were announced August 24; later effective or first activity dates are not supplied by these notices.', verification_status:'official roster and same-day media report destinations; MANTAN separately reported three members’ next-day explanations', scope:'Use as a cross-region follow-up opportunity with language, time-zone and access conditions left to the player’s life state. Do not treat announced destination as completed relocation.' },
  { id:'AKB15-C661', claim:'日刊スポーツ翌日報道渡辺麻友當晚未被叫到名字，主動向劇場支配人詢問後才獲告知將調至Team A。這是該場一個有具名報道的即時片段，不等同她或所有粉絲對整次組閣的完整反應。', source_ids:['AKB15-S666'], event_date:'2012-08-24', known_since:'2012-08-25', date_precision:'The newspaper report is dated August 25 and describes a moment during the previous night’s show.', verification_status:'single contemporary newspaper account directly opened; attributed stage moment retained as one sourced scene', scope:'A fan might catch the stage exchange, read it the next day, hear only that Mayu moved, or never encounter it.' },
  { id:'AKB15-C662', claim:'MANTANWEB於2012-08-25轉述高城亜樹、宮澤佐江、仲川遥香分別在Google+或網誌公開說明移籍；三人談及自身挑戰與不安的措辭各自不同。這些公開自述不可推廣為多田愛佳、鈴木まりや或所有移籍成員同一心情，也不能替代實際生效／出發日期證據。', source_ids:['AKB15-S667'], event_date:'2012-08-25', known_since:'2012-08-25', date_precision:'Contemporary report published on August 25 and quotes three named public posts.', verification_status:'public statements attributed by a same-day report; no further private intent inferred', scope:'Keep each quoted public perspective distinct; player can follow only one destination, stay with AKB theater news, or wait for later coverage.' },
  { id:'AKB15-C663', claim:'AKB48官方於2012-10-21公告Team K、A、B的ウェイティング公演初日分別排在11月1、2、3日，逐隊列出16名starting lineup。這是預定演出表；後續來源只確認本批所引用的K與A初日完成，Team B名單在此仍是官方排程證據。', source_ids:['AKB15-S668'], event_date:'2012-10-21', known_since:'2012-10-21', date_precision:'Official notice dated October 21 sets the November 1–3 schedule and named starting lineups.', verification_status:'official schedule and announced lineups directly opened; scheduled-vs-completed distinction preserved', scope:'Do not treat a member scheduled for November 3 as confirmed stage attendance without a completed-event source.' },
  { id:'AKB15-C664', claim:'AKB48官方11月19日公告回述新Team A/K/B體制已於11月1日施行，並採篠田Team A、大島Team K、梅田Team B稱呼。8月24日是公布日，11月1日才是該頁確認的生效日。', source_ids:['AKB15-S669'], event_date:'2012-11-01', known_since:'2012-11-19', date_precision:'A November 19 official notice retrospectively identifies November 1 as the effective date.', verification_status:'official notice directly opened; announcement and effective dates separated', scope:'The official date supports a dated team-affiliation slice only; it does not establish continuous membership before or after that day.' },
  { id:'AKB15-C665', claim:'新Team K於2012-11-01在AKB48劇場完成初日ウェイティング公演。官方11月3日回顧及日刊スポーツ記錄以既有48集團歌曲暫代新隊原創公演，曲目包括前Team 4的「走れ！ペンギン」及姊妹團歌曲；媒體記錄前隊長秋元才加向新隊長大島優子致意、其後大島落淚。官方文章稱劇場僅限250人入場，並非當日實際到場或抽選數。', source_ids:['AKB15-S670','AKB15-S671'], event_date:'2012-11-01', known_since:'2012-11-01', date_precision:'Same-day national report and the official November 3 recap both confirm the completed November 1 opening.', verification_status:'completed event, reported setlist elements and attributed public stage moment corroborated across contemporary press and official recap', scope:'Use the mixed-song waiting stage and old Team 4 callback as optional group memory; do not assign a shared emotional reaction to all audience members.' },
  { id:'AKB15-C666', claim:'新Team A於2012-11-02在AKB48劇場完成初日ウェイティング公演，ORICON於翌日逐名列16位出演者，記總計18首、包含不同年代單曲，並轉述篠田麻里子對首次隊長任務的感想及高橋みなみ對初日的自評。這些是具名演出和個人公開說法，不是所有舊Team A或新隊員都已上台。', source_ids:['AKB15-S668','AKB15-S672'], event_date:'2012-11-02', known_since:'2012-11-03', date_precision:'The official schedule names the starters; ORICON’s November 3 report confirms the completed November 2 show.', verification_status:'scheduled lineup corroborated against contemporary completed-event report; attributed remarks kept separate', scope:'A fan can compare the new lineup with the old Team A, focus on one returned song, or catch the news later; no universal ranking is assumed.' },
];

for (const [id,title,url,published_at,source_level,observed_via,claimIds] of batchSources) {
  const source = { id,title,url,published_at,publication_date_status:'The displayed publication/event date is retained with the source-specific precision and schedule/completion distinction.',retrieved_at:'2026-10-27',source_level,observed_via,content_sensitivity:'Public historical organization, performance or attributed public statement; no private motive or player access inferred.',claims:claimIds };
  addExact(sources,source,'source');
}
for (const row of batchClaims) addExact(claims,row,'claim');

const announceId='akb-2012-tokyo-dome-team-shuffle-announcement-and-rosters';
const movesId='akb-2012-tokyo-dome-domestic-and-overseas-transfer-assignments';
const mayuId='akb-2012-tokyo-dome-watanabe-mayu-announcement-moment';
const commentsId='akb-2012-shuffle-member-public-explanations';
const effectiveId='akb-2012-new-team-system-effective-date';
const scheduleId='akb-2012-waiting-stage-openings-schedule';
const kStartId='akb-2012-team-k-waiting-opening';
const aStartId='akb-2012-team-a-waiting-opening';
const bScheduleId='akb-2012-team-b-waiting-opening-scheduled';
const allAnnouncedMoves=['多田愛佳','高城亜樹','仲川遥香','鈴木まりや','宮澤佐江'];
const concurrentMembers=['小谷里歩','横山由依','北原里英','松井珠理奈','石田安奈','渡辺美優紀'];
const mayu=person('渡辺麻友');
const commentMembers=['高城亜樹','宮澤佐江','仲川遥香'].map(person);
const kStarters=['秋元才加','阿部マリア','板野友美','大島優子','北原里英','倉持明日香','島田晴香','鈴木紫帆里','中田ちさと','仲谷明香','永尾まりや','藤田奈那','前田亜美','増田有華','松井珠理奈','武藤十夢'].map(person);
const aStarters=['入山杏奈','岩田華怜','大島涼花','河西智美','川栄李奈','菊地あやか','小谷里歩','佐藤すみれ','篠田麻里子','高橋朱里','高橋みなみ','田野優花','仁藤萌乃','松井咲子','横山由依','渡辺麻友'].map(person);
const bStarters=['石田安奈','石田晴香','市川美織','岩佐美咲','梅田彩佳','大場美奈','柏木由紀','片山陽加','加藤玲奈','小嶋陽菜','島崎遥香','竹内美宥','藤江れいな','峯岸みなみ','山内鈴蘭','渡辺美優紀'].map(person);
const getPeople=(names)=>names.map(person);
const groupEvent=({id,names=[],date,known,kind,sourceIds,claimIds,relation,verified,attendance='Not established by this source set.',scope,related=[]})=>{
  const linked=getPeople(names);
  return {id,generation:null,group_relation:relation,member_ids:linked.map(row=>row.id),member_names_ja:linked.map(row=>row.name_ja),event_date:date,known_since:known,kind,source_ids:sourceIds,claim_ids:claimIds,verification_status:verified,actual_attendance:attendance,playability:'research_only; historical facts and player encounters are not connected to runtime, save state or replay',scope_note:scope,related_event_ids:related};
};
const batchEvents=[
  groupEvent({id:announceId,names:allNewTeams,date:'2012-08-24',known:'2012-08-24',kind:'team4_removed_and_AKB_three_team_roster_announced',sourceIds:['AKB15-S664','AKB15-S665'],claimIds:['AKB15-C658','AKB15-C659'],relation:'AKB48 organization-wide Tokyo Dome team reorganization announcement',verified:'The official roster and same-day MANTAN report identify three new teams, their 22/23/23 sizes and the ending of Team 4 in the announced structure. One official-page spelling variant for 名取稚菜 is not promoted to a separate person.',attendance:'The new organization was announced during the Tokyo Dome concert; exact announcement-specific audience is not separated from the concert.',scope:'Announcement date is August 24; the new lineup effective date is recorded as November 1 by a later official notice. Each listed member receives one shared organization topic, not a fabricated personal scene.',related:['akb-2012-tokyo-dome-three-day-milestone']}),
  groupEvent({id:movesId,names:[...allAnnouncedMoves,...concurrentMembers],date:'2012-08-24',known:'2012-08-24',kind:'announced_domestic_sister_group_and_overseas_assignments',sourceIds:['AKB15-S664','AKB15-S665'],claimIds:['AKB15-C659','AKB15-C660'],relation:'AKB48 and sister-group team affiliations; JKT48, SNH48 and HKT48 destinations announced',verified:'Official announcement and same-day roster report list five transfer destinations and six concurrent AKB affiliations. No travel or first performance date inferred.',scope:'A player may follow one route, several groups, or none; local time, language, job and access shape later contact but are not predetermined.'}),
  groupEvent({id:mayuId,names:['渡辺麻友'],date:'2012-08-24',known:'2012-08-25',kind:'one_member_surprised_during_team_assignment_announcement',sourceIds:['AKB15-S666'],claimIds:['AKB15-C661'],relation:'Named member moment within the Tokyo Dome team shuffle',verified:'One next-day newspaper account describes Watanabe Mayu asking about her assignment and reacting with surprise. It does not represent all members or fans.',scope:'Keep this as one reported moment; players may encounter it live, in the next-day paper, later, or not at all.',related:[announceId]}),
  groupEvent({id:commentsId,names:['高城亜樹','宮澤佐江','仲川遥香'],date:'2012-08-25',known:'2012-08-25',kind:'three_members_publicly_explain_announced_moves',sourceIds:['AKB15-S667'],claimIds:['AKB15-C662'],relation:'JKT48 and SNH48 transfer announcements with three separately attributed public statements',verified:'MANTAN attributes three distinct public posts to named members. No unquoted members’ motives or complete destination timelines are inferred.',scope:'This gives each named member one source-shared public-statement topic. It is not an exhaustive statement record for all transferees.',related:[movesId]}),
  groupEvent({id:effectiveId,names:allNewTeams,date:'2012-11-01',known:'2012-11-19',kind:'new_AKB_team_structure_effective_and_named_by_captains',sourceIds:['AKB15-S664','AKB15-S665','AKB15-S669'],claimIds:['AKB15-C658','AKB15-C664'],relation:'Effective Team A, Team K and Team B affiliation date after August announcement',verified:'Official November 19 notice retrospectively states the new structure took effect November 1 and names the teams by their captains. The August roster is cross-checked against same-day media.',scope:'This date supports a one-day new-team affiliation slice for listed members, not a full continuous membership interval.',related:[announceId]}),
  groupEvent({id:scheduleId,names:[...kStarters,...aStarters,...bStarters].map(row=>row.name_ja),date:'2012-10-21/2012-11-03',known:'2012-10-21',kind:'three_waiting_stage_openings_and_named_starting_lineups_announced',sourceIds:['AKB15-S668'],claimIds:['AKB15-C663'],relation:'New A/K/B team theater opening schedule and starting members',verified:'Official notice names dates and 16 starters for each planned first performance. K and A completion are documented separately; the B list remains scheduled-only in this batch.',scope:'Do not infer ticket result, attendance or completed appearance from an advance schedule.',related:[effectiveId]}),
  groupEvent({id:kStartId,names:kStarters.map(row=>row.name_ja),date:'2012-11-01',known:'2012-11-01',kind:'completed_team_k_waiting_stage_opening',sourceIds:['AKB15-S668','AKB15-S670','AKB15-S671'],claimIds:['AKB15-C663','AKB15-C665'],relation:'New Team K opening performance at AKB48 Theater',verified:'The announced 16-member starter list is linked to same-day reporting and the official November 3 completed-show recap. Setlist and stage moments are bounded to those reports.',attendance:'The official recap says the theater is limited to 250 seats; actual attendance, draw rate, cost and this player’s access are unknown.',scope:'Old and sister-group songs are a shared group topic; no audience-wide nostalgia or successful ticket application inferred.',related:[scheduleId,effectiveId]}),
  groupEvent({id:aStartId,names:aStarters.map(row=>row.name_ja),date:'2012-11-02',known:'2012-11-03',kind:'completed_team_a_waiting_stage_opening',sourceIds:['AKB15-S668','AKB15-S672'],claimIds:['AKB15-C663','AKB15-C666'],relation:'New Team A opening performance at AKB48 Theater',verified:'The official advance lineup is corroborated by ORICON’s next-day completed-event report naming all 16 performers and describing 18 songs.',scope:'Treat Takahashi’s rating and Shinoda’s comments as attributed remarks, not an objective rating or unanimous fan verdict.',related:[scheduleId,effectiveId]}),
  groupEvent({id:bScheduleId,names:bStarters.map(row=>row.name_ja),date:'2012-11-03',known:'2012-10-21',kind:'team_b_waiting_stage_opening_officially_scheduled_only',sourceIds:['AKB15-S668'],claimIds:['AKB15-C663'],relation:'New Team B opening performance schedule',verified:'The official October schedule names this 16-member starting lineup and planned date. Completion is not independently corroborated by the sources in this batch.',scope:'Keep these 16 member topics as scheduled-only and do not count them as completed performance evidence until a suitable report is added.',related:[scheduleId,effectiveId]}),
];
for(const row of batchEvents) addExact(events,row,'group event');

function recordDatePresence(personRecord,date,sourceIds,description){
  const year=Number(date.slice(0,4));
  personRecord.membership_years_verified=[...new Set([...(personRecord.membership_years_verified??[]),year])].sort((a,b)=>a-b);
  personRecord.source_ids=appendUnique(personRecord.source_ids,sourceIds);
  personRecord.membership_intervals_verified??=[];
  const duplicate=personRecord.membership_intervals_verified.some(row=>row.activity_presence_at===date&&sourceIds.some(id=>row.source_ids?.includes(id)));
  const interval={valid_from:null,valid_to:null,activity_presence_at:date,interval_type:description,source_ids:sourceIds,verification_status:'verified_source_named_team_assignment_or_completed_public_activity_on_one_date_only; no continuous interval inferred',scope:'This date documents the named organization or completed public stage presence only; it does not establish a formal accession date or continuous membership.'};
  if(!duplicate)personRecord.membership_intervals_verified.push(interval);
  if(personRecord.cohort_memberships?.length===1){
    const path=personRecord.cohort_memberships[0];
    path.membership_years_verified=[...new Set([...(path.membership_years_verified??[]),year])].sort((a,b)=>a-b);
    path.source_ids=appendUnique(path.source_ids,sourceIds);
    path.membership_intervals_verified??=[];
    if(!path.membership_intervals_verified.some(row=>row.activity_presence_at===date&&sourceIds.some(id=>row.source_ids?.includes(id))))path.membership_intervals_verified.push({...interval});
  }
  const note=`H119 verifies ${date} public team assignment/activity from ${sourceIds.join(', ')}`;
  if(!(personRecord.verification_status??'').includes(note))personRecord.verification_status=`${personRecord.verification_status??'source-backed identity record'}; ${note}; no continuous interval inferred`;
}
for(const name of allNewTeams)recordDatePresence(person(name),'2012-11-01',['AKB15-S664','AKB15-S665','AKB15-S669'],'officially announced Team A/K/B affiliation effective on 2012-11-01; date-specific team assignment only');
for(const name of allAnnouncedMoves)recordDatePresence(person(name),'2012-08-24',['AKB15-S664','AKB15-S665'],'named in the public 2012-08-24 transfer announcement; announcement presence only, destination effective date not inferred');
for(const member of commentMembers)recordDatePresence(member,'2012-08-25',['AKB15-S667'],'named public post about an announced transfer reported on 2012-08-25');
recordDatePresence(mayu,'2012-08-24',['AKB15-S666'],'named team assignment announcement moment reported contemporaneously');
for(const member of kStarters)recordDatePresence(member,'2012-11-01',['AKB15-S670','AKB15-S671'],'named completed Team K Waiting-stage opening performance');
for(const member of aStarters)recordDatePresence(member,'2012-11-02',['AKB15-S672'],'named completed Team A Waiting-stage opening performance');

const memberRows=[];
function addMemberTopic(personRecord,eventId,date,sourceIds,claimIds,topicGroup,role,note,{counted=true,knownSince=null}={}){
  const event=events.find(row=>row.id===eventId);
  const cohort=personRecord.cohort??personRecord.cohort_labels?.[0]??'unknown';
  const num=Number(String(cohort).match(/\d+(?:\.\d+)?/)?.[0]??0);
  const id=`akb15-member-h119-${topicGroup}-${personRecord.id.split(':').at(-1)}`;
  const row={id,generation:num,cohort,member_id:personRecord.id,member_name_ja:personRecord.name_ja,event_date:date,announcement_date:event?.known_since??date,known_since:knownSince??event?.known_since??date,kind:event?.kind??'verified_public_team_reorganization_topic',topic_group:topicGroup,related_event_id:eventId,related_event_ids:[eventId,...(event?.related_event_ids??[])],source_ids:sourceIds,claim_ids:claimIds,verification_status:counted?'verified_source_named_shared_team_or_public_statement_topic; no private reaction or continuous interval inferred':'officially_announced_future_starting_lineup; event completion is not independently verified; not counted as completed member-year activity',content_sensitivity:'public_career_and_group_activity; no private motive or player relationship inferred',member_year_counted:counted,research_target_tier:(personRecord.research_priority_groups??[]).includes('historical_kami8')?'historical_kami8_8_topics':num>=1&&num<=7?'generation_1_to_7_5_topics':'other_generations_2_topics',participation_role:role,playability:'research_only; this source-supported historical topic is not an implemented player encounter',date_precision:counted?'Dated public announcement, official affiliation effective date or completed stage is supported by the listed source(s).':'The source confirms a scheduled starter designation only; completed presence is not inferred.',scope_note:note};
  addExact(memberEvents,row,'member event');
  memberRows.push(row);
}
for(const name of allNewTeams){const row=person(name);const target=name==='名取稚菜'?'the new Team B (MANTAN corroborates the canonical spelling; the official legacy page contains a variant)':'the newly announced Team A, K or B as listed in the dated roster';addMemberTopic(row,effectiveId,'2012-11-01',['AKB15-S664','AKB15-S665','AKB15-S669'],['AKB15-C658','AKB15-C664'],'akb_2012_team_shuffle_effective_membership_shared_topic',`officially listed for ${target}; 2012-11-01 effective team affiliation`, 'One shared roster/affiliation topic only. Do not infer earlier continuous team tenure, stage attendance on this date, or a member’s private reaction.');}
for(const name of allAnnouncedMoves){const row=person(name);addMemberTopic(row,movesId,'2012-08-24',['AKB15-S664','AKB15-S665'],['AKB15-C660'],'akb_2012_shuffle_announced_destination_shared_topic',`publicly named in the announcement of a move to ${name==='多田愛佳'?'HKT48':name==='高城亜樹'||name==='仲川遥香'?'JKT48':'SNH48'}`,'This records the announced destination only. Do not infer travel, arrival, first performance, or an identical motivation.');}
for(const row of commentMembers)addMemberTopic(row,commentsId,'2012-08-25',['AKB15-S667'],['AKB15-C662'],'akb_2012_shuffle_member_public_statement_topic','one of three named members whose public post about the move was reported next day','Attribute the explanation to this member and the report; do not apply her wording to other members or infer private facts.');
addMemberTopic(mayu,mayuId,'2012-08-24',['AKB15-S666'],['AKB15-C661'],'akb_2012_shuffle_watanabe_mayu_stage_announcement_moment','one newspaper-reported reaction to learning her new team assignment','This is a single sourced scene and a media description, not a personality label or shared audience response.');
for(const member of kStarters)addMemberTopic(member,kStartId,'2012-11-01',['AKB15-S668','AKB15-S670','AKB15-S671'],['AKB15-C663','AKB15-C665'],'akb_2012_team_k_waiting_opening_shared_performance_topic','named in official starting lineup and linked to the completed 2012-11-01 Team K opening','One shared completed stage topic. Avoid attributing every setlist moment to every performer; the official 250-seat limit does not establish this player’s access.');
for(const member of aStarters)addMemberTopic(member,aStartId,'2012-11-02',['AKB15-S668','AKB15-S672'],['AKB15-C663','AKB15-C666'],'akb_2012_team_a_waiting_opening_shared_performance_topic','named among the 16 performers at the completed 2012-11-02 Team A opening','One shared completed stage topic. Keep leadership remarks attributed and do not infer an individual song-unit appearance unless separately sourced.');
for(const member of bStarters)addMemberTopic(member,bScheduleId,'2012-11-03',['AKB15-S668'],['AKB15-C663'],'akb_2012_team_b_waiting_opening_scheduled_candidate','named on the official advance starting lineup for the planned Team B opening','Scheduled-only candidate, not a completed performance fact; do not count toward annual topic targets or infer attendance until a completed-event source is added.',{counted:false});

const row={id:'H119',subject:'2012東京ドーム組閣：Team 4終止與A/K/B再編、海外移籍、11月新體制及ウェイティング公演',year_range:'2012',claim_ids:batchClaims.map(claim=>claim.id),claim_source:`${dataRoot}/claims.json`,research_status:'Official August 24 roster announcement and same-day MANTAN roster report document the planned Team 4 removal, 22/23/23 Team A/K/B and named transfers. A dated official notice separates the November 1 effective date from announcement day. October schedule lists three 16-person starting lineups; Nikkansports and official material confirm Team K and ORICON confirms Team A, while Team B’s November 3 lineup remains scheduled-only in this batch. Three transfer comments and one Watanabe Mayu moment are individual sourced scenes, not group-wide fan reactions.',runtime_status:'gap',runtime_verified:false,acceptance_contract:'Separate August 24 announcement, August 25 member statements, November 1 effective team date, October 21 advance schedule and the completed November 1/2 first performances. Keep Team 4’s removal and team headcounts at organization level; retain all 68 official Team A/K/B affiliation rows through the unified member identity table. Store the five announced outbound moves and six concurrent affiliations without inventing travel or destination start dates. Count only source-named shared topics; do not generalize individual responses. Team B starting list remains scheduled-only and uncounted pending a completed-event source. All content is research-only; runtime/save/replay remain unchanged.',evidence:[...batchSources.map(([id])=>`${dataRoot}/sources.json#${id}`),...batchClaims.map(claim=>`${dataRoot}/claims.json#${claim.id}`),...batchEvents.map(event=>`${dataRoot}/events.json#${event.id}`),...memberRows.map(member=>`${dataRoot}/member-events.json#${member.id}`),'data/research/2026-10-25-member-chronology/staged-members.json','docs/research/akb-2012-team-shuffle-h119.md'],partial_mechanism_verified:false,tested_engine:'growth-0.12.0',note:`Adds ${batchSources.length} sources, ${batchClaims.length} claims, ${batchEvents.length} group events and ${memberRows.length} shared/scheduled member topic candidates. All 68 named A/K/B assignments receive a November 1 date-specific affiliation slice; the five announced outbound moves retain announcement-only dates. Team K and A first stages are sourced as completed; 16 Team B starters remain scheduled-only and uncounted. No runtime, save or replay change.`};
addExact(matrix.rows,row,'history matrix row');
matrix.date='2026-10-27';
matrix.counts.rows=matrix.rows.length;
matrix.counts.checks=matrix.rows.filter(candidate=>candidate.id!=='H19').length;
matrix.counts.fully_verified_contracts=matrix.rows.filter(candidate=>candidate.runtime_status==='full'&&candidate.runtime_verified===true).length;
matrix.counts.partial_mechanism=matrix.rows.filter(candidate=>candidate.runtime_status==='partial_mechanism').length;
matrix.counts.gap=matrix.rows.filter(candidate=>candidate.runtime_status==='gap').length;
matrix.counts.reference_study_only=matrix.rows.filter(candidate=>['not_applicable_reference_study','reference_study_only'].includes(candidate.runtime_status)).length;

const reportPath=resolve(root,'docs/research/akb-2012-team-shuffle-h119.md');
const report=[
  '# 2012：東京ドーム組閣與新Team Waiting公演','',
  '更新：2026-10-27。H119研究批次。把宣布、正式生效、排定初日和已由來源確認完成的初日分開；所有玩家遭遇仍為research-only，未接runtime／存檔／replay。','',
  '## 從東京ドーム宣布到秋葉原劇場換班','',
  '- **宣布當日，先有隊伍被撤掉**：2012-08-24東京ドーム演出安可時，AKB48公告新制取消Team 4、回到Team A/K/B三隊，官列22、23、23人，每場由隊中16人上台。這是公布名單，不是每位成員固定出演每場；三隊人數超過16，會讓成員輪替和觀眾抽到誰成為日常話題。',
  '- **換隊、兼任、移籍是不同路線**：公告把隊長、研究生昇格、Team 4成員分配、AKB與姊妹團兼任、跨團移籍分開列。多田愛佳被宣布轉至HKT48；仲川遥香、高城亜樹至JKT48；鈴木まりや、宮澤佐江至SNH48。8月24日是公布日，這組來源沒有證明每個人的實際旅行、到任或首演日期。',
  '- **同一個宣布，個人片段不一樣**：日刊スポーツ翌日報道渡辺麻友起初沒有聽到名字，詢問後才得知自己被安排到Team A。這是一篇報道記錄的一位成員片段，不能變成所有成員都意外、或所有粉絲都不滿的結論。',
  '- **移籍成員翌日各自解釋**：MANTANWEB轉述高城亜樹、宮澤佐江、仲川遥香各自的公開貼文。她們談到挑戰、自己的選擇與不安時用詞不同；這些是具名公開說法，不可代替其他成員的理由，也不等於實際抵達海外的日期。',
  '- **公布和生效相隔兩個多月**：官方11月19日公告回述新體制自11月1日起施行，並按隊長稱篠田Team A、大島Team K、梅田Team B。遊戲時間可以在8月先收到名單，秋天等待生效；離隊、兼任、升格、實際team assignment都要有自己的日期精度。官方舊頁一處把名取稚菜寫作「名取椎菜」，同日MANTAN名單以「名取稚菜」作對照；沿用既有canonical身份，不另造人物。',
  '- **11月劇場初日不是同一場演出**：官方10月21日先排Team K、A、B三晚初日與各16名starting lineup。Team K於11月1日已由同期報道及官方11月3日回顧確認完成；Team A於11月2日完成，ORICON次日列出演出名單及18首曲目。新隊原創公演未準備好前，K以既有48集團歌曲組成「ウェイティング公演」，包括前Team 4的「走れ！ペンギン」與SKE48、NMB48歌曲。這可讓老Team 4觀眾辨認一首舊歌，也讓新飯從歌曲去找隊伍歷史；不預設玩家有入場、喜歡或懷念。',
  '- **Team B初日先留在排程狀態**：官方排期列11月3日與16名名單，但本批未找到足以核實完成演出的來源，故成員事件列保持scheduled-only、不計年度已發生題材。日後有合適報道再升格，不把行程表直接當演出實績。',
  '',
  '## 可寫成的玩家遭遇與回響（尚未實裝）','',
  '- 在東京長大的學生可能在晚間電視或翌日報紙得知自己推被分到新隊；地方粉絲可能幾日後從雜誌、論壇或朋友轉述才看到完整名單。海外玩家未必能跟上同時區新聞，也可以只追JKT或SNH去向。這些是依公開日期和媒體路徑創作的可能情境，不是實際人口統計。',
  '- 玩家可以先選「追完整名單」、「只查推的新Team」、「等待生效後看公演」、「把預算留給工作與生活」或略過。到11月初，工作班表與劇場抽選決定是否追K、A或B；沒有看初日仍可在之後認識新隊。',
  '- Team 4被撤出新制，可以透過一位曾追Team 4公演的虛構玩家，寫成歌單忽然換隊、原有應援習慣要重整；團體事實與這名玩家的失落分開，不把失落寫成全體粉絲共識。',
  '- 跨團移籍可以開出長距離追星、翻譯、海外時間差、旅行成本、只看本地AKB劇場或日後回看等分支。沒有任何一種選擇是對成員比較忠誠，也不以花費、機票、熬夜作成功條件。',
  '',
  '## 名冊與來源界線','',
  `H119新增${batchSources.length}個來源、${batchClaims.length}項主張、${batchEvents.length}個團體事件及${memberRows.length}筆成員題材候選：68名新Team A/K/B成員共享一項2012-11-01生效名冊題材，5名被宣布外移者各一項公布題材，3名成員各有一項翌日公開說法，渡辺麻友有一項同期報道片段；48名初日名單再分別連到K/A已確認演出與B scheduled-only排期。成員年度來源表記錄team affiliation或已完成活動的單日切片，不推定完整任期。`,
  '',
  '未知包括各場ticket抽選率、實際觀眾名單與個人可及性、海外移籍的每位成員首個當地活動日、Team B初日完成報道在本批來源範圍內缺漏、個別成員未被具名的反應，以及玩家是否收看。研究稿不代表遊戲已接入或實玩。','',
  '## 來源','',
  '- [AKB48官方8月24日新制及隊伍名單](https://www.akb48.co.jp/news/detail.php?id=7929)',
  '- [MANTANWEB：新組閣完整名單與公布現場](https://mantan-web.jp/article/20120824dog00m200045000c.html)',
  '- [日刊スポーツ：渡辺麻友得知Team A安排的片段](https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20120825-1006084.html)',
  '- [MANTANWEB：三名移籍成員翌日公開說法](https://mantan-web.jp/article/20120825dog00m200010000c.html)',
  '- [AKB48官方初日排程與各16名名單](https://www.akb48.co.jp/news/detailpage/8557)',
  '- [AKB48官方：新體制11月1日生效與隊名](https://www.akb48.co.jp/news/detail.php?id=8861)',
  '- [日刊スポーツ：Team K初日](https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20121101-1041080.html)',
  '- [AKB48官方：新Team K公演回顧](https://www.akb48.co.jp/news/detail.php?id=8704)',
  '- [ORICON：Team A初日公演](https://www.oricon.co.jp/news/2018373/full/)',
].join('\n')+'\n';
if(existsSync(reportPath)){if(readFileSync(reportPath,'utf8')!==report)throw new Error('H119 report exists with different contents; inspect before changing');}else writeFileSync(reportPath,report,'utf8');

for(const [path,value] of [[`${dataRoot}/sources.json`,sources],[`${dataRoot}/claims.json`,claims],[`${dataRoot}/events.json`,events],[`${dataRoot}/member-events.json`,memberEvents],[`${dataRoot}/member-discoveries.json`,discoveries],['data/research/2026-10-25-member-chronology/staged-members.json',staged],['config/qa/history-interaction-matrix.json',matrix]])write(path,value);
write(applySummaryPath,{batch:'H119',sources_added:batchSources.length,claims_added:batchClaims.length,group_events_added:batchEvents.length,member_topic_rows_added:memberRows.length,team_affiliation_presence_rows_added:68,completed_stage_presence_rows_added:kStarters.length+aStarters.length,scheduled_only_team_b_rows:bStarters.length,baseline_verified_member_year_records:baselineVerifiedMemberYears,new_member_years_added:null,new_member_year_names:[]});
console.log(JSON.stringify({batch:'H119',sources_added:batchSources.length,claims_added:batchClaims.length,group_events_added:batchEvents.length,member_topic_rows_added:memberRows.length,team_affiliation_members:allNewTeams.length,team_starters:{K:kStarters.length,A:aStarters.length,B_scheduled_only:bStarters.length},baseline_verified_member_year_records:baselineVerifiedMemberYears,new_member_years_added:'computed after coverage rebuild'}));
