import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const packDir = 'data/research/2026-10-25-akb-milestones';
const sources = read(packDir + '/sources.json');
const claims = read(packDir + '/claims.json');
const events = read(packDir + '/events.json');
const members = read(packDir + '/member-events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const summary = read('output/r15-summary.json');
const batch = read('output/r15-h128-apply-summary.json');
const totalChecks = validation.passed + validation.failed;
const h128 = 'H128（2026-10-27）：補上2008年AKB48名古屋・栄演出與SKE48地方據點的前導路徑。官方5月30日宣布秋季名古屋進出；6月15日演出公告稱免費，但入場方法當時未公布，後來官方只確認有部分握手權持有人未能參加。9月13日為另一場AKB48ひまわり組2nd預告，不是SKE48出演；容量300、票價1,000円、電郵抽選、證件、女性／小中學生15席、候補及免費場外螢幕均按官方公告保留，實際完成／中選／到場未知。補握手只限保留未畫記半券的6月15日原資格者。16名預告成員全標scheduled-only，不算出演或人年。新增3來源／7主張／3團體事件／16名單候選；0個已核人年／已完成成員題材。H114的SKE48 10月5日初日另外保留；本批故事research-only。詳見[H128研究稿](docs/research/akb-2008-nagoya-sunshine-access-h128.md)。';
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `- History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${totalChecks} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
function editLines(path, callback) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  callback(lines);
  writeFileSync(file, lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
}
function replacePrefix(lines, prefixes, value) {
  const list = Array.isArray(prefixes) ? prefixes : [prefixes];
  const index = lines.findIndex((line) => list.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error('Missing document line: ' + list.join(' or '));
  lines[index] = value;
}
function upsertAfter(lines, anchorPrefixes, markerPrefix, value) {
  const existing = lines.findIndex((line) => line.startsWith(markerPrefix));
  if (existing >= 0) { lines[existing] = value; return; }
  const anchors = Array.isArray(anchorPrefixes) ? anchorPrefixes : [anchorPrefixes];
  const anchor = lines.findIndex((line) => anchors.some((prefix) => line.startsWith(prefix)));
  if (anchor < 0) throw new Error('Missing insertion anchor: ' + anchors.join(' or '));
  lines.splice(anchor + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '- H127（2026-10-27）', '- H128（2026-10-27）', '- ' + h128);
  replacePrefix(lines, '- R15累積pack：', '- R15累積pack：' + pack + ' H128新增3來源／7主張／3團體事件與16筆scheduled-only預告候選；0人年／已完成成員題材，完整分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H128為research-only，名單預告不等於完成出演。');
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2008-nagoya-sunshine-access-h128.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；H128新增3來源／7主張／3事件／16個scheduled-only候選，0人年。');
  replacePrefix(lines, '- 研究資料驗收 **', '- 研究資料驗收 **' + validation.passed + '/' + totalChecks + (validation.failed === 0 ? ' PASS' : '，有失敗') + '**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
  replacePrefix(lines, '- [ ] 沿2008–2010', '- [ ] 沿2008–2010查未覆蓋的團體史實、地區接觸與來源支持成員題材；H128的9月公告仍是計畫證據，下一批先找有完成報道的2008地域／媒體事件，成員個人素材不足就共用有來源團體題材或留缺口。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H127（2026-10-27）', '- [x] H128（2026-10-27）', '- [x] ' + h128);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' H128新增3來源／7主張／3團體事件／16項預告候選，0新增人年；完整分母unknown。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine.slice(2));
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H127（2026-10-27）', '- H128（2026-10-27）', '- ' + h128);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime仍為v0.11沿用的36筆成員；H128只新增來源研究與預告候選，不改runtime／存檔／replay。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H128故事仍research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：node scripts/apply-akb-2008-nagoya-sunshine-access-h128.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；研究validator ' + validation.passed + '/' + totalChecks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。沒有跑runtime/build/game/browser測試。');
  replacePrefix(lines, ['2. H69–H127已核', '2. H69–H126已核'], '2. H69–H128已核劇場、歌曲／選拔、活動／媒體、地域接觸與後看題材；H128補名古屋6月／9月公告、條件式票務與窄範圍補握手規則。下一步沿2008–2010補尚未覆蓋的完成事件與來源支持成員內容；個人名場面不足就共享團體題材或留缺口。H128十六人只列scheduled-only，不計已出演／人年。研究稿不得標成已實裝。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H127（2026-10-27）', '- H128（2026-10-27）', '- ' + h128);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime仍固定36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H128研究稿未接runtime／存檔。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：node scripts/apply-akb-2008-nagoya-sunshine-access-h128.mjs、node scripts/build-member-year-coverage.mjs及node scripts/validate-r15-research.mjs；研究validator ' + validation.passed + '/' + totalChecks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。沒有跑runtime/build/game/browser測試。');
  replacePrefix(lines, ['- 下一步：沿2008–2010', '- 下一步：沿2008年'], '- 下一步：沿2008–2010查未覆蓋完成事件與地域接觸；保留H128的搜尋索引限制、公告／事件日期差別、未完成的9月名單及成員在籍缺口，不把scheduled-only計入成員題材。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + 'H128新增3來源／7主張／3團體事件及16筆scheduled-only名單候選，0新增人年；9月公告不是完成演出證據，玩家遭遇research-only，未接runtime／存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為' + pack + '1–22期、1.5期、Team 8與選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H128涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團、巡演與團隊變動；H128補2008年名古屋栄區域公告、兩場不同AKB48公演、條件式票務／戶外螢幕及限定補握手。9月13日公演完成、16人最終出演、中選率與個人到場未知；16人列名均不計已完成題材。H128玩家故事research-only，未改runtime／存檔。研究validator ' + validation.passed + '/' + totalChecks + (validation.failed === 0 ? ' PASS' : ' FAIL') + '（來源、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H128名古屋研究稿](docs/research/akb-2008-nagoya-sunshine-access-h128.md)、[H127劇場1000回研究](docs/research/akb-2008-theater-1000th-performance-h127.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const currentIndex = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (currentIndex < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[currentIndex] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H128涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行及2008名古屋區域接觸。H128包含三條分開日期的群體時間線與16筆scheduled-only候選；來源沒有確認9月演出完成或預告名單最終出席。個人來源不足時共享團體題材或保留缺口。${matrixLine.slice(2)}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const h128Heading = '### 2008年名古屋・栄區域進出、兩次AKB48公演與SKE48前導（H128；S743–S745／C729–C735）';
const h128Section = `${h128Heading}\n\n- 5月30日官方新聞公告宣布「今秋」進出名古屋、以SKE48啟動；6月15日AKB48 Team A/K/B的SUNSHINE STUDIO活動公告稱免費，但入場方法待後續，不能當無條件walk-in。後來官方9月公告只確認存在未能行使握手權的限定持有人。\n- 9月13日是另一場AKB48ひまわり組2nd「夢を死なせるわけにいかない」預告。官方索引全文列300容量、1,000円、電郵抽選、證件、女性／小中學生15席、候補及免費場外螢幕；同文寫SKE48不出演。公告全頁本次cache miss，9月發文日精度保留unknown；演出完成、名單變更、中選率與實際入場皆未核實。\n- 補握手只給6月15日既有權利但未參加者，必須持未畫記半券；遺失不能參加。這不是所有玩家可選的一般握手。\n- 16個官方公告名單只作scheduled-only，member_year_counted:false，0新增人年及已完成成員topic；已畢業者的既有身份區間不因預告而重啟。H114另行核實SKE48 10月5日劇場初日。遭遇稿research-only；詳見[H128研究稿](docs/research/akb-2008-nagoya-sunshine-access-h128.md)。\n\n`;
if (!inventory.includes(h128Heading)) {
  const h127Heading = '### 2008年AKB48劇場1000回公演與畢業成員回場（H127；S740–S742／C724–C728）';
  const h127Index = inventory.indexOf(h127Heading);
  if (h127Index < 0) throw new Error('Missing H127 SOURCE_INVENTORY insertion anchor');
  const afterH127 = inventory.indexOf('\n### ', h127Index + h127Heading.length);
  inventory = afterH127 < 0 ? `${inventory}\n${h128Section}` : `${inventory.slice(0, afterH127 + 1)}${h128Section}${inventory.slice(afterH127 + 1)}`;
} else {
  const h128Start = inventory.indexOf(h128Heading);
  const nextHeading = inventory.indexOf('\n### ', h128Start + h128Heading.length);
  inventory = nextHeading < 0 ? `${inventory.slice(0, h128Start)}${h128Section}` : `${inventory.slice(0, h128Start)}${h128Section}${inventory.slice(nextHeading + 1)}`;
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H128: 2008 Nagoya SKE48 regional-project announcement, June 15 AKB48 venue show, September 13 scheduled AKB48 show and scoped ticket/monitor/make-up handshake routes; three sources, seven claims, three group timeline records, sixteen scheduled-only member candidates, zero completed member-year topics and zero new member-years; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows: batch.scheduled_member_candidates_added,
  latest_batch_completed_member_topics: batch.completed_member_topics_added,
  latest_batch_new_member_years: batch.new_unique_member_years,
  latest_batch_new_member_year_names: [],
  target_is_mandatory: false,
  requires_forced_follow_up: false,
  independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: sources.length,
  claim_count: claims.length,
  early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gaps: matrix.counts.gap,
  latest_batch: 'H128: Nagoya regional expansion and SKE48 runway, June 15 AKB48 event, September 13 scheduled AKB48 event, conditional ticket/monitor/make-up handshake access; research-only',
  latest_batch_sources_added: batch.sources_added,
  latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added,
  latest_batch_member_event_rows_added: batch.scheduled_member_candidates_added,
  latest_batch_scheduled_only_member_candidates: batch.scheduled_member_candidates_added,
  latest_batch_completed_member_topics: batch.completed_member_topics_added,
  latest_batch_new_member_years: batch.new_unique_member_years,
  latest_batch_new_member_year_names: [],
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation: `${validation.passed}/${totalChecks} ${validation.failed === 0 ? 'PASS' : 'FAIL'}; research only, not game or browser validation`,
});
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.rows.length;
summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation = `${validation.passed}/${totalChecks} ${validation.failed === 0 ? 'PASS' : 'FAIL'}`;
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h128-sync-summary.json', {
  batch: 'H128', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','docs/research/akb-2008-nagoya-sunshine-access-h128.md','output/r15-summary.json'],
  sources_added: batch.sources_added, claims_added: batch.claims_added, group_events_added: batch.group_events_added,
  scheduled_member_candidates_added: batch.scheduled_member_candidates_added,
  completed_member_topics_added: batch.completed_member_topics_added,
  new_unique_member_years: batch.new_unique_member_years,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  matrix_rows: matrix.rows.length, validation_passed: validation.passed, validation_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({batch:'H128', validator:`${validation.passed}/${totalChecks}`, sources:sources.length, claims:claims.length, groupEvents:events.length, memberCandidates:coverage.counts.source_member_event_candidate_rows, knownMemberYears:coverage.counts.known_verified_member_year_records, matrixRows:matrix.rows.length, matrixChecks:matrix.counts.checks, matrixGaps:matrix.counts.gap}));
