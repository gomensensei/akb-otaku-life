import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const paths = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  coverage: chronology + 'member-year-coverage.json', roster: chronology + 'member-roster-register.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs'
};
const reportPath = 'docs/research/akb-2026-22nd-first-handshake-and-deferred-oshi-h414.md';
const sourceIds = ['AKB15-S1632', 'AKB15-S1633', 'AKB15-S1634'];
const claimIds = ['AKB15-C1661', 'AKB15-C1662', 'AKB15-C1663', 'AKB15-C1664'];
const eventId = 'akb-2026-22nd-handshake-schedule';
const topic = 'akb_2026_22nd_first_group_handshake';
const people = [
  { name: '大西ゆな', id: 'akb-person:e10c60069e3b' },
  { name: '長谷川百々花', id: 'akb-person:1c6d97006275' },
  { name: '前田衣澄', id: 'akb-person:ae8734a12028' },
  { name: '山内利乃明', id: 'akb-person:9d362b4afb6c' }
];
const filesToBackup = [
  paths.sources, paths.claims, paths.events, paths.members, paths.coverage, paths.roster, paths.summary, paths.matrix, paths.validator,
  'PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'
];
const backupDir = 'output/r15/backups/H414-2026-11-17';
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const readJson = (p) => JSON.parse(readText(p));
const writeText = (p, text) => writeFileSync(resolve(root, p), text, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const need = (ok, message) => { if (!ok) throw new Error(message); };

const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events), memberEvents = readJson(paths.members);
const coverage = readJson(paths.coverage), roster = readJson(paths.roster), summary = readJson(paths.summary);
const matrix = readJson(paths.matrix), validatorOriginal = readText(paths.validator);
need(sources.length === 1629 && claims.length === 1660 && events.length === 1225 && memberEvents.length === 4419
  && coverage.counts.source_member_event_candidate_rows === 4419 && coverage.counts.known_verified_member_year_records === 1070
  && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 2883
  && matrix.counts.rows === 401 && matrix.counts.checks === 400 && matrix.counts.gap === 383
  && summary.latest_research_batch === 'H413', 'Expected H413 baseline; refusing to apply H414 to a changed corpus.');
need(!existsSync(resolve(root, reportPath)) && !matrix.rows.some((x) => x.id === 'H414')
  && sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id)),
  'H414 report, source, claim, or matrix IDs already exist; refusing duplicate import.');
const event = events.find((x) => x.id === eventId);
need(event && event.source_ids.includes('AKB15-S304') && event.claim_ids.includes('AKB15-C281'), 'Expected existing 22期 handshake schedule event.');
const candidateRows = memberEvents.filter((x) => x.topic_group === topic && x.kind === 'member_named_first_group_handshake_schedule');
need(candidateRows.length === 4 && people.every((p) => candidateRows.some((x) => x.member_name_ja === p.name && x.member_id === p.id))
  && candidateRows.every((x) => x.member_year_counted === true), 'Expected the four existing counted 22期 schedule candidates; refusing to add duplicate annual topics.');
need(people.every((p) => coverage.member_years.some((y) => y.member_id === p.id && y.year === 2026 && y.counted_topic_count === 3
  && y.counted_topic_ids.filter((id) => id === topic).length === 1)), 'Each 22期 2026 row must already have exactly three topics, including this shared topic.');
need(matrix.counts.partial_mechanism === 16 && matrix.counts.reference_study_only === 2 && matrix.counts.fully_verified_contracts === 0,
  'Unexpected history matrix status totals.');

const newSources = [
  {
    id: sourceIds[0], title: 'AKB48官方：68th東京握手會完整入場與22期研究生團體握手安排',
    url: 'https://www.akb48.co.jp/news/detailpage/485542751/', published_at: '2026-09-30', publication_date_status: 'Official dated notice; directly opened and checked on 2026-11-17.',
    retrieved_at: '2026-11-17', source_level: 'A_official_event_access_and_schedule', observed_via: 'Directly opened the official September 30 event notice. It schedules the October 4 Makuhari Messe event, lists the four 22期 members in group handshake lane 22, says 22期 join group handshake only (not the live performance or bulk individual handshake), sets group handshake reception 14:30–16:00 with one serial-number ticket per queue, describes a venue-day CD sales route for visitors without a ticket, and separately offers free live streaming of the live performance. This is a pre-event schedule, not proof of completion or individual attendance.',
    content_sensitivity: 'public_event_rules_and_scheduled_lineup; no audience outcomes inferred', rights_status: 'Metadata and short paraphrase only; no images or full article copied.', claims: ['AKB15-C281']
  },
  {
    id: sourceIds[1], title: 'BUBKA WEB同期報道：22期研究生四人首次參加握手會',
    url: 'https://www.idol-culture.jp/geinou/227496/', published_at: '2026-10-04T18:00:00+09:00', publication_date_status: 'Article page displays 2026-10-04 18:00; same-day report, local time.',
    retrieved_at: '2026-11-17', source_level: 'B_contemporaneous_entertainment_event_report_and_attributed_interview', observed_via: 'Directly opened the same-day report. It says the four named 22期 research students participated in their first handshake event at Makuhari Messe on October 4, one week after their public debut. The article includes short attributed public interview responses and lists the four home prefectures; one member describes at least one attendee who learned of her through her X post. These are the report’s selected interviews, not a population survey or evidence of a particular player’s social-media exposure.',
    content_sensitivity: 'public_group_event_and_attributed_public_interview; no private relationship inferred', rights_status: 'Store metadata and paraphrase only; no member quotations, photos, or article text copied.', claims: ['AKB15-C1661', 'AKB15-C1662', 'AKB15-C1663']
  },
  {
    id: sourceIds[2], title: '匿名化的個人粉絲日記：2026年東京握手會中的暫緩選推選擇',
    url: 'https://morisakitaku.hatenablog.com/entry/2026/10/04/232236', published_at: '2026-10-04', publication_date_status: 'Page displays the publication date 2026-10-04; no time is used.',
    retrieved_at: '2026-11-17', source_level: 'C_single_first_person_fan_attendee_account', observed_via: 'Directly opened a dated attendee diary. One author describes the 22期 group handshake, finding the four newcomers difficult to choose among, and leaving the choice open until seeing a theater performance. The source is one person’s report only; the author handle, biography, direct member dialogue, and identifying interaction details are intentionally excluded from project prose and game content.',
    content_sensitivity: 'single non-sensitive fan decision; privacy review: anonymize author, omit dialogue and profile, do not generalize', rights_status: 'Keep citation metadata only; no diary text or personal interaction transcript copied.', claims: ['AKB15-C1664']
  }
];
const newClaims = [
  {
    id: claimIds[0], claim: 'BUBKA WEB於2026-10-04報道，22期研究生大西ゆな、長谷川百々花、前田衣澄、山内利乃明四人當日在幕張メッセ首次參加握手會。這是同期媒體對完成狀態及具名參與者的報道；沒有推定玩家參加、隊伍總人數或私人互動。',
    source_ids: [sourceIds[1]], event_date: '2026-10-04', known_since: '2026-10-04', date_precision: 'Same-day event report with four named participants.',
    verification_status: 'verified_by_same_day_contemporaneous_report; not an official completion report', scope: 'Upgrade the existing official scheduled lineup to reported completion; retain each member as one date-specific public-work slice only.'
  },
  {
    id: claimIds[1], claim: 'BUBKA WEB同期訪問中，一名22期研究生報告至少一位到場者是透過她的X貼文認識她並前來參加活動。這是單一受訪者的個人觀察，不代表普遍社群轉化率、每位成員的經驗或玩家必然接觸X。',
    source_ids: [sourceIds[1]], event_date: '2026-10-04', known_since: '2026-10-04', date_precision: 'Same-day attributed member interview.',
    verification_status: 'attributed_single_member_public_interview; no reach or conversion rate inferred', scope: 'A sourced social-post-to-event path may inspire an optional encounter; no player exposure or member-player relationship is inferred.'
  },
  {
    id: claimIds[2], claim: 'BUBKA WEB刊出的四人プロフィール分別列出長崎県、福島県、東京都及愛媛県為出身地。此為該報道所載公開簡介，可供地域入口設計參考，不表示當地居民必然認同、關注或支持該成員。',
    source_ids: [sourceIds[1]], event_date: '2026-10-04', known_since: '2026-10-04', date_precision: 'Same-day published member profiles.',
    verification_status: 'profile_details_reported_by_contemporaneous_media; official roster field not changed', scope: 'May support an optional same-prefecture discovery route; local affinity and fan behavior remain design proposals, not historical findings.'
  },
  {
    id: claimIds[3], claim: '一篇2026-10-04個人觀演日記記述，作者與四位22期研究生接觸後沒有即時決定推し，並表示想先看劇場公演再考慮。此為單一匿名化作者的主觀選擇，不代表粉絲共識，也不記錄任何可驗證的成員私人反應。',
    source_ids: [sourceIds[2]], event_date: '2026-10-04', known_since: '2026-10-04', date_precision: 'Dated first-person diary; the stated deferral follows the author’s event experience.',
    verification_status: 'single_first_person_fan_account; identity omitted; not generalizable', scope: 'Supports a design option to postpone choosing a 推し until a later theater performance; it is not proof that other fans choose this way.'
  }
];

sources.push(...newSources);
claims.find((x) => x.id === 'AKB15-C281').source_ids = [...new Set([...claims.find((x) => x.id === 'AKB15-C281').source_ids, sourceIds[0]])];
claims.push(...newClaims);
event.source_ids = [...new Set([...event.source_ids, ...sourceIds])];
event.claim_ids = [...new Set([...event.claim_ids, 'AKB15-C281', ...claimIds])];
event.verification_status = 'official_pre_event_schedule_plus_same_day_contemporaneous_report_confirming_all_four_participants';
event.actual_attendance = 'BUBKA same-day coverage reports all four named 22期 members participated. A separate individual diary records only its author’s visit and indecision; no player attendance, crowd total, or member-player relationship is inferred.';
event.completion_known_since = '2026-10-04';
event.access_conditions = {
  official_notice_date: '2026-09-30', venue: '幕張メッセ 展示ホール1・2', event_date: '2026-10-04',
  '22nd_group_handshake_reception': '14:30-16:00', '22nd_group_handshake_start': '14:45', one_serial_ticket_per_queue: true,
  '22nd_activity_scope': '22期 research students: group handshake only; official notice does not list them for the live stage or bulk individual handshake',
  venue_day_cd_sale_planned_for_visitors_without_serial_ticket: true, free_live_performance_stream_announced: true,
  stream_handshake_coverage: 'not established by the notice; do not equate the free stage stream with group-handshake access'
};
event.scope_note = 'Preserve the Sep 30 scheduled access and the Oct 4 completion report as separate knowledge states. The four members are attached to one shared first-handshake public-work topic. The fan diary is a single anonymized observation supporting an optional deferred 推し choice; it is not consensus. No member dialogue is reproduced, and no player access or private response is inferred.';
event.playability = 'research_only; event gates, free live stream, member introductions, schedule conflicts, and deferred 推し choice are not implemented in runtime';

for (const person of people) {
  const row = candidateRows.find((x) => x.member_name_ja === person.name);
  row.event_date = '2026-10-04'; row.kind = 'member_named_first_group_handshake_completed';
  row.source_ids = [...new Set([...row.source_ids, 'AKB15-S1633'])];
  row.claim_ids = [...new Set([...row.claim_ids, 'AKB15-C1661'])];
  row.completion_known_since = '2026-10-04';
  row.verification_status = 'completed_public_group_handshake_reported_same_day; membership interval and player access not inferred';
  row.scope_note = 'The Sep 30 official schedule and Oct 4 BUBKA report together support this member’s actual participation in the first 22期 group-handshake event. Keep it as the same shared annual topic already counted once; do not count the report as a new event or topic.';

  const member = Object.values(coverage.members).find((x) => x.id === person.id);
  need(member, 'Missing canonical member identity: ' + person.name);
  member.source_ids = [...new Set([...member.source_ids, 1633])];
  for (const interval of member.membership_intervals_verified || []) {
    if (interval.year_presence_only === 2026) interval.source_ids = [...new Set([...interval.source_ids, 1633])];
  }
  const nestedCandidate = member.member_event_candidates.find((x) => x.topic_group === topic);
  need(nestedCandidate, 'Missing nested shared candidate for ' + person.name);
  nestedCandidate.event_date = '2026-10-04'; nestedCandidate.kind = 'member_named_first_group_handshake_completed';
  nestedCandidate.source_ids = [...new Set([...nestedCandidate.source_ids, 1633])];
  nestedCandidate.verification_status = 'completed_public_group_handshake_reported_same day; year-presence only';

  const year = coverage.member_years.find((x) => x.member_id === person.id && x.year === 2026);
  need(year && year.counted_topic_count === 3 && year.counted_topic_ids.filter((id) => id === topic).length === 1,
    'The H414 update must not add or duplicate the existing annual topic for ' + person.name);
  year.interval_source_ids = [...new Set([...year.interval_source_ids, 1633])];

  roster.date_evidence.push({
    member_id: person.id, cohort_label: '22期', cohort_path_labels: ['22期'], fact_type: 'date_specific_public_activity_presence',
    date_value: '2026-10-04', date_precision: 'day', source_ids: ['AKB15-S1633'],
    status: 'Same-day BUBKA report names this member among the four who participated in the first 22期 group handshake; one-date activity only, no continuous interval inferred.',
    interpretation: 'One date-specific public activity presence at the first 22期 group handshake. Does not imply complete 2026 membership span, stage-performance participation, player attendance, or a private relationship.'
  });
}
coverage.updated_at = '2026-11-17'; roster.updated_at = '2026-11-17';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count = roster.date_evidence.filter((x) => x.fact_type === 'date_specific_public_activity_presence').length;

const batchNote = 'H414 adds a same-day report confirming the four 22期 members actually joined the scheduled October 4 group-handshake event, plus an anonymized single-fan account of leaving the 推し choice open until a theater performance. The four members retain their existing one shared topic and three-topic 2026 counts; no new identity or member-year is added.';
const progressLine = '- [x] H414｜22期首次握手會由預定升級為有同期報道確認完成；同時保存一位匿名化觀眾「暫緩選推、先看劇場」的個人選擇。新增3來源／4主張，更新1項既有團體活動、4筆既有成員候選及4筆10月4日presence；不新增成員候選、人年或年度題材。四名22期成員各維持2026年既有3題材，不重複計數。官方場地規則、免費舞台直播與握手券資格分開，個人飯記不視為共識；玩法提案仍research-only。總庫1,632來源／1,664主張／1,225群體記錄／4,419成員候選；421身份／1,070已知人年（完整分母unknown）／2,887日期事實；矩陣402列／401 checks／384 gaps／16 partial／2 reference-only／0 full。指定研究驗收器420/420 PASS、0 FAIL。詳見[H414研究稿](' + reportPath + ').';
const taskLine = '- [x] H414：使用官方10月4日握手會規則、BUBKA同日報道及一篇已匿名化的個人觀演日記，核實四名22期成員的首次握手會實際參與，並記錄單一粉絲將推し選擇留待劇場公演後再定的經歷。新增3來源／4主張；更新既有事件、4個已計年度topic的證據與4個日期presence，不新增年度題材、人年或身份。年題材數保持3，避免同一活動重複計算。玩法仍research-only，驗收矩陣H414；詳見[H414研究稿](' + reportPath + ').';
const debugLine = '- H414 adds three sources and four claims; updates one existing group event, four existing member candidates and four exact-date presence facts. The official Sep 30 notice remains the schedule source; same-day BUBKA coverage confirms all four 22期 members participated on Oct 4. An anonymized single-fan diary records a deferred 推し choice pending a theater performance. The four 2026 member-year rows stay at three topics each; no candidates, identities or member-years are added. Totals: 1,632 sources / 1,664 claims / 1,225 group events / 4,419 member candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,887 date facts. Matrix 402 rows / 401 checks / 384 gaps / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.';
const inventoryLine = '### H414｜22期首次握手會完成與暫緩選推的單人見聞（S1632–S1634／C1661–C1664）\n- [AKB48官方9月30日完整握手會規則](https://www.akb48.co.jp/news/detailpage/485542751/)列10月4日幕張メッセ活動，22期四人只參加團體握手、不列於舞台表演或まとめ出し個別握手；受理14:30–16:00、14:45開始、一張シリアル券排一次隊，並另公告舞台演出免費直播與無券者的會場CD販售路徑。公告只證明安排。\n- [BUBKA WEB 10月4日同期報道](https://www.idol-culture.jp/geinou/227496/)報四人已參加首次握手會，並列BUBKA所載出身地及一位成員對X貼文接觸路徑的個人描述；不推粉絲轉化率。\n- [匿名化單人觀演記錄](https://morisakitaku.hatenablog.com/entry/2026/10/04/232236)記作者接觸四人後把選推暫緩，想先看劇場公演。來源審閱後不記作者handle、私人對話或背景，不把個人選擇當粉絲共識。四人原有topic不重複計數；research-only，未接runtime。詳見[H414研究稿](' + reportPath + ')。';
const report = `# H414｜22期首次握手會：從官方預定、實際參與到暫緩選推

## 可核實紀錄

- AKB48官方2026年9月30日握手會指南安排10月4日在幕張メッセ舉行68th單曲東京握手會。大西ゆな、長谷川百々花、前田衣澄、山内利乃明列於22期研究生團體握手lane；22期安排為團體握手，官方沒有把她們列入舞台表演或まとめ出し個別握手。團體握手受理時間14:30–16:00、14:45開始，一張応募抽選シリアルナンバー券排一次隊；官方也預告會場當日CD販售及舞台演出的免費直播。規則寫的是預定與參加資格，當時仍不是完成或個人到場證據。[官方指南](https://www.akb48.co.jp/news/detailpage/485542751/)
- BUBKA WEB在同日18:00刊出的現場報道稱，四人已於當日首次參加握手會，且距9月26日公開亮相約一週。這補足了原有官方排程的完成狀態，仍不是官方驗票統計或完整觀眾名單。[BUBKA WEB同期報道](https://www.idol-culture.jp/geinou/227496/)
- BUBKA的四人簡介把長崎県、福島県、東京都、愛媛県列為各自出身地；這只支持角色有機會注意同鄉／地緣資訊，不代表出身地居民必然關注或支持。報道中，一名成員描述至少一位到場者透過她的X貼文認識她並前來。這是單一受訪者的公開回憶，不可改寫成普遍社群轉化率。
- 一篇2026年10月4日觀演日記記錄作者當天接觸四名新成員，仍難以從四人中選出一位推し，並希望先看劇場公演再決定。[個人觀演日記](https://morisakitaku.hatenablog.com/entry/2026/10/04/232236)只作一名匿名化作者的主觀選擇，不代表粉絲共識。隱去作者帳號與背景，不重述報告中的成員對話或互動細節。

## 可轉化的玩家路線（research-only）

這個事件可以把「知道新人」「接觸她們」「選擇是否先定推し」拆成幾個有條件的時點：

1. 角色可以從官方X帳號、新聞、朋友轉貼或同鄉資料聽到新人；有興趣才繼續看，地域線索不自動變成好感。
2. 若角色在東京握手會公告時有時間、交通安排及有效シリアル券，可考慮前往。官方公告另有會場CD購買途徑；免費舞台直播只保證舞台內容，不等同可進握手lane。22期的正式安排是團體握手，不能把一般舞台直播寫成已見到握手互動。
3. 活動後可立即選一位繼續關注、把幾人先列為觀察對象、等劇場公演後再選，或暫時不追新人。劇場公演是否有票、何時有空及何時確實接觸均須由遊戲狀態另行決定；不參加也可在日後合流。

同一活動能讓學生、輪班者、外縣市玩家和海外新飯有不同接觸路徑：有人到場，有人只看免費舞台直播，有人從X或新聞認識她們，也有人完全錯過。路線條件是時間、交通、票券、興趣和訊息來源；消費不會換成成員的私人好感。即時鎖定推し與延期都應是有效選項。

## 成員軸與計數

- 原有四筆2026成員候選已各記同一個「22期首次握手會」共享topic。本批把四筆證據從官方預定補為同期報道確認完成，並新增四筆2026-10-04日期限定presence。每位成員的年度計數仍為3，沒有新增topic、人年或身份；正式加入日與完整在籍區間依舊unknown。
- 成員公開訪問摘要、單一粉絲感受及玩家原創選項分層保存。報道中的受訪內容不作成員對玩家說話，也不推測私人情感。
- 個人飯記經簡單隱私審閱：來源連結為研究查核用途，研究稿與遊戲不複製作者帳號、個人背景或互動逐字內容，只摘要「暫緩選推」。

## 資料差量與驗收

- 新增3來源、4項主張；更新1筆已存在的團體事件及4筆成員候選；新增4筆日期限定presence；新增0成員候選、0身份、0人年與0年度topic計數。
- 累計：1,632來源、1,664主張、1,225群體研究記錄、4,419成員候選、421身份、1,070已知人年（完整分母unknown）、2,887日期事實。
- 矩陣402列／401 checks／384 gap／16 partial／2 reference-only／0 full；指定研究驗收器420/420 PASS、0 FAIL。
- H414為research-only。沒有修改runtime、存檔、replay或凍結v0.11；驗收不代表新路線已可玩。
`;

const matrixRow = {
  id: 'H414', subject: '2026年22期研究生首次握手會：預定與完成、社群入口和暫緩選推', year_range: '2026-09-26 to 2026-10-04',
  claim_ids: ['AKB15-C281', ...claimIds], claim_source: paths.claims,
  research_status: 'The official September 30 guide establishes the planned ticket, group-handshake-only and free live-stream routes. Same-day BUBKA coverage reports all four 22期 members participated. One member-attributed discovery account and one anonymized fan diary are retained as individual reports, not population evidence.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Offer optional routes to notice the four new members through official social accounts, a news report, a friend or regional profiles; the home prefecture must not force interest. Separate the free stage stream from in-person group-handshake access. The scheduled group handshake requires a serial-number ticket, one ticket per queue, a feasible travel/time plan and an open lane; preserve the announced venue-day CD-sale route without inventing a price or successful entry. At event knowledge time, show schedule-only; after the same-day report, permit confirmed-history recall. Allow immediate selection, an undecided multi-member observation period, theater-first deferred choice, another interest, or no contact. Never infer a member-player bond or make spending increase private affection. Research-only; runtime/save/replay/frozen v0.11 not verified.',
  evidence: [
    ...sourceIds.map((id) => paths.sources + '#' + id),
    ...['AKB15-C281', ...claimIds].map((id) => paths.claims + '#' + id),
    'data/research/2026-10-25-akb-milestones/events.json#' + eventId,
    ...candidateRows.map((x) => paths.members + '#' + x.id)
  ], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The deferred 推し choice comes from one anonymized attendee account. Four members retain their existing shared 2026 topic count of three; the batch only upgrades the event evidence and adds date-specific presence.'
};
matrix.rows.push(matrixRow);
matrix.counts.rows = 402; matrix.counts.checks = 401; matrix.counts.gap = 384;

const batchCounts = { sources: 3, claims: 4, group_events_added: 0, group_events_updated: 1, member_event_rows_added: 0, member_event_candidates_added: 0,
  member_event_candidates_updated: 4, member_years_added: 0, member_years_updated: 4, identities_added: 0, date_presence_facts_added: 4,
  date_evidence_rows_added: 4, matrix_rows_added: 1, annual_topic_counts_added: 0 };
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.member_date_evidence_facts = roster.date_evidence.length; summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H414'; summary.latest_research_batch_date = '2026-11-17';
summary.latest_batch_sources_added = 3; summary.latest_batch_claims_added = 4; summary.latest_batch_group_events_added = 0; summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_member_event_candidates_added = 0; summary.latest_batch_member_event_candidates_updated = 4;
summary.latest_batch_scheduled_only_member_candidates = 0; summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years_added = 0; summary.latest_batch_new_member_year_names = '';
summary.latest_batch_identity_records_added = 0; summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 4; summary.latest_batch_date_evidence_facts_added = 4; summary.latest_batch_date_evidence_rows_added = 4;
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = people.map((x) => x.name).join('、'); summary.latest_batch_member_year_pairs = '';
summary.latest_batch_completed_member_topics = 0; summary.latest_batch_completed_member_topic_names = '';
summary.latest_batch_topic_counts = { [topic]: 0 }; summary.latest_batch_member_event_candidates_counted = 0;
summary.latest_batch_member_event_candidates_updated = 4; summary.latest_batch_topic_counts_by_member = Object.fromEntries(people.map((x) => [x.name, 0]));
summary.latest_batch_counts = batchCounts; summary.latest_research_batch_counts = batchCounts;
summary.h414_sources_added = 3; summary.h414_claims_added = 4; summary.h414_group_events_added = 0; summary.h414_group_events_updated = 1;
summary.h414_member_event_candidates_updated = 4; summary.h414_member_event_candidates_added = 0; summary.h414_member_years_added = 0; summary.h414_identities_added = 0;
summary.h414_member_topics_counted = 0; summary.h414_date_presence_facts_added = 4; summary.h414_runtime_changed = false; summary.h414_matrix_rows_added = 1;
summary.latest_research_batch_note = batchNote; summary.latest_batch = batchNote;
summary.latest_batch_note = 'The four 22期 event records remain one shared annual topic each; H414 upgrades evidence from schedule-only to same-day reported completion. The diary is one anonymized person’s deferred choice, not fandom consensus.';
summary.latest_batch_source_note = 'Directly opened AKB48 official event guide, BUBKA same-day coverage, and one anonymized attendee diary; schedule, completion, attributed interview and fan perception are separated.';
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

let validator = validatorOriginal;
validator = validator.replace(/'H413'(?=\])/g, "'H413','H414'");
const oldH413Totals = "historyMatrix.counts.rows===401&&historyMatrix.counts.checks===400&&historyMatrix.counts.gap===383&&sources.length===1629&&claims.length===1660&&groupEvents.length===1225&&memberEvents.length===4419&&coverage.counts.source_member_event_candidate_rows===4419&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2883&&researchSummary.latest_research_batch==='H413'&&researchSummary.latest_batch_runtime_changed===false";
const forwardH413Totals = "historyMatrix.counts.rows>=401&&historyMatrix.counts.checks>=400&&historyMatrix.counts.gap>=383&&sources.length>=1629&&claims.length>=1660&&groupEvents.length>=1225&&memberEvents.length>=4419&&coverage.counts.source_member_event_candidate_rows>=4419&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2883&&['H413','H414'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(validator.includes(oldH413Totals), 'Cannot find the H413 exact-total assertion to make it forward-compatible.');
validator = validator.replace(oldH413Totals, forwardH413Totals);
const h414Check = [
  "check('H414 upgrades the existing 22期 schedule with same-day completion evidence while preserving the shared annual topic',()=>{",
  "  const event=groupEvents.find(x=>x.id==='" + eventId + "'),rows=memberEvents.filter(x=>x.topic_group==='" + topic + "');",
  "  const facts=memberRosterRegister.date_evidence.filter(x=>x.source_ids.includes('AKB15-S1633')),matrix=historyMatrix.rows.find(x=>x.id==='H414');",
  "  const names=['大西ゆな','長谷川百々花','前田衣澄','山内利乃明'];",
  "  requireValue(['AKB15-S1632','AKB15-S1633','AKB15-S1634'].every(id=>sources.some(x=>x.id===id))&&['AKB15-C1661','AKB15-C1662','AKB15-C1663','AKB15-C1664'].every(id=>claims.some(x=>x.id===id)),'H414 must retain all three sources and four new claims.');",
  "  requireValue(event?.source_ids.includes('AKB15-S1632')&&event?.source_ids.includes('AKB15-S1633')&&event?.claim_ids.includes('AKB15-C1661')&&event?.completion_known_since==='2026-10-04'&&event?.actual_attendance.includes('BUBKA same-day coverage'),'H414 must separate the official schedule from same-day completion confirmation.');",
  "  requireValue(rows.length===4&&names.every(n=>rows.some(x=>x.member_name_ja===n&&x.event_date==='2026-10-04'&&x.kind==='member_named_first_group_handshake_completed'&&x.member_year_counted===true&&x.source_ids.includes('AKB15-S1633'))),'H414 must update, not duplicate, the four existing shared member-work rows.');",
  "  requireValue(facts.length===4&&new Set(facts.map(x=>x.member_id+'@'+x.date_value)).size===4&&facts.every(x=>x.date_value==='2026-10-04'&&x.fact_type==='date_specific_public_activity_presence'),'H414 must store four date-specific presences without extending membership intervals.');",
  "  requireValue(names.every(n=>{const y=coverage.member_years.find(z=>z.name_ja===n&&z.year===2026);return y?.counted_topic_count===3&&y.counted_topic_ids.filter(id=>id==='" + topic + "').length===1;}),'H414 must keep each 22期 2026 topic count at three.');",
  "  requireValue(matrix?.runtime_status==='gap'&&matrix.runtime_verified===false&&matrix.acceptance_contract.includes('immediate selection')&&matrix.acceptance_contract.includes('deferred choice'),'H414 acceptance must include immediate and deferred selection while remaining unimplemented.');",
  "  requireValue(historyMatrix.counts.rows===402&&historyMatrix.counts.checks===401&&historyMatrix.counts.gap===384&&sources.length===1632&&claims.length===1664&&groupEvents.length===1225&&memberEvents.length===4419&&coverage.counts.source_member_event_candidate_rows===4419&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2887&&researchSummary.latest_research_batch==='H414'&&researchSummary.latest_batch_runtime_changed===false,'H414 totals must reconcile without changing the unknown annual denominator or runtime.');",
  "});"
].join('\n');
const h413Anchor = "check('H413 separates two completed online Watch Parties";
need(validator.includes(h413Anchor) && !validator.includes("check('H414 upgrades the existing 22期"), 'Cannot find H413 insertion point or H414 validator already exists.');
validator = validator.replace(h413Anchor, h414Check + '\n' + h413Anchor);

const progressPath = resolve(root, 'PROGRESS.md');
let progress = readText('PROGRESS.md');
need(progress.includes('- [x] H413'), 'Cannot find H413 progress row.');
progress = progress.replace('(2026-11-16)', '(2026-11-17)');
const progressLines = progress.split(/\r?\n/); progress = progressLines[0] + '\n\n' + progressLine + '\n\n' + progressLines.slice(1).join('\n');

const handoffLines = readText('CODEX_HANDOFF.md').split(/\r?\n/);
const oldHeader = handoffLines.findIndex((line) => line.startsWith('# CODEX_HANDOFF — R15'));
need(oldHeader > 0 && handoffLines.some((line) => line.startsWith('- [x] H413')),
  'Cannot normalize the current handoff prefix without preserving its dated H413 entry.');
const recentRows = handoffLines.slice(0, oldHeader).filter((line) => /^- \[x\] H\d{3}/.test(line));
const sortedRecent = [...new Map(recentRows.map((line) => [line.match(/H\d{3}/)[0], line])).values()]
  .sort((a, b) => Number(b.match(/H(\d{3})/)[1]) - Number(a.match(/H(\d{3})/)[1]));
const retainedBody = handoffLines.slice(oldHeader + 1).join('\n');
const handoff = '# CODEX_HANDOFF — R15／v0.12.0（2026-11-17）\n\n## Latest checkpoint — H414\n' + progressLine
  + '\n\n## Recent completed research batches\n' + sortedRecent.join('\n\n') + '\n\n' + retainedBody;

let debug = readText('DEBUG_HANDOFF.md');
const debugAnchor = '## Current checkpoint — after H413';
need(debug.includes(debugAnchor), 'Cannot locate H413 debug checkpoint.');
debug = debug.replace(debugAnchor, ['## Current checkpoint — after H414', debugLine,
  '- Research-only. Do not edit runtime, saves, replay or frozen v0.11. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
  '- Next: continue broad, deduplicated 2005–2026 research, prioritizing a distinct year/type after checking existing event and member-year evidence.'].join('\n') + '\n\n' + debugAnchor);

let tasks = readText('TASKS.md'); need(tasks.includes('- [x] H413'), 'Cannot find H413 task anchor.');
tasks = tasks.replace('- [x] H413', taskLine + '\n- [x] H413');
let inventory = readText('SOURCE_INVENTORY.md'); need(inventory.includes('## H413｜'), 'Cannot find H413 source inventory anchor.');
inventory = inventory.replace('## H413｜', inventoryLine + '\n\n## H413｜');
const insertAfterTitle = (content, line) => { const lines = content.split(/\r?\n/); need(lines.length > 1, 'Missing title line for summary insertion.'); return lines[0] + '\n\n' + line + '\n\n' + lines.slice(1).join('\n'); };
let readme = insertAfterTitle(readText('README.md'), progressLine);
let researchReport = insertAfterTitle(readText('RESEARCH_REPORT.md'), progressLine);

mkdirSync(resolve(root, backupDir), { recursive: false });
for (const p of filesToBackup) copyFileSync(resolve(root, p), resolve(root, backupDir, p.replaceAll('/', '__')));

writeText('PROGRESS.md', progress); writeText('CODEX_HANDOFF.md', handoff); writeText('DEBUG_HANDOFF.md', debug);
writeText('TASKS.md', tasks); writeText('SOURCE_INVENTORY.md', inventory); writeText('README.md', readme); writeText('RESEARCH_REPORT.md', researchReport);
writeText(reportPath, report);
writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.members, memberEvents);
writeJson(paths.coverage, coverage); writeJson(paths.roster, roster); writeJson(paths.summary, summary); writeJson(paths.matrix, matrix); writeText(paths.validator, validator);

console.log(JSON.stringify({ batch: 'H414', backup: backupDir, batchCounts, totals: {
  sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length,
  identities: coverage.counts.unique_member_identity_records, knownMemberYears: coverage.counts.known_verified_member_year_records,
  dateFacts: roster.date_evidence.length, matrix: matrix.counts
} }, null, 2));
