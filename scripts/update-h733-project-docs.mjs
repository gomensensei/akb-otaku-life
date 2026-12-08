import fs from 'node:fs';

const read=p=>fs.readFileSync(p,'utf8');
const write=(p,s)=>fs.writeFileSync(p,s,'utf8');
function replaceTop(path,pattern,replacement,label){
  const text=read(path),match=text.match(pattern);
  if(!match)throw new Error(`${label}: current top section not found in ${path}`);
  write(path,text.replace(pattern,replacement));
  return match[0];
}

const currentReadme=`# 最新版本｜H733 active growth-0.83

H733把既有2010-12-20 ORICON年間ランキング新聞卡接上三個可選回應：讀年度榜、分清作品枚數／金額／歌手總額三種榜，或只保存公布日與榜期。榜期保留原文2009-12-28付至2010-12-20付；同期約數歸因MANTANWEB。12月30日《Beginner》唱片大賞結果只會接上玩家先前讀過榜單的個人記憶，不把榜單與獎項寫成因果。三個選項免費，按學業、輪班、工時、家庭和日本境內地域提示；海外不會被假定即時接觸這張日本榜單。

Active growth-0.83.0／moments v72／members v42／save schema 1；凍結.82並保留舊版路由與schema aliases。H733新增3個response、16項criteria，沒有新增moment或年份。重用2個來源與2項claim，只更新來源重開 metadata；中央source／claim／event／member-event／member-year與人年credit新增均0。靜態audit 18/18 PASS；R15 433/654 PASS、221 FAIL，對照H732新增0／清除0，H119/H624/H347 PASS。Playable150；History588/588/64/521/2/0；reserve18/50；已知人年1,330／526／1,688，完整分母及整體完成率unknown。runtime verified仍0；沒有實玩或存檔實載。

詳見[H733研究](docs/research/akb-2010-oricon-annual-chart-runtime-h733.md)、[QA](docs/qa/h733-oricon-annual-report.md)、[來源索引](SOURCE_INVENTORY.md)、[進度](PROGRESS.md)及[交接](CODEX_HANDOFF.md)。

---
`;
const readme=read('README.md');
const readmeRe=/^# 最新版本｜H732[\s\S]*?(?=\n---\n# 歷史版本｜H731)/m;
const oldReadme=readme.match(readmeRe)?.[0];
if(!oldReadme)throw new Error('README H732 top section missing.');
write('README.md',readme.replace(readmeRe,currentReadme+oldReadme.replace(/^# 最新版本｜H732/m,'# 歷史版本｜H732')));

const progress=`# H733 最新進度｜2010 ORICON 年度單曲榜與獎項回聲

## 基線 → 本輪新增 → 實際驗證 → 下一入口

H732基線：active .82／moments v72／members v42、Playable149、History587/587/63/521/2/0、reserve18/50 → 重開既有ORICON官方榜單公告及MANTANWEB同期報道；接入既有2010-12-20 moment的3個免費讀／比較／保存response，補上作品榜與歌手榜分類、生活條件提示和12月30日獎季個人記憶回聲；沿用2 sources／2 claims／1 group event，無新moment／年份／中央史料列／成員列／人年credit → 凍結.82後啟用.83並保留.82四路dispatcher、schema 1與70個歷史aliases；專項static audit 18/18 PASS；R15 433/654 PASS、221 FAIL，對照H732新增0／清除0，H119/H624/H347 PASS → active .83／v72／v42、Playable150、History588/588/64/521/2/0，runtime verified仍0。下一入口：從既有保留候選最多比較3個family，優先不同年份、來源足以支持的單曲／成員公開工作／劇場題材；用可用候選量封頂，不再無界搜尋。

## 已完成

- ORICON於2010-12-20公布第43回年間榜；榜期為2009-12-28付至2010-12-20付。官方公告列「Beginner」為單曲作品枚數與作品金額榜首，歌手總銷售榜首為嵐。MANTANWEB同期報道列「Beginner」及「ヘビーローテーション」前兩位，約數95.4萬／71.3萬枚、作品金額約12.4億円及AKB48四作入前十均歸因該報道。
- 3個typed response接入既有興趣／記憶handler；時間成本1–2小時、遊戲金錢成本0；可略過。年齡、輪班、工時、家庭照顧與東京都／大阪府／日本其他地域提示不推定玩家已收聽、購買、收看或追星。
- 沿用moment仍限日本境內即時遭遇。來源沒有證明2010年跨境媒體可達，因此海外玩家不會被此卡假定觸及；可由未來有來源的海外報道／回顧另行入坑。
- 曾選年度榜回應的玩家，到2010-12-30結果可見個人讀報先後；同一首歌進入榜單和獎項是兩種制度，互不造成。2011回聲仍有無前置記憶的新飯路線。
- 來源重開：AKB15-S1450/S1451、claims C1456/C1457；沒有新增source／claim/event/member-event/member-year或credit。Central event仍\`research_only\`。

## 計數、界線與下一步

- H733 16項criteria全列於runtime manifest，所有\`runtime_verified=false\`。活躍moments目錄仍344張；H733未加卡。Playability/history矩陣及研究行數已同步。
- \`node scripts/audit-h733-static.mjs\`：18/18 PASS。\`node scripts/validate-r15-research.mjs\`：433/654 PASS、221 FAIL；和H732寫前baseline的failure set一致，新增0／清除0；H119/H624/H347 PASS。R15 validator為全庫研究資料檢查，不是遊戲驗收。
- 已知member-year 1,330／526達參考下限／1,688 assignment slots；完整分母及全專案完成百分比unknown。Candidate reserve維持18 families／50 leads，不新增成員覆蓋credit。
- .82凍結快照、29檔寫前備份見\`output/h733/\`；R15差異見\`output/h733/r15-diff-2026-11-23.json\`。
- 沒有執行TypeScript、build、tests、browser、gameplay、save/load、舊save或replay；不能稱為runtime／存檔實驗通過。若後續運行需相應授權／驗收條件，先遵守該限制。
- 下一入口：最多比較3個已索引題材，先按「必納單曲／榜單／工作→已有人年覆蓋→來源品質」排序，再選一個不同類型的小切片。不得把同一團體題材重複算成成員個人事件；代表工作不足者可共享有來源的團體工作，但不硬湊。

---
`;
const progressRe=/^# H732 最新進度[\s\S]*?(?=\n---\n# 歷史進度 H731)/m;
const oldProgress=read('PROGRESS.md').match(progressRe)?.[0];
if(!oldProgress)throw new Error('PROGRESS H732 top section missing.');
write('PROGRESS.md',read('PROGRESS.md').replace(progressRe,progress+oldProgress.replace(/^# H732 最新進度/m,'# 歷史進度 H732')));

const tasks=`# 最新任務狀態 H733

- [x] 從已索引候選接入2010 ORICON年度單曲榜既有moment，不新建來源或事件列。
- [x] 直接重開ORICON官方公告及MANTANWEB同期報道；保留榜期、排名類別、約數和資料來源界線。
- [x] 加入讀榜、比較分類、保存日期三個免費／時間選項及學生、輪班、工作、家庭照顧和日本境內地域提示；不假設跨境新聞可達。
- [x] 連接年度榜與12月30日唱片大賞結果之間的條件式個人記憶；保持兩種制度互不造成，容許無前置記憶的新飯。
- [x] 凍結.82、啟用.83；保留.82四路舊版dispatcher及schema 1 aliases。
- [x] H733 16項criteria、Playable150、History588/588/64/521/2/0、candidate reserve18/50；H347保持gap，H732及H733各自partial。
- [x] H733 static audit 18/18 PASS；R15 433/654 PASS、221 FAIL，與H732 baseline新增0／清除0；H119/H624/H347 PASS。
- [ ] H733仍未實玩或實載存檔；runtime verified 0。沒有執行TypeScript/build/tests/browser/gameplay/save/load/replay。
- [ ] 下一輪從既有候選最多比較3個family，選一個不同年份／類型且來源足以支撐的必納single、成員公開工作或劇場題材。
- [ ] 1–7期每人5項及歷代神8每人8項仍是非強制來源覆蓋參考；團體共用工作可共享但不重複計數，不硬湊。

---
`;
const taskPath='TASKS.md',taskText=read(taskPath);
const taskRe=/^# 最新任務狀態 H732[\s\S]*?(?=\n---\n# 歷史任務狀態 H731)/m;
const oldTask=taskText.match(taskRe)?.[0];
if(!oldTask)throw new Error('TASKS H732 top section missing.');
const taskArchive=oldTask.replace(/^# 最新任務狀態 H732/m,'# 歷史任務狀態 H732').replace('更新H347為partial mechanism','H347保持gap；H732另立partial mechanism');
write(taskPath,taskText.replace(taskRe,tasks+taskArchive+'\n---\n'));

const codex=`# 最新交接 H733｜growth-0.83：2010 ORICON年度榜與獎季個人記憶

- Active .83／moments v72／members v42／schema1。growth-0.82快照固定於\`src/sim/engine-v82.ts\`、\`src/sim/akb-life-v82.ts\`；SHA見\`output/h733/frozen-v82-sha256.json\`。29檔H733寫前備份見\`output/h733/prewrite-2026-11-23/manifest.json\`。
- 沿用2010-12-20 ORICON年度單曲榜既有moment；新增3個免費／時間response，16項acceptance criteria。使用S1450/S1451、C1456/C1457，不增moment、available year、source／claim／central event／member-event／member-year或credit。
- 核心界線：榜期2009-12-28付至2010-12-20付；作品枚數／作品金額／歌手總額分開；95.4萬／71.3萬約數歸因MANTANWEB；不把件數說成買家或粉絲數。即時曝光沿用日本境內資格；不推定跨境新聞觸及。
- 年度榜選擇可接到2010-12-30《Beginner》獎項結果、再接2011回聲，但只保存玩家個人讀報先後；榜單與唱片大賞互不造成，新飯無前置記憶仍成立。
- H733 static audit 18/18 PASS。指定R15 validator 433/654 PASS、221 FAIL；相對H732基線新增0／清除0，H119/H624/H347 PASS。差異檔：\`output/h733/r15-diff-2026-11-23.json\`。
- Playable150；History588 rows/checks／64 partial／521 gap／2 reference-only／0 runtime-verified。H347仍gap，H732與H733各自partial。Active moments目錄344（H733新增0）；R15 current_runtime_snapshot 343是鎖定研究基線，勿當active目錄數。
- Candidate reserve18 families／50 assignment leads；已知人年1,330／526／1,688，full denominator null。Research-only不能充當玩法完成。
- 沒有跑TypeScript、build、tests、browser、gameplay、save/load、舊save或replay。\`.82\`路由及schema allowlist只靜態檢查，未實載存檔。

## 下一入口

按使用者要求加快到可玩核心：從18/50既有reserve最多比較3項，優先來源完整且和近輪獎項／榜單不同類型的必納單曲、成員公開工作或劇場事件；估量該年可用family後即封頂，不作無限追料。保留成員1–22期、1.5期、Team 8、選秀一致表與人年分母unknown；共享團體工作，不硬湊個人事件。

---
`;
const codexRe=/^# 最新交接 H732[\s\S]*?(?=\n---\n# 歷史交接 H731)/m;
const oldCodex=read('CODEX_HANDOFF.md').match(codexRe)?.[0];
if(!oldCodex)throw new Error('CODEX_HANDOFF H732 top section missing.');
write('CODEX_HANDOFF.md',read('CODEX_HANDOFF.md').replace(codexRe,codex+oldCodex.replace(/^# 最新交接 H732/m,'# 歷史交接 H732')));

const debug=`# 最新Debug交接 H733｜growth-0.83

- Active package 0.83／engine growth-0.83／moments v72／members v42／schema1。凍結.82 SHA見\`output/h733/frozen-v82-sha256.json\`；備份29檔見\`output/h733/prewrite-2026-11-23/manifest.json\`。
- \`src/sim/akb-life.ts\`沿用v72 moment chain。ORICON moment原已有\`audienceCountries:['JP']\`；本批保留日本境內即時接觸限定，不把無來源跨境可達性推定為既成玩法。
- H733新增三個typed response，接到choice construction、interest、event handler、personal memory及2010／2011 conditional callbacks；榜單和獎項無因果。程式只靜態核對，未編譯。
- \`engine.ts\`新增\`.82\` import與create/resources/choiceReason/command四路dispatcher，原.81及更早路由保留。Save schema仍1，前一版alias由69增加至70；白名單與錯誤文字靜態檢視，未load舊存檔。
- \`node scripts/audit-h733-static.mjs\`：18/18 PASS；\`node scripts/validate-r15-research.mjs\`：433/654 PASS、221 FAIL，和H732 failure set相同（new 0／cleared 0），H119/H624/H347 PASS。
- H733 R15明細：\`output/h733/r15-diff-2026-11-23.json\`。R15 \`current_runtime_snapshot.runtime_moment_count=343\`仍是H642/H573鎖定research baseline；active moments code目錄344，H733不增moment。
- Matrix：Playable150，History588/588/64/521/2/0，runtime verified0；H347 gap，H732/H733 partial mechanism。Candidate18/50、完整人年分母null。
- 僅允許本批專項靜態audit及R15 research validator；沒有執行TypeScript、build、tests、browser、gameplay、save/load、舊save或replay。

---
`;
const debugRe=/^# 最新Debug交接 H732[\s\S]*?(?=\n---\n# 歷史Debug交接 H731)/m;
const oldDebug=read('DEBUG_HANDOFF.md').match(debugRe)?.[0];
if(!oldDebug)throw new Error('DEBUG_HANDOFF H732 top section missing.');
write('DEBUG_HANDOFF.md',read('DEBUG_HANDOFF.md').replace(debugRe,debug+oldDebug.replace(/^# 最新Debug交接 H732/m,'# 歷史Debug交接 H732')));

const sourceEntry=`# H733來源狀態｜2010 ORICON年間ランキング

- **AKB15-S1450**：[ORICON株式会社官方新聞稿](https://www.oricon.jp/files/news/20101220.pdf)，2026-11-23直接重開。第43回年度榜於2010-12-20公布，榜期2009-12-28付至2010-12-20付；列「Beginner」為單曲作品枚數榜與作品金額榜第一，artist total sales第一為嵐；39,580間合作店是公司對其日／週／月榜資料網絡的說明，不是全市場普查。
- **AKB15-S1451**：[MANTANWEB同期報道](https://mantan-web.jp/article/20101219dog00m200034000c.html)，2026-11-23直接重開；頁面日期2010-12-20 04:00。列「Beginner」／「ヘビーローテーション」第一、二位，約95.4萬／71.3萬枚、作品別單曲銷售金額約12.4億円及四作入前十；以上為該篇媒體口徑，非買家或粉絲數。Pink Lady比較亦只歸因該篇同期報道。
- 重用C1456/C1457及既有年度榜moment／group event；source與claim只更新重開metadata，中央史料、人年與成員列新增0。玩法詳見[H733研究](docs/research/akb-2010-oricon-annual-chart-runtime-h733.md)、[QA](docs/qa/h733-oricon-annual-report.md)及R15差異\`output/h733/r15-diff-2026-11-23.json\`。即時moment仍限JP audience；跨境曝露unknown。

---
`;
const inv=read('SOURCE_INVENTORY.md');
if(!inv.startsWith('# H732來源狀態'))throw new Error('SOURCE_INVENTORY top H732 heading missing.');
write('SOURCE_INVENTORY.md',sourceEntry+inv);

const researchEntry=`# H733研究批次｜2010 ORICON年度單曲榜與分類讀報

沿用既有年度榜事件，不新增source／claim／group-event/moment row。直接重開ORICON 2010-12-20官方公告及MANTANWEB同期報道；保留公布日與榜期區別、作品枚數／作品金額／artist total sales三類差異，並把四作入前十、約95.4萬／71.3萬與Pink Lady的歷史比較限定為MANTANWEB報道口徑。作品枚數不推導獨立買家、粉絲、收聽或市場普查。

3個免費時間選項接入既有2010-12-20 moment，提供讀榜、比較分類、保存日期；選擇可在12月30日唱片大賞結果形成個人讀報先後回聲，但不建因果或普遍粉絲記憶。即時moment沿用日本境內資格；海外不假設讀到日本榜單，可由日後有來源的海外媒體或回顧內容入坑。使用者生活條件只改變虛構玩家提示。

H733沒有新增member-year、人年credit或central history rows。Active .83／v72／v42；Playable150；History588/588/64/521/2/0；reserve18/50。Static audit18/18 PASS；指定R15 research validator433/654 PASS、221 FAIL，對照H732新增0／清除0，H119/H624/H347 PASS。runtime verified0；未跑compile/build/test/browser/gameplay/save/load/replay。

研究限制與內容細節見[H733研究稿](docs/research/akb-2010-oricon-annual-chart-runtime-h733.md)、[QA](docs/qa/h733-oricon-annual-report.md)及[交接](CODEX_HANDOFF.md)。

---
`;
const report=read('RESEARCH_REPORT.md');
if(!report.startsWith('# H732研究批次'))throw new Error('RESEARCH_REPORT top H732 heading missing.');
write('RESEARCH_REPORT.md',researchEntry+report);

console.log('Updated H733 README, progress, task list, handoffs, source inventory and research report; preserved H732 archival sections.');
