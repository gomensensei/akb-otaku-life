import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const packDir = 'data/research/2026-10-25-akb-milestones';
const sources = read(packDir + '/sources.json');
const claims = read(packDir + '/claims.json');
const events = read(packDir + '/events.json');
const memberEvents = read(packDir + '/member-events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const summary = read('output/r15-summary.json');
const batch = read('output/r15-h129-apply-summary.json');
const checks = validation.passed + validation.failed;
const h129 = `H129（2026-10-27）：補上2008年《ネ申テレビ》宣傳行腳的完成路線。同期報道稱浦野一美、大島麻衣、佐藤由加理、野呂佳代已於8月前完成兩夜三日行程，走訪札幌、仙台、大阪、名古屋、広島、福岡、東京七城九個有線電視台；ファミリー劇場現行目錄列前後篇與同一四名參加者。精確行程日、逐站成員分配、本地頻道覆蓋及公布的兩個CS播放時段實際播出皆未核。新增2來源／3主張／1團體事件／4項共享成員題材；0新人年。地域、CS收視、工作時間和延後得知只是待實裝分支；research-only，未改runtime／存檔／replay。詳見[H129研究稿](docs/research/akb-2008-nemousu-national-cable-tour-h129.md)。`;
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
function editLines(path, callback) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  callback(lines);
  writeFileSync(file, lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
}
function replacePrefix(lines, prefix, value) {
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error('Missing document prefix: ' + prefix);
  lines[index] = value;
}
function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) { lines[existing] = value; return; }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error('Missing H129 insertion anchor: ' + anchor);
  lines.splice(index + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '- H128（2026-10-27）', '- H129（2026-10-27）', '- ' + h129);
  replacePrefix(lines, '- R15累積pack：', '- R15累積pack：' + pack + ' H129新增2來源／3主張／1團體事件／4項共享題材，新增0人年。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H129為研究內容，未接runtime。');
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2008-nemousu-national-cable-tour-h129.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H129新增2來源／3主張／1事件／4共享題材、0新人年。');
  replacePrefix(lines, '- [ ] 沿2008–2010', '- [ ] 沿2008–2010繼續補有完成證據的區域活動、媒體和成員團體工作；逐事件保留地區可及、行程日期及發文知悉時間的精度，缺乏個人名場面時允許共享有來源團體題材或留空。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H128（2026-10-27）', '- [x] H129（2026-10-27）', '- [x] ' + h129);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' H129新增2來源／3主張／1團體事件／4共享題材，新增0人年；完整分母unknown。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H128（2026-10-27）', '- H129（2026-10-27）', '- ' + h129);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime沿用0.11凍結的36筆成員；H129只新增研究資料，不改runtime／存檔／replay。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H129故事research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2008-nemousu-national-cable-tour-h129.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。沒有跑runtime/build/game/browser測試。');
  replacePrefix(lines, '2. H69–H128', '2. H69–H129已核劇場、歌曲／選拔、活動／媒體、地域接觸與後看題材；H129補《ネ申テレビ》四名具名參加者的兩夜三日、七城九台團體行程及CS播出限制。精確行程日、個別站點、本地服務覆蓋及節目實播仍未知。下一步沿2008–2010查其他完成事件與來源支持成員內容；個人素材不足就共享有來源團體題材或保留空白。研究稿不得標成已實裝。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H128（2026-10-27）', '- H129（2026-10-27）', '- ' + h129);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime沿用0.11凍結的36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H129為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2008-nemousu-national-cable-tour-h129.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`；研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。沒有跑runtime/build/game/browser測試。');
  replacePrefix(lines, '- 下一步：沿2008–2010', '- 下一步：沿2008–2010查其他完成事件及地域／媒體接觸；H129只支持月級的整體行程，保留逐站日期、個別位置、本地有線服務和兩次CS播出完成狀態未知，不推個人到場或收看。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + 'H129新增2來源／3主張／1團體事件及4筆共享成員題材，0新增人年；完成行程為月級團體資料，無逐站分配或本地頻道覆蓋證據，未接runtime／存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為' + pack + 'H128與H129分別保存名古屋區域公告／票務路徑及《ネ申テレビ》全國有線台宣傳行腳；H129四位具名成員共享一項團體題材，新增0人年，CS播出時段仍是公告而非實播證據。研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' FAIL') + '（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H129研究稿](docs/research/akb-2008-nemousu-national-cable-tour-h129.md)、[H128名古屋研究稿](docs/research/akb-2008-nagoya-sunshine-access-h128.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const lines = inventory.split(/\r?\n/);
const current = lines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
lines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H129涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團及《ネ申テレビ》有線電視宣傳。H128為名古屋區域公告與條件式票務研究；H129為四名成員共享的月級完成行程題材，兩者均未接runtime。個人來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = lines.join('\n');
const h129Heading = '### 2008年《ネ申テレビ》兩夜三日全國有線電視宣傳行腳（H129；S746–S747／C736–C738）';
const h129Section = `${h129Heading}\n\n- livedoor於2008-08-27報道浦野一美、大島麻衣、佐藤由加理、野呂佳代已完成兩夜三日行程，走訪札幌、仙台、大阪、名古屋、広島、福岡、東京七城及九個有線電視台。沒有逐站成員分配、台名或公開觀眾資料，日期只記2008年8月。\n- 同期報道稱前後篇預定8月31日及9月7日1:00–1:30於CSファミリー劇場播放；ファミリー劇場現行目錄確認Vol.6／7與四名參加者，但沒有歷史逐集播出日誌。保留預定／實播差別，亦不可將CS播放與地方有線台宣傳混為同一媒體路線。\n- 四名成員各共用一個2008團體工作題材，新增0人年。地方收視服務、角色接觸、生活班表和延後回看分支只在研究稿提出，未接玩法。詳見[H129研究稿](docs/research/akb-2008-nemousu-national-cable-tour-h129.md)。\n\n`;
if (!inventory.includes(h129Heading)) {
  const h128Heading = '### 2008年名古屋・栄區域進出、兩次AKB48公演與SKE48前導（H128；S743–S745／C729–C735）';
  const index = inventory.indexOf(h128Heading);
  if (index < 0) throw new Error('Missing H128 SOURCE_INVENTORY anchor');
  const next = inventory.indexOf('\n### ', index + h128Heading.length);
  inventory = next < 0 ? `${inventory}\n${h129Section}` : `${inventory.slice(0, next + 1)}${h129Section}${inventory.slice(next + 1)}`;
} else {
  const index = inventory.indexOf(h129Heading);
  const next = inventory.indexOf('\n### ', index + h129Heading.length);
  inventory = next < 0 ? `${inventory.slice(0, index)}${h129Section}` : `${inventory.slice(0, index)}${h129Section}${inventory.slice(next + 1)}`;
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H129: 2008 completed Nemousu TV regional cable promotion route; two sources, three claims, one group event, four shared member topics, zero new member-years; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows: batch.member_topics_added,
  latest_batch_completed_member_topics: batch.member_topics_added,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
  target_is_mandatory: false,
  requires_forced_follow_up: false,
  independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: sources.length,
  claim_count: claims.length,
  early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gaps: matrix.counts.gap,
  latest_batch: 'H129: completed August 2008 Nemousu TV two-night, three-day, seven-city cable-station promotion route; separate announced CS broadcast times; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows_added: batch.member_topics_added,
  latest_batch_completed_member_topics: batch.member_topics_added,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation: `${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : 'FAIL'}; research only, not game or browser validation`,
});
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.rows.length;
summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation = `${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : 'FAIL'}`;
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h129-sync-summary.json', {
  batch: 'H129',
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'docs/research/akb-2008-nemousu-national-cable-tour-h129.md', 'output/r15-summary.json'],
  sources_added: batch.sources_added,
  claims_added: batch.claims_added,
  group_events_added: batch.group_events_added,
  shared_member_topics_added: batch.member_topics_added,
  new_unique_member_years: 0,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  matrix_rows: matrix.rows.length,
  validation_passed: validation.passed,
  validation_failed: validation.failed,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H129', validator: `${validation.passed}/${checks}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
