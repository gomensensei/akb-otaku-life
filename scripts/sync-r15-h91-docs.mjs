import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
function replaceLine(path, prefix, replacement) {
  const raw = readText(path); const nl = raw.includes('\r\n') ? '\r\n' : '\n'; const rows = raw.split(/\r?\n/);
  const index = rows.findIndex((row) => row.startsWith(prefix));
  if (index < 0) throw new Error(`Could not locate ${prefix} in ${path}`);
  rows[index] = replacement; writeText(path, rows.join(nl));
}
function insertAfter(path, anchorPrefix, markerPrefix, line) {
  const raw = readText(path); const nl = raw.includes('\r\n') ? '\r\n' : '\n'; const rows = raw.split(/\r?\n/);
  if (rows.some((row) => row.startsWith(markerPrefix))) return;
  const index = rows.findIndex((row) => row.startsWith(anchorPrefix));
  if (index < 0) throw new Error(`Could not locate ${anchorPrefix} in ${path}`);
  rows.splice(index + 1, 0, line); writeText(path, rows.join(nl));
}
function appendOnce(path, marker, block) {
  const raw = readText(path); if (!raw.includes(marker)) writeText(path, `${raw.trimEnd()}\n\n${block}\n`);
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
const latest = 'H91：2006年Team K成員上村彩子因聲優學習與劇場公演難以兼顧而退出；保存官方「脱退」用語及健康資訊界線。研究-only。';
const h91Zh = '- H91：2006-06-17 AKB官方Blog稱Team K上村彩子此前因健康不佳缺席公演並在家療養，之後認為聲優學習與劇場公演在體力上難以兼顧，並於公告當日以「脱退」結束活動。原公告未提供醫療診斷、加入日或最後實際登台日；不誤報為畢業、不推及其他成員，亦不把健康事件做成獎勵。新增1來源／1主張／1團體事件／1成員topic及1個已核人年；研究validator 92/92 PASS，research-only，詳見[H91研究稿](docs/research/akb-2006-uemura-ayako-withdrawal-and-career-goal-h91.md)。';
const h91En = '- H91 2006 上村彩子: added official source S550/C538, one group event, one counted member topic and one date-specific 2006 year using her existing 2期 canonical ID. The official June 17 post attributes her departure to the difficulty of balancing voice-actor study with theater performance after a period of poor health and home recuperation; it uses 「脱退」, not 「卒業」. Preserve the official framing without inferring diagnosis, last performance, formal join date, fan attendance or other members’ workload. Health content is skippable and unrewarded. Research-only; see docs/research/akb-2006-uemura-ayako-withdrawal-and-career-goal-h91.md.';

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
  research_batch_h91_sources_added: 1, research_batch_h91_claims_added: 1,
  research_batch_h91_group_events_added: 1, research_batch_h91_counted_member_topics_added: 1,
  research_batch_h91_new_member_years_added: 1, research_batch_h91_runtime_changed: false,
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
  command: 'node scripts/validate-r15-research.mjs', result: validation.failed === 0 ? 'PASS' : 'FAIL',
  passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json',
};
writeJson('output/r15-summary.json', summary);

const packLine = `- R15 pack現有${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件、${totals.candidates}成員事件候選；${totals.counted}筆成員事件有年度計數資格（累積${totals.pre2026}筆在2026年前、${totals.in2026}筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。`;
const cohortLine = `- 共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`;
const matrixLine = `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部機制、${matrixTotals.gaps}缺口、${matrixTotals.refs}參考研究；計數欄${matrixTotals.checks}項、不含H19參考列，完整驗收${matrixTotals.full}）；${totals.years}個已核人年中${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；分層為${targets.target_8}個8題、${targets.target_5}個5題、${targets.target_2}個至少2題。舊至少2題基準${totals.oldTwo}；2022年底前${totals.through2022}個人年中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。研究validator ${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}。`;
replaceLine('PROGRESS.md', '- R15 pack現有', packLine);
replaceLine('PROGRESS.md', '- 共用矩陣有', cohortLine);
insertAfter('PROGRESS.md', '- H90：', '- H91：', h91Zh);
replaceLine('PROGRESS.md', '- History matrix ', matrixLine);
replaceLine('PROGRESS.md', '- H69–H90可重跑資料整理：', '- H69–H91可重跑資料整理：`node scripts/apply-akb-2006-recruitment-and-team-k-transition-h90.mjs`、`node scripts/apply-akb-2006-uemura-ayako-exit-h91.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`、`node scripts/sync-r15-h91-docs.mjs`。');
replaceLine('PROGRESS.md', '- 研究資料驗收 ', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}**（研究資料與0.11凍結雜湊；不代表遊戲可玩）。`);
replaceLine('PROGRESS.md', '- H47–H90沒有改runtime', '- H47–H91沒有改runtime');
replaceLine('PROGRESS.md', '由H90已核的甄選／Team K輪班接續查2006年公開成員事件與地方接觸；', '由H91已核的Team K退出公告延伸查2006–2007年成員公開事件與地域接觸；後期玩法研究可反查早期脈絡，但scheduled、aired、known date和player access要分開。');

replaceLine('TASKS.md', '- [x] 統一成員／年度矩陣：', `- [x] 統一成員／年度矩陣：1–22期、1.5期、Team 8及選秀同欄位處理；現有412 canonical members、414 identity/candidate records、${totals.years} unique member-years、49 cohort rows（22 numbered＋27 special/history paths）。232數字期別姓名／409全部路徑姓名仍非官方完整名冊。`);
replaceLine('TASKS.md', '- [x] 最新總數', `- [x] 最新總數${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.candidates} member candidates；${totals.counted}筆有年度計數資格（${totals.pre2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H91均有研究來源／主張／驗收行。`);
insertAfter('TASKS.md', '- [x] H90：', '- [x] H91：', `- [x] ${h91Zh.slice(2)}`);
replaceLine('TASKS.md', '- [x] History matrix ', `- [x] History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}）；研究validator **${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}**，0.11 frozen hashes通過。`);
replaceLine('TASKS.md', '- [x] 覆蓋：', `- [x] 覆蓋：${totals.years}已核人年，${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題分層${targets.target_8}／${targets.target_5}／${targets.target_2}；舊至少2題比較${totals.oldTwo}。H78–H91續補北京、事務所、地方媒體、劇場、電視、粉絲互動制度、單曲宣傳、第二期招募／Team K及職涯取捨題材；完整分母unknown。2022年底前${totals.through2022}人年中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);

replaceLine('CODEX_HANDOFF.md', '- 最新pack：', `- 最新pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group-event rows／${totals.candidates} member-event candidates；${totals.counted}筆有年度計數資格（${totals.pre2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、${totals.years} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`);
replaceLine('CODEX_HANDOFF.md', '- H43–H90', '- H43–H91保留官方公告、同期媒體、現場報道與玩家接觸差別；H70–H73回補劇場／紅白，H74–H78補榜單、海外活動及選舉接觸，H79–H89補2006–2007年成員與媒體路徑，H90補第二期甄選、Team K輪班及宇佐美公告，H91補上村彩子職涯目標與官方脫退公告。全部research-only。');
insertAfter('CODEX_HANDOFF.md', '- H90 2006', '- H91 2006', h91En);
replaceLine('CODEX_HANDOFF.md', '- Coverage：', `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；${targets.target_8}（8題）、${targets.target_5}（5題）、${targets.target_2}（至少2題）。舊2題比較${totals.oldTwo}；2022年底前${totals.through2022}中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);
replaceLine('CODEX_HANDOFF.md', '- History matrix ', `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}。`);
replaceLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：`node scripts/apply-akb-2006-recruitment-and-team-k-transition-h90.mjs` → `node scripts/apply-akb-2006-uemura-ayako-exit-h91.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs` → `node scripts/sync-r15-h91-docs.mjs`。H91新增1來源／1主張／1團體事件／1成員題材及1人年；全部research-only，不涉及runtime或存檔。');
replaceLine('CODEX_HANDOFF.md', '2. H69–H90', '2. H69–H91已核2006年二期甄選、Team K輪班／離隊消息，下一步查更多同期成員活動及地域接觸。任何年度、成員、離隊與後來回顧都按各自來源知識日期記錄；缺口不以研究例子補成完整名冊。');

replaceLine('DEBUG_HANDOFF.md', '- 最新研究pack：', `- 最新研究pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.candidates} member-event candidates；${totals.counted}候選有年度計數資格（${totals.pre2026}筆2026年前、${totals.in2026}筆2026年）；412 canonical members／414 identity-candidate records／${totals.years} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`);
insertAfter('DEBUG_HANDOFF.md', '- H90 2006', '- H91 2006', h91En);
replaceLine('DEBUG_HANDOFF.md', '- Coverage：', `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題${targets.target_8}／${targets.target_5}／${targets.target_2}；舊2題${totals.oldTwo}；2022年底前${totals.through2022}中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);
replaceLine('DEBUG_HANDOFF.md', '- History matrix ', `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}；覆蓋${totals.met}/${totals.years}達所屬分層參考線、${totals.below}低於參考線（非待辦）；完整分母unknown。`);
replaceLine('DEBUG_HANDOFF.md', '- 下一步：', '- 下一步：沿H91查早期成員公開事件及地域接觸，並擴大到不同工作、生活階段與新人入坑時點。上村彩子只記官方公告及日期切片，保持「脱退」與健康資訊界線；runtime未改。');

const inventoryIntro = `此索引為R15累積來源及早期AKB48史實研究。最新累積資料為${totals.sources}來源／${totals.claims}主張／${totals.events}團體事件／${totals.candidates}成員事件候選，其中${totals.counted}筆有年度計數資格（2026年前${totals.pre2026}筆、2026年${totals.in2026}筆）。統一矩陣有412 canonical members、414身份／候選記錄、${totals.years}已核member-years、49列cohort索引；${totals.met}人年達所屬分層參考線、${totals.below}低於參考線（非待辦），完整分母unknown。探索姓名不是完整roster。H56–H91涵蓋投票／握手、節目與歌曲、劇場工作限制、紅白、海外活動、地方媒體、雜誌零售、館外演唱會、Team B、UDX／電視、劇場票選、單曲宣傳、二期甄選／Team K輪班及上村彩子退出公告；玩家接觸、票務及成員條件逐案核實。矩陣${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考研究／${matrixTotals.full}完整；計數欄${matrixTotals.checks}、不含H19）；R15研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片.`;
replaceLine('SOURCE_INVENTORY.md', '此索引為R15累積來源', inventoryIntro);
replaceLine('SOURCE_INVENTORY.md', '1.5期、チーム8、ドラフト1–3期', `1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；49列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有412 canonical IDs、414 identity/candidate records、${totals.years} unique member-years、232 numbered exploratory rows／409 rows across all paths；完整官方名冊及年度分母unknown。候選別名逐筆身份解析，不以同名自動合併。${totals.met}人年達所屬分層參考線／${totals.below}低於參考線（非待辦）；8／5／至少2題層分別${targets.target_8}／${targets.target_5}／${targets.target_2}；舊2題基準${totals.oldTwo}。2022年底前${totals.through2022}人年中${totals.through2022Met}達至少2題、${totals.through2022Below}低於參考線（非待辦）。詳情見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。`);
appendOnce('SOURCE_INVENTORY.md', '### 2006年Team K上村彩子退出公告（H91', `### 2006年Team K上村彩子退出公告（H91；S550／C538）
- [AKB48 Official Blog](https://ameblo.jp/akihabara48/entry-10013705673.html)於2006-06-17 12:00 JST直接記上村彩子當時是Team K成員，官方稱她此前因健康不佳缺席公演並在家療養、聲優學習與劇場公演在體力上難以兼顧，公告當日退出。原文「脱退」保留，分開來源原詞與資料的withdrew類型；未記診斷、正式加入日或最後實際登台日。不推及其他成員、不戲劇化健康內容。詳見[H91研究稿](docs/research/akb-2006-uemura-ayako-withdrawal-and-career-goal-h91.md)，research-only。`);

const readme = `研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件及${totals.candidates}成員事件候選，其中${totals.counted}筆有年度題材計數資格（2026年前${totals.pre2026}筆、2026年${totals.in2026}筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。${totals.met}/${totals.years}人年達所屬分層參考線、${totals.below}低於參考線（非待辦）；8／5／至少2題層分別有${targets.target_8}／${targets.target_5}／${targets.target_2}人年；舊至少2題基準${totals.oldTwo}，完整母數unknown，不報完成率。H70–H91回補2005–2009劇場、紅白、海外活動、地方媒體、媒體與歌曲、票選制度、早期招募和離隊／職涯取捨；活動完成、入場條件、地區接觸和完整成員名冊仍有限或未知。研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H86 UDX與電視研究](docs/research/akb-2006-sukahira-tv-and-udx-event-h86.md)、[H87 48の日研究](docs/research/akb-2006-48-day-mvp-and-theater-vote-h87.md)、[H88 A3與主流出道研究](docs/research/akb-2006-a3-opening-defstar-selection-h88.md)、[H89首張CD宣傳研究](docs/research/akb-2006-sakura-no-hanabiratachi-launch-h89.md)、[H90第二期甄選與Team K研究](docs/research/akb-2006-second-generation-audition-and-team-k-transition-h90.md)、[H91上村彩子退出公告研究](docs/research/akb-2006-uemura-ayako-withdrawal-and-career-goal-h91.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`;
replaceLine('README.md', '研究資料更新至2026-10-26', readme);
console.log(JSON.stringify({ totals, matrixTotals, research_validation: summary.research_validation, latest_batch: summary.implementation.latest_batch }, null, 2));
