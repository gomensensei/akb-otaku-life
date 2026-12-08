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
const batch = read('output/r15-h133-apply-summary.json');
const checks = validation.passed + validation.failed;
const h133 = `H133（2026-10-27）：補2014年握手會安全事件後的官方行程變化。5月25日即日公告只保留最低限度事實；劇場休館至5月31日、名古屋場延期；6月7日總選與6月8日大島優子畢業演唱會提早一小時入場並加強檢查；7月5日握手會公布手荷物、金屬探測與本人確認新流程，官方其後確認活動舉行；10月官方索引預告11月2日仙台補辦，但直連cache miss、完成狀態未知。新增7來源／7主張／7團體事件，0成員候選／人年；不演繹暴力、不量化創傷、沒有玩家目擊或個人安全感結論。玩法情境僅研究草稿。詳見[H133研究稿](docs/research/akb-2014-handshake-safety-and-resumption-h133.md)。`;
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
  if (index < 0) throw new Error(`Missing insertion anchor: ${anchor}`);
  lines.splice(index + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '- H132（2026-10-27）', '- H133（2026-10-27）', '- ' + h133);
  replacePrefix(lines, '- R15累積pack：', '- R15累積pack：' + pack + ' H133新增7來源／7主張／7團體事件，0成員候選／人年。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H133為research-only。');
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2014-handshake-safety-h133.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H133新增7來源／7主張／7團體事件，0成員候選／人年。');
  replacePrefix(lines, '- [ ] 延伸2008–2010', '- [ ] 延伸2014–2015公開活動與成員／團體作品研究；分清新聞公告、官方完成紀錄、個人經歷及媒體評價。帶有暴力、疾病或其他敏感內容時只記錄必要的制度與行程影響，保留跳過和非親歷分支；有來源的團體工作可共享，沒有個人亮點不強行補找。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H132（2026-10-27）', '- [x] H133（2026-10-27）', '- [x] ' + h133);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' H133新增7來源／7主張／7團體事件，0成員候選／人年；完整分母unknown。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H132（2026-10-27）', '- H133（2026-10-27）', '- ' + h133);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime沿用0.11凍結的36筆成員；H133只新增研究資料，不改runtime／存檔／replay。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H133為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2014-handshake-safety-h133.mjs`及`node scripts/validate-r15-research.mjs`；研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。未跑runtime/build/game/browser測試。');
  replacePrefix(lines, ['2. H69–H132', '2. H69–H131'], '2. H69–H133已核2005–2025重要團體活動、單曲／選拔、劇場、媒體、地域接觸、票務與成員職涯；H133增2014年官方安全通告至取消、入場規則、七月活動再開及仙台補辦公告。敏感事件只作制度與行程脈絡，不作可玩暴力；該十一月場只核到官方索引預告。下一步拓展2014–2015未覆蓋公開活動與成員／團體工作，保留來源缺口。研究稿不是已實裝玩法。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H132（2026-10-27）', '- H133（2026-10-27）', '- ' + h133);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime沿用0.11凍結的36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H133為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2014-handshake-safety-h133.mjs`及`node scripts/validate-r15-research.mjs`；研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。沒有跑runtime/build/game/browser測試。');
  replacePrefix(lines, '- 下一步：', '- 下一步：延伸2014–2015有來源支持的劇場、單曲、團體和地域活動；H133不得重演事件、推斷私人反應、將安檢等同人人安心，或把11月補辦預告寫成已完成。保持成員共享團體題材、不強求獨立名場面。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + 'H133新增7來源／7主張／7團體事件；0新增成員候選／人年。2014安全通告、延期、入場規則、活動再開與補辦公告分開記錄；研究未接runtime／存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為' + pack + 'H133補2014年握手會安全事件後的官方行程回響，敏感內容只作制度與活動存續紀錄，沒有暴力場景或創傷數值；11月仙台補辦僅有官方索引公告。1–22期、1.5期、Team 8及選秀仍使用統一成員／年度資料表。研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' FAIL') + '（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H133安全與行程研究](docs/research/akb-2014-handshake-safety-and-resumption-h133.md)、[H132團隊運動會研究](docs/research/akb-2009-kizunatai-sports-festival-h132.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const lines = inventory.split(/\r?\n/);
const current = lines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
lines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H133涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全措施與後續行程。H128–H133皆為research-only；來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = lines.join('\n');
const heading = '### 2014年握手會安全事件、劇場／行程延期與入場流程變更（H133；S762–S768／C754–C760）';
const section = `${heading}\n\n- 官方5月25日即日公告只記錄連接後續行程所需的最低限度受傷事實。5月26日劇場休館至31日、5月31日名古屋全國握手會延期；6月7日總選及6月8日畢業演唱會提早一小時入場並加強檢查。\n- 7月5日東京握手會公告小件行李、無寄存處、金屬探測、本人確認與手掌檢查等流程；官方7月7日確認活動舉行。10月10日官方索引預告11月2日仙台補辦，但本輪直連cache miss，沒有確認完成狀態。\n- 新增7來源／7主張／7團體事件，0成員候選／人年。研究稿不演繹暴力、創傷或玩家目擊；詳見[H133研究稿](docs/research/akb-2014-handshake-safety-and-resumption-h133.md)。\n\n`;
if (!inventory.includes(heading)) {
  const anchor = '### 2009年持票粉絲「絆隊」、團隊大運動會與DVD後看（H132；S759–S761／C751–C753）';
  const index = inventory.indexOf(anchor);
  if (index < 0) throw new Error('Missing H132 SOURCE_INVENTORY anchor');
  inventory = `${inventory.slice(0, index)}${section}${inventory.slice(index)}`;
} else {
  const index = inventory.indexOf(heading);
  const next = inventory.indexOf('\n### ', index + heading.length);
  inventory = next < 0 ? `${inventory.slice(0, index)}${section}` : `${inventory.slice(0, index)}${section}${inventory.slice(next + 1)}`;
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H133: 2014 Iwate handshake-event official notice, theater closure, Nagoya postponement, June stadium safety rules, July handshake requirements and completion, indexed November replacement notice; seven sources/claims/group events, zero member candidates or member-years; sensitive context minimized; research-only',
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
  latest_batch: 'H133: 2014 schedule and safety-procedure history after the Iwate handshake incident; no reenactment or member trauma topic; indexed November replacement is schedule-only',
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
writeJson('output/r15-h133-sync-summary.json', {
  batch: 'H133',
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
console.log(JSON.stringify({ batch: 'H133', validator: `${validation.passed}/${checks}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
