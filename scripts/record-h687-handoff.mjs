import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const p=(...parts)=>path.join(root,...parts);
const stamp='2026-11-22';
const read=file=>fs.readFileSync(p(file),'utf8');
const write=(file,value)=>fs.writeFileSync(p(file),value,'utf8');
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(p(file))).digest('hex');
const packageJson=JSON.parse(read('package.json'));
const engine=read('src/sim/engine.ts');
if(packageJson.version!=='0.38.0'||!engine.includes("export const ENGINE_VERSION = 'growth-0.38.0'"))throw new Error('Expected active growth/package 0.38 before recording H687.');
for(const file of ['src/sim/engine-v37.ts','src/sim/akb-life-v37.ts','src/world/akb-moments-v28.ts','src/world/akb-members-v27.ts','docs/research/akb-2007-women-only-theater-runtime-slice-h687.md','docs/qa/h687-women-only-theater-encounter.md'])if(!fs.existsSync(p(file)))throw new Error(`H687 prerequisite missing: ${file}`);
const backup='output/r15/backups/H687-2026-11-22-prewrite';
const backupManifest=JSON.parse(read(`${backup}/manifest.json`));
if(backupManifest.length!==18)throw new Error(`Expected 18 preserved pre-write files; found ${backupManifest.length}.`);
const momentsText=read('src/world/akb-moments-v28.ts');
const memberText=read('src/world/akb-members-v27.ts');
const lifeText=read('src/sim/akb-life.ts');
for(const id of ['akb-women-only-theater-notice-2007','akb-women-only-theater-application-result-2007-05-28','akb-women-only-theater-performance-2007-06-03','akb-women-only-theater-after-report-2007-06-04','akb-women-only-barks-report-2007-undated'])if(!momentsText.includes(id))throw new Error(`H687 moment missing: ${id}`);
for(const marker of ['women-only-media-read','womenOnlyMediaChoices','WOMEN_ONLY_MEDIA'])if(!lifeText.includes(marker))throw new Error(`H687 runtime path missing: ${marker}`);
if(!memberText.includes('source_limited_women_only_public_work'))throw new Error('H687 event-scoped member catalog missing.');

const manifest={
  schema:1,
  id:'H687-2007-women-only-theater-encounter',
  status:'runtime_code_wired_unverified',
  created_at:stamp,
  runtime_version:'growth-0.38.0',
  package_version:packageJson.version,
  save_schema:1,
  frozen_previous_engine:'growth-0.37.0',
  frozen_engine_file:'src/sim/engine-v37.ts',
  frozen_akb_life_file:'src/sim/akb-life-v37.ts',
  frozen_moments:'v27',
  frozen_members:'v26',
  new_moments:'v28',
  new_members:'v27',
  moment_ids_added:[
    'akb-women-only-theater-notice-2007',
    'akb-women-only-theater-application-result-2007-05-28',
    'akb-women-only-theater-performance-2007-06-03',
    'akb-women-only-theater-after-report-2007-06-04',
    'akb-women-only-barks-report-2007-undated'
  ],
  reused_source_ids:['AKB15-S01','AKB15-S25','AKB15-S2131','AKB15-S2132','AKB15-S2133','AKB15-S2134'],
  reused_claim_ids:[],
  reused_group_event_ids:['akb-women-only-theater-performance-2007-06-03'],
  central_rows_added:{sources:0,claims:0,group_events:0,member_events:0,member_years:0},
  central_totals:{sources:2181,claims:2303,group_events:1639},
  historical_scope:{
    application_notice:'The official notice schedules a June 3 13:00 women-only theater performance, email deadline May 27 24:00, result notice May 28, Team K 脳内パラダイス, and says 中西里菜 appears only as Chocolove. The page body does not show its exact publication day, price, capacity, draw odds, or full cast.',
    application_capacity:'The follow-up says reservation emails exceeded the theater capacity, offers cafe monitor viewing to non-selected applicants, and says media recording was planned. It does not name the media outlet or establish a completed broadcast.',
    day_of_access:'The official access notice says selected email holders should buy by 12:20; women without a selected email could receive cancellation-wait numbers, with sales from 12:30 if cancellations occurred; cafe monitor viewing was the fallback; the eighth floor was women-only 12:00–16:00. No price, cancellation probability, or individual wait result is given.',
    official_recap:'The June 4 official post confirms the previous day’s event, organizer-prepared penlight/mix guidance, a survey summary that many respondents were first-time or under-ten showgoers without a denominator, post-show Chocolove handshake, a planned Team B women-only show that month, and the free Second Life Chocolove House launch with a graphics-performance caveat.',
    media_report:'BARKS names 秋元才加、中西里菜、宮澤佐江 for two songs at the second encore and an interview; its “300人もの” is an unaudited outlet estimate, and the page does not show an exact publication date.',
    retrospective:'The current official Chronicle is a retrospective source for the first women-only show and the later monthly-performance decision; it is not presented as contemporaneous player knowledge.',
    not_established:['original publication date for the application notice','official application count, capacity, ticket price, draw odds, cancellation rate, and individual application or attendance','complete Team K cast from the cited sources','exact BARKS publication date or audited audience count','successful Second Life login, video playback, or member chat','formal membership intervals or full member-year data for the scoped names']
  },
  player_logic:{
    notice_exposure_window:'2007-05-27, a simulated last-chance encounter before the sourced deadline; not the post date or general awareness date',
    result_date:'2007-05-28; visible only after a simulated application; the player-specific outcome is fictional',
    event_date:'2007-06-03; separate attendance, cancellation-wait, cafe-monitor, and decline paths',
    official_recap_available:'2007-06-04',
    media_report_exposure_window:'2007-06-05 as a simulated pre-release encounter window; not the BARKS article publication date',
    choices:['read/check/apply/defer/ignore the notice','receive a player-only simulated result','if simulated-selected, weigh a fictional trip; otherwise optionally attempt cancellation wait or cafe monitor','read the official recap or check/attempt the Second Life route','read the separate BARKS report or skip'],
    simulation_parameters:'The 4% draw uses the generic theatre game parameter, explicitly labelled GAME_ASSUMPTION; ticket cost 3 and residence-linked travel/time/leave are abstract game resources. None are historical probabilities, prices, fares or approved leave.',
    member_scopes:{identities:['中西里菜','秋元才加','宮澤佐江'],existing_runtime_records_extended:3,event_scopes:4,notice_scope_count:1,media_report_scope_count:3,member_events_added:0,member_years_added:0},
    non_events:['no authentic application or external email','no assumed gender/identity eligibility decision','no actual ticket, cancellation success, venue entry, travel or leave approval','no successful network connection, Second Life login or completed video','no private member reaction or affection','no inferred formal member chronology']
  },
  source_reopen:{count:6,ids:['AKB15-S01','AKB15-S25','AKB15-S2131','AKB15-S2132','AKB15-S2133','AKB15-S2134'],result:'all six pages directly reopened on 2026-11-22; BARKS and the application notice do not expose exact publication dates in the page view'},
  qa:{criteria:8,implemented:8,runtime_verified:0,overall_denominator:'unknown'},
  verification:{kind:'static inspection only',commands_run:[],commands_not_run:['research validator','typecheck','build','tests','browser','gameplay','save load','replay'],runtime_verified:false},
  backup:{path:backup,files_before_manifest:backupManifest.length,manifest:'manifest.json'},
  frozen_sha256:{engine:sha('src/sim/engine-v37.ts'),akb_life:sha('src/sim/akb-life-v37.ts')}
};
write('data/research/2026-10-25-member-chronology/runtime-vertical-slice-h687.json',`${JSON.stringify(manifest,null,2)}\n`);

const acceptance=[
  {id:'H687-A',criterion:'Create five distinct moments for the deadline-window notice, player-only simulated result, event-day access notice, official next-day recap, and BARKS media report.',source:'src/world/akb-moments-v28.ts; AKB15-S2131–S2134; AKB15-S25',implemented:true,runtime_verified:false},
  {id:'H687-B',criterion:'Keep the official application notice post date unknown; label May 27 as a game-only last-chance encounter window and the May 28 result as visible only after a simulated application.',source:'src/world/akb-moments-v28.ts; src/sim/akb-life.ts; AKB15-S2131',implemented:true,runtime_verified:false},
  {id:'H687-C',criterion:'Represent the 4% simulated selection and abstract ticket/travel costs only as game assumptions; distinguish selected attendance, cancellation-wait attempt, cafe monitor, and decline without claiming success.',source:'src/sim/akb-life.ts; AKB15-S2131–S2133',implemented:true,runtime_verified:false},
  {id:'H687-D',criterion:'Separate the June 4 official recap from BARKS; retain survey-denominator uncertainty, monthly Team B plan, Second Life device caveat, and unknown successful access.',source:'src/world/akb-moments-v28.ts; src/sim/akb-life.ts; AKB15-S25',implemented:true,runtime_verified:false},
  {id:'H687-E',criterion:'Keep the exact BARKS publication date unknown; report only its three named second-encore performers, two songs, interview, and unattributed-to-census “300人もの” wording.',source:'src/world/akb-moments-v28.ts; src/sim/akb-life.ts; AKB15-S2134',implemented:true,runtime_verified:false},
  {id:'H687-F',criterion:'Add four event-scoped member links only: 中西里菜 on the notice and all three BARKS names on the media report; do not assign names to the event-day or official recap from these sources, or add member-events/member-years.',source:'src/world/akb-members-v27.ts; src/world/akb-moments-v28.ts; AKB15-S2131; AKB15-S2134',implemented:true,runtime_verified:false},
  {id:'H687-G',criterion:'Keep player routes optional and resource-aware across residence, age/school, shift/work and family; allow defer/decline/ignore; do not generate official eligibility, real leave, real travel, ticket, attendance, successful login or member affection.',source:'src/sim/akb-life.ts',implemented:true,runtime_verified:false},
  {id:'H687-H',criterion:'Freeze growth-0.37 with moments v27/members v26, bump to growth-0.38 with moments v28/members v27, preserve save schema 1 and prior engine routes; old-save loading remains unverified.',source:'src/sim/engine-v37.ts; src/sim/akb-life-v37.ts; src/sim/engine.ts; src/sim/save.ts; manifest',implemented:true,runtime_verified:false}
];
const matrix=JSON.parse(read('config/qa/playable-slice-matrix.json'));
if(matrix.engine_version!=='growth-0.38.0')throw new Error(`Matrix engine version drift: ${matrix.engine_version}`);
const feature={id:'H687-2007-women-only-theater-encounter',title:'Model the 2007 women-only theater show through application, access, recap and media encounter',status:'runtime_code_wired_unverified',scope:'Separate official notices and reports from simulated player routes. Preserve unknown dates, odds, cost and access; use only the source-scoped member names, not a full cast or member chronology.',acceptance,verification_note:'Six sources directly reopened on 2026-11-22. Static source/data/moment/member/version inspection only. No validator, typecheck, build, test, browser, gameplay, save or replay run; runtime_verified=false.',validation:{command:null,result:'static inspection only; runtime verification pending',archive:null,archive_sha256:null,passed:null,failed:null,runtime_verified:false}};
if(matrix.features.some(row=>row.id===feature.id))throw new Error('H687 matrix feature already exists; stop rather than duplicate.');
matrix.features.unshift(feature);matrix.updated_at=stamp;
write('config/qa/playable-slice-matrix.json',`${JSON.stringify(matrix,null,2)}\n`);

const current=`# 最新切片：H687｜2007女性限定劇場公演與玩家時間線（已接線；未實玩驗收）

growth-0.37／moments v27尚未呈現2007-06-03女性限定公演的申請與接觸路徑 → 新增5張卡，分開截止前模擬曝光、玩家專屬抽選結果、活動日公告、官方後記、BARKS報道；3名既有runtime身份延伸4個事件scope → 官方Blog 3頁、官方後記、BARKS與Chronicle共6頁於2026-11-22本輪直接開啟；中央sources／claims／events維持2,181／2,303／1,639，新列0／0／0／0／0 → growth-0.37凍結於v37，現行0.38、moments v28、members v27、schema1；8條矩陣接線／0條runtime verified，只做靜態巡讀，未實玩、未測存檔。完整分母unknown、overall=null。

官方公告沒有可確認的刊登日，因此5月27日只作遊戲內截止前最後曝光窗口；BARKS報道的精確發文日同樣不明，6月5日只作遊戲內發行前媒體窗口。抽選4%、3生活單位票費和旅程耗用是遊戲參數，不是歷史機率、票價或交通費。詳見[H687研究報告](docs/research/akb-2007-women-only-theater-runtime-slice-h687.md)、[manifest](data/research/2026-10-25-member-chronology/runtime-vertical-slice-h687.json)、[驗收紀錄](docs/qa/h687-women-only-theater-encounter.md)與[矩陣](config/qa/playable-slice-matrix.json)。
`;
function replaceTop(file,nextHeading,replacement){
  const text=read(file);
  const index=text.indexOf(nextHeading);
  if(index<0)throw new Error(`${file}: next section marker not found: ${nextHeading}`);
  const historical=text.slice(0,index).trim().replace(/^# /,'## ');
  write(file,`${replacement.trimEnd()}\n\n${historical}\n\n${text.slice(index).trimStart()}`);
}
replaceTop('README.md','## 上一切片：H685',current);
replaceTop('PROGRESS.md','## 上一切片 H685',`# 最新進度 H687｜2007女性限定劇場公演與玩家時間線（已接線；未實玩驗收）

**基線 → 本輪新增 → 實際核對 → 下一入口：** H686 growth-0.37／moments v27已保存Team K與Chocolove事件，但沒有女性限定公演的申請—入場—翌日回顧路徑 → 新增5卡，依時序呈現公告窗口、個人模擬結果、當日候補／螢幕資訊、官方後記、BARKS現場報道；接入核對、延期、模擬申請、衡量交通／班表、候補、咖啡螢幕、Second Life核對／嘗試、媒體閱讀與略過 → 6/6來源頁本輪直接開啟；新source／claim／group-event／member-event／member-year列0／0／0／0／0，中央總數2,181／2,303／1,639；既有3個runtime身份延伸4個事件scope；8條矩陣準則wired／0條runtime verified → 下一入口H688從既有research-only清單挑2–3候選題材，確認一個有玩家取捨且所需來源足夠者；全史事件與member-year分母unknown，overall=null。

- **史實界線：** 官方申請公告頁面沒有刊登日；5月27日是最後模擬接觸窗口，不是推定公告日。BARKS未顯示精確發文日；6月5日是模擬發行前曝光，不是原文日期。官方日當公告列當選者12:20前購票、候補整理券、如有取消則12:30起售及咖啡區螢幕替代，沒有票價、取消率或玩家結果。[申請](https://ameblo.jp/akihabara48/entry-10034474783.html)、[補充](https://ameblo.jp/akihabara48/entry-10034985991.html)、[當日流程](https://ameblo.jp/akihabara48/entry-10034948910.html)
- **官方回顧與媒體：** 6月4日官方後記確認公演、mix指引、問卷概述、ハイタッチ、Team B計劃與Second Life場景；問卷無分母。BARKS另列三人第二次安可兩曲與「300人もの」約數，沒有稽核方法。[官方後記](https://ameblo.jp/akihabara48/entry-10035649869.html)、[BARKS](https://barks.jp/news/596545/)。現行[Chronicle](https://www.akb48.co.jp/about/chronicle/)是回顧材料，不視為當年玩家同步得知。
- **增量：** moments +5；事件scope 4（公告1、媒體3）；既有runtime identities延伸3；新中央source／claim／group-event／member-event／member-year均0；中央列數不變。
- **玩法／參數：** 4%沿用既有劇場抽選遊戲參數，明示為GAME_ASSUMPTION；3生活單位及交通／時間／空檔為抽象成本。只在模擬申請後顯示個人結果；當選、候補、咖啡螢幕、Second Life與閱讀都是自選，不能推成實際票券、旅程、假期、到場或登入成功。
- **版本／保存：** prewrite備份output/r15/backups/H687-2026-11-22-prewrite/有18個原檔和manifest。growth-0.37凍結至src/sim/engine-v37.ts／src/sim/akb-life-v37.ts，凍結moments v27／members v26；現行0.38、moments v28、members v27、schema1。舊路由保留，舊存檔／replay未載入驗證。
- **驗收：** H687 8 wired／0 runtime verified。只作靜態檢視；沒有跑研究validator、typecheck、build、tests、browser、gameplay、save或replay。完整事件與成員年分母未知，整體百分比null。
- **下一步：** 依使用者加速要求，不進行無界考證；從已有事件資料選H688一個不同family作可玩切片，先核來源是否已足，再定上限。
`);
replaceTop('SOURCE_INVENTORY.md','## 上一批 H685',`# H687｜2007女性限定公演來源重用與玩家路徑

- 重用AKB15-S01、S25、S2131–S2134及group-event akb-women-only-theater-performance-2007-06-03；新增source／claim／event／member-event／member-year均0，中央總數2,181／2,303／1,639不變。6個既有來源於2026-11-22本輪直接重開。[官方申請公告](https://ameblo.jp/akihabara48/entry-10034474783.html)、[超額回信補充](https://ameblo.jp/akihabara48/entry-10034985991.html)、[當日候補與咖啡區公告](https://ameblo.jp/akihabara48/entry-10034948910.html)、[6月4日官方後記](https://ameblo.jp/akihabara48/entry-10035649869.html)、[BARKS現場報道](https://barks.jp/news/596545/)、[官方Chronicle回顧](https://www.akb48.co.jp/about/chronicle/)
- 官方申請公告本文沒有發文日期；遊戲5月27日提示是截止前模擬最後窗口。BARKS報道無精確刊登日；6月5日提示是模擬發行前閱讀窗口。不得把這兩個顯示日保存為來源日期。
- 官方來源支持申請期限、結果通知日、當日入場／候補／咖啡螢幕規則與6月4日後記；不支持名額、價格、抽選率、取消率、實際媒體播出或任何個人抽選／到場結果。BARKS的「300人もの」保留為媒體約數，沒有稽核計數方法。
- 官方後記的問卷描述沒有分母；現行官方Chronicle是回顧性來源，不對應2007玩家當下可知資料。Second Life路徑只供核對或虛構嘗試，登入與觀看結果未知。
- Runtime moments 5；中西里菜公告scope 1、BARKS三位成員scope 3，合共4；既有runtime member rows延伸3，不推正式在籍或人年。詳見[H687報告](docs/research/akb-2007-women-only-theater-runtime-slice-h687.md)、[manifest](data/research/2026-10-25-member-chronology/runtime-vertical-slice-h687.json)與[驗收矩陣](config/qa/playable-slice-matrix.json)。`);
replaceTop('QA_REPORT.md','## 上一runtime切片狀態：H685',`# 最新runtime切片狀態：H687（growth-0.38；尚未實玩驗收）

H687矩陣8條準則標記為程式接線、0條runtime verified；6/6既有官方／媒體頁面本輪直接重開。中央sources／claims／events仍2,181／2,303／1,639，新增中央列0／0／0／0／0；moments新增5、事件限定member scopes新增4（3筆既有runtime身份延伸）。只作靜態來源／資料／moment／member／engine路由檢視，未跑研究validator、typecheck、build、tests、browser、gameplay、save或replay，故不等同實玩或存檔通過。

詳見[H687研究報告](docs/research/akb-2007-women-only-theater-runtime-slice-h687.md)、[manifest](data/research/2026-10-25-member-chronology/runtime-vertical-slice-h687.json)、[驗收紀錄](docs/qa/h687-women-only-theater-encounter.md)及[可玩切片矩陣](config/qa/playable-slice-matrix.json)。完整事件／成員人年分母仍未知，整體完成率null。`);
replaceTop('TASKS.md','## 上一切片 H685',`# H687｜2007女性限定劇場公演五卡互動（已接線；未實玩驗收）

- [x] 重新直開官方申請公告、補充／當日流程公告、6月4日官方後記、BARKS現場報道及官方Chronicle；6/6來源重用、沒有新增來源或主張列。
- [x] 新增5張時間線遭遇卡；把未知公告日、玩家結果與BARKS刊登日分別保留；5/27與6/5均只作模擬遭遇窗口。
- [x] 接上官方申請資訊、玩家專屬抽樣結果、當日當選／候補／咖啡螢幕／略過路徑、後記及Second Life查詢／嘗試、BARKS獨立閱讀。
- [x] 成員scope只用公告明列中西里菜及BARKS明列三人，共4 scopes、3筆既有runtime member record延伸；沒有分配完整Team K名單或新增member-event／member-year。
- [x] 抽選4%、3生活單位、地域交通／時間／空檔明示為遊戲參數；不推票價、中籤率、候補成功、假期、出席或登入。
- [x] 凍結growth-0.37至engine-v37／akb-life-v37；現行growth／package 0.38、moments v28、members v27、schema1，保留既有engine路由。
- [x] 新增H687研究報告、QA紀錄、manifest及8條矩陣準則；更新README、PROGRESS、handoffs、source inventory與QA報告。
- [ ] H687已接線8條、runtime verified 0條；未跑研究validator、typecheck、build、test、browser、gameplay、save／replay。
- [ ] 整體事件及member-year分母unknown，overall=null；下一入口H688從已有研究最多挑2–3個候選family，來源夠用便停搜。`);
replaceTop('CODEX_HANDOFF.md','## 上一交接 H685',`# 最新交接 H687｜2007女性限定劇場公演五卡時間線（已接線；未實玩驗收）

**基線 → 本輪新增 → 實際核對 → 下一入口：** H686 growth-0.37／moments v27沒有這場女性限定公演的玩家申請與生活安排 → 新增5卡、公告／結果／當日路徑／官方回顧／BARKS報道分層；3個既有runtime identities增加4個event scopes，中央source／claim／event/member-event/member-year新列0／0／0／0／0 → 6/6來源本輪重新直開，中央總數2,181／2,303／1,639；growth-0.37 frozen，current .38／moments v28／members v27／schema1；8準則wired、0 runtime verified；只作靜態巡讀 → H688從舊research-only清單取最多2–3候選，按現有來源與玩家取捨選一個不同family；完整分母unknown、overall=null。

- **日期界線：** 官方申請頁沒有原始發布日；5/27只作模擬截止前曝光窗口。官方列申請截止5/27 24:00、通知日5/28；6/3 13:00公演。BARKS頁未示精確刊登日；6/5只作遊戲媒體閱讀窗口。
- **五卡：** 5/27公告、5/28玩家專屬模擬通知、6/3入場和候補、6/4官方後記、模擬6/5 BARKS文章。結果卡只對已模擬申請玩家呈現。
- **成員：** 中西里菜公告scope 1；BARKS報道的秋元才加、中西里菜、宮澤佐江3 scopes；合計4 scopes，3筆既有runtime record延伸。未補membership interval、全員Team K名單或member-year。
- **參數與限制：** 抽選4%和3生活單位為遊戲假設；旅行、時間與空檔沿用既有資源模型。候補嘗試、咖啡螢幕、Second Life嘗試均不保證成功；未建立真實票、假、到場或登入。
- **版本／備份：** output/r15/backups/H687-2026-11-22-prewrite/有18原檔及manifest。growth-0.37凍結至engine-v37／akb-life-v37；schema1、舊路由保留，舊檔未載入。
- **驗收：** 未跑validator、typecheck、build、tests、browser、gameplay、save或replay。詳見docs/research/akb-2007-women-only-theater-runtime-slice-h687.md、docs/qa/h687-women-only-theater-encounter.md、data/research/2026-10-25-member-chronology/runtime-vertical-slice-h687.json。
`);
replaceTop('DEBUG_HANDOFF.md','## Previous slice H685',`# H687 debug handoff｜Women-only theater encounter wired; runtime unverified

- Active package/engine: 0.38.0 / growth-0.38.0; moments v28 / members v27. H687 froze growth-0.37 in engine-v37.ts and akb-life-v37.ts using moments v27 / members v26. Save schema remains 1; existing prior engine routes are retained. Old save loading and replay are unverified.
- Five moments keep the 2007-05-27 simulated notice window, player-only May 28 outcome, June 3 access notice, June 4 official recap and simulated June 5 BARKS reading window separate. The source publication date for the notice and BARKS report remains unknown.
- Six source pages directly reopened on 2026-11-22: S01, S25, S2131–S2134. Their existing rows were rechecked; no central source/claim/event/member-event/member-year rows were added. Totals remain 2,181 / 2,303 / 1,639.
- Three existing runtime member records gain four event scopes: 中西里菜 on the notice and all three BARKS names on its event report. Performance and official-recap moments do not reuse a full roster. No membership interval or member-year is inferred.
- Game-only 4% selection, 3 life-unit ticket cost and residence/time/leave consumption are explicit assumptions. Routes distinguish application, player-only draw result, selected attendance, cancellation-wait attempt, cafe monitor, official-recap reading, Second Life check/attempt, BARKS reading and decline. No route proves official eligibility, external application, real ticket, travel, leave, attendance, successful connection, or member affection.
- H687 matrix: 8 wired / 0 runtime-verified. Static source/data/version inspection only. No research validator, typecheck, build, test, browser, gameplay, save or replay run. Backup: output/r15/backups/H687-2026-11-22-prewrite/ (18 prewrite files + manifest).
- Files: docs/research/akb-2007-women-only-theater-runtime-slice-h687.md; docs/qa/h687-women-only-theater-encounter.md; data/research/2026-10-25-member-chronology/runtime-vertical-slice-h687.json; config/qa/playable-slice-matrix.json.
`);

console.log(JSON.stringify({slice:'H687',package_version:packageJson.version,moments_added:5,member_scopes_added:4,identities_extended:3,reopened_sources:6,central_rows_added:manifest.central_rows_added,matrix:{wired:8,runtime_verified:0},frozen_sha256:manifest.frozen_sha256},null,2));
