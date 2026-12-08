import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, JSON.stringify(value, null, 2) + '\n');
function replaceLine(path, prefix, replacement) {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const rows = raw.split(/\r?\n/);
  const index = rows.findIndex((row) => row.startsWith(prefix));
  if (index < 0) {
    if (rows.includes(replacement)) return;
    throw new Error('Could not locate ' + prefix + ' in ' + path);
  }
  rows[index] = replacement;
  writeText(path, rows.join(newline));
}
function insertAfter(path, anchorPrefix, markerPrefix, line) {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const rows = raw.split(/\r?\n/);
  if (rows.some((row) => row.startsWith(markerPrefix))) return;
  const index = rows.findIndex((row) => row.startsWith(anchorPrefix));
  if (index < 0) throw new Error('Could not locate ' + anchorPrefix + ' in ' + path);
  rows.splice(index + 1, 0, line);
  writeText(path, rows.join(newline));
}
function appendOnce(path, marker, block) {
  const raw = readText(path);
  if (!raw.includes(marker)) writeText(path, raw.trimEnd() + '\n\n' + block + '\n');
}

const base = 'data/research/2026-10-25-akb-milestones/';
const sources = readJson(base + 'sources.json');
const claims = readJson(base + 'claims.json');
const events = readJson(base + 'events.json');
const memberEvents = readJson(base + 'member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const pre2026 = counted.filter((row) => !row.id.startsWith('akb15-member-2026-'));
const in2026 = counted.filter((row) => row.id.startsWith('akb15-member-2026-'));
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
const targets = Object.fromEntries([2, 5, 8].map((count) => ['target_' + count, coverage.member_years.filter((row) => row.required_topic_count === count).length]));
const totals = {
  sources: sources.length,
  claims: claims.length,
  events: events.length,
  candidates: memberEvents.length,
  counted: counted.length,
  pre2026: pre2026.length,
  in2026: in2026.length,
  years: coverage.counts.known_verified_member_year_records,
  met: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  oldTwo: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  through2022: through2022.length,
  through2022Met: through2022.filter((row) => row.counted_topic_count >= 2).length,
  through2022Below: through2022.filter((row) => row.counted_topic_count < 2).length,
};
const matrixTotals = {
  rows: matrix.rows.length,
  checks: matrix.counts.checks,
  partial: matrix.counts.partial_mechanism,
  gaps: matrix.counts.gap,
  refs: matrix.counts.reference_study_only,
  full: matrix.counts.fully_verified_contracts,
};
const latest = 'H92：2006-07-05 Team K首期公演千秋樂；以同期觀演者記錄一位粉絲的排隊、抽選、視線與追場取捨，16位出演成員各只新增一個共享年度topic。研究-only。';
const h92Zh = '- H92：2006-07-05 Team K「PARTYが始まるよ」首期公演千秋樂；同期觀演者列出16名Team K出演者，並描述演後36名成員合唱《桜の花びらたち》。另一主張只記該作者前夜留宿、排隊、抽選後於第14巡入場及打算因時間／金錢降低觀劇頻率，不當作通用票務規則或粉絲共識。16位成員只各計一個共享topic與一個日期限定出演切片，包括既有2期candidate身份的増田有華；沒有新增人年。新增1來源／2主張／1團體事件／16成員topic；research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS，全部research-only，詳見[H92研究稿](docs/research/akb-2006-team-k-senshuraku-attendee-report-h92.md)。';
const h92En = '- H92 2006 Team K first-stage finale: added one same-day attendee report S551 and claims C539–C540, one group event, 16 named-performer member rows, and 16 date-specific presence slices. Each named 2期 performer receives one shared finale topic; 増田有華 stays on the existing source-discovered candidate identity. The attendee describes one person’s queue, entry draw, obstructed view and plan to reduce visits for time/cost reasons. Do not treat this as official ticket policy, a complete official night roster, fan consensus, or player access. No new member-year or runtime feature. Research-only; see docs/research/akb-2006-team-k-senshuraku-attendee-report-h92.md.';

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  source_count: totals.sources,
  claim_count: totals.claims,
  early_group_event_research_rows: totals.events,
  early_member_event_candidates: totals.candidates,
  early_member_event_candidates_counted: totals.counted,
  early_member_event_candidates_counted_before_2026: totals.pre2026,
  early_member_event_candidates_counted_in_2026: totals.in2026,
  latest_batch: latest,
  history_matrix_checks: matrixTotals.checks,
  history_matrix_partial: matrixTotals.partial,
  history_matrix_gap: matrixTotals.gaps,
  history_matrix_reference_only: matrixTotals.refs,
  member_years_verified: totals.years,
  member_years_meeting_assigned_topic_target: totals.met,
  member_years_below_assigned_topic_target: totals.below,
  member_years_at_least_two_topics: totals.oldTwo,
  member_years_through_2022: totals.through2022,
  member_years_through_2022_at_least_two_topics: totals.through2022Met,
  member_years_through_2022_below_two_topics: totals.through2022Below,
  history_interaction_matrix: matrixTotals,
  research_batch_h92_sources_added: 1,
  research_batch_h92_claims_added: 2,
  research_batch_h92_group_events_added: 1,
  research_batch_h92_counted_member_topics_added: 16,
  research_batch_h92_new_member_years_added: 0,
  research_batch_h92_runtime_changed: false,
});
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: totals.years,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: totals.met,
  member_years_below_assigned_topic_target: totals.below,
  member_years_with_at_least_two_topics_legacy_baseline: totals.oldTwo,
  topic_target_distribution: targets,
  pre_2023_member_years: totals.through2022,
  pre_2023_member_years_with_at_least_two_topics: totals.through2022Met,
  pre_2023_member_years_below_two_topics: totals.through2022Below,
  latest_batch: latest,
});
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs',
  result: validation.failed === 0 ? 'PASS' : 'FAIL',
  passed: validation.passed,
  failed: validation.failed,
  artifact: 'output/r15/research-validation.json',
};
writeJson('output/r15-summary.json', summary);

const packLine = '- R15 pack現有' + totals.sources + '來源、' + totals.claims + '主張、' + totals.events + '團體事件、' + totals.candidates + '成員事件候選；' + totals.counted + '筆成員事件有年度計數資格（累積' + totals.pre2026 + '筆在2026年前、' + totals.in2026 + '筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。';
const cohortLine = '- 共用矩陣有412個canonical成員、414個身份／候選記錄、' + totals.years + '個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。';
const matrixLine = '- History matrix ' + matrixTotals.rows + '列（' + matrixTotals.partial + '局部機制、' + matrixTotals.gaps + '缺口、' + matrixTotals.refs + '參考研究；計數欄' + matrixTotals.checks + '項、不含H19參考列，完整驗收' + matrixTotals.full + '）；' + totals.years + '個已核人年中' + totals.met + '達所屬分層參考線、' + totals.below + '不足；分層為' + targets.target_8 + '個8題、' + targets.target_5 + '個5題、' + targets.target_2 + '個至少2題。舊至少2題基準' + totals.oldTwo + '；2022年底前' + totals.through2022 + '個人年中' + totals.through2022Met + '達至少2題、' + totals.through2022Below + '不足。這些是來源覆蓋，不是完成率或彈窗配額。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '。';
replaceLine('PROGRESS.md', '- R15 pack現有', packLine);
replaceLine('PROGRESS.md', '- 共用矩陣有', cohortLine);
insertAfter('PROGRESS.md', '- H91：', '- H92：', h92Zh);
replaceLine('PROGRESS.md', '- History matrix ', matrixLine);
replaceLine('PROGRESS.md', '- H69–H91可重跑資料整理：', '- H69–H92可重跑資料整理：node scripts/apply-akb-2006-recruitment-and-team-k-transition-h90.mjs → node scripts/apply-akb-2006-uemura-ayako-exit-h91.mjs → node scripts/apply-akb-2006-team-k-senshuraku-h92.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/sync-r15-h92-docs.mjs。');
replaceLine('PROGRESS.md', '- 研究資料驗收 ', '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '**（研究資料與0.11凍結雜湊；不代表遊戲可玩）。');
replaceLine('PROGRESS.md', '- H47–H91沒有改runtime', '- H47–H92沒有改runtime');
replaceLine('PROGRESS.md', '由H91已核的Team K退出公告延伸查2006–2007年成員公開事件與地域接觸；', '沿H92的Team K千秋樂同期記錄續查2006–2007年具名成員事件、地方接觸與生活限制；後期玩法問題會回查早期制度脈絡。');

replaceLine('TASKS.md', '- [x] 統一成員／年度矩陣：', '- [x] 統一成員／年度矩陣：1–22期、1.5期、Team 8及選秀同欄位處理；現有412 canonical members、414 identity/candidate records、' + totals.years + ' unique member-years、49 cohort rows（22 numbered＋27 special/history paths）。232數字期別姓名／409全部路徑姓名仍非官方完整名冊。');
replaceLine('TASKS.md', '- [x] 最新總數', '- [x] 最新總數' + totals.sources + ' sources／' + totals.claims + ' claims／' + totals.events + ' group events／' + totals.candidates + ' member candidates；' + totals.counted + '筆有年度計數資格（' + totals.pre2026 + '筆2026年前、' + totals.in2026 + '筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H92均有研究來源／主張／驗收行。');
insertAfter('TASKS.md', '- [x] H91：', '- [x] H92：', '- [x] ' + h92Zh.slice(2));
replaceLine('TASKS.md', '- [x] History matrix ', '- [x] History matrix ' + matrixTotals.rows + '列（' + matrixTotals.partial + '局部／' + matrixTotals.gaps + '缺口／' + matrixTotals.refs + '參考／' + matrixTotals.full + '完整；計數欄' + matrixTotals.checks + '）；研究validator **' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '**，0.11 frozen hashes通過。');
replaceLine('TASKS.md', '- [x] 覆蓋：', '- [x] 覆蓋：' + totals.years + '已核人年，' + totals.met + '達所屬分層參考線、' + totals.below + '不足；8／5／至少2題分層' + targets.target_8 + '／' + targets.target_5 + '／' + targets.target_2 + '；舊至少2題比較' + totals.oldTwo + '。H78–H92續補北京、事務所、地方媒體、劇場、電視、粉絲互動制度、單曲宣傳、早期招募／Team K及職涯取捨；完整分母unknown。2022年底前' + totals.through2022 + '人年中' + totals.through2022Met + '達至少2題、' + totals.through2022Below + '不足。');

replaceLine('CODEX_HANDOFF.md', '- 最新pack：', '- 最新pack：' + totals.sources + ' sources／' + totals.claims + ' claims／' + totals.events + ' group-event rows／' + totals.candidates + ' member-event candidates；' + totals.counted + '筆有年度計數資格（' + totals.pre2026 + '筆2026年前、' + totals.in2026 + '筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、' + totals.years + ' member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。');
replaceLine('CODEX_HANDOFF.md', '- H43–H91', '- H43–H92保留官方公告、同期媒體、現場報道與玩家接觸差別；H70–H73回補劇場／紅白，H74–H78補榜單、海外活動及選舉接觸，H79–H89補2006–2007年成員與媒體路徑，H90補第二期甄選及Team K輪班，H91記上村彩子官方脫退，H92記千秋樂同期觀演與一位觀眾的時間／花費取捨。全部research-only。');
insertAfter('CODEX_HANDOFF.md', '- H91 2006', '- H92 2006', h92En);
replaceLine('CODEX_HANDOFF.md', '- Coverage：', '- Coverage：' + totals.years + '已核人年（分母unknown），' + totals.met + '達所屬分層參考線、' + totals.below + '不足；' + targets.target_8 + '（8題）、' + targets.target_5 + '（5題）、' + targets.target_2 + '（至少2題）。舊2題比較' + totals.oldTwo + '；2022年底前' + totals.through2022 + '中' + totals.through2022Met + '達至少2題、' + totals.through2022Below + '不足。');
replaceLine('CODEX_HANDOFF.md', '- History matrix ', '- History matrix ' + matrixTotals.rows + '列（' + matrixTotals.partial + '局部／' + matrixTotals.gaps + '缺口／' + matrixTotals.refs + '參考／' + matrixTotals.full + '完整；計數欄' + matrixTotals.checks + '），研究驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '。');
replaceLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：node scripts/apply-akb-2006-recruitment-and-team-k-transition-h90.mjs → node scripts/apply-akb-2006-uemura-ayako-exit-h91.mjs → node scripts/apply-akb-2006-team-k-senshuraku-h92.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/sync-r15-h92-docs.mjs。H92新增1來源／2主張／1團體事件／16個共享topic，0個新年度；全部research-only，未改runtime或存檔。');
replaceLine('CODEX_HANDOFF.md', '2. H69–H91', '2. H69–H92已核2006年二期甄選、Team K輪班／離隊消息及千秋樂觀演；下一步查更多同期成員活動、地方媒體與不同入坑時點。官方資料、同期觀眾證詞及玩家推演分開記錄，日期切片不代表完整在籍。');

replaceLine('DEBUG_HANDOFF.md', '- 最新研究pack：', '- 最新研究pack：' + totals.sources + ' sources／' + totals.claims + ' claims／' + totals.events + ' group events／' + totals.candidates + ' member-event candidates；' + totals.counted + '候選有年度計數資格（' + totals.pre2026 + '筆2026年前、' + totals.in2026 + '筆2026年）；412 canonical members／414 identity-candidate records／' + totals.years + ' unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。');
insertAfter('DEBUG_HANDOFF.md', '- H91 2006', '- H92 2006', h92En);
replaceLine('DEBUG_HANDOFF.md', '- Coverage：', '- Coverage：' + totals.years + '已核人年（分母unknown），' + totals.met + '達所屬分層參考線、' + totals.below + '不足；8／5／至少2題' + targets.target_8 + '／' + targets.target_5 + '／' + targets.target_2 + '；舊2題' + totals.oldTwo + '；2022年底前' + totals.through2022 + '中' + totals.through2022Met + '達至少2題、' + totals.through2022Below + '不足。');
replaceLine('DEBUG_HANDOFF.md', '- History matrix ', '- History matrix ' + matrixTotals.rows + '列（' + matrixTotals.partial + '局部／' + matrixTotals.gaps + '缺口／' + matrixTotals.refs + '參考／' + matrixTotals.full + '完整；計數欄' + matrixTotals.checks + '），研究驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '；覆蓋' + totals.met + '/' + totals.years + '達所屬分層參考線、' + totals.below + '不足；完整分母unknown。');
replaceLine('DEBUG_HANDOFF.md', '- 下一步：', '- 下一步：沿H92繼續研究2006–2007年具名出演、地方媒體、劇場可及性及新人入坑故事。千秋樂資料仍是一位觀眾的記錄，票務規則與完整在籍未知；runtime未改。');

const inventoryIntro = '此索引為R15累積來源及早期AKB48史實研究。最新累積資料為' + totals.sources + '來源／' + totals.claims + '主張／' + totals.events + '團體事件／' + totals.candidates + '成員事件候選，其中' + totals.counted + '筆有年度計數資格（2026年前' + totals.pre2026 + '筆、2026年' + totals.in2026 + '筆）。統一矩陣有412 canonical members、414身份／候選記錄、' + totals.years + '已核member-years、49列cohort索引；' + totals.met + '人年達所屬分層參考線、' + totals.below + '不足，完整分母unknown。探索姓名不是完整roster。H56–H92涵蓋投票／握手、節目與歌曲、劇場工作限制、紅白、海外活動、地方媒體、雜誌零售、館外演唱會、Team B、UDX／電視、劇場票選、單曲宣傳、二期甄選／Team K輪班、上村彩子退出及Team K千秋樂同期觀演；玩家接觸、票務及成員條件逐案核實。矩陣' + matrixTotals.rows + '列（' + matrixTotals.partial + '局部／' + matrixTotals.gaps + '缺口／' + matrixTotals.refs + '參考研究／' + matrixTotals.full + '完整；計數欄' + matrixTotals.checks + '、不含H19）；R15研究驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。';
replaceLine('SOURCE_INVENTORY.md', '此索引為R15累積來源', inventoryIntro);
replaceLine('SOURCE_INVENTORY.md', '1.5期、チーム8、ドラフト1–3期', '1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；49列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有412 canonical IDs、414 identity/candidate records、' + totals.years + ' unique member-years、232 numbered exploratory rows／409 rows across all paths；完整官方名冊及年度分母unknown。候選別名逐筆身份解析，不以同名自動合併。' + totals.met + '人年達所屬分層參考線／' + totals.below + '不足；8／5／至少2題層分別' + targets.target_8 + '／' + targets.target_5 + '／' + targets.target_2 + '；舊2題基準' + totals.oldTwo + '。2022年底前' + totals.through2022 + '人年中' + totals.through2022Met + '達至少2題、' + totals.through2022Below + '不足。詳情見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。');
appendOnce('SOURCE_INVENTORY.md', '### 2006年Team K首期千秋樂觀演記（H92', '### 2006年Team K首期千秋樂觀演記（H92；S551／C539–C540）\n- [同期觀演記](https://akb48.blog.fc2.com/blog-entry-179.html)於2006-07-05 23:43刊出，列16位Team K千秋樂出演者，並描述演後36人合唱及作者自己的排隊、抽選、視線與追場節奏。單一觀眾證詞不等於正式票務政策或完整官方名單。[AKB官方stage archive](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=6)只核對首期公演日期範圍及錄音資料。16位成員各新增一個共享年度topic及日期限定出演切片，無新成員年度；未接runtime。詳見[H92研究稿](docs/research/akb-2006-team-k-senshuraku-attendee-report-h92.md)。');

const readme = '研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為' + totals.sources + '來源、' + totals.claims + '主張、' + totals.events + '團體事件及' + totals.candidates + '成員事件候選，其中' + totals.counted + '筆有年度題材計數資格（2026年前' + totals.pre2026 + '筆、2026年' + totals.in2026 + '筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、' + totals.years + '個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。' + totals.met + '/' + totals.years + '人年達所屬分層參考線、' + totals.below + '不足；8／5／至少2題層分別有' + targets.target_8 + '／' + targets.target_5 + '／' + targets.target_2 + '人年；舊至少2題基準' + totals.oldTwo + '，完整母數unknown，不報完成率。H70–H92回補2005–2009劇場、紅白、海外活動、地方媒體、媒體與歌曲、票選制度、早期招募、Team K千秋樂及離隊／職涯取捨；活動完成、入場條件、地區接觸和完整成員名冊仍有限或未知。研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H90第二期甄選與Team K研究](docs/research/akb-2006-second-generation-audition-and-team-k-transition-h90.md)、[H91上村彩子退出公告研究](docs/research/akb-2006-uemura-ayako-withdrawal-and-career-goal-h91.md)、[H92 Team K千秋樂同期觀演研究](docs/research/akb-2006-team-k-senshuraku-attendee-report-h92.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。';
replaceLine('README.md', '研究資料更新至2026-10-26', readme);

console.log(JSON.stringify({
  totals,
  matrixTotals,
  research_validation: summary.research_validation,
  latest_batch: summary.implementation.latest_batch,
}, null, 2));
