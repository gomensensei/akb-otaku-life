import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const writeText = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const readJson = (p) => JSON.parse(readText(p));
const writeJson = (p, value) => writeText(p, `${JSON.stringify(value, null, 2)}\n`);

function replaceLine(path, prefix, replacement) {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  const i = lines.findIndex((line) => line.startsWith(prefix));
  if (i < 0) throw new Error(`Could not locate ${prefix} in ${path}`);
  lines[i] = replacement;
  writeText(path, lines.join(newline));
}

function insertAfter(path, anchorPrefix, markerPrefix, line) {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  if (lines.some((item) => item.startsWith(markerPrefix))) return;
  const i = lines.findIndex((item) => item.startsWith(anchorPrefix));
  if (i < 0) throw new Error(`Could not locate ${anchorPrefix} in ${path}`);
  lines.splice(i + 1, 0, line);
  writeText(path, lines.join(newline));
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
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
const targets = Object.fromEntries([2, 5, 8].map((n) => [`target_${n}`, coverage.member_years.filter((row) => row.required_topic_count === n).length]));
const totals = {
  sources: sources.length, claims: claims.length, events: events.length, candidates: memberEvents.length,
  counted: counted.length,
  before2026: counted.filter((row) => !row.id.startsWith('akb15-member-2026-')).length,
  in2026: counted.filter((row) => row.id.startsWith('akb15-member-2026-')).length,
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
const latest = 'H88: 2006 Team A A3 opening, separate post-show formats, DefSTAR announcement and 「会いたかった」 selection details; research-only';

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  source_count: totals.sources, claim_count: totals.claims, early_group_event_research_rows: totals.events,
  early_member_event_candidates: totals.candidates, early_member_event_candidates_counted: totals.counted,
  early_member_event_candidates_counted_before_2026: totals.before2026,
  early_member_event_candidates_counted_in_2026: totals.in2026,
  latest_batch: latest,
  history_matrix_checks: matrixTotals.checks, history_matrix_partial: matrixTotals.partial,
  history_matrix_gap: matrixTotals.gaps, history_matrix_reference_only: matrixTotals.refs,
  member_years_verified: totals.years, member_years_meeting_assigned_topic_target: totals.met,
  member_years_below_assigned_topic_target: totals.below, member_years_at_least_two_topics: totals.oldTwo,
  member_years_through_2022: totals.through2022,
  member_years_through_2022_at_least_two_topics: totals.through2022Met,
  member_years_through_2022_below_two_topics: totals.through2022Below,
  history_interaction_matrix: matrixTotals,
  research_batch_h88_sources_added: 4,
  research_batch_h88_claims_added: 4,
  research_batch_h88_group_events_added: 5,
  research_batch_h88_counted_member_topics_added: 20,
  research_batch_h88_runtime_changed: false,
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

const packLine = `- R15 pack現有${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件、${totals.candidates}成員事件候選；${totals.counted}筆成員事件有年度計數資格（累積${totals.before2026}筆在2026年前、${totals.in2026}筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。`;
const coverageLine = `- 共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`;
const matrixLine = `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部機制、${matrixTotals.gaps}缺口、${matrixTotals.refs}參考研究；計數欄${matrixTotals.checks}項、不含H19參考列，完整驗收${matrixTotals.full}）；${totals.years}個已核人年中${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；分層為${targets.target_8}個8題、${targets.target_5}個5題、${targets.target_2}個至少2題。舊至少2題基準${totals.oldTwo}；2022年底前${totals.through2022}個人年中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。研究validator ${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}。`;
const h88Zh = `- H88：核對2006-08-20 Team A 3rd Stage「誰かのために」初日、13時後ハイタッチ、18時後指スタンプ及DefSTAR劇場宣布，再用8月30日同期新聞核「会いたかった」預定發售與20人選拔。新增S533–S536、C520–C523、5團體事件及20筆共用選拔topic；約1,000是排隊估值而非觀眾人數，官方chronicle／stage目錄及觀演博客保留索引摘錄或403／503限制，沒有推初日完整cast、票務資格或非選拔者反應。人年397不變、整體158達所屬分層參考線／239不足、分母unknown；research-only，見[H88研究稿](docs/research/akb-2006-a3-opening-defstar-selection-h88.md)。`;
const h88En = '- H88 2006 Team A A3 / DefSTAR: added S533–S536, C520–C523, five group events, and twenty shared 「会いたかった」 selection topic candidates. The Aug. 30 contemporary article reports about 1,000 people queued for the Aug. 20 opening; this is not attendance. The article names the planned Oct. 25 release and all 20 selected members. Official chronology and stage-catalog details remain index-only (404/503); the fan-observer page remains blocked (403). No first-night roster, access rules, non-selected reactions, or player attendance is inferred. Research-only; see docs/research/akb-2006-a3-opening-defstar-selection-h88.md.';

replaceLine('PROGRESS.md', '- R15 pack現有', packLine);
replaceLine('PROGRESS.md', '- 共用矩陣有', coverageLine);
insertAfter('PROGRESS.md', '- H87：', '- H88：', h88Zh);
replaceLine('PROGRESS.md', '- History matrix ', matrixLine);
replaceLine('PROGRESS.md', '- H69–H87可重跑資料整理：', '- H69–H88可重跑資料整理：`node scripts/apply-akb-2006-a3-defstar-h88.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`、`node scripts/sync-r15-h88-docs.mjs`。');
replaceLine('PROGRESS.md', '- H47–H87沒有改runtime', '- H47–H88沒有改runtime');

replaceLine('TASKS.md', '- [x] 最新總數', `- [x] 最新總數${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.candidates} member candidates；${totals.counted}筆候選有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H88均有研究來源／主張／驗收行。`);
insertAfter('TASKS.md', '- [x] H87：', '- [x] H88：', `- [x] ${h88Zh.slice(2)}`);
replaceLine('TASKS.md', '- [x] History matrix ', `- [x] History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}）；研究validator **${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}**，0.11 frozen hashes維持通過。`);
replaceLine('TASKS.md', '- [x] 覆蓋：', `- [x] 覆蓋：${totals.years}已核人年，${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題分層${targets.target_8}／${targets.target_5}／${targets.target_2}；舊至少2題比較${totals.oldTwo}。H78–H88續補北京、事務所、地方媒體、劇場、電視、粉絲互動制度、曲目選拔與早期成員題材；完整分母unknown。2022年底前${totals.through2022}人年中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);

replaceLine('CODEX_HANDOFF.md', '- 最新pack：', `- 最新pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group-event rows／${totals.candidates} member-event candidates；${totals.counted}筆有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、${totals.years} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`);
replaceLine('CODEX_HANDOFF.md', '- H43–H87', '- H43–H88保留官方公告、同期媒體、現場報道與玩家接觸差別；H70–H73回補早期劇場／紅白，H74–H78補榜單、海外活動及選舉接觸，H79–H80補2007成員公告與ひまわり組首演，H81–H82回補地方媒體排程，H83加入2006雜誌零售，H84補館外演唱會，H85補Team B候補生研究，H86補UDX／電視入口，H87補劇場MVP與本地投票，H88補A3初日、散場形式與「会いたかった」選拔公布。所有新增遭遇research-only。');
insertAfter('CODEX_HANDOFF.md', '- H87 2006', '- H88 2006', h88En);
replaceLine('CODEX_HANDOFF.md', '- Coverage：', `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；${targets.target_8}（8題）、${targets.target_5}（5題）、${targets.target_2}（至少2題）。舊2題比較${totals.oldTwo}；2022年底前${totals.through2022}中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);
replaceLine('CODEX_HANDOFF.md', '- History matrix ', `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}。`);
replaceLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：`node scripts/apply-akb-2006-a3-defstar-h88.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs` → `node scripts/sync-r15-h88-docs.mjs`。H88僅加20位直接具名選拔者的一題共享公開topic與一日身份切片；未新增完整在籍區間或runtime分支。0.11 frozen hashes通過；runtime、build、遊戲tests、browser及存檔replay未執行。');
replaceLine('CODEX_HANDOFF.md', '2. H69–H87', '2. H69–H88研究接入已完成；下一步繼續補1–7期／歷代神8低覆蓋人年，沿2006–2007音源、地方媒體、舞台與成員公開活動回查前因；只採可追來源，來源不足即保留缺口。');

replaceLine('DEBUG_HANDOFF.md', '- 最新研究pack：', `- 最新研究pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.candidates} member-event candidates；${totals.counted}候選有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；412 canonical members／414 identity-candidate records／${totals.years} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`);
insertAfter('DEBUG_HANDOFF.md', '- H87 2006', '- H88 2006', h88En);
replaceLine('DEBUG_HANDOFF.md', '- Coverage：', `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題${targets.target_8}／${targets.target_5}／${targets.target_2}；舊2題${totals.oldTwo}；2022年底前${totals.through2022}中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);
replaceLine('DEBUG_HANDOFF.md', '- History matrix ', `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}；覆蓋${totals.met}/${totals.years}達所屬分層參考線、${totals.below}低於參考線（非待辦）；完整分母unknown。`);
replaceLine('DEBUG_HANDOFF.md', '- 下一步：', '- 下一步：自主延續2006–2007歌曲、劇場與媒體接觸研究，並優先擴充1–7期及歷代神8低覆蓋人年。H88未核劇場兩場入場資格、完整首日cast、新聞讀者觸及及名單外成員反應；官方索引頁仍有404／503，單一觀演頁403。所有新增材料research-only，未接runtime。');

const inventoryIntro = `此索引為R15累積來源及早期AKB48史實研究。最新累積資料為${totals.sources}來源／${totals.claims}主張／${totals.events}團體事件／${totals.candidates}成員事件候選，其中${totals.counted}筆有年度計數資格（2026年前${totals.before2026}筆、2026年${totals.in2026}筆）。統一矩陣有412 canonical members、414身份／候選記錄、${totals.years}已核member-years、49列cohort索引；${totals.met}人年達所屬分層參考線、${totals.below}低於參考線（非待辦），完整分母unknown。探索姓名不是完整roster。H56–H88涵蓋投票／握手、節目與歌曲、劇場工作限制、紅白、海外活動與地方媒體、ひまわり組、《RIVER》、雜誌零售、館外演唱會、Team B、UDX／電視曝光、劇場投票及主流出道選拔；玩家接觸、票務及成員條件逐案核實。矩陣${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考研究／${matrixTotals.full}完整；計數欄${matrixTotals.checks}、不含H19）；R15研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片.`;
replaceLine('SOURCE_INVENTORY.md', '此索引為R15累積來源', inventoryIntro);
replaceLine('SOURCE_INVENTORY.md', '1.5期、チーム8、ドラフト1–3期', `1.5期、チーム8、ドラフト1–3期及數字期別共用唯一members表、member_years與來源欄位；49列cohorts保存摘要及ID索引，不內嵌第二份逐人檔。現有412 canonical IDs、414 identity/candidate records、${totals.years} unique member-years、232 numbered exploratory rows／409 rows across all paths；完整官方名冊及年度分母unknown。候選別名逐筆身份解析，不以同名自動合併。${totals.met}人年達所屬分層參考線／${totals.below}低於參考線（非待辦）；8／5／至少2題層分別${targets.target_8}／${targets.target_5}／${targets.target_2}；舊2題基準${totals.oldTwo}。2022年底前${totals.through2022}人年中${totals.through2022Met}達至少2題、${totals.through2022Below}低於參考線（非待辦）。詳情見[1–22期覆蓋報告](docs/research/akb-member-generation-coverage.md)。`);
appendOnce('SOURCE_INVENTORY.md', '### 2006年Team A「誰かのために」初日與主流出道選拔（H88', `### 2006年Team A「誰かのために」初日與主流出道選拔（H88；S533–S536／C520–C523）
- [AKB48官方Chronicle索引](https://www.akb48.co.jp/about/chronicle/index.php?year=2009)列2006-08-20 A3初日、13時後ハイタッチ、18時後指スタンプ及DefSTAR宣布；原頁404，首日兩種散場互動目前為索引摘錄。[官方stage目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=2)索引列公演期至2007-01-25及20名錄音者，原頁503，錄音名單不作初日cast。[livedoor同期新聞](https://news.livedoor.com/article/detail/2384803/)（2006-08-30 13:50 JST）報約1,000人排隊，並列「会いたかった」預定10月25日發售及Team A 11人、Team K 9人的20人選拔；排隊估值不是觀眾數，且不是粉絲投票。[單一觀演紀錄索引](https://akb48.blog.fc2.com/blog-entry-225.html)原頁403，只保留個人monitor經驗線索、不推通用票務規則。新增20位具名成員的一個共享公開選拔topic；完整首日cast、互動資格及玩家接觸未知。研究稿[H88](docs/research/akb-2006-a3-opening-defstar-selection-h88.md)仍research-only。`);

const readme = `研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件及${totals.candidates}成員事件候選，其中${totals.counted}筆有年度題材計數資格（2026年前${totals.before2026}筆、2026年${totals.in2026}筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。${totals.met}/${totals.years}人年達所屬分層參考線、${totals.below}低於參考線（非待辦）；8／5／至少2題層分別有${targets.target_8}／${targets.target_5}／${targets.target_2}人年；舊至少2題基準${totals.oldTwo}，完整母數unknown，不報完成率。H70–H88回補2005–2009劇場、紅白、海外活動、地方媒體、ひまわり組、《RIVER》、館外演唱會、Team B、UDX／電視、劇場投票及「会いたかった」選拔；玩家接觸、票務與名單外成員反應仍有限或未知。研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H85 Team B研究](docs/research/akb-2006-team-b-audition-and-first-reveal.md)、[H86 UDX與電視研究](docs/research/akb-2006-sukahira-tv-and-udx-event-h86.md)、[H87 48の日研究](docs/research/akb-2006-48-day-mvp-and-theater-vote-h87.md)、[H88 A3與主流出道研究](docs/research/akb-2006-a3-opening-defstar-selection-h88.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`;
replaceLine('README.md', '研究資料更新至2026-10-26', readme);

console.log(JSON.stringify({ totals, matrixTotals, validation: summary.research_validation, latest_batch: summary.implementation.latest_batch }, null, 2));
