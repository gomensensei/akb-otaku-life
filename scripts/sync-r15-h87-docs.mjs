import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);

function replaceLine(path, prefix, replacement) {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  let index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0 && prefix.includes('H86')) index = lines.findIndex((line) => line.startsWith(prefix.replaceAll('H86', 'H87')));
  if (index < 0) throw new Error(`Could not locate ${prefix} in ${path}`);
  lines[index] = replacement;
  writeText(path, lines.join(newline));
}

function insertAfter(path, anchorPrefix, markerPrefix, line) {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  if (lines.some((item) => item.startsWith(markerPrefix))) return;
  const index = lines.findIndex((item) => item.startsWith(anchorPrefix));
  if (index < 0) throw new Error(`Could not locate ${anchorPrefix} in ${path}`);
  lines.splice(index + 1, 0, line);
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
const before2026 = counted.filter((row) => !row.id.startsWith('akb15-member-2026-'));
const in2026 = counted.filter((row) => row.id.startsWith('akb15-member-2026-'));
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
const targets = Object.fromEntries([2, 5, 8].map((n) => [`target_${n}`, coverage.member_years.filter((row) => row.required_topic_count === n).length]));
const matrixTotals = {
  rows: matrix.rows.length, checks: matrix.counts.checks, partial: matrix.counts.partial_mechanism,
  gaps: matrix.counts.gap, refs: matrix.counts.reference_study_only, full: matrix.counts.fully_verified_contracts,
};
const totals = {
  sources: sources.length, claims: claims.length, events: events.length, candidates: memberEvents.length,
  counted: counted.length, before2026: before2026.length, in2026: in2026.length,
  years: coverage.counts.known_verified_member_year_records,
  met: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  oldTwo: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  through2022: through2022.length,
  through2022Met: through2022.filter((row) => row.counted_topic_count >= 2).length,
  through2022Below: through2022.filter((row) => row.counted_topic_count < 2).length,
};

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  source_count: totals.sources,
  claim_count: totals.claims,
  early_group_event_research_rows: totals.events,
  early_member_event_candidates: totals.candidates,
  early_member_event_candidates_counted: totals.counted,
  early_member_event_candidates_counted_before_2026: totals.before2026,
  early_member_event_candidates_counted_in_2026: totals.in2026,
  latest_batch: 'H87: 2006 48の日 theater MVP, ticket-linked popularity ballot, and 高橋みなみ birthday/status mention; research-only',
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
  history_interaction_matrix: { rows: matrixTotals.rows, checks: matrixTotals.checks, partial: matrixTotals.partial, gaps: matrixTotals.gaps, refs: matrixTotals.refs, full: matrixTotals.full },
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
});
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs',
  result: validation.failed === 0 ? 'PASS' : 'FAIL',
  passed: validation.passed,
  failed: validation.failed,
  artifact: 'output/r15/research-validation.json',
};
writeJson('output/r15-summary.json', summary);

const packLine = `- R15 pack現有${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件、${totals.candidates}成員事件候選；${totals.counted}筆成員事件有年度計數資格（累積${totals.before2026}筆在2026年前、${totals.in2026}筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。`;
const coverageLine = `- 共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`;
const matrixLine = `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部機制、${matrixTotals.gaps}缺口、${matrixTotals.refs}參考研究；計數欄${matrixTotals.checks}項、不含H19參考列，完整驗收${matrixTotals.full}）；${totals.years}個已核人年中${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；分層為${targets.target_8}個8題、${targets.target_5}個5題、${targets.target_2}個至少2題。舊至少2題基準${totals.oldTwo}；2022年底前${totals.through2022}個人年中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。研究validator ${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}。`;
const h87Zh = '- H87：2006-04-08官方Blog「４８の日」記錄第一位100回觀劇MVP（當日第107回公演）、劇場熱門投票盒的一人一票及售票卡條件、投票只供構成會議參考；同篇公開提及高橋みなみ15歲生日與Team A新公演4月15日預定。新增S532／C517–C519、3團體事件、1個高橋topic與日期限定狀態切片；不指認MVP觀眾，不杜撰投票結果／生日活動，也不等同2009唱片總選。新增成員topic後人年397不變，高橋2006為6/8；research-only，見[H87研究稿](docs/research/akb-2006-48-day-mvp-and-theater-vote-h87.md)。';
const h87En = '- H87 2006 48の日 theater milestone: added S532, C517–C519, three group-event rows, one counted 高橋みなみ topic and a date-specific status slice. The official blog reports the first anonymous 100-performance MVP during performance 107, its announced recognition, and a ticket-linked one-person theater ballot whose result only informs a composition meeting. It also mentions Takahashi’s 15th birthday and a planned April 15 Team A show. No MVP identity, ballot outcome, birthday event or player attendance is inferred; this local poll is distinct from the 2009 single-selection election. Takahashi’s 2006 coverage becomes 6/8; denominator remains unknown. Research-only; see docs/research/akb-2006-48-day-mvp-and-theater-vote-h87.md.';

replaceLine('PROGRESS.md', '- R15 pack現有', packLine);
replaceLine('PROGRESS.md', '- 共用矩陣有', coverageLine);
insertAfter('PROGRESS.md', '- H86：', '- H87：', h87Zh);
replaceLine('PROGRESS.md', '- History matrix ', matrixLine);
replaceLine('PROGRESS.md', '- H69–H86可重跑資料整理：', '- H69–H87可重跑資料整理：`node scripts/build-member-year-coverage.mjs`、對應H批次apply script、`node scripts/validate-r15-research.mjs`。');
replaceLine('PROGRESS.md', '- H47–H86沒有改runtime', '- H47–H87沒有改runtime');

replaceLine('TASKS.md', '- [x] 最新總數', `- [x] 最新總數${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.candidates} member candidates；${totals.counted}筆候選有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H87均有研究來源／主張／驗收行。`);
insertAfter('TASKS.md', '- [x] H86：', '- [x] H87：', '- [x] H87：2006-04-08官方Blog記錄首位100回觀劇MVP、票券連結的一人一票劇場人氣投票（結果僅供公演構成會議參考）、高橋みなみ15歲生日公開提及及4月15日Team A新公演預告。新增1來源／3主張／3團體事件／1成員topic；高橋2006為6/8、整體已核人年397不變，分母unknown。研究validator 88/88 PASS；全部research-only。');
replaceLine('TASKS.md', '- [x] History matrix ', `- [x] History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}）；研究validator **${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}**，0.11 frozen hashes維持通過。`);
replaceLine('TASKS.md', '- [x] 覆蓋：', `- [x] 覆蓋：${totals.years}已核人年，${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題分層${targets.target_8}／${targets.target_5}／${targets.target_2}；舊至少2題比較${totals.oldTwo}。H78–H87續補北京、事務所、地方媒體、劇場、電視、粉絲互動制度與早期成員題材；完整分母unknown。2022年底前${totals.through2022}人年中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);

replaceLine('CODEX_HANDOFF.md', '- 最新pack：', `- 最新pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group-event rows／${totals.candidates} member-event candidates；${totals.counted}筆有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、${totals.years} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`);
replaceLine('CODEX_HANDOFF.md', '- H43–H86', '- H43–H87保留官方公告、同期媒體、現場報道與玩家接觸差別；H70–H73回補早期劇場／紅白，H74–H78補榜單、海外活動及選舉接觸，H79–H80補2007成員公告與ひまわり組首演，H81–H82回補地方媒體排程，H83加入2006雜誌零售，H84補館外演唱會，H85補Team B候補生研究，H86補UDX／電視入口，H87補48の日、劇場MVP與本地人氣投票規則。所有新增遭遇research-only。');
insertAfter('CODEX_HANDOFF.md', '- H86 2006', '- H87 2006', h87En);
replaceLine('CODEX_HANDOFF.md', '- Coverage：', `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；${targets.target_8}（8題）、${targets.target_5}（5題）、${targets.target_2}（至少2題）。舊2題比較${totals.oldTwo}；2022年底前${totals.through2022}中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);
replaceLine('CODEX_HANDOFF.md', '- History matrix ', `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}。`);
replaceLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：`node scripts/apply-akb-2006-48-day-h87.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs` → `node scripts/sync-r15-h87-docs.mjs`。H87僅新增高橋みなみ既有人年的一個來源題材及日期切片；沒有新年度列或runtime分支。0.11 frozen hashes通過；runtime、build、遊戲tests、browser及存檔replay未執行。');
replaceLine('CODEX_HANDOFF.md', '2. H69–H86', '2. H69–H87研究接入已完成；下一步延續1–7期／歷代神8低覆蓋人年與2006–2007早期地方及成員公開題材；來源不足就保留缺口。');

replaceLine('DEBUG_HANDOFF.md', '- 最新研究pack：', `- 最新研究pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.candidates} member-event candidates；${totals.counted}候選有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；412 canonical members／414 identity-candidate records／${totals.years} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`);
insertAfter('DEBUG_HANDOFF.md', '- H86 2006', '- H87 2006', h87En);
replaceLine('DEBUG_HANDOFF.md', '- Coverage：', `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題${targets.target_8}／${targets.target_5}／${targets.target_2}；舊2題${totals.oldTwo}；2022年底前${totals.through2022}中${totals.through2022Met}達至少2題、${totals.through2022Below}低於所列比較線（不代表待補）。`);
replaceLine('DEBUG_HANDOFF.md', '- History matrix ', `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}；覆蓋${totals.met}/${totals.years}達所屬分層參考線、${totals.below}低於參考線（非待辦）；完整分母unknown。`);
replaceLine('DEBUG_HANDOFF.md', '- 下一步：', '- 下一步：繼續自主研究1–7期與歷代神8低覆蓋人年，擴充2006–2007成員公開活動與不同入坑媒介。H87投票結果、票卡細節與MVP核算未知；H81福岡報告、H85 Team B觀演報告原頁及身份核對仍待補。H87故事只屬研究草稿，尚未接入runtime。');

replaceLine('SOURCE_INVENTORY.md', '此索引為R15累積來源', `此索引為R15累積來源及早期AKB48史實研究。最新累積資料為${totals.sources}來源／${totals.claims}主張／${totals.events}團體事件／${totals.candidates}成員事件候選，其中${totals.counted}筆有年度計數資格（2026年前${totals.before2026}筆、2026年${totals.in2026}筆）。統一矩陣有412 canonical members、414身份／候選記錄、${totals.years}已核member-years、49列cohort索引；${totals.met}人年達所屬分層參考線、${totals.below}低於參考線（非待辦），完整分母unknown。探索姓名不是完整roster。H56–H87涵蓋投票／握手、節目與歌曲、劇場工作限制、紅白、海外活動與地方媒體、ひまわり組、《RIVER》、2006雜誌零售、館外演唱會、Team B、UDX／電視曝光，以及劇場MVP與人氣投票制度；玩家接觸、票務及成員條件逐案核實。矩陣${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考研究／${matrixTotals.full}完整；計數欄${matrixTotals.checks}、不含H19）；R15研究驗收${validation.passed}/${validation.passed + validation.failed} ${validation.failed === 0 ? 'PASS' : 'FAIL'}，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片.`);
appendOnce('SOURCE_INVENTORY.md', '### 2006年「48の日」劇場MVP與人氣投票盒（H87', `### 2006年「48の日」劇場MVP與人氣投票盒（H87；S532／C517–C519）
- [AKB48 Official Blog「４８の日」](https://ameblo.jp/akihabara48/entry-10011091653.html)於2006-04-08 03:39:25 JST表示第107回劇場公演出現首位100回觀劇MVP，預告暱稱名牌、簽名T恤與A/K全員照；MVP身份與點算程序未知。當日起設人気投票ボックス，公演票相關サポーターズカード一人一票，結果只作構成會議參考，沒有票數或setlist結果。文章同時提及高橋みなみ15歲生日及4月15日Team A新公演預定，不能當成生日活動或已完成演出。研究稿[H87](docs/research/akb-2006-48-day-mvp-and-theater-vote-h87.md)及玩法草稿尚未接runtime；本地劇場投票與2009總選舉分開處理。`);

const readme = `研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件及${totals.candidates}成員事件候選，其中${totals.counted}筆有年度題材計數資格（2026年前${totals.before2026}筆、2026年${totals.in2026}筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。${totals.met}/${totals.years}人年達所屬分層參考線、${totals.below}低於參考線（非待辦）；8／5／至少2題層分別有${targets.target_8}／${targets.target_5}／${targets.target_2}人年；舊至少2題基準${totals.oldTwo}，完整母數unknown，不報完成率。H70–H87回補2005–2009劇場、紅白、海外活動、地方媒體、ひまわり組、《RIVER》、雜誌零售、館外演唱會、Team B、UDX／電視與劇場投票制度；玩家接觸、MVP核算、H87投票結果與票務條件仍有限或未知。研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H85 Team B研究](docs/research/akb-2006-team-b-audition-and-first-reveal.md)、[H86 UDX與電視研究](docs/research/akb-2006-sukahira-tv-and-udx-event-h86.md)、[H87 48の日研究](docs/research/akb-2006-48-day-mvp-and-theater-vote-h87.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`;
replaceLine('README.md', '研究資料更新至2026-10-26', readme);

console.log(JSON.stringify({ totals, matrixTotals, validation: summary.research_validation, latest_batch: summary.implementation.latest_batch }, null, 2));
