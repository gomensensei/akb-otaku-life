import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const json = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const validation = json('output/r15/research-validation.json');
const matrix = json('config/qa/history-interaction-matrix.json');
const sources = json('data/research/2026-10-25-akb-milestones/sources.json');
const claims = json('data/research/2026-10-25-akb-milestones/claims.json');
const events = json('data/research/2026-10-25-akb-milestones/events.json');
const members = json('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = json('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const batch = json('output/r15-h126-apply-summary.json');
const summary = json('output/r15-summary.json');
const totalChecks = validation.passed + validation.failed;
const pack = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + coverage.counts.source_member_event_candidate_rows + '成員事件候選；' + coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' + coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const matrixLine = '- History matrix ' + matrix.rows.length + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' + validation.passed + '/' + totalChecks + ' ' + (validation.failed === 0 ? 'PASS' : 'with failures') + '（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h126 = 'H126（2026-10-27）：研究2008年《Baby! Baby! Baby!》數位發行、iモード商品標籤與Napster PC歌曲入口並存、NTTドコモ影片服務條件、5／10／20／25點贈品及兩條不同的Live抽選路徑。官方活動列出30日同檔不重複計點；8月26日活動與9月握手會仍是公告預定，完成狀態、成本、名額母數及演出者unknown。新增6來源／6主張／7團體事件／20筆共享選拔題材，沿用既有身份與2008年度切片；去重新增0個人年（' + batch.prior_known_member_year_records + '→' + coverage.counts.known_verified_member_year_records + '），完整分母unknown。故事仍research-only，未接runtime／存檔／replay。詳見[H126研究稿](docs/research/akb-2008-baby-baby-baby-digital-campaign-h126.md)。';

function edit(path, callback) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  callback(lines);
  writeFileSync(file, lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
}
function replace(lines, prefixes, value) {
  const list = Array.isArray(prefixes) ? prefixes : [prefixes];
  const index = lines.findIndex((line) => list.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error('Missing document line: ' + list.join(' or '));
  lines[index] = value;
}
function insertAfter(lines, anchor, marker, value) {
  const current = lines.findIndex((line) => line.startsWith(marker));
  if (current >= 0) { lines[current] = value; return; }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error('Missing insertion anchor: ' + anchor);
  lines.splice(index + 1, 0, '', value);
}

edit('PROGRESS.md', (lines) => {
  insertAfter(lines, '- H125（2026-10-27）', '- H126（2026-10-27）', '- ' + h126);
  replace(lines, '- R15累積pack：', '- R15累積pack：' + pack + ' H126新增6來源／6主張／7團體事件／20共享成員題材；去重新增0個人年。');
  replace(lines, '- History matrix', matrixLine + ' H126為research-only；已核人年' + coverage.counts.known_verified_member_year_records + '，完整分母unknown。');
  replace(lines, '- 研究資料驗收', '- 研究資料驗收 **' + validation.passed + '/' + totalChecks + (validation.failed === 0 ? ' PASS' : '，有失敗') + '**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
  replace(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2008-baby-baby-baby-digital-h126.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；H126新增6來源／6主張／7團體事件／20成員題材，去重新增0人年。');
  replace(lines, '- [ ] 延伸2008–2010', '- [ ] 沿2008–2010繼續查單曲、劇場／媒體與地域接觸；逐項區分公告日／事件日、手機／PC條件與個人接觸，不強行補個人名場面。');
});

edit('TASKS.md', (lines) => {
  insertAfter(lines, '- [x] H125（2026-10-27）', '- [x] H126（2026-10-27）', '- [x] ' + h126);
  replace(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' 題材參考線仍非強制，完整母數unknown。H126 20位成員只共享官方列名作品題材，新增0個去重人年；預定活動不當作已完成。');
  replace(lines, '- [x] History matrix', '- [x] ' + matrixLine.slice(2));
});

edit('CODEX_HANDOFF.md', (lines) => {
  insertAfter(lines, '- H125（2026-10-27）', '- H126（2026-10-27）', '- ' + h126);
  replace(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime仍為v0.11沿用的36筆既有成員；完整名冊／人年分母unknown。');
  replace(lines, '- History matrix', matrixLine + ' H126研究稿未接runtime。');
  replace(lines, '- 最近重跑的命令：', '- 最近重跑的命令：H126 node scripts/apply-akb-2008-baby-baby-baby-digital-h126.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；研究validator ' + validation.passed + '/' + totalChecks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。');
  replace(lines, ['2. H69–H125已核','2. H69–H124已核'], '2. H69–H126已核劇場／歌曲／活動／媒體題材。H126新增2008數位發行的手機／PC入口、點數門檻與分開的電信商新機抽選故事；只收錄官方列名的共享成員作品題材，不把預定場次寫成已發生。研究稿不得標為已實裝。');
});

edit('DEBUG_HANDOFF.md', (lines) => {
  insertAfter(lines, '- H125（2026-10-27）', '- H126（2026-10-27）', '- ' + h126);
  replace(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime仍為v0.11沿用的36筆既有成員；完整名冊／人年分母unknown。');
  replace(lines, '- History matrix', matrixLine + ' H126研究稿未接runtime或存檔。');
  replace(lines, '- 最近重跑的命令：', '- 最近重跑的命令：node scripts/apply-akb-2008-baby-baby-baby-digital-h126.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；研究validator ' + validation.passed + '/' + totalChecks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。沒有跑runtime/build/game/browser測試。');
  replace(lines, ['- 下一步：沿2008年再查單曲、劇場／媒體及地域接觸；', '- 下一步：延伸2008年單曲、劇場／媒體及地域接觸；', '- 下一步：沿2008–2010', '- 下一步：沿2008–2010查未覆蓋'], '- 下一步：延伸2008年單曲、劇場／媒體及地域接觸；');
});

edit('README.md', (lines) => {
  replace(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + 'H126新增6來源／6主張／7團體事件／20筆共享選拔題材，去重新增0個人年；iモード商品標籤、Napster PC曲目、NTTドコモ影片條件及兩種活動門檻分開記錄。所有遭遇仍research-only，未接runtime或存檔。');
  replace(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為' + pack + '1–22期、1.5期、Team 8與選秀共用身份／人年資料表；探索候選不等於完整名冊。H34／H97及H56–H126涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團、巡演與團隊變動；H122第五回總選、H123參與式影片、H124巨蛋巡演、H125猜拳大會、H126《Baby! Baby! Baby!》數位發行與手機點數活動。H126分開AKB官方配信公告、Napster PC曲目、NTTドコモ服務條件及兩種預定Live抽選；完成狀態、抽選母數、地域服務與實際接觸未知。研究validator ' + validation.passed + '/' + totalChecks + (validation.failed === 0 ? ' PASS' : ' FAIL') + '（研究資料、矩陣與0.11凍結雜湊，非實玩驗收）。詳見[H126研究稿](docs/research/akb-2008-baby-baby-baby-digital-campaign-h126.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
  replace(lines, '共用矩陣執行規則：', '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收' + validation.passed + '/' + totalChecks + ' PASS並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const reportPath = resolve(root, 'docs/research/akb-2008-baby-baby-baby-digital-campaign-h126.md');
let report = readFileSync(reportPath, 'utf8');
report = report.replace('- 本批：6個來源、6項主張、7個團體事件、20筆共享成員題材；成員逐年完整在籍區間仍未核，完整分母unknown。', '- 本批：6個來源、6項主張、7個團體事件、20筆共享成員題材；去重新增0個獨特人年（' + batch.prior_known_member_year_records + '→' + coverage.counts.known_verified_member_year_records + '），完整在籍區間與分母仍unknown。');
writeFileSync(reportPath, report, 'utf8');

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventorySummary = '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + pack + '探索姓名不是完整roster。H34／H97及H56–H126涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團、巡演與團隊變動；沒有個人名場面來源時不強行補造。' + matrixLine.slice(2) + '來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。';
const start = inventory.indexOf('此索引為R15累積來源及早期AKB48史實研究。');
if (start < 0) throw new Error('Missing SOURCE_INVENTORY summary');
const end = inventory.indexOf('\n', start);
inventory = inventory.slice(0, start) + inventorySummary + inventory.slice(end);
const heading = '### 2008年《Baby! Baby! Baby!》數位發行與手機點數活動（H126；S734–S739／C718–C723）';
const section = [
  heading,
  '',
  '- AKB官方博客稱作品為首次只以配信發行的新曲，唱片目錄標「iモード限定配信」；同一官方博客列Napster PC可下載的部分曲目，兩個入口不能混同。博客頁發布日未顯示，6月13日是唱片目錄發行日。',
  '- AKB官方博客列20名選拔；每人共用一個作品題材，不逐人分配未具名的20種off-shot影片。',
  '- Napster活動列1點／項、同內容30日不重計、5／10／20點贈品、20點抽50人8月26日活動、1點一口抽100人握手會、25點以上不限名額邀請；握手會只預告9月東京都內。活動結果、價格與抽選母數unknown。',
  '- NTTドコモ一般影片活動的FOMA／iモード／定額方案與部分Music&Videoチャネル月費條件，和其獨立906i／706i新機AKB Live抽選分開；不得把購買手機當成聽歌必需。',
  '- AKB官方目錄列8月30日《Video Clip Collection》，只記商品名稱與日期，不推商品完整內容或玩家觀看。新增6來源／6主張／7團體事件／20筆共享題材，去重新增0個人年；所有玩家故事research-only。詳見[H126研究稿](docs/research/akb-2008-baby-baby-baby-digital-campaign-h126.md)。',
].join('\n');
const oldStart = inventory.indexOf(heading);
if (oldStart >= 0) {
  const next = inventory.indexOf('\n### ', oldStart + heading.length);
  inventory = next < 0 ? inventory.slice(0, oldStart) + section + '\n' : inventory.slice(0, oldStart) + section + inventory.slice(next);
} else {
  const anchor = '### 2013年第4回34th單曲選拔じゃんけん大会（H125；S722–S733／C709–C717）';
  const at = inventory.indexOf(anchor);
  if (at < 0) throw new Error('Missing H125 SOURCE_INVENTORY anchor');
  const next = inventory.indexOf('\n### ', at + anchor.length);
  inventory = next < 0 ? inventory + '\n' + section + '\n' : inventory.slice(0, next + 1) + section + '\n' + inventory.slice(next + 1);
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.implementation, {
  source_count:sources.length, claim_count:claims.length, early_group_event_research_rows:events.length,
  early_member_event_candidates:coverage.counts.source_member_event_candidate_rows,
  canonical_member_identity_records:coverage.counts.unique_member_identity_records,
  member_years_verified:coverage.counts.known_verified_member_year_records,
  history_matrix_checks:matrix.counts.checks, history_matrix_rows:matrix.rows.length,
  history_matrix_partial:matrix.counts.partial_mechanism, history_matrix_gaps:matrix.counts.gap,
  latest_batch:'H126: 2008 Baby! Baby! Baby! digital release, mobile/PC access, Napster point campaign and separate DOCOMO phone-purchase live lottery; research-only',
  latest_batch_sources_added:batch.sources_added, latest_batch_claims_added:batch.claims_added,
  latest_batch_group_events_added:batch.group_events_added, latest_batch_member_event_rows_added:batch.member_topic_rows_added,
  latest_batch_new_member_years:batch.new_unique_member_years, latest_batch_new_member_year_names:[],
  latest_batch_existing_member_rows_enriched:0, research_validation_passed:validation.passed,
  research_validation_failed:validation.failed, research_validation_scope:'research data and frozen-file integrity; not runtime or browser playability',
});
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h126-sync-summary.json', {
  batch:'H126', documents_updated:['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','docs/research/akb-2008-baby-baby-baby-digital-campaign-h126.md','output/r15-summary.json'],
  sources_added:batch.sources_added, claims_added:batch.claims_added, group_events_added:batch.group_events_added,
  member_topic_rows_added:batch.member_topic_rows_added, new_unique_member_years:batch.new_unique_member_years,
  known_verified_member_year_records:coverage.counts.known_verified_member_year_records,
  matrix_rows:matrix.rows.length, validation_passed:validation.passed, validation_failed:validation.failed, research_only:true,
});
