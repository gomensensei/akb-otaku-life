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
const batch = read('output/r15-h135-apply-summary.json');
const checks = validation.passed + validation.failed;
const h135Members = memberEvents.filter((row) => row.id.includes('h135'));
const h135Names = [...new Set(h135Members.map((row) => row.member_name_ja))];
const h135MemberYearPairs = new Set(h135Members.map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`));
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h135 = `H135（2026-10-27）：沿Team 8首輪全國巡演追到石川首演、兵庫追加站及結成一周年。官方維護型檔案把最初五站標為「公演終了」，但逐項更新日期未知，不倒推為當年粉絲已知；石川12月23日兩場、16名出演者、滿場說法及手機拍攝段落，均按完場報告歸因。2015年1月以山田菜々美立牌公布神戶第六站，3月8日完成報告稱約2,000人並列16名出演者；一周年分開2月預告與4月完成，報告記全體47人集結、46人短劇、10人新曲首次披露及具名演出角色。另記100頁紀念書的價格及預定銷售路徑為可選後看。新增7來源／9主張／7團體事件／45筆成員題材，涉及${h135Names.length}名成員及${h135MemberYearPairs.size}組成員×年份；太田奈緒進入既有統一チーム8身份表，只保留日期限定活動，正式在籍起訖仍unknown。舞台插曲不轉成懲罰；無票、無假、遠方、只看回顧、延後入坑或略過都可成立。research-only，未改runtime／存檔／replay。詳見[H135 Team 8巡演與周年研究](docs/research/akb-2014-15-team8-tour-and-anniversary-h135.md)。`;

function editLines(path, callback) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  callback(lines);
  writeFileSync(file, lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
}
function replacePrefix(lines, prefix, value) {
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  const index = lines.findIndex((line) => prefixes.some((candidate) => line.startsWith(candidate)));
  if (index < 0) throw new Error(`Missing document prefix: ${prefixes.join(' or ')}`);
  lines[index] = value;
}
function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) { lines[existing] = value; return; }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error(`Missing insertion anchor: ${anchor}`);
  lines.splice(index + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '- H134（2026-10-27）', '- H135（2026-10-27）', `- ${h135}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H135新增7來源／9主張／7團體事件／45筆成員題材。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H135為research-only。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2014-15-team8-tour-h135.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H135新增7來源／9主張／7團體事件／45筆成員題材。');
  replacePrefix(lines, ['- [ ] 延伸2014–2015', '- [ ] 沿2008–2010', '- [ ] 延伸2008–2010'], '- [ ] 延伸Team 8 2014–2015巡演其他站與地方後續：逐站找官方完成回顧、具名出演範圍及活動日期；只在來源支持時增加共享題材，保留未知cast、日期切片與後看路徑。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H134（2026-10-27）', '- [x] H135（2026-10-27）', `- [x] ${h135}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} H135新增7來源／9主張／7團體事件／45筆成員題材；完整分母unknown。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H134（2026-10-27）', '- H135（2026-10-27）', `- ${h135}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime沿用0.11凍結的36筆成員；H135只增加研究資料，不改runtime／存檔／replay。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H135為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2014-15-team8-tour-h135.mjs`、`node scripts/build-member-year-coverage.mjs`及`node scripts/validate-r15-research.mjs`；研究validator 135/135 PASS。未跑runtime/build/game/browser測試。');
  replacePrefix(lines, ['2. H69–H'], '2. H69–H135已核單曲／選拔、劇場、媒體、地域接觸、票務與成員職涯；H134–H135補Team 8地域招募、地方站、首輪巡演及周年舞台工作。維護型巡演索引的「公演終了」不倒推成當年知識；個人角色只在所屬場次記錄。下一步沿巡演其他站找完成報告與可核名單；研究稿不是已實裝玩法。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H134（2026-10-27）', '- H135（2026-10-27）', `- ${h135}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime沿用0.11凍結的36名既有成員；完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H135為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2014-15-team8-tour-h135.mjs`、`node scripts/build-member-year-coverage.mjs`及`node scripts/validate-r15-research.mjs`；研究validator 135/135 PASS。沒有跑runtime/build/game/browser測試。');
  replacePrefix(lines, '- 下一步：', '- 下一步：續查Team 8首輪巡演其餘站次的已完成演出報告、場次名單與後續地方站；維護型檔案的完成標記缺少逐項更新日，不可倒推玩家當年已知。成員資料維持統一表格和日期限定存在切片。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack}H135新增7來源／9主張／7團體事件／45筆成員題材。巡演公告、完成回顧、具名舞台角色及後來商品分開記錄；研究未接runtime／存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為${pack}H135補Team 8首輪巡演完成回顧、兵庫加場及一周年舞台事件。官方維護頁更新日期不逐項列明；成員日期只表示來源支持的活動，不代表連續在籍或玩家親歷。1–22期、1.5期、Team 8及選秀仍使用統一成員／年度資料表。研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : 'FAIL'}（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H135 Team 8巡演與周年研究](docs/research/akb-2014-15-team8-tour-and-anniversary-h135.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H135涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演與周年。H128–H135皆為research-only；來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const heading = '### 2014–2015年Team 8首輪巡演、兵庫加場及結成一周年（H135；S782–S788／C771–C779）';
const section = `${heading}\n\n- 官方維護型巡演檔案把最初五站標為「公演終了」，但逐項更新日期未知。石川首場與兵庫場使用完場報告，分別列兩場16人及一場16人出演名單、公開舞台角色與報告口徑；甲府公布的兵庫站只見山田菜々美立牌，不當作本人出席。\n- 一周年分開預告與完成報告；官方回顧記全體47人集結、46人參與短劇、10人首次披露新曲及明確具名的舞台工作。100頁紀念書1,000円未稅與預定發售點作可選後看，不推定玩家購買。新增7來源／9主張／7團體事件／45筆成員題材，涉及${h135Names.length}名成員；活動存在只加日期切片。詳見[H135研究稿](docs/research/akb-2014-15-team8-tour-and-anniversary-h135.md)。\n\n`;
if (!inventory.includes(heading)) {
  const anchor = '### 2014年Team 8按都道府縣招募、地方活動及首輪全國巡演（H134；S769–S781／C761–C770）';
  const index = inventory.indexOf(anchor);
  if (index < 0) throw new Error('Missing H134 SOURCE_INVENTORY anchor');
  inventory = `${inventory.slice(0, index)}${section}${inventory.slice(index)}`;
} else {
  const index = inventory.indexOf(heading);
  const next = inventory.indexOf('\n### ', index + heading.length);
  inventory = next < 0 ? `${inventory.slice(0, index)}${section}` : `${inventory.slice(0, index)}${section}${inventory.slice(next + 1)}`;
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H135: Team 8 first-tour Ishikawa and Hyogo completed-show reports, anniversary performance and optional book; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_member_names: h135Names,
  latest_batch_member_year_pairs: h135MemberYearPairs.size,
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
  latest_batch: 'H135: Team 8 tour reports, anniversary stage roles, unified identity and date-only public presence; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_member_names: h135Names,
  latest_batch_member_year_pairs: h135MemberYearPairs.size,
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
writeJson('output/r15-h135-sync-summary.json', {
  batch: 'H135',
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'],
  sources_added: batch.sources_added,
  claims_added: batch.claims_added,
  group_events_added: batch.group_events_added,
  member_topic_candidates_added: batch.member_event_rows_added,
  distinct_members_with_topics: h135Names.length,
  distinct_member_year_pairs_in_batch: h135MemberYearPairs.size,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  full_denominator: null,
  matrix_rows: matrix.rows.length,
  matrix_checks: matrix.counts.checks,
  matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed,
  validation_failed: validation.failed,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H135', validator: `${validation.passed}/${checks}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, h135Members: h135Names.length, h135MemberYearPairs: h135MemberYearPairs.size, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
