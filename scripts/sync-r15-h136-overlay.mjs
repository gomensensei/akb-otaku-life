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
const batch = read('output/r15-h136-apply-summary.json');
const checks = validation.passed + validation.failed;
const h136Members = memberEvents.filter((row) => row.id.includes('h136'));
const h136Names = [...new Set(h136Members.map((row) => row.member_name_ja))];
const h136MemberYearPairs = new Set(h136Members.map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`));
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h136 = `H136（2026-10-27）：用四篇Team 8官方完場報告補完首輪最初五站中石川以外的長崎、山梨、鳥取及北海道場次。長崎16名實際出演者排除同頁註明不參加的森脇由衣；甲府16名實體cast與山田菜々美的立牌／預錄語音分開；鳥取保留「15の春」前座、情人節節目、「挨拶から始めよう」初披露與一周年公告；北海道記坂口渚沙的家鄉開場、佐藤朱玉入れ與山形站公布。報告標題提雪不推演交通中斷。新增4來源／8主張／4團體事件／65筆成員題材（64筆實體出演共用、1筆預錄公開語音），涉及${h136Names.length}名成員及${h136MemberYearPairs.size}組成員×年份；仍只加日期活動證據，不補猜正式在籍區間。玩家可因地域、學校、工作、家庭或距離選一站、稍後看、錯過或略過。research-only，未改runtime／存檔／replay。詳見[H136 Team 8巡演研究](docs/research/akb-2014-15-team8-remaining-tour-stops-h136.md)。`;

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
  if (existing >= 0) {
    lines.splice(existing, 1);
    if (lines[existing] === '') lines.splice(existing, 1);
  }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error(`Missing insertion anchor: ${anchor}`);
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
  upsertAfter(lines, '- H135（2026-10-27）', '- H136（2026-10-27）', `- ${h136}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H136新增4來源／8主張／4團體事件／65筆成員題材。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H136為research-only。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2014-15-team8-tour-h136.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H136新增4來源／8主張／4團體事件／65筆成員題材。');
  const nextTaskPrefixes = ['- [ ] 延伸Team 8 2014–2015巡演其他站', '- [ ] 延伸Team 8', '- [ ] 延伸2008–2010劇場、唱片／選拔', '- [ ] 延伸2014–2015', '- [ ] 沿2008–2010', '- [ ] 延伸2008–2010'];
  if (lines.some((line) => nextTaskPrefixes.some((prefix) => line.startsWith(prefix)))) {
    replacePrefix(lines, nextTaskPrefixes, '- [ ] 延伸Team 8 2015年後續巡演與地方活動：找官方預告及完場回顧，逐項核cast、具名工作與實際可及條件；來源不足時保留團體共享題材或缺口，加入日後回看與不參與的分支。');
  }
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H135（2026-10-27）', '- [x] H136（2026-10-27）', `- [x] ${h136}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} H136新增4來源／8主張／4團體事件／65筆成員題材；完整分母unknown。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H135（2026-10-27）', '- H136（2026-10-27）', `- ${h136}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime沿用0.11凍結的36筆成員；H136只增加研究資料，不改runtime／存檔／replay。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H136為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2014-15-team8-tour-h136.mjs`、`node scripts/build-member-year-coverage.mjs`及`node scripts/validate-r15-research.mjs`；研究validator 136/136 PASS。未跑runtime/build/game/browser測試。');
  replacePrefix(lines, ['2. H69–H'], '2. H69–H136已核單曲／選拔、劇場、媒體、地域接觸、票務、成員職涯與Team 8巡演；H135–H136把最初巡演站次接到地方舞台角色、預錄公告、新曲及後續目的地。明確缺席名單、scheduled-only與非實體語音保持分開。下一步追2015年後續巡演與地方工作；研究事件未接入runtime。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H135（2026-10-27）', '- H136（2026-10-27）', `- ${h136}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime沿用0.11凍結的36名既有成員；完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H136為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2014-15-team8-tour-h136.mjs`、`node scripts/build-member-year-coverage.mjs`及`node scripts/validate-r15-research.mjs`；研究validator 136/136 PASS。沒有跑runtime/build/game/browser測試。');
  replacePrefix(lines, '- 下一步：', '- 下一步：研究Team 8 2015年後續巡演和地域活動；區分新增場次公告、實際完場回顧、具名cast、地方工作及只供後來回看的資料。未有來源支持時不湊成員個人名場面。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack}H136新增4來源／8主張／4團體事件／65筆成員題材。官方名單中的明確缺席、預錄語音及實體演出分開保存；研究未接runtime／存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為${pack}H136補Team 8首輪巡演四個地方站的完場資料、成員舞台角色及下一站公告。明列不參加者不列入cast，預錄語音不當作到場；成員日期不代表連續在籍或玩家親歷。1–22期、1.5期、Team 8及選秀仍使用統一成員／年度資料表。研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : 'FAIL'}（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H136 Team 8巡演研究](docs/research/akb-2014-15-team8-remaining-tour-stops-h136.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H136涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演地方站與周年。H128–H136皆為research-only；來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const heading = '### 2014–2015年Team 8首輪全國巡演長崎、山梨、鳥取及北海道場次（H136；S789–S792／C780–C787）';
const section = `${heading}\n\n- 四篇官方完場報告共用64名實體出演者的場次題材；長崎明列森脇由衣不參加，甲府的山田菜々美只有立牌加預錄聲音公告、不列入實體cast。鳥取新曲前座及周年公告、北海道玉入れ和山形站公布只按原報告歸因，標題提雪不推演交通事件。\n- 新增4來源／8主張／4團體事件／65筆成員題材，涉及${h136Names.length}名成員。可用地方代表、季節性節目、在校／工作時間、交通、錯過與後看建立不同玩家遭遇；沒有個人票務或普遍觀眾反應證據。詳見[H136研究稿](docs/research/akb-2014-15-team8-remaining-tour-stops-h136.md)。\n\n`;
inventory = placeSectionAfter(inventory, heading, section, '### 2014–2015年Team 8首輪巡演、兵庫加場及結成一周年（H135；S782–S788／C771–C779）');
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H136: Team 8 first-tour Nagasaki, Yamanashi, Tottori and Hokkaido completed reports with named shared casts and a separate recorded-message topic; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_member_names: h136Names,
  latest_batch_member_year_pairs: h136MemberYearPairs.size,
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
  latest_batch: 'H136: four completed Team 8 tour stops, official member roles and the recorded message; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_member_names: h136Names,
  latest_batch_member_year_pairs: h136MemberYearPairs.size,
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
writeJson('output/r15-h136-sync-summary.json', {
  batch: 'H136',
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'],
  sources_added: batch.sources_added,
  claims_added: batch.claims_added,
  group_events_added: batch.group_events_added,
  member_topic_candidates_added: batch.member_event_rows_added,
  physical_cast_topic_rows: batch.physical_cast_topic_rows,
  recorded_message_topic_rows: batch.recorded_message_topic_rows,
  distinct_members_with_topics: h136Names.length,
  distinct_member_year_pairs_in_batch: h136MemberYearPairs.size,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  full_denominator: null,
  matrix_rows: matrix.rows.length,
  matrix_checks: matrix.counts.checks,
  matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed,
  validation_failed: validation.failed,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H136', validator: `${validation.passed}/${checks}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, h136Members: h136Names.length, h136MemberYearPairs: h136MemberYearPairs.size, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
