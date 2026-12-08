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
const pkg=JSON.parse(read('package.json'));
if(pkg.version!=='0.39.0'||!read('src/sim/engine.ts').includes("export const ENGINE_VERSION = 'growth-0.39.0'"))throw new Error('Expected active growth/package 0.39.');
for(const file of ['src/sim/engine-v38.ts','src/sim/akb-life-v38.ts','src/world/akb-moments-v29.ts','src/world/akb-members-v28.ts','docs/research/akb-2007-seifuku-shibuya-release-report-runtime-slice-h688.md','docs/qa/h688-seifuku-shibuya-release-report.md'])if(!fs.existsSync(p(file)))throw new Error(`H688 prerequisite missing: ${file}`);
const backupManifest=JSON.parse(read('output/r15/backups/H688-2026-11-22-prewrite/manifest.json'));
if(backupManifest.length!==18)throw new Error('H688 pre-write backup must preserve 18 original files.');
const life=read('src/sim/akb-life.ts'),moments=read('src/world/akb-moments-v29.ts'),members=read('src/world/akb-members-v28.ts');
for(const marker of ['akb-2007-seifuku-release-shibuya-report','seifuku-report-read','seifuku-release-check'])if(!life.includes(marker)&&!moments.includes(marker))throw new Error(`H688 runtime content missing: ${marker}`);
if(!members.includes('akb-person:6df6b6046973')||!moments.includes('AKB15-S321')||!moments.includes('AKB15-S322'))throw new Error('H688 source-limited moment/member link missing.');
const manifest={
  schema:1,id:'H688-2007-seifuku-shibuya-release-report',status:'runtime_code_wired_unverified',created_at:stamp,
  runtime_version:'growth-0.39.0',package_version:pkg.version,save_schema:1,
  frozen_previous_engine:'growth-0.38.0',frozen_engine_file:'src/sim/engine-v38.ts',frozen_akb_life_file:'src/sim/akb-life-v38.ts',
  frozen_moments:'v28',frozen_members:'v27',new_moments:'v29',new_members:'v28',
  moment_ids_added:['akb-2007-seifuku-release-shibuya-report'],reused_source_ids:['AKB15-S321','AKB15-S322'],reused_claim_ids:['AKB15-C312'],reused_group_event_ids:['akb-2007-seifuku-release-shibuya-street-performance'],
  central_rows_added:{sources:0,claims:0,group_events:0,member_events:0,member_years:0},central_totals:{sources:2181,claims:2303,group_events:1639},
  historical_scope:{sony_catalogue:'Sony Music lists the January 31, 2007 single release; the limited first edition catalogue lists 1,500 yen plus tax and tracks. Catalogue data is not a player purchase or proof of local stock.',oricon_report:'ORICON marks its report February 1, 2007 19:00 JST. It describes the January 31 Shibuya street performance, three large screens showing the PV, a 14-member selected performance, and a scene of commotion. It names 前田敦子 and paraphrases her public comment; it does not enumerate all fourteen people or give a crowd count.',not_established:['full list of fourteen selected performers','audience size','player presence, prior notice, CD purchase, or local stock','nationwide or overseas awareness']},
  player_logic:{event_date:'2007-01-31',source_publication:'2007-02-01 19:00 JST',game_exposure:'2007-02-02 due to day-granular timeline',choices:['read the ORICON report','check the Sony Music catalogue','optional ordinary in-game CD purchase','defer or ignore'],life_cues:['age and school schedule','rotating shift or job schedule','Tokyo versus other Japanese prefectures','overseas exposure is only fictional personal contact'],member_scope:{member:'前田敦子',source:'AKB15-S322',event_scopes_added:1,existing_runtime_records_extended:1},non_events:['no Shibuya attendance or eyewitness claim','no full 14-person list','no purchase guaranteed by catalog research','no authentic member dialogue beyond paraphrase of the cited public article','no formal membership interval or member-year']},
  source_reopen:{count:2,ids:['AKB15-S321','AKB15-S322'],result:'both pages directly reopened on 2026-11-22'},
  qa:{criteria:6,implemented:6,runtime_verified:0,overall_denominator:'unknown'},
  verification:{kind:'static inspection only',commands_run:[],commands_not_run:['research validator','typecheck','build','tests','browser','gameplay','save load','replay'],runtime_verified:false},
  backup:{path:'output/r15/backups/H688-2026-11-22-prewrite/',files_before_manifest:18,manifest:'manifest.json'},
  frozen_sha256:{engine:sha('src/sim/engine-v38.ts'),akb_life:sha('src/sim/akb-life-v38.ts')}
};
write('data/research/2026-10-25-member-chronology/runtime-vertical-slice-h688.json',`${JSON.stringify(manifest,null,2)}\n`);
const acceptance=[
  {id:'H688-A',criterion:'Keep the January 31 Sony release date, the February 1 19:00 ORICON publication time, and the February 2 day-granular player exposure distinct.',source:'src/world/akb-moments-v29.ts; AKB15-S321; AKB15-S322',implemented:true,runtime_verified:false},
  {id:'H688-B',criterion:'Paraphrase only ORICON-supported Shibuya performance, three large PV screens, 14-person selected performance, reported scene of commotion and 前田敦子 public comment; do not invent the full names or audience count.',source:'src/world/akb-moments-v29.ts; AKB15-S322',implemented:true,runtime_verified:false},
  {id:'H688-C',criterion:'Offer report reading, Sony catalogue checking, optional ordinary game CD purchase and skip; historical yen list price is not converted to game currency.',source:'src/sim/akb-life.ts; AKB15-S321',implemented:true,runtime_verified:false},
  {id:'H688-D',criterion:'Use age/school, work/shift and residence prompts; overseas exposure remains a fictional individual encounter and no trip, attendance or leave is inferred.',source:'src/sim/akb-life.ts',implemented:true,runtime_verified:false},
  {id:'H688-E',criterion:'Add one source-scoped 前田敦子 event link from ORICON; do not derive the other thirteen identities, full membership interval, or member-year.',source:'src/world/akb-members-v28.ts; AKB15-S322',implemented:true,runtime_verified:false},
  {id:'H688-F',criterion:'Freeze growth-0.38 with moments v28/members v27, bump to growth-0.39 with moments v29/members v28, preserve schema 1 and all existing engine routes; old-save loading stays unverified.',source:'src/sim/engine-v38.ts; src/sim/akb-life-v38.ts; src/sim/engine.ts; src/sim/save.ts; manifest',implemented:true,runtime_verified:false}
];
const matrix=JSON.parse(read('config/qa/playable-slice-matrix.json'));
if(matrix.engine_version!=='growth-0.39.0')throw new Error(`Expected matrix growth-0.39.0; found ${matrix.engine_version}`);
const existingIndex=matrix.features.findIndex(item=>item.id===manifest.id);
if(existingIndex>=0)matrix.features.splice(existingIndex,1);
matrix.features.unshift({id:manifest.id,title:'Connect the 2007 制服が邪魔をする release-day Shibuya performance to a next-day media encounter',status:'runtime_code_wired_unverified',scope:'Use the dated Sony catalogue and next-day ORICON report, exposing the article only after its 19:00 publication. Keep the full fourteen-person selection and player presence unknown.',acceptance,verification_note:'Both source pages directly reopened on 2026-11-22. Static source/data/moment/member/version inspection only. No validator, typecheck, build, test, browser, gameplay, save or replay run; runtime_verified=false.',validation:{command:null,result:'static inspection only; runtime verification pending',archive:null,archive_sha256:null,passed:null,failed:null,runtime_verified:false}});
matrix.updated_at=stamp;write('config/qa/playable-slice-matrix.json',`${JSON.stringify(matrix,null,2)}\n`);
function replaceTop(file,marker,replacement){const text=read(file),index=text.indexOf(marker);if(index<0)throw new Error(`${file}: missing section marker ${marker}`);const historical=text.slice(0,index).trim().replace(/^# /,'## ');write(file,`${replacement.trimEnd()}\n\n${historical}\n\n${text.slice(index).trimStart()}`);}
const intro=`# 最新切片：H688｜《制服が邪魔をする》發售與澀谷報道（已接線；未實玩驗收）

growth-0.38／moments v28尚未把2007-01-31單曲發售及澀谷街頭表演接成玩家可讀事件 → 新增1張2月2日新聞卡，因ORICON於2月1日19時發文而翌日揭示；新增1個前田敦子報道scope → Sony及ORICON兩個原頁2/2本輪重開；中央source／claim／event totals維持2,181／2,303／1,639，新增row 0／0／0／0／0 → 凍結growth-0.38，現行0.39、moments v29、members v28、schema1；6條矩陣準則wired／0 runtime verified，只作靜態檢視。完整分母unknown、overall=null。

報道刊出時，1月31日的活動已發生，所以卡片提供讀報、查Sony唱片目錄、可選普通CD購買或略過，不模擬玩家到場。[Sony官方目錄](https://www.sonymusic.co.jp/artist/Akb48/discography/buy/DFCL-1335)、[ORICON同期報道](https://www.oricon.co.jp/news/41796/full/)。詳見[研究報告](docs/research/akb-2007-seifuku-shibuya-release-report-runtime-slice-h688.md)、[QA紀錄](docs/qa/h688-seifuku-shibuya-release-report.md)、[manifest](data/research/2026-10-25-member-chronology/runtime-vertical-slice-h688.json)。`;
replaceTop('README.md','## 最新切片：H686',intro);
replaceTop('PROGRESS.md','## 最新進度 H686',`# 最新進度 H688｜《制服が邪魔をする》發售—澀谷報道單卡（已接線；未實玩驗收）

**基線 → 本輪新增 → 實際核對 → 下一入口：** H687 growth-0.38／moments v28已涵蓋2007女性限定劇場事件，但未連到年初單曲發售 → 新增2月2日讀ORICON報道moment及唱片目錄選項，將1月31日發售日、2月1日19時文章與翌日遊戲顯示分開；僅新增前田敦子1個event scope → Sony／ORICON原頁2/2重開；中央source／claim／event／member-event／member-year新列0／0／0／0／0，總數2,181／2,303／1,639；矩陣6 wired／0 runtime verified → 下一入口H689從既有research-only表選最多2–3候選並封頂，優先找容易形成可選單曲／職業／地域取捨的內容；全史分母unknown、overall=null。

- **史實界線：** Sony目錄列1月31日發售日與限定版規格；ORICON標示2月1日19時，報道前一日澀谷14人表演及MV三個大型螢幕。ORICON只點名前田敦子，無完整14人名單及觀眾數；不推全員或全日本接觸。[Sony](https://www.sonymusic.co.jp/artist/Akb48/discography/buy/DFCL-1335)、[ORICON](https://www.oricon.co.jp/news/41796/full/)
- **玩法：** 遊戲2月2日呈現文章，讓學生、輪班者、工作者、東京都／外縣／海外角色閱讀或略過；海外只屬個人故事接觸。查目錄不扣資源；購買使用遊戲普通CD機制，與歷史1,500円＋稅不互換。
- **增量：** moments +1；成員scope +1（既有前田敦子runtime identity延伸）；中央新增source／claim／group-event／member-event／member-year 0／0／0／0／0；重開source 2，總列不變。
- **版本／保存：** 備份output/r15/backups/H688-2026-11-22-prewrite/含18原檔及manifest。growth-0.38 frozen至engine-v38／akb-life-v38；current 0.39／moments v29／members v28／schema1，舊版本路由保留，舊save/replay未載入。
- **驗收：** H688 6 wired／0 runtime verified。未執行research validator、typecheck、build、test、browser、gameplay、save或replay；整體事件與member-year分母unknown，overall=null。
- **下一步：** H689以既有事件資料為界選一個不同event family，不無限擴搜。
`);
replaceTop('SOURCE_INVENTORY.md','## H686｜',`# H688｜單曲發售與媒體報道來源重用

- 重用AKB15-S321（Sony Music官方目錄）與S322（ORICON同期報道）、C312及既有group event akb-2007-seifuku-release-shibuya-street-performance；本輪直開2頁並更新重查註記，沒有新增source／claim／event/member-event/member-year row。中央總數2,181／2,303／1,639。[Sony官方目錄](https://www.sonymusic.co.jp/artist/Akb48/discography/buy/DFCL-1335)、[ORICON 2007-02-01 19:00報道](https://www.oricon.co.jp/news/41796/full/)
- Sony列2007-01-31 single發售與限定盤規格；ORICON記錄發售日澀谷街頭表演及14人選拔、三大型螢幕MV，未列完整14人名單或觀眾數。報道只點名前田敦子，故只延伸該一個event scope。
- Game date display uses 2007-02-02 because ORICON article is published at 19:00 JST on Feb 1 and the simulation is day-granular. This article encounter is not a player sighting, attendance, ticket, or purchase record. See H688 [report](docs/research/akb-2007-seifuku-shibuya-release-report-runtime-slice-h688.md), [manifest](data/research/2026-10-25-member-chronology/runtime-vertical-slice-h688.json), [QA](docs/qa/h688-seifuku-shibuya-release-report.md) and [matrix](config/qa/playable-slice-matrix.json).`);
replaceTop('QA_REPORT.md','## 最新runtime切片狀態：H686',`# 最新runtime切片狀態：H688（growth-0.39；尚未實玩驗收）

H688矩陣6條準則為程式接線、0條runtime verified；Sony與ORICON兩個原頁本輪直接重開。中央sources／claims／events維持2,181／2,303／1,639，新列0／0／0／0／0；moments +1、前田敦子一個scope。只作靜態source/data/version檢視，未跑research validator、typecheck、build、tests、browser、gameplay、save/replay。

詳見[研究報告](docs/research/akb-2007-seifuku-shibuya-release-report-runtime-slice-h688.md)、[QA紀錄](docs/qa/h688-seifuku-shibuya-release-report.md)、[manifest](data/research/2026-10-25-member-chronology/runtime-vertical-slice-h688.json)與[矩陣](config/qa/playable-slice-matrix.json)。完整分母unknown，overall=null。`);
replaceTop('TASKS.md','## H686',`# H688｜《制服が邪魔をする》發售及澀谷媒體報道互動（已接線；未實玩驗收）

- [x] 本輪重開Sony Music官方唱片目錄及ORICON 2007-02-01 19:00同期報道；重用S321／S322、C312與既有group event。
- [x] 新增2月2日媒體遭遇卡；保留1月31日發售／活動、2月1日文章與下一模擬日的差異。
- [x] 以官方唱片目錄列出的曲目／限定版資料作可選查詢；一般CD購買仍沿用普通遊戲機制，不把歷史日圓標價換算為玩家支出。
- [x] 只連結報道點名的前田敦子；沒有補14人名單、現場觀眾數、玩家出席或家庭／海外普及率。
- [x] 凍結growth-0.38至engine-v38／akb-life-v38；現行0.39、moments v29、members v28、schema1與既有版本路由維持。
- [x] 新增研究報告、QA紀錄、manifest及6條矩陣準則；更新README、PROGRESS、handoffs、source inventory、QA摘要。
- [ ] 6 wired／0 runtime verified；未跑validator、typecheck、build、test、browser、gameplay、save／replay。
- [ ] 完整事件及member-year分母unknown、overall=null；下一入口H689從已研究題材封頂挑選。`);
replaceTop('CODEX_HANDOFF.md','## 最新交接 H686',`# 最新交接 H688｜《制服が邪魔をする》澀谷報道單卡（已接線；未實玩驗收）

**基線 → 本輪新增 → 實際核對 → 下一入口：** H687 growth-0.38／moments v28尚無單曲發售日澀谷表演報道 → 新增1張2月2日moment，1月31日發售／活動、2月1日19時ORICON發文及2月2日遊戲呈現分層；1名前田敦子scope → S321／S322本輪2/2直開，中央source／claim／event／member-event／member-year新列0／0／0／0／0；總數2,181／2,303／1,639；growth-0.38 frozen，current .39／moments v29／members v28／schema1；6 wired、0 runtime verified，靜態檢視 → H689從最多2–3個已研究不同family選一項；分母unknown、overall=null。

- **事實：** Sony列單曲發售日與限定盤；ORICON次日19時記述澀谷街演，14名選拔但沒有完整名單或人數，只點名前田敦子。玩家不會回填成在場人。
- **備份：** output/r15/backups/H688-2026-11-22-prewrite/，18原檔+manifest；engine-v38／akb-life-v38凍結growth-.38，schema1與舊路由保留；未載入舊存檔。
- **驗收：** 未跑研究validator、typecheck、build、tests、browser、gameplay、save/replay。詳見docs/research/akb-2007-seifuku-shibuya-release-report-runtime-slice-h688.md、docs/qa/h688-seifuku-shibuya-release-report.md、data/research/2026-10-25-member-chronology/runtime-vertical-slice-h688.json。
`);
replaceTop('DEBUG_HANDOFF.md','## H686 debug handoff',`# H688 debug handoff｜Shibuya release-report encounter wired; runtime unverified

- Active package/engine: 0.39.0 / growth-0.39.0; moments v29 / members v28. H688 froze .38 in engine-v38.ts and akb-life-v38.ts using moments v28 / members v27. Save schema 1 and prior engine routes remain; old saves/replay were not loaded.
- One moment dates the release/performance Jan 31, the ORICON story Feb 1 19:00 JST, and player report exposure Feb 2 under day-granular simulation. Two source pages reopened, no central rows added.
- One source-limited member scope links 前田敦子 to the report. No full fourteen-member roster, attendance or member-year inferred.
- H688 matrix: 6 wired / 0 runtime-verified; no research validator, typecheck, build, tests, browser, gameplay, save or replay run. Backup output/r15/backups/H688-2026-11-22-prewrite/ contains 18 prewrite files plus manifest.
- See docs/research/akb-2007-seifuku-shibuya-release-report-runtime-slice-h688.md, docs/qa/h688-seifuku-shibuya-release-report.md, and data/research/2026-10-25-member-chronology/runtime-vertical-slice-h688.json.
`);
console.log(JSON.stringify({slice:'H688',package_version:pkg.version,moments_added:1,event_scopes_added:1,identities_extended:1,reopened_sources:2,central_rows_added:manifest.central_rows_added,matrix:{wired:6,runtime_verified:0},frozen_sha256:manifest.frozen_sha256},null,2));
