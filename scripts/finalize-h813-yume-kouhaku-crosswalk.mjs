import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const today = '2026-11-26';
const readJson = (p) => JSON.parse(readFileSync(resolve(root,p),'utf8'));
const writeJson = (p,v) => { const target=resolve(root,p);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,JSON.stringify(v,null,2)+'\n','utf8'); };
const writeText = (p,v) => { const target=resolve(root,p);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,v,'utf8'); };
const sha = (b) => createHash('sha256').update(b).digest('hex').toLowerCase();
const replaceBlock = (path,start,end,body) => {
  const target=resolve(root,path);const text=readFileSync(target,'utf8');
  const a=text.indexOf(start);const b=text.indexOf(end,a+start.length);
  if(a<0||b<0||text.indexOf(start,a+start.length)>=0||text.indexOf(end,b+end.length)>=0)throw new Error(`${path}: expected exactly one ${start}…${end} block`);
  writeFileSync(target,text.slice(0,a)+body.trimEnd()+'\n'+text.slice(b+end.length),'utf8');
};

const baseline=readJson('output/h812/r15-current-after-h812.json');
const current=readJson('output/r15/research-validation.json');
const tuple=(x)=>JSON.stringify([x.name,x.status,x.reason??null]);
const before=new Map(baseline.checks.map(x=>[x.name,tuple(x)]));
const after=new Map(current.checks.map(x=>[x.name,tuple(x)]));
const missing=[...before.keys()].filter(x=>!after.has(x));
const changed=[...before.keys()].filter(x=>after.has(x)&&before.get(x)!==after.get(x)).map(name=>({name,before:baseline.checks.find(x=>x.name===name),after:current.checks.find(x=>x.name===name)}));
const added=current.checks.filter(x=>!before.has(x.name));
const h813=added.find(x=>x.name==='H813 crosswalks the 2016 NHK final AKB48 selection roster without turning selection into attendance');
const newOrChangedFailures=added.filter(x=>x.status==='FAIL').length+changed.filter(x=>x.after.status==='FAIL').length;
if(missing.length||changed.length||added.length!==1||h813?.status!=='PASS'||newOrChangedFailures!==0||current.checks.length!==690||current.passed!==502||current.failed!==188)throw new Error('H813 must preserve all 689 H812 tuples and add exactly one PASS with no new/changed failure.');

const delta={id:'H813-R15-validation-delta',created_at:today,before:{checks:baseline.checks.length,passed:baseline.passed,failed:baseline.failed},after:{checks:current.checks.length,passed:current.passed,failed:current.failed,exit_code:1},old_checks_missing:missing,old_status_or_reason_changes:changed,new_checks:added,new_or_changed_failures:newOrChangedFailures,conclusion:'All 689 H812 name/status/reason tuples are unchanged. H813 adds one PASS. The 188 inherited failures remain and cause exit code 1; no new or changed failure was introduced.'};
writeJson('output/h813/r15-current-after-h813.json',current);
writeJson('output/h813/validation-delta.json',delta);
writeText('output/h813/r15-run-1.txt',`Command: node scripts/validate-r15-research.mjs\nExit code: 1\nChecks: ${current.checks.length}\nPASS: ${current.passed}\nFAIL: ${current.failed} (all 188 inherited; no new or changed failures)\nBaseline comparison: all ${baseline.checks.length} H812 tuples unchanged; H813 check PASS.\nScope: research-data and frozen-version integrity only; no simulation, browser, save/replay or runtime verification.\n`);

const auditPath='data/research/2026-10-25-akb-milestones/akb-2016-yume-kouhaku-finalist-crosswalk-audit-h813.json';
const audit=readJson(auditPath);
audit.validation={status:'completed',validator:'node scripts/validate-r15-research.mjs',checks:current.checks.length,passed:current.passed,inherited_failed:current.failed,exit_code:1,h812_old_checks:baseline.checks.length,old_name_status_reason_tuples_unchanged:baseline.checks.length,h813_check:'PASS',new_or_changed_failures:newOrChangedFailures,evidence:'output/h813/validation-delta.json',runtime_verified:false};
writeJson(auditPath,audit);

const matrixPath='config/qa/history-interaction-matrix.json';
const matrix=readJson(matrixPath);
const note=matrix.research_design_notes.find(x=>x.id==='H813');
if(!note)throw new Error('H813 matrix research design note is missing.');
note.status='source_backed_member_roster_crosswalk_research_only';
note.validation={checks:current.checks.length,passed:current.passed,inherited_failed:current.failed,exit_code:1,h812_old_checks_unchanged:baseline.checks.length,new_or_changed_failures:0,evidence:'output/h813/validation-delta.json'};
writeJson(matrixPath,matrix);

const summaryPath='output/r15-summary.json';
const summary=readJson(summaryPath);
summary.h813_yume_kouhaku_finalist_crosswalk.status='validated_research_index_only';
summary.h813_yume_kouhaku_finalist_crosswalk.r15_validation={status:'completed',checks:current.checks.length,passed:current.passed,inherited_failed:current.failed,exit_code:1,h812_old_checks_unchanged:baseline.checks.length,new_or_changed_failures:0,evidence:'output/h813/validation-delta.json'};
summary.h813_yume_kouhaku_finalist_crosswalk.acceptance_rows_added=0;
summary.h813_yume_kouhaku_finalist_crosswalk.runtime_verified=false;
writeJson(summaryPath,summary);

const report=`# H813｜2016年「夢の紅白選抜」AKB48 final roster crosswalk\n\n## 已核實的名單範圍\n\nORICON於2016-12-29列出NHK最終選出的48人，來源同時說明五團342名成員中以一般投票選出48位；報道列出AKB48 128人中的17名入選者。12月29日公布的是入選名單，並非12月31日直播排名。[ORICON同期報道](https://www.oricon.co.jp/news/2083875/full/)；企劃使用紅白官方App及數據放送分段投票，並展示「今年叶えた夢」，與AKB年度總選有別。[共同通信系エンタメOVO](https://tvfan.kyodo.co.jp/news/topics/1079225)\n\n來源報道的票數為460,856票，不能當作獨立投票人數。來源列出AKB48的17個姓名：入山杏奈、大家志津香、大和田南那、岡田奈々、柏木由紀、加藤玲奈、川本紗矢、木崎ゆりあ、小嶋陽菜、小嶋真子、島崎遥香、峯岸みなみ、向井地美音、武藤十夢、村山彩希、横山由依、渡辺麻友。本輪以現有chronology身份表精確對應14個canonical身份；村山彩希與渡辺麻友只對應provisional candidate identity，沒有計入；「木崎ゆりあ」與現有「木﨑ゆりあ」字形不一致，保留來源姓名，不自動合併。\n\n## 成員年覆蓋的淨增量\n\n新增14條2016-12-29來源連結，全部共用一個「最終48人選出」topic；新增member-year列0、source／claim／central event 0。全庫已知人年維持1,411。按H784同一套5／8／3–5題材槽算法，最低缺口1,574→1,571（減3），偏好缺口3,071→3,063（減8）；0列跨過整體最低門檻。14條來源列只給14人共享同一題材，不能視為14件獨立歷史事件。已知人年槽數不是整體完成率，完整member-year及unique event-family分母unknown。\n\n島崎遥香舊owner row保留在畢業／離隊topic；雖然其related-event陣列提及12月31日揭榜，該topic本身不是12月29日最終選拔。因此H813新增一條不同日期、不同shared topic的選拔結果連結。來源名單只支持入選結果，不支持玩家投票、收看、成員本人到場、rank或連續在籍。\n\n## 驗收\n\n- 指定R15：${current.checks.length} checks／${current.passed} PASS／${current.failed} inherited FAIL／exit 1。對照H812的${baseline.checks.length}個name/status/reason tuples全部不變；H813新增檢查PASS，新／改FAIL 0。\n- Acceptance matrix維持619 rows／618 checks；無可玩事件或acceptance row。\n- Runtime、save、replay、UI與0.11凍結不變；本輪只有研究索引與研究驗證，沒有遊戲實玩驗收。\n- Evidence：[validation delta](../../output/h813/validation-delta.json)、[current result](../../output/h813/r15-current-after-h813.json)、[priority budget](../../data/research/2026-10-25-member-chronology/member-year-priority-budget-h813.json)。\n`;
writeText('docs/research/akb-2016-yume-kouhaku-finalist-crosswalk-h813.md',report);
const qa=`# H813 QA｜2016 NHK「夢の紅白選抜」AKB48名單crosswalk\n\n- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H812 6,358 member-event rows／1,411 known member-years／minimum-preferred gap 1,574／3,071 → ORICON列17個AKB48姓名：14 canonical、2 provisional candidate不計、1 spelling-variant unresolved；新增14個shared-topic owner rows、0人年／source／claim／event／playable／acceptance → R15 ${current.checks} checks／${current.passed} PASS／${current.failed} inherited FAIL／exit 1；H812舊${baseline.checks} tuples不變、H813新增PASS、新／改FAIL 0 → 以年度mandatory-event ledger挑淨增量更高的獨立題材，保留未知母數。\n- **淨增量：**已知人年不變1,411；minimum gap減3至1,571，preferred減8至3,063；沒有年度列跨過project minimum。\n- **界線：**只記最終入選，不推玩家投票／收視／到場、個人rank（12/31才揭榜）或連續在籍；保留2個candidate與1個字形未解。\n- **矩陣／凍結：**acceptance維持619 rows／618 checks／0 runtime；0.11、save、replay及UI未改。R15的188項FAIL均屬H812既有項目；未跑build/game/browser測試。\n- **證據：**\`output/h813/r15-current-after-h813.json\`、\`output/h813/validation-delta.json\`、\`output/h813/postwrite-2026-11-26/manifest.json\`。\n`;
writeText('docs/qa/h813-report.md',qa);

const progress=`<!-- H813-STATUS-BEGIN -->\n# H813｜2016夢の紅白選抜AKB48名單crosswalk\n\n- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H812：6,358 member-event rows／1,411 known member-years／minimum-preferred gap 1,574／3,071 → ORICON最終名單17個AKB48姓名：14 canonical、2 candidate不計、1字形未解；新增14個日期限定owner及一個shared topic，0來源／claim／event／人年 → R15 690 checks／502 PASS／188 inherited FAIL／exit 1；H812舊689 tuples不變、H813新PASS、新／改FAIL 0 → 下一批按年度mandatory事件與既有題材去重索引挑淨增量更高的候選，不延伸同一事件硬湊人頭。\n- **淨增量：**已知人年1,411不變；minimum gap 1,574→1,571（−3），preferred gap 3,071→3,063（−8）；0列跨過project minimum。全庫完整分母及unique event-family需求仍unknown，不能報整體完成百分比。\n- **矩陣／凍結：**research_design_note新增1；acceptance維持619 rows／618 checks／0 full／71 partial／525 gap／26 reference-only／0 runtime。H418已存在的七階段企劃不重複建個人事件。0.11 runtime／save／replay／UI未改；本批是已驗證研究索引，不是已接入或已實玩。\n<!-- H813-STATUS-END -->`;
replaceBlock('PROGRESS.md','<!-- H813-STATUS-BEGIN -->','<!-- H813-STATUS-END -->',progress);

const task=`<!-- H813-TASKS-BEGIN -->\n# H813｜2016 NHK「夢の紅白選抜」AKB48入選者crosswalk\n\n- [x] 直接重開ORICON final result；核對AKB48 subset為17人並與五團342人／48名範圍分開。\n- [x] 交叉表：14 canonical owner、2 provisional candidate withheld、木崎ゆりあ字形差異保留name-only。\n- [x] 建立14條同一shared selection topic owner rows；member-year新增0，12/29選出與12/31揭榜分開。\n- [x] 以H784 census計淨增量：known years 1,411不變，minimum／preferred gap減3／8；不加matrix checkpoint或acceptance row。\n- [x] R15：690 checks／502 PASS／188 inherited FAIL；H812舊689 tuples不變，H813新PASS，新／改FAIL 0。\n- [x] 更新來源索引、驗收矩陣research note、progress／handoffs、QA、summary與pre/postwrite SHA。\n- [ ] 下一入口：依mandatory event index選一個淨增量更高的single／individual-work題材；若可靠個人事件不足，使用有來源的團體shared topic，不強行補個人名場面。\n<!-- H813-TASKS-END -->`;
replaceBlock('TASKS.md','<!-- H813-TASKS-BEGIN -->','<!-- H813-TASKS-END -->',task);

const readme=`<!-- H813-README-BEGIN -->\n### H813研究索引｜2016「夢の紅白選抜」AKB48最終名單\n\nORICON列出17名AKB48最終入選姓名：14個現有canonical身份可連結、2個候選身份不計、1個字形不一致保留原名。新增14條同一選拔topic的成員年連結，未改人年分母、事件或runtime。按H784題材槽計算minimum／preferred gap減3／8；R15 690／502 PASS／188 inherited FAIL，H812舊689 checks全不變、H813 PASS。整體分母仍unknown，研究索引並非可玩功能。詳見[研究稿](docs/research/akb-2016-yume-kouhaku-finalist-crosswalk-h813.md)。\n<!-- H813-README-END -->`;
replaceBlock('README.md','<!-- H813-README-BEGIN -->','<!-- H813-README-END -->',readme);

const inventory=`<!-- H813-SOURCE-BEGIN -->\n## H813 contemporaneous source recheck｜2016 NHK最終48名單\n\n- AKB15-S1662／claim AKB15-C1693｜[ORICON同期最終結果報道](https://www.oricon.co.jp/news/2083875/full/)，2016-12-29；於2026-11-26重開。AKB48 17/128、五團342人中選48；來源列17個AKB48姓名並分開最終選出與12/31現場排名。460,856是報道票數，不是已核實唯一投票者。\n- 重用既有source／claim／event；新增14 canonical member-owner links及1 research design note，無新source／claim／event／acceptance／playable row。R15 H813檢查PASS；全部H812舊checks保持原狀。\n- 共通信源：[エンタメOVO／共同通信系](https://tvfan.kyodo.co.jp/news/topics/1079225)記錄夢想介紹及App／數據放送分階段，與AKB年度總選不同；[日刊スポーツ](https://www.nikkansports.com/entertainment/akb48/news/1759515.html)記錄12/31山本彩第1、指原莉乃第2、島崎遥香第3及具名成員個人反應。\n<!-- H813-SOURCE-END -->`;
replaceBlock('SOURCE_INVENTORY.md','<!-- H813-SOURCE-BEGIN -->','<!-- H813-SOURCE-END -->',inventory);

const handoff=`<!-- H813-HANDOFF-BEGIN -->\n## H813 handoff｜2016「夢の紅白選抜」AKB48 final roster crosswalk\n\n- Baseline H812: 6,358 owner rows / 1,411 known member-years / minimum-preferred assignment gap 1,574 / 3,071; matrix 619 rows / 618 checks; runtime frozen at 0.11.\n- ORICON final list reopened 2026-11-26. 17 AKB source names: 14 exact canonical identities, 2 provisional candidates withheld, one 木崎／木﨑 spelling-only unresolved. 14 new owner rows share one 2016-12-29 final-selection topic; no new member-year, source, claim, event, event family, playable or acceptance row. Preserve 島崎遥香’s distinct departure-topic row even though its related-event list mentions the 12/31 reveal.\n- Net census H784 method: minimum gap 1,574→1,571 (−3); preferred 3,071→3,063 (−8); zero rows cross project minimum. Denominators and overall completion remain null.\n- R15: 690 checks / 502 PASS / 188 inherited FAIL / exit 1. All 689 H812 tuples unchanged, H813 PASS, new/changed failures 0. Evidence: output/h813/r15-current-after-h813.json and output/h813/validation-delta.json.\n- Next bounded action: use the mandatory-event inventory to choose a higher-net unique topic (single／solo／photobook or sourced group work); compare deduplicated owner coverage before expanding the candidate pool.\n- No build/game/browser/save/replay tests; research-only and runtime_verified=false.\n<!-- H813-HANDOFF-END -->`;
replaceBlock('CODEX_HANDOFF.md','<!-- H813-HANDOFF-BEGIN -->','<!-- H813-HANDOFF-END -->',handoff);

const debug=`<!-- H813-DEBUG-BEGIN -->\n## H813 debug｜已知最終名單與祖先差分\n\n- Source S1662 lines 11,18–23 lists AKB 17/128 in the five-group 48-member result. Exact-name canonical mapping is 14; provisional 村山彩希／渡辺麻友 are not credited, 木崎ゆりあ is not silently normalized to 木﨑ゆりあ.\n- 島崎遥香 has an existing owner whose topic is her graduation arc and whose related-event list includes 12/31 live reveal. It is not the 12/29 final-selection topic; H813 adds a distinct shared-topic row, preserving both.\n- H813 R15: 690 checks／502 PASS／188 inherited FAIL; H812's 689 tuples unchanged. H783/H811/H812 descendant formulas explicitly exclude or account for H813 owner/topic deltas.\n- H813 prewrite manifest: output/h813/prewrite-2026-11-26/manifest.json. Postwrite manifest: output/h813/postwrite-2026-11-26/manifest.json. Runtime, save, replay, UI and 0.11 remain untouched; no build/game/browser verification.\n<!-- H813-DEBUG-END -->`;
replaceBlock('DEBUG_HANDOFF.md','<!-- H813-DEBUG-BEGIN -->','<!-- H813-DEBUG-END -->',debug);

const snapshotFiles=[
  'data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-akb-milestones/akb-2016-yume-kouhaku-finalist-crosswalk-audit-h813.json','data/research/2026-10-25-member-chronology/member-year-coverage.json','data/research/2026-10-25-member-chronology/member-year-priority-budget-h813.json',
  'config/qa/history-interaction-matrix.json','output/r15-summary.json','output/r15/research-validation.json','scripts/validate-r15-research.mjs','scripts/apply-h813-yume-kouhaku-finalist-crosswalk.mjs','scripts/finalize-h813-yume-kouhaku-crosswalk.mjs',
  'docs/research/akb-2016-yume-kouhaku-finalist-crosswalk-h813.md','docs/qa/h813-report.md','PROGRESS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','TASKS.md','README.md','SOURCE_INVENTORY.md'
];
const postwrite='output/h813/postwrite-2026-11-26';
mkdirSync(resolve(root,postwrite),{recursive:true});
const postManifest={id:'H813',created_at:today,validation:'output/h813/validation-delta.json',files:[]};
for(const path of snapshotFiles){const bytes=readFileSync(resolve(root,path));const archive_name=path.replaceAll('/','__');copyFileSync(resolve(root,path),resolve(root,postwrite,archive_name));postManifest.files.push({path,archive_name,sha256:sha(bytes),bytes:bytes.length});}
writeJson(postwrite+'/manifest.json',postManifest);

console.log(JSON.stringify({status:'finalized',before:[baseline.checks.length,baseline.passed,baseline.failed],after:[current.checks.length,current.passed,current.failed],old_tuples_changed:changed.length,new_checks:added,new_or_changed_failures:newOrChangedFailures,postwrite_manifest:postwrite+'/manifest.json'},null,2));
