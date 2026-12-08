import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const packDir = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${packDir}/sources.json`);
const claims = read(`${packDir}/claims.json`);
const events = read(`${packDir}/events.json`);
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const summary = read('output/r15-summary.json');
const batch = read('output/r15-h132-apply-summary.json');
const checks = validation.passed + validation.failed;
const h132 = `H132（2026-10-27）：整理2009年「チーム対抗大運動会 ～絆よ 永遠に～」的持票粉絲參加路線、完成活動報道及DVD後看。官方Blog招募持票人於10月10日10–11時到場，穿運動服參加當日公布的簡單運動及運氣試選；官方稱絆隊16人編成，但未說明是否每隊各一組，報名多時可能加抽選，中選率、申請數與最終名單未知。スポニチ報道Team K勝出、約4,500觀眾及簽名T-shirt；人數及贈品只按該報歸因。《週刊AKB》兩週播放當時未定日期。官方DVD通知列網上／手機及劇場銷售窗口與13,800／15,800円規格，僅作可選後看。新增3來源／3主張／3團體事件／0成員候選／0人年；玩家班表、交通、家庭、參加／旁觀／落選／錯過／後看均為research-only。詳見[H132研究稿](docs/research/akb-2009-kizunatai-sports-festival-h132.md)。`;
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
  if (index < 0) throw new Error(`Missing document prefix: ${prefix}`);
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
  upsertAfter(lines, '- H131（2026-10-27）', '- H132（2026-10-27）', '- ' + h132);
  replacePrefix(lines, '- R15累積pack：', '- R15累積pack：' + pack + ' H132新增3來源／3主張／3團體事件；0成員候選、0人年。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H132為research-only。');
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2009-kizunatai-sports-festival-h132.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H132新增3來源／3主張／3團體事件，0成員候選／人年。');
  replacePrefix(lines, '- [ ] 延伸2008–2010', '- [ ] 延伸2008–2010劇場、唱片／選拔、綜藝與地域接觸研究；分開公告、完成、媒體回顧與玩家接觸，不把來源估算、單一觀眾經驗或預定播送寫成普遍結果；有來源的團體工作可共享，沒有個人亮點不強行補找。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H131（2026-10-27）', '- [x] H132（2026-10-27）', '- [x] ' + h132);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' H132新增3來源／3主張／3團體事件，0成員候選／人年；完整分母unknown。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H131（2026-10-27）', '- H132（2026-10-27）', '- ' + h132);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime沿用0.11凍結的36筆成員；H132只新增研究資料，不改runtime／存檔／replay。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H132為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2009-kizunatai-sports-festival-h132.mjs`及`node scripts/validate-r15-research.mjs`；研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。未跑runtime/build/game/browser測試。');
  replacePrefix(lines, '2. H69–H131', '2. H69–H132已核劇場、單曲／選拔、團體演出、媒體、地域接觸、票務與後看題材；H132補持票粉絲絆隊的早到、試選、現場限制、同期活動結果及可選DVD回看。抽選結果、個人參與、節目播出日仍未知。下一步沿2008–2010查其他有完成證據的活動；團體事件可共享，沒有個人亮點不強行補找。研究稿不得標成已實裝。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H131（2026-10-27）', '- H132（2026-10-27）', '- ' + h132);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime沿用0.11凍結的36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H132為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2009-kizunatai-sports-festival-h132.mjs`及`node scripts/validate-r15-research.mjs`；研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。沒有跑runtime/build/game/browser測試。');
  replacePrefix(lines, '- 下一步：沿2008–2010', '- 下一步：沿2008–2010找其他有完成證據的劇場、媒體、地方及互動活動；H132不得把約4,500名寫成官方核數、把《週刊AKB》預告寫成已播，或自行推定絆隊名額／玩家參與。保留未核申請數、選拔結果、節目日期及個人可及性。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + 'H132新增3來源／3主張／3團體事件；0新增成員候選／人年。絆隊招募、同期報道與DVD後看分開，研究未接runtime／存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為' + pack + 'H132補2009年團隊大運動會的持票粉絲參加門檻、同期結果報道及可選DVD後看。選拔率、最終名單與節目播出日期未知。1–22期、1.5期、Team 8及選秀仍使用統一成員／年度資料表。研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' FAIL') + '（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H132運動會研究](docs/research/akb-2009-kizunatai-sports-festival-h132.md)、[H131武道館研究](docs/research/akb-2009-budokan-extra-matinee-and-delayed-access-h131.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const lines = inventory.split(/\r?\n/);
const current = lines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
lines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H132涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場及粉絲絆隊參與。H128–H132皆為research-only；來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片.`;
inventory = lines.join('\n');
const heading = '### 2009年持票粉絲「絆隊」、團隊大運動會與DVD後看（H132；S759–S761／C751–C753）';
const section = `${heading}\n\n- 官方AKB Blog招募持票粉絲於2009年10月10日10–11時到幕張イベントホール東入口報到，穿運動服參加當日公布的簡單運動／運氣試選；公告稱絆隊16人編成，但未說明是否每隊各一組，報名多時可能增加抽選。申請數、抽選實施、選拔率與最終名單未知；公告不支持自行加入年齡、健康或無障礙限制。\n- スポニチ於10月11日報道完成的運動會，稱Team K勝出、約4,500名粉絲及購票者獲簽名T-shirt；估算與贈品均只歸因該報。當時《週刊AKB》兩週播出尚未公布日期。官方12月25日商品通知列網上／手機銷售及翌日劇場販售安排、13,800円 DVD單品與15,800円特別版，僅證明公告規格與銷售窗口。\n- 新增3來源／3主張／3團體事件，0成員候選／人年。研究稿research-only；詳見[H132研究稿](docs/research/akb-2009-kizunatai-sports-festival-h132.md)。\n\n`;
if (!inventory.includes(heading)) {
  const anchor = '### 2009年日本武道館完售後追加午場、媒體及DVD後看（H131；S752–S758／C744–C750）';
  const index = inventory.indexOf(anchor);
  if (index < 0) throw new Error('Missing H131 SOURCE_INVENTORY anchor');
  inventory = `${inventory.slice(0, index)}${section}${inventory.slice(index)}`;
} else {
  const index = inventory.indexOf(heading);
  const next = inventory.indexOf('\n### ', index + heading.length);
  inventory = next < 0 ? `${inventory.slice(0, index)}${section}` : `${inventory.slice(0, index)}${section}${inventory.slice(next + 1)}`;
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H132: 2009 AKB48 team sports festival Kizunatai ticketed fan tryout, attributed contemporary event result, undated planned Weekly AKB broadcast and official optional DVD sales; three sources, claims and group events, zero member candidates and member-years; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows: 0,
  latest_batch_member_event_rows_promoted: 0,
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
  latest_batch: 'H132: 2009 Kizunatai ticketed tryout and stay-on-floor conditions, attributed sports festival report and optional DVD access; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_rows_promoted: 0,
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
writeJson('output/r15-h132-sync-summary.json', {
  batch: 'H132',
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'],
  sources_added: batch.sources_added,
  claims_added: batch.claims_added,
  group_events_added: batch.group_events_added,
  member_candidates_added: 0,
  counted_member_events_added: 0,
  new_unique_member_years: 0,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  full_denominator: null,
  matrix_rows: matrix.rows.length,
  matrix_checks: matrix.counts.checks,
  matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed,
  validation_failed: validation.failed,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H132', validator: `${validation.passed}/${checks}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
