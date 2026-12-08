import fs from 'node:fs';

const path='src/sim/akb-life.ts';
let life=fs.readFileSync(path,'utf8');
if(!life.includes("from '../world/akb-moments-v72'")||life.includes('oricon-annual-read'))throw new Error('Unexpected active life baseline.');
const put=(before,after,label)=>{if(!life.includes(before))throw new Error('Missing '+label);life=life.replace(before,after);};

put("'record-award-flying-get-save'|'chocolove-follow'","'record-award-flying-get-save'|'oricon-annual-read'|'oricon-annual-compare'|'oricon-annual-save'|'chocolove-follow'",'typed responses');
put(
  "const RECORD_AWARD_RESPONSES=new Set(['record-award-nomination-note','record-award-nomination-track','record-award-nomination-defer','record-award-result-read','record-award-result-reflect','record-award-result-save','record-award-flying-get-compare','record-award-flying-get-read','record-award-flying-get-save']);\n",
  "const RECORD_AWARD_RESPONSES=new Set(['record-award-nomination-note','record-award-nomination-track','record-award-nomination-defer','record-award-result-read','record-award-result-reflect','record-award-result-save','record-award-flying-get-compare','record-award-flying-get-read','record-award-flying-get-save']);\nconst ORICON_2010_ANNUAL_CHART='akb-2010-oricon-annual-single-chart';\nconst ORICON_ANNUAL_RESPONSES=new Set(['oricon-annual-read','oricon-annual-compare','oricon-annual-save']);\n",
  'chart identifiers'
);
put("const teamBBeijingLifeCue=(s:State)=>{",
  "const oriconAnnualLifeCue=(s:State)=>{\n"+
  "  const schedule=age(s)<18?'你當時仍在學；可以放學後讀標題，考試與休息優先':s.workplace?.schedule==='rotating'?'你當時按輪班與休息空檔決定是否細讀，不預設可以換班':s.job?'你當時可在工餘讀榜單或只留下日期':'你當時按家庭、學業與日常安排決定要不要花時間比較';\n"+
  "  const place=s.residence.country==='JP'?(s.residence.prefecture==='JP-13'?'你住在東京都；住在東京不證明已讀到報道':s.residence.prefecture==='JP-27'?'你住在大阪府；是否接觸報道仍取決於當時可得媒體':'你住在日本其他地區；不把全國媒體接觸當作必然'):'你在日本以外；這張日本榜單不推定跨境媒體即時可達';\n"+
  "  return schedule+'；'+place+'；保存或略過都不要求購買單曲。';\n"+
  "};\nconst teamBBeijingLifeCue=(s:State)=>{",'life-context cue');
put(
  "  const recordAwardCallback=m.id===FLYING_GET_RECORD_AWARD_RESULT&&s.akb!.memories.some(memory=>RECORD_AWARD_MOMENTS.includes(memory.id as typeof RECORD_AWARD_MOMENTS[number])&&RECORD_AWARD_RESPONSES.has(memory.response));",
  "  const priorOriconAnnual=m.id===BEGINNER_RECORD_AWARD_RESULT&&s.akb!.memories.some(memory=>memory.id===ORICON_2010_ANNUAL_CHART&&ORICON_ANNUAL_RESPONSES.has(memory.response));\n"+
  "  const recordAwardCallback=m.id===FLYING_GET_RECORD_AWARD_RESULT&&s.akb!.memories.some(memory=>(RECORD_AWARD_MOMENTS.includes(memory.id as typeof RECORD_AWARD_MOMENTS[number])&&RECORD_AWARD_RESPONSES.has(memory.response))||(memory.id===ORICON_2010_ANNUAL_CHART&&ORICON_ANNUAL_RESPONSES.has(memory.response)));",
  'cross-year memory conditions'
);
put(
  "+(priorBeginnerNomination?'你之前記下了《Beginner》入選的消息；如今讀到結果，等待的這段時間也成為你自己的年末記憶。':'')+(recordAwardCallback?'你把上一年《Beginner》獲優秀作品賞、最高大賞另有得主的個人記憶，接到今年《フライングゲット》獲大賞；這段前後回聲只屬你的追看經歷。':'')",
  "+(priorBeginnerNomination?'你之前記下了《Beginner》入選的消息；如今讀到結果，等待的這段時間也成為你自己的年末記憶。':'')+(priorOriconAnnual?'你早前讀過《Beginner》年度榜；今天的年度獎項結果屬另一套評選，不能互相代替。':'')+(recordAwardCallback?'你把2010年《Beginner》年度榜或獎季消息接到2011年《フライングゲット》獲獎；榜單與獎項不互相造成，也不是所有粉絲的共同記憶。':'')",
  'news callback text'
);
put("  const recordAwardChoices=m.id===BEGINNER_RECORD_AWARD_NOMINATION?[",
  "  const oriconAnnualChoices=m.id===ORICON_2010_ANNUAL_CHART?[\n"+
  "    o('akb-oricon-annual-read','讀年度榜：作品榜前兩位都是AKB48歌曲','花1小時看2010年度單曲作品榜：《Beginner》第1、「ヘビーローテーション」第2。ORICON所列榜期是2009年12月28日付至2010年12月20日付，不是完整曆年；約數銷量按同期MANTANWEB歸因，不等於買家或粉絲人數。'+oriconAnnualLifeCue(s),{type:'react',id:m.id,response:'oricon-annual-read'},0,1),\n"+
  "    o('akb-oricon-annual-compare','比較作品枚數、作品金額與歌手總額三種榜','花2小時分清榜單類別：ORICON列「Beginner」在作品別單曲枚數及金額榜第一，歌手總銷售榜第一則為嵐。這些統計不代表獨立消費者數，也不表示你買過或聽過。'+oriconAnnualLifeCue(s),{type:'react',id:m.id,response:'oricon-annual-compare'},0,2),\n"+
  "    o('akb-oricon-annual-save','只存日期與榜期，今天留給生活','花1小時保存公布日與榜期，或之後有空再讀；免費保存、略過都成立，不需購買CD或即時追完整表格。'+oriconAnnualLifeCue(s),{type:'react',id:m.id,response:'oricon-annual-save'},0,1),\n"+
  "  ]:[];\n  const recordAwardChoices=m.id===BEGINNER_RECORD_AWARD_NOMINATION?[",
  'annual ranking choices'
);
put("    ...akiMatsuriChoices,\n    ...recordAwardChoices,","    ...akiMatsuriChoices,\n    ...oriconAnnualChoices,\n    ...recordAwardChoices,",'choice wiring');
put("||AKI_MATSURI_RESPONSES.has(e.response)||RECORD_AWARD_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)",
  "||AKI_MATSURI_RESPONSES.has(e.response)||ORICON_ANNUAL_RESPONSES.has(e.response)||RECORD_AWARD_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)",'interest accounting');
const awardMemory=life.split('\n').find(line=>line.startsWith('  const recordAwardMemoryText='));
if(!awardMemory)throw new Error('Missing memory builder.');
life=life.replace(awardMemory,awardMemory+"\n  const oriconAnnualMemoryText=ORICON_ANNUAL_RESPONSES.has(echo.response)&&echo.id===ORICON_2010_ANNUAL_CHART?(echo.response==='oricon-annual-compare'?'你在'+echo.observed+'分清作品枚數、作品金額與歌手總額三個ORICON分類；榜期與單位不是獨立買家／粉絲數。':'你在'+echo.observed+'留意或保存過《Beginner》與「ヘビーローテーション」的年度榜消息，不表示購買、收聽或當時已是粉絲。'):null;");
put('teamBReportMemoryText??regionalTvMemoryText??budokanMemoryText??kagekidanMemoryText??recordAwardMemoryText??akiMatsuriMemoryText',
  'teamBReportMemoryText??regionalTvMemoryText??budokanMemoryText??kagekidanMemoryText??oriconAnnualMemoryText??recordAwardMemoryText??akiMatsuriMemoryText','delayed memory wiring');
put("    if(RECORD_AWARD_RESPONSES.has(e.response)&&RECORD_AWARD_MOMENTS.includes(e.id as typeof RECORD_AWARD_MOMENTS[number])){",
  "    if(ORICON_ANNUAL_RESPONSES.has(e.response)&&e.id===ORICON_2010_ANNUAL_CHART){\n"+
  "      const text=e.response==='oricon-annual-compare'?'你把作品枚數榜、作品金額榜及歌手總額榜分開記錄；作品榜列「Beginner」第一，歌手總銷售額榜第一為嵐。ORICON所述39,580間調查合作店是公司對其日／週／月榜資料網絡的說明，不是全市場交易普查。':e.response==='oricon-annual-save'?'你保存公布日、榜期及兩首歌曲的作品榜名次；沒有記錄購買、收聽或已成為粉絲。':'同期報道列《Beginner》作品枚數榜第一、「ヘビーローテーション」第二；約95.4萬枚與71.3萬枚是MANTANWEB歸因的四捨五入作品銷量，不是獨立買家數。';\n"+
  "      note(s,text+oriconAnnualLifeCue(s),'neutral',['AKB15-C1456/S1450：ORICON官方公告、榜期與分類；AKB15-C1457/S1451：MANTANWEB同期報道與約數'],m.sources);return null;\n"+
  "    }\n    if(RECORD_AWARD_RESPONSES.has(e.response)&&RECORD_AWARD_MOMENTS.includes(e.id as typeof RECORD_AWARD_MOMENTS[number])){",
  'annual chart result handler'
);
put(
  "      const prior=a.memories.some(memory=>memory.id!==e.id&&RECORD_AWARD_MOMENTS.includes(memory.id as typeof RECORD_AWARD_MOMENTS[number])&&RECORD_AWARD_RESPONSES.has(memory.response));\n      const callback=e.id===FLYING_GET_RECORD_AWARD_RESULT&&prior?' 你把2010年《Beginner》獎季的個人消息記憶接到今年《フライングゲット》獲獎；這不是所有粉絲都經歷過的共同記憶。':'';",
  "      const prior=a.memories.some(memory=>memory.id!==e.id&&((RECORD_AWARD_MOMENTS.includes(memory.id as typeof RECORD_AWARD_MOMENTS[number])&&RECORD_AWARD_RESPONSES.has(memory.response))||(memory.id===ORICON_2010_ANNUAL_CHART&&ORICON_ANNUAL_RESPONSES.has(memory.response))));\n      const callback=e.id===FLYING_GET_RECORD_AWARD_RESULT&&prior?' 你把2010年《Beginner》年度榜或獎季的個人消息接到2011年《フライングゲット》獲獎；兩種結果不同，沒有因果或全體粉絲共同經歷的暗示。':e.id===BEGINNER_RECORD_AWARD_RESULT&&prior?' 你先前讀過年度榜，現在又讀到唱片大賞結果；同一首歌出現在兩個不同評選制度中，這是你的讀報次序。':'';",
  'award memory callback'
);
put("['AKB15-C1451/C1452、AKB15-S1445/S1444/S1446：2010年獎項公告及結果；AKB15-C968/S972：2011年官方結果；個人收看與感受屬遊戲虛構分支']",
  "['AKB15-C1451/C1452、AKB15-S1445/S1444/S1446：2010年獎項公告及結果；AKB15-C968/S972：2011年官方結果；若有年度榜回聲另依AKB15-C1456/C1457及S1450/S1451；個人收看與感受屬遊戲分支']",
  'award evidence note');
fs.writeFileSync(path,life,'utf8');
console.log('H733 adds three free/time-only responses to the existing 2010 ORICON annual chart and source-bounded award callbacks; no new moment or state field.');
