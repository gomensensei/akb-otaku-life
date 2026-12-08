import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${pack}/sources.json`);
const claims = readJson(`${pack}/claims.json`);
const events = readJson(`${pack}/events.json`);
const memberEvents = readJson(`${pack}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const summary = readJson('output/r15-summary.json');
const validation = readJson('output/r15/research-validation.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const priorYears = coverage.member_years.filter((row) => row.year <= 2022);
const tiers = Object.fromEntries([8, 5, 2].map((tier) => [tier, coverage.member_years.filter((row) => row.required_topic_count === tier).length]));
const c = {
  sources: sources.length, claims: claims.length, events: events.length, members: memberEvents.length,
  counted: counted.length, before2026: counted.filter((row) => Number(row.event_date.slice(0, 4)) < 2026).length,
  in2026: counted.filter((row) => Number(row.event_date.slice(0, 4)) === 2026).length,
  years: coverage.counts.known_verified_member_year_records, at: coverage.counts.member_years_meeting_assigned_topic_target,
  below: coverage.counts.member_years_below_assigned_topic_target, oldTwo: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  rows: matrix.counts.rows, checks: matrix.counts.checks, partial: matrix.counts.partial_mechanism,
  gaps: matrix.counts.gap, refs: matrix.counts.reference_study_only, full: matrix.counts.fully_verified_contracts,
  prior: priorYears.length, priorTwo: priorYears.filter((row) => row.counted_topic_count >= 2).length,
  priorBelow: priorYears.filter((row) => row.counted_topic_count < 2).length,
};

function setLine(path, prefix, value) {
  const lines = readText(path).split(/\r?\n/);
  const i = lines.findIndex((line) => line.startsWith(prefix));
  if (i < 0) throw new Error(`${path}: missing ${prefix}`);
  if (lines[i] !== value) { lines[i] = value; writeText(path, `${lines.join('\n').replace(/\n*$/, '')}\n`); }
}
function insertAfterPrefix(path, marker, addedPrefix, addition) {
  const text = readText(path);
  if (text.split(/\r?\n/).some((line) => line.startsWith(addedPrefix))) return;
  const lines = text.split(/\r?\n/);
  const i = lines.findIndex((line) => line.startsWith(marker));
  if (i < 0) throw new Error(`${path}: missing insertion marker ${marker}`);
  lines.splice(i + 1, 0, addition);
  writeText(path, `${lines.join('\n').replace(/\n*$/, '')}\n`);
}

const h82Progress = '- H82：沿用既有Sony Music官方來源S315，新增1主張、1團體排程事件及0成員候選。2006年10月媒體頁列《AKB48物語～今を生きる少女たち。36色の夢に向かって～》九個地方台時段；25:xx／26:xx照原頁保留，原頁更新日及播出完成未知，不增成員人年。由H81的2007地方媒體追查到2006更早時段，仍是research-only，見[H82研究稿](docs/research/akb-2006-regional-tv-program-schedule.md)。';
const h82Task = '- [x] H82：重用S315新增1 claim／1 group-event row／0 member candidates；2006年10月Sony媒體頁列九個地方台排程，不推實際播出、訊號接收、玩家收看、全國覆蓋或成員名單。保留25:xx／26:xx原時刻與原頁更新日期未知；無成員topic、人年或runtime改動，詳見[H82研究稿](docs/research/akb-2006-regional-tv-program-schedule.md)。';
const h82Handoff = '- H82 2006 regional TV schedule backfill: reused existing official source S315 and added one claim plus one group-event row; zero member candidates or member-year changes. Sony Music’s media page lists nine regional slots for the October 2006 special 「AKB48物語～今を生きる少女たち。36色の夢に向かって～」. Keep 25:xx/26:xx as printed and the original page/update date, actual airings, signal reception and player viewing unknown. This is schedule evidence only and research-only; see docs/research/akb-2006-regional-tv-program-schedule.md.';
const p = `- R15 pack現有${c.sources}來源、${c.claims}主張、${c.events}團體事件、${c.members}成員事件候選；${c.counted}筆成員事件有年度計數資格（累積${c.before2026}筆在2026年前、${c.in2026}筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。`;
const y = `- 共用矩陣有412個canonical成員、414個身份／候選記錄、${c.years}個已核人年、49列cohort索引（1–22期22列＋特殊招募／履歷27列，包括1.5期、Team 8及三輪選秀）。232個數字期別姓名列／409個所有路徑姓名列是探索資料，非完整名冊；runtime仍只有既有36名17–22期成員。`;
const m = `- History matrix ${c.rows}列（${c.partial}局部機制、${c.gaps}缺口、${c.refs}參考研究；計數欄${c.checks}項、不含H19參考列，完整驗收${c.full}）；${c.years}個已核人年中${c.at}達所屬分層參考線、${c.below}低於所列比較線（不代表待補）；分層為${tiers[8]}個8題、${tiers[5]}個5題、${tiers[2]}個至少2題。舊至少2題基準${c.oldTwo}；2022年底前${c.prior}個人年中${c.priorTwo}達至少2題、${c.priorBelow}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。研究validator ${validation.passed}/${validation.passed + validation.failed} PASS。`;
setLine('PROGRESS.md', '- R15 pack現有', p);
setLine('PROGRESS.md', '- 共用矩陣有', y);
setLine('PROGRESS.md', '- History matrix', m);
insertAfterPrefix('PROGRESS.md', '- H81：', '- H82：', h82Progress);
setLine('PROGRESS.md', '- H69–H', '- H69–H82可重跑資料整理：');
setLine('PROGRESS.md', '- H47–H', '- H47–H82沒有改runtime');
setLine('PROGRESS.md', '- 研究資料驗收', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**`);
const next = '繼續研究2006–2007年地方媒體與成員公開活動的同期來源；追查Sony媒體頁實際播出、刊載時間與地域接收證據，並補未達5／8題目標的成員年度。可由後期事件反查早期脈絡，但scheduled、aired、knowledge date及player access繼續分開；研究仍未接runtime。';
{
  const lines = readText('PROGRESS.md').split(/\r?\n/);
  const i = lines.findIndex((line) => line === '### 下一步');
  if (i < 0) throw new Error('PROGRESS.md: missing next-step heading');
  let j = i + 1; while (j < lines.length && !lines[j].trim()) j += 1;
  lines[j] = next; writeText('PROGRESS.md', `${lines.join('\n').replace(/\n*$/, '')}\n`);
}

setLine('TASKS.md', '- [x] 最新總數', `- [x] 最新總數${c.sources} sources／${c.claims} claims／${c.events} group events／${c.members} member candidates；${c.counted}筆候選有年度計數資格（累積${c.before2026}筆2026年前、${c.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H82均有獨立來源／主張／驗收行。`);
insertAfterPrefix('TASKS.md', '- [x] H81：', '- [x] H82：', h82Task);
setLine('TASKS.md', '- [x] History matrix', `- [x] History matrix ${c.rows}列（${c.partial}局部／${c.gaps}缺口／${c.refs}參考／${c.full}完整；計數欄${c.checks}）；研究validator **${validation.passed}/${validation.passed + validation.failed} PASS**，0.11 frozen hashes維持通過。`);
setLine('TASKS.md', '- [x] 覆蓋：', `- [x] 覆蓋：${c.years}已核人年，${c.at}達所屬分層參考線、${c.below}低於所列比較線（不代表待補）；8／5／至少2題分層${tiers[8]}／${tiers[5]}／${tiers[2]}；舊至少2題比較${c.oldTwo}。H78補渡辺麻友、平嶋夏海2007 topic；H79對齊19名公告現役成員；H80記錄ひまわり組首演；H81新增四位福岡廣播嘉賓topic；H82只增2006地方節目排程，不改成員題材。完整分母unknown。2022年底前${c.prior}人年中${c.priorTwo}達至少2題、${c.priorBelow}低於所列比較線（不代表待補）。`);
const taskLines = readText('TASKS.md').split(/\r?\n/);
const qi = taskLines.findIndex((line) => line.startsWith('- [ ] 續查2007地域媒體'));
if (qi >= 0) taskLines[qi] = '- [ ] 續查2006–2007同期地方媒體及成員公開活動；核實H81兩篇福岡報告原頁與活動細節，查Sony排程實際播出／當年公布時間／地方收訊，補足1–7期及歷代優先成員人年。玩家故事仍須保留略過、錯過與未知接觸，不把研究排程當runtime觸發。';
writeText('TASKS.md', `${taskLines.join('\n').replace(/\n*$/, '')}\n`);

const intro = `此索引為R15累積來源及早期AKB48史實研究。最新累積資料為${c.sources}來源／${c.claims}主張／${c.events}團體事件／${c.members}成員事件候選，其中${c.counted}筆有年度計數資格（2026年前${c.before2026}筆、2026年${c.in2026}筆）。統一矩陣有412個canonical members、414個身份／候選記錄、${c.years}個已核member-years、49列cohort索引；${c.at}人年達所屬分層參考線、${c.below}低於參考線（非待辦），完整分母unknown。探索姓名不是完整roster。H56–H82涵蓋投票／握手、節目與歌曲、劇場工作限制、2006–2009紅白、海外活動與地方媒體接觸、ひまわり組、RIVER及首屆總選舉；玩家接觸、票務及會員條件逐案核實。矩陣${c.rows}列（${c.partial}局部／${c.gaps}缺口／${c.refs}參考研究／${c.full}完整；計數欄${c.checks}、不含H19）；R15研究驗收${validation.passed}/${validation.passed + validation.failed} PASS，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
setLine('SOURCE_INVENTORY.md', '此索引為R15', intro);

const readme = readText('README.md');
const start = readme.indexOf('### 最新研究索引（R15）');
const end = readme.indexOf('共用矩陣執行規則：', start);
if (start < 0 || end < 0) throw new Error('README.md: index boundary missing');
const index = `### 最新研究索引（R15）\n\n研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${c.sources}來源、${c.claims}主張、${c.events}團體事件及${c.members}成員事件候選，其中${c.counted}筆有年度題材計數資格（2026年前${c.before2026}筆、2026年${c.in2026}筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、${c.years}個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。${c.at}/${c.years}人年達所屬分層參考線、${c.below}低於參考線（非待辦）；8／5／至少2題層分別有${tiers[8]}／${tiers[5]}／${tiers[2]}人年；舊至少2題基準${c.oldTwo}，完整母數unknown，不報完成率。H70–H82回補2005–2009劇場、紅白、海外活動、地方電視與廣播、ひまわり組、《RIVER》及首屆總選舉研究；H82將2006九地區排程保留為未核實播出狀態。以上研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H80ひまわり組研究](docs/research/akb-2007-himawarigumi-opening.md)、[H81福岡入口研究](docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md)、[H82 2006地方電視排程研究](docs/research/akb-2006-regional-tv-program-schedule.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。\n\n`;
writeText('README.md', `${readme.slice(0, start)}${index}${readme.slice(end)}`);

setLine('CODEX_HANDOFF.md', '- 最新pack：', `- 最新pack：${c.sources} sources／${c.claims} claims／${c.events} group-event rows／${c.members} member-event candidates；${c.counted}筆有年度計數資格（累積${c.before2026}筆2026年前、${c.in2026}筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、${c.years} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`);
setLine('CODEX_HANDOFF.md', '- H43–H', '- H43–H82保留官方公告、同期媒體、現場報道與玩家接觸差別；H70–H73回補早期劇場／紅白，H74–H78補榜單、海外活動及選舉接觸，H79–H80補2007成員公告與ひまわり組首演，H81補2007福岡地方媒體，H82回補2006九地方台排程。所有新增遭遇research-only。');
insertAfterPrefix('CODEX_HANDOFF.md', '- H81 2007 regional broadcast', '- H82 2006 regional TV schedule', h82Handoff);
setLine('CODEX_HANDOFF.md', '- Coverage：', `- Coverage：${c.rows}列（${c.partial} partial／${c.gaps} gap／${c.refs} reference-only／${c.full} full；計數欄${c.checks}）；${c.at}/${c.years}達所屬分層參考線、${c.below}低於參考線（非待辦）；參考線分層${tiers[8]}（8題）、${tiers[5]}（5題）、${tiers[2]}（至少2題）；舊兩題比較${c.oldTwo}；2022年底前${c.prior}個人年中${c.priorTwo}達至少兩題、${c.priorBelow}低於參考線（非待辦）；完整分母unknown。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS。`);
setLine('CODEX_HANDOFF.md', '- History matrix', `- History matrix ${c.rows}列（${c.partial}局部／${c.gaps}缺口／${c.refs}參考／${c.full}完整；計數欄${c.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；覆蓋${c.at}/${c.years}達所屬分層參考線、${c.below}低於所列比較線（不代表待補）。`);
setLine('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：H82由`node scripts/apply-akb-2006-regional-tv-h82.mjs`接入，重建矩陣並同步文件後，執行`node scripts/validate-r15-research.mjs`，83/83 PASS。H82重用Sony媒體頁S315，只新增一筆2006排程主張及團體事件；沒有member topic或runtime變更。');

setLine('DEBUG_HANDOFF.md', '- 最新研究pack：', `- 最新研究pack：${c.sources} sources／${c.claims} claims／${c.events} group events／${c.members} member-event candidates；${c.counted}候選有年度計數資格（累積${c.before2026}筆2026年前、${c.in2026}筆2026年）；412 canonical members／414 identity-candidate records／${c.years} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`);
insertAfterPrefix('DEBUG_HANDOFF.md', '- H81 2007 regional broadcast', '- H82 2006 regional TV schedule', h82Handoff);
setLine('DEBUG_HANDOFF.md', '- Coverage：', `- Coverage：${c.at}/${c.years}達所屬分層參考線、${c.below}低於所列比較線（不代表待補）；${tiers[8]}（8題）、${tiers[5]}（5題）、${tiers[2]}（至少2題）。舊2題比較${c.oldTwo}；2022年底前${c.prior}中${c.priorTwo}達至少2題、${c.priorBelow}低於所列比較線（不代表待補）。完整母數unknown.`);
setLine('DEBUG_HANDOFF.md', '- History matrix', `- History matrix ${c.rows}列（${c.partial}局部／${c.gaps}缺口／${c.refs}參考／${c.full}完整；計數欄${c.checks}），研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；覆蓋${c.at}/${c.years}達所屬分層參考線、${c.below}低於所列比較線（不代表待補）。`);
setLine('DEBUG_HANDOFF.md', '- 下一步：', '- 下一步：先補2006–2007地方媒體排程的實際播出、原始刊載時間和地域接收證據，再擴充低曝光成員年度公開題材；H81兩篇福岡報告重查均回傳403，保留索引待查及時刻異文。研究內容均未接runtime。');

summary.implementation.source_count = c.sources;
summary.implementation.claim_count = c.claims;
summary.implementation.early_group_event_research_rows = c.events;
summary.implementation.early_member_event_candidates = c.members;
summary.implementation.early_member_event_candidates_counted = c.counted;
summary.implementation.early_member_event_candidates_counted_before_2026 = c.before2026;
summary.implementation.early_member_event_candidates_counted_in_2026 = c.in2026;
summary.implementation.history_matrix_rows = c.rows;
summary.implementation.history_matrix_checks = c.checks;
summary.implementation.history_matrix_partial = c.partial;
summary.implementation.history_matrix_gap = c.gaps;
summary.implementation.history_matrix_reference_only = c.refs;
summary.implementation.member_years_verified = c.years;
summary.implementation.member_years_meeting_assigned_topic_target = c.at;
summary.implementation.member_years_below_assigned_topic_target = c.below;
summary.implementation.member_years_at_least_two_topics = c.oldTwo;
summary.implementation.member_years_through_2022 = c.prior;
summary.implementation.member_years_through_2022_at_least_two_topics = c.priorTwo;
summary.implementation.member_years_through_2022_below_two_topics = c.priorBelow;
summary.implementation.research_batch_2006_regional_tv_existing_sources_reused = 1;
summary.implementation.research_batch_2006_regional_tv_claims_added = 1;
summary.implementation.research_batch_2006_regional_tv_group_events_added = 1;
summary.implementation.research_batch_2006_regional_tv_member_candidates_added = 0;
summary.implementation.latest_batch = 'H82: 2006 regional TV schedule backfill from the official Sony Music media page; schedule-only, research-only';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: validation.failed === 0 ? 'PASS' : 'FAIL', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);

console.log(JSON.stringify({ counts: c, h82: { claims: 1, groupEvents: 1, memberCandidates: 0 }, validation: summary.research_validation }, null, 2));
