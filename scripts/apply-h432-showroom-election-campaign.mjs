import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const batch = 'H432';
const backup = 'output/r15/backups/H432-2026-11-17-preapply';
const akbDir = 'data/research/2026-10-25-akb-milestones/';
const files = {
  sources: akbDir + 'sources.json', claims: akbDir + 'claims.json', events: akbDir + 'events.json', memberEvents: akbDir + 'member-events.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2017-showroom-election-parallel-scoreboard-h432.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const sourceIds = ['AKB15-S1753', 'AKB15-S1754'];
const claimIds = ['AKB15-C1787', 'AKB15-C1788', 'AKB15-C1789', 'AKB15-C1790', 'AKB15-C1791'];
const eventIds = [
  'akb-2017-showroom-49th-election-appeal-campaign-2017-05-25',
  'akb-2017-showroom-appeal-ranking-final-2017-06-16',
  'akb-2017-showroom-49th-preliminary-audio-cowatch-2017-05-31',
  'akb-2017-showroom-election-thanks-streams-announced-2017-06-18',
];

const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeText = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const prependAfter = (text, anchor, addition, message) => {
  assert(text.includes(anchor), message);
  return text.replace(anchor, `${anchor}${addition}`);
};

const sources = readJson(files.sources), claims = readJson(files.claims), groupEvents = readJson(files.events), memberEvents = readJson(files.memberEvents);
const summary = readJson(files.summary), matrix = readJson(files.matrix);
assert(sources.length === 1750 && claims.length === 1779 && groupEvents.length === 1310 && memberEvents.length === 4528
  && summary.latest_research_batch === 'H431' && summary.latest_batch_runtime_changed === false
  && summary.known_verified_member_year_records === 1125 && summary.member_date_evidence_facts === 2992
  && matrix.counts.rows === 419 && matrix.counts.checks === 418 && matrix.counts.gap === 401,
  'H432 preflight expected the validated H431 research-only baseline; refusing to import into a changed corpus.');
assert(!existsSync(resolve(root, files.report))
  && sourceIds.every((id) => !sources.some((row) => row.id === id))
  && claimIds.every((id) => !claims.some((row) => row.id === id))
  && eventIds.every((id) => !groupEvents.some((row) => row.id === id))
  && !matrix.rows.some((row) => row.id === batch), 'H432 IDs, report or backup already exist; refusing duplicate import.');
for (const [path, anchor] of [
  [files.readme, '# AKB48 オタクの一生 — 專案入口\n'], [files.progress, '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-17）\n'],
  [files.tasks, '# TASKS.md — Codex 全專案執行路線圖\n'], [files.reportIndex, '# 《AKB48 オタクの一生》企劃研究：讓不同起點長出不同人生\n'],
  [files.inventory, '# R15 Source Inventory\n'], [files.handoff, '# CODEX_HANDOFF — R15／v0.12.0（2026-11-17）\n'],
  [files.debug, '# DEBUG_HANDOFF — R15／v0.12.0（2026-11-17）'],
]) assert(readText(path).includes(anchor), `H432 documentation anchor missing in ${path}`);

const backupFiles = [files.sources, files.claims, files.events, files.memberEvents, files.summary, files.matrix, files.validator,
  files.readme, files.progress, files.tasks, files.reportIndex, files.inventory, files.handoff, files.debug];
mkdirSync(resolve(root, backup), { recursive: true });
for (const path of backupFiles) {
  const dest = resolve(root, backup, path);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(resolve(root, path), dest);
}

const newSources = [
  {
    id: sourceIds[0], title: 'SHOWROOM官方：AKB48 49thシングル選抜総選挙連動アピール配信活動頁',
    url: 'https://www.showroom-live.com/event/akb48_sousenkyo_49th', published_at: null,
    publication_date_status: 'Official live-event page directly opened on 2026-11-17; the archived campaign page does not show its original publication date.',
    retrieved_at: '2026-11-17', retrieval_status: 'official_event_page_directly_opened_historical_content',
    source_level: 'A_official_platform_event_rules_schedule_and_results',
    observed_via: 'The page directly records the appeal-campaign period in its Japanese event-details section, qualifying stream hours, daily ranking update time, speech-time discovery windows, the May 31 preliminary-results co-view plan, comment/free-star point rules, free-member account requirements, the free-gift-only scope, the June 16 final ranking, the explicit separation from election votes, and a June 18–20 thank-you-stream plan with schedule and illness caveats. Its UI header renders campaign endpoints nine hours earlier than the Japanese details; no timezone label explains that rendering.',
    content_sensitivity: 'public_event_rules_platform_points_and_group_rankings', rights_status: 'Metadata and paraphrase only.', claims: claimIds,
  },
  {
    id: sourceIds[1], title: 'SHOWROOM株式会社／PR TIMES：49th總選舉SHOWROOM最終排名及322人感謝配信公告',
    url: 'https://prtimes.jp/main/html/rd/p/000000020.000026205.html', published_at: '2017-06-16T18:03+09:00',
    publication_date_status: 'Company press release displays June 16, 2017, 18:03 JST.', retrieved_at: '2026-11-17',
    retrieval_status: 'company_press_release_directly_opened', source_level: 'A_company_press_release_event_schedule_and_ranking',
    observed_via: 'SHOWROOM Inc. states the campaign ran May 25 17:00 through June 16 15:00, reports the final room ranking and announces thank-you broadcasts for the 322 election candidates. The release says some high-ranked campaign members also appeared in the May 31 election preliminary results, but provides no causal analysis; it also states that campaign content, points and rank have no direct relation to the election vote result.',
    content_sensitivity: 'public_platform_campaign_and_scheduled_broadcasts', rights_status: 'Metadata and paraphrase only.', claims: claimIds,
  },
];

const newClaims = [
  {
    id: claimIds[0], claim: 'SHOWROOM官方活動頁的細則記錄アピール配信於2017-05-25 17:00至2017-06-16 15:00（日本活動頁所列時間）；活動頁頁首另顯示2017-05-25 08:00至2017-06-16 06:00，與細則恰差九小時但未標明時區。SHOWROOM株式会社2017-06-16新聞稿重列17:00／15:00。九小時差與UTC顯示相符只是時區推論，資料庫保留兩個原始表示，不把它寫成頁面明示時區。',
    source_ids: sourceIds, event_date: '2017-05-25/2017-06-16', known_since: null, date_precision: 'campaign endpoint times stated in JST in the official detail/release; header timezone unlabeled',
    verification_status: 'official_event_page_and_company_release_agree_on_JST_period_with_unlabeled_UI_timezone_rendering',
    scope: 'Use the detail/release times as JST; preserve the page-header display as observed and label any UTC interpretation as an inference (推論). The original campaign announcement date and each member’s individual schedule are not established here.',
  },
  {
    id: claimIds[1], claim: '活動期間SHOWROOM把每日07:00–08:00及18:00–19:00設為「演説タイム」，在アイドル分類的on-live區突出正在配信的候選成員房間；活動點數只計算05:00–24:00內的配信，日榜按前一日23:59:59前獲點並於翌日12:00更新。年齡與在學成員另有配信時段限制。',
    source_ids: [sourceIds[0]], event_date: '2017-05-25/2017-06-16', known_since: null, date_precision: 'campaign rule window; exact original rule publication time unknown',
    verification_status: 'official_campaign_page_rules_directly_opened',
    scope: 'These are platform/campaign rules, not proof that every candidate streamed in either speech window or that any particular player could attend live.',
  },
  {
    id: claimIds[2], claim: '本活動規則只使用免費ギフト；免費SHOWROOM帳戶可追蹤及留言／送星，留言每場最多計50點、每則1點，免費星每顆1點。累積免費星的方法包括每日登入、觀看直播及以已連結Twitter分享；要使點數計入需Twitter或Facebook帳戶認證。一般SHOWROOM可購買禮物的頁面提示不等於本活動允許付費gift。',
    source_ids: [sourceIds[0]], event_date: '2017-05-25/2017-06-16', known_since: null, date_precision: 'campaign-specific rule window; original publication time unknown',
    verification_status: 'official_campaign_page_rules_directly_opened',
    scope: 'Do not model paid gifts, CD purchases, election ballots or actual player spending as necessary to participate in this SHOWROOM points event. Registration and SNS-auth requirements are distinct; account creation does not establish eligibility in every region.',
  },
  {
    id: claimIds[3], claim: '2017-06-16 18:00發布的SHOWROOM最終房間排名為大西桃香第1（66,294,066點）、中井りか第2（51,323,937點）、佐藤栞第3（36,641,424點）；荻野由佳第11（5,532,384點）。官方明言アピール配信排名與49th總選舉投票結果無關；公司新聞稿只描述部分高配信排名成員亦出現在5月31日速報榜，未證明因果。',
    source_ids: sourceIds, event_date: '2017-06-16', known_since: '2017-06-16T18:03+09:00', date_precision: 'final room ranking page updated 18:00; company release dated 18:03 JST',
    verification_status: 'official_platform_final_room_ranking_and_company_release',
    scope: 'Campaign points are neither election votes nor unique supporters or audience size. Preserve the two leaderboards as parallel competitions.',
  },
  {
    id: claimIds[4], claim: '官方頁宣布2017-05-31速報夜將有部分成員個人配信同看；頁面註明配信只會聽到速報畫面的聲音、不會顯示影像，具體開始時間未定，也未列出參與成員。該頁證明企劃公告，未證明實際as-run。',
    source_ids: [sourceIds[0]], event_date: '2017-05-31', known_since: null, date_precision: 'event night; exact start time and announcement date unknown',
    verification_status: 'official_plan_announced_as_run_unverified',
    scope: 'Do not assign a named member, exact viewing time, completed stream or player attendance.',
  },
];

const newEvents = [
  {
    id: eventIds[0], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-05-25/2017-06-16', known_since: null,
    kind: 'official_election_linked_showroom_free_gift_appeal_campaign', title: '另一塊計分板：總選舉期間的SHOWROOMアピール配信',
    source_ids: sourceIds, claim_ids: [claimIds[0], claimIds[1], claimIds[2]], verification_status: 'Official platform rules and company campaign dates directly documented; individual stream completion and player exposure unknown.',
    actual_attendance: 'The official page describes member rooms and a campaign. It does not establish how many unique viewers participated, which individual streams a player saw, or each candidate’s full as-run history.',
    playability: 'research_only; a future fictional player could notice a morning/evening room while commuting, between classes, after a shift, or through a room-follow alert; freely register, watch, leave a limited comment or send earned free stars; set a reminder for a later day; or ignore the campaign. Work, school, sleep, bandwidth, device/account access and time zone can constrain attendance. No purchase or paid gift is required by these event rules.',
    access: {
      campaign_start_jst: '2017-05-25T17:00+09:00', campaign_end_jst: '2017-06-16T15:00+09:00',
      page_header_raw_display: '2017/05/25 08:00 - 2017/06/16 06:00', page_header_timezone_label: null,
      likely_header_timezone: 'UTC is a nine-hour-offset inference only; not explicitly labelled by the page',
      ranked_stream_window: '05:00-24:00', speech_time_windows: ['07:00-08:00', '18:00-19:00'], daily_ranking_refresh: '12:00 after prior-day points through 23:59:59',
      free_account_required_for_follow_comment_gift: true, social_auth_required_for_points: ['Twitter', 'Facebook'],
      gifts_in_this_event: 'free gifts only', paid_gifts_in_event: false, comment_point_rule: '1 point per comment; max 50 per stream', free_star_point_rule: '1 point per star',
      age_limited_stream_hours: { under_15: 'until 20:00', under_16: 'until 21:00', high_school_or_younger: 'until 22:00' },
      school_member_weekday_break: 'Student members pause 08:00-17:00 on weekdays',
      player_eligibility_by_region: 'unknown; not inferred from free registration',
    },
    related_event_ids: ['akb-2017-49th-election-preliminary-results-2017-05-31', 'akb-2017-49th-election-final-results-2017-06-17'],
    scope_note: 'This is a platform-points contest adjacent to the official election, not a second ballot. Preserve the source’s different clock representations, the free-only rule, age-bounded stream schedule, nonunique/unknown audience, and unknown regional account access. A fictional fan can sustain interest without spending; ranking points do not imply member affection or votes.',
  },
  {
    id: eventIds[1], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-06-16', known_since: '2017-06-16T18:00+09:00',
    kind: 'official_showroom_appeal_room_final_ranking', title: '6月16日：公開SHOWROOM榜單，與總選票數並排但不相加',
    source_ids: sourceIds, claim_ids: [claimIds[3]], verification_status: 'Official platform page gives a timestamped final room ranking and explicitly says it is unrelated to election vote results.',
    actual_attendance: 'The source provides room points and rank, not audience size, unique supporters, or proof of any named viewer.',
    playability: 'research_only; a fictional player may see a favored room rise, compare this public leaderboard with the May 31 ballot速報, debate what each system measures, celebrate, feel uncertain, or not follow rankings at all. Those reactions are authored possibilities, not recorded universal fan responses.',
    ranking_snapshot: [
      { rank: 1, member_name_ja: '大西桃香', group: 'AKB48 Team 8', points: 66294066 },
      { rank: 2, member_name_ja: '中井りか', group: 'NGT48 Team NIII', points: 51323937 },
      { rank: 3, member_name_ja: '佐藤栞', group: 'AKB48 Team 8', points: 36641424 },
      { rank: 11, member_name_ja: '荻野由佳', group: 'NGT48 Team NIII', points: 5532384 },
    ],
    related_event_ids: [eventIds[0], 'akb-2017-49th-election-preliminary-results-2017-05-31', 'akb-2017-49th-election-final-results-2017-06-17'],
    scope_note: 'Leaderboard is sourced and names rooms; no individual performer attendance rows are added from the aggregate ranking alone. Points are neither election votes nor unique people.',
  },
  {
    id: eventIds[2], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-05-31', known_since: null,
    kind: 'announced_preliminary_result_audio_cowatch_stream_plan', title: '速報夜：打開SHOWROOM，畫面看不到、聲音一起聽速報',
    source_ids: [sourceIds[0]], claim_ids: [claimIds[4]], verification_status: 'Official page announces a plan for some individual rooms; named rooms, exact time and actual broadcast are not established.',
    actual_attendance: 'Plan-only. The event page says the result announcement video would not appear in member streams and the exact time was undecided; no as-run evidence is included.',
    playability: 'research_only; a future fictional viewer can keep the official result stream elsewhere and listen to a member room, choose only one device, wait for a friend to summarize, or miss the simultaneous event due to school/work. Do not identify a real room or claim this plan aired.',
    access: { media_mode: 'audio from election result only; no result video inside the member stream', exact_start_time: null, named_rooms: null, as_run_verified: false },
    related_event_ids: ['akb-2017-49th-election-preliminary-results-2017-05-31', eventIds[0]],
    scope_note: 'A schedule announcement is not proof of a completed broadcast, participant list or player viewing.',
  },
  {
    id: eventIds[3], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-06-18/2017-06-20', known_since: '2017-06-16T18:03+09:00',
    kind: 'announced_election_candidates_thank_you_live_stream_window', title: '開票之後：322名立候補者預告中的三日感謝配信',
    source_ids: sourceIds, claim_ids: [claimIds[4]], verification_status: 'Official company release and event page announce a three-day schedule; schedule completion is not evidenced here and the page allows for illness-related nonappearance.',
    actual_attendance: 'Announced for all 322 candidates from June 18 05:00 through June 20 24:00, with member-specific timetables; official page warns some may not stream due to health or other reasons. No per-member as-run list is verified.',
    playability: 'research_only; a fictional fan may return after election night for a scheduled thank-you room, choose only one member’s timetable, read a recap later, or miss the window while working or caring for family. The authored scene must remain an announced opportunity unless a separate as-run source is found.',
    access: { planned_window_jst: '2017-06-18T05:00+09:00/2017-06-20T24:00+09:00', all_candidates_expected: 322, member_schedules_vary: true, health_caveat_present: true, as_run_verified: false },
    related_event_ids: [eventIds[0], eventIds[1], 'akb-2017-49th-election-final-results-2017-06-17'],
    scope_note: 'The public opportunity can support a later re-contact route, but this batch does not show that every stream occurred, that any player knew the schedule, or that the member thanked a specific player.',
  },
];

sources.push(...newSources); claims.push(...newClaims); groupEvents.push(...newEvents);

const matrixRow = {
  id: batch, subject: '2017總選舉旁的SHOWROOM免費配信榜：早晚時間窗、速報伴聽與賽後感謝直播',
  year_range: '2017-05-25 to 2017-06-20', claim_ids: [...claimIds, 'AKB15-C109', 'AKB15-C112'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'Official platform rules and a company release document a free-gift-only SHOWROOM campaign, two daily discovery windows, the May 31 audio-only co-view plan, final room leaderboard, and an announced three-day thank-you stream. The platform explicitly separates points/ranks from election votes. No as-run room list, unique audience, regional eligibility or player exposure is known.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Treat election votes and SHOWROOM room points as separate competitions. A future player route may use free registration, free stars/comments, schedule notifications, daily update delay and one-device/time conflicts shaped by school, shift work, time zone, bandwidth or caregiving. Preserve the 08:00/06:00 page-header clock alongside 17:00/15:00 JST details; UTC is inference only. Keep the May 31 co-view and June 18–20 thank-you broadcasts as announcements until as-run proof is found. Do not infer paid spending, CD purchase, named-room attendance, member affection, individual player eligibility, completed broadcasts or universal reactions. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [
    ...sourceIds.map((id) => `data/research/2026-10-25-akb-milestones/sources.json#${id}`),
    ...claimIds.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    ...eventIds.map((id) => `data/research/2026-10-25-akb-milestones/events.json#${id}`),
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C109',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C112',
  ],
  partial_mechanism_verified: false, tested_engine: null,
  note: 'This research supplies a distinct low-cost fan route and parallel leaderboard motif, but remains authored design material. No member-event candidate, member-year, date-presence fact, identity, runtime rule, save migration or player-access claim is created.',
};
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = groupEvents.length;
summary.member_event_candidates = memberEvents.length; summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.latest_research_batch = batch; summary.latest_research_batch_date = '2026-11-17';
Object.assign(summary, {
  latest_batch_sources_added: 2, latest_batch_claims_added: 5, latest_batch_group_events_added: 4, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0, latest_batch_member_years_added: 0,
  latest_batch_new_member_years: 0, latest_batch_member_years_updated: 0, latest_batch_identity_records_added: 0,
  latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: 0, latest_batch_date_evidence_facts_added: 0,
  latest_batch_date_evidence_rows_added: 0, latest_batch_runtime_changed: false, latest_batch_runtime_changes: 0,
  latest_batch_completed_member_topics: 0, latest_batch_completed_member_topic_names: '沒有新增具名個人題材；保留於群體活動表',
  latest_batch_topic_counts: {}, latest_batch_topic_counts_by_member: {}, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_event_candidates_count: 0,
  latest_batch_counts: { sources: 2, claims: 5, group_events_added: 4, group_events_updated: 0, member_event_rows_added: 0,
    member_event_candidates_added: 0, member_event_candidates_updated: 0, member_years_added: 0, member_years_updated: 0,
    identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1,
    annual_topic_counts_added: 0, scoped_roster_count_records_added: 0, unresolved_identity_candidates_promoted: 0 },
  latest_batch_scoped_count_records_added: 0,
});
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.h432_sources_added = 2; summary.h432_claims_added = 5; summary.h432_group_events_added = 4;
summary.h432_member_event_candidates_added = 0; summary.h432_member_years_added = 0; summary.h432_runtime_changed = false;
summary.h432_matrix_rows_added = 1;
summary.latest_batch_note = 'Official SHOWROOM rules and the company release establish a 2017 free-gift-only appeal campaign, 07:00/18:00 discovery windows, next-day ranking updates, an audio-only preliminary-night co-view plan, final room ranks distinct from election votes, and a June 18–20 thank-you stream announcement. Page-header times remain unlabelled and nine hours earlier than JST details; UTC is inference only. No as-run room list, player eligibility or unique audience is inferred. Adds four group events and no individual member rows, member-years or date facts. Research-only.';
summary.latest_batch_source_note = summary.latest_batch_note; summary.latest_research_batch_note = summary.latest_batch_note; summary.latest_batch = summary.latest_batch_note;

const report = `# H432｜2017總選舉旁的SHOWROOM平行計分板（2026-11-17）

## 核實到的活動

- SHOWROOM活動頁細則列明2017年5月25日17:00至6月16日15:00的アピール配信期間，5:00–24:00內直播才計入活動分；榜單每日中午更新上一日分數。另設07:00–08:00及18:00–19:00「演説タイム」，方便玩家在返學／上班前後遇見直播房間。[SHOWROOM官方活動頁](https://www.showroom-live.com/event/akb48_sousenkyo_49th)
- 本活動只用免費禮物：免費帳戶可追蹤／留言／送免費星；留言每場最多50點、每則1點，星每粒1點，計分需要Twitter或Facebook認證。官方頁的一般付費禮物提示不改變「本活動只限免費禮物」這條細則，也沒有購入CD或投總選票要求。
- 活動頁標題時間顯示5月25日08:00至6月16日06:00，細則及SHOWROOM公司新聞稿則列17:00至15:00（日本活動時間）。兩組時間相差九小時，與UTC換算相符；由於活動頁沒有為標題時間標時區，研究庫並列原文，只把「標題可能以UTC顯示」標為推論，不當作已證實設定。[SHOWROOM株式会社新聞稿](https://prtimes.jp/main/html/rd/p/000000020.000026205.html)
- 6月16日18:00最終SHOWROOM榜：大西桃香第1、66,294,066點；中井りか第2、51,323,937點；佐藤栞第3、36,641,424點；荻野由佳第11、5,532,384點。配信點數不等於總選舉投票結果；官方頁明言兩者無關。公司稿提到不少配信榜靠前成員也進入速報榜，只是共現描述，不是因果或預測能力。
- 5月31日速報夜曾公告部分成員個人房間伴看；官方頁說直播只混入速報聲音，不顯示速報畫面，確切時間與成員名單未定。這是企劃公告，沒有as-run證據。
- 6月18日至20日另公告322名立候補者進行お礼配信，時間表因人而異，頁面也預先說明身體狀況等原因可能有人無法配信。此批只證實預告，不證實322場全部播出。

## 可發展成的玩家遭遇（研究草稿，尚未接入runtime）

一個中學生可能在上學前看到早上房間推薦，午飯時才追到中午更新的榜單；輪班店員可能只趕上18時段開頭，夜班護理人員則完全錯過直播，只在休息日發現排名已更新。海外玩家還要面對時差、帳戶與網絡可用性；本研究沒有證實每個地域都可註冊或計分，所以不能保證跨境路線。

選項不是「課金或不夠愛」：可免費追蹤一個房間、留一句留言、把當日免費星留給某人、只旁聽、翌日再看榜、分散留意不同候選人，或因生活安排略過。工作與學校影響可用時段；對這場特定活動，花錢不是累積配信點的必要條件。結果可讓玩家第一次感受「榜單很多，但每張榜的規則不同」，並以翌日更新形成小型延後回響。

速報夜可以做成雙音軌選擇：在另一裝置看正式速報畫面，同時打開只有聲音的個人房間；也可以只追一邊、等朋友轉述，或因輪班而錯過。成員房間不具名、起播時間未定，且沒有證據確認公告計劃實際播出，故遊戲若採用必須當作創作改編而非具名史實重演。

開票後的預告感謝配信可以提供「今晚回來看其中一個房間／先休息、日後從報道認識／不再追榜」等後續方向，但不同時段不必令玩家被迫回流。成員感謝是面向觀眾的公開廣播，不可寫成她記得或愛上某位玩家；沒有觀看也不扣減隱藏推し好感。

## 成員矩陣、驗收與缺口

- 排名表是群體活動的具名房間結果，不等於個別成員已核實的公開出鏡／在場名單；故不新增任何成員候選、人年、個人日期presence或身份。荻野由佳第11名可與H431的速報第1／最終第5並讀，但兩個賽制不合併計分。
- 資料差額：+2來源、+5主張、+4群體事件；0成員列、0人年、0日期事實、0身份；矩陣增加一個research-only檢查。
- 總數：1,752來源／1,784主張／1,314群體事件／4,528成員候選；421身份／1,125已知來源人年（完整分母unknown）／2,992日期事實。矩陣420列／419檢查／402 gap／16 partial／2 reference-only／0 full。
- 指定驗收器 node scripts/validate-r15-research.mjs：439/439 PASS，驗證研究資料與凍結完整性；不代表runtime、存檔、replay、browser或遊戲實玩。此批內容尚未接入runtime。
- 未知：活動頁原始發布時間、標題時間的時區、各房間as-run、跨區帳戶資格、獨立觀眾數、玩家是否看過，以及感謝配信實際完成名單。runtime／存檔／replay／凍結v0.11均未改。
`;

const validatorText = readText(files.validator);
const latestBatchCases = (validatorText.match(/'H431'\]\.includes\(researchSummary\.latest_research_batch\)/g) ?? []).length;
assert(latestBatchCases >= 20, `Expected many historical latest-batch acceptance lists to retain; found ${latestBatchCases}.`);
let nextValidator = validatorText.replaceAll("'H431'].includes(researchSummary.latest_research_batch)", "'H431','H432'].includes(researchSummary.latest_research_batch)");
const h431TotalsOld = "researchSummary.sources===1750&&researchSummary.claims===1779&&researchSummary.group_event_research_rows===1310&&researchSummary.member_event_candidates===4528&&coverage.counts.known_verified_member_year_records===1125&&memberRosterRegister.counts.member_date_evidence_facts===2992&&historyMatrix.counts.rows===419&&historyMatrix.counts.checks===418&&historyMatrix.counts.gap===401&&researchSummary.latest_research_batch==='H431'";
const h431TotalsNew = "researchSummary.sources>=1750&&researchSummary.claims>=1779&&researchSummary.group_event_research_rows>=1310&&researchSummary.member_event_candidates>=4528&&coverage.counts.known_verified_member_year_records>=1125&&memberRosterRegister.counts.member_date_evidence_facts>=2992&&historyMatrix.counts.rows>=419&&historyMatrix.counts.checks>=418&&historyMatrix.counts.gap>=401&&['H431','H432'].includes(researchSummary.latest_research_batch)";
assert(nextValidator.includes(h431TotalsOld), 'H431 exact baseline assertion not found; refusing to loosen unrelated validator checks.');
nextValidator = nextValidator.replace(h431TotalsOld, h431TotalsNew);
const h432Validator = `check('H432 documents the 2017 SHOWROOM campaign without conflating points, ballots, presence or player access',()=>{
 const ids=${JSON.stringify(sourceIds)},cids=${JSON.stringify(claimIds)},eids=${JSON.stringify(eventIds)};
 const src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id)),ev=eids.map(id=>groupEvents.find(x=>x.id===id));
 const campaign=ev[0],rank=ev[1],cowatch=ev[2],thanks=ev[3],row=historyMatrix.rows.find(x=>x.id==='H432');
 const report=readFileSync(resolve(root,'${files.report}'),'utf8');
 requireValue(src.length===2&&src[0]?.source_level==='A_official_platform_event_rules_schedule_and_results'&&src[1]?.published_at==='2017-06-16T18:03+09:00'&&src[1]?.url.includes('prtimes.jp/main/html/rd/p/000000020.000026205.html'),'H432 must retain the directly opened event page and dated SHOWROOM company release.');
 requireValue(cls.length===5&&cls[0]?.claim.includes('恰差九小時')&&cls[0]?.scope.includes('推論')&&cls[1]?.claim.includes('07:00–08:00')&&cls[2]?.claim.includes('免費ギフト')&&cls[3]?.claim.includes('與49th總選舉投票結果無關')&&cls[4]?.claim.includes('未證明實際as-run'),'H432 claims must preserve the clock discrepancy, rules, separate leaderboards and announcement/as-run boundaries.');
 requireValue(ev.length===4&&ev.every(x=>x?.playability?.startsWith('research_only')&&x.member_ids.length===0)&&campaign?.access?.paid_gifts_in_event===false&&campaign?.access?.comment_point_rule.includes('50')&&campaign?.access?.speech_time_windows.join('|')==='07:00-08:00|18:00-19:00','H432 must encode a free-only platform campaign and its daily access windows without treating aggregate room results as member attendance.');
 requireValue(rank?.ranking_snapshot?.find(x=>x.member_name_ja==='大西桃香')?.points===66294066&&rank?.ranking_snapshot?.find(x=>x.member_name_ja==='荻野由佳')?.rank===11&&rank?.scope_note.includes('no individual performer attendance'),'H432 ranking must preserve the sourced room points while avoiding individual attendance inference.');
 requireValue(cowatch?.actual_attendance.includes('no as-run evidence')&&cowatch?.access?.exact_start_time===null&&thanks?.access?.as_run_verified===false&&thanks?.actual_attendance.includes('322'),'H432 must retain both co-view and thank-you stream announcements as unverified plans.');
 requireValue(!memberEvents.some(x=>x.source_ids?.some(id=>ids.includes(id)))&&researchSummary.member_event_candidates===4528&&coverage.counts.known_verified_member_year_records===1125&&memberRosterRegister.counts.member_date_evidence_facts===2992&&coverage.counts.verified_member_year_denominator===null,'H432 must add no unsupported member event, year or date fact and keep denominators unknown.');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&report.includes('尚未接入runtime')&&report.includes('不等於總選舉投票結果')&&researchSummary.sources===1752&&researchSummary.claims===1784&&researchSummary.group_event_research_rows===1314&&historyMatrix.counts.rows===420&&historyMatrix.counts.checks===419&&historyMatrix.counts.gap===402&&researchSummary.latest_research_batch==='H432'&&researchSummary.latest_batch_runtime_changed===false,'H432 totals must reconcile and stay research-only.');
});
\n`;
const h431Anchor = "check('H431 links 荻野由佳 draft selection and 2017 election as source-bounded topics',()=>{";
assert(nextValidator.includes(h431Anchor), 'H431 validator insertion anchor missing.');
nextValidator = nextValidator.replace(h431Anchor, h432Validator + h431Anchor);

writeJson(files.sources, sources); writeJson(files.claims, claims); writeJson(files.events, groupEvents); writeJson(files.summary, summary); writeJson(files.matrix, matrix);
writeText(files.report, report);
writeText(files.validator, nextValidator);

const h432Line = '- [x] H432｜2017總選舉旁的SHOWROOM免費配信榜：新增2來源／5主張／4群體事件；活動只計免費星與留言、早晚兩個演說時段、翌日榜單、速報夜音聲伴看公告及開票後三日感謝配信計劃分開記錄。官方明言SHOWROOM點數排名不等於總選票；活動頁標題與細則相差九小時，UTC只列推論。沒有as-run房間名單、跨區資格、獨立觀眾數或玩家曝光證據；不新增成員候選／人年／日期presence。總庫1,752來源／1,784主張／1,314群體事件／4,528成員候選；421身份／1,125已知人年（分母unknown）／2,992日期事實；矩陣420／419／402 gap／16 partial／2 reference-only／0 full；指定研究驗收器439/439 PASS。research-only；runtime／存檔／replay／凍結v0.11未改。詳見[H432](docs/research/akb-2017-showroom-election-parallel-scoreboard-h432.md)。\n';
let text = readText(files.readme);
text = prependAfter(text, '# AKB48 オタクの一生 — 專案入口\n', `\n${h432Line}`, 'README title anchor missing.'); writeText(files.readme, text);
for (const [path, anchor] of [
  [files.progress, '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-17）\n'],
  [files.tasks, '# TASKS.md — Codex 全專案執行路線圖\n'],
  [files.reportIndex, '# 《AKB48 オタクの一生》企劃研究：讓不同起點長出不同人生\n'],
]) { text = readText(path); text = prependAfter(text, anchor, `\n${h432Line}`, `Heading anchor missing in ${path}`); writeText(path, text); }
text = readText(files.inventory);
text = prependAfter(text, '# R15 Source Inventory\n', `\n| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n| AKB15-S1753 | SHOWROOM官方49th配信活動頁 | https://www.showroom-live.com/event/akb48_sousenkyo_49th | 活動規則、免費點數、配信時間窗、最終房間排名及兩項預告；頁首時區未標 |\n| AKB15-S1754 | SHOWROOM株式会社／PR TIMES 2017-06-16 18:03 JST | https://prtimes.jp/main/html/rd/p/000000020.000026205.html | JST活動期、最終排名及322人感謝配信公告；非配信as-run名單 |\n`, 'Inventory heading anchor missing.');
text = prependAfter(text, '# R15 Source Inventory\n', `\n> H432新增兩個直接開啟的官方平台／公司來源，收錄metadata與意譯，不鏡像受保護內容。\n`, 'Inventory insertion anchor missing.'); writeText(files.inventory, text);
text = readText(files.handoff);
text = prependAfter(text, '# CODEX_HANDOFF — R15／v0.12.0（2026-11-17）\n', `\n## Latest checkpoint — H432\n- The 2017 SHOWROOM election-linked campaign is now indexed as four group events: free-gift-only stream campaign, final room leaderboard, announced audio-only preliminary co-view, and announced June 18–20 thank-you-stream window. The official page separates points from election votes; the page header/detail times differ by nine hours with no timezone label, so UTC remains inference. No as-run member room list, player eligibility, individual candidates, member-years or runtime changes were added.\n- Totals: 1752 sources / 1784 claims / 1314 group records / 4528 member candidates; 421 identities / 1125 known member-years / denominator unknown / 2992 date facts. Matrix 420 / 419 / 402 / 16 partial / 2 reference-only / 0 full. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n- The designated research verifier ran 439/439 PASS; it checks archival data integrity and frozen-version preservation only.\n\n## Previous checkpoint — H431\n`, 'Handoff title anchor missing.'); writeText(files.handoff, text);
text = readText(files.debug);
text = prependAfter(text, '# DEBUG_HANDOFF — R15／v0.12.0（2026-11-17）', `\n## Current checkpoint — after H432\n- H432 adds two direct official/company sources, five claims and four group-event records. It does not create member rows, verified member-years, date-presence facts, runtime/save/replay behavior or player-eligibility evidence. Core edge cases: preserve the page-header vs JST-detail clock discrepancy; keep free room points distinct from election votes; keep the May 31 co-view and post-election thank-you streams as plans without as-run proof.\n- Totals: 1752 sources / 1784 claims / 1314 group records / 4528 member candidates; 421 identities / 1125 known member-years / denominator unknown / 2992 date facts. Matrix 420 / 419 / 402 / 16 partial / 2 reference-only / 0 full.\n- Required research verifier node scripts/validate-r15-research.mjs: 439/439 PASS.\n`, 'Debug handoff title anchor missing.'); writeText(files.debug, text);

console.log(JSON.stringify({ batch, backup, sources: sources.length, claims: claims.length, groupEvents: groupEvents.length, memberEvents: memberEvents.length, matrix: matrix.counts }, null, 2));
