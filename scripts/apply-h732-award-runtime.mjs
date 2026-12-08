import fs from 'node:fs';

const path='src/sim/akb-life.ts';
let life=fs.readFileSync(path,'utf8');
const replaceOnce=(before,after,label)=>{
  if(!life.includes(before))throw new Error(`Missing ${label}`);
  life=life.replace(before,after);
};

replaceOnce(
  "import {AKB_MOMENTS,akbMoment} from '../world/akb-moments-v71';",
  "import {AKB_MOMENTS,akbMoment,BEGINNER_RECORD_AWARD_NOMINATION,BEGINNER_RECORD_AWARD_RESULT,FLYING_GET_RECORD_AWARD_RESULT,RECORD_AWARD_MOMENTS} from '../world/akb-moments-v72';",
  'active moments import',
);
replaceOnce(
  "|'aki-matsuri-save'|'chocolove-follow'",
  "|'aki-matsuri-save'|'record-award-nomination-note'|'record-award-nomination-track'|'record-award-nomination-defer'|'record-award-result-read'|'record-award-result-reflect'|'record-award-result-save'|'record-award-flying-get-compare'|'record-award-flying-get-read'|'record-award-flying-get-save'|'chocolove-follow'",
  'typed response union',
);
replaceOnce(
  "const AKI_MATSURI_RESPONSES=new Set(['aki-matsuri-day-read','aki-matsuri-beginner-note','aki-matsuri-nmb-follow','aki-matsuri-recap-read','aki-matsuri-compare','aki-matsuri-save']);\n",
  "const AKI_MATSURI_RESPONSES=new Set(['aki-matsuri-day-read','aki-matsuri-beginner-note','aki-matsuri-nmb-follow','aki-matsuri-recap-read','aki-matsuri-compare','aki-matsuri-save']);\nconst RECORD_AWARD_RESPONSES=new Set(['record-award-nomination-note','record-award-nomination-track','record-award-nomination-defer','record-award-result-read','record-award-result-reflect','record-award-result-save','record-award-flying-get-compare','record-award-flying-get-read','record-award-flying-get-save']);\n",
  'response set',
);
replaceOnce(
  "const teamBBeijingLifeCue=(s:State)=>{",
  `const recordAwardLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；可等放學或功課後讀年末消息':s.workplace?.schedule==='rotating'?'你當時要把12月30日年末時段和輪班、休息日一起衡量，不預設能換班':s.job?'你當時可在工時外讀結果；錯過18:30不會改變獎項':'你當時可按家庭、學業或工作安排決定何時讀報';
  const place=s.residence.country==='JP'?(s.residence.prefecture==='JP-13'?'你在東京都；新聞提到新國立劇場與TBS預定直播，但不代表已獲票或有空收看':s.residence.prefecture==='JP-27'?'你在大阪府；獎項消息可以成為本地生活中的音樂話題，來源沒有證明你能收TBS直播':'你在日本其他地區；預定直播不等於每個地方的實際收視條件'):'你身在日本以外；日本的TBS預定直播不代表所在地有轉播，仍可從當時能接觸的文字消息入坑';
  return schedule+'；'+place+'；不用消費、投票或守候直播來證明喜歡。';
};
const teamBBeijingLifeCue=(s:State)=>{`,
  'life context helper',
);
replaceOnce(
  "  const akbingo2008Choices=m.id===AKBINGO_OHORI_START?[",
  `  const recordAwardChoices=m.id===BEGINNER_RECORD_AWARD_NOMINATION?[
    o('akb-record-award-nomination-note','先把「優秀作品賞候選」記下來','花1小時保存11月20日會前消息：《Beginner》列入十項優秀作品賞候選，12月30日新國立劇場與18:30直播只是當時預定安排；你可以之後再看或完全略過。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-nomination-note'},0,1),
    o('akb-record-award-nomination-track','分清入選、類別獎與最高大賞','花2小時整理候選名單與年末預定時程，不把「候選」寫成已得大賞，也不假設家中頻道、地區播出或你本人有空收看。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-nomination-track'},0,2),
    o('akb-record-award-nomination-defer','先顧課業、工作或家庭，等結果再讀','保存一個稍後回看的提醒即可；輪班、考試、照顧與休息都可以排在直播前面，不因錯過預定時段而扣興趣。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-nomination-defer'},0,1),
  ]:m.id===BEGINNER_RECORD_AWARD_RESULT?[
    o('akb-record-award-result-read','讀官方結果：類別獎項與最高大賞分開','花1小時確認《Beginner》獲優秀作品賞，而「日本レコード大賞」本賞由EXILE「I Wish For You」取得。這不是全敗，也不是玩家能改變的比賽結果。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-result-read'},0,1),
    o('akb-record-award-result-reflect','為作品受肯定高興，也容許自己覺得可惜','花1小時留一段個人感受；喜歡歌曲的人可以有不同反應，這不代表全體飯圈同聲失望或歡呼。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-result-reflect'},0,1),
    o('akb-record-award-result-save','只保存結果，不把獎項當團體成敗判決','花1小時記下兩個獎項名稱與得主；不購買商品、不投票，也不把新聞接觸寫成看過直播。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-result-save'},0,1),
  ]:m.id===FLYING_GET_RECORD_AWARD_RESULT?[
    o('akb-record-award-flying-get-compare','把2010等待結果的記憶接到2011','若你曾留意《Beginner》獎季，可用2小時比較兩年的個人追看次序；若你是新飯，這只是由《フライングゲット》首次認識年度大賞。沒有早期記憶也完全成立。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-flying-get-compare'},0,2),
    o('akb-record-award-flying-get-read','讀日本作曲家協會官方結果頁','花1小時確認第53回大賞授予AKB48「フライングゲット」。獎項是固定史實，玩家先前有沒有看直播、買CD或追投票都不影響結果。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-flying-get-read'},0,1),
    o('akb-record-award-flying-get-save','留下年末成就線索，今天不追長篇回顧','花1小時保存官方獲獎日期，或把時間留給工作、家人與休息；不會因略過而失去粉絲資格或紀念章。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-flying-get-save'},0,1),
  ]:[];
  const akbingo2008Choices=m.id===AKBINGO_OHORI_START?[`,
  'award choice block',
);
replaceOnce("    ...akiMatsuriChoices,\n", "    ...akiMatsuriChoices,\n    ...recordAwardChoices,\n", 'choice spread');
replaceOnce(
  "||AKI_MATSURI_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)",
  "||AKI_MATSURI_RESPONSES.has(e.response)||RECORD_AWARD_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)",
  'interest accounting',
);
replaceOnce(
  "  const priorBeginnerNomination=m.id==='akb-2010-beginner-record-award-result'&&s.akb!.memories.some(memory=>memory.id==='akb-2010-beginner-record-award-nomination');\n",
  "  const priorBeginnerNomination=m.id===BEGINNER_RECORD_AWARD_RESULT&&s.akb!.memories.some(memory=>memory.id===BEGINNER_RECORD_AWARD_NOMINATION&&RECORD_AWARD_RESPONSES.has(memory.response));\n  const recordAwardCallback=m.id===FLYING_GET_RECORD_AWARD_RESULT&&s.akb!.memories.some(memory=>RECORD_AWARD_MOMENTS.includes(memory.id as typeof RECORD_AWARD_MOMENTS[number])&&RECORD_AWARD_RESPONSES.has(memory.response));\n",
  'award follow-up state',
);
replaceOnce(
  "+(priorBeginnerNomination?'你之前記下了《Beginner》入選的消息；如今讀到結果，等待的這段時間也成為你自己的年末記憶。':'')",
  "+(priorBeginnerNomination?'你之前記下了《Beginner》入選的消息；如今讀到結果，等待的這段時間也成為你自己的年末記憶。':'')+(recordAwardCallback?'你把上一年《Beginner》獲優秀作品賞、最高大賞另有得主的個人記憶，接到今年《フライングゲット》獲大賞；這段前後回聲只屬你的追看經歷。':'')",
  'award news callback',
);
replaceOnce(
  "    if(AKI_MATSURI_RESPONSES.has(e.response)&&AKI_MATSURI_MOMENTS.includes(e.id as typeof AKI_MATSURI_MOMENTS[number])){",
  `    if(RECORD_AWARD_RESPONSES.has(e.response)&&RECORD_AWARD_MOMENTS.includes(e.id as typeof RECORD_AWARD_MOMENTS[number])){
      const prior=a.memories.some(memory=>memory.id!==e.id&&RECORD_AWARD_MOMENTS.includes(memory.id as typeof RECORD_AWARD_MOMENTS[number])&&RECORD_AWARD_RESPONSES.has(memory.response));
      const callback=e.id===FLYING_GET_RECORD_AWARD_RESULT&&prior?' 你把2010年《Beginner》獎季的個人消息記憶接到今年《フライングゲット》獲獎；這不是所有粉絲都經歷過的共同記憶。':'';
      const text=e.id===BEGINNER_RECORD_AWARD_NOMINATION
        ?e.response==='record-award-nomination-track'?'你把「優秀作品賞候選」與12月30日的大賞結果分開記錄；18:30 TBS直播仍是會前預定，沒有推定你所在地可收看。':e.response==='record-award-nomination-defer'?'你先把課業、工時、輪班或家庭放在前面，等結果消息出現再決定是否閱讀。':'你只保存《Beginner》入選十項優秀作品賞候選這件事，沒有把提名寫成已獲大賞。'
        :e.id===BEGINNER_RECORD_AWARD_RESULT
          ?e.response==='record-award-result-reflect'?'你容許自己同時肯定作品獲優秀作品賞、又對最高大賞結果感到可惜；這是個人感受，不代表粉絲群體一致。':e.response==='record-award-result-save'?'你留下《Beginner》與EXILE「I Wish For You」分別取得的獎項記錄，沒有把「類別獎」改寫成全敗。':'你讀到官方結果：《Beginner》獲優秀作品賞，日本レコード大賞本賞由EXILE「I Wish For You」取得。'
          :e.response==='record-award-flying-get-compare'?(prior?'你以自己記得的2010年獎季作比較，將兩年的獎項結果接成一段私人時間線。':'你由2011年結果首次認識這段獎項歷史；沒有2010年追看記憶也可以是完整入坑路線。'):e.response==='record-award-flying-get-save'?'你保存了日本作曲家協會所列「フライングゲット」得獎日期；這不證明你曾收看典禮。':'你讀到第53回日本レコード大賞官方結果：AKB48「フライングゲット」獲本賞。';
      note(s,text+callback+recordAwardLifeCue(s),'neutral',['AKB15-C1451/C1452、AKB15-S1445/S1444/S1446：2010年獎項公告及結果；AKB15-C968/S972：2011年官方結果；個人收看與感受屬遊戲虛構分支'],m.sources);return null;
    }
    if(AKI_MATSURI_RESPONSES.has(e.response)&&AKI_MATSURI_MOMENTS.includes(e.id as typeof AKI_MATSURI_MOMENTS[number])){`,
  'award response handler',
);
replaceOnce(
  "  const akiMatsuriMemoryText=AKI_MATSURI_RESPONSES.has(echo.response)",
  `  const recordAwardMemoryText=RECORD_AWARD_RESPONSES.has(echo.response)&&RECORD_AWARD_MOMENTS.includes(echo.id as typeof RECORD_AWARD_MOMENTS[number])?(echo.id===BEGINNER_RECORD_AWARD_NOMINATION?'你在'+echo.observed+'讀到《Beginner》入選優秀作品賞候選，留下的是自己的年末等待，不代表看過典禮。':echo.id===BEGINNER_RECORD_AWARD_RESULT?'你在'+echo.observed+'記下《Beginner》獲優秀作品賞、EXILE取得最高大賞；類別獎與本賞是兩件事。':'你在'+echo.observed+'讀到「フライングゲット」獲第53回大賞；若曾記得上一年提名，這才成為自己的兩年回聲。'):null;
  const akiMatsuriMemoryText=AKI_MATSURI_RESPONSES.has(echo.response)`,
  'award delayed memory',
);
replaceOnce(
  "budokanMemoryText??kagekidanMemoryText??akiMatsuriMemoryText??yakushijiMemoryText??resolvedMemoryText",
  "budokanMemoryText??kagekidanMemoryText??recordAwardMemoryText??akiMatsuriMemoryText??yakushijiMemoryText??resolvedMemoryText",
  'echo memory priority',
);

fs.writeFileSync(path,life,'utf8');

let engine=fs.readFileSync('src/sim/engine.ts','utf8');
let save=fs.readFileSync('src/sim/save.ts','utf8');
if(!engine.includes("ENGINE_VERSION = 'growth-0.81.0'")||!engine.includes("import * as v80 from './engine-v80';")||!fs.existsSync('src/sim/engine-v81.ts')||!fs.existsSync('src/sim/akb-life-v81.ts'))throw new Error('Expected pinned .81 runtime.');
const aliases=[...engine.matchAll(/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g)].map(m=>m[1]);
if(aliases.length!==68||aliases[0]!=='PREVIOUS_ENGINE_VERSION'||aliases.at(-1)!=='PREVIOUS_SIXTY_EIGHTH_ENGINE_VERSION')throw new Error(`Unexpected alias list ${aliases.length}`);
const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const rename=(text,name,to)=>text.replace(new RegExp(`\\b${esc(name)}\\b`,'g'),to);
for(const name of aliases){const token=`__H732_${name}__`;engine=rename(engine,name,token);save=rename(save,name,token);}
const shifted=[...aliases.slice(1),'PREVIOUS_SIXTY_NINTH_ENGINE_VERSION'];
for(let i=0;i<aliases.length;i++){const token=`__H732_${aliases[i]}__`;engine=engine.replaceAll(token,shifted[i]);save=save.replaceAll(token,shifted[i]);}
engine=engine.replace("export const ENGINE_VERSION = 'growth-0.81.0';","export const ENGINE_VERSION = 'growth-0.82.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.81.0';");
engine=engine.replace("import * as v80 from './engine-v80';","import * as v80 from './engine-v80';\nimport * as v81 from './engine-v81';");
const routes=[
  ["if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v80.create(config);","if(version===PREVIOUS_ENGINE_VERSION)return v81.create(config);if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v80.create(config);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v80.resources(s as v80.State);","if(s.version===PREVIOUS_ENGINE_VERSION)return v81.resources(s as v81.State);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v80.resources(s as v80.State);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v80.choiceReason(s as v80.State,c as v80.Choice);","if(s.version===PREVIOUS_ENGINE_VERSION)return v81.choiceReason(s as v81.State,c as v81.Choice);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v80.choiceReason(s as v80.State,c as v80.Choice);"],
  ["if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v80.command(session as v80.Session,input as v80.Command);","if(session.state.version===PREVIOUS_ENGINE_VERSION)return v81.command(session as v81.Session,input as v81.Command);if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v80.command(session as v80.Session,input as v80.Command);"],
];
for(const [before,after] of routes){if(!engine.includes(before))throw new Error(`Missing old .80 route: ${before}`);engine=engine.replace(before,after);}
if(!save.includes('ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION'))throw new Error('Expected schema import allowlist after alias shift.');
save=save.replace('ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION','ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION');
save=save.replace('engine:z.enum([ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION','engine:z.enum([ENGINE_VERSION,PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION');
save=save.replace('${ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}','${ENGINE_VERSION}、${PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}');
for(const file of ['src/sim/engine.ts','src/sim/save.ts'])fs.writeFileSync(file,file.endsWith('engine.ts')?engine:save,'utf8');
for(const file of ['package.json','package-lock.json']){const json=JSON.parse(fs.readFileSync(file,'utf8'));if(json.version!=='0.81.0')throw new Error(`${file} version ${json.version}`);json.version='0.82.0';if(file==='package-lock.json'&&json.packages?.[''])json.packages[''].version='0.82.0';fs.writeFileSync(file,JSON.stringify(json,null,2)+'\n','utf8');}
console.log('H732 award interactions applied; growth .82 routes to frozen .81 and extends v71 through v72.');
