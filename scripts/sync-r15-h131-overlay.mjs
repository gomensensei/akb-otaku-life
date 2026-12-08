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
const batch = read('output/r15-h131-apply-summary.json');
const checks = validation.passed + validation.failed;
const h131 = `H131（2026-10-27）：整理2009年日本武道館加場及後續回看鏈。官方原定Blog列8月22／23日兩日；音樂ナタリー同期索引報道原場完售後追加8月23日12:00場，但直連本輪HTTP 403。スポニチ報道首日約1萬人及74名參與者，屬該報估算；一篇午場日記只證作者持有Mobile Fan Club票及其所見。WOWOW公告預定10月31日20:00播送23日某場內容，未對應午／晚場；官方目錄列11月1日完整四碟DVD。高井つき奈日期在ORICON與官方行程衝突，並保留為SKE48事件；佐伯美香日期限定候選因身份／期別未解而不計人年。新增7來源／7主張／7團體事件／1未計候選，0新已核人年。不同班表、預算、地點、錯過和延後接觸只作research-only遭遇草稿，沒有接入runtime、存檔或舊版replay。詳見[H131研究稿](docs/research/akb-2009-budokan-extra-matinee-and-delayed-access-h131.md)。`;
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;

function editLines(path, callback) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  callback(lines);
  writeFileSync(file, lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
}
function replacePrefix(lines, prefix, value) {
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  const index = lines.findIndex((line) => prefixes.some((candidate) => line.startsWith(candidate)));
  if (index < 0) throw new Error(`Missing document prefix: ${prefixes.join(' or ')}`);
  lines[index] = value;
}
function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) { lines[existing] = value; return; }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error(`Missing H131 insertion anchor: ${anchor}`);
  lines.splice(index + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '- H130（2026-10-27）', '- H131（2026-10-27）', '- ' + h131);
  replacePrefix(lines, '- R15累積pack：', '- R15累積pack：' + pack + ' H131新增7來源／7主張／7團體事件／1未計成員候選；新增0人年。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H131為研究內容，未接runtime。');
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2009-budokan-demand-media-h131.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H131新增7來源／7主張／7團體事件／1未計候選、0新增人年。');
  replacePrefix(lines, ['- [ ] 沿2008–2010', '- [ ] 延伸2008–2010'], '- [ ] 延伸2008–2010劇場、唱片／選拔、綜藝與地域接觸研究；分開公告、完成、媒體回顧與玩家接觸，不把來源估算、單一觀眾經驗或預定播送寫成普遍結果；有來源的團體工作可共享，沒有個人亮點不強行補找。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H130（2026-10-27）', '- [x] H131（2026-10-27）', '- [x] ' + h131);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' H131新增7來源／7主張／7團體事件／1未計候選，新增0人年；完整分母unknown。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H130（2026-10-27）', '- H131（2026-10-27）', '- ' + h131);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime沿用0.11凍結的36筆成員；H131只新增研究資料，不改runtime／存檔／replay。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H131為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2009-budokan-demand-media-h131.mjs`、`node scripts/validate-r15-research.mjs`；研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。未跑runtime/build/game/browser測試。');
  replacePrefix(lines, ['2. H69–H130', '2. H69–H112'], '2. H69–H131已核劇場、單曲／選拔、團體演出、媒體、地域接觸、票務與後看題材；H131補武道館三場時序、加場公告、WOWOW排播與DVD後看。首日報道數字和午場個人票務經驗保留歸因；高井つき奈日期衝突未解，佐伯美香候選不計人年。下一步沿2008–2010查其他可證活動與有來源的團體工作。研究稿不得標成已實裝。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H130（2026-10-27）', '- H131（2026-10-27）', '- ' + h131);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime沿用0.11凍結的36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H131為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2009-budokan-demand-media-h131.mjs`及`node scripts/validate-r15-research.mjs`；研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。沒有跑runtime/build/game/browser測試。');
  replacePrefix(lines, '- 下一步：沿2008–2010', '- 下一步：沿2008–2010找其他有完成證據的演出、媒體與地域接觸；H131不能把WOWOW排播寫成實際收看，把報道人數寫成官方cast，或將個人Mobile Fan Club票據泛化。保留高井つき奈日期衝突與佐伯美香身份未解。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + 'H131新增7來源／7主張／7團體事件，另有1條佐伯美香未計人年候選；新增0人年。加場、現場、電視排播與DVD後看分開，研究未接runtime／存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為' + pack + 'H131補2009年日本武道館完售後加場與媒體後看；首日估算、單一午場票務經驗及高井つき奈日期異文均保留來源歸因，WOWOW播送為預定狀態。1–22期、1.5期、Team 8及選秀仍使用統一成員／年度資料表。研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' FAIL') + '（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H131武道館研究](docs/research/akb-2009-budokan-extra-matinee-and-delayed-access-h131.md)、[H130日比谷夏祭り研究](docs/research/akb-2008-hibiya-summer-live-h130.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const lines = inventory.split(/\r?\n/);
const current = lines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
lines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H131涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出及武道館三場與後看。H128–H131皆為research-only；來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = lines.join('\n');
const heading = '### 2009年日本武道館完售後追加午場、媒體及DVD後看（H131；S752–S758／C744–C750）';
const section = `${heading}\n\n- 官方AKB Blog原定表只列8月22、23日兩天。音樂ナタリー搜尋索引於7月15日報道原場門票售罄並追加8月23日12:00場；直連本輪HTTP 403，保留索引來源等級。\n- スポニチ於8月22日報道首日約1萬人及74名參與者；數字只歸因該報，不作官方final cast／審計入場數。8月23日午間日記只代表一名作者的Mobile Fan Club票務經歷。WOWOW 8月31日排定10月31日20:00播送23日某場，未能對應日間或夜間；AKB官方目錄列11月1日完整四碟DVD，商品可及性與玩家購買未知。\n- ORICON同文稱高井つき奈於8月26日武道館畢業，與官方8月22／23日原定行程相衝突，並不把該句當作AKB活動或精確離隊日；高井仍屬SKE48脈絡。佐伯美香只有一筆來源候選，因既有身份／期別衝突不計人年。新增7來源／7主張／7團體事件／1未計候選，0新已核人年。研究稿research-only；詳見[H131研究稿](docs/research/akb-2009-budokan-extra-matinee-and-delayed-access-h131.md)。\n\n`;
if (!inventory.includes(heading)) {
  const anchor = '### 2008年日比谷野外夏祭り、雨天演出與DVD後看（H130；S748–S751／C739–C743）';
  const index = inventory.indexOf(anchor);
  if (index < 0) throw new Error('Missing H130 SOURCE_INVENTORY anchor');
  inventory = `${inventory.slice(0, index)}${section}${inventory.slice(index)}`;
} else {
  const index = inventory.indexOf(heading);
  const next = inventory.indexOf('\n### ', index + heading.length);
  inventory = next < 0 ? `${inventory.slice(0, index)}${section}` : `${inventory.slice(0, index)}${section}${inventory.slice(next + 1)}`;
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H131: 2009 Nippon Budokan original dates, reported sold-out/additional matinee, dated performance accounts, scheduled WOWOW broadcast, official full DVD and a conflicting SKE48 departure-date report; seven sources, seven claims, seven group events, one uncounted member candidate, zero new verified member-years; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows: batch.member_event_candidates_added,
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
  latest_batch: 'H131: 2009 Budokan added matinee, attributed first-night estimate, one ticket-holder account, scheduled WOWOW replay, official DVD catalogue and unresolved Takai/Saeki identity limits; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows_added: batch.member_event_candidates_added,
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
writeJson('output/r15-h131-sync-summary.json', {
  batch: 'H131',
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'docs/research/akb-2009-budokan-extra-matinee-and-delayed-access-h131.md', 'output/r15-summary.json'],
  sources_added: batch.sources_added,
  claims_added: batch.claims_added,
  group_events_added: batch.group_events_added,
  member_candidates_added: batch.member_event_candidates_added,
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
console.log(JSON.stringify({ batch: 'H131', validator: `${validation.passed}/${checks}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
