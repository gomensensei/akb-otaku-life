import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H543-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2007-women-only-theater-access-h543.md';
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const documents = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const allPaths = [...Object.values(paths), ...documents];
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const readJson = (path) => JSON.parse(read(path));
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const putJson = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const ensure = (condition, message) => { if (!condition) throw new Error(message); };

ensure(!existsSync(backup) && !existsSync(resolve(root, reportPath)), 'H543 backup/report already exists; inspect current state before applying.');
const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
ensure(summary.latest_research_batch === 'H542' && summary.h542_validated === true && summary.h542_validation_passed === 549 && summary.h542_validation_failed === 0, 'H543 requires the validated H542 baseline.');
ensure(sources.length === 2126 && claims.length === 2237 && events.length === 1592 && matrix.counts.rows === 527 && matrix.counts.checks === 526 && matrix.counts.gap === 509, 'H543 baseline totals changed; inspect before applying.');
ensure(!sources.some((row) => ['AKB15-S2131', 'AKB15-S2132', 'AKB15-S2133'].includes(row.id)) && !claims.some((row) => ['AKB15-C2246', 'AKB15-C2247', 'AKB15-C2248'].includes(row.id)) && !matrix.rows.some((row) => row.id === 'H543'), 'H543 identifiers already exist.');
const event = events.find((row) => row.id === 'akb-women-only-theater-performance-2007-06-03');
ensure(event && event.event_date === '2007-06-03' && event.source_ids.includes('AKB15-S25') && event.claim_ids.includes('AKB15-C1216'), 'Expected existing official June 3, 2007 women-only performance record.');

mkdirSync(backup, { recursive: true });
for (const path of allPaths) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

const newSources = [
  {
    id: 'AKB15-S2131',
    title: 'AKB48 Official Blog：6月3日女性限定公演の応募案内と公演内容',
    url: 'https://ameblo.jp/akihabara48/entry-10034474783.html',
    published_at: null,
    publication_date_status: 'Listed in the official May 2007 archive; the opened post body has no exact publication timestamp. Its relative phrase「本日20時」does not establish a civil date without the page timestamp.',
    retrieved_at: '2026-11-19',
    source_level: 'A_official_contemporary_blog_notice',
    retrieval_status: 'Directly opened the official AKB48 blog post and cross-checked its listing in the May 2007 archive; exact publication day is not visible in the opened post.',
    observed_via: 'The post schedules a women-only AKB48 Theater performance for June 3, 2007 at 13:00, calls it the theater’s first trial, says the application period closes May 27 at 24:00 and the winners will be announced May 28, and identifies Team K「脳内パラダイス」with 中西 participating as Chocolove only. It describes the event as an opportunity for people who do not often get to visit the theater, and links it to Chocolove from AKB48’s June 6 release「明日は明日の君が生まれる」. The post says applications open「本日20時」but its exact publication date is not shown; do not assign a calendar date to that phrase.',
    content_sensitivity: 'Public event notice and ticket application metadata; no private interaction or applicant identity inferred.',
    rights_status: 'Metadata and concise factual paraphrase only; no copyrighted performance content copied.',
    claims: ['AKB15-C2246'],
  },
  {
    id: 'AKB15-S2132',
    title: 'AKB48 Official Blog：女性限定公演申請超額、咖啡區螢幕及媒體拍攝預告',
    url: 'https://ameblo.jp/akihabara48/entry-10034985991.html',
    published_at: null,
    publication_date_status: 'Listed in the official May 2007 archive; the opened post body has no exact publication timestamp.',
    retrieved_at: '2026-11-19',
    source_level: 'A_official_contemporary_blog_notice',
    retrieval_status: 'Directly opened the official AKB48 blog post and cross-checked its listing in the May 2007 archive; exact publication day is not visible in the opened post.',
    observed_via: 'The notice says the June 3 women-only performance received more email reservations than the theater capacity; it states that women not selected could view the performance on a cafe-space monitor, and that media recording was planned during the performance. It does not give an application count, odds, camera/broadcast outlet, post-event broadcast record, or proof that the planned recording was later shown.',
    content_sensitivity: 'Public access notice and planned recording metadata only.',
    rights_status: 'Metadata and concise factual paraphrase only; no performance transcript, still, video or music copied.',
    claims: ['AKB15-C2247'],
  },
  {
    id: 'AKB15-S2133',
    title: 'AKB48 Official Blog：女性限定公演當日抽選、候補及咖啡區觀演規則',
    url: 'https://ameblo.jp/akihabara48/entry-10034948910.html',
    published_at: null,
    publication_date_status: 'Listed in the official May 2007 archive; the opened post body has no exact publication timestamp.',
    retrieved_at: '2026-11-19',
    source_level: 'A_official_contemporary_blog_access_notice',
    retrieval_status: 'Directly opened the official AKB48 blog access notice and cross-checked its listing in the May 2007 archive; exact publication day is not visible in the opened post.',
    observed_via: 'For the June 3 13:00 women-only performance, the notice instructs email-selected applicants to buy one ticket per winning email by 12:20. Other women could receive a cancellation-wait number; if a cancellation occurred, tickets would be sold from 12:30 in number order. Those holding a wait number but unable to buy a ticket could watch the performance on the cafe monitor. The notice limits eighth-floor access to women from 12:00 through 16:00 that day. It does not state the number of tickets, cancellation likelihood, ticket price, or detailed eligibility/identity policy.',
    content_sensitivity: 'Public event access and contingency information.',
    rights_status: 'Metadata and concise factual paraphrase only; no copyrighted performance content copied.',
    claims: ['AKB15-C2248'],
  },
];
sources.push(...newSources);

const newClaims = [
  {
    id: 'AKB15-C2246',
    claim: 'AKB48 Official Blog’s May 2007 archive lists a notice scheduling the first women-only AKB48 Theater performance for 2007-06-03 at 13:00. The notice says applications closed on May 27 at 24:00 and winners would be announced May 28; it describes the event as an opportunity for people who rarely could visit the theater, and pairs Team K「脳内パラダイス」with 中西 participating as Chocolove only. The notice links the performance to Chocolove from AKB48’s June 6 single「明日は明日の君が生まれる」. The post’s exact publication date is not visible, so its relative「本日20時」application-opening phrase is not converted into a calendar date. The planned show and roster wording do not establish any applicant’s location, successful entry, or individual stage attendance.',
    source_ids: ['AKB15-S2131'],
    event_date: '2007-06-03',
    known_since: null,
    valid_from: null,
    valid_to: null,
    date_precision: 'Official post names June 3 at 13:00 and application deadlines May 27 / winner notice May 28. Its exact publication timestamp is absent from the opened post; the May archive establishes only the archive month.',
    verification_status: 'Directly opened contemporaneous official notice; scheduled time, application deadline, intended format and announced stage information are source-attributed. Exact post date and individual access are unknown.',
    claim_type: 'AKB48_2007_FIRST_WOMEN_ONLY_THEATER_PERFORMANCE_APPLICATION_AND_ANNOUNCED_STAGE',
    module: 'THEATER_ACCESS_AND_FAN_ENTRY',
    sensitivity: 'normal',
    content_sensitivity: 'Public event application and schedule metadata; no attendee identity or private interaction inferred.',
    rights_status: 'Metadata and concise factual paraphrase only; no full blog text, performance transcript or copyrighted media copied.',
    content_review_status: 'Keep the application notice separate from the later official post-event report. Do not infer a remote applicant or actual eligibility criteria beyond the women-only event label; do not turn the planned recording into a broadcast claim.',
  },
  {
    id: 'AKB15-C2247',
    claim: 'A contemporaneous AKB48 Official Blog notice says email reservations for the 2007-06-03 women-only performance exceeded theater capacity. It offers a cafe-space monitor as an alternative for people not selected and says media recording was planned during the performance. It gives no reservation count, selection odds, specific media outlet, completed recording, later broadcast, or individual applicant outcome.',
    source_ids: ['AKB15-S2132'],
    event_date: '2007-06-03',
    known_since: null,
    valid_from: null,
    valid_to: null,
    date_precision: 'The notice refers to the planned June 3 performance but has no exact publication timestamp in the opened body; it appears in the May 2007 official archive.',
    verification_status: 'Directly opened official pre-event notice. The capacity comparison and alternatives are attributed to the notice; no count or as-run media record is supplied.',
    claim_type: 'AKB48_2007_WOMEN_ONLY_SHOW_OVER_CAPACITY_MONITOR_AND_PLANNED_MEDIA_RECORDING',
    module: 'THEATER_ACCESS_AND_FAN_ENTRY',
    sensitivity: 'normal',
    content_sensitivity: 'Public capacity notice and planned recording metadata only.',
    rights_status: 'Metadata and concise factual paraphrase only; no performance transcript, video, still or music copied.',
    content_review_status: 'Do not estimate selection odds from the qualitative phrase「定員を大きく上回る」. Planned media recording is not proof of a later broadcast or archive.',
  },
  {
    id: 'AKB15-C2248',
    claim: 'The official access notice for the 2007-06-03 13:00 women-only performance requires email-selected applicants to buy one ticket per winning email by 12:20. Other women could obtain a cancellation-wait number; if a cancellation occurred, ticket sales would begin at 12:30 in number order. Those unable to obtain a ticket could view the performance on a cafe monitor. Eighth-floor access was limited to women from 12:00 to 16:00 that day. The notice supplies no ticket price, cancellation probability, seat count, or detailed eligibility/identity policy.',
    source_ids: ['AKB15-S2133'],
    event_date: '2007-06-03',
    known_since: null,
    valid_from: null,
    valid_to: null,
    date_precision: 'Times are the event-day windows in an official notice; the notice’s own publication timestamp is not visible in its opened body.',
    verification_status: 'Directly opened official event-day access notice; ticket deadline, standby order and cafe-monitor alternative are explicitly described. Lottery outcomes remain unknown.',
    claim_type: 'AKB48_2007_WOMEN_ONLY_SHOW_EVENT_DAY_TICKET_AND_STANDBY_RULES',
    module: 'THEATER_ACCESS_AND_FAN_ENTRY',
    sensitivity: 'normal',
    content_sensitivity: 'Public venue-access metadata; no individual ticket result or entry inferred.',
    rights_status: 'Metadata and concise factual paraphrase only; no full source text or copyrighted performance content copied.',
    content_review_status: 'Preserve separate outcomes: email selection, standby possibility, cafe-monitor viewing and no visit. Never present a standby number as a guaranteed ticket. Detailed eligibility rules, price and capacity remain unknown.',
  },
];
claims.push(...newClaims);

event.source_ids = [...new Set([...event.source_ids, ...newSources.map((row) => row.id)])];
event.claim_ids = [...new Set([...event.claim_ids, ...newClaims.map((row) => row.id)])];
event.verification_status = 'The existing dated official post-event report and official chronology confirm the June 3 performance occurred. Three additional directly opened official pre-event notices document the announced application window, Team K/Chocolove format, capacity overflow, monitor alternative, planned recording and event-day ticket/waitlist logistics. Exact publication dates for the three notices, applicant count, full cast, ticket price, lottery odds and completed media broadcast remain unknown.';
event.actual_attendance = 'The June 3 performance is confirmed by the June 4 official retrospective. No individual player attendance, number of successful entries, named full stage roster, or attendance at the cafe monitor is inferred.';
event.event_access = {
  scheduled_performance: '2007-06-03 13:00 JST; Team K「脳内パラダイス」announced, with 中西 appearing as Chocolove only.',
  application: {
    method: 'email application, according to the official notice',
    deadline: '2007-05-27 24:00 JST',
    result_notice: '2007-05-28; exact hour not stated',
    opening: 'The post says「本日20時」but its exact publication day is not visible; calendar opening date unknown.',
    stated_audience: 'The notice mentions people who do not often get to visit the theater; no applicant location or count is given.',
  },
  capacity_and_recording: {
    reservations: 'Official notice says applications greatly exceeded theater capacity; no count or odds supplied.',
    cafe_monitor: 'Offered as an alternative for people not selected; later access notice also offers it to wait-number holders unable to buy a ticket.',
    media_recording: 'Planned during the performance; outlet, completion, broadcast and archive are unknown.',
  },
  event_day: {
    selected_ticket_deadline: '12:20 JST; one ticket per winning email',
    cancellation_wait: 'Other women could receive a wait number; if cancellations occurred, ticket sales were scheduled from 12:30 in number order.',
    eighth_floor_access: 'Women only from 12:00 to 16:00 JST on this date, per the official notice.',
  },
  unknown: ['ticket price', 'seat count', 'lottery odds', 'cancellation rate', 'detailed gender/identity eligibility policy', 'individual applications, wins, visits, and viewing outcomes'],
};
event.playability = 'research_only; future play can branch among noticing the announcement, applying if the player meets the period-specific event conditions, being selected or not, considering a cancellation-wait number, watching via the cafe monitor, choosing not to travel, or learning about the performance later. The application outcome is random only if separately configured as GAME_ASSUMPTION; no odds or price are known. No individual real-member dialogue, audience biography, successful entry or media broadcast is invented, and nothing is connected to runtime.';
event.narrative_design_candidate = {
  implementation_status: 'not_implemented_research_only',
  content_type: 'historical group event with composite player-life branches',
  source_backed_trigger: 'An official May 2007 archive lists the advance notices; the exact announcement timestamps and a player’s exposure are unknown. A future game must not force this event on every eligible fan.',
  condition_candidates: ['player happens to learn of the notice before 2007-05-27 24:00', 'player is eligible under a period-specific women-only event rule; detailed identity policy remains unknown', 'player can submit an email and, if selected, reach the theater before 12:20 on 2007-06-03', 'player can use a cancellation-wait route or accepts a cafe-monitor view instead of auditorium entry'],
  player_choices: ['apply and plan a Tokyo visit', 'skip because travel, money, school, work or family timing does not fit', 'if not selected, try the cancellation-wait option without assuming success', 'watch on the cafe monitor if available', 'leave without entry or learn about the event afterward', 'continue following the June 6 Chocolove release through another available route'],
  consequence_boundaries: ['No numerical ticket cost, odds, winning capacity, cancellation rate or transportation cost is established.', 'The event notice says recording was planned, but no broadcast or archive is verified.', 'No named full cast, individual player history or member-to-player reaction is supported.', 'Fan-interest changes are optional GAME_ASSUMPTION values, not historical statistics.'],
};
event.scope_note = 'Group-level event only: no complete performance roster and no named attendee list are provided by the notices. Keep application, selection, cancellation standby, cafe-monitor viewing and actual theater entry as distinct states. The official June 4 recap supports that the event occurred but its newcomer-heavy survey summary remains separately attributed and has no denominator; see H226 / AKB15-C1216. Media recording was planned, not confirmed as broadcast. No member-year topic or date-presence is added.';

const matrixRow = {
  id: 'H543',
  subject: '初の女性限定劇場公演：電郵抽選、候補票與咖啡區監看',
  year_range: '2007-05 notice/application window; 2007-06-03 13:00 performance; 2007-06-04 official retrospective',
  claim_ids: newClaims.map((row) => row.id),
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '三份直接開啟的官方同期公告補上報名期限、Team K／Chocolove節目安排、申請超額、咖啡區螢幕、預定媒體拍攝及當日候補規則；原有官方事後回顧確認演出舉行。公告精確刊登日、申請數、票價、抽選機率、完整出演名單、媒體實播與個人入場均unknown。',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '同一筆2007-06-03女性限定公演記錄保留申請、抽選結果、候補整理券、咖啡區螢幕及入場為不同狀態。公告給出5月27日24:00截止、5月28日通知；「本日20時」的起始日因原文無發佈日而保持unknown。中選者須12:20前購票；其他女性可領候補號，若有取消則12:30起按號售票；未能購票者可用咖啡區螢幕；12:00–16:00八樓女性限定。媒體拍攝僅為預告。0新增成員列／身份／人年／date-presence；research-only，runtime／save／replay／凍結v0.11不變。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2131',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2132',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2133',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2246',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2247',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2248',
    'data/research/2026-10-25-akb-milestones/events.json#akb-women-only-theater-performance-2007-06-03',
    reportPath,
  ],
  note: '玩家分支可表達「申請後沒中，但仍有候補或咖啡區螢幕選項」，亦保留不申請、住得遠／時間不合而放棄、稍後從單曲宣傳得知；不設票價、勝算或必然入坑。僅研究提案，沒有runtime或實玩驗證。',
};
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const report = `# H543｜初の女性限定劇場公演：申請抽選、候補與咖啡區螢幕

研究日期：2026-11-19｜狀態：research-only；沒有接入runtime、存檔或replay。

## 史實時間線與來源界線

AKB48 Official Blog 在2007年5月官方月別索引中列出三篇相關公告。第一篇公告把公演安排在2007年6月3日13:00，稱為劇場首次女性限定嘗試；報名截止寫作5月27日24:00，當選通知為5月28日。頁面說「本日20時」開始受理，但已開啟文章本身沒有發文日期，因此不把「本日」自行換算成一個日曆日期。這場公演與6月6日發售的Chocolove from AKB48單曲「明日は明日の君が生まれる」相連；公告寫明Team K「脳内パラダイス」及中西里菜以Chocolove身分參加，而不是該Team K公演名單。

另一份官方公告稱申請郵件數「大幅超過劇場定員」，不提供實際數目或抽選勝算。未獲選者可到咖啡區看螢幕，並預告公演中會有媒體拍攝；來源沒有指出媒體、拍攝是否完成或後來是否播出。

當日入場通知分開列明：郵件當選者須在12:20前購票；其他女性可領取取消候補整理券，如有取消則自12:30起按號碼順序售票；持候補券但未能購票者仍可在咖啡區看螢幕。官方另規定當日12:00至16:00只有女性可進入八樓。三份公告的正文均沒有刊登時間；官方6月4日回顧及Chronicle已另行確認6月3日公演確實舉行。

## 可轉成玩家經歷的路徑

這組史料讓「想入劇場」不再只有中選／落選二分：玩家可能在截止前看見消息並申請；也可能因學校、輪班、家庭安排、路程或預算而不申請；未獲抽選後，仍需決定是否到場領候補號，最後可能進場、改在咖啡區看螢幕，或甚麼都看不到便離開。亦可以不去，而在之後從6月6日單曲或媒體消息認識Chocolove。以上身份與選擇屬虛構玩家的可選處境，並非任何已知申請者的個人故事。

若日後實作，抽選結果可以是GAME_ASSUMPTION，但官方資料未提供定員、申請量、票價或取消率，故不可把抽中機率或費用寫成歷史統計。女性限定的詳細身份審查規則亦未在公告中列明；不可自行創造當時的驗證程序。報名成功、中選、領候補券、購票入場、咖啡螢幕觀看及媒體播出應保持為不同狀態，並允許跳過或晚些再接觸。

## 未知與防止過度推論

- 精確公告日期／「本日20時」對應日期：unknown。
- 申請數、抽選名額、當選率、候補取消量、票價及玩家出席：unknown。
- 完整出演名單及個人當日出席名單：未由本批公告核實；不新增成員候選、人年題材或date-presence。
- 媒體拍攝只有預告，實際拍攝、播出、收視地區及可否回看：unknown。
- 既有6月4日官方回顧所述「初次觀劇」問卷印象仍是官方文章轉述，分母及精確數字unknown，不代表全部女性觀眾。

## 入庫與驗收

新增3個官方公告來源／3項主張，擴充既有公演事件，不新增群體事件、成員候選、身份、人年、題材或date-presence；新增1列驗收矩陣gap。累計2129 sources／2240 claims／1592群體事件資料列／5561 member candidates；421身份／1304已知人年（完整分母unknown）；矩陣528列／527 checks／510 gap／16 partial／2 reference-only／0 full／0 runtime verified。驗收待跑。

## 來源

- [AKB48 Official Blog：6月3日女性限定公演について](https://ameblo.jp/akihabara48/entry-10034474783.html)（官方同期報名公告：截止日、當選通知、Team K與Chocolove安排；正文無精確刊登日。）
- [AKB48 Official Blog：6月3日13:00よりの女性限定公演について](https://ameblo.jp/akihabara48/entry-10034985991.html)（官方同期容量與媒體拍攝預告；未證明實際播出。）
- [AKB48 Official Blog：6月3日の女性限定公演について](https://ameblo.jp/akihabara48/entry-10034948910.html)（官方同期當日購票截止、候補及咖啡區螢幕安排。）
- [AKB48 Official Blog：女性限定公演與Chocolove劇場初披露](https://ameblo.jp/akihabara48/entry-10035649869.html)（既有來源AKB15-S25；6月4日官方回顧前一天公演已舉行，另記活動後觀眾與Chocolove的high-touch；不列完整出演名單。）
- [AKB48公式Chronicle](https://www.akb48.co.jp/about/chronicle/)（既有來源AKB15-S01；官方回顧時間線列2007-06-03首次女性限定公演。）
`;
write(reportPath, report);

Object.assign(summary, {
  latest_research_batch: 'H543',
  latest_research_batch_note: 'H543 adds source-backed access branches to the existing 2007-06-03 first women-only theater performance: email application, selection, cancellation wait, cafe monitor, and planned media recording. Three official notices have no visible exact publication timestamps. No member, attendance, price, odds, or broadcast facts are inferred; research-only.',
  sources: 2129,
  claims: 2240,
  group_event_research_rows: 1592,
  member_event_candidates: 5561,
  history_matrix_rows: 528,
  history_matrix_checks: 527,
  history_matrix_gaps: 510,
  history_matrix_gap: 510,
  h543_sources_added: 3,
  h543_sources_reused: 2,
  h543_claims_added: 3,
  h543_group_events_added: 0,
  h543_group_events_updated: 1,
  h543_member_event_candidates_added: 0,
  h543_shared_member_topic_rows_added: 0,
  h543_new_member_years_added: 0,
  h543_date_evidence_facts_added: 0,
  h543_identity_records_added: 0,
  h543_matrix_rows_added: 1,
  h543_runtime_changed: false,
  h543_validated: false,
  h543_validation_passed: 0,
  h543_validation_failed: 0,
  h543_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2129,
  latest_batch_claim_count: 2240,
  latest_batch_group_event_count: 1592,
  latest_batch_member_event_candidate_count: 5561,
  latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 3,
  latest_batch_sources_reused: 2,
  latest_batch_claims_added: 3,
  latest_batch_group_events_added: 0,
  latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0,
  latest_batch_date_evidence_facts_added: 0,
  latest_batch_runtime_changed: false,
  latest_batch_save_changed: false,
  latest_batch_replay_changed: false,
  latest_batch_runtime_verified: false,
  latest_batch_counts: {
    sources: 3, sources_reused: 2, claims: 3, group_events_added: 0, group_events_updated: 1,
    member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0,
    member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0,
    identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0,
    matrix_rows_added: 1, annual_topic_counts_added: 0,
  },
});

putJson(paths.sources, sources);
putJson(paths.claims, claims);
putJson(paths.events, events);
putJson(paths.matrix, matrix);
putJson(paths.summary, summary);

console.log(JSON.stringify({ batch: 'H543', backup, added: { sources: 3, claims: 3, groupEvents: 0, matrixRows: 1 }, updated: { groupEvents: 1 }, reusedSources: 2, memberCandidates: 0, memberYears: 0, dateFacts: 0, runtimeChanged: false }));
