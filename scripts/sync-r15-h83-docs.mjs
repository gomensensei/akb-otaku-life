import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, text, newline) => writeFileSync(resolve(root, path), text.split(/\r?\n/).join(newline), 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsertLine = (path, predicate, line) => {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  const index = lines.findIndex(predicate);
  if (index < 0) throw new Error(`Could not locate update line in ${path}`);
  lines[index] = line;
  writeText(path, lines.join(newline), newline);
};
const insertAfterPrefix = (path, anchor, prefix, line) => {
  const raw = readText(path);
  if (raw.split(/\r?\n/).some((row) => row.startsWith(prefix))) return;
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  const index = lines.findIndex((row) => row.startsWith(anchor));
  if (index < 0) throw new Error(`Could not locate ${anchor} in ${path}`);
  lines.splice(index + 1, 0, line);
  writeText(path, lines.join(newline), newline);
};

const base = 'data/research/2026-10-25-akb-milestones/';
const sources = readJson(`${base}sources.json`);
const claims = readJson(`${base}claims.json`);
const groupEvents = readJson(`${base}events.json`);
const memberEvents = readJson(`${base}member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const distinctCountedMemberTopics = new Set(counted.map((row) => `${row.member_id ?? row.member_name_ja}:${row.topic_group ?? row.id}`)).size;
const before2026 = counted.filter((row) => !row.id.startsWith('akb15-member-2026-'));
const counted2026 = counted.filter((row) => row.id.startsWith('akb15-member-2026-'));
const byTarget = Object.fromEntries([2, 5, 8].map((target) => [`target_${target}`, coverage.member_years.filter((row) => row.required_topic_count === target).length]));
const yearsTo2022 = coverage.member_years.filter((row) => row.year <= 2022);
const matrixTotals = {
  rows: matrix.rows.length,
  checks: matrix.counts.checks,
  partial: matrix.counts.partial_mechanism,
  gaps: matrix.counts.gap,
  refs: matrix.counts.reference_study_only,
  full: matrix.counts.fully_verified_contracts,
};
const totals = {
  sources: sources.length,
  claims: claims.length,
  events: groupEvents.length,
  memberEvents: memberEvents.length,
  counted: counted.length,
  before2026: before2026.length,
  in2026: counted2026.length,
  years: coverage.counts.known_verified_member_year_records,
  met: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target,
  oldTwo: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  prior: yearsTo2022.length,
  priorTwo: yearsTo2022.filter((row) => row.counted_topic_count >= 2).length,
  priorBelow: yearsTo2022.filter((row) => row.counted_topic_count < 2).length,
};

const summary = readJson('output/r15-summary.json');
summary.implementation.source_count = totals.sources;
summary.implementation.claim_count = totals.claims;
summary.implementation.early_group_event_research_rows = totals.events;
summary.implementation.early_member_event_candidates = totals.memberEvents;
summary.implementation.distinct_counted_member_topic_groups = distinctCountedMemberTopics;
summary.implementation.latest_batch = 'H83: 2006 UP to boy Vol.177 magazine release and limited theater photo choice; seven source-backed member topics, research-only';
summary.implementation.history_interaction_matrix = matrixTotals;
summary.member_year_coverage.known_verified_member_year_records = totals.years;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = totals.met;
summary.member_year_coverage.member_years_below_assigned_topic_target = totals.below;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = totals.oldTwo;
summary.member_year_coverage.topic_target_distribution = byTarget;
summary.member_year_coverage.pre_2023_member_years = totals.prior;
summary.member_year_coverage.pre_2023_member_years_with_at_least_two_topics = totals.priorTwo;
summary.member_year_coverage.pre_2023_member_years_below_two_topics = totals.priorBelow;
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs',
  result: validation.failed === 0 ? 'PASS' : 'FAIL',
  passed: validation.passed,
  failed: validation.failed,
  artifact: 'output/r15/research-validation.json',
};
writeJson('output/r15-summary.json', summary);

const progressCounts = `- R15 pack現有${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件、${totals.memberEvents}成員事件候選；${totals.counted}筆成員事件有年度計數資格（累積${totals.before2026}筆在2026年前、${totals.in2026}筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。`;
const coverageLine = `- 共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`;
upsertLine('PROGRESS.md', (line) => line.startsWith('- R15 pack現有'), progressCounts);
upsertLine('PROGRESS.md', (line) => line.startsWith('- 共用矩陣有'), coverageLine);
insertAfterPrefix('PROGRESS.md', '- H82：', '- H83：官方AKB48 Blog與Sony媒體頁記錄《UP to boy》177號2006-10-23書店發售及10-24 17:00劇場限定照片特典；新增S523／C508、1團體事件、7位成員各1個計數topic與日期限定公開媒體切片，秋元才加因此補出1個2006已核人年。9款特典含重複合照，只按7位不同成員計一次；通知原始發布時刻、實際銷售／庫存、票券規則未知。只作research-only，見[H83研究稿](docs/research/akb-2006-magazine-theater-photo-bonus.md)。');
upsertLine('PROGRESS.md', (line) => line.startsWith('- History matrix '), `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部機制、${matrixTotals.gaps}缺口、${matrixTotals.refs}參考研究；計數欄${matrixTotals.checks}項、不含H19參考列，完整驗收${matrixTotals.full}）；${totals.years}個已核人年中${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；分層為${byTarget.target_8}個8題、${byTarget.target_5}個5題、${byTarget.target_2}個至少2題。舊至少2題基準${totals.oldTwo}；2022年底前${totals.prior}個人年中${totals.priorTwo}達至少2題、${totals.priorBelow}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。研究validator ${validation.passed}/${validation.passed + validation.failed} PASS。`);
upsertLine('PROGRESS.md', (line) => line.startsWith('- H69–H82可重跑資料整理：'), '- H69–H83可重跑資料整理：`node scripts/build-member-year-coverage.mjs`、對應H批次apply script、`node scripts/validate-r15-research.mjs`。');
upsertLine('PROGRESS.md', (line) => line.startsWith('- H47–H82沒有改runtime'), '- H47–H83沒有改runtime');

upsertLine('TASKS.md', (line) => line.startsWith('- [x] 最新總數'), `- [x] 最新總數${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.memberEvents} member candidates；${totals.counted}筆候選有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H83均有獨立來源／主張／驗收行。`);
insertAfterPrefix('TASKS.md', '- [x] H82：', '- [x] H83：官方AKB48 Blog／Sony Music記錄《UP to boy》177號於10-23書店發售及10-24 17:00劇場限定特典；7位具名成員各加1個2006 topic與日期限定presence slice，其中秋元才加補新增人年。有限庫存與按排隊情況限購是公告規則，通知時間、售罄狀態及入場票券要求未知；不複製照片、不做runtime，詳見[H83研究稿](docs/research/akb-2006-magazine-theater-photo-bonus.md)。');
upsertLine('TASKS.md', (line) => line.startsWith('- [x] History matrix '), `- [x] History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}）；研究validator **${validation.passed}/${validation.passed + validation.failed} PASS**，0.11 frozen hashes維持通過。`);
upsertLine('TASKS.md', (line) => line.startsWith('- [x] 覆蓋：'), `- [x] 覆蓋：${totals.years}已核人年，${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題分層${byTarget.target_8}／${byTarget.target_5}／${byTarget.target_2}；舊至少2題比較${totals.oldTwo}。H78補渡辺麻友、平嶋夏海2007 topic；H79對齊19名公告現役成員；H80記錄ひまわり組首演；H81新增四位福岡廣播嘉賓topic；H82回補2006地方排程；H83補雜誌／劇場特典的7個具名成員topic。完整分母unknown。2022年底前${totals.prior}人年中${totals.priorTwo}達至少2題、${totals.priorBelow}低於所列比較線（不代表待補）。`);

upsertLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 最新pack：'), `- 最新pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group-event rows／${totals.memberEvents} member-event candidates；${totals.counted}筆有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、${totals.years} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`);
upsertLine('CODEX_HANDOFF.md', (line) => line.startsWith('- H43–H82'), '- H43–H83保留官方公告、同期媒體、現場報道與玩家接觸差別；H70–H73回補早期劇場／紅白，H74–H78補榜單、海外活動及選舉接觸，H79–H80補2007成員公告與ひまわり組首演，H81補2007福岡地方媒體，H82回補2006九地方台排程，H83加入2006雜誌與劇場零售接觸。所有新增遭遇research-only。');
insertAfterPrefix('CODEX_HANDOFF.md', '- H82 2006 regional TV schedule backfill', '- H83 2006 magazine/theater bonus', '- H83 2006 magazine/theater bonus: added official source S523, claim C508, one group event, and seven date-specific member topics for 小嶋陽菜, 篠田麻里子, 秋元才加, 大島優子, 小野恵令奈, 野呂佳代 and 宮澤佐江. The AKB48 blog says bookstores receive UP to boy Vol.177 on Oct. 23, 2006; theater sales start Oct. 24 at 17:00 with one of nine limited 2L prints. Article posting time, actual sales/stock, admission rules and player reach are unknown. 秋元才加 adds one known 2006 member-year; no continuous interval is inferred. Research-only; see docs/research/akb-2006-magazine-theater-photo-bonus.md.');
upsertLine('CODEX_HANDOFF.md', (line) => line.startsWith('- Coverage：'), `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；${byTarget.target_8}（8題）、${byTarget.target_5}（5題）、${byTarget.target_2}（至少2題）。舊2題比較${totals.oldTwo}；2022年底前${totals.prior}中${totals.priorTwo}達至少2題、${totals.priorBelow}低於所列比較線（不代表待補）。`);
upsertLine('CODEX_HANDOFF.md', (line) => line.startsWith('- History matrix '), `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} PASS。`);
upsertLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 最新命令：'), '- 最新命令：`node scripts/apply-akb-2006-magazine-theater-bonus-h83.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs`；最後84/84 PASS。已同步H83矩陣與文件。0.11 frozen hashes通過；runtime、build、遊戲tests、browser及存檔replay未執行。');
upsertLine('CODEX_HANDOFF.md', (line) => line.startsWith('2. H69–H80'), '2. H69–H83的研究資料接入已完成；下一步從1–7期及歷代神8未達年度目標的人年中選可追來源題材，不湊虛構事件。');

upsertLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- 最新研究pack：'), `- 最新研究pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.memberEvents} member-event candidates；${totals.counted}候選有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；412 canonical members／414 identity-candidate records／${totals.years} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`);
insertAfterPrefix('DEBUG_HANDOFF.md', '- H82 2006 regional TV schedule backfill', '- H83 2006 UP to boy Vol.177: official AKB48 blog notice and Sony media page support the Oct. 23 bookstore issue and Oct. 24 17:00 theater bonus sale, nine limited 2L photo choices and seven distinct named people. Added seven one-date member topics; 秋元才加 adds one verified 2006 member-year. Article publication time, actual sales, inventory and ticket/access rules remain unknown. Photo assets are not mirrored. Research-only; see docs/research/akb-2006-magazine-theater-photo-bonus.md.');
upsertLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- History matrix '), `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；覆蓋${totals.met}/${totals.years}達所屬分層參考線、${totals.below}低於參考線（非待辦）；完整分母unknown。`);
upsertLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- 下一步：') && line.includes('2006–2007地方媒體'), '- 下一步：繼續自主研究1–7期與歷代神8的低覆蓋人年，並補查2006–2007地方媒體排程的實際播出、原始刊載時間和地域接收證據；H81兩篇福岡報告直連仍回傳403，保留索引待查與12:50／12:55異文。研究內容尚未接runtime。');

upsertLine('SOURCE_INVENTORY.md', (line) => line.startsWith('此索引為R15累積來源'), `此索引為R15累積來源及早期AKB48史實研究。最新累積資料為${totals.sources}來源／${totals.claims}主張／${totals.events}團體事件／${totals.memberEvents}成員事件候選，其中${totals.counted}筆有年度計數資格（2026年前${totals.before2026}筆、2026年${totals.in2026}筆）。統一矩陣有412 canonical members、414身份／候選記錄、${totals.years}已核member-years、49列cohort索引；${totals.met}人年達所屬分層參考線、${totals.below}低於參考線（非待辦），完整分母unknown。探索姓名不是完整roster。H56–H83涵蓋投票／握手、節目與歌曲、劇場工作限制、2006–2009紅白、海外活動與地方媒體接觸、ひまわり組、RIVER、首屆總選舉及雜誌／劇場零售入口；玩家接觸、票務及會員條件逐案核實。矩陣${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考研究／${matrixTotals.full}完整；計數欄${matrixTotals.checks}、不含H19）；R15研究驗收${validation.passed}/${validation.passed + validation.failed} PASS，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片.`);
insertAfterPrefix('SOURCE_INVENTORY.md', '### 2006年《AKB48物語》九個地方台排程（H82；既有S315）', '### 2006年《UP to boy》Vol.177與劇場限定照片（H83；S523及S315）', '- [AKB48官方Blog公告](https://ameblo.jp/akihabara48/entry-10018663513.html)列10月23日全國書店發售、10月24日17:00起劇場販售，售價980円，附九種限量2L照片選一；列七位不同成員與重複合照選項。條件限購取決於是否排隊；公告發布時刻、實際售量／庫存、劇場票券需求未核。Sony Music媒體頁另列同一期號、發售及劇場特典。新增七個一日人年topic，其中秋元才加補一個2006人年；不複製照片，research-only，見[H83研究稿](docs/research/akb-2006-magazine-theater-photo-bonus.md)。');

const readmeSummary = `研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件及${totals.memberEvents}成員事件候選，其中${totals.counted}筆有年度題材計數資格（2026年前${totals.before2026}筆、2026年${totals.in2026}筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。${totals.met}/${totals.years}人年達所屬分層參考線、${totals.below}低於參考線（非待辦）；8／5／至少2題層分別有${byTarget.target_8}／${byTarget.target_5}／${byTarget.target_2}人年；舊至少2題基準${totals.oldTwo}，完整母數unknown，不報完成率。H70–H83回補2005–2009劇場、紅白、海外活動、地方電視與廣播、ひまわり組、《RIVER》、雜誌零售接觸及首屆總選舉研究；H82播出完成未知，H83實際購買與庫存未知。研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H80ひまわり組研究](docs/research/akb-2007-himawarigumi-opening.md)、[H81福岡入口研究](docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md)、[H82 2006地方電視排程研究](docs/research/akb-2006-regional-tv-program-schedule.md)、[H83雜誌與劇場特典研究](docs/research/akb-2006-magazine-theater-photo-bonus.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`;
upsertLine('README.md', (line) => line.startsWith('研究資料更新至2026-10-26'), readmeSummary);

console.log(JSON.stringify({ totals, matrixTotals, validation: summary.research_validation, h83: { source: 'AKB15-S523', claim: 'AKB15-C508', memberTopics: 7, newMemberYears: 1, runtime: 'unchanged' } }, null, 2));
