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
const batch = readJson('output/r15-h143-apply-summary.json');
const previousBatch = readJson('output/r15-h142-sync-summary.json');
const checkCount = validation.passed + validation.failed;
const h143Members = memberEvents.filter((row) => row.id.includes('h143'));
const h143Names = [...new Set(h143Members.map((row) => row.member_name_ja))];
const h143Pairs = new Set(h143Members.filter((row) => row.member_year_counted).map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`));
const newVerifiedPairs = coverage.counts.known_verified_member_year_records - previousBatch.known_verified_member_year_records;
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h143 = `H143（2026-10-28）：研究Team 8岐阜縣站，將2月13日預定名單、2月20日完場回顧與後續媒體索引分開。公告列16名預定者並提醒成員可能缺席；完場回顧確認晝夜兩場、16名主cast及另列部分協助出演的小栗有以。預告中的藤村菜月與完場報告中的永野芹佳不同，原因unknown。官方文章記錄服部有菜的岐阜MC／多首歌曲Center部分、横道侑里與Request Hour的舞台回響、晝場MC及公開家書環節；不重述家書，也不把回顧寫成普遍觀眾反應。官方日記索引只核2月25日ツアーノート與3月2日照片入口標題／日期，連結正文、照片內容及閱覽unknown。新增${batch.sources_added}來源／${batch.claims_added}主張／${batch.group_events_added}團體事件／${batch.member_event_rows_added}筆成員列（${batch.scheduled_only_member_rows}預告未確認、${batch.confirmed_member_rows}完場確認），涉及${h143Names.length}名；17個已確認日期切片中去重新增${newVerifiedPairs}個人年組合（${previousBatch.known_verified_member_year_records}→${coverage.counts.known_verified_member_year_records}），完整分母unknown。全批research-only，未改runtime／存檔／replay。詳見[H143研究稿](docs/research/akb-2016-team8-gifu-tour-h143.md)。`;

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
  const lines = document.split(/\r?\n/);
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
  upsertAfter(lines, '- H142（2026-10-28）', '- H143（2026-10-28）', `- ${h143}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H143新增3來源／4主張／4團體事件／33筆成員列；只17筆完場參與者計活動人年，預告16筆不計；去重新增${newVerifiedPairs}組人年，完整分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H143為research-only。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2016-team8-gifu-h143.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-h143-overlay.mjs`；H143 research-only。');
  const nextTask = '- [ ] 沿Team 8官方巡演索引延伸2016年岐阜之後的已完成巡演站；先核活動公告、完場名單及後續媒體日期，未讀正文只保留索引metadata，不推玩家入場。';
  const taskPrefix = ['- [ ] 沿Team 8官方巡演索引核2016年2月20日岐阜站', '- [ ] 沿Team 8官方巡演索引延伸2016年岐阜之後'].find((prefix) => lines.some((line) => line.startsWith(prefix)));
  if (!taskPrefix) throw new Error('Missing active Team 8 tour continuation task');
  replacePrefix(lines, taskPrefix, nextTask);
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H142（2026-10-28）', '- [x] H143（2026-10-28）', `- [x] ${h143}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} H143新增3來源／4主張／4團體事件／33成員列，17個完場日期切片去重新增${newVerifiedPairs}人年；完整分母unknown。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H142（2026-10-28）', '- H143（2026-10-28）', `- ${h143}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime仍沿用0.11凍結的36筆成員；H143只改研究資料。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H143為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：H143 apply、member-year coverage（${coverage.counts.known_verified_member_year_records}人年、分母unknown）、research validator ${validation.passed}/${checkCount} PASS；涵蓋資料引用、矩陣及0.11凍結雜湊，不是遊戲實玩。`);
  replacePrefix(lines, '2. H69–', '2. H69–H143已核至2016年2月20日Team 8岐阜站；預告16人與完場16人＋協助者小栗有以分開，預告藤村菜月與完場永野芹佳差異原因unknown。後續官方日記只取得ツアーノート／照片入口標題日期，正文未核。下一步沿官方巡演索引核岐阜後續完場站，再回補不同年份／地域的媒體接觸；不把research-only草稿寫成可玩。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H142（2026-10-28）', '- H143（2026-10-28）', `- ${h143}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime仍沿用0.11凍結；H143包含16筆scheduled-only與17筆完場共享團體題材。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H143為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：H143 apply、member-year coverage（${coverage.counts.known_verified_member_year_records}已核人年／分母unknown）及research validator ${validation.passed}/${checkCount} PASS；未跑build、遊戲、browser或runtime測試。`);
  replacePrefix(lines, '- 下一步：', '- 下一步：沿官方Team 8巡演索引核2016岐阜之後的完成站及後續媒體。岐阜官方索引只證明兩條目的標題與日期；照片／筆記正文、攝影者、玩家可及性未核。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack} H143補上Team 8岐阜預告／完場cast對照及兩個索引metadata入口；research-only，未接runtime／存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H143核實2016年2月13日預告名單、2月20日岐阜兩場完場回顧與3月2日後續索引。預告16人與完場16名主cast＋協助的東京代表小栗有以分開，差異原因unknown。成員活動切片只支持日期存在，不推連續在籍。已核人年${coverage.counts.known_verified_member_year_records}、完整分母unknown。研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H143研究稿](docs/research/akb-2016-team8-gifu-tour-h143.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H143涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、初日與後續區域活動。來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const heading = '### 2016年Team 8岐阜県巡演預告、完場與後續資訊入口（H143；S821–S823／C819–C822）';
const section = `${heading}\n\n- [官方預告名單更新](https://www.akb48team8.jp/news/chubu/20160213-289900527001759.php)於2016-02-13列16名預定成員，並提醒可能因身體不適等因素缺席；這不是實際出演名單。\n- [官方完場回顧](https://www.akb48team8.jp/report/chubu/20160302-881380959482254.php)確認2016-02-20晝夜兩場，列16名主cast及另列部分出演的協助成員小栗有以。預告中的藤村菜月與完場的永野芹佳不同，原因不明；服部有菜、横道侑里等公開舞台題材按文章範圍摘要。\n- [官方活動日記索引](https://www.akb48team8.jp/report/index.php?p=23)列2016-02-25ツアーノート與2016-03-02照片文章入口；只核標題／日期／連結，不推正文、照片、攝影者或玩家閱覽。\n- 新增3來源／4主張／4團體事件／33筆成員列（16預告候選不計活動、17名完場參與者計日期切片）；涉及${h143Names.length}名，去重新增${newVerifiedPairs}個已核人年（${previousBatch.known_verified_member_year_records}→${coverage.counts.known_verified_member_year_records}），分母unknown。研究-only，不改runtime／存檔／replay。詳見[H143研究稿](docs/research/akb-2016-team8-gifu-tour-h143.md)。\n\n`;
inventory = placeSectionAfter(inventory, heading, section, '### 2016年Team 8和歌山県巡演完場與照片入口（H142；S819–S820／C816–C818）');
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H143: Team 8 Gifu scheduled lineup, completed show and metadata-only follow-up entries; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: h143Names,
  latest_batch_member_year_pairs: h143Pairs.size, target_is_mandatory: false,
  requires_forced_follow_up: false, independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H143: Team 8 Gifu scheduled lineup, completed performance and archive metadata; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: h143Names,
  latest_batch_member_year_pairs: h143Pairs.size,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  research_validation: `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}; research only, not game or browser validation`,
});
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.rows.length; summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed; summary.research_validation_failed = validation.failed;
summary.research_validation = `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}`;
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h143-sync-summary.json', {
  batch: 'H143', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources_added: batch.sources_added, claims_added: batch.claims_added, group_events_added: batch.group_events_added,
  member_topic_candidates_added: batch.member_event_rows_added, scheduled_only_rows: batch.scheduled_only_member_rows,
  completed_participant_rows: batch.confirmed_member_rows, distinct_members_with_topics: h143Names.length,
  distinct_member_year_pairs_in_batch: h143Pairs.size, deduplicated_member_year_records_added: newVerifiedPairs,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  full_denominator: null, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed, validation_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({ batch: 'H143', validator: `${validation.passed}/${checkCount}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, h143Members: h143Names.length, h143Rows: h143Members.length, completedMemberYearPairs: h143Pairs.size, deduplicatedMemberYearsAdded: newVerifiedPairs, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
