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
const applied = read('output/r15-h164-apply-summary.json');
if (validation.failed !== 0 || validation.passed !== 164 || validation.counts.sources !== sources.length || validation.counts.claims !== claims.length || validation.counts.early_member_event_candidates !== coverage.counts.source_member_event_candidate_rows) {
  throw new Error('Refusing to sync H164 before current research validation and coverage pass');
}
if (coverage.counts.verified_member_year_denominator !== null || coverage.counts.known_verified_member_year_records !== 800 || matrix.counts.rows !== 164 || matrix.counts.checks !== 163) {
  throw new Error('Unexpected H164 member-year denominator or history matrix counts');
}

const total = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h164 = '- H164（2026-10-28）：研究Team 8「会いたかった」公演於8月19–20日的六場千秋樂安排，以及9月2日Top Lead製作「君も8（エイト）で泣こうじゃないか」新公演初日。官方票務列六場時段、一般男性3,100円、一般女性及學生2,100円、學齡前兒童須成人陪同及只收日圓現金，均為2017年公告。9月7日官方演後報導確認新公演初日發生，並記奥本陽菜前座亮相、太田奈緒帶圓陣、倉野尾成美獨唱、横山結衣編舞。舊公演千秋樂未找到演後完整名單；新公演公告16人保持scheduled-only，只對報導具名四人建立一個共享topic。新增5來源／5主張／5團體事件／4筆成員題材；奥本陽菜新增一個日期限定2017活動人年（799→800）。中選率、實際票務結果、完整現場名單與玩家接觸未知；全部research-only，未改runtime／存檔／replay或0.11凍結。詳見[H164研究稿](docs/research/akb-2017-team8-stage-transition-h164.md)。';
const nextTask = '- [ ] 延續查證2017年「君も8（エイト）で泣こうじゃないか」初日後的實際公演與Center輪替：核對太田奈緒以外的小田えりな、下尾みう及其他成員的可追溯演出日與公開舞台題材；把公告、演後報導及缺漏分層，不把整季預定名單當全員到場，也不為無獨立名場面的成員硬湊題材。';

const progress = lines('PROGRESS.md');
upsertAfter(progress, '- H163（2026-10-28）：', '- H164（2026-10-28）：', h164);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + total + ' H164新增5來源／5主張／5團體事件／4筆共享成員題材；去重人年+1（799→800）。');
replacePrefix(progress, '- History matrix ', '- ' + matrixLine + ' H164為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-team8-stage-transition-h164.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h164-docs.mjs；H164 research-only。');
replacePrefix(progress, '- 研究資料驗收 **', '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
replacePrefixAny(progress, ['- [ ] 延續2017 Team 8研究', '- [ ] 繼續沿2017 Team 8地方活動查證', '- [ ] 轉查2017 Team 8「会いたかった」公演收束', '- [ ] 延續查證2017年「君も8'], nextTask);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
for (let stale = tasks.findIndex((line) => line.startsWith('- [x] 研究Team 8「会いたかった」公演於8月19–20日')); stale >= 0; stale = tasks.findIndex((line) => line.startsWith('- [x] 研究Team 8「会いたかった」公演於8月19–20日'))) tasks.splice(stale, 1);
upsertAfter(tasks, '- [x] 研究Team 8冠名深夜節目《ブンブン！エイト大放送》', '- [x] H164（2026-10-28）：', '- [x] ' + h164.slice(2));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + total + ' H164新增5來源／5主張／5團體事件／4筆共享題材，去重人年+1（799→800）；分母unknown。');
replacePrefix(tasks, '- [x] History matrix ', '- [x] ' + matrixLine);
replacePrefixAny(tasks, ['- [ ] 下一步：延續查證2017年「君も8', '- [ ] 下一步：查證2017年「君も8', '- [ ] 下一步：F01–F17可執行因果矩陣'], '- [ ] 下一步：' + nextTask.slice('- [ ] '.length));
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertAfter(handoff, '- H163（2026-10-28）：', '- H164（2026-10-28）：', h164);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + total + ' runtime仍沿用0.11凍結的36筆成員；H164只改來源、主張、團體事件、四筆共享成員題材、日期限定活動證據、驗收矩陣及文件。');
replacePrefix(handoff, '- History matrix ', '- ' + matrixLine + ' H164為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H164 apply（5來源／5主張／5團體事件／4筆成員列）、member-year coverage（800已核人年／分母unknown）、research validator 164/164 PASS、sync-r15-h164-docs；未跑build、遊戲或browser測試。');
replacePrefixAny(handoff, ['2. H69–H163已研究至', '2. H69–H164已研究至'], '2. H69–H164已研究至Team 8「会いたかった」千秋樂排程及新公演首日。舊stage六場保持scheduled-only；新stage 16人公告名單保持預定，只有演後報導具名四人列為一個共享topic。接續查證首日後實際公演與Center輪替。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertAfter(debug, '- H163（2026-10-28）：', '- H164（2026-10-28）：', h164);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + total + ' runtime仍沿用0.11凍結；H164保存舊stage六場公告、票務條件、新stage預定16人及演後報導具名四人的共享題材。');
replacePrefix(debug, '- History matrix ', '- ' + matrixLine + ' H164為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H164 apply、member-year coverage（800已核人年／分母unknown）、research validator 164/164 PASS、sync-r15-h164-docs；未跑build、遊戲、browser或runtime測試。');
replacePrefix(debug, '- 下一步：', '- 下一步：' + nextTask.slice('- [ ] '.length));
replacePrefix(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整分母unknown，不報完成率。`);
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + total + ' H164新增Team 8舊stage終場排程、新公演公告與演後具名題材；新公演16人首日名單保持scheduled-only，四位有演後報導的成員共用一topic，增加1個日期限定2017人年。仍為research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至2026-10-28', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H164新增5來源／5主張／5團體事件／4筆共享題材，去重人年+1至' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H164研究稿](docs/research/akb-2017-team8-stage-transition-h164.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
const matrixIndex = readme.findIndex((line) => line.startsWith('共用矩陣執行規則：'));
if (matrixIndex < 0) throw new Error('Missing README cohort matrix status');
readme[matrixIndex] = readme[matrixIndex].replace(/最近R15資料驗收\d+\/\d+ PASS/, `最近R15資料驗收${validation.passed}/${validation.passed + validation.failed} PASS`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
replacePrefix(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + total + ' 探索姓名不是完整roster。H34／H97及H56–H164涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、Team 8巡演與地域文化活動、代表招募、深夜冠名節目及新舊stage交替。來源不足時共享團體題材或保留缺口。' + matrixLine + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。');
const heading = '### 2017 Team 8「会いたかった」終場排程、新公演初日與演後公開片段（H164；S894–S898／C893–C897）';
upsertSectionAfterHeading('SOURCE_INVENTORY.md', '### 2017 Team 8深夜冠名節目、SHOWROOM並行觀看與DVD回看（H163；S890–S893／C889–C892）', heading, `- [Team 8官方：舊stage千秋樂日期公告（2017-07-24）](https://www.akb48team8.jp/news/kanto/20170724-107090308820411.php)宣布8月19–20日預定終場及阿部芽唯畢業場安排，沒有完整場次名單或演後確認。\n- [AKB48官方：六場時段與遠方枠申請資訊（2017-08-07）](https://www.akb48.co.jp/news/detailpage/14621585)列8月19–20日六場、遠方枠開始時間及千秋樂不能使用100発98中權利；仍是售票公告。\n- [Team 8官方：新stage預定首日16人（2017-08-08）](https://www.akb48team8.jp/news/kanto/20170808-646185743032233.php)公布太田奈緒Center、後續Center輪替及全Team8參演計劃，不等於實際首日完整cast。\n- [AKB48官方：新stage初日票價及入場權利（2017-08-21）](https://www.akb48.co.jp/news/detailpage/14930466)列2017年日圓價格、現金付款與兒童陪同規則。\n- [Team 8官方：新stage演後報導（2017-09-07）](https://www.akb48team8.jp/report/kanto/20170907-176300844482303.php)確認9月2日初日實際舉行，具名奧本陽菜、太田奈緒、倉野尾成美、横山結衣四個公開片段；四人共用一topic並增加一個日期限定人年，全部research-only。詳見[H164研究稿](docs/research/akb-2017-team8-stage-transition-h164.md).`);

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
  latest_batch: 'H164: Team 8 old-stage finale schedule and new-stage actual opening report remain separate; four named member moments form one shared topic, research-only',
  latest_batch_sources_added: applied.sources_added,
  latest_batch_claims_added: applied.claims_added,
  latest_batch_group_events_added: applied.group_events_added,
  latest_batch_member_event_rows_added: applied.member_event_rows_added,
  latest_batch_member_event_rows_counted: 1,
  latest_batch_member_years_added: 1,
  latest_batch_member_year_names: ['奥本陽菜'],
});
summary.latest_research_batch = {
  id: 'H164', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: applied.sources_added, claims_added: applied.claims_added,
  group_events_added: applied.group_events_added, member_event_rows_added: applied.member_event_rows_added,
  counted_activity_topics: 1, scheduled_opening_member_candidates: 16,
  member_years_added: 1, member_year_names_added: ['奥本陽菜'],
  verified_member_year_denominator: null, artifact: 'docs/research/akb-2017-team8-stage-transition-h164.md',
};
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2));
writeText('output/r15-h164-sync-summary.json', JSON.stringify({
  batch: 'H164', sources: sources.length, claims: claims.length, group_events: events.length,
  member_event_candidates: memberEvents.length, identities: coverage.counts.unique_member_identity_records,
  member_years: coverage.counts.known_verified_member_year_records, member_years_added: 1,
  denominator: null, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks,
  matrix_partial: matrix.counts.partial_mechanism, matrix_gaps: matrix.counts.gap,
  validator_passed: validation.passed, validator_failed: validation.failed,
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'],
  research_only: true, runtime_changed: false,
}, null, 2));
console.log(JSON.stringify({ batch: 'H164', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records, member_years_added: 1, matrix: matrix.counts, validator: `${validation.passed}/${validation.passed + validation.failed} PASS` }));
