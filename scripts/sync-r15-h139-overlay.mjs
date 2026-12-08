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
const batch = read('output/r15-h139-apply-summary.json');
const checks = validation.passed + validation.failed;
const h139Members = memberEvents.filter((row) => row.id.includes('h139'));
const h139Names = [...new Set(h139Members.map((row) => row.member_name_ja))];
const h139MemberYearPairs = new Set(h139Members.map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`));
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h139 = `H139（2026-10-27）：研究Team 8 2015夏季合宿、2nd Stage「会いたかった」初日及其後回看。官方資料分開記錄9月5日已舉行的初日（16人、倉野尾成美center）、9月11日播出預告、現行ファミリー劇場目錄（同列44名，版本日期unknown）及2016-10-20 Blu-ray（16,000円未稅、無DVD版）。新增4來源／4主張／4時間分層團體事件／60筆共享成員題材，涵蓋${h139Names.length}名成員與${h139MemberYearPairs.size}組成員×年份；44筆目錄題材不是完整實到名單或44個個人名場面。9月11日的電視預告晚於9月5日初日，不能倒推粉絲更早已知；播出、票務、收視及商品購買不由公告推定。全部research-only，未改runtime／存檔／replay。詳見[H139研究稿](docs/research/akb-2015-team8-summer-camp-and-aitakatta-opening-h139.md)。`;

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
  upsertAfter(lines, ['- H138（2026-10-27）', '- H137（2026-10-27）'], '- H139（2026-10-27）', `- ${h139}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H139新增4來源／4主張／4團體事件／60筆共享成員題材；人年完整分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H139為research-only。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2015-team8-summer-camp-stage-h139.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H139 research-only。');
  if (lines.some((line) => line.startsWith('- [ ] 續查Team 8'))) {
    replacePrefix(lines, '- [ ] 續查Team 8', '- [ ] 續查2015年秋冬Team 8地方巡演、媒體曝光與各地成員公開活動；按公告／預定／已完成／後來播出分開記錄，只在來源足以辨別日期與參與者時建立成員題材。');
  }
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, ['- [x] H138（2026-10-27）', '- [x] H137（2026-10-27）'], '- [x] H139（2026-10-27）', `- [x] ${h139}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} H139新增4來源／4主張／4團體事件／60筆共享成員題材；完整分母unknown。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, ['- H138（2026-10-27）', '- H137（2026-10-27）'], '- H139（2026-10-27）', `- ${h139}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime沿用0.11凍結的36筆成員；H139只增加研究資料，不改runtime／存檔／replay。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H139為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2015-team8-summer-camp-stage-h139.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；研究validator通過。未跑runtime/build/game/browser測試。');
  replacePrefix(lines, ['2. H69–H'], '2. H69–H139已核單曲／選拔、劇場、媒體、地域接觸、票務、成員職涯與Team 8巡演、演出及影音目錄。H139將2015-09-05初日、9月11日電視預告、現行節目目錄和2016藍光分開；44個目錄列名不回填當年知情或完整實到名單。下一步續查2015年秋冬Team 8地方活動與媒體；runtime尚未接入。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, ['- H138（2026-10-27）', '- H137（2026-10-27）'], '- H139（2026-10-27）', `- ${h139}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime沿用0.11凍結的36名既有成員；完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H139為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2015-team8-summer-camp-stage-h139.mjs`、`node scripts/build-member-year-coverage.mjs`及`node scripts/validate-r15-research.mjs`；未跑runtime/build/game/browser測試。');
  replacePrefix(lines, '- 下一步：', '- 下一步：研究2015年秋冬Team 8地方巡演與媒體活動；逐一分清預告、預定、完場回顧和後來播出，只有具名證據才增加成員題材。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack}H139新增4來源／4主張／4團體事件／60筆共享成員題材。初日、較後的播出預告、現行目錄與藍光回看分開；目錄版本日期及完整camp名單unknown；未接runtime／存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為${pack}H139補Team 8夏季合宿、2nd Stage「会いたかった」初日及後來目錄／Blu-ray回看。官方9月11日節目預告晚於9月5日初日；現行目錄列44人但版本日期unknown，不倒推為2015年已知或完整實到名單。研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : 'FAIL'}（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H139研究稿](docs/research/akb-2015-team8-summer-camp-and-aitakatta-opening-h139.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H139涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、初日與後看目錄。來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const heading = '### 2015 Team 8夏季合宿、初日公演及後來影音目錄（H139；S801–S804／C799–C802）';
const section = `${heading}\n\n- 官方資料按日期分開：9月5日初日公演、9月11日節目預告、現行ファミリー劇場三集目錄和2016年Blu-ray商品頁。目錄列44個名字但更新日期未知，不證明完整實到名單或當年已知。\n- 新增4來源／4主張／4團體事件／60筆共享成員題材，44名不同成員；玩家播出收看、劇場入場、商品購買均未知。全部research-only。詳見[H139研究稿](docs/research/akb-2015-team8-summer-camp-and-aitakatta-opening-h139.md)。\n\n`;
inventory = placeSectionAfter(inventory, heading, section, '### 2015年Team 8高知、栃木、宮崎巡演與幕張「エイトの日」（H138；S796–S800／C794–C798）');
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H139: Team 8 2015 summer camp catalog, stage opening and later Blu-ray catch-up; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_member_names: h139Names,
  latest_batch_member_year_pairs: h139MemberYearPairs.size,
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
  latest_batch: 'H139: 2015 Team 8 summer camp, the 「会いたかった」 opening and later catalog/Blu-ray catch-up; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_member_names: h139Names,
  latest_batch_member_year_pairs: h139MemberYearPairs.size,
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
writeJson('output/r15-h139-sync-summary.json', {
  batch: 'H139',
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'],
  sources_added: batch.sources_added,
  claims_added: batch.claims_added,
  group_events_added: batch.group_events_added,
  member_topic_candidates_added: batch.member_event_rows_added,
  distinct_members_with_topics: h139Names.length,
  distinct_member_year_pairs_in_batch: h139MemberYearPairs.size,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  full_denominator: null,
  matrix_rows: matrix.rows.length,
  matrix_checks: matrix.counts.checks,
  matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed,
  validation_failed: validation.failed,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H139', validator: `${validation.passed}/${checks}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, h139Members: h139Names.length, h139MemberYearPairs: h139MemberYearPairs.size, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
