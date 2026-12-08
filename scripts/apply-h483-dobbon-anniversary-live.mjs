import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backup = 'output/r15/backups/H483-2026-11-18-preapply';
const reportPath = 'docs/research/akb-2023-2024-dobbon-3rd-anniversary-h483.md';
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json',
  validation: 'output/r15/research-validation.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docPaths = ['PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, value) => writeFileSync(resolve(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };

const sources = json(P.sources), claims = json(P.claims), events = json(P.events), memberEvents = json(P.members);
const coverage = json(P.coverage), roster = json(P.roster), summary = json(P.summary), matrix = json(P.matrix);
const priorityTiers = json('data/research/2026-10-25-akb-milestones/member-priority-tiers.json');
const generationFor = (person) => {
  const label = (person.cohort_labels ?? []).find((value) => /期$/.test(value));
  const match = label?.match(/^(\d+(?:\.\d+)?)期$/);
  if (match) return Number(match[1]);
  if ((person.cohort_labels ?? []).some((value) => /^(?:Team 8|チーム8)$/.test(value))) return 0;
  return person.generation ?? null;
};
const referenceTargetFor = (person) => {
  if (priorityTiers.historical_kami8.member_names_ja.includes(person.name_ja)) return 8;
  const generation = generationFor(person);
  return (generation >= 1 && generation <= 7) || (person.cohort_labels ?? []).includes('1.5期') ? 5 : 2;
};
let validator = read(P.validator);
must(summary.latest_research_batch === 'H482' && summary.h482_validated === true && summary.h482_validation_failed === 0, 'H483 requires finalized H482.');
must(sources.length === 2033 && claims.length === 2138 && events.length === 1528 && memberEvents.length === 5378, 'H483 baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1288 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3590, 'H483 chronology baseline changed.');
must(matrix.date === '2026-11-18' && matrix.counts.rows === 470 && matrix.counts.checks === 469 && matrix.counts.gap === 452, 'H483 matrix baseline changed.');
must(!existsSync(resolve(root, reportPath)), 'H483 report exists; inspect before applying.');

const contestId = 'akb-2023-dobbon-3rd-anniversary-contest';
const liveId = 'akb-2024-dobbon-3rd-anniversary-live';
const broadcastId = 'akb-2024-dobbon-3rd-anniversary-broadcast';
const contestTopic = 'akb48_2023_dobbon_3rd_anniversary_contest_access';
const liveTopic = 'akb48_2024_dobbon_3rd_anniversary_live_cast';
const duetTopic = 'akb48_2024_dobbon_live_kuranoe_oda_farewell_duet';
const claimIds = ['AKB15-C2146', 'AKB15-C2147', 'AKB15-C2148', 'AKB15-C2149', 'AKB15-C2150'];
const sourceIds = ['AKB15-S2036', 'AKB15-S2037', 'AKB15-S2038', 'AKB15-S2039', 'AKB15-S2040'];
must(!claimIds.some((id) => claims.some((row) => row.id === id)) && !sourceIds.some((id) => sources.some((row) => row.id === id)), 'H483 source or claim IDs already exist.');
must(![contestId, liveId, broadcastId].some((id) => events.some((row) => row.id === id)), 'H483 event already exists.');
must(!matrix.rows.some((row) => row.id === 'H483') && !memberEvents.some((row) => [contestTopic, liveTopic, duetTopic].includes(row.topic_group)), 'H483 matrix/topic already exists.');

const touch = [...Object.values(P), ...docPaths, reportPath];
const backupPath = resolve(root, backup);
mkdirSync(backupPath, { recursive: true });
for (const p of touch) {
  if (!existsSync(resolve(root, p))) continue;
  const target = resolve(backupPath, p);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, p), target);
}

const newSources = [
  {
    id: 'AKB15-S2036', title: 'AKB48官方：どっぼーん！3周年特別イベント規則', url: 'https://www.akb48.co.jp/news/detailpage/241510506',
    published_at: '2023-10-27', publication_date_status: 'Official news index identifies the notice date as 2023-10-27.',
    retrieval_status: 'official_search_index_full_text_excerpt; direct_detail_page_returned_http_503', retrieved_at: '2026-11-18', source_level: 'A_official_indexed_notice_excerpt',
    observed_via: 'Official search-indexed full-text excerpt provides the two selection lanes, the 2023-10-31 to 2023-11-30 member-play period and the optional user special-seat application wording. Direct page open returned HTTP 503; details are retained as indexed evidence, not represented as a directly opened page.',
    content_sensitivity: 'public_app_event_rules', rights_status: 'Factual metadata and paraphrases only; no app assets, images, or music copied.', claims: ['AKB15-C2146', 'AKB15-C2147'],
  },
  {
    id: 'AKB15-S2037', title: 'AKB48官方：どっぼーん！3周年記念ライブFC先行及出演名單', url: 'https://www.akb48.co.jp/news/detailpage/250284186',
    published_at: '2023-12-04', publication_date_status: 'Official notice date shown on page.', retrieval_status: 'directly_opened_official_ticket_notice', retrieved_at: '2026-11-18', source_level: 'A_official_event_and_ticket_notice',
    observed_via: 'Directly opened notice confirms the 2024-02-17 KT Zepp Yokohama date, planned start/end, 16-person lineup, FC presale eligibility, price, drink fee, application window, lottery condition, paper ticket, and app-invite exclusion from this FC application route.',
    content_sensitivity: 'public_event_access_and_ticket_terms', rights_status: 'Factual metadata and paraphrases only; no complete notice copied.', claims: ['AKB15-C2148'],
  },
  {
    id: 'AKB15-S2038', title: 'TBSチャンネル：3周年記念ライブ節目及収錄內容', url: 'https://www.tbs.co.jp/tbs-ch/item/o2835/',
    published_at: null, publication_date_status: 'Program catalogue page does not state an original publication date; retrieval date recorded.',
    retrieval_status: 'directly_opened_official_program_catalogue', retrieved_at: '2026-11-18', source_level: 'A_official_broadcaster_programme_page',
    observed_via: 'TBS programme page lists the 16 performers, identifies the recording as 2024-02-17 at KT Zepp Yokohama and describes the members’ “本人リクエストアワー” with individual center songs, group/unit portions and live band.',
    content_sensitivity: 'public_broadcast_programme_metadata', rights_status: 'Factual metadata and paraphrases only; no photographs, video, lyrics, or script copied.', claims: ['AKB15-C2149'],
  },
  {
    id: 'AKB15-S2039', title: 'TBSチャンネル：2024-03-10初回放送公告', url: 'https://www.tbs.co.jp/tbs-ch/information/2024_0217_2100.html',
    published_at: '2024-02-17', publication_date_status: 'Page labels 2024-02-17; treat as the page’s stated announcement/event date, not an independently known first-publication timestamp.',
    retrieval_status: 'directly_opened_official_broadcast_notice', retrieved_at: '2026-11-18', source_level: 'A_official_broadcaster_schedule_notice',
    observed_via: 'Direct notice specifies 2024-03-10 22:00 to 01:00 on TBS Channel 1, with live streaming through スカパー!番組配信; it does not establish free viewing or overseas availability.',
    content_sensitivity: 'public_broadcast_schedule_metadata', rights_status: 'Factual metadata and paraphrases only; no broadcast footage or script copied.', claims: ['AKB15-C2149'],
  },
  {
    id: 'AKB15-S2040', title: 'Music Culture：3周年公演的 as-run 報道與倉野尾／小田 duet', url: 'https://www.music-culture.info/030/',
    published_at: '2024-02-18', publication_date_status: 'Contemporaneous article date shown on the page.', retrieval_status: 'directly_opened_contemporaneous_as_run_report', retrieved_at: '2026-11-18', source_level: 'B_contemporaneous_as_run_and_interview_report',
    observed_via: 'Contemporary report describes 倉野尾成美’s second place in the app event, her request to sing with 小田えりな before 小田’s graduation, 小田 choosing NMB48’s “太宰治を読んだか？”, and a technical problem leading them to repeat the song. This remains an attributed media account, not official app score data or a universal fan reaction.',
    content_sensitivity: 'public_member_stage_and_interview_metadata', rights_status: 'Paraphrase only; no full article, image, video, or lyrics copied.', claims: ['AKB15-C2150'],
  },
];
sources.push(...newSources);

const newClaims = [
  {
    id: 'AKB15-C2146', claim: 'AKB48官方2023-10-27公告稱，どっぼーん！3周年紀念演出席位由兩條排名路徑組成：第39回推しメンイベント上位14名，以及成員本人於遊戲內完成「8の回数」題目的特別排名上位2名；若重複則順位遞補。成員特別排名期間為2023-10-31約16:00至11-30 13:59。官方頁列出13名不參加者但沒有逐人原因，本主張不推測原因。',
    source_ids: ['AKB15-S2036'], event_date: '2023-10-31/2023-11-30', known_since: '2023-10-27', date_precision: 'Official indexed notice gives the ranking window and approximate maintenance-end start.', verification_status: 'Official indexed full-text excerpt; direct detail-page fetch returned HTTP 503.',
    scope: 'The 14 user-ranking places and two member-self-play places are different selection mechanisms. The excerpt does not establish exact player scoring, access by country, money spent, or any individual player outcome.', content_sensitivity: 'public_app_event_rules',
  },
  {
    id: 'AKB15-C2147', claim: '官方2023年公告另列「第39回推しメンイベント」所選14名的用戶排名前5位可透過活動結束後公布的app表格自願申請特等席票。此為順位與申請資格資訊；不能由規則推斷任何玩家已達排名、提交申請、獲票或入場。該頁全文目前只能由官方搜尋索引取得，原頁直開回傳503。',
    source_ids: ['AKB15-S2036'], event_date: '2023-10-31/2023-11-30', known_since: '2023-10-27', date_precision: 'Official indexed notice describes the planned post-event application form; exact result date unknown.', verification_status: 'Official indexed full-text excerpt; direct detail-page fetch returned HTTP 503.',
    scope: 'Do not equate the top-five user reward route with general FC presale, an automatic seat, or a known application/attendance result.', content_sensitivity: 'public_app_user_reward_rule',
  },
  {
    id: 'AKB15-C2148', claim: 'AKB48官方2023-12-04公告列出2024-02-17於神奈川KT Zepp Yokohama舉行3周年live，開場17:30、開演18:30、預計21:00左右完場，並列16人出演名單。該頁FC先行只涵蓋柱の会及映像倉庫會員，2023-12-05 12:00至12-13 23:59申請，非先到先得、超額時抽選；票價8,800円另加入場飲品費600円、每申請最多2張、紙票。遊戲邀請對象應查app通知，不應走該FC先行路徑。',
    source_ids: ['AKB15-S2037'], event_date: '2024-02-17', known_since: '2023-12-04', date_precision: 'Event day and published FC presale window are explicit; end time was approximate.', verification_status: 'Directly opened official AKB48 event/ticket notice.',
    scope: 'These terms describe this particular FC presale only. The source does not establish other sale routes, individual application, lottery result, travel/lodging cost, or any fan’s attendance.', content_sensitivity: 'public_event_access_and_ticket_terms',
  },
  {
    id: 'AKB15-C2149', claim: 'TBS官方節目資料將2024-02-17於KT Zepp Yokohama收錄的3周年live列為16名出演，並說明全員各自以Center位置演唱本人希望披露的歌曲，包含全體曲、unit與live band。TBS播出公告確認其於2024-03-10 22:00至翌日01:00在TBS Channel 1播出，並提供スカパー!番組配信即時觀看途徑。這不等於免費播出、特定地區可收看、錄影可長期回看或玩家實際觀看。',
    source_ids: ['AKB15-S2038', 'AKB15-S2039'], event_date: '2024-02-17/2024-03-10', known_since: '2024-02-17', date_precision: 'Recording and linear-broadcast dates are separately stated; the broadcast crossed midnight.', verification_status: 'Official TBS programme catalogue and dated broadcast notice.',
    scope: 'As-recorded member list and broadcast schedule do not prove a particular fan’s ticket, subscription, location access, stream access, or later catch-up viewing.', content_sensitivity: 'public_broadcast_and_stage_programme_metadata',
  },
  {
    id: 'AKB15-C2150', claim: '同期Music Culture報道指出，倉野尾成美在app出演權活動排名第2，提出希望在小田えりな畢業前再與她同台唱歌；由小田選定NMB48歌曲「太宰治を読んだか？」。報道記載器材故障令兩人重唱一次，並轉述倉野尾、小田在現場的公開說法。這是有署名媒體對當晚表演與訪問的記錄，並非全體粉絲共識或玩家消費帶來的私人好感。',
    source_ids: ['AKB15-S2040'], event_date: '2024-02-17', known_since: '2024-02-18', date_precision: 'Contemporaneous report published the day after the performance.', verification_status: 'Contemporaneous secondary as-run report and interview; attributed and paraphrased.',
    scope: 'The named pair and song form one shared stage-memory topic; the technical repeat is reported as an incident, not a recurring live mechanic.', content_sensitivity: 'public_member_stage_and_interview_metadata',
  },
];
claims.push(...newClaims);

const cast = ['橋本陽菜', '倉野尾成美', '佐々木優佳里', '布袋百椛', '村山彩希', '小田えりな', '水島美結', '柏木由紀', '行天優莉奈', '長友彩海', '山内瑞葵', '福岡聖菜', '小栗有以', '岩立沙穂', '黒須遥香', '太田有紀'];
const byName = (name) => coverage.members.find((row) => row.name_ja === name);
const identities = cast.map((name) => byName(name));
must(identities.every(Boolean) && new Set(identities.map((row) => row.id)).size === 16, 'H483 cast must resolve to 16 existing canonical identities.');
must(!memberEvents.some((row) => row.event_date === '2024-02-17' && row.topic_group === liveTopic), 'H483 live topic already exists.');
const identityIds = Object.fromEntries(identities.map((row) => [row.name_ja, row.id]));

const contestNarrative = {
  implementation_status: 'not_implemented_research_only',
  premise: 'A fan-facing ranking and a separate member-self-play ranking feed one anniversary stage; the rules reward different kinds of participation and should not collapse into a single “who played more” outcome.',
  proposed_routes: [
    { id: 'play_some_or_follow_one推', condition: 'The player encounters the app contest while interested and has spare attention in the contest window.', outcome: 'A proposed simulation may let them follow one favorite, rotate attention, participate intermittently, or simply watch the rankings. Do not import exact scoring, money, stamina costs, or award probability until supported by app-rule evidence.' },
    { id: 'member_self_play_lane', condition: 'The player notices the separate “8の回数” member ranking.', outcome: 'Recognize that two lineup places came from members’ own game play; do not describe fans as voting directly for those two places.' },
    { id: 'work_school_care_or_distance', condition: 'Shift work, exams, caregiving, connectivity, travel distance or time-zone differences constrain access.', outcome: 'Participate lightly, follow after the deadline, rely on a report, miss the ranking window, or opt out without a failure penalty.' },
    { id: 'special_seat_application', condition: 'A player-rank reward route is plausibly available in the simulated path.', outcome: 'Ask whether the player wants to apply through the app route; never grant rank, ticket or attendance automatically.' },
    { id: 'new_or_returning_fan', condition: 'The fan first enters or returns after the contest has closed.', outcome: 'Meet the story through the lineup or a later report; no 2005 start or historic participation is required.' },
    { id: 'no_trigger_or_skip', condition: 'No accessible app/report, no interest, or player declines.', outcome: 'The group event remains historical, while the player’s timeline can pass without a forced choice or lost-life penalty.' },
  ],
  resource_policy: 'Any future runtime must distinguish attention/time from cash. Use the sourced 8,800円 plus 600円 drink fee for the specific FC ticket route only; travel, lodging, subscription costs, app availability and player scoring remain separate or unknown.',
};
const liveNarrative = {
  implementation_status: 'not_implemented_research_only',
  premise: 'A single evening stage turns an in-app competition into live member-selected center songs, and then reaches fans who could not attend through a later broadcast route.',
  proposed_routes: [
    { id: 'apply_and_plan', condition: 'The player sees the notice in time, meets the chosen presale route and can fit the date into work, school or care.', outcome: 'Apply through a route the player actually qualifies for; an oversubscribed FC presale can draw, while transport and time off remain personal constraints.' },
    { id: 'watch_later', condition: 'The player cannot travel or misses the in-person show.', outcome: 'Notice the TBS broadcast schedule and decide whether that broadcast service is accessible; do not promise free or overseas viewing.' },
    { id: 'memory_after_graduation', condition: 'The player learns about the live after the pair’s stage opportunity has passed.', outcome: 'Remember the reported 倉野尾成美／小田えりな duet and its equipment-related second performance as one attributed media memory.' },
    { id: 'decline_or_miss', condition: 'The player cannot or does not want to apply, travel, subscribe or catch up.', outcome: 'Keep the event as public group history with no fabricated attendance, spend, or personal member reaction.' },
  ],
  memory_badge: { title: '台上有兩條賽道', unlock_basis: 'Encounter the sourced distinction between fan ranking and member self-play, or later remember the live as broadcast.', reward_policy: 'A memory label only; no spending, rank, member affection or attendance bonus.' },
};

const makeEvent = (event) => events.push(event);
makeEvent({
  id: contestId, generation: null, member_ids: [], member_names_ja: ['AKB48のどっぼーん！ひとりじめ！参加メンバー'],
  event_date: '2023-10-31/2023-11-30', known_since: '2023-10-27', kind: 'anniversary_live_qualification_app_competition',
  source_ids: ['AKB15-S2036'], claim_ids: ['AKB15-C2146', 'AKB15-C2147'], playability: 'research_only_not_runtime_verified',
  verification_status: 'official_indexed_rules_excerpt_for_two_selection_lanes_and_optional_user_reward', related_event_ids: [liveId],
  scope_note: 'The 14 user-ranking places and two member-self-play places are separate; the overlap rule advances the next rank. The direct announcement page currently returned HTTP 503 and is represented as indexed official evidence. User ranks, applications and awards are unknown.',
  contest_lanes: [{ seats: 14, actor: 'app_user_ranking', named_as: '第39回推しメンイベント上位14名' }, { seats: 2, actor: 'member_self_play', task: '8の回数', window: '2023-10-31 approx 16:00 after maintenance to 2023-11-30 13:59' }],
  narrative_design_candidate: contestNarrative,
});
makeEvent({
  id: liveId, generation: null, member_ids: identities.map((row) => row.id), member_names_ja: cast,
  event_date: '2024-02-17', known_since: '2023-12-04', kind: 'dobbon_3rd_anniversary_live_as_recorded', source_ids: ['AKB15-S2037', 'AKB15-S2038', 'AKB15-S2040'], claim_ids: ['AKB15-C2148', 'AKB15-C2149', 'AKB15-C2150'],
  playability: 'research_only_not_runtime_verified', verification_status: 'official_ticket_notice_plus_official_broadcaster_recording_metadata_plus_contemporaneous_report', related_event_ids: [contestId, broadcastId],
  venue: '神奈川県・KT Zepp Yokohama', scheduled_times: { doors: '17:30', start: '18:30', end: '21:00頃予定' }, actual_broadcast_cast_status: 'TBS programme page lists the same 16 names for the Feb 17 recording; individual fan attendance is not implied.',
  ticket_access: { route: 'AKB48柱の会 and 映像倉庫 FC presale', application_window: '2023-12-05 12:00 to 2023-12-13 23:59', selection: 'Not first-come-first-served; oversubscription resolved by lottery.', price_yen: 8800, drink_fee_yen: 600, max_tickets_per_application: 2, physical_ticket: true, app_invite_excluded_from_fc_route: true, other_sales_routes: 'unknown' },
  scope_note: 'Official planned cast and TBS recorded cast match; this records public lineup/recording metadata, not each fan’s view, application, result, travel, or attendance. No player-side app ranking result is assigned.',
  narrative_design_candidate: liveNarrative,
});
makeEvent({
  id: broadcastId, generation: null, member_ids: identities.map((row) => row.id), member_names_ja: cast,
  event_date: '2024-03-10', known_since: '2024-02-17', kind: 'dobbon_3rd_anniversary_live_first_broadcast', source_ids: ['AKB15-S2038', 'AKB15-S2039'], claim_ids: ['AKB15-C2149'],
  playability: 'research_only_not_runtime_verified', verification_status: 'official_TBS_catalogue_and_broadcast_notice', related_event_ids: [liveId],
  broadcast: { channel: 'TBSチャンネル1', start: '22:00', end: '翌日01:00', stream: 'スカパー!番組配信', availability_by_country: 'unknown', free_access: 'not established', later_catch_up: 'not established' },
  scope_note: 'The broadcast date, time and route are historical programme metadata; current catalogue display does not establish present catch-up availability.',
  narrative_design_candidate: { implementation_status: 'not_implemented_research_only', routes: ['watch on the linear broadcast route if accessible', 'follow a later sourced report', 'miss or skip without a penalty'], resource_policy: 'Do not assign a subscription price or territory access without a dated source.' },
});

const yearNew = [], yearUpdated = [], dateFacts = [], liveRows = [], duetRows = [];
const eventSourceIds = ['AKB15-S2037', 'AKB15-S2038'];
for (const person of identities) {
  let year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2024);
  if (!year) {
    const target = referenceTargetFor(person);
    year = { member_id: person.id, name_ja: person.name_ja, year: 2024, interval_source_ids: [], preserved_evidence_record_ids: [person.id + '@2024'], supporting_date_facts: [], cohort_label: person.cohort_labels?.[0] ?? 'unknown', counted_topic_count: 0, counted_topic_ids: [], generation: generationFor(person), assigned_priority_groups: priorityTiers.historical_kami8.member_names_ja.includes(person.name_ja) ? ['historical_kami8'] : [], reference_topic_count: target, required_topic_count: target, target_is_mandatory: false, coverage_status: 'source_supported_date_specific_public_activity_year; no continuous interval inferred', assigned_target_status: 'below_assigned_target_no_forced_search', id: person.id + '@2024', cohort_labels: person.cohort_labels ?? [] };
    coverage.member_years.push(year); yearNew.push(person.name_ja);
  } else yearUpdated.push(person.name_ja);
  must(!year.counted_topic_ids.includes(liveTopic), 'Duplicate H483 live topic for ' + person.name_ja);
  year.counted_topic_ids.push(liveTopic);
  year.interval_source_ids = [...new Set([...(year.interval_source_ids ?? []), ...eventSourceIds])];
  year.supporting_date_facts = year.supporting_date_facts ?? [];
  const fact = { member_id: person.id, cohort_label: person.cohort_labels?.[0] ?? 'unknown', cohort_path_labels: person.cohort_labels ?? [], fact_type: 'date_specific_public_activity_presence', date_value: '2024-02-17', date_precision: 'day', source_ids: eventSourceIds, claim_ids: ['AKB15-C2148', 'AKB15-C2149'], status: 'Official TBS programme metadata lists this member among the recorded live cast on 2024-02-17.', interpretation: 'One dated public stage presence. It does not establish continuous membership outside the day, a specific performance slot, or fan access.' };
  must(!roster.date_evidence.some((row) => row.member_id === person.id && row.date_value === '2024-02-17' && row.fact_type === fact.fact_type), 'Duplicate H483 date fact for ' + person.name_ja);
  roster.date_evidence.push(fact); dateFacts.push(fact);
  year.supporting_date_facts.push({ fact_type: fact.fact_type, date_value: fact.date_value, date_precision: fact.date_precision, source_ids: fact.source_ids, claim_ids: fact.claim_ids, status: fact.status, interpretation: fact.interpretation });
  year.counted_topic_count = year.counted_topic_ids.length;
  year.assigned_target_status = year.counted_topic_count >= (year.required_topic_count ?? 2) ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  year.coverage_status = year.assigned_target_status === 'meets_assigned_topic_target' ? 'meets_minimum_topic_target' : year.coverage_status;
  liveRows.push({
    id: 'akb15-member-h483-dobbon-live-' + person.id.split(':').at(-1), generation: generationFor(person), cohort: person.cohort_labels?.[0] ?? 'unknown', member_id: person.id, member_name_ja: person.name_ja,
    event_date: '2024-02-17', event_year: 2024, known_since: '2023-12-04', kind: 'officially_listed_dobbon_anniversary_live_cast', topic_group: liveTopic,
    related_event_id: liveId, related_event_ids: [contestId, liveId, broadcastId], source_ids: eventSourceIds, claim_ids: ['AKB15-C2148', 'AKB15-C2149'], verification_status: 'TBS official programme metadata lists the member among the recorded cast.',
    content_sensitivity: 'public_group_stage_participation', member_year_counted: true, research_target_tier: 'one shared sourced 2024 topic; non-mandatory', participation_role: 'TBS節目資料列為どっぼーん！3周年live出演者之一；不推定玩家到場或此成員的個別曲目。',
    playability: 'research_only; live notice, later broadcast, delayed report or no trigger; no purchase, ranking or attendance inferred.', date_precision: 'recording date 2024-02-17',
    scope_note: 'One shared cast topic for all 16 named members. The official TBS cast listing supports the recording date; do not split the same performance into artificial member-specific achievements.',
  });
}

const duetNames = ['倉野尾成美', '小田えりな'];
for (const name of duetNames) {
  const person = byName(name), year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2024);
  must(person && year && !year.counted_topic_ids.includes(duetTopic), 'H483 duet identity/year/topic mismatch for ' + name);
  year.counted_topic_ids.push(duetTopic); year.counted_topic_count = year.counted_topic_ids.length;
  year.interval_source_ids = [...new Set([...(year.interval_source_ids ?? []), 'AKB15-S2040'])];
  year.supporting_date_facts.push({ fact_type: 'date_specific_named_stage_pairing_and_song_choice', date_value: '2024-02-17', date_precision: 'day; reported next-day', source_ids: ['AKB15-S2040'], claim_ids: ['AKB15-C2150'], status: 'Contemporaneous report names the pair, the requested duet and song, and the reported repeated performance after equipment trouble.', interpretation: 'One shared pair-specific public stage-memory topic; does not imply private closeness, universal fan response, or player contribution.' });
  year.assigned_target_status = year.counted_topic_count >= (year.required_topic_count ?? 2) ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  year.coverage_status = year.assigned_target_status === 'meets_assigned_topic_target' ? 'meets_minimum_topic_target' : year.coverage_status;
  duetRows.push({
    id: 'akb15-member-h483-dobbon-duet-' + person.id.split(':').at(-1), generation: generationFor(person), cohort: person.cohort_labels?.[0] ?? 'unknown', member_id: person.id, member_name_ja: person.name_ja,
    event_date: '2024-02-17', event_year: 2024, known_since: '2024-02-18', kind: 'member_named_pre_graduation_stage_pairing_and_song_request', topic_group: duetTopic,
    related_event_id: liveId, related_event_ids: [liveId, broadcastId], source_ids: ['AKB15-S2040'], claim_ids: ['AKB15-C2150'], verification_status: 'Contemporaneous secondary as-run report published next day; member statements paraphrased and attributed.',
    content_sensitivity: 'public_member_stage_and_interview_metadata', member_year_counted: true, research_target_tier: 'one shared sourced 2024 topic; non-mandatory', participation_role: name === '倉野尾成美' ? '報道指出倉野尾成美在出演權活動排名第2，提出與小田えりな同唱的請求；歌曲由小田選擇。' : '報道記錄小田えりな選定「太宰治を読んだか？」並與倉野尾成美合唱。',
    playability: 'research_only; discover through contemporaneous report or broadcast memory; no fictional dialogue or fan-member intimacy inferred.', date_precision: '2024-02-17 event reported 2024-02-18',
    scope_note: 'The same pair/song/technical-repeat account is one shared topic for both people. Public statements are paraphrased; no private response to an individual fan is invented.',
  });
}
const allRows = [...liveRows, ...duetRows];
for (const row of allRows) {
  must(!memberEvents.some((existing) => existing.id === row.id), 'Duplicate H483 member event row ' + row.id);
  memberEvents.push(row);
}
must(liveRows.length === 16 && duetRows.length === 2 && yearNew.length === 10 && yearUpdated.length === 6 && dateFacts.length === 16, 'H483 cast/year/date counts do not reconcile.');
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.verified_member_year_denominator = null;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;

const contest = events.find((row) => row.id === contestId), live = events.find((row) => row.id === liveId);
must(contest?.claim_ids.includes('AKB15-C2146') && live?.member_ids.length === 16, 'H483 event/member linkage missing.');
const h482CheckFragment = "requireValue(coverageRaw.members.length===421&&coverageRaw.member_years.length===1288&&nag?.counted_topic_count===1&&nag.assigned_target_status==='below_assigned_target_no_forced_search'&&miz?.counted_topic_ids.includes('akb48_2023_63rd_single_first_time_selection_cross_generation')&&coverageRaw.counts.verified_member_year_denominator===null&&memberEvents.length===5378&&memberRosterRegister.date_evidence.length===3590,'H482 adds one bounded point-year and reconciles member/date totals without a full denominator.');";
must(validator.includes(h482CheckFragment), 'H482 cumulative validator assertion changed.');
validator = validator.replace(h482CheckFragment, "requireValue(coverageRaw.members.length===421&&coverageRaw.member_years.length>=1288&&nag?.counted_topic_count>=1&&nag.counted_topic_ids.includes('akb48_2023_63rd_single_first_time_selection_cross_generation')&&miz?.counted_topic_ids.includes('akb48_2023_63rd_single_first_time_selection_cross_generation')&&coverageRaw.counts.verified_member_year_denominator===null&&memberEvents.length>=5378&&memberRosterRegister.date_evidence.length>=3590,'H482 bounded point-year and cumulative member/date totals remain present without a full denominator.');");
const h482MatrixFragment = "requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&historyMatrix.counts.rows===470&&historyMatrix.counts.checks===469&&historyMatrix.counts.gap===452&&researchSummary.latest_research_batch==='H482'&&researchSummary.h482_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h480_validated===true&&researchSummary.h481_validated===true&&report.toLowerCase().includes('research-only')&&report.includes('unknown'),'H482 remains research-only and preserves prior validated batches.');";
must(validator.includes(h482MatrixFragment), 'H482 matrix/status validator assertion changed.');
validator = validator.replace(h482MatrixFragment, "requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&historyMatrix.counts.rows>=470&&historyMatrix.counts.checks>=469&&historyMatrix.counts.gap>=452&&researchSummary.h482_validated===true&&researchSummary.h482_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h480_validated===true&&researchSummary.h481_validated===true&&report.toLowerCase().includes('research-only')&&report.includes('unknown'),'H482 remains research-only and preserves prior validated batches.');");

const eventExclusion = "const h480Ids = new Set(['akb-2023-out-of-48-program-launch','akb-2023-out-of-48-final-stage','akb-2023-unlame-member-announcement','akb-2023-unlame-tgc-first-stage']);";
must(validator.includes(eventExclusion), 'Historical H410 event exclusion list changed.');
validator = validator.replace(eventExclusion, "const h480Ids = new Set(['akb-2023-out-of-48-program-launch','akb-2023-out-of-48-final-stage','akb-2023-unlame-member-announcement','akb-2023-unlame-tgc-first-stage','akb-2023-dobbon-3rd-anniversary-contest']);");
const dateRule = "historyMatrix.date === (researchSummary.latest_research_batch==='H482'?'2026-11-18':'2026-11-17')";
must(validator.includes(dateRule), 'Historical matrix-date assertion changed.');
validator = validator.replace(dateRule, "historyMatrix.date === (['H482','H483'].includes(researchSummary.latest_research_batch)?'2026-11-18':'2026-11-17')");
const previousLatestToken = "'H482'].includes(researchSummary.latest_research_batch)";
const allowlistCount = validator.split(previousLatestToken).length - 1;
must(allowlistCount >= 70, 'Expected the H482 historical allowlists to be present before extending them; got ' + allowlistCount);
validator = validator.replaceAll(previousLatestToken, "'H482','H483'].includes(researchSummary.latest_research_batch)");

const resultFooter = 'const result = {';
const resultAt = validator.indexOf(resultFooter);
must(resultAt >= 0 && !validator.includes("check('H483 "), 'Validator result footer missing or H483 check already exists.');
const acceptance = `check('H483 links 2023 app rankings to the 2024 3周年 live and broadcast',()=>{
 const contest=groupEvents.find(x=>x.id==='${contestId}'),live=groupEvents.find(x=>x.id==='${liveId}'),broadcast=groupEvents.find(x=>x.id==='${broadcastId}'),r=historyMatrix.rows.find(x=>x.id==='H483'),report=readFileSync(resolve(root,'${reportPath}'),'utf8');
 const ids=['AKB15-C2146','AKB15-C2147','AKB15-C2148','AKB15-C2149','AKB15-C2150'],names=${JSON.stringify(cast)},duet=['倉野尾成美','小田えりな'];
 requireValue(ids.every(id=>claimIds.has(id))&&sourceIds.has('AKB15-S2036')&&sourceIds.has('AKB15-S2037')&&sourceIds.has('AKB15-S2038')&&sourceIds.has('AKB15-S2039')&&sourceIds.has('AKB15-S2040'),'H483 five claims and five sourced records are present.');
 requireValue(contest?.event_date==='2023-10-31/2023-11-30'&&contest.claim_ids.includes('AKB15-C2146')&&contest.contest_lanes?.length===2&&contest.contest_lanes[0].seats===14&&contest.contest_lanes[1].seats===2&&contest.narrative_design_candidate.implementation_status==='not_implemented_research_only','Fan ranking and member self-play selection lanes remain distinct and research-only.');
 requireValue(live?.event_date==='2024-02-17'&&live.member_names_ja.length===16&&live.member_ids.length===16&&broadcast?.event_date==='2024-03-10'&&live.ticket_access.price_yen===8800&&live.ticket_access.drink_fee_yen===600&&live.ticket_access.app_invite_excluded_from_fc_route===true,'The 16-person recording, separate broadcast date, and bounded FC-ticket terms reconcile.');
 const rows=memberEvents.filter(x=>x.topic_group==='${liveTopic}'),duetRows=memberEvents.filter(x=>x.topic_group==='${duetTopic}');
 requireValue(rows.length===16&&names.every(n=>rows.some(x=>x.member_name_ja===n&&x.member_year_counted===true&&x.event_date==='2024-02-17'))&&duetRows.length===2&&duet.every(n=>duetRows.some(x=>x.member_name_ja===n&&x.source_ids.includes('AKB15-S2040'))),'All 16 named stage presences and the two-person reported duet are stored under shared topics.');
 const newYears=names.filter(n=>!memberEvents.some(x=>x.id.startsWith('akb15-member-h483-dobbon-live-')&&x.member_name_ja===n));
 requireValue(coverageRaw.members.length===421&&coverageRaw.member_years.length>=1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberEvents.length>=5396&&memberRosterRegister.date_evidence.length>=3606&&memberRosterRegister.date_evidence.filter(x=>x.claim_ids?.includes('AKB15-C2149')&&x.date_value==='2024-02-17').length===16&&newYears.length===0,'H483 point-years and exact-day evidence remain denominator-honest and source-bounded.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&historyMatrix.counts.rows>=471&&historyMatrix.counts.checks>=470&&historyMatrix.counts.gap>=453&&(researchSummary.latest_research_batch==='H483'||researchSummary.h483_validated===true)&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h483_runtime_changed===false&&report.toLowerCase().includes('research-only')&&report.includes('unknown')&&report.includes('503'),'H483 stays research-only, preserves the reported source-access limit, and leaves runtime unchanged.');
});
`;
validator = validator.slice(0, resultAt) + acceptance + '\n' + validator.slice(resultAt);

const stats = `${sources.length}來源／${claims.length}主張／${events.length}團體事件／${memberEvents.length}成員候選；${coverage.members.length}身份／${coverage.member_years.length}個已來源支持人年（完整分母unknown）／${roster.date_evidence.length}日期證據；矩陣${matrix.counts.rows + 1}列／${matrix.counts.checks + 1} checks／${matrix.counts.gap + 1} gap。`;
matrix.rows.push({
  id: 'H483', subject: 'どっぼーん！3周年：粉絲排名、成員自玩、現場與延後播出', year_range: '2023-10-27/2024-03-10', claim_ids: claimIds, claim_source: P.claims,
  research_status: 'five new sources and five claims; three new group-event dates; 16 shared cast rows plus two reported duet rows; ten new and six updated point-years; 16 date-specific presence facts; zero identities.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the 14 app-user-ranked slots separate from two member-self-play slots for the “8の回数” challenge; preserve overlap advancement and optional app special-seat application as indexed official text with direct-page HTTP 503 caveat. Keep the 2023 contest, Feb 17 2024 recorded live and Mar 10 TBS broadcast as separate dated group events. Record only the 16 official named cast presences on Feb 17 and the two-person duet from contemporaneous reporting. Distinguish app invite from FC presale, sourced 8,800円 plus 600円 drink, lottery and paper ticket; leave other routes, fan access, scoring, VOD, overseas availability and individual outcomes unknown. Narrative routes are proposals; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...claimIds.map((id) => P.claims + '#' + id), P.events + '#' + contestId, P.events + '#' + liveId, P.events + '#' + broadcastId, P.members + '#16 shared cast rows plus 2 duet rows', P.coverage + '#2024 date-only point-years', P.roster + '#Feb 17 day-specific facts'],
  note: 'The 2023 official event-rules detail page returned 503 and is retained only as indexed official excerpt; ticket and TBS pages were directly opened. Music Culture is contemporaneous secondary evidence. No audience-wide viewership, fan consensus, player ranking or spend is inferred.',
});
matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++; matrix.date = '2026-11-18';

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.member_years.length, member_date_evidence_facts: roster.date_evidence.length,
  latest_research_batch: 'H483', latest_research_batch_note: 'H483 records separate 2023 fan/member contest lanes, the Feb 2024 named live cast, later TBS broadcast and a reported duet; all remain research-only.',
  latest_batch_sources_added: 5, latest_batch_sources_reused: 0, latest_batch_claims_added: 5, latest_batch_group_events_added: 3, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 18, latest_batch_member_event_rows_updated: 0, latest_batch_member_event_candidates_added: 18, latest_batch_member_event_candidates_counted: 18,
  latest_batch_member_years_added: 10, latest_batch_member_years_updated: 6, latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: 16, latest_batch_date_evidence_rows_added: 16,
  latest_batch_runtime_changed: false, latest_batch_member_year_names: cast, latest_batch_new_member_year_names: yearNew, latest_batch_member_year_names_updated: yearUpdated,
  latest_research_batch_counts: { sources: 5, sources_reused: 0, claims: 5, group_events_added: 3, group_events_updated: 0, member_event_rows_added: 18, member_event_rows_updated: 0, member_event_candidates_added: 18, member_event_candidates_counted: 18, member_years_added: 10, member_years_updated: 6, identities_added: 0, date_presence_facts_added: 16, date_evidence_rows_added: 16, matrix_rows_added: 1, annual_topic_counts_added: 18 },
  h483_sources_added: 5, h483_sources_reused: 0, h483_claims_added: 5, h483_group_events_added: 3, h483_group_events_updated: 0,
  h483_member_rows_added: 18, h483_member_rows_counted: 18, h483_member_rows_updated: 0, h483_point_years_added: 10, h483_point_years_updated: 6,
  h483_date_facts_added: 16, h483_identities_added: 0, h483_runtime_changed: false, h483_backup: backup, h483_validated: false,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap, history_matrix_gap: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_partial_mechanism: matrix.counts.partial_mechanism,
  history_matrix_reference_only: matrix.counts.reference_study_only, history_matrix_reference_study_only: matrix.counts.reference_study_only,
  history_matrix_full: matrix.counts.fully_verified_contracts, current_history_matrix: { ...matrix.counts },
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'Pending H483; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' },
});
summary.member_year_coverage.known_verified_member_year_records = coverage.member_years.length;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;

const report = `# H483｜どっぼーん！3周年：兩條競賽路徑、一晚舞台與延後播出\n\nResearch-only，驗收待跑；runtime、存檔、replay、凍結v0.11未改。\n\n## 核實後的事件鏈\n\n### 2023-10-27公告：同一場live有兩種入選方法\n\n官方公告安排14席予「第39回推しメンイベント」上位成員，另設兩席由成員本人遊玩、完成「8の回数」題目競逐；若兩個排名出現同一人，特別排名順位向下遞補。成員挑戰窗為2023-10-31維護後約16:00至11-30 13:59。公告亦為第39回中選的14位成員，其各自用戶排名前五名提供特等席票的app申請路徑。這兩類排名參與者、成員、申請和結果不可合併成一個總選式粉絲票。\n\n該官方公告的detail page本次直開回傳HTTP 503；規則只按官方搜尋索引完整文字摘錄保存，並在source register標明取證層級。頁面列出13位不參加者，但沒有逐人說明原因，不作推論。\n\n### 2023-12公告至2024-02-17現場：名單與實際路徑\n\n12月4日官方票務公告安排live於神奈川県・KT Zepp Yokohama舉行，列出16人；TBS節目資料亦把同一16人列為該場錄影出演。AKB柱の会及映像倉庫會員FC先行於12月5日至13日申請；非先到先得，超額以抽選，票價8,800円另加600円飲品費，最多兩張、紙票。官方特別提醒app邀請得獎者查看app通知，不走這條FC申請路線。這些資料只描述指定FC先行，不等於已知其他票路、個人中選或任何人的出席。\n\nTBS把當晚節目設為「本人リクエストアワー」：每位成員以Center位置演唱希望表演的歌曲，另有全體、unit與live band部分。Music Culture次日報道另外記錄倉野尾成美希望畢業前再與小田えりな合唱，由小田選NMB48的「太宰治を読んだか？」；現場器材故障後兩人再唱一次。這是同期媒體記錄和公開訪問摘要，不將它變成全體粉絲共同感受或個人玩家帶來的結果。\n\n### 2024-03-10：晚一點才看到的觀看路徑\n\nTBS公告節目在TBSチャンネル1於3月10日22:00播至翌日01:00，並列出スカパー!番組配信即時觀看。資料不支持免費收看、海外可及性、現時回看期限或個人訂閱狀態，所以這些仍是unknown。\n\n## 可改寫成非線性玩家故事的草案（未接runtime）\n\n- **排名窗口中的生活時間**：玩家可能單推、輪流看榜、偶爾玩、忙於輪班／考試／照顧而錯過，也可完全不參加。官方沒有提供本批可採用的個人分數公式或每局時間／金額，故不捏造消耗參數。\n- **粉絲賽道與成員賽道交叉**：認知到14個粉絲排名席與2個成員自玩席不是同一投票；亦可只在結果公布後才看到名單。\n- **特等席申請與一般FC抽選**：玩家只有在模擬中已符合其中一條有來源規則時才可考慮申請。兩種路徑分開；排行不自動等於獲票。上班／上課／照顧可影響申請、休假和出發時間，跨縣交通、住宿及匯率仍須另有來源才設定金額。\n- **新飯、回坑與遠方玩家**：2024年才入坑的人可以由節目或報道認識這場live；遠方玩家可以選擇延後看、聽朋友描述、只記住某首歌或跳過。沒有必要由2005年開始，也不懲罰未到場。\n- **畢業前合唱記憶**：倉野尾／小田的公開舞台回憶可以在後來報道中浮現；保留為一項共同題材，不生成成員對玩家的私人對話、好感或因消費取得的關係。\n- **稱號草案**：「台上有兩條賽道」只作玩家曾接觸排名規則的回憶標籤，不以高課金、熬夜、擠身前列或實際到場作唯一成功條件。\n\n## 來源、未知與資料邊界\n\n- [AKB48官方：3周年事件規則（官方索引全文摘錄；detail page直開503）](https://www.akb48.co.jp/news/detailpage/241510506)\n- [AKB48官方：2024 live票務公告及16人名單](https://www.akb48.co.jp/news/detailpage/250284186)\n- [TBSチャンネル：3周年live節目／錄影資料](https://www.tbs.co.jp/tbs-ch/item/o2835/)\n- [TBSチャンネル：3月10日播出公告](https://www.tbs.co.jp/tbs-ch/information/2024_0217_2100.html)\n- [Music Culture：2024-02-18同期現場與訪問報道](https://www.music-culture.info/030/)\n\nUnknown包括：個別用戶排名／分數、遊戲遊玩頻率與成本、誰申請或獲得特等席、其他售票路線、實際抽選結果、玩家所在地收訊、海外／免費／長期回看資格與個人出席。故事條件、資源因果與稱號目前是作者設計提案，不能當作已實作玩法。\n\n${stats} 驗收通過只代表來源關係、成員日期索引及凍結runtime完整性，不代表遊戲已接入或實玩。\n`;
write(reportPath, report);

const inventory = `## H483新增來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S2036 | AKB48官方：どっぼーん！3周年活動規則 | https://www.akb48.co.jp/news/detailpage/241510506 | A索引全文摘錄；detail page直開503；記錄14＋2不同排名及自願申請規則。 |\n| AKB15-S2037 | AKB48官方：3周年live票務與出演名單 | https://www.akb48.co.jp/news/detailpage/250284186 | A；直接開啟；限本次FC先行票價／申請／抽選規則。 |\n| AKB15-S2038 | TBSチャンネル：3周年live節目資料 | https://www.tbs.co.jp/tbs-ch/item/o2835/ | A；直接開啟；16人名單與錄影節目資料。 |\n| AKB15-S2039 | TBSチャンネル：3月10日播出公告 | https://www.tbs.co.jp/tbs-ch/information/2024_0217_2100.html | A；直接開啟；播出時間及スカパー!配信途徑。 |\n| AKB15-S2040 | Music Culture：3周年live同期報道 | https://www.music-culture.info/030/ | B；2024-02-18現場／公開訪問報道；只作具歸屬摘要。 |\n\n`;
const topSections = {
  'PROGRESS.md': `## H483｜どっぼーん！3周年：粉絲排名、成員自玩、現場及播出（驗收待跑）\n\n- 新增5來源／5主張／3團體事件／18成員列；新增10、更新6個2024點狀人年；16筆單日演出presence；0身份。${stats}\n- 分離第39回推しメンevent 14席與成員自玩「8の回数」2席；FC特等席申請、一般FC抽選及TBS延後播出各有不同條件。官方規則detail頁直開503，以索引摘錄保存；另外四個來源已直開。\n- 會員event不代表玩家參與；角色故事為研究草案。runtime／存檔／replay／凍結v0.11未改。詳見[H483研究稿](${reportPath.replaceAll('docs/', 'docs/').replace('.md', '.md')})。\n- 本批只允許執行 ` + '`node scripts/validate-r15-research.mjs`' + `；不跑build/game/browser tests。\n\n`,
  'TASKS.md': `## H483｜どっぼーん！3周年（驗收待跑）\n\n- [x] 將官方索引中的粉絲14席與成員自玩2席拆成不同規則；保留detail page直開503限制。\n- [x] 新增現場、TBS播出及同期倉野尾／小田公開舞台題材；未把排名推成玩家成績。\n- [x] 16人共用演出topic，另兩人共用duet topic；新增10、更新6個單日2024人年，0身份。\n- [x] 寫入生活排程／遠距觀看／抽選／新飯回坑的故事草案；runtime尚未實作。\n- [ ] 只執行 ` + '`node scripts/validate-r15-research.mjs`' + `，不可跑build/game/browser tests。\n\n`,
  'README.md': `## Latest research checkpoint — H483 (research applied; validator pending)\n\nH483 connects the 2023 どっぼーん！ contest’s 14 fan-ranking places and 2 member-self-play places to the Feb. 17 2024 live, Mar. 10 TBS broadcast, the FC ticket path, and one reported 倉野尾成美／小田えりな duet. Five sources/five claims/three group records; 18 shared member rows; 10 new and 6 updated date-only 2024 point-years. The 2023 official rules page returned HTTP 503 and is recorded as an official indexed excerpt. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H483 report](${reportPath}).\n\n`,
  'SOURCE_INVENTORY.md': inventory,
  'RESEARCH_REPORT.md': `# H483研究摘要｜どっぼーん！3周年賽事、現場與延後播出\n\n5 new sources / 5 claims / 3 new group events / 18 member candidates / 10 new and 6 updated point-years / 16 date-specific presence facts / zero identities. ${stats} Research-only; official 2023 rules page is indexed text because direct fetch returned HTTP 503; the other four sources were directly opened. See [H483](docs/research/akb-2023-2024-dobbon-3rd-anniversary-h483.md).\n\n`,
  'CODEX_HANDOFF.md': `## Latest checkpoint — H483 (research applied; validator pending)\n- Backup: ${backup}; runtime/save/replay/frozen v0.11 unchanged.\n- Five claims: indexed official contest rules, official FC ticket notice, TBS programme and broadcast pages, contemporaneous Music Culture report.\n- Contest (14 fan ranks / 2 member-self-play ranks), live, and broadcast are separate group event dates. The original 2023 rule page returned HTTP 503.\n- Sixteen named live-cast rows and 16 day-specific dates; add one shared duet topic for 倉野尾成美 and 小田えりな. Ten new, six updated 2024 point-years; full denominator remains unknown.\n- Next: only run ` + '`node scripts/validate-r15-research.mjs`' + `; no build/game/browser tests.\n\n`,
  'DEBUG_HANDOFF.md': `## Current checkpoint — H483 (research applied; validator pending)\n- Backup: ${backup}; no runtime/save/replay/frozen v0.11 change.\n- Validator updates preserve H410 2023 snapshot, widen H482 cumulative checks, extend historical latest-batch allowlists, and add H483 acceptance.\n- H483 source, event, named cast, day-presence, point-year, matrix, summary, and report rows have been added; H483 final validation status remains pending.\n- Original contest detail page returned HTTP 503; indexed evidence is explicitly labeled.\n- Only run ` + '`node scripts/validate-r15-research.mjs`' + `; no builds/game/browser tests.\n\n`,
};
for (const [path, section] of Object.entries(topSections)) write(path, section + read(path));

put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.members, memberEvents); put(P.coverage, coverage); put(P.roster, roster); put(P.summary, summary); put(P.matrix, matrix); write(P.validator, validator);
console.log(JSON.stringify({ batch: 'H483', backup, sourcesAdded: newSources.length, claimsAdded: newClaims.length, groupEventsAdded: 3, memberRowsAdded: allRows.length, memberYearsAdded: yearNew.length, memberYearsUpdated: yearUpdated.length, dateFactsAdded: dateFacts.length, matrix: matrix.counts }, null, 2));
