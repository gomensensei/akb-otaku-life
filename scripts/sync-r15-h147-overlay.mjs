import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const packDir = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(packDir + '/sources.json');
const claims = readJson(packDir + '/claims.json');
const events = readJson(packDir + '/events.json');
const memberEvents = readJson(packDir + '/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const summary = readJson('output/r15-summary.json');
const batch = readJson('output/r15-h147-apply-summary.json');
const previousBatch = readJson('output/r15-h146-sync-summary.json');
const checkCount = validation.passed + validation.failed;
const h147Rows = memberEvents.filter((row) => row.id.includes('h147-'));
const h147Names = [...new Set(h147Rows.filter((row) => row.member_year_counted).map((row) => row.member_name_ja))];
const h147Pairs = new Set(h147Rows.filter((row) => row.member_year_counted).map((row) => row.member_id + ':' + row.event_date.slice(0, 4)));
const newVerifiedPairs = coverage.counts.known_verified_member_year_records - previousBatch.known_verified_member_year_records;
const pack = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + coverage.counts.source_member_event_candidate_rows + '成員事件候選；' +
  coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' +
  coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const matrixLine = 'History matrix ' + matrix.rows.length + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' +
  matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' +
  validation.passed + '/' + checkCount + ' ' + (validation.failed === 0 ? 'PASS' : '有失敗') +
  '（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h147 = '- H147（2026-10-28）：研究2017年Team 8三周年前夜祭與AKB48劇場五位成員初出演。官方1月22日確認「47の素敵な街へ」於Request Hour獲第2名並公布4月2日前夜祭、4月3日劇場公演；3月票務列7,800円、每次最多兩張、超額抽選及身分核對。前夜祭規則為入場時隨機分派四區之一、限選一個攤位且開場後一小時結束；不假設等分機率或玩家中選。官方完場回顧稱4月2日47人集結、20個部活攤位並記「ザ・エイトルズ」首次樂隊挑戰；4月3日官方回顧確認47人首度全員聚集於AKB48劇場，野田陽菜乃、平野ひかる、髙橋彩香、寺田美咲、山田杏華五人首次劇場出演「7時12分の初恋」。新增' +
  batch.sources_added + '來源／' + batch.claims_added + '主張／' + batch.group_events_added + '團體事件／' + batch.member_event_rows_added +
  '筆成員列，涉及' + batch.distinct_counted_members + '個唯一身份；去重新增' + newVerifiedPairs + '個2017人年（' +
  previousBatch.known_verified_member_year_records + '→' + coverage.counts.known_verified_member_year_records + '），完整分母unknown。周年書僅官方搜尋索引排程，CS音樂劇放送僅預告；購票、交通、攤位選擇、書籍可得性與收看均不推定。全部research-only，未改runtime／存檔／replay。詳見[H147研究稿](docs/research/akb-2017-team8-third-anniversary-h147.md)。';
const nextTask = '- [ ] 續查2017年Team 8全員與地方代表的媒體／公演遭遇，從「ブンブン！エイト大放送！」終回及後續公開舞台中選取有完播或完場來源的題材；逐項核播出／公開日期、名單、區域可及性與延後回看，不重複計周年場面。';
const applyCommand = 'node scripts/apply-akb-2017-team8-third-anniversary-h147.mjs';
const syncCommand = 'node scripts/sync-r15-h147-overlay.mjs';

function editLines(path, callback) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  callback(lines);
  writeFileSync(file, lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
}
function replacePrefix(lines, prefix, value) {
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error('Missing active document line: ' + prefix);
  lines[index] = value;
}
function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) {
    lines.splice(existing, 1);
    if (lines[existing] === '') lines.splice(existing, 1);
  }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error('Missing insertion anchor: ' + anchor);
  lines.splice(index + 1, 0, '', value, '');
}
function placeSectionBefore(document, heading, section, anchorHeading) {
  const lines = document.split(/\r?\n/);
  const oldStart = lines.findIndex((line) => line === heading);
  if (oldStart >= 0) {
    let oldEnd = lines.findIndex((line, index) => index > oldStart && line.startsWith('### '));
    if (oldEnd < 0) oldEnd = lines.length;
    lines.splice(oldStart, oldEnd - oldStart);
  }
  const anchor = lines.findIndex((line) => line === anchorHeading);
  if (anchor < 0) throw new Error('Missing SOURCE_INVENTORY anchor: ' + anchorHeading);
  const before = lines.slice(0, anchor);
  while (before.length > 0 && before.at(-1) === '') before.pop();
  return [...before, '', ...section.trim().split(/\r?\n/), '', ...lines.slice(anchor)].join('\n');
}

editLines('PROGRESS.md', (lines) => {
  lines[0] = lines[0].replace('(2026-10-27)', '(2026-10-28)');
  upsertAfter(lines, '- H146（2026-10-28）', '- H147（2026-10-28）', h147);
  replacePrefix(lines, '- R15累積pack：', '- R15累積pack：' + pack + ' H147新增6來源／6主張／7團體事件／15筆成員列；13個唯一身份支持13個日期限定的2017人年，完整分母unknown。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H147為research-only。');
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：' + applyCommand + '、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及' + syncCommand + '；H147 research-only。');
  const nextIndex = lines.findIndex((line) => line.startsWith('- [ ] 續查2017年Team 8三周年特別公演'));
  if (nextIndex >= 0) lines[nextIndex] = nextTask;
  else if (!lines.some((line) => line === nextTask)) throw new Error('Missing active PROGRESS next task');
});

editLines('TASKS.md', (lines) => {
  const head = lines.findIndex((line) => line.startsWith('> **目前R15'));
  if (head >= 0) lines[head] = lines[head].replace('2026-10-27', '2026-10-28');
  upsertAfter(lines, '- [x] H146（2026-10-28）', '- [x] H147（2026-10-28）', '- [x] ' + h147.slice('- H147（2026-10-28）：'.length));
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' H147新增6來源／6主張／7團體事件／15筆成員列；13個唯一身份新增13個來源支持的2017人年，完整分母unknown。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  lines[0] = lines[0].replace('(2026-10-27)', '(2026-10-28)');
  upsertAfter(lines, '- H146（2026-10-28）', '- H147（2026-10-28）', h147);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime仍沿用0.11凍結的36筆成員；H147只改研究資料。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H147為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：H147 apply、member-year coverage（' + coverage.counts.known_verified_member_year_records + '人年、分母unknown）、research validator ' + validation.passed + '/' + checkCount + ' PASS及overlay sync；涵蓋研究資料、矩陣與0.11凍結雜湊，不是遊戲實玩。');
  replacePrefix(lines, '2. H69–', '2. H69–H147已核至2017年4月Team 8埼玉前夜祭及AKB48劇場三周年公演。分開售票抽選、限時隨機分區、完場活動與五位劇場初出演；周年書索引及5月CS放送仍是排程證據，玩家出席和收看未知。下一步查2017年Team 8媒體及地方公演題材。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H146（2026-10-28）', '- H147（2026-10-28）', h147);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime仍沿用0.11凍結；H147新增周年售票／完成演出、5位劇場初出演及15筆來源支持成員角色。');
  replacePrefix(lines, '- History matrix', '- ' + matrixLine + ' H147為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：H147 apply、member-year coverage（' + coverage.counts.known_verified_member_year_records + '已核人年／分母unknown）、research validator ' + validation.passed + '/' + checkCount + ' PASS及overlay sync；未跑build、遊戲、browser或runtime測試。');
  replacePrefix(lines, '- 下一步：續查2017年Team 8三周年特別公演', '- 下一步：' + nextTask.slice('- [ ] '.length));
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + ' H147新增Team 8三周年前夜祭與AKB48劇場五位初出演；research-only，未接runtime／存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H147核對2017年Request Hour「47の素敵な街へ」第2名、埼玉前夜祭限時隨機攤位規則、4月2日完場演出及4月3日劇場首次47人集結。五位成員首次演出「7時12分の初恋」。周年書直接頁本次cache miss，CS音樂劇只確認預告；購票、交通、玩家入場、閱讀及收看unknown。已核人年' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。研究validator ' + validation.passed + '/' + checkCount + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H147研究稿](docs/research/akb-2017-team8-third-anniversary-h147.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
  replacePrefix(lines, '共用矩陣執行規則：', '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收' + validation.passed + '/' + checkCount + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[0] = inventoryLines[0].replace('(2026-10-27)', '(2026-10-28)');
inventoryLines[current] = '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + pack + '探索姓名不是完整roster。H34／H97及H56–H147涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、初日與後續區域活動。來源不足時共享團體題材或保留缺口。' + matrixLine + '來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。';
inventory = inventoryLines.join('\n');
const heading = '### 2017年Team 8三周年前夜祭、AKB48劇場47人集結與五位成員初出演（H147；S839–S844／C839–C844）';
const section = heading + '\n\n' +
  '- [1月22日官方結果與周年公布](https://www.akb48team8.jp/news/list/20170122-136911222334755.php)記「47の素敵な街へ」於Request Hour第2名，並公布4月2日前夜祭及4月3日劇場公演；倉野尾成美的一句台上說話由官方歸因，不泛化成觀眾共識。\n' +
  '- [3月2日活動預告](https://www.akb48team8.jp/news/kanto/20170302-160954873398644.php)列4月2日晝夜兩場、全員主場演出安排及不同前座；[3月16日售票／攤位規則](https://www.akb48team8.jp/news/kanto/20170316-591438971039211.php)列7,800円、每次最多兩張、超額抽選、本人核對、入場隨機分區選一攤位及一小時限制。沒有申請母數、中選率或四區等機率。\n' +
  '- [4月27日埼玉完場回顧](https://www.akb48team8.jp/report/kanto/20170427-358811657695090.php)稱47名成員集結，記20種部活攤位、輪椅籃球／ボッチャ、「ザ・エイトルズ」首次樂隊挑戰、髙橋彩音的地方中心角色、山田杏華「FIRST LOVE」初演及中野郁海音樂劇角色。報告只預告5月CS播出，日期及完成狀態未核。\n' +
  '- [5月2日劇場完場回顧](https://www.akb48team8.jp/report/kanto/20170502-875586714734653.php)確認4月3日為全47名首次同聚AKB48劇場；野田陽菜乃、平野ひかる、髙橋彩香、寺田美咲、山田杏華五人首次劇場出演「7時12分の初恋」。本批保留47人數而不重建未完整列名的全員名冊。\n' +
  '- [周年書安排](https://www.akb48team8.jp/news/list/20170317-773415114366764.php)只從官方索引讀取：4月2日先行、4月10日一般發售及編年內容；原頁cache miss。玩家購票、入場、攤位選擇、購書、收看皆unknown。\n' +
  '- 新增6來源／6主張／7團體事件／15筆成員列，涉及13個唯一身份；去重新增' + newVerifiedPairs + '個2017人年（' + previousBatch.known_verified_member_year_records + '→' + coverage.counts.known_verified_member_year_records + '），完整分母unknown。全部research-only；詳見[H147研究稿](docs/research/akb-2017-team8-third-anniversary-h147.md)。';
inventory = placeSectionBefore(inventory, heading, section, '### 2016年Team 8千葉巡演、新代表首次披露與「エイトの日」舞台（H146；S833–S838／C833–C838）');
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H147: Team 8 third-anniversary eve, theater anniversary and five theater debuts; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: h147Names,
  latest_batch_member_year_pairs: h147Pairs.size, deduplicated_member_year_records_added: newVerifiedPairs,
  target_is_mandatory: false, requires_forced_follow_up: false, independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H147: Team 8 schedules, completed anniversary events, five named theater debuts and optional later media; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: h147Names,
  latest_batch_member_year_pairs: h147Pairs.size, deduplicated_member_year_records_added: newVerifiedPairs,
});
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h147-sync-summary.json', {
  batch: 'H147', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records,
  member_year_denominator: coverage.counts.verified_member_year_denominator, cohort_rows: coverage.counts.unified_member_cohort_rows,
  matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_partial: matrix.counts.partial_mechanism, matrix_gaps: matrix.counts.gap,
  validator_passed: validation.passed, validator_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({ batch: 'H147', documents_updated: 7, pack, matrix: matrixLine, new_member_years: newVerifiedPairs, counted_member_names: h147Names }));
