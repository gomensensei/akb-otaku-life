import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
function replaceByPrefix(path, prefix, replacement) {
  const lines = readText(path).split(/\r?\n/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) { if (lines.includes(replacement)) return; throw new Error(`Missing prefix ${prefix} in ${path}`); }
  lines[index] = replacement;
  writeText(path, lines.join('\n'));
}
function replaceContaining(path, fragment, replacement) {
  const lines = readText(path).split(/\r?\n/);
  const index = lines.findIndex((line) => line.includes(fragment));
  if (index < 0) { if (lines.includes(replacement)) return; throw new Error(`Missing fragment ${fragment} in ${path}`); }
  lines[index] = replacement;
  writeText(path, lines.join('\n'));
}
function replaceTextFragment(path, fragment, replacement) {
  const text = readText(path);
  if (!text.includes(fragment)) { if (text.includes(replacement)) return; throw new Error(`Missing fragment ${fragment} in ${path}`); }
  writeText(path, text.replace(fragment, replacement));
}
function ensureFragment(path, fragment, marker, replacement) {
  const text = readText(path);
  if (text.includes(marker)) return;
  if (!text.includes(fragment)) throw new Error(`Missing fragment ${fragment} in ${path}`);
  writeText(path, text.replace(fragment, replacement));
}
function insertAfterContaining(path, anchor, marker, line) {
  const lines = readText(path).split(/\r?\n/);
  if (lines.some((entry) => entry.includes(marker))) return;
  const index = lines.findIndex((entry) => entry.includes(anchor));
  if (index < 0) throw new Error(`Missing anchor ${anchor} in ${path}`);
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
const counted = memberEvents.filter((row) => row.member_year_counted === true);
const before2026 = counted.filter((row) => !row.id.startsWith('akb15-member-2026-')).length;
const in2026 = counted.length - before2026;
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const years = coverage.member_years;
const through = years.filter((row) => row.year <= 2022);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');

const h96Zh = '- [x] H96：補入Sony官方媒體頁的MBS深夜排程與同一位博主2007-01-27預告、翌晨節目反應；其自述未到劇場、只看過三次現場，只代表個人經歷。夏まゆみ不是AKB成員，沒有具名AKB出演者，因此只加2來源／1主張／1團體觀看記錄，0成員列／人年，沒有名場面待找。再擴寫學業、輪班、共用電視、收視地域、既有興趣及多年後回顧等原創條件分支；另統一舊研究稿措辭，將5／8題改列非強制參考線，低於參考線不形成逐人成員待找任務。均未接runtime，見[H96研究稿](docs/research/akb-2007-mbs-regional-tv-viewer-entry-h96.md)。';
const h96En = '- H96 2007 Osaka MBS viewer entry: two directly accessed posts by one blogger plus the official schedule; no named AKB member, member-year or follow-up search task. The report now lays out fictional study, shift-work, shared-TV, locality, existing-interest and later-life review variants while distinguishing schedule awareness, access, actual viewing and skipping. A wording audit also removed mandatory-sounding member-topic shortfalls across historic research notes; below-reference counts do not create member search tasks. These are design materials only, not runtime or verified audience behavior.';
const h96Debug = '- H96 2007 MBS viewer entry: two personal posts, one group-only viewer event, zero AKB member rows and zero member-year changes. The report adds role-flexible variants for study, shifts, shared television, location, current interest and later historical review; missed contact stays missed, with no assumed replay or forced fandom. Historic notes were also harmonized so topic reference lines do not create individual search tasks. Research-only.';

const pack = '- R15 pack現有' + sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + memberEvents.length + '成員事件候選；' + counted.length + '筆成員事件有年度計數資格（累積' + before2026 + '筆在2026年前、' + in2026 + '筆在2026年）；12離隊候選、32錄音cast候選、11來源發現姓名、83 moments、23個早期runtime遭遇。';
replaceByPrefix('PROGRESS.md', '- R15 pack現有', pack);
insertAfterContaining('PROGRESS.md', 'H95研究稿', 'H96：', h96Zh);
replaceContaining('PROGRESS.md', '可重跑資料整理：', '- H69–H97可重跑資料整理：node scripts/apply-akb-2006-recruitment-and-team-k-transition-h90.mjs → node scripts/apply-akb-2006-uemura-ayako-exit-h91.mjs → node scripts/apply-akb-2006-team-k-senshuraku-h92.mjs → node scripts/apply-akb-2006-team-k-s2-opening-access-h93.mjs → node scripts/apply-akb-2006-hanayashiki-h94.mjs → node scripts/apply-akb-2006-fan-support-tour-h95.mjs → node scripts/apply-akb-2007-mbs-viewer-entry-h96.mjs → node scripts/extend-2008-team-b-stage-ticket-and-dvd-r15.mjs → node scripts/adjust-r15-topic-reference-policy.mjs → node scripts/build-member-year-coverage.mjs → node scripts/validate-r15-research.mjs → node scripts/sync-r15-h96-docs.mjs。');
replaceByPrefix('PROGRESS.md', '- H47–H96及H34／H97補充沒有改runtime', '- H47–H96及H34／H97補充沒有改runtime');
replaceByPrefix('PROGRESS.md', '- History matrix ', '- History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部機制、' + matrix.counts.gap + '缺口、' + matrix.counts.reference_study_only + '參考研究；計數欄' + matrix.counts.checks + '項、不含H19參考列，完整驗收' + matrix.counts.fully_verified_contracts + '）；' + years.length + '個已核人年中' + coverage.counts.member_years_meeting_assigned_topic_target + '達研究參考線、' + coverage.counts.member_years_below_assigned_topic_target + '低於參考線（不是缺漏或待辦）；分層為' + years.filter((row) => row.required_topic_count === 8).length + '個8題、' + years.filter((row) => row.required_topic_count === 5).length + '個5題、' + years.filter((row) => row.required_topic_count === 2).length + '個至少2題。舊至少2題比較' + coverage.counts.member_years_with_at_least_two_topics_legacy_baseline + '；2022年底前' + through.length + '個人年中' + through.filter((row) => row.counted_topic_count >= 2).length + '達至少2題、' + through.filter((row) => row.counted_topic_count < 2).length + '低於2題。分母unknown；最後一次資料validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS，早於H96純文字玩法擴寫，本次未重跑。');

replaceByPrefix('TASKS.md', '- [x] 最新總數', '- [x] 最新總數' + sources.length + ' sources／' + claims.length + ' claims／' + events.length + ' group events／' + memberEvents.length + ' member candidates；' + counted.length + '筆有年度計數資格（' + before2026 + '筆2026年前、' + in2026 + '筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H96均有研究來源／主張／驗收行；人年題材數是參考線，不是個人待辦。');
insertAfterContaining('TASKS.md', 'H95研究稿', 'H96：', '- [x] ' + h96Zh.slice(6));
replaceByPrefix('TASKS.md', '- [x] History matrix ', '- [x] History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '）；最後一次研究validator **' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '**及0.11 frozen hashes通過，早於H96純文字玩法擴寫，本次未重跑。');
replaceByPrefix('TASKS.md', '- [x] 覆蓋：', '- [x] 覆蓋：' + years.length + '已核人年，' + coverage.counts.member_years_meeting_assigned_topic_target + '到達研究參考線、' + coverage.counts.member_years_below_assigned_topic_target + '低於參考線（不代表缺漏或待辦）；8／5／至少2題參考層' + years.filter((row) => row.required_topic_count === 8).length + '／' + years.filter((row) => row.required_topic_count === 5).length + '／' + years.filter((row) => row.required_topic_count === 2).length + '；舊至少2題比較' + coverage.counts.member_years_with_at_least_two_topics_legacy_baseline + '。H78–H96涵蓋海外、劇場、媒體、地域、票務與特典；完整分母unknown。缺乏獨立名場面時不強行尋找。');

const codexSummary = '- H43–H96保留官方公告、同期媒體、觀眾證詞與玩家接觸差別；H79–H89補2006–2007成員及媒體路徑，H90補招募／輪班，H91記上村彩子退出，H92補千秋樂觀演，H93補初日票務／座席，H94補CD特典與有限目擊名單，H95補地方粉絲旅行，H96補MBS地方電視與非劇場觀眾入口；H34／H97補Team B票務指南與DVD後續接觸。無具名AKB成員時只保留團體層，不列個人名場面待找；讓5／8等數字僅作非強制參考線；全部research-only。';
replaceByPrefix('CODEX_HANDOFF.md', '- H43–H96', codexSummary);
insertAfterContaining('CODEX_HANDOFF.md', 'H95 2006 regional', 'H96 2007 Osaka MBS viewer entry', h96En);
replaceByPrefix('CODEX_HANDOFF.md', '- 最近重跑的生成命令：', '- 最近重跑的生成命令：`node scripts/apply-akb-2007-mbs-viewer-entry-h96.mjs`、`node scripts/sync-r15-h96-docs.mjs`。完整資料驗收流程仍見PROGRESS.md；本次沒有重跑validator。H96為2來源／1主張／1團體事件／0成員列；人年與runtime不變。');
replaceContaining('CODEX_HANDOFF.md', '2. H69–H96已核', '2. H69–H96已核早期招募、Team K舞台／票務、單曲特典、地方遠征及MBS電視入口；H97補首場申請指南與後來DVD回顧路徑。接續沿早期劇場／地域媒體擴展不同入坑時點與生活條件；個人名場面有來源就收，沒有不強行尋找。');

insertAfterContaining('DEBUG_HANDOFF.md', 'H95 2006 regional', 'H96 2007 MBS', h96Debug);

const readme = '研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為' + sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件及' + memberEvents.length + '成員事件候選，其中' + counted.length + '筆有年度題材計數資格（2026年前' + before2026 + '筆、2026年' + in2026 + '筆）。共用矩陣有412個canonical成員、414個身份／候選記錄、' + years.length + '個已核人年及49列cohort索引；232個數字期別姓名列／409個全路徑姓名列仍是探索資料，非完整名冊。' + coverage.counts.member_years_meeting_assigned_topic_target + '/' + years.length + '人年到達研究參考線、' + coverage.counts.member_years_below_assigned_topic_target + '低於參考線（不代表缺漏或待辦）；8／5／至少2題參考層分別有' + years.filter((row) => row.required_topic_count === 8).length + '／' + years.filter((row) => row.required_topic_count === 5).length + '／' + years.filter((row) => row.required_topic_count === 2).length + '人年；舊至少2題比較' + coverage.counts.member_years_with_at_least_two_topics_legacy_baseline + '，完整母數unknown，不報完成率。H70–H96回補2005–2009劇場、紅白、海外活動、地域媒體、歌曲、票選制度、招募、Team K舞台票務、CD特典、地方旅行及MBS電視入口；獨立個人名場面有來源就收錄，沒有不強行尋找，團體事件可由有證據的參與成員共享topic。H96玩法稿含學業／班表／家庭電視／地方收視／當下興趣及多年後回顧等虛構條件分支，仍未接runtime。最後一次資料驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS，早於H96文字擴寫且本次未重跑。研究仍research-only，runtime仍36名成員。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H90第二期甄選與Team K研究](docs/research/akb-2006-second-generation-audition-and-team-k-transition-h90.md)、[H91上村彩子退出公告研究](docs/research/akb-2006-uemura-ayako-withdrawal-and-career-goal-h91.md)、[H92 Team K千秋樂同期觀演研究](docs/research/akb-2006-team-k-senshuraku-attendee-report-h92.md)、[H93「青春ガールズ」初日研究](docs/research/akb-2006-team-k-seishun-girls-opening-h93.md)、[H94花やしき研究](docs/research/akb-2006-skirt-hirari-bonus-and-hanayashiki-h94.md)、[H95地域応援ツアー研究](docs/research/akb-2006-regional-fan-support-tour-h95.md)、[H96 MBS地方電視觀眾研究](docs/research/akb-2007-mbs-regional-tv-viewer-entry-h96.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。';
replaceByPrefix('README.md', '研究資料更新至2026-10-26', readme);
replaceTextFragment('README.md', 'H96玩法稿含學業／班表／家庭電視／地方收視／當下興趣及多年後回顧等虛構條件分支，仍未接runtime。最後一次資料驗收', 'H96玩法稿含學業／班表／家庭電視／地方收視／當下興趣及多年後回顧等虛構條件分支，仍未接runtime。另已清理舊研究稿中把參考線寫成逐人缺額的措辭；低於參考線不形成待找任務。最後一次資料驗收');

const intro = '此索引為R15累積來源及早期AKB48史實研究。最新累積資料為' + sources.length + '來源／' + claims.length + '主張／' + events.length + '團體事件／' + memberEvents.length + '成員事件候選，其中' + counted.length + '筆有年度計數資格（2026年前' + before2026 + '筆、2026年' + in2026 + '筆）。統一矩陣有412 canonical members、414身份／候選記錄、' + years.length + '已核member-years、49列cohort索引；' + coverage.counts.member_years_meeting_assigned_topic_target + '人年到達參考線、' + coverage.counts.member_years_below_assigned_topic_target + '低於參考線，完整分母unknown。探索姓名不是完整roster。H56–H96涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、Team K舞台／票務、單曲特典、地方旅行及MBS電視入口；獨立個人名場面有來源則收錄，沒有不強行搜尋或列成員待辦。H96原創分支另按學業、班表、家庭電視、地方收視、興趣與後來回顧設計不同選項，仍research-only。矩陣' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '）；最後一次研究驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '，早於H96文字擴寫，本次未重跑；不代表runtime或browser可玩。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。';
replaceByPrefix('SOURCE_INVENTORY.md', '此索引為R15累積來源', intro);
replaceTextFragment('SOURCE_INVENTORY.md', 'H96原創分支另按學業、班表、家庭電視、地方收視、興趣與後來回顧設計不同選項，仍research-only。矩陣', 'H96原創分支另按學業、班表、家庭電視、地方收視、興趣與後來回顧設計不同選項，仍research-only；另已清理舊稿中把參考線寫成逐人缺額的措辭。矩陣');
replaceTextFragment('SOURCE_INVENTORY.md', '161人年達所屬分層參考線／238不足', '162人年達分層參考線／237低於參考線（非待辦）；8／5／至少2題參考層67／171／161；舊2題基準295。2022年底前267人年中186達至少2題、81低於2題。');
appendOnce('SOURCE_INVENTORY.md', '### 2007年MBS地方電視觀眾（H96', '### 2007年MBS地方電視觀眾（H96；S559–S560／C548）\n- [Sony Music媒體頁](https://www.akb48-web.com/m_media.html)列MBS於2007-01-27 28:25–28:50預定播出《AKB48物語 Vol.2》，保留停播／改時註記。[一位博主的1月27日日記](https://behappy510.hatenadiary.com/entry/20070127/1169889434)預告當晚播映，並自述未到劇場、只看過三次現場；[翌晨反應](https://behappy510.hatenadiary.com/entry/20070128/1169950494)寫到看到編舞者夏まゆみ。只支持單一觀眾接觸部分節目內容，不證完整播出／收視或區域普遍經驗；夏まゆみ非AKB成員。沒有成員事件列或逐人待找項，詳見[H96研究稿](docs/research/akb-2007-mbs-regional-tv-viewer-entry-h96.md)。');

// Keep this historical sync generator safe to rerun after the H97 supplement.
replaceByPrefix('PROGRESS.md', '- R15 pack現有', pack);
replaceByPrefix('PROGRESS.md', '- H47–H96及H34／H97補充沒有改runtime', '- H47–H96及H34／H97補充沒有改runtime');
replaceByPrefix('PROGRESS.md', '- History matrix ', '- History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部機制、' + matrix.counts.gap + '缺口、' + matrix.counts.reference_study_only + '參考研究；計數欄' + matrix.counts.checks + '項、不含H19參考列，完整驗收' + matrix.counts.fully_verified_contracts + '）；' + years.length + '個已核人年中' + coverage.counts.member_years_meeting_assigned_topic_target + '達研究參考線、' + coverage.counts.member_years_below_assigned_topic_target + '低於參考線（不是缺漏或待辦）；分層為' + years.filter((row) => row.required_topic_count === 8).length + '個8題、' + years.filter((row) => row.required_topic_count === 5).length + '個5題、' + years.filter((row) => row.required_topic_count === 2).length + '個至少2題。舊至少2題比較' + coverage.counts.member_years_with_at_least_two_topics_legacy_baseline + '；2022年底前' + through.length + '個人年中' + through.filter((row) => row.counted_topic_count >= 2).length + '達至少2題、' + through.filter((row) => row.counted_topic_count < 2).length + '低於2題。分母unknown；本輪資料validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '（研究資料、矩陣及凍結hash，非遊戲驗收）。');
replaceByPrefix('TASKS.md', '- [x] 最新總數', '- [x] 最新總數' + sources.length + ' sources／' + claims.length + ' claims／' + events.length + ' group events／' + memberEvents.length + ' member candidates；' + counted.length + '筆有年度計數資格（' + before2026 + '筆2026年前、' + in2026 + '筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。H59至H96均有研究來源／主張／驗收行；H34／H97再補2來源、2主張、2團體事件；人年題材數是參考線，不是個人待辦。');
replaceByPrefix('TASKS.md', '- [x] History matrix ', '- [x] History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '）；本輪研究validator **' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '**及0.11 frozen hashes通過；非遊戲驗收。');
replaceByPrefix('TASKS.md', '- [x] 覆蓋：', '- [x] 覆蓋：' + years.length + '已核人年，' + coverage.counts.member_years_meeting_assigned_topic_target + '到達研究參考線、' + coverage.counts.member_years_below_assigned_topic_target + '低於參考線（不代表缺漏或待辦）；8／5／至少2題參考層' + years.filter((row) => row.required_topic_count === 8).length + '／' + years.filter((row) => row.required_topic_count === 5).length + '／' + years.filter((row) => row.required_topic_count === 2).length + '；舊至少2題比較' + coverage.counts.member_years_with_at_least_two_topics_legacy_baseline + '。H34、H78–H96涵蓋劇場、海外、媒體、地域、票務與特典；完整分母unknown。缺乏獨立名場面時不強行尋找。');
const currentHandoff = '- 最新pack：' + sources.length + ' sources／' + claims.length + ' claims／' + events.length + ' group-event rows／' + memberEvents.length + ' member-event candidates；' + counted.length + '筆有年度計數資格（' + before2026 + '筆2026年前、' + in2026 + '筆2026年）；12 departure、32 recording-cast、11 source-discovered names、83 moments、23 early runtime encounters。412 canonical members／414 identity-candidate records、' + years.length + ' member-years、49 shared cohort rows；denominator unknown。232 numbered exploratory names／409 all-path name rows不等於完整名冊；runtime仍36 members（17–22期）。';
replaceByPrefix('CODEX_HANDOFF.md', '- 最新pack：', currentHandoff);
replaceByPrefix('CODEX_HANDOFF.md', '- 最近重跑的生成命令：', '- 最近重跑的生成命令：`node scripts/extend-2008-team-b-stage-ticket-and-dvd-r15.mjs`、`node scripts/validate-r15-research.mjs`、`node scripts/sync-r15-h96-docs.mjs`。研究validator **' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '**；H97新增2來源／2主張／2團體事件／0成員列，人年與runtime不變。非遊戲測試。');
replaceByPrefix('DEBUG_HANDOFF.md', '- History matrix ', '- History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），399個已核人年中' + coverage.counts.member_years_meeting_assigned_topic_target + '達參考線；完整分母unknown。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '.');
ensureFragment('README.md', 'H70–H96回補2005–2009劇場', 'H34／H97補Team B首場票務及DVD後續入口', 'H34／H97補Team B首場票務及DVD後續入口；H70–H96回補2005–2009劇場');
ensureFragment('README.md', '最後一次資料驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS，早於H96文字擴寫且本次未重跑。', '本輪研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS', '本輪研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（資料、矩陣與0.11 frozen hashes；非遊戲驗收）。');
ensureFragment('SOURCE_INVENTORY.md', 'H56–H96涵蓋劇場與成員活動', 'H34／H97及H56–H96涵蓋', 'H34／H97及H56–H96涵蓋劇場與成員活動');
ensureFragment('SOURCE_INVENTORY.md', '最後一次研究驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS，早於H96文字擴寫，本次未重跑；不代表runtime或browser可玩。', '本輪研究資料驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS', '本輪研究資料驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（來源、矩陣及凍結hash；不代表runtime或browser可玩）。');
ensureFragment('README.md', '[研究驗收矩陣](config/qa/history-interaction-matrix.json)', '[Team B票務與DVD研究]', '[Team B票務與DVD研究](docs/research/akb-2008-team-b-pajama-drive-opening.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)');

const summary = readJson('output/r15-summary.json');
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: memberEvents.length, early_member_event_candidates_counted: counted.length,
  early_member_event_candidates_counted_before_2026: before2026, early_member_event_candidates_counted_in_2026: in2026,
  latest_batch: 'H97：2008 Team B劇場電郵抽選指南與2009年公演DVD自選回顧入口；2來源、2主張、2團體事件、0成員列，保留適用性與玩家接觸未知；research-only。',
  history_matrix_checks: matrix.counts.checks, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gap: matrix.counts.gap, history_matrix_reference_only: matrix.counts.reference_study_only,
  member_years_verified: years.length,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  member_years_at_least_two_topics: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  member_years_through_2022: through.length,
  member_years_through_2022_at_least_two_topics: through.filter((row) => row.counted_topic_count >= 2).length,
  member_years_through_2022_below_two_topics: through.filter((row) => row.counted_topic_count < 2).length,
  history_interaction_matrix: matrix.counts,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: validation.passed + '/' + (validation.passed + validation.failed) + ' after H97; R15 research provenance, history matrix, and 0.11 frozen hashes only, not simulation or browser playthrough.',
});
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2) + '\n');

console.log(JSON.stringify({sources:sources.length,claims:claims.length,events:events.length,member_events:memberEvents.length,matrix:matrix.counts,validation:`${validation.passed}/${validation.passed+validation.failed}`},null,2));
