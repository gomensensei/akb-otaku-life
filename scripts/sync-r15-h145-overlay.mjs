import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const packDir = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${packDir}/sources.json`);
const claims = readJson(`${packDir}/claims.json`);
const events = readJson(`${packDir}/events.json`);
const memberEvents = readJson(`${packDir}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const summary = readJson('output/r15-summary.json');
const batch = readJson('output/r15-h145-apply-summary.json');
const previousBatch = readJson('output/r15-h144-sync-summary.json');
const checkCount = validation.passed + validation.failed;
const h145Members = memberEvents.filter((row) => row.id.includes('h145-'));
const h145Names = [...new Set(h145Members.filter((row) => row.member_year_counted).map((row) => row.member_name_ja))];
const h145Pairs = new Set(h145Members.filter((row) => row.member_year_counted).map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`));
const newVerifiedPairs = coverage.counts.known_verified_member_year_records - previousBatch.known_verified_member_year_records;
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h145 = `H145（2026-10-28）：研究Team 8沖繩結成2周年兩日活動。官方預告列47名演唱會計劃成員及西日本／東日本祭典分組；另核少量追加席抽選規則、3月25日交通／時間更新、4月2／3日完場回顧和紀念書公告。兩篇回顧分別列横山結衣、佐藤栞、谷優里（4月2日）及岩﨑萌花（4月3日）缺席；47名成員各以至少一日的團體報告建立一筆共享活動題材，預告47筆不計出席。另記藤村菜月、山本亜依、岩﨑萌花於4月2日公開宣布畢業，不推定正式離隊日。約2,400及「延べ4,800」保留為官方回顧口徑；票務中選率、玩家入場、個人交通、全套曲目cast與天候結果unknown。新增${batch.sources_added}來源／${batch.claims_added}主張／${batch.group_events_added}團體事件／${batch.member_event_rows_added}筆成員列（${batch.scheduled_only_member_rows}預告候選、${batch.confirmed_member_rows}共享活動、${batch.public_graduation_announcement_rows}畢業宣布）；47組活動人年中去重新增${newVerifiedPairs}組（${previousBatch.known_verified_member_year_records}→${coverage.counts.known_verified_member_year_records}），分母unknown。全部research-only，未改runtime／存檔／replay。詳見[H145研究稿](docs/research/akb-2016-team8-okinawa-second-anniversary-h145.md)。`;
const nextTask = '- [ ] 續查2016-06-25千葉公演中愛知／三重／長崎代表新Team 8成員的首次披露與首次公開演出：核對三位成員的唯一身份、首次見面（若來源可支持）、表演及預定／完成名單；不能把官方回顧倒推成玩家當日已知。';

function editLines(path, callback) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  callback(lines);
  writeFileSync(file, `${lines.join('\n').replace(/\n+$/, '')}\n`, 'utf8');
}
function replacePrefix(lines, prefix, value) {
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing active document line: ${prefix}`);
  lines[index] = value;
}
function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) {
    lines.splice(existing, 1);
    if (lines[existing] === '') lines.splice(existing, 1);
  }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error(`Missing insertion anchor: ${anchor}`);
  lines.splice(index + 1, 0, '', value, '');
}
function placeSectionAfter(document, heading, section, anchorHeading) {
  const lines = document.split(/\r?\n/);
  const oldStart = lines.findIndex((line) => line === heading);
  if (oldStart >= 0) {
    let oldEnd = lines.findIndex((line, index) => index > oldStart && line.startsWith('### '));
    if (oldEnd < 0) oldEnd = lines.length;
    lines.splice(oldStart, oldEnd - oldStart);
  }
  const anchor = lines.findIndex((line) => line === anchorHeading);
  if (anchor < 0) throw new Error(`Missing SOURCE_INVENTORY anchor: ${anchorHeading}`);
  const nextHeading = lines.findIndex((line, index) => index > anchor && line.startsWith('### '));
  const insertion = nextHeading < 0 ? lines.length : nextHeading;
  const before = lines.slice(0, insertion);
  while (before.length > 0 && before.at(-1) === '') before.pop();
  const after = insertion === lines.length ? [] : lines.slice(insertion);
  return [...before, '', ...section.trim().split(/\r?\n/), '', ...after].join('\n');
}

editLines('PROGRESS.md', (lines) => {
  if (lines[0].includes('(2026-10-27)')) lines[0] = lines[0].replace('(2026-10-27)', '(2026-10-28)');
  upsertAfter(lines, '- H144（2026-10-28）', '- H145（2026-10-28）', `- ${h145}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H145新增6來源／6主張／6團體事件／97筆成員列；47筆預告不計，47筆共享活動有47名成員參與至少一日，3筆畢業宣布不計離隊；去重新增${newVerifiedPairs}人年，分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H145為research-only。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2016-team8-okinawa-h145.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-h145-overlay.mjs`；H145 research-only。');
  const oldNext = lines.findIndex((line) => line.startsWith('- [ ] 沿Team 8官方巡演索引研究2016年4月2–3日沖縄結成2周年'));
  if (oldNext < 0 && !lines.some((line) => line === nextTask)) throw new Error('Missing active PROGRESS next task');
  if (oldNext >= 0) lines[oldNext] = nextTask;
});

editLines('TASKS.md', (lines) => {
  const head = lines.findIndex((line) => line.startsWith('> **目前R15'));
  if (head >= 0) lines[head] = lines[head].replace('2026-10-27', '2026-10-28');
  upsertAfter(lines, '- [x] H144（2026-10-28）', '- [x] H145（2026-10-28）', `- [x] ${h145}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} H145新增6來源／6主張／6團體事件／97筆成員列；47筆預告不計、47筆跨兩日共享活動、3筆畢業宣布不計離隊；去重新增${newVerifiedPairs}人年，分母unknown。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  if (lines[0].includes('(2026-10-27)')) lines[0] = lines[0].replace('(2026-10-27)', '(2026-10-28)');
  upsertAfter(lines, '- H144（2026-10-28）', '- H145（2026-10-28）', `- ${h145}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime仍沿用0.11凍結的36筆成員；H145只改研究資料。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H145為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：H145 apply、member-year coverage（${coverage.counts.known_verified_member_year_records}人年、分母unknown）、research validator ${validation.passed}/${checkCount} PASS及overlay sync；涵蓋研究資料、矩陣與0.11凍結雜湊，不是遊戲實玩。`);
  replacePrefix(lines, '2. H69–', '2. H69–H145已核至2016年4月2–3日Team 8沖繩結成2周年；預定47人與日別缺席（4月2日三位、4月3日一位）分開，三名畢業宣布未推離隊日期。追加席抽選無中選率，更新後祭典時刻為13:00–15:00，開場12:00；官方報告「延べ4,800人」不是獨立觀眾。下一步核2016-06-25千葉公演三位新Team 8成員披露／初演及前後名單，保持公告知情日與後見報道分層。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H144（2026-10-28）', '- H145（2026-10-28）', `- ${h145}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime仍沿用0.11凍結；H145保存47筆預告、47筆按日排除缺席後的共享活動及3筆公告題材。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H145為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：H145 apply、member-year coverage（${coverage.counts.known_verified_member_year_records}已核人年／分母unknown）、research validator ${validation.passed}/${checkCount} PASS及overlay sync；未跑build、遊戲、browser或runtime測試。`);
  const nextPrefix = '- 下一步：沿官方Team 8巡演索引核2016-04-02／03沖縄';
  replacePrefix(lines, nextPrefix, `- 下一步：${nextTask.slice('- [ ] '.length)}`);
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack} H145新增沖繩兩日周年活動、票務與交通更新、日別缺席、畢業宣布及可選紀念書；research-only，未接runtime／存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H145核實2016年Team 8沖繩結成2周年的預告、抽選規則、交通／時間修訂、兩日官方回顧及紀念書公告。47名成員各有至少一日團體活動證據，但日別缺席（4月2日三人、4月3日一人）分開保留；3名畢業宣布不推正式離隊日。「延べ4,800人」沿官方回顧口徑記錄。已核人年${coverage.counts.known_verified_member_year_records}、完整分母unknown。研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H145研究稿](docs/research/akb-2016-team8-okinawa-second-anniversary-h145.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
  replacePrefix(lines, '共用矩陣執行規則：', `共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[0] = inventoryLines[0].replace('(2026-10-27)', '(2026-10-28)');
inventoryLines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H145涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、初日與後續區域活動。來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const heading = '### 2016年Team 8沖繩結成2周年預告、兩日活動與延後回看入口（H145；S827–S832／C827–C832）';
const h145Section = `${heading}

- [官方周年活動公告](https://www.akb48team8.jp/news/kyushu/20160202-208537757701261.php)列全47名計劃演唱會出演者，祭典分4月2日西日本23人、4月3日東日本25人，宮里莉羅兩日均列名。預告不等於完成出席。
- [官方追加席公告](https://www.akb48team8.jp/news/list/20160229-514204788447170.php)列4,800円指定席、每申請最多兩張、限期申請及超額抽選；沒有申請總數或中選率。
- [官方交通／時間更新](https://www.akb48team8.jp/news/kyushu/20160325-717816445984779.php)把開場更新為12:00、祭典改為13:00–15:00，演唱會17:00；中城城跡當日無可用觀光停車場，建議公共交通或JTB接駁。
- [首日回顧](https://www.akb48team8.jp/report/kyushu/20160414-453729425806147.php)列4月2日横山結衣、佐藤栞、谷優里缺席及三位成員公開宣布畢業；山本亜依的劇場畢業公演僅屬預定。[第二日回顧](https://www.akb48team8.jp/report/kyushu/20160414-555647836604027.php)列4月3日岩﨑萌花缺席、藤村菜月最後成員致意、「夢へのルート」與山田菜々美Center，並把約2,400／延べ4,800標作官方報告數字。
- [官方紀念書公告](https://www.akb48team8.jp/news/list/20160331-874970595502399.php)列4月2日會場先行發售、1,204円未稅及47人名鑑；庫存與玩家購買未知。
- 新增${batch.sources_added}來源／${batch.claims_added}主張／${batch.group_events_added}團體事件／${batch.member_event_rows_added}筆成員列（47筆預告不計、47筆共享活動參與、3筆畢業宣布不計離隊）；47個已核活動人年中去重新增${newVerifiedPairs}個（${previousBatch.known_verified_member_year_records}→${coverage.counts.known_verified_member_year_records}），完整分母unknown。全部research-only；詳見[H145研究稿](docs/research/akb-2016-team8-okinawa-second-anniversary-h145.md)。

`;
inventory = placeSectionAfter(inventory, heading, h145Section, '### 2016年Team 8新潟県巡演預告、完場與事後追看入口（H144；S824–S826／C823–C826）');
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H145: Team 8 Okinawa two-day anniversary, daily absences, ticket/access updates and optional book; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: h145Names,
  latest_batch_member_year_pairs: h145Pairs.size, deduplicated_member_year_records_added: newVerifiedPairs,
  target_is_mandatory: false, requires_forced_follow_up: false, independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H145: Team 8 Okinawa anniversary, scheduled roster, daily reports and ticket/access updates; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: h145Names,
  latest_batch_member_year_pairs: h145Pairs.size, deduplicated_member_year_records_added: newVerifiedPairs,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  research_validation: `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}; research only, not game or browser validation`,
});
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.rows.length; summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed; summary.research_validation_failed = validation.failed;
summary.research_validation = `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}`;
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h145-sync-summary.json', {
  batch: 'H145', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources_added: batch.sources_added, claims_added: batch.claims_added, group_events_added: batch.group_events_added,
  member_topic_candidates_added: batch.member_event_rows_added, scheduled_only_rows: batch.scheduled_only_member_rows,
  completed_participant_rows: batch.confirmed_member_rows, public_graduation_announcement_rows: batch.public_graduation_announcement_rows,
  distinct_members_with_topics: h145Names.length, distinct_member_year_pairs_in_batch: h145Pairs.size,
  deduplicated_member_year_records_added: newVerifiedPairs, known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  full_denominator: null, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed, validation_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({ batch: 'H145', validator: `${validation.passed}/${checkCount}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, distinctParticipants: h145Names.length, h145Rows: h145Members.length, batchPersonYearPairs: h145Pairs.size, deduplicatedMemberYearsAdded: newVerifiedPairs, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
