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
const batch = readJson('output/r15-h146-apply-summary.json');
const previousBatch = readJson('output/r15-h145-sync-summary.json');
const checkCount = validation.passed + validation.failed;
const h146Members = memberEvents.filter((row) => row.id.includes('h146-'));
const h146Names = [...new Set(h146Members.filter((row) => row.member_year_counted).map((row) => row.member_name_ja))];
const h146Pairs = new Set(h146Members.filter((row) => row.member_year_counted).map((row) => `${row.member_id}:${row.event_date.slice(0, 4)}`));
const newVerifiedPairs = coverage.counts.known_verified_member_year_records - previousBatch.known_verified_member_year_records;
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : '有失敗'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h146 = `H146（2026-10-28）：研究2016年Team 8千葉巡演中三位新代表的首次公開亮相與後續舞台。官方5月26日索引列16名預定主出演者及4,800円抽選售票條件；原頁本輪cache miss，故不當作直接核讀。6月25日官方公告首次介紹歌田初夏、野田陽菜乃、寺田美咲，並在事後回述她們6月18日於新潟總選後台與44名既有成員初見；該細節不是6月18日普通粉絲必然知情。7月8日完場回顧確認16名主cast、坂口渚沙／倉野尾成美兩位協助及三名新人部分演出；另分記長崎代表甄選公告、LoGiRL訪談預定發布和8月8日三場「となりのバナナ」角色。歌田、野田、寺田各有3個不同的來源支持2016活動題材，使用同一canonical Team 8身份；正式加入日與完整在籍期不推定。新增${batch.sources_added}來源／${batch.claims_added}主張／${batch.group_events_added}團體事件／${batch.member_event_rows_added}筆成員列，其中16筆預告及3筆訪談排程不計出席或完成，21名成員有具日期活動證據，去重新增${newVerifiedPairs}人年（${previousBatch.known_verified_member_year_records}→${coverage.counts.known_verified_member_year_records}），完整人年分母unknown。票務結果、LoGiRL內容是否按時發布、地域可及性、玩家入場／閱讀皆未知。研究及遭遇草稿research-only，未改runtime／存檔／replay。詳見[H146研究稿](docs/research/akb-2016-team8-chiba-new-member-debut-h146.md)。`;
const nextTask = '- [ ] 續查2017年Team 8三周年特別公演與新增代表的劇場初出演：逐項核對演出日期、實際名單、五位首登場成員與節目曲目；以官方報告確認，並把排程、完成演出、後來回看及玩家可及性分開。';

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
  upsertAfter(lines, '- H145（2026-10-28）', '- H146（2026-10-28）', `- ${h146}`);
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack} H146新增6來源／6主張／6團體事件／46筆成員列；16筆預告與3筆訪談排程不計，21筆千葉完成活動、3筆後台活動及3筆八月舞台列支持21個唯一成員身份；去重新增${newVerifiedPairs}人年，分母unknown。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H146為research-only。`);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：`node scripts/apply-akb-2016-team8-chiba-new-member-h146.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-h146-overlay.mjs`；H146 research-only。');
  const oldNext = lines.findIndex((line) => line.startsWith('- [ ] 續查2016-06-25千葉公演中愛知／三重／長崎代表新Team 8成員'));
  if (oldNext < 0 && !lines.some((line) => line === nextTask)) throw new Error('Missing active PROGRESS next task');
  if (oldNext >= 0) lines[oldNext] = nextTask;
});

editLines('TASKS.md', (lines) => {
  const head = lines.findIndex((line) => line.startsWith('> **目前R15'));
  if (head >= 0) lines[head] = lines[head].replace('2026-10-27', '2026-10-28');
  upsertAfter(lines, '- [x] H145（2026-10-28）', '- [x] H146（2026-10-28）', `- [x] ${h146}`);
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} H146新增6來源／6主張／6團體事件／46筆成員列；16筆演出預告、3筆訪談排程不計；21筆完成活動與6筆新人題材支持21個唯一成員身份；去重新增${newVerifiedPairs}人年，分母unknown。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  if (lines[0].includes('(2026-10-27)')) lines[0] = lines[0].replace('(2026-10-27)', '(2026-10-28)');
  upsertAfter(lines, '- H145（2026-10-28）', '- H146（2026-10-28）', `- ${h146}`);
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack} runtime仍沿用0.11凍結的36筆成員；H146只改研究資料。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H146為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：H146 apply、member-year coverage（${coverage.counts.known_verified_member_year_records}人年、分母unknown）、research validator ${validation.passed}/${checkCount} PASS及overlay sync；涵蓋研究資料、矩陣與0.11凍結雜湊，不是遊戲實玩。`);
  replacePrefix(lines, '2. H69–', '2. H69–H146已核至2016年6月25日千葉巡演及三位新代表首次公開亮相，並追至8月8日「エイトの日」三場分配。16人預告cast、2名協助與3名新人分開；6月18日後台初見為6月25日才披露。正式加入日期、票務結果和LoGiRL文章完成未知。下一步核三周年劇場初出演的日期與實際名單。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H145（2026-10-28）', '- H146（2026-10-28）', `- ${h146}`);
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack} runtime仍沿用0.11凍結；H146保存16筆預定cast、21筆千葉完成活動及三位新成員的後台／八月舞台題材，另有3筆訪談排程不計完成。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H146為research-only。`);
  replacePrefix(lines, '- 最近重跑的命令：', `- 最近重跑的命令：H146 apply、member-year coverage（${coverage.counts.known_verified_member_year_records}已核人年／分母unknown）、research validator ${validation.passed}/${checkCount} PASS及overlay sync；未跑build、遊戲、browser或runtime測試。`);
  const nextPrefix = '- 下一步：續查2016-06-25千葉公演';
  replacePrefix(lines, nextPrefix, `- 下一步：${nextTask.slice('- [ ] '.length)}`);
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', `> 研究狀態：R15累積${pack} H146新增千葉巡演預定／完場cast、三位新代表首次披露、後台初見與八月不同場次舞台；research-only，未接runtime／存檔。`);
  replacePrefix(lines, '研究資料更新至', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H146核對2016年Team 8千葉巡演16人預告cast、21名官方報告參與者、三位新代表的6月18日後台初見／6月25日首次披露及8月8日「となりのバナナ」場次。16筆預告與3筆LoGiRL發布安排不計完成或玩家接觸；官方搜尋索引頁與直接讀取的報告分層保留。正式加入日、個人票務結果、訪談是否發布及玩家可及性unknown。已核人年${coverage.counts.known_verified_member_year_records}、完整分母unknown。研究validator ${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H146研究稿](docs/research/akb-2016-team8-chiba-new-member-debut-h146.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
  replacePrefix(lines, '共用矩陣執行規則：', `共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[0] = inventoryLines[0].replace('(2026-10-27)', '(2026-10-28)');
inventoryLines[current] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H146涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、初日與後續區域活動。來源不足時共享團體題材或保留缺口。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventoryLines.join('\n');
const heading = '### 2016年Team 8千葉巡演、新代表首次披露與「エイトの日」舞台（H146；S833–S838／C833–C838）';
const h146Section = `${heading}

- [5月26日官方售票／名單公告](https://www.akb48team8.jp/news/sp/kanto/20160526-130734672665585.php)的官方搜尋索引列6月25日晝夜兩場、16名預定出演者、4,800円票價及超額抽選；原頁本次cache miss，故不是直接閱讀正文。抽選率、個人結果與到場未知。
- [6月25日新代表披露](https://www.akb48team8.jp/news/list/20160625-448786646044660.php)記歌田初夏、野田陽菜乃、寺田美咲首次公開亮相並演出「ハート型ウイルス」；同文在6月25日才回述三人於6月18日曾在總選會場後台與既有44名成員初見。
- [7月8日千葉完場回顧](https://www.akb48team8.jp/report/kanto/20160708-149213294797728.php)確認16名主cast與預告相同，另列坂口渚沙、倉野尾成美兩位協助及三名新人部分出演。另有[寺田美咲獲選長崎代表公告](https://www.akb48team8.jp/news/kyushu/20160625-445579276319553.php)。
- [LoGiRL訪談安排](https://www.akb48team8.jp/news/list/20160701-543503572155732.php)只從官方索引讀得預定7月3–5日逐日發布，不能確認實際上線或玩家可讀。
- [8月8日「エイトの日」回顧](https://www.akb48team8.jp/report/kanto/20160819-305001717700091.php)列歌田在朝PIT、野田在おやつPIT、寺田在夜PIT，三人分別演出「となりのバナナ」。
- 新增${batch.sources_added}來源／${batch.claims_added}主張／${batch.group_events_added}團體事件／${batch.member_event_rows_added}筆成員列：16筆預定cast、21筆千葉完成活動、3筆後台初會面、3筆訪談排程及3筆八月舞台角色。三名新人各有3個來源支持的活動題材；21位完成活動成員中去重新增${newVerifiedPairs}人年，完整分母unknown。全部research-only；詳見[H146研究稿](docs/research/akb-2016-team8-chiba-new-member-debut-h146.md)。

`;
inventory = placeSectionAfter(inventory, heading, h146Section, '### 2016年Team 8沖繩結成2周年預告、兩日活動與延後回看入口（H145；S827–S832／C827–C832）');
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H146: Team 8 Chiba tour and three newcomer public activity topics; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: h146Names,
  latest_batch_member_year_pairs: h146Pairs.size, deduplicated_member_year_records_added: newVerifiedPairs,
  target_is_mandatory: false, requires_forced_follow_up: false, independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H146: Team 8 Chiba scheduled cast, completed report, and newcomer stage roles; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows_added: batch.member_event_rows_added,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: h146Names,
  latest_batch_member_year_pairs: h146Pairs.size, deduplicated_member_year_records_added: newVerifiedPairs,
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  research_validation: `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}; research only, not game or browser validation`,
});
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.rows.length; summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed; summary.research_validation_failed = validation.failed;
summary.research_validation = `${validation.passed}/${checkCount} ${validation.failed === 0 ? 'PASS' : 'FAIL'}`;
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h146-sync-summary.json', {
  batch: 'H146', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources_added: batch.sources_added, claims_added: batch.claims_added, group_events_added: batch.group_events_added,
  member_topic_candidates_added: batch.member_event_rows_added, scheduled_only_rows: (batch.scheduled_only_cast_rows + batch.scheduled_only_interview_rows),
  completed_participant_rows: 21, public_graduation_announcement_rows: 0,
  distinct_members_with_topics: h146Names.length, distinct_member_year_pairs_in_batch: h146Pairs.size,
  deduplicated_member_year_records_added: newVerifiedPairs, known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  full_denominator: null, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap,
  validation_passed: validation.passed, validation_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({ batch: 'H146', validator: `${validation.passed}/${checkCount}`, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: coverage.counts.source_member_event_candidate_rows, knownMemberYears: coverage.counts.known_verified_member_year_records, distinctParticipants: h146Names.length, h146Rows: h146Members.length, batchPersonYearPairs: h146Pairs.size, deduplicatedMemberYearsAdded: newVerifiedPairs, matrixRows: matrix.rows.length, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }));
