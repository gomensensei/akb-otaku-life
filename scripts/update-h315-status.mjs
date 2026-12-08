import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const summaryPath = path.resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
const validation = JSON.parse(readFileSync(path.resolve(root, 'output/r15/research-validation.json'), 'utf8'));
const coverage = JSON.parse(readFileSync(path.resolve(root, 'data/research/2026-10-25-member-chronology/member-year-coverage.json'), 'utf8'));
if (validation.passed !== 317 || validation.failed !== 0 || summary.sources !== 1365 || summary.claims !== 1373 ||
    summary.group_event_research_rows !== 1070 || summary.member_event_candidates !== 3989 ||
    summary.history_matrix_rows !== 303 || summary.history_matrix_checks !== 302 || summary.history_matrix_gaps !== 286 ||
    coverage.counts.known_verified_member_year_records !== 989 || coverage.counts.verified_member_year_denominator !== null ||
    coverage.counts.source_member_event_candidate_rows !== 3989 || coverage.counts.member_years_with_at_least_two_topics_legacy_baseline !== 694) {
  throw new Error('H315 status sync requires the verified 317/317 result and reconciled aggregate counts.');
}

const relativeFiles = ['CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','TASKS.md','PROGRESS.md','SOURCE_INVENTORY.md','output/r15-summary.json'];
const backupDir = path.resolve(root, 'output/r15/backups/h315-status-before');
mkdirSync(backupDir, { recursive: false });
for (const relative of relativeFiles) copyFileSync(path.resolve(root, relative), path.resolve(backupDir, relative.replaceAll('/', '__')));
const read = (relative) => readFileSync(path.resolve(root, relative), 'utf8');
const write = (relative, value) => writeFileSync(path.resolve(root, relative), value, 'utf8');

const latest = '- **最新批次：H315；指定研究validator 317/317 PASS。**直讀AKB48 Official Blog，補入《RIVER》全国握手會大阪（12/12）、福岡（12/13）兩站各12名預定成員與公告時間；官方日期索引只作同名公告列於12/7的日期線索，索引正文未讀。24個地點名額均屬原有16名不同候選的子集，故只更新既有巡迴及12筆scheduled-only候選。新增2來源／1主張／0新團體事件／0新候選／0完成topic／人年／身份／日期。總數1,365／1,373／1,070／3,989；989已核人年、完整分母unknown、2,586日期事實；matrix 303／302／286 gap／16 partial／1 reference／0 full。官方「全国握手会終了！」和大阪事後報告內文仍未取回；不推成活動完成或實際出席。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H315研究稿](docs/research/akb-2009-river-osaka-fukuoka-planned-rosters-h315.md)。下一步：續找可靠事後記錄；若無可讀正文，保留scheduled-only並轉查其他2009公開工作。';
const latestDebug = '- **H315 research-only；指定研究validator 317/317 PASS。**AKB48 Official Blog 直讀大阪／福岡兩站預定名單與時間；兩組名單均為既存16人候選的子集，12筆候選只增planned appearances，均維持member_year_counted=false。另以官方搜尋索引摘錄保存公告日期關聯，Blog正文無刊出日期；索引與事後報告內文未能直接取回。總數1,365／1,373／1,070／3,989；matrix 303／302／286 gap／16 partial／1 reference／0 full，分母unknown。沒有新增已完成成員topic／人年／身份／日期；runtime／存檔／replay／凍結0.11未改。見[H315稿](docs/research/akb-2009-river-osaka-fukuoka-planned-rosters-h315.md)。';
const progressLine = '- [x] H315（2026-11-15）：AKB48 Official Blog直讀《RIVER》全国握手會大阪、福岡預定時間及各12人名單；官方日期索引搜尋摘錄把同名公告列於12/7，但Blog正文沒有刊出日期。兩站預定名單均為H313原16人聯集的子集；更新既有巡迴事件與12個scheduled-only候選，新增2來源／1主張／0新事件／0新候選／0完成topic／人年／身份／日期事實。總數1,365／1,373／1,070／3,989；989已核人年、完整分母unknown、2,586日期事實；matrix 303／302／286 gap／16 partial／1 reference／0 full；validator 317/317 PASS。官方「全国握手会終了！」與大阪事後報告內文未取回，活動及實際出席仍未核實；research-only，未改runtime／存檔／replay／凍結0.11。詳見[H315研究稿](docs/research/akb-2009-river-osaka-fukuoka-planned-rosters-h315.md)。';
const taskSection = '### 2009-12-12／13《RIVER》大阪・福岡預定成員名單（H315；S1365–S1366／C1373）\n\n' +
  '- [AKB48 Official Blog正文](https://ameblo.jp/akihabara48/entry-10405598685.html)直讀大阪千里セルシー與福岡ホークスタウンモール的預定時間；兩站均列12名預定成員。公告明言名單可能臨時變動。Blog正文無刊出日期；官方[日期索引](https://www.akb48.co.jp/news/?date=2009-12-13)搜尋摘錄把完全相同標題列於12月7日，但索引頁本輪直連cache miss，僅作日期關聯。\n' +
  '- 兩份12人 roster 都是H313原有16人去重集合的子集；更新同一個六站巡迴與12筆既有scheduled-only候選，新增0個候選、人年、完成topic或日期事實。不能推成最終出席或大阪／福岡已完成。\n' +
  '- 新增2來源／1主張；總數1,365／1,373／1,070／3,989；matrix 303／302／286 gap／16 partial／1 reference／0 full；validator 317/317 PASS。H315 research-only；見[研究稿](docs/research/akb-2009-river-osaka-fukuoka-planned-rosters-h315.md)。\n\n';
const inventorySection = '### 2009-12-12／13《RIVER》大阪・福岡預定Roster補全（H315；S1365–S1366／C1373）\n\n' +
  '- [AKB48 Official Blog](https://ameblo.jp/akihabara48/entry-10405598685.html)直讀兩地預定時間及各12人名單；成員名單可能臨時變更。官方日期索引搜尋摘錄把同名公告列於12月7日，日期只作索引證據，Blog正文不顯示刊出日。\n' +
  '- 名單均包含在H313原有16名去重候選內，未增加候選、人年或完成topic；大阪、福岡仍是scheduled-only，因事後報告正文未取回。\n' +
  '- 詳見[H315研究稿](docs/research/akb-2009-river-osaka-fukuoka-planned-rosters-h315.md)。\n\n';

{
  const lines = read('CODEX_HANDOFF.md').split(/(?<=\n)/);
  const index = lines.findIndex((line) => line.startsWith('- **最新批次：H314；'));
  if (index < 0) throw new Error('CODEX_HANDOFF H314 latest entry missing');
  const previous = lines[index].replace('- **最新批次：', '- **上一批：');
  lines.splice(index, 1, latest + '\n', previous);
  write('CODEX_HANDOFF.md', lines.join(''));
}
{
  const lines = read('DEBUG_HANDOFF.md').split(/(?<=\n)/);
  const index = lines.findIndex((line) => line.startsWith('- **H314 research-only；'));
  if (index < 0) throw new Error('DEBUG_HANDOFF H314 latest entry missing');
  lines.splice(index, 1, latestDebug + '\n');
  write('DEBUG_HANDOFF.md', lines.join(''));
}
{
  const lines = read('README.md').split(/(?<=\n)/);
  const statusIndex = lines.findIndex((line) => line.startsWith('> 研究狀態（2026-11-15）：'));
  const indexIndex = lines.findIndex((line) => line.startsWith('研究資料索引更新至2026-11-15，歷史事件資料截止'));
  if (statusIndex < 0 || indexIndex < 0) throw new Error('README research status or index line missing');
  lines[statusIndex] = '> 研究狀態（2026-11-15）：R15累積1,365來源、1,373主張、1,070團體事件、3,989成員事件候選；420身份、49條路徑、989個已核人年、2,586筆日期事實。完整名冊與人年分母仍unknown。H315補入大阪／福岡兩站預定時間與名單，但仍未證事後完成或實際出席。matrix 303列（302檢查／286 gap／16 partial／1 reference／0 full）；指定研究validator 317/317 PASS。新增資料為research-only，runtime／存檔／replay／凍結0.11未改。\n';
  lines[indexIndex] = '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H315補齊《RIVER》全国握手會六站各自的官方預定 roster；大阪與福岡各12人，均為原16名去重候選的子集。AKB48「全国握手会終了！」標題雖列於官方索引，正文與大阪事後報告仍未取回，不能推稱全部完成或實際出席。累計1,365來源、1,373主張、1,070團體事件、3,989成員候選；989已核人年、2,586日期事實，完整人年分母unknown。History matrix 303列（302檢查／286 gap／16 partial／1 reference／0 full）；研究validator 317/317 PASS。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H315研究稿](docs/research/akb-2009-river-osaka-fukuoka-planned-rosters-h315.md)。\n';
  write('README.md', lines.join(''));
}
{
  let text = read('PROGRESS.md');
  if (!text.includes('- [x] H315（2026-11-15）')) {
    const index = text.indexOf('- [x] H314（2026-11-15）');
    if (index < 0) throw new Error('PROGRESS H314 entry missing');
    text = text.slice(0, index) + progressLine + '\n' + text.slice(index);
  }
  write('PROGRESS.md', text);
}
{
  let text = read('TASKS.md');
  if (!text.includes('(H315；S1365–S1366／C1373)')) {
    const index = text.indexOf('### 2009-12-07 Team A公演公布四名成員事務所移籍');
    if (index < 0) throw new Error('TASKS H314 section missing');
    text = text.slice(0, index) + taskSection + text.slice(index);
  }
  write('TASKS.md', text);
}
{
  let text = read('SOURCE_INVENTORY.md');
  if (!text.includes('(H315；S1365–S1366／C1373)')) {
    const index = text.indexOf('### 2009-12-07 Team A公演中的事務所移籍公告');
    if (index < 0) throw new Error('SOURCE_INVENTORY H314 section missing');
    text = text.slice(0, index) + inventorySection + text.slice(index);
  }
  write('SOURCE_INVENTORY.md', text);
}

summary.research_validation_passed = 317;
summary.research_validation_failed = 0;
summary.research_validation_note = '317/317 PASS, 0 FAIL; specified R15 research-data validator only, not simulation tests or browser playability.';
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
console.log('H315 status and handoff synchronized; validator 317/317 PASS; backup: ' + backupDir);
