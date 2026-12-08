import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(path.resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(path.resolve(root, file), text, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
const coverage = JSON.parse(read('data/research/2026-10-25-member-chronology/member-year-coverage.json'));
const expected = { passed: 319, failed: 0, sources: 1369, claims: 1377, events: 1072, members: 3990, rows: 305, checks: 304, gaps: 288 };
if (validation.passed !== expected.passed || validation.failed !== expected.failed || summary.sources !== expected.sources ||
    summary.claims !== expected.claims || summary.group_event_research_rows !== expected.events || summary.member_event_candidates !== expected.members ||
    summary.history_matrix_rows !== expected.rows || summary.history_matrix_checks !== expected.checks || summary.history_matrix_gaps !== expected.gaps ||
    coverage.counts.source_member_event_candidate_rows !== expected.members || coverage.counts.known_verified_member_year_records !== 989 ||
    coverage.counts.verified_member_year_denominator !== null) {
  throw new Error('H317 status sync requires the current validated corpus and unknown full denominator.');
}
const shinoYear = coverage.member_years.find((row) => row.member_id === 'akb-person:fa184c895afe' && row.year === 2009);
if (shinoYear?.counted_topic_count !== 7 || !shinoYear.counted_topic_ids.includes('akb_2009_kohaku_rehearsal_press_encounter')) {
  throw new Error('H317 篠田麻里子 2009 topic row does not reconcile.');
}

const statusFiles = ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'];
const backupDir = path.resolve(root, 'output/r15/backups/h317-status-before');
mkdirSync(backupDir, { recursive: false });
for (const file of statusFiles) {
  const target = path.resolve(backupDir, file.replaceAll('/', '__'));
  mkdirSync(path.dirname(target), { recursive: true });
  copyFileSync(path.resolve(root, file), target);
}

const latest = '- **最新批次：H317；指定研究validator 319/319 PASS。**新增日刊スポーツ同期報道搜尋索引摘錄（原文cache miss）與ガラスガール2025年直讀的第一人稱記者回顧；前者報2009-12-29紅白彩排，後者回憶大晦日前數日的篠田麻里子「イナバ物置」記者會片段。確切引句日期只保留2009年份精度；不可把索引「100人以上」當精確人數，亦不可讓2009玩家預先取得2025年才刊出的回憶。新增2來源／2主張／1團體事件／1個人題材；篠田@2009為6→7；0新身份／人年／履歷日期事實。總數1,369／1,377／1,072／3,990；989已核人年、完整分母unknown、2,586日期事實；matrix 305／304／288 gap／16 partial／1 reference／0 full。研究稿[H317](docs/research/akb-2009-kohaku-rehearsal-press-encounter-h317.md)。research-only，runtime／存檔／replay／凍結0.11未改。下一步：查2009-12-31實際紅白播出的一手節目資料與具名cast；不得把彩排報道、預告名單與本番名單互相替代。';
const progressLine = '- [x] H317（2026-11-15）：日刊スポーツ同期搜尋索引摘錄（直頁cache miss）把第60回紅白彩排列於2009-12-29、NHKホール；ガラスガール2025直讀記者回顧作者第一人稱回述大晦日前數日的彩排與記者會，記下篠田麻里子「イナバ物置」一語。索引「100人以上」不作精確人數；引句日期只存2009年份、2025回顧不能倒灌成2009玩家已知。新增2來源／2主張／1團體事件／1個人題材；篠田@2009為6→7，0身份／新人年／履歷日期事實。總數1,369／1,377／1,072／3,990；989已核人年、完整分母unknown、2,586日期事實；matrix 305／304／288 gap／16 partial／1 reference／0 full；指定研究validator 319/319 PASS。故事入口仍是research-only，未改runtime／存檔／replay／凍結0.11。詳見[H317研究稿](docs/research/akb-2009-kohaku-rehearsal-press-encounter-h317.md)。';
const taskSection = `### 2009年末NHK紅白彩排與記者會回憶（H317；S1369–S1370／C1376–C1377）

- [日刊スポーツ同期報道](https://www.nikkansports.com/entertainment/news/f-et-tp0-20091229-580762.html)只取得搜尋索引摘錄，原文cache miss；索引稱第60回紅白彩排於12/29在NHKホール等地進行。索引中的「100人以上」是概數，不作最終cast或精確人數。[ガラスガール](https://glassgirl.info/article/post-29650/2/)於2025-09-02直讀的犬飼華回顧，記者以第一人稱回憶大晦日前數日採訪，記下記者會上的篠田麻里子「イナバ物置」一語。
- 引句只存2009年份精度，因回顧未給具體日；引句透過2025文章可知，不能提前成2009即時玩家知識。新增2來源／2主張／1團體事件／篠田麻里子@2009一個共享題材（6→7）；0身份／新人年／履歷日期。100人以上不當精確數；不推完整名單或普遍反應。
- 總數1,369／1,377／1,072／3,990；matrix 305／304／288 gap／16 partial／1 reference／0 full；validator 319/319 PASS。research-only；[H317研究稿](docs/research/akb-2009-kohaku-rehearsal-press-encounter-h317.md)。

`;
const sourceSection = `### 2009年末NHK紅白彩排與記者會回憶（H317；S1369–S1370／C1376–C1377）

- 日刊スポーツ同期搜尋索引只支持其報道的2009-12-29彩排與NHKホール等場地，直頁cache miss；「100人以上」不轉成精確出席／演出人數。ガラスガール2025年回顧直讀，作者自述採訪2009年末彩排，回憶記者會上的篠田麻里子短句「イナバ物置」。
- 新增2來源／2主張／1團體事件／1個人topic（篠田@2009由6→7）；0新增身份／人年／履歷日期事實。引句只取年份精度、知道時間為2025年，未接runtime。詳見[H317研究稿](docs/research/akb-2009-kohaku-rehearsal-press-encounter-h317.md)。

`;

{
  const lines = read('CODEX_HANDOFF.md').split(/(?<=\n)/);
  const current = lines.findIndex((line) => line.startsWith('- **最新批次：H316；'));
  if (current < 0 || lines.some((line) => line.startsWith('- **最新批次：H317；'))) throw new Error('CODEX_HANDOFF H316 entry missing or H317 already synchronized.');
  lines[current] = lines[current].replace('- **最新批次：', '- **上一批：');
  lines.splice(current, 0, latest + '\n');
  write('CODEX_HANDOFF.md', lines.join(''));
}
{
  const lines = read('DEBUG_HANDOFF.md').split(/(?<=\n)/);
  const current = lines.findIndex((line) => line.startsWith('- **H316 research-only；'));
  if (current < 0 || lines.some((line) => line.startsWith('- **H317 research-only；'))) throw new Error('DEBUG_HANDOFF H316 entry missing or H317 already synchronized.');
  lines[current] = lines[current].replace('- **H316 research-only；', '- **上一批H316 research-only；');
  lines.splice(current, 0, '- **H317 research-only；指定研究validator 319/319 PASS。**日刊スポーツ2009-12-29同期報道只見搜尋索引、直頁cache miss；ガラスガール2025直讀作者第一人稱回憶，提到2009年末篠田麻里子在記者會的「イナバ物置」一語。同期索引概數不當精確cast；引句事件日只保留年份，2025來源不得倒灌成2009玩家知識。新增2來源／2主張／1團體事件／1個人題材；篠田@2009 6→7；0身份／新年／履歷日期事實。總數1,369／1,377／1,072／3,990；matrix 305／304／288 gap／16 partial／1 reference／0 full，完整分母unknown。research-only，runtime／存檔／replay／凍結0.11未改；詳見[H317稿](docs/research/akb-2009-kohaku-rehearsal-press-encounter-h317.md)。\n');
  write('DEBUG_HANDOFF.md', lines.join(''));
}
{
  const lines = read('README.md').split(/(?<=\n)/);
  const status = lines.findIndex((line) => line.startsWith('> 研究狀態（2026-11-15）：'));
  const index = lines.findIndex((line) => line.startsWith('研究資料索引更新至2026-11-15，歷史事件資料截止'));
  if (status < 0 || index < 0) throw new Error('README current research status lines missing.');
  lines[status] = '> 研究狀態（2026-11-15）：R15累積1,369來源、1,377主張、1,072團體事件、3,990成員事件候選；420身份、49條路徑、989個已核人年、2,586筆日期事實。完整名冊與人年分母仍unknown。H317為2009年末紅白彩排／記者會研究；篠田麻里子題材的引句由2025年記者回憶提供，年份精度及玩家知悉時間均保留。matrix 305列（304檢查／288 gap／16 partial／1 reference／0 full）；指定研究validator 319/319 PASS。research-only，runtime／存檔／replay／凍結0.11未改。\n';
  lines[index] = '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H317串接日刊スポーツ同期搜尋索引（原文cache miss）與ガラスガール2025年直讀記者回顧，研究2009紅白彩排與篠田麻里子記者會回憶；沒有用「100人以上」製作精確名單，也未把2025回憶倒灌至2009玩家。總數1,369來源、1,377主張、1,072團體事件、3,990成員候選；989已核人年、2,586日期事實，完整分母unknown。History matrix 305列（304檢查／288 gap／16 partial／1 reference／0 full）；研究validator 319/319 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H317研究稿](docs/research/akb-2009-kohaku-rehearsal-press-encounter-h317.md)。\n';
  write('README.md', lines.join(''));
}
{
  let text = read('PROGRESS.md');
  if (text.includes('- [x] H317（2026-11-15）')) throw new Error('PROGRESS H317 already synchronized.');
  const index = text.indexOf('- [x] H316（2026-11-15）');
  if (index < 0) throw new Error('PROGRESS H316 entry missing.');
  text = text.slice(0, index) + progressLine + '\n' + text.slice(index);
  write('PROGRESS.md', text);
}
{
  let text = read('TASKS.md');
  if (text.includes('（H317；S1369–S1370／C1376–C1377）')) throw new Error('TASKS H317 already synchronized.');
  const index = text.indexOf('### 2009-12-25《MUSIC STATION SUPER LIVE》');
  if (index < 0) throw new Error('TASKS H316 section missing.');
  text = text.slice(0, index) + taskSection + text.slice(index);
  write('TASKS.md', text);
}
{
  let text = read('SOURCE_INVENTORY.md');
  if (text.includes('（H317；S1369–S1370／C1376–C1377）')) throw new Error('SOURCE_INVENTORY H317 already synchronized.');
  const index = text.indexOf('### 2009-12-25《MUSIC STATION SUPER LIVE》');
  if (index < 0) throw new Error('SOURCE_INVENTORY H316 section missing.');
  text = text.slice(0, index) + sourceSection + text.slice(index);
  write('SOURCE_INVENTORY.md', text);
}

summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = '319/319 PASS, 0 FAIL; specified R15 research-data validator only, not simulation tests or browser playability.';
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  member_years_with_at_least_two_topics_legacy_baseline: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
};
write('output/r15-summary.json', JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify({ batch: 'H317', validator: `${validation.passed}/${validation.passed + validation.failed}`, files: statusFiles.length, backupDir }, null, 2));
