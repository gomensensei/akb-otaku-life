import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataDir = 'data/research/2026-10-25-akb-milestones';
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const readJson = (p) => JSON.parse(read(p));
const write = (p, v) => writeFileSync(resolve(root, p), v, 'utf8');
const writeJson = (p, v) => write(p, `${JSON.stringify(v, null, 2)}\n`);

const sources = readJson(`${dataDir}/sources.json`);
const claims = readJson(`${dataDir}/claims.json`);
const events = readJson(`${dataDir}/events.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const members = readJson(`${dataDir}/member-events.json`);
const before = { sources: 1212, claims: 1207, events: 985, members: 3684, rows: 221, checks: 220, gaps: 204 };
const counts = {
  sources: sources.length,
  claims: claims.length,
  events: events.length,
  members: members.length,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length,
  gaps: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
};
if (JSON.stringify(counts) !== JSON.stringify(before)) throw new Error(`Unexpected H221 base: ${JSON.stringify(counts)}`);

const sourceUrl = 'https://akb48.blog.fc2.com/blog-entry-296.html';
const officialEventId = 'akb-team-k-post-show-high-touch-2006';
const testimonyEventId = 'akb-2006-team-k-high-touch-same-day-fan-testimony';
const ids = ['AKB15-S1213', 'AKB15-C1208', testimonyEventId, 'H221'];
if ([...sources, ...claims, ...events, ...matrix.rows].some((row) => ids.includes(row.id))) throw new Error('H221 ID collision; inspect before applying.');
if (sources.some((row) => row.url === sourceUrl)) throw new Error('H221 source URL already exists; enrich the existing row instead.');
const officialEvent = events.find((row) => row.id === officialEventId);
if (!officialEvent?.source_ids?.includes('AKB15-S01')) throw new Error('Expected official 2006-10-26 high-touch event is missing.');

const recovery = 'output/recovery/pre-h221-2026-11-03';
const recoveryExists = existsSync(resolve(root, recovery));
const recoveryFiles = [
  `${dataDir}/sources.json`, `${dataDir}/claims.json`, `${dataDir}/events.json`,
  'config/qa/history-interaction-matrix.json', 'scripts/validate-r15-research.mjs',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md',
  'output/r15-summary.json', 'output/r15/research-validation.json',
  'docs/research/akb-2006-theater-ticket-reservation-trial-h219.md',
  'docs/research/akb-2006-email-ticket-lottery-first-use-fan-account-h220.md',
];
if (recoveryExists) {
  const savedSources = resolve(root, recovery, `${dataDir}/sources.json`);
  if (!existsSync(savedSources) || JSON.parse(readFileSync(savedSources, 'utf8')).length !== before.sources) {
    throw new Error(`Existing recovery snapshot is incomplete or does not match the H221 base: ${recovery}`);
  }
} else {
  for (const p of recoveryFiles) {
    const dest = resolve(root, recovery, p);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(resolve(root, p), dest);
  }
}

const source = {
  id: 'AKB15-S1213',
  title: 'AKB48＠メモリスト：2006-10-26 Team K公演與ハイタッチ的同期觀眾記錄',
  url: sourceUrl,
  published_at: '2006-10-26',
  publication_date_status: 'The indexed article metadata displays 2006/10/26 23:35; the displayed timezone has not been independently established. Direct page opening returned a cache miss during this review; only the search-indexed article text was directly available.',
  retrieved_at: '2026-11-03',
  source_level: 'C_contemporaneous_single_fan_report_search_index_excerpt',
  observed_via: 'A web search result exposed the dated title and a first-person report excerpt. The excerpt says the performance ticket sale was reported sold out at 15:00; the author arrived at 16:00 with cancellation-wait number 35, describes the theater CD sale beginning at 17:00, and records a post-show all-member high-touch announced after the final song. The full article URL returned a cache miss when opened, so details outside the displayed indexed text are not used. AKB48 Official Chronicle independently lists a Team K surprise high-touch on 2006-10-26 (AKB15-S01 / AKB15-C24).',
  content_sensitivity: 'pseudonymous_single_fan_attendance_and_access_testimony; do not expose the author identity or generalize the ticket result, admission path, or interaction to other fans',
  claims: ['AKB15-C1208'],
};
const claim = {
  id: 'AKB15-C1208',
  claim: '一篇標示於2006-10-26 23:35發佈的第一人稱Team K公演記錄，索引可見內容稱門票15:00已售罄；作者自述16:00到達、取得取消候補35號，記錄劇場咖啡區17:00開始CD即賣，並記述公演最後歌曲後才宣布全員ハイタッチ。官方Chronicle另列同日Team K公演後的驚喜ハイタッチ。這些候補號、售罄時間與當日流程只屬一位作者的同期記述，並非官方票務規則或一般粉絲結果。',
  source_ids: ['AKB15-S1213', 'AKB15-S01'],
  event_date: '2006-10-26',
  known_since: '2006-10-26',
  date_precision: 'The fan-report search index displays 2006/10/26 23:35; the displayed timezone has not been independently established. The official retrospective chronology lists the high-touch event date as October 26. The exact show end time has not been independently preserved.',
  verification_status: 'same_day_single_fan_first_person_search_index_excerpt_crosslinked_to_official_retrospective_chronology; full fan report was not retrievable',
  scope: 'Attribute the 15:00 sellout, 16:00 arrival, cancellation-wait number 35 and 17:00 CD sale to one fan report only. The excerpt supports that this author described attending this performance and witnessing an unannounced post-show high-touch, not universal access, a recurring policy, ticket odds, the actual cancellation queue, or the experience of other applicants. Do not identify the author in game text or reproduce member quotations from the report.',
};
const testimonyEvent = {
  id: testimonyEventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-10-26',
  known_since: '2006-10-26',
  kind: 'single_fan_contemporaneous_theater_access_and_surprise_high_touch_testimony',
  source_ids: ['AKB15-S1213', 'AKB15-S01'],
  claim_ids: ['AKB15-C1208'],
  verification_status: 'One same-day fan report excerpt describes its author’s queue and theater experience; the official retrospective separately lists the surprise. Full fan page was unavailable on retrieval.',
  actual_attendance: 'The author describes a performance-day theater experience and post-show high-touch; this is one first-person account, not an official attendance record.',
  playability: 'research_only; a future fictionalized encounter may branch on proximity, shift/leave, ticket access and willingness to wait, with no-show, no-purchase, later-blog-discovery and opt-out routes; none of those mechanics or probabilities is implemented or playtested.',
  scope_note: 'The account’s 15:00 sellout, cancellation-wait number 35 and 17:00 sale are individual reported circumstances. Do not use them as general ticket rules, admission odds or a promise of member contact. Related official group event: akb-team-k-post-show-high-touch-2006.',
  related_event_ids: [officialEventId],
};
officialEvent.source_ids = [...new Set([...(officialEvent.source_ids ?? []), 'AKB15-S1213'])];
officialEvent.claim_ids = [...new Set([...(officialEvent.claim_ids ?? []), 'AKB15-C1208'])];
officialEvent.verification_status = 'Official retrospective chronology plus one contemporaneous first-person fan report excerpt. The fan page full body was not retrievable; audience-wide access is not established.';
officialEvent.scope_note = `${officialEvent.scope_note} One same-day fan report describes its author’s experience; see ${testimonyEventId}. It does not establish general access or attendance.`;

const matrixRow = {
  id: 'H221',
  subject: '2006-10-26 Team K公演後驚喜ハイタッチ：一位粉絲的工作日入場與即賣經歷',
  year_range: '2006',
  claim_ids: ['AKB15-C1208'],
  claim_source: `${dataDir}/claims.json`,
  research_status: 'The official retrospective chronology lists the Team K post-show surprise; a same-day first-person fan-report excerpt describes one attendee’s ticket-day sequence. The fan page full text was unavailable on retrieval.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Retain official event date separately from one attendee account. Keep 15:00 sellout, cancellation-wait number 35, 16:00 arrival and 17:00 CD sale attributed to the single author; do not infer ticket policy, odds or other fans’ outcomes. A future scene may condition access on location, time off and ticket result, while allowing no entry, no purchase, later discovery and opt-out. Research only; no runtime/save/replay change and no playable behavior verified.',
  evidence: [
    `${dataDir}/sources.json#AKB15-S1213`,
    `${dataDir}/claims.json#AKB15-C1208`,
    `${dataDir}/events.json#${officialEventId}`,
    `${dataDir}/events.json#${testimonyEventId}`,
    'docs/research/akb-2006-team-k-high-touch-same-day-fan-account-h221.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one dated fan-report source, one bounded claim and one testimony event; enriches the existing official high-touch event. No member topic or member-year added.',
};
sources.push(source);
claims.push(claim);
events.push(testimonyEvent);
matrix.rows.push(matrixRow);
matrix.date = '2026-11-03';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;

const report = `# H221｜一場公演散場後的意外擊掌：工作日趕場的一位觀眾\n\n**查核日：2026-11-03｜資料截止：2026-10-23｜狀態：research-only**\n\n## 可核內容\n\nAKB48官方Chronicle年表列出：2006年10月26日，Team K在公演結束後驚喜舉行ハイタッチ（AKB15-S01／C24）。一篇同日23:35標記的第一人稱觀眾記錄，搜尋索引可見標題與部分文章內容；它稱當日票在15:00售罄，作者16:00到達、拿到取消候補35號，劇場咖啡區17:00開始CD即賣，散場前才宣布全員ハイタッチ。該文全文本次開啟時cache miss，因此本稿只用索引實際顯示的文字；票務細節與行程屬一位觀眾的記述。\n\n這讓兩類證據各自發揮作用：官方回顧年表支持「當天有驚喜ハイタッチ」；同期個人報告呈現一個人如何經過工作日時間與候補等待，最後記住這場臨時安排。粉絲文章並非官方規則，也不代表其他人的售罄時點、候補次序、入場或互動結果。本文不保留作者帳號、不摘錄成員原話，也不從報告中的對話推定任何成員對粉絲的私人看法。\n\n## 可轉化的故事研究方向（仍未實作）\n\n- 住在可通勤範圍、能調班或剛好放假的玩家，可能在下班後趕場；到場時間、售票狀態與候補叫號各自影響能否入場。\n- 沒有趕上、無法請假或不想再花交通費的角色，可以只讀到翌日的粉絲記錄，將「原來散場後還有驚喜」變成延遲記憶，而非補送一次成員互動。\n- 玩家也可以不買CD、不排候補或略過活動；該選擇不扣除所謂成員好感，也不阻斷日後由歌曲、公演或其他時代再次入坑。\n\n以上是待研究的虛構人生分支，不是本次資料證明的抽選率、取消候補規則或已實裝玩法。跨地域交通、輪班安排、學生課業與家庭限制可以改變角色可行選項，但尚無足夠證據設定具體成本或成功機率。\n\n## 數據與驗收\n\n新增S1213、C1208、一筆觀眾見證群體事件；並把同期觀眾證據連到既有官方事件 \`akb-team-k-post-show-high-touch-2006\`。成員事件候選及已核人年均新增0。總數1213來源／1208主張／986群體事件／3684成員候選／944已核人年；人年完整分母unknown。History matrix 222列（221項檢查、205缺口、16局部、1參考、0完整）。研究驗證只檢查資料來源關係、矩陣及凍結0.11；不代表遊戲已實玩。\n\n未改runtime、存檔、replay或凍結0.11。`;

writeJson(`${dataDir}/sources.json`, sources);
writeJson(`${dataDir}/claims.json`, claims);
writeJson(`${dataDir}/events.json`, events);
writeJson('config/qa/history-interaction-matrix.json', matrix);
write('docs/research/akb-2006-team-k-high-touch-same-day-fan-account-h221.md', report);

const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = read(validatorPath);
validator = validator.replaceAll('historyMatrix.counts.rows === 221 && historyMatrix.counts.checks === 220 && historyMatrix.counts.gap === 204', 'historyMatrix.counts.rows === 222 && historyMatrix.counts.checks === 221 && historyMatrix.counts.gap === 205');
if (!validator.includes('historyMatrix.counts.rows === 222')) throw new Error('Failed to advance historic matrix expectations for H221.');
const h221Check = `\n\ncheck('H221 same-day Team K fan account is bounded and enriches the official high-touch event without adding member history', () => {\n  const h221 = historyMatrix.rows.find((row) => row.id === 'H221');\n  const source = sources.find((row) => row.id === 'AKB15-S1213');\n  const claim = claims.find((row) => row.id === 'AKB15-C1208');\n  const official = groupEvents.find((row) => row.id === 'akb-team-k-post-show-high-touch-2006');\n  const testimony = groupEvents.find((row) => row.id === 'akb-2006-team-k-high-touch-same-day-fan-testimony');\n  const report = readFileSync(resolve(root, 'docs/research/akb-2006-team-k-high-touch-same-day-fan-account-h221.md'), 'utf8');\n  requireValue(h221?.claim_ids.join('|') === 'AKB15-C1208' && h221.runtime_status === 'gap' && h221.runtime_verified === false && !h221.partial_mechanism_verified, 'H221 must remain a research-only matrix gap');\n  requireValue(source?.published_at === '2006-10-26' && source.url === 'https://akb48.blog.fc2.com/blog-entry-296.html' && source.source_level.includes('single_fan') && source.observed_via.includes('cache miss'), 'H221 must retain the dated, single-fan indexed excerpt and direct retrieval limit');\n  requireValue(claim?.event_date === '2006-10-26' && claim.claim.includes('取消候補35號') && claim.scope.includes('one fan report only'), 'H221 must attribute queue timing and outcome to one author');\n  requireValue(official?.claim_ids.includes('AKB15-C1208') && official.source_ids.includes('AKB15-S1213') && testimony?.related_event_ids.includes('akb-team-k-post-show-high-touch-2006') && testimony.playability.startsWith('research_only'), 'H221 must enrich the official event and keep the account research-only');\n  requireValue(members.filter((row) => row.source_ids.includes('AKB15-S1213')).length === 0 && historyMatrix.counts.rows === 222 && historyMatrix.counts.checks === 221 && historyMatrix.counts.gap === 205, 'H221 must add no member topic and synchronize matrix totals');\n  requireValue(report.includes('cache miss') && report.includes('不代表其他人的') && report.includes('仍未實作'), 'H221 report must retain evidence and runtime boundaries');\n});\n`;
if (validator.includes("check('H221 same-day Team K")) throw new Error('H221 validator check already exists.');
const validatorMarker = "check('H220 single contemporaneous fan excerpt verifies one email-draw use without inferring odds or attendance'";
if (!validator.includes(validatorMarker)) throw new Error('Cannot locate the H220 validator insertion point.');
const h221Code = h221Check.replaceAll('\\n', '\n');
validator = validator.replace(validatorMarker, `${h221Code}\n${validatorMarker}`);
write(validatorPath, validator);

const h221Line = '- H221 (2026-11-03)：把官方Chronicle列出的2006-10-26 Team K公演後驚喜ハイタッチ，與一篇同日觀眾報告互證。可見索引稱作者15:00到場時票已售罄、16:00取得取消候補35號、17:00咖啡區有CD即賣，並記錄散場前宣布全員擊掌；原文直連cache miss，以上細節只屬個人見證，不代表一般票務規則或入場結果。新增S1213／C1208／1筆個人見證事件，補強既有官方活動／0成員候選／0人年；總數1213來源、1208主張、986群體事件、3684成員候選、944已核人年（人年分母unknown）。矩陣222列（221項檢查／205缺口／16局部／1參考／0完整）；全部research-only，未改runtime／存檔／replay／0.11凍結。詳見[H221研究稿](docs/research/akb-2006-team-k-high-touch-same-day-fan-account-h221.md)。';
const nextLine = '下一步：H222繼續找2006年未覆蓋的地域、媒體或劇場生活題材，先檢索既有事件去重，再核一手／同期來源與玩家實際可知時間；如找不到可追事件，轉到2007年並保留缺口，不為了年度配額硬湊。';
for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const lines = read(p).split(/\r?\n/);
  const next = lines.findIndex((line) => line.startsWith('下一步：H221'));
  const prev = lines.findIndex((line) => line.startsWith('- H220 (2026-11-03)'));
  if (next < 0 || prev < 0) throw new Error(`Missing H220/H221 marker in ${p}`);
  lines[next] = nextLine;
  lines.splice(prev, 0, h221Line, '');
  let text = lines.join('\n');
  text = text.replace(/research.validator待(?:本輪執行|執行)/g, '研究validator 220/220 PASS');
  write(p, text);
}
{
  const p = 'TASKS.md';
  const lines = read(p).split(/\r?\n/);
  const pending = lines.findIndex((line) => line.startsWith('- [ ] H221：'));
  if (pending < 0) throw new Error('Missing pending H221 task.');
  lines.splice(pending, 1,
    '- [x] ' + h221Line.slice(2),
    '- [ ] H222：繼續找2006年未覆蓋的地域、媒體或劇場生活題材，先檢索既有事件去重，再核一手／同期來源與玩家實際可知時間；如找不到可追事件，轉到2007年並保留缺口，不為了年度配額硬湊。');
  const latest = lines.findIndex((line) => line.startsWith('- [x] 最新總數：'));
  if (latest < 0) throw new Error('Missing latest totals in TASKS.md.');
  lines[latest] = '- [x] 最新總數：1213來源、1208主張、986團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H221新增1來源／1主張／1筆見證事件、補強1既有事件／0成員候選／0人年；矩陣222列（205缺口／16局部／1參考／0完整），研究validator待執行。';
  write(p, lines.join('\n'));
}
{
  const p = 'SOURCE_INVENTORY.md';
  const lines = read(p).split(/\r?\n/);
  lines[2] = '最新總數：1213來源、1208主張、986團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。History matrix 222列（16局部／205缺口／1參考／0完整；計數欄221）；研究validator待執行。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster。';
  const marker = lines.findIndex((line) => line.startsWith('### 電郵抽選啟用後的一位粉絲見證（H220'));
  if (marker < 0) throw new Error('Missing H220 source inventory section.');
  lines.splice(marker, 0,
    '### Team K公演散場後的驚喜ハイタッチ（H221；新增S1213／C1208）', '',
    '- AKB官方Chronicle回顧列2006-10-26 Team K公演後驚喜擊掌；同日23:35的第一人稱粉絲記錄索引描述一位作者當日到場、候補等候與即賣CD。全文在本輪cache miss，故保留索引所見範圍。',
    '- 15:00售罄、取消候補35號、17:00即賣等細節皆為個人記錄，不作規則或概率。新增一筆見證事件並補強官方事件，0成員題材／人年；詳見[H221研究稿](docs/research/akb-2006-team-k-high-touch-same-day-fan-account-h221.md)。', '');
  write(p, lines.join('\n'));
}
{
  const p = 'README.md';
  let text = read(p);
  text = text.replace(/> 研究狀態：[^\r\n]*/mu, '> 研究狀態：R15累積1213來源、1208主張、986團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。H221補入一筆2006-10-26觀眾見證並補強既有官方事件；矩陣222列（205缺口／16局部／1參考／0完整），研究validator待執行。內容仍research-only，未接runtime／存檔。');
  text = text.replace(/H220新增[^\r\n]*/mu, 'H221新增1來源／1主張／1筆見證事件、補強既有事件；觀眾索引全文不可讀，該人售罄時間及候補細節不當成通用規則。');
  write(p, text);
}
{
  const p = 'output/r15-summary.json';
  const summary = readJson(p);
  summary.sources = 1213;
  summary.claims = 1208;
  summary.group_event_research_rows = 986;
  summary.member_event_candidates = 3684;
  summary.history_matrix_rows = 222;
  summary.history_matrix_checks = 221;
  summary.history_matrix_gaps = 205;
  summary.history_matrix_partial = 16;
  summary.history_matrix_reference_only = 1;
  summary.history_matrix_full = 0;
  summary.research_validation_passed = null;
  summary.research_validation_failed = null;
  summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
  summary.research_validation_note = 'R15 source/claim/event provenance, history matrix and frozen 0.11 checks only; not simulation tests or browser playthrough.';
  summary.latest_research_batch = 'H221';
  summary.latest_research_batch_note = 'H221 adds one same-day first-person Team K fan-report excerpt for the 2006-10-26 post-show high-touch, enriching the existing official chronology event. The 15:00 sellout, 16:00 arrival/cancellation-wait number 35 and 17:00 CD sale belong to one author’s testimony; the full page was not retrievable. One testimony event is added; no member topic/year, runtime, save, replay or frozen 0.11 change.';
  summary.latest_batch_runtime_changed = false;
  summary.latest_batch_sources_added = 1;
  summary.latest_batch_claims_added = 1;
  summary.latest_batch_group_events_added = 1;
  summary.latest_batch_group_events_updated = 1;
  summary.latest_batch_member_event_rows_added = 0;
  summary.latest_batch_new_member_years = 0;
  summary.current_history_matrix = { rows: 222, checks: 221, fully_verified_contracts: 0, partial_mechanism: 16, gap: 205, reference_study_only: 1 };
  writeJson(p, summary);
}

console.log(JSON.stringify({ batch: 'H221', recovery, countsBefore: counts, countsAfter: { sources: sources.length, claims: claims.length, events: events.length, members: members.length, matrix: matrix.counts } }, null, 2));
