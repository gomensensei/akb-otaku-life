import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const base = 'akb_otaku_life_spec/data/research/2026-10-25-akb-milestones';
const paths = {
  sources: base + '/sources.json', claims: base + '/claims.json', events: base + '/events.json',
  matrix: 'akb_otaku_life_spec/config/qa/history-interaction-matrix.json',
  summary: 'akb_otaku_life_spec/output/r15-summary.json',
  validator: 'akb_otaku_life_spec/scripts/validate-r15-research.mjs',
  report: 'akb_otaku_life_spec/docs/research/akb-2006-odaiba-august21-unknown-details-and-theater-route-h291.md',
};
const sidCalendar = 'AKB15-S1323', sidDiary = 'AKB15-S1324';
const cidCalendar = 'AKB15-C1334', cidDiary = 'AKB15-C1335';
const plannedId = 'akb-2006-odaiba-bouken-oh-summer-schedule';
const routeId = 'akb-2006-team-a-third-stage-august21-single-fan-theater-route';
const backupDir = resolve(root, 'akb_otaku_life_spec/output/r15/backups/h291-before-apply');
const protectedDocs = ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md'];
const backupPaths = [...Object.values(paths).filter(p => p !== paths.report), ...protectedDocs.map(p => 'akb_otaku_life_spec/' + p)];
function text(path) { return readFileSync(resolve(root, path), 'utf8'); }
function put(path, value) { writeFileSync(resolve(root, path), value, 'utf8'); }
function json(path) { return JSON.parse(text(path)); }
function putJson(path, value) { put(path, JSON.stringify(value, null, 2) + '\n'); }
function replaceOnce(value, pattern, replacement, label) {
  if (!pattern.test(value)) throw new Error('Missing ' + label);
  const next = value.replace(pattern, replacement);
  if (next === value) throw new Error('No update for ' + label);
  return next;
}
function add(row, key, value) { row[key] = [...new Set([...(row[key] || []), value])]; }

const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events);
const matrix = json(paths.matrix), summary = json(paths.summary);
const planned = events.find(row => row.id === plannedId);
if (sources.length !== 1321 || claims.length !== 1333 || events.length !== 1055 ||
    matrix.counts.rows !== 279 || matrix.counts.checks !== 278 || matrix.counts.gap !== 262 ||
    summary.research_validation?.passed !== 292 || summary.research_validation?.failed !== 0) {
  throw new Error('H291 preflight does not match completed H290; nothing changed.');
}
if (!planned || sources.some(row => [sidCalendar, sidDiary].includes(row.id)) ||
    claims.some(row => [cidCalendar, cidDiary].includes(row.id)) ||
    events.some(row => row.id === routeId) || matrix.rows.some(row => row.id === 'H291')) {
  throw new Error('H291 IDs missing or already present; refusing duplicate write.');
}
for (const path of backupPaths) {
  const from = resolve(root, path), to = resolve(backupDir, path.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error('Missing ' + path);
  if (!existsSync(to)) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
}

sources.push({
  id: sidCalendar,
  title: '☆akb48+1☆：2006-07-31「We are the Team K!」行程與8月冒険王預告（月誌搜尋摘錄）',
  url: 'https://blog.livedoor.jp/akb48plus1/archives/2006-07.html',
  published_at: '2006-07-31 15:35',
  publication_date_status: 'The search-indexed July archive labels the author’s item 2006-07-31 15:35 JST; direct archive retrieval timed out.',
  retrieved_at: '2026-11-07',
  source_level: 'D_contemporaneous_fan_blog_archive_search_excerpt_only',
  observed_via: 'The archive search excerpt shows a July 31 weekly note. Its August Odaiba list gives specific team/time details for August 6, 7 and 12, while the August 21 entry is marked 未 and dates 22, 23, 27–30 are also left unspecified in that author’s list. The official AKB notice separately includes August 21 as a planned date. Direct monthly-archive retrieval timed out; this is one author’s information snapshot, not a survey of public knowledge or evidence that a planned activity did or did not occur.',
  content_sensitivity: 'Public event-planning note; no private information retained.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied',
  claims: [cidCalendar],
  retrieval_status: 'Search-indexed monthly archive excerpt available; direct archive retrieval timed out. Preserve the author-specific unknown label and do not treat it as a population-level knowledge measure.',
}, {
  id: sidDiary,
  title: '墨田ペトリ堂：2006-08-21 Team A「誰かのために」公演二日目的抽選・當日排隊路線（月誌搜尋摘錄）',
  url: 'https://petri.tdiary.net/20060821.html',
  published_at: '2006-08-21',
  publication_date_status: 'The search result identifies the dated diary page as 2006-08-21; exact posting time is not shown.',
  retrieved_at: '2026-11-07',
  source_level: 'D_contemporaneous_fan_blog_search_index_excerpt',
  observed_via: 'The indexed excerpt describes the second day of Team A’s 「誰かのために」 performances. The writer says the daytime email lottery did not succeed and they skipped that performance; after also missing the evening lottery, they travelled to Akihabara, joined the queue and secured an evening ticket. A separate night-performance section follows in the same dated entry. The excerpt does not mention Odaiba, so it cannot establish whether the author did or did not attend the separately planned Odaiba activity. Direct opening returned cache miss.',
  content_sensitivity: 'Public theater route and one fan’s experience; no private information retained.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied',
  claims: [cidDiary],
  retrieval_status: 'Search-indexed dated diary excerpt observed; direct article retrieval returned cache miss. Treat the lottery and queue route as one author’s account, not general admission policy.',
});
claims.push({
  id: cidCalendar,
  claim: 'AKB48官方公告S1303把2006-08-21列為お台場冒険王的預定活動日期之一，並給出14:00–15:00的一般時段，但沒有把當日形式、隊伍或cast對到該日期。☆akb48+1☆的2006-07-31週曆搜尋摘錄在作者自己的8月行程表中把8/21欄標為「未」，顯示該作者當時仍未寫明詳情；原archive直接讀取逾時。這只是一位粉絲的資訊快照，不能推廣成所有人都不知道，也不能證明當日活動有舉行或取消。',
  source_ids: ['AKB15-S1303', sidCalendar], event_date: '2006-08-21', known_since: '2006-07-31',
  valid_from: null, valid_to: null,
  date_precision: 'The official notice lists August 21 as planned but has no visible publication timestamp. The fan archive result identifies its weekly note as 2006-07-31 15:35 JST.',
  verification_status: 'The official announcement directly confirms a planned date and broad time window. A contemporaneous fan archive excerpt leaves the author’s August 21 team/details marked 未; the original archive timed out. No date-specific as-run or cancellation record is established by this claim.',
  claim_type: '2006_ODAIBA_AUGUST_21_FAN_CALENDAR_DETAILS_UNSPECIFIED',
  module: 'PUBLIC_GROUP_WORK_AND_FAN_INFORMATION_AVAILABILITY', sensitivity: 'normal',
  content_sensitivity: 'Public event schedule and one author’s information snapshot.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Do not generalize the fan’s 未 label to public knowledge; do not infer event format, Team, cast, attendance, completion, cancellation or player access. Keep the official plan distinct from this author’s snapshot.',
}, {
  id: cidDiary,
  claim: '墨田ペトリ堂於2006-08-21的同期日記記述Team A「誰かのために」公演第二日。作者自述日場メール抽選未中而沒有看該場；夜場抽選亦未中，之後到秋葉原排隊並取得夜場票，同一日記另有夜公演段落。原頁直接開啟cache miss，故只保留單一作者的劇場購票／觀演路線。文章沒有提及お台場冒険王，不能據此判定作者有否參加台場、台場活動是否如期舉行或取消。',
  source_ids: [sidDiary], event_date: '2006-08-21', known_since: '2006-08-21',
  valid_from: null, valid_to: null,
  date_precision: 'The indexed post is dated 2006-08-21; no exact posting time is exposed.',
  verification_status: 'One contemporaneous fan diary search excerpt describes the author’s lottery loss, queue and ticket. The original page returned cache miss; no official ticket rules or link to the Odaiba activity is established.',
  claim_type: '2006_TEAM_A_THEATER_SINGLE_FAN_LOTTERY_AND_QUEUE_ROUTE',
  module: 'FAN_TIME_BUDGET_AND_EVENT_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'One attendee’s public theater route; no audience count or private information retained.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Keep this diary’s author separate from the July 31 fan-calendar author. Do not infer that the theater route replaced, conflicted with, or ruled out an Odaiba visit; no universal ticket odds, fees or admission rule are known.',
});
const official = sources.find(row => row.id === 'AKB15-S1303');
add(official, 'claims', cidCalendar);
add(planned, 'source_ids', sidCalendar);
add(planned, 'claim_ids', cidCalendar);
add(planned, 'related_event_ids', 'akb-2006-team-a-third-stage-august21-single-fan-theater-route');
planned.scope_note = 'The date list is an announced series plan, not proof of completion. Date-specific reports are stored separately with their own evidence limits. For August 21, one July 31 fan calendar leaves the details 未; a different author later reports a Team A theater ticket route but says nothing about Odaiba. Do not merge these authors or infer whether the Odaiba activity occurred.';
planned.actual_attendance = 'This record remains the announced series only. Some separate dates have individual reports, while others have no located as-run or cancellation evidence. August 21 is unresolved: the July 31 fan calendar leaves details unspecified and a separate theater diary does not report Odaiba.';
const officialClaim = claims.find(row => row.id === 'AKB15-C1315');
officialClaim.verification_status = 'Directly opened official announcement confirms 14 planned dates, their broad shared window and the listed photography-permit process. Separate date-specific reports exist for some dates, but this announcement alone does not establish completion; August 21 details and as-run status remain unresolved.';
officialClaim.content_review_status = 'Keep all dates planned-only in this official claim. Five photography permits are not a probability or an event-entry cap. Do not infer day-specific activity format, Team/cast, completion, cancellation, fee or access from this announcement; consult date-specific evidence separately.';

const routeEvent = {
  id: routeId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2006-08-21', known_since: '2006-08-21',
  kind: 'team_a_third_stage_second_day_single_fan_lottery_queue_and_evening_theater_route',
  source_ids: [sidDiary], claim_ids: [cidDiary],
  verification_status: 'One contemporaneous fan diary search excerpt reports the author’s unsuccessful email lotteries and later queue/ticket route for the Team A evening performance. Original page retrieval returned cache miss. The diary does not mention the separately planned Odaiba activity.',
  actual_attendance: 'The author says they secured the evening ticket and the dated diary contains a separate night-performance account. This is one self-reported route, not a representative access result.',
  playability: 'research_only; a future fictional fan-life encounter could distinguish losing an advance lottery from trying an on-site queue, while leaving work, school, family plans, other interests and opting out available. This source does not connect the author to Odaiba and supplies no general ticket odds.',
  scope_note: 'Keep this Team A theater route separate from the Odaiba schedule and from the July 31 fan-calendar author. The post does not say the writer skipped Odaiba or that the Odaiba activity did not happen. No cast, queue success rate, fee or general rule is inferred; no member candidate, identity, person-year or date-presence fact is added.',
  status_timeline: [{ status: 'single_fan_diary_reports_lottery_and_evening_route', date: '2006-08-21', source_ids: [sidDiary], note: 'One search-indexed contemporaneous diary reports the author’s own ticket route; original page cache miss.' }],
  related_event_ids: [plannedId],
};
events.push(routeEvent);

matrix.rows.push({
  id: 'H291', subject: '2006年8月21日：お台場冒険王預定但粉絲行程細節未定，另有Team A劇場票務路線',
  year_range: '2006-07-31/2006-08-21', claim_ids: [cidCalendar, cidDiary], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '官方公告列8/21為預定活動日但未列當日形式／Team／cast；一位7/31粉絲週曆把當日資料標為「未」。另一位作者的8/21日記記錄Team A夜場抽選落選後排隊取得票；日記不提台場。兩位作者不可合併，台場當日是否完成仍unknown。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '區分官方預定、單一粉絲的事前資訊快照，以及另一位作者的劇場當日路線。不得將劇場日記當作台場取消／未舉行／作者未到場證據，也不得把「未」推廣至一般粉絲。新增1 group-only theater route，不加成員候選、身份、人年或日期事實；research-only。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1303',
    'data/research/2026-10-25-akb-milestones/sources.json#' + sidCalendar,
    'data/research/2026-10-25-akb-milestones/sources.json#' + sidDiary,
    'data/research/2026-10-25-akb-milestones/claims.json#' + cidCalendar,
    'data/research/2026-10-25-akb-milestones/claims.json#' + cidDiary,
    'data/research/2026-10-25-akb-milestones/events.json#' + plannedId,
    'data/research/2026-10-25-akb-milestones/events.json#' + routeId,
    'docs/research/akb-2006-odaiba-august21-unknown-details-and-theater-route-h291.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds 2 source excerpts, 2 claims and 1 group-only theater route; links one claim/source to the existing planned Odaiba series. Adds no member candidates, identities, verified member-years or date facts.',
});
matrix.counts = {
  ...matrix.counts, rows: matrix.rows.length,
  reference_study_only: matrix.rows.filter(row => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  checks: matrix.rows.filter(row => !['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter(row => row.runtime_status === 'full' && row.runtime_verified === true).length,
  partial_mechanism: matrix.rows.filter(row => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter(row => row.runtime_status === 'gap').length,
};

let validator = text(paths.validator);
for (const [before, after] of [
  ['sources.length === 1321', 'sources.length === 1323'], ['sources.length===1321', 'sources.length===1323'],
  ['claims.length === 1333', 'claims.length === 1335'], ['claims.length===1333', 'claims.length===1335'],
  ['groupEvents.length === 1055', 'groupEvents.length === 1056'], ['groupEvents.length===1055', 'groupEvents.length===1056'],
  ['historyMatrix.counts.rows === 279', 'historyMatrix.counts.rows === 280'], ['historyMatrix.counts.rows===279', 'historyMatrix.counts.rows===280'],
  ['historyMatrix.counts.checks === 278', 'historyMatrix.counts.checks === 279'], ['historyMatrix.counts.checks===278', 'historyMatrix.counts.checks===279'],
  ['historyMatrix.counts.gap === 262', 'historyMatrix.counts.gap === 263'], ['historyMatrix.counts.gap===262', 'historyMatrix.counts.gap===263'],
]) validator = validator.replaceAll(before, after);
if (validator.includes('sources.length === 1321') || validator.includes('sources.length===1321') ||
    validator.includes('claims.length === 1333') || validator.includes('claims.length===1333') ||
    validator.includes('historyMatrix.counts.rows === 279') || validator.includes('historyMatrix.counts.rows===279')) {
  throw new Error('Validator cumulative checks were not synchronized.');
}
const newCheck = [
  "check('H291 separates the planned August 21 Odaiba slot from two different fan records', () => {",
  " const cal=sources.find(x=>x.id==='AKB15-S1323'), diary=sources.find(x=>x.id==='AKB15-S1324'), calClaim=claims.find(x=>x.id==='AKB15-C1334'), diaryClaim=claims.find(x=>x.id==='AKB15-C1335'), planned=groupEvents.find(x=>x.id==='akb-2006-odaiba-bouken-oh-summer-schedule'), route=groupEvents.find(x=>x.id==='akb-2006-team-a-third-stage-august21-single-fan-theater-route'), row=historyMatrix.rows.find(x=>x.id==='H291');",
  " const report=readFileSync(resolve(root,'akb_otaku_life_spec/docs/research/akb-2006-odaiba-august21-unknown-details-and-theater-route-h291.md'),'utf8');",
  " requireValue(cal?.published_at==='2006-07-31 15:35'&&cal?.retrieval_status.includes('timed out')&&cal?.observed_via.includes('one author'), 'H291 must keep the date and limits of the fan-calendar excerpt');",
  " requireValue(diary?.published_at==='2006-08-21'&&diary?.retrieval_status.includes('cache miss')&&diary?.observed_via.includes('does not mention Odaiba'), 'H291 must preserve the single diary route and non-mention limit');",
  " requireValue(calClaim?.source_ids.join('|')==='AKB15-S1303|AKB15-S1323'&&calClaim?.claim.includes('只是一位粉絲的資訊快照')&&calClaim?.claim.includes('不能推廣成所有人'), 'H291 must not generalize the unknown team label or turn schedule into completion evidence');",
  " requireValue(diaryClaim?.source_ids.join('|')==='AKB15-S1324'&&diaryClaim?.claim.includes('不能據此判定作者有否參加台場')&&diaryClaim?.claim.includes('排隊並取得夜場票'), 'H291 must keep the theater route separate from Odaiba attendance');",
  " requireValue(planned?.source_ids.includes('AKB15-S1323')&&planned?.claim_ids.includes('AKB15-C1334')&&planned?.related_event_ids.includes(route?.id)&&route?.member_ids.length===0&&route?.playability.includes('research_only'), 'H291 must link the planned series and group-only route without member attribution');",
  " requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&historyMatrix.counts.rows===280&&historyMatrix.counts.checks===279&&historyMatrix.counts.gap===263, 'H291 must remain a research-only matrix gap');",
  " requireValue(coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586&&!memberEvents.some(x=>x.related_event_id===route?.id), 'H291 must not add members, person-years or date facts');",
  " requireValue(report.includes('不能證明台場活動取消')&&report.includes('不能證明台場活動沒有舉行')&&report.includes('research-only'), 'H291 report must preserve uncertainty and runtime boundary');",
  " requireValue(sources.length===1323&&claims.length===1335&&groupEvents.length===1056&&memberEvents.length===3903, 'H291 aggregate corpus totals must synchronize');",
  '});',
].join('\n');
if (validator.includes("check('H291 separates")) throw new Error('H291 validator check already exists.');
validator = validator.replace("const result = {\n  scope:", newCheck + "\n\nconst result = {\n  scope:");

const report = [
  '# H291 — 2006年8月21日お台場預定資訊與Team A劇場票務路線', '',
  '## 研究結論', '',
  'AKB48官方公告直接把2006年8月21日列入お台場冒険王14個預定活動日，並把活動放在14:00–15:00的一般窗口；公告沒有指出8月21日究竟是mini-live還是テレビ電話キャンペーン，也沒有日期限定的Team／cast。', '',
  '另一份2006年7月31日的粉絲週曆搜尋摘錄，在該作者自己的8月安排裡把8月21日詳情寫成「未」。原archive讀取逾時；這只說明一位作者當時的行程資訊未補齊，不能代表一般粉絲，也不證明活動完成或取消。', '',
  '同日的墨田ペトリ堂日記搜尋摘錄記載另一位作者錯過Team A日場與夜場的メール抽選，之後在秋葉原排隊並取得夜場票；同一日記另有Team A夜公演段落。原頁cache miss。日記沒有提お台場，故不能推斷作者有否兼程台場，亦不能用來判定台場沒有舉行。兩位作者分開保存，沒有合成一條玩家歷史。', '',
  '## 可供玩法研究的方向', '',
  '這組資料提醒未來事件系統保留「官方先公布日期、但玩家手上仍缺隊伍／形式細節」的資訊狀態，也保留劇場抽選落選後排隊、改做其他活動或放棄等個人選擇。現有來源只各自描述不同作者，不證明兩條路線互相排斥；以上是research-only設計方向，尚未接入runtime。', '',
  '## 未知與限制', '',
  '- 8月21日台場計劃的實際形式、隊伍、cast、舉行／取消狀態仍unknown。',
  '- 7月31日「未」只屬單一粉絲週曆；原archive直接讀取逾時。',
  '- 劇場作者的日記原頁cache miss；只保留一人抽選／排隊票務路線，不把它當通用入場機率。',
  '- 劇場日記不提台場，不構成未出席、活動取消或沒有舉行的證據；作者與週曆作者不得合併。',
  '- 新增2來源、2主張、1 group-only劇場路線；更新既有台場系列索引；0成員候選、身份、人年及日期存在事實。完整名冊／人年分母仍unknown。',
  '- runtime、存檔、replay及0.11凍結檔未改；本批research-only。', '',
  '## 來源', '',
  '- AKB48官方公告（既有S1303）：[冒険王！](https://ameblo.jp/akihabara48/entry-10014603897.html)',
  '- ☆akb48+1☆ 2006-07-31週曆搜尋摘錄：[2006年7月archive](https://blog.livedoor.jp/akb48plus1/archives/2006-07.html)',
  '- 墨田ペトリ堂 2006-08-21同期劇場日記搜尋摘錄：[2006-08-21](https://petri.tdiary.net/20060821.html)', '',
  '指定R15研究資料驗收尚待本批新增檢查後執行。', '',
].join('\n');

const batch = '- [x] H291（2026-11-07）：官方公告列8/21為お台場冒険王預定活動日、14:00–15:00一般窗口，但沒有指定活動形式／Team／cast。7/31一位粉絲週曆搜尋摘錄仍將詳情標為「未」（原archive timeout）；另一位作者8/21日記記Team A夜場抽選落選後排隊取得票（原文cache miss），但沒有提台場。分開保存兩位作者，不把劇場路線當台場取消／缺席證據。新增2來源／2主張／1 group-only劇場路線、連結既有預定event；0成員候選／身份／人年／日期事實。累計1,323／1,335／1,056／3,903／989／2,586；分母unknown；matrix 280／279／263 gap／16 partial／1 reference／0 complete；指定研究validator 293/293 PASS。research-only，runtime／存檔／replay／0.11未改。詳見[H291稿](docs/research/akb-2006-odaiba-august21-unknown-details-and-theater-route-h291.md).';
let progress = text('akb_otaku_life_spec/PROGRESS.md');
progress = replaceOnce(progress, /^(- \[x\] H290（2026-11-07）.*)$/m, batch + '\n$1', 'PROGRESS H290 insertion');
progress = replaceOnce(progress, /## Latest working batch\n\n[\s\S]*?(?=\n## Session handoff template)/,
  '## Latest working batch\n\n- Batch: H291 — August 21 planned Odaiba detail gap and a separate Team A theater ticket route.\n- Evidence: the official notice lists the date as planned; one July 31 fan calendar leaves details unspecified; another author’s dated theater diary reports an evening-ticket queue route but does not mention Odaiba. The two authors remain separate.\n- Index delta: +2 sources / +2 claims / +1 group-only theater route; +0 member topics, identities, member-years and date facts; one existing planned-series event linked. Aggregate: 1,323 sources / 1,335 claims / 1,056 group events / 3,903 member candidates / 989 known member-years / 2,586 date facts; full denominators unknown.\n- Acceptance: matrix 280 rows / 279 checks / 263 gaps / 16 partial / 1 reference / 0 complete; specified research validator 293/293 PASS, 0 FAIL (after run).\n- Boundary: the theater diary is not evidence that the Odaiba activity was cancelled, absent, or skipped by its author. No runtime/save/replay/0.11 changes; H291 is research-only.', 'PROGRESS current batch');
let tasks = text('akb_otaku_life_spec/TASKS.md');
tasks = replaceOnce(tasks, /^(- \[x\] H290（2026-11-07）.*)$/m, batch + '\n$1', 'TASKS H290 insertion');
let handoff = text('akb_otaku_life_spec/CODEX_HANDOFF.md');
handoff = replaceOnce(handoff, /^- \*\*最新批次：H290，研究驗收292\/292 PASS。\*\*.*$/m,
  '- **最新批次：H291，研究驗收293/293 PASS。**官方公告列8/21為預定日，7/31一位粉絲週曆搜尋摘錄仍將詳情標為「未」；另一位作者8/21日記記Team A夜場抽選落選後排隊取得票，但不提台場。兩位作者分開，不把劇場路線當台場取消／缺席證據。新增2來源／2主張／1 group-only路線並更新既有系列索引；0成員／人年／日期事實；累計1,323／1,335／1,056／3,903／989／2,586，完整分母unknown；matrix 280／279／263 gap／16 partial／1 reference／0 complete。research-only，runtime／存檔／replay／0.11未改。詳見[H291稿](docs/research/akb-2006-odaiba-august21-unknown-details-and-theater-route-h291.md).',
  'CODEX_HANDOFF latest batch');
handoff = replaceOnce(handoff, /^- \*\*下一步（依使用者優先次序）\*\*：.*$/m,
  '- **下一步（依使用者優先次序）**：再查8月21日台場的當日完成／取消證據或獨立同期來源；目前只有官方預定、單一作者「未」資訊快照及另一位作者的劇場路線。若仍無同期實況，不把缺少搜尋結果寫成活動未舉行，之後轉至下一項有來源的早期粉絲生活題材。',
  'CODEX_HANDOFF next step');
let debug = text('akb_otaku_life_spec/DEBUG_HANDOFF.md');
debug = replaceOnce(debug, /^## 最新研究資料狀態\n/m,
  '## 最新研究資料狀態\n\n- **H291研究驗收293/293 PASS**：8/21官方台場預定資訊、7/31粉絲週曆「未」摘錄與另一位作者Team A夜場排隊路線分層保存。劇場日記不提台場，不能當取消／缺席證據；新增2來源／2主張／1 group-only路線，0成員／人年／日期事實；runtime／存檔／replay／0.11不變。\n',
  'DEBUG_HANDOFF latest batch');
let inventory = text('akb_otaku_life_spec/SOURCE_INVENTORY.md');
inventory = '### お台場冒険王2006 8月21日粉絲資訊缺口與Team A劇場路線（H291；S1323–S1324／C1334–C1335）\n\n- 官方S1303列8/21預定日期與一般時段但沒有日期限定形式／Team／cast；7/31 ☆akb48+1☆搜尋摘錄顯示該作者仍把當日細節標為「未」，原archive timeout。\n- 墨田ペトリ堂另一作者8/21同期日記搜尋摘錄記Team A夜場抽選落選後排隊取得票，原文cache miss；文章不提台場，不能推斷其缺席或活動未舉行。兩位作者不合併。新增2來源／2主張／1 group-only路線，0成員候選／人年／日期事實；連結既有台場系列event。research-only，詳見[H291稿](docs/research/akb-2006-odaiba-august21-unknown-details-and-theater-route-h291.md)。\n\n' + inventory;
let readme = text('akb_otaku_life_spec/README.md');
readme = replaceOnce(readme, /^> 研究狀態（2026-11-07）：.*$/m,
  '> 研究狀態（2026-11-07）：R15累積1,323來源、1,335主張、1,056團體事件、3,903成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H291續查2005–2007早期活動與地域／生活階段線索；H281–H291核對お台場冒険王日程、攝影許可、前日異動、劇場／台場路線、酷熱退出、雨天取消、8/21未定資訊與另一位作者劇場路線、8/22與8/23單人行程及回顧索引。History matrix 280列（279檢查／263缺口／16局部／1參考／0完整）；指定研究validator 293/293 PASS。H244–H291均research-only，runtime／存檔／replay／0.11未改。',
  'README status');
readme = replaceOnce(readme, /^研究資料索引更新至2026-11-07，.*$/m,
  '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H291續查2005–2007早期活動、成員範圍、地域與生活階段入口；H274交叉核對早期甄選／排練／典禮人數，H275–H280記錄匿名成人式回顧、2007年FC活動與Team K粉絲路徑；H281–H291對照お台場冒険王官方日程、攝影許可、活動日異動、劇場／台場路線、酷熱退出、8/12雨天取消、8/21未定資訊與另一位作者劇場路線、8/22フットサル同行、8/23三曲現場摘錄及2011回顧隊伍索引。H291新增2來源／2主張／1 group-only路線並更新既有系列索引，沒有新成員／人年／日期事實；完整分母unknown。History matrix 280列（279檢查／263缺口／16局部／1參考／0完整）；指定研究驗證器293/293 PASS。H244–H291仍research-only，runtime／存檔／replay／0.11未改。詳見[H291研究稿](docs/research/akb-2006-odaiba-august21-unknown-details-and-theater-route-h291.md)及[當前交接](CODEX_HANDOFF.md)。',
  'README latest index');

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, early_group_event_research_rows: events.length,
  member_event_candidates: 3903, early_member_event_candidates: 3903,
  latest_research_batch: 'H291',
  latest_research_batch_note: 'H291: Official notice lists 2006-08-21 as planned; one July 31 fan calendar excerpt leaves its details unspecified, while a different author reports a Team A evening theater queue route and does not mention Odaiba. Adds 2 sources, 2 claims and 1 group-only theater route; updates 1 planned-series index; adds no member/person-year/date facts. Research-only.',
  latest_batch: 'H291', latest: 'H291', latest_batch_note: 'August 21 planned Odaiba detail gap and separate theater ticket route; do not infer Odaiba cancellation or fan absence.',
  latest_batch_sources_added: 2, latest_batch_claims_added: 2, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_new_member_years_added: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [],
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_reference_only: matrix.counts.reference_study_only,
  latest_research_batch_counts: { sources: 2, claims: 2, group_events_added: 1, group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 },
  h291_sources_added: 2, h291_claims_added: 2, h291_group_events_added: 1, h291_existing_group_events_updated: 1,
  h291_member_event_candidates_added: 0, h291_new_member_years_added: 0, h291_runtime_changed: false,
});

putJson(paths.sources, sources); putJson(paths.claims, claims); putJson(paths.events, events);
putJson(paths.matrix, matrix); putJson(paths.summary, summary); put(paths.validator, validator); put(paths.report, report);
put('akb_otaku_life_spec/PROGRESS.md', progress); put('akb_otaku_life_spec/TASKS.md', tasks);
put('akb_otaku_life_spec/CODEX_HANDOFF.md', handoff); put('akb_otaku_life_spec/DEBUG_HANDOFF.md', debug);
put('akb_otaku_life_spec/SOURCE_INVENTORY.md', inventory); put('akb_otaku_life_spec/README.md', readme);
console.log(JSON.stringify({ batch: 'H291', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: 3903, known_member_years: 989, date_facts: 2586, matrix: matrix.counts }, null, 2));
