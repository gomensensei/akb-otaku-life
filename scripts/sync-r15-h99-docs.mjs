import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const validation = read('output/r15/research-validation.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));

const counts = validation.counts;
const years = coverage.member_years;
const targetCounts = Object.fromEntries([2, 5, 8].map((target) => [
  target,
  years.filter((row) => row.required_topic_count === target).length,
]));
const through2022 = years.filter((row) => row.year <= 2022);
const through2022AtLeastTwo = through2022.filter((row) => row.counted_topic_count >= 2).length;
const through2022BelowTwo = through2022.length - through2022AtLeastTwo;
const referencesLine = `${counts.member_years_meeting_assigned_topic_target}/${counts.known_verified_member_year_records}人年到達非強制研究參考線，${counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；8／5／至少2題參考層分別有${targetCounts[8]}／${targetCounts[5]}／${years.filter((row) => row.counted_topic_count >= 2).length}人年，2022年底前${through2022.length}中${through2022AtLeastTwo}有至少兩題、${through2022BelowTwo}低於兩題。完整人年分母unknown，不報完成率。`;
const packLine = `${counts.sources}來源、${counts.claims}主張、${counts.group_events}團體事件、${counts.early_member_event_candidates}成員事件候選；${coverage.members.length}個身份／候選記錄、${counts.known_verified_member_year_records}個已核人年、${counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11 frozen hashes；不代表runtime或遊戲實玩）。`;
const h99Zh = `H99（2026-10-26）：研究2008年首屆「リクエストアワー セットリスト ベスト100」四夜及後來DVD／写真集回看。官方2008年商品公告回述1月21–24日SHIBUYA-AX活動；同日一位末夜觀眾列出第25至第1名與51名參與者，僅是來源有限的觀演記錄，不是官方完整cast或投票制度證據。2014年ORICON回顧提供後見的首屆資訊；投票期限／資格、票務及完整四夜名單未知。新增4來源、4主張、2團體事件、51個共用題材成員列；新增4個2008日期支持人年：篠田麻里子、瓜屋茜、小原春香、近野莉菜。1.5期沿用統一成員表；一人一列不代表個人名場面。公告與官方商品目錄索引對DVD發售日分別寫7月25日與7月26日，保留差異。研究資料與玩家情境均research-only，未改runtime／存檔。詳見[H99研究稿](docs/research/akb-2008-request-hour-h99.md)。`;
const currentPackZh = `${packLine}年度題材參考線：${referencesLine}`;
const h99En = `H99 (2026-10-26): 2008 first Request Hour four-night event, source-limited final-night account, and optional later DVD/photo-book catch-up. The official 2008 product notice recalls the Jan. 21–24 SHIBUYA-AX event; one same-day final-night observer lists ranks 25–1 and 51 participants, which is not an official full cast or ballot-method record. ORICON's 2014 retrospective is later knowledge; ballot window/eligibility, ticket rules, and full four-night rosters remain unknown. Added 4 sources, 4 claims, 2 group events, and 51 member rows sharing one topic; four new date-supported 2008 person-years: 篠田麻里子, 瓜屋茜, 小原春香, and 近野莉菜. The 1.5期 path uses the unified member table; one row per name does not imply an individual highlight. The official notice and an official catalog search-index excerpt disagree on DVD release date (July 25 vs July 26), retained as unresolved. Research-only; runtime/save unchanged. See docs/research/akb-2008-request-hour-h99.md.`;

function editLines(path, edit) {
  const full = resolve(root, path);
  const original = readFileSync(full, 'utf8');
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.split(/\r?\n/);
  edit(lines);
  writeFileSync(full, lines.join(eol), 'utf8');
}
function replaceLine(lines, prefix, value) {
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing line in active handoff: ${prefix}`);
  lines[index] = value;
}
function insertAfter(lines, prefix, line, absentPrefix = line.slice(0, 12)) {
  if (lines.some((existing) => existing.startsWith(absentPrefix))) return;
  const index = lines.findIndex((existing) => existing.startsWith(prefix));
  if (index < 0) throw new Error(`Missing insertion point: ${prefix}`);
  lines.splice(index + 1, 0, line);
}

editLines('PROGRESS.md', (lines) => {
  insertAfter(lines, '### 已完成', `- ${h99Zh}`, '- H99（');
  replaceLine(lines, '- R15累積pack：', `- R15累積pack：${currentPackZh}`);
  replaceLine(lines, '- 共用矩陣有412個canonical', `- 共用矩陣有${coverage.members.length}個身份／候選紀錄、${counts.known_verified_member_year_records}個已核人年、${counts.unified_member_cohort_rows}列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。${coverage.counts.exploratory_numbered_cohort_name_rows}個數字期別姓名列／${coverage.counts.exploratory_all_member_cohort_name_rows}個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有${counts.runtime_members_existing_0_11}名17–22期成員。`);
  replaceLine(lines, '- History matrix ', `- ${matrixLine}已核人年${counts.known_verified_member_year_records}，${referencesLine}`);
  replaceLine(lines, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料與0.11凍結雜湊；不代表遊戲可玩）。`);
  replaceLine(lines, '- H69–H97可重跑資料整理：', '- H99可重跑資料整理：`node scripts/apply-akb-2008-request-hour-h99.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs` → `node scripts/sync-r15-h99-docs.mjs`。');
});

editLines('TASKS.md', (lines) => {
  insertAfter(lines, '- [x] H98（', `- [x] ${h99Zh}`, '- [x] H99（');
  replaceLine(lines, '- [x] 最新總數', `- [x] 最新總數${currentPackZh}H99新增4來源／4主張／2團體事件／51個共用成員題材列與4個日期支持人年；所有新增內容research-only。`);
  replaceLine(lines, '- [x] History matrix ', `- [x] ${matrixLine}`);
  replaceLine(lines, '- [x] 覆蓋：', `- [x] 覆蓋：${referencesLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  replaceLine(lines, '- 最新pack：', `- 最新pack：${currentPackZh} runtime仍有${counts.runtime_members_existing_0_11}名既有成員；H99僅研究資料。`);
  insertAfter(lines, '- H98（', `- ${h99Zh}`, '- H99（');
  replaceLine(lines, '- Coverage：', `- Coverage：${referencesLine}可計數題材為非強制參考；有來源的團體題材可共享，無個人名場面不列待找。`);
  replaceLine(lines, '- History matrix ', `- ${matrixLine}`);
  replaceLine(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2008-request-hour-h99.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-h99-docs.mjs`。研究validator **99/99 PASS**；非遊戲測試。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  replaceLine(lines, '- 最新研究pack：', `- 最新研究pack：${currentPackZh} runtime固定${counts.runtime_members_existing_0_11}名既有成員，完整名冊／人年分母unknown。`);
  insertAfter(lines, '- H98（', `- ${h99Zh}`, '- H99（');
  replaceLine(lines, '- Coverage：', `- Coverage：${referencesLine}`);
  replaceLine(lines, '- History matrix ', `- ${matrixLine}研究稿未接runtime，勿視作可玩。`);
  replaceLine(lines, '- 下一步：沿2008年來源', '- 下一步：沿2008年再查單曲、劇場／媒體及地域接觸；可先補一個來源完整的獨立批次，再核實具名成員／在籍有效日期。保留「研究稿≠實玩」邊界。');
});

editLines('README.md', (lines) => {
  replaceLine(lines, '研究資料更新至2026-10-26', `研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${packLine}${referencesLine}1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H99覆蓋劇場、投票／握手、節目歌曲、紅白、海外與地域媒體、招募、舞台票務、單曲特典、地方旅行與早期媒體；個人名場面有來源才收，沒有不強行尋找，來源支持時團體題材可共享。H99玩家情境仍為research-only，沒有改runtime或存檔。本輪研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H99 Request Hour研究](docs/research/akb-2008-request-hour-h99.md)、[H98動畫歌曲大賽研究](docs/research/akb-2008-anison-grand-prix-performance-h98.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
  replaceLine(lines, '共用矩陣執行規則：', `共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收${validation.passed}/${validation.passed + validation.failed} PASS並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

editLines('SOURCE_INVENTORY.md', (lines) => {
  replaceLine(lines, '此索引為R15累積來源', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${packLine}${referencesLine}探索姓名不是完整roster。H34／H97及H56–H99涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台／票務、單曲特典、地方旅行及2008年動畫歌曲／Request Hour事件；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。低於參考線不形成逐人補額任務。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`);
  replaceLine(lines, '162人年達分層參考線', referencesLine);
  if (!lines.some((line) => line.startsWith('### 2008年首屆リクエストアワー'))) {
    lines.push('', '### 2008年首屆リクエストアワー セットリスト ベスト100（H99；S565–S568／C555–C558）', '- [AKB48 Official Blog 2008年商品公告](https://ameblo.jp/akihabara48/entry-10112853630.html)回述1月21–24日SHIBUYA-AX四夜，並列全100曲DVD、写真集及預約價格。當日[觀演者記錄](https://uranokazumi.hatenadiary.jp/entry/20080124/p1)只支持作者所述最後夜排名及51名參與者，不能當官方完整cast、四晚名冊或普遍反應；2014年[ORICON回顧](https://www.oricon.co.jp/special/913/4/)提供後見的首屆／第一名描述，不可倒填成2008當年知識。', '- 官方公告列DVD發售7月25日；官方商品目錄搜尋索引列7月26日，但本次未能直接讀取原頁，故保留日期差異。投票期限、資格、票務規則、完整四晚名單、實際庫存與海外寄送未知。新增4來源／4主張／2團體事件／51列同一共享題材；篠田麻里子、瓜屋茜、小原春香、近野莉菜新增日期支持的2008人年。全為research-only，沒有runtime／存檔改動；詳見[H99研究稿](docs/research/akb-2008-request-hour-h99.md)。');
  }
});

Object.assign(summary.implementation, {
  source_count: counts.sources,
  claim_count: counts.claims,
  early_group_event_research_rows: counts.group_events,
  early_member_event_candidates: counts.early_member_event_candidates,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_partial: matrix.counts.partial,
  history_matrix_gap: matrix.counts.gap,
  history_matrix_reference_only: matrix.counts.reference_only,
  member_years_verified: counts.known_verified_member_year_records,
  member_years_meeting_assigned_topic_target: counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: counts.member_years_below_assigned_topic_target,
  member_years_at_least_two_topics: counts.member_years_with_at_least_two_topics_legacy_baseline,
  member_years_through2022: through2022.length,
  member_years_through2022_at_least_two_topics: through2022AtLeastTwo,
  member_years_through2022_below_two_topics: through2022BelowTwo,
  topic_target_distribution: { target_2: targetCounts[2], target_5: targetCounts[5], target_8: targetCounts[8] },
  history_matrix_rows: matrix.rows.length,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: `${validation.passed}/${validation.passed + validation.failed} after H99; R15 research provenance, history matrix, and 0.11 frozen hashes only, not simulation or browser playthrough.`,
  latest_batch: 'H99: 2008 Request Hour first four-night event, source-limited final-night list, and later official DVD option; research-only',
  h99_sources_added: 4,
  h99_claims_added: 4,
  h99_group_events_added: 2,
  h99_member_event_candidates_added: 51,
  h99_new_member_years_added: 4,
  h99_new_member_year_names: ['篠田麻里子', '瓜屋茜', '小原春香', '近野莉菜'],
  h99_runtime_changed: false,
});
Object.assign(summary, {
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.full,
  history_matrix_rows: matrix.rows.length,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: `${validation.passed}/${validation.passed + validation.failed} after H99; research-data and 0.11 frozen-version checks only, not gameplay verification.`,
  sources: counts.sources,
  claims: counts.claims,
  group_event_research_rows: counts.group_events,
  member_event_candidates: counts.early_member_event_candidates,
  member_years_before_rebuild: counts.known_verified_member_year_records,
  latest_batch_member_event_rows: 51,
  latest_batch_new_member_years: 4,
  h99_sources_added: 4,
  h99_claims_added: 4,
  h99_group_events_added: 2,
  h99_member_event_candidates_added: 51,
  h99_new_member_years_added: 4,
  h99_new_member_year_names: ['篠田麻里子', '瓜屋茜', '小原春香', '近野莉菜'],
  h99_runtime_changed: false,
});
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

console.log(JSON.stringify({
  latest_batch: 'H99',
  sources: counts.sources,
  claims: counts.claims,
  group_events: counts.group_events,
  member_event_candidates: counts.early_member_event_candidates,
  known_member_years: counts.known_verified_member_year_records,
  new_h99_member_years: 4,
  matrix_rows: matrix.rows.length,
  validator: `${validation.passed}/${validation.passed + validation.failed}`,
}, null, 2));
