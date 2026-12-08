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
function upsertAfter(rows, anchorPrefix, markerPrefix, value) {
  const old = rows.findIndex((line) => line.startsWith(markerPrefix));
  if (old >= 0) rows.splice(old, 1);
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
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const applied = read('output/r15-h158-apply-summary.json');
if (validation.failed !== 0 || validation.counts.sources !== sources.length || validation.counts.claims !== claims.length || validation.counts.early_member_event_candidates !== coverage.counts.source_member_event_candidate_rows) throw new Error('Refusing to sync H158 before current validation and coverage pass');
if (coverage.counts.verified_member_year_denominator !== null || coverage.counts.known_verified_member_year_records !== 795) throw new Error('Unexpected member-year denominator or count');

const total = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + coverage.counts.source_member_event_candidate_rows + '成員事件候選；' + coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' + coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const matrixLine = 'History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h158 = '- H158（2026-10-28）：研究楽天イーグルス2017-07-01主場賽與Team 8聯動。球團預告列16名預定者、多個分散在球場不同時段的節目，以及賽後迷你Live的觀賞票／園區入園條件；官方記分板確認棒球賽9比10完場、列26,383名球團觀眾，但不證明聯動環節皆完成。一位同日到場者網誌記錄貼紙拉力賽、公開電台、賽前舞台、六位成員於不同局數出現及賽後曲目；個人觀感不泛化為粉絲共識。新增3來源／3主張／3團體記錄／16筆成員候選（6筆單一到場者所述觀察、10筆scheduled-only），去重人年仍795、分母unknown。作者身份、圖片及私人旅程／互動細節未納入，公開敘事前需隱私審閱；全部research-only，未改runtime／存檔／replay或0.11凍結。詳見[H158研究稿](docs/research/akb-2017-rakuten-team8-collaboration-h158.md)。';
const nextTask = '- [ ] 續查2017年另一種非體育地方接觸（如校園祭、文化活動或地方合作）：優先找主辦方／場地方完場紀錄；核出演者實際角色、票券與免費區域，分開預告、完成、玩家可及性，避免重複地方電視或棒球題材。';

const progress = lines('PROGRESS.md');
upsertAfter(progress, '- H157（2026-10-28）：', '- H158（2026-10-28）：', h158);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + total + ' H158新增3來源／3主張／3團體事件／16成員候選，六筆觀察題材、十筆預告候選；去重人年變動0。');
replacePrefix(progress, '- History matrix ', '- ' + matrixLine + ' H158為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-rakuten-team8-collaboration-h158.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h158-docs.mjs；H158 research-only。');
replacePrefix(progress, '- [ ] 續查2017年另一種非體育地方接觸', nextTask);
replacePrefix(progress, '- 研究資料驗收 **', '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertAfter(tasks, '- [x] 補查山本瑠香主持的テレビ和歌山月度預錄單元', '- [x] 研究楽天イーグルス2017主場賽與Team 8聯動', '- [x] ' + h158.slice('- H158（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + total + ' H158新增3來源／3主張／3團體事件／16成員候選（六筆觀察題材、十筆預告候選），去重人年變動0；分母unknown。');
replacePrefix(tasks, '- [x] History matrix ', '- [x] ' + matrixLine);
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertAfter(handoff, '- H157（2026-10-28）：', '- H158（2026-10-28）：', h158);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + total + ' runtime仍沿用0.11凍結的36筆成員；H158只改來源、主張、研究事件、共用候選列、驗收矩陣及交接文件。');
replacePrefix(handoff, '- History matrix ', '- ' + matrixLine + ' H158為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H158 apply（3新來源／3主張／3團體事件／16成員候選；六筆為單一到場者所述、十筆scheduled-only）、member-year coverage（' + coverage.counts.known_verified_member_year_records + '已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS；未跑build、遊戲或browser測試。');
replacePrefix(handoff, '2. H69–', '2. H69–H158已研究至2017年Team 8地方媒體與球場聯動。H158用楽天官方預告與記分板分開賽前安排、已完場棒球賽及一名到場者局部所見；六位成員只按該一人筆記標觀察，另十人仍是預定名單。下一步找非體育的地方／校園公開活動並查主辦方完場證據。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertAfter(debug, '- H157（2026-10-28）：', '- H158（2026-10-28）：', h158);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + total + ' runtime仍沿用0.11凍結；H158有六筆單一到場者敘述、十筆仍scheduled-only，人年不變。');
replacePrefix(debug, '- History matrix ', '- ' + matrixLine + ' H158為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H158 apply、member-year coverage（795已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS；未跑build、遊戲、browser或runtime測試。');
replacePrefix(debug, '- 下一步：轉查2017年Team 8另一種地方題材', '- 下一步：' + nextTask.slice('- [ ] '.length));
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + total + ' H158補充2017楽天球場聯動；官方賽程、比賽結果及一位到場者所述分開保存，新增3來源／3主張／3事件／16候選、人年仍795。仍為research-only，未接runtime／存檔；公開敘事重用個人到場記錄前需隱私審閱。');
replacePrefix(readme, '研究資料更新至2026-10-28', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H158新增3來源／3主張／3團體事件／16成員候選（6單一到場者觀察、10預告名單），去重人年仍' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H158研究稿](docs/research/akb-2017-rakuten-team8-collaboration-h158.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
replacePrefix(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + total + ' 探索姓名不是完整roster。H34／H97及H56–H158涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、地方冠名節目、CBC電台、地方媒體、播後目錄、關東冠名節目、地方節目延期回響及棒球場聯動。來源不足時共享團體題材或保留缺口。' + matrixLine + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。');
save('SOURCE_INVENTORY.md', inventory);
upsertSectionAfterHeading('SOURCE_INVENTORY.md', '### 2017年和歌山《瑠香のCAFE TRIP》七月分延期播出自述（H157；S876／C875）', '### 2017年楽天イーグルス × Team 8「クリムゾンレッド大作戦」（H158；S877–S879／C876–C878）', `- [楽天球團6月26日公告](https://www.rakuteneagles.jp/news/detail/00000372.html)列16名預定者、多個分散節目、貼紙拉力賽與賽後迷你Live票券／入園條件；[官方記分板](https://www.rakuteneagles.jp/gamelive/result/2017070101/)確認7月1日比賽以9比10完場、列26,383名球團觀眾，不代表AKB觀眾或各聯動段落都完成。
- [一位到場者同日網誌](https://morisakitaku.hatenablog.com/entry/2017/07/01/213520)描述活動部分流程並具名記六位成員於特定局數出場、個人賽後感想；這是單一觀察，不是官方全程紀錄或粉絲共識。六筆作有限共享topic，另十位保持scheduled-only。作者帳號、圖片與非活動私人細節未收錄；公開敘事重用前需隱私審閱。
- 新增3來源／3主張／3團體記錄／16成員候選；去重人年仍${coverage.counts.known_verified_member_year_records}、完整分母unknown。全部research-only，詳見[H158研究稿](docs/research/akb-2017-rakuten-team8-collaboration-h158.md).`);

const summary = read('output/r15-summary.json');
summary.date = '2026-10-28';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
Object.assign(summary.implementation, {
  source_count: sources.length,
  claim_count: claims.length,
  early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_rows: matrix.counts.rows,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: 'H158: Rakuten Team 8 collaboration with scheduled roster separated from official baseball result and one attendee report; research-only, privacy review required for any public narrative reuse',
  latest_batch_sources_added: applied.sources_added.length,
  latest_batch_claims_added: applied.claims_added.length,
  latest_batch_group_events_added: applied.group_events_added.length,
  latest_batch_member_event_rows_added: applied.member_event_row_count_added,
  latest_batch_member_event_rows_counted: applied.attendee_reported_member_rows,
  latest_batch_member_years_added: 0,
  latest_batch_member_year_names: [],
});
summary.latest_research_batch = {
  id: 'H158',
  date: '2026-10-28',
  research_only: true,
  runtime_changed: false,
  sources_added: applied.sources_added.length,
  claims_added: applied.claims_added.length,
  group_events_added: applied.group_events_added.length,
  member_event_rows_added: applied.member_event_row_count_added,
  counted_activity_topics: applied.attendee_reported_member_rows,
  scheduled_only_member_candidates: applied.scheduled_only_member_rows,
  member_years_added: 0,
  member_year_names_added: [],
  verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2017-rakuten-team8-collaboration-h158.md',
};
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2));
writeText('output/r15-h158-sync-summary.json', JSON.stringify({
  batch: 'H158',
  sources: sources.length,
  claims: claims.length,
  group_events: events.length,
  member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  identities: coverage.counts.unique_member_identity_records,
  member_years: coverage.counts.known_verified_member_year_records,
  member_years_added: 0,
  denominator: null,
  matrix_rows: matrix.counts.rows,
  matrix_checks: matrix.counts.checks,
  matrix_partial: matrix.counts.partial_mechanism,
  matrix_gaps: matrix.counts.gap,
  validator_passed: validation.passed,
  validator_failed: validation.failed,
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'],
  research_only: true,
  runtime_changed: false,
}, null, 2));
console.log(JSON.stringify({ batch: 'H158', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: coverage.counts.source_member_event_candidate_rows, member_years: coverage.counts.known_verified_member_year_records, matrix: matrix.counts, validator: validation.passed + '/' + (validation.passed + validation.failed) + ' PASS' }));
