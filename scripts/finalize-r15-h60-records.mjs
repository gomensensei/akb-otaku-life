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
const h60Progress = '- H60：新增4來源、3主張、2團體事件與14筆AKB成員排程候選，主題是《ヘビーローテーション》全國民放電台時報預告及bayfm 17小時特集預定表。ORICON只證明101間民放電台的預定spot企劃；bayfm同期報道列大島優子、板野友美等出演時段，但未證明每個時段實際播出或玩家當地可收。14人共用一個個人年度topic；預定時刻不當作播出記錄，野呂佳代以SDN48嘉賓列於群體事件而不計AKB人年。全部research-only。';
progress = insertBefore(progress, '- H59：', h60Progress, 'PROGRESS.md');
progress = replaceLine(progress, ['- H59可重跑資料整理：', '- H58可重跑資料整理：'], '- H60可重跑資料整理：node scripts/apply-2010-heavy-rotation-radio-h60.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/finalize-r15-h60-records.mjs。H60分開全國時報預告與bayfm特集排程；14名具名AKB成員只共用一個年度topic，實際播出及接收未知。', 'PROGRESS.md');
progress = replaceLine(progress, ['- 研究資料驗收 **60/60 PASS**', '- 研究資料驗收 **59/59 PASS**'], `- 研究資料驗收 **${validationLine}**；核對研究資料、身份／人年鍵、分層目標、來源鏈及0.11凍結檔hash，不代表runtime玩法、browser、故事分支或舊存檔replay。`, 'PROGRESS.md');
progress = replaceLine(progress, ['- H47–H59沒有', '- H47–H58沒有'], '- H47–H60沒有改runtime、沒有跑build、遊戲流程、browser或舊存檔replay；H60來源與遭遇仍是research-only。', 'PROGRESS.md');
progress = replaceLine(progress, ['下一步優先查2010年另一條媒體觸及路徑', '下一步優先查2010年民放電台'], '下一步優先研究2010年不同媒體／現場觸及路徑及低曝光成員的不同來源題材；H61可先核實《ヘビーローテーション》發售日前後面向學生讀者的公開活動。另保留LiveSpire場館票務與2010總選完整投票資格缺口，避免把同一single拆成重複topic。', 'PROGRESS.md');
writeText('PROGRESS.md', progress);

let tasks = readText('TASKS.md');
tasks = replaceLine(tasks, '- [x] 最新總數', `- [x] 最新總數${sources.length} sources／${claims.length} claims／${events.length} group events／${memberEvents.length} member candidates；${counted.length}筆當批pack已計數（累積${before2026}筆2026年前、${current2026}筆2026年）；12 departure、32 recording-cast、${coverage.counts.source_discovered_candidate_names} source-discovered names、83 moments、23 early runtime encounters。H58至H60均有獨立來源／主張／驗收行。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] H45《AKB48 ネ申テレビ》', '- [x] H45《AKB48 ネ申テレビ》：9來源／9主張／5團體事件／32成員候選；28項計數，4筆預告不計。H46統一菊地身份並保留分段履歷；H47新增Team A A5首日觀覽與中田ちさとTeam A日期切片；H48新增SKE48名古屋劇場史及松井珠理奈2008／2018日期切片；H49新增2009／2010選舉結果及17位具名日期切片；H50補組閣及2010隊伍公演；H51新增RESET首日具名名單並區分後來錄音cast；H52新增Team B首演局部名單和被歸因的紙飛機回憶；H53補政見放送格式；H54–H55補新聞連載及アピールコメント；H56補2010投票serial、兩類握手規則及27筆未計數東京排期；H57補開票夜影院直播與會員主場先行抽選；H58補猜拳結果／影院中繼及チャンスの順番首週口徑；H59補カゴメ25人蔬菜廣告、手機serial活動、BS2預定節目與ヘビーローテーション榜單；H60補全國民放時報企劃與bayfm特集預定表，14名具名AKB成員共享一個年度topic，實播未知。完整CM cast、地方收訊、電台當地接收未知。全部research-only。', 'TASKS.md');
tasks = replaceLine(tasks, '- [x] History matrix', `- [x] History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部／${matrixCounts.gap}缺口／${matrixCounts.reference_study_only}參考／${matrixCounts.fully_verified_contracts}完整）；研究validator **${validationLine}**，0.11 frozen hashes維持通過。`, 'TASKS.md');
tasks = replaceLine(tasks, '- [x] 覆蓋：362', `- [x] 覆蓋：${years.length}已核人年，${meets}達所屬分層參考線、${below}低於所列比較線（不代表待補）；8／5／至少2題分層${tier8}／${tier5}／${tier2}；舊至少2題${atLeast2}。2022年底前${through2022.length}人年中${through2022AtLeast2}達至少2題、${through2022Below2}低於所列比較線（不代表待補）；完整分母unknown。`, 'TASKS.md');
tasks = replaceLine(tasks, ['- [ ] 擴查2010不同成員', '- [ ] 擴查2010成員'], '- [ ] 擴查2010不同媒體／現場路徑及低曝光成員的異質題材；核對H61學生讀者活動完整參演名單前，不補猜測成員。', 'TASKS.md');
writeText('TASKS.md', tasks);

let handoff = readText('CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新pack：', `- 最新pack：${sources.length} sources／${claims.length} claims／${events.length} group-event rows／${memberEvents.length} member-event candidates；${counted.length}筆當批pack候選已計數（累積${before2026}筆成員事件為2026年前、${current2026}筆2026年）；12 departure、32 recording-cast、${coverage.counts.source_discovered_candidate_names} source-discovered names、83 moments、23 early runtime encounters。412 canonical members、${years.length} member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, ['- H43–H59保留', '- H43–H58保留'], '- H43–H60保留官方公告、同期媒體、現場報道與玩家接觸的差別。H56–H58分開投票、握手、主場票、影院觀看及猜拳結果；H59補カゴメ廣告応募與發售／榜單口徑；H60補全國民放時報預告及bayfm特集排程。預定不等於實際播出，地方接收未知；14名電台排程候選只共享一個2010年度topic。全部research-only。', 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- History matrix', `- History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism} partial／${matrixCounts.gap} gap／${matrixCounts.reference_study_only} reference-only／${matrixCounts.fully_verified_contracts} full）；${meets}/${years.length}達所屬分層參考線、${below}低於參考線（非待辦）；參考線分層${tier8}（8題）、${tier5}（5題）、${tier2}（至少2題）；完整分母unknown。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, '- 最新命令：', `- 最新命令：node scripts/apply-2010-heavy-rotation-radio-h60.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/finalize-r15-h60-records.mjs；研究驗收${validationLine}。報告docs/research/akb-2010-heavy-rotation-radio-campaign.md；兩條媒體觸及路徑分開，14名成員排程只共用一個人年topic，實際播出與地方接收未知。runtime未接入。`, 'CODEX_HANDOFF.md');
handoff = replaceLine(handoff, ['2. 續擴2010不同成員與跨媒體話題', '2. 下一題查LiveSpire舊影院場館', '2. 下一題續查LiveSpire舊影院場館'], '2. 擴查2010學生讀者活動與低曝光成員的不同來源題材；H61先核當年報道與具名成員，再按實際來源可支持的範圍建立topic，不湊滿名單。', 'CODEX_HANDOFF.md');
writeText('CODEX_HANDOFF.md', handoff);

let debug = readText('DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- 最新研究pack：', `- 最新研究pack：${sources.length} sources／${claims.length} claims／${events.length} group events／${memberEvents.length} member-event candidates；${counted.length}當批候選已計數（累積${before2026}筆2026年前、${current2026}筆2026年）；412 canonical members／${years.length} unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- History matrix', `- History matrix ${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部／${matrixCounts.gap}缺口／${matrixCounts.reference_study_only}參考／${matrixCounts.fully_verified_contracts}完整），研究驗收${validationLine}；覆蓋${meets}/${years.length}達所屬分層參考線、${below}低於所列比較線（不代表待補）。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, '- Coverage：', `- Coverage：${meets}/${years.length}達所屬分層參考線、${below}低於所列比較線（不代表待補）；${tier8}（8題）、${tier5}（5題）、${tier2}（至少2題）。舊2題比較${atLeast2}；2022年底前${through2022.length}中${through2022AtLeast2}達至少2題、${through2022Below2}低於所列比較線（不代表待補）。完整母數unknown。`, 'DEBUG_HANDOFF.md');
debug = replaceLine(debug, ['- 下一步：查2010年民放電台時報企劃', '- 下一步：擴查2010成員年度題材', '- 下一步查LiveSpire舊頁', '- 下一步續查LiveSpire'], '- 下一步：查2010學生讀者活動與其他低曝光成員題材；完整cast、一般粉絲可參與條件與地區媒體接收只能按來源確認，不推定。', 'DEBUG_HANDOFF.md');
writeText('DEBUG_HANDOFF.md', debug);

let inventory = readText('SOURCE_INVENTORY.md');
const inventorySummary = `此索引為R15累積來源及2005–2008早期史實。最新累積資料為${sources.length}來源／${claims.length}主張／${events.length}團體事件／${memberEvents.length}成員事件候選；其中${counted.length}筆當批事件有年度計數資格（累積2026年前${before2026}筆、2026年${current2026}筆），另有${coverage.counts.source_discovered_candidate_names}來源發現姓名候選。統一矩陣有412個canonical members、${years.length}個唯一member-years、49列cohort索引（22數字期別＋27招募／履歷標籤）；${meets}人年達所屬分層參考線、${below}低於參考線（非待辦），完整人年母數unknown。1.5期、チーム8、ドラフト各期與1–22期採相同主檔、人年、來源與覆蓋規則，不另分開存人物。232數字期別／409全路徑姓名列是探索名單，非完整官方roster。H56–H60補2010票務／握手、總選影院、猜拳結果、カゴメ廣告応募、榜單及兩條電台觸及路徑；各地媒體接收未知。矩陣${matrixCounts.checks}項（${matrixCounts.partial_mechanism}局部／${matrixCounts.gap}缺口／${matrixCounts.reference_study_only}參考研究／${matrixCounts.fully_verified_contracts}完整）；H60研究驗收${validationLine}，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = replaceLine(inventory, '此索引為R15累積來源及2005–2008早期史實。', inventorySummary, 'SOURCE_INVENTORY.md');
inventory = inventory.replace(/^(現有)\d+ canonical IDs、\d+ unique member-years、232 numbered exploratory rows／409 rows across all paths/m, `$1${412} canonical IDs、${years.length} unique member-years、232 numbered exploratory rows／409 rows across all paths`);
inventory = inventory.replace(/\d+人年達所屬分層參考線／\d+不足；參考線分層列\d+個8題、\d+個5題、\d+個至少2題；舊2題比較基準\d+。/, `${meets}人年達所屬分層參考線／${below}低於參考線（非待辦）；參考線分層列${tier8}個8題、${tier5}個5題、${tier2}個至少2題；舊2題比較基準${atLeast2}。`);
const h60Section = `### 2010年《ヘビーローテーション》電台時報與bayfm特集（H60；S423–S426）

- [ORICON 2010-08-09預告](https://www.oricon.co.jp/news/79071/full/)稱8月17日23:59左右起將在全國101間民放電台播時報spot；這是企劃預告，不是101間逐台播出紀錄，也沒有12位media senbatsu與各台對應表。「業界初」是唱片公司主張，來源未提供比較調查。
- [日刊體育同期預告](https://www.nikkansports.com/entertainment/news/p-et-tp0-20100809-663795.html)列bayfm於發售日8月18日05:00–22:00的特集預定及部分時段；[BARKS節目表](https://barks.jp/news/646075/)列14位具名AKB成員的約略登場時段、兩個未具名live slot，以及最後時段的大島優子和SDN48野呂佳代對談安排。各時段前的「頃」代表近似，不是精確排程；預告不能證明實際播出。2018年[Music Culture回顧](https://www.music-culture.info/618/)只核這場17小時特集被納入節目系列年表，不能核成員逐段實際出席。
- 14位具名AKB成員分享一個年度topic，不把同一campaign拆成14個故事；野呂作為SDN嘉賓保留在團體事件，不計AKB人年。玩家路徑可寫成預告看見／有電台或網路入口／當時在上學或輪班錯過／事後聽聞；地域接收、完整錄音與個人聆聽未知。全部research-only，runtime未接入。詳見[H60研究稿](docs/research/akb-2010-heavy-rotation-radio-campaign.md)。

`;
inventory = insertBefore(inventory, '### 2010年「野菜シスターズ」廣告、応募活動與「ヘビーローテーション」', h60Section, 'SOURCE_INVENTORY.md');
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({ sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, countedInCurrentPack: counted.length, accumulatedBefore2026: before2026, accumulated2026: current2026, memberYears: years.length, matrix: matrixCounts, researchValidation: validationLine, synchronized: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md'] }, null, 2));
