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
const batch = read('output/r15-h140-apply-summary.json');
const checkCount = validation.passed + validation.failed;
const h140Members = memberEvents.filter((row) => row.id.includes('h140'));
const h140Names = [...new Set(h140Members.map((row) => row.member_name_ja))];
const h140Pairs = new Set(h140Members.map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`));
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h140 = `H140（2026-10-27）：研究Team 8 2015年長野、滋賀兩站及和歌山未來場次公布。新增3來源／3主張／3團體事件／34筆共享成員題材，涉及${h140Names.length}名成員與${h140Pairs.size}組成員×年份。長野16名主cast與中野郁海協助、滋賀16名主cast與本田仁美協助分開；兩場前的觀眾猜拳得獎者沒有姓名，不猜玩家中選。滋賀跨關西／九州兩場對決、公開家書摘要及預定2016-01-30和歌山站均按來源分層；和歌山完成狀態不在本批確認。沒有新增獨特已核人年，完整分母unknown。內容research-only，未改runtime／存檔／replay。詳見[H140研究稿](docs/research/akb-2015-team8-nagano-shiga-and-wakayama-h140.md)。`;

function editLines(path, callback) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  callback(lines);
  writeFileSync(file, `${lines.join('\n').replace(/\n+$/, '')}\n`, 'utf8');
}
function replacePrefix(lines, prefixes, value) {
  const options = Array.isArray(prefixes) ? prefixes : [prefixes];
  const index = lines.findIndex((line) => options.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error(`Missing active document line: ${options.join(' or ')}`);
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
  upsertAfter(lines, '- H139（2026-10-27）', '- H140（2026-10-27）', `- ${h140}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H140新增3來源／3主張／3團體事件／34筆共享成員題材；沒有新增獨特已核人年，完整分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H140仍為research-only。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2015-team8-nagano-shiga-and-wakayama-h140.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H140 research-only。');
  const nextTaskPrefixes = ['- [ ] 續查2015年秋冬Team 8地方巡演', '- [ ] 續查2015年秋冬Team 8'];
  if (lines.some((line) => nextTaskPrefixes.some((prefix) => line.startsWith(prefix)))) {
    replacePrefix(lines, nextTaskPrefixes, '- [ ] 延伸查2015年秋冬Team 8地方巡演、媒體與成員公開活動，亦回查2007–2010未覆蓋的同期接觸事件；按公告、預定、完成與後來回看分層，只收來源支持的團體或具名題材，不將研究草稿標成可玩。');
  }
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H139（2026-10-27）', '- [x] H140（2026-10-27）', `- [x] ${h140}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} H140新增3來源／3主張／3團體事件／34筆共享成員題材；沒有新增獨特已核人年。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H139（2026-10-27）', '- H140（2026-10-27）', `- ${h140}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime沿用0.11凍結的36筆成員；H140只增加研究資料，無新增已核人年。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H140為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：node scripts/apply-akb-2015-team8-nagano-shiga-and-wakayama-h140.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；研究資料驗收${validation.passed}/${checkCount}通過，非遊戲實玩。`);
  replacePrefix(lines, ['2. H69–H'], '2. H69–H140已核2005–2026部分劇場、單曲、媒體、地域接觸、票務與成員題材；Team 8地方巡演延伸至長野、滋賀，並記錄和歌山未來站公布。長野匿名觀眾勝者、票務入口及和歌山實際完場仍未知；只有共享團體題材，不強找每位成員個人名場面。下一步續查秋冬地方站和同期接觸事件，全部維持research-only，runtime尚未接入。');
  if (lines.some((line) => line.startsWith('下一步沿2008年事件'))) {
    replacePrefix(lines, '下一步沿2008年事件', 'R14歷史交接（已由R15接手）：當時下一步為沿2008年事件查證；現以本文件上方R15接手順序及PROGRESS.md最新下一步為準。');
  }
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H139（2026-10-27）', '- H140（2026-10-27）', `- ${h140}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime仍沿用0.11凍結；34筆H140成員題材均為共享來源切片。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H140為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：H140 apply、member-year coverage、research validator及current-docs sync；研究驗收通過，未跑build、遊戲、browser或runtime測試。');
  replacePrefix(lines, '- 下一步：', '- 下一步：接續核Team 8 2015年秋冬地方站、媒體與活動回顧；逐篇記錄實際日期、cast、helper、票務條件及稍後公布，缺席名單與抽選結果不自行補造。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack}H140新增3來源／3主張／3團體事件／34筆共享成員題材；匿名猜拳得獎者不補名，和歌山站只記預定宣布，未接runtime／存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為${pack}H140加入長野與滋賀完場報告及和歌山未來站公布。長野、滋賀cast與helper分開；玩家票務、猜拳中選、家庭手紙反應及和歌山實際完場不由這三頁推定。研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H140研究稿](docs/research/akb-2015-team8-nagano-shiga-and-wakayama-h140.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H140涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、初日與後續區域活動。來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const heading = '### 2015年Team 8長野、滋賀巡演與和歌山站公布（H140；S805–S807／C803–C805）';
const section = `${heading}\n\n- 官方回顧列長野、滋賀兩站各16名主cast與一位部分協助成員；觀眾猜拳勝者未具名。長野可在最終合照上台是三名匿名勝者的場內機會，不當玩家必得事件。\n- 滋賀報道記錄兩場關西／九州計步器對決；官方同日公告將和歌山站排於2016年1月30日，但本批沒有確認該站完成。新增3來源／3主張／3團體事件／34筆共享成員題材，全部research-only。詳見[H140研究稿](docs/research/akb-2015-team8-nagano-shiga-and-wakayama-h140.md)。\n\n`;
const h139Heading = '### 2015 Team 8夏季合宿、初日公演及後來影音目錄（H139；S801–S804／C799–C802）';
inventory = placeSectionAfter(inventory, heading, section, h139Heading);
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H140: Team 8 Nagano and Shiga tour reports, plus the planned Wakayama stop announcement; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_member_names: h140Names,
  latest_batch_member_year_pairs: h140Pairs.size,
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
  latest_batch: 'H140: 2015 Team 8 Nagano and Shiga tours, plus the future Wakayama announcement; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_member_names: h140Names,
  latest_batch_member_year_pairs: h140Pairs.size,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation: `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}; research only, not game or browser validation`,
});
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.rows.length;
summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation = `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}`;
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h140-sync-summary.json', {
  batch: 'H140', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources_added: batch.sources_added, claims_added: batch.claims_added,
  group_events_added: batch.group_events_added, member_topic_candidates_added: batch.member_event_rows_added,
  distinct_members_with_topics: h140Names.length, distinct_member_year_pairs_in_batch: h140Pairs.size,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records, full_denominator: null,
  matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed, validation_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({ batch: 'H140', validator: `${validation.passed}/${checkCount}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, h140Members: h140Names.length, h140MemberYearPairs: h140Pairs.size, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
