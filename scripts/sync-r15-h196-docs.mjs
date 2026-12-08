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
const reportPath = 'docs/research/akb-2014-sixth-election-winner-transition-h196.md';
const syncSummaryPath = 'output/r15-h196-sync-summary.json';
const sourceIds = Array.from({ length: 4 }, (_, index) => `AKB15-S${1021 + index}`);
const claimIds = Array.from({ length: 4 }, (_, index) => `AKB15-C${1027 + index}`);
const memberRowIds = ['akb15-member-h196-watanabe-2014-election-title', 'akb15-member-h196-sashihara-2014-runner-up'];
const matrixRow = matrix.rows.find((row) => row.id === 'H196');
const report = readFileSync(resolve(root, reportPath), 'utf8');
if (existsSync(resolve(root, syncSummaryPath)) || sourceIds.some((id) => !sources.some((row) => row.id === id)) ||
    claimIds.some((id) => !claims.some((row) => row.id === id)) || memberRowIds.some((id) => !memberEvents.some((row) => row.id === id)) ||
    !matrixRow || validation.passed !== 196 || validation.failed !== 0 || !report.includes('人物canonical映射仍暫列候選')) {
  throw new Error('H196 sync guard failed: applied records, report, matrix, successful validator output, or one-time sync state is invalid.');
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unified_member_cohort_rows}列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年，完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H196（2026-10-29）：沿既有第6回總選結果補入官方1–80名次、渡辺麻友首次奪冠／指原莉乃由前屆冠軍列第2、得獎演說摘要與總票數口徑。新增4來源／4主張，更新既有結果事件1列，新增渡辺麻友與指原莉乃2筆成員topic；兩者均不增加已核AKB人年：渡辺canonical身份仍待合併，指原2014所屬HKT48。總票2,689,427按日刊スポーツ報道列為投票張數，不是獨立粉絲數；公開發言只作摘要，無玩家投票／收視／個人反應證據。累計${sources.length}來源／${claims.length}主張／${events.length}群體事件／${memberEvents.length}成員候選，${coverage.counts.known_verified_member_year_records}已核人年、分母unknown。驗收${validation.passed}/${validation.passed + validation.failed} PASS；research-only，runtime／存檔／replay與0.11凍結不變。詳見[H196研究稿](${reportPath})。`;
const nextTask = '- [ ] 下一步：追查2014年37th單曲「心のプラカード」由選舉名次到實際發售、MV／媒體曝光與可接觸管道；分開官方安排、完成報道與銷量口徑，不將票數／名次當作玩家已購買、觀看或支持的證明。';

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
replaceOrInsert(progress, '- H196（2026-10-29）：', '- H195（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H196新增4來源／4主張／2成員topic並更新既有結果事件1列；新增0群體事件、0已核人年。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H173–H196均為research-only。`);
replaceStart(progress, '- R15當前可重跑資料整理：', `- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（${coverage.counts.known_verified_member_year_records}個已核人年）、node scripts/validate-r15-research.mjs（${validation.passed}/${validation.passed + validation.failed} PASS）、node scripts/sync-r15-h196-docs.mjs。H190–H196已套用；不要重跑其apply／repair／sync腳本；只改研究資料，沒有runtime改動。`);
replaceStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
saveLines('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
replaceOrInsert(tasks, '- [x] H196（2026-10-29）：', '- [x] H195（2026-10-29）：', `- [x] ${entry.slice(2)}`);
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數：${countText} H196新增4來源／4主張／2成員topic、更新結果事件1列，新增0群體事件／0已核人年。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
replaceStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText}`);
replaceStart(tasks, '- [ ] 下一步：', nextTask);
saveLines('TASKS.md', tasks);

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = lines(file);
  replaceOrInsert(handoff, '- H196（2026-10-29）：', '- H195（2026-10-29）：', entry);
  const totalPrefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, totalPrefix, `${totalPrefix}${countText} H196新增4來源／4主張／2成員topic，更新結果事件1列；0群體事件／0已核人年。`);
  replaceStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
  replaceStart(handoff, '- History matrix ', `- ${matrixText} H173–H196均為research-only。`);
  replaceStart(handoff, '- 最近重跑的命令：', file === 'CODEX_HANDOFF.md'
    ? `- 最近重跑的命令：build-member-year-coverage（${coverage.counts.known_verified_member_year_records}個已核人年）、validate-r15-research（${validation.passed}/${validation.passed + validation.failed} PASS）及sync-r15-h196-docs；未跑build、遊戲或browser測試。不要重跑已套用的H190–H196 apply／repair／sync腳本。`
    : `- 最近重跑的命令：build-member-year-coverage ${coverage.counts.known_verified_member_year_records}個已核人年、validate-r15-research ${validation.passed}/${validation.passed + validation.failed} PASS、sync-r15-h196-docs；未跑build、遊戲、browser或runtime測試。`);
  replaceStart(handoff, '下一步：', nextTask.replace('- [ ] ', ''));
  saveLines(file, handoff);
}

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H196新增4來源／4主張／2成員topic、更新1既有結果事件；新增0群體事件及0已核人年。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；未接runtime／存檔。`);
replaceStart(readme, '研究資料更新至', `研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H196沿2014年第6回總選結果補官方1–80名次、渡辺麻友首次奪冠及同期公開發言摘要、前屆冠軍指原莉乃列第2和總票數來源口徑。人物映射限制明示；投票張數不當作獨立粉絲，玩家參與與情緒未知。H195另補投票、區域觀戰及隊伍賽延遲回響。仍research-only，未改runtime、存檔、replay或凍結0.11。${matrixText}詳見[H196研究稿](${reportPath})、[H195研究稿](docs/research/akb-2014-election-access-and-pennant-h195.md)及[當前交接](CODEX_HANDOFF.md)。`);
saveLines('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
const intro = inventory.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (intro < 0) throw new Error('Missing source inventory introduction');
inventory[intro] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H196涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／完整結果、投票權與地域觀戰、隊伍賽分項、海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續及國立競技場公演／DVD後看。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h196Section = [
  '### 2014年第6回選抜総選挙：渡辺麻友首位與指原莉乃交棒（H196；S1021–S1024／C1027–C1030）',
  '- [AKB48官方完整結果](https://www.akb48.co.jp/news/detail.php?id=16439)列渡辺麻友第1位、指原莉乃第2位及1–80名次；[ORICON同期報道](https://www.oricon.co.jp/news/2038346/full/)稱渡辺經六次參選首次登頂，指原為前屆冠軍。',
  '- [Billboard Japan](https://www.billboard-japan.com/d_news/detail/20432/2)只作冠軍公開發言摘要；[日刊スポーツ](https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20140607-1313436.html)報總票2,689,427，這是票數不是獨立投票者。兩筆成員topic不增加已核人年：渡辺身份映射仍是候選，指原2014年屬HKT48。',
  `- H196新增4來源／4主張，更新既有結果事件1列，增2筆成員topic、0群體事件／0已核人年；玩家投票、觀看與集體反應未知，仍research-only。詳見[H196研究稿](${reportPath})。`,
].join('\n');
if (inventory.some((line) => line.startsWith('### 2014年第6回選抜総選挙：渡辺麻友首位'))) throw new Error('H196 source inventory section already exists');
const h195Index = inventory.findIndex((line) => line.startsWith('### 2014年第6回選抜総選挙的投票權、地域觀戰'));
if (h195Index < 0) throw new Error('Missing H195 source inventory anchor');
inventory.splice(h195Index, 0, ...h196Section.split('\n'), '');
saveLines('SOURCE_INVENTORY.md', inventory);

Object.assign(summary, {
  date: '2026-10-29', sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length, history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  latest_batch_member_event_rows: 2, latest_batch_new_member_years: 0,
  latest_batch_sources_added: 4, latest_batch_claims_added: 4, latest_batch_group_events_added: 0,
  latest_batch_group_events_updated: 1, latest_batch_duplicate_member_rows_removed: 0,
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
  id: 'H196', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 4, claims_added: 4, group_events_added: 0, group_events_updated: 1,
  member_event_rows_added: 2, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 0, member_years_added: 0, verified_member_year_denominator: null,
  artifact: reportPath,
};
summary.latest_research_batch_note = 'H196 enriches the 2014 sixth-election result with the official top-80 record, Watanabe Mayu’s first election title after six attempts, Sashihara Rino’s runner-up result, a paraphrased public speech and a source-attributed ballot total. It adds two uncounted member topics, no verified member-years and no runtime/playthrough.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);
writeJson(syncSummaryPath, {
  batch: 'H196', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length, known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null, history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap, research_validation: `${validation.passed}/${validation.passed + validation.failed} PASS`,
  latest_batch: { sources_added: 4, claims_added: 4, group_events_added: 0, existing_group_events_updated: 1, member_rows_added: 2, member_years_added: 0 },
  artifacts: [reportPath, 'scripts/apply-akb-2014-sixth-election-winner-transition-h196.mjs', 'scripts/validate-r15-research.mjs', 'scripts/sync-r15-h196-docs.mjs'],
  note: 'Validation covers research-data integrity and frozen 0.11 only; no gameplay, browser, build, save or replay test was run.',
});
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, events: events.length, member_rows: memberEvents.length, member_years: coverage.counts.known_verified_member_year_records, matrix: matrix.counts, validation: `${validation.passed}/${validation.passed + validation.failed} PASS`, synced: syncSummaryPath }, null, 2));
