import fs from 'node:fs';
import { createHash } from 'node:crypto';

const H = 'H736';
const eventId = 'akb-2010-election-appeal-comment-distribution-2010-05-19';
const momentId = 'akb-2010-election-appeal-roster-and-streaming-conditions';
const responseIds = ['election-appeal-roster-read', 'election-appeal-access-check', 'election-appeal-save-date'];
const sourceId = 'AKB15-S1393';
const claimId = 'AKB15-C1400';
const outDir = 'output/h736';
const backupDir = `${outDir}/prewrite-2026-11-24`;
const read = (path) => fs.readFileSync(path, 'utf8');
const write = (path, text) => fs.writeFileSync(path, text, 'utf8');
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const replaceOnce = (text, before, after, label) => {
  const i = text.indexOf(before);
  if (i < 0 || text.indexOf(before, i + before.length) >= 0) throw new Error(`Expected one exact match for ${label}`);
  return text.slice(0, i) + after + text.slice(i + before.length);
};

const enginePath = 'src/sim/engine.ts';
const lifePath = 'src/sim/akb-life.ts';
const eventRows = JSON.parse(read('data/research/2026-10-25-akb-milestones/events.json'));
const sources = JSON.parse(read('data/research/2026-10-25-akb-milestones/sources.json'));
const claims = JSON.parse(read('data/research/2026-10-25-akb-milestones/claims.json'));
const event = eventRows.find((row) => row.id === eventId);
const source = sources.find((row) => row.id === sourceId);
const claim = claims.find((row) => row.id === claimId);
if (!event || !source || !claim) throw new Error('H736 indexed event/source/claim not found.');
if (!source.url.endsWith('/news/detailpage/5599') || source.retrieval_status?.includes('cache_miss')) throw new Error('H736 official source must be the directly opened notice.');
if (!read(enginePath).includes("ENGINE_VERSION = 'growth-0.85.0'")) throw new Error('Expected active .85 baseline.');
for (const path of ['src/sim/engine-v85.ts', 'src/sim/akb-life-v85.ts', 'src/world/akb-moments-v75.ts']) if (fs.existsSync(path)) throw new Error(`${path} already exists; inspect before retrying.`);
if (read('src/world/akb-moments-v74.ts').includes(momentId) || read(lifePath).includes(momentId)) throw new Error('H736 moment already appears in active baseline.');

fs.mkdirSync(backupDir, { recursive: true });
const backupPaths = [
  'package.json', 'package-lock.json', enginePath, 'src/sim/save.ts', lifePath,
  'src/world/akb-moments-v74.ts', 'config/qa/playable-slice-matrix.json', 'config/qa/history-interaction-matrix.json',
  'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
];
const backup = { id: 'H736-prewrite-backup', date: '2026-11-24', files: [] };
for (const path of backupPaths) {
  const text = read(path);
  const target = `${backupDir}/${path.replaceAll('/', '__')}`;
  write(target, text);
  backup.files.push({ path, backup: target, sha256: sha256(text) });
}
write(`${backupDir}/manifest.json`, `${JSON.stringify(backup, null, 2)}\n`);

// Freeze the exact .85 engine/life before changing the active version.
const life85 = read(lifePath);
write('src/sim/akb-life-v85.ts', life85);
const engine85 = read(enginePath).replace("from './akb-life';", "from './akb-life-v85';");
if (engine85 === read(enginePath)) throw new Error('Could not bind frozen .85 engine to akb-life-v85.');
write('src/sim/engine-v85.ts', engine85);
const freeze = {
  id: 'H736-frozen-growth-0.85', date: '2026-11-24', engine_version: 'growth-0.85.0',
  files: Object.fromEntries(['src/sim/engine-v85.ts', 'src/sim/akb-life-v85.ts'].map((path) => [path, sha256(read(path))])),
  note: 'Frozen before H736 .86 changes; SHA-only freeze. No compile, gameplay, save/load, or replay verification.',
};
write(`${outDir}/frozen-v85-sha256.json`, `${JSON.stringify(freeze, null, 2)}\n`);

const moments = `import {AKB_MOMENTS as V74,KAMIKYOKUTACHI_ALBUM_NO1,KAMIKYOKUTACHI_ALBUM_NO1_MOMENT,SKE_EXCLUSIVE_ANNOUNCEMENT,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT} from './akb-moments-v74';
import type {AkbMoment} from './akb-moments-v12';
export {KAMIKYOKUTACHI_ALBUM_NO1,KAMIKYOKUTACHI_ALBUM_NO1_MOMENT,SKE_EXCLUSIVE_ANNOUNCEMENT,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT};

export const ELECTION_APPEAL_ROSTER_2010='${momentId}';
export const ELECTION_APPEAL_ROSTER_2010_MOMENT:AkbMoment={
  id:ELECTION_APPEAL_ROSTER_2010,
  kind:'report',
  available:'2010-05-19',
  date:'2010-05-19',
  publiclyKnownFrom:'2010-05-19',
  title:'總選舉倒數中的每日名單：五月十九日アピールコメント配信',
  text:'AKB48官方於2010年5月19日列出當日四位「アピールコメント」配信成員：AKB48チームA 松原夏海、頁面原文標作「SKE48チームK 米沢 瑠美」、AKB48チームB 渡辺 麻友、SKE48チームKⅡ 若林 倫香。此處保留官方頁面的隊伍標字，不把它當成已核實的米沢瑠美身份或在籍隊伍，也不補寫影片中的任何對白。',
  sources:['${sourceId}'],
  mode:'news',
  exposureChance:0.14,
  availabilityNote:'2010年5月19日官方頁列出三種登記路徑，稱符合所列路徑者可免費觀看；其中包括月額見放題會員、DMM免費會員及選舉專頁郵件註冊。公告寫明1MB串流、不提供3MB或下載。這只轉述頁面條件，不代表角色已登記、所在地可用、播放器相容、成功播放或取得投票權。0.14是遊戲抽選假設，不是歷史觸及率。官方頁未說明境外可達性。'
};

export const AKB_MOMENTS:AkbMoment[]=[...V74,ELECTION_APPEAL_ROSTER_2010_MOMENT];
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
`;
write('src/world/akb-moments-v75.ts', moments);

// Shift every existing save alias once, then add the frozen .85 route.
let engine = read(enginePath);
let save = read('src/sim/save.ts');
const aliases = [...engine.matchAll(/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g)].map((m) => m[1]);
if (aliases.length !== 72 || aliases[0] !== 'PREVIOUS_ENGINE_VERSION' || aliases.at(-1) !== 'PREVIOUS_SEVENTY_SECOND_ENGINE_VERSION') throw new Error(`Unexpected .85 alias count/order: ${aliases.length}, ${aliases.at(-1)}.`);
const rename = (text, from, to) => text.replace(new RegExp(`\\b${from}\\b`, 'g'), to);
for (const name of aliases) {
  engine = rename(engine, name, `__H736_${name}__`);
  save = rename(save, name, `__H736_${name}__`);
}
const shifted = [...aliases.slice(1), 'PREVIOUS_SEVENTY_THIRD_ENGINE_VERSION'];
for (let i = 0; i < aliases.length; i++) {
  engine = engine.replaceAll(`__H736_${aliases[i]}__`, shifted[i]);
  save = save.replaceAll(`__H736_${aliases[i]}__`, shifted[i]);
}
engine = replaceOnce(engine, "export const ENGINE_VERSION = 'growth-0.85.0';", "export const ENGINE_VERSION = 'growth-0.86.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.85.0';", 'active version bump');
engine = replaceOnce(engine, "import * as v84 from './engine-v84';", "import * as v84 from './engine-v84';\nimport * as v85 from './engine-v85';", '.85 frozen import');
for (const [before, after, label] of [
  ['if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v84.create(config);', 'if(version===PREVIOUS_ENGINE_VERSION)return v85.create(config);if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v84.create(config);', '.85 create dispatch'],
  ['if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v84.resources(s as v84.State);', 'if(s.version===PREVIOUS_ENGINE_VERSION)return v85.resources(s as v85.State);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v84.resources(s as v84.State);', '.85 resources dispatch'],
  ['if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v84.choiceReason(s as v84.State,c as v84.Choice);', 'if(s.version===PREVIOUS_ENGINE_VERSION)return v85.choiceReason(s as v85.State,c as v85.Choice);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v84.choiceReason(s as v84.State,c as v84.Choice);', '.85 choice-reason dispatch'],
  ['if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v84.command(session as v84.Session,input as v84.Command);', 'if(session.state.version===PREVIOUS_ENGINE_VERSION)return v85.command(session as v85.Session,input as v85.Command);if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v84.command(session as v84.Session,input as v84.Command);', '.85 command dispatch'],
]) engine = replaceOnce(engine, before, after, label);
if (!save.includes('ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION')) throw new Error('Cannot find save allowlist insertion point.');
save = save.replace('ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION', 'ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION');
save = replaceOnce(save, 'engine:z.enum([ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION', 'engine:z.enum([ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION', 'save schema allowlist');
save = replaceOnce(save, '${ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}', '${ENGINE_VERSION}、${PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}', 'save version error list');
write(enginePath, engine);
write('src/sim/save.ts', save);

for (const path of ['package.json', 'package-lock.json']) {
  const json = JSON.parse(read(path));
  if (json.version !== '0.85.0') throw new Error(`${path} is not .85.0.`);
  json.version = '0.86.0';
  if (json.packages?.['']) json.packages[''].version = '0.86.0';
  write(path, `${JSON.stringify(json, null, 2)}\n`);
}

let life = read(lifePath);
life = replaceOnce(life, "from '../world/akb-moments-v74';", "from '../world/akb-moments-v75';", 'active moments import');
life = replaceOnce(life,
  "|'kamikyokutachi-chart-read'|'kamikyokutachi-editions-compare'|'kamikyokutachi-save-date'",
  "|'election-appeal-roster-read'|'election-appeal-access-check'|'election-appeal-save-date'|'kamikyokutachi-chart-read'|'kamikyokutachi-editions-compare'|'kamikyokutachi-save-date'",
  'response action union');
life = replaceOnce(life,
  "const KAMIKYOKUTACHI_ID='akb-2010-kamikyokutachi-first-weekly-album-no1';",
  `const KAMIKYOKUTACHI_ID='akb-2010-kamikyokutachi-first-weekly-album-no1';\nconst ELECTION_APPEAL_MOMENT='${momentId}';\nconst ELECTION_APPEAL_RESPONSES=new Set(${JSON.stringify(responseIds)});`,
  'election response constants');
life = replaceOnce(life,
  'const kamikyokutachiLifeCue=(s:State)=>',
  `const electionAppealLifeCue=(s:State)=>{const schedule=age(s)<18?'你可先在放學後讀名單，不必趕在當日嘗試串流':s.workplace?.schedule==='rotating'?'若輪班或休息不固定，可先保存公告，毋須為一段配信改班':'你可按工作、家庭與休息時間決定是否查閱';const place=s.residence.country==='JP'?'你住在日本；公告上的登記方式仍不代表你的帳號或裝置符合條件':'你住在日本以外；官方頁沒有交代境外可達性，這張卡只模擬個人讀到公開公告，不保證當年影片可播放';return schedule+'；'+place+'。不需要付費、投票或觀看影片來證明喜歡。'};\nconst kamikyokutachiLifeCue=(s:State)=>`,
  'life stage and location cue');

const appealChoices = `  const electionAppealChoices=m.id===ELECTION_APPEAL_MOMENT?[
    o('akb-election-appeal-roster-read','讀當日四人名單：把熟悉或陌生的名字記下','花1小時閱讀官方5月19日名單：松原夏海、米沢瑠美、渡辺麻友、若林倫香。米沢的隊伍字樣照頁面保留並標作未解；來源沒有影片逐字稿，這個選項不會替任何人創作台詞。'+electionAppealLifeCue(s),{type:'react',id:m.id,response:'election-appeal-roster-read'},0,1),
    o('akb-election-appeal-access-check','查看當年的配信條件：1MB、串流而非下載','花1小時整理公告列出的登記路徑、1MB串流和不提供下載的限制。頁面稱所列方式可免費觀看，但其中包含月額見放題會員；這不等於每種方式完全沒有成本，也不代表你的登記、網絡或播放成功。'+electionAppealLifeCue(s),{type:'react',id:m.id,response:'election-appeal-access-check'},0,1),
    o('akb-election-appeal-save-date','先存下5月19日公告，有空再回來','花0小時只在個人日記留下公告日期與未解標籤；今日可以先處理課業、輪班、工作、家庭或其他興趣。略過或稍後再讀都不會扣粉絲度。',{type:'react',id:m.id,response:'election-appeal-save-date'},0,0),
  ]:[];
  const kamikyokutachiChoices=m.id===KAMIKYOKUTACHI_ID?`;
life = replaceOnce(life, '  const kamikyokutachiChoices=m.id===KAMIKYOKUTACHI_ID?[', appealChoices, 'event-specific choice insertion');
life = replaceOnce(life, '    ...kamikyokutachiChoices,', '    ...kamikyokutachiChoices,\n    ...electionAppealChoices,', 'choice list inclusion');
life = replaceOnce(life,
  'const newsText=m.text+(m.quote?',
  `const electionAppealReminder=m.id===ELECTION_APPEAL_MOMENT?' 公告列名和串流條件只提供查閱線索，沒有影片對白或成功觀看證據。':'';\n  const newsText=m.text+(m.quote?`,
  'news context insertion');
life = replaceOnce(life,
  "+(kamikyokutachiFollowup?' '+kamikyokutachiFollowup:'')",
  "+(electionAppealReminder?' '+electionAppealReminder:'')+(kamikyokutachiFollowup?' '+kamikyokutachiFollowup:'')",
  'news context branch');
life = replaceOnce(life,
  '||KAMIKYOKUTACHI_RESPONSES.has(e.response)||SKE_EXCLUSIVE_RESPONSES.has(e.response)',
  '||ELECTION_APPEAL_RESPONSES.has(e.response)||KAMIKYOKUTACHI_RESPONSES.has(e.response)||SKE_EXCLUSIVE_RESPONSES.has(e.response)',
  'interest accrual registration');
life = replaceOnce(life,
  '    if(KAMIKYOKUTACHI_RESPONSES.has(e.response)&&e.id===KAMIKYOKUTACHI_ID){',
  `    if(ELECTION_APPEAL_RESPONSES.has(e.response)&&e.id===ELECTION_APPEAL_MOMENT){\n      const detail=e.response==='election-appeal-access-check'?'你核對了頁面列出的登記方式、1MB串流及不提供下載':e.response==='election-appeal-save-date'?'你把2010年5月19日公告日期存入自己的日記':'你閱讀了當日四位配信名單，沒有把頁面標示未解的隊伍資訊自行更正';\n      note(s,detail+'。這是玩家自己的閱讀／保存記憶；官方頁沒有提供影片逐字稿、播放結果、會員投票資格或私人互動。免費觀看的頁面描述與月額會員路徑分開保留，不推定零成本或境外可達。','neutral',['AKB15-C1400 / AKB15-S1393：2010年5月19日AKB48官方配信名單與條件；遊戲中接觸及興趣數值屬虛構玩家分支'],m.sources);return null;\n    }\n    if(KAMIKYOKUTACHI_RESPONSES.has(e.response)&&e.id===KAMIKYOKUTACHI_ID){`,
  'event response handling');
life = replaceOnce(life,
  '  const kamikyokutachiMemoryText=',
  `  const electionAppealMemoryText=ELECTION_APPEAL_RESPONSES.has(echo.response)&&echo.id===ELECTION_APPEAL_MOMENT?(echo.response==='election-appeal-access-check'?'你在'+echo.observed+'核對過2010年官方配信方式：1MB串流、不提供下載；沒有把查閱當作成功觀看。':echo.response==='election-appeal-save-date'?'你在'+echo.observed+'只保存了5月19日公告日期，日後仍可按自己的步調認識當時名單。':'你在'+echo.observed+'讀過5月19日四人配信名單；米沢瑠美的隊伍字樣按原頁保留，關係仍未解。'):null;\n  const kamikyokutachiMemoryText=`,
  'personal memory callback text');
life = replaceOnce(life, 'kamikyokutachiMemoryText??skeExclusiveMemoryText??', 'electionAppealMemoryText??kamikyokutachiMemoryText??skeExclusiveMemoryText??', 'personal memory renderer inclusion');
write(lifePath, life);

const playablePath = 'config/qa/playable-slice-matrix.json';
const playable = JSON.parse(read(playablePath));
if (playable.engine_version !== 'growth-0.85.0' || playable.features.length !== 152) throw new Error('Unexpected playable-matrix baseline.');
playable.engine_version = 'growth-0.86.0';
const acceptance = [
  'Freeze the .85 engine/life before H736 edits and record both hashes.',
  'Activate .86 while preserving the .85 engine and life snapshots.',
  'Add one May 19, 2010 announcement moment using the existing official source only.',
  'Transcribe the four listed names accurately and retain 米沢瑠美 team label exactly as printed and unresolved.',
  'Do not invent video dialogue, reactions, successful playback, ballot eligibility or member relationship.',
  'Represent the stated registration routes, 1MB streaming, no 3MB stream and no download precisely.',
  'Distinguish the page’s free-viewing description from its monthly-membership route and unknown total cost.',
  'Offer free reading, access-condition review, save-date and generic skip choices.',
  'Adapt the player cue to student, rotating-shift, work, family and Japan/overseas context without claiming actual access.',
  'Keep the 0.14 encounter chance explicitly labelled as a simulation parameter, not historical reach.',
  'Let the player encounter the card without earlier AKB memories; store only personal reading/interest.',
  'Do not alter member identity, cohort, membership dates, official event facts or election outcome.',
  'Reuse existing source, claim and group event without adding central research rows.',
  'Keep the central event research_only; the runtime row remains partial mechanism and unverified.',
  'Preserve schema 1, add .85 to the save allowlist, and route .85 sessions through the frozen engine.',
  'Update playable and historical matrices while leaving member-year counts, reserve and unknown denominator unchanged.',
  'Preserve prewrite inputs and report static-only evidence without claiming gameplay or save/replay success.',
];
playable.features.unshift({
  id: 'H736-2010-election-appeal-daily-roster-and-streaming-conditions',
  title: '2010総選挙アピールコメント：每日配信名單、登記路徑與低流量串流條件',
  status: 'runtime_code_wired_unverified',
  scope: 'Turn one official dated four-name distribution roster and its viewing conditions into an optional, free player encounter. Do not claim that the player watched a clip or that the printed 米沢瑠美 team label is correct.',
  acceptance: acceptance.map((criterion, i) => ({ id: `H736-${String.fromCharCode(65 + i)}`, criterion, evidence: 'src/world/akb-moments-v75.ts; src/sim/akb-life.ts; src/sim/engine.ts; src/sim/save.ts', implemented: true, runtime_verified: false })),
  runtime_verified: false,
  evidence: [sourceId, claimId, eventId, momentId, 'src/world/akb-moments-v75.ts', 'src/sim/akb-life.ts', 'src/sim/engine-v85.ts', 'src/sim/akb-life-v85.ts', 'src/sim/engine.ts', 'src/sim/save.ts'],
  verification_note: 'Static review only. No TypeScript, build, tests, browser, gameplay, save/load, old-save import or replay was run.',
});
write(playablePath, `${JSON.stringify(playable, null, 2)}\n`);

const historyPath = 'config/qa/history-interaction-matrix.json';
const history = JSON.parse(read(historyPath));
if (history.runtime !== 'growth-0.85.0' || history.rows.length !== 590 || history.counts.partial_mechanism !== 66) throw new Error('Unexpected history-matrix baseline.');
history.runtime = 'growth-0.86.0';
history.date = '2026-11-24';
history.rows.push({
  id: 'H736',
  subject: '2010年5月19日「AKB48総選挙」アピールコメント配信名單與串流條件：玩家可讀、核對、保存或略過',
  year_range: '2010-05-19',
  claim_ids: [claimId],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '直接重開AKB48官方2010-05-19公告；四人名字與原頁標籤、登記路徑、1MB串流與下載限制可核。米沢瑠美隊伍標字仍按頁面原文保存，不推定正確身份／隊伍。',
  runtime_status: 'partial_mechanism',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.86.0 code-wired; static inspection only',
  acceptance_contract: '重用既有AKB15-S1393/C1400及單一日期團體事件。顯示四名配信名單與官方逐字條件，不展示或捏造影片內容。提供免費閱讀、條件整理、保存日期、延期及略過；只影響虛構玩家時間／興趣／個人記憶。把頁面所稱免費與月額會員路徑分開，不推定零總成本、實際帳號、境外播放、投票權、成員回應或粉絲共識。中央事件維持research_only；無名冊、人年、成員事件或人年credit新增。',
  evidence: [sourceId, claimId, eventId, momentId, 'src/world/akb-moments-v75.ts', 'src/sim/akb-life.ts', 'src/sim/engine-v85.ts', 'src/sim/akb-life-v85.ts', 'src/sim/engine.ts', 'src/sim/save.ts'],
  notes: 'H736 code-wired only. R15 research validator is run separately; neither static check establishes playback, UI, game, save or replay acceptance.',
});
history.counts.rows++;
history.counts.checks++;
history.counts.partial_mechanism++;
history.remaining.runtime_unverified = history.counts.rows;
history.overall_completion_percentage = null;
history.member_year_denominator = null;
write(historyPath, `${JSON.stringify(history, null, 2)}\n`);

const manifest = {
  id: H, date: '2026-11-24', status: 'runtime_code_wired_unverified', runtime_verified: false,
  base_to_addition: {
    baseline: { package: '0.85.0', engine: 'growth-0.85.0', moments: 'v74', members: 'v43', playable_features: 152, history: { rows: 590, checks: 590, partial_mechanism: 66, gap: 522, reference_study_only: 2, runtime_verified: 0 }, known_member_year_rows: 1331, known_lower_bound_meeting_reference_target: 526, remaining_topic_assignment_slots: 1689, candidate_reserve: { families: 18, assignment_leads: 50 } },
    additions: { package: '0.86.0', engine: 'growth-0.86.0', moments: 'v75', members: 'v43', new_runtime_moments: 1, playable_features: 153, history: { rows: 591, checks: 591, partial_mechanism: 67, gap: 522, reference_study_only: 2, runtime_verified: 0 }, sources_added: 0, sources_reused: 1, claims_added: 0, claims_reused: 1, group_events_added: 0, group_events_reused: 1, member_events_added: 0, member_year_rows_added: 0, member_year_topic_credit_added: 0, member_year_rows_after: 1331, known_lower_bound_meeting_reference_target_after: 526, remaining_topic_assignment_slots_after: 1689, candidate_families_compared: 3, candidate_reserve: { families: 18, assignment_leads: 50 } },
  },
  selection: { source_index: 'data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h735.json', selected_event: eventId, candidates: [
    { id: eventId, sources: [sourceId], claims: [claimId], decision: 'selected', rationale: 'One directly opened official date-specific roster provides distinctive online-access conditions; can be played as reading and record-keeping without claiming playback.' },
    { id: 'akb-2010-kamikyokutachi-first-weekly-album-no1', sources: ['AKB15-S1387', 'AKB15-S1388', 'AKB15-S1389'], claims: ['AKB15-C1393', 'AKB15-C1394', 'AKB15-C1395'], decision: 'reserve_as_recently_implemented', rationale: 'H735 already added the 2010 album chart and two catalog editions; duplicate chart/catalog slice would reduce variety.' },
    { id: 'akb-2010-anime-expo-los-angeles-guest-appearance-and-reported-meet-and-greet', sources: ['AKB15-S1452', 'AKB15-S1453', 'AKB15-S1454', 'AKB15-S1455', 'AKB15-S1456'], claims: ['AKB15-C1458', 'AKB15-C1459', 'AKB15-C1460', 'AKB15-C1461', 'AKB15-C1462'], decision: 'reserve_for_later', rationale: 'International travel and attendee-report access need a larger regional eligibility slice.' },
  ] },
  compatibility: { frozen_engine: 'growth-0.85.0', active_engine: 'growth-0.86.0', save_schema: 1, old_version_routes: ['growth-0.85.0', 'growth-0.84.0 and earlier'], static_only: true, save_replay_verified: false },
  criteria: acceptance.map((criterion, i) => ({ id: `H736-${String.fromCharCode(65 + i)}`, criterion, implemented: true, runtime_verified: false })),
  verification: { required_static_audit: 'scripts/audit-h736-static.mjs', prescribed_research_validation: 'node scripts/validate-r15-research.mjs', no_build_or_gameplay: true },
  limits: ['official page does not establish actual player registration or playback', 'overseas page or stream availability unknown', 'no video transcript; no quote attributed to named members', '米沢瑠美 team label is preserved verbatim and unresolved', 'central history event remains research_only', 'member-year denominator remains unknown'],
};
write('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h736.json', `${JSON.stringify(manifest, null, 2)}\n`);

const sourceNote = `\n## H736｜2010-05-19「AKB48総選挙」アピールコメント配信名單\n\n- 直接重開：[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5599)，頁面日期2010-05-19。列名松原夏海、米沢瑠美、渡辺麻友、若林倫香；「SKE48チームK 米沢 瑠美」按原頁保存並標為待核，不作身份或隊伍校正。\n- 公告列月額見放題會員、DMM免費會員、選舉專頁郵件註冊三條路徑，稱依列示方式登記可免費觀看；規格為1MB串流、不提供3MB或下載。總成本、區域可用、帳號／裝置相容及實際播放unknown。\n- 本輪重用source／claim／group event，沒有新增central史料列或成員／人年資料。H736 runtime將讀名單、查看條件及保存日期作成免費玩家選擇，並提供skip；無影片對白、投票資格或實名成員私下回應。\n`;
write('SOURCE_INVENTORY.md', sourceNote + read('SOURCE_INVENTORY.md'));
const researchNote = `\n## H736 — 2010-05-19 appeal-comment distribution roster\n\nOfficial page re-opened directly: https://www.akb48.co.jp/news/detailpage/5599. It lists four names, the page-specific free viewing registration routes, 1MB streaming, and no 3MB stream or download. The page prints “SKE48チームK 米沢 瑠美”; this exact label remains unresolved and is not normalized as a verified affiliation. No transcript or playback evidence was found in this source. Runtime choices record only the fictional player's reading, schedule, and personal memory. The central event remains ` + '`research_only`' + `; member/year data are unchanged.\n`;
write('RESEARCH_REPORT.md', researchNote + read('RESEARCH_REPORT.md'));

function replaceLatestTop(path, heading, body) {
  const old = read(path);
  const divider = old.indexOf('\n---\n');
  const history = divider >= 0 ? old.slice(divider) : '\n';
  write(path, `${heading}\n\n${body.trim()}\n${history}`);
}
replaceLatestTop('README.md', '# 最新版本｜H736 active growth-0.86', `H736新增2010年5月19日官方「アピールコメント」四人名單與1MB串流條件的可略過讀報遭遇。公告原文的米沢瑠美隊伍標記仍未解；未補寫影片台詞，也不記錄玩家已觀看。\n\n玩家可以讀名單、查看登記與串流限制，或只保存日期；學生、輪班者、工作者、家庭與海外地域只改變虛構玩家提示。免費觀看的頁面描述與月額會員路徑分開，不能推成零總成本或境外一定可用。\n\nActive .86／moments v75／members v43／schema 1；凍結.85並保留舊版路由。Playable153；History591/591/67/522/2/0；member-year rows 1,331、已達參考下界526、剩餘候選slot1,689、完整分母unknown。H736靜態驗收未跑前不可宣稱通過；runtime verified 0。\n\n來源與驗收見[H736研究](docs/research/akb-2010-election-appeal-runtime-h736.md)、[QA](docs/qa/h736-report.md)、[來源索引](SOURCE_INVENTORY.md)、[PROGRESS](PROGRESS.md)及[交接](CODEX_HANDOFF.md)。`);
replaceLatestTop('PROGRESS.md', '# H736 最新進度｜2010「アピールコメント」配信名單互動', `## 基線 → 本輪新增 → 實際驗證 → 下一個入口\n\nH735基線：active .85／moments v74／members v43、Playable152、History590/590/66/522/2/0、已知人年1,331、參考下界526、剩餘slot1,689、member-year reserve18/50、完整分母unknown → 比較官方每日名單、H735近期專輯榜及Anime Expo三個既有題材；選一則只有四人名單與串流條件、未有個人台詞的人物接觸新聞 → 重用S1393/C1400及一個group event，新增1個runtime moment、3個免費response，不新增中央史料或人年；凍結.85後升至.86、moments v75、Playable153、History591/591/67/522/2/0 → 靜態audit及R15 validator待執行；未實玩、未編譯、未測存檔/replay → 完成指定驗證並比較下一批不同年段候選。\n\n## 已完成內容\n\n- 直接重開[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5599)，核對日期、四名列名、三種觀看登記路徑及1MB串流規格。\n- 保留原頁「SKE48チームK 米沢 瑠美」字串，不把其隊伍標籤當作已核實身份；來源沒有影片逐字稿。\n- 建立可免費讀名單、整理觀看條件、保存日期及略過的遭遇。0.14為遊戲參數；不表示歷史收視率。\n- Japan／海外、學業／輪班／工作／家庭只用作虛構玩家時間提示；境外可達、裝置、帳號及成功播放仍unknown。\n- 凍結.85引擎與life並保存SHA；schema 1，舊版路由保留。中央event remains research_only；成員及人年計數不變。\n\n## 未完成／缺漏\n\n- 靜態audit、指定R15研究驗證尚未執行。\n- 本功能尚無編譯、UI、遊戲實玩、存檔、舊save或replay證據；runtime verified仍0。\n- 官方頁不證明境外觸及、播放成功、總成本、個別投票資格或影片內容；米沢瑠美隊伍標記未解。\n- 完整成員人年分母unknown；reserve18 families／50 assignment leads不變。\n\n## 下一步\n\n核對H736靜態audit及R15基線差異；之後繼續用既有來源索引挑可直接成為新飯入口、且題型不同的互動。`);
replaceLatestTop('TASKS.md', '# 最新任務狀態 H736', `- [x] 重開官方2010-05-19每日名單；四人名字、登記方式、1MB streaming及無下載限制已核。\n- [x] 比較三個已索引候選，選擇與專輯榜／海外遠征不同型態的官方配信名單事件。\n- [x] 凍結.85 engine/life，升級.86，schema維持1並增加.85舊版dispatcher。\n- [x] 建立v75 moment及3個免費response；不捏造影片台詞／觀看結果，不更正未解的隊伍標記。\n- [x] Playable153、History591/591/67/522/2/0；成員、人年、central source/claim/event rows及credits新增0。\n- [ ] 執行` + '`node scripts/audit-h736-static.mjs`' + `與備份後指定R15 validator；比對H735基線差異。\n- [ ] H736仍未實玩、未編譯、未做browser/save/load/replay；runtime verified 0。`);
replaceLatestTop('CODEX_HANDOFF.md', '# 最新交接 H736｜growth-0.86：每日配信名單與串流條件', `- Active .86／moments v75／members v43／schema1；凍結.85於src/sim/engine-v85.ts、src/sim/akb-life-v85.ts，SHA見output/h736/frozen-v85-sha256.json；寫前備份見output/h736/prewrite-2026-11-24/manifest.json。\n- Moment ${momentId} 重用${sourceId}/${claimId}/${eventId}；官方頁於2010-05-19列松原夏海、米沢瑠美、渡辺麻友、若林倫香與1MB streaming/no-download條件。米沢隊伍標籤照原頁留未解。無逐字稿、播放證據或投票資格。\n- 新增1 moment／3 response；Playable153、History591/591/67/522/2/0；member-year 1,331／526／1,689及reserve18/50不變；完整分母unknown。\n- Static audit與R15 validator待跑；沒有編譯、測試、browser、gameplay、save/load、舊save或replay證據。central event remains research_only。\n- Detail: docs/research/akb-2010-election-appeal-runtime-h736.md、docs/qa/h736-report.md、data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h736.json。\n\n## 下一入口\n\n先完成H736兩種指定靜態驗證與R15對照，再按資料索引挑下一個跨年／跨題材family。`);
replaceLatestTop('DEBUG_HANDOFF.md', '# 最新Debug交接 H736｜growth-0.86', `- .85凍結於src/sim/engine-v85.ts、src/sim/akb-life-v85.ts；SHA見output/h736/frozen-v85-sha256.json。Active .86／moments v75／members v43／schema1。\n- Moment id ${momentId}; response IDs ${responseIds.join(', ')}; source/claim/event reuse ${sourceId}/${claimId}/${eventId}.\n- .85 dispatcher added in create/resources/choiceReason/command, prior aliases preserved. H736 response updates only fictional player interest and memories; no named-member quote, playback claim, money or ballot.\n- Static audit/R15 not yet run at handoff creation. Do not claim game/save/replay verified; no build/tests/browser/gameplay/load/replay run.\n`);

const report = `# H736研究｜2010「アピールコメント」名單與1MB串流條件\n\n## 直接核對\n\nAKB48官方頁面刊於2010年5月19日，列出當日四位總選舉「アピールコメント」配信成員：松原夏海、米沢瑠美、渡辺麻友、若林倫香。原頁把米沢瑠美標作「SKE48チームK」；本專案逐字保存，未能由該頁判斷這個標記是否正確。\n\n頁面稱按指定方法登記者可免費觀看，並列 AKB48 LIVE!! ON DEMAND 月額見放題會員、DMM.com免費會員、選舉頁郵件註冊三條路徑。影片是1MB串流，不提供3MB或下載。月額路徑不能和其他免費登記方式混成完全零成本；來源沒有核實境外可用性、裝置相容、實際播放、個別投票資格或影片逐字內容。\n\n## H736互動邊界\n\n卡片提供讀名單、整理觀看規格、保存日期與略過。它不展示不存在於來源中的名言、不表示角色看過影片或取得投票權，也不修正頁面上的未解隊伍標籤。學齡、輪班、工作、家庭及所在地域僅調整虛構玩家的時間提示。0.14遭遇率屬遊戲抽選假設。\n\n本輪重用${sourceId}、${claimId}及單一group event，無新中央研究列、成員事件、期別名冊、人年或member credit。Central event維持research_only；H736是partial mechanism，未經實玩。\n\n來源：[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5599)。\n`;
fs.mkdirSync('docs/research', { recursive: true });
fs.mkdirSync('docs/qa', { recursive: true });
write('docs/research/akb-2010-election-appeal-runtime-h736.md', report);
write('docs/qa/h736-report.md', `# H736 QA｜2010アピールコメント公告遭遇\n\n## 驗收狀態\n\n- 專項audit：待執行。\n- R15 research validator：待執行；需先保存跑前summary和baseline。\n- TypeScript/build/tests/browser/gameplay/save/load/old-save/replay：本批不執行。\n- runtime_verified：0；H736只能稱code-wired，不能稱playtested。\n\n## 範圍\n\n1. 直接來源為AKB48 2010-05-19官方公告，四人名單及串流條件逐項核對。\n2. 米沢瑠美隊伍標籤只按原頁保留，狀態未解。\n3. 不創作影片對白、觀看結果、投票權或成員私下回應。\n4. 三個選項只影響虛構玩家閱讀、興趣、時間和記憶；付費、略過和稍後再讀均非必要。\n5. 官方頁列出的月額會員路徑與免費會員／郵件註冊分開，不宣稱總成本為零。\n6. 保持schema1與.85舊版路由；完整人年分母unknown。\n7. Central event remains research_only; static audit is not gameplay or save/replay acceptance.\n`);

console.log('H736 code and documentation written; static validation remains pending.');
