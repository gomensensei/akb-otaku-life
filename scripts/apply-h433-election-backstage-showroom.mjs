import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const batch = 'H433';
const backup = 'output/r15/backups/H433-2026-11-17-preapply';
const akbDir = 'data/research/2026-10-25-akb-milestones/';
const chronologyDir = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: akbDir + 'sources.json', claims: akbDir + 'claims.json', events: akbDir + 'events.json', memberEvents: akbDir + 'member-events.json',
  coverage: chronologyDir + 'member-year-coverage.json', roster: chronologyDir + 'member-roster-register.json', staged: chronologyDir + 'staged-members.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2017-election-backstage-showroom-as-run-h433.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backupFiles = [files.sources, files.claims, files.events, files.memberEvents, files.coverage, files.roster, files.staged, files.summary, files.matrix,
  files.validator, files.readme, files.progress, files.tasks, files.reportIndex, files.inventory, files.handoff, files.debug];
const sourceIds = ['AKB15-S1755', 'AKB15-S1756'];
const claimIds = ['AKB15-C1792', 'AKB15-C1793', 'AKB15-C1794', 'AKB15-C1795', 'AKB15-C1796'];
const plannedId = 'akb-2017-49th-election-showroom-backstage-plan-2017-06-17';
const asRunId = 'akb-2017-49th-election-showroom-backstage-as-run-2017-06-17';
const topic = 'akb_2017_election_backstage_showroom';
const people = [
  { id: 'akb-person:d05fc2cc24fd', name: '柏木由紀', generation: 3, cohort: '3期', role: 'host_and_public_election_commentator', kind: 'member_showroom_backstage_program_host' },
  { id: 'akb-person:268d09987699', name: '峯岸みなみ', generation: 1, cohort: '1期', role: 'rank_19_post_result_guest', kind: 'member_showroom_backstage_post_result_interview' },
  { id: 'akb-person:5545b8b6c087', name: '高橋朱里', generation: 12, cohort: '12期', role: 'rank_11_post_result_guest', kind: 'member_showroom_backstage_post_result_interview' },
  { id: 'akb-person:3f9643b6390a', name: '岡田奈々', generation: 14, cohort: '14期', role: 'rank_9_post_result_guest', kind: 'member_showroom_backstage_post_result_interview' },
  { id: 'akb-person:dcd620ed3005', name: '横山由依', generation: 9, cohort: '9期', role: 'rank_7_post_result_guest', kind: 'member_showroom_backstage_post_result_interview' },
  { id: 'akb-candidate:g3-watanabe-mayu', name: '渡辺麻友', generation: 3, cohort: '3期', role: 'rank_2_post_result_guest_public_graduation_context', kind: 'member_showroom_backstage_post_result_interview' },
  { id: 'akb-person:030a362f4f48', name: '荻野由佳', generation: null, cohort: 'ドラフト 2期', role: 'rank_5_post_result_guest', kind: 'member_showroom_backstage_post_result_interview' },
];
const memberCandidateIds = people.map((p) => `akb15-member-h433-showroom-backstage-2017-${p.id.split(':')[1]}`);

const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeText = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const addUnique = (array, value) => { if (!array.includes(value)) array.push(value); };
const addAllUnique = (array, values) => values.forEach((value) => addUnique(array, value));
const prependAfter = (text, anchor, addition, message) => { assert(text.includes(anchor), message); return text.replace(anchor, `${anchor}${addition}`); };

const sources = readJson(files.sources), claims = readJson(files.claims), events = readJson(files.events), memberEvents = readJson(files.memberEvents);
const coverage = readJson(files.coverage), roster = readJson(files.roster), staged = readJson(files.staged), summary = readJson(files.summary), matrix = readJson(files.matrix);
const backupExists = existsSync(resolve(root, backup));
const existingBackupMatchesBaseline = !backupExists || backupFiles.every((path) => {
  const snapshot = resolve(root, backup, path);
  return existsSync(snapshot) && readText(path) === readFileSync(snapshot, 'utf8');
});
assert(sources.length === 1752 && claims.length === 1784 && events.length === 1314 && memberEvents.length === 4528
  && summary.latest_research_batch === 'H432' && summary.latest_batch_runtime_changed === false
  && coverage.counts.known_verified_member_year_records === 1125 && coverage.counts.verified_member_year_denominator === null
  && roster.date_evidence.length === 2992 && matrix.counts.rows === 420 && matrix.counts.checks === 419 && matrix.counts.gap === 402,
  'H433 preflight expected the accepted H432 research-only baseline; refusing to import into a changed corpus.');
assert(existingBackupMatchesBaseline && !existsSync(resolve(root, files.report))
  && sourceIds.every((id) => !sources.some((row) => row.id === id))
  && claimIds.every((id) => !claims.some((row) => row.id === id))
  && !events.some((row) => row.id === plannedId || row.id === asRunId)
  && memberCandidateIds.every((id) => !memberEvents.some((row) => row.id === id))
  && !matrix.rows.some((row) => row.id === batch), 'H433 source, claim, event, member or report IDs already exist, or its preapply backup differs from the baseline.');
for (const [path, anchor] of [
  [files.readme, '# AKB48 オタクの一生 — 專案入口\n'], [files.progress, '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-17）\n'],
  [files.tasks, '# TASKS.md — Codex 全專案執行路線圖\n'], [files.reportIndex, '# 《AKB48 オタクの一生》企劃研究：讓不同起點長出不同人生\n'],
  [files.inventory, '# R15 Source Inventory\n'], [files.handoff, '# CODEX_HANDOFF — R15／v0.12.0（2026-11-17）\n'],
  [files.debug, '# DEBUG_HANDOFF — R15／v0.12.0（2026-11-17）'],
]) assert(readText(path).includes(anchor), `H433 documentation anchor missing in ${path}`);

if (!backupExists) {
  mkdirSync(resolve(root, backup), { recursive: true });
  for (const path of backupFiles) { const dest = resolve(root, backup, path); mkdirSync(dirname(dest), { recursive: true }); copyFileSync(resolve(root, path), dest); }
}

const newSources = [
  {
    id: sourceIds[0], title: 'SHOWROOM株式会社：第9回総選舉裏生配信SP 開播預告',
    url: 'https://prtimes.jp/main/html/rd/p/000000017.000026205.html', published_at: '2017-06-12T15:05+09:00',
    publication_date_status: 'Company release displays June 12, 2017 at 15:05 JST.', retrieved_at: '2026-11-17', retrieval_status: 'company_press_release_directly_opened',
    source_level: 'A_company_press_release_schedule_and_access',
    observed_via: 'SHOWROOM announced a June 17 16:00–22:00 (planned) live backstage programme from the Okinawa election venue, with 柏木由紀 and Top Lead as hosts and ranked members as guests; it warns not every ranked member would appear and that network conditions could interrupt. The release says Fuji TV planned to start its election special at 19:00 and describes watching television alongside the mobile/PC stream as a proposed two-screen route. It also states view-only users did not need registration while comments/gifting required a free account; no particular international access was promised.',
    content_sensitivity: 'public_program_schedule_access_rules_and_media_plan', rights_status: 'Metadata and paraphrase only.', claims: claimIds,
  },
  {
    id: sourceIds[1], title: 'SHOWROOM株式会社：6月17日裏配信as-run、中央公民館ロビー、排名後の公開ゲスト発言',
    url: 'https://prtimes.jp/a/?c=26205&f=d26205-23-pdf-0.pdf&r=23', published_at: '2017-06-17',
    publication_date_status: 'Company press release PDF dated June 17, 2017; no publication time displayed.', retrieved_at: '2026-11-17', retrieval_status: 'company_same_day_as_run_press_release_pdf_directly_opened',
    source_level: 'A_company_same_day_as_run_program_report',
    observed_via: 'The same-day company release says the six-hour 16:00–22:00 programme was streamed; after typhoon-related venue change it broadcast from the lobby of 豊見城市中央公民館. It names 柏木由紀 as host and reports selected ranked members visiting and making public remarks, including 峯岸みなみ, 高橋朱里, 岡田奈々, 横山由依, 渡辺麻友 and 荻野由佳. These names are a reported subset, not a complete guest or ranked-member list. It reports a public exchange between Kashiwagi and Watanabe about the latter’s announced graduation; no private player relationship is implied.',
    content_sensitivity: 'public_completed_stream_and_attributed_member_statements', rights_status: 'Metadata and paraphrase only; no photos, video, or transcript copied.', claims: claimIds,
  },
];
const newClaims = [
  {
    id: claimIds[0], claim: 'SHOWROOM株式会社於2017-06-12 15:05 JST公告第9回AKB48總選舉裏生配信SP，預定6月17日16:00–22:00從沖繩會場直播；柏木由紀與Top Lead任主持，當選成員為預定來賓，但官方明言不會所有入選成員都出場，且網絡狀況可能造成中斷。這是預告而非當時已完成的活動證據。',
    source_ids: [sourceIds[0]], event_date: '2017-06-17', known_since: '2017-06-12T15:05+09:00', date_precision: 'planned six-hour window; eventual completion supported by same-day source',
    verification_status: 'official_company_schedule_notice_crossed_with_same_day_as_run_release',
    scope: 'Do not treat the proposed guest list as a full list, each attendee’s appearance time, or proof of a particular player’s awareness.',
  },
  {
    id: claimIds[1], claim: '同一預告表示富士電視台選舉特番預計19:00播出，並建議以電視加手機／PC SHOWROOM雙裝置同步觀看；只觀看不需註冊，留言或ギフティング需免費帳戶。此項雙屏同步是預告的收看建議，as-run稿未獨立核對電視端是否按該方式共同執行；「日本等」服務地域描述不等於指定海外地區保證可用。',
    source_ids: [sourceIds[0]], event_date: '2017-06-17', known_since: '2017-06-12T15:05+09:00', date_precision: 'announced schedule and general service description; regional list is not exhaustive',
    verification_status: 'official_company_access_and_simulcast_plan',
    scope: 'Keep viewing-only access separate from account-enabled comments/gifts; device, broadcast reception, data charges and overseas eligibility vary and are not resolved by this release.',
  },
  {
    id: claimIds[2], claim: 'SHOWROOM株式会社同日的2017-06-17 as-run新聞稿回顧節目實際由16:00播至22:00，共六小時；受颱風影響，開票會場改至沖縄県豊見城市中央公民館，SHOWROOM配信亦移至該公民館大廳。這證明網上節目完成及地點調整，不證明原海灘演唱會或觀眾席開票照常舉行。',
    source_ids: [sourceIds[1]], event_date: '2017-06-17', known_since: '2017-06-17', date_precision: 'same-day company report; no release time displayed',
    verification_status: 'same_day_first_party_completed_program_report',
    scope: 'Cross-reference H430 weather-cancellation records; keep the moved public count event, cancelled beach programme and separate lobby stream as distinct activities.',
  },
  {
    id: claimIds[3], claim: 'as-run新聞稿明確報道柏木由紀主持，並記錄六位AKB48在籍成員／候選身份在同一公開節目出現：峯岸みなみ（最終19位）、高橋朱里（11位）、岡田奈々（9位）、横山由依（7位）、渡辺麻友（2位），以及ドラフト2期成員荻野由佳（5位）。順位與AKB48官方最終結果交叉核對；報道列出的只是有名報導樣本，並非完整嘉賓名冊或所有得票者都到場。',
    source_ids: [sourceIds[1], 'AKB15-S103'], event_date: '2017-06-17', known_since: '2017-06-17', date_precision: 'public stream guests reported on the count date; no individual visit time',
    verification_status: 'same_day_as_run_company_report_crossed_with_official_final_results',
    scope: 'A named guest presence supports one shared public-work topic for each listed identity; no room-by-room or minute-level attendance is inferred.',
  },
  {
    id: claimIds[4], claim: '同一節目報道記錄柏木由紀與渡辺麻友在渡辺已公開宣布畢業後的開票日節目中交談；節目內柏木提到她早已聽過該決定，並在渡辺談及結果時落淚。這是公司對公開節目的新聞敘述，不用來推斷兩人的私人關係細節，也不能改寫成任何成員對玩家的私人對話。',
    source_ids: [sourceIds[1]], event_date: '2017-06-17', known_since: '2017-06-17', date_precision: 'same-day public-program report',
    verification_status: 'public_program_content_reported_by_streaming_company',
    scope: 'Paraphrase only; retain this as public media content and separate it from the earlier graduation announcement and election result records.',
  },
];

const scheduledEvent = {
  id: plannedId, generation: null, member_ids: [], member_names_ja: [], event_date: '2017-06-17T16:00/2017-06-17T22:00', known_since: '2017-06-12T15:05+09:00',
  kind: 'announced_election_backstage_showroom_stream_schedule', title: '預告中的開票日雙屏直播：SHOWROOM裏生配信SP',
  source_ids: [sourceIds[0]], claim_ids: [claimIds[0], claimIds[1]], verification_status: 'Official scheduled programme with access notes; as-run details are carried separately in the completed-event record.',
  actual_attendance: 'At announcement time, six-hour time window and guest format were planned. Not all ranked members were promised a slot and network interruptions were explicitly possible.',
  playability: 'research_only; a fictional viewer might plan a living-room TV plus phone/PC feed, watch only one screen, catch the first half before a shift, or ignore the reminder. This is a planned route, not a universal broadcast-reception or player-access claim.',
  access: { planned_window_jst: '2017-06-17T16:00+09:00/2017-06-17T22:00+09:00', television_special_planned_from: '2017-06-17T19:00+09:00', two_screen_route: 'announced suggestion only; as-run synchronization unverified',
    view_only_registration_required: false, account_required_for_comments_or_gifts: true, overseas_eligibility: 'not specified beyond the general description 「日本等」', all_ranked_members_guaranteed: false, interruption_caveat: true },
  related_event_ids: ['akb-2017-okinawa-election-outdoor-event-cancelled-2017-06-17', 'akb-2017-49th-election-private-count-and-theater-viewing-2017-06-17', asRunId],
  scope_note: 'Keep schedule announcement, completed lobby stream, cancelled beach concert/public audience event, and the count event itself separate. View-only access and account-enabled interaction are different paths; no individual player viewing is inferred.',
};
const asRunEvent = {
  id: asRunId, generation: null, member_ids: people.map((p) => p.id), member_names_ja: people.map((p) => p.name), event_date: '2017-06-17T16:00/2017-06-17T22:00', known_since: '2017-06-17',
  kind: 'completed_six_hour_election_backstage_showroom_stream', title: '海灘外的另一個現場：公民館大廳六小時裏生配信',
  source_ids: [sourceIds[1]], claim_ids: [claimIds[2], claimIds[3], claimIds[4]], verification_status: 'Same-day platform-company report describes the completed six-hour stream, changed venue, named host and selected named guests.',
  actual_attendance: 'The company reports the completed 16:00–22:00 broadcast from the lobby of 豊見城市中央公民館 and names seven AKB48/NGT48 public participants. No complete ranked-member guest list, viewing count or individual fan register is provided.',
  playability: 'research_only; the stream creates an alternative public window after the weather-driven venue change: a nearby fan can listen from home instead of travelling, a remote viewer can watch without registering, or an account holder can comment. A two-screen TV/phone option was announced but not verified as-run. A shift worker can catch one segment or skip the six-hour window; no official archive/replay is established here.',
  participant_context: people.map((p) => ({ member_id: p.id, member_name_ja: p.name, cohort: p.cohort, role: p.role, source_confirms_public_appearance: true })),
  access: { completed_window_jst: '2017-06-17T16:00+09:00/2017-06-17T22:00+09:00', venue_after_weather_change: '豊見城市中央公民館 ロビー', viewer_only_registration_required: false,
    comment_or_gift_requires_account: true, TV_co_view_at_19: 'planned in advance; synchronization/as-run not independently verified', live_archive_or_replay_verified: false,
    unique_viewers: null, complete_guest_roster: null, overseas_access: 'unknown' },
  related_event_ids: [plannedId, 'akb-2017-okinawa-election-outdoor-event-cancelled-2017-06-17', 'akb-2017-49th-election-private-count-and-theater-viewing-2017-06-17', 'akb-2017-49th-election-final-results-2017-06-17'],
  scope_note: 'The company’s same-day article is a reported as-run source, not an independently archived video; all guest visit windows, audience size and player attendance remain unknown. Public remarks stay attributed to that report; no private member-to-player dialogue is invented.',
};

sources.push(...newSources); claims.push(...newClaims); events.push(scheduledEvent, asRunEvent);
const rows = [];
const memberCandidates = [];
for (let i = 0; i < people.length; i += 1) {
  const p = people[i], id = memberCandidateIds[i];
  const member = coverage.members.find((row) => row.id === p.id && row.name_ja === p.name);
  const year = coverage.member_years.find((row) => row.member_id === p.id && row.year === 2017);
  const stagedMember = staged.find((row) => row.id === p.id);
  assert(member && year && year.counted_topic_count === (p.name === '柏木由紀' ? 2 : p.name === '峯岸みなみ' ? 2 : 1)
    && member.membership_years_verified.includes(2017), `Expected existing 2017 source-supported person-year for ${p.name}.`);
  assert(!member.member_event_candidates.some((row) => row.topic_group === topic), `H433 topic already exists for ${p.name}.`);
  const citedClaims = p.name === '柏木由紀' || p.name === '渡辺麻友' ? [claimIds[3], claimIds[4]] : [claimIds[3]];
  const candidate = {
    id, generation: p.generation, cohort: p.cohort, member_id: p.id, member_name_ja: p.name, event_date: '2017-06-17', known_since: '2017-06-17',
    kind: p.kind, topic_group: topic, related_event_id: asRunId, source_ids: [sourceIds[1], 'AKB15-S103'], claim_ids: citedClaims,
    verification_status: `SHOWROOM株式会社 same-day as-run report names ${p.name} in the completed broadcast; one date-specific public-work slice, not a continuous membership interval.`,
    content_sensitivity: 'public_program_appearance_and_attributed_public_comments', member_year_counted: true,
    playability: 'research_only; possible player exposure depends on schedule, device, media access and whether they chose the stream; no viewer identity, private interaction or personal response is inferred.',
    date_precision: 'same-day company as-run report dated 2017-06-17; exact guest appearance minute unknown',
    scope_note: `${p.name} is one of the named public participants listed by the source. ${p.role}; do not treat the reported quote or host role as a real member speaking to the player. One shared ${topic} annual topic; not a complete interview log or full-year activity claim.`,
  };
  memberCandidates.push(candidate); memberEvents.push(candidate);
  const beforeMeets = year.counted_topic_count >= year.required_topic_count;
  year.counted_topic_count += 1; addUnique(year.counted_topic_ids, topic); addUnique(year.interval_source_ids, sourceIds[1]);
  year.supporting_date_facts.push({ fact_type: 'date_specific_public_activity_presence', date_value: '2017-06-17', source_ids: [sourceIds[1]],
    status: `SHOWROOM株式会社 same-day as-run report names ${p.name} as host/guest in the completed public stream; exact accession/departure and continuous activity interval are not inferred.`,
    interpretation: 'One date-specific public-work presence only; not player attendance, a private interaction, or an additional member-year.' });
  const afterMeets = year.counted_topic_count >= year.required_topic_count;
  if (beforeMeets !== afterMeets) rows.push({ member_id: p.id, beforeMeets, afterMeets });
  year.coverage_status = afterMeets ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = afterMeets ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';

  member.membership_intervals_verified.push({ valid_from: null, valid_to: null, activity_presence_at: '2017-06-17',
    interval_type: 'date-specific public appearance as host/guest in completed election-day SHOWROOM stream; no continuous membership inferred',
    source_ids: [sourceIds[1]], verification_status: 'same-day platform-company as-run report names the participant in the completed public stream; formal membership boundaries remain separate and unchanged.',
    scope: 'One public-work date only; does not imply exact joining/departure dates, attendance at the physical count hall, or player access.' });
  addUnique(member.source_ids, sourceIds[1]);
  member.coverage_status_by_year['2017'] = year.coverage_status;
  member.event_count_by_verified_year = { ...(member.event_count_by_verified_year ?? {}), 2017: (member.event_count_by_verified_year?.['2017'] ?? 0) + 1 };
  member.member_event_candidates.push({ id, event_date: '2017-06-17', event_year: 2017, kind: candidate.kind, topic_group: topic,
    source_ids: candidate.source_ids, verification_status: candidate.verification_status, counted_toward_member_year_target: true });
  if (stagedMember) addUnique(stagedMember.source_ids, sourceIds[1]);

  const cohort = coverage.cohorts.find((row) => row.cohort_label === p.cohort);
  const rosterCohort = roster.cohorts.find((row) => row.cohort_label === p.cohort);
  assert(cohort && rosterCohort, `Missing unified cohort path for ${p.cohort}.`);
  cohort.member_event_candidate_record_count += 1; cohort.source_event_record_count += 1;
  addUnique(cohort.source_event_record_ids, asRunId); cohort.member_event_candidate_ids.push(id);
  rosterCohort.date_specific_presence_fact_count += 1;
  roster.date_evidence.push({ member_id: p.id, cohort_label: p.cohort, cohort_path_labels: [p.cohort],
    fact_type: 'date_specific_public_activity_presence', date_value: '2017-06-17', date_precision: 'day', source_ids: [sourceIds[1]],
    status: `SHOWROOM株式会社 same-day as-run report names ${p.name} as host/guest in the completed election-day broadcast; selected guest only, not a full cohort roster.`,
    interpretation: 'Adds one public-work date to an already existing source-supported 2017 year; it does not add a member-year, exact service interval, physical attendance or player exposure.' });
}
coverage.counts.source_member_event_candidate_rows += memberCandidates.length;
coverage.counts.member_years_meeting_assigned_topic_target += rows.filter((row) => row.afterMeets).length - rows.filter((row) => row.beforeMeets).length;
coverage.counts.member_years_below_assigned_topic_target -= rows.filter((row) => row.afterMeets).length - rows.filter((row) => row.beforeMeets).length;
roster.counts.member_date_evidence_facts += people.length; roster.counts.date_specific_presence_fact_count += people.length;

const matrixRow = {
  id: batch, subject: '2017開票日SHOWROOM裏生配信：天候改場、雙屏預告與柏木由紀等具名公開訪談',
  year_range: '2017-06-12 to 2017-06-17', claim_ids: [...claimIds, 'AKB15-C112'], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'Two SHOWROOM company releases separate the June 12 schedule announcement from the June 17 completed six-hour stream. The as-run report documents the typhoon-related move to 豊見城市中央公民館 lobby and names seven AKB/NGT participants, supporting seven shared 2017 public-work topics already in the year table. The full guest roster, exact visit times, television synchronization, audience size, overseas access and viewer behavior remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Do not collapse the announced beach/count event, H430 cancellation, moved civic-hall count, lobby stream and Fuji TV broadcast into one identical access path. Treat 19:00 two-screen viewing as an announcement only. The same-day company release reports the stream as completed and names seven people; it does not provide the complete guest list or unique viewers. Add one shared 2017 topic and one date-presence fact for each explicitly named person to existing year rows only; preserve exact membership intervals and unknown full denominators. A fictional fan may watch without registering, comment with a free account, choose one screen, catch only part of the six-hour window, or miss it because of shift work/travel; these are design possibilities, not as-run viewer evidence. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [
    ...sourceIds.map((id) => `data/research/2026-10-25-akb-milestones/sources.json#${id}`), ...claimIds.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    ...[plannedId, asRunId].map((id) => `data/research/2026-10-25-akb-milestones/events.json#${id}`),
    ...memberCandidateIds.map((id) => `data/research/2026-10-25-akb-milestones/member-events.json#${id}`),
    'data/research/2026-10-25-member-chronology/member-year-coverage.json#2017-source-supported-presence-slices',
  ],
  partial_mechanism_verified: false, tested_engine: null,
  note: 'This batch adds seven named date-specific public-work topics to already known 2017 person-years and no identities or new years. It does not claim the entire 1–22 cohort matrix is complete or that any authored encounter is playable.',
};
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.latest_research_batch = batch; summary.latest_research_batch_date = '2026-11-17';
Object.assign(summary, {
  latest_batch_sources_added: 2, latest_batch_claims_added: 5, latest_batch_group_events_added: 2, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 7, latest_batch_member_event_candidates_added: 7, latest_batch_member_years_added: 0,
  latest_batch_new_member_years: 0, latest_batch_member_years_updated: 7, latest_batch_identity_records_added: 0,
  latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: 7, latest_batch_date_evidence_facts_added: 7,
  latest_batch_date_evidence_rows_added: 7, latest_batch_runtime_changed: false, latest_batch_runtime_changes: 0,
  latest_batch_completed_member_topics: 7, latest_batch_completed_member_topic_names: '柏木由紀、峯岸みなみ、高橋朱里、岡田奈々、横山由依、渡辺麻友、荻野由佳（各2017年新增1個具來源共享topic）',
  latest_batch_topic_counts: { [topic]: 7 }, latest_batch_topic_counts_by_member: Object.fromEntries(people.map((p) => [p.name, { '2017': 1 }])),
  latest_batch_member_event_candidates_counted: 7, latest_batch_member_event_candidates_count: 7,
  latest_batch_counts: { sources: 2, claims: 5, group_events_added: 2, group_events_updated: 0, member_event_rows_added: 7,
    member_event_candidates_added: 7, member_event_candidates_updated: 0, member_years_added: 0, member_years_updated: 7,
    identities_added: 0, date_presence_facts_added: 7, date_evidence_rows_added: 7, matrix_rows_added: 1,
    annual_topic_counts_added: 7, scoped_roster_count_records_added: 0, unresolved_identity_candidates_promoted: 0 },
  latest_batch_scoped_count_records_added: 0,
});
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.h433_sources_added = 2; summary.h433_claims_added = 5; summary.h433_group_events_added = 2; summary.h433_member_candidates_added = 7;
summary.h433_member_years_added = 0; summary.h433_member_years_updated = 7; summary.h433_date_presence_facts_added = 7;
summary.h433_runtime_changed = false; summary.h433_matrix_rows_added = 1;
summary.latest_batch_note = 'SHOWROOM’s June 12 preview and June 17 same-day as-run company report are separated. The completed six-hour stream moved to the 豊見城市中央公民館 lobby after the typhoon-related venue change; a 19:00 Fuji TV two-screen route remained an announcement, not verified as-run. Seven source-named 2017 public-work presences (柏木由紀, 峯岸みなみ, 高橋朱里, 岡田奈々, 横山由依, 渡辺麻友, 荻野由佳) add one shared annual topic each to existing year rows; no new years or identities. Full guest list, audience, playback and overseas access remain unknown. Research-only.';
summary.latest_batch_source_note = summary.latest_batch_note; summary.latest_research_batch_note = summary.latest_batch_note; summary.latest_batch = summary.latest_batch_note;
summary.member_year_coverage = { ...(summary.member_year_coverage ?? {}), known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target, verified_member_year_denominator: null };

const report = `# H433｜2017開票日SHOWROOM裏配信：改場後的另一個現場（2026-11-17）

## 預告與實際播出分開

- SHOWROOM株式会社6月12日預告：6月17日16:00–22:00計劃在總選舉會場設裏生配信，由柏木由紀與Top Lead主持，排名成員到場分享；公告特別說並非所有入選者都會登場，也可能因網絡問題中斷。[6月12日預告](https://prtimes.jp/main/html/rd/p/000000017.000026205.html)
- 預告建議19:00富士電視台特番與SHOWROOM雙屏同步。它也寫明只看直播不用註冊；如要留言／送禮才需免費帳戶。當時平台服務地域只概括寫「日本等」，不能因此推定香港、台灣或其他地區一定能看；數據流量及海外帳戶資格亦沒有查明。
- SHOWROOM於6月17日同日發布as-run報道，確認節目從16:00到22:00播出。颱風令開票活動場地改至豊見城市中央公民館，裏配信亦改在大廳進行。這是已完成的線上節目，不能和被取消的海灘演唱會、取消的觀眾席開票活動，或公民館內進行的無觀眾開票合併成同一場活動。[6月17日as-run報道](https://prtimes.jp/a/?c=26205&f=d26205-23-pdf-0.pdf&r=23)
- 同日報道具名寫出柏木由紀，以及到場發言的峯岸みなみ、高橋朱里、岡田奈々、横山由依、渡辺麻友、荻野由佳。這是來源點到的七人，不是完整嘉賓名單。選舉名次與官方結果核對：荻野第5、渡辺第2、峯岸第19、高橋第11、岡田第9、横山第7；柏木是主持而非該屆候選人。報道亦記錄柏木與渡辺就已公開的畢業消息交談，屬公開節目內容，不能轉成成員對玩家的私人對白。

## 玩家遭遇可以怎樣長出來（research-only 草稿）

這條故事線不要求玩家到沖繩。原定旅行者先收到天候改場消息；出行／住宿後果仍按H430已記錄的可核範圍處理，不自行承諾退款。另一位玩家可能在家打開SHOWROOM，旁邊用電視看預定19:00的富士特番；只有一部手機的人則要決定看正式畫面、聽裏配信訪談，或來回切換。對海外玩家，節目頁的「日本等」不等於可用保證，未核實時可以只從翌日報道認識這段內容。

六小時不是六小時打卡任務。學生可能只趕上開票前後，餐飲輪班者可能在交更前看一小段，照顧家庭的人可以完全錯過；玩家可以只看、登入後留言、轉看電視、請同事摘要、略過或日後再接觸。遊戲可以把「當晚在忙、隔天先知道某成員來過後台」變成延遲記憶，但不可保證有回放、不可把報道聲稱的片段當玩家親歷，也不可因沒有課金或沒有守足六小時扣粉絲值。

這一夜也讓上一個SHOWROOM榜與線下總選舉形成幾種不同的參與方式：前幾週的免費星／留言榜、當天的公開開票、後台來賓說話、電視特番、因天候取消的現場觀眾路線。它們可以讓玩家把「活動排名」「選舉投票」「到場」「觀看」分開理解；不應用一個總分把所有支持者排高低。

## 成員矩陣與驗收

- 新增7筆具來源的2017共享公開工作題材：柏木由紀、峯岸みなみ、高橋朱里、岡田奈々、横山由依、渡辺麻友、荻野由佳。每人只計同一個H433 topic group；不增加人年，只為既有2017列各加一個來源支持的公開活動presence。高橋、岡田、横山、渡辺、荻野各由1題升至2題；柏木由紀由2/8、峯岸みなみ由2/5升至3題，仍低於非強制參考線；不據此判斷人氣或個人代表性。
- 本批新增2來源／5主張／2群體事件／7成員候選及7日期presence；0新身份／0新人年。全庫1,754來源／1,789主張／1,316群體事件／4,535成員候選；421身份／1,125已知來源人年（完整分母unknown）／2,999日期事實。矩陣421列／420檢查／403 gap／16 partial／2 reference-only／0 full。
- 指定驗收器預期440/440 PASS；資料／矩陣／0.11凍結檢查不等於runtime、存檔、replay、browser實玩。本批research-only，v0.11未改。
- 未知：完整嘉賓名單、各成員進出節目時間、直播獨立觀看人數、海外實際收視資格、19:00雙屏安排的as-run、直播回看入口與玩家實際觀看。
`;

const validatorText = readText(files.validator);
const latestCases = (validatorText.match(/'H432'\]\.includes\(researchSummary\.latest_research_batch\)/g) ?? []).length;
assert(latestCases >= 25, `Expected historical latest-batch acceptance lists to retain; found ${latestCases}.`);
let nextValidator = validatorText.replaceAll("'H432'].includes(researchSummary.latest_research_batch)", "'H432','H433'].includes(researchSummary.latest_research_batch)");
const h432Start = nextValidator.indexOf("check('H432 documents the 2017 SHOWROOM campaign without conflating points, ballots, presence or player access',()=>{");
const h432End = nextValidator.indexOf('\n});', h432Start);
assert(h432Start >= 0 && h432End > h432Start, 'Could not isolate the existing H432 validator block.');
let h432Block = nextValidator.slice(h432Start, h432End + 4);
for (const [before, after] of [
  ['researchSummary.member_event_candidates===4528', 'researchSummary.member_event_candidates>=4528'],
  ['memberRosterRegister.counts.member_date_evidence_facts===2992', 'memberRosterRegister.counts.member_date_evidence_facts>=2992'],
  ['researchSummary.sources===1752', 'researchSummary.sources>=1752'],
  ['researchSummary.claims===1784', 'researchSummary.claims>=1784'],
  ['researchSummary.group_event_research_rows===1314', 'researchSummary.group_event_research_rows>=1314'],
  ['historyMatrix.counts.rows===420', 'historyMatrix.counts.rows>=420'],
  ['historyMatrix.counts.checks===419', 'historyMatrix.counts.checks>=419'],
  ['historyMatrix.counts.gap===402', 'historyMatrix.counts.gap>=402'],
  ["researchSummary.latest_research_batch==='H432'", "['H432','H433'].includes(researchSummary.latest_research_batch)"],
]) {
  assert(h432Block.includes(before), `Expected H432 historical assertion not found: ${before}`);
  h432Block = h432Block.replace(before, after);
}
nextValidator = nextValidator.slice(0, h432Start) + h432Block + nextValidator.slice(h432End + 4);
const h433Validator = `check('H433 separates the planned and completed election-day SHOWROOM stream and adds sourced member-year topics',()=>{
 const ids=${JSON.stringify(sourceIds)},cids=${JSON.stringify(claimIds)},eids=${JSON.stringify([plannedId,asRunId])},mids=${JSON.stringify(memberCandidateIds)};
 const src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id)),ev=eids.map(id=>groupEvents.find(x=>x.id===id)),rows=mids.map(id=>memberEvents.find(x=>x.id===id));
 const planned=ev[0],actual=ev[1],matrixRow=historyMatrix.rows.find(x=>x.id==='H433'),report=readFileSync(resolve(root,'${files.report}'),'utf8');
 requireValue(src.length===2&&src[0]?.published_at==='2017-06-12T15:05+09:00'&&src[1]?.published_at==='2017-06-17'&&src[1]?.source_level==='A_company_same_day_as_run_program_report','H433 must distinguish the dated advance notice from the same-day as-run company report.');
 requireValue(cls.length===5&&cls[0]?.claim.includes('預定')&&cls[1]?.claim.includes('只觀看不需註冊')&&cls[2]?.claim.includes('實際')&&cls[2]?.claim.includes('公民館大廳')&&cls[3]?.claim.includes('六位AKB48')&&cls[4]?.claim.includes('公開節目'),'H433 claims must preserve announcement, access, venue change, named attendance and attributed public-program boundaries.');
 requireValue(planned?.known_since==='2017-06-12T15:05+09:00'&&planned.access?.view_only_registration_required===false&&planned.access?.two_screen_route.includes('announcement')&&actual?.known_since==='2017-06-17'&&actual.access?.overseas_access==='unknown'&&actual.access?.live_archive_or_replay_verified===false,'H433 must keep planned TV synchronization and unverified replay/overseas access separate from the completed stream.');
 requireValue(actual?.member_ids.length===7&&rows.length===7&&rows.every(x=>x?.member_year_counted===true&&x.topic_group==='akb_2017_election_backstage_showroom'&&x.related_event_id===actual.id),'H433 must link only seven source-named public participants and count one shared topic each.');
 const names=['柏木由紀','峯岸みなみ','高橋朱里','岡田奈々','横山由依','渡辺麻友','荻野由佳'];
 requireValue(names.every(n=>actual.member_names_ja.includes(n)&&coverage.member_years.find(y=>y.name_ja===n&&y.year===2017)?.counted_topic_ids.includes('akb_2017_election_backstage_showroom')),'H433 named guest evidence must reach the same existing 2017 member-year rows.');
 requireValue(coverage.counts.known_verified_member_year_records===1125&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2999&&coverage.counts.source_member_event_candidate_rows===4535&&rows.every(x=>memberRosterRegister.date_evidence.some(d=>d.member_id===x.member_id&&d.date_value==='2017-06-17'&&d.source_ids.includes('AKB15-S1756'))),'H433 must add seven date facts and candidate rows without creating new member-years or a complete denominator.');
 requireValue(matrixRow?.runtime_status==='gap'&&matrixRow.runtime_verified===false&&matrixRow.partial_mechanism_verified===false&&report.includes('research-only 草稿')&&report.includes('不是完整嘉賓名單')&&researchSummary.sources===1754&&researchSummary.claims===1789&&researchSummary.group_event_research_rows===1316&&researchSummary.member_event_candidates===4535&&historyMatrix.counts.rows===421&&historyMatrix.counts.checks===420&&historyMatrix.counts.gap===403&&researchSummary.latest_research_batch==='H433'&&researchSummary.latest_batch_runtime_changed===false,'H433 totals and research-only status must reconcile.');
});
\n`;
const h432Anchor = "check('H432 documents the 2017 SHOWROOM campaign without conflating points, ballots, presence or player access',()=>{";
assert(nextValidator.includes(h432Anchor), 'H432 validator insertion anchor missing.');
nextValidator = nextValidator.replace(h432Anchor, h433Validator + h432Anchor);

writeJson(files.sources, sources); writeJson(files.claims, claims); writeJson(files.events, events); writeJson(files.memberEvents, memberEvents);
writeJson(files.coverage, coverage); writeJson(files.roster, roster); writeJson(files.staged, staged); writeJson(files.summary, summary); writeJson(files.matrix, matrix);
writeText(files.report, report); writeText(files.validator, nextValidator);
const h433Line = '- [x] H433｜2017開票日SHOWROOM裏配信：新增2來源／5主張／2群體事件／7名具名參與者共享題材及7日期presence；0新增身份／人年。分開記錄6月12日雙屏預告與17日同日as-run報道：颱風改場後，六小時配信移至豊見城市中央公民館大廳。只看不需帳戶、留言需免費帳戶；海外資格、完整嘉賓表、雙屏as-run、回放和觀眾數unknown。七人既有2017人年各加一題；五人達到非強制2題參考，柏木由紀3/8、峯岸みなみ3/5。全庫1,754來源／1,789主張／1,316群體事件／4,535成員候選；421身份／1,125已知人年（分母unknown）／2,999日期事實；矩陣421／420／403 gap／16 partial／2 reference-only／0 full。指定研究驗收器預期440/440 PASS，結果待執行；research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H433](docs/research/akb-2017-election-backstage-showroom-as-run-h433.md)。\n';
let text = readText(files.readme); text = prependAfter(text, '# AKB48 オタクの一生 — 專案入口\n', `\n${h433Line}`, 'README title anchor missing.'); writeText(files.readme, text);
for (const [path, anchor] of [[files.progress, '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-17）\n'],
  [files.tasks, '# TASKS.md — Codex 全專案執行路線圖\n'], [files.reportIndex, '# 《AKB48 オタクの一生》企劃研究：讓不同起點長出不同人生\n']]) {
  text = readText(path); text = prependAfter(text, anchor, `\n${h433Line}`, `Heading anchor missing in ${path}`); writeText(path, text);
}
text = readText(files.inventory);
text = prependAfter(text, '# R15 Source Inventory\n', `\n> H433新增SHOWROOM株式会社的開播預告及同日as-run新聞稿；僅保存metadata與意譯。\n| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n| AKB15-S1755 | SHOWROOM株式会社 2017-06-12開播預告 | https://prtimes.jp/main/html/rd/p/000000017.000026205.html | 16:00–22:00預定、柏木由紀／Top Lead、雙屏計劃及登入界線 |\n| AKB15-S1756 | SHOWROOM株式会社 2017-06-17 as-run PDF | https://prtimes.jp/a/?c=26205&f=d26205-23-pdf-0.pdf&r=23 | 六小時完成播出、公民館大廳、具名訪談成員；非完整嘉賓表 |\n`, 'Inventory heading anchor missing.'); writeText(files.inventory, text);
text = readText(files.handoff); text = prependAfter(text, '# CODEX_HANDOFF — R15／v0.12.0（2026-11-17）\n', `\n## Latest checkpoint — H433\n- SHOWROOM’s June 12 schedule and June 17 same-day as-run release are indexed separately. The six-hour broadcast completed from the lobby at 豊見城市中央公民館 after the typhoon-related venue move. Seven named participants (柏木由紀, 峯岸みなみ, 高橋朱里, 岡田奈々, 横山由依, 渡辺麻友, 荻野由佳) receive one shared 2017 topic/date presence each on existing member-year rows; no new year or identity. The planned Fuji TV two-screen route is not verified as-run; guest times, full roster, audience, replay and overseas access remain unknown.\n- Totals: 1754 sources / 1789 claims / 1316 group records / 4535 member candidates; 421 identities / 1125 known member-years / denominator unknown / 2999 date facts. Matrix 421 / 420 / 403 / 16 partial / 2 reference-only / 0 full. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n- Required research verifier expected 440 checks; run node scripts/validate-r15-research.mjs and update the actual result.\n\n## Previous checkpoint — H432\n`, 'Handoff title anchor missing.'); writeText(files.handoff, text);
text = readText(files.debug); text = prependAfter(text, '# DEBUG_HANDOFF — R15／v0.12.0（2026-11-17）', `\n## Current checkpoint — after H433\n- Added two sources, five claims, two group events and seven source-named member candidates/date-presence facts, all attached to existing 2017 member-year rows. No identities, years, runtime behavior, replay access or player attendance added.\n- The planned 19:00 TV/SHOWROOM co-view remains announcement-only. The same-day report confirms the completed stream in the moved venue; the full guest list, exact appearance times, unique audience and international access are unknown.\n- Research verifier expected 440 checks; run only the designated research validator.\n`, 'Debug handoff title anchor missing.'); writeText(files.debug, text);

console.log(JSON.stringify({ batch, backup, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length,
  memberYears: coverage.counts.known_verified_member_year_records, memberDateEvidenceFacts: roster.date_evidence.length, targetTransitions: rows, matrix: matrix.counts }, null, 2));
