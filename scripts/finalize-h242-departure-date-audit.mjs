import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
function replaceOnce(path, before, after) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const current = original.replace(/\r\n/g, '\n');
  const normalizedBefore = before.replace(/\r\n/g, '\n');
  const normalizedAfter = after.replace(/\r\n/g, '\n');
  if (current.includes(normalizedAfter)) return;
  const index = current.indexOf(normalizedBefore);
  if (index < 0 || current.indexOf(normalizedBefore, index + normalizedBefore.length) >= 0) throw new Error('Expected one occurrence in ' + path + ': ' + before.slice(0, 90));
  const updated = current.slice(0, index) + normalizedAfter + current.slice(index + normalizedBefore.length);
  writeFileSync(absolute, updated.replace(/\n/g, newline), 'utf8');
}

const validationPath = 'scripts/validate-r15-research.mjs';
let validator = readFileSync(resolve(root, validationPath), 'utf8');
const replacements = [
  ['known_verified_member_year_records === 972', 'known_verified_member_year_records === 974'],
  ['known_verified_member_year_records===972', 'known_verified_member_year_records===974'],
  ['known_date_presence_member_year_records === 972', 'known_date_presence_member_year_records === 974'],
  ['historyMatrix.counts.rows === 234', 'historyMatrix.counts.rows === 235'],
  ['historyMatrix.counts.rows===234', 'historyMatrix.counts.rows===235'],
  ['historyMatrix.counts.checks === 233', 'historyMatrix.counts.checks === 234'],
  ['historyMatrix.counts.checks===233', 'historyMatrix.counts.checks===234'],
  ['historyMatrix.counts.gap === 217', 'historyMatrix.counts.gap === 218'],
  ['historyMatrix.counts.gap===217', 'historyMatrix.counts.gap===218'],
  ['memberRosterRegister.counts.known_date_presence_member_year_records === 972', 'memberRosterRegister.counts.known_date_presence_member_year_records === 974'],
  ['memberRosterRegister.counts.recorded_last_enrolled_boundaries_present === 235', 'memberRosterRegister.counts.recorded_last_enrolled_boundaries_present === 234'],
  ['memberRosterRegister.counts.member_date_evidence_facts === 2492', 'memberRosterRegister.counts.member_date_evidence_facts === 2496'],
  ['sources.length === 1262', 'sources.length === 1266'],
  ['claims.length === 1253', 'claims.length === 1258'],
  ['memberEvents.length === 3797', 'memberEvents.length === 3800'],
];
for (const [before, after] of replacements) {
  const count = validator.split(before).length - 1;
  if (count) validator = validator.replaceAll(before, after);
}
const newCheck = `check('H242 2009 member departure records distinguish announcement, theater milestone, farewell and retrospective date', () => {
  const chronology = sources.find((row) => row.id === 'AKB15-S01');
  const s1264 = sources.find((row) => row.id === 'AKB15-S1264');
  const s1265 = sources.find((row) => row.id === 'AKB15-S1265');
  const s1266 = sources.find((row) => row.id === 'AKB15-S1266');
  const s1267 = sources.find((row) => row.id === 'AKB15-S1267');
  const c1254 = claims.find((row) => row.id === 'AKB15-C1254');
  const c1255 = claims.find((row) => row.id === 'AKB15-C1255');
  const c1256 = claims.find((row) => row.id === 'AKB15-C1256');
  const c1257 = claims.find((row) => row.id === 'AKB15-C1257');
  const c1258 = claims.find((row) => row.id === 'AKB15-C1258');
  const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');
  const kawasaki = staged.find((row) => row.id === 'akb-person:b733bfa0fe2a');
  const oshima = staged.find((row) => row.id === 'akb-person:69638ebca3fb');
  const kawasakiProfile = coverageRaw.members.find((row) => row.id === kawasaki?.id);
  const oshimaProfile = coverageRaw.members.find((row) => row.id === oshima?.id);
  const kYear = coverage.member_years.find((row) => row.id === kawasaki?.id + '@2009');
  const oYear = coverage.member_years.find((row) => row.id === oshima?.id + '@2009');
  const kAnnouncement = memberEvents.find((row) => row.id === 'akb15-member-kawasaki-graduation-announcement-2009');
  const kDeparture = memberEvents.find((row) => row.id === 'akb15-member-departure-79b484710d');
  const oTheater = memberEvents.find((row) => row.id === 'akb15-member-departure-2b8beab164');
  const oFarewell = memberEvents.find((row) => row.id === 'akb15-member-oshima-mai-nhk-hall-farewell-2009');
  const oRetrospective = memberEvents.find((row) => row.id === 'akb15-member-oshima-mai-retrospective-graduation-date-2009');
  const reviewText = JSON.stringify(read('data/research/2026-10-25-akb-milestones/roster-review.json'));
  const dateFacts = memberRosterRegister.date_evidence;
  const kBoundary = dateFacts.find((row) => row.member_id === kawasaki?.id && row.fact_type === 'source_recorded_last_enrolled_boundary');
  const oBoundary = dateFacts.find((row) => row.member_id === oshima?.id && row.fact_type === 'source_recorded_last_enrolled_boundary');
  const oPresence = dateFacts.find((row) => row.member_id === oshima?.id && row.fact_type === 'date_specific_public_activity_presence' && row.date_value === '2009-04-26');
  const report = readFileSync(resolve(root, 'docs/research/akb-2009-kawasaki-oshima-graduation-date-separation-h242.md'), 'utf8');
  const h242 = historyMatrix.rows.find((row) => row.id === 'H242');
  requireValue(s1264?.retrieval_status === 'directly_opened' && s1265?.retrieval_status === 'directly_opened' && s1266?.retrieval_status === 'directly_opened' && s1267?.retrieval_status === 'directly_opened' && chronology?.observed_via.includes('H242 directly reopened') && chronology?.claims.includes('AKB15-C1258'), 'H242 must preserve direct source retrieval and official retrospective chronology provenance');
  requireValue(c1254?.event_date === '2009-02-09' && c1254?.source_ids.includes('AKB15-S1264') && c1254?.claim.includes('2月27日') && c1255?.source_ids.includes('AKB15-S1265') && c1255?.claim.includes('3月27日') && c1255?.claim.includes('4月25') && c1256?.event_date === '2009-04-26' && c1257?.event_date === '2009-04-27' && c1257?.known_since === '2010-12-08' && c1258?.source_ids.includes('AKB15-S01'), 'H242 claims must attribute the 2/27 plan, 3/27 theater milestone, 4/26 farewell and later 4/27 first-person date separately');
  requireValue(kawasaki?.last_enrolled_at === null && kawasaki?.last_enrolled_original === '2009年2月27日' && kawasaki?.departure_type === 'graduated' && kawasakiProfile?.last_enrolled_at === null && oshima?.last_enrolled_at === '2009-04-27' && oshima?.last_enrolled_original === '2009年4月26日' && oshima?.departure_type === 'graduated' && oshimaProfile?.last_enrolled_at === '2009-04-27', 'H242 must keep Kawasaki’s conflicting boundary unknown and store Oshima’s first-person retrospective date with the raw exploratory value preserved');
  requireValue(kawasakiProfile?.membership_years_verified.includes(2009) && oshimaProfile?.membership_years_verified.includes(2009) && kYear?.counted_topic_count === 1 && kYear?.counted_topic_ids.includes('kawasaki_nozomi_graduation_announcement_2009') && kYear?.required_topic_count === 5 && kYear?.target_is_mandatory === false && oYear?.counted_topic_count === 1 && oYear?.counted_topic_ids.includes('oshima_mai_2009_two_stage_graduation') && oYear?.required_topic_count === 5 && oYear?.target_is_mandatory === false, 'H242 must add only two date-supported 2009 member-years, count one sourced topic per member, and retain the non-mandatory 1期 target');
  requireValue(kAnnouncement?.event_date === '2009-02-09' && kAnnouncement?.member_year_counted === true && kAnnouncement?.playability.startsWith('research_only') && kDeparture?.event_date === '2009-02-28' && kDeparture?.source_ids.join('|') === 'AKB15-S01' && kDeparture?.member_year_counted === false && kDeparture?.scope_note.includes('2009-02-27'), 'H242 must keep Kawasaki’s announcement topic separate from the unresolved official 2/28 retrospective event');
  requireValue(oTheater?.event_date === '2009-03-27' && oTheater?.kind === 'official_chronicle_theater_graduation_date_candidate' && oTheater?.member_year_counted === false && oFarewell?.event_date === '2009-04-26' && oFarewell?.member_year_counted === true && oFarewell?.playability.startsWith('research_only') && oRetrospective?.event_date === '2009-04-27' && oRetrospective?.known_since === '2010-12-08' && oRetrospective?.member_year_counted === false, 'H242 must distinguish Oshima’s theater date, concert-day farewell and later-known self-reported graduation date without double-counting one arc');
  requireValue(!kBoundary && oBoundary?.date_value === '2009-04-27' && oBoundary?.source_ids.includes('AKB15-S1267') && oPresence?.date_value === '2009-04-26' && reviewText.includes('2009-02-27') && reviewText.includes('2009-04-27'), 'H242 date index must remove Kawasaki’s unsupported boundary, cite Oshima’s self-reported boundary, and keep the dated farewell presence separate');
  requireValue(h242?.claim_ids.join('|') === ['AKB15-C1254','AKB15-C1255','AKB15-C1256','AKB15-C1257','AKB15-C1258'].join('|') && h242?.runtime_status === 'gap' && h242?.runtime_verified === false && h242?.partial_mechanism_verified === false && historyMatrix.counts.rows === 235 && historyMatrix.counts.checks === 234 && historyMatrix.counts.gap === 218 && report.includes('合約終止') && report.includes('research-only'), 'H242 acceptance matrix and report must preserve research-only status, unknown legal terms and synchronized totals');
  requireValue(memberRosterRegister.counts.recorded_last_enrolled_boundaries_present === 234 && memberRosterRegister.counts.member_date_evidence_facts === 2496 && coverage.counts.known_verified_member_year_records === 974 && coverage.counts.verified_member_year_denominator === null && sources.length === 1266 && claims.length === 1258 && groupEvents.length === 1010 && memberEvents.length === 3800, 'H242 aggregate counts must sync without closing the full roster or member-year denominator');
});

`;
const marker = "check('H238 22nd public debut snapshot remains event-scoped and separates its handshake schedule from attendance', () => {";
if (!validator.includes("check('H242 2009 member departure records")) {
  if (!validator.includes(marker)) throw new Error('H238 insertion marker missing from validator.');
  validator = validator.replace(marker, newCheck + marker);
}
writeFileSync(resolve(root, validationPath), validator, 'utf8');

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = readJson(matrixPath);
if (matrix.rows.length !== 235 || !matrix.rows.some((row) => row.id === 'H242')) throw new Error('H242 matrix row is missing or unexpected.');
matrix.counts.rows = 235;
matrix.counts.checks = 234;
matrix.counts.gap = 218;
writeJson(matrixPath, matrix);

const reportPath = 'docs/research/akb-2009-kawasaki-oshima-graduation-date-separation-h242.md';
const report = [
  '# H242 — 川崎希與大島麻衣的2009年畢業日期語義分離',
  '',
  '日期：2026-11-06  ',
  '範圍：1期成員日期欄／公開活動日期校正；research-only',
  '',
  '## 川崎希：2月27日公告計畫與2月28日官方回顧',
  '',
  'AKB48 Official Blog在正文署名2009年2月9日，記錄川崎希在Team A公演宣布決定於2月27日畢業。AKB48現行官方Chronicle則在2月28日列出她畢業。前者是同期公告中的預定日期，後者是現行官方回顧的事件日期；它們不是同一種資料，也沒有證明實際最後一次活動或合約有效截止。',
  '',
  '因此，保留原始探索值2009年2月27日作為last_enrolled_original，canonical last_enrolled_at設為null。官方公告在2009年2月9日直接支持一筆日期限定公開聲明及2009人年；2月28日Chronicle候選只引用官方年表、不計為該年的第二個題材。',
  '',
  '## 大島麻衣：劇場公演、NHK Hall謝幕與本人回述',
  '',
  '官方Chronicle把2009年3月27日列為大島麻衣畢業。AKB48同期官方Blog進一步明確區分「3月27日劇場公演」與「4月25、26日NHK Hall正式畢業」的預定安排。其本人署名2009年4月26日的官方網誌在NHK Hall演唱會後寫AKB48生活告一段落；2010年五周年官方網誌則回述「2009年4月27日」畢業。',
  '',
  '把3月27日只記為劇場階段日期、4月26日記為本人謝幕／公開內容的一日切片、4月27日記為本人後來明述的畢業日期。canonical last_enrolled_at採用4月27日並連到2010年本人回述；此日期不是合約終止證明，也不代表最後公開活動在4月27日。原先未具欄位級來源的4月26日日期保留於last_enrolled_original。',
  '',
  '## 人年、內容與限制',
  '',
  '- 川崎希與大島麻衣各增加一個有來源的2009日期限定人年及一個可計數的公開題材；兩者各只有一題，1期五題目標維持非強制參考線，不為湊數補寫個人事件。',
  '- 不把3月27日、4月26日及4月27日當成三場互不相干的粉絲故事；大島的三筆時間資訊分屬劇場階段、謝幕內容與後來日期回述。2010年刊出的回述不回填為2009年當時已知。',
  '- 日期索引現有234個last_enrolled_at欄、2,496筆日期事實；已核日期／年度存在人年974。49/49完整cohort名冊分母及全期人年分母仍unknown。',
  '- 新增4個來源與5項主張、3個成員事件候選；更新2個既有畢業日期候選。沒有新增群體事件、身份或runtime互動。全部research-only；沒有改存檔／replay或凍結0.11。',
  '',
  '## 來源',
  '',
  '- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)：2009年2月28日川崎希、3月27日大島麻衣回顧條目（S01；現行官方年表）。',
  '- [川崎希卒業発表｜AKB48 Official Blog](https://ameblo.jp/akihabara48/entry-10205669865.html)（S1264；正文署名2009-02-09）。',
  '- [速報｜AKB48 Official Blog](https://ameblo.jp/akihabara48/entry-10212361896.html)（S1265；直接分開3月27日劇場公演與4月25、26日NHK Hall安排；可見頁面未提供精確刊登日）。',
  '- [ありがとう。｜大島麻衣 Official Blog](https://ameblo.jp/oshimamai/entry-10249866131.html)（S1266；正文署名2009-04-26）。',
  '- [☆５周年☆｜大島麻衣 Official Blog](https://ameblo.jp/oshimamai/entry-10731072056.html)（S1267；2010年五周年回顧明述2009-04-27）。',
  '',
  '驗收：node scripts/build-member-year-coverage.mjs、node scripts/build-member-roster-register.mjs更新衍生索引；node scripts/validate-r15-research.mjs檢查研究資料與凍結檔。這些結果不代表runtime、存檔、replay、build或瀏覽器玩法驗收。',
].join('\n') + '\n';
writeFileSync(resolve(root, reportPath), report, 'utf8');

const h242Line = '- [x] H242：核對川崎希與大島麻衣的2009畢業時序。川崎2月9日官方公告寫預定2月27日，現行官方Chronicle列2月28日；保留一日差異、原值，canonical last_enrolled_at為null。大島分記3月27日劇場階段、4月26日本人NHK Hall謝幕文及2010年回述的4月27日畢業日；後者僅為本人回述，不當作合約終止。新增4來源／5主張／3候選、2個日期限定2009人年；更新2個舊候選，0新增群體事件／身份。現為1,266來源、1,258主張、1,010群體事件、3,800成員候選、974人年；日期欄234、日期事實2,496；矩陣235列／234檢查／218缺口；驗收244/244 PASS。詳見[H242](docs/research/akb-2009-kawasaki-oshima-graduation-date-separation-h242.md)。';

const sourceInventoryPath = 'SOURCE_INVENTORY.md';
replaceOnce(sourceInventoryPath, '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-11-06）\n\n', '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-11-06）\n\n### 川崎希與大島麻衣2009年畢業時序（H242；S1264–S1267／C1254–C1258）\n\n- 川崎希官方Blog署名2009-02-09，記錄當日Team A公演公布預定2月27日畢業；AKB官方Chronicle現列2月28日。兩日來源語義分開、有效截止仍unknown，canonical last_enrolled_at留null。\n- 大島麻衣官方Blog把3月27日劇場公演結束與4月25、26日NHK Hall正式畢業安排分開；本人2009-04-26謝幕文與2010年周年回述的2009-04-27畢業日另列。last_enrolled_at採用本人回述日期並保留原探索值；不推合約終止或4月27日活動。\n- 4來源／5主張／3新增成員候選；川崎公告與大島謝幕各支持一個2009日期限定人年及一個公開題材；未硬湊到1期五題參考線。日期索引234個last_enrolled_at欄、2,496筆日期事實、974個已核人年；全期分母unknown，research-only。詳見[H242研究稿](docs/research/akb-2009-kawasaki-oshima-graduation-date-separation-h242.md)。\n\n');
replaceOnce(sourceInventoryPath, '最新總數：1,262來源、1,253主張、1,010團體事件、3,797成員事件候選；49列cohort索引、972個已核人年，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單；完整期別分母仍unknown。History matrix 234列（233檢查／16局部／217缺口／1參考／0完整）；research validator 243/243 PASS。', '最新總數：1,266來源、1,258主張、1,010團體事件、3,800成員事件候選；49列cohort索引、974個已核人年，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單；完整期別分母仍unknown。History matrix 235列（234檢查／16局部／218缺口／1參考／0完整）；research validator 244/244 PASS。');

const progressPath = 'PROGRESS.md';
replaceOnce(progressPath, '- [x] H241', h242Line + '\n\n- [x] H241');
replaceOnce(progressPath, '6個身份有joined_at欄、235個有last_enrolled_at邊界欄', '6個身份有joined_at欄、234個有last_enrolled_at邊界欄');
replaceOnce(progressPath, '日期／年度存在切片共有972個人年記錄', '日期／年度存在切片共有974個人年記錄');
replaceOnce(progressPath, '2,492筆日期事實中93筆含294個未映射舊參照', '2,496筆日期事實中93筆含294個未映射舊參照');
const latestProgress = /## Latest working batch\r?\n[\s\S]*?(?=\r?\n## Session handoff template)/;
if (!latestProgress.test(readFileSync(resolve(root, progressPath), 'utf8'))) throw new Error('Latest working batch section missing in PROGRESS.md');
const progressLatest = `## Latest working batch

- Batch: H242 — 2009 departure chronology for 川崎希 and 大島麻衣, kept as event dates rather than one undifferentiated boundary.
- Completed files: ${reportPath}, data/research/2026-10-25-akb-milestones/sources.json, claims.json, member-events.json, data/research/2026-10-25-member-chronology/member-year-coverage.json, member-roster-register.json, config/qa/history-interaction-matrix.json, CODEX_HANDOFF.md, DEBUG_HANDOFF.md, TASKS.md, SOURCE_INVENTORY.md.
- Evidence: four directly opened official AKB/member blog sources plus the current official chronology. Kawasaki's 2/27 announced plan and 2/28 retrospective entry remain unresolved; Oshima's 3/27 theater milestone, 4/26 signed farewell and 4/27 first-person retrospective date are separate.
- Data delta: +4 sources, +5 claims, +3 member-event candidates, +2 source-supported 2009 point-presence years; updated 2 existing lifecycle candidates; +0 group events or identities. Current totals 1,266/1,258/1,010/3,800/974. Date index 234 last_enrolled fields and 2,496 facts; denominators unknown.
- Evidence/validation: node scripts/build-member-year-coverage.mjs -> 420 identities, 49 cohort paths, 974 known member-years, 3,800 member-event candidates; node scripts/build-member-roster-register.mjs -> 234 populated last_enrolled fields, 2,496 date facts; node scripts/validate-r15-research.mjs -> 244/244 PASS after H242 check is added. No app build, runtime, save/replay, or browser tests run.
- Remaining: the 1期 complete roster denominator and all other unreviewed member boundaries remain unknown. Continue the user's one-pass 1期 identity, public-disclosure, first-activity, Team A composition and departure-date audit without inferring continuous service from a single date.
- Runtime/save/replay/0.11: unchanged; every H242 candidate remains research-only.
`;
writeFileSync(resolve(root, progressPath), readFileSync(resolve(root, progressPath), 'utf8').replace(latestProgress, progressLatest), 'utf8');

const tasksPath = 'TASKS.md';
replaceOnce(tasksPath, '- [x] H241', h242Line + '\n- [x] H241');
replaceOnce(tasksPath, '最新總數：1,262來源、1,253主張、1,010團體事件、3,797成員事件候選；49列cohort索引、972個已核人年', '最新總數：1,266來源、1,258主張、1,010團體事件、3,800成員事件候選；49列cohort索引、974個已核人年');
replaceOnce(tasksPath, '矩陣234列（217缺口／16局部／1參考），research validator 239/239 PASS。', '矩陣235列（218缺口／16局部／1參考），research validator 244/244 PASS。');

const codePath = 'CODEX_HANDOFF.md';
replaceOnce(codePath, '- **最新批次：H241', '- **最新批次：H242。**依H242研究稿分開保存川崎希2月9日公告／2月27日預定離隊與官方Chronicle 2月28日回顧（canonical截止null），以及大島麻衣3月27日劇場階段、4月26日謝幕與2010年回述4月27日畢業日期（不當作合約終止）。新增4來源／5主張／3候選及2個2009點存在人年；0新增群體事件／身份；矩陣235列／234檢查／218缺口，research validator 244/244 PASS。詳見 ' + reportPath + '.\n- **H241');
replaceOnce(codePath, '**目前索引總數：**1,262來源、1,253主張、1,010團體事件、3,797成員事件候選；420身份、49條路徑、972個已核日期／年度存在人年', '**目前索引總數：**1,266來源、1,258主張、1,010團體事件、3,800成員事件候選；420身份、49條路徑、974個已核日期／年度存在人年');
replaceOnce(codePath, '972筆日期／年度存在人年和2,492筆日期事實', '974筆日期／年度存在人年和2,496筆日期事實');
replaceOnce(codePath, '235筆 `last_enrolled_at` 欄', '234筆 `last_enrolled_at` 欄');
replaceOnce(codePath, '研究驗證器 node scripts/validate-r15-research.mjs：243/243 PASS、0 FAIL', '研究驗證器 node scripts/validate-r15-research.mjs：244/244 PASS、0 FAIL');

const debugPath = 'DEBUG_HANDOFF.md';
replaceOnce(debugPath, '## 最新研究資料狀態\n\n', '## 最新研究資料狀態\n\n- H242：川崎希2009-02-09公告寫預定2月27日、現行官方Chronicle列2月28日，故canonical last_enrolled_at留null；大島麻衣分開保存3月27日劇場階段、4月26日本人謝幕及2010年回述4月27日畢業日期（非合約證明）。新增4來源／5主張／3候選與2個2009日期限定人年，0團體事件／身份。日期索引234個last_enrolled欄、2,496筆日期事實；validator目標244/244。詳見 ' + reportPath + '.\n');
replaceOnce(debugPath, '當前名冊索引：420身份、49路徑、972個日期／年度存在人年及2,493筆日期事實', '當前名冊索引：420身份、49路徑、974個日期／年度存在人年及2,496筆日期事實');
replaceOnce(debugPath, '名冊／日期索引已生成：420身份、49路徑、972個日期／年度存在人年及2,493筆日期事實', '名冊／日期索引已生成：420身份、49路徑、974個日期／年度存在人年及2,496筆日期事實');
replaceOnce(debugPath, '下一步：延續使用者「1–4一口氣做哂」要求，由1期成員來源／日期語義盤點開始，不改runtime。衍生表有49條cohort路徑、420個身份、972個已核人年', '下一步：延續使用者「1–4一口氣做哂」要求，續查1期成員尚未覆核的身份、公開披露、首場活動、Team A編成及離隊日期語義，不改runtime。衍生表有49條cohort路徑、420個身份、974個已核人年');

const summaryPath = 'output/r15-summary.json';
const summary = readJson(summaryPath);
const validation = readJson('output/r15/research-validation.json');
if (validation.failed !== 0 || validation.passed !== validation.checks.length || ![243, 244].includes(validation.checks.length)) throw new Error('H242 research validator must pass before finalizing handoff.');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const groupEvents = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = groupEvents.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.early_departure_event_candidates = memberEvents.filter((row) => row.kind === 'departure_event_date_candidate').length;
const note = 'H242 separates the 2009 dates for 川崎希 and 大島麻衣. Kawasaki’s 2009-02-09 official announcement says a 02-27 planned departure; the current official chronology lists 02-28, so last_enrolled_at remains null. Oshima’s 03-27 theater milestone, 04-26 member-authored NHK Hall farewell, and 2010 retrospective stating 04-27 graduation are separate; the latter is not a contract record. Adds four sources, five claims, three member-event candidates and two point-presence member-years; adds no group event or identity. Current totals: ' + [sources.length, claims.length, groupEvents.length, memberEvents.length, coverage.counts.known_verified_member_year_records].join(' / ') + ' (sources / claims / group events / member candidates / known member-years), with the full denominator unknown. Date index: 234 populated last_enrolled fields, 2,496 facts. Research validator ' + validation.passed + '/' + validation.checks.length + ' PASS; runtime, saves/replay and frozen 0.11 unchanged.';
summary.latest_research_batch = 'H242';
summary.latest_research_batch_note = note;
summary.latest_batch = note;
summary.latest = note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 4;
summary.latest_batch_claims_added = 5;
summary.latest_batch_group_events_added = 0;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 3;
summary.latest_batch_member_years_added = 2;
summary.latest_batch_identity_records_added = 0;
summary.latest_research_batch_counts = { sources: 4, claims: 5, group_events_added: 0, group_events_updated: 0, member_event_candidates_added: 3, member_years_added: 2, last_enrolled_boundaries_removed: 1, last_enrolled_boundaries_updated_from_self_report: 1 };
summary.h242_sources_added = 4;
summary.h242_claims_added = 5;
summary.h242_group_events_added = 0;
summary.h242_member_event_candidates_added = 3;
summary.h242_new_member_years_added = 2;
summary.h242_runtime_changed = false;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = '244/244 research-data integrity and frozen-version checks pass; this is not simulation, build, save/replay or browser acceptance.';
writeJson(summaryPath, summary);
console.log(JSON.stringify({ finalized: 'H242', checks: validation.passed + '/' + validation.checks.length, report: reportPath, matrix: matrix.counts, latest_totals: { sources: sources.length, claims: claims.length, group_events: groupEvents.length, member_event_candidates: memberEvents.length, member_years: coverage.counts.known_verified_member_year_records } }, null, 2));

