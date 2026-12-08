import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));

function replaceLine(text, prefix, replacement, path) {
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing line starting ${prefix} in ${path}`);
  lines[index] = replacement;
  return lines.join('\n');
}

function insertBefore(text, prefix, block) {
  const lines = text.split(/\r?\n/);
  if (lines.some((line) => line.startsWith(block.split('\n')[0]))) return text;
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing insertion point ${prefix}`);
  lines.splice(index, 0, ...block.split('\n'));
  return lines.join('\n');
}

const base = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${base}/sources.json`);
const claims = readJson(`${base}/claims.json`);
const events = readJson(`${base}/events.json`);
const memberEvents = readJson(`${base}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const countedLegacy = readJson('data/research/2026-10-25-member-events/member-events.json').filter((row) => row.member_year_counted === true);
const countedAll = [...counted, ...countedLegacy];
const before2026 = countedAll.filter((row) => Number(row.event_date?.slice(0, 4)) < 2026).length;
const current2026 = countedAll.filter((row) => row.event_date?.slice(0, 4) === '2026').length;
const years = coverage.member_years;
const meets = coverage.counts.member_years_meeting_assigned_topic_target;
const below = coverage.counts.member_years_below_assigned_topic_target;
const tier2 = years.filter((row) => row.required_topic_count === 2).length;
const tier5 = years.filter((row) => row.required_topic_count === 5).length;
const tier8 = years.filter((row) => row.required_topic_count === 8).length;
const atLeast2 = years.filter((row) => row.counted_topic_count >= 2).length;
const through2022 = years.filter((row) => row.year <= 2022);
const through2022AtLeast2 = through2022.filter((row) => row.counted_topic_count >= 2).length;
const through2022Below2 = through2022.length - through2022AtLeast2;
const validationLine = validation.checks?.length === validation.passed && validation.failed === 0
  ? `${validation.passed}/${validation.checks.length} PASS`
  : `${validation.passed}/${validation.checks?.length ?? 0} PASS, ${validation.failed ?? 'unknown'} FAIL`;
const matrixCounts = matrix.counts;

let progress = readText('PROGRESS.md');
progress = replaceLine(progress, '- R15 pack現有', `- R15 pack現有${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${counted.length}筆當批成員事件有年度計數資格（累積${before2026}筆在2026年前、${current2026}筆在2026年）；12離隊候選、32錄音cast候選、${coverage.counts.source_discovered_candidate_names}來源發現姓名、83 moments、23個早期runtime遭遇。` , 'PROGRESS.md');
progress = insertBefore(progress, '- H61：', '- H62：新增3來源、4主張、3團體事件及4筆成員事件候選；日刊スポーツ記錄高橋みなみ在2010彩排回望2007初登場，MANTAN分別預告與報道當晚130人舞台。前田敦子、大島優子、板野友美角色企劃只留預告、不計實際出場；130人完整名單／分組未知。高橋新增一個共用年度topic，所有內容research-only。');
progress = replaceLine(progress, '- History matrix', `- History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部機制、${matrixCounts.gap}缺口、${matrixCounts.reference_study_only}參考研究，完整驗收${matrixCounts.fully_verified_contracts}）；${years.length}個已核人年中${meets}達所屬分層參考線、${below}低於所列比較線（不代表待補）；分層為${tier8}個8題、${tier5}個5題、${tier2}個至少2題。舊至少2題基準${atLeast2}；2022年底前${through2022.length}個人年中${through2022AtLeast2}達至少2題、${through2022Below2}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。`, 'PROGRESS.md');
progress = replaceLine(progress, '- H61可重跑資料整理：', '- H62可重跑資料整理：node scripts/apply-2010-kohaku-h62.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/finalize-r15-h62-records.mjs。H62分開彩排、節目前預告及直播後報道；高橋みなみ只加一題，三位角色企劃名單保持預告狀態。', 'PROGRESS.md');
progress = replaceLine(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationLine}**；核對研究資料、身份／人年鍵、分層目標、來源鏈及0.11凍結檔hash，不代表runtime玩法、browser、故事分支或舊存檔replay。`, 'PROGRESS.md');
progress = replaceLine(progress, '- H47–H61沒有', '- H47–H62沒有改runtime、沒有跑build、遊戲流程、browser或舊存檔replay；H61及H62來源與遭遇仍是research-only。', 'PROGRESS.md');
progress = replaceLine(progress, '下一步續查2010年其他跨媒體及低曝光成員題材', '下一步查2010年的組合分隊／跨媒體題材（例如French Kiss）及較少曝光成員；每筆按來源日期確認後再入庫，scheduled與已發生事件分開。', 'PROGRESS.md');
writeText('PROGRESS.md', progress);

let readme = readText('README.md');
readme = replaceLine(readme, '研究資料更新至2026-10-26', `研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${sources.length}來源、${claims.length}主張、${events.length}團體事件及${memberEvents.length}成員事件候選，其中${counted.length}筆符合年度題材計數規則（2026年前${before2026}筆、2026年${current2026}筆）。共用矩陣有412個唯一canonical成員、${years.length}個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列均是探索資料，不是完整名冊。已核人年中${meets}達所屬分層參考線、${below}低於所列比較線（不代表待補）；8／5／至少2題層分別有${tier8}／${tier5}／${tier2}人年；舊至少2題基準${atLeast2}，完整母數unknown，不當完成率。H60補101家民放電台時報預告與bayfm特番排程；H61補Seventeen讀者活動，8月18日為最佳支持日期但保留MANTAN的17日異文，応募規則及個人中選率未知；H62補第61回紅白130人舞台和高橋みなみ公開回憶，三位預告名單不當成已完成個人出場。全部新增資料research-only，runtime仍36名成員，沒有接入新內容。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H60電台企劃研究](docs/research/akb-2010-heavy-rotation-radio-campaign.md)、[H61 Seventeen活動研究](docs/research/akb-2010-seventeen-summer-festival.md)、[H62紅白研究](docs/research/akb-2010-kohaku-130-person-stage.md)、[2007年末訪談研究](docs/research/akb-2007-year-end-interview.md)、[2006早期單曲與劇場報告](docs/research/akb-2006-first-singles-theater-and-members.md)、[2005–2008早期年表](docs/research/akb-2005-2008-timeline.md)、[Team K 4th Stage研究](docs/research/akb-2008-team-k-fourth-stage-opening.md)、[2025研究報告](docs/research/akb-2025-cross-border-anniversary-and-new-generations.md)及[2026研究報告](docs/research/akb-2026-spring-single-audition-and-new-generation.md])`, 'README.md');
readme = readme.replace('R15研究驗收器62/62 PASS', `R15研究驗收器${validationLine}`);
writeText('README.md', readme);

let tasks = readText('TASKS.md');
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${sources.length} sources／${claims.length} claims／${events.length} group events／${memberEvents.length} member candidates；${counted.length}筆當批pack已計數（累積${before2026}筆2026年前、${current2026}筆2026年）；12 departure、32 recording-cast、${coverage.counts.source_discovered_candidate_names} source-discovered names、83 moments、23 early runtime encounters。H59至H62均有獨立來源／主張／驗收行。`, 'TASKS.md');
tasks = tasks.replace('H61補Seventeen讀者招待活動、國技館Live及歌名後見報道；16位官方列名AKB成員共用一個年度topic。官方與三篇同期報道支持8月18日，MANTAN保留17日異文；Livedoor報告1,500組／3,000名及応募超25,000通，但資格、計數口徑及中選率未知。全部research-only。', 'H61補Seventeen讀者招待活動、國技館Live及歌名後見報道；16位官方列名AKB成員共用一個年度topic。官方與三篇同期報道支持8月18日，MANTAN保留17日異文；Livedoor報告1,500組／3,000名及応募超25,000通，但資格、計數口徑及中選率未知。H62補第61回紅白130人舞台、SKE48／NMB48友情出演及高橋みなみ回望2007初登場；三位角色企劃預告成員不計已出演，完整名單與分組人數未知。全部research-only。');
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部／${matrixCounts.gap}缺口／${matrixCounts.reference_study_only}參考／${matrixCounts.fully_verified_contracts}完整）；研究validator **${validationLine}**，0.11 frozen hashes維持通過。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [ ] 續查2010年另一個獨立媒體', '- [ ] 續查2010年的組合分隊／跨媒體題材（例如French Kiss）及低曝光成員，沿用來源、知情日期、地域條件與共享年度topic去重。', 'TASKS.md');
writeText('TASKS.md', tasks);

let handoff = readText('CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新pack：', `- 最新pack：${sources.length} sources／${claims.length} claims／${events.length} group-event rows／${memberEvents.length} member-event candidates；${counted.length}筆當批pack候選已計數（累積${before2026}筆2026年前、${current2026}筆2026年）；12 departure、32 recording-cast、9 source-discovered names、83 moments、23 early runtime encounters。412 canonical members、${years.length} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- H43–H61保留', '- H43–H62保留官方公告、同期媒體、現場報道與玩家接觸的差別。H56–H58分開投票、握手、主場票、影院觀看及猜拳結果；H59補カゴメ廣告応募與榜單口徑；H60補電台時報／bayfm；H61補Seventeen讀者活動並把8月18日列最佳支持日、保留MANTAN的17日異文；H62補紅白130人舞台、三位預告名單與高橋みなみ公開回憶。全部research-only。', 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- History matrix', `- History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism} partial／${matrixCounts.gap} gap／${matrixCounts.reference_study_only} reference-only／${matrixCounts.fully_verified_contracts} full）；${meets}/${years.length}達所屬分層參考線、${below}低於參考線（非待辦）；參考線分層${tier8}（8題）、${tier5}（5題）、${tier2}（至少2題）；完整分母unknown。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新命令：', `- 最新命令：node scripts/apply-2010-kohaku-h62.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/finalize-r15-h62-records.mjs；研究驗收${validationLine}。H62報告docs/research/akb-2010-kohaku-130-person-stage.md；一筆高橋みなみ主題計數、三筆角色企劃預告不計；完整130人名單未知。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '2. 續查2010年其他媒體及低曝光成員題材', '2. 續查2010年不同跨媒體題材與低曝光成員，例如French Kiss組合企劃；不要重複計數同一事件中的多段資料。', 'CODEX_HANDOFF.md');
writeText('CODEX_HANDOFF.md', handoff);

let debug = readText('DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- 最新研究pack：', `- 最新研究pack：${sources.length} sources／${claims.length} claims／${events.length} group events／${memberEvents.length} member-event candidates；${counted.length}當批候選已計數（累積${before2026}筆2026年前、${current2026}筆2026年）；412 canonical members／${years.length} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- History matrix', `- History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部／${matrixCounts.gap}缺口／${matrixCounts.reference_study_only}參考／${matrixCounts.fully_verified_contracts}完整），研究驗收${validationLine}；覆蓋${meets}/${years.length}達所屬分層參考線、${below}低於所列比較線（不代表待補）。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- 下一步：Seventeen応募', '- 下一步：研究2010年另一條跨媒體或分隊企劃（候選French Kiss），並補低曝光成員。H61以8月18日為最佳支持日期但保留MANTAN異文；H62角色企劃名單仍是scheduled-only。', 'DEBUG_HANDOFF.md');
writeText('DEBUG_HANDOFF.md', debug);

let inventory = readText('SOURCE_INVENTORY.md');
const inventorySummary = `此索引為R15累積來源及2005–2008早期史實。最新累積資料為${sources.length}來源／${claims.length}主張／${events.length}團體事件／${memberEvents.length}成員事件候選；其中${counted.length}筆當批事件有年度計數資格（累積2026年前${before2026}筆、2026年${current2026}筆），另有${coverage.counts.source_discovered_candidate_names}來源發現姓名候選。統一矩陣有412個canonical members、${years.length}個唯一member-years、49列cohort索引（22數字期別＋27招募／履歷標籤）；${meets}人年達所屬分層參考線、${below}低於參考線（非待辦），完整人年母數unknown。1.5期、チーム8、ドラフト各期與1–22期採相同主檔、人年、來源與覆蓋規則，不另分開存人物。232數字期別／409全路徑姓名列是探索名單，非完整官方roster。H56–H62補2010選舉／握手、猜拳、廣告応募、媒體預告與年末紅白；讀者応募規則、紅白完整人數拆分、各地接收及逐人出席未知。矩陣${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部／${matrixCounts.gap}缺口／${matrixCounts.reference_study_only}參考研究／${matrixCounts.fully_verified_contracts}完整）；R15研究驗收${validationLine}，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = replaceLine(inventory, '此索引為R15累積來源及2005–2008早期史實。', inventorySummary, 'SOURCE_INVENTORY.md');
inventory = insertBefore(inventory, '### 2010年「Seventeen 夏の学園祭」讀者招待、AKB48國技館Live與後續節目預告（H61；', `### 2010年第61回NHK紅白：130人舞台與高橋みなみ回望初登場（H62；S432–S434）

- [日刊スポーツ 2010-12-30彩排報道](https://www.nikkansports.com/entertainment/news/p-et-tp0-20101230-719281.html)稱前一日於NHKホール彩排，預告130人、SKE48／NMB48友情出演和三曲串燒；同文轉述高橋みなみ回望2007初登場的公開說法，包括她對共享名額及約1分半演唱時間的感受。時長與心情按媒體轉述歸因本人，不當作NHK逐秒紀錄。
- [MANTAN 2010-12-31 17:37本番前預覽](https://mantan-web.jp/article/20101231dog00m200047000c.html)列節目預定19:30開始、AKB48前半場及130人舞台，也預告前田敦子、大島優子、板野友美的角色企劃段落；預告名單不等於實際逐人出場。
- [MANTAN 2010-12-31 23:55會後報道](https://mantan-web.jp/article/20101231dog00m200062000c.html)稱當晚直播完成，報告130人「紅白2010 AKB48神曲SP」、三曲及「AKB RED V」人文字。完整130人名單、AKB48／SKE48／NMB48分拆及各地／海外收訊未知。
- 高橋みなみ新增一筆已計數年度topic；前田敦子、大島優子、板野友美只存scheduled角色企劃候選、不計出場。全部research-only，玩家年末看電視／工作錯過／事後讀報等路徑未接runtime。詳見[H62研究稿](docs/research/akb-2010-kohaku-130-person-stage.md)。

`);
inventory = inventory.replace('H61研究驗收62/62 PASS', `R15研究驗收${validationLine}`);
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({ sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, countedInCurrentPack: counted.length, accumulatedBefore2026: before2026, accumulated2026: current2026, memberYears: years.length, matrix: matrixCounts, researchValidation: validationLine, synchronized: ['README.md','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md'] }, null, 2));
