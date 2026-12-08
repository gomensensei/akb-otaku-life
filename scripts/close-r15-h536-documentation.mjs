import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root=process.cwd();
const read=(p)=>readFileSync(resolve(root,p),'utf8');
const write=(p,v)=>writeFileSync(resolve(root,p),v,'utf8');
const summary=JSON.parse(read('output/r15-summary.json'));
if(summary.latest_research_batch!=='H536'||summary.h536_validated!==true||summary.h536_validation_passed!==543||summary.h536_validation_failed!==0)throw new Error('H536 close requires an actual designated-validator 543/543 PASS.');
const totals='2122 sources / 2231 claims / 1587 group events / 5491 member candidates; 421 identities / 1304 known member-years (full denominator unknown) / 3655 date facts; matrix 521 rows / 520 checks / 503 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.';
const handoff='## Latest research checkpoint — H536 (designated validator 543/543 PASS)\n\nH536 adds the 2007-04-01 Osaka tour finale and an attendee-reported Chocolove from AKB48 reveal/performance. The official March 24 notice names 中西里菜、秋元才加、宮澤佐江 and only schedules reveals for March 31 and April 1; one same-day attendee reports what happened on April 1. Three existing 2007 member-years gain one shared topic and date point; no new identity or member-year. Totals: '+totals+'\n\nReport: [H536](docs/research/akb-2007-osaka-tour-finale-chocolove-reveal-h536.md). Pre-apply backup: output/r15/backups/H536-2026-11-19-preapply/. `node scripts/validate-r15-research.mjs`: 543/543 PASS, 0 FAIL. This validates research-data indexing and frozen-version integrity, not simulation or browser gameplay. Research-only; runtime/save/replay/frozen v0.11 unchanged. Next: continue deduplicated 2007 public-work research.';

let progress=read('PROGRESS.md');
progress=progress.replace('# H536｜2007春季巡演大阪Finale與Chocolove from AKB48公開演出（研究資料；待驗收）','# H536｜2007春季巡演大阪Finale與Chocolove from AKB48公開演出（研究驗收543/543 PASS）');
progress=progress.replace('Research-only，runtime／存檔／replay／凍結v0.11不變。驗收待執行。','指定 `node scripts/validate-r15-research.mjs`：543/543 PASS、0 FAIL；只驗研究資料與凍結版本完整性，不代表runtime或實玩。Research-only，runtime／存檔／replay／凍結v0.11不變。');
progress=progress.replace('指定研究驗收器待執行；其後續查不同來源支持的2007公開工作與地域入口，不硬湊獨立成員名場面。','3月31日實況、票務及個人入場仍unknown；下一批續查不同來源支持的2007公開工作與地域入口，不硬湊獨立成員名場面。');
write('PROGRESS.md',progress);

let tasks=read('TASKS.md');
tasks=tasks.replace('- [ ] 執行 node scripts/validate-r15-research.mjs 並記錄結果。','- [x] 指定 `node scripts/validate-r15-research.mjs`：543/543 PASS、0 FAIL；只驗研究資料與凍結版本完整性，不代表runtime或實玩。');
write('TASKS.md',tasks);

let inventory=read('SOURCE_INVENTORY.md');
inventory=inventory.replace('H536新增2來源／1主張／1子事件／3共享候選／3日期事實／1矩陣gap；0身份／人年，research-only。','H536新增2來源／1主張／1子事件／3共享候選／3日期事實／1矩陣gap；0身份／人年；指定驗收543/543 PASS、0 FAIL，research-only。');
write('SOURCE_INVENTORY.md',inventory);

const reportPath='docs/research/akb-2007-osaka-tour-finale-chocolove-reveal-h536.md';
let report=read(reportPath);
report=report.replace('新增2來源／1主張／1大阪Finale子事件／3名共享成員題材／3日期presence；0新身份、人年。H536仍是runtime gap。','新增2來源／1主張／1大阪Finale子事件／3名共享成員題材／3日期presence；0新身份、人年。指定 `node scripts/validate-r15-research.mjs`：543/543 PASS、0 FAIL，只驗研究資料與凍結版本完整性，不代表runtime或實玩。H536仍是runtime gap。');
write(reportPath,report);

for(const path of ['CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md']){
 const old=read(path),marker='## Latest research checkpoint — H536 (validator pending)',next='\n\n## Latest research checkpoint — H535';
 const start=old.indexOf(marker),end=old.indexOf(next,start);
 if(start<0||end<0)throw new Error('Cannot find pending H536 checkpoint in '+path);
 write(path,handoff+old.slice(end));
}
let researchReport=read('RESEARCH_REPORT.md');
const start=researchReport.indexOf('## Latest research checkpoint — H536 (validator pending)'),end=researchReport.indexOf('\n\n## Latest research checkpoint — H535',start);
if(start<0||end<0)throw new Error('Cannot find pending H536 checkpoint in RESEARCH_REPORT.md');
write('RESEARCH_REPORT.md',handoff+researchReport.slice(end));

console.log(JSON.stringify({batch:'H536',validation:'543/543 PASS',updated:['PROGRESS.md','TASKS.md','SOURCE_INVENTORY.md','RESEARCH_REPORT.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md',reportPath]},null,2));
