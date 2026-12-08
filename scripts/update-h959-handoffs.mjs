import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const MATRIX=path.join(ROOT,'config','qa','playable-slice-matrix.json');
const PREWRITE=path.join(ROOT,'output','h959','prewrite','playable-slice-matrix.json');
const REPORT=path.join(ROOT,'output','h959','v116-action-accessor-dependencies-h959.json');
const EVIDENCE=['scripts/audit-h959-v116-action-accessor-dependencies.mjs','scripts/update-h959-handoffs.mjs','docs/research/h959-v116-action-accessor-dependencies.md','docs/qa/h959-v116-action-accessor-dependencies.md','output/h959/v116-action-accessor-dependencies-h959.json','output/h956/accessor-dependency-versions-h956.json','output/h954/save-dispatch-version-coverage-h954-r4.json','output/h958/v11-member-focus-event-scope-join-h958.json','src/sim/engine.ts','src/sim/engine-v116.ts','src/sim/engine-v124.ts','src/sim/akb-life-v116.ts','src/sim/akb-life-v124.ts','src/world/akb-moments-v99.ts','src/world/akb-moments-v107.ts'];
const CRITERION='Compare growth-.116 legacy AKB action/accessor dependencies with active .124. Inventory direct route omissions, compare generic resources and choiceReason fallback text, Choice/Pending/State/LogEntry shapes, 410 legacy action literals, shared helper/import source and v99→v107 moment ancestry. Fallback source matches statically; no runtime or save/replay claim.';
const sep=/\r?\n---\r?\n/;
function assert(ok,message){if(!ok)throw new Error(message);}
function replaceTop(name,heading,body){
  const file=path.join(ROOT,name),original=fs.readFileSync(file,'utf8');
  assert(original.startsWith(heading),name+': unexpected current heading');
  const boundary=sep.exec(original);assert(boundary,name+': historical boundary missing');
  const eol=original.includes('\r\n')?'\r\n':'\n';
  fs.writeFileSync(file,body.trimEnd().replace(/\r?\n/g,eol)+eol+eol+original.slice(boundary.index).replace(/^\r?\n/,''),'utf8');
}
try{
  const report=JSON.parse(fs.readFileSync(REPORT,'utf8'));
  assert(report.batch==='H959'&&report.result==='PASS_STATIC_V116_ROUTE_DEPENDENCY_INVENTORY'&&report.checks.length===10&&report.checks.every(x=>x.passed),'H959 report incomplete');
  const raw=fs.readFileSync(MATRIX),matrix=JSON.parse(raw.toString('utf8'));
  assert(matrix.features?.length===187,'feature count changed; refusing H959 update');
  const feature=matrix.features.find(row=>row.id==='H877-2005-public-rehearsal-player-route');
  assert(feature&&!feature.acceptance.some(item=>item.id==='H877-AI'),'H877 feature missing or H877-AI already exists');
  assert(feature.acceptance.length===34,'unexpected H877 acceptance count '+feature.acceptance.length);
  assert(!fs.existsSync(PREWRITE),'H959 prewrite matrix already exists');
  const targets=[
    ['README.md','# 最新進度｜H958（2026-12-01：v11 member_focus event-scope join）'],
    ['PROGRESS.md','# 最新進度｜H958（2026-12-01：v11 member_focus event-scope join）'],
    ['TASKS.md','# 最新任務｜H958｜v11 member_focus event-scope join'],
    ['CODEX_HANDOFF.md','# Latest handoff｜H958 v11 member_focus event-scope join'],
    ['DEBUG_HANDOFF.md','# 最新DEBUG／驗收交接｜H958 member_focus scope join'],
  ];
  for(const [name,heading] of targets){const text=fs.readFileSync(path.join(ROOT,name),'utf8');assert(text.startsWith(heading)&&sep.test(text),name+': header/boundary validation failed');sep.lastIndex=0;}
  fs.mkdirSync(path.dirname(PREWRITE),{recursive:true});fs.writeFileSync(PREWRITE,raw,{flag:'wx'});
  feature.acceptance.push({id:'H877-AI',criterion:CRITERION,source:'Static active/legacy source comparison; H954/H956/H958 route and source inventories',implemented:true,runtime_verified:false,evidence:EVIDENCE});
  matrix.updated_at='2026-12-01';
  const eol=raw.toString('utf8').includes('\r\n')?'\r\n':'\n';
  fs.writeFileSync(MATRIX,(JSON.stringify(matrix,null,2)+'\n').replace(/\n/g,eol),'utf8');
  const count=feature.acceptance.length;
  const bodies={
    'README.md':[
      '# 最新進度｜H959（2026-12-01：growth-.116 Choice／accessor fallback依賴）','',
      '- H959靜態盤點.116 direct route、Choice／Action types、helper與moments依賴；10/10 inventory check通過。外層engine.ts缺.116專屬resources／choiceReason分支，但通用fallback共同片段與.116及.124逐字正規化相同；不能由此推定runtime或存檔相容。',
      '- .116／active型別正文與410舊action literals均無靜態差異；active union額外10個標籤。akb-life-v116.ts type-only import指向./engine，當前State／Choice／Pending／LogEntry正文與版本檔相同。v116讀moment v99；active v107沿用舊catalog並更新／追加內容。',
      '- H959新增H877-AI；matrix187／acceptance35；runtime_verified=false。無engine／route／schema／save／RNG／player data改動。',
      '- 下一入口H960：靜態交叉盤點舊response literals到active UI producer、applyAkbAction handler與reason branch的覆蓋；只列缺口，不改route。',
      '- 未跑compiler/build/tests/browser/gameplay/save-load/replay/R15；成員年分母及overall completion仍unknown。','',
      '## H958 已完成','','- 對v11 188個舊member_focus候選靜態join現行event scopes與moment base，未見本批事件範圍差異。runtime_verified=false。',
    ].join('\n'),
    'PROGRESS.md':[
      '# 最新進度｜H959（2026-12-01：growth-.116 Choice／accessor fallback依賴）','','## 基線 → 本輪新增 → 實際驗證 → 下一入口','',
      '- 基線：H954確認.116與.11在router沒有直接resources／choiceReason dispatch；H956只比對accessor函式來源，未涵蓋.116 Choice shapes與版本化moment catalog。',
      '- 本輪新增：新增.116 direct routes、Choice/Pending/State/LogEntry、AkbAction union、life helper、member/jobs imports及moments v99→v107 lineage inventory。',
      '- 實際驗證：node --check scripts/audit-h959-v116-action-accessor-dependencies.mjs exit 0；指定靜態audit 10/10 PASS。410/410舊action labels屬於active union；新增10；Choice/Pending/State/LogEntry正文、三項helper相同；兩種generic fallback片段各2組比較相同。',
      '- 結果／限制：.116 direct resources／choiceReason分支仍缺，但源碼通用fallback對照一致；life type-only import owner是未版號./engine，目前型別正文相同。moments v99與v107內容版本不同。只屬lexical source review，無runtime相容結論。',
      '- 驗收矩陣：features187；H877 acceptance35；H877 runtime_verified=false。',
      '- 下一入口：H960逐response標記active UI producer、applyAkbAction handler與choiceReason覆蓋；將union存在與可達／被消耗分開計數。',
      '- 沒有compiler/build/tests/browser/gameplay/save-load/replay/R15；無engine／route／schema／save／RNG／player-data變更。',
    ].join('\n'),
    'TASKS.md':[
      '# 最新任務｜H959｜growth-.116 action/accessor dependency inventory','',
      '- [x] 確認.116 direct create／command存在，resources／choiceReason direct分支缺席，並量度通用fallback內容。',
      '- [x] 比較Choice/Pending/State/LogEntry、410個legacy action literals、life helpers、member/jobs及moments ancestry。',
      '- [x] 加入H877-AI、研究／QA、matrix187／acceptance35、寫前副本與交接。',
      '- [ ] H960：交叉盤點.116舊response literals、UI producer、active action handler與reason branch；純靜態，不改engine。',
      '','---','','# 歷史任務｜H958｜v11 member-focus event-scope join','','- [x] 完成188候選pair與active scope/moment base bounded join。',
    ].join('\n'),
    'CODEX_HANDOFF.md':[
      '# Latest handoff｜H959 growth-.116 Choice and accessor fallback inventory','',
      '- Artifacts: scripts/audit-h959-v116-action-accessor-dependencies.mjs; output/h959/v116-action-accessor-dependencies-h959.json; H959 research/QA docs.',
      '- 10/10 static inventory checks pass. .116 direct resources/choiceReason branches are absent, but the generic fallback slices match .116 and .124 source; no runtime compatibility claim.',
      '- State/Choice/Pending/LogEntry text matches across .116, active aggregator and .124; all 410 old action literals are included in active’s 420. Shared member catalog/helper source matches. .116 moments v99 ancestry continues through v107 with eight lexical prior-catalog-preserving modules.',
      '- H877-AI static-only; matrix187／acceptance35; runtime_verified=false. No engine/route/UI/schema/save/RNG/member/moment changes; no compiler/build/tests/browser/gameplay/save-load/replay/R15.',
      '- Next H960: statically join old .116 response literals to active UI producers, applyAkbAction branches and reason branches; count unresolved categories separately.',
      '','## Historical handoff｜H958 v11 member_focus event-scope join',
    ].join('\n'),
    'DEBUG_HANDOFF.md':[
      '# 最新DEBUG／驗收交接｜H959 .116 action/accessor dependencies','',
      '- H959 10/10 PASS_STATIC_V116_ROUTE_DEPENDENCY_INVENTORY；410舊action literals均在active union中，active另加10項；Choice/Pending/State/LogEntry與共用life helper文字對照一致。',
      '- router沒有.116專屬resources／choiceReason分支，但兩者通用fallback比較同.116／.124來源一致；life v116 type-only import指./engine，可見State正文相同。這是靜態證據，非runtime/save/replay驗收。',
      '- moments v99→v107 ancestry保留previous catalog；v106更新既有總選結果moment。H877-AI已加入；matrix187／acceptance35。',
      '- 沒有compiler/build/tests/browser/gameplay/save-load/replay/R15。下一入口H960：response producer／handler／reason交集靜態稽核。',
    ].join('\n'),
  };
  for(const [name,heading] of targets)replaceTop(name,heading,bodies[name]);
  process.stdout.write('H959 handoffs updated; H877 acceptance='+count+'; features='+matrix.features.length+'.\n');
}catch(error){process.stderr.write('H959 handoff update failed: '+error.message+'\n');process.exitCode=1;}
