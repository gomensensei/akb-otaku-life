import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const summary = readJson('output/r15-summary.json');
const validation = readJson('output/r15/research-validation.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const batch = readJson('output/r15-h121-apply-summary.json');
const checks = validation.passed + validation.failed;
const newYears = 0;
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `- History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checks} ${validation.failed===0?'PASS':'with failures'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h121 = `H121（2026-10-27）：研究2012秋至2013年Request Hour投票季、536首候選曲、11條官方投票路徑、四夜票務與倒數，並追至直播、Team 4歌曲的同期媒體敘事及DVD後看。官方2012-10-14列AKB48、SKE48、NMB48、HKT48、SDN48對象；11月規則頁的曲目摘要漏列HKT48，依官方初始公告及結果頁保留此文字差異。四夜第一位為「走れ！ペンギン」，「UZA」第16；同期映画.com把Team 4解散後的回響與部分粉絲呼籲重聚歸因於報道，並記島崎遥香、島田晴香兩人的個別公開反應，不當作全體投票者意圖。官方YouTube頁面本次無法直開，直播與超過800萬／360萬播放次數分層標示；播放數不是獨立觀眾。另補AKB官方2月8日福岡握手場更新：原16名預告外新增阿部マリア、大場美奈、竹內美宥、中村麻里子、名取稚菜、山內鈴蘭六名與lane安排，仍是2月11日前三日的scheduled-only，不計完場或人年。新增8來源／8主張／8團體事件／8筆具名題材（2項同期公開反應、6項排程候選），新增0已核人年；票價、會員資格、班表與家庭媒體選項只作原創玩家遭遇草稿，未接runtime／存檔／replay。詳見[H121研究稿](docs/research/akb-2013-request-hour-h121.md)。`;

function editLines(path, edit) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  edit(lines);
  writeFileSync(file, `${lines.join('\n').replace(/\n+$/, '')}\n`, 'utf8');
}
function replacePrefix(lines, prefix, value) {
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing active document line: ${prefix}`);
  lines[index] = value;
}
function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) { lines[existing] = value; return; }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error(`Missing insertion anchor: ${anchor}`);
  lines.splice(index + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '- H120（2026-10-27）', '- H121（2026-10-27）', `- ${h121}`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2013-request-hour-h121.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H121新增8來源／8主張／8團體事件／8成員題材，0新增人年，全部research-only。');
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack}年度題材參考線：` + lines.find((line) => line.startsWith('- R15累積pack：'))?.split('年度題材參考線：')[1]);
  replacePrefix(lines, '- History matrix', `${matrixLine} 已核人年${coverage.counts.known_verified_member_year_records}；完整人年分母unknown。`);
  replacePrefix(lines, '- 研究資料驗收', `- 研究資料驗收 **${validation.passed}/${checks}${validation.failed===0?' PASS':'，有失敗'}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H120（2026-10-27）', '- [x] H121（2026-10-27）', `- [x] ${h121}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} 年度題材參考線：未知母數不計完成率。H121加入四夜投票／直播／後看路線，福岡新增六人仍只算預告。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine.slice(2)}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H120（2026-10-27）', '- H121（2026-10-27）', `- ${h121}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime仍固定36名既有成員；完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `${matrixLine} H121為研究資料，未接runtime。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2013-request-hour-h121.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator '+validation.passed+'/'+checks+(validation.failed===0?' PASS':' 有失敗')+'；非遊戲測試。');
  replacePrefix(lines, '2. H69–H120', '2. H69–H121已核早期招募、成員舞台／票務、劇場與電視入口、2012東京ドーム／じゃんけん／組閣、「UZA」握手路線及Request Hour投票季。下一條沿2013–2014拓展實際史實和生活接觸，不把研究候選當可玩；沒有來源的個人名場面不強行尋找。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H120（2026-10-27）', '- H121（2026-10-27）', `- ${h121}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime仍固定36名既有成員；完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `${matrixLine} H121研究稿未接runtime，勿視作可玩。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2013-request-hour-h121.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator '+validation.passed+'/'+checks+(validation.failed===0?' PASS':' 有失敗')+'；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack}最新H121 Request Hour投票、四夜倒數、直播與DVD路線及福岡排程更新為research-only；新增8筆成員題材，0已核人年，未接runtime或存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為${pack}1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H121涵蓋劇場、票務／特典、唱片、投票、媒體與地域接觸、海外和姊妹團、團隊變動與後看路線；H121追蹤2013 Request Hour的投票資格、四晚排名、YouTube直播、Team 4歌曲的個別公開回應及可選DVD，並更正H120福岡場原16人預告後新增六人的scheduled-only名單。官方規則頁對HKT48的曲目描述與初始公告／結果頁有異文，保留來源差異；媒體播放次數不是獨立觀眾；故事均未接runtime。本輪研究validator ${validation.passed}/${checks}${validation.failed===0?' PASS':' 有失敗'}（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[H121 Request Hour研究](docs/research/akb-2013-request-hour-h121.md)、[H120 UZA研究](docs/research/akb-2012-uza-release-and-event-access-h120.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
inventory = inventory.replace('2005–2012早期史實', '2005–2013早期史實');
const summaryStart = inventory.indexOf('此索引為R15累積來源及早期AKB48史實研究。');
if (summaryStart < 0) throw new Error('Missing SOURCE_INVENTORY summary');
const summaryEnd = inventory.indexOf('\n', summaryStart);
const inventorySummary = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H121涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團與團隊變動；個人名場面有來源才收，沒有不強行搜尋。${matrixLine.slice(2)}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventory.slice(0, summaryStart) + inventorySummary + inventory.slice(summaryEnd);
const h121Heading = '### 2012–2013 Request Hour投票季、四夜倒數與福岡場名單更新（H121；S682–S689／C676–C683）';
const h121Section = `${h121Heading}\n\n- 官方10月14日初始公告列五團體曲目範圍及四晚活動；11月28日規則頁稱536首並列11條投票路徑，HKT48在細項文字漏列，與官方初始公告／結果頁並存。
- 官方一般售票頁列4,800日圓指定席、每場最多兩張、申請多時抽選。官方結果列「走れ！ペンギン」第1、「UZA」第16。映画.com同期報道把Team 4回響、部分粉絲呼籲及島崎遥香／島田晴香公開反應分別歸因；不把媒體框架升為全體粉絲動機。
- 官方YouTube五日直播記錄有索引／metadata限制；同期報道所列800萬／360萬為播放次數，不是獨立觀眾。官方DVD提供單夜與整套售後回看選項及歷史價錢，未推玩家購買或觀看。
- 官方2月8日福岡更新在原16人預告外增加阿部マリア、大場美奈、竹內美宥、中村麻里子、名取稚菜、山內鈴蘭六名與lane；仍是活動前三日scheduled-only，不作出席或新增人年。H121共8來源／8主張／8團體事件／8成員題材（2同期公開反應、6排程候選），已核人年增量0；所有玩法是research-only。詳見[H121研究稿](docs/research/akb-2013-request-hour-h121.md)。\n\n`;
if (!inventory.includes(h121Heading)) {
  const anchor = '### 2012–2013「UZA」首演、劇場盤抽選與全國握手路線（H120；S673–S681／C667–C675）';
  const index = inventory.indexOf(anchor);
  if (index < 0) throw new Error('Missing H120 source inventory section');
  inventory = inventory.slice(0, index) + h121Section + inventory.slice(index);
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.implementation, {
  source_count:sources.length, claim_count:claims.length, early_group_event_research_rows:events.length,
  early_member_event_candidates:coverage.counts.source_member_event_candidate_rows,
  canonical_member_identity_records:coverage.counts.unique_member_identity_records,
  source_discovered_member_candidates:coverage.counts.source_discovered_candidate_names,
  member_years_verified:coverage.counts.known_verified_member_year_records,
  history_matrix_checks:matrix.counts.checks, history_matrix_rows:matrix.rows.length,
  history_matrix_partial:matrix.counts.partial_mechanism, history_matrix_gaps:matrix.counts.gap, history_matrix_gap:matrix.counts.gap,
  latest_batch:'H121: Request Hour 2013 voting routes, 536-song list, four-night results, Team 4 media framing, official live stream, delayed DVD and the UZA Fukuoka scheduled-roster update; research-only',
  latest_batch_sources_added:batch.sources_added, latest_batch_claims_added:batch.claims_added,
  latest_batch_group_events_added:batch.group_events_added, latest_batch_member_event_rows_added:batch.member_topic_rows_added,
  latest_batch_new_member_years:newYears,
  research_validation_passed:validation.passed, research_validation_failed:validation.failed,
  research_validation:`${validation.passed}/${checks} ${validation.failed===0?'PASS':'WITH FAILURES'}; research only, not game or browser validation`,
});
Object.assign(summary.member_year_coverage, {
  latest_batch:'H121: two contemporaneous public member-response topics and six scheduled-only Fukuoka roster additions; no new unique member-year records; denominator remains unknown',
  latest_batch_sources_added:batch.sources_added, latest_batch_claims_added:batch.claims_added,
  latest_batch_group_events_added:batch.group_events_added, latest_batch_member_event_rows:batch.member_topic_rows_added,
  latest_batch_new_member_years:newYears, latest_batch_new_member_year_names:[],
});
summary.latest_batch_member_event_rows = batch.member_topic_rows_added;
summary.latest_batch_new_member_years = newYears;
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ latest_batch:'H121', validator:`${validation.passed}/${checks}`, new_member_years:newYears, counts:{sources:sources.length,claims:claims.length,group_events:events.length,member_events:coverage.counts.source_member_event_candidate_rows,verified_member_years:coverage.counts.known_verified_member_year_records,matrix_rows:matrix.rows.length,matrix_checks:matrix.counts.checks,matrix_gaps:matrix.counts.gap} }));
