import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));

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
progress = replaceLine(progress, '- History matrix', `- History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部機制、${matrixCounts.gap}缺口、${matrixCounts.reference_study_only}參考研究，完整驗收${matrixCounts.fully_verified_contracts}）；${years.length}個已核人年中${meets}達所屬分層參考線、${below}低於所列比較線（不代表待補）；分層為${tier8}個8題、${tier5}個5題、${tier2}個至少2題。舊至少2題基準${atLeast2}；2022年底前${through2022.length}個人年中${through2022AtLeast2}達至少2題、${through2022Below2}低於所列比較線（不代表待補）。這些是來源覆蓋，不是完成率或彈窗配額。`, 'PROGRESS.md');
const h61Progress = '- H61：新增5來源、5主張、2團體事件及16筆AKB官方Seventeen活動嘉賓名單候選。官方預告、WEBザテレビジョン、Livedoor及ORICON支持2010-08-18；MANTAN寫17日，保留衝突但以18日作最佳支持時間軸日期。Livedoor報道1,500組／3,000名及応募超過25,000通；資格、応募方式、獨立申請人分母及中選率未知。約5,500／ORICON的5,575是Miss Seventeen模特兒甄選數，不是活動応募。16人共用一個年度topic，不證明逐人到場；8月29日BS-TBS只有排播預告。全部research-only。';
progress = insertBefore(progress, '- H60：', h61Progress, 'PROGRESS.md');
progress = replaceLine(progress, ['- H61可重跑資料整理：', '- H60可重跑資料整理：', '- H59可重跑資料整理：'], '- H61可重跑資料整理：node scripts/apply-2010-seventeen-festival-h61.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/finalize-r15-h61-records.mjs。H61保留官方預定名單、兩篇會後報道及17／18日矛盾；16位只共用一個年度topic，個人出演、讀者入場規則與電視實播未知。', 'PROGRESS.md');
progress = replaceLine(progress, ['- 研究資料驗收 **62/62 PASS**', '- 研究資料驗收 **61/61 PASS**', '- 研究資料驗收 **60/60 PASS**'], `- 研究資料驗收 **${validationLine}**；核對研究資料、身份／人年鍵、分層目標、來源鏈及0.11凍結檔hash，不代表runtime玩法、browser、故事分支或舊存檔replay。`, 'PROGRESS.md');
progress = replaceLine(progress, ['- H47–H61沒有', '- H47–H60沒有', '- H47–H59沒有'], '- H47–H61沒有改runtime、沒有跑build、遊戲流程、browser或舊存檔replay；H61來源與遭遇仍是research-only。', 'PROGRESS.md');
progress = replaceLine(progress, ['下一步續查2010年其他跨媒體及低曝光成員題材', '下一步優先研究2010年不同媒體／現場觸及路徑', '下一步優先查2010年另一條媒體觸及路徑'], '下一步續查2010年其他跨媒體及低曝光成員題材；另找Seventeen活動原始応募公告或主辦方紀錄，補資格與計數口徑；若無可靠資料，就把缺口保留，不編造玩家抽選規則。', 'PROGRESS.md');
writeText('PROGRESS.md', progress);

let tasks = readText('TASKS.md');
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${sources.length} sources／${claims.length} claims／${events.length} group events／${memberEvents.length} member candidates；${counted.length}筆當批pack已計數（累積${before2026}筆2026年前、${current2026}筆2026年）；12 departure、32 recording-cast、${coverage.counts.source_discovered_candidate_names} source-discovered names、83 moments、23 early runtime encounters。H59至H61均有獨立來源／主張／驗收行。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] H45《AKB48 ネ申テレビ》', '- [x] H45《AKB48 ネ申テレビ》：9來源／9主張／5團體事件／32成員候選；28項計數，4筆預告不計。H46統一菊地身份並保留分段履歷；H47新增Team A A5首日觀覽與中田ちさとTeam A日期切片；H48新增SKE48名古屋劇場史及松井珠理奈2008／2018日期切片；H49新增2009／2010選舉結果及17位具名日期切片；H50補組閣及2010隊伍公演；H51新增RESET首日具名名單並區分後來錄音cast；H52新增Team B首演局部名單和被歸因的紙飛機回憶；H53補政見放送格式；H54–H55補新聞連載及アピールコメント；H56補2010投票serial、兩類握手規則及27筆未計數東京排期；H57補開票夜影院直播與會員主場先行抽選；H58補猜拳結果／影院中繼及チャンスの順番首週口徑；H59補カゴメ25人蔬菜廣告、手機serial活動、BS2預定節目與ヘビーローテーション榜單；H60補全國民放時報企劃與bayfm特集預定表；H61補Seventeen讀者招待活動、國技館Live及歌名後見報道；16位官方列名AKB成員共用一個年度topic。官方與三篇同期報道支持8月18日，MANTAN保留17日異文；Livedoor報告1,500組／3,000名及応募超25,000通，但資格、計數口徑及中選率未知。全部research-only。', 'TASKS.md');
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部／${matrixCounts.gap}缺口／${matrixCounts.reference_study_only}參考／${matrixCounts.fully_verified_contracts}完整）；研究validator **${validationLine}**，0.11 frozen hashes維持通過。`, 'TASKS.md');
tasks = replaceLine(tasks, ['- [x] 覆蓋：362', '- [x] 覆蓋：362已核人年', '- [x] 覆蓋：'], `- [x] 覆蓋：${years.length}已核人年，${meets}達所屬分層參考線、${below}低於所列比較線（不代表待補）；8／5／至少2題分層${tier8}／${tier5}／${tier2}；舊至少2題${atLeast2}。2022年底前${through2022.length}人年中${through2022AtLeast2}達至少2題、${through2022Below2}低於所列比較線（不代表待補）；完整分母unknown。`, 'TASKS.md');
tasks = replaceLine(tasks, ['- [ ] 續查2010年不同媒體／低曝光成員題材', '- [ ] 擴查2010不同媒體', '- [ ] 擴查2010學生讀者'], '- [ ] 續查2010年不同媒體／低曝光成員題材；先找Seventeen夏季學園祭応募原始公告或主辦方日期紀錄，未找到前保留規則與日期缺口。', 'TASKS.md');
writeText('TASKS.md', tasks);

let handoff = readText('CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新pack：', `- 最新pack：${sources.length} sources／${claims.length} claims／${events.length} group-event rows／${memberEvents.length} member-event candidates；${counted.length}筆當批pack候選已計數（累積${before2026}筆成員事件為2026年前、${current2026}筆2026年）；12 departure、32 recording-cast、${coverage.counts.source_discovered_candidate_names} source-discovered names、83 moments、23 early runtime encounters。412 canonical members、${years.length} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, ['- H43–H61保留', '- H43–H60保留', '- H43–H59保留'], '- H43–H61保留官方公告、同期媒體、現場報道與玩家接觸的差別。H56–H58分開投票、握手、主場票、影院觀看及猜拳結果；H59補カゴメ廣告応募與榜單口徑；H60補兩條電台觸及；H61補Seventeen讀者活動與三曲報道，官方及WEBザテレビジョン、Livedoor、ORICON支持8月18日，MANTAN寫17日，採18日作最佳支持日期但保留異文。Livedoor所報応募數不等於獨立申請者或中選率；規則、逐人出演及電視實播未知。全部research-only。', 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- History matrix', `- History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism} partial／${matrixCounts.gap} gap／${matrixCounts.reference_study_only} reference-only／${matrixCounts.fully_verified_contracts} full）；${meets}/${years.length}達所屬分層參考線、${below}低於參考線（非待辦）；參考線分層${tier8}（8題）、${tier5}（5題）、${tier2}（至少2題）；完整分母unknown。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新命令：', `- 最新命令：node scripts/apply-2010-seventeen-festival-h61.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/finalize-r15-h61-records.mjs；研究驗收${validationLine}。報告docs/research/akb-2010-seventeen-summer-festival.md；16人只共享一個官方列名topic，保留17／18日矛盾、応募規則未知及個人出演未確認。runtime未接入。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, ['2. 續查2010年其他媒體及低曝光成員題材', '2. 擴查2010學生讀者活動', '2. 續擴2010不同成員與跨媒體話題', '2. 下一題查LiveSpire舊影院場館', '2. 下一題續查LiveSpire舊影院場館'], '2. 續查2010年其他媒體及低曝光成員題材；Seventeen応募規則及25,000通計數口徑若找不到原始資料便保留unknown，另開不同事件題材。', 'CODEX_HANDOFF.md');
writeText('CODEX_HANDOFF.md', handoff);

let debug = readText('DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- 最新研究pack：', `- 最新研究pack：${sources.length} sources／${claims.length} claims／${events.length} group events／${memberEvents.length} member-event candidates；${counted.length}當批候選已計數（累積${before2026}筆2026年前、${current2026}筆2026年）；412 canonical members／${years.length} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- History matrix', `- History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部／${matrixCounts.gap}缺口／${matrixCounts.reference_study_only}參考／${matrixCounts.fully_verified_contracts}完整），研究驗收${validationLine}；覆蓋${meets}/${years.length}達所屬分層參考線、${below}低於所列比較線（不代表待補）。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- Coverage：', `- Coverage：${meets}/${years.length}達所屬分層參考線、${below}低於所列比較線（不代表待補）；${tier8}（8題）、${tier5}（5題）、${tier2}（至少2題）。舊2題比較${atLeast2}；2022年底前${through2022.length}中${through2022AtLeast2}達至少2題、${through2022Below2}低於所列比較線（不代表待補）。完整母數unknown。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, ['- 下一步：查Seventeen活動的原始応募公告／主辦日期紀錄', '- 下一步：查2010學生讀者活動', '- 下一步：查2010年民放電台時報企劃', '- 下一步：擴查2010成員年度題材'], '- 下一步：查Seventeen活動的原始応募公告／主辦日期紀錄，再查不同媒體與低曝光成員。保留応募資格、17／18日差異、完整個人出席名單和地方收視的unknown。', 'DEBUG_HANDOFF.md');
writeText('DEBUG_HANDOFF.md', debug);

let inventory = readText('SOURCE_INVENTORY.md');
const inventorySummary = `此索引為R15累積來源及2005–2008早期史實。最新累積資料為${sources.length}來源／${claims.length}主張／${events.length}團體事件／${memberEvents.length}成員事件候選；其中${counted.length}筆當批事件有年度計數資格（累積2026年前${before2026}筆、2026年${current2026}筆），另有${coverage.counts.source_discovered_candidate_names}來源發現姓名候選。統一矩陣有412個canonical members、${years.length}個唯一member-years、49列cohort索引（22數字期別＋27招募／履歷標籤）；${meets}人年達所屬分層參考線、${below}低於參考線（非待辦），完整人年母數unknown。1.5期、チーム8、ドラフト各期與1–22期採相同主檔、人年、來源與覆蓋規則，不另分開存人物。232數字期別／409全路徑姓名列是探索名單，非完整官方roster。H56–H61補2010投票／握手、總選影院、猜拳、カゴメ広告応募、電台時報／bayfm及Seventeen讀者活動；電台實播、各地媒體接收、讀者応募規則與個人出席未知。矩陣${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部／${matrixCounts.gap}缺口／${matrixCounts.reference_study_only}參考研究／${matrixCounts.fully_verified_contracts}完整）；H61研究驗收${validationLine}，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = replaceLine(inventory, '此索引為R15累積來源及2005–2008早期史實。', inventorySummary, 'SOURCE_INVENTORY.md');
inventory = inventory.replace('2022年底前223人年中116達至少2題、107低於2題比較基準（不代表待補）。', `2022年底前${through2022.length}人年中${through2022AtLeast2}達至少2題、${through2022Below2}低於所列比較線（不代表待補）。`);
inventory = inventory.replace('2022年底前230人年中125達至少2題、105低於2題比較基準（不代表待補）。', `2022年底前${through2022.length}人年中${through2022AtLeast2}達至少2題、${through2022Below2}低於所列比較線（不代表待補）。`);
inventory = inventory.replace('47列cohorts保存摘要及ID索引，', '49列cohorts保存摘要及ID索引，');
inventory = inventory.replace('舊2題比較基準234。', `舊2題比較基準${atLeast2}。`);
if (!inventory.includes('### 2010年「Seventeen 夏の学園祭」讀者招待、AKB48國技館Live與後續節目預告（H61；S427–S431）')) inventory = inventory.replace(/### 2010年《ヘビーローテーション》電台時報與bayfm特集（H60；S423–S426）/, `### 2010年「Seventeen 夏の学園祭」讀者招待、AKB48國技館Live與後續節目預告（H61；S427–S431）

- [AKB48 Official Blog](https://ameblo.jp/akihabara48/entry-10622477619.html)列8月18日14:00–15:30、両国国技館及16名AKB artist guests，並預告BS-TBS於8月29日15:00–16:00播出；原始頁面刊登日期未顯示，名單屬預定嘉賓，個人到場未知。
- [MANTAN 2010-08-18報道](https://mantan-web.jp/article/20100818dog00m200033000c.html)正文稱活動在17日舉行；[WEBザテレビジョン 2010-08-22](https://thetv.jp/news/detail/16542/)、[Livedoor 2010-08-18](https://news.livedoor.com/article/detail/4953513/)及[ORICON 2010-08-18](https://www.oricon.co.jp/news/79169/full/)與官方排程寫18日。以18日作最佳支持日期，保留MANTAN異文，不猜原因。Livedoor稱1,500組／3,000名及応募逾25,000通，資格、通數口徑及中選率未知；約5,500／5,575屬Miss Seventeen模特兒甄選數，不是活動応募數。
- 16名官方列名成員只共用一個2010年度topic；同期群體演出報告不與預定名單逐人配對。完整個人出演、BS-TBS實際播出與地域收視條件未知。玩家校園雜誌故事屬原創設計，沒有接入runtime。詳見[H61研究稿](docs/research/akb-2010-seventeen-summer-festival.md)。全部research-only。

### 2010年《ヘビーローテーション》電台時報與bayfm特集（H60；S423–S426）`);
inventory = inventory.replace('H60研究驗收61/61 PASS', `H61研究驗收${validationLine}`);
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({ sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, countedInCurrentPack: counted.length, accumulatedBefore2026: before2026, accumulated2026: current2026, memberYears: years.length, matrix: matrixCounts, researchValidation: validationLine, synchronized: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md'] }, null, 2));
