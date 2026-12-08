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
const batch = readJson('output/r15-h144-apply-summary.json');
const previousBatch = readJson('output/r15-h143-sync-summary.json');
const checkCount = validation.passed + validation.failed;
const h144Members = memberEvents.filter((row) => row.id.includes('h144'));
const h144Names = [...new Set(h144Members.map((row) => row.member_name_ja))];
const h144Pairs = new Set(h144Members.filter((row) => row.member_year_counted).map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`));
const newVerifiedPairs = coverage.counts.known_verified_member_year_records - previousBatch.known_verified_member_year_records;
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h144 = `H144（2026-10-28）：沿Team 8官方巡演索引把岐阜之後的2016-03-05新潟站接上。官方2月10日列16名預定者與可能缺席提示；3月9日完場回顧確認同一16名主cast，另把横山結衣列為部分協助出演。官方記錄佐藤栞的家鄉主場／Center題材、AKBINGO! CUP ダンスロワイヤル關聯表演、數個MC單元及兩封公開來信；不把媒體收視或普遍飯圈反應當成事實。官方月索引另列3月9日ツアーノート及3月10日兩個照片入口，連結正文未核。名單中的「北玲奈」沿既有統一身份映射至canonical「北玲名」，不新增人物。新增${batch.sources_added}來源／${batch.claims_added}主張／${batch.group_events_added}團體事件／${batch.member_event_rows_added}筆成員列（${batch.scheduled_only_member_rows}預告未確認、${batch.confirmed_member_rows}完場確認）；17個已確認日期切片中去重新增${newVerifiedPairs}組人年（${previousBatch.known_verified_member_year_records}→${coverage.counts.known_verified_member_year_records}），完整分母unknown。全部research-only，未改runtime／存檔／replay。詳見[H144研究稿](docs/research/akb-2016-team8-niigata-tour-h144.md)。`;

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
  upsertAfter(lines, '- H143（2026-10-28）', '- H144（2026-10-28）', `- ${h144}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H144新增3來源／4主張／4團體事件／33筆成員列；只有完場17筆計活動日證據，預告16筆不計；去重新增${newVerifiedPairs}組人年，完整分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H144為research-only。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2016-team8-niigata-h144.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-h144-overlay.mjs`；H144 research-only。');
  const nextTask = '- [ ] 沿Team 8官方巡演索引研究2016年4月2–3日沖縄結成2周年特別公演：分開預告、兩日出演／缺席與完場回顧，再核後續媒體入口及未知票務。';
  const taskPrefix = ['- [ ] 沿Team 8官方巡演索引延伸2016年岐阜之後', '- [ ] 沿Team 8官方巡演索引研究2016年4月2–3日沖縄結成2周年'].find((prefix) => lines.some((line) => line.startsWith(prefix)));
  if (!taskPrefix) throw new Error('Missing active Team 8 tour continuation task');
  replacePrefix(lines, taskPrefix, nextTask);
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H143（2026-10-28）', '- [x] H144（2026-10-28）', `- [x] ${h144}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} H144新增3來源／4主張／4團體事件／33成員列，17個完場日期切片去重新增${newVerifiedPairs}人年；完整分母unknown。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H143（2026-10-28）', '- H144（2026-10-28）', `- ${h144}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime仍沿用0.11凍結的36筆成員；H144只改研究資料。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H144為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：H144 apply、member-year coverage（${coverage.counts.known_verified_member_year_records}人年、分母unknown）、research validator ${validation.passed}/${checkCount} PASS；涵蓋資料引用、矩陣及0.11凍結雜湊，不是遊戲實玩。`);
  replacePrefix(lines, '2. H69–', '2. H69–H144已核至2016年3月5日Team 8新潟站；2月10日預告16人與完場16人分開，横山結衣是另列協助出演。官方月索引只證明3月9日ツアーノート及3月10日兩個照片入口標題／日期。官方頁面姓名表記「北玲奈」沿canonical既有身份映射「北玲名」。下一步研究2016年4月沖縄結成2周年特別公演，再沿交接追媒體接觸與地方生活條件；research-only不是可玩。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H143（2026-10-28）', '- H144（2026-10-28）', `- ${h144}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime仍沿用0.11凍結；H144保留16筆scheduled-only與17筆完場共享團體題材。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H144為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：H144 apply、member-year coverage（${coverage.counts.known_verified_member_year_records}已核人年／分母unknown）及research validator ${validation.passed}/${checkCount} PASS；未跑build、遊戲、browser或runtime測試。`);
  const nextStep = '- 下一步：沿官方Team 8巡演索引核2016-04-02／03沖縄結成2周年特別公演的活動公告、兩日出演名單、後續完場報告與媒體入口；日期／活動規則要分層，不推玩家入場。';
  const nextPrefix = ['- 下一步：沿官方Team 8巡演索引核2016岐阜之後', '- 下一步：沿官方Team 8巡演索引核2016-04-02／03沖縄'].find((prefix) => lines.some((line) => line.startsWith(prefix)));
  if (!nextPrefix) throw new Error('Missing active DEBUG_HANDOFF next step');
  replacePrefix(lines, nextPrefix, nextStep);
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack} H144新增新潟預告／完場名單及官方活動索引；research-only，未接runtime／存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H144核實2016年2月10日預告、3月5日新潟完場、佐藤栞／AKBINGO! CUP舞台題材及3月9–10日後續索引。預告16人與完場16名主cast＋協助出演横山結衣分開；來源中的「北玲奈」映射至既有canonical身份「北玲名」。已核人年${coverage.counts.known_verified_member_year_records}、完整分母unknown。研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H144研究稿](docs/research/akb-2016-team8-niigata-tour-h144.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H144涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、初日與後續區域活動。來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const heading = '### 2016年Team 8新潟県巡演預告、完場與事後追看入口（H144；S824–S826／C823–C826）';
const section = `${heading}\n\n- [官方出演名單預告](https://www.akb48team8.jp/news/kanto/20160210-086941123478229.php)於2016-02-10列16名預定出演者，並提醒可能因健康因素缺席；售票詳細當時另待公告。\n- [官方完場回顧](https://www.akb48team8.jp/report/kanto/20160309-720603639326960.php)確認3月5日新潟県民会館公演，列出相同16名主cast，另列協助出演的横山結衣。佐藤栞、舞台競賽關聯、MC及來信片段均只作官方公開舞台摘要。\n- [官方2016年3月活動索引](https://www.akb48team8.jp/report/201603/index.php)列3月9日ツアーノート和3月10日兩個照片入口；索引之外的正文、照片、攝影者和玩家閱覽未核。來源姓名「北玲奈」沿canonical「北玲名」處理，不新增成員身份。\n- 新增3來源／4主張／4團體事件／33筆成員列（16預告候選不計活動、17名完場參與者計日期切片）；涉及${h144Names.length}名，去重新增${newVerifiedPairs}個已核人年（${previousBatch.known_verified_member_year_records}→${coverage.counts.known_verified_member_year_records}），分母unknown。research-only，未改runtime／存檔／replay。詳見[H144研究稿](docs/research/akb-2016-team8-niigata-tour-h144.md)。\n\n`;
inventory = placeSectionAfter(inventory, heading, section, '### 2016年Team 8岐阜県巡演預告、完場與後續資訊入口（H143；S821–S823／C819–C822）');
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H144: Team 8 Niigata scheduled lineup, completed show and metadata-only follow-up entries; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: h144Names,
  latest_batch_member_year_pairs: h144Pairs.size, target_is_mandatory: false,
  requires_forced_follow_up: false, independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H144: Team 8 Niigata scheduled lineup, completed performance and archive metadata; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: h144Names,
  latest_batch_member_year_pairs: h144Pairs.size,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  research_validation: `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}; research only, not game or browser validation`,
});
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.rows.length; summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed; summary.research_validation_failed = validation.failed;
summary.research_validation = `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}`;
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h144-sync-summary.json', {
  batch: 'H144', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources_added: batch.sources_added, claims_added: batch.claims_added, group_events_added: batch.group_events_added,
  member_topic_candidates_added: batch.member_event_rows_added, scheduled_only_rows: batch.scheduled_only_member_rows,
  completed_participant_rows: batch.confirmed_member_rows, distinct_members_with_topics: h144Names.length,
  distinct_member_year_pairs_in_batch: h144Pairs.size, deduplicated_member_year_records_added: newVerifiedPairs,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  full_denominator: null, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed, validation_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({ batch: 'H144', validator: `${validation.passed}/${checkCount}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, h144Members: h144Names.length, h144Rows: h144Members.length, completedMemberYearPairs: h144Pairs.size, deduplicatedMemberYearsAdded: newVerifiedPairs, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
