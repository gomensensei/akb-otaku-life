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
const batch = read('output/r15-h141-apply-summary.json');
const checkCount = validation.passed + validation.failed;
const h141Members = read(`${packDir}/member-events.json`).filter((row) => row.id.includes('h141'));
const h141Names = [...new Set(h141Members.map((row) => row.member_name_ja))];
const h141Pairs = new Set(h141Members.map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`));
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h141 = `H141（2026-10-27）：研究Team 8 2015年岡山、群馬、香川巡演，分開10月群馬宣布、三站已核完場與後來發布的照片。新增11來源／10主張／10團體時間線事件／54筆共享成員題材，涉及${h141Names.length}名成員與${h141Pairs.size}組成員×年份。岡山16名主cast＋小田えりな協助；群馬16名主cast＋長久玲奈協助；香川16名主cast＋四位協助。岡山新曲初披露、群馬清水麻璃亜返鄉及晝場樂器合奏、香川兩場區域對決均限官方回顧口徑。照片只在文字具名時記攝影者；香川夜場簽名商品不推定人人獲贈，群馬家書不推定玩家被成員記住。新增36個有來源的2015活動人年切片，但去重後仍720個已核人年；完整母數unknown。所有遭遇research-only，未改runtime／存檔／replay。詳見[H141研究稿](docs/research/akb-2015-team8-okayama-gunma-kagawa-tour-h141.md)。`;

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
  upsertAfter(lines, '- H140（2026-10-27）', '- H141（2026-10-27）', `- ${h141}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H141新增11來源／10主張／10團體事件／54筆共享成員題材；36筆日期活動切片去重後未增加已核人年，完整分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H141仍為research-only。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2015-team8-okayama-gunma-kagawa-h141.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H141 research-only。');
  const nextTask = '- [ ] 查2016年1月30日和歌山站官方完場、cast與後來媒體資料，把H140預定宣布接到可核的實際結果；再按證據回查2007–2010同期接觸缺口。分清公告、排程、完場和延後回看，不把研究草稿標成可玩。';
  const taskPrefixes = ['- [ ] 延伸查2015年秋冬Team 8地方巡演', '- [ ] 查2016年1月30日和歌山站官方'];
  if (lines.some((line) => taskPrefixes.some((prefix) => line.startsWith(prefix)))) replacePrefix(lines, taskPrefixes, nextTask);
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H140（2026-10-27）', '- [x] H141（2026-10-27）', `- [x] ${h141}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} H141新增11來源／10主張／10團體事件／54筆共享成員題材，36筆活動切片去重後未增加已核人年。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H140（2026-10-27）', '- H141（2026-10-27）', `- ${h141}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime沿用0.11凍結的36筆成員；H141只有研究資料與已知年度內活動切片，未改runtime。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H141為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：H141 apply、member-year coverage、research validator ${validation.passed}/${checkCount} PASS及current-docs sync；驗收只涵蓋研究資料與0.11凍結雜湊，非遊戲實玩。`);
  replacePrefix(lines, '2. H69–H', '2. H69–H141已核2005–2026部分劇場、單曲、媒體、地域接觸、票務與成員題材；Team 8地方巡演已延伸至2015年岡山、群馬、香川三站及官方照片後看。香川票務中選、簽名商品分配、玩家交通／假期與圖像接觸仍未知；下一步先核2016年1月30日和歌山站實際完場，銜接H140公告，不把研究草稿當成可玩。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H140（2026-10-27）', '- H141（2026-10-27）', `- ${h141}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime仍沿用0.11凍結；H141共54筆成員題材均為共享來源切片。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H141為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：H141 apply、member-year coverage、research validator ${validation.passed}/${checkCount} PASS及current-docs sync；未跑build、遊戲、browser或runtime測試。`);
  replacePrefix(lines, '- 下一步：', '- 下一步：沿H140預告查2016-01-30和歌山巡演是否完場，核正式cast、舞台回顧及後續照片／媒體；預定名單不算實際出演，沒有具名證據的攝影者不補名，玩家票務仍未知。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack} H141新增11來源／10主張／10團體事件／54筆共享成員題材；岡山、群馬、香川公告／完場／照片後看分開，未接runtime／存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為${pack}H141研究Team 8 2015年岡山、群馬、香川站。三站cast與helper分開，群馬先公告後完場，香川4,800日圓只作公告價，贈品並非人人必得；五次圖片文章只記文字所支持的內容。36筆成員活動切片沒有新增已核人年，完整母數unknown。研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H141研究稿](docs/research/akb-2015-team8-okayama-gunma-kagawa-tour-h141.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H141涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、初日與後續區域活動。來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片.`;
inventory = inventoryLines.join('\n');
const heading = '### 2015年Team 8岡山、群馬、香川巡演與照片後看（H141；S808–S818／C806–C815）';
const section = `${heading}\n\n- 岡山（10月24日）、群馬（12月19日）及香川（12月23日）三站均有官方完場回顧；群馬10月12日先公布，香川11月12日公布聖誕企劃及4,800日圓票價。公布、完成與玩家買票分開。\n- 五篇照片／後照文章發布於岡山10月28日、11月2日，群馬2016年1月12日，香川2016年1月7日、1月12日。只在來源文字點名時記錄攝影者，不複製圖片。\n- 新增11來源／10主張／10團體事件／54筆共享成員題材；三站名單分為17、17、20人，包含另列helper，不作個人名場面。贈品數量、中選率、玩家接觸與群馬家書是否代表玩家被記住均未知。全部research-only。詳見[H141研究稿](docs/research/akb-2015-team8-okayama-gunma-kagawa-tour-h141.md)。\n\n`;
inventory = placeSectionAfter(inventory, heading, section, '### 2015年Team 8長野、滋賀巡演與和歌山站公布（H140；S805–S807／C803–C805）');
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H141: Team 8 Okayama, Gunma and Kagawa announcements, completed tours, and dated photo releases; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_member_names: h141Names,
  latest_batch_member_year_pairs: h141Pairs.size,
  target_is_mandatory: false,
  requires_forced_follow_up: false,
  independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap, history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H141: Team 8 Okayama, Gunma and Kagawa tours, announcements and photo follow-ups; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: h141Names, latest_batch_member_year_pairs: h141Pairs.size,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  research_validation: `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}; research only, not game or browser validation`,
});
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.rows.length; summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed; summary.research_validation_failed = validation.failed;
summary.research_validation = `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}`;
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h141-sync-summary.json', {
  batch: 'H141', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources_added: batch.sources_added, claims_added: batch.claims_added, group_events_added: batch.group_events_added,
  member_topic_candidates_added: batch.member_event_rows_added, distinct_members_with_topics: h141Names.length,
  distinct_member_year_pairs_in_batch: h141Pairs.size, known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  full_denominator: null, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed, validation_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({ batch: 'H141', validator: `${validation.passed}/${checkCount}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, h141Members: h141Names.length, h141MemberYearPairs: h141Pairs.size, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
