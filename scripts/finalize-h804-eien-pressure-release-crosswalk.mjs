import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, x) => fs.writeFileSync(path.join(root, p), JSON.stringify(x, null, 2) + '\n', 'utf8');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, p))).digest('hex').toUpperCase();
const date = '2026-11-26';
const outputRoot = 'output/h804';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h804.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h804.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';
const validationPath = 'output/r15/research-validation.json';
const sourcesPath = 'data/research/2026-10-25-akb-milestones/sources.json';

const owner = read(ownerPath);
const budget = read(budgetPath);
const matrix = read(matrixPath);
const summary = read(summaryPath);
const current = read(validationPath);
const prior = read('output/h803/r15-current-after-h803.json');
const byName = new Map(current.checks.map((x) => [x.name, x]));
const missing = prior.checks.filter((x) => !byName.has(x.name));
const changed = prior.checks.filter((x) => {
  const next = byName.get(x.name);
  return next && JSON.stringify([x.status, x.reason ?? null]) !== JSON.stringify([next.status, next.reason ?? null]);
});
const added = current.checks.filter((x) => !prior.checks.some((y) => y.name === x.name));
if (missing.length || changed.length || added.length !== 1 || added[0].status !== 'PASS' ||
    current.checks.length !== 681 || current.passed !== 493 || current.failed !== 188 ||
    owner.id !== 'H804-2012-eien-pressure-release-roster-owner-credit') {
  throw new Error('H804 validation is not one new PASS with all 188 inherited failures and all H803 tuples unchanged.');
}
const validation = {
  status:'validated_with_188_inherited_failures',checks:current.checks.length,passed:current.passed,failed:current.failed,
  exit_code:1,previous_h803_checks_unchanged:prior.checks.length,previous_h803_status_reason_changes:changed.length,
  new_check:{name:added[0].name,status:added[0].status},runtime_verified:false,
};
owner.validation = validation;
budget.validation = validation;
const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === 'H804');
if (!checkpoint) throw new Error('H804 research checkpoint is missing.');
checkpoint.validation_result = '681 checks: 493 PASS, 188 unchanged inherited FAIL; H804-specific check PASS; validator exit 1 due to inherited failures.';
summary.h804.validation_status = validation.status;
summary.h804.validator_checks = validation.checks;
summary.h804.validator_passed = validation.passed;
summary.h804.validator_inherited_failures = validation.failed;
summary.h804.validator_new_or_changed_failures = 0;

// Preserve the two source-record snapshots before recording this direct source recheck.
const preManifestPath = `${outputRoot}/prewrite-2026-11-26/manifest.json`;
const preManifest = read(preManifestPath);
const sourceBackup = `${outputRoot}/prewrite-2026-11-26/${sourcesPath.replaceAll('/','__')}`;
if (!preManifest.files.some((x) => x.path === sourcesPath)) {
  fs.copyFileSync(path.join(root, sourcesPath), path.join(root, sourceBackup));
  const archived = { path:sourcesPath,bytes:fs.statSync(path.join(root,sourceBackup)).size,
    sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,sourceBackup))).digest('hex').toUpperCase() };
  preManifest.files.push(archived);
  preManifest.file_count = preManifest.files.length;
  write(preManifestPath, preManifest);
}
const sources = read(sourcesPath);
const oricon = sources.find((x) => x.id === 'AKB15-S659');
const official = sources.find((x) => x.id === 'AKB15-S662');
if (!oricon || !official) throw new Error('H804 reused sources are missing.');
oricon.retrieved_at = date;
const oriconRecheck = ' Directly reopened again for H804; lines naming the 14 AKB48 and two SKE48 selected members checked.';
if (!oricon.observed_via.includes(oriconRecheck.trim())) oricon.observed_via += oriconRecheck;
official.retrieved_at = date;
official.source_level = 'A_official_release_announcement_directly_opened';
official.observed_via = 'Directly reopened the official 2012-11-08 29th-single announcement for H804. Confirmed title, 島崎遥香 center, separate fan-voted Music Video Request top three, sister-group coupling songs, four Type variants and their listed prices. This is distinct from the September Janken selection event.';
write(sourcesPath,sources);
write(ownerPath,owner);write(budgetPath,budget);write(matrixPath,matrix);write(summaryPath,summary);

fs.mkdirSync(path.join(root,outputRoot),{recursive:true});
const afterPath = `${outputRoot}/r15-current-after-h804.json`;
const deltaPath = `${outputRoot}/validation-delta.json`;
write(afterPath,current);
write(deltaPath,{
  id:'H804-R15-validation-delta',created_at:date,
  before:{checks:prior.checks.length,passed:prior.passed,failed:prior.failed},
  after:{checks:current.checks.length,passed:current.passed,failed:current.failed,exit_code:1},
  old_checks_missing:missing.map((x)=>x.name),
  old_status_or_reason_changes:changed.map((x)=>({before:x,after:byName.get(x.name)})),
  new_checks:added,new_or_changed_failures:0,
  conclusion:'All 680 H803 status/reason tuples are unchanged. H804 adds one PASS. The 188 pre-existing failures remain and cause exit code 1.',
});

const report = `# H804｜2012「永遠プレッシャー」release roster 與玩家接觸路徑

## 基線 → 本輪新增 → 實際驗證 → 下一入口

H803 結束時有 1,377 個已知 member-year rows，最低／偏好 owner-topic assignment 缺額為 1,511／2,959。AKB15-C656 已記錄 2012 年第 29 張單曲及島崎遥香首次單曲 Center，但沒有接回完整選拔名單。H804 沿用既有 release／Music Video Request event，補上同日 ORICON 報道列明的 14 位 AKB48 選拔成員；兩位 SKE48 成員保留在完整團體名單，不造 AKB 人年。新增 13 條 owner、更新島崎遥香既有一條，共 14 位 AKB owners；沒有新增來源、claim、中央事件或人年列。

R15 驗證為 681 項：493 PASS、188 FAIL、exit 1。對照 H803 的 680 項，舊有 status/reason 全部不變；新增 H804 專項檢查 PASS，新增或改變失敗為 0。既有 188 項 FAIL 保留。

## 已核實的時間與作品資訊

[ORICON 同日賽後報道](https://www.oricon.co.jp/news/2016910/full/)記錄第 3 回じゃんけん大会於 2012-09-18 在日本武道館選出第 29 張單曲 16 人名單：14 位 AKB48 成員及兩位 SKE48 成員。這個結果已是另一個 event/topic；本批不把選拔比賽重算成 release。

[AKB48 官方公告](https://www.akb48.co.jp/news/detail.php?id=8753)於 2012-11-08 公布標題「永遠プレッシャー」、島崎遥香為 Center，並將「Music Video Request 2012」前三名 MV 納入 Type A–C DVD；三曲為「チームB推し」、「ファースト・ラビット」及「桜の花びら ～前田敦子 solo ver.～」。公告的商品資料列出 Type A–C 每款税込 1,600 円、Type D 1,470 円，並分別收錄 SKE48、NMB48、HKT48 的曲目。官方目錄及 AKB48 CAFE&SHOP 公告確認單曲於 2012-12-05 發售。

9 月猜拳、11 月公布商品細節、12 月發售可以組成延後回響：玩家可能在比賽後先記住島崎遥香，也可能到店內聽到歌才留意作品；有人會看「Music Video Request」結果，有人只選一種、有能力時購買、完全不買、靠朋友或稍後媒體接觸，亦有人略過。這些是可按年齡、收入、工作／上學時間、地區和媒體可及性改寫的虛構玩家處境，不代表任一 member 真有私人互動，也不假設海外商品或媒體可得。

## 名冊與 assignment 差額

- AKB48：14 位確切來源姓名全對應已存在的 canonical 2012 member-year；島崎遥香既有 release topic 重用，另外新增 13 列。SKE48 的木本花音及上野圭澄留在事件的完整 16 人名單，不列入 AKB 人年分母。
- 13 個新 owner-topic assignments 令最低差額由 1,511 降至 1,509（減 2），偏好差額由 2,959 降至 2,956（減 3）；沒有任何列跨過最低目標。這些是 known-row 缺額的變化，不是新增 13 個故事或整體完成度。
- Central event、sources、claims、member-year rows、runtime／playable events 新增均為 0。作品發售及 MV Request 仍是一個共享 event family；9 月猜拳結果仍由其原本 topic 表示。

## 驗收與凍結線

- Matrix 維持 619 rows／618 checks／0 fully verified／71 partial／525 gaps／26 reference-only／0 runtime；research checkpoints 60→61。
- 已知 member-year rows 1,377；完整分母、unique event-family need、整體完成百分比仍為 null。
- 凍結線 growth-0.90.0／moments v79／members v43／save schema 1。只更新 research/event-owner 索引，沒有改 runtime、save/replay 或介面；未跑 build、game、browser 或存檔測試。

## 下一入口

2012 年必納單曲的候選已足以開工：逐首對照 release、selection、MV、chart、campaign 及 owner topics，按 event-family 去重後，只挑仍缺來源或已核實 owner 的項目。勿把每個發售、MV、榜單拆成必然獨立卡片。
`;
const qa = `# H804 QA｜2012「永遠プレッシャー」release roster crosswalk

- Reopened same-day ORICON selection result and the official 2012-11-08 single details notice. ORICON names 14 AKB48 and two SKE48 finalists; only the 14 AKB48 canonical identities receive AKB member-year owner rows.
- Reused existing event, sources S659/S661/S662, and claims C653/C656. Updated official-source retrieval metadata after directly reopening the notice; added 0 source records, claims, or central events.
- Added 13 owner rows and enriched the existing 島崎遥香 release row. The event now has 14 unique AKB owners; SKE48 names remain in the complete roster only. The September Janken selection remains a separate shared topic.
- Measured gap change: minimum 1,511→1,509 (−2); preferred 2,959→2,956 (−3); zero rows crossed minimum. Member-year rows remain 1,377; full denominator null.
- R15: 493/681 PASS, 188 unchanged inherited FAIL, exit 1; all 680 H803 tuples unchanged; H804-specific check PASS; new/changed failures 0.
- Matrix 619/618, 61 research checkpoints, 0 runtime verified. No runtime/save/replay changes or gameplay acceptance.
`;
fs.writeFileSync(path.join(root,'docs/research/akb-2012-eien-pressure-release-roster-crosswalk-h804.md'),report,'utf8');
fs.writeFileSync(path.join(root,'docs/qa/h804-report.md'),qa,'utf8');

function replaceTopBlock(file, begin, end, anchor, body) {
  const p=path.join(root,file);let text=fs.readFileSync(p,'utf8');const start=text.indexOf(begin);
  if(start>=0){const finish=text.indexOf(end,start);if(finish<0)throw new Error(`Missing closing marker in ${file}`);
    text=text.slice(0,start)+body.trimEnd()+'\n\n'+text.slice(finish+end.length).replace(/^\r?\n+/,'');}
  else {const index=text.indexOf(anchor);if(index<0)throw new Error(`Missing insertion anchor in ${file}`);text=text.slice(0,index)+body.trimEnd()+'\n\n'+text.slice(index);}
  fs.writeFileSync(p,text,'utf8');
}

replaceTopBlock('PROGRESS.md','<!-- H804-STATUS-BEGIN -->','<!-- H804-STATUS-END -->','<!-- H803-STATUS-BEGIN -->',`<!-- H804-STATUS-BEGIN -->
# H804｜2012「永遠プレッシャー」發售名冊crosswalk

- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H803最低／偏好assignment gap 1,511／2,959 → 既有release event接上同日ORICON所列14位AKB名單，島崎遥香既有owner重用、另新增13列；完整選拔16位中的2位SKE48保留於團體名冊但不造AKB人年；來源／claim／中央event／member-year新增0 → gap減2／3至1,509／2,956，零列跨最低目標 → R15 493/681 PASS、188個舊FAIL、exit1；H803全部680 tuples不變，H804新check PASS、新／改FAIL0 → 下一步對照2012單曲必納目錄及已存release／selection／MV／chart topics，挑去重後仍缺的一項。
- **事件界線：**9/18日本武道館猜拳賽、11/8官方商品詳情、12/5發售按延後回響關聯；不把比賽和發售重算同一件事。官方公布MV Request前三MV、四種版本及A–C／Type D標價；玩家可只聽、等朋友分享、選一種、零購買或跳過，海外取得不作假設。
- **整體／凍結：**矩陣619／618、0 fully verified／71 partial／525 gap／26 reference-only／0 runtime；research checkpoints 60→61。已知人年1,377；分母、unique family need及overall completion仍null。growth-0.90.0／moments v79／members v43／schema1凍結；research-only。
- **產物：**H804研究稿、QA、owner／budget、R15 snapshot/delta、pre/postwrite SHA及交接文件。
<!-- H804-STATUS-END -->`);

replaceTopBlock('TASKS.md','<!-- H804-TASKS-BEGIN -->','<!-- H804-TASKS-END -->','<!-- H803-TASKS-BEGIN -->',`<!-- H804-TASKS-BEGIN -->
# H804｜2012「永遠プレッシャー」發售名冊crosswalk

- [x] 直接重開ORICON 9/18同日報道及AKB官方11/8單曲詳情，核對14位AKB及2位SKE名單、發售／MV Request資訊。
- [x] 將同一個發售event連到14位AKB canonical 2012人年；島崎遥香重用既有owner，新增13列；兩位SKE不列入AKB分母。
- [x] 保留9月猜拳event與11–12月發售回響分開、購買／投票可選、海外可及未知的界線。
- [x] assignment gap最低−2、偏好−3，零列跨最低；R15 493/681 PASS、188既有FAIL，H803 680 tuples全不變，H804 PASS，新／改FAIL0。
- [x] 更新來源重查狀態、研究稿／QA／矩陣checkpoint／summary／交接與SHA manifest；runtime/save/replay凍結。
- [ ] 下一步：沿2012單曲目錄去重比對現有selection、release、MV、chart與member owners，按實際缺口補一項。
<!-- H804-TASKS-END -->`);

replaceTopBlock('CODEX_HANDOFF.md','<!-- H804-HANDOFF-BEGIN -->','<!-- H804-HANDOFF-END -->','<!-- H803-HANDOFF-BEGIN -->',`<!-- H804-HANDOFF-BEGIN -->
## H804 handoff｜2012「永遠プレッシャー」release roster

- Direct sources: [ORICON same-day 2012-09-18 result report](https://www.oricon.co.jp/news/2016910/full/) names 14 AKB48 finalists and two SKE48 members; [AKB48 official 2012-11-08 product notice](https://www.akb48.co.jp/news/detail.php?id=8753) confirms center, Music Video Request top-three DVDs, coupling tracks and listed prices; official catalog/AKB shop confirms 2012-12-05 release. The nine-month sequence is not compressed into the September Janken event.
- Enriched existing event only. Fourteen AKB member-years now share one release topic; 島崎遥香’s existing row was reused and 13 rows added. 木本花音 and 上野圭澄 remain in the full 16-person selection roster but outside AKB-year owner rows.
- Minimum/preferred known-year assignment gaps 1,511/2,959 → 1,509/2,956; zero rows crossed minimum. No new source, claim, central event, or member-year. Matrix 619/618; research checkpoints 61; denominator null; runtime not verified.
- R15: 493/681 PASS, 188 inherited FAIL, exit 1; all 680 H803 status/reason tuples unchanged; H804 check PASS, new/changed failures 0. Frozen growth0.90.0 / moments v79 / members v43 / schema1.
- Artifacts: docs/research/akb-2012-eien-pressure-release-roster-crosswalk-h804.md, docs/qa/h804-report.md, H804 owner/budget JSON, R15 snapshot/delta and SHA manifests.
- Next: deduplicate the 2012 mandatory single catalogue against extant selection/release/MV/chart/member-owner topics and take one remaining source-backed gap. Only run node scripts/validate-r15-research.mjs; no build/game/browser/save tests.
<!-- H804-HANDOFF-END -->`);

replaceTopBlock('DEBUG_HANDOFF.md','<!-- H804-DEBUG-BEGIN -->','<!-- H804-DEBUG-END -->','<!-- H803-DEBUG-BEGIN -->',`<!-- H804-DEBUG-BEGIN -->
## H804 debug｜descendant accounting and roster boundaries

- Added H804 to validator ancestry. H784’s descendant owner-row arithmetic now accounts for the 13 new H804 rows while its original source, event, year, and matrix baselines remain unchanged.
- Final R15 run: 681 checks / 493 PASS / 188 inherited FAIL / exit1. All 680 H803 tuples unchanged; H804 adds one PASS and zero new/changed FAIL.
- Release event reuses its existing topic and Paruru row. Fourteen AKB source-named owners only; the two SKE selection members remain group-roster names and do not inflate the AKB year index.
- Runtime, saves, replay, build, browser and gameplay checks were not run. Only the specified R15 research validator ran.
<!-- H804-DEBUG-END -->`);

replaceTopBlock('README.md','<!-- H804-README-BEGIN -->','<!-- H804-README-END -->','<!-- H803-README-BEGIN -->',`<!-- H804-README-BEGIN -->
### H804 research update｜2012「永遠プレッシャー」

Connected the existing 29th-single release/Music Video Request event to the same-day reported selection roster: 14 AKB48 owners plus two separately retained SKE48 names. Reused 島崎遥香’s existing release owner and added 13 rows. Known-year assignment gaps fell by 2 minimum / 3 preferred; no new source, claim, event or member-year was created. R15 493/681 PASS with 188 unchanged inherited failures; all 680 H803 tuples retained status/reason. Research-only; frozen runtime/save line unchanged. See [H804 research](docs/research/akb-2012-eien-pressure-release-roster-crosswalk-h804.md) and [QA](docs/qa/h804-report.md).
<!-- H804-README-END -->`);

replaceTopBlock('SOURCE_INVENTORY.md','<!-- H804-SOURCE-BEGIN -->','<!-- H804-SOURCE-END -->','<!-- H803-SOURCE-BEGIN -->',`<!-- H804-SOURCE-BEGIN -->
## H804 reused-source crosswalk｜2012「永遠プレッシャー」

- AKB15-S659 [ORICON, 第3回じゃんけん大会 selection of 16, 2012-09-18](https://www.oricon.co.jp/news/2016910/full/): directly reopened; lists 14 AKB48 and two SKE48 selected members.
- AKB15-S661 [AKB48 official discography](https://www.akb48.co.jp/about/discography/): reuses the official 29th-single release catalogue.
- AKB15-S662 [AKB48 official 29th-single details, 2012-11-08](https://www.akb48.co.jp/news/detail.php?id=8753): directly reopened; confirms center, Music Video Request tie-in, coupling/product details and prices. H804 adds no source or claim records.
<!-- H804-SOURCE-END -->`);

const touched=[
  'scripts/research-h804-eien-pressure-release-crosswalk.mjs','scripts/finalize-h804-eien-pressure-release-crosswalk.mjs','scripts/validate-r15-research.mjs',
  sourcesPath,'data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json',ownerPath,budgetPath,matrixPath,summaryPath,validationPath,afterPath,deltaPath,
  'docs/research/akb-2012-eien-pressure-release-roster-crosswalk-h804.md','docs/qa/h804-report.md',
  'PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md',
  'output/h803/r15-current-after-h803.json','output/h804/prewrite-2026-11-26/manifest.json',
];
const postManifest=`${outputRoot}/postwrite-2026-11-26/manifest.json`;
fs.mkdirSync(path.dirname(path.join(root,postManifest)),{recursive:true});
const files=touched.filter((p)=>fs.existsSync(path.join(root,p))).map((p)=>({path:p,bytes:fs.statSync(path.join(root,p)).size,sha256:sha(p)}));
write(postManifest,{id:'H804-postwrite',created_at:date,file_count:files.length,files});
console.log(JSON.stringify({validation,old_check_changes:changed.length,new_checks:added.length,manifest_files:files.length,runtime_verified:false},null,2));
