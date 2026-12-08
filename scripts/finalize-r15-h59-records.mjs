import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
function replaceLine(text, prefixes, replacement, path) {
  const choices = Array.isArray(prefixes) ? prefixes : [prefixes];
  const lines = text.split(/\r?\n/);
  const index = lines.findIndex((line) => choices.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error(`Missing ${choices.join(' or ')} in ${path}`);
  lines[index] = replacement;
  return lines.join('\n');
}
function insertBefore(text, prefix, block, path) {
  const lines = text.split(/\r?\n/);
  if (lines.some((line) => line.startsWith(block.split('\n')[0]))) return text;
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing insertion point ${prefix} in ${path}`);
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
const legacy = readJson('data/research/2026-10-25-member-events/member-events.json').filter((row) => row.member_year_counted === true);
const countedAll = [...counted, ...legacy];
const years = coverage.member_years;
const before2026 = countedAll.filter((row) => Number(row.event_date?.slice(0, 4)) < 2026).length;
const current2026 = countedAll.filter((row) => row.event_date?.slice(0, 4) === '2026').length;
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
progress = replaceLine(progress, '- R15 pack現有', `- R15 pack現有${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${counted.length}筆當批成員事件有年度計數資格（累積${before2026}筆在2026年前、${current2026}筆在2026年）；12離隊候選、32錄音cast候選、${coverage.counts.source_discovered_candidate_names}來源發現姓名、83 moments、23個早期runtime遭遇。`, 'PROGRESS.md');
progress = replaceLine(progress, '- History matrix', `- History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部機制、${matrixCounts.gap}缺口、${matrixCounts.reference_study_only}參考研究，完整驗收${matrixCounts.fully_verified_contracts}）；362個已核人年中${meets}達所屬分層參考線、${below}低於所列比較線（不代表待補）；分層為${tier8}個8題、${tier5}個5題、${tier2}個至少2題。舊至少2題基準${atLeast2}；2022年底前${through2022.length}個人年中${through2022AtLeast2}達至少2題、${through2022Below2}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。`, 'PROGRESS.md');
const h59Progress = '- H59：新增6來源、6主張、5團體事件及1筆大島優子成員事件候選。カゴメ公告「野菜シスターズ」25人CM、手機serial応募及兩輪產品活動；「400萬件応募」不作獨立人數。單曲、NHK-BS2預定播出與ORICON首週52.7萬分層；大島優子2010只增加一個年度topic。CM完整姓名、地方播出／BS2接收、応募總數及得獎率未知；全部research-only。';
progress = insertBefore(progress, '- H58：', h59Progress, 'PROGRESS.md');
progress = replaceLine(progress, ['- H58可重跑資料整理：', '- H59可重跑資料整理：'], '- H59可重跑資料整理：node scripts/apply-2010-kagome-heavy-rotation-h59.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/finalize-r15-h59-records.mjs。H59的五個群體事件按CM、兩輪応募、單曲與週榜／節目公告分開；只有大島優子新增一筆共用人年topic。', 'PROGRESS.md');
progress = replaceLine(progress, ['- 研究資料驗收 **59/59 PASS**', '- 研究資料驗收 **60/60 PASS**'], `- 研究資料驗收 **${validationLine}**；核對研究資料、身份／人年鍵、分層目標、來源鏈及0.11凍結檔hash，不代表runtime玩法、browser、故事分支或舊存檔replay。`, 'PROGRESS.md');
progress = replaceLine(progress, ['- H47–H58沒有', '- H47–H59沒有'], '- H47–H59沒有改runtime、沒有跑build、遊戲流程、browser或舊存檔replay；H59來源與遭遇仍是research-only。', 'PROGRESS.md');
progress = replaceLine(progress, '下一步優先擴查', '下一步優先查2010年另一條媒體觸及路徑（例如全國民放電台時報企劃）及低曝光成員的不同來源題材；另保留LiveSpire場館票務與2010總選完整投票資格缺口，避免把一個single拆成重複topic。', 'PROGRESS.md');
writeText('PROGRESS.md', progress);

let tasks = readText('TASKS.md');
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${sources.length} sources／${claims.length} claims／${events.length} group events／${memberEvents.length} member candidates；${counted.length}筆當批pack已計數（累積${before2026}筆2026年前、${current2026}筆2026年）；12 departure、32 recording-cast、${coverage.counts.source_discovered_candidate_names} source-discovered names、83 moments、23 early runtime encounters。H58與H59均有獨立來源／主張／驗收行。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] H45《AKB48 ネ申テレビ》', '- [x] H45《AKB48 ネ申テレビ》：9來源／9主張／5團體事件／32成員候選；28項計數，4筆預告不計。H46統一菊地身份並保留分段履歷；H47新增Team A A5首日觀覽與中田ちさとTeam A日期切片；H48新增SKE48名古屋劇場史及松井珠理奈2008／2018日期切片；H49新增2009／2010選舉結果及17位具名日期切片；H50補組閣及2010隊伍公演；H51新增RESET首日具名名單並區分後來錄音cast；H52新增Team B首演局部名單和被歸因的紙飛機回憶；H53補政見放送格式；H54–H55補新聞連載及アピールコメント；H56補2010投票serial、兩類握手規則及27筆未計數東京排期；H57補開票夜影院直播與會員主場先行抽選；H58補猜拳結果／影院中繼及チャンスの順番首週口徑；H59補カゴメ25人蔬菜廣告、手機serial活動、BS2預定節目與ヘビーローテーション榜單。H59只列來源點名的大島優子一個新topic，完整CM cast、地方接收及抽獎結果未知。全部research-only。', 'TASKS.md');
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部／${matrixCounts.gap}缺口／${matrixCounts.reference_study_only}參考／${matrixCounts.fully_verified_contracts}完整）；研究validator **${validationLine}**，0.11 frozen hashes維持通過。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] 覆蓋：362', `- [x] 覆蓋：362已核人年，${meets}達所屬分層參考線、${below}低於所列比較線（不代表待補）；8／5／至少2題分層${tier8}／${tier5}／${tier2}；舊至少2題${atLeast2}。2022年底前${through2022.length}人年中${through2022AtLeast2}達至少2題、${through2022Below2}低於所列比較線（不代表待補）；完整分母unknown。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [ ] 擴查2010成員', '- [ ] 擴查2010不同成員與跨媒體話題（電台、綜藝、劇場、低曝光成員），保留逐人逐年缺口；另查LiveSpire場館票務及2010總選完整投票資格。', 'TASKS.md');
writeText('TASKS.md', tasks);

let handoff = readText('CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新pack：', `- 最新pack：${sources.length} sources／${claims.length} claims／${events.length} group-event rows／${memberEvents.length} member-event candidates；${counted.length}筆當批pack候選已計數（累積${before2026}筆成員事件為2026年前、${current2026}筆2026年）；12 departure、32 recording-cast、${coverage.counts.source_discovered_candidate_names} source-discovered names、83 moments、23 early runtime encounters。412 canonical members、362 member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, ['- H43–H58', '- H43–H59'], '- H43–H59保留官方公告、同期媒體、現場報道與玩家接觸的差別。H56–H58分開投票、握手、主場票、影院觀看及猜拳結果；H59補カゴメ蔬菜廣告與兩輪手機応募、2010-08-18 NHK-BS2節目預告及ORICON首週52.7萬。25名CM完整陣容、活動得獎結果、地方媒體接收未知；大島優子只多一個2010年度topic。全部research-only。', 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- History matrix', `- History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism} partial／${matrixCounts.gap} gap／${matrixCounts.reference_study_only} reference-only／${matrixCounts.fully_verified_contracts} full）；${meets}/362達所屬分層參考線、${below}低於參考線（非待辦）；參考線分層${tier8}（8題）、${tier5}（5題）、${tier2}（至少2題）；完整分母unknown。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新命令：', `- 最新命令：node scripts/apply-2010-kagome-heavy-rotation-h59.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/finalize-r15-h59-records.mjs；研究驗收${validationLine}。報告docs/research/akb-2010-heavy-rotation-kagome-campaign.md；五個群體時間點與一筆具名成員topic分開保存，runtime未接入。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, ['2. 續擴2010不同成員', '2. 下一題查LiveSpire舊影院場館', '2. 下一題續查LiveSpire舊影院場館'], '2. 續擴2010不同成員與跨媒體話題，優先查電台時報企劃及低曝光成員；不要用同一single或活動拆題灌數，影院地點維持來源核實缺口。', 'CODEX_HANDOFF.md');
writeText('CODEX_HANDOFF.md', handoff);

let debug = readText('DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- 最新研究pack：', `- 最新研究pack：${sources.length} sources／${claims.length} claims／${events.length} group events／${memberEvents.length} member-event candidates；${counted.length}當批候選已計數（累積${before2026}筆2026年前、${current2026}筆2026年）；412 canonical members／362 unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- History matrix', `- History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部／${matrixCounts.gap}缺口／${matrixCounts.reference_study_only}參考／${matrixCounts.fully_verified_contracts}完整），研究驗收${validationLine}；覆蓋${meets}/362達所屬分層參考線、${below}低於所列比較線（不代表待補）。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- Coverage：', `- Coverage：${meets}/362達所屬分層參考線、${below}低於所列比較線（不代表待補）；${tier8}（8題）、${tier5}（5題）、${tier2}（至少2題）。舊2題比較${atLeast2}；2022年底前${through2022.length}中${through2022AtLeast2}達至少2題、${through2022Below2}低於所列比較線（不代表待補）。完整母數unknown。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, ['- 下一步：擴查2010成員年度題材', '- 下一步查LiveSpire舊頁', '- 下一步續查LiveSpire'], '- 下一步：查2010年民放電台時報企劃等跨媒體題材，並為低曝光成員找來源各異的公開事件；不可把曝光範圍推成人人聽過。', 'DEBUG_HANDOFF.md');
writeText('DEBUG_HANDOFF.md', debug);

let inventory = readText('SOURCE_INVENTORY.md');
const inventorySummary = `此索引為R15累積來源及2005–2008早期史實。最新累積資料為${sources.length}來源／${claims.length}主張／${events.length}團體事件／${memberEvents.length}成員事件候選；其中${counted.length}筆當批事件有年度計數資格（累積2026年前${before2026}筆、2026年${current2026}筆），另有${coverage.counts.source_discovered_candidate_names}來源發現姓名候選。統一矩陣有412個canonical members、362個唯一member-years、49列cohort索引（22數字期別＋27招募／履歷標籤）；${meets}人年達所屬分層參考線、${below}低於參考線（非待辦），完整人年母數unknown。1.5期、チーム8、ドラフト各期與1–22期採相同主檔、人年、來源與覆蓋規則，不另分開存人物。232數字期別／409全路徑姓名列是探索名單，非完整官方roster。H56–H59補2010投票／握手分流、總選開票夜影院、猜拳賽果、カゴメ跨媒體廣告応募及ヘビーローテーション發售／節目／榜單口徑；未核地方接收與完整CM cast。矩陣${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部／${matrixCounts.gap}缺口／${matrixCounts.reference_study_only}參考研究／${matrixCounts.fully_verified_contracts}完整）；H59研究驗收${validationLine}，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = replaceLine(inventory, '此索引為R15累積來源及2005–2008早期史實。', inventorySummary, 'SOURCE_INVENTORY.md');
inventory = inventory.replace('現有410 canonical IDs、355 unique member-years、232 numbered exploratory rows／409 rows across all paths；全體名冊及年度分母unknown。', '現有412 canonical IDs、362 unique member-years、232 numbered exploratory rows／409 rows across all paths；全體名冊及年度分母unknown。');
inventory = inventory.replace('126人年達所屬分層參考線／229不足；參考線分層列67個8題、136個5題、152個至少2題；舊2題比較基準225。', `${meets}人年達所屬分層參考線／${below}低於參考線（非待辦）；參考線分層列${tier8}個8題、${tier5}個5題、${tier2}個至少2題；舊2題比較基準${atLeast2}。`);
const h59Heading = '### 2010年「野菜シスターズ」廣告、応募活動與「ヘビーローテーション」（H59；S417–S422）';
const h59Section = `${h59Heading}\n\n- [カゴメ官方4月27日公告](https://www.kagome.co.jp/company/news/2010/000081.html)預告5月10日起以25名AKB48成員扮演25種蔬菜的廣告；公告沒有逐一列出姓名，亦不等於各區實播證明。\n- [カゴメ5月7日公告](https://www.kagome.co.jp/company/news/2010/000083.html)列5月11日至7月31日第一輪指定商品serial手機応募、2,000份聲音吊飾抽選、25款隨機待機圖。9月14日[第二輪公告](https://www.kagome.co.jp/company/news/2010/000175/)列10月1日至12月31日、2,500本個人化寫真集及手機隨機待機Flash；「400萬件応募」是応募件數，不是獨立人數。\n- [KING RECORDS商品目錄](https://store.kingrecords.co.jp/shop/g/gKIZM-57/)列Type-A 2010-08-18發售與內容，但現行頁原始上架日未知；[AKB官方同日公告](https://www.akb48.co.jp/news/detailpage/5429)預告NHK-BS2 20:00–21:29節目及單曲初披露，未證明完成播出或玩家可收訊。\n- [ORICON 2010-08-24報道](https://www.oricon.co.jp/news/79340/)列首週52.7萬、週榜首位及大島優子首次Center。只增加她一個年度topic；保留ORICON首週口徑。詳見[H59研究稿](docs/research/akb-2010-heavy-rotation-kagome-campaign.md)。全部research-only，runtime未接入。\n\n`;
inventory = insertBefore(inventory, '### 2010年第1回選拔猜拳大會', h59Section, 'SOURCE_INVENTORY.md');
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({ sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, countedInCurrentPack: counted.length, accumulatedBefore2026: before2026, accumulated2026: current2026, memberYears: years.length, matrix: matrixCounts, researchValidation: validationLine, synchronized: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md'] }, null, 2));
