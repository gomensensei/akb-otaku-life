import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, data) => writeFileSync(resolve(root, path), JSON.stringify(data, null, 2) + '\n', 'utf8');
const splitLines = (path) => readFileSync(resolve(root, path), 'utf8').split(/\r?\n/);
const saveLines = (path, rows) => writeFileSync(resolve(root, path), rows.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
const replacePrefix = (rows, prefix, value) => {
  const index = rows.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing ${prefix} in document`);
  rows[index] = value;
};
const upsertAfterPrefix = (rows, anchorPrefix, markerPrefix, value) => {
  const old = rows.findIndex((line) => line.startsWith(markerPrefix));
  if (old >= 0) rows.splice(old, 1);
  const anchor = rows.findIndex((line) => line.startsWith(anchorPrefix));
  if (anchor < 0) throw new Error(`Missing anchor ${anchorPrefix}`);
  rows.splice(anchor + 1, 0, value, '');
};
function insertSection(text, heading, section, beforeHeading) {
  const rows = text.split(/\r?\n/);
  const oldStart = rows.findIndex((line) => line === heading);
  if (oldStart >= 0) {
    let oldEnd = rows.findIndex((line, index) => index > oldStart && line.startsWith('### '));
    if (oldEnd < 0) oldEnd = rows.length;
    rows.splice(oldStart, oldEnd - oldStart);
  }
  const anchor = rows.findIndex((line) => line === beforeHeading);
  if (anchor < 0) throw new Error(`Missing SOURCE_INVENTORY anchor ${beforeHeading}`);
  let start = anchor;
  while (start > 0 && rows[start - 1] === '') start--;
  rows.splice(start, 0, '', ...section.trim().split(/\r?\n/), '');
  return rows.join('\n').replace(/\n+$/, '') + '\n';
}

const packDir = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(packDir + '/sources.json');
const claims = readJson(packDir + '/claims.json');
const events = readJson(packDir + '/events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const batch = readJson('output/r15-h151-apply-summary.json');
if (validation.failed !== 0) throw new Error(`Refusing to sync after validator failure: ${validation.passed}/${validation.passed + validation.failed}`);
const names = ['吉川七瀬', '川原美咲'];
const packLine = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h151 = '- H151（2026-10-28）：研究2017年Team 8 CBC冠名電台，將官方3月開播公告與兩集播後資料分層。10月16日回顧記東西軍對決及東軍勝出；11月20日回顧記西軍及川原美咲首次參與電台節目。兩篇RadiChubu回顧均於2018-03-25刊載，故可確認該兩集資料，不能當2017玩家已讀網頁或證明地方接收。新增3來源／3主張／3團體事件／7筆共用成員列，涉及6人；為吉川七瀬、川原美咲各新增一個日期限定2017人年（792→794），分母unknown。所有收聽、廣播覆蓋、工作／學校時間與後來接觸分支均research-only，未改runtime／存檔／replay。詳見[H151研究稿](docs/research/akb-2017-cbc-team8-radio-h151.md)。';
const nextTask = '- [ ] 續查2017年Team 8地方媒體與KawaiianTV播後資料：找「KANSAI白書」第5／21集官方播後記錄或正式回看入口，並追官方索引中的FM GUNMA、テレビ和歌山、栃木テレビ等地域節目實際內容。CBC本批只核兩個電台回顧；不同地方台的服務區域、節目完成狀態與玩家接觸分開查，不推播出公告等於全區可收或玩家必定收聽。';

const progress = splitLines('PROGRESS.md');
progress[0] = progress[0].replace('(2026-10-27)', '(2026-10-28)');
upsertAfterPrefix(progress, '- H150（2026-10-28）', '- H151（2026-10-28）', h151);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + packLine + ' H151新增3來源／3主張／3團體事件／7個共享成員題材，新增2個已核人年（吉川七瀬、川原美咲）。');
replacePrefix(progress, '- History matrix', '- ' + matrixLine + ' H151為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-cbc-team8-radio-h151.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h151-overlay.mjs；H151 research-only。');
const progressNext = progress.findIndex((line) => line.startsWith('- [ ] 續查2017年Team 8'));
if (progressNext < 0) throw new Error('Missing active PROGRESS next-task row');
progress[progressNext] = nextTask;
replacePrefix(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
saveLines('PROGRESS.md', progress);

const tasks = splitLines('TASKS.md');
upsertAfterPrefix(tasks, '- [x] 研究2017年 M-1季軍', '- [x] H151（2026-10-28）', '- [x] ' + h151.slice('- H151（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + packLine + ' H151新增3來源／3主張／3團體事件／7個共用成員列、2個新成員人年；完整分母unknown。');
replacePrefix(tasks, '- [x] History matrix', '- [x] ' + matrixLine);
saveLines('TASKS.md', tasks);

const handoff = splitLines('CODEX_HANDOFF.md');
handoff[0] = handoff[0].replace('(2026-10-27)', '(2026-10-28)');
upsertAfterPrefix(handoff, '- H150（2026-10-28）', '- H151（2026-10-28）', h151);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + packLine + ' runtime仍沿用0.11凍結的36筆成員；H151只改研究資料與日期限定人年。');
replacePrefix(handoff, '- History matrix', '- ' + matrixLine + ' H151為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H151 apply、member-year coverage（${coverage.counts.known_verified_member_year_records}人年／分母unknown）、research validator ${validation.passed}/${validation.passed + validation.failed} PASS；研究資料與0.11凍結雜湊，不是遊戲實玩。`);
replacePrefix(handoff, '2. H69–', '2. H69–H151已核至2017年Team 8周年、分區冠名節目、AKBINGO!三番勝負、M-1年末回響及CBC電台的兩集播後資料。H151官方開播公告仍只作排程；CBC自家回顧確認10月16日與11月20日節目內容及共用出演者。不推廣播覆蓋或玩家收聽。下一步查KANSAI白書第5／21集播後資料與FM GUNMA、テレビ和歌山、栃木テレビ等地方台。');
saveLines('CODEX_HANDOFF.md', handoff);

const debug = splitLines('DEBUG_HANDOFF.md');
debug[0] = debug[0].replace('(2026-10-27)', '(2026-10-28)');
upsertAfterPrefix(debug, '- H150（2026-10-28）', '- H151（2026-10-28）', h151);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + packLine + ' runtime仍沿用0.11凍結；H151新增兩集CBC播後回顧、七筆共享題材及兩個日期限定人年。');
replacePrefix(debug, '- History matrix', '- ' + matrixLine + ' H151為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H151 apply、member-year coverage（${coverage.counts.known_verified_member_year_records}已核人年／分母unknown）、research validator ${validation.passed}/${validation.passed + validation.failed} PASS；未跑build、遊戲、browser或runtime測試。`);
replacePrefix(debug, '- 下一步：續查2017年Team 8', '- 下一步：' + nextTask.slice('- [ ] '.length));
saveLines('DEBUG_HANDOFF.md', debug);

const readme = splitLines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + packLine + ' H151研究2017 Team 8 CBC電台；新增2個日期限定人年。節目內容仍research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H151新增3來源／3主張／3團體事件／7筆共享成員題材，新增2個2017人年。官方開播公告與已播節目回顧分開；個人收聽、廣播覆蓋及回看未知。已核人年${coverage.counts.known_verified_member_year_records}、完整分母unknown。研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H151研究稿](docs/research/akb-2017-cbc-team8-radio-h151.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
replacePrefix(readme, '共用矩陣執行規則：', `共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收${validation.passed}/${validation.passed + validation.failed} PASS並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
saveLines('README.md', readme);

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const indexRows = inventory.split(/\r?\n/);
const summaryIndex = indexRows.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (summaryIndex < 0) throw new Error('Missing SOURCE_INVENTORY summary');
indexRows[0] = indexRows[0].replace('(2026-10-27)', '(2026-10-28)');
indexRows[summaryIndex] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${packLine}探索姓名不是完整roster。H34／H97及H56–H151涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、地方冠名節目與CBC電台內容。來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = indexRows.join('\n');
const h151Section = `### 2017年Team 8 CBC電台開播公告與兩集播後回顧（H151；S856–S858／C855–C857）

- [Team 8官方2017年3月月索引](https://www.akb48team8.jp/news/201703/index.php)列3月29日公告，標題預告4月3日20:00開播；連結正文未讀取，首集完成狀態及服務範圍仍未知。
- [CBC自家RadiChubu 10月16日回顧](https://radichubu.jp/akb48/contents/id=14152)及[11月20日回顧](https://radichubu.jp/akb48/contents/id=14320)均直接開啟，並分別記錄東西軍賽果與川原美咲首次參與電台節目。兩文於2018-03-25刊載，不能當作2017玩家已接觸網頁。
- 新增3來源／3主張／3團體事件／7筆共用成員列，涉及6名成員；吉川七瀬與川原美咲各新增一個日期限定2017人年（792→794），分母unknown。個人收聽、地域訊號與回放均未知；全部research-only，詳見[H151研究稿](docs/research/akb-2017-cbc-team8-radio-h151.md)。`;
inventory = insertSection(inventory, '### 2017年Team 8 CBC電台開播公告與兩集播後回顧（H151；S856–S858／C855–C857）', h151Section, '### 2017年M-1季軍ミキ與Team 8關西冠名節目的年末回響（H150；S853–S855／C853–C854）');
writeFileSync(inventoryPath, inventory, 'utf8');

const summary = readJson('output/r15-summary.json');
summary.date = '2026-10-28';
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.rows.length; summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed; summary.research_validation_failed = validation.failed;
summary.research_validation_note = 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: 0, artifact: 'output/r15/research-validation.json' };
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  unique_member_identity_records: coverage.counts.unique_member_identity_records,
  unified_member_cohort_rows: coverage.counts.unified_member_cohort_rows,
  latest_batch: 'H151: 2017 Team 8 CBC radio announcement and two confirmed episode recaps; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: [...new Set(batch.member_event_rows_added ? ['岡部麟','吉川七瀬','平野ひかる','山田菜々美','濵咲友菜','川原美咲'] : [])],
  latest_batch_member_year_pairs: 2, latest_batch_new_member_year_names: names,
  deduplicated_member_year_records_added: 2, target_is_mandatory: false, requires_forced_follow_up: false,
  independent_member_highlight_required: false, shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: 'H151: CBC radio launch notice and two source-confirmed Team 8 broadcasts; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: ['岡部麟','吉川七瀬','平野ひかる','山田菜々美','濵咲友菜','川原美咲'],
  latest_batch_member_year_pairs: 2, latest_batch_new_member_year_names: names,
  deduplicated_member_year_records_added: 2,
});
summary.compatibility = { ...summary.compatibility, v0_11_snapshot: 'output/r15/freeze-v011.json', frozen_files: 10, old_snapshots_modified: false };
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h151-sync-summary.json', {
  batch: 'H151', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','docs/research/akb-member-generation-coverage.md','output/r15-summary.json'],
  sources: sources.length, claims: claims.length, group_events: events.length,
  member_event_candidates: coverage.counts.source_member_event_candidate_rows, identities: coverage.counts.unique_member_identity_records,
  member_years: coverage.counts.known_verified_member_year_records, member_years_added: 2, member_year_names: names,
  member_year_denominator: coverage.counts.verified_member_year_denominator,
  cohort_rows: coverage.counts.unified_member_cohort_rows, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks,
  matrix_partial: matrix.counts.partial_mechanism, matrix_gaps: matrix.counts.gap,
  validator_passed: validation.passed, validator_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({ batch: 'H151', documents_updated: 8, pack: packLine, matrix: matrixLine, member_years_added: 2, names }));
