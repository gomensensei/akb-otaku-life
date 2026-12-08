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

const sourceIds = sources.filter((row) => /^AKB15-S98[6-9]$/.test(row.id) || row.id === 'AKB15-S990').map((row) => row.id);
const claimIds = claims.filter((row) => /^AKB15-C99[0-6]$/.test(row.id) || /^AKB15-C98[8-9]$/.test(row.id)).map((row) => row.id);
const h190Events = events.filter((row) => (row.claim_ids ?? []).some((id) => claimIds.includes(id)));
const memberRows = memberEvents.filter((row) => (row.claim_ids ?? []).some((id) => claimIds.includes(id)));
const visitRows = memberRows.filter((row) => (row.topic_group ?? '') === '2013_03_11_dareka_tohoku_visits_shared_roster');
const namedDetailRows = memberRows.filter((row) => ['2013_ohtsuchi_two_year_return_report', '2013_yamada_hope_bell_public_action'].includes(row.topic_group));
const scheduledRows = memberRows.filter((row) => (row.topic_group ?? '') === '2013_akb_theater_scheduled_cast_notice');
const matrixRow = matrix.rows.find((row) => row.id === 'H190');
const h190Report = readFileSync(resolve(root, 'docs/research/akb-2013-dareka-anniversary-visits-h190.md'), 'utf8');

if (sourceIds.length !== 5 || claimIds.length !== 9 || h190Events.length !== 16 || memberRows.length !== 88 || visitRows.length !== 59 || namedDetailRows.length !== 2 || scheduledRows.length !== 27 || !matrixRow || validation.passed !== 190 || validation.failed !== 0 || !h190Report.includes('高島祐利奈')) {
  throw new Error(`H190 sync prerequisites failed: ${JSON.stringify({ sources: sourceIds.length, claims: claimIds.length, events: h190Events.length, memberRows: memberRows.length, visitRows: visitRows.length, namedDetailRows: namedDetailRows.length, scheduledRows: scheduledRows.length, matrix: Boolean(matrixRow), validation: { passed: validation.passed, failed: validation.failed } })}`);
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${validation.counts.unified_member_cohort_rows}列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年，完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H190（2026-10-29）：整理2013年3月11日「誰かのために」十地訪問、四劇場公演及延後報道。同期ORICON列岩手／宮城／福島三縣十個市町、每地六人共60個姓名；59人連到既有身份，松井玲奈保留name-only。官方回顧補希望の鐘、儀式、曲目及免費DMM至4月10日，但原頁刊登時間unknown；AKB劇場28人名單只證預定，27人映射、未核演後名單，高島祐利奈未建ID。電影.com於3月14日報大島優子重訪大槌町及截至3月12日累計義援金1,300,045,904円，不推算個人捐款或考試因果。新增5來源／9主張／16團體事件／88成員候選（59完成訪問共用、2個別公開細節、27預定出演候選）；新增42個日期限定已核人年（869→911，完整分母unknown）。驗收${validation.passed}/${validation.passed + validation.failed} PASS；research-only，runtime／存檔／replay及0.11凍結不變。詳見[H190研究稿](docs/research/akb-2013-dareka-anniversary-visits-h190.md)。`;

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
replaceOrInsert(progress, '- H190（2026-10-29）：', '- H189（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H190新增5來源／9主張／16團體事件／88成員題材，42個日期限定新人人年；完整分母unknown。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H173–H190均為research-only。`);
replaceStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs（190/190 PASS）、node scripts/sync-r15-h190-docs.mjs。H190已套用；不要重跑apply或修復腳本。只改研究資料，沒有runtime改動。');
replaceStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
saveLines('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
replaceOrInsert(tasks, '- [x] H190（2026-10-29）：', '- [x] H189（2026-10-29）：', `- [x] ${entry.slice(2)}`);
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數：${countText} H190新增5來源／9主張／16團體事件／88成員題材、42日期限定人年。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
replaceStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText}`);
replaceStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：盤點現有2013年事件後，研究AKB48 8周年公演／劇場周邊中尚未入庫的同期公告與實際名單；先核官方及同期報道是否已被其他批次涵蓋，避免重複事件，未證實的演出名單與觀眾經驗保留未知。');
saveLines('TASKS.md', tasks);

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = lines(file);
  replaceOrInsert(handoff, '- H190（2026-10-29）：', '- H189（2026-10-29）：', entry);
  const totalPrefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, totalPrefix, `${totalPrefix}${countText} H190新增5來源／9主張／16團體事件／88成員題材及42日期限定人年；完整分母unknown。`);
  replaceStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
  replaceStart(handoff, '- History matrix ', `- ${matrixText} H173–H190為research-only。`);
  replaceStart(handoff, '- 最近重跑的命令：', file === 'CODEX_HANDOFF.md'
    ? '- 最近重跑的命令：build-member-year-coverage、validate-r15-research（190/190 PASS）及sync-r15-h190-docs；未跑build、遊戲或browser測試。不要重跑已套用的H190 apply／repair腳本。'
    : '- 最近重跑的命令：build-member-year-coverage、validate-r15-research 190/190 PASS、sync-r15-h190-docs；未跑build、遊戲、browser或runtime測試。');
  replaceStart(handoff, '- 下一步：', '- 下一步：先盤點2013年12月8日AKB48 8周年劇場公演／劇場周邊的現有資料與來源；如未覆蓋，補查同期公告、實際名單與不同可知時間，未知保留unknown。');
  saveLines(file, handoff);
}

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H190新增5來源／9主張／16團體事件／88共享成員題材與42日期限定新人人年。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；未接runtime／存檔。`);
replaceStart(readme, '研究資料更新至', `研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H190補2013年3月11日東北十地訪問與四劇場公演、免費曲／DMM路徑、劇場預定cast及大槌町後續報道。60個訪問姓名有59個身份映射；活動報告、同步報道與未標刊登時間的官方回顧分開，仍為research-only。${matrixText}詳見[H190研究稿](docs/research/akb-2013-dareka-anniversary-visits-h190.md)、[H189研究稿](docs/research/akb-2012-dareka-anniversary-and-akbus-h189.md)及[當前交接](CODEX_HANDOFF.md)。`);
saveLines('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-10-29）';
const inventoryIntro = inventory.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (inventoryIntro < 0) throw new Error('Missing source inventory introduction');
inventory[inventoryIntro] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H190涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援及AKBus後續。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片.`;
const h190Section = [
  '### 2013年「誰かのために」3・11十地訪問、劇場公演與延後回響（H190；S986–S990／C988–C996）',
  '- [ORICON 2013-03-11 20:00](https://www.oricon.co.jp/news/2022484/full/)列岩手／宮城／福島十個市町及60名訪問成員；官方[活動報告](https://www.akb48.co.jp/darekanotameni/report.php)列各地細節、免費劇場票及DMM檔期，但原始發布時間unknown。每地六人中59個映射至既有身份，松井玲奈保留name-only。',
  '- [AKB48 Official Blog](https://ameblo.jp/akihabara48/entry-11488129120.html)列28名AKB劇場預定出演者與1,000円慈善T-shirt路徑；只當預定名單，27人映射，高島祐利奈未建身份，未證演後完整cast。',
  '- [映画.com 2013-03-14 04:00](https://eiga.com/news/20130314/1/)報道大島優子重訪大槌町及截至3月12日的累計義援金1,300,045,904円，不是玩家個人捐款；匿名學生保持匿名且不推導因果。官方[フォトギャラリー](https://www.akb48.co.jp/darekanotameni/photo_gallery.php)說十位攝影師同行及照片用於MV，原上架時間unknown，不鏡像照片。',
  '- 新增5來源／9主張／16團體事件／88成員候選（59完成訪問共用、2個別細節、27預定cast）；新增42個日期限定已核人年。免費歌曲及DMM路徑不代表玩家可及性；遭遇草稿research-only。詳見[H190研究稿](docs/research/akb-2013-dareka-anniversary-visits-h190.md)。',
].join('\n');
const h190Index = inventory.findIndex((line) => line.startsWith('### 2013年「誰かのために」3・11十地訪問'));
const h189Index = inventory.findIndex((line) => line.startsWith('### 2012–2013年「誰かのために」周年公演'));
if (h190Index >= 0) inventory.splice(h190Index, 4, ...h190Section.split('\n'));
else if (h189Index >= 0) inventory.splice(h189Index, 0, ...h190Section.split('\n'), '');
else throw new Error('Missing H189 source inventory anchor');
saveLines('SOURCE_INVENTORY.md', inventory);

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length, history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  date: '2026-10-29', latest_batch_member_event_rows: memberRows.length, latest_batch_new_member_years: 42,
  latest_batch_sources_added: sourceIds.length, latest_batch_claims_added: claimIds.length, latest_batch_group_events_added: h190Events.length,
  latest_batch_group_events_updated: 0, latest_batch_existing_member_rows_enriched: 0,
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
  id: 'H190', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: sourceIds.length, claims_added: claimIds.length, group_events_added: h190Events.length, group_events_updated: 0,
  member_event_rows_added: memberRows.length, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: memberRows.length, member_years_added: 42, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2013-dareka-anniversary-visits-h190.md',
};
summary.latest_research_batch_note = 'H190 separates the contemporaneous March 11 ORICON report from an official archive with unknown original publication time; ten completed six-member visits from a scheduled 28-name AKB theater roster; four theater performances and free DMM archive terms from unknown regional access; the ¥1,000 optional charity shirt from reported cumulative donations; and Oshima Yuko’s dated media follow-up from undated official bell details. It preserves 59 mapped visit identities, leaves Matsui Rena name-only and Takashima Yurina unresolved, adds 88 member candidates and 42 date-scoped member-years, and does not infer full membership intervals or player participation. Research-only; no runtime/save/replay integration.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);

const syncSummary = {
  batch: 'H190', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  added: { sources: sourceIds.length, claims: claimIds.length, group_events: h190Events.length, member_event_rows: memberRows.length, matrix_rows: 1, unique_member_years: 42 },
  distinctions: ['same-day ORICON report vs official archive with unknown original post time', 'ten completed six-person visits vs scheduled theater cast', 'reported free digital access vs unknown personal/regional availability', 'optional charity shirt vs reported cumulative donations', 'Oshima Yuko’s dated media follow-up vs Yokoyama Yui’s detail from an undated official archive', 'dated member activity slices vs full in-group membership intervals'],
  cumulative: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records, member_year_denominator: null, history_matrix: matrix.counts },
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
  playability: 'Research-only. No runtime, save/replay, member-choice, purchasing, event-access or player-memory branch was implemented or played.',
};
writeJson('output/r15-h190-sync-summary.json', syncSummary);
console.log(JSON.stringify(syncSummary, null, 2));
