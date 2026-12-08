import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H541-2026-11-19-validation-close-preapply');
const files = ['PROGRESS.md','TASKS.md','SOURCE_INVENTORY.md','RESEARCH_REPORT.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','docs/research/akb-member-generation-coverage.md','docs/research/akb-2007-bingo-tower-shibuya-lottery-roster-h541.md'];
const summary = JSON.parse(readFileSync(resolve(root,'output/r15-summary.json'),'utf8'));
const ensure = (condition,message) => { if(!condition) throw new Error(message); };
ensure(summary.latest_research_batch==='H541' && summary.h541_validated===true && summary.h541_validation_passed===548 && summary.h541_validation_failed===0, 'H541 designated validation has not passed 548/548.');
ensure(summary.sources===2126 && summary.claims===2236 && summary.group_event_research_rows===1591 && summary.member_event_candidates===5561 && summary.history_matrix_rows===526 && summary.history_matrix_checks===525 && summary.history_matrix_gaps===508, 'H541 totals have changed; reconcile before closing documentation.');
mkdirSync(backup,{recursive:false});
for(const file of files){const target=resolve(backup,file.replaceAll('/','__'));mkdirSync(dirname(target),{recursive:true});copyFileSync(resolve(root,file),target);}

const replaceAllExact=(text,from,to)=>text.split(from).join(to);
const updates = new Map();
for(const file of files){
  let text=readFileSync(resolve(root,file),'utf8');
  text=replaceAllExact(text,'## Latest research checkpoint — H540 (designated validator 547/547 PASS)\n## Latest research checkpoint — H540 (designated validator 547/547 PASS)','## Latest research checkpoint — H540 (designated validator 547/547 PASS)');
  text=replaceAllExact(text,'## H540新增來源｜「BINGO!」發售週跨店握手會排程\n## H540新增來源｜「BINGO!」發售週跨店握手會排程','## H540新增來源｜「BINGO!」發售週跨店握手會排程');
  text=replaceAllExact(text,'以下逐人長表尚未重建；逐人題材數以 data/research/2026-10-25-member-chronology/member-year-coverage.json 為準，驗收矩陣以 config/qa/history-interaction-matrix.json 為準。以下逐人長表尚未重建；逐人題材數以 data/research/2026-10-25-member-chronology/member-year-coverage.json 為準，驗收矩陣以 config/qa/history-interaction-matrix.json 為準。','以下逐人長表尚未重建；逐人題材數以 data/research/2026-10-25-member-chronology/member-year-coverage.json 為準，驗收矩陣以 config/qa/history-interaction-matrix.json 為準。');
  if(file==='PROGRESS.md'){
    text=text.replace('（驗收待跑）','（研究驗收548/548 PASS）');
    text=text.replace('；驗收尚待跑，不代表runtime或實玩。','；指定研究驗收器548/548 PASS，只驗資料索引與凍結v0.11，不代表runtime或實玩。');
    text=text.replace('- 執行指定R15研究驗收器；若舊批次累計斷言與H541增量衝突，保留舊基線並增加明確相容分支，再回歸同一驗收器。','- 指定 `node scripts/validate-r15-research.mjs`：548/548 PASS、0 FAIL；H541 report、來源與矩陣已對齊。');
    text=text.replace('- 如驗收通過，封存H541文件和交接，繼續去重查找2007年未覆蓋媒介／地域公開工作；不以官方預告冒充活動實況，不硬湊獨立成員名場面。','- 下一步繼續去重查找2007年未覆蓋媒介／地域公開工作；不以官方預告冒充活動實況，不硬湊獨立成員名場面。');
  }
  if(file==='TASKS.md'){
    text=text.replace('- [x] 擴充 AKB15-S42 已有事件，不重複建來源／群體事件；14人共享一個2007 topic，其中11人新增候選列，更新舊3列刊登時間；0新身份／人年／日期presence。','- [x] 擴充 AKB15-S42 已有事件，不重複建來源／群體事件；14人完整名單，其中11人新增未計數候選列，保留舊3列的原計數及更新其公告時間；0新身份／人年／日期presence。');
    text=text.replace('- [x] 建立H541研究稿、matrix列、備份及與H540排程關聯；更新來源庫、成員年度數、README、進度與交接；runtime／存檔／replay／v0.11不變。','- [x] 建立H541研究稿、matrix列、備份及與H540排程關聯；更新來源庫、成員覆蓋索引、README、進度與交接；runtime／存檔／replay／v0.11不變。');
    text=text.replace('- [ ] 執行 `node scripts/validate-r15-research.mjs` 並按輸出收斂累計相容斷言。','- [x] 執行指定 `node scripts/validate-r15-research.mjs`：548/548 PASS、0 FAIL；舊批次相容斷言保留。');
    text=text.replace('## H540｜「BINGO!」發售週握手會官方預定排程（已驗收）\n','');
  }
  if(file==='SOURCE_INVENTORY.md') text=text.replace('1 matrix gap；research-only。研究稿：[H541]','1 matrix gap；指定驗收548/548 PASS；research-only。研究稿：[H541]');
  if(['RESEARCH_REPORT.md','README.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md'].includes(file)){
    text=text.replace('## Latest research checkpoint — H541 (designated validation pending)','## Latest research checkpoint — H541 (designated validator 548/548 PASS)');
    text=text.replace('Pre-apply backup: output/r15/backups/H541-2026-11-19-preapply/. Validation pending. Research-only; runtime/save/replay/frozen v0.11 unchanged.','Pre-apply backup: output/r15/backups/H541-2026-11-19-preapply/. `node scripts/validate-r15-research.mjs`: 548/548 PASS, 0 FAIL; this validates research indexing and frozen-v0.11 integrity only, not game runtime or play. Research-only; runtime/save/replay/frozen v0.11 unchanged.');
  }
  if(file==='docs/research/akb-2007-bingo-tower-shibuya-lottery-roster-h541.md'){
    text=text.replace('指定研究驗收器結果待執行。','指定 `node scripts/validate-r15-research.mjs`：548/548 PASS、0 FAIL；只驗研究資料索引與凍結v0.11完整性，不代表runtime、存檔、replay或實玩。');
    text=text.replace('另為其餘11人加入同一共享的2007預定公開工作題材。','另將其餘11人列為未計數的2007預定名單候選；既有三位成員的計數題材不增加。');
    text=text.replace('完整預定名單14人共用一個topic；既有3筆成員題材保留，另11人以未計數預定名單候選記錄','完整預定名單14人共用一個事件；既有3筆成員題材保留，另11人以未計數預定名單候選記錄');
  }
  updates.set(file,text);
}
for(const [file,text] of updates) writeFileSync(resolve(root,file),text,'utf8');
console.log(JSON.stringify({batch:'H541',validation:`${summary.h541_validation_passed}/${summary.h541_validation_passed} PASS`,backup,documents:files.length},null,2));
