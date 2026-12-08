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

const matrixRow = matrix.rows.find((row) => row.id === 'H189');
const claimIds = claims.filter((row) => /^AKB15-C98[2-7]$/.test(row.id)).map((row) => row.id);
const sourceIds = sources.filter((row) => /^AKB15-S98[0-5]$/.test(row.id)).map((row) => row.id);
const relatedEvents = events.filter((row) => (row.claim_ids ?? []).some((id) => claimIds.includes(id)));
const newEvents = relatedEvents.filter((row) => row.id !== 'akb-2012-dareka-support-special-theater-performance-2012-03-11');
const memberRows = memberEvents.filter((row) => (row.topic_group ?? '') === '2012_akbus_handover_shared_roster');
if (!matrixRow || claimIds.length !== 6 || sourceIds.length !== 6 || relatedEvents.length !== 6 || newEvents.length !== 5 || memberRows.length !== 15 || validation.passed !== 189 || validation.failed !== 0) {
  throw new Error(`H189 sync prerequisites failed: ${JSON.stringify({ matrix: Boolean(matrixRow), claims: claimIds.length, sources: sourceIds.length, relatedEvents: relatedEvents.length, newEvents: newEvents.length, memberRows: memberRows.length, validation: { passed: validation.passed, failed: validation.failed } })}`);
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${validation.counts.unified_member_cohort_rows}列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年，完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H189（2026-10-29）：追查2012年「誰かのために」周年行動的募款更新、四劇場特別公演、AKBus公開儀式及一年後使用回報。新增6來源／6主張／5團體事件，補充H188既有特別公演事件，並為4月14日15位具名參與者新增一筆共享活動題材（新增15列／0個去重人年；869維持、分母unknown）。2月公布的585,259,888円是後續入款，1,254,175,973円為包含既有款項的累計額，不可相加；30輛車是計劃，不證明同日全數交付。3月11日報道分記四劇場／SDN中繼、282人合計口徑、14時46分默哀及2,040,515円當日募款。4月報道具名15位成員、山元町儀式及九首歌；2013官方回顧只稱一台AKBus仍運行。YouTube LIVE只核到官方預告，是否成功播放及個人可及性未核。驗收${validation.passed}/${validation.passed + validation.failed} PASS；research-only，runtime／存檔／replay與0.11凍結不變。詳見[H189研究稿](docs/research/akb-2012-dareka-anniversary-and-akbus-h189.md)。`;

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
replaceOrInsert(progress, '- H189（2026-10-29）：', '- H188（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H189新增6來源／6主張／5團體事件／15共享成員題材、0新人年；H188既有公演事件補證，完整分母unknown。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H173–H189均為research-only。`);
replaceStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs（189/189 PASS）、node scripts/sync-r15-h189-docs.mjs。H189已套用，不要重跑apply腳本；只改研究資料，沒有runtime改動。');
replaceStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
saveLines('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
replaceOrInsert(tasks, '- [x] H189（2026-10-29）：', '- [x] H188（2026-10-29）：', `- [x] ${entry.slice(2)}`);
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數：${countText} H189新增6來源／6主張／5團體事件／15成員題材，0新人年；補證H188既有事件。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
replaceStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText}`);
replaceStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：續查2013年3月11日東北支援活動的同期公告、實際舉行報告、地點與具名名單；將官方預告、事後回顧、現場名單及後來媒體回看分開記錄，未有來源的場次／成員保留未知。');
saveLines('TASKS.md', tasks);

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = lines(file);
  replaceOrInsert(handoff, '- H189（2026-10-29）：', '- H188（2026-10-29）：', entry);
  const prefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, prefix, `${prefix}${countText} H189新增5團體事件／15共享成員題材，0新人年；補證H188公演事件。`);
  replaceStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
  replaceStart(handoff, '- History matrix ', `- ${matrixText} H173–H189為research-only。`);
  if (file === 'CODEX_HANDOFF.md') {
    replaceStart(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：build-member-year-coverage、validate-r15-research（189/189 PASS）及sync-r15-h189-docs；未跑build、遊戲或browser測試。不要重跑已套用的H189 apply腳本。');
    replaceStart(handoff, '- 下一步：', '- 下一步：續查2013年3月11日東北支援活動的同期公告、實際舉行報告、地點與具名名單；按公告／回顧／現場名單分層，未知名單不推定。');
  } else {
    replaceStart(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：build-member-year-coverage、validate-r15-research 189/189 PASS、sync-r15-h189-docs；未跑build、遊戲、browser或runtime測試。');
    replaceStart(handoff, '- 下一步：', '- 下一步：盤點2013-03-11東北支援活動的同期證據與地點／名單，先確認已存在資料，避免重複事件或把事後回顧倒灌為即時公告。');
  }
  saveLines(file, handoff);
}

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H189新增6來源／6主張／5團體事件／15共享成員題材、0新人年，並補證H188既有事件。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；未接runtime／存檔。`);
replaceStart(readme, '研究資料更新至', `研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H189補2012年「誰かのために」周年行動之募款、特別公演、AKBus交付儀式及一年後的單車回報；將公告、活動報道、官方回顧及玩家可能接觸分開，仍為research-only。${matrixText}詳見[H189研究稿](docs/research/akb-2012-dareka-anniversary-and-akbus-h189.md)、[H188研究稿](docs/research/akb-2011-dareka-project-cancellation-charity-visits-h188.md)及[當前交接](CODEX_HANDOFF.md)。`);
saveLines('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-10-29）';
inventory[2] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H189涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援及AKBus後續。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h189Section = [
  '### 2012–2013年「誰かのために」周年公演、募款與AKBus後續（H189；S980–S985／C982–C987）',
  '- [ORICON 2012-02-18](https://www.oricon.co.jp/news/2007140/full/)報道後續募款585,259,888円與累計1,254,175,973円，累計包含既有款項，不可相加；30輛車及四劇場特別公演是計劃／公告。3月9日官方索引可核YouTube LIVE公告，直播是否成功及區域可及性未核。',
  '- [ORICON 2012-03-11](https://www.oricon.co.jp/news/2008260/full/)報道AKB／SKE／NMB／HKT四劇場同期公演、SDN於握手會場中繼、282人合計口徑、14時46分默哀與當日2,040,515円募款；此金額不與2月專案累計重複相加。[Eiga.com 3月12日報道](https://eiga.com/news/20120312/11/)提供交叉核對。',
  '- [Deview 2012-04-14](https://deview.co.jp/News?am_article_id=2010216&set_cookie=2)列15名具名成員、山元町儀式及九首歌；這不證明30輛車同日全數交付。[AKB官方2013-04-14回顧](https://www.akb48.co.jp/news/detailpage/10544)稱一台AKBus仍在運行，僅作一例延後回響。',
  '- 新增6來源／6主張／5團體事件；更新H188既有特別公演事件。15名具名參與者共用一筆來源支持的成員題材，新增0人年；玩家是否看直播、出席、捐款或後來才知道均未實玩。研究與遭遇草稿research-only。詳見[H189研究稿](docs/research/akb-2012-dareka-anniversary-and-akbus-h189.md)。',
].join('\n');
const h189Index = inventory.findIndex((line) => line.startsWith('### 2012–2013年「誰かのために」周年公演'));
const h188Index = inventory.findIndex((line) => line.startsWith('### 2011–2012年「誰かのために」'));
if (h189Index >= 0) inventory.splice(h189Index, 5, ...h189Section.split('\n'));
else if (h188Index >= 0) inventory.splice(h188Index, 0, ...h189Section.split('\n'), '');
else throw new Error('Missing H188 source-inventory anchor');
saveLines('SOURCE_INVENTORY.md', inventory);

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length, history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  date: '2026-10-29', latest_batch_member_event_rows: memberRows.length, latest_batch_new_member_years: 0,
  latest_batch_sources_added: sourceIds.length, latest_batch_claims_added: claimIds.length, latest_batch_group_events_added: newEvents.length,
  latest_batch_group_events_updated: 1, latest_batch_existing_member_rows_enriched: 0,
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
  id: 'H189', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: sourceIds.length, claims_added: claimIds.length, group_events_added: newEvents.length, group_events_updated: 1,
  member_event_rows_added: memberRows.length, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: memberRows.length, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2012-dareka-anniversary-and-akbus-h189.md',
};
summary.latest_research_batch_note = 'H189 separates the 2012-02-18 additional donation tranche from the cumulative total and planned 30 vehicles; the official YouTube LIVE announcement from unverified stream completion; the four-theater March 11 performances and day-specific donation total; the April 14 AKBus event and its 15 named members from proof of a fleetwide handover; and the 2013 follow-up report about one operating bus. It adds 15 shared member topics and no verified member-years. Research-only; no runtime/save/replay integration.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);

const syncSummary = {
  batch: 'H189', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  added: { sources: sourceIds.length, claims: claimIds.length, group_events: newEvents.length, member_event_rows: memberRows.length, matrix_rows: 1, unique_member_years: 0 },
  updated: { h188_anniversary_performance_event: 1 },
  distinctions: ['additional donation tranche vs cumulative total', 'planned 30 buses vs one later reported bus in use', 'official YouTube LIVE schedule vs unverified stream completion', 'four theater performances vs day-specific donation total', '15 named AKBus event participants vs full fleet delivery', 'actual event date vs when later official report became knowable'],
  cumulative: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records, member_year_denominator: null, history_matrix: matrix.counts },
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
  playability: 'Research-only. No runtime, save/replay, member-choice, purchasing, event-access or player-memory branch was implemented or played.',
};
writeJson('output/r15-h189-sync-summary.json', syncSummary);
console.log(JSON.stringify(syncSummary, null, 2));
