import fs from 'node:fs';

const file='src/sim/akb-life.ts';
let text=fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
const once=(before,after,label)=>{
  const count=text.split(before).length-1;
  if(count!==1)throw new Error(label+': expected one anchor, found '+count);
  text=text.replace(before,after);
};

const placeholder=/^const TEAM_B_WAITING_RESPONSES=new Set\(\[.*responses\.map.*\]\);$/m;
if(!placeholder.test(text))throw new Error('H729 response-set placeholder not found');
text=text.replace(placeholder,"const TEAM_B_WAITING_RESPONSES=new Set(['team-b-waiting-system-read','team-b-waiting-system-compare','team-b-waiting-system-save','team-b-waiting-lineup-read','team-b-waiting-lineup-compare','team-b-waiting-lineup-save','team-b-waiting-opening-recheck','team-b-waiting-opening-reflect','team-b-waiting-opening-save','team-b-waiting-name-read','team-b-waiting-name-compare','team-b-waiting-name-save']);");

const responseUnion="|'team-b-waiting-name-save'|'chocolove-follow'";
const h730Union="|'team-b-waiting-name-save'|'yakushiji-notice-read'|'yakushiji-notice-calendar'|'yakushiji-notice-save'|'yakushiji-lineup-read'|'yakushiji-lineup-calendar'|'yakushiji-lineup-save'|'yakushiji-logistics-read'|'yakushiji-logistics-calendar'|'yakushiji-logistics-save'|'yakushiji-day-read'|'yakushiji-day-reflect'|'yakushiji-day-save'|'yakushiji-dvd-read'|'yakushiji-dvd-compare'|'yakushiji-dvd-save'|'chocolove-follow'";
once(responseUnion,h730Union,'typed H730 response IDs');

once("  const old=s.akb!.memories.some(x=>x.id==='10nen-release');",
"  const old=s.akb!.memories.some(x=>x.id==='10nen-release');\n  const yakushijiSeenBefore=YAKUSHIJI_MOMENTS.some(id=>id!==m.id&&s.akb!.memories.some(memory=>memory.id===id&&YAKUSHIJI_RESPONSES.has(memory.response)));\n  const yakushijiFollowup=YAKUSHIJI_MOMENTS.includes(m.id as typeof YAKUSHIJI_MOMENTS[number])&&yakushijiSeenBefore?' 你把先前的公演公告／名單與這次消息連成自己的追看次序；這只記錄個人讀報回憶，不代表入會、抽選、買到周邊、赴場或成員私人回應。':'';",
'news follow-up memory');
once('+nagaokaFollowup+darekaFollowup;','+nagaokaFollowup+darekaFollowup+yakushijiFollowup;','append H730 follow-up memory');
once('TEAM_B_WAITING_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)',
'TEAM_B_WAITING_RESPONSES.has(e.response)||YAKUSHIJI_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)',
'interest accounting');

const handler="    if(YAKUSHIJI_RESPONSES.has(e.response)&&YAKUSHIJI_MOMENTS.includes(e.id as typeof YAKUSHIJI_MOMENTS[number])){\n"+
"      const prior=a.memories.some(memory=>memory.id!==e.id&&YAKUSHIJI_MOMENTS.includes(memory.id as typeof YAKUSHIJI_MOMENTS[number])&&YAKUSHIJI_RESPONSES.has(memory.response));\n"+
"      const callback=prior?' 你之前留過這條薬師寺消息的個人讀報記憶；現在接上的仍是另一個公告／回顧時間點，不會補成你曾入會、抽選、消費或出席。':'';\n"+
"      const text=e.id===YAKUSHIJI_NOTICE?(e.response==='yakushiji-notice-save'?'你保存了9月26日奈良薬師寺公演日期；柱の会先行申請只限7月15日前完成付款的既有會員，沒有因此取得申請資格。':'你讀到官方7月24日的公告：9月26日17:15開場、18:00開演，指定席6,800円並含800円拝観料；先行資格門檻已在公告前截止。')\n"+
"        :e.id===YAKUSHIJI_LINEUP?'你讀到9月20日公告列出的22名預定出演者，並保留官方所說可能臨時更改的限制；這不是最終上台名單。'\n"+
"        :e.id===YAKUSHIJI_LOGISTICS?'你整理了9月25日公布的周邊價目、14:00起排隊、15:00至17:00預售及17:00前清場安排；這不證明你排隊或買到商品。'\n"+
"        :e.id===YAKUSHIJI_EVENT_DAY?'你把2010年9月26日記為官方原定公演日；此時事前公告仍不證明當天實際完演或個人到場。'\n"+
"        :'你從2011年1月29日官方DVD目錄確認薬師寺公演於2010年9月26日舉行；目錄沒有最終出演姓名，也不表示你買過或看過DVD。';\n"+
"      note(s,text+callback+yakushijiLifeCue(s),'neutral',['公告與後來官方DVD目錄分開記錄；沒有玩家入會、購票、消費、交通、請假批准、入場或成員私人互動'],m.sources);return null;\n"+
"    }\n"+
"    if(TEAM_B_WAITING_RESPONSES.has(e.response)&&TEAM_B_WAITING_MOMENTS.includes(e.id as typeof TEAM_B_WAITING_MOMENTS[number])){";
once('    if(TEAM_B_WAITING_RESPONSES.has(e.response)&&TEAM_B_WAITING_MOMENTS.includes(e.id as typeof TEAM_B_WAITING_MOMENTS[number])){',handler,'H730 response handler');

const echoAnchor="  const memoryText=echo.response==='local-attend'?";
const echoLine="  const yakushijiMemoryText=YAKUSHIJI_RESPONSES.has(echo.response)&&YAKUSHIJI_MOMENTS.includes(echo.id as typeof YAKUSHIJI_MOMENTS[number])?(echo.id===YAKUSHIJI_DVD?'你在'+echo.observed+'讀過官方DVD目錄，後來記得自己如何把事前排期與事後確認分開；這不表示你購買或看過DVD。':'你在'+echo.observed+'讀過或保存過薬師寺奉納公演消息；回望時記得的是自己的學業／工時／家庭與消息安排，不是入會、抽選、周邊消費或現場出席。'):null;\n";
once(echoAnchor,echoLine+echoAnchor,'H730 delayed echo text');
once('??kagekidanMemoryText??resolvedMemoryText','??kagekidanMemoryText??yakushijiMemoryText??resolvedMemoryText','H730 delayed echo route');

fs.writeFileSync(file,text,'utf8');
console.log('H730 life wiring applied; H729 response-set placeholder repaired.');
