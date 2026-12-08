import fs from 'node:fs';
const replacements={
  'PROGRESS.md':[
    ['H727專項靜態audit 19/19 PASS','H727專項靜態audit 20/20 PASS'],
    ['專項19/19靜態audit另行記錄','專項20/20靜態audit另行記錄'],
  ],
  'TASKS.md':[['專項audit 19/19 PASS','專項audit 20/20 PASS']],
  'README.md':[['H727靜態audit 19/19 PASS','H727靜態audit 20/20 PASS']],
  'CODEX_HANDOFF.md':[['H727 static audit 19/19 PASS','H727 static audit 20/20 PASS']],
  'DEBUG_HANDOFF.md':[
    ['`node scripts/audit-h727-static.mjs`：19/19 PASS','`node scripts/audit-h727-static.mjs`：20/20 PASS'],
    ['- Active `akb-life.ts`從v67 moments及v39 members讀取H727常數／名冊；14名公告預定人員保持計畫名單。三個日期窗口接八個response，career/age/residence/resource cue只影響文字；沒有消費、draw或attendance副作用。','- Active `akb-life.ts`從v67 moments及v39 members讀取H727常數／名冊；14名公告預定人員保持計畫名單。三個日期窗口接八個response，career/age/residence/resource cue只影響文字；沒有消費、draw或attendance副作用。\n- Active `AKB_MOMENTS`目錄已切換到v67；若只匯入H727常數但主目錄留在v66，事件不會進入`nextAkbPending`。本輪已修正並納入audit。'],
  ],
  'RESEARCH_REPORT.md':[['H727靜態audit 19/19 PASS','H727靜態audit 20/20 PASS']],
  'docs/qa/h727-bingo-shibuya-report.md':[
    ['**19/19 PASS**','**20/20 PASS**'],
    ['- v67三個moment引用S42；v39名冊14個預定名額，其中13個canonical identity及1個候選crosswalk；八個回應ID和玩家生活條件cue均有靜態接線。','- active `AKB_MOMENTS`實際改由v67目錄載入；v67三個moment引用S42；v39名冊14個預定名額，其中13個canonical identity及1個候選crosswalk；八個回應ID和玩家生活條件cue均有靜態接線。'],
  ],
};
for(const [file,pairs] of Object.entries(replacements)){
  let text=fs.readFileSync(file,'utf8');
  for(const [before,after] of pairs){const count=text.split(before).length-1;if(count!==1)throw new Error(`${file}: expected one ${before.slice(0,55)}; found ${count}`);text=text.replace(before,after);}
  fs.writeFileSync(file,text,'utf8');
}
console.log('H727 audit count and v67 active-catalogue finding reflected in current handoffs.');
