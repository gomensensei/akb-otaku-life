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
const members = readJson(`${dataDir}/member-events.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const before = { sources: 1211, claims: 1206, events: 984, members: 3684, rows: 220, checks: 219, gaps: 203 };
const counts = { sources: sources.length, claims: claims.length, events: events.length, members: members.length, rows: matrix.rows.length, checks: matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length, gaps: matrix.rows.filter((row) => row.runtime_status === 'gap').length };
if (JSON.stringify(counts) !== JSON.stringify(before)) throw new Error(`Unexpected H220 base: ${JSON.stringify(counts)}`);
const ids = ['AKB15-S1212', 'AKB15-C1207', 'akb-2006-fan-email-ticket-draw-application-testimony', 'H220'];
if ([...sources, ...claims, ...events, ...matrix.rows].some((row) => ids.includes(row.id))) throw new Error('H220 ID collision; inspect before applying.');
const sourceUrl = 'https://bluesky-wave.hatenablog.com/archive/2006/07';
if (sources.some((row) => row.url === sourceUrl)) throw new Error('H220 source URL already exists; inspect and enrich instead.');
const recovery = 'output/recovery/pre-h220-2026-11-03';
if (existsSync(resolve(root, recovery))) throw new Error(`Recovery directory exists: ${recovery}`);
const recoveryFiles = [
  `${dataDir}/sources.json`, `${dataDir}/claims.json`, `${dataDir}/events.json`,
  'config/qa/history-interaction-matrix.json', 'scripts/validate-r15-research.mjs',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md',
  'output/r15-summary.json', 'output/r15/research-validation.json',
  'docs/research/akb-2006-theater-ticket-reservation-trial-h219.md',
];
for (const p of recoveryFiles) { const dest = resolve(root, recovery, p); mkdirSync(dirname(dest), { recursive: true }); copyFileSync(resolve(root, p), dest); }
const newSource = {
  id: 'AKB15-S1212',
  title: '2006年7月Hatena Blog當月文章索引：〈メールによる入場券の抽選について〉',
  url: sourceUrl,
  published_at: '2006-07-17',
  publication_date_status: 'The author-maintained July 2006 archive lists the post under 2006-07-17; exact time unknown. The linked full article was unavailable in this retrieval; only its dated title and archive excerpt were directly read.',
  retrieved_at: '2026-11-03',
  source_level: 'C_contemporaneous_single_fan_blog_archive_excerpt',
  observed_via: 'Directly read the author blog monthly archive at /archive/2006/07. It lists a July 17 entry titled 「メールによる入場券の抽選について」 and displays the author’s first-person excerpt: they applied to all six July 15–17 performances (Team A two, Team K four) and say only one Team K performance was won. Clicking through to the full entry returned a cache miss, so no unseen details were inferred.',
  content_sensitivity: 'pseudonymous_single_fan_ticket_application_and_reported_draw_outcome; do not expose handle in-game or generalize to other applicants',
  claims: ['AKB15-C1207'],
};
const newClaim = {
  id: 'AKB15-C1207',
  claim: '作者維護的2006年7月Hatena月索引列出7月17日文章〈メールによる入場券の抽選について〉；可見摘要以第一人稱稱自己申請7月15–17日三連休全部六場（Team A兩場、Team K四場），最後只抽中一場Team K公演。這是電郵抽選已至少被一位作者實際使用、且其自報有一場中選的同期個案；不代表全部申請者、中選率或實際到場。',
  source_ids: ['AKB15-S1212'],
  event_date: '2006-07-15 to 2006-07-17',
  known_since: '2006-07-17',
  date_precision: 'The author-maintained monthly archive dates the entry July 17, 2006 and gives the three-day performance/application period as July 15–17; exact post time and winning show date are unknown.',
  verification_status: 'contemporaneous_single_fan_first_person_archive_excerpt_reports_six_email_applications_and_one_team_k_draw_win; no_independent_ticket_record_or_attendance_confirmation',
  scope: 'Treat as one pseudonymous fan’s self-report only. Do not calculate or imply a 1-in-6 probability, demand, representative fan behavior, winning show/date, or attendance. The linked full post was not retrievable; use only text visible in the dated archive excerpt.',
};
const event = {
  id: 'akb-2006-fan-email-ticket-draw-application-testimony',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-07-15 to 2006-07-17',
  known_since: '2006-07-17',
  kind: 'single_fan_ticket_email_application_and_reported_draw_outcome',
  source_ids: ['AKB15-S1212'],
  claim_ids: ['AKB15-C1207'],
  verification_status: 'A contemporaneous author archive dates a first-person excerpt to 2006-07-17; it reports one person applying to six weekend shows and winning one Team K performance. It is not independently corroborated ticket data.',
  actual_attendance: 'Unknown; the excerpt reports one successful draw, not whether the author used the ticket or attended.',
  playability: 'research_only; a later player-facing memoir could show one fan’s six-application/one-win account after 2006-07-17, but this must remain a single person’s reported outcome and cannot set game odds.',
  scope_note: 'The post distinguishes two Team A and four Team K applications over July 15–17. The archive excerpt does not name the winning show, publish applicant counts, or confirm attendance. The full linked article was not retrievable; do not infer details beyond the archive snippet.',
};
const matrixRow = {
  id: 'H220',
  subject: '2006年電郵抽選的同期粉絲實例：三連休六場申請、單一自報中選',
  year_range: '2006',
  claim_ids: ['AKB15-C1207'],
  claim_source: `${dataDir}/claims.json`,
  research_status: 'A contemporaneous author-maintained archive dated 2006-07-17 exposes a first-person excerpt reporting all six July 15–17 show applications and one Team K draw win. This is one person’s account; the linked full post was unavailable.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Use the archive excerpt as one fan’s contemporaneous self-report that email ticket applications and a draw were being used by July 15–17. Do not interpret the one win among six applications as a win probability, typical experience, or attendance. Keep the winning show/date, competing demand, other applicants, and actual use of the ticket unknown. The full post was not retrievable; no hidden content may be inferred. One author’s result may inspire a later anecdotal/retrospective narrative only; this remains research-only, with no runtime/save/replay or frozen 0.11 change.',
  evidence: [
    `${dataDir}/sources.json#AKB15-S1212`,
    `${dataDir}/claims.json#AKB15-C1207`,
    `${dataDir}/events.json#akb-2006-fan-email-ticket-draw-application-testimony`,
    'docs/research/akb-2006-email-ticket-lottery-first-use-fan-account-h220.md',
    'docs/research/akb-2006-theater-ticket-reservation-trial-h219.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one contemporaneous fan-archive source, one first-person claim, one research-only group/testimony event and one matrix gap; no member event/year. It confirms one reported use, not population results or playable odds.',
};
const report = `# H220｜電郵抽選剛開始：一位粉絲把三連休六場都申請了

**查核日：2026-11-03｜歷史資料截止：2026-10-23｜狀態：research-only**

H219的AKB官方公告說新票務法預定在2006-07-12起試行，並將一般與遠方觀眾的申請放入電郵抽選。H220找到一則同月、以第一人稱寫成的粉絲紀錄：作者在2006-07-17的文章中表示，自己把7月15至17日的六場劇場公演全部申請，最後只有一場Team K公演中選。這支持制度至少已被一位作者實際使用；這不是票務統計，也不證明作者最後進場。

## 原始紀錄實際可讀到的內容

Hatena作者維護的[2006年7月文章索引](https://bluesky-wave.hatenablog.com/archive/2006/07)把〈メールによる入場券の抽選について〉列在7月17日，摘要寫明作者申請了三連休中的六場（Team A兩場、Team K四場），只中一場Team K。文章直連在本次檢索時回傳cache miss，因此研究只採索引頁直接可見的標題、日期和摘要，不引用其餘未讀到的全文。

這項個人材料和H219官方公告互相補充：公告提供規則／目標配置，作者摘要證明至少有一位粉絲在7月15–17日已寄出多場申請並取得一個中選結果。作者並沒有提供抽選母數、中選公演的確切日期、其他申請者結果或自己實際入場的說明。

## 不能把一比六變成遊戲抽選率

「六場申請、中一場」只描述這名作者的一次自述。未知各場申請數、名額競爭、同一人是否可跨場中選、不同申請枠、取消候補、其他人結果與有效票數。遊戲不得把1/6設為歷史機率，也不得把這一筆結果套用到學生、上班族、遠方觀眾或所有新飯。

## 可轉寫成玩家遭遇的材料

- **把活動排進三日假期：**同一位粉絲的紀錄提供了「一次選一場」之外的一個真實選擇範圍：有時間的人可嘗試多場申請；結果仍不確定。玩家的假期、交通、預算、家庭責任與工作班表可以改變能申請的場次，但各場票務完整條件仍未復原。
- **只申請最方便的一場：**角色可按上班、上課、住處與交通選一場，不必為證明喜歡而申請全部公演。失手後可改日、回家或稍後再看；沒有資料支持保證中選或必須追滿。
- **用中選紀錄分享消息：**其他粉絲可以在事後讀到這篇個人文章；若玩家當年沒有讀該部落格，仍不可假設他知道作者的結果。歷史知識仍受各自接觸來源影響。

以上是研究設計推論。單一匿名／化名文章不代表典型飯圈行為。粉絲贏票不等於到場；中選和成員私下好感無關，文章也沒有具名成員互動。

## 本批新增及邊界

新增S1212、C1207、群體見證事件akb-2006-fan-email-ticket-draw-application-testimony及矩陣列H220；新增成員事件0、人年0。此筆材料補強H219官方公告後的實際使用線索，但不改寫公告刊登時間、全票務制度是否完整落實或一般入場者結果。

- 來源：[2006年7月Hatena文章索引](https://bluesky-wave.hatenablog.com/archive/2006/07)，7月17日文章標題與可見摘要；原文直連未能取回。
- 配套：[H219官方試行公告研究](akb-2006-theater-ticket-reservation-trial-h219.md)，規劃名額與資格；原刊時間仍unknown。

本批未改runtime、存檔、replay或凍結0.11；遭遇未實玩。`;
sources.push(newSource); claims.push(newClaim); events.push(event); matrix.rows.push(matrixRow);
matrix.date = '2026-11-03';
for (const key of ['rows', 'checks', 'fully_verified_contracts', 'partial_mechanism', 'gap', 'reference_study_only']) {
  if (key === 'rows') matrix.counts.rows = matrix.rows.length;
  else if (key === 'checks') matrix.counts.checks = matrix.rows.filter((r) => r.runtime_status !== 'not_applicable_reference_study').length;
  else if (key === 'fully_verified_contracts') matrix.counts.fully_verified_contracts = matrix.rows.filter((r) => r.runtime_status === 'fully_verified' && r.runtime_verified).length;
  else if (key === 'partial_mechanism') matrix.counts.partial_mechanism = matrix.rows.filter((r) => r.runtime_status === 'partial_mechanism').length;
  else if (key === 'gap') matrix.counts.gap = matrix.rows.filter((r) => r.runtime_status === 'gap').length;
  else matrix.counts.reference_study_only = matrix.rows.filter((r) => r.runtime_status === 'not_applicable_reference_study').length;
}
writeJson(`${dataDir}/sources.json`, sources); writeJson(`${dataDir}/claims.json`, claims); writeJson(`${dataDir}/events.json`, events); writeJson('config/qa/history-interaction-matrix.json', matrix);
write('docs/research/akb-2006-email-ticket-lottery-first-use-fan-account-h220.md', report);
{
  const p = 'docs/research/akb-2006-theater-ticket-reservation-trial-h219.md';
  let s = read(p);
  s = s.replace('這提供了具體的遊戲制度材料，但公告原刊時間目前無法核實，也不能單憑公告證明制度在生效日後確實如此運作；公告不等於實際推行。', '這提供了具體的遊戲制度材料，但公告原刊時間目前無法核實；單憑公告不能證明制度已實際運作。H220找到一則7月17日同期粉絲索引摘要，作者自述申請7月15–17日六場並中一場Team K公演，支持電郵抽選至少已供一人使用；該個案不證明公告中全部名額／條款已落實、抽選率或作者最後到場。詳見[H220研究稿](akb-2006-email-ticket-lottery-first-use-fan-account-h220.md)。');
  write(p, s);
}
const h220Line = '- H220 (2026-11-03)：讀取作者維護的Hatena 2006年7月索引，該頁將〈メールによる入場券の抽選について〉列於7月17日，摘要以第一人稱稱作者申請7月15–17日三連休六場（A兩場／K四場），僅中選一場Team K。這證明至少有一位作者自述使用電郵抽選並取得一個結果；文章直連cache miss，未知其他申請者、抽選母數、中選場次及作者是否實際到場。新增S1212／C1207／1個個人見證群體事件／0成員候選／0人年；總數1212來源、1207主張、985群體事件、3684成員候選、944已核人年（完整分母unknown）；矩陣221列（220項檢查／204缺口／16局部／1參考／0完整），研究validator待本輪執行。全部research-only；未實作1/6機率，runtime／存檔／replay／0.11凍結不變。詳見[H220研究稿](docs/research/akb-2006-email-ticket-lottery-first-use-fan-account-h220.md)。';
const nextLine = '下一步：H221轉查2006年同一夏季之外的早期劇場及團體粉絲生活證據，優先找有清楚日期、個人經歷可歸因或公開成員工作可追的同期紀錄；與已完成票務公告／單一抽選案例去重，不夠證據就保留known unknown。';
for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const lines = read(p).split(/\r?\n/);
  const next = lines.findIndex((line) => line.startsWith('下一步：H220'));
  const prev = lines.findIndex((line) => line.startsWith('- H219 (2026-11-03)'));
  if (next < 0 || prev < 0) throw new Error(`Missing H219/H220 marker in ${p}`);
  lines[next] = nextLine; lines.splice(prev, 0, h220Line, '');
  let text = lines.join('\n');
  if (p === 'CODEX_HANDOFF.md') text = text.replace('（2026-10-29）', '（2026-11-03）');
  if (p === 'DEBUG_HANDOFF.md') text = text.replace('（2026-10-29）', '（2026-11-03）');
  write(p, text);
}
{
  const p = 'TASKS.md'; let lines = read(p).split(/\r?\n/);
  const pending = lines.findIndex((line) => line.startsWith('- [ ] H220：'));
  if (pending < 0) throw new Error('Missing pending H220 task');
  lines.splice(pending, 1, '- [x] ' + h220Line.slice(2), '- [ ] H221：轉查2006年另一個早期劇場／團體粉絲生活題材，先去重，再找日期可追、具第一人稱或公開成員工作證據的同期來源；不夠來源就保留unknown。');
  const latest = lines.findIndex((line) => line.startsWith('- [x] 最新總數：'));
  if (latest < 0) throw new Error('Missing latest totals in TASKS');
  lines[latest] = '- [x] 最新總數：1212來源、1207主張、985團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H220新增1來源／1主張／1群體見證事件／0成員候選／0人年；矩陣221列（204缺口／16局部／1參考／0完整），研究驗收待執行。';
  let text = lines.join('\n').replace('（2026-11-03）**；當前狀態', '（2026-11-03）**；當前狀態');
  write(p, text);
}
{
  const p = 'SOURCE_INVENTORY.md'; let lines = read(p).split(/\r?\n/);
  lines[2] = '最新總數：1212來源、1207主張、985團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。History matrix 221列（16局部／204缺口／1參考／0完整；計數欄220）；研究validator待執行。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster。';
  const marker = lines.findIndex((line) => line.startsWith('### 劇場票務試行公告與遠方預約（H219'));
  if (marker < 0) throw new Error('Missing H219 source inventory section');
  lines.splice(marker, 0, '### 電郵抽選啟用後的一位粉絲見證（H220；新增S1212／C1207）', '', '- 作者維護的2006年7月Hatena索引列7月17日第一人稱文章，摘要稱本人申請7月15–17日六場（A兩場、K四場），只有一場Team K中選。直連全文未能取回，故只存索引可讀內容。', '- 這證明一位作者自述實際申請與中選，不是1/6機率、玩家入場、一般抽選率或全體反應。新增1見證事件及矩陣缺口，0成員題材／人年；詳見[H220研究稿](docs/research/akb-2006-email-ticket-lottery-first-use-fan-account-h220.md)。', '');
  write(p, lines.join('\n'));
}
{
  const p = 'README.md'; let text = read(p);
  text = text.replace(/> 研究狀態：[^\r\n]*/mu, '> 研究狀態：R15累積1212來源、1207主張、985團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。H220新增1來源／1主張／1個人見證事件／0成員題材與人年；矩陣221列（204缺口／16局部／1參考／0完整），研究validator待本輪更新。內容仍research-only，未接runtime／存檔。');
  text = text.replace(/研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；[^\r\n]*/mu, '研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；H220補入一則2006年7月17日同期粉絲索引摘要，記錄作者申請六場電郵抽選並自述中選一場。這是單人見證，不作抽選率或一般成效。累積1212來源、1207主張、985團體事件、3684成員候選、944個已核人年；完整roster／人年分母unknown。History matrix 221列（16局部／204缺口／1參考／0完整；計數欄220），研究validator待本輪更新。全部research-only，runtime／存檔／replay／0.11未改；詳見[H220研究稿](docs/research/akb-2006-email-ticket-lottery-first-use-fan-account-h220.md)、[H219公告研究](docs/research/akb-2006-theater-ticket-reservation-trial-h219.md)及[當前交接](CODEX_HANDOFF.md)。');
  write(p, text);
}
{
  const p = 'scripts/validate-r15-research.mjs'; let text = read(p);
  text = text.replaceAll('sources.length === 1211 && claims.length === 1206 && groupEvents.length === 984', 'sources.length === 1212 && claims.length === 1207 && groupEvents.length === 985');
  text = text.replaceAll('historyMatrix.counts.rows === 220 && historyMatrix.counts.checks === 219 && historyMatrix.counts.gap === 203', 'historyMatrix.counts.rows === 221 && historyMatrix.counts.checks === 220 && historyMatrix.counts.gap === 204');
  const insertAt = text.indexOf('\nconst result = {');
  if (insertAt < 0) throw new Error('Missing validator result block');
  const check = `

check('H220 single contemporaneous fan excerpt verifies one email-draw use without inferring odds or attendance', () => {
  const h220 = historyMatrix.rows.find((row) => row.id === 'H220');
  const source = sources.find((row) => row.id === 'AKB15-S1212');
  const claim = claims.find((row) => row.id === 'AKB15-C1207');
  const event = groupEvents.find((row) => row.id === 'akb-2006-fan-email-ticket-draw-application-testimony');
  const report = readFileSync(resolve(root, 'docs/research/akb-2006-email-ticket-lottery-first-use-fan-account-h220.md'), 'utf8');
  requireValue(h220?.claim_ids.join('|') === 'AKB15-C1207' && h220.runtime_status === 'gap' && h220.runtime_verified === false && !h220.partial_mechanism_verified, 'H220 must remain a research-only matrix gap');
  requireValue(source?.published_at === '2006-07-17' && source.url === 'https://bluesky-wave.hatenablog.com/archive/2006/07' && source.source_level.includes('single_fan') && source.observed_via.includes('cache miss'), 'H220 must cite the dated archive excerpt and disclose the unavailable full entry');
  requireValue(claim?.event_date === '2006-07-15 to 2006-07-17' && claim.known_since === '2006-07-17' && claim.claim.includes('六場') && claim.claim.includes('只中選一場') && claim.scope.includes('probability'), 'H220 must preserve the one-person six-application/one-win report without converting it to probability');
  requireValue(event?.actual_attendance.includes('Unknown') && event?.playability.startsWith('research_only') && event.member_names_ja.length === 0, 'H220 must not infer attendance or named-member interaction');
  requireValue(memberEvents.filter((row) => row.source_ids.includes('AKB15-S1212')).length === 0 && historyMatrix.counts.rows === 221 && historyMatrix.counts.checks === 220 && historyMatrix.counts.gap === 204, 'H220 adds no member topic and matrix totals synchronize');
  requireValue(report.includes('cache miss') && report.includes('不是票務統計') && report.includes('不能把一比六變成遊戲抽選率') && report.includes('沒有實際到場'), 'H220 report must retain source-access and single-testimony boundaries');
});
`;
  text = text.slice(0, insertAt) + check + text.slice(insertAt);
  write(p, text);
}
{
  const p = 'output/r15-summary.json'; const s = readJson(p);
  s.date = '2026-11-03'; s.sources = sources.length; s.claims = claims.length; s.group_event_research_rows = events.length; s.member_event_candidates = members.length;
  s.history_matrix_rows = matrix.counts.rows; s.history_matrix_gaps = matrix.counts.gap; s.history_matrix_full = matrix.counts.fully_verified_contracts;
  s.current_history_matrix = { ...matrix.counts }; s.latest_research_batch = 'H220'; s.research_validation_passed = null; s.research_validation_failed = null;
  s.implementation.source_count = sources.length; s.implementation.claim_count = claims.length; s.implementation.early_group_event_research_rows = events.length; s.implementation.early_member_event_candidates = members.length;
  s.implementation.latest_research_batch = 'H220'; s.implementation.current_history_matrix = { ...matrix.counts }; s.implementation.history_matrix_checks = matrix.counts.checks; s.implementation.history_matrix_gap = matrix.counts.gap; s.implementation.history_matrix_partial = matrix.counts.partial_mechanism; s.implementation.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; s.implementation.history_matrix_reference_study_only = matrix.counts.reference_study_only;
  s.implementation.latest_research_batch_note = 'H220 adds one contemporaneous author archive source and single-fan claim/event reporting six July 15–17 email applications and one Team K draw win. The archive dates the entry July 17 but the full post could not be fetched. This verifies one first-person reported use only; no draw probability, population result, exact winning performance, attendance, or member interaction is inferred. No runtime, saves, replay or frozen 0.11 changes.';
  s.implementation.latest_batch_runtime_changed = false; s.implementation.h220_sources_added = 1; s.implementation.h220_claims_added = 1; s.implementation.h220_group_events_added = 1; s.implementation.h220_member_event_candidates_added = 0; s.implementation.h220_new_member_years_added = 0; s.implementation.h220_runtime_changed = false;
  writeJson(p, s);
}
console.log(JSON.stringify({ before: counts, after: { sources: sources.length, claims: claims.length, events: events.length, members: members.length, matrix: matrix.counts }, backup: recovery }, null, 2));

