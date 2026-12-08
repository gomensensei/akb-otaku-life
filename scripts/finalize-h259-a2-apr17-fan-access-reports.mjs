import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: `${base}/sources.json`,
  claims: `${base}/claims.json`,
  events: `${base}/events.json`,
  members: `${base}/member-events.json`,
  matrix: 'config/qa/history-interaction-matrix.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  report: 'docs/research/akb-2006-a2-apr17-fan-access-reports-h259.md',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
function editLines(path, edit) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  edit(lines);
  writeFileSync(absolute, lines.join('\n').replace(/\n/g, newline), 'utf8');
}
function replaceLine(path, predicate, replacement) {
  editLines(path, (lines) => {
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate target line in ${path}`);
    lines[index] = replacement;
  });
}
function insertBefore(path, predicate, block) {
  editLines(path, (lines) => {
    if (lines.includes(block[0])) return;
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate insertion marker in ${path}`);
    lines.splice(index, 0, ...block);
  });
}

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.members);
const coverage = read(paths.coverage);
const roster = read(paths.roster);
const matrix = read(paths.matrix);
const sourceIndexId = 'AKB15-S1276';
const sourceDiaryId = 'AKB15-S1277';
const titleClaimId = 'AKB15-C1279';
const diaryClaimId = 'AKB15-C1280';
const eventId = 'akb-2006-team-a-2nd-stage-apr-17-single-observer-ticket-stop-report';
if (sources.length !== 1274 || claims.length !== 1278 || events.length !== 1025 || memberEvents.length !== 3804 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2500 || matrix.rows.length !== 251) {
  if (sources.some((row) => row.id === sourceIndexId) && sources.some((row) => row.id === sourceDiaryId) && claims.some((row) => row.id === diaryClaimId) && events.some((row) => row.id === eventId)) {
    console.log('H259 data already applied; no-op.');
    process.exit(0);
  }
  throw new Error('H259 expected H258 checkpoint is missing or changed.');
}

const sourceIndex = {
  id: sourceIndexId,
  title: 'AKB48＠メモリスト：Team A 2nd「会いたかった」公演レポート一覧（2006年4月17日項）',
  url: 'https://akb48.blog.fc2.com/blog-entry-16541.html',
  published_at: '2015-02-11',
  publication_date_status: 'The directly opened archive index displays 2015/02/11 12:45; timezone is not independently confirmed.',
  retrieved_at: '2026-11-06',
  source_level: 'D_fan_report_archive_index_title_only',
  observed_via: 'Directly opened the 2015 retrospective report index on 2026-11-06. It lists a 2006-04-17 report under the title 「月曜なのに満員３００名」 and links the underlying entry to blog-entry-78.html. Opening the linked report returned a cache miss. The title is only an archive label: it does not independently establish an actual count of 300, venue capacity, attendance, a sellout rule or a ticketing policy.',
  content_sensitivity: 'historical fan-report index title only; do not infer body contents or attendee count from headline',
  claims: [titleClaimId],
  retrieval_status: 'index_directly_opened_target_report_cache_miss',
};
const sourceDiary = {
  id: sourceDiaryId,
  title: 'cinderella story：2006年4月月別檔案（4月17日Team A公演摘要）',
  url: 'https://uranokazumi.hatenadiary.jp/archive/2006/04',
  published_at: '2006-04-18',
  publication_date_status: 'The directly opened monthly archive places the 「AKB48（TEAM A）4月17日公演」 entry under 2006-04-18. The original per-entry URL returned a cache miss; visible archive excerpt only.',
  retrieved_at: '2026-11-06',
  source_level: 'C_contemporaneous_single_fan_blog_archive_excerpt',
  observed_via: 'Directly opened the author-maintained April 2006 archive on 2026-11-06. The 2006-04-18 entry titled 「AKB48（TEAM A）4月17日公演」 shows 19:00–20:40 and says that, despite Monday, tickets had reached 「札止め」 by 18:00; the author comments that it was becoming harder for salaried workers to visit spontaneously. The full entry could not be opened, so retain this as one author’s visible archive excerpt and attributed opinion. It gives no audited attendance total, venue capacity, detailed ticket rules or population-level work schedule evidence.',
  content_sensitivity: 'single fan’s contemporaneous archive excerpt and subjective access comment; do not identify the author beyond the public archive or generalize the view',
  claims: [diaryClaimId],
  retrieval_status: 'monthly_archive_directly_opened_original_entry_cache_miss',
};
const titleClaim = {
  id: titleClaimId,
  claim: 'AKB48＠メモリスト於2015-02-11刊出的Team A 2nd公演報告索引，在2006-04-17項下列有「月曜なのに満員３００名」一文標題；原始報告連結在本次開啟時cache miss。因此這只核實檔案索引上的標題及所標日期，不證明300人實到、場地容量、滿座狀況、售票規則或其他觀眾經驗。',
  source_ids: [sourceIndexId],
  event_date: '2006-04-17',
  known_since: '2015-02-11',
  date_precision: 'The retrospective index displays the report beneath 2006-04-17; the original report’s own timestamp and contents were not retrievable.',
  verification_status: 'directly_opened_retrospective_report_index_title_only; linked_original_page_cache_miss',
  claim_type: 'FAN_REPORT_ARCHIVE_TITLE_INDEX_ONLY',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Do not interpret 「満員300名」 as an observed headcount, capacity, sold-out definition or official access rule. The underlying fan report was unavailable.',
};
const diaryClaim = {
  id: diaryClaimId,
  claim: 'cinderella story的2006-04-18月誌檔案列出前一晚Team A 2nd Stage公演：可見摘要標示演出19:00–20:40，並稱星期一18:00已「札止め」；作者由此感嘆一般上班族愈來愈難臨時「會いに行く」。這是單一作者的存檔摘要及主觀評語；原始單篇文章本次cache miss，沒有可核實的實到人數、票務細則、座位容量或一般粉絲普遍經驗。',
  source_ids: [sourceDiaryId],
  event_date: '2006-04-17',
  known_since: '2006-04-18',
  date_precision: 'The author archive dates the post to Apr. 18 and labels the reported Team A performance as Apr. 17; the full individual entry is unavailable.',
  verification_status: 'contemporaneous_single_fan_archive_excerpt; original_post_cache_miss; ticket_stop_and_work_access_comment_attributed_to_one_author',
  claim_type: 'SINGLE_FAN_ARCHIVE_EXCERPT_OF_THEATER_ACCESS_AND_WORK_TIME',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Keep 「札止め」 and the difficulty-for-salaried-workers comment attributed to this archive writer. Do not treat them as official policy, a measured attendance number, a complete ticketing process or the experience of all workers/fans.',
};
const event = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-04-17',
  known_since: '2006-04-18',
  kind: 'single_fan_archive_excerpt_reporting_ticket_stop_and_work_time_pressure',
  source_ids: [sourceDiaryId],
  claim_ids: [diaryClaimId],
  group_relation: 'One author’s monthly archive excerpt describes the Apr. 17 Team A 2nd Stage evening and its reported ticket cutoff; the report index title 「月曜なのに満員３００名」 is a separate, inaccessible item and is not combined as an attendee count.',
  verification_status: 'One contemporaneous-dated archive excerpt reports a ticket stop by 18:00 and an author-attributed work-access opinion. The original entry is unavailable; no independent attendance or ticket-policy record was found.',
  actual_attendance: 'The archive entry is written as a report of the Apr. 17 show, but the excerpt is not an audited ticket or attendance record. No exact count, venue capacity or complete audience result is established.',
  playability: 'research_only; a fictional salaried worker whose shift ends near 18:00 may be unable to reach a 19:00 show if tickets have already stopped, while someone with leave, flexible hours or local access may try earlier. Other branches can wait for an account, postpone discovery or skip the show. The single archive comment is not a universal work rule; the game has no verified 2006 ticket mechanic or probability from this source.',
  scope_note: 'Keep the index title 「月曜なのに満員３００名」 apart from the diary excerpt’s 「18:00には札止め」. The former’s source text is inaccessible and its title cannot establish 300 attendees; the latter is one author’s archived wording and subjective work-access comment. Neither proves capacity, actual attendance totals, general eligibility, sellout probability or every worker’s experience.',
  related_event_ids: ['akb-2006-team-a-2nd-stage-recording-cast'],
};

sources.push(sourceIndex, sourceDiary);
claims.push(titleClaim, diaryClaim);
events.push(event);
write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);

const report = `# H259 — A2初月的「札止め」記錄、上班時間與標題數字界線

## 兩條不同來源，不能拼成一個人數

2006年4月17日Team A 2nd Stage公演的檔案標題，有一條常令人想直接當成史實的線索：AKB48＠メモリスト在2015年的公演索引，把當日項目命名為「月曜なのに満員３００名」。我直接看得到的是索引與標題；它連去的原文在本次檢索時回傳cache miss。因此「300名」目前只是一個檔案標題中的數字，不能當作實到人數、場館容量、滿座定義或售票規則。

另一位作者的2006年4月月誌仍可從月別檔案直接讀到部分文字。4月18日文章標為前一晚的Team A 2nd Stage公演，摘要寫19:00–20:40，並說星期一18:00已「札止め」；作者感嘆上班族愈來愈難臨時去看。原始單篇同樣無法開啟，所以我只按月誌可見摘要保存；「札止め」的正式票務含義、實際人數及作者是否親身入場都沒有獨立核實。

這兩條來源的作者、時間和證據層級不同：一條是2015索引上的標題；另一條是2006月誌存檔的部分報告。不能合併成「300張票於18:00售罄」，亦不能推成所有上班族都去不到。

## 對玩法研究的用途（未實作）

- 若角色放工時間接近18:00，地點又離秋葉原遠，看到「有公演」不等於趕得上；較早下班、請假、住得近、輪班調動、朋友代看報告或之後才入坑，都可以形成不同路徑。
- 「札止め」可以作為一位當時作者感受到門檻變窄的提示；遊戲可讓玩家選擇下次早些安排行程、等待更多資料、轉看遠端內容或暫時不追。不能由這一個人推算售票概率或設為必然的交通／工作懲罰。
- 「月曜なのに満員３００名」可保留為待找原文的研究線索，不能用標題的幽默感替代證據，更不能把300當作固定劇場容量。
- 同一階段也允許玩家因為還有其他興趣、生活忙碌或根本未接觸AKB而跳過；事件材料不等於玩家必須遇到的劇情。

## 索引與驗收

- 新增S1276–S1277、C1279–C1280及1筆受限於單一月誌摘要的group event；0成員候選、人年及日期事實。另一篇「満員300名」只新增索引標題主張，沒有拆成入場事件。
- 更新後總數：1,276來源／1,280主張／1,026團體事件／3,804成員候選／977已核人年／2,500日期事實；完整成員與人年分母仍unknown。
- History matrix 252列／251檢查／235 gap／16 partial／1 reference／0 full。指定研究validator 261/261 PASS。本批只增補研究記錄和玩法研究，未實作票務、請假、行程成本、觸發或存檔。

## 來源

- [AKB48＠メモリスト：Team A 2nd公演報告索引](https://akb48.blog.fc2.com/blog-entry-16541.html)：2015年索引將4月17日條目標成「月曜なのに満員３００名」；原文連結本次cache miss。標題數字不作人數或容量。
- [cinderella story：2006年4月月別檔案](https://uranokazumi.hatenadiary.jp/archive/2006/04)：可讀到4月18日檔案對前一晚公演的摘要，稱18:00已「札止め」，並附單一作者對上班族臨時觀劇困難的看法；原始單篇本次cache miss，沒有入場總數或官方票務規則。
`;
writeFileSync(resolve(root, paths.report), report, 'utf8');

const row = {
  id: 'H259',
  subject: 'Team A 2nd Stage初月票券停止與上班時間壓力的不同粉絲來源',
  year_range: '2006-04-17 reported show / 2006-04-18 diary archive / 2015-02-11 report index',
  claim_ids: [titleClaimId, diaryClaimId, 'AKB15-C1277'],
  claim_source: paths.claims,
  research_status: 'A 2015 fan-report index exposes only the Apr. 17 title 「月曜なのに満員300名」; the linked body is unavailable. A separate Apr. 18, 2006 monthly diary archive excerpt says tickets had reached 「札止め」 by 18:00 and gives one author’s opinion about salaried workers. Do not merge the title’s 300 with the other writer’s report or treat either as official policy/count.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the inaccessible report title as a title-only lead; never convert its 300 into headcount or capacity. Attribute the 18:00 「札止め」 and salaried-worker access comment to one visible monthly-archive excerpt, with the full entry unavailable. Preserve location, work shift, leave, travel, later report, postpone, skip and no-interest fictional branches; no ticket odds, access rules, trigger or runtime behavior are implemented.',
  evidence: [
    `${paths.sources}#${sourceIndexId}`,
    `${paths.sources}#${sourceDiaryId}`,
    `${paths.claims}#${titleClaimId}`,
    `${paths.claims}#${diaryClaimId}`,
    `${paths.events}#${eventId}`,
    `${paths.events}#akb-2006-team-a-2nd-stage-recording-cast`,
    paths.report,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds two different archive sources and two claims plus one single-excerpt group event; no member rows, years or date facts. The title-only “300” remains unverified and separate from 「札止め」.',
};
if (matrix.rows.some((item) => item.id === row.id)) throw new Error('H259 matrix row already exists but data was not at its checkpoint.');
matrix.rows.push(row);
matrix.counts.rows = matrix.rows.length;
matrix.counts.reference_study_only = matrix.rows.filter((item) => ['not_applicable_reference_study', 'reference_study_only'].includes(item.runtime_status)).length;
matrix.counts.checks = matrix.rows.length - matrix.counts.reference_study_only;
matrix.counts.fully_verified_contracts = matrix.rows.filter((item) => item.runtime_status === 'full' && item.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((item) => item.runtime_status === 'gap').length;
write(paths.matrix, matrix);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
if (!validator.includes("check('H259 separates a title-only 300 lead from a distinct 2006 diary archive excerpt'")) {
  const marker = "check('H258 preserves one retrospective witness and its weekday discrepancy', () => {";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Could not locate validator insertion point for H259.');
  const block = `check('H259 separates a title-only 300 lead from a distinct 2006 diary archive excerpt', () => {
  const indexSource = sources.find((item) => item.id === '${sourceIndexId}');
  const diarySource = sources.find((item) => item.id === '${sourceDiaryId}');
  const titleClaim = claims.find((item) => item.id === '${titleClaimId}');
  const diaryClaim = claims.find((item) => item.id === '${diaryClaimId}');
  const event = groupEvents.find((item) => item.id === '${eventId}');
  const row = historyMatrix.rows.find((item) => item.id === 'H259');
  const report = readFileSync(resolve(root, '${paths.report}'), 'utf8');
  requireValue(indexSource?.retrieval_status === 'index_directly_opened_target_report_cache_miss' && indexSource?.observed_via.includes('title is only an archive label') && indexSource?.claims.includes('${titleClaimId}'), 'H259 must keep the 300 phrase as an inaccessible report title, not an attendance fact');
  requireValue(titleClaim?.source_ids.join('|') === '${sourceIndexId}' && titleClaim?.claim.includes('標題') && titleClaim?.claim.includes('不證明300人實到') && titleClaim?.known_since === '2015-02-11', 'H259 title-only claim must not infer the underlying report’s contents');
  requireValue(diarySource?.source_level === 'C_contemporaneous_single_fan_blog_archive_excerpt' && diarySource?.retrieval_status.includes('original_entry_cache_miss') && diaryClaim?.source_ids.join('|') === '${sourceDiaryId}' && diaryClaim?.claim.includes('18:00') && diaryClaim?.claim.includes('主觀評語'), 'H259 must preserve the separate dated diary excerpt and attribute its reported ticket stop and work opinion');
  requireValue(event?.source_ids.join('|') === '${sourceDiaryId}' && event?.member_names_ja.length === 0 && event?.scope_note.includes('cannot establish 300 attendees') && event?.related_event_ids.includes('akb-2006-team-a-2nd-stage-recording-cast'), 'H259 event must not merge the title-only count with the separate witness or add named members');
  requireValue(row?.runtime_status === 'gap' && row?.runtime_verified === false && row?.claim_ids.includes('${titleClaimId}') && row?.claim_ids.includes('${diaryClaimId}') && report.includes('不能合併成「300張票於18:00售罄」') && report.includes('未實作票務'), 'H259 remains research-only with independent non-mandatory work-time branches');
  requireValue(sources.length === 1276 && claims.length === 1280 && groupEvents.length === 1026 && memberEvents.length === 3804 && coverage.counts.known_verified_member_year_records === 977 && memberRosterRegister.counts.member_date_evidence_facts === 2500 && historyMatrix.counts.rows === 252 && historyMatrix.counts.checks === 251 && historyMatrix.counts.gap === 235, 'H259 corpus counts must synchronize without new member rows or date facts');
});

`;
  validator = `${validator.slice(0, index)}${block}${validator.slice(index)}`;
}
writeFileSync(validatorPath, validator, 'utf8');

const h259Line = '- [x] H259（2026-11-06）：分開2015年索引標題「月曜なのに満員300名」與另一位作者2006-04-18月誌對前一晚18:00已「札止め」的摘要。前者原文cache miss，300只係標題，不能作實到人數／容量；後者是單一作者的觀點及上班族感受，亦非官方票務規則。新增S1276–S1277／C1279–C1280／1個受限group event，0成員候選／人年／日期事實。總數1,276／1,280／1,026／3,804／977；日期事實2,500；矩陣252／251／235。研究validator 261/261 PASS；research-only，runtime／存檔／replay／0.11未改。詳見[H259研究稿](' + paths.report + ')。';
for (const file of ['TASKS.md', 'PROGRESS.md', 'DEBUG_HANDOFF.md']) insertBefore(file, (line) => line.startsWith('- [x] H258（'), [h259Line]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### A2初日一位新飯'), [
  '### A2初月票券停止觀感與「300名」索引題名（H259；S1276–S1277；C1279–C1280）', '',
  '- 2015年的メモリスト索引把4月17日列作「月曜なのに満員300名」，原文本次cache miss；300只保留為索引標題，無法證明人數／容量。另一個2006年4月月誌可見摘要稱18:00已「札止め」，並記作者覺得上班族愈難臨時觀劇；原單篇亦無法取回，屬單一觀點。',
  '- 新增2來源／2主張／1個單一月誌摘要group event；0成員候選／人年／日期事實。兩來源不合併為同一票務事實；詳見[H259研究稿](' + paths.report + ')。', '',
]);
replaceLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,276來源、1,280主張、1,026團體事件、3,804成員事件候選；49列cohort索引、977個已核人年、日期事實2,500，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 252列（251檢查／16局部／235缺口／1參考／0完整）；指定研究validator 261/261 PASS。research-only不等於遊戲可玩。');

replaceLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,276來源、1,280主張、1,026團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,500筆日期事實。完整名冊及人年分母仍unknown。H239–H259續查1期劇場初期、具名成員公開工作及媒體接觸；H255–H257補發售決定、早期投票及A2開演；H258收錄一位網上發現AKB的新飯的回憶；H259分開一則「300名」索引標題與另一位作者的18:00「札止め」月誌摘要。History matrix 252列（251檢查／235缺口／16局部／1參考／0完整）；指定研究validator 261/261 PASS。H244–H259均research-only，runtime／存檔／replay／0.11未改。');
replaceLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H259續查1期早期活動、工作時間及劇場接觸。H259兩條來源不可混成「300張票18:00售罄」：2015標題索引不可取原文；2006月誌摘要只記一位作者對「札止め」與上班族觀劇難度的說法。現有1,276來源、1,280主張、1,026團體事件、3,804成員候選、977已核人年、日期事實2,500；完整分母unknown。History matrix 252列（16局部／235缺口／1參考／0完整；251檢查），研究validator 261/261 PASS。H233–H259仍research-only，runtime／存檔／replay／0.11未改。詳見[H259研究稿](' + paths.report + ')、[H258研究稿](docs/research/akb-2006-a2-first-visit-witness-h258.md)、[當前交接](CODEX_HANDOFF.md)。');

replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：H258。**'), '- **最新批次：H259。**分開2015年索引標題「月曜なのに満員300名」與2006年另一位作者4月月誌對前一晚18:00已「札止め」的摘要。前者原文cache miss，300只作標題，不證明實到人數／容量；後者只是一位作者的存檔觀察與工作時間意見。新增S1276–S1277／C1279–C1280／1個單一月誌摘要group event；0成員列／人年／日期事實。總數1,276來源／1,280主張／1,026團體事件／3,804成員候選／977人年／2,500日期事實；矩陣252／251／235，研究validator 261/261 PASS。research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2006-a2-apr17-fan-access-reports-h259.md.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,276來源、1,280主張、1,026團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,500日期事實；完整名冊與人年分母unknown.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：本批261/261 PASS；結果存於output/r15/research-validation.json。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：離開連續A2初月目擊記錄，轉查一條地域不同或非劇場的同期AKB接觸路徑（電視、雜誌、網絡、地方小型活動皆可）。日期、地域可及性與播放／售票規則只在來源能支持時加入；不為補事件數而沿同一作者反覆拆稿。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H258目前總數'), '- H259目前總數1,276／1,280／1,026／3,804／977；日期事實2,500，完整分母unknown；範圍證據6筆／3個cohort標籤／4份有界具名名單。矩陣252列／251檢查／235缺口／16局部／1參考／0完整；指定研究validator 261/261 PASS。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H258後目前索引'), '- H259後目前索引為1,276／1,280／1,026／3,804／977；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 261/261 PASS，runtime未改。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,276、主張1,280；群體事件1,026、成員候選3,804、已核人年977；日期事實2,500。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H259指定研究validator 261/261 PASS。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **史料庫**：1,274來源'), '- **史料庫**：1,276來源／1,280主張／1,026團體事件／3,804成員事件候選。這些是來源支持的研究記錄，不能當成1,026個已寫好的互動事件；全期事件母數unknown。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、235個缺口。H253–H259只新增歷史團體／單一觀眾回顧與媒體規則資料，沒有接入runtime、觸發條件、選項、成本或存檔。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest-batch markers missing.');
  lines.splice(start, end - start, ...[
    '## Latest working batch', '',
    '- Batch: H259 — 2006-04-17 Team A 2nd Stage報告標題與另一位作者月誌的分離記錄。',
    '- Completed: the 2015 fan-report index labels its 2006-04-17 entry 「月曜なのに満員300名」, but the target body is unavailable. A separate Apr. 18, 2006 monthly archive excerpt says 「18:00には札止め」 and comments on salaried workers’ spontaneous access. These remain different writers and evidence types; no exact crowd or official ticket rule is established.',
    '- Evidence: 2 new sources / 2 claims / 1 single-archive-excerpt group event / 0 member candidates / 0 member-years / 0 date facts. Current total: 1,276 sources / 1,280 claims / 1,026 group events / 3,804 member-event candidates / 977 verified member-year records; 420 identities / 49 paths / 2,500 date facts; denominators unknown.',
    '- Matrix/validation: 252 rows / 251 checks / 235 gaps / 16 partial / 1 reference / 0 full; designated research validator 261/261 PASS. No runtime behavior is claimed.',
    '- Story-design lead only: a fictional worker near the end of a shift might arrive too late, request leave next time, wait for a later account, postpone fandom or skip the event. No probability or ticket rule is implemented.',
    '- Remaining: shift to a different regional or non-theater route; do not keep splitting one author’s April diary into extra event claims.',
    '- Runtime/save/replay/0.11: unchanged; H255–H259 remain research-only.', '',
  ]);
});

const sync = spawnSync(process.execPath, [resolve(root, 'scripts/sync-r15-live-validator-assertions.mjs')], { cwd: root, encoding: 'utf8', windowsHide: true });
process.stdout.write(sync.stdout ?? '');
process.stderr.write(sync.stderr ?? '');
if (sync.status !== 0) throw new Error(`Validator aggregate synchronization failed with exit ${sync.status ?? 'unknown'}.`);
const validation = spawnSync(process.execPath, [validatorPath], { cwd: root, encoding: 'utf8', windowsHide: true });
process.stdout.write(validation.stdout ?? '');
process.stderr.write(validation.stderr ?? '');
if (validation.status !== 0) throw new Error(`Designated research validator failed with exit ${validation.status ?? 'unknown'}.`);

console.log(JSON.stringify({
  batch: 'H259 finalized and designated validation passed',
  report: paths.report,
  counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, verifiedMemberYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.counts.member_date_evidence_facts, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap },
}, null, 2));
