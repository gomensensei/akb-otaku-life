import fs from 'node:fs';

const read=p=>fs.readFileSync(p,'utf8');
const write=(p,s)=>fs.writeFileSync(p,s,'utf8');
const block=`# H729 最新進度｜2012「ウェイティング公演」制度、Team B 初日名單與隊名回響

## 基線 → 本輪新增 → 實際核對 → 下一入口

H728基線：active .78／moments v68／members v40、Playable145、History583/583/59/521/2/0、候選池20 families／64 leads → 本輪重開三份AKB48官方公告，接入4個日期遭遇、12個response及18項acceptance；新增2 source／3 claims，重用3 group event及16筆scheduled-only member-event，新增member-event、member-year及credit均0；candidate退休1 family／12 leads → H729 static audit 29/29 PASS；指定R15 validator為433/654 PASS、221 FAIL，失敗集合與H728基線完全相同，新增0／清除0 → active .79／v69／v41、Playable146、History584/584/60/521/2/0、reserve19/52；runtime verified 0，overall及完整人年分母null。下一入口：從已索引的19/52候選中最多比較3項，優先選可迅速落成、能同時推進玩家玩法與AKB核心史實的不同題材。

## 已完成

- 官方來源直接重開：[10月7日新Team制度與ウェイティング公演公告](https://www.akb48.co.jp/news/detailpage/8387)、[10月21日三隊初日與Team B預定16人名單](https://www.akb48.co.jp/news/detailpage/8557)、[11月19日新隊名稱公告](https://www.akb48.co.jp/news/detail.php?id=8861)。S668另記錄本輪重開時間。
- 修正H729最初資料套用曾把稍後主張併入舊事件列：已恢復H624的10/21排程和H119的11/1生效／11/19得知邊界，並讓R15明確允許共享S668上的H729 claim C2315，同時保留H119原九項claim檢查。
- 10月7日與10月21日資訊分開：10/7首次公開新隊及每場16人輪替計畫；研究生維持研究生公演、不代役正規隊是10/21才公布的補充，不提前顯示。
- Team B預定名單為16名官方日文姓名，可按既有熟悉度門檻自選一位、延期或略過；11/3只記官方原先排程，未宣稱演出完成、最終cast、購票、入場或觀演。
- 11/19可作新飯首次接觸入口；老飯只有在先前自行讀過公告時才得到個人回響。沒有實名成員私人回應或消費即成功設定。
- Runtime .79／moments v69／members v41／schema1；凍結.78。四個舊engine dispatcher和schema版本字串只靜態檢查；沒有讀舊save。
- H729 static audit：29/29 PASS，輸出位於output/h729/static-audit-2026-11-23.json。寫前26檔備份及凍結v78 SHA位於output/h729/prewrite-2026-11-23。

## 計數與限制

- Playable146；H729有18項static criteria，runtime verified 0。
- History584列／584 checks／60 partial／521 gap／2 research-only／0 runtime verified；overall完成率null。
- 候選池20/64→19/52。已知member-year 1,330列／526列達用戶下限／1,688索引assignment slots；full denominator null，不能把退休lead算人年credit。
- Team B 11/3實際是否完演、完演cast與逐人出席未由此三頁確認，保留unknown。
- R15研究validator 433/654 PASS、221 FAIL；與H728基線失敗集合逐條對照，新增0／清除0。R15為全庫資料驗證且exit code 1，不能稱全庫通過；H119和H624兩項歷史檢查均通過。跑前輸入檔12/12備份雜湊清單見output/h729/pre-validator-fix-2026-11-23/manifest.json。

## 驗收界線

已做來源、資料連結、版本dispatchers／save allowlist字串、名冊和矩陣靜態核對。未跑TypeScript、build、tests、browser、gameplay、save/load、舊save或replay；不得稱為已編譯、已實玩或存檔相容實測。

---
`;
const prepend=(file,marker,content)=>{let s=read(file);if(s.startsWith(marker)){const end=s.indexOf('\n---\n');if(end<0)throw new Error('Missing H729 block terminator in '+file);write(file,content+s.slice(end+5));return;}if(file==='PROGRESS.md')s=s.replace('# 最新進度 H728｜','# 歷史進度 H728｜');if(file==='README.md')s=s.replace('# 最新版本｜H728','# 歷史版本｜H728');if(file==='RESEARCH_REPORT.md')s=s.replace('# H728研究批次','# 歷史研究批次 H728');if(file==='SOURCE_INVENTORY.md')s=s.replace('# H728來源狀態','# 歷史來源狀態 H728');if(file==='CODEX_HANDOFF.md')s=s.replace('# 最新交接 H728｜','# 歷史交接 H728｜');if(file==='DEBUG_HANDOFF.md')s=s.replace('# 最新Debug交接 H728｜','# 歷史Debug交接 H728｜');write(file,content+s);};

const readme=`# 最新版本｜H729 active growth-0.79

H729把2012年新Team與「ウェイティング公演」官方公告接成4個可選日期遭遇：10月7日制度、10月21日Team B預定16人名單、11月3日原定初日日期、11月19日「梅田チームB」名稱。玩家可以按自己的年齡、學業／工作、輪班、居住地、家庭資源及日程讀消息、比較、保存、選擇成員、延期或略過。11月3日仍只視作排程，不推定完演或出席。

Active growth-0.79.0／moments v69／members v41／save schema 1；.78已凍結。新增2筆官方source、3項claim；重用3個group events與16筆既有scheduled-only member events，沒有新增member-event、人年列或credit。H729 static audit 29/29 PASS；R15 validator 433/654 PASS、221 FAIL，失敗集合與H728基線相同；runtime verified仍0。

Playable146；History584 rows／584 checks／60 partial／521 gap／2 research-only／0 runtime。候選reserve19 families／52 leads；已知人年1,330／526／1,688，完整人年分母及overall完成率null。詳見[H729研究](docs/research/akb-2012-team-b-waiting-stage-runtime-h729.md)、[靜態QA](docs/qa/h729-team-b-waiting-report.md)、[來源索引](SOURCE_INVENTORY.md)、[進度](PROGRESS.md)與[交接](CODEX_HANDOFF.md)。

---
`;
const report=`# H729研究批次｜2012新Team與「ウェイティング公演」

本批重開AKB48官方2012-10-07新Team公告、10-21三隊初日及Team B預定16人名單、11-19隊名公告。把正式制度首次公開、研究生公演規則補充和後來命名按各自可知日期分開，建立4個optional遭遇、12種response和18項靜態criteria。Team B初日名單恰為官方16個starting names；不當完整Team B名冊或完演cast。

新增2筆source／3筆claim；重用3筆group-event及16筆member-event；無新增member-event、人年或人年credit。候選池20/64→19/52；已知人年1,330／526／1,688不變，full denominator與overall完成率null。H729 static audit 29/29 PASS；R15研究validator 433/654 PASS、221 FAIL且與H728失敗集合完全相同；runtime verified 0。

詳細來源、玩家路徑與日期限制見[H729研究稿](docs/research/akb-2012-team-b-waiting-stage-runtime-h729.md)、[QA](docs/qa/h729-team-b-waiting-report.md)及[runtime manifest](data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h729.json)。

---
`;
const sourceInventory=`# H729來源狀態｜2012新Team及ウェイティング公演

- **AKB15-S2319**：[AKB48官方2012-10-07新チーム体制発足公告](https://www.akb48.co.jp/news/detailpage/8387)，2026-11-23直接重開。新Team於11月1日開始；新原創公演之前，各隊討論既有歌曲編成等待公演；每場預定16人且計畫輪替。未證逐場最終名單或觀眾參與。
- **AKB15-S668**：[AKB48官方2012-10-21初日公告](https://www.akb48.co.jp/news/detailpage/8557)，2026-11-23重新開啟。列出三隊初日與各16名starting members；Team B預定11月3日18:30。補充研究生會繼續研究生公演、不代役正規隊伍。此為預定名單與規則，不證Team B當晚完演或逐人上台。
- **AKB15-S2320**：[AKB48官方2012-11-19新チーム呼称公告](https://www.akb48.co.jp/news/detail.php?id=8861)，2026-11-23直接重開。新隊稱「梅田チームB」，前一代稱「柏木チームB」。只證公告中的稱呼。

Claims：C2313（10/7新Team與Waiting Stage計畫）、C2315（10/21研究生公演規則）、C2314（11/19隊名）。團體事實可作玩家讀報；不推定收看、入場、完整名單、完成演出或私人互動。

---
`;
const tasks=`# 最新任務狀態 H729

- [x] 從候選池最多比較3項並選定2012新Team B「ウェイティング公演」家族。
- [x] 直接重開3份官方頁，將日期、16人預定名單、每場輪替規則、研究生安排和隊名分開建模。
- [x] 接入4個日期遭遇、12種response、18項靜態criteria；16名自選名冊具延期／略過路徑。
- [x] 凍結.78並升級.79／v69／v41；schema1舊版本字串及四路dispatcher靜態保留。
- [x] 建立research、QA、manifest、candidate reconciliation與static audit；29/29 PASS。
- [x] 備份輸入後執行指定R15 research validator；433/654 PASS、221 FAIL，與H728失敗集合相同，新增0／清除0；H119及H624均PASS。
- [ ] 完成R15後按19 families／52 leads最多比較3項，優先推進可玩核心且高確定性的下一題材；不無界追料。

禁止把研究validator當runtime驗收；不要跑build、tests、browser、gameplay、save/load、舊save或replay。

---
`;
const inventory=`# 最新交接 H729｜growth-0.79：「ウェイティング公演」制度及Team B初日名單

- Active .79／moments v69／members v41／schema1；凍結.78。新增2 source、3 claims，新增4日期遭遇、12 responses、18靜態criteria；重用3 group events及16既有scheduled-only member-event，member-year credit0。
- 官方S2319/S668/S2320於2026-11-23直接重開。分開10/7制度首次公告、10/21研究生公演規則及Team B 16人預定名單、11/3排定日期、11/19隊名。來源未確認Team B當晚完演，故不寫成as-run。
- node scripts/audit-h729-static.mjs：29/29 PASS；output/h729/static-audit-2026-11-23.json。寫前26檔與frozen .78 hashes見output/h729/prewrite-2026-11-23。
- Playable146；History584/584/60/521/2/0；候選19/52；known member-years1,330／526／1,688；full denominator null；runtime verified0。
- R15研究validator：433/654 PASS、221 FAIL，對照H728基線後新增0／清除0；H119與H624均通過。跑前12檔雜湊清單見output/h729/pre-validator-fix-2026-11-23/manifest.json。

---
`;
const debug=`# 最新Debug交接 H729｜growth-0.79

- Frozen engine-v78.ts／akb-life-v78.ts於H729寫前封存，SHA在output/h729/prewrite-2026-11-23/frozen-v78-sha256.json；寫前26檔備份在同目錄manifest。
- Active .79採moments v69、members v41；Team B名單16個canonical IDs加上僅限該事件與有效日期的event scopes。來源、scheduled status、16個既有member-event false flags及沒有新增人年均靜態核對。
- .79的create/resources/choiceReason/command四處新增.78 route，.77舊route保留；schema1目前接受66個previous engine aliases。只比對字串／模組，未載入存檔。
- node scripts/audit-h729-static.mjs：29/29 PASS，輸出output/h729/static-audit-2026-11-23.json。指定R15 validator 433/654 PASS、221 FAIL，與H728基線失敗集合相同，H119/H624均PASS。
- Playable146；History584/584/60/521/2/0；runtime verified0。不得把code-wired當作遊戲已測。
- 尚未執行TypeScript、build、unit、browser、gameplay、save/load、舊save或replay。

---
`;

prepend('README.md','# 最新版本｜H729',readme);
prepend('RESEARCH_REPORT.md','# H729研究批次',report);
prepend('SOURCE_INVENTORY.md','# H729來源狀態',sourceInventory);
prepend('TASKS.md','# 最新任務狀態 H729',tasks);
prepend('PROGRESS.md','# H729 最新進度',block);
prepend('CODEX_HANDOFF.md','# 最新交接 H729',inventory);
prepend('DEBUG_HANDOFF.md','# 最新Debug交接 H729',debug);
console.log('H729 README, research index, source inventory, tasks, progress and handoffs updated.');
