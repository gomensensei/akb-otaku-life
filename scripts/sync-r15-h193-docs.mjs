import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const lines = (path) => readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n');
const saveLines = (path, rows) => writeFileSync(resolve(root, path), rows.join('\n'), 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${pack}/sources.json`);
const claims = readJson(`${pack}/claims.json`);
const events = readJson(`${pack}/events.json`);
const memberEvents = readJson(`${pack}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const summary = readJson('output/r15-summary.json');
const sourceIds = sources.filter((row) => /^AKB15-S100[5-8]$/.test(row.id)).map((row) => row.id);
const claimIds = claims.filter((row) => /^AKB15-C101[2-5]$/.test(row.id)).map((row) => row.id);
const h193Events = events.filter((row) => (row.claim_ids ?? []).some((id) => claimIds.includes(id)));
const h193Rows = memberEvents.filter((row) => row.id.startsWith('akb15-member-h193-'));
const matrixRow = matrix.rows.find((row) => row.id === 'H193');
const report = readFileSync(resolve(root, 'docs/research/akb-2014-national-stadium-first-day-h193.md'), 'utf8');
if (sourceIds.length !== 4 || claimIds.length !== 4 || h193Events.length !== 3 || h193Rows.length !== 2 || !matrixRow || validation.passed !== 193 || validation.failed !== 0 || !report.includes('912個已核人年') || !report.includes('沒有安排戲院')) {
  throw new Error(`H193 sync prerequisites failed: ${JSON.stringify({ sources: sourceIds.length, claims: claimIds.length, events: h193Events.length, memberRows: h193Rows.length, matrix: Boolean(matrixRow), validation: { passed: validation.passed, failed: validation.failed }, reportCounts: report.includes('912個已核人年'), reportNoCinema: report.includes('沒有安排戲院') })}`);
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unified_member_cohort_rows}列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年，完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H193（2026-10-29）：補查2014-03-29 AKB48國立競技場單獨公演，並分清翌日3月30日原定集團場取消。新增4來源／4主張／3群體事件／2筆具名成員公開工作：一般票8,800円及申請抽選（官方索引頁直連404）、3月24日完售與無戲院中継／天候指引、3月29日完成的55曲約4小時演出、ORICON報約7萬觀眾及日刊スポーツ報92名成員同時登台。保留媒體口徑，不把約7萬改作掃票數；石中登場與「暴れるぞ～」只記大島優子公開舞台，並沿用其既有畢業topic；高橋みなみ國立56年歷史感言另增一topic。0新增人年（912維持，完整分母unknown）。驗收${validation.passed}/${validation.passed + validation.failed} PASS；research-only，runtime／存檔／replay與0.11凍結不變。詳見[H193研究稿](docs/research/akb-2014-national-stadium-first-day-h193.md)。`;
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
replaceOrInsert(progress, '- H193（2026-10-29）：', '- H192（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H193新增4來源／4主張／3群體事件／2成員題材、0新人年；完整分母unknown。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H173–H193均為research-only。`);
replaceStart(progress, '- R15當前可重跑資料整理：', `- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（${coverage.counts.known_verified_member_year_records}個已核人年）、node scripts/validate-r15-research.mjs（${validation.passed}/${validation.passed + validation.failed} PASS）、node scripts/sync-r15-h193-docs.mjs。H190–H193已套用；不要重跑其apply／repair腳本；只改研究資料，沒有runtime改動。`);
replaceStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
saveLines('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
replaceOrInsert(tasks, '- [x] H193（2026-10-29）：', '- [x] H192（2026-10-29）：', `- [x] ${entry.slice(2)}`);
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數：${countText} H193新增4來源／4主張／3群體事件／2成員題材、0新人年。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
replaceStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText}`);
replaceStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：查證2014-03-29國立競技場單獨公演其後的正式DVD／Blu-ray或其他合法回看：找官方商品目錄、發售與價格、收錄版本／內容，區分預約公告、正式發售與任何個人購買觀看；不得把後來商品回填成當晚可得的直播。');
saveLines('TASKS.md', tasks);

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = lines(file);
  replaceOrInsert(handoff, '- H193（2026-10-29）：', '- H192（2026-10-29）：', entry);
  const totalPrefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, totalPrefix, `${totalPrefix}${countText} H193新增4來源／4主張／3群體事件與2筆具名成員topic；0新人人年。`);
  replaceStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
  replaceStart(handoff, '- History matrix ', `- ${matrixText} H173–H193為research-only。`);
  replaceStart(handoff, '- 最近重跑的命令：', file === 'CODEX_HANDOFF.md'
    ? `- 最近重跑的命令：build-member-year-coverage（${coverage.counts.known_verified_member_year_records}個已核人年）、validate-r15-research（${validation.passed}/${validation.passed + validation.failed} PASS）及sync-r15-h193-docs；未跑build、遊戲或browser測試。不要重跑已套用的H190–H193 apply／repair腳本。`
    : `- 最近重跑的命令：build-member-year-coverage ${coverage.counts.known_verified_member_year_records}個已核人年、validate-r15-research ${validation.passed}/${validation.passed + validation.failed} PASS、sync-r15-h193-docs；未跑build、遊戲、browser或runtime測試。`);
  replaceStart(handoff, '- 下一步：', '- 下一步：查官方目錄核對2014-03-29國立單獨公演的正式商品／合法回看途徑、價格與收錄內容，分開公告與實際發售，個人購買／觀看仍未知。');
  saveLines(file, handoff);
}

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H193新增4來源／4主張／3群體事件與2筆具名成員工作，0新增人年。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；未接runtime／存檔。`);
replaceStart(readme, '研究資料更新至', `研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H193補2014-03-29已完成的國立競技場AKB48單獨公演，記一般售票抽選、完售後無戲院中継、室外天候指引、55曲／約4小時與兩位成員公開舞台細節。3月30日取消仍是不同事件；約7萬與92名均按同期媒體歸因，不復原完整cast。仍research-only。${matrixText}詳見[H193研究稿](docs/research/akb-2014-national-stadium-first-day-h193.md)、[H192研究稿](docs/research/akb-2013-third-kouhaku-h192.md)及[當前交接](CODEX_HANDOFF.md)。`);
saveLines('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
const intro = inventory.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (intro < 0) throw new Error('Missing source inventory introduction');
inventory[intro] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H193涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援及AKBus後續。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h193Section = [
  '### 2014年3月29日國立競技場AKB48單獨公演：現場限定及翌日取消邊界（H193；S1005–S1008／C1012–C1015）',
  '- [AKB官方售票索引](https://www.akb48.co.jp/news/detailpage/14977)列8,800円指定席及3月19–21日抽選申請，直連目前404；[3月24日官方公告](https://www.akb48.co.jp/news/detailpage/15030)證指定席售完、沒有戲院中継、死角席最後申請期、室外冷暖／降雨與傘／雨衣規則。預報不等同當日天氣，沒有個人票務或出席推論。',
  '- [ORICON](https://www.oricon.co.jp/news/2035764/)報道AKB單獨公演約4小時、55曲及約7萬觀眾，並提到7月改修；[日刊スポーツ](https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20140329-1277354.html)列粉紅旗、92名成員登台與大島優子石中登場。兩者數字屬報道口徑，不是完整cast或掃票數。',
  '- 大島優子沿用既有畢業topic，高橋みなみ的國立56年歷史公開感言另成topic；新增4來源／4主張／3團體事件／2成員topic、0新人年。3月29日演出完成，3月30日因荒天取消為獨立事件，全部research-only。詳見[H193研究稿](docs/research/akb-2014-national-stadium-first-day-h193.md)。',
].join('\n');
const h193Index = inventory.findIndex((line) => line.startsWith('### 2014年3月29日國立競技場AKB48單獨公演：'));
const h192Index = inventory.findIndex((line) => line.startsWith('### 2013年第3回AKB48紅白対抗歌合戦：'));
if (h193Index >= 0) inventory.splice(h193Index, 4, ...h193Section.split('\n'));
else if (h192Index >= 0) inventory.splice(h192Index, 0, ...h193Section.split('\n'), '');
else throw new Error('Missing H192 source inventory anchor');
saveLines('SOURCE_INVENTORY.md', inventory);

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed, date: '2026-10-29',
  latest_batch_member_event_rows: h193Rows.length, latest_batch_new_member_years: 0,
  latest_batch_sources_added: sourceIds.length, latest_batch_claims_added: claimIds.length,
  latest_batch_group_events_added: h193Events.length, latest_batch_group_events_updated: 0,
  latest_batch_existing_member_rows_enriched: 0, latest_batch_duplicate_member_rows_removed: 0,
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
  id: 'H193', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: sourceIds.length, claims_added: claimIds.length, group_events_added: h193Events.length, group_events_updated: 0,
  member_event_rows_added: h193Rows.length, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: h193Rows.filter((row) => row.member_year_counted).length,
  member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2014-national-stadium-first-day-h193.md',
};
summary.latest_research_batch_note = 'H193 records the completed March 29, 2014 AKB48 National Stadium solo concert and keeps the March 30 all-group cancellation separate. Official indexed sale terms, sold-out/no-cinema access, weather guidance and same-day press details are preserved. Oshima Yuko’s opening remains within her existing 2014 graduation topic; Takahashi Minami gains a distinct public-statement topic; no new member-years or complete 92-person cast are inferred. Research-only.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);
const syncSummary = {
  batch: 'H193', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  added: { sources: sourceIds.length, claims: claimIds.length, group_events: h193Events.length, member_event_rows: h193Rows.length, matrix_rows: 1, unique_member_years: 0 },
  distinctions: ['March 29 completed AKB48 solo show vs March 30 canceled all-group show', 'official indexed ticket terms vs direct 404 limit', 'reserved-seat sellout vs restricted-view application window', 'no cinema relay vs later legal video not yet checked', 'notice-time 40% rain forecast vs actual weather unknown', 'ORICON reported 70,000 vs verified ticket scans unknown', 'reported 92 members on stage vs no complete named cast', 'Oshima shared farewell topic vs Takahashi’s separate public-statement topic'],
  cumulative: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records, member_year_denominator: null, history_matrix: matrix.counts },
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
  playability: 'Research-only. No runtime, save/replay, player ticket decision, actual attendance, weather branch or viewing path was implemented or played.',
};
writeJson('output/r15-h193-sync-summary.json', syncSummary);
console.log(JSON.stringify(syncSummary, null, 2));
