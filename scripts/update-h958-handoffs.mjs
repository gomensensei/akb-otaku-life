import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const MATRIX=path.join(ROOT,'config','qa','playable-slice-matrix.json');
const PREWRITE=path.join(ROOT,'output','h958','prewrite','playable-slice-matrix.json');
const REPORT=path.join(ROOT,'output','h958','v11-member-focus-event-scope-join-h958.json');
const EVIDENCE=['scripts/audit-h958-v11-member-focus-event-scope-join.mjs','docs/research/v11-member-focus-event-scope-join-h958.md','docs/qa/h958-v11-member-focus-event-scope-acceptance.md','output/h958/v11-member-focus-event-scope-join-h958.json','output/h957/v11-choice-reason-reachability-h957.json','src/sim/akb-life-v11.ts','src/sim/akb-life.ts','src/world/akb-members-v11.ts','src/world/akb-members-v15.ts','src/world/akb-members-v52.ts','src/world/akb-moments-v11.ts','src/world/akb-moments-v14.ts','src/world/akb-moments-v107.ts'];
const CRITERION='Statically enumerate v11 member_focus candidate pairs passing the legacy 95-day/public-identity window; compare base identity fields, active event-scope sources and active moment member lists. The 188 scoped pairs had no observed active event-scope mismatch; static-only, not runtime compatibility.';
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
  assert(report.batch==='H958'&&report.result==='PASS_STATIC_V11_MEMBER_FOCUS_SCOPE_JOIN'&&report.checks.length===7,'H958 report incomplete');
  const raw=fs.readFileSync(MATRIX),matrix=JSON.parse(raw.toString('utf8'));
  assert(matrix.features?.length===187,'feature count changed; refusing H958 update');
  const feature=matrix.features.find(row=>row.acceptance?.some(item=>item.id==='H877-AG'));
  assert(feature&&!feature.acceptance.some(item=>item.id==='H877-AH'),'H877-AG missing or H877-AH already exists');
  assert(feature.acceptance.length===33,'unexpected H877 acceptance count '+feature.acceptance.length);
  assert(!fs.existsSync(PREWRITE),'H958 prewrite matrix already exists');
  const targets=[
    ['README.md','# 最新進度｜H957（2026-12-01：v11 AKB choice reason 可達性）'],
    ['PROGRESS.md','# 最新進度｜H957（2026-12-01：v11 AKB choice reason 可達性）'],
    ['TASKS.md','# 最新任務｜H957｜v11 choice reason reachability'],
    ['CODEX_HANDOFF.md','# Latest handoff｜H957 v11 AKB choice reason reachability'],
    ['DEBUG_HANDOFF.md','# 最新DEBUG／驗收交接｜H957 choice reachability'],
  ];
  for(const [name,heading] of targets){const text=fs.readFileSync(path.join(ROOT,name),'utf8');assert(text.startsWith(heading)&&sep.test(text),name+': header/boundary validation failed');sep.lastIndex=0;}
  fs.mkdirSync(path.dirname(PREWRITE),{recursive:true});fs.writeFileSync(PREWRITE,raw,{flag:'wx'});
  feature.acceptance.push({id:'H877-AH',criterion:CRITERION,implemented:true,runtime_verified:false,evidence:EVIDENCE});
  matrix.updated_at='2026-12-01';
  const eol=raw.toString('utf8').includes('\r\n')?'\r\n':'\n';
  fs.writeFileSync(MATRIX,(JSON.stringify(matrix,null,2)+'\n').replace(/\n/g,eol),'utf8');
  const count=feature.acceptance.length;
  const bodies={
    'README.md':[
      '# 最新進度｜H958（2026-12-01：v11 member_focus event-scope join）','',
      '- H958：v11舊資料有51 moments／36名成員；按95日news window與公開日期得到33 moments、188組member_focus候選。36名候選者均無active直接event scopes，亦未出現於32個動態scope追加模組的member ID字面值；188/188均列於active v14 moment base。',
      '- v11／v15底層候選成員的姓名、期別、identityEvidenceFrom、公開在籍／不可用日期一致；H957的event-scope疑點在此候選集合未找到具體差異。bounded lexical scan，不是runtime驗收。',
      '- H958 7/7 static checks PASS；新增H877-AH；matrix187／acceptance'+count+'；runtime_verified=false。無engine/save/schema/RNG改動。',
      '- 下一入口H959：檢查.116缺少direct resources／choiceReason route的Choice形狀與依賴；reason helper正文與active相同，先確認其餘資料是否也一致，不改route。',
      '- 未跑compiler/build/tests/browser/gameplay/save-load/replay/R15；完整史實／成員年度分母及整體完成率unknown。','',
      '## H957 已完成','','- v11舊action與active reason分支交集核對；H958逐項盤點188個member_focus候選，未發現直接event-scope差異。',
    ].join('\n'),
    'PROGRESS.md':[
      '# 最新進度｜H958（2026-12-01：v11 member_focus event-scope join）','','## 基線 → 本輪新增 → 實際驗證 → 下一入口','',
      '- 基線：H957把active event-scoped eligibility列為舊member_focus未決面。',
      '- 本輪新增：計算v11 moment.memberIds候選的95日／身份日期交集；比對36名v11/v15 base member rows；追active v52→v15 member ancestry及v107→v14 moment ancestry。',
      '- 實際驗證：node --check scripts/audit-h958-v11-member-focus-event-scope-join.mjs exit 0；7/7 PASS。188組候選、36名成員、33個moment；active v14列出188/188；候選者無直接eventScope或動態追加scope。',
      '- 結果：在這些候選中active走日期型eligibility fallback，未見H957擔心的scope拒絕差異。底層36名身份欄位一致。Active catalog未執行，結論仍屬靜態。',
      '- 缺口：不含任意手造／序列化Choice，不證明active moment集合runtime展開，不代表save/replay相容。成員人年分母與overall completion unknown。',
      '- 驗收矩陣：features187，H877 acceptance'+count+'；H877 runtime_verified=false。',
      '- 下一入口：H959對.116做Choice/action及版本化AKB依賴交叉核對；不直接修改route。',
      '- 沒有compiler/build/tests/browser/gameplay/save-load/replay/R15；無engine/schema/save/RNG/player-data變更。',
    ].join('\n'),
    'TASKS.md':[
      '# 最新任務｜H958｜v11 member_focus event-scope join','',
      '- [x] 計算v11 member_focus候選及舊producer日期窗口。',
      '- [x] 對照active member／moment ancestry、direct及dynamic scope來源。',
      '- [x] 加入H877-AH、研究／QA、matrix187／acceptance'+count+'及交接。',
      '- [ ] H959：比對.116舊AKB Choice形狀／helper import與active fallback；維持route不變。',
      '','---','','# 歷史任務｜H957｜v11 choice reason reachability','','- [x] v11候選action branch核對及H958資料層join完成。',
    ].join('\n'),
    'CODEX_HANDOFF.md':[
      '# Latest handoff｜H958 v11 member_focus event-scope join','',
      '- Artifacts: scripts/audit-h958-v11-member-focus-event-scope-join.mjs; output/h958/v11-member-focus-event-scope-join-h958.json; H958 research/QA docs.',
      '- 7/7 static checks pass: 188 pairs across 33 legacy moments and 36 members; v11/v15 identity dates match; 0 candidates appear in direct event scopes or 32 detected append-pattern modules; active v14 lists all 188 pairs; no same-line later memberIds override detected.',
      '- This narrows H957 concern for this bounded candidate set. Final active modules were not executed; no runtime/save/replay compatibility claim.',
      '- H877-AH static-only; matrix187, acceptance'+count+', runtime_verified=false. No engine/schema/save/RNG/player changes or compiler/build/tests/browser/gameplay/save-load/replay/R15.',
      '- Next H959: compare .116 generated action shapes and imported dependencies against active fallback; no route changes.',
      '','## Historical handoff｜H957 v11 AKB choice reason reachability',
    ].join('\n'),
    'DEBUG_HANDOFF.md':[
      '# 最新DEBUG／驗收交接｜H958 member_focus scope join','',
      '- H958 7/7 PASS_STATIC_V11_MEMBER_FOCUS_SCOPE_JOIN；候選188組、33 moments、36成員；直接scope候選0，候選ID於32個scope append modules出現0，active v14列名188/188。',
      '- v11/v15 base身份日期欄位相同；bounded source scan無具體member_focus reason差異。runtime_verified=false。',
      '- H877-AH已加入；matrix187／acceptance'+count+'。沒有跑compiler/build/tests/browser/gameplay/save-load/replay/R15。',
      '- 下一入口H959：檢查.116 action／dependency交集，仍不改route。',
    ].join('\n'),
  };
  for(const [name,heading] of targets)replaceTop(name,heading,bodies[name]);
  process.stdout.write('H958 handoffs updated; H877 acceptance='+count+'; features='+matrix.features.length+'.\n');
}catch(error){process.stderr.write('H958 handoff update failed: '+error.message+'\n');process.exitCode=1;}
