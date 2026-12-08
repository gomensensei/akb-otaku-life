import fs from 'node:fs';
const paths=['src/world/akb-moments-v76.ts','scripts/apply-h737-anime-expo-runtime.mjs'];
const substitutions=[
  ['公告列16名預定演出者，但提醒成員可能臨時變更', '公告列16名預定演出者（依頁面簡略寫法保留：倉持・小嶋・指原・高城・高橋・前田（敦）・前田（亜）・秋元・板野・大島・小野・仁籐・藤江・峯岸・宮澤・北原），並提醒成員可能臨時變更'],
  ['並預告下午4時演出；該票價是展會通行證', '並預告下午4時演出，會前預估全展會100,000人；這是預測而非結果。該票價是展會通行證'],
  ["publiclyKnownFrom:'2010-07-02'", "publiclyKnownFrom:'2010-07-07'"],
];
for(const path of paths){let text=fs.readFileSync(path,'utf8');for(const [before,after] of substitutions){if(!text.includes(before))throw new Error(`Expected copy segment missing in ${path}: ${before}`);text=text.replace(before,after);}fs.writeFileSync(path,text,'utf8');}
console.log('H737 card copy now contains the provisional name list and the correctly separated forecast.');
