import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const write=(p,s)=>writeFileSync(resolve(root,p),s,'utf8');
const load=p=>JSON.parse(read(p));
const save=(p,x)=>write(p,JSON.stringify(x,null,2)+'\n');
function replaceOnce(path,from,to){const s=read(path);if(!s.includes(from))throw Error(`${path}: missing expected text: ${from}`);write(path,s.replace(from,to));}
function replaceAll(path,from,to){const s=read(path);if(!s.includes(from))throw Error(`${path}: missing expected text: ${from}`);write(path,s.replaceAll(from,to));}

const validation=load('output/r15/research-validation.json'),summary=load('output/r15-summary.json');
if(summary.latest_research_batch!=='H481'||validation.passed!==489||validation.failed!==0)throw Error('Expected H481 validator result 489 PASS / 0 FAIL.');
Object.assign(summary,{h480_validation_passed:488,h480_validation_failed:0,h480_validated:true,h481_validated:true,h481_validation_passed:489,h481_validation_failed:0,h481_validation_scope:validation.scope,research_validation_passed:489,research_validation_failed:0,research_validation_note:'489/489 PASS after H481; research-data and frozen-v0.11 integrity only, not simulation or browser playthrough.',research_validation:{command:'node scripts/validate-r15-research.mjs',result:'PASS',passed:489,failed:0,artifact:'output/r15/research-validation.json'}});
save('output/r15-summary.json',summary);

replaceOnce('PROGRESS.md','## H481｜劇場18周年年度獎項與七名得主（驗收待跑）','## H481｜劇場18周年年度獎項與七名得主（研究驗收489/489 PASS）');
replaceOnce('PROGRESS.md','- 下一步：只跑指定研究驗收器，通過後繼續下一個未重複、可追來源題材。','- 驗收：`node scripts/validate-r15-research.mjs` 489/489 PASS、0 FAIL；只驗研究資料、來源關係與凍結v0.11完整性，不代表玩法已接入或實玩。\n- 下一步：繼續拓展下一個未重複、可追來源的AKB年代題材。');
replaceOnce('PROGRESS.md','## H480｜《OUT OF 48》決賽、UNLAME與TGC首次舞台（研究驗收487/487 PASS）','## H480｜《OUT OF 48》決賽、UNLAME與TGC首次舞台（研究驗收488/488 PASS）');
replaceOnce('PROGRESS.md','`node scripts/validate-r15-research.mjs` 487/487 PASS、0 FAIL；僅驗研究資料、來源關係與凍結v0.11完整性，不代表玩法已接入或實玩。','`node scripts/validate-r15-research.mjs` 488/488 PASS、0 FAIL；僅驗研究資料、來源關係與凍結v0.11完整性，不代表玩法已接入或實玩。');

replaceOnce('TASKS.md','## H481｜劇場18周年年度獎項與七名得主（驗收待跑）','## H481｜劇場18周年年度獎項與七名得主（研究驗收489/489 PASS）');
replaceOnce('TASKS.md','- [ ] 只跑 node scripts/validate-r15-research.mjs；不跑build/game/browser tests。','- [x] `node scripts/validate-r15-research.mjs`：489/489 PASS、0 FAIL；研究資料與凍結v0.11完整性檢查，不代表遊戲可玩或已實玩。未跑build/game/browser tests。');
replaceOnce('TASKS.md','## H480｜《OUT OF 48》與UNLAME首次舞台（研究驗收487/487 PASS）','## H480｜《OUT OF 48》與UNLAME首次舞台（研究驗收488/488 PASS）');
replaceOnce('TASKS.md','- [x] `node scripts/validate-r15-research.mjs`：487/487 PASS、0 FAIL；研究資料與凍結v0.11完整性檢查，不代表遊戲可玩或已實玩。未跑build/game/browser tests。','- [x] `node scripts/validate-r15-research.mjs`：488/488 PASS、0 FAIL；研究資料與凍結v0.11完整性檢查，不代表遊戲可玩或已實玩。未跑build/game/browser tests。');

replaceOnce('README.md','## Latest research checkpoint — H481 (research applied; validator pending)','## Latest research checkpoint — H481 (research validator 489/489 PASS)');
replaceOnce('README.md','## Latest research checkpoint — H480 (research validator 487/487 PASS)','## Latest research checkpoint — H480 (research validator 488/488 PASS)');
replaceOnce('RESEARCH_REPORT.md','Research-only; validator pending.','Research-only; validator 489/489 PASS, 0 FAIL (evidence/data/frozen-v0.11 integrity only, not gameplay).');
replaceOnce('RESEARCH_REPORT.md','Research-only; validator 487/487 PASS, 0 FAIL (evidence/data/frozen-v0.11 integrity only, not gameplay).','Research-only; validator 488/488 PASS, 0 FAIL (evidence/data/frozen-v0.11 integrity only, not gameplay).');

replaceOnce('CODEX_HANDOFF.md','## Latest checkpoint — H481 (research applied; validator pending)','## Latest checkpoint — H481 (research validator 489/489 PASS)');
replaceOnce('CODEX_HANDOFF.md','- Only run node scripts/validate-r15-research.mjs; no build/game/browser tests.','- `node scripts/validate-r15-research.mjs`: 489/489 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests.');
replaceOnce('CODEX_HANDOFF.md','## Latest checkpoint — H480 (research validator 487/487 PASS)','## Latest checkpoint — H480 (research validator 488/488 PASS)');
replaceOnce('CODEX_HANDOFF.md','- `node scripts/validate-r15-research.mjs`: 487/487 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. No Git metadata in checkout.','- `node scripts/validate-r15-research.mjs`: 488/488 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. No Git metadata in checkout.');

replaceOnce('DEBUG_HANDOFF.md','## Current checkpoint — H481 (research applied; validator pending)','## Current checkpoint — H481 (research validator 489/489 PASS)');
replaceOnce('DEBUG_HANDOFF.md','- Only run node scripts/validate-r15-research.mjs; no builds/game/browser tests.','- H481 acceptance passed; validator 489/489 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No builds/game/browser tests.');
replaceOnce('DEBUG_HANDOFF.md','## Current checkpoint — H480 (research validator 487/487 PASS)','## Current checkpoint — H480 (research validator 488/488 PASS)');
replaceOnce('DEBUG_HANDOFF.md','- One H480 acceptance check passed; validator 487/487 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No builds/game/browser tests.','- H480 acceptance check passed; validator 488/488 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No builds/game/browser tests.');

replaceAll('docs/research/akb-2023-out-of-48-unlame-tgc-h480.md','487/487 PASS','488/488 PASS');
replaceAll('docs/research/akb-2023-18th-anniversary-awards-h481.md','驗收待跑；','`node scripts/validate-r15-research.mjs`：489/489 PASS、0 FAIL；');
console.log(JSON.stringify({batch:'H481',passed:validation.passed,failed:validation.failed,h480_historical_passed:summary.h480_validation_passed},null,2));
