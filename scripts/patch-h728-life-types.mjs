import fs from 'node:fs';
const file='src/sim/akb-life.ts';
let text=fs.readFileSync(file,'utf8');
const replace=(before,after,label)=>{const count=text.split(before).length-1;if(count!==1)throw new Error(`${label}: expected one anchor, found ${count}`);text=text.replace(before,after);};
replace("|'bingo-eventday-save'|'chocolove-follow'", "|'bingo-eventday-save'|'akbingo08-start-read'|'akbingo08-start-save'|'akbingo08-watch-route'|'akbingo08-region-read'|'akbingo08-region-compare'|'akbingo08-region-save'|'akbingo08-oct08-read'|'akbingo08-oct08-save'|'akbingo08-oct15-read'|'akbingo08-oct15-save'|'akbingo19-retro-read'|'akbingo19-retro-compare'|'akbingo19-retro-save'|'chocolove-follow'", 'action response union');
replace('||BINGO_SHIBUYA_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)', '||BINGO_SHIBUYA_RESPONSES.has(e.response)||AKBINGO_2008_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)', 'interest accounting');
fs.writeFileSync(file,text,'utf8');
console.log('H728 response types and interest accounting wired.');
