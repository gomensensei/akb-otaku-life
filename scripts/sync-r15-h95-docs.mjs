import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, JSON.stringify(value, null, 2) + '\n');
function replaceByPrefix(path, prefix, replacement) {
  const lines = readText(path).split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) { if (lines.includes(replacement)) return; throw new Error('Missing prefix ' + prefix + ' in ' + path); }
  lines[index] = replacement;
  writeText(path, lines.join('\n'));
}
function replaceContaining(path, fragment, replacement) {
  const lines = readText(path).split(/\r?\n/);
  const index = lines.findIndex((line) => line.includes(fragment));
  if (index < 0) { if (lines.includes(replacement)) return; throw new Error('Missing fragment ' + fragment + ' in ' + path); }
  lines[index] = replacement;
  writeText(path, lines.join('\n'));
}
function insertAfterContaining(path, anchor, marker, line) {
  const lines = readText(path).split(/\r?\n/);
  if (lines.some((entry) => entry.includes(marker))) return;
  const index = lines.findIndex((entry) => entry.includes(anchor));
  if (index < 0) throw new Error('Missing anchor ' + anchor + ' in ' + path);
  lines.splice(index + 1, 0, line);
  writeText(path, lines.join('\n'));
}
function appendOnce(path, marker, block) {
  const text = readText(path);
  if (!text.includes(marker)) writeText(path, text.trimEnd() + '\n\n' + block + '\n');
}

const base = 'data/research/2026-10-25-akb-milestones/';
const sources = readJson(base + 'sources.json');
const claims = readJson(base + 'claims.json');
const events = readJson(base + 'events.json');
const memberEvents = readJson(base + 'member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const before2026 = counted.filter((row) => !row.id.startsWith('akb15-member-2026-')).length;
const in2026 = counted.length - before2026;
const years = coverage.member_years;
const through = years.filter((row) => row.year <= 2022);
const target8 = years.filter((row) => row.required_topic_count === 8).length;
const target5 = years.filter((row) => row.required_topic_count === 5).length;
const target2 = years.filter((row) => row.required_topic_count === 2).length;
const met = coverage.counts.member_years_meeting_assigned_topic_target;
const below = coverage.counts.member_years_below_assigned_topic_target;
const h95Zh = '- [x] H95：Travel Vision與BARKS同期報道日本旅行「AKB48に会いに行ける応援ツアー」之大阪／名古屋／福岡／札幌出發方案、兩個日期與250名／場的募集表述；BARKS列名古屋19,800円、大阪航空49,800円起，Travel Vision未說明先着，保留差異。一位12月26日參加者記錄放工後赴名古屋、深夜休息、巴士集合、延誤豪雨、VIP入場、握手流程及個人約3万円開支，均不當官方人數或標準成本。日記沒有出演名單，因此只建2個團體事件、0個成員事件／人年；沒有逐人待找清單。新增3來源／3主張，research-only，詳見[H95研究稿](docs/research/akb-2006-regional-fan-support-tour-h95.md)。';
const h95En = '- H95 2006 regional fan-support tour: added S556–S558/C545–C547 and two group-only event rows. Travel Vision and BARKS list Osaka/Nagoya/Fukuoka/Sapporo routes, Dec. 26–27 dates, the 250-person wording difference, and advertised Nagoya ¥19,800 / Osaka-air ¥49,800-from packages. One attendee diary describes a post-shift trip, overnight rest, delayed arrival, rain, entry and personal cost; those estimates are not official attendance or general rules. The diary names no cast, so zero member rows/year changes and no individual follow-up queue. Research-only; see docs/research/akb-2006-regional-fan-support-tour-h95.md.';
const h95Debug = '- H95 2006 regional fan-support tour: S556–S558/C545–C547, two group-only events, zero member-event rows and zero member-year changes. Preserve the 250-person “recruitment” versus “first-come” wording, advertised package prices versus one attendee’s personal cost, and the personal 60+ audience estimate as separate. No cast is named; no individual follow-up is required. Research-only.';
const pack = '- R15 pack現有' + sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + memberEvents.length + '成員事件候選；' + counted.length + '筆成員事件有年度計數資格（累積' + before2026 + '筆在2026年前、' + in2026 + '筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。';
replaceByPrefix('PROGRESS.md', '- R15 pack現有', pack);
insertAfterContaining('PROGRESS.md', '- R15 pack現有', '名場面覆蓋規則：', '- 名場面覆蓋規則：有可靠來源的個人成員名場面優先收錄；沒有則接受稀疏記錄，不強行搜尋、不記成待找。5／8及其他題數只作非強制研究參考線；團體工作只可由來源支持的參與／列名成員共享topic。已同步RESEARCH_POLICY第10節及H19驗收契約。');
insertAfterContaining('PROGRESS.md', 'H94研究稿', 'H95：', h95Zh);
replaceByPrefix('PROGRESS.md', '- History matrix ', '- History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部機制、' + matrix.counts.gap + '缺口、' + matrix.counts.reference_study_only + '參考研究；計數欄' + matrix.counts.checks + '項、不含H19參考列，完整驗收' + matrix.counts.fully_verified_contracts + '）；' + years.length + '個已核人年中' + met + '達研究參考線、' + below + '低於參考線（不是缺漏或待辦）；分層為' + target8 + '個8題、' + target5 + '個5題、' + target2 + '個至少2題。舊至少2題比較' + coverage.counts.member_years_with_at_least_two_topics_legacy_baseline + '；2022年底前' + through.length + '個人年中' + through.filter((row) => row.counted_topic_count >= 2).length + '達至少2題、' + through.filter((row) => row.counted_topic_count < 2).length + '低於2題。目標不代表每人成員必須有獨立名場面；分母unknown。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS.');
replaceContaining('PROGRESS.md', '可重跑資料整理：', '- H69–H95可重跑資料整理：node scripts/apply-akb-2006-recruitment-and-team-k-transition-h90.mjs → node scripts/apply-akb-2006-uemura-ayako-exit-h91.mjs → node scripts/apply-akb-2006-team-k-senshuraku-h92.mjs → node scripts/apply-akb-2006-team-k-s2-opening-access-h93.mjs → node scripts/apply-akb-2006-hanayashiki-h94.mjs → node scripts/apply-akb-2006-fan-support-tour-h95.mjs → node scripts/adjust-r15-topic-reference-policy.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/sync-r15-h95-docs.mjs。');
replaceByPrefix('PROGRESS.md', '- H47–H94沒有改runtime', '- H47–H95沒有改runtime');
replaceContaining('PROGRESS.md', '沿H94已記錄的特典分流及天候／粉絲體驗回查' , '- [ ] 延伸2006–2007同期地方媒體、團體公演／宣傳及不同入坑年齡／地域故事；只跟進已知可靠來源線索，不以5／8題參考線製造逐人成員待辦。核實H81兩篇福岡報告原頁及活動細節、Sony排程實際播出／當年公布時間／地方收訊；遇到缺少獨立名場面的成員可接受共享團體工作或保留有限資料，不強行補足。');

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  source_count: sources.length,
  claim_count: claims.length,
  early_group_event_research_rows: events.length,
  early_member_event_candidates: memberEvents.length,
  early_member_event_candidates_counted: counted.length,
  early_member_event_candidates_counted_before_2026: before2026,
  early_member_event_candidates_counted_in_2026: in2026,
  latest_batch: 'H95：2006地域応援ツアー公告、同期商品價格與單一參加者放工後遠征記錄；只保存團體事件，未強行補成員名單。',
  history_matrix_checks: matrix.counts.checks,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gap: matrix.counts.gap,
  history_matrix_reference_only: matrix.counts.reference_study_only,
  member_years_verified: years.length,
  member_years_meeting_assigned_topic_target: met,
  member_years_below_assigned_topic_target: below,
  member_years_at_least_two_topics: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  member_years_through_2022: through.length,
  member_years_through_2022_at_least_two_topics: through.filter((row) => row.counted_topic_count >= 2).length,
  member_years_through_2022_below_two_topics: through.filter((row) => row.counted_topic_count < 2).length,
  history_interaction_matrix: matrix.counts,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
});
writeJson('output/r15-summary.json', summary);

replaceByPrefix('TASKS.md', '- [x] 最新總數', '- [x] 最新總數' + sources.length + ' sources／' + claims.length + ' claims／' + events.length + ' group events／' + memberEvents.length + ' member candidates；' + counted.length + '筆有年度計數資格（' + before2026 + '筆2026年前、' + in2026 + '筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H95均有研究來源／主張／驗收行；人年題材數是參考線，不是個人待辦。');
insertAfterContaining('TASKS.md', 'H94研究稿', 'H95：', '- [x] ' + h95Zh.slice(6));
replaceByPrefix('TASKS.md', '- [x] History matrix ', '- [x] History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '）；研究validator **' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '**，0.11 frozen hashes通過。');
replaceByPrefix('TASKS.md', '- [x] 覆蓋：', '- [x] 覆蓋：' + years.length + '已核人年，' + met + '到達研究參考線、' + below + '低於參考線（不代表缺漏或待辦）；8／5／至少2題參考層' + target8 + '／' + target5 + '／' + target2 + '；舊至少2題比較' + coverage.counts.member_years_with_at_least_two_topics_legacy_baseline + '。H78–H95涵蓋海外、劇場、媒體、地域、票務與特典；完整分母unknown。缺乏獨立名場面時不強行尋找。');
const packLine = '- 最新pack：' + sources.length + ' sources／' + claims.length + ' claims／' + events.length + ' group-event rows／' + memberEvents.length + ' member-event candidates；' + counted.length + '筆有年度計數資格（' + before2026 + '筆2026年前、' + in2026 + '筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、' + years.length + ' member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。';
replaceByPrefix('CODEX_HANDOFF.md', '- 最新pack：', packLine);
replaceByPrefix('CODEX_HANDOFF.md', '- H43–H94', '- H43–H95保留官方公告、同期媒體、觀眾證詞與玩家接觸差別；H79–H89補2006–2007成員及媒體路徑，H90補招募／輪班，H91記上村彩子退出，H92補千秋樂觀演，H93補初日票務／座席，H94補CD特典與有限目擊名單，H95補地方粉絲旅行方案與單一放工後遠征例。H95未強行搜尋／指定出演名單；全部research-only。');
insertAfterContaining('CODEX_HANDOFF.md', 'H94 2006 「スカート、ひらり」', 'H95 2006 regional', h95En);
replaceByPrefix('CODEX_HANDOFF.md', '- Coverage：', '- Coverage：' + years.length + '已核人年（分母unknown），' + met + '到達參考線、' + below + '低於參考線（非缺漏或待辦）；' + target8 + '（8題）、' + target5 + '（5題）、' + target2 + '（至少2題）。獨立個人名場面不是必需條件；有來源支持的團體事件可作共享topic。舊2題比較' + coverage.counts.member_years_with_at_least_two_topics_legacy_baseline + '；2022年底前' + through.length + '中' + through.filter((row) => row.counted_topic_count >= 2).length + '達至少2題、' + through.filter((row) => row.counted_topic_count < 2).length + '低於2題。');
replaceByPrefix('CODEX_HANDOFF.md', '- History matrix ', '- History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '。');
replaceByPrefix('CODEX_HANDOFF.md', '- 最新命令：', '- 最新命令：node scripts/apply-akb-2006-fan-support-tour-h95.mjs → node scripts/adjust-r15-topic-reference-policy.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/sync-r15-h95-docs.mjs。完整批次歷史見PROGRESS.md。H95新增3來源／3主張／2團體事件／0成員事件；無新人年及runtime改動。');
replaceContaining('CODEX_HANDOFF.md', '2. H69–H94已核', '2. H69–H95已核2006年招募、Team K舞台、票務／座席、單曲特典與地方粉絲旅行方案。下一步延伸早期團體工作、地域媒體及不同入坑年齡故事；獨立個人名場面屬加值，有來源才收錄，不把參考題數變成逐人待辦。');

replaceByPrefix('DEBUG_HANDOFF.md', '- 最新研究pack：', '- 最新研究pack：' + sources.length + ' sources／' + claims.length + ' claims／' + events.length + ' group events／' + memberEvents.length + ' member-event candidates；' + counted.length + '候選有年度計數資格（' + before2026 + '筆2026年前、' + in2026 + '筆2026年）；412 canonical members／414 identity-candidate records／' + years.length + ' unique member-years；49 cohorts；完整名冊與年度分母unknown。runtime固定36 members。');
insertAfterContaining('DEBUG_HANDOFF.md', 'H94 2006 「スカート、ひらり」', 'H95 2006 regional', h95Debug);
replaceByPrefix('DEBUG_HANDOFF.md', '- Coverage：', '- Coverage：' + years.length + '已核人年（分母unknown），' + met + '到達研究參考線、' + below + '低於參考線（不是缺漏或逐人待辦）；8／5／至少2題參考層' + target8 + '／' + target5 + '／' + target2 + '；舊2題' + coverage.counts.member_years_with_at_least_two_topics_legacy_baseline + '；2022年底前' + through.length + '中' + through.filter((row) => row.counted_topic_count >= 2).length + '達至少2題、' + through.filter((row) => row.counted_topic_count < 2).length + '低於2題。');
replaceByPrefix('DEBUG_HANDOFF.md', '- History matrix ', '- History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '；覆蓋' + met + '/' + years.length + '達參考線；完整分母unknown。');


const readme = '研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為' + sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件及' + memberEvents.length + '成員事件候選，其中' + counted.length + '筆有年度題材計數資格（2026年前' + before2026 + '筆、2026年' + in2026 + '筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、' + years.length + '個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。' + met + '/' + years.length + '人年到達研究參考線、' + below + '低於參考線（不代表缺漏或待辦）；8／5／至少2題參考層分別有' + target8 + '／' + target5 + '／' + target2 + '人年；舊至少2題比較' + coverage.counts.member_years_with_at_least_two_topics_legacy_baseline + '，完整母數unknown，不報完成率。H70–H95回補2005–2009劇場、紅白、海外活動、地域媒體、歌曲、票選制度、招募、Team K舞台票務、CD特典及地方粉絲旅行；獨立個人名場面有來源就收錄，沒有不強行尋找，團體事件可由有證據的參與成員共享topic。研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H90第二期甄選與Team K研究](docs/research/akb-2006-second-generation-audition-and-team-k-transition-h90.md)、[H91上村彩子退出公告研究](docs/research/akb-2006-uemura-ayako-withdrawal-and-career-goal-h91.md)、[H92 Team K千秋樂同期觀演研究](docs/research/akb-2006-team-k-senshuraku-attendee-report-h92.md)、[H93「青春ガールズ」初日研究](docs/research/akb-2006-team-k-seishun-girls-opening-h93.md)、[H94花やしき研究](docs/research/akb-2006-skirt-hirari-bonus-and-hanayashiki-h94.md)、[H95地域応援ツアー研究](docs/research/akb-2006-regional-fan-support-tour-h95.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。';
replaceByPrefix('README.md', '研究資料更新至2026-10-26', readme);

const inventoryIntro = '此索引為R15累積來源及早期AKB48史實研究。最新累積資料為' + sources.length + '來源／' + claims.length + '主張／' + events.length + '團體事件／' + memberEvents.length + '成員事件候選，其中' + counted.length + '筆有年度計數資格（2026年前' + before2026 + '筆、2026年' + in2026 + '筆）。統一矩陣有412 canonical members、414身份／候選記錄、' + years.length + '已核member-years、49列cohort索引；' + met + '人年到達參考線、' + below + '低於參考線，完整分母unknown。探索姓名不是完整roster。H56–H95涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、Team K舞台／票務、單曲特典與地方旅行；獨立個人名場面有來源則收錄，沒有不強行搜尋或列成員待辦。矩陣' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '）；研究驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '，不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。';
replaceByPrefix('SOURCE_INVENTORY.md', '此索引為R15累積來源', inventoryIntro);
appendOnce('SOURCE_INVENTORY.md', '### 2006年地域応援ツアー（H95', '### 2006年地域応援ツアー（H95；S556–S558／C545–C547）\n- [Travel Vision](https://www.travelvision.jp/news/detail/news-26904)（2006-12-05）列大阪包車車中兩晚三日、名古屋包車即日、及大阪／福岡／札幌出發航空一晚兩日方案，12月26、27日、每場募集250人；[BARKS](https://barks.jp/news/591452/)（12月6日）另列名古屋19,800円、大阪航空49,800円起並使用「先着250名」說法，和前者的募集表述不同。[うみのひの日記](https://uminohi.hatenadiary.org/entry/20061226/p1)為一位同日參加者的放工後交通、過夜、豪雨、入場及個人開支記錄，不能作官方觀眾數或標準費用。日記不具名出演者；僅建團體事件，不建立成員列或逐人待找任務。詳見[H95研究稿](docs/research/akb-2006-regional-fan-support-tour-h95.md)。');
console.log(JSON.stringify({sources:sources.length,claims:claims.length,events:events.length,members:memberEvents.length,matrix:matrix.counts,validation:validation.passed+'/'+(validation.passed+validation.failed)},null,2));
