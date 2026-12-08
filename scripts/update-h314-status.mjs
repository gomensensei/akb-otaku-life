import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const summaryPath = path.resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
const validation = JSON.parse(readFileSync(path.resolve(root, 'output/r15/research-validation.json'), 'utf8'));
const coverage = JSON.parse(readFileSync(path.resolve(root, 'data/research/2026-10-25-member-chronology/member-year-coverage.json'), 'utf8'));
if (validation.passed !== 316 || validation.failed !== 0 || summary.sources !== 1363 || summary.claims !== 1372 ||
    summary.group_event_research_rows !== 1070 || summary.member_event_candidates !== 3989 ||
    summary.history_matrix_rows !== 303 || summary.history_matrix_checks !== 302 || summary.history_matrix_gaps !== 286 ||
    coverage.counts.known_verified_member_year_records !== 989 || coverage.counts.verified_member_year_denominator !== null ||
    coverage.counts.source_member_event_candidate_rows !== 3989 || coverage.counts.member_years_with_at_least_two_topics_legacy_baseline !== 694) {
  throw new Error('H314 status sync requires the verified 316/316 result and reconciled aggregate counts.');
}

const relativeFiles = ['CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','TASKS.md','PROGRESS.md','SOURCE_INVENTORY.md','output/r15-summary.json'];
const backupDir = path.resolve(root, 'output/r15/backups/h314-status-before');
mkdirSync(backupDir, { recursive: false });
for (const relative of relativeFiles) {
  copyFileSync(path.resolve(root, relative), path.resolve(backupDir, relative.replaceAll('/', '__')));
}
const read = (relative) => readFileSync(path.resolve(root, relative), 'utf8');
const write = (relative, value) => writeFileSync(path.resolve(root, relative), value, 'utf8');

const latest = '- **最新批次：H314；指定研究validator 316/316 PASS。**AKB48官方新聞直讀2009-12-07 Team A公演期間宣布高城亜樹／ワタナベエンターテインメント、佐藤すみれ／ホリプロ、中田ちさと與仲谷明香／Mousa四項移籍消息。只記公告日與所述配對，不推生效日、出席或職涯結果；四人已核2009人年各新增一個共享職涯topic（高城2→3、佐藤2→3、中田2→3、仲谷1→2）。新增1來源／1主張／1事件／4成員題材；0身份／人年／生效日期。總數1,363／1,372／1,070／3,989；989已核人年、完整分母unknown、2,586日期事實；matrix 303／302／286 gap／16 partial／1 reference／0 full。逐列重算「至少兩題」比較值為694；原彙總692與當時列數693不一致，已校正彙總。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H314研究稿](docs/research/akb-2009-team-a-agency-affiliation-announcements-h314.md)。下一步：續查H313所列2009-12-12／13「大阪握手會」「全国握手会終了！」的可讀正文；不足時保留scheduled-only。';
const debugLatest = '- **H314 research-only；指定研究validator 316/316 PASS。**官方2009-12-07新聞確認四名成員的事務所移籍公告，沒有確認生效日期或本人出席該場Team A公演。四個已核2009人年各加一共享職涯topic；無新身份／人年／生效日期。總數1,363／1,372／1,070／3,989；matrix 303／302／286 gap／16 partial／1 reference／0 full，分母unknown。row-level legacy至少兩題比較值694；修正原彙總692（既有列數693）。runtime／存檔／replay／凍結0.11未改；見[H314稿](docs/research/akb-2009-team-a-agency-affiliation-announcements-h314.md)。';
const progressLine = '- [x] H314（2026-11-15）：AKB48官方新聞直讀2009-12-07 Team A公演期間公布高城亜樹／ワタナベエンターテインメント、佐藤すみれ／ホリプロ、中田ちさと與仲谷明香／Mousa四項移籍消息。只確認公告與配對，不推生效日、本人出席或職涯結果。四人已有已核2009人年，各加1共享職涯topic：2→3、2→3、2→3、1→2。新增1來源／1主張／1團體事件／4個個人題材；0身份／人年／生效日期。總數1,363／1,372／1,070／3,989；989已核人年、完整分母unknown、2,586日期事實；matrix 303／302／286 gap／16 partial／1 reference／0 full；研究validator 316/316 PASS。 row-level「至少兩題」值694；發現並校正原彙總692與既存逐列693的落差。research-only，未改runtime／存檔／replay／凍結0.11。詳見[H314研究稿](docs/research/akb-2009-team-a-agency-affiliation-announcements-h314.md)。';
const taskSection = '### 2009-12-07 Team A公演公布四名成員事務所移籍（H314；S1364／C1372）\n\n' +
  '- [AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5993)標示2009-12-07，記「先程のチームA公演にて」宣布高城亜樹移籍至ワタナベエンターテインメント、佐藤すみれ至ホリプロ、中田ちさと與仲谷明香至Mousa。來源證明公告內容，不證明合約生效日、四人個別出席或後續職涯結果。\n' +
  '- 新增1官方來源／1主張／1團體事件及4個共享2009成員topic；不新增身份／人年／生效日期。題材數：高城2→3、佐藤2→3、中田2→3、仲谷1→2。5題／神8的8題仍是非強制研究參考。\n' +
  '- row-level「至少兩題」比較值重算694；原彙總692與批前列數693不符，已校正。總數1,363／1,372／1,070／3,989；matrix 303／302／286 gap／16 partial／1 reference／0 full；validator 316/316 PASS。H314 research-only，詳見[研究稿](docs/research/akb-2009-team-a-agency-affiliation-announcements-h314.md)。\n\n';
const inventorySection = '### 2009-12-07 Team A公演中的事務所移籍公告（H314；S1364／C1372）\n\n' +
  '- [AKB48官方新聞](https://www.akb48.co.jp/news/detailpage/5993)直接列出四個公告配對：高城亜樹／ワタナベエンターテインメント、佐藤すみれ／ホリプロ、中田ちさと及仲谷明香／Mousa。公告表示消息在稍早的Team A公演中宣布。\n' +
  '- 只核實新聞公告日、姓名與所述事務所，不推移籍的合約／法律生效日期、四人是否出席公演或公告預測的機會是否落實。新增1來源／1主張／1群體公告事件／4共享個人topic；研究稿：[H314](docs/research/akb-2009-team-a-agency-affiliation-announcements-h314.md)。\n\n';

function changeFirstLine(text, prefix, replacement, requiredMessage) {
  const lines = text.split(/(?<=\n)/);
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(requiredMessage);
  return { lines, index };
}

{
  const text = read('CODEX_HANDOFF.md'), found = changeFirstLine(text, '- **最新批次：H313；', latest, 'CODEX_HANDOFF H313 latest entry missing');
  const previous = found.lines[found.index].replace('- **最新批次：', '- **上一批：');
  found.lines.splice(found.index, 1, latest + '\n', previous);
  write('CODEX_HANDOFF.md', found.lines.join(''));
}
{
  const text = read('DEBUG_HANDOFF.md'), found = changeFirstLine(text, '- **H313 research-only；', debugLatest, 'DEBUG_HANDOFF H313 latest entry missing');
  found.lines.splice(found.index, 1, debugLatest + '\n');
  write('DEBUG_HANDOFF.md', found.lines.join(''));
}
{
  let text = read('README.md');
  const lines = text.split(/(?<=\n)/);
  const statusIndex = lines.findIndex((line) => line.startsWith('> 研究狀態（2026-11-15）：'));
  const indexIndex = lines.findIndex((line) => line.startsWith('研究資料索引更新至2026-11-15，歷史事件資料截止'));
  if (statusIndex < 0 || indexIndex < 0) throw new Error('README research status or index line missing');
  lines[statusIndex] = '> 研究狀態（2026-11-15）：R15累積1,363來源、1,372主張、1,070團體事件、3,989成員事件候選；420身份、49條路徑、989個已核人年、2,586筆日期事實。完整名冊與人年分母仍unknown。H314補四名成員的2009事務所移籍公告共享topic，未推生效日、出席或職涯結果。matrix 303列（302檢查／286 gap／16 partial／1 reference／0 full）；指定研究validator 316/316 PASS。row-level至少兩題比較值694，原彙總692已校正。新增內容均research-only，runtime／存檔／replay／凍結0.11未改。\n';
  lines[indexIndex] = '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。最新H314直讀2009-12-07 AKB48官方所屬事務所移籍公告，更新四名已核2009人年的共享職涯題材；公告日期與合約生效日、四人出席Team A公演及後續結果分開。累計1,363來源、1,372主張、1,070團體事件、3,989成員候選；989已核人年、2,586日期事實，完整人年分母unknown。History matrix 303列（302檢查／286 gap／16 partial／1 reference／0 full）；研究validator 316/316 PASS。H313的握手會事後正文仍待查。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H314研究稿](docs/research/akb-2009-team-a-agency-affiliation-announcements-h314.md)。\n';
  write('README.md', lines.join(''));
}
{
  let text = read('PROGRESS.md');
  if (!text.includes('- [x] H314（2026-11-15）')) {
    const index = text.indexOf('- [x] H313（2026-11-15）');
    if (index < 0) throw new Error('PROGRESS H313 entry missing');
    text = text.slice(0, index) + progressLine + '\n' + text.slice(index);
  }
  write('PROGRESS.md', text);
}
{
  let text = read('TASKS.md');
  if (!text.includes('(H314；S1364／C1372)')) {
    const index = text.indexOf('### 2009-11-07至12-13《RIVER》全国握手會六站路線');
    if (index < 0) throw new Error('TASKS H313 section missing');
    text = text.slice(0, index) + taskSection + text.slice(index);
  }
  write('TASKS.md', text);
}
{
  let text = read('SOURCE_INVENTORY.md');
  if (!text.includes('(H314；S1364／C1372)')) {
    const index = text.indexOf('### 2009-11至12月《RIVER》全国握手會六站路線');
    if (index < 0) throw new Error('SOURCE_INVENTORY H313 section missing');
    text = text.slice(0, index) + inventorySection + text.slice(index);
  }
  write('SOURCE_INVENTORY.md', text);
}

summary.research_validation_passed = 316;
summary.research_validation_failed = 0;
summary.research_validation_note = '316/316 PASS, 0 FAIL; specified R15 research-data validator only, not simulation tests or browser playability.';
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
console.log('H314 status and handoff synchronized; validator 316/316 PASS; backup: ' + backupDir);
