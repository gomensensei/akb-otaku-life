import fs from 'node:fs';
const file='src/sim/akb-life.ts';
let text=fs.readFileSync(file,'utf8');
const replace=(before,after,label)=>{const n=text.split(before).length-1;if(n!==1)throw new Error(`${label}: expected one anchor, found ${n}`);text=text.replace(before,after);};
replace("|'dareka-report-save'|'chocolove-follow'", "|'dareka-report-save'|'bingo-notice-read'|'bingo-budget-check'|'bingo-notice-save'|'bingo-window-read'|'bingo-window-save'|'bingo-eventday-read'|'bingo-eventday-compare'|'bingo-eventday-save'|'chocolove-follow'", 'action response union');
replace('||DAREKA_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)', '||DAREKA_RESPONSES.has(e.response)||BINGO_SHIBUYA_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)', 'interest accounting');
fs.writeFileSync(file,text,'utf8');
console.log('H727 response types and shared interest accounting wired.');
