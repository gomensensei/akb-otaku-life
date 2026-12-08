import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json', validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
const filesToBackup = [...new Set([...Object.values(paths), ...docs])];
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const read = (p) => JSON.parse(readText(p));
const writeText = (p, text) => writeFileSync(resolve(root, p), text, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (items) => [...new Set(items)];
const addOnce = (array, item) => { if (!array.includes(item)) array.push(item); };

const sourceIds = ['AKB15-S1622', 'AKB15-S1623', 'AKB15-S1624', 'AKB15-S1625'];
const claimIds = ['AKB15-C1653', 'AKB15-C1654', 'AKB15-C1655'];
const eventId = 'akb-2024-19th-first-fan-meeting';
const topicId = 'akb_2024_19th_first_fan_meeting';
const memberNames = ['伊藤百花', '奥本カイリ', '川村結衣', '白鳥沙怜', '花田藍衣'];
const progressLine = '- [x] H411｜2024年19期研究生首次粉絲見面會：新增4官方來源／3主張／1群體事件／5筆預定出演候選；個別出演未核實，5筆皆不計個人年度題材或日期presence。新增身份0、人年0；總庫1,623來源／1,655主張／1,220群體事件／4,407成員候選；421身份／1,070已知人年（完整分母unknown）／2,876日期事實；矩陣399列／398 checks／381 gap／16 partial／2 reference-only／0 full。research-only，指定研究驗收器：417/417 PASS、0 FAIL。詳見[H411研究稿](docs/research/akb-2024-19th-first-fan-meeting-h411.md)。';
const debugLine = '- H411 adds 4 official sources / 3 claims / 1 cohort event / 5 scheduled-only member candidates. No final individual lineup, attendance, new identity, person-year or member date fact is asserted. Totals: 1,623 sources / 1,655 claims / 1,220 group events / 4,407 member candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,876 date facts. Matrix 399 rows / 398 checks / 381 gaps / 16 partial / 2 reference-only / 0 full. Research-only; `node scripts/validate-r15-research.mjs`: 417/417 PASS, 0 FAIL.';
const taskLine = '- [x] H411：整理2024年19期首場粉絲見面會：會員及連結帳戶抽選、5,500円座席、限定拍攝時段與12月日場影像倉庫入口。4來源／3主張／1群體事件／5筆預定出演候選，最終個人名單與出演未知；候選不計題材或人年。research-only；指定研究驗收器：417/417 PASS、0 FAIL。詳見[H411研究稿](docs/research/akb-2024-19th-first-fan-meeting-h411.md)。';
const inventoryLine = '## H411｜19期研究生首次粉絲見面會與線上後續入口（S1622–S1625／C1653–C1655）\n- [官方10月10日售票與名單公告](https://www.akb48.co.jp/news/detailpage/321641550)：11月3日兩場、五人預定名單（可能更改）、柱の会及連結票務帳戶要求、5,500円和超額抽選。 [10月30日拍攝規則](https://www.akb48.co.jp/news/detailpage/325898770)：只有部分環節可拍攝、坐席及鏡頭／器材規定。 [12月6日官方配信公告](https://www.akb48.co.jp/news/detailpage/334055746)：日場於映像倉庫開始配信，當時月費1,078円。官方[19期歷程頁](https://www.akb48.co.jp/lp/19th-ginghamcheck/)回顧列出11月3日活動。最終出演名單、個人出席、抽選率及海外服務可及性未知；五筆成員列為預定候選，不計年度題材。research-only；指定研究驗收器：417/417 PASS、0 FAIL。詳見[H411研究稿](docs/research/akb-2024-19th-first-fan-meeting-h411.md)。';
const report = `# H411｜2024年19期研究生首次粉絲見面會：抽選、限定拍攝與後來的日場回看

## 可核實紀錄

- 2024年10月10日官方公告：19期研究生首次粉絲見面會定於11月3日在浅草橋ヒューリックホール舉行，分昼の部與夜の部。公告列伊藤百花、奥本カイリ、川村結衣、白鳥沙怜、花田藍衣為預定出演成員，並說明名單可能因健康等原因更改。指定席及輪椅席均為5,500円；申請要求加入「柱の会」並連結AKB48グループチケットセンター帳戶，每筆最多兩張；超額時抽選，未公布容量或機率。[官方售票公告](https://www.akb48.co.jp/news/detailpage/321641550)
- 10月30日官方再通知：只在部分演出環節安排拍攝時段，可使用標籤 #19期ありが10ファンミ 分享照片，並列坐席拍攝、不得使用閃光燈及特定器材、鏡頭長度上限等規則。這是演前規則，不能證明個別觀眾有拍攝或發文。[官方拍攝公告](https://www.akb48.co.jp/news/detailpage/325898770)
- 12月6日官方公告稱，見面會「昼の部」當日開始在AKB48グループ映像倉庫配信，介紹歌曲、練り歩き及時裝秀等環節；公告將當時服務描述為月費1,078円。[官方配信公告](https://www.akb48.co.jp/news/detailpage/334055746)
- 官方19期歷程頁亦將首次粉絲見面會列於2024年11月3日，但頁面建立／更新日期未標明；將其視為後來官方回顧，不冒充當年可見入口。[官方19期歷程頁](https://www.akb48.co.jp/lp/19th-ginghamcheck/)

## 成員表處理

新增一個群體事件，沒有新增身份、人年或個別日期presence。五名成員以同一題材登記為「官方預定出演候選」，因活動公告容許名單更改，現有來源只確認日場群體節目後來上架，未核實五人各自最終出演。五筆候選因此均標為 \`member_year_counted:false\`；不計入每人年度題材數，也不寫成她們已完成演出、已收到粉絲回應或與玩家有個人關係。

## 玩法稿（研究草案，尚未接入runtime）

玩家可在不同人生條件下遇到同一場活動：

- 「申請看看」：只有符合當時會員及帳戶連結條件時才顯示抽選入口。設定工作／學校班表、通勤距離、照顧責任與可用資金是否容許11月3日赴東京；申請本身不保證中選，¥5,500只在取得門票後成為支出。
- 「這次留在生活裡」：因輪班、考試、距離、家庭責任、預算或單純興趣不足而不申請。跳過不扣粉絲度，也不鎖死日後關注19期。
- 「之後再補看」：12月6日起可考慮映像倉庫的昼の部配信；1,078円是當時公告的服務月費，不是單場票價。玩家所在地是否能使用、是否已訂閱或是否真的觀看均未知，遊戲不得預設可及。
- 若角色實際到場，才開放受限拍攝規則下的照片選擇；沒到場的人不能被寫成曾拍照或曾使用標籤。紀念稱號應按玩家真實選擇與回憶生成，付費、抽中或拍照都不是唯一正向路線。

事件回響可讓新入坑者在此首次認識19期，也讓既有粉絲把劇場初登場、研究生群體活動和後續作品連成個人時間線；這是玩家敘事設計，不是對所有粉絲反應的史實概括。沒有成員對玩家的虛構私訊或私人好感。

## 來源與驗收狀態

- 新增4來源、3主張、1群體事件、5筆預定出演候選；0個人題材計數、0新增人年、0身份、0日期presence。
- 匯入前：1,619來源／1,652主張／1,219群體事件／4,402成員候選；矩陣398列／397 checks／380 gaps。
- 匯入後：1,623來源／1,655主張／1,220群體事件／4,407成員候選；矩陣399列／398 checks／381 gaps／16 partial／2 reference-only／0 full。已知人年1,070，完整分母仍unknown；日期事實2,876。
- 指定研究驗收器：417/417 PASS、0 FAIL。全批research-only；沒有改動runtime、存檔、舊版replay或凍結v0.11。
`;

const sources = read(paths.sources), claims = read(paths.claims), events = read(paths.events), memberEvents = read(paths.members);
const summary = read(paths.summary), matrix = read(paths.matrix), coverage = read(paths.coverage), roster = read(paths.roster);
const validatorText = readText(paths.validator);
need(sources.length === 1619 && claims.length === 1652 && events.length === 1219 && memberEvents.length === 4402
  && coverage.counts.known_verified_member_year_records === 1070 && coverage.counts.verified_member_year_denominator === null
  && roster.date_evidence.length === 2876 && matrix.counts.rows === 398 && matrix.counts.checks === 397 && matrix.counts.gap === 380
  && summary.latest_research_batch === 'H410', 'Expected validated H410 baseline; refusing to apply H411 over a different batch.');
need(sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id))
  && !events.some((x) => x.id === eventId) && !memberEvents.some((x) => x.topic_group === topicId)
  && !matrix.rows.some((x) => x.id === 'H411'), 'H411 identifiers already exist; refusing duplicate import.');

const backup = resolve(root, 'output/r15/backups/H411-2026-11-16');
need(!existsSync(backup), 'H411 backup folder already exists; refusing to overwrite it.');
mkdirSync(backup, { recursive: false });
for (const p of filesToBackup) {
  const from = resolve(root, p);
  need(existsSync(from), 'Missing H411 input before backup: ' + p);
  const to = resolve(backup, p);
  mkdirSync(resolve(to, '..'), { recursive: true });
  copyFileSync(from, to);
}

sources.push(
  {
    id: sourceIds[0], title: 'AKB48官方：19期研究生首次粉絲見面會售票與出演名單公告',
    url: 'https://www.akb48.co.jp/news/detailpage/321641550', published_at: '2024-10-10',
    publication_date_status: 'dated official advance event and ticket notice', retrieved_at: '2026-11-16',
    source_level: 'A_official_event_schedule_and_ticket_rules', content_sensitivity: 'public_group_event_and_ticket_metadata',
    observed_via: 'Official notice schedules the 19期研究生 first fan meeting for 2024-11-03 at 浅草橋ヒューリックホール, with daytime and evening sessions; names 伊藤百花、奥本カイリ、川村結衣、白鳥沙怜、花田藍衣 as scheduled performers, subject to change. Applications required 柱の会 membership linked to the AKB48 group ticket center; reserved and wheelchair seats were 5,500 JPY, up to two tickets per application, with a lottery if applications exceeded capacity. The event page lists October 10–15 application dates. This is advance scheduling and eligibility, not application, selection or individual attendance.',
    claims: [claimIds[0]],
  },
  {
    id: sourceIds[1], title: 'AKB48官方：19期首次粉絲見面會限定拍攝時段與器材規則',
    url: 'https://www.akb48.co.jp/news/detailpage/325898770', published_at: '2024-10-30',
    publication_date_status: 'dated official advance audience-guideline notice', retrieved_at: '2026-11-16',
    source_level: 'A_official_advance_event_guidelines', content_sensitivity: 'public_event_rules_and_fan_participation_metadata',
    observed_via: 'Official notice for the upcoming November 3 fan meeting adds a photography period limited to part of the programme, requests SNS sharing with #19期ありが10ファンミ, prohibits flash and specified equipment, sets a 25 cm lens limit, and requires seated photography. These are advance rules, not evidence that a particular fan attended, took a photograph or posted.',
    claims: [claimIds[1]],
  },
  {
    id: sourceIds[2], title: 'AKB48官方：19期首次粉絲見面會日場開始於映像倉庫配信',
    url: 'https://www.akb48.co.jp/news/detailpage/334055746', published_at: '2024-12-06',
    publication_date_status: 'dated official archive-release notice with retrospective event confirmation', retrieved_at: '2026-11-16',
    source_level: 'A_official_archive_release_and_event_retrospective', content_sensitivity: 'public_group_event_and_archive_metadata',
    observed_via: 'Official notice says the daytime portion of the 19期研究生 first fan meeting began streaming on AKB48 Group Eizo Soko on December 6, 2024, and describes songs, walking through the venue and a fashion show. It describes the service at that time as 1,078 JPY per month for a subscription library. This confirms the programme occurred at cohort level and the daytime archive release; it does not identify the final stage lineup, prove individual attendance, or establish a player’s subscription, viewing or geographic access.',
    claims: [claimIds[2]],
  },
  {
    id: sourceIds[3], title: 'AKB48官方19期升格紀念演唱會特設頁：研究生年度回顧',
    url: 'https://www.akb48.co.jp/lp/19th-ginghamcheck/', published_at: null,
    publication_date_status: 'Current official retrospective chronology page; page creation/update date not displayed; inspected 2026-11-16.',
    retrieved_at: '2026-11-16', source_level: 'A_official_retrospective_event_chronology',
    content_sensitivity: 'public_group_event_history',
    observed_via: 'The official 19期 retrospective lists November 3, 2024 as the cohort’s first research-student fan meeting. It supports the event date and group-level milestone, not a complete final cast or a member-by-member performance account.',
    claims: [claimIds[2]],
  },
);

claims.push(
  {
    id: claimIds[0],
    claim: 'AKB48於2024-10-10公告19期研究生首次粉絲見面會預定於11月3日在東京都浅草橋ヒューリックホール舉行，設下午及晚上兩場；公告列伊藤百花、奥本カイリ、川村結衣、白鳥沙怜、花田藍衣為出演者，但註明可能因健康等原因變更。指定席及輪椅席為5,500円，申請限「柱の会」會員並須預先連結AKB48グループチケットセンター帳戶，每筆最多兩張；申請超額時以抽選決定。公告不證明任何個人申請、當選或上台。',
    source_ids: [sourceIds[0]], event_date: '2024-11-03', known_since: '2024-10-10',
    date_precision: 'dated official advance event and ticket notice',
    verification_status: 'verified_official_scheduled_cohort_event_and_ticket_rules; individual_final_lineup_unknown',
    scope: 'Recorded the announced programme and entry rules only. The application period was 2024-10-10 19:00 through 2024-10-15 23:59 JST; the notice does not disclose capacity or odds. Do not infer eligibility outside the stated membership/account rules, travel, selection, attendance, or an individual performer’s completed appearance.',
  },
  {
    id: claimIds[1],
    claim: 'AKB48於2024-10-30公布11月3日19期粉絲見面會僅部分演出時段可拍攝，鼓勵以#19期ありが10ファンミ分享照片；公告限制閃光燈、腳架等器材、超過25公分鏡頭及非坐席拍攝。這是演前規則，不表示某位玩家參與拍攝或發文。',
    source_ids: [sourceIds[1]], event_date: '2024-11-03', known_since: '2024-10-30',
    date_precision: 'dated official advance audience-guideline notice',
    verification_status: 'verified_official_advance_photo_guidelines_only',
    scope: 'Photography was limited to a portion of the event. No full-show photography or personal fan activity is inferred.',
  },
  {
    id: claimIds[2],
    claim: 'AKB48官方於2024-12-06公告，19期研究生首次粉絲見面會「大事な君だから『１＋９＝ありがとう!!』を伝えます！」日場當日開始在AKB48グループ映像倉庫配信，列出歌曲、練り歩き及時裝秀等節目內容；當時公告將映像倉庫描述為月費1,078円的訂閱服務。AKB48官方19期回顧頁亦把首次粉絲見面會列於2024-11-03。這證明團體層級活動及日場後續影像入口，不證明個人最終出演、觀眾可用性、訂閱或觀看。',
    source_ids: [sourceIds[2], sourceIds[3]], event_date: '2024-11-03/2024-12-06', known_since: '2024-12-06',
    date_precision: 'official later archive-release notice and undated official retrospective page',
    verification_status: 'verified_cohort_event_and_daytime_archive_release; individual_final_lineup_unknown',
    scope: '1,078 JPY was the monthly service price stated in the December 2024 notice, not a separate event charge or current price. Streaming outside the documented service, eligibility, device access, or any player viewing is unknown.',
  },
);

events.push({
  id: eventId, generation: 19, member_ids: [],
  member_names_ja: memberNames,
  member_names_status: 'officially_announced_scheduled_cast; may change; final individual lineup not independently verified',
  event_date: '2024-11-03', known_since: '2024-10-10',
  kind: '19th_generation_first_fan_meeting_and_later_daytime_archive',
  event_title: '19期研究生ファンミーティング「大事な君だから『１＋９＝ありがとう!!』を伝えます！」',
  venue_ja: '浅草橋ヒューリックホール',
  scheduled_sessions: [{ label: '昼の部', doors: '14:00', start: '15:00', expected_end: '16:30頃' }, { label: '夜の部', doors: '17:30', start: '18:30', expected_end: '20:00頃' }],
  ticket_price_jpy: { reserved: 5500, wheelchair: 5500 },
  application_window_jst: { start: '2024-10-10T19:00:00+09:00', end: '2024-10-15T23:59:00+09:00' },
  access_rules: { fan_club_required: 'AKB48公式ファンクラブ「柱の会」', ticket_account_link_required: true, max_tickets_per_application: 2, lottery_if_oversubscribed: true, capacity_and_odds_known: false },
  announced_photo_guidelines: { photography_period: 'part_of_program_only', sns_hashtag: '#19期ありが10ファンミ', seated_photography: true, flash_prohibited: true, tripod_and_selfie_stick_prohibited: true, lens_limit_cm: 25 },
  later_archive: { service: 'AKB48グループ映像倉庫', release_date: '2024-12-06', portion: '昼の部', contemporaneous_monthly_subscription_price_jpy: 1078, geographic_accessibility: 'unknown' },
  source_ids: sourceIds, claim_ids: claimIds,
  verification_status: 'official_schedule_and_later_daytime_archive_confirm_cohort_event; final_individual_cast_and_attendance_unknown',
  actual_attendance: 'The official December 6 archive notice establishes that the daytime programme was recorded and released. The October 10 advance notice names five scheduled members but allows changes; no located completion source independently verifies the final stage lineup or each person’s attendance.',
  timeline_stages: [
    { date: '2024-10-10', stage: 'scheduled_and_ticket_rules_announced', known_since: '2024-10-10', claim_id: claimIds[0] },
    { date: '2024-10-30', stage: 'limited_photo_period_guidelines_announced', known_since: '2024-10-30', claim_id: claimIds[1] },
    { date: '2024-11-03', stage: 'cohort_event_date_recorded_and_later_confirmed_by_archive', known_since: '2024-12-06', claim_id: claimIds[2] },
    { date: '2024-12-06', stage: 'daytime_archive_release', known_since: '2024-12-06', claim_id: claimIds[2] },
  ],
  playability: 'research_only; application, lottery, physical attendance, photo participation, later archive access and viewing are not implemented in runtime',
  scope_note: 'One cohort-level first fan meeting. Five names are the announced schedule, not a verified as-run lineup. Shared member rows remain scheduled-only and uncounted; no individual appearance, fan reaction, personal bond, or player access is inferred. The later paid archive is distinct from event-day access; international service availability is unknown.',
});

const cohort = roster.cohorts.find((x) => x.generation === 19);
need(cohort?.member_ids?.length === 5, 'Expected the existing 19期 canonical cohort IDs; no member identities will be created.');
const membersByName = new Map(coverage.members.map((x) => [x.name_ja, x]));
for (const [index, name] of memberNames.entries()) {
  const person = membersByName.get(name);
  need(person && cohort.member_ids.includes(person.id), 'Missing canonical 19期 identity for ' + name);
  const shortId = person.id.split(':')[1].slice(0, 8);
  const id = `akb15-member-h411-19th-fanmeeting-${shortId}`;
  const candidate = {
    id, generation: 19, cohort: '19期', member_id: person.id, member_name_ja: name,
    event_date: '2024-11-03', known_since: '2024-10-10', kind: 'scheduled_named_member_in_cohort_fan_meeting',
    topic_group: topicId, related_event_ids: [eventId], source_ids: [sourceIds[0], sourceIds[2]], claim_ids: [claimIds[0], claimIds[2]],
    verification_status: 'official_scheduled_cast_candidate; cohort daytime event/archive confirmed; final individual lineup and attendance unknown',
    content_sensitivity: 'public_scheduled_member_metadata; no personal reaction or bond inferred',
    member_year_counted: false, playability: 'research_only; scheduled-only candidate is not implemented in runtime',
    date_precision: 'scheduled event date; no individual performance or personal date-presence established',
    scope_note: 'Named in the October 10 advance lineup, which allowed member changes. A later official notice confirms that the cohort daytime programme was released, not that this person appeared. Kept as an uncounted research candidate; no individual attendance, quote, fan interaction or private response is asserted.',
  };
  need(!memberEvents.some((x) => x.id === id), 'Duplicate member candidate: ' + id);
  memberEvents.push(candidate);
  person.source_ids = unique([...(person.source_ids ?? []), sourceIds[0], sourceIds[2]]);
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({ id, event_date: '2024-11-03', event_year: 2024, kind: candidate.kind, topic_group: topicId, source_ids: candidate.source_ids, verification_status: candidate.verification_status, counted_toward_member_year_target: false });
}

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.updated_at = '2026-11-16';
const summaryCounts = { sources: 4, claims: 3, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 5, member_event_candidates_added: 5, scheduled_only_member_candidates: 5, member_years_added: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };
matrix.rows.push({
  id: 'H411', subject: '19期研究生首次粉絲見面會：柱の会抽選、限定拍攝時間與後來的日場回看', year_range: '2024-10-10 to 2024-12-06',
  claim_ids: claimIds, claim_source: akb + 'claims.json',
  research_status: 'Official notices document the scheduled five-member 19期 research-student fan meeting, its 5,500 JPY ticket, fan-club/account-link and conditional lottery rules, a limited seated photo period, and a December archive release of the daytime programme at the then-stated 1,078 JPY monthly Eizo subscription. The final lineup and each member’s attendance are unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Offer distinct player routes: enter the member-only lottery if membership, linked account, time and funds permit; decline or miss it because of work, school, distance, age or interest; or later consider the daytime archive without assuming regional access or viewing. Winning is not guaranteed by applying. Keep the event shared at cohort level and all five announced member rows scheduled-only and uncounted until individual as-run participation is sourced. No spending, camera, attendance or personal affection should be rewarded as the only successful fan path. Research-only; no runtime/save/replay/frozen v0.11 behaviour is claimed.',
  evidence: [...sourceIds.map((x) => akb + 'sources.json#' + x), ...claimIds.map((x) => akb + 'claims.json#' + x), akb + 'events.json#' + eventId, ...memberEvents.filter((x) => x.topic_group === topicId).map((x) => akb + 'member-events.json#' + x.id)],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Four sources / three claims / one group event / five scheduled-only candidate rows. The event is verified at cohort/daytime-archive level; no final lineup, individual appearance, user eligibility, ticket odds, international access or viewing is verified. No identities, person-years, or date-presence facts are added.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

let updatedValidator = validatorText;
const oldH410 = "historyMatrix.counts.rows===398&&historyMatrix.counts.checks===397&&historyMatrix.counts.gap===380&&sources.length===1619&&claims.length===1652&&groupEvents.length===1219&&memberEvents.length===4402&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2876&&researchSummary.latest_research_batch==='H410'&&researchSummary.latest_batch_runtime_changed===false";
const newerH410 = "historyMatrix.counts.rows>=398&&historyMatrix.counts.checks>=397&&historyMatrix.counts.gap>=380&&sources.length>=1619&&claims.length>=1652&&groupEvents.length>=1219&&memberEvents.length>=4402&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2876&&['H410','H411'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(updatedValidator.includes(oldH410), 'Cannot locate H410 exact-total assertion.');
updatedValidator = updatedValidator.replace(oldH410, newerH410);
updatedValidator = updatedValidator.replace(/\[([^\[\]]*'H410'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g, (match, names) => names.includes("'H411'") ? match : `[${names},'H411'].includes(researchSummary.latest_research_batch)`);
need(updatedValidator.includes('rows.length === 22') && updatedValidator.includes('all 22 2024 group events, including H215 and H216, must remain research-only'), 'Cannot locate H410 2024 group-event counter.');
updatedValidator = updatedValidator.replace('rows.length === 22', 'rows.length === 23').replace('all 22 2024 group events, including H215 and H216, must remain research-only', 'all 23 indexed 2024 group events through H411 must remain research-only');
const h411Check = [
  "check('H411 keeps the 19期 first fan meeting cohort-level, lottery-gated and distinct from its later archive',()=>{",
  '  const sourceIds=' + JSON.stringify(sourceIds) + ',claimIds=' + JSON.stringify(claimIds) + ',eventId=' + JSON.stringify(eventId) + ',topicId=' + JSON.stringify(topicId) + ',names=' + JSON.stringify(memberNames) + ';',
  "  const meeting=groupEvents.find(x=>x.id===eventId),candidates=memberEvents.filter(x=>x.topic_group===topicId),row=historyMatrix.rows.find(x=>x.id==='H411');",
  "  requireValue(sourceIds.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id)),'H411 must retain four official sources and three claims.');",
  "  requireValue(meeting?.event_date==='2024-11-03'&&meeting?.member_ids.length===0&&names.every(n=>meeting?.member_names_ja.includes(n))&&meeting?.access_rules?.fan_club_required==='AKB48公式ファンクラブ「柱の会」'&&meeting?.access_rules?.lottery_if_oversubscribed===true&&meeting?.ticket_price_jpy?.reserved===5500,'H411 must preserve the scheduled cohort, membership-linked lottery terms and ticket price without inventing an individual cast.');",
  "  requireValue(meeting?.later_archive?.release_date==='2024-12-06'&&meeting?.later_archive?.portion==='昼の部'&&meeting?.later_archive?.contemporaneous_monthly_subscription_price_jpy===1078&&meeting?.announced_photo_guidelines?.photography_period==='part_of_program_only'&&meeting?.announced_photo_guidelines?.sns_hashtag==='#19期ありが10ファンミ','H411 must distinguish event-day attendance, limited photo guidance and the later paid daytime archive.');",
  "  requireValue(candidates.length===5&&names.every(n=>candidates.some(x=>x.member_name_ja===n&&!x.member_year_counted&&x.verification_status.includes('individual lineup')&&x.scope_note.includes('not that this person appeared'))),'H411 must keep all five scheduled members as uncounted candidates, not completed personal appearances.');",
  "  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&historyMatrix.counts.rows===399&&historyMatrix.counts.checks===398&&historyMatrix.counts.gap===381&&sources.length===1623&&claims.length===1655&&groupEvents.length===1220&&memberEvents.length===4407&&coverage.counts.source_member_event_candidate_rows===4407&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2876&&researchSummary.latest_research_batch==='H411'&&researchSummary.latest_batch_runtime_changed===false,'H411 exact totals must reconcile while preserving the unknown member-year denominator, zero new date facts and unchanged runtime.');",
  '});',
].join('\n') + '\n\n';
const marker = "check('H410 separates point voting";
need(updatedValidator.includes(marker), 'Cannot locate H410 validator insertion point.');
updatedValidator = updatedValidator.replace(marker, h411Check + marker);

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H411'; summary.latest_research_batch_date = '2026-11-16'; summary.latest_batch_sources_added = 4; summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 0; summary.latest_batch_member_event_rows_added = 5;
summary.latest_batch_member_event_candidates_added = 5; summary.latest_batch_scheduled_only_member_candidates = 5;
summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years_added = 0; summary.latest_batch_new_member_year_names = '';
summary.latest_batch_identity_records_added = 0; summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = memberNames.join('、'); summary.latest_batch_member_year_pairs = '';
summary.latest_batch_completed_member_topics = 0; summary.latest_batch_completed_member_topic_names = '';
summary.latest_batch_topic_counts = {}; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_counts = summaryCounts; summary.latest_research_batch_counts = { ...summaryCounts, member_event_candidates_updated: 0 };
summary.h411_sources_added = 4; summary.h411_claims_added = 3; summary.h411_group_events_added = 1;
summary.h411_member_event_candidates_added = 5; summary.h411_scheduled_only_member_candidates = 5; summary.h411_member_years_added = 0;
summary.h411_identities_added = 0; summary.h411_date_presence_facts_added = 0; summary.h411_runtime_changed = false; summary.h411_matrix_rows_added = 1;
summary.latest_research_batch_note = 'H411 records the 19期 first fan meeting as a cohort event: five names were announced subject to change, entry was limited to 柱の会 members with a linked ticket account and a lottery if oversubscribed, and a later notice released only the daytime programme through the paid Eizo archive. The five member rows remain scheduled-only and uncounted; individual appearance, access and viewing are unknown. Adds 4 sources, 3 claims, 1 group event and 5 uncounted member candidates; no new identity, person-year, date-presence fact or runtime.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_note = 'The five cohort member candidates are scheduled-only and uncounted; event completion is verified at group/daytime archive level.';
summary.latest_batch_source_note = 'Directly opened AKB48 official October 10 ticket notice, October 30 photo-guideline notice, December 6 archive-release notice and official 19期 retrospective chronology page. Individual final lineup, ticket odds, foreign service eligibility and player viewing remain unknown.';
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  const lines = readText(p).split(/\r?\n/);
  need(lines.length > 1, 'Cannot prepend H411 summary to ' + p);
  writeText(p, lines[0] + '\n\n' + progressLine + '\n\n' + lines.slice(1).join('\n'));
}
let debug = readText('DEBUG_HANDOFF.md');
const debugAnchor = '## Current checkpoint — after H410';
need(debug.includes(debugAnchor), 'Cannot locate H410 debug checkpoint.');
debug = debug.replace(debugAnchor, ['## Current checkpoint — after H411', debugLine, '- Research-only; no runtime/save/replay/frozen v0.11 change. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.', '- Next: continue dated 2024–2025 public work for the existing unified 19期 and adjacent 17–22期 cohort axes; retain group-shared work where sourced, and do not turn announced lineups into individual attendance.'].join('\n') + '\n\n' + debugAnchor);
writeText('DEBUG_HANDOFF.md', debug);
let tasks = readText('TASKS.md');
const taskAnchor = '- [x] H410：';
need(tasks.includes(taskAnchor), 'Cannot locate H410 task anchor.');
tasks = tasks.replace(taskAnchor, taskLine + '\n' + taskAnchor);
writeText('TASKS.md', tasks);
let inventory = readText('SOURCE_INVENTORY.md');
const inventoryAnchor = '## H410｜';
need(inventory.includes(inventoryAnchor), 'Cannot locate H410 source inventory anchor.');
inventory = inventory.replace(inventoryAnchor, inventoryLine + '\n\n' + inventoryAnchor);
writeText('SOURCE_INVENTORY.md', inventory);

const reportPath = 'docs/research/akb-2024-19th-first-fan-meeting-h411.md';
need(!existsSync(resolve(root, reportPath)), 'H411 report already exists; refusing overwrite.');
writeText(reportPath, report);

writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.members, memberEvents);
writeJson(paths.summary, summary); writeJson(paths.matrix, matrix); writeJson(paths.coverage, coverage); writeText(paths.validator, updatedValidator);
console.log(JSON.stringify({ batch: 'H411', backup, summaryCounts, sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length, matrix: matrix.counts }));
