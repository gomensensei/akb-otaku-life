import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const validation = readJson('output/r15/research-validation.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const batch = readJson('output/r15-h123-apply-summary.json');
const summary = readJson('output/r15-summary.json');
const checkCount = validation.passed + validation.failed;
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `- History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'with failures'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h123 = `H123（2026-10-27）：研究2013年「恋するフォーチュンクッキー」STAFF Ver.、FAN Ver.及地域／志願者作品。官方公告、影片metadata、佐賀縣新聞稿與ORICON／マイナビ同期報道支持8個來源、5項主張、6個團體事件；STAFF Ver.的365名／35職種、官方所報500萬次播放、FAN Ver.報道的14國89人，以及佐賀縣101萬次播放均保留原來源口徑，不換算為獨立觀眾或粉絲數。猪名川町作品獲官方收錄只是一個案例；佐賀官方索引本次未能直開，已由縣方新聞稿交叉支持。新增0個成員事件、0個新在籍人年；來源沒有可靠個人名場面，故以團體／社群作品共用，不硬造真人回應。學生、海外觀眾、地方居民、輪班職員與社區影片分工為原創遭遇草稿，research-only，可只看、略過、延後、私下練習或停止，未接runtime／存檔／replay。詳見[H123研究稿](docs/research/akb-2013-koi-fortune-cookie-participatory-h123.md)。`;

function editLines(path, edit) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  edit(lines);
  writeFileSync(file, `${lines.join('\n').replace(/\n+$/, '')}\n`, 'utf8');
}
function replacePrefix(lines, prefix, value) {
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  const index = lines.findIndex((line) => prefixes.some((candidate) => line.startsWith(candidate)));
  if (index < 0) throw new Error(`Missing active document line: ${prefixes.join(' or ')}`);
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
  upsertAfter(lines, '- H122（2026-10-27）', '- H123（2026-10-27）', `- ${h123}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H123新增${batch.sources_added}來源／${batch.claims_added}主張／${batch.group_events_added}團體事件，0個別成員事件／人年。`);
  replacePrefix(lines, '- History matrix', `${matrixLine} 已核人年${coverage.counts.known_verified_member_year_records}；完整人年分母unknown。`);
  replacePrefix(lines, '- 研究資料驗收', `- 研究資料驗收 **${validation.passed}/${checkCount}${validation.failed === 0 ? ' PASS' : '，有失敗'}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2013-kfc-participatory-h123.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H123新增8來源／5主張／6團體事件、0成員事件列／人年。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H122（2026-10-27）', '- [x] H123（2026-10-27）', `- [x] ${h123}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} 年度題材參考線仍非強制，未知母數不計完成率。H123只增加團體／社群影片題材，無來源的個人名場面不列待找。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine.slice(2)}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H122（2026-10-27）', '- H123（2026-10-27）', `- ${h123}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime仍固定36名既有成員；完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `${matrixLine} H123為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：H123 `+'`node scripts/apply-akb-2013-kfc-participatory-h123.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator '+validation.passed+'/'+checkCount+(validation.failed===0?' PASS':' 有失敗')+'；非遊戲測試。');
  replacePrefix(lines, ['2. H69–H122已核', '2. H69–H121已核', '2. H69–H112已核'], '2. H69–H123已核劇場／歌曲／活動／媒體及成員題材；H123再補2013年工作人員舞蹈、海外粉絲共同創作、地方行政展示和志願者作品。接續拓展2013下半年及2014史實與不同生活接觸；沒有來源的個人名場面不強行尋找，研究稿不得標為已實裝。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H122（2026-10-27）', '- H123（2026-10-27）', `- ${h123}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime仍固定36名既有成員；完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `${matrixLine} H123研究稿未接runtime，勿視作可玩。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：`+'`node scripts/apply-akb-2013-kfc-participatory-h123.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator '+validation.passed+'/'+checkCount+(validation.failed===0?' PASS':' 有失敗')+'；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack}最新H123「恋するフォーチュンクッキー」STAFF／FAN／地域影片為research-only；新增6團體事件，0個別成員事件／人年，未接runtime或存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為${pack}1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H123涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團與團隊變動及後看路線；H122核對2013年第五回總選官方名單、投票資格、速報／最終名次、公開留言、日產場與Museum；H123補同年STAFF Ver.、FAN Ver.、佐賀縣與猪名川町影片及不同參與方式。播放次數不當獨立觀眾，志願者作品獲官方收錄不保證玩家作品獲選；沒有個人名場面就由團體事件共享。故事未接runtime。研究validator ${validation.passed}/${checkCount}${validation.failed === 0 ? ' PASS' : ' 有失敗'}（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[H123參與式影片研究](docs/research/akb-2013-koi-fortune-cookie-participatory-h123.md)、[H122第五回總選研究](docs/research/akb-2013-fifth-senbatsu-election-h122.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
  replacePrefix(lines, '共用矩陣執行規則：', `共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收${validation.passed}/${checkCount} PASS並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventorySummary = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H123涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團與團隊變動；沒有個人名場面來源時不強行補造。${matrixLine.slice(2)}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
const summaryStart = inventory.indexOf('此索引為R15累積來源及早期AKB48史實研究。');
if (summaryStart < 0) throw new Error('Missing SOURCE_INVENTORY summary');
const summaryEnd = inventory.indexOf('\n', summaryStart);
inventory = inventory.slice(0, summaryStart) + inventorySummary + inventory.slice(summaryEnd);
const h123Heading = '### 2013年「恋するフォーチュンクッキー」STAFF／FAN／地域作品與社群參與（H123；S702–S709／C695–C699）';
const h123Section = `${h123Heading}\n\n- STAFF Ver.於2013-07-19公開；マイナビ同期報道列365名、35職種，官方9月3日稱約1.5個月達500萬次播放並邀個人或群體跳舞。播放次數不是獨立觀眾或粉絲數。\n- FAN Ver.於8月14日登上AKB官方頻道；官方說明提及居美發起者，ORICON報道14國89人參與。無完整名冊，不推粉絲地域分布或成員逐人回應。\n- 佐賀縣Ver.於9月9日公開；縣方新聞稿列9月27日中午101萬次播放、縣廳播放及幕後照片／海報展示。AKB原公告本次直連未能開啟，保留索引限制並交叉引用縣方新聞稿。\n- 10月5日官方公布猪名川町志願者影片獲官方收錄，零預算／十日／手機為該公告描述的單一案例；不保證玩家作品獲選，也不把零預算解讀為零勞動。新增8來源／5主張／6團體事件，0成員事件列／人年；遭遇草稿可只看、略過、延後、私下練習或停止，research-only。詳見[H123研究稿](docs/research/akb-2013-koi-fortune-cookie-participatory-h123.md)。\n\n`;
const existingHeading = '### 2013年「恋するフォーチュンクッキー」STAFF／FAN／地域作品與社群參與（H123；S702–S709／C695–C699）';
const oldStart = inventory.indexOf(existingHeading);
if (oldStart >= 0) {
  const oldEnd = inventory.indexOf('\n### ', oldStart + existingHeading.length);
  if (oldEnd < 0) throw new Error('Missing next section after existing H123 inventory block');
  inventory = inventory.slice(0, oldStart) + inventory.slice(oldEnd + 1);
}
const h122Heading = '### 2013年第五回總選：投票資格、速報／最終名次、公開留言與秋葉原Museum（H122；S690–S701／C684–C694）';
const h122Start = inventory.indexOf(h122Heading);
if (h122Start < 0) throw new Error('Missing H122 source inventory section');
const h122End = inventory.indexOf('\n### ', h122Start + h122Heading.length);
if (h122End < 0) inventory += `\n${h123Section}`;
else inventory = inventory.slice(0, h122End + 1) + `${h123Section}${inventory.slice(h122End + 1)}`;
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.implementation, {
  source_count:sources.length, claim_count:claims.length, early_group_event_research_rows:events.length,
  early_member_event_candidates:coverage.counts.source_member_event_candidate_rows,
  canonical_member_identity_records:coverage.counts.unique_member_identity_records,
  member_years_verified:coverage.counts.known_verified_member_year_records,
  history_matrix_checks:matrix.counts.checks, history_matrix_rows:matrix.rows.length,
  history_matrix_partial:matrix.counts.partial_mechanism, history_matrix_gaps:matrix.counts.gap,
  latest_batch:'H123: 2013 Fortune Cookie staff, fan and regional community videos; research-only',
  latest_batch_sources_added:batch.sources_added, latest_batch_claims_added:batch.claims_added,
  latest_batch_group_events_added:batch.group_events_added, latest_batch_member_topics_added:0,
  latest_batch_member_years_added:0, research_validation_passed:validation.passed,
  research_validation_failed:validation.failed, research_validation_scope:'research data and frozen-file integrity; not runtime or browser playability',
});
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h123-sync-summary.json', { batch:'H123', documents_updated:['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'], matrix_rows:matrix.rows.length, validation_passed:validation.passed, validation_failed:validation.failed, research_only:true });
