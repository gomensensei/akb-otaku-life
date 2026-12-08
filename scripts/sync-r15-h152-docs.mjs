import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value.replace(/\n*$/, '\n'), 'utf8');
const split = (path) => readText(path).split(/\r?\n/);
const save = (path, rows) => writeText(path, rows.join('\n'));
const replacePrefix = (rows, prefix, value) => {
  const index = rows.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing document row ${prefix}`);
  rows[index] = value;
};
const upsertAfter = (rows, anchorPrefix, markerPrefix, value) => {
  const previous = rows.findIndex((line) => line.startsWith(markerPrefix));
  if (previous >= 0) rows.splice(previous, 1);
  const anchor = rows.findIndex((line) => line.startsWith(anchorPrefix));
  if (anchor < 0) throw new Error(`Missing anchor ${anchorPrefix}`);
  rows.splice(anchor + 1, 0, value, '');
};
function upsertSectionAfterHeading(path, anchorHeading, newHeading, section) {
  const rows = split(path);
  const old = rows.indexOf(newHeading);
  if (old >= 0) {
    let end = rows.findIndex((line, index) => index > old && line.startsWith('### '));
    if (end < 0) end = rows.length;
    rows.splice(old, end - old);
  }
  const anchor = rows.indexOf(anchorHeading);
  if (anchor < 0) throw new Error(`Missing ${anchorHeading} in ${path}`);
  let end = rows.findIndex((line, index) => index > anchor && line.startsWith('### '));
  if (end < 0) end = rows.length;
  rows.splice(end, 0, '', newHeading, '', ...section.trim().split(/\r?\n/), '');
  save(path, rows);
}

const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const groupEvents = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const applied = read('output/r15-h152-apply-summary.json');
if (validation.failed !== 0 || validation.counts.known_verified_member_year_records !== coverage.counts.known_verified_member_year_records) throw new Error('Refusing to sync H152 after validation failure or stale coverage');
const totals = `${sources.length}來源、${claims.length}主張、${groupEvents.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h152 = '- H152（2026-10-28）：研究2017年Team 8栃木、和歌山、群馬地方媒體及宇都宮免費抽選活動。栃木縣官方回顧確認觀光campaign日期；酒店一手文章記錄本田仁美於10月5日一集地方節目介紹酒店；山本瑠香4月15日咖啡單元則只由一位刊載日期未明的觀眾網誌回憶，與官方預告相符但非電視台播後紀錄。CM、固定節目、FM GUNMA指南與宇都宮活動皆保持scheduled-only。新增8來源／8主張／8團體事件／12筆成員列，其中10筆為預告候選；本田仁美新增一個日期限定2017人年（794→795），山本已有2017切片。個人收視、訊號、活動完成、回看及接觸均未知；全部research-only，未改runtime／存檔／replay。詳見[H152研究稿](docs/research/akb-2017-regional-media-h152.md)。';
const nextTask = '- [ ] 續查2017 Team 8地方節目的正式播後記錄與回看：優先核實KANSAI白書第5／21集及FM GUNMA《STAY TUNED!》實際期號；必要時再追栃木／和歌山電視台節目索引。保留地方訊號、家庭／工作收看、播後頁面可用時間及玩家接觸未知；不以公告補作完成證據。';

const progress = split('PROGRESS.md');
progress[0] = progress[0].replace('(2026-10-27)', '(2026-10-28)');
upsertAfter(progress, '- H151（2026-10-28）', '- H152（2026-10-28）', h152);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + totals + ' H152新增8來源／8主張／8團體事件／12筆成員列（10筆scheduled-only），新增1個已核人年（本田仁美）。');
replacePrefix(progress, '- History matrix 151列', '- ' + matrixLine + ' H152為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-regional-media-h152.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h152-docs.mjs；H152 research-only。');
replacePrefix(progress, '- [ ] 續查2017年Team 8地方媒體與KawaiianTV播後資料：', nextTask);
replacePrefix(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = split('TASKS.md');
upsertAfter(tasks, '- [x] 研究2017年Team 8 CBC冠名電台', '- [x] H152（2026-10-28）', '- [x] ' + h152.slice('- H152（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + totals + ' H152新增8來源／8主張／8團體事件／12筆成員列、1個新成員人年；完整分母unknown。');
replacePrefix(tasks, '- [x] History matrix 151列', '- [x] ' + matrixLine);
save('TASKS.md', tasks);

const handoff = split('CODEX_HANDOFF.md');
handoff[0] = handoff[0].replace('(2026-10-27)', '(2026-10-28)');
upsertAfter(handoff, '- H151（2026-10-28）', '- H152（2026-10-28）', h152);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + totals + ' runtime仍沿用0.11凍結的36筆成員；H152只改研究資料與日期限定人年。');
replacePrefix(handoff, '- History matrix 151列', '- ' + matrixLine + ' H152為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H152 apply（${applied.sources_added}來源／${applied.claims_added}主張／${applied.group_events_added}團體事件／${applied.member_event_rows_added}成員列）、member-year coverage（${coverage.counts.known_verified_member_year_records}人年／分母unknown）、research validator ${validation.passed}/${validation.passed + validation.failed} PASS；研究資料與0.11凍結雜湊，不是遊戲實玩。`);
replacePrefix(handoff, '2. H69–H151', '2. H69–H152已研究至2017年Team 8地方電台、地方電視及印刷媒體。H152只把酒店一手播後記錄與一位日期未明網誌作者的個人觀眾回憶列作實際內容線索；CM、固定節目、指南及免費抽選活動仍為排程。下一步追KANSAI白書第5／21集官方播後／回看與FM GUNMA實際刊物。');
save('CODEX_HANDOFF.md', handoff);

const debug = split('DEBUG_HANDOFF.md');
debug[0] = debug[0].replace('(2026-10-27)', '(2026-10-28)');
upsertAfter(debug, '- H151（2026-10-28）', '- H152（2026-10-28）', h152);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + totals + ' runtime仍沿用0.11凍結；H152只有兩筆來源支持的活動題材，其餘十筆成員列為scheduled-only。');
replacePrefix(debug, '- History matrix 151列', '- ' + matrixLine + ' H152為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H152 apply、member-year coverage（${coverage.counts.known_verified_member_year_records}已核人年／分母unknown）、research validator ${validation.passed}/${validation.passed + validation.failed} PASS；未跑build、遊戲、browser或runtime測試。`);
replacePrefix(debug, '- 下一步：續查2017年Team 8地方媒體與KawaiianTV播後資料：', '- 下一步：' + nextTask.slice('- [ ] '.length));
save('DEBUG_HANDOFF.md', debug);

const readme = split('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + totals + ' H152研究2017 Team 8栃木、和歌山與群馬地方媒體；只有一個新增的已核人年，播放器接觸仍未知。全文research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H152新增8來源／8主張／8團體事件／12筆成員列（10筆僅為預告），新增1個2017人年（本田仁美）。山本瑠香的和歌山單元只採一位刊載日期未明的觀眾回憶；個人收看、地域訊號、宇都宮活動完成及回看未知。已核人年${coverage.counts.known_verified_member_year_records}、完整分母unknown。研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H152研究稿](docs/research/akb-2017-regional-media-h152.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = split('SOURCE_INVENTORY.md');
replacePrefix(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${totals} 探索姓名不是完整roster。H34／H97及H56–H152涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、地方冠名節目、CBC電台及地方媒體入口。來源不足時共享團體題材或保留缺口。History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`);
save('SOURCE_INVENTORY.md', inventory);
upsertSectionAfterHeading('SOURCE_INVENTORY.md', '### 2017年Team 8 CBC電台開播公告與兩集播後回顧（H151；S856–S858／C855–C857）', '### 2017年Team 8栃木、和歌山與群馬地方媒體（H152；S859–S866／C858–C865）', `- [栃木縣官方campaign回顧](https://www.pref.tochigi.lg.jp/culture/event/226.html)列2017-04-01至06-30全縣活動及觀光主題；[Team 8 CM公告](https://www.akb48team8.jp/news/kanto/20170319-452579068603931.php)與[本田仁美固定單元延續公告](https://www.akb48team8.jp/news/kanto/20170331-964946665077119.php)只證排程。\n- [ホテルエピナール那須官方播後文章](https://www.epinard.jp/blog/12253)記錄本田仁美10月5日「恋とち」介紹酒店，可支持一集已播內容；[山本瑠香官方單元預告](https://www.akb48team8.jp/news/kansai/20170329-986882900262921.php)配合[一位日期未顯示的觀眾網誌](https://ameblo.jp/ayusa19930711/entry-12267070946.html)，只能記成單一觀眾4月15日回憶，不能稱官方播後資料或公開回放。\n- [FM GUNMA指南公告](https://www.akb48team8.jp/news/kanto/20170328-304501991513942.php)只預告清水麻璃亜的《STAY TUNED!》紙本／網頁訪談；[宇都宮免費活動公告](https://www.akb48team8.jp/news/kanto/20170123-169333378345241.php)列每場200名、抽選、不能選場次及無電梯樓梯場地。兩者均未查得完成或實際取得證據。\n- 新增8來源／8主張／8團體事件／12筆成員列，10筆成員列為scheduled-only候選；本田仁美新增一個2017日期限定人年，山本瑠香沿用既有人年。本地訊號、刊物實際刊行、活動完成、玩家觀看／到場及回看方式仍unknown；研究-only。詳見[H152研究稿](docs/research/akb-2017-regional-media-h152.md)。`);

const summary = read('output/r15-summary.json');
summary.date = '2026-10-28';
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: groupEvents.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: 'H152: 2017 Team 8 Tochigi/Wakayama/Gunma regional media; schedule and viewer evidence separated; research-only',
  latest_batch_sources_added: applied.sources_added, latest_batch_claims_added: applied.claims_added,
  latest_batch_group_events_added: applied.group_events_added, latest_batch_member_event_rows_added: applied.member_event_rows_added,
  latest_batch_member_event_rows_counted: 2, latest_batch_member_years_added: 1,
  latest_batch_member_year_names: ['本田仁美'], latest_batch_scheduled_member_rows: 10,
});
summary.latest_research_batch = {
  id: 'H152', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: applied.sources_added, claims_added: applied.claims_added,
  group_events_added: applied.group_events_added, member_event_rows_added: applied.member_event_rows_added,
  counted_activity_topics: 2, scheduled_only_member_candidates: 10, member_years_added: 1,
  member_year_names_added: ['本田仁美'], verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2017-regional-media-h152.md',
};
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2));
writeText('output/r15-h152-sync-summary.json', JSON.stringify({
  batch: 'H152', sources: sources.length, claims: claims.length, group_events: groupEvents.length,
  member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records,
  member_years_added: 1, member_year_names: ['本田仁美'], denominator: null,
  matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_partial: matrix.counts.partial_mechanism,
  matrix_gaps: matrix.counts.gap, validator_passed: validation.passed, validator_failed: validation.failed,
  documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  research_only: true, runtime_changed: false,
}, null, 2));

console.log(JSON.stringify({ batch: 'H152', sources: sources.length, claims: claims.length, groupEvents: groupEvents.length, memberRows: coverage.counts.source_member_event_candidate_rows, memberYears: coverage.counts.known_verified_member_year_records, matrix: matrix.counts, validator: `${validation.passed}/${validation.passed + validation.failed} PASS` }));
