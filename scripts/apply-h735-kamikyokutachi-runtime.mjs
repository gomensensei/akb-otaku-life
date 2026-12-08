import fs from 'node:fs';

const momentId = 'akb-2010-kamikyokutachi-first-weekly-album-no1';
const sourceIds = ['AKB15-S1387', 'AKB15-S1388', 'AKB15-S1389'];
const claimIds = ['AKB15-C1393', 'AKB15-C1394', 'AKB15-C1395'];
const eventId = 'akb-2010-kamikyokutachi-first-weekly-album-no1';
const outDir = 'output/h735';
const backupDir = `${outDir}/prewrite-2026-11-24`;
const read = (path) => fs.readFileSync(path, 'utf8');
const write = (path, text) => fs.writeFileSync(path, text, 'utf8');
const replaceOnce = (text, before, after, label) => {
  const first = text.indexOf(before);
  if (first < 0 || text.indexOf(before, first + before.length) >= 0) throw new Error(`Expected one exact match for ${label}`);
  return text.slice(0, first) + after + text.slice(first + before.length);
};
const sha256 = (text) => crypto('sha256').update(text).digest('hex');
import { createHash as crypto } from 'node:crypto';

const enginePath = 'src/sim/engine.ts';
const lifePath = 'src/sim/akb-life.ts';
if (!read(enginePath).includes("ENGINE_VERSION = 'growth-0.84.0'")) throw new Error('Expected active .84 baseline before H735.');
if (fs.existsSync('src/sim/engine-v84.ts') || fs.existsSync('src/sim/akb-life-v84.ts') || fs.existsSync('src/world/akb-moments-v74.ts')) throw new Error('H735 snapshot/runtime files already exist; inspect before rerunning.');
if (read('data/research/2026-10-25-akb-milestones/events.json').split(eventId).length !== 2) throw new Error('Expected exactly one pre-indexed H324 event family.');
if (read('src/world/akb-moments-v73.ts').includes(momentId)) throw new Error('H735 moment is already present in the previous catalog.');

fs.mkdirSync(backupDir, { recursive: true });
const backupPaths = [
  'package.json', 'package-lock.json', enginePath, 'src/sim/save.ts', lifePath,
  'config/qa/playable-slice-matrix.json', 'config/qa/history-interaction-matrix.json',
  'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
];
const backupManifest = { id: 'H735-prewrite-backup', date: '2026-11-24', files: [] };
for (const path of backupPaths) {
  const content = read(path);
  const target = `${backupDir}/${path.replaceAll('/', '__')}`;
  fs.writeFileSync(target, content, 'utf8');
  backupManifest.files.push({ path, backup: target, sha256: sha256(content) });
}
write(`${backupDir}/manifest.json`, `${JSON.stringify(backupManifest, null, 2)}\n`);

const life84 = read(lifePath);
write('src/sim/akb-life-v84.ts', life84);
const engine84 = read(enginePath).replace("from './akb-life';", "from './akb-life-v84';");
if (engine84 === read(enginePath)) throw new Error('Could not bind the frozen .84 engine to its life snapshot.');
write('src/sim/engine-v84.ts', engine84);
const freezeManifest = {
  id: 'H735-frozen-growth-0.84', date: '2026-11-24', engine_version: 'growth-0.84.0',
  files: Object.fromEntries(['src/sim/engine-v84.ts', 'src/sim/akb-life-v84.ts'].map((path) => [path, sha256(read(path))])),
  note: 'Frozen before H735 .85 changes; static hashes only, no execution or save/replay verification.',
};
write(`${outDir}/frozen-v84-sha256.json`, `${JSON.stringify(freezeManifest, null, 2)}\n`);

const moments = `import {AKB_MOMENTS as V73,SKE_EXCLUSIVE_ANNOUNCEMENT,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT} from './akb-moments-v73';
import type {AkbMoment} from './akb-moments-v12';
export {BEGINNER_RECORD_AWARD_NOMINATION,BEGINNER_RECORD_AWARD_RESULT,FLYING_GET_RECORD_AWARD_RESULT,RECORD_AWARD_MOMENTS} from './akb-moments-v73';
export {SKE_EXCLUSIVE_ANNOUNCEMENT,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT};

export const KAMIKYOKUTACHI_ALBUM_NO1='${momentId}';
export const KAMIKYOKUTACHI_ALBUM_NO1_MOMENT:AkbMoment={
  id:KAMIKYOKUTACHI_ALBUM_NO1,
  kind:'report',
  available:'2010-04-13',
  date:'2010-04-19',
  publiclyKnownFrom:'2010-04-13',
  title:'《神曲たち》取得AKB48首次專輯週榜首位：春日合輯把舊歌放在同一張唱片',
  text:'ORICON於2010年4月13日報道，《神曲たち》在4月7日發售，登上4月19日付週間アルバムランキング首位，並以初週29.5萬枚成為AKB48首次專輯週榜第一的作品。這是ORICON的作品枚數與週榜紀錄，不是獨立買家、聽眾或新飯人數。AKB48官方目錄分列通常盤與劇場盤，兩頁目前所列內容不同；目錄資料不證明當年各地有貨、任何玩家能取得某版，或玩家曾購買。',
  sources:['AKB15-S1387','AKB15-S1388','AKB15-S1389'],
  mode:'news',
  audienceCountries:['JP'],
  exposureChance:0.2,
  availabilityNote:'新聞公開日為2010-04-13，榜期為4月19日付；0.20只是假設性遊戲抽選參數，不是歷史讀報率或粉絲比例。此批來源沒有核實2010年日本境外新聞觸及、唱片供貨或購買途徑。'
};

export const AKB_MOMENTS:AkbMoment[]=[...V73,KAMIKYOKUTACHI_ALBUM_NO1_MOMENT];
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
`;
write('src/world/akb-moments-v74.ts', moments);

let engine = read(enginePath);
let save = read('src/sim/save.ts');
const aliases = [...engine.matchAll(/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g)].map((match) => match[1]);
if (aliases.length !== 71 || aliases[0] !== 'PREVIOUS_ENGINE_VERSION' || aliases.at(-1) !== 'PREVIOUS_SEVENTY_FIRST_ENGINE_VERSION') throw new Error(`Unexpected .84 compatibility alias count ${aliases.length}.`);
const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rename = (text, name, target) => text.replace(new RegExp(`\\b${escape(name)}\\b`, 'g'), target);
for (const name of aliases) {
  const token = `__H735_${name}__`;
  engine = rename(engine, name, token);
  save = rename(save, name, token);
}
const shifted = [...aliases.slice(1), 'PREVIOUS_SEVENTY_SECOND_ENGINE_VERSION'];
for (let index = 0; index < aliases.length; index++) {
  const token = `__H735_${aliases[index]}__`;
  engine = engine.replaceAll(token, shifted[index]);
  save = save.replaceAll(token, shifted[index]);
}
engine = replaceOnce(engine, "export const ENGINE_VERSION = 'growth-0.84.0';", "export const ENGINE_VERSION = 'growth-0.85.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.84.0';", 'engine version bump');
engine = replaceOnce(engine, "import * as v83 from './engine-v83';", "import * as v83 from './engine-v83';\nimport * as v84 from './engine-v84';", '.84 frozen import');
for (const [before, after] of [
  ["if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v83.create(config);", "if(version===PREVIOUS_ENGINE_VERSION)return v84.create(config);if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v83.create(config);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v83.resources(s as v83.State);", "if(s.version===PREVIOUS_ENGINE_VERSION)return v84.resources(s as v84.State);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v83.resources(s as v83.State);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v83.choiceReason(s as v83.State,c as v83.Choice);", "if(s.version===PREVIOUS_ENGINE_VERSION)return v84.choiceReason(s as v84.State,c as v84.Choice);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v83.choiceReason(s as v83.State,c as v83.Choice);"],
  ["if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v83.command(session as v83.Session,input as v83.Command);", "if(session.state.version===PREVIOUS_ENGINE_VERSION)return v84.command(session as v84.Session,input as v84.Command);if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v83.command(session as v83.Session,input as v83.Command);"],
]) engine = replaceOnce(engine, before, after, 'old-version dispatcher');
if (!save.includes('ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION')) throw new Error('Missing shifted .84 save alias insertion point.');
save = save.replace('ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION', 'ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION');
save = replaceOnce(save, 'engine:z.enum([ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION', 'engine:z.enum([ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION', 'save schema allowlist');
save = replaceOnce(save, '${ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}', '${ENGINE_VERSION}、${PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}', 'save error version list');
write(enginePath, engine);
write('src/sim/save.ts', save);

const packageJson = JSON.parse(read('package.json'));
if (packageJson.version !== '0.84.0') throw new Error('package.json is not .84.0 before H735.');
packageJson.version = '0.85.0';
write('package.json', `${JSON.stringify(packageJson, null, 2)}\n`);
const lock = JSON.parse(read('package-lock.json'));
if (lock.version !== '0.84.0') throw new Error('package-lock.json is not .84.0 before H735.');
lock.version = '0.85.0';
if (lock.packages?.['']) lock.packages[''].version = '0.85.0';
write('package-lock.json', `${JSON.stringify(lock, null, 2)}\n`);

let life = read(lifePath);
life = replaceOnce(life, "from '../world/akb-moments-v73';", "from '../world/akb-moments-v74';", 'active moments import');
life = replaceOnce(life, "|'ske-exclusive-headline-save'|'chocolove-follow'", "|'ske-exclusive-headline-save'|'kamikyokutachi-chart-read'|'kamikyokutachi-editions-compare'|'kamikyokutachi-save-date'|'chocolove-follow'", 'response action union');
life = replaceOnce(life, "const SKE_EXCLUSIVE_RESPONSES=new Set(['ske-exclusive-report-read','ske-exclusive-arc-compare','ske-exclusive-headline-save']);\n", "const SKE_EXCLUSIVE_RESPONSES=new Set(['ske-exclusive-report-read','ske-exclusive-arc-compare','ske-exclusive-headline-save']);\nconst KAMIKYOKUTACHI_RESPONSES=new Set(['kamikyokutachi-chart-read','kamikyokutachi-editions-compare','kamikyokutachi-save-date']);\nconst KAMIKYOKUTACHI_ID='akb-2010-kamikyokutachi-first-weekly-album-no1';\n", 'response constants');
life = replaceOnce(life, 'const skeExclusiveLifeCue=(s:State)=>', 'const kamikyokutachiLifeCue=(s:State)=>`${age(s)<18?\'你可以按課業和家庭零用安排，先讀榜或只存日期\':s.workplace?.schedule===\'rotating\'?\'你可以把細讀放在輪班表與休息空檔，不需要追即時消息\':s.job?\'你可在工餘比較目錄，也可只保存資料\':\'你可以按家庭、興趣與日常時間決定看多少\'}。這些只影響虛構玩家的時間取捨，不產生購買或收聽。`;\nconst skeExclusiveLifeCue=(s:State)=>', 'life schedule cue');
life = replaceOnce(life, "  const priorOriconAnnual=m.id===BEGINNER_RECORD_AWARD_RESULT", "  const priorKamikyokutachi=m.id===ORICON_2010_ANNUAL_CHART&&s.akb!.memories.some(memory=>memory.id===KAMIKYOKUTACHI_ID&&KAMIKYOKUTACHI_RESPONSES.has(memory.response));\n  const priorKamikyokutachiSongs=m.id===KAMIKYOKUTACHI_ID&&s.akb!.memories.some(memory=>(memory.id==='oogoe-diamond-2008'||memory.id==='akb-2009-14th-river-release'||memory.id==='akb-2009-river-first-weekly-no1')&&memory.response!=='ignore');\n  const kamikyokutachiFollowup=m.id===KAMIKYOKUTACHI_ID?(priorKamikyokutachiSongs?'你之前曾留意一首收錄曲的公開發售或榜單，現在可從合輯重新整理自己的聆聽線索；這不表示你買過唱片。':'若你此時才開始認識AKB48，也可以從《神曲たち》曲目清單回看早期作品，不需要補造2008或2009年的入坑記憶。'):'';\n  const priorOriconAnnual=m.id===BEGINNER_RECORD_AWARD_RESULT", 'prior album memory callback');
life = replaceOnce(life, "const newsText=m.text+(m.quote?' '+m.quote:'')", "const newsText=m.text+(m.quote?' '+m.quote:'')+(kamikyokutachiFollowup?' '+kamikyokutachiFollowup:'')+(priorKamikyokutachi?' 你春天先讀過專輯週榜消息；這次是年末單曲作品榜，兩種榜單的範圍與日期不同。':'')", 'card callback text');
life = replaceOnce(life, "  const skeExclusiveChoices=m.id===SKE_EXCLUSIVE_MOMENT?[", `  const kamikyokutachiChoices=m.id===KAMIKYOKUTACHI_ID?[
    o('akb-kamikyokutachi-chart-read','讀ORICON週榜：AKB48首張專輯週榜第一','花2小時整理ORICON於4月13日刊出的消息：榜期是4月19日付，初週29.5萬枚；這是作品枚數，不是買家、聽眾或新飯數。'+kamikyokutachiLifeCue(s),{type:'react',id:m.id,response:'kamikyokutachi-chart-read'},0,2),
    o('akb-kamikyokutachi-editions-compare','比較官方目錄：通常盤與劇場盤內容不同','花2小時看官方目錄目前列出的兩版內容：通常盤為16首CD曲目與三段振付映像DVD；劇場盤列14首與解說CD。這不證明你所在店舖有貨，也不要求購買任何版本。'+kamikyokutachiLifeCue(s),{type:'react',id:m.id,response:'kamikyokutachi-editions-compare'},0,2),
    o('akb-kamikyokutachi-save-date','只記下發售日和榜期，有空再回來','花1小時保存4月7日發售、4月13日報道與4月19日付週榜首位；今天可以先處理學業、工作、家庭或其他興趣，不扣粉絲度。'+kamikyokutachiLifeCue(s),{type:'react',id:m.id,response:'kamikyokutachi-save-date'},0,1),
  ]:[];
  const skeExclusiveChoices=m.id===SKE_EXCLUSIVE_MOMENT?[`, 'H735 album choices');
life = replaceOnce(life, '    ...oriconAnnualChoices,\n    ...skeExclusiveChoices,', '    ...kamikyokutachiChoices,\n    ...oriconAnnualChoices,\n    ...skeExclusiveChoices,', 'choice list wiring');

life = replaceOnce(life, 'SKE_EXCLUSIVE_RESPONSES.has(e.response)||ORICON_ANNUAL_RESPONSES.has(e.response)', 'KAMIKYOKUTACHI_RESPONSES.has(e.response)||SKE_EXCLUSIVE_RESPONSES.has(e.response)||ORICON_ANNUAL_RESPONSES.has(e.response)', 'interest and memory membership');
life = replaceOnce(life, "  const skeExclusiveMemoryText=SKE_EXCLUSIVE_RESPONSES.has(echo.response)", "  const kamikyokutachiMemoryText=KAMIKYOKUTACHI_RESPONSES.has(echo.response)&&echo.id===KAMIKYOKUTACHI_ID?(echo.response==='kamikyokutachi-editions-compare'?'你在'+echo.observed+'比較過《神曲たち》官方目錄列出的兩個版別；這只記錄你的查閱，不表示購買、持有或任何店舖有貨。':echo.response==='kamikyokutachi-save-date'?'你在'+echo.observed+'保存了《神曲たち》的發售日、報道日與週榜期，不代表自己曾聽過或買過。':'你在'+echo.observed+'讀過ORICON對《神曲たち》專輯週榜第一的報道；29.5萬枚是初週作品銷量，不是買家或粉絲數。'):null;\n  const skeExclusiveMemoryText=SKE_EXCLUSIVE_RESPONSES.has(echo.response)", 'album memory echo text');
life = replaceOnce(life, 'skeExclusiveMemoryText??oriconAnnualMemoryText', 'kamikyokutachiMemoryText??skeExclusiveMemoryText??oriconAnnualMemoryText', 'memory echo dispatch');
life = replaceOnce(life, '    if(SKE_EXCLUSIVE_RESPONSES.has(e.response)&&e.id===SKE_EXCLUSIVE_MOMENT){', `    if(KAMIKYOKUTACHI_RESPONSES.has(e.response)&&e.id===KAMIKYOKUTACHI_ID){\n      const hadEarlierSong=a.memories.some(memory=>(memory.id==='oogoe-diamond-2008'||memory.id==='akb-2009-14th-river-release'||memory.id==='akb-2009-river-first-weekly-no1')&&memory.response!=='ignore');\n      const callback=hadEarlierSong?' 你把此前留意過的一首歌與這張合輯接在自己的追看順序中，沒有推成每位粉絲都有相同經歷。':' 新飯可以從這一天開始認識曲目，不必補造早年經歷。';\n      const detail=e.response==='kamikyokutachi-editions-compare'?'你查閱了通常盤與劇場盤的官方內容差異':e.response==='kamikyokutachi-save-date'?'你只保存發售日、報道日與週榜期':'你讀到ORICON對《神曲たち》首次專輯週榜第一的報道';\n      note(s,detail+'。'+callback+'29.5萬枚按ORICON所述初週作品銷量保存，不是獨立買家或粉絲數；沒有記錄購買、聽歌、店舖供貨或玩家所在地觸及。','neutral',['AKB15-C1393/C1394/C1395；AKB15-S1387/S1388/S1389：AKB48官方目錄與ORICON同期報道；玩家個人記憶屬虛構分支'],m.sources);return null;\n    }\n    if(SKE_EXCLUSIVE_RESPONSES.has(e.response)&&e.id===SKE_EXCLUSIVE_MOMENT){`, 'album outcome and memory handler');
life = replaceOnce(life, "    if(ORICON_ANNUAL_RESPONSES.has(e.response)&&e.id===ORICON_2010_ANNUAL_CHART){\n      const text=", "    if(ORICON_ANNUAL_RESPONSES.has(e.response)&&e.id===ORICON_2010_ANNUAL_CHART){\n      const albumCallback=a.memories.some(memory=>memory.id===KAMIKYOKUTACHI_ID&&KAMIKYOKUTACHI_RESPONSES.has(memory.response))?' 你春天曾讀過《神曲たち》專輯榜消息；此處另記單曲年度榜，兩者不互相替代。':'';\n      const text=");
life = replaceOnce(life, "note(s,text+oriconAnnualLifeCue(s),'neutral'", "note(s,text+albumCallback+oriconAnnualLifeCue(s),'neutral'", 'album to annual-chart callback');
write(lifePath, life);

console.log('H735 source-backed runtime card and dated album-memory callback added; .84 frozen and .85 activated.');
