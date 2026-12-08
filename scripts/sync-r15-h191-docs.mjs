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
const summary = read('output/r15-summary.json');
const sourceIds = sources.filter((row) => /^AKB15-S99[1-5]$/.test(row.id)).map((row) => row.id);
const claimIds = claims.filter((row) => /^AKB15-C(?:99[7-9]|100[0-2])$/.test(row.id)).map((row) => row.id);
const h191Events = events.filter((row) => (row.claim_ids ?? []).some((id) => claimIds.includes(id)));
const memberRows = memberEvents.filter((row) => /^akb15-member-h191-/.test(row.id));
const matrixRow = matrix.rows.find((row) => row.id === 'H191');
const report = readFileSync(resolve(root, 'docs/research/akb-2013-theater-8th-anniversary-h191.md'), 'utf8');
if (sourceIds.length !== 5 || claimIds.length !== 6 || h191Events.length !== 3 || memberRows.length !== 5 || !matrixRow || validation.passed !== 191 || validation.failed !== 0 || !report.includes('17:00／18:00')) {
  throw new Error(`H191 sync prerequisites failed: ${JSON.stringify({ sources: sourceIds.length, claims: claimIds.length, events: h191Events.length, members: memberRows.length, matrix: Boolean(matrixRow), validation: { passed: validation.passed, failed: validation.failed } })}`);
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${validation.counts.unified_member_cohort_rows}列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年，完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H191（2026-10-29）：研究2013年12月8日AKB48劇場8周年公演，新增5來源／6主張／3團體事件與5筆具名成員topic，涉及高橋みなみ、小嶋陽菜、峯岸みなみ、大島優子；不重建未核實的86人全名單。同期報道記正規成員76人、研究生10人；期別歌曲由15期接至1期，最後唱「桜の花びらたち」；三名1期生演唱「ハート・エレキ 3人ver」、峯岸在間奏跳「剛力ダンス」，其後播放Lady Gaga祝賀短片。兩份官方日程分別寫17:00與18:00，實際開演時間unknown；大堂受票務與monitor再抽選限制。官方2021年回放需DMM月額會員，沒有單件購買。新增0個已核人年（911維持；完整分母unknown）。驗收${validation.passed}/${validation.passed + validation.failed} PASS；全部research-only，runtime／存檔／replay與0.11凍結不變。詳見[H191研究稿](docs/research/akb-2013-theater-8th-anniversary-h191.md)。`;
function replaceStart(rows, prefix, replacement) {
  const index = rows.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing document anchor: ${prefix}`);
  rows[index] = replacement;
}
function replaceOrInsert(rows, prefix, beforePrefix, replacement) {
  const index = rows.findIndex((line) => line.startsWith(prefix));
  if (index >= 0) rows[index] = replacement;
  else {
    const before = rows.findIndex((line) => line.startsWith(beforePrefix));
    if (before < 0) throw new Error(`Missing insertion anchor: ${beforePrefix}`);
    rows.splice(before, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
replaceOrInsert(progress, '- H191（2026-10-29）：', '- H190（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H191新增5來源／6主張／3團體事件／5具名成員題材，0新人年；完整分母unknown。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H173–H191均為research-only。`);
replaceStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（911個已核人年）、node scripts/validate-r15-research.mjs（191/191 PASS）、node scripts/sync-r15-h191-docs.mjs。H190/H191已套用，不要重跑apply或repair腳本；只改研究資料，沒有runtime改動。');
replaceStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
saveLines('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
replaceOrInsert(tasks, '- [x] H191（2026-10-29）：', '- [x] H190（2026-10-29）：', `- [x] ${entry.slice(2)}`);
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數：${countText} H191新增5來源／6主張／3團體事件／5具名成員題材、0新人年。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
replaceStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText}`);
replaceStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：盤點2013年12月17日第3回「AKB48紅白對抗歌合戰」的現有資料，確認公布／票務／當日對決曲目與後續回看是否尚缺；按實際對決形式與玩家生活條件寫成可分支遭遇，區分節目結果與杯賽類比，不推定申請中選、投票或普遍粉絲感受。');
saveLines('TASKS.md', tasks);

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = lines(file);
  replaceOrInsert(handoff, '- H191（2026-10-29）：', '- H190（2026-10-29）：', entry);
  const totalPrefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, totalPrefix, `${totalPrefix}${countText} H191新增5來源／6主張／3團體事件／5具名成員題材、0新人年；完整分母unknown。`);
  replaceStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
  replaceStart(handoff, '- History matrix ', `- ${matrixText} H173–H191為research-only。`);
  replaceStart(handoff, '- 最近重跑的命令：', file === 'CODEX_HANDOFF.md'
    ? '- 最近重跑的命令：build-member-year-coverage（911個已核人年）、validate-r15-research（191/191 PASS）及sync-r15-h191-docs；未跑build、遊戲或browser測試。不要重跑已套用的H190/H191 apply與repair腳本。'
    : '- 最近重跑的命令：build-member-year-coverage 911個已核人年、validate-r15-research 191/191 PASS、sync-r15-h191-docs；未跑build、遊戲、browser或runtime測試。');
  replaceStart(handoff, '- 下一步：', '- 下一步：盤點2013年12月17日第3回「AKB48紅白對抗歌合戰」的既有資料與同期來源；只補尚缺的票務、對決曲目、播出與回看路徑，保留中選率及個人觀看未知。');
  saveLines(file, handoff);
}

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H191新增5來源／6主張／3團體事件與5具名成員題材，0新人年。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；未接runtime／存檔。`);
replaceStart(readme, '研究資料更新至', `研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H191補2013年劇場8周年的期別曲目、1期生公開舞台細節、Lady Gaga影像祝賀、官方門票／monitor門檻、兩個官方日程時間差及2021付費回放。完整86人名單與實際開演時間保留unknown；仍為research-only。${matrixText}詳見[H191研究稿](docs/research/akb-2013-theater-8th-anniversary-h191.md)、[H190研究稿](docs/research/akb-2013-dareka-anniversary-visits-h190.md)及[當前交接](CODEX_HANDOFF.md)。`);
saveLines('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
const intro = inventory.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (intro < 0) throw new Error('Missing source inventory introduction');
inventory[intro] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H191涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援及AKBus後續。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h191Section = [
  '### 2013年AKB48劇場8周年：期別曲目接力、影像祝賀與延後回看（H191；S991–S995／C997–C1002）',
  '- [ORICON 2013-12-08 19:14](https://www.oricon.co.jp/news/2031743/full/)與[マイナビ 2013-12-09 13:30](https://news.mynavi.jp/article/20131209-a220/)報道76名正規成員與10名研究生出演、15期至1期曲目接力及終曲；ORICON記1期生三人單位與Lady Gaga祝福影像。完整86人姓名本批未重建。',
  '- [HKT48 Mobile官方日程](https://sp.hkt48.jp/qschedule_detail?sche_id=386)列17:00、內山奈月學業休演、大堂限定及monitor再抽選；[AKB官方預定表](https://ameblo.jp/akihabara48/entry-11694693276.html)列18:00。兩份官方時刻有差異，實際開演時間unknown。',
  '- [AKB官方2021年公告](https://www.akb48.co.jp/news/detailpage/81567930)列2013公演於11月30日至12月12日的DMM復刻窗口，要求月額會員、不設單件購買；這是後來可選回看，非個人觀看證明。新增5來源／6主張／3團體事件／5具名成員topic、0新人年，全部research-only。詳見[H191研究稿](docs/research/akb-2013-theater-8th-anniversary-h191.md)。',
].join('\n');
const h191Index = inventory.findIndex((line) => line.startsWith('### 2013年AKB48劇場8周年：期別曲目接力'));
const h190Index = inventory.findIndex((line) => line.startsWith('### 2013年「誰かのために」3・11十地訪問'));
if (h191Index >= 0) inventory.splice(h191Index, 3, ...h191Section.split('\n'));
else if (h190Index >= 0) inventory.splice(h190Index, 0, ...h191Section.split('\n'), '');
else throw new Error('Missing H190 source inventory anchor');
saveLines('SOURCE_INVENTORY.md', inventory);

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  date: '2026-10-29', latest_batch_member_event_rows: memberRows.length, latest_batch_new_member_years: 0,
  latest_batch_sources_added: sourceIds.length, latest_batch_claims_added: claimIds.length, latest_batch_group_events_added: h191Events.length,
  latest_batch_group_events_updated: 0, latest_batch_existing_member_rows_enriched: 0, latest_batch_duplicate_member_rows_removed: 0,
  research_validation_note: 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.',
});
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage = { ...summary.member_year_coverage, known_verified_member_year_records: coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null, member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target, member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target };
summary.latest_research_batch = {
  id: 'H191', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: sourceIds.length, claims_added: claimIds.length, group_events_added: h191Events.length, group_events_updated: 0,
  member_event_rows_added: memberRows.length, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: memberRows.length, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2013-theater-8th-anniversary-h191.md',
};
summary.latest_research_batch_note = 'H191 records the 2013 eighth-anniversary performance, cohort-linked setlist, four named public participants and the Lady Gaga video; preserves official 17:00 vs 18:00 schedule conflict and unknown actual start; separates restricted lobby lottery from a later paid 2021 DMM monthly revival window. Five member rows cover four source-named members; no complete 86-name roster, personal viewing, member-years, runtime, save/replay or gameplay is inferred.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);
const syncSummary = {
  batch: 'H191', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  added: { sources: sourceIds.length, claims: claimIds.length, group_events: h191Events.length, member_event_rows: memberRows.length, matrix_rows: 1, unique_member_years: 0 },
  distinctions: ['reported 86 total vs no full named roster', '15th-to-1st cohort songs vs invented fan memories', 'ORICON completed-event report vs two conflicting official planned times', 'restricted ticket and monitor lottery vs unknown odds and attendance', '2021 paid monthly replay offer vs individual viewing', 'named public stage detail vs private member behaviour'],
  cumulative: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records, member_year_denominator: null, history_matrix: matrix.counts },
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
  playability: 'Research-only. No runtime, save/replay, member-choice, ticket-purchase, actual attendance or viewing branch was implemented or played.',
};
writeJson('output/r15-h191-sync-summary.json', syncSummary);
console.log(JSON.stringify(syncSummary, null, 2));
