import fs from 'node:fs';

const file='src/sim/akb-life.ts';
let text=fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
const once=(before,after,label=before.slice(0,70))=>{const count=text.split(before).length-1;if(count!==1)throw new Error(`${label}: expected one anchor, found ${count}`);text=text.replace(before,after);};
const responses=['team-b-waiting-system-read','team-b-waiting-system-compare','team-b-waiting-system-save','team-b-waiting-lineup-read','team-b-waiting-lineup-compare','team-b-waiting-lineup-save','team-b-waiting-opening-recheck','team-b-waiting-opening-reflect','team-b-waiting-opening-save','team-b-waiting-name-read','team-b-waiting-name-compare','team-b-waiting-name-save'];

once("import {AKB_MOMENTS,akbMoment,AKBINGO_OHORI_START,AKBINGO_REGIONAL_NOTE,AKBINGO_OHORI_OCT08,AKBINGO_OHORI_OCT15,AKBINGO_RETROSPECTIVE_2019,AKBINGO_2008_MOMENTS} from '../world/akb-moments-v68';",
"import {AKB_MOMENTS,akbMoment,TEAM_B_WAITING_ANNOUNCEMENT,TEAM_B_WAITING_LINEUP,TEAM_B_WAITING_OPENING_DAY,TEAM_B_WAITING_NAMING,TEAM_B_WAITING_MOMENTS} from '../world/akb-moments-v69';\nimport {AKBINGO_OHORI_START,AKBINGO_REGIONAL_NOTE,AKBINGO_OHORI_OCT08,AKBINGO_OHORI_OCT15,AKBINGO_RETROSPECTIVE_2019,AKBINGO_2008_MOMENTS} from '../world/akb-moments-v68';","moment imports");
once("import {NAEBA_TOUR_NOTICE,ASIA_FESTIVAL_REPORT,akbMember,eventRosterConfigFor,eventRosterFor,eventScopeFor,type EventRosterConfig,DRAFT3_REPORTED_MEMBER_IDS,NAEBA_PLANNED_MEMBER_IDS} from '../world/akb-members-v40';",
"import {NAEBA_TOUR_NOTICE,ASIA_FESTIVAL_REPORT,akbMember,eventRosterConfigFor,eventRosterFor,eventScopeFor,type EventRosterConfig,DRAFT3_REPORTED_MEMBER_IDS,NAEBA_PLANNED_MEMBER_IDS} from '../world/akb-members-v41';","member import");

once("|'akbingo19-retro-save'|'chocolove-follow'",`|'akbingo19-retro-save'|${responses.map(x=>`'${x}'`).join('|')}|'chocolove-follow'`,'typed response union');
once("const AKBINGO_2008_RESPONSES=new Set(['akbingo08-start-read','akbingo08-start-save','akbingo08-watch-route','akbingo08-region-read','akbingo08-region-compare','akbingo08-region-save','akbingo08-oct08-read','akbingo08-oct08-save','akbingo08-oct15-read','akbingo08-oct15-save','akbingo19-retro-read','akbingo19-retro-compare','akbingo19-retro-save']);",
"const AKBINGO_2008_RESPONSES=new Set(['akbingo08-start-read','akbingo08-start-save','akbingo08-watch-route','akbingo08-region-read','akbingo08-region-compare','akbingo08-region-save','akbingo08-oct08-read','akbingo08-oct08-save','akbingo08-oct15-read','akbingo08-oct15-save','akbingo19-retro-read','akbingo19-retro-compare','akbingo19-retro-save']);\nconst TEAM_B_WAITING_RESPONSES=new Set([${responses.map(x=>`'${x}'`).join(',')}]);","response set");

once("};\nconst teamBBeijingLifeCue=(s:State)=>{","};\nconst teamBWaitingLifeCue=(s:State)=>{\n  const schedule=age(s)<18?'你當時仍在學；先看上課、補習、家人安排與晚間休息':s.workplace?.schedule==='rotating'?'你當時要把18:30公告時段和輪班、換班可能及休息日放在一起':s.job?'你當時可衡量下班時間、收入與是否有空讀消息':'你當時可按家庭日程、照顧責任與休息安排決定';\n  const resources=household(s).resources==='severe'?'生活資源較緊時，免費讀公告、稍後再看或跳過都合理':household(s).resources==='tight'?'不需要為了這份名單支出；先顧生活預算亦可':'追不追、記不記名單由你自己的時間和資源決定';\n  const place=s.residence.country==='JP'?'公告地點是東京秋葉原劇場；居住在日本不代表交通方便、取得門票或入場':'身處日本以外時，遊戲中的讀報路徑不證明當年有跨境觀看或入場途徑';\n  return `${schedule}；${resources}；${place}。`;\n};\nconst teamBBeijingLifeCue=(s:State)=>{");

const choices=`  const teamBWaitingChoices=m.id===TEAM_B_WAITING_ANNOUNCEMENT?[
    o('akb-team-b-waiting-system-read','先讀新隊制度與「ウェイティング公演」','花1小時整理公告：新體制排定11月1日開始；原創公演推出前，各隊以既有歌曲討論編成特別setlist。每場預計16人並輪替，這是制度計畫，不表示你已看過演出。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-system-read'},0,1),
    o('akb-team-b-waiting-system-compare','把新消息排進自己當年的生活時間表','花2小時比較11月初的學校、輪班、家庭責任及所在地；研究生繼續研究生公演，不會代役正規隊伍公演。這只是日程推演，不生成交通、門票、請假批准或出席。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-system-compare'},0,2),
    o('akb-team-b-waiting-system-save','保存「每場16人、名單會輪替」','花1小時保存公告裡的規則；稍後可再看初日名單，也可以不追這段安排。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-system-save'},0,1),
  ]:m.id===TEAM_B_WAITING_LINEUP?[
    o('akb-team-b-waiting-lineup-read','讀Team B初日的16人預定名單','花1小時看官方10月21日公告：11月3日18:30排定Team B初日。下方可以按你的熟悉程度打開這份16人名單、選一位想了解的人，或者延期／略過。這是starting lineup，不是完整隊伍名冊或完演證明。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-lineup-read'},0,1),
    o('akb-team-b-waiting-lineup-compare','比較開演時段與自己的班表、校曆及交通','花2小時想像當時是否有空接觸消息；不把比較當成已買票、能請假或能赴秋葉原。名單以官方日文姓名保留。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-lineup-compare'},0,2),
    o('akb-team-b-waiting-lineup-save','先保存16人名單與初日日期','花1小時留下一段個人追看線索；你可以晚些才選推し，也可以只對整隊制度感興趣。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-lineup-save'},0,1),
  ]:m.id===TEAM_B_WAITING_OPENING_DAY?[
    o('akb-team-b-waiting-opening-recheck','重看公告，確認今天原定18:30開演','花1小時回看10月21日的排程。現有來源只支持「原先排定」，本作不把它補成完演、最終出演名單或你的入場經歷。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-opening-recheck'},0,1),
    o('akb-team-b-waiting-opening-reflect','今天你可能在上課、輪班或照顧家人','花2小時把公告時段與自己的生活並列；即使錯過當天消息，往後仍可從隊伍名稱或其他公演資料重新認識。這不是出席／缺席紀錄。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-opening-reflect'},0,2),
    o('akb-team-b-waiting-opening-save','把今天記成「公告所列的初日日期」','花1小時保存日期與資料限制；保留實際舉行與出席情況未知。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-opening-save'},0,1),
  ]:m.id===TEAM_B_WAITING_NAMING?[
    o('akb-team-b-waiting-name-read','讀官方隊名：「梅田チームB」','花1小時讀11月19日官方命名公告：新體制的Team B稱「梅田チームB」，舊體制稱「柏木チームB」。你也可以從這天才開始認識。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-name-read'},0,1),
    o('akb-team-b-waiting-name-compare','把今天的隊名與早前名單記憶連起來','花2小時回看自己的讀報選擇；如果之前沒有接觸Team B，這張卡也可以是首次入坑線索。它不表示你到過劇場或知道當晚實況。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-name-compare'},0,2),
    o('akb-team-b-waiting-name-save','保存隊名沿革，繼續自己的其他興趣','花1小時留下「柏木チームB → 梅田チームB」的官方稱呼資料；之後可以再看、轉看其他成員或完全略過。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-name-save'},0,1),
  ]:[];
`;
once('  const akbingo2008Choices=',choices+'  const akbingo2008Choices=','choice branch');
once('    ...akbingo2008Choices,','    ...teamBWaitingChoices,\n    ...akbingo2008Choices,','choice aggregation');
once('BINGO_SHIBUYA_RESPONSES.has(e.response)||AKBINGO_2008_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)','BINGO_SHIBUYA_RESPONSES.has(e.response)||AKBINGO_2008_RESPONSES.has(e.response)||TEAM_B_WAITING_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)','interest accounting');

const handler=`    if(TEAM_B_WAITING_RESPONSES.has(e.response)&&TEAM_B_WAITING_MOMENTS.includes(e.id as typeof TEAM_B_WAITING_MOMENTS[number])){
      const prior=a.memories.some(memory=>memory.id!==e.id&&TEAM_B_WAITING_MOMENTS.includes(memory.id as typeof TEAM_B_WAITING_MOMENTS[number])&&TEAM_B_WAITING_RESPONSES.has(memory.response));
      const callback=prior?'你把早前讀過的新隊制度／初日名單接到這次隊名消息；這只形成你自己的追看次序，不是到場或看完整演出的證明。':'';
      const text=e.response==='team-b-waiting-system-read'?'你整理了11月1日新Team體制、既有歌曲編成的ウェイティング公演，以及每場16人輪替的官方計畫。'
        :e.response==='team-b-waiting-system-compare'?'你把制度公告與自己的年齡、學校／工作、輪班、家庭和地域條件放在一起衡量；沒有生成請假、門票或旅行。'
        :e.response==='team-b-waiting-system-save'?'你保存了等待公演及輪替制度的官方線索；沒有推斷具體每場名單。'
        :e.response==='team-b-waiting-lineup-read'?'你讀了10月21日公告中的Team B初日預定名單；這是16位starting members，不是完整Team B名冊。'
        :e.response==='team-b-waiting-lineup-compare'?'你按自己的校曆／班表、家庭安排、生活預算和居住地比較11月3日18:30時段；沒有生成實際出席。'
        :e.response==='team-b-waiting-lineup-save'?'你保存了16人的預定名單和日期；來源沒有證明每位成員最終上台。'
        :e.response==='team-b-waiting-opening-recheck'?'你回看的是官方預定日期；本批沒有為Team B當晚是否完演、最終出演或個人觀演找到補充證據。'
        :e.response==='team-b-waiting-opening-reflect'?'你把公告日期與自己當時可能的上課、工作、輪班或家庭責任並列，沒有把忙碌寫成錯過入場的史實。'
        :e.response==='team-b-waiting-opening-save'?'你留下「原公告排定11月3日」的日期筆記，並保留完演及個人參與狀態未知。'
        :e.response==='team-b-waiting-name-read'?'你讀到官方後來採用「梅田チームB」的稱呼，並辨清前一代的「柏木チームB」。'
        :e.response==='team-b-waiting-name-compare'?'你把隊名變化連到自己的消息記憶；沒有先前記憶的玩家也能從這則後來公告開始。'
        :'你保存了官方隊伍稱呼沿革，沒有把消費、成員好感或到場當成追星成就。';
      note(s,\`\${text}\${callback}\${teamBWaitingLifeCue(s)}\`,'neutral',['10月7日與10月21日官方公告只證制度和預定名單；11月3日當晚完演及逐人出席未由本批來源確認；11月19日官方來源只證隊名；沒有門票、旅程、准假或私人互動紀錄'],m.sources);return null;
    }
`;
once('    if(AKBINGO_2008_RESPONSES.has(e.response)&&AKBINGO_2008_MOMENTS.includes(e.id as typeof AKBINGO_2008_MOMENTS[number])){',handler+'    if(AKBINGO_2008_RESPONSES.has(e.response)&&AKBINGO_2008_MOMENTS.includes(e.id as typeof AKBINGO_2008_MOMENTS[number])){','event callback');

fs.writeFileSync(file,text,'utf8');
console.log('H729 active life wiring applied; response union, choices and callback are connected.');
