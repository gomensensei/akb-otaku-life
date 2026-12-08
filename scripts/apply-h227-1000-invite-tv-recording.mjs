import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => write(p, `${JSON.stringify(value, null, 2)}\n`);

const sources = json(`${base}/sources.json`);
const claims = json(`${base}/claims.json`);
const events = json(`${base}/events.json`);
const memberEvents = json(`${base}/member-events.json`);
const matrix = json('config/qa/history-interaction-matrix.json');
const actual = { sources: sources.length, claims: claims.length, events: events.length, members: memberEvents.length, rows: matrix.rows.length, checks: matrix.counts.checks, gaps: matrix.counts.gap };
const expected = { sources: 1221, claims: 1217, events: 991, members: 3684, rows: 227, checks: 226, gaps: 210 };
if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Unexpected H227 base: ${JSON.stringify(actual)}`);

const urls = ['https://ameblo.jp/akihabara48/entry-10034251398.html', 'https://akb48.blog.fc2.com/blog-entry-559.html'];
if (sources.some((row) => urls.includes(row.url))) throw new Error('H227 source URL already exists; inspect/enrich instead.');
const ids = ['AKB15-S1222', 'AKB15-S1223', 'AKB15-C1218', 'AKB15-C1219', 'akb-2007-tbs-1000-person-invitation-show-one-attendee-report', 'H227'];
if ([...sources, ...claims, ...events, ...matrix.rows].some((row) => ids.includes(row.id))) throw new Error('H227 ID collision; inspect before applying.');

const recovery = 'output/recovery/pre-h227-2026-11-03';
if (existsSync(resolve(root, recovery))) throw new Error(`Recovery snapshot already exists: ${recovery}`);
const paths = [
  `${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, 'config/qa/history-interaction-matrix.json',
  'scripts/validate-r15-research.mjs', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json', 'output/r15/research-validation.json',
  'docs/research/akb-2007-women-only-show-fan-guide-second-life-h226.md',
];
for (const p of paths) {
  const dest = resolve(root, recovery, p);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(resolve(root, p), dest);
}

const newSources = [
  {
    id: 'AKB15-S1222',
    title: 'AKB48 Official Blog：「１０００人限定・超特別公演 決定！」',
    url: urls[0],
    published_at: '2007-05-21',
    publication_date_status: 'The official post is indexed with a May 21, 2007 publication timestamp; its currently visible body gives the May 23 application deadline and May 26 event but not the posting clock time.',
    retrieved_at: '2026-11-03',
    source_level: 'A_official_contemporaneous_event_invitation_and_rules',
    observed_via: 'Directly opened AKB48 Official Blog. It advertises a free 1,000-person invitation-draw for May 26, limits each submission to two people, states a May 23 17:00 deadline and no same-day tickets, lists personal/companion application fields, travel at attendees’ expense, junior-high-school age or older, camera/phone restrictions, no merchandise sales, and TBS filming with no guarantee of attendees’ image rights. It is an advance notice, not attendance or draw-result evidence.',
    content_sensitivity: 'public_invitation_rules_include_personal_data_fields; do not copy any actual applicant data',
    claims: ['AKB15-C1218'],
  },
  {
    id: 'AKB15-S1223',
    title: 'AKB48＠メモリスト：1000人限定超特別公演的單一觀眾收錄前後記錄',
    url: urls[1],
    published_at: '2007-05-26',
    publication_date_status: 'The author-maintained page is dated 2007-05-26 23:31; timezone is not shown.',
    retrieved_at: '2026-11-03',
    source_level: 'C_contemporaneous_single_fan_attendee_diary_directly_retrieved',
    observed_via: 'Directly opened a same-day first-person event report. The author reports arriving at the New-Kiba station shortly before the announced gathering time, doors opening about two hours after gathering began due to a preceding recording running long, and the performance taking place around 19:32–20:00 rather than the advance 18:30–19:30 schedule. The writer states that the recording-content agreement prevented a detailed set report. Seat estimates, author identity, member health/opinions and speculative broadcast expectations are excluded.',
    content_sensitivity: 'single_author_public_attendance_account; omit author identity, named third-party audience details, member health claims, subjective member commentary and unverified crowd estimates',
    claims: ['AKB15-C1219'],
  },
];
const newClaims = [
  {
    id: 'AKB15-C1218',
    claim: 'AKB48官方Blog於2007-05-21公布5月26日TBS主辦、限額1,000名的免費抽選邀請活動；每份申請最多兩人，申請限期5月23日17:00，預告不設當日票。公告列本人與同行者的姓名、年齡、性別、住址／郵遞區號、電話及推し成員等欄位；入場限中學生以上、交通費自付、不得帶相機／場內禁用手機、不售周邊，並提示TBS收錄及在場影像權利不獲保障。集合、開場與開演時間均屬預定；1,000是邀請名額，不是實際中選數、到場數或座位容量。',
    source_ids: ['AKB15-S1222'],
    event_date: '2007-05-26',
    known_since: '2007-05-21',
    date_precision: 'The official notice is indexed as published May 21 and specifies an application deadline of May 23 at 17:00 and intended event date May 26. The event timings are explicitly announced plans.',
    verification_status: 'direct_official_advance_invitation_with_draw_and_entry_conditions; actual_draw_results_and_event_outcome_not_inferred_from_notice',
    scope: 'Record the application fields and stated privacy assurance only as period-specific official notice content; no applicant personal data, draw odds, actual invite count, successful attendance, broadcast date or individual member attendance is established. Do not infer all costs were free: travel was explicitly at the attendee’s expense.',
  },
  {
    id: 'AKB15-C1219',
    claim: '一篇2007-05-26當日第一人稱日記稱作者參加了TBS收錄活動：公告原定16:30集合、17:30開場及18:30演出；作者記錄前段收錄延長後約18:30才開場，演出約19:32開始、20:00結束。這是單一觀眾對延誤與其本人到場的記錄，並非普遍候場時間、全體出席數或完整演出紀錄；作者稱收錄協議限制其公開節目細節。',
    source_ids: ['AKB15-S1223', 'AKB15-S1222'],
    event_date: '2007-05-26',
    known_since: '2007-05-26',
    date_precision: 'The same-day diary records approximate observed times; keep its roughly stated door and performance times distinct from the official advance schedule.',
    verification_status: 'one_directly_retrieved_same_day_attendee_account_crosslinked_to_official_schedule; actual_schedule_delay_not_independently_audited',
    scope: 'Bound delays and attendance to one author’s report. Do not infer all attendees waited standing, applicant success odds, total attendance, precise stage duration, full set list, named attendance roster, or subsequent television broadcast and availability.',
  },
];
sources.push(...newSources);
claims.push(...newClaims);

events.push({
  id: 'akb-2007-tbs-1000-person-invitation-show-one-attendee-report',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-05-26',
  known_since: '2007-05-21',
  kind: 'tbs_filmed_limited_free_invitation_event_with_one_attendee_timing_report',
  source_ids: ['AKB15-S1222', 'AKB15-S1223'],
  claim_ids: ['AKB15-C1218', 'AKB15-C1219'],
  verification_status: 'Official advance notice confirms the dated invitation rules and TBS recording; one same-day firsthand account reports attendance and a delayed door/performance schedule. Actual draw results, total attendance and complete member roster remain unknown.',
  actual_attendance: 'At least one author reports attending. The official 1,000 invitation limit is not an observed headcount; neither source supplies an audited attendee total or applicant denominator.',
  playability: 'research_only; a future fictional player could weigh a free ticket lottery against travel costs, a fixed application deadline, personal-data entry, age eligibility, work/school leave, recording/privacy conditions and no same-day fallback. If invited, a single account shows that a preceding production can delay entry; the player may wait, leave, miss it, or later hear about the event. No odds, all-player outcome, broadcast route or mechanics are implemented or playtested.',
  scope_note: 'Keep official rules and planned times separate from one attendee’s approximate delayed schedule. Do not import personal data, the fan writer’s identity, member health/opinions, crowd-capacity guesses, complete stage contents or a later broadcast claim.',
  related_event_ids: [],
});

matrix.rows.push({
  id: 'H227',
  subject: 'TBS限定免費邀請收錄：抽選／交通與個資條件、以及一位觀眾所記延誤',
  year_range: '2007',
  claim_ids: ['AKB15-C1218', 'AKB15-C1219'],
  claim_source: `${base}/claims.json`,
  research_status: 'Directly read the official advance notice and one same-day attendee report. Rules, advertised timing and filming/privacy conditions remain separate from the one reported successful attendance and delay.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Treat 1,000 as an invitation limit, not attendance or draw results. Preserve the deadline, stated eligibility, travel cost, application fields, no same-day ticket, filming/image-rights note and planned times as official period-specific conditions. Bound the observed delay and attendance to one report; do not invent odds, a complete roster, broadcast access or universal waiting behavior. Future fiction may model work/school leave, personal-data hesitation, travel, successful/unsuccessful draw, waiting/leaving and later discussion. Research only; runtime/save/replay unchanged.',
  evidence: [
    `${base}/sources.json#AKB15-S1222`, `${base}/sources.json#AKB15-S1223`,
    `${base}/claims.json#AKB15-C1218`, `${base}/claims.json#AKB15-C1219`,
    `${base}/events.json#akb-2007-tbs-1000-person-invitation-show-one-attendee-report`,
    'docs/research/akb-2007-tbs-1000-invitation-recording-fan-route-h227.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds two sources, two claims and one bounded group event; no member topic/year or runtime behavior.',
});
matrix.date = '2026-11-03';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;

const report = `# H227｜TBS限定免費邀請收錄：抽選、交通門檻與候場延誤\n\n**查核日：2026-11-03｜歷史資料截止：2026-10-23｜狀態：research-only**\n\n## 公告：免費入場仍有條件\n\nAKB48 Official Blog公布2007年5月26日的TBS收錄活動，預計邀請1,000人，申請每份最多兩人，須在5月23日17:00前以電郵登記並抽選；公告明言不發當日票。活動本身免費，但交通費由參加者負擔，入場須中學生或以上。\n\n申請欄位包括姓名、年齡、性別、地址、郵遞區號、電話，以及本人／同行者資料和「最喜歡哪位AKB成員」等問題。官方公告當時承諾妥善管理個人資料；本研究不保存任何申請者資料，也不把歷史承諾當成實際資料處理稽核。公告並限制相機及手機、沒有周邊銷售，通知有TBS拍攝，且到場者的肖像權不獲保障。這些不是「零成本」的參加方式：即使不付門票，仍要衡量跨城交通、可用時間、年齡資格、提交個資及被拍攝等條件。\n\n## 一位參加者：計畫時間被前段收錄推遲\n\n一篇當晚發表的第一人稱網誌稱作者抵達新木場站後前往活動；官方原定17:30開場、18:30演出，而該作者記錄約18:30才開門、19:32左右開始並在20:00左右結束，原因被歸於前一段收錄延長。作者亦說因收錄約定不能詳述節目內容。這些近似時間與延誤只代表一位作者的現場紀錄，不是普遍候場時間、出席總數、完整舞台流程或電視播出資訊。\n\n## 粉絲人生的分支草稿（未實裝）\n\n- 青少年角色要先達到公告列出的中學生年齡門檻；家長同意與實際監護安排未在公告交代，不能代填。未符合條件可以只從朋友或新聞接觸活動。\n- 遠方學生或輪班者可考慮申請抽選，但可能因截止日、上課／工作排班、交通費或不想提交個人資料而放棄；公告沒有抽選母數與中選率，不可把1,000名額當作抽中機率。\n- 中選者也可能需請假／調班並承擔交通費；若前段拍攝超時，可以繼續等候、提早離開或錯過演出。單一作者的延誤不能作作息機率。\n- 禁止拍攝、關閉手機及會場影像權利限制，可能改變玩家是否想現場參加；不想入鏡者可拒絕這次活動，亦可在日後從公開消息或朋友談話才認識事件。實際播出內容、日期、地域及個人收看均未知。\n\n分支仍是研究構想，未接入runtime。未找到申請母數、中選率、完整當晚成員名單、實際到場總數、正式節目播出資料或個別玩家旅程；不建立假機率或強制入坑。\n\n## 數據與驗收\n\n新增S1222–S1223／C1218–C1219／1筆單一參加者群體事件；成員候選0、人年0。累計1223來源／1219主張／992群體事件／3684成員候選／944已核人年，人年完整分母unknown。History matrix 228列（227項檢查／211缺口／16局部／1參考／0完整）。全部research-only；runtime／存檔／replay／0.11凍結不變。\n\n## 來源\n\n- [AKB48 Official Blog：１０００人限定・超特別公演 決定！](https://ameblo.jp/akihabara48/entry-10034251398.html)\n- [AKB48＠メモリスト：收錄前後的單一觀眾記錄](https://akb48.blog.fc2.com/blog-entry-559.html)\n`;

const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = read(validatorPath);
validator = validator.replaceAll('historyMatrix.counts.rows === 227 && historyMatrix.counts.checks === 226 && historyMatrix.counts.gap === 210', 'historyMatrix.counts.rows === 228 && historyMatrix.counts.checks === 227 && historyMatrix.counts.gap === 211');
validator = validator.replaceAll('sources.length === 1221 && claims.length === 1217 && groupEvents.length === 991', 'sources.length === 1223 && claims.length === 1219 && groupEvents.length === 992');
const anchor = "check('H226 women-only survey, fan guidance and Second Life access remain attributed and separate', () => {";
if (!validator.includes(anchor)) throw new Error('H226 validator insertion point missing.');
const check = `check('H227 TBS invitation rules and single-account delayed attendance remain distinct', () => {\n  const row = historyMatrix.rows.find((entry) => entry.id === 'H227');\n  const official = sources.find((entry) => entry.id === 'AKB15-S1222');\n  const account = sources.find((entry) => entry.id === 'AKB15-S1223');\n  const c1218 = claims.find((entry) => entry.id === 'AKB15-C1218');\n  const c1219 = claims.find((entry) => entry.id === 'AKB15-C1219');\n  const event = groupEvents.find((entry) => entry.id === 'akb-2007-tbs-1000-person-invitation-show-one-attendee-report');\n  const report = readFileSync(resolve(root, 'docs/research/akb-2007-tbs-1000-invitation-recording-fan-route-h227.md'), 'utf8');\n  requireValue(row?.claim_ids.join('|') === 'AKB15-C1218|AKB15-C1219' && row.runtime_status === 'gap' && row.runtime_verified === false && !row.partial_mechanism_verified, 'H227 must remain research-only');\n  requireValue(official?.source_level.includes('official_contemporaneous') && official.published_at === '2007-05-21' && account?.source_level.includes('single_fan') && account.observed_via.includes('Directly opened'), 'H227 must retain direct official and contemporaneous single-account sources');\n  requireValue(c1218?.claim.includes('申請限期5月23日17:00') && c1218.claim.includes('中學生以上') && c1218.scope.includes('travel'), 'H227 must preserve stated rules, eligibility and travel-cost boundary');\n  requireValue(c1219?.claim.includes('19:32') && c1219.scope.includes('one author') && event?.actual_attendance.includes('At least one author'), 'H227 must bound delayed timing and attendance to one author');\n  requireValue(event?.member_ids.length === 0 && event.playability.startsWith('research_only') && c1218.claim.includes('影像權利'), 'H227 must avoid a fabricated roster and retain filming conditions');\n  requireValue(sources.length === 1223 && claims.length === 1219 && groupEvents.length === 992 && memberEvents.length === 3684 && historyMatrix.counts.rows === 228 && historyMatrix.counts.checks === 227 && historyMatrix.counts.gap === 211, 'H227 aggregate totals must synchronize without new member rows');\n  requireValue(report.includes('不保存任何申請者資料') && report.includes('中選率') && report.includes('未接入runtime') && report.includes('research-only'), 'H227 report must keep privacy, odds and implementation limits');\n});\n\n`;
validator = validator.replace(anchor, `${check}${anchor}`);

writeJson(`${base}/sources.json`, sources);
writeJson(`${base}/claims.json`, claims);
writeJson(`${base}/events.json`, events);
writeJson('config/qa/history-interaction-matrix.json', matrix);
write(validatorPath, validator);
write('docs/research/akb-2007-tbs-1000-invitation-recording-fan-route-h227.md', report);
console.log('H227 applied: +2 sources, +2 claims, +1 group event, 0 member rows/years; runtime unchanged.');
