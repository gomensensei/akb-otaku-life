import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const lines = (path) => readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n');
const saveLines = (path, value) => writeFileSync(resolve(root, path), value.join('\n'), 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${pack}/sources.json`);
const claims = readJson(`${pack}/claims.json`);
const events = readJson(`${pack}/events.json`);
const memberEvents = readJson(`${pack}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const summary = readJson('output/r15-summary.json');
const reportPath = 'docs/research/akb-2014-election-access-and-pennant-h195.md';
const syncSummaryPath = 'output/r15-h195-sync-summary.json';
const sourceIds = Array.from({ length: 9 }, (_, index) => `AKB15-S${1012 + index}`);
const claimIds = Array.from({ length: 8 }, (_, index) => `AKB15-C${1019 + index}`);
const eventIds = [
  'akb-2014-37th-election-candidacy-and-80-selection-seats-2014-03-22',
  'akb-2014-37th-election-voting-window-2014-05-20',
  'akb-2014-37th-election-broadcast-and-hakata-cafe-viewing-2014-06-07',
  'akb-2014-37th-election-actual-rain-delay-and-entry-checks-2014-06-07',
  'akb-2014-pennant-race-election-team-points-2014-06-10',
];
const matrixRow = matrix.rows.find((row) => row.id === 'H195');
const report = readFileSync(resolve(root, reportPath), 'utf8');
if (existsSync(resolve(root, syncSummaryPath)) || sourceIds.some((id) => !sources.some((row) => row.id === id)) ||
    claimIds.some((id) => !claims.some((row) => row.id === id)) || eventIds.some((id) => !events.some((row) => row.id === id)) ||
    !matrixRow || validation.passed !== 195 || validation.failed !== 0 ||
    !report.includes('來源界線與未知') || !report.includes('research-only')) {
  throw new Error('H195 sync guard failed: source data, report, matrix row, successful validator output, or one-time sync state is invalid.');
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unified_member_cohort_rows}列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年，完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H195（2026-10-29）：補齊2014年第6回選抜総選挙的成員立候補、296人候選快照、12類投票入口、區域播送／福岡店觀戰、雨天延遲及ペナントレース計分鏈。新增9來源／8主張／5團體事件、更新既有結果事件1列、0成員事件／0人年。手機每線一票只限AKB Mobile，非跨入口總上限；官方電視索引直連404、地域接收unknown，咖啡店公告只屬預定，ORICON數據按報道歸因，隊伍分數只屬總選分項。玩家投票、付費、收視及到場未知。累計${sources.length}來源／${claims.length}主張／${events.length}群體事件／${memberEvents.length}成員候選，${coverage.counts.known_verified_member_year_records}已核人年、完整分母unknown。驗收${validation.passed}/${validation.passed + validation.failed} PASS；research-only，runtime／存檔／replay與0.11凍結不變。詳見[H195研究稿](${reportPath})。`;
const nextTask = '- [ ] 下一步：核對2014年第6回選抜総選挙官方完整名次與同期成員公開發言／後續工作；先盤點現存結果事件與成員topic，只加入來源可追的公開細節，共用群體題材或明示缺口，不補造演說或粉絲反應。';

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
replaceOrInsert(progress, '- H195（2026-10-29）：', '- H194（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H195新增9來源／8主張／5群體事件、更新結果事件1列，0成員事件與新人年。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H173–H195均為research-only。`);
replaceStart(progress, '- R15當前可重跑資料整理：', `- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（${coverage.counts.known_verified_member_year_records}個已核人年）、node scripts/validate-r15-research.mjs（${validation.passed}/${validation.passed + validation.failed} PASS）、node scripts/sync-r15-h195-docs.mjs。H190–H195已套用；不要重跑其apply／repair／sync腳本；只改研究資料，沒有runtime改動。`);
replaceStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
saveLines('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
replaceOrInsert(tasks, '- [x] H195（2026-10-29）：', '- [x] H194（2026-10-29）：', `- [x] ${entry.slice(2)}`);
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數：${countText} H195新增9來源／8主張／5群體事件、更新既有事件1列，0成員事件與新人年。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
replaceStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText}`);
replaceStart(tasks, '- [ ] 下一步：', nextTask);
saveLines('TASKS.md', tasks);

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = lines(file);
  replaceOrInsert(handoff, '- H195（2026-10-29）：', '- H194（2026-10-29）：', entry);
  const totalPrefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, totalPrefix, `${totalPrefix}${countText} H195新增9來源／8主張／5群體事件、更新結果事件1列；0成員事件／人年。`);
  replaceStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
  replaceStart(handoff, '- History matrix ', `- ${matrixText} H173–H195均為research-only。`);
  replaceStart(handoff, '- 最近重跑的命令：', file === 'CODEX_HANDOFF.md'
    ? `- 最近重跑的命令：validate-r15-research（${validation.passed}/${validation.passed + validation.failed} PASS）及sync-r15-h195-docs；未跑build、遊戲或browser測試。不要重跑已套用的H190–H195 apply／repair／sync腳本。`
    : `- 最近重跑的命令：validate-r15-research ${validation.passed}/${validation.passed + validation.failed} PASS、sync-r15-h195-docs；未跑build、遊戲、browser或runtime測試。`);
  replaceStart(handoff, '- 下一步：', nextTask.replace('- [ ] ', ''));
  saveLines(file, handoff);
}

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H195新增9來源／8主張／5群體事件，更新1既有結果事件；0成員事件及新人年。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；未接runtime／存檔。`);
replaceStart(readme, '研究資料更新至', `研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H195補齊2014年第6回選抜総選挙的立候補、12類投票入口、區域播送／福岡觀戰、雨天延遲及隊伍賽計分鏈。保留手機投票限制範圍、官方播送索引404、地域／海外接收、個人資格與實際到場等未知，不把總選分項點數寫成整季排名。此為research-only，未改runtime、存檔、replay或凍結0.11。${matrixText}詳見[H195研究稿](${reportPath})、[H194研究稿](docs/research/akb-2014-national-stadium-home-video-h194.md)及[當前交接](CODEX_HANDOFF.md)。`);
saveLines('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
const intro = inventory.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (intro < 0) throw new Error('Missing source inventory introduction');
inventory[intro] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H195涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續及國立競技場公演／DVD後看。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h195Section = [
  '### 2014年第6回選抜総選挙的投票權、地域觀戰與ペナントレース回響（H195；S1012–S1020／C1019–C1026）',
  '- [AKB48官方公告](https://www.akb48.co.jp/news/detail.php?id=15016)及[5月8日更新](https://www.akb48.co.jp/news/detailpage/15986)列立候補資格、截至當日296人、80席與五個16人區間；[官方投票指南](https://www.akb48.co.jp/sousenkyo/37thsingle/vote.php)列12類入口，手機線路限制不外推至全部途徑。',
  '- [Fuji TV節目頁](https://www.fujitv.co.jp/b_hp/140607akbsousenkyo_pr/)確認6月7日生中繼；另一[官方播送索引](https://cdn.akb48.co.jp/sousenkyo/37thsingle/Pid%3D16216_news_detail.html)直連404，區域時段只按索引保存。[福岡店觀戰公告](https://www.akb48.co.jp/news/detailpage/16408)屬預定方案，不證明個人資格或完成到場。',
  '- [ORICON同期報道](https://www.oricon.co.jp/news/2038338/full/)報雨勢、第一部延遲與檢查數字；[官方ペナントレース規則](https://www.akb48.co.jp/news/detail.php?id=15740)及[6月10日分項點數](https://www.akb48.co.jp/news/detail.php?id=16481)記得票如何轉成隊伍賽分數，不等同最終名次。',
  `- H195新增9來源／8主張／5群體事件並更新總選結果事件連結；0成員列／人年。玩家投票、收視、付款、到場及海外可用性未知，所有遭遇仍research-only。詳見[H195研究稿](${reportPath})。`,
].join('\n');
if (inventory.some((line) => line.startsWith('### 2014年第6回選抜総選挙的投票權'))) throw new Error('H195 source inventory section already exists');
const h194Index = inventory.findIndex((line) => line.startsWith('### 2014年國立競技場AKB48單獨公演的正式DVD後看路徑'));
if (h194Index < 0) throw new Error('Missing H194 source inventory anchor');
inventory.splice(h194Index, 0, ...h195Section.split('\n'), '');
saveLines('SOURCE_INVENTORY.md', inventory);

Object.assign(summary, {
  date: '2026-10-29',
  sources: sources.length,
  claims: claims.length,
  group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length,
  history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  latest_batch_member_event_rows: 0,
  latest_batch_new_member_years: 0,
  latest_batch_sources_added: 9,
  latest_batch_claims_added: 8,
  latest_batch_group_events_added: 5,
  latest_batch_group_events_updated: 1,
  latest_batch_duplicate_member_rows_removed: 0,
  research_validation_note: 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.',
});
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
};
summary.latest_research_batch = {
  id: 'H195', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 9, claims_added: 8, group_events_added: 5, group_events_updated: 1,
  member_event_rows_added: 0, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 0, member_years_added: 0, verified_member_year_denominator: null,
  artifact: reportPath,
};
summary.latest_research_batch_note = 'H195 records the 2014 sixth election’s candidacy, dated ballot routes, qualified mobile-vote limit, regional broadcast/cafe options, ORICON-attributed weather delay and the election-only team-pennant points. Player access and attendance remain unknown; no member rows or runtime/playthrough are inferred.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);

writeJson(syncSummaryPath, {
  batch: 'H195', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length, known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null, history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  research_validation: `${validation.passed}/${validation.passed + validation.failed} PASS`,
  latest_batch: { sources_added: 9, claims_added: 8, group_events_added: 5, existing_group_events_updated: 1, member_rows_added: 0, member_years_added: 0 },
  artifacts: [reportPath, 'scripts/apply-akb-2014-election-access-and-pennant-h195.mjs', 'scripts/validate-r15-research.mjs', 'scripts/sync-r15-h195-docs.mjs'],
  note: 'Validation covers research-data integrity and the frozen 0.11 manifest only; no gameplay, browser, build, save or replay test was run.',
});
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, events: events.length, member_rows: memberEvents.length, matrix: matrix.counts, validation: `${validation.passed}/${validation.passed + validation.failed} PASS`, synced: syncSummaryPath }, null, 2));
