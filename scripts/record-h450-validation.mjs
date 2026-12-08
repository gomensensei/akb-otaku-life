import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const write=(p,v)=>writeFileSync(resolve(root,p),v,'utf8');
const json=p=>JSON.parse(read(p));
const assert=(condition,message)=>{if(!condition)throw Error(message);};
const replaceBetween=(s,a,b,r,label)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert(i>=0&&j>i,label+' anchors missing.');return s.slice(0,i)+r+s.slice(j);};
const result=json('output/r15/research-validation.json'),summary=json('output/r15-summary.json');
const passed=Number(process.argv[2]),failed=Number(process.argv[3]);
assert(Number.isInteger(passed)&&Number.isInteger(failed),'Pass/fail counts required.');
assert(result.passed===passed&&result.failed===failed&&summary.latest_research_batch==='H450'&&
  summary.sources===1875&&summary.claims===1938&&summary.group_event_research_rows===1425&&
  summary.member_event_candidates===4829&&summary.known_verified_member_year_records===1217&&
  summary.member_date_evidence_facts===3248&&summary.history_matrix_rows===438&&
  summary.history_matrix_checks===437&&summary.history_matrix_gaps===420,
  'H450 validation artifact or corpus totals mismatch.');
assert(passed===458&&failed===0,'H450 requires the recorded 458/458 PASS, 0 FAIL result.');
const acceptance='5來源／7主張／5個群體事件／51筆成員題材（41筆出演／開場角色、6筆在地段落、2筆昇格、2筆具名發言）；新增20個來源支持人年、更新21年、44筆日期presence、0身份。總庫1875/1938/1425/4829；421身份／1217點狀人年（完整分母unknown）／3248日期；矩陣438/437/420 gap。指定研究驗收器458/458 PASS、0 FAIL（研究資料與凍結v0.11完整性，不代表實玩）；research-only，runtime／存檔／replay／凍結v0.11未改。';
const validation='node scripts/validate-r15-research.mjs：458/458 PASS、0 FAIL（研究資料與凍結v0.11完整性檢查，不代表實玩）。';

let report=read('docs/research/akb-2019-saitama-tour-day-night-team-contrast-h450.md');
const reportAnchor='## 驗收\n\n驗收待跑。';
assert(report.includes(reportAnchor),'H450 report acceptance anchor missing.');
report=report.replace(reportAnchor,'## 驗收\n\n'+validation);
assert(report.includes('458/458 PASS'),'H450 report did not receive the validator result.');
write('docs/research/akb-2019-saitama-tour-day-night-team-contrast-h450.md',report);

let progress=read('PROGRESS.md');
progress=replaceBetween(progress,'## H450研究批次','## H449研究批次',
  '## H450研究批次\n\n- [x] '+acceptance+'\n- 驗收只檢查研究索引與凍結v0.11完整性；不表示新事件已接入遊戲。先行名單、演出後媒體名單與昇格參演時點分開；玩家可選一隊、可行時兩場、錯過先行、晚看報導或不消費。\n- 下一步：沿時間線查2019-08-20神奈川場，核預定與實演名單、在地舞台段落及票務／物販入口。','PROGRESS');
write('PROGRESS.md',progress);

let tasks=read('TASKS.md');
tasks=replaceBetween(tasks,'## H450研究整理／驗收待跑','## H449完成／已驗收',
  '## H450完成／已驗收\n\n- [x] '+acceptance+'\n- [x] node scripts/validate-r15-research.mjs：458/458 PASS、0 FAIL。此為研究資料／凍結v0.11檢查，不是實玩驗收。\n- [ ] 接續研究2019-08-20神奈川巡演，保留預定／演出後名單與個人接觸差異。','TASKS');
write('TASKS.md',tasks);

let readme=read('README.md');
readme=replaceBetween(readme,'## 最新研究批次｜H450','\n\n- [x] H442',
  '## 最新研究批次｜H450\n\n- [x] '+acceptance+' 詳見[H450](docs/research/akb-2019-saitama-tour-day-night-team-contrast-h450.md)。\n\n> 指定驗收器只核對研究資料與凍結v0.11，不代表新事件已接入或實玩；runtime／存檔／replay／凍結v0.11未改。','README');
write('README.md',readme);

let index=read('RESEARCH_REPORT.md');
index=replaceBetween(index,'### H450｜埼玉雙場、Team A／K在地段落與昇格交接','### H449｜廣島巡演、日夜兩場與ニコ生預告',
  '### H450｜埼玉雙場、Team A／K在地段落與昇格交接\n\n- '+acceptance+' '+validation+'\n\n','RESEARCH_REPORT H450');
write('RESEARCH_REPORT.md',index);

let handoff=read('CODEX_HANDOFF.md');
handoff=replaceBetween(handoff,'## Latest checkpoint — H450','## Previous checkpoint — H446',
  '## Latest checkpoint — H450\n- '+acceptance+'\n- '+validation+'\n- Official plan: Team A 13:00 / Team K 18:00 at ウェスタ川越; 6,800円 member presale uses a non-first-come lottery, odds unknown. The later media-reported Team K list differs from the announced list; no cause inferred.\n- 岡田梨奈／小林蘭昇格生效日為2019-07-27；後來報導記錄兩人從「RESET」加入夜場。商品選購為可略過支線，存貨與個別購買未知。\n- Research-only; runtime/save/replay/frozen v0.11 unchanged. No gameplay/browser tests.\n- Next: continue with the 2019-08-20 Kanagawa tour stop.','CODEX_HANDOFF');
write('CODEX_HANDOFF.md',handoff);

let debug=read('DEBUG_HANDOFF.md');
debug=replaceBetween(debug,'## Current checkpoint — after H450','## Previous checkpoint — after H446',
  '## Current checkpoint — after H450\n- '+acceptance+'\n- node scripts/validate-r15-research.mjs: 458/458 PASS, 0 FAIL; this checks research-data and frozen-v0.11 integrity only, not gameplay.\n- No runtime implementation or gameplay/browser tests. Runtime/save/replay/frozen v0.11 unchanged.\n- Next: continue research with 2019-08-20 Kanagawa, checking announced vs reported participant lists and access conditions.','DEBUG_HANDOFF');
write('DEBUG_HANDOFF.md',debug);

console.log(JSON.stringify({recorded:'H450',passed,failed,research_only:true,runtime_save_replay_frozen_v011_changed:false},null,2));
