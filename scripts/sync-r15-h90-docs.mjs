import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);

function replaceLine(path, prefix, replacement) {
  const raw = readText(path);
  const nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const rows = raw.split(/\r?\n/);
  const index = rows.findIndex((row) => row.startsWith(prefix));
  if (index < 0) throw new Error(`Could not locate ${prefix} in ${path}`);
  rows[index] = replacement;
  writeText(path, rows.join(nl));
}

function insertAfter(path, anchorPrefix, markerPrefix, line) {
  const raw = readText(path);
  const nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const rows = raw.split(/\r?\n/);
  if (rows.some((row) => row.startsWith(markerPrefix))) return;
  const index = rows.findIndex((row) => row.startsWith(anchorPrefix));
  if (index < 0) throw new Error(`Could not locate ${anchorPrefix} in ${path}`);
  rows.splice(index + 1, 0, line);
  writeText(path, rows.join(nl));
}

function appendOnce(path, marker, block) {
  const raw = readText(path);
  if (!raw.includes(marker)) writeText(path, `${raw.trimEnd()}\n\n${block}\n`);
}

const base = 'data/research/2026-10-25-akb-milestones/';
const sources = readJson(`${base}sources.json`);
const claims = readJson(`${base}claims.json`);
const events = readJson(`${base}events.json`);
const memberEvents = readJson(`${base}member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const pre2026 = counted.filter((row) => !row.id.startsWith('akb15-member-2026-'));
const in2026 = counted.filter((row) => row.id.startsWith('akb15-member-2026-'));
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
const targets = Object.fromEntries([2, 5, 8].map((count) => [`target_${count}`, coverage.member_years.filter((row) => row.required_topic_count === count).length]));
const totals = {
  sources: sources.length, claims: claims.length, events: events.length, candidates: memberEvents.length,
  counted: counted.length, pre2026: pre2026.length, in2026: in2026.length,
  years: coverage.counts.known_verified_member_year_records,
  met: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  oldTwo: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  through2022: through2022.length,
  through2022Met: through2022.filter((row) => row.counted_topic_count >= 2).length,
  through2022Below: through2022.filter((row) => row.counted_topic_count < 2).length,
};
const matrixTotals = {
  rows: matrix.rows.length, checks: matrix.counts.checks, partial: matrix.counts.partial_mechanism,
  gaps: matrix.counts.gap, refs: matrix.counts.reference_study_only, full: matrix.counts.fully_verified_contracts,
};
const latest = 'H90：2006年第二期甄選、Team K劇場輪班、早期投票與宇佐美友紀離隊轉折；大島優子姓名保留至2015回顧才可知。研究-only。';
const h90Zh = '- H90：2006年第二期甄選公告由11,892通應募、131名書面通過、54名進入視像審查，至19名「暫定合格」、17名完成課程與16名錄音成員分列；Team A／K的星期輪班、健康／學業制度目的及早期劇場人氣投票參考站位，與2009唱片總選分開。宇佐美友紀的3月23日宣布、3月31日預定送別與正式離隊日不混為完整在籍區間；官方當日上午報300人排隊不代表入場。大島優子姓名只依2015回顧記錄為後來可知。新增9來源／9主張／6團體事件／2成員topic及1個已核人年；驗收91/91 PASS，全部research-only，詳見[H90研究稿](docs/research/akb-2006-second-generation-audition-and-team-k-transition-h90.md)。';
const h90En = '- H90 2006 second-generation audition and Team K transition: added S541–S549, C529–C537, six group-event rows, and two counted member-topic candidates; 宇佐美友紀 adds one verified 2006 year. Keep 11,892 application entries, 131 document passes, 54 video-phone interview passes, 19 provisional selections, 17 lesson completers, and 16 recording credits separate. The A/K weekly schedule and its stated school/health rationale remain policy intent, not measured outcomes. The early theater poll only informed unit/position discussion; it is not the 2009 single election. The Mar. 31 queue of 300 is not attendance. 大島優子 is identified through a 2015 retrospective, not the unnamed 2006 result. No full 2期 roster, opening-night cast, entry rules, join date or continuous membership interval is inferred. Research-only; see docs/research/akb-2006-second-generation-audition-and-team-k-transition-h90.md.';

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  source_count: totals.sources, claim_count: totals.claims, early_group_event_research_rows: totals.events,
  early_member_event_candidates: totals.candidates, early_member_event_candidates_counted: totals.counted,
  early_member_event_candidates_counted_before_2026: totals.pre2026,
  early_member_event_candidates_counted_in_2026: totals.in2026,
  latest_batch: latest, history_matrix_checks: matrixTotals.checks,
  history_matrix_partial: matrixTotals.partial, history_matrix_gap: matrixTotals.gaps,
  history_matrix_reference_only: matrixTotals.refs, member_years_verified: totals.years,
  member_years_meeting_assigned_topic_target: totals.met,
  member_years_below_assigned_topic_target: totals.below,
  member_years_at_least_two_topics: totals.oldTwo,
  member_years_through_2022: totals.through2022,
  member_years_through_2022_at_least_two_topics: totals.through2022Met,
  member_years_through_2022_below_two_topics: totals.through2022Below,
  history_interaction_matrix: matrixTotals,
  research_batch_h90_sources_added: 9, research_batch_h90_claims_added: 9,
  research_batch_h90_group_events_added: 6, research_batch_h90_counted_member_topics_added: 2,
  research_batch_h90_new_member_years_added: 1, research_batch_h90_runtime_changed: false,
});
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: totals.years, verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: totals.met,
  member_years_below_assigned_topic_target: totals.below,
  member_years_with_at_least_two_topics_legacy_baseline: totals.oldTwo,
  topic_target_distribution: targets, pre_2023_member_years: totals.through2022,
  pre_2023_member_years_with_at_least_two_topics: totals.through2022Met,
  pre_2023_member_years_below_two_topics: totals.through2022Below,
  latest_batch: latest,
});
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs',
  result: validation.failed === 0 ? 'PASS' : 'FAIL',
  passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json',
};
writeJson('output/r15-summary.json', summary);

const pack = `- R15 pack現有${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件、${totals.candidates}成員事件候選；${totals.counted}筆成員事件有年度計數資格（累積${totals.pre2026}筆在2026年前、${totals.in2026}筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。`;
const cohort = `- 共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`;
const matrixLine = `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部機制、${matrixTotals.gaps}缺口、${matrixTotals.refs}參考研究；計數欄${matrixTotals.checks}項、不含H19參考列，完整驗收${matrixTotals.full}）；${totals.years}個已核人年中${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；分層為${targets.target_8}個8題、${targets.target_5}個5題、${targets.target_2}個至少2題。舊至少2題基準${totals.oldTwo}；2022年底前${totals.through2022}個人年中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。研究validator ${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}。`;
replaceLine('PROGRESS.md', '- R15 pack現有', pack);
replaceLine('PROGRESS.md', '- 共用矩陣有', cohort);
insertAfter('PROGRESS.md', '- H89：', '- H90：', h90Zh);
replaceLine('PROGRESS.md', '- History matrix ', matrixLine);
replaceLine('PROGRESS.md', '- H69–H89可重跑資料整理：', '- H69–H90可重跑資料整理：`node scripts/apply-akb-2006-recruitment-and-team-k-transition-h90.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`、`node scripts/sync-r15-h90-docs.mjs`。');
replaceLine('PROGRESS.md', '- 研究資料驗收 ', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}**（研究資料與0.11凍結雜湊；不代表遊戲可玩）。`);
replaceLine('PROGRESS.md', '- H47–H89沒有改runtime', '- H47–H90沒有改runtime');
replaceLine('PROGRESS.md', '繼續研究2006–2007年地方媒體', '由H90已核的甄選／Team K輪班接續查2006年公開成員事件與地方接觸；後期機制研究可反查早期劇場制度，但scheduled、aired、known date和玩家access分開。補足未達5／8題的成員年度；research-only，未接runtime。');

replaceLine('TASKS.md', '- [x] 最新總數', `- [x] 最新總數${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.candidates} member candidates；${totals.counted}筆有年度計數資格（${totals.pre2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H90均有研究來源／主張／驗收行。`);
insertAfter('TASKS.md', '- [x] H89：', '- [x] H90：', `- [x] ${h90Zh.slice(2)}`);
replaceLine('TASKS.md', '- [x] History matrix ', `- [x] History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}）；研究validator **${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}**，0.11 frozen hashes通過。`);
replaceLine('TASKS.md', '- [x] 覆蓋：', `- [x] 覆蓋：${totals.years}已核人年，${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題分層${targets.target_8}／${targets.target_5}／${targets.target_2}；舊至少2題比較${totals.oldTwo}。H78–H90續補北京、事務所、地方媒體、劇場、電視、粉絲互動制度、首張CD與第二期甄選／Team K交接；完整分母unknown。2022年底前${totals.through2022}人年中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);

replaceLine('CODEX_HANDOFF.md', '- 最新pack：', `- 最新pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group-event rows／${totals.candidates} member-event candidates；${totals.counted}筆有年度計數資格（${totals.pre2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、${totals.years} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`);
replaceLine('CODEX_HANDOFF.md', '- H43–H89', '- H43–H90保留官方公告、同期媒體、現場報道與玩家接觸差別；H70–H73回補劇場／紅白，H74–H78補榜單、海外活動及選舉接觸，H79–H80補2007成員公告與ひまわり組，H81–H82補地方媒體，H83–H86補雜誌、館外演唱會、Team B與UDX／電視，H87–H89補劇場投票、A3／CD發售宣傳，H90補第二期甄選、Team K輪班、宇佐美友紀公告與後見姓名辨識。全部research-only。');
insertAfter('CODEX_HANDOFF.md', '- H89 2006', '- H90 2006', h90En);
replaceLine('CODEX_HANDOFF.md', '- Coverage：', `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；${targets.target_8}（8題）、${targets.target_5}（5題）、${targets.target_2}（至少2題）。舊2題比較${totals.oldTwo}；2022年底前${totals.through2022}中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);
replaceLine('CODEX_HANDOFF.md', '- History matrix ', `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}。`);
replaceLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：`node scripts/apply-akb-2006-recruitment-and-team-k-transition-h90.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs` → `node scripts/sync-r15-h90-docs.mjs`。H90新增9來源／9主張／6團體事件／2成員題材及1個人年；research-only。驗收涵蓋研究資料與0.11 frozen hashes，不是runtime/browser/replay驗收。');
replaceLine('CODEX_HANDOFF.md', '2. H69–H89', '2. H69–H90接續2006年早期成員路徑已核第二期甄選與Team K輪班／宇佐美公告；下一步查第一、二期成員當年可追溯的公開活動與地方接觸，保留姓名披露時點、活動實況和個人到場的分別。');

replaceLine('DEBUG_HANDOFF.md', '- 最新研究pack：', `- 最新研究pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.candidates} member-event candidates；${totals.counted}候選有年度計數資格（${totals.pre2026}筆2026年前、${totals.in2026}筆2026年）；412 canonical members／414 identity-candidate records／${totals.years} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`);
insertAfter('DEBUG_HANDOFF.md', '- H89 2006', '- H90 2006', h90En);
replaceLine('DEBUG_HANDOFF.md', '- Coverage：', `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題${targets.target_8}／${targets.target_5}／${targets.target_2}；舊2題${totals.oldTwo}；2022年底前${totals.through2022}中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);
replaceLine('DEBUG_HANDOFF.md', '- History matrix ', `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}；覆蓋${totals.met}/${totals.years}達所屬分層參考線、${totals.below}低於參考線（非待辦）；完整分母unknown。`);
replaceLine('DEBUG_HANDOFF.md', '- 下一步：', '- 下一步：沿H90查2006年第一、二期成員的公開活動、地方媒體和玩家接觸路徑。已把二期甄選數字、Team A/K輪班、劇場票選與2009總選、宇佐美公告與離隊、大島後見姓名辨識分開；不能由錄音cast或排隊數推成員資格或到場。runtime未改。');

const inventoryIntro = `此索引為R15累積來源及早期AKB48史實研究。最新累積資料為${totals.sources}來源／${totals.claims}主張／${totals.events}團體事件／${totals.candidates}成員事件候選，其中${totals.counted}筆有年度計數資格（2026年前${totals.pre2026}筆、2026年${totals.in2026}筆）。統一矩陣有412 canonical members、414身份／候選記錄、${totals.years}已核member-years、49列cohort索引；${totals.met}人年達所屬分層參考線、${totals.below}低於參考線（非待辦），完整分母unknown。探索姓名不是完整roster。H56–H90涵蓋投票／握手、節目與歌曲、劇場工作限制、紅白、海外活動、地方媒體、雜誌零售、館外演唱會、Team B、UDX／電視、劇場投票、早期單曲宣傳、第二期甄選及Team K輪班；玩家接觸、票務及成員條件逐案核實。矩陣${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考研究／${matrixTotals.full}完整；計數欄${matrixTotals.checks}、不含H19）；R15研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片.`;
replaceLine('SOURCE_INVENTORY.md', '此索引為R15累積來源', inventoryIntro);
appendOnce('SOURCE_INVENTORY.md', '### 2006年第二期甄選、劇場輪班與宇佐美友紀離隊（H90', `### 2006年第二期甄選、劇場輪班與宇佐美友紀離隊（H90；S541–S549／C529–C537）
- [AKB48官方Blog 2月19日](https://ameblo.jp/akihabara48/entry-10009255927.html)報11,892通應募、131名書面通過、54名視像審查通過者及五個未具名地點；不把應募件數當獨立人數。2月26日官方文章只稱19人「暫定合格」，3月28日才說17名完成課程、預定登台並安排Team A／K輪班。3月29日補充早期劇場人氣票選只參考4月15日Unit／站位，與2009選拔總選不同。[宇佐美友紀公告](https://ameblo.jp/akihabara48/entry-10010521916.html)與3月31日的300人排隊記錄分開：排隊不等於入場，且不證明她當日登台。[Team K現行官方目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=6)是後來16名錄音名單而非初日cast；大島優子姓名只由[2015年日刊スポーツ回顧](https://www.nikkansports.com/entertainment/akb48/news/1574749.html)確認，因此不倒填2006玩家知識。完整二期名單、正式加入日、初日完整cast、票務規則與跨區域V Live可用性仍未知。詳見[H90研究稿](docs/research/akb-2006-second-generation-audition-and-team-k-transition-h90.md)，research-only。`);

const readme = `研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件及${totals.candidates}成員事件候選，其中${totals.counted}筆有年度題材計數資格（2026年前${totals.pre2026}筆、2026年${totals.in2026}筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。${totals.met}/${totals.years}人年達所屬分層參考線、${totals.below}低於參考線（非待辦）；8／5／至少2題層分別有${targets.target_8}／${targets.target_5}／${targets.target_2}人年；舊至少2題基準${totals.oldTwo}，完整母數unknown，不報完成率。H70–H90回補2005–2009劇場、紅白、海外活動、地方媒體、節目與歌曲、票選制度、單曲宣傳、Team K排班與宇佐美友紀離隊；活動完成、入場條件、地區接觸和完整成員名冊仍有限或未知。研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H86 UDX與電視研究](docs/research/akb-2006-sukahira-tv-and-udx-event-h86.md)、[H87 48の日研究](docs/research/akb-2006-48-day-mvp-and-theater-vote-h87.md)、[H88 A3與主流出道研究](docs/research/akb-2006-a3-opening-defstar-selection-h88.md)、[H89首張CD宣傳研究](docs/research/akb-2006-sakura-no-hanabiratachi-launch-h89.md)、[H90第二期甄選與Team K研究](docs/research/akb-2006-second-generation-audition-and-team-k-transition-h90.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`;
replaceLine('README.md', '研究資料更新至2026-10-26', readme);
console.log(JSON.stringify({ totals, matrixTotals, research_validation: summary.research_validation, latest_batch: summary.implementation.latest_batch }, null, 2));
