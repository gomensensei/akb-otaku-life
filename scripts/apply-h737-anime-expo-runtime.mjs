import fs from 'node:fs';
import { createHash } from 'node:crypto';
const out='output/h737', backupDir=`${out}/prewrite-2026-11-24`;
const read=p=>fs.readFileSync(p,'utf8'), write=(p,s)=>fs.writeFileSync(p,s,'utf8'), sha=s=>createHash('sha256').update(s).digest('hex');
const once=(s,a,b,label)=>{const i=s.indexOf(a);if(i<0||s.indexOf(a,i+a.length)>=0)throw Error(`Expected one exact match: ${label}`);return s.slice(0,i)+b+s.slice(i+a.length)};
const eventId='akb-2010-anime-expo-los-angeles-guest-appearance-and-reported-meet-and-greet';
const noticeId='akb-2010-anime-expo-provisional-live-lineup-and-la-planning';
const reportId='akb-2010-anime-expo-local-reports-and-one-attendee-memory';
const responses=['anime-expo-notice-read','anime-expo-plan-check','anime-expo-post-report-read','anime-expo-report-save'];
const research='data/research/2026-10-25-akb-milestones/';
const ev=JSON.parse(read(`${research}events.json`)).find(x=>x.id===eventId);
const sources=JSON.parse(read(`${research}sources.json`));
const claims=JSON.parse(read(`${research}claims.json`));
if(!ev)throw Error('Existing Anime Expo group event missing.');
for(const id of ['AKB15-S1453','AKB15-S1454','AKB15-S1455','AKB15-S1456'])if(!sources.some(x=>x.id===id))throw Error(`Missing indexed source ${id}`);
for(const id of ['AKB15-C1459','AKB15-C1460','AKB15-C1461','AKB15-C1462'])if(!claims.some(x=>x.id===id))throw Error(`Missing indexed claim ${id}`);
const enginePath='src/sim/engine.ts', lifePath='src/sim/akb-life.ts';
if(!read(enginePath).includes("ENGINE_VERSION = 'growth-0.86.0'"))throw Error('Expected .86 active baseline.');
if(read(lifePath).includes(noticeId)||read(lifePath).includes(reportId))throw Error('H737 moments already occur in active life code.');
fs.mkdirSync(backupDir,{recursive:true});
const backupPaths=['package.json','package-lock.json',enginePath,'src/sim/save.ts',lifePath,'src/world/akb-moments-v75.ts','config/qa/playable-slice-matrix.json','config/qa/history-interaction-matrix.json','README.md','SOURCE_INVENTORY.md','RESEARCH_REPORT.md','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md'];
const b={id:'H737-prewrite-backup',date:'2026-11-24',files:[]};
for(const p of backupPaths){const s=read(p),target=`${backupDir}/${p.replaceAll('/','__')}`;write(target,s);b.files.push({path:p,backup:target,sha256:sha(s)});}
write(`${backupDir}/manifest.json`,JSON.stringify(b,null,2)+'\n');

// Freeze .86 before touching the active engine.
write('src/sim/akb-life-v86.ts',read(lifePath));
const e86=read(enginePath).replace("from './akb-life';","from './akb-life-v86';");
if(e86===read(enginePath))throw Error('Could not bind frozen .86 life module.');
write('src/sim/engine-v86.ts',e86);
write(`${out}/frozen-v86-sha256.json`,JSON.stringify({id:'H737-frozen-growth-0.86',date:'2026-11-24',engine_version:'growth-0.86.0',files:Object.fromEntries(['src/sim/engine-v86.ts','src/sim/akb-life-v86.ts'].map(p=>[p,sha(read(p))])),note:'Frozen before H737 .87 runtime changes; SHA-only, not execution compatibility evidence.'},null,2)+'\n');

write('src/world/akb-moments-v76.ts',`import {AKB_MOMENTS as V75,ELECTION_APPEAL_ROSTER_2010,ELECTION_APPEAL_ROSTER_2010_MOMENT} from './akb-moments-v75';
import type {AkbMoment} from './akb-moments-v12';
export {ELECTION_APPEAL_ROSTER_2010,ELECTION_APPEAL_ROSTER_2010_MOMENT,KAMIKYOKUTACHI_ALBUM_NO1,KAMIKYOKUTACHI_ALBUM_NO1_MOMENT,SKE_EXCLUSIVE_ANNOUNCEMENT,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT};

export const ANIME_EXPO_2010_NOTICE='${noticeId}';
export const ANIME_EXPO_2010_REPORT='${reportId}';
export const ANIME_EXPO_2010_NOTICE_MOMENT:AkbMoment={id:ANIME_EXPO_2010_NOTICE,kind:'report',available:'2010-05-27',date:'2010-07-01',publiclyKnownFrom:'2010-05-27',title:'洛杉磯Anime Expo：AKB48的16人暫定演出名單',text:'AKB48官方5月27日公告稱，AKB48獲邀以「Guest of Honor-Special Dream Ambassadors」身分參與7月1日至4日的洛杉磯Anime Expo 2010，並預定7月1日在Nokia Theatre演出；公告列16名預定演出者（依頁面簡略寫法保留：倉持・小嶋・指原・高城・高橋・前田（敦）・前田（亜）・秋元・板野・大島・小野・仁籐・藤江・峯岸・宮澤・北原），並提醒成員可能臨時變更，其他典禮出席人選當時未定。LA Times的會前指南把展會單日票列為45美元、四日票85美元，並預告下午4時演出，會前預估全展會100,000人；這是預測而非結果。該票價是展會通行證，來源沒有證明它就是演唱會門票或保證入場。指南所稱「首次海外演出」與已記錄的2009年巴黎公演矛盾，不在本卡沿用。',sources:['AKB15-S1453','AKB15-S1454'],mode:'news',exposureChance:0.16,availabilityNote:'曝光權重0.16是遊戲模擬值，不是海外知名度或媒體觸及率。官方邀請頁AKB15-S1452於本輪重開回傳404；本卡核心依仍可開啟的5月27日官方名單頁及同期洛杉磯會前指南。赴場、旅行證件、機票、最終陣容與演唱會票務均未知。'};
export const ANIME_EXPO_2010_REPORT_MOMENT:AkbMoment={id:ANIME_EXPO_2010_REPORT,kind:'report',available:'2010-07-07',date:'2010-07-01/2010-07-04',publiclyKnownFrom:'2010-07-07',title:'同一場Anime Expo，兩份不同尺度的事後記錄',text:'LAist／KPCC於7月2日報道，Anime Expo開幕日整體展會吸引近35,000人；這是該媒體對展會的估計，不是AKB48演唱會觀眾數。7月7日一篇單一到場者遊記則估計自己曾在演唱會換票隊伍等約兩小時，並描述抽選式Meet & Greet和其本人進入活動的經過。該作者所記隊伍及抽選不是官方規則、勝率或普遍體驗；文內所列八名Meet & Greet成員也不是演唱會完整名單或每人舞台出演證明。',sources:['AKB15-S1455','AKB15-S1456'],mode:'news',exposureChance:0.16,availabilityNote:'兩則報告的發表日期不同，並且統計尺度不同：一則是整個動漫展的媒體人流估計，一則是一個人的現場回憶。網誌作者表示自己當時仍在認識AKB48，並提到朋友協助其接觸團體；這只是個人入坑故事，不代表粉絲常見程度。'};
export const AKB_MOMENTS:AkbMoment[]=[...V75,ANIME_EXPO_2010_NOTICE_MOMENT,ANIME_EXPO_2010_REPORT_MOMENT];
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
`);

let engine=read(enginePath),save=read('src/sim/save.ts');
const aliases=[...engine.matchAll(/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g)].map(m=>m[1]);
if(aliases.length!==73||aliases.at(-1)!=='PREVIOUS_SEVENTY_THIRD_ENGINE_VERSION')throw Error(`Unexpected .86 alias order: ${aliases.length}`);
for(const n of aliases){engine=engine.replace(new RegExp(`\\b${n}\\b`,'g'),`__H737_${n}__`);save=save.replace(new RegExp(`\\b${n}\\b`,'g'),`__H737_${n}__`);}
const shifted=[...aliases.slice(1),'PREVIOUS_SEVENTY_FOURTH_ENGINE_VERSION'];
for(let i=0;i<aliases.length;i++){engine=engine.replaceAll(`__H737_${aliases[i]}__`,shifted[i]);save=save.replaceAll(`__H737_${aliases[i]}__`,shifted[i]);}
engine=once(engine,"export const ENGINE_VERSION = 'growth-0.86.0';","export const ENGINE_VERSION = 'growth-0.87.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.86.0';",'version bump');
engine=once(engine,"import * as v85 from './engine-v85';","import * as v85 from './engine-v85';\nimport * as v86 from './engine-v86';",'frozen .86 import');
for(const [a,b,l] of [
 ['if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v85.create(config);','if(version===PREVIOUS_ENGINE_VERSION)return v86.create(config);if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v85.create(config);','create dispatch'],
 ['if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v85.resources(s as v85.State);','if(s.version===PREVIOUS_ENGINE_VERSION)return v86.resources(s as v86.State);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v85.resources(s as v85.State);','resource dispatch'],
 ['if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v85.choiceReason(s as v85.State,c as v85.Choice);','if(s.version===PREVIOUS_ENGINE_VERSION)return v86.choiceReason(s as v86.State,c as v86.Choice);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v85.choiceReason(s as v85.State,c as v85.Choice);','choice dispatch'],
 ['if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v85.command(session as v85.Session,input as v85.Command);','if(session.state.version===PREVIOUS_ENGINE_VERSION)return v86.command(session as v86.Session,input as v86.Command);if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v85.command(session as v85.Session,input as v85.Command);','command dispatch'],
])engine=once(engine,a,b,l);
save=save.replace('ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION','ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION');
save=once(save,'engine:z.enum([ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION','engine:z.enum([ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION','save allowlist');
save=once(save,'${ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}','${ENGINE_VERSION}、${PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}','save error text');
write(enginePath,engine);write('src/sim/save.ts',save);
for(const p of ['package.json','package-lock.json']){const j=JSON.parse(read(p));if(j.version!=='0.86.0')throw Error(`${p} is not .86`);j.version='0.87.0';if(j.packages?.[''])j.packages[''].version='0.87.0';write(p,JSON.stringify(j,null,2)+'\n');}

let life=read(lifePath);
life=once(life,"from '../world/akb-moments-v75';","from '../world/akb-moments-v76';",'moments import');
life=once(life,"|'election-appeal-roster-read'|'election-appeal-access-check'|'election-appeal-save-date'","|'anime-expo-notice-read'|'anime-expo-plan-check'|'anime-expo-post-report-read'|'anime-expo-report-save'|'election-appeal-roster-read'|'election-appeal-access-check'|'election-appeal-save-date'",'action union');
life=once(life,"const ELECTION_APPEAL_RESPONSES=new Set(['election-appeal-roster-read','election-appeal-access-check','election-appeal-save-date']);",`const ELECTION_APPEAL_RESPONSES=new Set(['election-appeal-roster-read','election-appeal-access-check','election-appeal-save-date']);\nconst ANIME_EXPO_NOTICE='${noticeId}';\nconst ANIME_EXPO_REPORT='${reportId}';\nconst ANIME_EXPO_RESPONSES=new Set(${JSON.stringify(responses)});`,'anime expo response constants');
life=once(life,'const electionAppealLifeCue=(s:State)=>{',`const animeExpoLifeCue=(s:State)=>{const schedule=age(s)<18?'你仍在學；洛杉磯的7月行程要和假期、家人及學校安排一起想':s.workplace?.schedule==='rotating'?'你要先看輪班及休息日；展會四天與一場演唱會並不等於你可請到假':s.job?'你可按工時、收入、家庭責任和旅行餘裕比較計劃，不會自動訂票':'你可依家庭、學業、工作和所在地決定要不要追這則海外消息';const place=s.residence.country==='US'?'活動在洛杉磯；身在美國不代表住在洛杉磯附近或有交通／假期':'你在美國以外；是否看見日文公告或洛杉磯英文報道，取決於虛構媒體接觸，來源沒有證明當地普遍可達';return schedule+'；'+place+'。旅費、簽證、演唱會門票及現場到達條件不作推定。'};\nconst electionAppealLifeCue=(s:State)=>{`,'insert life cue');
const noticeChoices=`  const animeExpoNoticeChoices=m.id===ANIME_EXPO_NOTICE?[
    o('akb-anime-expo-notice-read','讀官方公告：16人是預定名單，還可能臨時變更','花1小時讀5月27日官方名單及7月1日Nokia Theatre的預定演出。名單是事前安排，不是最後確認；「仁籐」保留頁面寫法。'+animeExpoLifeCue(s),{type:'react',id:m.id,response:'anime-expo-notice-read'},0,1),
    o('akb-anime-expo-plan-check','比較展會通行證和演唱會資訊，再看自己時間','花2小時讀LA Times的單日45美元／四日85美元展會通行證資料，另記下午4時預定開演。這些數字不證明演唱會票價、入場保證或你已安排旅行。'+animeExpoLifeCue(s),{type:'react',id:m.id,response:'anime-expo-plan-check'},0,2),
  ]:[];
  const animeExpoReportChoices=m.id===ANIME_EXPO_REPORT?[
    o('akb-anime-expo-post-report-read','把電台人流估計和一位到場者遊記分開讀','花2小時對照7月2日近35,000人的全展會開幕日估計，以及7月7日作者自述的排隊與Meet & Greet經歷；兩者都不是AKB演唱會人數或官方抽選規則。'+animeExpoLifeCue(s),{type:'react',id:m.id,response:'anime-expo-post-report-read'},0,2),
    o('akb-anime-expo-report-save','記下「朋友介紹、新地方入坑」的個人故事','花1小時保存一位作者說自己在洛杉磯由朋友帶著認識AKB48的回憶。這只是一人的經歷；你也可以第一次由這篇報道接觸，或直接略過。'+animeExpoLifeCue(s),{type:'react',id:m.id,response:'anime-expo-report-save'},0,1),
  ]:[];
  const electionAppealChoices=m.id===ELECTION_APPEAL_MOMENT?`;
life=once(life,'  const electionAppealChoices=m.id===ELECTION_APPEAL_MOMENT?[',noticeChoices,'choice insertion');
life=once(life,'    ...electionAppealChoices,','    ...electionAppealChoices,\n    ...animeExpoNoticeChoices,\n    ...animeExpoReportChoices,','choice list');
life=once(life,'const newsText=m.text',`const animeExpoPriorNotice=m.id===ANIME_EXPO_REPORT&&s.akb!.memories.some(memory=>memory.id===ANIME_EXPO_NOTICE&&ANIME_EXPO_RESPONSES.has(memory.response));\n  const animeExpoCallback=m.id===ANIME_EXPO_NOTICE?' 你正讀的是事前行程與暫定名單，後續仍要分辨實際報道':m.id===ANIME_EXPO_REPORT?(animeExpoPriorNotice?' 你先前讀過官方預告；現在把兩則事後報道與事前名單分開，沒有把單一遊記推成普遍規則':' 若你此時才接觸AKB48，也可從一位海外新飯的個人故事開始，無須補造早年入坑經歷') :'';\n  const newsText=m.text`,'news callback');
life=once(life,"+(electionAppealReminder?' '+electionAppealReminder:'')", "+(animeExpoCallback?' '+animeExpoCallback:'')+(electionAppealReminder?' '+electionAppealReminder:'')",'news concatenation');
life=once(life,'||ELECTION_APPEAL_RESPONSES.has(e.response)||KAMIKYOKUTACHI_RESPONSES.has(e.response)','||ANIME_EXPO_RESPONSES.has(e.response)||ELECTION_APPEAL_RESPONSES.has(e.response)||KAMIKYOKUTACHI_RESPONSES.has(e.response)','interest registration');
life=once(life,'    if(ELECTION_APPEAL_RESPONSES.has(e.response)&&e.id===ELECTION_APPEAL_MOMENT){',`    if(ANIME_EXPO_RESPONSES.has(e.response)&&(e.id===ANIME_EXPO_NOTICE||e.id===ANIME_EXPO_REPORT)){\n      const notice=e.id===ANIME_EXPO_NOTICE;const hadPriorExpo=a.memories.some(memory=>memory.id===ANIME_EXPO_NOTICE&&ANIME_EXPO_RESPONSES.has(memory.response));const detail=e.response==='anime-expo-plan-check'?'你整理了展會通行證報價和預定演出時間，未把展會證當成演唱會票':'你讀到洛杉磯官方預定名單或事後記錄，並保留了名單會變、單一遊記不代表整體的界線';\n      const bridge=notice?'這是事前資料，沒有記錄你赴美、買票或見到成員。':hadPriorExpo?'你先前看過事前消息；現在只把預告與兩種事後報道接成自己的閱讀次序。':'你可從這篇事後報道首次認識AKB48；作者個人入坑經驗不代表所有海外粉絲。';\n      note(s,detail+'。'+bridge+'展會整體人流估計、展會通行證價格和AKB演唱會／個人Meet & Greet分開；不推定你的行程、抽選、實際入場或成員私人回應。','neutral',['AKB15-C1459–C1462 / S1453–S1456：官方預定安排、洛杉磯會前與事後媒體、單一到場者遊記；玩家個人分支屬虛構'],m.sources);return null;\n    }\n    if(ELECTION_APPEAL_RESPONSES.has(e.response)&&e.id===ELECTION_APPEAL_MOMENT){`,'event handler');
life=once(life,'  const electionAppealMemoryText=',`  const animeExpoMemoryText=ANIME_EXPO_RESPONSES.has(echo.response)&&(echo.id===ANIME_EXPO_NOTICE||echo.id===ANIME_EXPO_REPORT)?(echo.id===ANIME_EXPO_NOTICE?'你在'+echo.observed+'讀過洛杉磯Anime Expo的官方暫定名單或會前行程；展會票不是演唱會票，演出安排仍可變。':'你在'+echo.observed+'讀過洛杉磯Anime Expo的兩類事後報道；展會估計人流和一位到場者故事不是同一種證據。'):null;\n  const electionAppealMemoryText=`, 'memory text');
life=once(life,'electionAppealMemoryText??kamikyokutachiMemoryText??','animeExpoMemoryText??electionAppealMemoryText??kamikyokutachiMemoryText??','memory renderer');
write(lifePath,life);

const playablePath='config/qa/playable-slice-matrix.json', playable=JSON.parse(read(playablePath));
if(playable.engine_version!=='growth-0.86.0'||playable.features.length!==153)throw Error('Unexpected playable matrix base.');
playable.engine_version='growth-0.87.0';
const criteria=['Freeze .86 engine/life and record SHA hashes before modification.','Activate .87 and preserve all prior engine dispatchers and aliases.','Add two connected moments: May 27 provisional notice and July 7 post-event reading.','Use directly reopened official roster, LA Times preview, LAist report and one guest writer account.','Keep official planned roster changeable and do not claim it is the final live cast.','Keep LA Times single-day/four-day prices labelled as convention passes, not concert ticket prices.','Keep the 100,000 pre-event forecast and nearly 35,000 opening-day estimate distinct and event-wide.','Treat the attendee wait estimate and drawing experience as one person’s account, not rules or odds.','Exclude the LA Times claim that this was AKB48’s first overseas appearance due the indexed 2009 Paris event.','Keep unavailable invitation URL S1452 out of runtime sources and document its current 404.','Allow the event to appear as an optional media encounter without assuming location, language, travel or audience-wide reach.','Adapt life cues for students, rotating shifts, workers, family duties and overseas/local distance.','Offer reading, plan comparison, reflection/save, and generic skip at zero money cost.','New fan can enter from the July report; earlier memories create only an optional personal callback.','Do not invent authentic member dialogue, M&G outcome, travel, ticket ownership, or member private reaction.','Reuse existing event, sources and claims without adding central research or member-year rows.','Keep the central event research_only and the runtime acceptance partial/unverified.','Preserve schema 1 and dispatch .86 sessions through the frozen .86 engine.'];
playable.features.unshift({id:'H737-2010-anime-expo-international-fan-entry-and-attendee-report',title:'2010洛杉磯Anime Expo：官方暫定行程、展會票務與一位海外新飯的事後記憶',status:'runtime_code_wired_unverified',scope:'Connect a provisional official overseas live roster, an LA event guide, an event-wide opening estimate and one attendee’s first-person story. Keep plans, prices, crowd estimates and testimony separate.',acceptance:criteria.map((criterion,i)=>({id:`H737-${String.fromCharCode(65+i)}`,criterion,evidence:'src/world/akb-moments-v76.ts; src/sim/akb-life.ts; docs/research/akb-2010-anime-expo-runtime-h737.md',implemented:true,runtime_verified:false})),runtime_verified:false,evidence:['AKB15-S1453','AKB15-S1454','AKB15-S1455','AKB15-S1456','AKB15-C1459','AKB15-C1460','AKB15-C1461','AKB15-C1462',eventId,'src/world/akb-moments-v76.ts','src/sim/engine-v86.ts','src/sim/akb-life-v86.ts','src/sim/engine.ts','src/sim/save.ts'],verification_note:'Static inspection only; no compile, gameplay, browser, save/load or replay verification.'});
write(playablePath,JSON.stringify(playable,null,2)+'\n');

const historyPath='config/qa/history-interaction-matrix.json',history=JSON.parse(read(historyPath));
if(history.runtime!=='growth-0.86.0'||history.rows.length!==591||history.counts.partial_mechanism!==67)throw Error('Unexpected history matrix base.');
history.runtime='growth-0.87.0';history.date='2026-11-24';history.rows.push({id:'H737',subject:'2010洛杉磯Anime Expo：事前官方暫定名單、展會通行證資料、媒體人流估計與一位到場者回憶',year_range:'2010-05-27/2010-07-07',claim_ids:['AKB15-C1459','AKB15-C1460','AKB15-C1461','AKB15-C1462'],claim_source:'data/research/2026-10-25-akb-milestones/claims.json',research_status:'2026-11-24直接重開S1453–S1456；S1452的舊官方邀請網址本輪回404，不用於新卡；現存官方名單頁重述邀請、日期及臨時變動限制。',runtime_status:'partial_mechanism',runtime_verified:false,partial_mechanism_verified:false,tested_engine:'growth-0.87.0 code-wired; static inspection only',acceptance_contract:'連接2010-05-27官方暫定16人直播名單／7-01安排，LA Times會前通行證價格與預估參加人數、LAist對7-01全展會開幕人流的事後估計、以及一位作者對個人排隊／抽選和Meet & Greet的第一身記錄。所有數字保留資料時間與尺度；不把展會證當演唱會票、不把人流當AKB觀眾、不把個人抽選經歷推成規則或勝率。玩家可讀、規劃、保存、延期、略過；新飯可從事後文章入坑。沒有旅行、入場、個人相遇或真實成員對白假設。中央事件維持research_only；成員、人年與credit新增0。',evidence:['AKB15-S1453','AKB15-S1454','AKB15-S1455','AKB15-S1456','AKB15-C1459','AKB15-C1460','AKB15-C1461','AKB15-C1462',eventId,noticeId,reportId],notes:'Partial mechanism only. The former official invitation URL S1452 currently returns 404; H737 uses the still accessible May 27 official roster page and corroborating contemporary sources.'});
history.counts.rows++;history.counts.checks++;history.counts.partial_mechanism++;history.overall_completion_percentage=null;history.member_year_denominator=null;write(historyPath,JSON.stringify(history,null,2)+'\n');

const manifest={id:'H737',date:'2026-11-24',status:'runtime_code_wired_unverified',runtime_verified:false,base_to_addition:{baseline:{package:'0.86.0',engine:'growth-0.86.0',moments:'v75',members:'v43',playable_features:153,history:{rows:591,checks:591,partial_mechanism:67,gap:522,reference_study_only:2,runtime_verified:0},known_member_year_rows:1331,known_lower_bound_meeting_reference_target:526,remaining_topic_assignment_slots:1689,candidate_reserve:{families:18,assignment_leads:50}},additions:{package:'0.87.0',engine:'growth-0.87.0',moments:'v76',members:'v43',new_runtime_moments:2,playable_features:154,history:{rows:592,checks:592,partial_mechanism:68,gap:522,reference_study_only:2,runtime_verified:0},sources_added:0,sources_reused:4,claims_added:0,claims_reused:4,group_events_added:0,group_events_reused:1,member_events_added:0,member_year_rows_added:0,member_year_topic_credit_added:0,member_year_rows_after:1331,known_lower_bound_meeting_reference_target_after:526,remaining_topic_assignment_slots_after:1689,candidate_families_compared:1,candidate_reserve:{families:18,assignment_leads:50}}},selection:{selected_event:eventId,decision:'selected_from_existing_H735_reserve',sources:['AKB15-S1453','AKB15-S1454','AKB15-S1455','AKB15-S1456'],claims:['AKB15-C1459','AKB15-C1460','AKB15-C1461','AKB15-C1462'],rejected_or_excluded:['AKB15-S1452 current URL returned 404 and was not used in H737 runtime','Los Angeles Times first-outside-Japan claim excluded because 2009 Paris event contradicts it']},compatibility:{frozen_engine:'growth-0.86.0',active_engine:'growth-0.87.0',save_schema:1,old_version_routes:['growth-0.86.0','growth-0.85.0 and earlier'],static_only:true,save_replay_verified:false},criteria:criteria.map((criterion,i)=>({id:`H737-${String.fromCharCode(65+i)}`,criterion,implemented:true,runtime_verified:false})),verification:{required_static_audit:'scripts/audit-h737-static.mjs',prescribed_research_validation:'node scripts/validate-r15-research.mjs',no_build_or_gameplay:true},limits:['event-wide crowd estimates are not AKB48 audience counts','one guest writer report is not official ticketing policy or odds','planned 16-person list may change and ceremony cast was undetermined','travel access and actual ticket rules unknown','S1452 invitation URL currently returns 404; not used for runtime copy','central group event remains research_only','member-year denominator unknown']};
write('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h737.json',JSON.stringify(manifest,null,2)+'\n');

const prep=`\n## H737｜2010洛杉磯Anime Expo overseas fan route\n\n- 2026-11-24重開官方5月27日暫定名單、6月29日洛杉磯時報會前指南、7月2日LAist／KPCC事後報道及7月7日單一到場者遊記（S1453–S1456）。先前官方邀請URL S1452本輪回404，H737不將其作新卡來源；S1453仍重述邀請、行程與變更限制。\n- 官方預定16人名單可臨時變更；LA Times的45美元單日／85美元四日價是展會通行證，未證明演唱會票或入場保證。100,000為會前展會預估；近35,000是LAist報道的開幕日全展會估計。\n- 一位到場者稱自己排隊約兩小時並抽中Meet & Greet；這不是官方規則／勝率。文章未清楚標出Meet & Greet確切日期；不以其八人名單證明演唱會出演。\n- H737重用四sources／四claims／一group event，不加中心資料列、成員事件或人年credit。\n`;
write('SOURCE_INVENTORY.md',prep+read('SOURCE_INVENTORY.md'));
write('RESEARCH_REPORT.md',prep+read('RESEARCH_REPORT.md'));
const h737Research = [
  '# H737研究｜2010洛杉磯Anime Expo的海外新飯入口',
  '',
  '## 來源及事件層次',
  '',
  '- AKB48官方2010-05-27頁面仍可開啟，寫明Guest of Honor-Special Dream Ambassadors邀請、7月1日至4日展期、7月1日Nokia Theatre Live及暫定16人名單；官方提醒人選可能臨時變更，其他典禮人員尚未決定。[官方名單頁](https://www.akb48.co.jp/news/detailpage/5577)',
  '- 原官方邀請URL S1452於2026-11-24重開回404。H737不依賴它新增卡片；改用5月27日仍可開的官方頁。',
  '- LA Times 6月29日會前指南報展會預計100,000人，列單日45美元／四日85美元展會證，並預告7月1日下午4時AKB48在Nokia Theatre演出。這些是會前資料；票價不代表AKB演唱會票價或入場保證。[LA Times會前指南](https://www.latimes.com/archives/blogs/hero-complex-blog/story/2010-06-29/anime-expo-will-animate-downtown-l-a-this-weekend) 同文稱AKB首次海外演出，但與專案已索引的2009巴黎演出衝突，故排除。',
  '- LAist／KPCC 7月2日報道展會開幕日近35,000人，屬全展會估計，不是演唱會觀眾數。[LAist事後報道](https://laist.com/shows/airtalk/anime-expo-2010)',
  '- 7月7日guest writer第一身遊記自述演唱會換票隊約兩小時，另報Meet & Greet抽選與本人進入；其參加者名單及等候經歷僅代表一人，不是官方規則、勝率、完整演出名單或確切日期。[單一到場者遊記](https://morningberryz48.wordpress.com/2010/07/07/guest-feature-akb48-anime-expo-2010-mano-erina-club-nokia-my-la-experience/)',
  '',
  '## 可玩敘事與範圍',
  '',
  'H737兩張卡分開事前公告與事後媒體／第一身敘述。玩家可讀暫定名單、比較展會證與演出安排、在事後分清展會人流和個人回憶，或略過。學生、輪班者、工作者、家庭、居住地只影響虛構玩家時間提示；沒有推定買票、旅行、入場、簽證、相遇或成員私人反應。前置記憶只給個人閱讀回聲；新飯可由海外個人入坑故事開始。',
  '',
  '中央event維持research_only。新增2 moments／4 responses，重用4 sources／4 claims／1 group event；無新增member-event、member-year或credit。',
].join('\n')+'\n'
write('docs/research/akb-2010-anime-expo-runtime-h737.md',h737Research);write('docs/qa/h737-report.md',`# H737 QA｜洛杉磯Anime Expo overseas fan route\n\n- 專項audit待執行；R15 validator待保存基線後執行。\n- 不執行TypeScript/build/tests/browser/gameplay/save/load/old-save/replay。\n- central group event remains research_only；H737為partial mechanism，runtime_verified 0。\n- 已重新核對S1453–S1456；S1452當前URL回404，不用於runtime新增內容。\n- 排除LA Times不正確「首次海外演出」說法；展會證價格與演唱會票務分開。\n- 媒體估算、會前預測與單一到場者經歷分層；沒有成員私下對白或普遍飯圈反應。\n`);
function top(file,title,body){const old=read(file),i=old.indexOf('\n---\n');write(file,title+'\n\n'+body.trim()+(i>=0?old.slice(i):'\n'));}
top('README.md','# 最新版本｜H737 active growth-0.87',`H737新增2010洛杉磯Anime Expo海外路線：官方暫定16人演出名單、展會通行證資訊、開幕日人流估計，以及一位到場者的事後記憶分開呈現。玩家可讀、規劃、保存或略過；票價不是演唱會票、單一遊記不是官方規則。\n\nActive .87／moments v76／members v43／schema1；凍結.86並保留舊版路由。新增2 moments、4 responses；Playable154；History592/592/68/522/2/0。驗證待跑；runtime verified 0。`);
top('PROGRESS.md','# H737 最新進度｜2010洛杉磯Anime Expo海外新飯入口',`H736基線 .86／Playable153／History591/591/67/522/2/0／member-year 1,331、下界526、slot1,689、分母unknown → 重開官方暫定名單、LA Times會前指南、LAist全展會估計及一位到場者遊記；官方邀請舊URL現回404 → 新增2 moments及4個免費response，重用4 sources／4 claims／1 group event、中央史料新增0、成員／人年新增0 → 凍結.86後升.87／v76／Playable154／History592/592/68/522/2/0 → H737 audit及R15待驗；未實玩 → 完成靜態驗收後再挑不同年份／類型。\n\n## 已核實與玩法\n\n官方5/27頁列7/1 Nokia Theatre預定演出及暫定16人，且可臨時變更；LA Times 6/29報45美元單日／85美元四日為展會pass，非演唱會票；LAist 7/2的近35,000是開幕日全展會估計；一位7/7到場者個人估計其換票隊約兩小時並報Meet & Greet抽選，不代表規則／勝率。LA Times「首次海外演出」與2009巴黎既存資料衝突，已排除。\n\n## 缺漏\n\nS1452舊邀請頁本輪回404；未核實最終陣容、實際票務、旅費／簽證、成員確切M&G日或廣泛海外曝光。H737未實玩；完整人年分母unknown。`);
top('TASKS.md','# 最新任務狀態 H737',`- [x] 重開S1453–S1456並分開官方暫定安排、展會通行證、展會人流估計與單一到場者記憶。\n- [x] 確認S1452舊邀請URL回404，改用仍可開啟官方名單頁支撐核心安排。\n- [x] 凍結.86，升級.87及v76，schema1保留歷史版本dispatcher。\n- [x] 新增2 moments／4 responses；重用4 sources／claims／1 group event；成員、人年credit新增0。\n- [x] 更新Playable154、History592/592/68/522/2/0及研究／交接草稿。\n- [ ] H737 static audit與R15 validator尚未跑；需要備份既有R15輸出。\n- [ ] 未編譯或實玩；runtime verified 0。`);
top('CODEX_HANDOFF.md','# 最新交接 H737｜growth-0.87：Anime Expo海外新飯路線',`- Active .87／moments v76／members v43／schema1；凍結.86於src/sim/engine-v86.ts、src/sim/akb-life-v86.ts；SHA及備份於output/h737/。\n- H737重用S1453–S1456/C1459–C1462及event akb-2010-anime-expo-los-angeles-guest-appearance-and-reported-meet-and-greet。S1452原邀請URL當前404，未用於新moment。\n- 新增2 moments／4 response，H737 playable/history row partial。Playable154、History592/592/68/522/2/0；人年1,331／526／1,689、reserve18/50、分母unknown不變。\n- 未跑H737 audit/R15；未編譯、build、tests、browser、gameplay、save/load、舊save、replay。\n- Details: docs/research/akb-2010-anime-expo-runtime-h737.md、docs/qa/h737-report.md、data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h737.json。`);
top('DEBUG_HANDOFF.md','# 最新Debug交接 H737｜growth-0.87',`- .86凍結SHA於output/h737/frozen-v86-sha256.json；active .87／v76／members v43／schema1。\n- Moment ids ${noticeId}, ${reportId}; response IDs ${responses.join(', ')}.\n- S1453–S1456 / C1459–C1462; S1452 current official URL 404, excluded from runtime card.\n- H737 audit/R15 pending; no compile/build/tests/browser/gameplay/save-load/replay.\n`);
console.log('H737 code, matrices and research handoff written; validation pending.');
