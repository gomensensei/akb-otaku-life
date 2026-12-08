import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
const dataDir = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${dataDir}/sources.json`);
const claims = readJson(`${dataDir}/claims.json`);
const groupEvents = readJson(`${dataDir}/events.json`);
const memberEvents = readJson(`${dataDir}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const history = readJson('config/qa/history-interaction-matrix.json');
const summary = readJson('output/r15-summary.json');
const validation = readJson('output/r15/research-validation.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
const tierCounts = Object.fromEntries([8, 5, 2].map((target) => [target, coverage.member_years.filter((row) => row.required_topic_count === target).length]));
const counts = {
  sources: sources.length,
  claims: claims.length,
  events: groupEvents.length,
  memberEvents: memberEvents.length,
  counted: counted.length,
  before2026: counted.filter((row) => Number(row.event_date.slice(0, 4)) < 2026).length,
  in2026: counted.filter((row) => Number(row.event_date.slice(0, 4)) === 2026).length,
  memberYears: coverage.counts.known_verified_member_year_records,
  atTarget: coverage.counts.member_years_meeting_assigned_topic_target,
  belowTarget: coverage.counts.member_years_below_assigned_topic_target,
  oldTwo: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  rows: history.counts.rows,
  checks: history.counts.checks,
  partial: history.counts.partial_mechanism,
  gaps: history.counts.gap,
  refs: history.counts.reference_study_only,
  full: history.counts.fully_verified_contracts,
  through2022: through2022.length,
  through2022Two: through2022.filter((row) => row.counted_topic_count >= 2).length,
  through2022Below: through2022.filter((row) => row.counted_topic_count < 2).length,
};
const h81Sources = sources.filter((row) => ['AKB15-S521', 'AKB15-S522'].includes(row.id));
const h81Claims = claims.filter((row) => ['AKB15-C503', 'AKB15-C504', 'AKB15-C505', 'AKB15-C506'].includes(row.id));
const h81Events = groupEvents.filter((row) => row.id.includes('regional-tv-story-vol2') || row.id.includes('kbc-asadesu') || row.id.includes('kbc-radio-festa') || row.id.includes('kbc-canal-city'));
const h81Candidates = memberEvents.filter((row) => row.id.startsWith('akb15-member-2007-kbc-'));
const h81Counted = h81Candidates.filter((row) => row.member_year_counted === true);

function setLine(path, prefix, value) {
  const lines = readText(path).split(/\r?\n/);
  const i = lines.findIndex((line) => line.startsWith(prefix));
  if (i < 0) throw new Error(`${path}: missing line prefix ${prefix}`);
  if (lines[i] !== value) {
    lines[i] = value;
    writeText(path, `${lines.join('\n').replace(/\n*$/, '')}\n`);
  }
}

function insertAfterPrefix(path, markerPrefix, additionPrefix, addition) {
  const text = readText(path);
  if (text.split(/\r?\n/).some((line) => line.startsWith(additionPrefix))) return;
  const lines = text.split(/\r?\n/);
  const i = lines.findIndex((line) => line.startsWith(markerPrefix));
  if (i < 0) throw new Error(`${path}: insertion marker not found: ${markerPrefix}`);
  lines.splice(i + 1, 0, addition);
  writeText(path, `${lines.join('\n').replace(/\n*$/, '')}\n`);
}

function setAfterHeading(path, heading, value) {
  const lines = readText(path).split(/\r?\n/);
  const i = lines.findIndex((line) => line === heading);
  if (i < 0) throw new Error(`${path}: missing heading ${heading}`);
  let target = i + 1;
  while (target < lines.length && !lines[target].trim()) target += 1;
  if (target >= lines.length) throw new Error(`${path}: no content after ${heading}`);
  lines[target] = value;
  writeText(path, `${lines.join('\n').replace(/\n*$/, '')}\n`);
}

const h81Progress = `- H81：新增${h81Sources.length}來源、${h81Claims.length}主張、${h81Events.length}團體事件及${h81Candidates.length}成員候選；13個地方電視時段只記排程、8月8日KBC《アサデス。》只記梅田彩佳預定報道，未證實播出。8月4日同期投稿報告列梅田彩佳、渡辺麻友、小野恵令奈、高橋みなみ四位KBC廣播嘉賓，各計一個共享topic；另8名索引名單候選與兩個未解析原文表記不計。保留12:50／12:55時間異文及原頁403限制，玩家入場／收訊未知；4個人只新增日期切片，全部research-only。詳見[H81研究稿](docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md)。`;
const h81Task = `- [x] H81：${h81Sources.length}來源／${h81Claims.length}主張／${h81Events.length}團體事件／${h81Candidates.length}成員候選；13個地方電視排程與8月8日梅田彩佳KBC《アサデス。》列項不作已播證據；一篇同期投稿報告只支持8月4日四位KBC廣播嘉賓各一個共用topic。八名Canal City索引候選、兩個未解析表記不計；保留12:50／12:55異文、原頁403及玩家接觸未知。新增4個日期切片，不推連續在籍；全部research-only，見[H81研究稿](docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md)。`;
const h81Handoff = `- H81 2007 regional broadcast and Fukuoka entry: ${h81Sources.length} sources／${h81Claims.length} claims／${h81Events.length} group-event rows／${h81Candidates.length} member candidates. Sony’s 13 regional TV slots and Aug. 8 KBC Asadesu listing remain schedules; the latter names 梅田彩佳 but does not prove the airing. One contemporaneous contributor report names 梅田彩佳, 渡辺麻友, 小野恵令奈 and 高橋みなみ at an Aug. 4 KBC radio segment; each receives one shared campaign topic and a date-specific presence slice. Eight other mapped Canal City names remain uncounted because the same-series source page returned 403; two source spellings stay unresolved. Preserve the 12:50／12:55 time difference and do not infer admission, broadcast completion, signal reach or player access. Research-only; see docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md.`;
const packZh = `- R15 pack現有${counts.sources}來源、${counts.claims}主張、${counts.events}團體事件、${counts.memberEvents}成員事件候選；${counts.counted}筆成員事件有年度計數資格（累積${counts.before2026}筆在2026年前、${counts.in2026}筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。`;
const yearsZh = `- 共用矩陣有412個canonical成員、414個身份／候選記錄、${counts.memberYears}個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`;
const matrixZh = `- History matrix ${counts.rows}列（${counts.partial}局部機制、${counts.gaps}缺口、${counts.refs}參考研究；計數欄${counts.checks}項、不含H19參考列，完整驗收${counts.full}）；${counts.memberYears}個已核人年中${counts.atTarget}達所屬分層參考線、${counts.belowTarget}低於所列比較線（不代表待補）；分層為${tierCounts[8]}個8題、${tierCounts[5]}個5題、${tierCounts[2]}個至少2題。舊至少2題基準${counts.oldTwo}；2022年底前${counts.through2022}個人年中${counts.through2022Two}達至少2題、${counts.through2022Below}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。研究validator ${validation.passed}/${validation.passed + validation.failed} PASS。`;

setLine('PROGRESS.md', '- R15 pack現有', packZh);
setLine('PROGRESS.md', '- 共用矩陣有', yearsZh);
setLine('PROGRESS.md', '- History matrix', matrixZh);
insertAfterPrefix('PROGRESS.md', '- H80：', '- H81：', h81Progress);
setLine('PROGRESS.md', '- H69–H', '- H69–H81可重跑資料整理：');
setLine('PROGRESS.md', '- H47–H', '- H47–H81沒有改runtime');
setLine('PROGRESS.md', '- 研究資料驗收', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**`);
setAfterHeading('PROGRESS.md', '### 下一步', '繼續回補2007年地域媒體與低曝光成員題材，優先找可直接讀取的同期來源及逐年公開活動證據；跟進H81索引原頁403、12:50／12:55時刻異文、正式活動名單與地方媒體可及性。沿較後期事件向前追查缺口（例如由2010年成員／歌曲議題追至2006–07），但每項回補仍按事件日、可知日期、完成／預告和玩家接觸分開記錄；不可把研究稿當成runtime玩法。');

const taskTotals = `- [x] 最新總數${counts.sources} sources／${counts.claims} claims／${counts.events} group events／${counts.memberEvents} member candidates；${counts.counted}筆候選有年度計數資格（累積${counts.before2026}筆2026年前、${counts.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H81均有獨立來源／主張／驗收行。`;
setLine('TASKS.md', '- [x] 最新總數', taskTotals);
insertAfterPrefix('TASKS.md', '- [x] H80：', '- [x] H81：', h81Task);
setLine('TASKS.md', '- [x] History matrix', `- [x] History matrix ${counts.rows}列（${counts.partial}局部／${counts.gaps}缺口／${counts.refs}參考／${counts.full}完整；計數欄${counts.checks}）；研究validator **${validation.passed}/${validation.passed + validation.failed} PASS**，0.11 frozen hashes維持通過。`);
setLine('TASKS.md', '- [x] 覆蓋：', `- [x] 覆蓋：${counts.memberYears}已核人年，${counts.atTarget}達所屬分層參考線、${counts.belowTarget}低於所列比較線（不代表待補）；8／5／至少2題分層${tierCounts[8]}／${tierCounts[5]}／${tierCounts[2]}；舊至少2題比較${counts.oldTwo}。H78補渡辺麻友、平嶋夏海2007 topic；H79為19名公告現役成員補共用topic；H80新增18名候選及17日期切片；H81新增4位廣播嘉賓topic及4日期切片。完整分母unknown。2022年底前${counts.through2022}人年中${counts.through2022Two}達至少2題、${counts.through2022Below}低於所列比較線（不代表待補）。`);

const sourceIntro = `此索引為R15累積來源及早期AKB48史實研究。最新累積資料為${counts.sources}來源／${counts.claims}主張／${counts.events}團體事件／${counts.memberEvents}成員事件候選，其中${counts.counted}筆有年度計數資格（2026年前${counts.before2026}筆、2026年${counts.in2026}筆）。統一矩陣有412個canonical members、414個身份／候選記錄、${counts.memberYears}個已核member-years、49列cohort索引；${counts.atTarget}人年達所屬分層參考線、${counts.belowTarget}低於參考線（非待辦），完整分母unknown。探索姓名不是完整roster。H56–H81涵蓋投票／握手、節目與歌曲、劇場工作限制、2007–2009紅白、海外與地方媒體接觸、ひまわり組混編及首演、RIVER和首屆總選舉投票／政見影片／排名；玩家接觸、票務及會員條件逐案核實。矩陣${counts.rows}列（${counts.partial}局部／${counts.gaps}缺口／${counts.refs}參考研究／${counts.full}完整；計數欄${counts.checks}、不含H19）；R15研究驗收${validation.passed}/${validation.passed + validation.failed} PASS，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
setLine('SOURCE_INVENTORY.md', '此索引為R15', sourceIntro);
const h81Inventory = `### 2007年地方電視排程、KBC Radio Festa與福岡高中生投稿線索（H81；S521–S522，並更新S315）

- [Sony Music Online Japan官方媒體頁](https://www.akb48-web.com/m_media.html)列《AKB48物語 Vol.2》13個地方台時段（1月27日至2月4日）及8月8日KBC《アサデス。》梅田彩佳預定報道；原頁發布／更新時間與節目實際完成未知，均保留scheduled-only。
- 同期投稿報告[「福岡イベント（8/4）その2 ラジオトーク」](https://akb48.blog.fc2.com/blog-entry-663.html)先前曾直接讀取，列8月4日大丸パサージュ広場公開廣播及四位嘉賓：梅田彩佳、渡辺麻友、小野恵令奈、高橋みなみ；本輪直連重查回傳HTTP 403，搜尋索引仍有部分摘要。四人各計一個共享campaign topic與單日存在切片，不推正式加入日期、全cast或玩家到場。
- 同系列[活動總覽](https://akb48.blog.fc2.com/blog-entry-665.html)本輪直連HTTP 403；搜尋索引顯示Canal City場地與一位18歲福岡高中生投稿者，另有14名單中兩個原文姓名未安全解析。八位已映射而非廣播嘉賓的名單不計題材；12:50／12:55廣播結束時間異文未解。
- 本批新增2來源、4主張、4團體事件、13成員候選；只有4位直接報告嘉賓計入。免費入場、媒體覆蓋、完成播出、完整cast、玩家收聽及普遍粉絲經歷均未知。全部 research-only，見[H81研究稿](docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md)。

`;
const inventory = readText('SOURCE_INVENTORY.md');
if (!inventory.includes('H81；S521–S522')) {
  writeText('SOURCE_INVENTORY.md', `${inventory.replace(/\s*$/, '')}\n\n${h81Inventory}`);
}

const readme = readText('README.md');
const indexStart = readme.indexOf('### 最新研究索引（R15）');
const ruleStart = readme.indexOf('共用矩陣執行規則：', indexStart);
if (indexStart < 0 || ruleStart < 0) throw new Error('README.md: R15 index boundaries missing');
const readmeIndex = `### 最新研究索引（R15）\n\n研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${counts.sources}來源、${counts.claims}主張、${counts.events}團體事件及${counts.memberEvents}成員事件候選，其中${counts.counted}筆有年度題材計數資格（2026年前${counts.before2026}筆、2026年${counts.in2026}筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、${counts.memberYears}個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。${counts.atTarget}/${counts.memberYears}人年達所屬分層參考線、${counts.belowTarget}低於參考線（非待辦）；8／5／至少2題層分別有${tierCounts[8]}／${tierCounts[5]}／${tierCounts[2]}人年；舊至少2題基準${counts.oldTwo}，完整母數unknown，不報完成率。H70–H81回補2005–2009劇場、紅白、北京海外活動、2007地方媒體、KBC廣播與ひまわり組、《RIVER》及首屆總選舉研究；H81把預定排程、同期投稿報告、403索引線索和玩家地域接觸分開。以上研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H78北京海外Live研究](docs/research/akb-2007-beijing-first-overseas-live.md)、[H79事務所公告名冊研究](docs/research/akb-2007-agency-affiliations.md)、[H80ひまわり組研究](docs/research/akb-2007-himawarigumi-opening.md)、[H81地域放送與福岡入口研究](docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。\n\n`;
writeText('README.md', `${readme.slice(0, indexStart)}${readmeIndex}${readme.slice(ruleStart)}`);

setLine('CODEX_HANDOFF.md', '- 最新pack：', `- 最新pack：${counts.sources} sources／${counts.claims} claims／${counts.events} group-event rows／${counts.memberEvents} member-event candidates；${counts.counted}筆有年度計數資格（累積${counts.before2026}筆2026年前、${counts.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、${counts.memberYears} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`);
setLine('CODEX_HANDOFF.md', '- H43–H', '- H43–H81保留官方公告、同期媒體、現場報道與玩家接觸差別。H56–H58分開投票、握手、主場票、影院觀看及猜拳；H59–H69補跨媒體、節目、活動及商品接觸；H70–H73回補2005–2009劇場／紅白脈絡；H74–H78補榜單、海外活動、投票資格與名次；H79對齊2007官方所屬公告；H80補ひまわり組混編／首演；H81補13地區節目排程、福岡KBC廣播及403待查名單。所有新增遭遇research-only。');
insertAfterPrefix('CODEX_HANDOFF.md', '- H80 2007 Himawarigumi opening:', '- H81 2007 regional broadcast', h81Handoff);
setLine('CODEX_HANDOFF.md', '- Coverage：', `- Coverage：${counts.rows}列（${counts.partial} partial／${counts.gaps} gap／${counts.refs} reference-only／${counts.full} full；計數欄${counts.checks}）；${counts.atTarget}/${counts.memberYears}達所屬分層參考線、${counts.belowTarget}低於參考線（非待辦）；參考線分層${tierCounts[8]}（8題）、${tierCounts[5]}（5題）、${tierCounts[2]}（至少2題）；舊兩題比較${counts.oldTwo}；2022年底前${counts.through2022}個人年中${counts.through2022Two}達至少兩題、${counts.through2022Below}低於參考線（非待辦）；完整分母unknown。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS。`);
setLine('CODEX_HANDOFF.md', '- History matrix', `- History matrix ${counts.rows}列（${counts.partial}局部／${counts.gaps}缺口／${counts.refs}參考／${counts.full}完整；計數欄${counts.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；覆蓋${counts.atTarget}/${counts.memberYears}達所屬分層參考線、${counts.belowTarget}低於所列比較線（不代表待補）。`);
setLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：`node scripts/apply-akb-2007-regional-entry-h81.mjs`接入H81，`node scripts/build-member-year-coverage.mjs`重建統一矩陣，`node scripts/sync-r15-h81-docs.mjs`同步摘要／交接，最後`node scripts/validate-r15-research.mjs`，82/82 PASS。新增來源、主張、事件、候選及日期切片；runtime、0.11凍結內容與存檔版本未改。');

setLine('DEBUG_HANDOFF.md', '- 最新研究pack：', `- 最新研究pack：${counts.sources} sources／${counts.claims} claims／${counts.events} group events／${counts.memberEvents} member-event candidates；${counts.counted}候選有年度計數資格（累積${counts.before2026}筆2026年前、${counts.in2026}筆2026年）；412 canonical members／414 identity-candidate records／${counts.memberYears} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`);
insertAfterPrefix('DEBUG_HANDOFF.md', '- H80 2007 Himawarigumi opening:', '- H81 2007 regional broadcast', h81Handoff);
setLine('DEBUG_HANDOFF.md', '- Coverage：', `- Coverage：${counts.atTarget}/${counts.memberYears}達所屬分層參考線、${counts.belowTarget}低於所列比較線（不代表待補）；${tierCounts[8]}（8題）、${tierCounts[5]}（5題）、${tierCounts[2]}（至少2題）。舊2題比較${counts.oldTwo}；2022年底前${counts.through2022}中${counts.through2022Two}達至少2題、${counts.through2022Below}低於所列比較線（不代表待補）。完整母數unknown.`);
setLine('DEBUG_HANDOFF.md', '- History matrix', `- History matrix ${counts.rows}列（${counts.partial}局部／${counts.gaps}缺口／${counts.refs}參考／${counts.full}完整；計數欄${counts.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；覆蓋${counts.atTarget}/${counts.memberYears}達所屬分層參考線、${counts.belowTarget}低於所列比較線（不代表待補）。`);
setLine('DEBUG_HANDOFF.md', '- 下一步：', '- 下一步：跟進H81索引原頁403及12:50／12:55廣播時刻異文，續查2007地方媒體、低曝光成員與可直接讀取的同期活動證據；亦從較後期事件反查2006–07缺口。保留scheduled／aired、事件日／可知日、個人報道／官方紀錄差別，且研究內容未接runtime。');

summary.implementation.source_count = counts.sources;
summary.implementation.claim_count = counts.claims;
summary.implementation.early_group_event_research_rows = counts.events;
summary.implementation.early_member_event_candidates = counts.memberEvents;
summary.implementation.early_member_event_candidates_counted = counts.counted;
summary.implementation.early_member_event_candidates_counted_before_2026 = counts.before2026;
summary.implementation.early_member_event_candidates_counted_in_2026 = counts.in2026;
summary.implementation.history_matrix_rows = counts.rows;
summary.implementation.history_matrix_checks = counts.checks;
summary.implementation.history_matrix_partial = counts.partial;
summary.implementation.history_matrix_gap = counts.gaps;
summary.implementation.history_matrix_reference_only = counts.refs;
summary.implementation.member_years_verified = counts.memberYears;
summary.implementation.member_years_meeting_assigned_topic_target = counts.atTarget;
summary.implementation.member_years_below_assigned_topic_target = counts.belowTarget;
summary.implementation.member_years_at_least_two_topics = counts.oldTwo;
summary.implementation.member_years_through_2022 = counts.through2022;
summary.implementation.member_years_through_2022_at_least_two_topics = counts.through2022Two;
summary.implementation.member_years_through_2022_below_two_topics = counts.through2022Below;
summary.implementation.research_batch_2007_regional_sources_added = h81Sources.length;
summary.implementation.research_batch_2007_regional_claims_added = h81Claims.length;
summary.implementation.research_batch_2007_regional_group_events_added = h81Events.length;
summary.implementation.research_batch_2007_regional_member_candidates_added = h81Candidates.length;
summary.implementation.research_batch_2007_regional_counted_member_topics_added = h81Counted.length;
summary.implementation.research_batch_2007_regional_date_slices_added = 4;
summary.implementation.latest_batch = 'H81: 2007 regional television schedules, Fukuoka KBC radio event and provisional local student/live report; research-only';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: validation.failed === 0 ? 'PASS' : 'FAIL', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);

console.log(JSON.stringify({ counts, tiers: tierCounts, h81: { sources: h81Sources.length, claims: h81Claims.length, events: h81Events.length, memberCandidates: h81Candidates.length, counted: h81Counted.length }, validation: summary.research_validation }, null, 2));
