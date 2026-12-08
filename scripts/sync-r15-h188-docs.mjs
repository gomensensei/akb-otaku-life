import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const lines = (path) => readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n');
const saveLines = (path, rows) => writeFileSync(resolve(root, path), rows.join('\n'), 'utf8');

const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const report = read('output/r15-summary.json');

const h188 = matrix.rows.find((row) => row.id === 'H188');
const h188ClaimIds = claims.filter((row) => /^AKB15-C9(69|7[0-9]|8[01])$/.test(row.id)).map((row) => row.id);
const sourceIds = sources.filter((row) => /^AKB15-S97[3-9]$/.test(row.id)).map((row) => row.id);
const h188RelatedEvents = events.filter((row) => (row.claim_ids ?? []).some((id) => h188ClaimIds.includes(id)));
const h188Events = h188RelatedEvents.filter((row) => row.id !== 'akb-2011-flying-get-general-handshake-nagoya-2011-09-04');
const h188Members = memberEvents.filter((row) => (row.claim_ids ?? []).some((id) => h188ClaimIds.includes(id)));
if (!h188 || h188ClaimIds.length !== 13 || sourceIds.length !== 7 || h188RelatedEvents.length !== 21 || h188Events.length !== 20 || h188Members.length !== 44 || validation.passed !== 188 || validation.failed !== 0) {
  throw new Error(`H188 sync prerequisites are not ready: ${JSON.stringify({ matrix: Boolean(h188), claims: h188ClaimIds.length, sources: sourceIds.length, relatedEvents: h188RelatedEvents.length, newEvents: h188Events.length, memberRows: h188Members.length, validation: { passed: validation.passed, failed: validation.failed } })}`);
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${validation.counts.unified_member_cohort_rows}列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年，完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H188（2026-10-29）：研究2011「誰かのために」支援線：原訂横浜アリーナ五場與取消／退款、募款專案金額、慈善活動公告與事後統計、舊劇場曲數碼慈善配信、八次東北訪問名單、「風は吹いている」部分收益與握手路徑，以及2012特別公演。新增7來源／13主張／20團體事件／44筆共享成員題材；沒有新增已核人年（${coverage.counts.known_verified_member_year_records}維持，分母unknown）。分開5億円承諾與含該筆在內的617,691,133円總額；「來場者8,836名」未改寫成去重人數；4月1日19時報道只證明Mステ預定演出；八次訪問與2012公演來自原始發布時間unknown的官方回顧頁，不作即時觸發。八個未映射身份保留原名，不造ID。驗收${validation.passed}/${validation.passed + validation.failed} PASS；research-only，runtime／存檔／replay與0.11凍結不變。詳見[H188研究稿](docs/research/akb-2011-dareka-project-cancellation-charity-visits-h188.md)。`;

function replaceStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) throw new Error(`Missing document anchor: ${prefix}`);
  rows[i] = replacement;
}
function replaceOrInsert(rows, prefix, beforePrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else {
    const j = rows.findIndex((line) => line.startsWith(beforePrefix));
    if (j < 0) throw new Error(`Missing insertion anchor: ${beforePrefix}`);
    rows.splice(j, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
replaceOrInsert(progress, '- H188（2026-10-29）：', '- H187（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H188新增7來源／13主張／20團體事件／44成員題材、0新人年；完整分母unknown。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H173–H188均為research-only。`);
replaceStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs（188/188 PASS）、node scripts/sync-r15-h188-docs.mjs。H188已套用，不要重跑apply腳本；只改研究資料，沒有runtime改動。');
replaceStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
saveLines('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
replaceOrInsert(tasks, '- [x] H188（2026-10-29）：', '- [x] H187（2026-10-29）：', `- [x] ${entry.slice(2)}`);
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數：${countText} H188新增7來源／13主張／20團體事件／44成員題材，0新人年。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
replaceStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText}`);
replaceStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：盤點2012年3月11日前後「誰かのために」支援活動、募款後續與周年特別公演的既有claims和日期語義；再沿一條有同期或官方來源的實際行動追查，避免把回顧頁日期當當年公告時間，也不把捐款／物件購買設為成功條件。');
saveLines('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
replaceStart(handoff, '# CODEX_HANDOFF', '# CODEX_HANDOFF — R15／v0.12.0（2026-10-29）');
replaceOrInsert(handoff, '- H188（2026-10-29）：', '- H187（2026-10-29）：', entry);
replaceStart(handoff, '- 最新pack：', `- 最新pack：${countText} H188新增7來源／13主張／20團體事件／44成員題材，沒有新增去重人年。`);
replaceStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
replaceStart(handoff, '- History matrix ', `- ${matrixText} H173–H188為research-only。`);
replaceStart(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：build-member-year-coverage、validate-r15-research（188/188 PASS）及sync-r15-h188-docs；未跑build、遊戲或browser測試。不要重跑已套用的H188 apply腳本。');
replaceOrInsert(handoff, '- 下一步：', '- 最近重跑的命令：', '- 下一步：盤點2012-03-11前後「誰かのために」支援活動、募款後續與周年特別公演的同期來源、日期語義及既有資料；選一條來源足夠的行動續查。');
saveLines('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
replaceStart(debug, '# DEBUG_HANDOFF', '# DEBUG_HANDOFF — R15／v0.12.0（2026-10-29）');
replaceOrInsert(debug, '- H188（2026-10-29）：', '- H187（2026-10-29）：', entry);
replaceStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H188新增20團體事件與44共享成員題材、0新人年；不推算完整分母。`);
replaceStart(debug, '- Coverage：', `- Coverage：${coverageText}`);
replaceStart(debug, '- History matrix ', `- ${matrixText} H173–H188為research-only。`);
replaceStart(debug, '- 最近重跑的命令：', '- 最近重跑的命令：build-member-year-coverage、validate-r15-research 188/188 PASS、sync-r15-h188-docs；未跑build、遊戲、browser或runtime測試。');
replaceStart(debug, '- 下一步：', '- 下一步：盤點2012-03-11前後支援活動、募款後續與周年特別公演的既有claims及來源日期；找到同期證據後再開新批次。');
saveLines('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H188新增7來源／13主張／20團體事件／44成員題材、0新人年。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；未接runtime／存檔。`);
replaceStart(readme, '研究資料更新至', `研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H188補2011「誰かのために」取消與退款、募款及慈善活動、慈善配信、東北回訪與「風は吹いている」收益路徑；分開即時公告與原始發布時間unknown的回顧資料。${matrixText}詳見[H188研究稿](docs/research/akb-2011-dareka-project-cancellation-charity-visits-h188.md)、[H187研究稿](docs/research/akb-2011-flying-get-release-campaign-and-award-h187.md)及[當前交接](CODEX_HANDOFF.md)。`);
saveLines('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-10-29）';
inventory[2] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H188涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售與「誰かのために」支援。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h188Section = [
  '### 2011–2012年「誰かのために」：取消、募款、慈善曲、東北訪問與特別公演（H188；S973–S979／C969–C981）',
  '- 官方原訂3月25–27日横浜アリーナ五場，並與3月18日取消及原平台退款安排分開記錄。受災地區退款個別處理；取消詳細頁現直連404，官方日期索引仍留有摘要。',
  '- 專案帳戶3月14日開設；3月16日宣布5億円；3月25日總額617,691,133円已包含該筆與粉絲捐款，不重複相加。慈善活動公告記安全及入場限制，沒有證明免費入場；活動後「來場者8,836名」不是去重人數，募金4,137,593円亦未包括尚待結算商品款。',
  '- 4月1日19時ORICON預告Mステ出演、手機鈴聲與4月6日影片配信；預告不能證明其後演出播出，服務地域與裝置覆蓋未知。官方回顧頁列八次2011東北訪問及2012-03-11劇場特別公演，但頁面原始發布時間未知，故不當成當年即時觸發。',
  '- 「風は吹いている」部分收益捐款、劇場盤1,000円及三場指定成員握手路徑，與慈善數碼曲全額收益分開記錄。44筆成員候選為共享團體活動題材；八個未映射名字不建ID、不造個人現場故事。新增7來源／13主張／20團體事件／44成員題材、0新人年；research-only。詳見[H188研究稿](docs/research/akb-2011-dareka-project-cancellation-charity-visits-h188.md)。',
].join('\n');
const h187Index = inventory.findIndex((line) => line.startsWith('### 2011年「フライングゲット」'));
const h188Index = inventory.findIndex((line) => line.startsWith('### 2011–2012年「誰かのために」'));
if (h188Index >= 0) inventory.splice(h188Index, 5, ...h188Section.split('\n'));
else if (h187Index >= 0) inventory.splice(h187Index, 0, ...h188Section.split('\n'), '');
else throw new Error('Missing H187 inventory anchor');
saveLines('SOURCE_INVENTORY.md', inventory);

Object.assign(report, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length, history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  date: '2026-10-29', latest_batch_member_event_rows: h188Members.length, latest_batch_new_member_years: 0,
  latest_batch_sources_added: sourceIds.length, latest_batch_claims_added: h188ClaimIds.length, latest_batch_group_events_added: h188Events.length,
  latest_batch_group_events_updated: 1, latest_batch_existing_member_rows_enriched: 0,
  latest_batch_duplicate_member_rows_removed: 0,
  research_validation_note: 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.',
});
report.implementation.early_group_event_research_rows = events.length;
report.implementation.source_count = sources.length;
report.implementation.claim_count = claims.length;
report.implementation.early_member_event_candidates = memberEvents.length;
report.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
report.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
report.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
report.member_year_coverage = {
  ...report.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
};
report.latest_research_batch = {
  id: 'H188', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: sourceIds.length, claims_added: h188ClaimIds.length, group_events_added: h188Events.length, group_events_updated: 1,
  member_event_rows_added: h188Members.length, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: h188Members.length, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2011-dareka-project-cancellation-charity-visits-h188.md',
};
report.latest_research_batch_note = 'H188 separates the planned Yokohama concert and cancellation/refund route, project account/pledge/aggregate donation, charity notice and reported visitor count, full-proceeds digital charity song and partial-proceeds 風は吹いている release, scheduled Mステ from confirmed broadcast, eight retrospectively listed Tohoku visits, and 2012 special performance. Original publication time for retrospective chronology is unknown; eight identity names remain unmapped. No new member-years were added.';
report.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', report);

const syncSummary = {
  batch: 'H188', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  added: { sources: sourceIds.length, claims: h188ClaimIds.length, group_events: h188Events.length, member_event_rows: h188Members.length, matrix_rows: 1, unique_member_years: 0 },
  updated: { h187_nagoya_event_roster_fields: 1 },
  distinctions: ['planned Yokohama concert vs cancellation and platform refund', '¥500m pledge included in ¥617,691,133 aggregate', 'charity announcement vs post-event visitors and donation report', 'scheduled Mステ performance vs verified broadcast', 'full-proceeds digital charity song vs partial-proceeds 風は吹いている release', 'event dates vs unknown original publication time of retrospective official archive', 'scheduled handshake names vs the 16-person title-stage roster'],
  identity_mapping: { linked_visit_names: 28, linked_title_stage_names: 16, unresolved_visit_names: ['松井玲奈','高柳明音','山田菜々','須田亜香里','秦佐和子','金子栞','木本花音','小木曽汐莉'] },
  cumulative: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records, member_year_denominator: null, history_matrix: matrix.counts },
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
  playability: 'Research-only. No runtime, save/replay, member-choice, purchasing, event-access or player-memory branch was implemented or played.',
};
writeJson('output/r15-h188-sync-summary.json', syncSummary);
console.log(JSON.stringify(syncSummary, null, 2));
