import fs from 'node:fs';

const prepend=(path,marker,text)=>{
  let old=fs.readFileSync(path,'utf8');
  if(old.startsWith(marker))return;
  fs.writeFileSync(path,text+'\n---\n'+old,'utf8');
};
const renameFirst=(path,from,to)=>{
  let s=fs.readFileSync(path,'utf8');
  if(s.includes(to))return;
  if(!s.includes(from))throw new Error(`Missing heading in ${path}: ${from}`);
  fs.writeFileSync(path,s.replace(from,to),'utf8');
};

renameFirst('PROGRESS.md','# H731 最新進度｜','# 歷史進度 H731｜');
renameFirst('README.md','# 最新版本｜H731 active growth-0.81','# 歷史版本｜H731 active growth-0.81');
renameFirst('CODEX_HANDOFF.md','# 最新交接 H731｜','# 歷史交接 H731｜');
renameFirst('DEBUG_HANDOFF.md','# 最新Debug交接 H731｜','# 歷史Debug交接 H731｜');
renameFirst('TASKS.md','# 最新任務狀態 H731','# 歷史任務狀態 H731');
renameFirst('SOURCE_INVENTORY.md','# H731來源狀態｜','# 歷史來源狀態 H731｜');
renameFirst('RESEARCH_REPORT.md','# H731研究批次｜','# 歷史研究批次 H731｜');

const progress=`# H732 最新進度｜2010–2011《日本レコード大賞》獎季與個人回聲

## 基線 → 本輪新增 → 實際驗證 → 下一入口

H731基線：active .81／moments v71／members v42、Playable148、History586/586/62/521/2/0、reserve18/50 → 重開4筆既有來源，補做2010《Beginner》獎項提名／結果互動及2011《フライングゲット》官方結果moment；新增1 moment、9 response、20 criteria，未新增任何史料列／成員列／人年credit → 凍結.81後升級.82；修正save schema漏列.81並確保.80仍在allowlist；專項static audit 30/30 PASS；R15 433/654 PASS、221 FAIL，對照H731新增0／清除0，H119/H624 PASS → active .82／v72／v42、Playable149、History586/586/63/520/2/0，runtime verified仍0。下一入口：從剩餘已索引題材最多比較3項，優先下一個不同年段的單曲／成員公開工作／劇場互動，確認可支撐的重複事件family後再作一個小切片，不擴大全庫搜索量。

## 已完成

- 來源：重開日本作曲家協會第52、53回官方結果，以及MANTANWEB 2010-11-20會前報道與12-30同日報道。保留「Beginner」優秀作品賞與EXILE「I Wish For You」最高大賞分開；2011「フライングゲット」獲第53回最高大賞。
- 玩法：沿用2010提名／結果moments；新增2011結果新聞moment。接入9個免費選擇，涵蓋保存、比較、延期、不同個人感受與新粉後入坑；2011 callback只在玩家有前一年的個人記憶時成立。生活提示使用年齡、學業、輪班／工作、家庭安排與地域；不推定TBS收視、出席、消費、投票或普遍粉絲反應。
- 資料：重用S1444/S1445/S1446/S972及C1451/C1452/C968；source／claim/group-event/member-event/member-year新增均0，人年credit 0。2010、2011 central event rows維持research_only；reserve18/50不變。
- 凍結/相容：.81固定於src/sim/engine-v81.ts及src/sim/akb-life-v81.ts；active .82、moments v72、members v42、schema1；.81四路dispatcher與舊版本allowlist靜態核對通過。

## 計數、界線與下一步

- Playable149；H732 20 criteria全部code-wired、runtime verified0。History586列／586 checks／63 partial／520 gap／2 reference-only／0 runtime verified。
- R15終輪433/654 PASS、221 FAIL；與H731 failure set相同，新增0／清除0；H119/H624 PASS。R15是全庫研究驗證，不是玩法測試。
- 已知member-year 1,330列／526列達研究參考線／1,688 assignment slots；完整分母與整體完成率unknown。此次不新增人年credit。
- 專項QA與寫前備份見output/h732/及output/h732/prewrite-2026-11-23/manifest.json。未跑TypeScript、build、tests、browser、gameplay、save/load、舊save或replay。
- 下一步最多比較3個既有索引事件家族，先依年代、已有moment及成員年度記錄去重；團體共用工作可支援有證據的成員，但不把同一集節目拆成多個個人事件，亦不為配額硬湊。
`;
prepend('PROGRESS.md','# H732 最新進度',progress);

const readme=`# 最新版本｜H732 active growth-0.82

H732將《Beginner》在2010年入選第52回「優秀作品賞」、正式結果由EXILE「I Wish For You」取得最高大賞，以及2011年《フライングゲット》獲第53回大賞串成獎季互動。玩家可以留意候選、分辨兩種獎項、延期讀結果，或在後一年把先前記憶接成個人回聲；新飯可以直接從2011年第一次接觸。學生、輪班者、工作者、家庭照顧者與不同地域都有不同時間／媒體提示，但不推定TBS實際收視、成員出席或全體粉絲共同感受。

Active growth-0.82.0／moments v72／members v42／save schema 1；.81與.80舊版本均保留。H732新增1個moment、9個response、20項靜態criteria；重用4筆來源、3項claim與既有獎項event rows，沒有新增central source／claim／event／member-event／member-year或credit。H732靜態audit 30/30 PASS；R15 433/654 PASS、221 FAIL，對照H731新增0／清除0；H119/H624 PASS。Playable149；History586/586/63/520/2/0；候選池18/50；已知人年1,330／526／1,688，完整分母及overall完成率unknown。runtime verified0；save版本路由只靜態檢查，未實載舊save。

詳見[H732研究](docs/research/akb-2010-record-award-runtime-h732.md)、[靜態QA](docs/qa/h732-record-award-report.md)、[來源索引](SOURCE_INVENTORY.md)、[進度](PROGRESS.md)及[交接](CODEX_HANDOFF.md)。
`;
prepend('README.md','# 最新版本｜H732',readme);

const handoff=`# 最新交接 H732｜growth-0.82：2010《Beginner》獎季至2011《フライングゲット》

- Active .82／moments v72／members v42／schema1；.81固定於` + '`src/sim/engine-v81.ts`及`src/sim/akb-life-v81.ts`' + `；舊版dispatcher保留。H732沿用兩個2010獎項moment，加入2011-12-30結果moment、9個response、20 criteria。
- 重開S1444/S1445/S1446/S972；重用C1451/C1452/C968與既有2010/2011 group event。結果：2010「Beginner」獲優秀作品賞，EXILE「I Wish For You」取得最高大賞；2011「フライングゲット」取得第53回大賞。預定TBS直播不證實玩家可收視。
- callback只會連接此前個人選擇的memory；新飯可從2011開始。沒有投票、消費、入場、成員出席／反應、全體粉絲情緒推定。
- 新增source／claim/event/member-event/member-year及credit均0；兩個中央獎項family維持` + '`research_only`' + `；reserve18/50、known member-years1,330/526/1,688不變。
- H732 static audit 30/30 PASS；R15 433/654 PASS、221 FAIL；失敗集合對照H731新增0／清除0，H119/H624 PASS。輸出見` + '`output/h732/static-audit-2026-11-23.json`' + `與` + '`output/h732/r15-diff-2026-11-23.json`' + `。
- ` + '`src/sim/save.ts`' + `已列入growth-0.82及.81／.80舊版本；路由與allowlist只靜態核對，沒有實載舊存檔。未跑TypeScript、build、tests、browser、gameplay、save/load或replay。

## 下一入口

從現成candidate與官方single／工作／公演索引最多比較3個family，選不同年段且可補生活條件的題材；先確認舊runtime是否已接線，最多新增一個有來源的短互動，不增加無界 research backlog。
`;
prepend('CODEX_HANDOFF.md','# 最新交接 H732',handoff);

const debug=`# 最新Debug交接 H732｜growth-0.82

- Active .82／moments v72／members v42／schema1；.81快照SHA見` + '`output/h732/frozen-v81-sha256.json`' + `；備份manifest在` + '`output/h732/prewrite-2026-11-23/manifest.json`' + `。
- ` + '`src/sim/akb-life.ts`' + `載入moment v72；新增2011結果卡，並為2010兩個既有獎季moment與2011結果接入9個typed response、interest accounting、handler和delayed memory path。僅靜態檢視。
- .82四路dispatcher指向凍結.81；save schema 1 enum及錯誤提示接受.82、.81、.80與歷史別名。逐項名稱／路由靜態檢查通過，未跑save/load或replay。
- 2010與2011中心event仍為` + '`research_only`' + `；只在QA matrices記錄partial mechanism。新增member roster、member-event/year/credit均0。
- H732 static audit 30/30 PASS；R15終輪433/654 PASS、221 FAIL，對照H731新增0／清除0，H119/H624 PASS。未跑TypeScript、build、tests、browser、gameplay、save/load、舊save或replay。
`;
prepend('DEBUG_HANDOFF.md','# 最新Debug交接 H732',debug);

const tasks=`# 最新任務狀態 H732

- [x] 按H731有限候選比較，接回已索引的2010《Beginner》獎項arc，並新增2011《フライングゲット》官方結果moment。
- [x] 重開S1444/S1445/S1446/S972；提名、兩種獎項結果、預定直播與地方媒體可達性分開記錄。
- [x] 接入9個免費choices、學生／輪班／工作／家庭／地域提示及有條件個人memory callback；新飯可由2011首次接觸。
- [x] 凍結.81、啟用.82／v72／v42／schema1，保留舊engine route及save allowlist。
- [x] 沿用現有sources／claims／events；無成員名冊、人年credit或新central history row；更新H347為partial mechanism。
- [x] H732靜態audit 30/30 PASS；R15終輪433/654 PASS、221 FAIL，對照H731新增0／清除0，H119/H624 PASS。
- [ ] H732未實玩；不要把code-wired稱作playtested。未跑TypeScript/build/tests/browser/gameplay/save/load/舊save/replay。
- [ ] 下一輪最多比較3個已索引family，優先不同年段的必納single、公開工作或劇場內容；先去重再決定是否建立新moment。
- [ ] 持續核對1–7期每人5項、歷代神8每人8項為來源覆蓋參考，不硬湊個人事件；可共享有來源團體工作但不重複計數。
`;
prepend('TASKS.md','# 最新任務狀態 H732',tasks);

const source=`# H732來源狀態｜2010–2011日本レコード大賞

- **AKB15-S1444**：[日本作曲家協會第52回官方結果](https://www.jacompa.or.jp/record/52.php)，2026-11-23直接重開。2010-12-30結果列AKB48「Beginner」為十項優秀作品賞之一，EXILE「I Wish For You」為最高大賞得主。
- **AKB15-S1445**：[MANTANWEB 2010-11-20會前名單](https://mantan-web.jp/article/20101119dog00m200054000c.html)，2026-11-23直接重開。列十項優秀作品賞候選及原定12月30日新國立劇場、18:30 TBS系直播；這些是會前安排，不證明實際收視。
- **AKB15-S1446**：[MANTANWEB 2010-12-30同日報道](https://mantan-web.jp/article/20101230dog00m200014000c.html)，2026-11-23直接重開。支持最終審查於新國立劇場舉行及スマイレージ獲最優秀新人賞；不支持AKB個別出演或觀看。
- **AKB15-S972**：[日本作曲家協會第53回官方結果](https://www.jacompa.or.jp/record/53.php)，2026-11-23直接重開。列2011-12-30 AKB48「フライングゲット」為日本レコード大賞本賞得主。
- 重用C1451/C1452/C968、既有2010/2011 group events；central rows及成員／人年credit新增0。H732 gameplay routing and QA詳見[H732研究](docs/research/akb-2010-record-award-runtime-h732.md)、[QA](docs/qa/h732-record-award-report.md)及` + '`output/h732/' + `。
`;
prepend('SOURCE_INVENTORY.md','# H732來源狀態',source);

const research=`# H732研究批次｜2010《Beginner》獎季與2011大賞回聲

從H731保留的獎項候選中選擇《Beginner》獎季。直接重開官方第52、53回結果檔案及MANTANWEB兩篇同期報道；核清2010年「優秀作品賞」與最高大賞是兩種結果。用戶例子中的故事方向可供敘事參考，但獎項名次、新聞時點及玩家直播接收均依來源分層。2011「フライングゲット」的獲獎只在玩家曾作2010選擇時形成個人前後回聲；新粉可以由2011首次接觸。

H732重用4個來源、3項claim與既有group events，新增1 moment／9 response／20 criteria，central source／claim／event／member-event／member-year和credit均0。Active .82／v72／v42；Playable149；History586/586/63/520/2/0；reserve18/50；已知人年1,330／526／1,688、完整分母unknown。靜態audit30/30 PASS；R15終輪433/654 PASS、221 FAIL，對照H731新增0／清除0；runtime verified0。

詳見[H732研究](docs/research/akb-2010-record-award-runtime-h732.md)、[QA](docs/qa/h732-record-award-report.md)、[交接](CODEX_HANDOFF.md)。
`;
prepend('RESEARCH_REPORT.md','# H732研究批次',research);

console.log('Updated H732 project handoff, source inventory and reports.');
