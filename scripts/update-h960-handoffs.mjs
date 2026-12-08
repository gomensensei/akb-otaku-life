import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const MATRIX=path.join(ROOT,'config','qa','playable-slice-matrix.json');
const PREWRITE=path.join(ROOT,'output','h960','prewrite-2026-12-02','playable-slice-matrix.json');
const REPORT=path.join(ROOT,'output','h960','v116-response-producer-handler-h960-r3.json');
const EVIDENCE=['scripts/audit-h960-v116-response-producer-handler.mjs','scripts/update-h960-handoffs.mjs','scripts/finalize-h960-postwrite-manifest.mjs','docs/research/h960-v116-response-flow.md','docs/qa/h960-v116-response-flow-acceptance.md','output/h960/v116-response-producer-handler-h960-r3.json','src/sim/akb-life-v116.ts','src/sim/akb-life.ts','src/sim/engine.ts','src/ui/main.ts','src/ui/akb-life.ts'];
const CRITERION='完成growth-.116 440個舊response標籤與active union、兩版producer、active applyAkbAction handler、下游memory reader、akbChoiceReason及generic UI dispatch之靜態交叉盤點。dynamic template family以prefix辨認；431個active response有明確literal／set／family branch，9個依generic react memory fallback寫入，224個找到後續memory reader；0個response-specific akbChoiceReason branch。shared maeda-march-save union quote defect保留為source syntax caveat。僅為lexical static evidence，runtime_verified=false。';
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
  assert(report.batch==='H960'&&report.result==='PASS_STATIC_V116_RESPONSE_FLOW_INVENTORY'&&report.checks.length===8&&report.checks.every(item=>item.passed),'H960 static inventory incomplete');
  assert(report.counts.legacyResponseTags===440&&report.counts.legacyWithLegacyProducer===440&&report.counts.legacyWithActiveProducer===440,'H960 response producer coverage changed');
  assert(report.counts.legacyWithExplicitHandlerBranch===431&&report.counts.legacyWithGenericHandlerFallback===9&&report.counts.legacyWithNoHandlerEvidence===0,'H960 active handler counts changed');
  assert(report.counts.legacyWithResponseSpecificReasonBranch===0&&report.counts.uiSpecificResponseBranches===0,'H960 reason/UI evidence changed');
  const raw=fs.readFileSync(MATRIX),matrix=JSON.parse(raw.toString('utf8'));
  assert(matrix.features?.length===187,'feature count changed; refusing H960 update');
  const feature=matrix.features.find(row=>row.id==='H877-2005-public-rehearsal-player-route');
  assert(feature&&!feature.acceptance.some(item=>item.id==='H877-AJ'),'H877 feature missing or H877-AJ already exists');
  assert(feature.acceptance.length===35,'unexpected H877 acceptance count '+feature.acceptance.length);
  const targets=[
    ['README.md','# 最新進度｜H959（2026-12-01：growth-.116 Choice／accessor fallback依賴）'],
    ['PROGRESS.md','# 最新進度｜H959（2026-12-01：growth-.116 Choice／accessor fallback依賴）'],
    ['TASKS.md','# 最新任務｜H959｜growth-.116 action/accessor dependency inventory'],
    ['CODEX_HANDOFF.md','# Latest handoff｜H959 growth-.116 Choice and accessor fallback inventory'],
    ['DEBUG_HANDOFF.md','# 最新DEBUG／驗收交接｜H959 .116 action/accessor dependencies'],
  ];
  for(const [name,heading] of targets){const text=fs.readFileSync(path.join(ROOT,name),'utf8');assert(text.startsWith(heading)&&sep.test(text),name+': header/boundary validation failed');sep.lastIndex=0;}
  assert(!fs.existsSync(PREWRITE),'H960 prewrite matrix snapshot already exists');
  fs.mkdirSync(path.dirname(PREWRITE),{recursive:true});fs.writeFileSync(PREWRITE,raw,{flag:'wx'});
  feature.acceptance.push({id:'H877-AJ',criterion:CRITERION,source:'H960 static response-flow crosswalk; .116/active source, UI and engine dispatch inventory',implemented:true,runtime_verified:false,evidence:EVIDENCE});
  matrix.updated_at='2026-12-02';
  const eol=raw.toString('utf8').includes('\r\n')?'\r\n':'\n';
  fs.writeFileSync(MATRIX,(JSON.stringify(matrix,null,2)+'\n').replace(/\n/g,eol),'utf8');
  const acceptanceCount=feature.acceptance.length,criteriaCount=matrix.features.reduce((total,row)=>total+(row.acceptance?.length??0),0);
  const bodies={
    'README.md':[
      '# 最新進度｜H960（2026-12-02：growth-.116 response flow crosswalk）','',
      '- H960靜態對照frozen .116的440個response標籤：active union 440/440；兩版producer均440/440（含template family prefix）。active applyAkbAction為431個明確literal／set／family分支、9個generic react-memory fallback、0個無handler證據。',
      '- 224個response找到下游memory reader；0/440有response-specific akbChoiceReason分支；UI以generic pending-choice dispatch送出選項。這些均為source文字證據，不是可達性、存檔或實玩證明。',
      '- .116與active共用`maeda-march-save`缺結尾引號的union文字缺陷。H960加入H877-AJ；matrix187 features／'+criteriaCount+' criteria；H877 acceptance '+acceptanceCount+'；runtime_verified=false。',
      '- 沒有改runtime、route、UI、schema、save、RNG、member或moment data；未跑compiler/build/tests/browser/gameplay/save-load/replay/R15。下一入口H961：比較.116與active response handler的副作用與資源結算差異，保留靜態／runtime邊界。','',
      '## H959 已完成','','- H959比較growth-.116 Choice與accessor來源及moments v99→v107 ancestry；10/10 static inventory checks通過，詳見[H959紀錄](docs/research/h959-v116-action-accessor-dependencies.md)。runtime_verified=false。',
    ].join('\n'),
    'PROGRESS.md':[
      '# 最新進度｜H960（2026-12-02：growth-.116 response flow crosswalk）','','## 基線 → 本輪新增 → 實際驗證 → 下一入口','',
      '- **基線：**H959已列出.116的Action union與generic fallback，但未逐一分清response producer、active handler、reason、UI與延後memory reader；template-literal family容易被字面值比較漏算。',
      '- **本輪新增：**修正盤點器以prefix對照template response family，建立440個舊response逐項crosswalk；另記兩版producer、handler evidence、下游memory reader、reason與UI dispatch；新增研究稿、QA、H877-AJ及prewrite matrix snapshot。',
      '- **實際驗證：**`node --check scripts/audit-h960-v116-response-producer-handler.mjs` exit 0；靜態盤點8/8 PASS。舊標籤440/440在active union，兩版producer均440/440；active immediate handler 431 explicit／9 generic memory／0 missing；224 downstream memory readers；0 response-specific reason branches；UI generic dispatch可見。',
      '- **結果／限制：**DVD六個response由generic memory寫入後再被`NATIONAL_DVD_RESPONSES`讀取；`tour-plan:${string}`由兩版的具體single／multi選項產生並走active family handler。兩版union都保留`maeda-march-save`缺引號缺陷；不宣稱TypeScript可解析、choice可達、runtime或save/replay相容。',
      '- **矩陣：**187 features／'+criteriaCount+' criteria；H877 acceptance '+acceptanceCount+'；H877 `runtime_verified=false`。',
      '- **未做：**無compiler/build/tests/browser/gameplay/save-load/replay/R15；沒有source或simulation行為修改。',
      '- **下一入口：**H961比較frozen .116與active `applyAkbAction` 對舊response的副作用與資源結算差異，先做bounded static crosswalk並把差異類型分開。',
    ].join('\n'),
    'TASKS.md':[
      '# 最新任務｜H960｜growth-.116 response flow crosswalk','',
      '- [x] 逐一抽取440個.116 response文字候選，與active union對照；template literal按prefix family配對。',
      '- [x] 分開計算legacy／active producer、active apply handler、generic memory fallback、下游memory reader、akbChoiceReason及UI dispatch。',
      '- [x] 新增H960研究／QA／靜態JSON、H877-AJ、prewrite snapshot與handoff；保留runtime_verified=false。',
      '- [ ] H961：bounded static comparison of legacy `.116` and active `applyAkbAction` response side effects and resource settlement.','',
      '---','','# 歷史任務｜H959｜growth-.116 action/accessor dependency inventory','','- [x] 比較Choice／Action、life helper與moments lineage，並區分direct route與generic fallback。',
    ].join('\n'),
    'CODEX_HANDOFF.md':[
      '# Latest handoff｜H960 growth-.116 response flow crosswalk','',
      '- H960 artifacts: `scripts/audit-h960-v116-response-producer-handler.mjs`; `output/h960/v116-response-producer-handler-h960-r3.json`; research/QA docs; H960 prewrite matrix and postwrite manifest.',
      '- 8/8 static checks pass. The frozen .116 response union has 440 textual candidates; active union and producer assignments cover 440/440, legacy source producer assignments also cover 440/440 with template families matched by prefix.',
      '- Active `applyAkbAction`: 431 explicit literal/set/family branch matches, 9 generic react-memory fallbacks, 0 missing handler evidence. 224 alternatives have a static downstream memory reader. `akbChoiceReason` has 0 response-specific react branches; the UI is generic and dispatches selected choice IDs.',
      '- Both source unions share the malformed missing quote on `maeda-march-save`. Static lexical evidence only; no parser/compiler/build/tests/browser/gameplay/save-load/replay/R15. H877 remains `runtime_code_wired_unverified`, `runtime_verified=false`.',
      '- H877-AJ added; matrix187 features／'+criteriaCount+' acceptance criteria; H877 acceptance '+acceptanceCount+'. No runtime/source/game-data changes.',
      '- Next H961: bounded static comparison of `.116` versus active `applyAkbAction` side effects and generic resource settlement; preserve the distinction between source presence and runtime acceptance.','',
      '## Historical handoff｜H959 growth-.116 Choice and accessor fallback inventory',
    ].join('\n'),
    'DEBUG_HANDOFF.md':[
      '# 最新DEBUG／驗收交接｜H960 .116 response flow','',
      '- H960 8/8 PASS_STATIC_V116_RESPONSE_FLOW_INVENTORY；440個舊response在active union與producer中全數對上，兩版producer亦各440/440。Template family用prefix證據，不再要求寬型別與具體response完全相等。',
      '- active applyAkbAction：431 explicit literal/set/family matches、9 generic react memory、0 missing；224 downstream memory readers。National Stadium DVD六個response可由`NATIONAL_DVD_RESPONSES`延後讀取。0 response-specific `akbChoiceReason` branches；generic UI dispatch存在。',
      '- `maeda-march-save` union缺結尾引號同時存在於frozen .116及active。此批lexical-only；未跑parser/compiler/build/test/browser/gameplay/save-load/replay/R15，不作runtime或compatibility宣稱。H877仍runtime_code_wired_unverified／runtime_verified=false。',
      '- H877-AJ；matrix187 features／'+criteriaCount+' criteria，H877 acceptance '+acceptanceCount+'。下一入口H961：bounded static對照.116與active response side effects及generic resource settlement。',
    ].join('\n'),
  };
  for(const [name,heading] of targets)replaceTop(name,heading,bodies[name]);
  process.stdout.write('H960 handoffs updated; H877 acceptance='+acceptanceCount+'; features='+matrix.features.length+'; criteria='+criteriaCount+'.\n');
}catch(error){process.stderr.write('H960 handoff update failed: '+error.message+'\n');process.exitCode=1;}
