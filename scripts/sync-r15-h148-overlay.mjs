import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const packDir = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(packDir + '/sources.json');
const claims = readJson(packDir + '/claims.json');
const events = readJson(packDir + '/events.json');
const memberEvents = readJson(packDir + '/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const summary = readJson('output/r15-summary.json');
const batch = readJson('output/r15-h148-apply-summary.json');
const previousBatch = readJson('output/r15-h147-sync-summary.json');
const checkCount = validation.passed + validation.failed;
const pairSet = new Set(batch.counted_member_names.map((name) => {
  const member = coverage.members.find((row) => row.name_ja === name);
  return member?.id + ':2017';
}));
const newVerifiedPairs = coverage.counts.known_verified_member_year_records - previousBatch.member_years;
const pack = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + coverage.counts.source_member_event_candidate_rows + '成員事件候選；' +
  coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' +
  coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const matrixLine = 'History matrix ' + matrix.rows.length + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' +
  matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' +
  validation.passed + '/' + checkCount + ' ' + (validation.failed === 0 ? 'PASS' : '有失敗') +
  '（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h148 = '- H148（2026-10-28）：研究2017年Team 8「ブンブン！エイト大放送」的首日收錄訪問、深夜播出、公開錄影邀請、最終回預告、跨節目索引及年末盒裝回看。B.L.T.同期訪問轉述小栗有以、倉野尾成美、坂口渚沙、横山結衣、永野芹佳五人的個別公開想法，作同一共享題材；官方排50名Hulu會員邀請，但申請母數／中選率unknown。1月公告排10回及播後Hulu，時段25:45起跨到翌日凌晨；3月31日25:50最終回的20名名單與「ブンブン！総選挙」、「じゃあね」等仍屬預告。3月28日AKBINGO!官方索引頁cache miss，勝負unknown。VAP商品頁列12月1日盒裝日期及本編約360分鐘，不推玩家存取。新增' + batch.sources_added + '來源／' + batch.claims_added + '主張／' + batch.group_events_added + '團體事件／' + batch.member_event_rows_added + '筆成員列；五位新增日期限定2017活動切片（' + previousBatch.member_years + '→' + coverage.counts.known_verified_member_year_records + '人年），完整分母unknown。全部research-only，未改runtime／存檔／replay。詳見[H148研究稿](docs/research/akb-2017-team8-bunbun-h148.md)。';
const nextTask = '- [ ] 追查H148的3月28日AKBINGO!對決及3月31日「ブンブン！エイト大放送」有否可核完播／映後來源；若找不到，維持unknown。再研究2017年Team 8地方電視／廣播、公開舞台及回看入口，分清預告、完成與地域可及性，避免重複三周年題材。';
const applyCommand = 'node scripts/apply-akb-2017-team8-bunbun-h148.mjs';
const syncCommand = 'node scripts/sync-r15-h148-overlay.mjs';

function editLines(path, callback) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  callback(lines);
  writeFileSync(file, lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
}
function replacePrefix(lines, prefix, value) {
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error('Missing active document line: ' + prefix);
  lines[index] = value;
}
function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) {
    lines.splice(existing, 1);
    if (lines[existing] === '') lines.splice(existing, 1);
  }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error('Missing insertion anchor: ' + anchor);
  lines.splice(index + 1, 0, '', value, '');
}
function placeSectionBefore(document, heading, section, anchorHeading) {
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

editLines('PROGRESS.md', (lines) => {
  lines[0] = lines[0].replace('(2026-10-27)', '(2026-10-28)');
  upsertAfter(lines, '- H147（2026-10-28）', '- H148（2026-10-28）', h148);
  replacePrefix(lines, '- R15累積pack：', '- R15累積pack：' + pack + ' H148新增5來源／5主張／7團體事件／5筆成員列，五位具名成員各有一個日期限定2017訪問題材；完整分母unknown。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H148為research-only。');
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：' + applyCommand + '、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及' + syncCommand + '；H148 research-only。');
  const nextIndex = lines.findIndex((line) => line.startsWith('- [ ] 追查H148的3月28日'));
  if (nextIndex >= 0) lines[nextIndex] = nextTask;
  else {
    const prior = lines.findIndex((line) => line.startsWith('- [ ] 續查2017年Team 8全員'));
    if (prior < 0) throw new Error('Missing active PROGRESS next task');
    lines[prior] = nextTask;
  }
  for (const line of lines) {
    if (line.includes('研究資料驗收 **141/141 PASS**')) {
      const index = lines.indexOf(line);
      lines[index] = '- 研究資料驗收 **' + validation.passed + '/' + checkCount + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。';
      break;
    }
  }
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] 研究2017年Team 8三周年前夜祭', '- [x] H148（2026-10-28）', '- [x] ' + h148.slice('- H148（2026-10-28）：'.length));
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' H148新增5來源／5主張／7團體事件／5筆成員列，五位具名成員新增5個來源支持的2017活動切片，完整分母unknown。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  lines[0] = lines[0].replace('(2026-10-27)', '(2026-10-28)');
  upsertAfter(lines, '- H147（2026-10-28）', '- H148（2026-10-28）', h148);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime仍沿用0.11凍結的36筆成員；H148只改研究資料。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H148為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：H148 apply、member-year coverage（' + coverage.counts.known_verified_member_year_records + '人年、分母unknown）、research validator ' + validation.passed + '/' + checkCount + ' PASS及overlay sync；涵蓋研究資料、矩陣與0.11凍結雜湊，不是遊戲實玩。');
  replacePrefix(lines, '2. H69–', '2. H69–H148已核至2017年Team 8周年及「ブンブン！エイト大放送」媒體入口。H148記五位成員的同期公開訪問、Hulu會員50名邀請、預告最終回20人名單、NTV節目索引及VAP盒裝商品；最終回／對決結果與個人收視unknown。下一步追查映後來源，再查2017年Team 8地方媒體及公開舞台。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  lines[0] = lines[0].replace('(2026-10-27)', '(2026-10-28)');
  upsertAfter(lines, '- H147（2026-10-28）', '- H148（2026-10-28）', h148);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime仍沿用0.11凍結；H148新增五位成員共享公開訪問題材、節目排期與預定名單。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H148為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：H148 apply、member-year coverage（' + coverage.counts.known_verified_member_year_records + '已核人年／分母unknown）、research validator ' + validation.passed + '/' + checkCount + ' PASS及overlay sync；未跑build、遊戲、browser或runtime測試。');
  replacePrefix(lines, '- 下一步：續查2017年Team 8全員', '- 下一步：' + nextTask.slice('- [ ] '.length));
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + ' H148研究Team 8首日收錄訪問、深夜排期、Hulu邀請、最終回預告及年末回看；research-only，未接runtime／存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H148新增5來源／5主張／7團體事件／5筆成員訪問列。最終回20人名單僅是預告，公開錄影中選率、NTV映後結果、地域收訊、Hulu可及性及玩家回看unknown。已核人年' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。研究validator ' + validation.passed + '/' + checkCount + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H148研究稿](docs/research/akb-2017-team8-bunbun-h148.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
  replacePrefix(lines, '共用矩陣執行規則：', '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收' + validation.passed + '/' + checkCount + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[0] = inventoryLines[0].replace('(2026-10-27)', '(2026-10-28)');
inventoryLines[current] = '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + pack + '探索姓名不是完整roster。H34／H97及H56–H148涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、初日與後續區域活動。來源不足時共享團體題材或保留缺口。' + matrixLine + '來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。';
let updatedInventory = inventoryLines.join('\n');
const heading = '### 2017年Team 8「ブンブン！エイト大放送」公開錄影、深夜播出與年末盒裝回看（H148；S845–S849／C845–C849）';
const section = `### 2017年Team 8「ブンブン！エイト大放送」公開錄影、深夜播出與年末盒裝回看（H148；S845–S849／C845–C849）

- [B.L.T.web同期訪問](https://bltweb.jp/2017/01/25/akb48-%E3%83%81%E3%83%BC%E3%83%A0%EF%BC%98%E3%81%AE%E5%86%A0%E7%95%AA%E7%B5%84%E3%82%B9%E3%82%BF%E3%83%BC%E3%83%88%EF%BC%81%E3%80%80%E5%80%89%E9%87%8E%E5%B0%BE%E3%80%8C%E7%95%AA%E7%B5%84%E3%81%A8/)刊於1月25日，報道首日收錄後的角色短劇、歌曲、舞蹈、遊戲和五位成員公開想法；只作一個共享訪問題材，不當成每集出演表。
- [Team 8官方排期／公開錄影邀請](https://www.akb48team8.jp/news/list/20170116-199726368357871.php)列每週五25:45起全10回、首回另排26:10及播後Hulu配信；第二輪招募50名Hulu會員公開錄影邀請，申請母數與中選率未公布。
- [Team 8官方最終回預告](https://www.akb48team8.jp/news/list/20170330-718801005533608.php)排3月31日25:50、列20名預定出演及「ブンブン！総選挙」、「じゃあね」等段落。全部仍是預告，不補結果、落淚對象或完成播放。
- [日本テレビAKBINGO! 3月28日索引](https://www.ntv.co.jp/AKBINGO/onair/2017/03/28/)列Team 8對決及食物挑戰；本次只讀到官方索引，原頁cache miss，勝負unknown。
- [VAP官方盒裝商品頁](https://www.vap.co.jp/akb48/)列12月1日發售、四枚裝、本編約360分鐘與特典影像；未確認庫存、地域供應及玩家購買／觀看。
- 新增5來源／5主張／7團體事件／5筆成員列，五位具名成員分享一項2017同期訪問題材；已核人年去重增加${newVerifiedPairs}（${previousBatch.member_years}→${coverage.counts.known_verified_member_year_records}），完整分母unknown。全部research-only；詳見[H148研究稿](docs/research/akb-2017-team8-bunbun-h148.md)。`;
updatedInventory = placeSectionBefore(updatedInventory, heading, section, '### 2017年Team 8三周年前夜祭、AKB48劇場47人集結與五位成員初出演（H147；S839–S844／C839–C844）');
writeFileSync(inventoryPath, updatedInventory.replace(/\n+$/, '') + '\n', 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H148: Team 8 Bunbun! first-recording interviews, late-night/Hulu access, finale schedule and box listing; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: batch.counted_member_names,
  latest_batch_member_year_pairs: pairSet.size, deduplicated_member_year_records_added: newVerifiedPairs,
  target_is_mandatory: false, requires_forced_follow_up: false, independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap, history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H148: Team 8 media access and finale schedules, five attributed public interview topics and optional later product; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: batch.counted_member_names,
  latest_batch_member_year_pairs: pairSet.size, deduplicated_member_year_records_added: newVerifiedPairs,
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
writeJson('output/r15-h148-sync-summary.json', {
  batch: 'H148', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records,
  member_years_added: newVerifiedPairs, member_year_denominator: coverage.counts.verified_member_year_denominator,
  cohort_rows: coverage.counts.unified_member_cohort_rows, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks,
  matrix_partial: matrix.counts.partial_mechanism, matrix_gaps: matrix.counts.gap,
  validator_passed: validation.passed, validator_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({ batch: 'H148', documents_updated: 7, pack, matrix: matrixLine, new_member_years: newVerifiedPairs, counted_member_names: batch.counted_member_names }));
