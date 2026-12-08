import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const packDir = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${packDir}/sources.json`);
const claims = read(`${packDir}/claims.json`);
const events = read(`${packDir}/events.json`);
const memberEvents = read(`${packDir}/member-events.json`);
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const summary = read('output/r15-summary.json');
const batch = read('output/r15-h138-apply-summary.json');
const checks = validation.passed + validation.failed;
const h138Members = memberEvents.filter((row) => row.id.includes('h138'));
const h138Names = [...new Set(h138Members.map((row) => row.member_name_ja))];
const h138MemberYearPairs = new Set(h138Members.map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`));
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h138 = `H138（2026-10-27）：以官方完場回顧補上Team 8高知、栃木、宮崎三站及幕張「エイトの日」活動，承接前批的地點公布。新增5來源／5主張／4團體事件／66筆日期限定成員題材，涉及${h138Names.length}名成員及${h138MemberYearPairs.size}組成員×年份。高知16名主cast與横道侑里協助、栃木16名主cast與兩名協助、宮崎16名表演者與四名屋台成員分開；握手會場內活動不推定持券／購票即可進入。更正官方巡演總覽的版面配對：宮崎為9月12日，長野為9月23日，與宮崎公告及完場頁一致；先前「宮崎日期衝突」是錯配，已撤回。幕張報告只稱47人共同出演，沒有列全名；NOTTV播出仍是預告狀態。research-only，未改runtime／存檔／replay。詳見[H138研究稿](docs/research/akb-2015-team8-kochi-tochigi-miyazaki-and-eito-day-h138.md)。`;

function editLines(path, callback) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  callback(lines);
  writeFileSync(file, `${lines.join('\n').replace(/\n+$/, '')}\n`, 'utf8');
}
function replacePrefix(lines, prefixes, value) {
  const options = Array.isArray(prefixes) ? prefixes : [prefixes];
  const index = lines.findIndex((line) => options.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error(`Missing document prefix: ${options.join(' or ')}`);
  lines[index] = value;
}
function upsertAfter(lines, anchors, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) {
    lines.splice(existing, 1);
    if (lines[existing] === '') lines.splice(existing, 1);
  }
  const options = Array.isArray(anchors) ? anchors : [anchors];
  const index = options.map((anchor) => lines.findIndex((line) => line.startsWith(anchor))).find((candidate) => candidate >= 0);
  if (index < 0) throw new Error(`Missing insertion anchor: ${options.join(' or ')}`);
  if (lines[index + 1] === '') lines.splice(index + 2, 0, value, '');
  else lines.splice(index + 1, 0, '', value, '');
}
function placeSectionAfter(document, heading, section, anchorHeading) {
  let lines = document.split(/\r?\n/);
  const oldStart = lines.findIndex((line) => line === heading);
  if (oldStart >= 0) {
    let oldEnd = lines.findIndex((line, index) => index > oldStart && line.startsWith('### '));
    if (oldEnd < 0) oldEnd = lines.length;
    lines.splice(oldStart, oldEnd - oldStart);
  }
  const anchor = lines.findIndex((line) => line === anchorHeading);
  if (anchor < 0) throw new Error(`Missing SOURCE_INVENTORY anchor: ${anchorHeading}`);
  const nextHeading = lines.findIndex((line, index) => index > anchor && line.startsWith('### '));
  const insertion = nextHeading < 0 ? lines.length : nextHeading;
  const before = lines.slice(0, insertion);
  while (before.length > 0 && before[before.length - 1] === '') before.pop();
  const after = insertion === lines.length ? [] : lines.slice(insertion);
  return [...before, '', ...section.trim().split(/\r?\n/), '', ...after].join('\n');
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, ['- H137（2026-10-27）', '- H136（2026-10-27）'], '- H138（2026-10-27）', `- ${h138}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H138新增5來源／5主張／4團體事件／66筆成員題材；完整人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H138為research-only。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2015-team8-later-stops-h138.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H138 research-only。');
  const nextTaskPrefixes = ['- [ ] 延伸Team 8 2015年後續巡演及地方活動', '- [ ] 延伸Team 8'];
  if (lines.some((line) => nextTaskPrefixes.some((prefix) => line.startsWith(prefix)))) {
    replacePrefix(lines, nextTaskPrefixes, '- [ ] 續查Team 8 2015年秋季合宿、9月5日「会いたかった」2nd Stage初日及地方商業／媒體活動，核分開練習、預告、初日實演及後來播出。只在正式來源具名時新增成員題材，unknown roster保留為團體層。');
  }
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, ['- [x] H137（2026-10-27）', '- [x] H136（2026-10-27）'], '- [x] H138（2026-10-27）', `- [x] ${h138}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} H138新增5來源／5主張／4團體事件／66筆成員題材；完整分母unknown。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, ['- H137（2026-10-27）', '- H136（2026-10-27）'], '- H138（2026-10-27）', `- ${h138}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime沿用0.11凍結的36筆成員；H138只增加研究資料，不改runtime／存檔／replay。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H138為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2015-team8-later-stops-h138.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；研究validator通過。未跑runtime/build/game/browser測試。');
  replacePrefix(lines, ['2. H69–H'], '2. H69–H138已核單曲／選拔、劇場、媒體、地域接觸、票務、成員職涯與Team 8巡演。H137–H138追蹤地方站公告成為完場舞台、helper工作、屋台活動、47人演唱及家鄉公開記憶；官方巡演總覽現已正確配對宮崎9月12日與長野9月23日。官方未列全名與未驗證播出／入場仍保留缺口。下一步查2015夏季合宿、2nd Stage與地方商業媒體活動；尚未接runtime。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, ['- H137（2026-10-27）', '- H136（2026-10-27）'], '- H138（2026-10-27）', `- ${h138}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime沿用0.11凍結的36名既有成員；完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H138為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2015-team8-later-stops-h138.mjs`、`node scripts/build-member-year-coverage.mjs`及`node scripts/validate-r15-research.mjs`；未跑runtime/build/game/browser測試。');
  replacePrefix(lines, '- 下一步：', '- 下一步：研究Team 8 2015年秋季合宿、2nd Stage初日與相關地方活動；每個出現先分清官方預告、練習、完場回顧、成員具名角色及可後看材料。來源未給名單不補全，scheduled-only不計成完場。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack}H138新增5來源／5主張／4團體事件／66筆成員題材。Helper、屋台、出演者及預告播出分開；官方巡演總覽的宮崎／長野日期已校正；未接runtime／存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為${pack}H138補高知、栃木、宮崎巡演與幕張「エイトの日」。所有成員事件為來源支持的日期切片；官方巡演總覽按標題先地點後日期，宮崎為9月12日、長野為9月23日，與宮崎公告／完場頁一致；已撤回先前錯配。大握手會所在場地不代表特別活動入場規則已知；NOTTV只按預告記錄。研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : 'FAIL'}（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H138研究稿](docs/research/akb-2015-team8-kochi-tochigi-miyazaki-and-eito-day-h138.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H138涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演地方站與周年。H128–H138皆為research-only；來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const heading = '### 2015年Team 8高知、栃木、宮崎巡演與幕張「エイトの日」（H138；S796–S800／C794–C798）';
const section = `${heading}\n\n- 高知、栃木、宮崎官方完場回顧延續H137地方站公告；協助／屋台工作和主要出演名單分開。8月8日「エイトの日」報告稱47人唱同一歌曲，但本篇未列全員姓名；握手會場內的活動入場規則亦未知。\n- 新增5來源／5主張／4團體事件／66筆日期限定成員題材。官方總覽的場地標題在先、日期在後：宮崎9月12日、長野9月23日，與直接宮崎公告及完場頁一致；先前錯配已撤回。所有批次仍research-only。詳見[H138研究稿](docs/research/akb-2015-team8-kochi-tochigi-miyazaki-and-eito-day-h138.md)。\n\n`;
inventory = placeSectionAfter(inventory, heading, section, '### 2015年Team 8京都／山形巡演與第二回大運動會（H137；S793–S795／C788–C793）');
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H138: Team 8 Kochi, Tochigi, Miyazaki tour follow-ups and the Makuhari Eito no Hi event; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_member_names: h138Names,
  latest_batch_member_year_pairs: h138MemberYearPairs.size,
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
  latest_batch: 'H138: Team 8 completed regional tour shows and Eito no Hi; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_member_names: h138Names,
  latest_batch_member_year_pairs: h138MemberYearPairs.size,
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
writeJson('output/r15-h138-sync-summary.json', {
  batch: 'H138',
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'],
  sources_added: batch.sources_added,
  claims_added: batch.claims_added,
  group_events_added: batch.group_events_added,
  member_topic_candidates_added: batch.member_event_rows_added,
  distinct_members_with_topics: h138Names.length,
  distinct_member_year_pairs_in_batch: h138MemberYearPairs.size,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  full_denominator: null,
  matrix_rows: matrix.rows.length,
  matrix_checks: matrix.counts.checks,
  matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed,
  validation_failed: validation.failed,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H138', validator: `${validation.passed}/${checks}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, h138Members: h138Names.length, h138MemberYearPairs: h138MemberYearPairs.size, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
