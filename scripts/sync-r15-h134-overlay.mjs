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
const batch = read('output/r15-h134-apply-summary.json');
const checks = validation.passed + validation.failed;
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h134 = `H134（2026-10-27）：研究2014年Team 8地域入口：按居住都道府縣招募、Mega Web公開、熊本／德島／靜岡／長野四縣免費活動排程、三劇場完成公演、幕張夏祭り、地方節目、服部有菜岐阜代表首次亮相，以及首輪全國巡演的公布與會員先行票務。地方活動只有熊本起點獲後來官方回顧確認；另三站保留完成狀態缺口。新增13來源／10主張／9團體事件／2成員題材，服部有菜與山本亜依各加一個日期限定2014人年，沒有推定正式入團或離隊區間；巡演票價3,800円與申請抽選規則不等於中選率或玩家出席。研究情境保留地域、學業、輪班、家庭、交通、稍後回看與略過選項，research-only，未改runtime／存檔／replay。詳見[H134 Team 8地域研究](docs/research/akb-2014-team8-regional-launch-h134.md)。`;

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
  upsertAfter(lines, '- H133（2026-10-27）', '- H134（2026-10-27）', `- ${h134}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H134新增13來源／10主張／9團體事件／2成員候選，新增2個日期限定人年。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H134為research-only。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2014-team8-regional-h134.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H134新增13來源／10主張／9團體事件／2成員候選及2日期限定人年。');
  replacePrefix(lines, ['- [ ] 延伸2014–2015', '- [ ] 沿2008–2010', '- [ ] 延伸2008–2010'], '- [ ] 延伸2014–2015 Team 8地域巡演及成員公開活動；核對公告與實際完成狀態、逐場名單和成員有效日期，只共享有來源支持的團體題材，保留未知及略過／延後接觸分支。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H133（2026-10-27）', '- [x] H134（2026-10-27）', `- [x] ${h134}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} H134新增13來源／10主張／9團體事件／2成員候選、2個日期限定人年；完整分母unknown。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H133（2026-10-27）', '- H134（2026-10-27）', `- ${h134}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime沿用0.11凍結的36筆成員；H134只新增研究資料，不改runtime／存檔／replay。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H134為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2014-team8-regional-h134.mjs`、`node scripts/build-member-year-coverage.mjs`及`node scripts/validate-r15-research.mjs`；研究validator 134/134 PASS。未跑runtime/build/game/browser測試。');
  replacePrefix(lines, ['2. H69–H', '2. H69–H133', '2. H69–H132'], '2. H69–H134已核重要單曲／選拔、劇場、媒體、地域接觸、票務與成員職涯；H134建立Team 8按都道府縣招募、公開、地方活動、劇場出張與首輪巡演的來源鏈。只將熊本起點及三劇場完成記為已確認，其他地方場保留缺口。下一步逐場追Team 8 2014–2015巡演及有來源的成員公開題材；研究稿不是已實裝玩法。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H133（2026-10-27）', '- H134（2026-10-27）', `- ${h134}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime沿用0.11凍結的36名既有成員；完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H134為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2014-team8-regional-h134.mjs`、`node scripts/build-member-year-coverage.mjs`及`node scripts/validate-r15-research.mjs`；研究validator 134/134 PASS。沒有跑runtime/build/game/browser測試。');
  replacePrefix(lines, '- 下一步：', '- 下一步：續查Team 8 2014–2015地方巡演已完成場次、可核名單與個別公開活動。H134地方活動中只有熊本起點獲回顧確認；勿把其他三縣預告名單當最終出演，也勿把會員先行抽選寫成已知中選率。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack}H134新增13來源／10主張／9團體事件／2成員候選與2個日期限定人年。Team 8地方活動、三劇場完成紀錄與巡演票務分開記錄；研究未接runtime／存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為${pack}H134補2014年Team 8地域招募、地方活動與首輪全國巡演的來源鏈。三個地方活動完成狀態仍未逐一核實；成員日期只表示有來源的公開活動。1–22期、1.5期、Team 8及選秀仍使用統一成員／年度資料表。研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : 'FAIL'}（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H134 Team 8地域研究](docs/research/akb-2014-team8-regional-launch-h134.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H134涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8地域巡演。H128–H134皆為research-only；來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const heading = '### 2014年Team 8按都道府縣招募、地方活動及首輪全國巡演（H134；S769–S781／C761–C770）';
const section = `${heading}\n\n- 官方招募以居住都道府縣分組，4月公開47名成員；首輪熊本、德島、靜岡、長野免費活動只確認熊本為地方活動起點，另三站仍未逐場核實完成。暑期三劇場演出有官方完成回顧；幕張夏祭り、服部有菜首次公開演出及山本亜依地方節目工作分開記錄。\n- 10月公布全國巡演，首批會員先行票務列3,800円並註明超額抽選；申請數、中選率、玩家出席與一般售票細節未知。新增13來源／10主張／9團體事件／2成員題材與2個日期限定人年，不推定正式在籍區間。詳見[H134研究稿](docs/research/akb-2014-team8-regional-launch-h134.md)。\n\n`;
if (!inventory.includes(heading)) {
  const anchor = '### 2014年握手會安全事件、劇場／行程延期與入場流程變更（H133；S762–S768／C754–C760）';
  const index = inventory.indexOf(anchor);
  if (index < 0) throw new Error('Missing H133 SOURCE_INVENTORY anchor');
  inventory = `${inventory.slice(0, index)}${section}${inventory.slice(index)}`;
} else {
  const index = inventory.indexOf(heading);
  const next = inventory.indexOf('\n### ', index + heading.length);
  inventory = next < 0 ? `${inventory.slice(0, index)}${section}` : `${inventory.slice(0, index)}${section}${inventory.slice(next + 1)}`;
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H134: 2014 Team 8 prefecture-based recruitment, local event schedules, completed three-theater debut and Makuhari report, two date-limited member topics, and first tour announcement/presale; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_new_member_years: coverage.counts.known_verified_member_year_records - 641,
  latest_batch_new_member_year_names: batch.newly_dated_members,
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
  latest_batch: 'H134: Team 8 2014 prefecture recruitment, local activity, theater tour, summer festival, named public topics, and first national tour presale; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_new_member_years: coverage.counts.known_verified_member_year_records - 641,
  latest_batch_new_member_year_names: batch.newly_dated_members,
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
writeJson('output/r15-h134-sync-summary.json', {
  batch: 'H134',
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'],
  sources_added: batch.sources_added,
  claims_added: batch.claims_added,
  group_events_added: batch.group_events_added,
  member_candidates_added: batch.member_event_rows_added,
  counted_member_events_added: batch.member_event_rows_added,
  new_unique_member_years: coverage.counts.known_verified_member_year_records - 641,
  newly_dated_members: batch.newly_dated_members,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  full_denominator: null,
  matrix_rows: matrix.rows.length,
  matrix_checks: matrix.counts.checks,
  matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed,
  validation_failed: validation.failed,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H134', validator: `${validation.passed}/${checks}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
