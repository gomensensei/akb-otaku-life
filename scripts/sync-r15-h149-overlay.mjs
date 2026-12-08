import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const packDir = 'data/research/2026-10-25-akb-milestones';
const sources = read(packDir + '/sources.json');
const claims = read(packDir + '/claims.json');
const events = read(packDir + '/events.json');
const memberEvents = read(packDir + '/member-events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const summary = read('output/r15-summary.json');
const batch = read('output/r15-h149-apply-summary.json');
const memberNames = ['永野芹佳', '太田奈緒', '山田菜々美', '山本瑠香', '大西桃香', '濵咲友菜'];
const previousMemberYears = coverage.counts.known_verified_member_year_records - 4;
const pack = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + coverage.counts.source_member_event_candidate_rows + '成員事件候選；' +
  coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' +
  coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const matrixLine = 'History matrix ' + matrix.rows.length + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' +
  matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' +
  validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : '有失敗') +
  '（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h149 = '- H149（2026-10-28）：研究Team 8與AKBINGO!三番勝負後續、關西首個分區冠名節目及第5集預告。日本テレビ6月27日頁記錄Team 8獲勝、オードリー接任MC；若林推しメン未具名。3月28日預告與6月27日頁都提及三番勝負及MC，但日期關係未解，不推延期／重賽或精確比賽日。Team 8官方2月23日公布隔週播出的KawaiianTV節目與六位府縣代表，六人各有一筆同一公告內的公開意氣；4月26日第5集預告列5月1日排期和預定成員，未當作完播。新增3來源／3主張／3團體事件／6筆成員列；其中四位新增日期限定2017人年（' + previousMemberYears + '→' + coverage.counts.known_verified_member_year_records + '），永野芹佳與山田菜々美已有當年切片。完整分母unknown。KawaiianTV資格、地域收視及玩家觀看均未知；全部research-only，未改runtime／存檔／replay。詳見[H149研究稿](docs/research/akb-2017-team8-bunbun-results-and-kansai-h149.md)。';
const nextTask = '- [ ] 續查2017年Team 8關西節目及其他地方媒體的完播／映後／回看紀錄，優先找H149第5集結果或具名內容、地方電視／廣播與公開舞台。分開節目預告、實際結果、服務可及性；不推定地域收訊或玩家觀看，也避免重複三周年與H148首日訪問題材。';
const applyCommand = 'node scripts/apply-akb-2017-team8-results-kansai-h149.mjs';
const syncCommand = 'node scripts/sync-r15-h149-overlay.mjs';

function readLines(path) { return readFileSync(resolve(root, path), 'utf8').split(/\r?\n/); }
function writeLines(path, lines) { writeFileSync(resolve(root, path), lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8'); }
function replacePrefix(lines, prefix, value) {
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error('Missing active document line: ' + prefix);
  lines[index] = value;
}
function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) lines.splice(existing, 1);
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error('Missing insertion anchor: ' + anchor);
  lines.splice(index + 1, 0, value, '');
}
function insertBeforeHeading(document, heading, section, anchorHeading) {
  const lines = document.split(/\r?\n/);
  const oldStart = lines.findIndex((line) => line === heading);
  if (oldStart >= 0) {
    let oldEnd = lines.findIndex((line, index) => index > oldStart && line.startsWith('### '));
    if (oldEnd < 0) oldEnd = lines.length;
    lines.splice(oldStart, oldEnd - oldStart);
  }
  const anchor = lines.findIndex((line) => line === anchorHeading);
  if (anchor < 0) throw new Error('Missing SOURCE_INVENTORY anchor: ' + anchorHeading);
  const before = lines.slice(0, anchor);
  while (before.length > 0 && before.at(-1) === '') before.pop();
  return [...before, '', ...section.trim().split(/\r?\n/), '', ...lines.slice(anchor)].join('\n');
}

const progress = readLines('PROGRESS.md');
progress[0] = progress[0].replace('(2026-10-27)', '(2026-10-28)');
upsertAfter(progress, '- H148（2026-10-28）', '- H149（2026-10-28）', h149);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + pack + ' H149新增3來源／3主張／3團體事件／6筆成員列；四個新2017人年，其餘兩人補充共享題材。完整分母unknown。');
replacePrefix(progress, '- History matrix', '- ' + matrixLine + ' H148與H149均為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：' + applyCommand + '、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及' + syncCommand + '；H149 research-only。');
const oldNext = progress.findIndex((line) => line.startsWith('- [ ] 追查H148的3月28日'));
if (oldNext >= 0) progress[oldNext] = nextTask;
else {
  const next = progress.findIndex((line) => line.startsWith('- [ ] 續查2017年Team 8地方電視'));
  if (next < 0) throw new Error('Missing active PROGRESS next task');
  progress[next] = nextTask;
}
const validationLine = progress.findIndex((line) => line.startsWith('- 研究資料驗收 **'));
if (validationLine >= 0) progress[validationLine] = '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。';
writeLines('PROGRESS.md', progress);

const tasks = readLines('TASKS.md');
upsertAfter(tasks, '- [x] 研究2017年Team 8「ブンブン！エイト大放送」', '- [x] H149（2026-10-28）', '- [x] ' + h149.slice('- H149（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + pack + ' H149新增3來源／3主張／3團體事件／6筆成員列，四個新2017人年，完整分母unknown。');
replacePrefix(tasks, '- [x] History matrix', '- [x] ' + matrixLine);
writeLines('TASKS.md', tasks);

const handoff = readLines('CODEX_HANDOFF.md');
handoff[0] = handoff[0].replace('(2026-10-27)', '(2026-10-28)');
upsertAfter(handoff, '- H148（2026-10-28）', '- H149（2026-10-28）', h149);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + pack + ' runtime仍沿用0.11凍結的36筆成員；H149只改研究資料。');
replacePrefix(handoff, '- History matrix', '- ' + matrixLine + ' H149為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H149 apply、member-year coverage（' + coverage.counts.known_verified_member_year_records + '人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS及overlay sync；研究資料與0.11凍結雜湊，不是遊戲實玩。');
replacePrefix(handoff, '2. H69–', '2. H69–H149已核至2017年Team 8周年、冠名節目、AKBINGO!節目索引結果與首個關西分區節目。H149確認六月頁報道Team 8勝出、オードリー接任MC，並補六位關西成員公告日公開意氣；三月預告與六月頁日期關係未解，第5集仍是預告。下一步追查關西白書後續實際播出／地方媒體內容與回看，不推服務可及性或玩家觀看。');
writeLines('CODEX_HANDOFF.md', handoff);

const debug = readLines('DEBUG_HANDOFF.md');
debug[0] = debug[0].replace('(2026-10-27)', '(2026-10-28)');
upsertAfter(debug, '- H148（2026-10-28）', '- H149（2026-10-28）', h149);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime仍沿用0.11凍結；H149新增2017節目結果、關西區域節目公告與六筆共享公開說法。');
replacePrefix(debug, '- History matrix', '- ' + matrixLine + ' H149為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H149 apply、member-year coverage（' + coverage.counts.known_verified_member_year_records + '已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS及overlay sync；未跑build、遊戲、browser或runtime測試。');
const debugNext = debug.findIndex((line) => line.startsWith('- 下一步：追查H148的3月28日'));
if (debugNext >= 0) debug[debugNext] = '- 下一步：' + nextTask.slice('- [ ] '.length);
writeLines('DEBUG_HANDOFF.md', debug);

const readme = readLines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + pack + ' H149研究AKBINGO!三番勝負結果及Team 8關西限定冠名節目；全部research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H149新增3來源／3主張／3團體事件／6筆成員公開意氣列。NTV六月頁報Team 8勝出、オードリー接任MC，但與三月預告的日期關係仍未知；關西節目實際完播、KawaiianTV資格／地域可及性及玩家觀看未知。已核人年' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H149研究稿](docs/research/akb-2017-team8-bunbun-results-and-kansai-h149.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
replacePrefix(readme, '共用矩陣執行規則：', '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
writeLines('README.md', readme);

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[0] = inventoryLines[0].replace('(2026-10-27)', '(2026-10-28)');
inventoryLines[current] = '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + pack + '探索姓名不是完整roster。H34／H97及H56–H149涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、冠名節目、三番勝負、地方內容與回看入口。來源不足時共享團體題材或保留缺口。' + matrixLine + '來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。';
const section = `### 2017年Team 8《AKBINGO!》三番勝負結果與關西分區冠名節目（H149；S850–S852／C850–C852）

- [日本テレビ3月28日預告](https://www.ntv.co.jp/AKBINGO/onair/2017/03/28/)及[6月27日節目頁](https://www.ntv.co.jp/AKBINGO/onair/2017/06/27/)分別記三番勝負預告與Team 8勝出、オードリー接任MC；官方未交代日期間關係，若林推しメン未具名。
- [Team 8關西節目公告](https://www.akb48team8.jp/news/kansai/20170223-263116116859709.php)稱「KANSAI白書」為Team 8首個分區冠名節目，排定3月6日開播及隔週一播出，列六位府縣代表與ミキ主持，並逐一刊出六人公開意氣。六筆只共享一個公告題材和日期限定活動切片。
- [第5集預告](https://www.akb48team8.jp/news/kansai/20170426-657585409789699.php)排5月1日19:00，預告橡筋反應和府縣無反應對決；六人只在scheduled roster，未確認完播、結果、地域收視或玩家觀看。
- 新增3來源／3主張／3團體事件／6筆共享成員題材；新增4個來源支持的2017人年（${previousMemberYears}→${coverage.counts.known_verified_member_year_records}）。完整分母unknown；全部research-only，詳見[H149研究稿](docs/research/akb-2017-team8-bunbun-results-and-kansai-h149.md)。`;
const heading = '### 2017年Team 8《AKBINGO!》三番勝負結果與關西分區冠名節目（H149；S850–S852／C850–C852）';
inventory = insertBeforeHeading(inventory, heading, section, '### 2017年Team 8「ブンブン！エイト大放送」公開錄影、深夜播出與年末盒裝回看（H148；S845–S849／C845–C849）');
writeFileSync(inventoryPath, inventory.replace(/\n+$/, '') + '\n', 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H149: AKBINGO! result report, Team 8 Kansai area programme and six shared public aspirations; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: memberNames,
  latest_batch_member_year_pairs: 6, deduplicated_member_year_records_added: 4,
  target_is_mandatory: false, requires_forced_follow_up: false, independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap, history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H149: NTV three-round result, Kansai regional programme announcement, six attributed public statements and a scheduled episode preview; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: memberNames,
  latest_batch_member_year_pairs: 6, deduplicated_member_year_records_added: 4,
});
summary.date = '2026-10-28';
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.rows.length; summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed; summary.research_validation_failed = validation.failed;
summary.research_validation_note = 'R15 research-data integrity, matrix and frozen-0.11 checks only; not gameplay verification.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: validation.failed === 0 ? 'PASS' : 'FAIL', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
summary.compatibility = { ...summary.compatibility, v0_11_snapshot: 'output/r15/freeze-v011.json', frozen_files: 10, old_snapshots_modified: false };
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h149-sync-summary.json', {
  batch: 'H149', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','docs/research/akb-member-generation-coverage.md','output/r15-summary.json'],
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records,
  member_years_added: 4, member_year_denominator: coverage.counts.verified_member_year_denominator,
  cohort_rows: coverage.counts.unified_member_cohort_rows, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks,
  matrix_partial: matrix.counts.partial_mechanism, matrix_gaps: matrix.counts.gap,
  validator_passed: validation.passed, validator_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({ batch: 'H149', documents_updated: 8, pack, matrix: matrixLine, new_member_years: 4, member_names: memberNames }));
