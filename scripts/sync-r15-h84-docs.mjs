import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
function upsertLine(path, predicate, line) {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  const index = lines.findIndex(predicate);
  if (index < 0) throw new Error(`Could not locate update line in ${path}`);
  lines[index] = line;
  writeText(path, lines.join(newline));
}
function insertAfterPrefix(path, anchor, prefix, line) {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  if (lines.some((row) => row.startsWith(prefix))) return;
  const index = lines.findIndex((row) => row.startsWith(anchor));
  if (index < 0) throw new Error(`Could not locate ${anchor} in ${path}`);
  lines.splice(index + 1, 0, line);
  writeText(path, lines.join(newline));
}
function replaceFromPrefix(path, anchor, replacement) {
  const raw = readText(path);
  const newline = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  const index = lines.findIndex((row) => row.startsWith(anchor));
  if (index < 0) throw new Error(`Could not locate ${anchor} in ${path}`);
  writeText(path, `${[...lines.slice(0, index), replacement].join(newline)}${newline}`);
}

const base = 'data/research/2026-10-25-akb-milestones/';
const sources = readJson(`${base}sources.json`);
const claims = readJson(`${base}claims.json`);
const groupEvents = readJson(`${base}events.json`);
const memberEvents = readJson(`${base}member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const before2026 = counted.filter((row) => !row.id.startsWith('akb15-member-2026-'));
const counted2026 = counted.filter((row) => row.id.startsWith('akb15-member-2026-'));
const yearsTo2022 = coverage.member_years.filter((row) => row.year <= 2022);
const byTarget = Object.fromEntries([2, 5, 8].map((target) => [`target_${target}`, coverage.member_years.filter((row) => row.required_topic_count === target).length]));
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
summary.implementation.distinct_counted_member_topic_groups = new Set(counted.map((row) => `${row.member_id ?? row.member_name_ja}:${row.topic_group ?? row.id}`)).size;
summary.implementation.latest_batch = 'H84: 2006 first Nippon Seinenkan concert; same-day report, official schedule and 36 shared member topics, research-only';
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
const h84Zh = '- H84：以夏まゆみ官方頁的11月1日預告和2006-11-03 23:37 JST同日觀演報告交叉記錄日本青年館首夜；預定18:00與一位觀演者記錄的18:39開演分開，延誤原因只保留作者推測。36位具名成員各得一個共享topic與當日存在切片，新增15個已核人年；不推票務、散場、個別出席以外的觀眾母數或玩家到場。research-only，見[H84研究稿](docs/research/akb-2006-first-nippon-seinenkan-concert.md)。';
const h84En = '- H84 2006 Nippon Seinenkan first night: added S524–S525, C509–C510, one group event and 36 shared member-topic candidates/date-only presence slices. A choreographer’s Nov. 1 official schedule lists 18:00; one same-day attendee report posted at 23:37 records 18:39 and speculates about the delay cause. Fifteen known person-years are newly added; full denominator, ticket rules, end time and player attendance remain unknown. Research-only; see docs/research/akb-2006-first-nippon-seinenkan-concert.md.';
const h83Zh = '- H83：官方AKB48 Blog與Sony媒體頁記錄《UP to boy》177號2006-10-23書店發售及10-24 17:00劇場限定照片特典；新增7位成員各1個共享topic，其中秋元才加補出一個2006已核人年。九款特典含重複合照，公告時刻、實售庫存與劇場票券要求未知；不複製照片，research-only，見[H83研究稿](docs/research/akb-2006-magazine-theater-photo-bonus.md)。';
const h83En = '- H83 2006 UP to boy Vol.177: official AKB48 blog and Sony media metadata support the Oct. 23 bookstore release, Oct. 24 17:00 theater sale, nine limited 2L photo choices and seven named people. Seven shared member topics were added; 秋元才加 adds one known 2006 member-year. Notice timestamp, actual stock/sales and theater ticket rules are unknown. Research-only; see docs/research/akb-2006-magazine-theater-photo-bonus.md.';

upsertLine('PROGRESS.md', (row) => row.startsWith('- R15 pack現有'), progressCounts);
upsertLine('PROGRESS.md', (row) => row.startsWith('- 共用矩陣有'), coverageLine);
insertAfterPrefix('PROGRESS.md', '- H82：', '- H83：', h83Zh);
insertAfterPrefix('PROGRESS.md', '- H83：', '- H84：', h84Zh);
upsertLine('PROGRESS.md', (row) => row.startsWith('- History matrix '), `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部機制、${matrixTotals.gaps}缺口、${matrixTotals.refs}參考研究；計數欄${matrixTotals.checks}項、不含H19參考列，完整驗收${matrixTotals.full}）；${totals.years}個已核人年中${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；分層為${byTarget.target_8}個8題、${byTarget.target_5}個5題、${byTarget.target_2}個至少2題。舊至少2題基準${totals.oldTwo}；2022年底前${totals.prior}個人年中${totals.priorTwo}達至少2題、${totals.priorBelow}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。研究validator ${validation.passed}/${validation.passed + validation.failed} PASS。`);
upsertLine('PROGRESS.md', (row) => row.startsWith('- H69–H83可重跑資料整理：') || row.startsWith('- H69–H84可重跑資料整理：'), '- H69–H84可重跑資料整理：`node scripts/build-member-year-coverage.mjs`、對應H批次apply script、`node scripts/validate-r15-research.mjs`。');
upsertLine('PROGRESS.md', (row) => row.startsWith('- H47–H83沒有改runtime') || row.startsWith('- H47–H84沒有改runtime'), '- H47–H84沒有改runtime');

upsertLine('TASKS.md', (row) => row.startsWith('- [x] 最新總數'), `- [x] 最新總數${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.memberEvents} member candidates；${totals.counted}筆候選有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H84均有獨立來源／主張／驗收行。`);
insertAfterPrefix('TASKS.md', '- [x] H82：', '- [x] H83：', '- [x] H83：官方AKB48 Blog／Sony Music記錄《UP to boy》177號於10-23書店發售及10-24 17:00劇場限定特典；7位具名成員各加1個2006 topic與日期限定presence slice，其中秋元才加補新增人年。實際庫存、公告時刻及入場票券要求未知；不複製照片、不做runtime，詳見[H83研究稿](docs/research/akb-2006-magazine-theater-photo-bonus.md)。');
insertAfterPrefix('TASKS.md', '- [x] H83：', '- [x] H84：', '- [x] H84：夏まゆみ官方預告與同日觀演報告支持2006年11月3日日本青年館首次演唱會首夜；36位來源具名成員各新增一個共享topic與日期存在切片，1.5期沿用同一矩陣。分開18:00預定與單一觀演者的18:39記錄；15個新增已核人年，完整分母unknown。研究稿／矩陣／85項驗收同步；沒有接入runtime。');
upsertLine('TASKS.md', (row) => row.startsWith('- [x] History matrix '), `- [x] History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}）；研究validator **${validation.passed}/${validation.passed + validation.failed} PASS**，0.11 frozen hashes維持通過。`);
upsertLine('TASKS.md', (row) => row.startsWith('- [x] 覆蓋：'), `- [x] 覆蓋：${totals.years}已核人年，${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題分層${byTarget.target_8}／${byTarget.target_5}／${byTarget.target_2}；舊至少2題比較${totals.oldTwo}。H78補渡辺麻友、平嶋夏海2007 topic；H79對齊19名公告現役成員；H80記錄ひまわり組首演；H81新增四位福岡廣播嘉賓topic；H82回補2006地方排程；H83補雜誌／劇場特典；H84為36位成員補首場館外演唱會題材。完整分母unknown。2022年底前${totals.prior}人年中${totals.priorTwo}達至少2題、${totals.priorBelow}低於所列比較線（不代表待補）。`);

upsertLine('CODEX_HANDOFF.md', (row) => row.startsWith('- 最新pack：'), `- 最新pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group-event rows／${totals.memberEvents} member-event candidates；${totals.counted}筆有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、${totals.years} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`);
upsertLine('CODEX_HANDOFF.md', (row) => row.startsWith('- H43–H83'), '- H43–H84保留官方公告、同期媒體、現場報道與玩家接觸差別；H70–H73回補早期劇場／紅白，H74–H78補榜單、海外活動及選舉接觸，H79–H80補2007成員公告與ひまわり組首演，H81–H82回補地方媒體排程，H83加入2006雜誌零售，H84加入日本青年館首次館外演唱會報告。所有新增遭遇research-only。');
insertAfterPrefix('CODEX_HANDOFF.md', '- H83 2006 magazine/theater bonus:', '- H84 2006 Nippon Seinenkan first night:', h84En);
upsertLine('CODEX_HANDOFF.md', (row) => row.startsWith('- Coverage：'), `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；${byTarget.target_8}（8題）、${byTarget.target_5}（5題）、${byTarget.target_2}（至少2題）。舊2題比較${totals.oldTwo}；2022年底前${totals.prior}中${totals.priorTwo}達至少2題、${totals.priorBelow}低於所列比較線（不代表待補）。`);
upsertLine('CODEX_HANDOFF.md', (row) => row.startsWith('- History matrix '), `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} PASS。`);
upsertLine('CODEX_HANDOFF.md', (row) => row.startsWith('- 最新命令：'), '- 最新命令：`node scripts/apply-akb-2006-first-concert-h84.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs`；最後85/85 PASS。已同步H84矩陣與來源文件。0.11 frozen hashes通過；runtime、build、遊戲tests、browser及存檔replay未執行。');
upsertLine('CODEX_HANDOFF.md', (row) => row.startsWith('2. H69–H83'), '2. H69–H84研究接入已完成；下一步優先選1–7期與歷代神8中尚未達年度目標、且可找到可靠公開來源的年份／成員題材。');

upsertLine('DEBUG_HANDOFF.md', (row) => row.startsWith('- 最新研究pack：'), `- 最新研究pack：${totals.sources} sources／${totals.claims} claims／${totals.events} group events／${totals.memberEvents} member-event candidates；${totals.counted}候選有年度計數資格（累積${totals.before2026}筆2026年前、${totals.in2026}筆2026年）；412 canonical members／414 identity-candidate records／${totals.years} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`);
insertAfterPrefix('DEBUG_HANDOFF.md', '- H82 2006 regional TV schedule backfill:', '- H83 2006 UP to boy Vol.177:', h83En);
insertAfterPrefix('DEBUG_HANDOFF.md', '- H83 2006 UP to boy Vol.177:', '- H84 2006 Nippon Seinenkan first night:', h84En);
upsertLine('DEBUG_HANDOFF.md', (row) => row.startsWith('- Coverage：'), `- Coverage：${totals.years}已核人年（分母unknown），${totals.met}達所屬分層參考線、${totals.below}低於所列比較線（不代表待補）；8／5／至少2題${byTarget.target_8}／${byTarget.target_5}／${byTarget.target_2}；舊2題${totals.oldTwo}；2022年底前${totals.prior}中${totals.priorTwo}達至少2題、${totals.priorBelow}低於所列比較線（不代表待補）。`);
upsertLine('DEBUG_HANDOFF.md', (row) => row.startsWith('- History matrix '), `- History matrix ${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考／${matrixTotals.full}完整；計數欄${matrixTotals.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；覆蓋${totals.met}/${totals.years}達所屬分層參考線、${totals.below}低於參考線（非待辦）；完整分母unknown。`);
upsertLine('DEBUG_HANDOFF.md', (row) => row.startsWith('- 下一步：') && row.includes('2006–2007地方媒體'), '- 下一步：繼續自主研究1–7期與歷代神8的低覆蓋人年；對可得資料補足至少兩個獨立公開題材，來源不足即保留缺口。地方排程與玩家實際接觸仍需分開，H81福岡報告原頁403及12:50／12:55異文待查。新研究尚未接runtime。');

upsertLine('SOURCE_INVENTORY.md', (row) => row.startsWith('此索引為R15累積來源'), `此索引為R15累積來源及早期AKB48史實研究。最新累積資料為${totals.sources}來源／${totals.claims}主張／${totals.events}團體事件／${totals.memberEvents}成員事件候選，其中${totals.counted}筆有年度計數資格（2026年前${totals.before2026}筆、2026年${totals.in2026}筆）。統一矩陣有412 canonical members、414身份／候選記錄、${totals.years}已核member-years、49列cohort索引；${totals.met}人年達所屬分層參考線、${totals.below}低於參考線（非待辦），完整分母unknown。探索姓名不是完整roster。H56–H84涵蓋投票／握手、節目與歌曲、劇場工作限制、2006–2009紅白、海外活動與地方媒體、ひまわり組、RIVER、首屆總選舉、2006雜誌零售與首場館外演唱會；玩家接觸、票務及會員條件逐案核實。矩陣${matrixTotals.rows}列（${matrixTotals.partial}局部／${matrixTotals.gaps}缺口／${matrixTotals.refs}參考研究／${matrixTotals.full}完整；計數欄${matrixTotals.checks}、不含H19）；R15研究驗收${validation.passed}/${validation.passed + validation.failed} PASS，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片.`);
replaceFromPrefix('SOURCE_INVENTORY.md', '### 2006年《AKB48物語》九個地方台排程（H82；', `### 2006年《AKB48物語》九個地方台排程（H82；既有S315）
- [Sony Music Online Japan官方媒體頁](https://www.akb48-web.com/m_media.html)列《AKB48物語 Vol.1》九個地方台時段（10月22日至29日），原頁時刻保留25:xx／26:xx；原始發布／更新日、實際播出、訊號接收及玩家收看未知。沒有具名成員，不增加成員事件或人年。H82研究-only，見[地方電視排程研究](docs/research/akb-2006-regional-tv-program-schedule.md)。

### 2006年《UP to boy》Vol.177與劇場限定照片（H83；S523及S315）
- [AKB48官方Blog公告](https://ameblo.jp/akihabara48/entry-10018663513.html)列10月23日全國書店發售、10月24日17:00起劇場販售，售價980円，附九種限量2L照片選一；列七位不同成員與重複合照選項。條件限購取決於是否排隊；公告發布時刻、實際售量／庫存、劇場票券需求未核。Sony Music媒體頁另列同一期號、發售及劇場特典。新增七個一日成員topic，其中秋元才加補一個2006人年；不複製照片，research-only，見[H83研究稿](docs/research/akb-2006-magazine-theater-photo-bonus.md)。

### 2006年日本青年館首次演唱會（H84；S524–S525及C509–C510）
- [夏まゆみ官方年表](https://www.natsufun-keyhearts.co.jp/andnow_2006.html)於11月1日刊出36名成員、11月3日18:00及11月4日14:30／18:30的預定演唱會時間；[AKB48＠メモリスト同日觀演報告](https://akb48.blog.fc2.com/blog-entry-302.html)頁面標示11月3日23:37，作者記錄首夜及18:39開演、36人MC名單。預定／觀察、官方／個人觀演、推測延誤原因均分開保存。36人各一個共享topic；15個新增已核人年，不推售票規則、完整觀眾母數、散場時間或玩家參與。來源資料僅metadata與自寫摘要，research-only，詳見[H84研究稿](docs/research/akb-2006-first-nippon-seinenkan-concert.md)。`);

const readmeSummary = `研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${totals.sources}來源、${totals.claims}主張、${totals.events}團體事件及${totals.memberEvents}成員事件候選，其中${totals.counted}筆有年度題材計數資格（2026年前${totals.before2026}筆、2026年${totals.in2026}筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、${totals.years}個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。${totals.met}/${totals.years}人年達所屬分層參考線、${totals.below}低於參考線（非待辦）；8／5／至少2題層分別有${byTarget.target_8}／${byTarget.target_5}／${byTarget.target_2}人年；舊至少2題基準${totals.oldTwo}，完整母數unknown，不報完成率。H70–H84回補2005–2009劇場、紅白、海外活動、地方電視與廣播、ひまわり組、《RIVER》、雜誌零售入口及日本青年館首次館外演唱會研究；H82播出完成、H83實際購買及H84個別玩家到場均未知。研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H80ひまわり組研究](docs/research/akb-2007-himawarigumi-opening.md)、[H81福岡入口研究](docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md)、[H82 2006地方電視排程研究](docs/research/akb-2006-regional-tv-program-schedule.md)、[H83雜誌與劇場特典研究](docs/research/akb-2006-magazine-theater-photo-bonus.md)、[H84日本青年館首次演唱會研究](docs/research/akb-2006-first-nippon-seinenkan-concert.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`;
upsertLine('README.md', (row) => row.startsWith('研究資料更新至2026-10-26'), readmeSummary);

console.log(JSON.stringify({ totals, matrixTotals, research_validation: summary.research_validation, h84: { sources: ['AKB15-S524','AKB15-S525'], claims: ['AKB15-C509','AKB15-C510'], groupEvents: 1, memberTopics: 36, newMemberYears: 15, runtime: 'unchanged' } }, null, 2));
