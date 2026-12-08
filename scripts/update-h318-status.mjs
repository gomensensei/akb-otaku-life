import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(path.resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(path.resolve(root, file), text, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
const coverage = JSON.parse(read('data/research/2026-10-25-member-chronology/member-year-coverage.json'));
const expected = { passed: 320, failed: 0, sources: 1370, claims: 1378, events: 1072, members: 3990, rows: 306, checks: 305, gaps: 289 };
if (validation.passed !== expected.passed || validation.failed !== expected.failed || summary.sources !== expected.sources ||
    summary.claims !== expected.claims || summary.group_event_research_rows !== expected.events || summary.member_event_candidates !== expected.members ||
    summary.history_matrix_rows !== expected.rows || summary.history_matrix_checks !== expected.checks || summary.history_matrix_gaps !== expected.gaps ||
    coverage.counts.source_member_event_candidate_rows !== expected.members || coverage.counts.known_verified_member_year_records !== 989 ||
    coverage.counts.verified_member_year_denominator !== null) throw new Error('H318 status sync requires the validated corpus and unknown full denominator.');

const files = ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'];
const backupDir = path.resolve(root, 'output/r15/backups/h318-status-before-retry');
mkdirSync(backupDir, { recursive: false });
for (const file of files) {
  const target = path.resolve(backupDir, file.replaceAll('/', '__'));
  mkdirSync(path.dirname(target), { recursive: true });
  copyFileSync(path.resolve(root, file), target);
}

const latest = '- **最新批次：H318；指定研究validator 320/320 PASS。**ORICON 2009-12-31 23:55會後報道直讀第60回紅白在NHKホール舉行，稱AKB48以「72人編成」演出；更新既有2010-01-01官方成員署名回顧的同一個2009-12-31團體事件。新增1來源／1主張／更新1團體事件／0成員候選／人年／身份／履歷日期事實。72只保留為媒體報述，不推具名名單或AKB／姊妹團分項；H317 12/29彩排索引的「100人以上」概數是另一日期階段，兩數不合併。總數1,370／1,378／1,072／3,990；989已核人年、完整分母unknown、2,586日期事實；matrix 306／305／289 gap／16 partial／1 reference／0 full。H318新增內容及玩家收看分支仍research-only，未接runtime／存檔／replay，凍結0.11未改。詳見[H318研究稿](docs/research/akb-2009-kohaku-broadcast-72-formation-h318.md)。下一步：查2009紅白節目層級的一手官方資料與公開播送入口；若無具名cast來源，保留group-only。';
const progressLine = '- [x] H318（2026-11-15）：ORICON 2009-12-31 23:55會後報道直讀第60回NHK紅白本番，稱AKB48以「紅白史上最多の72人編成」演出；補強既有官方成員署名帖回述的團體表演及曲目。新增1來源／1主張並更新同一事件，新增0事件列／成員候選／人年／身份／日期事實；72未轉為具名或組別名單。與H317 12/29彩排索引的「100人以上」分開記錄，不推為同一範圍。總數1,370／1,378／1,072／3,990；989已核人年、完整分母unknown、2,586日期事實；matrix 306／305／289 gap／16 partial／1 reference／0 full；研究validator 320/320 PASS。玩家看直播、錯過或後來得知仍是research-only提案，未改runtime／存檔／replay／凍結0.11。詳見[H318研究稿](docs/research/akb-2009-kohaku-broadcast-72-formation-h318.md)。';
const section = `### 2009-12-31第60回NHK紅白本番與72人編成報道（H318；S1371／C1378；更新既有事件）

- [ORICON同期會後報道](https://www.oricon.co.jp/news/72117/full/)於2009-12-31 23:55直讀，報第60回紅白當日在渋谷NHKホール舉行，並稱AKB48以「紅白史上最多の72人編成」演出。既有[AKB48官方新年網誌](https://www.akb48.co.jp/news/detailpage/6181)由9期研究生高松恵理署名，回述《RIVERサプライズ！紅白Remix》與研究生參與《涙サプライズ！》，但沒有完整cast。
- 新增1來源／1主張，更新同一個2009-12-31團體事件；新增0團體事件／成員題材／身份／人年／履歷日期。72是媒體報述，不補名單或AKB／姊妹團分項。H317的12/29彩排索引「100人以上」與本番72人分開保存。
- 總數1,370／1,378／1,072／3,990；matrix 306／305／289 gap／16 partial／1 reference／0 full；validator 320/320 PASS。玩家接觸路徑research-only；詳見[H318研究稿](docs/research/akb-2009-kohaku-broadcast-72-formation-h318.md)。

`;

{
  const lines = read('CODEX_HANDOFF.md').split(/(?<=\n)/);
  if (!lines.some((line) => line.startsWith('- **最新批次：H318；'))) {
    const current = lines.findIndex((line) => line.startsWith('- **最新批次：H317；'));
    if (current < 0) throw new Error('CODEX_HANDOFF H317 entry missing.');
    lines[current] = lines[current].replace('- **最新批次：', '- **上一批：');
    lines.splice(current, 0, latest + '\n');
    write('CODEX_HANDOFF.md', lines.join(''));
  }
}
{
  const lines = read('DEBUG_HANDOFF.md').split(/(?<=\n)/);
  if (!lines.some((line) => line.startsWith('- **H318 research-only；'))) {
    const current = lines.findIndex((line) => line.startsWith('- **H317 research-only；'));
    if (current < 0) throw new Error('DEBUG_HANDOFF H317 entry missing.');
    lines[current] = lines[current].replace('- **H317 research-only；', '- **上一批H317 research-only；');
    lines.splice(current, 0, '- **H318 research-only；指定研究validator 320/320 PASS。**ORICON 2009-12-31會後報道直讀，報AKB48在本番以「72人編成」演出；更新既有2009年團體演出列，不加成員cast。官方2010-01-01高松恵理署名回顧另證歌名及研究生群體參與，但不列完整名單。新增1來源／1主張／更新1事件；0成員／人年／身份／日期事實。72不拆姓名或AKB／姐妹團組成；H317彩排索引的「100人以上」另屬12/29與不同報道。總數1,370／1,378／1,072／3,990；matrix 306／305／289 gap／16 partial／1 reference／0 full，完整分母unknown。research-only，runtime／存檔／replay／凍結0.11未改；詳見[H318稿](docs/research/akb-2009-kohaku-broadcast-72-formation-h318.md)。\n');
    write('DEBUG_HANDOFF.md', lines.join(''));
  }
}
{
  const lines = read('README.md').split(/(?<=\n)/);
  const status = lines.findIndex((line) => line.startsWith('> 研究狀態（2026-11-15）：'));
  const index = lines.findIndex((line) => line.startsWith('研究資料索引更新至2026-11-15，歷史事件資料截止'));
  if (status < 0 || index < 0) throw new Error('README current research status lines missing.');
  lines[status] = '> 研究狀態（2026-11-15）：R15累積1,370來源、1,378主張、1,072團體事件、3,990成員事件候選；420身份、49條路徑、989個已核人年、2,586筆日期事實。完整名冊與人年分母仍unknown。H318以ORICON同期會後報道補充2009紅白「72人編成」，但沒有具名名單或組別拆分。H317彩排索引「100人以上」另列，不能與本番數字合併。matrix 306列（305檢查／289 gap／16 partial／1 reference／0 full）；指定研究validator 320/320 PASS。research-only，runtime／存檔／replay／凍結0.11未改。\n';
  lines[index] = '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H318以ORICON 2009-12-31會後報道確認紅白本番與其「72人編成」報述，補強既有AKB官方成員署名帖的演出回顧；72不推成具名cast或組別人數。H317的12/29彩排索引「100人以上」保持分開。總數1,370來源、1,378主張、1,072團體事件、3,990成員候選；989已核人年、2,586日期事實，完整分母unknown。History matrix 306列（305檢查／289 gap／16 partial／1 reference／0 full）；研究validator 320/320 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H318研究稿](docs/research/akb-2009-kohaku-broadcast-72-formation-h318.md)。\n';
  write('README.md', lines.join(''));
}
{
  let text = read('PROGRESS.md');
  if (!text.includes('- [x] H318（2026-11-15）')) {
    const index = text.indexOf('- [x] H317（2026-11-15）');
    if (index < 0) throw new Error('PROGRESS H317 entry missing.');
    text = text.slice(0, index) + progressLine + '\n' + text.slice(index);
    write('PROGRESS.md', text);
  }
}
{
  let text = read('TASKS.md');
  if (text.includes('（H318；S1371／C1378；更新既有事件）')) throw new Error('TASKS H318 already synchronized.');
  const index = text.indexOf('### 2009年末NHK紅白彩排與記者會回憶');
  if (index < 0) throw new Error('TASKS H317 section missing.');
  text = text.slice(0, index) + section + text.slice(index);
  write('TASKS.md', text);
}
{
  let text = read('SOURCE_INVENTORY.md');
  if (text.includes('（H318；S1371／C1378；更新既有事件）')) throw new Error('SOURCE_INVENTORY H318 already synchronized.');
  const index = text.indexOf('### 2009年末NHK紅白彩排與記者會回憶');
  if (index < 0) throw new Error('SOURCE_INVENTORY H317 section missing.');
  text = text.slice(0, index) + section + text.slice(index);
  write('SOURCE_INVENTORY.md', text);
}

summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = '320/320 PASS, 0 FAIL; specified R15 research-data validator only, not simulation tests or browser playability.';
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
};
write('output/r15-summary.json', JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify({ batch: 'H318', validator: `${validation.passed}/${validation.passed + validation.failed}`, files: files.length, backupDir }, null, 2));
