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
const batch = read('output/r15-h137-apply-summary.json');
const checkCount = validation.passed + validation.failed;
const h137Members = memberEvents.filter((row) => row.id.includes('h137'));
const h137Names = [...new Set(h137Members.map((row) => row.member_name_ja))];
const h137MemberYearPairs = new Set(h137Members.map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`));
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h137 = `H137（2026-10-27）：以京都、山形兩場Team 8完場回顧及第二回大運動會官方速報，串起地方巡演、照片影片延後回響、家鄉代表舞台、總選海報與隊際賽結果。新增3來源／6主張／3團體事件／36筆成員題材，涉及${h137Names.length}名成員及${h137MemberYearPairs.size}組成員×年份。京都16名出演者、山形16名出演者與山田菜々美協助工作分開；廣瀬なつき只以立牌和預錄語音出現，不算親身到場。運動會只為官方速報具名的横道侑里及太田奈緒建題材，公布獎品不當作履行完成。玩家可親歷、只看一場、後來才讀、錯過或略過；影片不證明個人投稿或入片。research-only，未改runtime／存檔／replay。詳見[H137研究稿](docs/research/akb-2015-team8-kyoto-yamagata-and-sports-h137.md)。`;

function editLines(path, callback) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  callback(lines);
  writeFileSync(file, `${lines.join('\n').replace(/\n+$/, '')}\n`, 'utf8');
}
function replacePrefix(lines, prefixes, value) {
  const options = Array.isArray(prefixes) ? prefixes : [prefixes];
  const index = lines.findIndex((line) => options.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error(`Missing document prefix: ${options.join(' or ')}`);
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
  upsertAfter(lines, ['- H136（2026-10-27）', '- H135（2026-10-27）'], '- H137（2026-10-27）', `- ${h137}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H137新增3來源／6主張／3團體事件／36筆成員題材；完整人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H137為research-only。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2015-team8-tour-and-sports-h137.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；H137研究稿與資料仍為research-only。');
  const nextTaskPrefixes = ['- [ ] 延伸Team 8 2015年後續巡演與地方活動', '- [ ] 延伸Team 8'];
  if (lines.some((line) => nextTaskPrefixes.some((prefix) => line.startsWith(prefix)))) {
    replacePrefix(lines, nextTaskPrefixes, '- [ ] 延伸Team 8 2015年後續巡演及地方活動：查宮崎、栃木、高知等已公布站次的完場回顧與活動日期，按官方cast和實際角色新增日期切片；只有來源支持才加個人題材，其他維持共享團體題材或unknown。');
  }
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, ['- [x] H136（2026-10-27）', '- [x] H135（2026-10-27）'], '- [x] H137（2026-10-27）', `- [x] ${h137}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} H137新增3來源／6主張／3團體事件／36筆成員題材；完整分母unknown。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, ['- H136（2026-10-27）', '- H135（2026-10-27）'], '- H137（2026-10-27）', `- ${h137}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime沿用0.11凍結的36筆成員；H137只增加研究資料，不改runtime／存檔／replay。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H137為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2015-team8-tour-and-sports-h137.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；研究validator通過。未跑runtime/build/game/browser測試。');
  replacePrefix(lines, ['2. H69–H'], '2. H69–H137已核單曲／選拔、劇場、媒體、地域接觸、票務、成員職涯與Team 8巡演；H135–H137補地方代表舞台、首次巡演全程出演、素材影片延後回響、具名協力角色、預錄公告及隊際賽結果。玩家個人投稿／到場、票務中選與獎品履行未證，不由官方回顧推定。下一步追2015年其餘巡演站及地方工作；研究事件仍未接入runtime。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, ['- H136（2026-10-27）', '- H135（2026-10-27）'], '- H137（2026-10-27）', `- ${h137}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime沿用0.11凍結的36名既有成員；完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H137為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2015-team8-tour-and-sports-h137.mjs`、`node scripts/build-member-year-coverage.mjs`及`node scripts/validate-r15-research.mjs`；未跑runtime/build/game/browser測試。');
  replacePrefix(lines, '- 下一步：', '- 下一步：研究Team 8 2015年其餘巡演及地方活動；分開已公布站次與完場回顧、實體出演cast、協助工作、預錄內容及後續可回看資料。沒有來源的人物反應不湊成個人名場面。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack}H137新增3來源／6主張／3團體事件／36筆成員題材。協助工作、預錄語音和實體出演分開；研究未接runtime／存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為${pack}H137補京都／山形巡演、影片後續與第二回大運動會官方結果。個人投稿、入場、預錄成員的親身到場和獎品履行不作推定。1–22期、1.5期、Team 8及選秀仍使用統一成員／年度資料表。研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H137研究稿](docs/research/akb-2015-team8-kyoto-yamagata-and-sports-h137.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H137涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演地方站與周年。H128–H137皆為research-only；來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const heading = '### 2015年Team 8京都／山形巡演與第二回大運動會（H137；S793–S795／C788–C793）';
const section = `${heading}\n\n- 官方頁確認京都5月17日兩場、山形5月23日巡演及5月9日大運動會Team 8奪冠。山形16人出演、山田菜々美協助工作與廣瀬なつき預錄語音分開；運動會僅為速報點名兩位成員建題材，未補全出賽者或獎品履行。京都影片完成不代表個人照片投稿／入片。\n- 新增3來源／6主張／3團體事件／36筆日期限定成員題材。全部research-only；玩家親歷、票務結果及看過回顧均未知。詳見[H137研究稿](docs/research/akb-2015-team8-kyoto-yamagata-and-sports-h137.md)。\n\n`;
inventory = placeSectionAfter(inventory, heading, section, '### 2014–2015年Team 8首輪全國巡演長崎、山梨、鳥取及北海道場次（H136；S789–S792／C780–C787）');
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H137: Team 8 Kyoto and Yamagata tour reports, delayed photo-video follow-up, and second AKB48 sports festival result; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_member_names: h137Names,
  latest_batch_member_year_pairs: h137MemberYearPairs.size,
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
  latest_batch: 'H137: Kyoto/Yamagata Team 8 tour reports and second sports-festival result; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_member_names: h137Names,
  latest_batch_member_year_pairs: h137MemberYearPairs.size,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation: `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}; research only, not game or browser validation`,
});
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.rows.length;
summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation = `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}`;
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h137-sync-summary.json', {
  batch: 'H137',
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'],
  sources_added: batch.sources_added,
  claims_added: batch.claims_added,
  group_events_added: batch.group_events_added,
  member_topic_candidates_added: batch.member_event_rows_added,
  physical_cast_or_named_role_rows: batch.physical_performer_or_member_role_rows,
  recorded_message_topic_rows: batch.recorded_message_topic_rows,
  distinct_members_with_topics: h137Names.length,
  distinct_member_year_pairs_in_batch: h137MemberYearPairs.size,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  full_denominator: null,
  matrix_rows: matrix.rows.length,
  matrix_checks: matrix.counts.checks,
  matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed,
  validation_failed: validation.failed,
  research_only: true,
});
console.log(JSON.stringify({ batch: 'H137', validator: `${validation.passed}/${checkCount}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, h137Members: h137Names.length, h137MemberYearPairs: h137MemberYearPairs.size, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
