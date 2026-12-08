import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value.replace(/\n*$/, '\n'), 'utf8');
const lines = (path) => readText(path).split(/\r?\n/);
const save = (path, rows) => writeText(path, rows.join('\n'));

function replacePrefix(rows, prefix, value) {
  const index = rows.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error('Missing row ' + prefix);
  rows[index] = value;
}

function replacePrefixAny(rows, prefixes, value) {
  const index = rows.findIndex((line) => prefixes.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error('Missing any row ' + prefixes.join(' OR '));
  rows[index] = value;
}

function upsertAfter(rows, anchorPrefix, markerPrefix, value) {
  for (let old = rows.findIndex((line) => line.startsWith(markerPrefix)); old >= 0; old = rows.findIndex((line) => line.startsWith(markerPrefix))) rows.splice(old, 1);
  const anchor = rows.findIndex((line) => line.startsWith(anchorPrefix));
  if (anchor < 0) throw new Error('Missing anchor ' + anchorPrefix);
  rows.splice(anchor + 1, 0, value, '');
}

function upsertSectionAfterHeading(path, anchorHeading, newHeading, body) {
  const rows = lines(path);
  const old = rows.indexOf(newHeading);
  if (old >= 0) {
    let end = rows.findIndex((line, index) => index > old && line.startsWith('### '));
    if (end < 0) end = rows.length;
    rows.splice(old, end - old);
  }
  const anchor = rows.indexOf(anchorHeading);
  if (anchor < 0) throw new Error('Missing anchor heading ' + anchorHeading);
  let end = rows.findIndex((line, index) => index > anchor && line.startsWith('### '));
  if (end < 0) end = rows.length;
  rows.splice(end, 0, '', newHeading, '', ...body.trim().split(/\r?\n/), '');
  save(path, rows);
}

const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const applied = read('output/r15-h163-apply-summary.json');
if (validation.failed !== 0 || validation.passed !== 163 || validation.counts.sources !== sources.length || validation.counts.claims !== claims.length || validation.counts.early_member_event_candidates !== coverage.counts.source_member_event_candidate_rows) {
  throw new Error('Refusing to sync H163 before current research validation and coverage pass');
}
if (coverage.counts.verified_member_year_denominator !== null || coverage.counts.known_verified_member_year_records !== 799 || matrix.counts.rows !== 163 || matrix.counts.checks !== 162) {
  throw new Error('Unexpected H163 member-year denominator or history matrix counts');
}

const total = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h163 = '- H163（2026-10-28）：研究Team 8冠名深夜節目《ブンブン！エイト大放送》的地上波／Hulu／SHOWROOM接觸及後來DVD回看。Team 8官方公布25:45的晚間時段、首回另排、Hulu限定50名錄影抽選；同期Real Sound報導節目已播並描述成員在SHOWROOM「裏実況」，另記吉川七瀬、小田えりな、倉野尾成美三項公開節目片段。官方最終回頁為播前預告，20人名單保持scheduled-only；12月官方DVD目錄列第1–10回和14,500円未稅歷史標價，但不單獨證明最終回按時播出或玩家取得商品。三人共享1個節目topic，新增4來源／4主張／4團體事件／3筆共享成員列；小田えりな增加1個年份級2017活動記錄，精確集數未知（+1已核人年）。時間、地域、輪班、Hulu及後來回看分支仍research-only，未改runtime／存檔／replay或凍結0.11。詳見[H163研究稿](docs/research/akb-2017-bunbun8-finale-hulu-showroom-h163.md)。';
const nextTask = '- [ ] 轉查2017 Team 8「会いたかった」公演收束與「君も8で泣こうじゃないか」新公演初日：核實官方完整成員表、場次／票務、實際初日報告與舊公演終場，將預定和完演分開；若對個人成員沒有獨立材料，沿用一個團體共享題材。';

const progress = lines('PROGRESS.md');
upsertAfter(progress, '- H162（2026-10-28）：', '- H163（2026-10-28）：', h163);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + total + ' H163新增4來源／4主張／4團體事件／3筆共享成員題材；去重人年+1（798→799）。');
replacePrefix(progress, '- History matrix ', '- ' + matrixLine + ' H163為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-bunbun8-media-h163.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h163-docs.mjs；H163 research-only。');
replacePrefix(progress, '- 研究資料驗收 **', '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
replacePrefixAny(progress, ['- [ ] 延續2017 Team 8研究', '- [ ] 繼續沿2017 Team 8地方活動查證', '- [ ] 轉查2017 Team 8「会いたかった」公演收束'], nextTask);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertAfter(tasks, '- [x] 研究Team 8徳島県代表招募至春本ゆき公開亮相', '- [x] 研究2017 Team 8深夜節目、成員片段與回看路徑', '- [x] ' + h163.slice('- H163（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + total + ' H163新增4來源／4主張／4團體事件／3筆共享題材，去重人年+1（798→799）；分母unknown。');
replacePrefix(tasks, '- [x] History matrix ', '- [x] ' + matrixLine);
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertAfter(handoff, '- H162（2026-10-28）：', '- H163（2026-10-28）：', h163);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + total + ' runtime仍沿用0.11凍結的36筆成員；H163只改研究來源、主張、團體事件、共享成員題材、年度級活動證據、驗收矩陣及文件。');
replacePrefix(handoff, '- History matrix ', '- ' + matrixLine + ' H163為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H163 apply（4來源／4主張／4團體事件／3筆共享成員列）、member-year coverage（799已核人年／分母unknown）、research validator 163/163 PASS；未跑build、遊戲或browser測試。');
replacePrefixAny(handoff, ['2. H69–H161已研究至', '2. H69–H162已研究至', '2. H69–H163已研究至'], '2. H69–H163已研究至《ブンブン！エイト大放送》的深夜節目、SHOWROOM並行觀看與後來DVD回看。同期媒體內容與官方預告分層；最終回20人名單只作預定，三名成員共用一個topic，只有小田えりな新增年份級2017活動證據。接續查新舊劇場公演交替，分清預告、場次及實際演出。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertAfter(debug, '- H162（2026-10-28）：', '- H163（2026-10-28）：', h163);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + total + ' runtime仍沿用0.11凍結；H163補一項Team 8深夜媒體與後來回看題材，三人共用一topic，小田えりな新增年份級2017證據。');
replacePrefix(debug, '- History matrix ', '- ' + matrixLine + ' H163為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H163 apply、member-year coverage（799已核人年／分母unknown）、research validator 163/163 PASS、sync-r15-h163-docs；未跑build、遊戲、browser或runtime測試。');
replacePrefix(debug, '- 下一步：', '- 下一步：' + nextTask.slice('- [ ] '.length));
replacePrefix(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整分母unknown，不報完成率。`);
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + total + ' H163新增Team 8冠名深夜節目、SHOWROOM並行媒體報導與後來DVD回看題材；最終回預告名單保持scheduled-only，新增4來源／4主張／4團體事件／3筆共享成員列及1個年份級人年。仍為research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至2026-10-28', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H163新增4來源／4主張／4團體事件／3筆共享題材，去重人年+1至' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H163研究稿](docs/research/akb-2017-bunbun8-finale-hulu-showroom-h163.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
const readmeMatrixIndex = readme.findIndex((line) => line.startsWith('共用矩陣執行規則：'));
if (readmeMatrixIndex < 0) throw new Error('Missing README cohort matrix status');
readme[readmeMatrixIndex] = readme[readmeMatrixIndex].replace(/最近R15資料驗收\d+\/\d+ PASS/, `最近R15資料驗收${validation.passed}/${validation.passed + validation.failed} PASS`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
replacePrefix(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + total + ' 探索姓名不是完整roster。H34／H97及H56–H163涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、Team 8巡演與地域文化活動、代表招募、深夜冠名節目及延後回看。來源不足時共享團體題材或保留缺口。' + matrixLine + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。');
const h163Heading = '### 2017 Team 8深夜冠名節目、SHOWROOM並行觀看與DVD回看（H163；S890–S893／C889–C892）';
upsertSectionAfterHeading('SOURCE_INVENTORY.md', '### 2017 Team 8徳島県代表招募與公開亮相（H162；S888–S889／C887–C888）', h163Heading, `- [Team 8節目／Hulu錄影抽選公告（2017-01-16）](https://www.akb48team8.jp/news/list/20170116-199726368357871.php)列出深夜播出計劃、十回節目、Hulu會員抽選50個公開錄影席位及配信安排；這些是公告規則，不是實際收視或抽選結果。
- [Real Sound同期報導（2017-02-24）](https://realsound.jp/2017/02/post-11483.html)描述節目播出中的SHOWROOM「裏実況」和三位具名成員的公開節目片段。地域即時收訊與粉絲反應均只歸因該文，不外推人口。
- [Team 8最終回預告（2017-03-30）](https://www.akb48team8.jp/news/list/20170330-718801005533608.php)列3月31日25:50預定播出、最多30分鐘延播、20名預定出演者及Hulu播後特典；沒有本批播後確認。
- [AKB48官方DVD目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=366)列12月1日商品、十集、四片裝及14,500円未稅歷史標價。這是選擇性的後來回看資料，不代表玩家購買或現今庫存。新增4來源／4主張／4團體事件／3筆成員共享題材；精確個別集數未知，全部research-only。詳見[H163研究稿](docs/research/akb-2017-bunbun8-finale-hulu-showroom-h163.md).`);

const summary = read('output/r15-summary.json');
summary.date = '2026-10-28';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length,
  early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.counts.rows,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: 'H163: Team 8 late-night show, member-reported moments, scheduled finale and DVD catch-up are separated; one shared topic, one year-level member-year slice, research-only',
  latest_batch_sources_added: applied.sources_added,
  latest_batch_claims_added: applied.claims_added,
  latest_batch_group_events_added: applied.group_events_added,
  latest_batch_member_event_rows_added: applied.member_event_rows_added,
  latest_batch_member_event_rows_counted: applied.shared_topic_groups,
  latest_batch_member_years_added: 1,
  latest_batch_member_year_names: applied.year_level_member_presence_added,
});
summary.latest_research_batch = {
  id: 'H163', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: applied.sources_added, claims_added: applied.claims_added,
  group_events_added: applied.group_events_added, member_event_rows_added: applied.member_event_rows_added,
  counted_activity_topics: applied.shared_topic_groups, scheduled_only_member_candidates: applied.scheduled_finale_roster_members,
  member_years_added: 1, member_year_names_added: applied.year_level_member_presence_added,
  verified_member_year_denominator: null, artifact: 'docs/research/akb-2017-bunbun8-finale-hulu-showroom-h163.md',
};
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2));
writeText('output/r15-h163-sync-summary.json', JSON.stringify({
  batch: 'H163', sources: sources.length, claims: claims.length, group_events: events.length,
  member_event_candidates: memberEvents.length, identities: coverage.counts.unique_member_identity_records,
  member_years: coverage.counts.known_verified_member_year_records, member_years_added: 1,
  denominator: null, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks,
  matrix_partial: matrix.counts.partial_mechanism, matrix_gaps: matrix.counts.gap,
  validator_passed: validation.passed, validator_failed: validation.failed,
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'],
  research_only: true, runtime_changed: false,
}, null, 2));
console.log(JSON.stringify({ batch: 'H163', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records, member_years_added: 1, matrix: matrix.counts, validator: `${validation.passed}/${validation.passed + validation.failed} PASS` }));
