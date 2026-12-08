import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const packDir = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${packDir}/sources.json`);
const claims = readJson(`${packDir}/claims.json`);
const events = readJson(`${packDir}/events.json`);
const memberEvents = readJson(`${packDir}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const summary = readJson('output/r15-summary.json');
const batch = readJson('output/r15-h142-apply-summary.json');
const checkCount = validation.passed + validation.failed;
const h142Members = memberEvents.filter((row) => row.id.includes('h142'));
const h142Names = [...new Set(h142Members.map((row) => row.member_name_ja))];
const h142Pairs = new Set(h142Members.map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`));
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h142 = `H142（2026-10-28）：把H140預告的和歌山站接到官方2016-01-30完場回顧，確認晝夜兩場、16名主cast及另列協助的谷優里，並記錄官方正文可見的地方表演、兩場MC、地域對決及短劇。官方標題「初のセンター」未在正文界定範圍，沒有轉作單曲選拔事實。官方成員檔案另列同日兩篇照片入口；連結正文未能讀取，只保存標題及日期，不猜照片內容、攝影者或玩家閱覽。新增${batch.sources_added}來源／${batch.claims_added}主張／${batch.group_events_added}團體事件／${batch.member_event_rows_added}筆共享成員題材，涉及${h142Names.length}名成員及${h142Pairs.size}組成員×年份；新增${batch.member_year_pairs}個日期活動切片，去重後已核人年為${coverage.counts.known_verified_member_year_records}，分母unknown。全部research-only，未改runtime／存檔／replay。詳見[H142研究稿](docs/research/akb-2016-team8-wakayama-tour-h142.md)。`;

function editLines(path, callback) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  callback(lines);
  writeFileSync(file, `${lines.join('\n').replace(/\n+$/, '')}\n`, 'utf8');
}
function replacePrefix(lines, prefix, value) {
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing active document line: ${prefix}`);
  lines[index] = value;
}
function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) {
    lines.splice(existing, 1);
    if (lines[existing] === '') lines.splice(existing, 1);
  }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error(`Missing insertion anchor: ${anchor}`);
  lines.splice(index + 1, 0, '', value, '');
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
  while (before.length > 0 && before.at(-1) === '') before.pop();
  const after = insertion === lines.length ? [] : lines.slice(insertion);
  return [...before, '', ...section.trim().split(/\r?\n/), '', ...after].join('\n');
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '- H141（2026-10-27）', '- H142（2026-10-28）', `- ${h142}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H142新增2來源／3主張／3團體事件／17筆共享成員題材；17個2016日期切片使已核人年由720增至${coverage.counts.known_verified_member_year_records}，完整分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H142仍為research-only。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2016-team8-wakayama-h142.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H142 research-only。');
  const taskPrefixes = ['- [ ] 查2016年1月30日和歌山站官方完場', '- [ ] 查2016年Team 8岐阜', '- [ ] 沿Team 8官方巡演索引核2016年2月20日岐阜站'];
  replacePrefix(lines, taskPrefixes.find((prefix) => lines.some((line) => line.startsWith(prefix))) ?? taskPrefixes[0], '- [ ] 沿Team 8官方巡演索引核2016年2月20日岐阜站的完場報告、實際cast與後續媒體入口；區分完成證據與後來圖片索引，不補票務或個人經歷。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H141（2026-10-27）', '- [x] H142（2026-10-28）', `- [x] ${h142}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} H142新增2來源／3主張／3團體事件／17筆共享成員題材，新增17個已核人年（720→${coverage.counts.known_verified_member_year_records}）；完整分母unknown。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H141（2026-10-27）', '- H142（2026-10-28）', `- ${h142}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime仍沿用0.11凍結的36筆成員；H142只改研究資料。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H142為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：H142 apply、member-year coverage（737人年、分母unknown）、research validator ${validation.passed}/${checkCount} PASS；驗收涵蓋研究引用、矩陣與0.11雜湊，不是遊戲實玩。`);
  replacePrefix(lines, '2. H69–', '2. H69–H142已核至2016年1月30日Team 8和歌山站完場；H140公告、H142兩場報告及同日後續照片索引分開保存，連結照片文章正文未取得。下一步沿官方索引核2016-02-20岐阜站，再延伸早期年代史實與接觸條件；個人名場面無來源不強找，research-only內容不寫成可玩。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H141（2026-10-27）', '- H142（2026-10-28）', `- ${h142}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime仍沿用0.11凍結；H142的17列均為共享團體舞台題材。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H142為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：H142 apply、member-year coverage（737已核人年／分母unknown）及research validator ${validation.passed}/${checkCount} PASS；未跑build、遊戲、browser或runtime測試。`);
  replacePrefix(lines, '- 下一步：', '- 下一步：沿官方Team 8巡演索引核2016-02-20岐阜站完場報告與後續媒體。和歌山的照片正文未讀取，只記檔案標題日期；不要推照片內容、攝影者或玩家瀏覽。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack} H142新增和歌山兩場完場報告、17筆共享cast題材及兩篇官方照片索引入口；研究-only，未接runtime／存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H142補上2016年1月30日Team 8和歌山站完場回顧，連到H140的2015年預告。官方標題「初のセンター」未在正文界定，沒有推為單曲選拔Center；官方成員檔案只證明兩篇照片文章於2016年2月9日刊列，正文、圖片內容和攝影者未核。新增17個日期限定成員切片，已核人年${coverage.counts.known_verified_member_year_records}、完整分母unknown。研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H142研究稿](docs/research/akb-2016-team8-wakayama-tour-h142.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H142涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、初日與後續區域活動。來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片.`;
inventory = inventoryLines.join('\n');
const heading = '### 2016年Team 8和歌山県巡演完場與照片入口（H142；S819–S820／C816–C818）';
const section = `${heading}\n\n- [官方完場回顧](https://www.akb48team8.jp/report/kansai/20160209-223275297443318.php)確認2016-01-30晝、夜兩場，列16名主cast與另列協助的谷優里，並記錄地方歌曲、MC、短劇及地域對決。H140的預告與實際完場分開。\n- [官方成員活動檔案](https://www.akb48team8.jp/report/member/0040.php?p=2)於2016-02-09列出兩篇不同的和歌山照片文章；連結正文未能讀取，因此只核對標題及日期，不猜照片內容、攝影者或玩家閱覽。\n- 新增2來源／3主張／3團體事件／17筆共享cast題材及17個日期限定成員切片；去重後已核人年由720增至${coverage.counts.known_verified_member_year_records}，完整分母unknown。標題「初のセンター」語義未由正文界定；所有資料research-only，未改runtime／存檔／replay。詳見[H142研究稿](docs/research/akb-2016-team8-wakayama-tour-h142.md)。\n\n`;
inventory = placeSectionAfter(inventory, heading, section, '### 2015年Team 8岡山、群馬、香川巡演與照片後看（H141；S808–S818／C806–C815）');
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H142: Team 8 Wakayama completed tour report and official archive photo entries; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: h142Names,
  latest_batch_member_year_pairs: h142Pairs.size, target_is_mandatory: false,
  requires_forced_follow_up: false, independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H142: Team 8 Wakayama completed event and later photo archive entries; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: h142Names,
  latest_batch_member_year_pairs: h142Pairs.size,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  research_validation: `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}; research only, not game or browser validation`,
});
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.rows.length; summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed; summary.research_validation_failed = validation.failed;
summary.research_validation = `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}`;
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h142-sync-summary.json', {
  batch: 'H142', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources_added: batch.sources_added, claims_added: batch.claims_added, group_events_added: batch.group_events_added,
  member_topic_candidates_added: batch.member_event_rows_added, distinct_members_with_topics: h142Names.length,
  distinct_member_year_pairs_in_batch: h142Pairs.size, known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  full_denominator: null, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed, validation_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({ batch: 'H142', validator: `${validation.passed}/${checkCount}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, h142Members: h142Names.length, h142MemberYearPairs: h142Pairs.size, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
