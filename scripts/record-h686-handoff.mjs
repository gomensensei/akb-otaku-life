import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const p=(...parts)=>path.join(root,...parts);
const stamp='2026-11-22';
function read(file){return fs.readFileSync(p(file),'utf8');}
function write(file,text){fs.writeFileSync(p(file),text,'utf8');}
function replaceOnce(text,from,to,file){const count=text.split(from).length-1;if(count!==1)throw new Error(`${file}: expected one replacement point, found ${count}`);return text.replace(from,to);}
function sha(file){return crypto.createHash('sha256').update(fs.readFileSync(p(file))).digest('hex');}
const report='docs/research/akb-2007-chocolove-three-beat-runtime-slice-h686.md';
const manifestPath='data/research/2026-10-25-member-chronology/runtime-vertical-slice-h686.json';
if(!fs.existsSync(p(report))||!fs.existsSync(p(manifestPath)))throw new Error('H686 report and manifest must exist before handoff update.');
if(!fs.existsSync(p('src/sim/engine-v36.ts'))||!fs.existsSync(p('src/sim/akb-life-v36.ts')))throw new Error('H686 .36 freeze is missing.');

const manifest=JSON.parse(read(manifestPath));
manifest.frozen_sha256={engine:sha('src/sim/engine-v36.ts'),akb_life:sha('src/sim/akb-life-v36.ts')};
write(manifestPath,`${JSON.stringify(manifest,null,2)}\n`);
JSON.parse(read('data/research/2026-10-25-member-chronology/runtime-vertical-slice-h685.json'));

const feature={
  id:'H686-chocolove-announcement-live-report-and-free-stream',
  title:'Connect the Chocolove public announcement, one April 1 report, and the June 6 free-stream report',
  status:'runtime_code_wired_unverified',
  scope:'Treat the March 24 official plans, March 31 retrospective Chronicle entry, April 1 one-attendee report, and June 6 RBB media report as distinct source/time layers. Let players follow, defer, read, check, attempt, focus on one of three announced members, or skip without assuming attendance or successful streaming.',
  acceptance:[
    {id:'H686-A',criterion:'Add three dated cards: March 24 announcement; April 1 event report available April 2 after the 23:58 JST post; June 6 release/stream report with the source-reported window through July 5.',source:'src/world/akb-moments-v27.ts; AKB15-S2125; AKB15-S2126; AKB15-S26',implemented:true,runtime_verified:false},
    {id:'H686-B',criterion:'Keep the official March 31 retrospective Chronicle entry distinct from the April 1 finale report; do not call April 1 the first reveal and do not expose a retrospective timeline as contemporaneous player knowledge.',source:'AKB15-S01; AKB15-S2125; AKB15-S2126; data/research/2026-10-25-akb-milestones/events.json',implemented:true,runtime_verified:false},
    {id:'H686-C',criterion:'Use only official public unit names and event-relevant work for 中西里菜、秋元才加、宮澤佐江; add nine event scopes across three cards, two runtime identity records and one extension, without creating membership intervals or member-years.',source:'src/world/akb-members-v26.ts; AKB15-S2125; AKB15-S2126; AKB15-S26',implemented:true,runtime_verified:false},
    {id:'H686-D',criterion:'Provide full three-person list selection under the existing familiarity thresholds for all three event cards; preserve delayed selection, neutral roster language, and no private member dialogue or affection.',source:'src/world/akb-members-v26.ts; src/sim/akb-life.ts',implemented:true,runtime_verified:false},
    {id:'H686-E',criterion:'Vary prompts for school/age, rotating shifts/work, Osaka versus other residence, and overseas media uncertainty; never create a ticket, trip, leave approval, attendance or successful stream result.',source:'src/sim/akb-life.ts; src/world/akb-moments-v27.ts',implemented:true,runtime_verified:false},
    {id:'H686-F',criterion:'Offer follow, defer, read, local access check, fictional stream attempt, ordinary note, optional CD purchase and ignore choices; no purchase is required and a CD grants no event access.',source:'src/sim/akb-life.ts',implemented:true,runtime_verified:false},
    {id:'H686-G',criterion:'Keep free stream availability/device success unknown for a particular player, record the stream source re-open failure without advancing retrieved_at, and reuse existing source/claim/event rows.',source:'scripts/annotate-h686-chocolove.mjs; data/research/2026-10-25-akb-milestones/sources.json; claims.json; events.json',implemented:true,runtime_verified:false},
    {id:'H686-H',criterion:'Freeze growth-0.36 using moments v26/members v25, bump to growth-0.37 using moments v27/members v26, preserve schema 1 and prior engine routes through growth-0.13; old save/replay loading remains unverified.',source:'src/sim/engine-v36.ts; src/sim/akb-life-v36.ts; src/sim/engine.ts; src/sim/save.ts; manifest',implemented:true,runtime_verified:false}
  ],
  verification_note:'Static source, JSON, moment/member, and version-route inspection only. Three source pages directly reopened; the RBB TODAY page could not be reopened this turn and its historic retrieval date remains unchanged. No research validator, typecheck, build, tests, browser, gameplay, save, or replay verification was run.',
  validation:{command:null,result:'static inspection only; runtime verification pending',archive:null,archive_sha256:null,passed:null,failed:null,runtime_verified:false}
};
const matrix=JSON.parse(read('config/qa/playable-slice-matrix.json'));
if(matrix.engine_version!=='growth-0.37.0')throw new Error(`Matrix expected growth-0.37.0, found ${matrix.engine_version}`);
if(matrix.features.some(row=>row.id===feature.id))throw new Error('H686 matrix feature already exists; stop rather than duplicate.');
matrix.features.unshift(feature);
matrix.updated_at=stamp;
write('config/qa/playable-slice-matrix.json',`${JSON.stringify(matrix,null,2)}\n`);

const readmeBlock=`# 最新切片：H686｜Chocolove公告、現場報告與免費串流（程式已接線；未實玩驗收）

growth-0.36／moments v26只有Chocolove研究列、未有公告—現場報告—串流的玩家時間線 → 新增2007-03-24、04-02及06-06三卡，三卡各有三名官方組合成員的日期限定選擇；把追看、延期、單一觀演報告、設備核對與不保證成功的串流嘗試接到工作／學生／地域條件 → S01、S2125、S2126本輪直開3頁；S26重開被工具拒絕，保留2026-10-25 retrieved_at；中央source／claim／event仍2,181／2,303／1,639，新增row 0／0／0／0／0；凍結growth-0.36，現行package／engine 0.37、moments v27、members v26、schema1；只作靜態檢視，實玩與存檔未驗。完整分母unknown、overall null。

官方現行Chronicle回顧列3月31日Chocoloveお披露目；4月1日單篇目擊記錄終場後的介紹與演唱，兩日分開，不稱4月1日為首次亮相；回顧Chronicle不當成2007玩家當時已知資料。詳見[H686研究報告](${report})、[manifest](${manifestPath})及[驗收矩陣](config/qa/playable-slice-matrix.json)。
`;
const progressBlock=`# 最新進度 H686｜Chocolove公告—大阪目擊報告—免費串流三卡（已接線；未實玩驗收）

**基線 → 本輪新增 → 實際核對 → 下一入口：** H685 growth-0.36／moments v26已有大阪事件research row但未可玩；標題可能把4月1日單篇觀演報告讀成首次お披露目 → 新增3/24公告、4/2讀4/1報告、6/6串流報道三卡；三卡共用中西里菜、秋元才加、宮澤佐江的9個事件scope（新增runtime member 2、既有1人延伸），玩家可跟進／延期／讀報／查服務或略過 → S01／S2125／S2126本輪直開3頁，S26重開失敗；中央source／claim／event維持2,181／2,303／1,639，新增source／claim／group-event／member-event／member-year 0／0／0／0／0；兩個既有event playability更新；H686矩陣8條接線／0條runtime verified；完成JSON／source／moment／member／version route靜態檢視，沒有實玩或存檔驗收 → 下一入口H687另選2007不同題材，優先檢視6月3日女性限定劇場公演的公告、申請與實際參與界線；同一場不拆重複卡。全史事件與完整member-year分母unknown，overall=null。

- **來源與日期：** 3/24官方公告只證明三名組合成員、主題曲、預定6/6發行及3/31、4/1預告；現行官方Chronicle回顧列3/31「お披露目」而原始更新時間unknown；4/1同期作者只支持本人對終場後介紹／演唱的記錄，不說4/1是首次。6/6 Yahoo!動画免費串流至7/5沿用舊RBB來源，今次重開失敗，沒有刷新retrieved_at。
- **增量：** moments +3；3名成員各3 event scopes共9，runtime record +2、既有record +1；central sources／claims／events共2,181／2,303／1,639不變，新列source／claim／event／member-event／member-year 0／0／0／0／0；兩個舊group event更新source/time scope與playability。
- **玩法：** 學生／工作與輪班、居住大阪或外縣、海外網路不確定等情境改變提示；不創造門票、交通、請假或到場。特殊讀報／查詢／串流嘗試不收遊戲金錢，+3／+6熟悉度、1–2小時及回看期屬遊戲參數。購買CD仍為通用可選項，不是必經或活動資格。
- **版本／備份：** growth-0.36凍結至engine-v36／akb-life-v36，moment/member v26/v25；現行growth/package 0.37、moments v27、members v26、schema1，舊engine路由保留到growth-0.13。H686備份output/r15/backups/H686-2026-11-22-prewrite/含19份原檔及manifest。另修正H685 manifest尾端的字面\\n，JSON parse靜態檢視通過。
- **實際驗收：** H686矩陣8條程式接線、0條runtime verified。未跑R15 validator、typecheck、build、test、browser、gameplay、save/replay。全史和人年分母unknown，整體百分比null。
- **下一步：** H687進入不同家族的2007-06-03女性限定劇場公演，核清官方公告、申請期、單場出演資訊與實際參與證明；不把預定資格或概述推成玩家中籤／女性粉絲比例。
`;
const tasksBlock=`# H686｜Chocolove 2007公告—現場記述—串流三段互動（已接線；未實玩驗收）

- [x] 重新開啟官方Chronicle、3月24日官方公告及4月1日同期觀演報告；RBB TODAY重開失敗時保留舊retrieved_at，不冒稱本輪直讀。
- [x] 新增3月24公告、4月2閱讀4月1報告、6月6發行／串流三張moments；不把回顧年表洩露為2007玩家當時已知，也不稱4月1為首次お披露目。
- [x] 以官方來源列出的三人建立三卡全名選擇；新增2個事件限定runtime身份、擴展1人、共9個事件scope；不推正式加入／離隊或全年在籍。
- [x] 接上追看、延期、讀報、設備／地區核對、虛構播放嘗試、通用購買及略過路徑；不記門票、旅行、假期、到場或串流成功。
- [x] 凍結growth-0.36，升growth-0.37；moments v27／members v26／schema1，舊路由保留至growth-0.13。
- [x] 更新兩個既有group-event註記、來源庫、研究報告、manifest、README、PROGRESS、交接、QA摘要及8條驗收矩陣。
- [x] 修復H685 manifest尾端字面\\n；JSON parse 靜態檢視通過。
- [ ] 8條程式接線、0條runtime verified；未跑validator、typecheck、build、test、browser、gameplay、save/replay。
- [ ] 整體事件與人年分母unknown、整體百分比null；下一入口H687為2007女性限定劇場公演，不按此切片停止。
`;
const handoffBlock=`# 最新交接 H686｜Chocolove三段玩家時間線（已接線；未實玩驗收）

**基線 → 本輪新增 → 實際核對 → 下一入口：** H685 growth-0.36／moments v26已有Chocolove大阪event及串流研究列但沒有玩家選擇，舊事件標題可能讓人誤會4月1日是首次お披露目 → 加三張3/24、4/2、6/6卡與三名組合成員的九個事件scope；兩個runtime identity新增、一個擴充，無正式人年；重用舊source、claim、event並更正日期界線 → S01／S2125／S2126直開3頁，S26本輪重開失敗；總列2,181／2,303／1,639不變；growth-0.36 frozen，current .37／moments v27／members v26／schema1；靜態檢視，runtime 0 verified → 下一入口H687研究2007-06-03女性限定劇場公演的公告、申請規則與 as-run 證明；分母unknown、overall=null。

- **日期：** S2125官方3/24公告預告大阪3/31與4/1兩場先行お披露目。S01現行官方回顧年表列3/31 Chocoloveお披露目與4/1巡演最終場；年表原始發布時間unknown，不作2007玩家知識。S2126一名同期觀演者在4/1 23:58發文，記錄主場後的Chocolove介紹／演唱；不支持所有人反應、3/31流程或玩家出席。4/1卡翌日開放，避免早於同日報告時間。
- **串流：** S26舊retrieved_at 2026-10-25保留，本輪直接重開被工具拒絕。已開存檔記載免費播放期限與播放器提示；玩法只給核查或不保證成功的虛構嘗試，不推全區可用。
- **成員：** 3個event cards各列中西里菜、秋元才加、宮澤佐江，合共9 scopes；新runtime rows 2、既有1延伸。未新增central member-event/year，未補正式membership interval。
- **工程：** growth-0.36凍結於engine-v36／akb-life-v36，當時moments v26/members v25；現行growth 0.37使用moment v27/member v26；存檔schema1且版本路由保留至.13，但未載入舊存檔。
- **備份與驗收：** output/r15/backups/H686-2026-11-22-prewrite/（19 files + manifest）。矩陣8 wired／0 runtime verified；沒有執行R15 validator、typecheck、build、tests、browser、gameplay、save/replay。H685 manifest尾端多餘的字面反斜線n已刪除，JSON parse通過。
- **來源／報告：** [H686報告](${report})、[manifest](${manifestPath})；scripts/annotate-h686-chocolove.mjs、scripts/freeze-and-bump-h686.mjs、scripts/record-h686-handoff.mjs。
`;
const debugBlock=`# H686 debug handoff｜Chocolove three-beat timeline wired; runtime unverified

- Current package/engine: 0.37.0 / growth-0.37.0; current moments v27 / members v26. H686 froze growth-0.36 in engine-v36.ts and akb-life-v36.ts using moments v26 / members v25. Save schema remains 1; engine decoder/dispatcher retains the existing version chain through growth-0.13. Old save loading is not verified.
- Three moments: March 24 official unit announcement; April 1 Osaka report shown from April 2 after its 23:58 JST publication; June 6 release/free-stream report through July 5. The 2007 player cards do not surface the current retrospective Chronicle.
- The official current Chronicle, directly reopened, lists Chocolove お披露目 on March 31 and the Osaka tour finale on April 1. The March 24 official notice planned both dates. One April 1 observer describes a post-finale unit introduction and song performance. Preserve distinct dates and evidence; April 1 is not called the first reveal.
- S01, S2125 and S2126 directly reopened this turn. RBB source S26 failed current re-open; its historic retrieved_at 2026-10-25 stays unchanged. Central totals remain 2,181 sources / 2,303 claims / 1,639 group events; new central rows all zero; two existing group-event playability notes updated.
- Three source-limited event rosters list 中西里菜、秋元才加、宮澤佐江; nine scopes; two new runtime identities and one existing identity extended. No membership intervals, full-year rows, attendance, ticket/leave/travel, device success, member quote or member-player affection.
- Choices include follow, defer, read, check location/device, attempt stream, optional ordinary CD purchase, generic note and ignore. Interest weights and time costs are game assumptions. No purchase is necessary; a CD adds no event eligibility.
- H686 matrix: 8 wired / 0 runtime-verified. Static data/source/moment/member/version inspection only. No designated validator, typecheck, build, test, browser, gameplay, save or replay run. Backup: output/r15/backups/H686-2026-11-22-prewrite/ (19 prewrite files + manifest). H685 manifest literal backslash-n tail repaired and parseable.
- Next: H687, a different 2007 family: source-bounded research and runtime path for the June 3 first women-only theater performance. Keep announced application window, eligibility, as-run attendance and player access separate.
`;
const sourceInventoryBlock=`# H686｜Chocolove公告、現場目擊與串流來源重用

- 重用AKB15-S01、S26、S2125、S2126及既有C2239與大阪／串流group events；中央沒有新增source、claim、event、member-event或member-year row。來源／claim／event總數2,181／2,303／1,639。
- S01、S2125及S2126本輪直開並更新檢索日；S26直接重開失敗，不更新retrieved_at，舊source row的過往直接閱讀註記保留。
- 官方現行Chronicle回顧列3/31 Chocoloveお披露目；4/1同期一位作者記最終場後的介紹與演唱。回顧資料不進入2007玩家可知卡；兩個日期不合併。
- 三張runtime cards各有三個事件限定名單scope，新增runtime identities 2、既有identity延伸1；不形成正式入退籍區間或member-year。
- 玩家只可跟進、延期、讀報、核對串流條件、嘗試播放或略過；不記錄門票、到場、成功播放或成員私人回應。詳見[H686報告](${report})與[manifest](${manifestPath})。
`;
const qaBlock=`# 最新runtime切片狀態：H686（growth-0.37；尚未實玩驗收）

H686矩陣8條準則標記為程式接線、0條runtime verified。S01、S2125、S2126本輪直接開啟；S26 RBB TODAY來源本輪重開失敗並保留舊retrieved_at。中央sources／claims／events總數為2,181／2,303／1,639，新增中央列0／0／0／0／0；moments新增3，事件限定成員scope 9。只作靜態巡讀，未跑R15 validator、typecheck、build、tests、browser、gameplay、save/replay，因此不是實玩或存檔通過。

詳見[H686研究報告](${report})、[manifest](${manifestPath})及[可玩切片矩陣](config/qa/playable-slice-matrix.json)。完整事件／成員人年分母仍未知，整體完成率null。
`;

const blocks={
  'README.md':readmeBlock,
  'PROGRESS.md':progressBlock,
  'TASKS.md':tasksBlock,
  'CODEX_HANDOFF.md':handoffBlock,
  'DEBUG_HANDOFF.md':debugBlock,
  'SOURCE_INVENTORY.md':sourceInventoryBlock,
  'QA_REPORT.md':qaBlock
};
const topHeaders={
  'README.md':['# 最新切片：H685','## 上一切片：H685'],
  'PROGRESS.md':['# 最新進度 H685','## 上一切片 H685'],
  'TASKS.md':['# H685｜','## 上一切片 H685｜'],
  'CODEX_HANDOFF.md':['# 最新交接 H685','## 上一交接 H685'],
  'DEBUG_HANDOFF.md':['# H685 debug handoff','## Previous slice H685 debug handoff'],
  'SOURCE_INVENTORY.md':['# H685｜','## 上一批 H685｜'],
  'QA_REPORT.md':['# 最新runtime切片狀態：H685','## 上一runtime切片狀態：H685']
};
for(const [file,block] of Object.entries(blocks)){
  const heading=block.split('\n')[0];
  let text=read(file);
  if(text.includes(heading))throw new Error(`${file}: H686 handoff already recorded; stop rather than duplicate.`);
  const [from,to]=topHeaders[file];
  text=replaceOnce(text,from,to,file);
  if(file==='PROGRESS.md')text=replaceOnce(text,'- **下一步：** 挑2007年不同題材family；限制2–3個既有候選，先看有來源的最小可玩切片，不硬湊個人事件或人年。','- **後續：** H686已沿既有Chocolove題材接成公告、同期現場報告與免費串流三段；下一批改走不同事件family。',file);
  if(file==='TASKS.md'){
    text=replaceOnce(text,'- [ ] 6條程式接線、0條runtime verified；未跑研究validator、typecheck、build、test、browser、gameplay、save/replay。使用者未要求驗收，實玩與存檔仍pending。','- [x] H685已接線6條、0條runtime verified；沒有跑研究validator、typecheck、build、test、browser、gameplay、save/replay。',file);
    text=replaceOnce(text,'- [ ] 整體分母unknown；下一切片選別的事件family並限制2–3候選。','- [x] H685的全史／人年分母仍unknown；H686已沿不同事件路徑接續。',file);
  }
  write(file,`${block}\n${text}`);
}
console.log(JSON.stringify({
  matrix_feature:feature.id,
  criteria:feature.acceptance.length,
  documents:Object.keys(blocks),
  current_version:matrix.engine_version,
  frozen_sha256:manifest.frozen_sha256,
  h685_manifest_repaired_and_json_parsed:true
},null,2));
