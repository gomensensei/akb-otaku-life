import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const packDir = 'data/research/2026-10-25-akb-milestones';
const sources = read(packDir + '/sources.json');
const claims = read(packDir + '/claims.json');
const events = read(packDir + '/events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const summary = read('output/r15-summary.json');
const batch = read('output/r15-h130-apply-summary.json');
const checks = validation.passed + validation.failed;
const h130 = `H130（2026-10-27）：補上2008-08-23日比谷野外夏祭り的雨中演出、晚間舞台與DVD後看。官方前一日／翌日Blog支援69名的演出計畫及活動完成、雨天；同期座位視角報告另列69名AKB48出演者與最後全員曲，但不是官方final cast。將69人各記一項共享團體題材；佐伯美香期別未知，保留空值。官方DVD目錄列2008-11-22發售，說明句誤寫2009-08-23，已保留日期異文。新增4來源／5主張／2團體事件／69共享題材；0新已核人年。票務轉讓是單一觀眾經歷，雨天不推演疾病／取消／交通中斷；DVD購買／觀看及其他玩家分支均research-only，未改runtime／存檔／replay。詳見[H130研究稿](docs/research/akb-2008-hibiya-summer-live-h130.md)。`;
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
  if (index < 0) throw new Error('Missing H130 insertion anchor: ' + anchor);
  lines.splice(index + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '- H129（2026-10-27）', '- H130（2026-10-27）', '- ' + h130);
  replacePrefix(lines, '- R15累積pack：', '- R15累積pack：' + pack + ' H130新增4來源／5主張／2團體事件／69共享題材，新增0人年。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H130為研究內容，未接runtime。');
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2008-hibiya-summer-live-h130.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H130新增4來源／5主張／2事件／69共享題材、0新增人年。');
  replacePrefix(lines, '- [ ] 沿2008–2010', '- [ ] 沿2008–2010繼續查有完成證據的演出、地域媒體與成員團體工作；新事件分開記公告、完成、回顧與玩家可及性，沒有可靠個人名場面就共享來源支持的團體題材或留空。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H129（2026-10-27）', '- [x] H130（2026-10-27）', '- [x] ' + h130);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' H130新增4來源／5主張／2團體事件／69共享題材，新增0人年；完整分母unknown。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H129（2026-10-27）', '- H130（2026-10-27）', '- ' + h130);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime沿用0.11凍結的36筆成員；H130只新增研究資料，不改runtime／存檔／replay。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H130為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2008-hibiya-summer-live-h130.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。未跑runtime/build/game/browser測試。');
  replacePrefix(lines, '2. H69–H129', '2. H69–H130已核劇場、單曲／選拔、團體演出、媒體、地域接觸、票務與後看題材；H130補日比谷野外夏祭り、來源歸因的69人觀眾名單及官方DVD後續入口。官方DVD頁內活動日期有誤，佐伯美香期別仍未知；票務、玩家到場及DVD可及性不推定。下一步沿2008–2010找其他完成活動與有來源的共享成員工作。研究稿不得標成已實裝。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H129（2026-10-27）', '- H130（2026-10-27）', '- ' + h130);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime沿用0.11凍結的36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H130為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2008-hibiya-summer-live-h130.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`；研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。沒有跑runtime/build/game/browser測試。');
  replacePrefix(lines, '- 下一步：沿2008–2010', '- 下一步：沿2008–2010查其他完成演出及地域／媒體接觸；H130的69人名單是同期觀眾席視角，非官方final cast；一個人的轉讓票不代表售票規則；官方DVD目錄2009日期為頁面異文；佐伯美香期別及玩家活動資格維持unknown。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + 'H130新增4來源／5主張／2團體事件及69筆共享成員題材，0新增人年；官方DVD頁有演出日期異文、成員名單為同期觀眾席視角，研究未接runtime／存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為' + pack + 'H128–H130補名古屋地域接觸、《ネ申テレビ》宣傳行腳及日比谷野外夏祭り；H130的69名只共享同一項來源歸因的出場題材，新增0人年。官方DVD目錄發售日列2008-11-22、說明文字卻誤寫2009-08-23；票務轉讓是單一觀眾經歷。1–22期、1.5期、Team 8及選秀仍使用統一成員／年度資料表。研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' FAIL') + '（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H130日比谷夏祭り研究](docs/research/akb-2008-hibiya-summer-live-h130.md)、[H129ネ申テレビ研究](docs/research/akb-2008-nemousu-national-cable-tour-h129.md)、[H128名古屋研究](docs/research/akb-2008-nagoya-sunshine-access-h128.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const lines = inventory.split(/\r?\n/);
const current = lines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
lines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H130涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳與戶外演出回看。H128–H130皆為research-only；來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = lines.join('\n');
const heading = '### 2008年日比谷野外夏祭り、雨天演出與DVD後看（H130；S748–S751／C739–C743）';
const section = `${heading}\n\n- AKB48官方Blog預告2008-08-23演出，列Team A 18、Team K 16、Team B 17及研究生18、合計69名為計畫人數，並預告SKE48公開介紹。翌日官方後記確認活動已在雨中舉行，並明言有部分人未能到場；沒有最終觀眾數或完整官方cast。\n- 同日觀演者列出其從座位能確認的69名AKB48出演者與最後全員歌曲。這只支持69筆同一場共享團體題材，不是每位成員獨立名場面。佐伯美香期別不明，保留unknown。另一名觀眾的4,800円／4,500円轉讓票只算個人經驗。\n- AKB48官方DVD目錄列2008-11-22發售，但同頁把演出寫成2009-08-23；與同期及翌日2008紀錄衝突，保留為頁面異文。DVD觀看／購買、入場途徑、班表、地域和玩家記憶均未實玩。新增4來源／5主張／2事件／69共享題材，0新增人年。詳見[H130研究稿](docs/research/akb-2008-hibiya-summer-live-h130.md)。\n\n`;
if (!inventory.includes(heading)) {
  const anchor = '### 2008年《ネ申テレビ》兩夜三日全國有線電視宣傳行腳（H129；S746–S747／C736–C738）';
  const index = inventory.indexOf(anchor);
  if (index < 0) throw new Error('Missing H129 SOURCE_INVENTORY anchor');
  const next = inventory.indexOf('\n### ', index + anchor.length);
  inventory = next < 0 ? `${inventory}\n${section}` : `${inventory.slice(0, next + 1)}${section}${inventory.slice(next + 1)}`;
} else {
  const index = inventory.indexOf(heading);
  const next = inventory.indexOf('\n### ', index + heading.length);
  inventory = next < 0 ? `${inventory.slice(0, index)}${section}` : `${inventory.slice(0, index)}${section}${inventory.slice(next + 1)}`;
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H130: 2008 Hibiya outdoor summer live with official rainy next-day confirmation, 69 source-attributed shared member topics, and optional 2008-11-22 official DVD; four sources, five claims, two group events, zero new verified member-years; research-only',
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
  history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H130: completed 2008 Hibiya outdoor event under rain, reported 69-member shared roster, linked SKE48 introduction and later official DVD; research-only',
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
writeJson('output/r15-h130-sync-summary.json', {
  batch: 'H130',
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'docs/research/akb-2008-hibiya-summer-live-h130.md', 'output/r15-summary.json'],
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
console.log(JSON.stringify({ batch: 'H130', validator: `${validation.passed}/${checks}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
