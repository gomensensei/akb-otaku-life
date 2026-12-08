import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  summary: 'output/r15-summary.json',
  validation: 'output/r15/research-validation.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const reportPath = 'docs/research/akb-2022-2023-18th-audition-last-challenge-h479.md';
const docPaths = ['PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const backup = 'output/r15/backups/H479-2026-11-18-preapply';
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, value) => writeFileSync(resolve(root, p), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (ok, message) => { if (!ok) throw new Error(message); };

const sources = json(P.sources);
const claims = json(P.claims);
const events = json(P.events);
const memberEvents = json(P.members);
const summary = json(P.summary);
const matrix = json(P.matrix);
must(summary.latest_research_batch === 'H478' && summary.h478_validated === true, 'H479 requires finalized H478.');
must(sources.length === 2019 && claims.length === 2122 && events.length === 1523 && memberEvents.length === 5354, 'H479 baseline source/event totals changed.');
must(matrix.counts.rows === 466 && matrix.counts.checks === 465 && matrix.counts.gap === 448, 'H479 acceptance-matrix baseline changed.');
must(!existsSync(resolve(root, backup)) && !existsSync(resolve(root, reportPath)), 'H479 backup or report already exists; inspect before retrying.');

const eventId = 'akb-2022-18th-generation-audition-last-challenge';
const revealId = 'akb-2023-18th-public-introduction';
must(!events.some((row) => row.id === eventId), `Duplicate event ${eventId}.`);
must(['AKB15-S2022','AKB15-S2023','AKB15-S2024','AKB15-S2025','AKB15-S2026','AKB15-S2027'].every((id) => !sources.some((row) => row.id === id)), 'An H479 source ID already exists.');
must(['AKB15-C2130','AKB15-C2131','AKB15-C2132','AKB15-C2133','AKB15-C2134','AKB15-C2135'].every((id) => !claims.some((row) => row.id === id)), 'An H479 claim ID already exists.');
const reveal = events.find((row) => row.id === revealId);
must(reveal && reveal.member_names_ja.length === 8, 'H479 requires the existing eight-name 18期 public-introduction record.');

const touch = [...Object.values(P), ...docPaths];
const backupRoot = resolve(root, backup);
mkdirSync(backupRoot, { recursive: true });
for (const p of touch) {
  const dest = resolve(backupRoot, p);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(resolve(root, p), dest);
}

const newSources = [
  {
    id: 'AKB15-S2022', title: 'AKB48官方：第18期生徵選公告（官方新聞索引可見；原詳細頁現404）',
    url: 'https://www.akb48.co.jp/news/detailpage/153606557', published_at: '2022-10-09',
    publication_date_status: 'Official news archive lists the announcement on 2022-10-09; original detail URL returned 404 when opened on 2026-11-18.',
    retrieval_status: 'official_archive_entry_seen_detail_page_404', retrieved_at: '2026-11-18',
    source_level: 'A_official_archived_news_listing_with_unavailable_detail',
    observed_via: 'AKB48 official news archive lists 「AKB48 第18期生オーディション」 on 2022-10-09 and links the original detail page. The detail page returned 404. Use the official archive only for title/date and contemporaneous 日刊スポーツ for announcement context and reported schedule; do not present unavailable eligibility terms as recovered.',
    content_sensitivity: 'public_group_audition_announcement',
    rights_status: 'Factual schedule metadata and paraphrase only; no application forms, candidate profiles or images copied.',
    claims: ['AKB15-C2130'],
  },
  {
    id: 'AKB15-S2023', title: '日刊スポーツ：18期生オーディション発表と17期生の反応',
    url: 'https://www.nikkansports.com/entertainment/news/202210090001408.html', published_at: '2022-10-09',
    publication_date_status: 'Same-day report dated 2022-10-09 18:48; directly opened.',
    retrieval_status: 'directly_opened_same_day_report', retrieved_at: '2026-11-18',
    source_level: 'B_contemporaneous_as_run_and_attributed_member_comments',
    observed_via: 'Reports the audition announcement during 柏木由紀-producer concert 「僕はずっと忘れない」 at 日本武道館, opening of applications at 20:00 and close on 2022-11-19. It says some 17期 trainees cried at the announcement and attributes welcoming comments to 柏木由紀 and 向井地美音. These are this report’s named scene and attributed comments, not universal member or fan reactions.',
    content_sensitivity: 'public_group_event_and_attributed_member_comments',
    rights_status: 'Factual schedule and paraphrase only; no complete interview text or photographs copied.',
    claims: ['AKB15-C2130','AKB15-C2131'],
  },
  {
    id: 'AKB15-S2024', title: 'AKB48官方：「THE LAST CHALLENGE」最後追加徵選路徑與日程',
    url: 'https://www.akb48.co.jp/news/detailpage/170280544', published_at: '2022-12-21',
    publication_date_status: 'Official notice dated 2022-12-21; directly opened.',
    retrieval_status: 'directly_opened_official_notice', retrieved_at: '2026-11-18',
    source_level: 'A_official_audition_route_announcement',
    observed_via: 'The official notice states applicants who missed the regular deadline or were unsuccessful in rounds 1–3 could try this additional route if they met the audition requirements. It gives entry, preliminary and final windows and says high finishers can receive a fourth-round seed; the notice does not make the player a candidate or guarantee selection.',
    content_sensitivity: 'public_audition_route_and_schedule',
    rights_status: 'Factual dates and rules paraphrased; no applicant data copied.',
    claims: ['AKB15-C2132'],
  },
  {
    id: 'AKB15-S2025', title: 'SHOWROOM官方：第18期「THE LAST CHALLENGE」預選規則',
    url: 'https://www.showroom-live.com/event/akb48_18th_yosen?block_id=3702', published_at: '2023-01-05',
    publication_date_status: 'Official event page with event dates and rule updates; directly opened on 2026-11-18.',
    retrieval_status: 'directly_opened_platform_event_page', retrieved_at: '2026-11-18',
    source_level: 'A_platform_event_rules_and_time_window',
    observed_via: 'The event-detail block states Japan-time preliminary dates 2023-01-05 17:00 to 2023-01-09 19:59, with the top three in each block and several judge awards advancing. It limits participants to three streams per day and two hours total, with age-bounded end times. The page header also displays a timezone-converted range; the directly stated JST details and the AKB official notice are used. Names and personal outcomes of audition users are not retained.',
    content_sensitivity: 'public_platform_audition_rules',
    rights_status: 'Event structure, timing and paraphrased rules only; no entrant names, user handles, comments or images copied.',
    claims: ['AKB15-C2133'],
  },
  {
    id: 'AKB15-S2026', title: 'SHOWROOM官方：第18期「THE LAST CHALLENGE」決選與後續審查規則',
    url: 'https://www.showroom-live.com/event/akb48_18th_last', published_at: '2023-01-11',
    publication_date_status: 'Official event page with final-round schedule and post-event notice; directly opened on 2026-11-18.',
    retrieval_status: 'directly_opened_platform_event_page', retrieved_at: '2026-11-18',
    source_level: 'A_platform_event_rules_and_post_event_notices',
    observed_via: 'The page states the final runs 2023-01-11 to 2023-01-17 19:59 JST. Top three and several judge-award recipients may obtain a fourth-round seed; it lists the fourth and final in-person rounds as scheduled for Jan 21 and Jan 28 in Tokyo and says candidates pay their own travel/accommodation. It includes one obviously inconsistent response deadline of 2022-01-19; that malformed date is excluded and flagged. It does not establish who later became an 18期 member.',
    content_sensitivity: 'public_platform_audition_rules_and_notice',
    rights_status: 'Factual rules and schedule paraphrased; individual audition-user names/results omitted.',
    claims: ['AKB15-C2134'],
  },
  {
    id: 'AKB15-S2027', title: 'ORICON：18期研究生公開亮相與個別自我介紹',
    url: 'https://www.oricon.co.jp/news/2274653/full/', published_at: '2023-04-09',
    publication_date_status: 'Same-day report dated 2023-04-09 15:00; directly opened.',
    retrieval_status: 'directly_opened_same_day_roster_and_profile_report', retrieved_at: '2026-11-18',
    source_level: 'B_contemporaneous_as_run_roster_and_member_self_introductions',
    observed_via: 'Names the eight 18期研究生 and reports their ages on the publication date plus their own public introduction remarks about joining AKB48, theater aspiration, singing, dancing and future effort. Those statements are public self-introductions in that report, not verified private personality or fan-specific interaction; ages are dated snapshots. It does not identify which members used the separate SHOWROOM last-chance route.',
    content_sensitivity: 'public_member_roster_age_snapshot_and_attributed_statements',
    rights_status: 'Factual names and dated age metadata with short paraphrases only; no full introductions, photos or article text copied.',
    claims: ['AKB15-C2135'],
  },
];
const newClaims = [
  {
    id: 'AKB15-C2130',
    claim: 'AKB48於2022-10-09在日本武道館的柏木由紀製作演唱會「僕はずっと忘れない」安可環節公布第18期生徵選；日刊スポーツ當日報道報名由當晚20:00開始，11月19日截止，並稱最終審查預定於翌年1月28日。官方新聞索引保留同日公告標題，但原詳細頁於2026-11-18直連回傳404；目前不把失效頁面中的申請資格或逐輪日程當成已恢復資料。',
    source_ids: ['AKB15-S2022','AKB15-S2023'], event_date: '2022-10-09/2022-11-19/2023-01-28', known_since: '2022-10-09',
    date_precision: 'official archive date plus same-day press report; later final date was a scheduled date',
    verification_status: 'official archive listing plus directly opened contemporaneous report; original official detail page unavailable',
    scope: 'Announcement, application window and reported intended final review are distinct from selection and public introduction. The final review date is schedule reporting, not proof of the review as-run.',
    content_sensitivity: 'public_group_audition_announcement',
  },
  {
    id: 'AKB15-C2131',
    claim: '日刊スポーツ報道以「今年5月」回望17期公開亮相，記錄部分17期研究生在更快宣布下一輪徵選時落淚，並歸屬柏木由紀、向井地美音對先輩角色與新成員的公開回應。這是該場活動的一段同期媒體敘述；不是全體17期反應、全體飯圈情緒或玩家親歷。',
    source_ids: ['AKB15-S2023','AKB15-S208'], event_date: '2022-10-09', known_since: '2022-10-09',
    date_precision: 'same-day attributed report and prior official 18期 public roster record',
    verification_status: 'directly opened contemporaneous report with attributed public reactions',
    scope: 'Do not assign an undocumented reaction or exact crying individual to every 17期 member; no player heard the scene by default.',
    content_sensitivity: 'public_group_event_and_attributed_member_comments',
  },
  {
    id: 'AKB15-C2132',
    claim: 'AKB48官方2022-12-21追加「THE LAST CHALLENGE」：未趕上10月9日至11月19日一般報名、或在第1至第3次審查落選者，如符合原徵選資格仍可參加。官方列出12月21日至30日報名、1月5日至9日預選、1月11日至17日決選；此路徑不是粉絲投票，也不表示任何玩家或最終18期成員一定參加過。',
    source_ids: ['AKB15-S2024'], event_date: '2022-12-21/2023-01-17', known_since: '2022-12-21',
    date_precision: 'official notice date and official published application/competition windows',
    verification_status: 'directly opened official announcement; eligibility is referenced but full original audition terms remain unavailable',
    scope: 'Keep applicant eligibility separate from fan access. The supplementary route offers a chance to re-enter audition screening, not automatic membership or a fan-controlled ballot.',
    content_sensitivity: 'public_audition_route_and_schedule',
  },
  {
    id: 'AKB15-C2133',
    claim: 'SHOWROOM官方預選規則列出2023-01-05 17:00至1月9日19:59（日本時間）；各分組排名前三及若干審查員獎可進入決選。參賽直播每日最多3次、合計2小時，15歲未滿與16歲未滿者各有較早的結束時限。這些是參賽候選人的規則，不是普通粉絲的觀看時段限制；候選人名字與個別結果不納入本筆。',
    source_ids: ['AKB15-S2025','AKB15-S2024'], event_date: '2023-01-05/2023-01-09', known_since: '2022-12-21',
    date_precision: 'platform page detail specifies Japan time; official notice independently confirms scheduled windows',
    verification_status: 'directly opened official platform terms and AKB schedule notice',
    scope: 'The platform header renders a timezone-shifted clock range; use the body’s Japan-time rules and official notice. Do not infer player availability, individual stream viewing or fan control of selection.',
    content_sensitivity: 'public_platform_audition_rules',
  },
  {
    id: 'AKB15-C2134',
    claim: 'SHOWROOM官方決選頁列出1月11日至17日；分組前三及若干審查員獎可獲第四次審查的種子權，而不是直接成為18期生。頁面把東京第四次歌唱／舞蹈審查及最終面談排於1月21日、28日，並寫候選人自行負擔交通住宿；這兩輪在本批證據中只核為預定。頁面另有「2022/1/19」回覆期限的明顯年份矛盾，因此不作有效期限使用，也未找到可把該路線候選人對上最後八名的名單。',
    source_ids: ['AKB15-S2026'], event_date: '2023-01-11/2023-01-28', known_since: '2022-12-21',
    date_precision: 'official platform competition window and later in-person rounds listed as planned',
    verification_status: 'directly opened platform page; malformed response date and individual progression remain unresolved',
    scope: 'Seed to a later screening is not a membership guarantee. Do not assert that any of the eight later revealed members entered through THE LAST CHALLENGE.',
    content_sensitivity: 'public_platform_audition_rules_and_schedule_conflict',
  },
  {
    id: 'AKB15-C2135',
    claim: '2023-04-09，AKB48在劇場公開介紹18期研究生八人：秋山由奈、新井彩永、工藤華純、久保姫菜乃、迫由芽実、成田香姫奈、八木愛月、山口結愛。同期ORICON報道為各人提供當時年齡快照及公開自我介紹；內容分別提及入團前對AKB／劇場的憧憬、歌唱興趣、練習與成長目標。這些是成員在公開介紹中的自述，不等同私下性格；沒有證據把其中任何人連到前述SHOWROOM追加審查路徑。',
    source_ids: ['AKB15-S2027','AKB15-S207','AKB15-S208'], event_date: '2023-04-09', known_since: '2023-04-09',
    date_precision: 'same-day as-run roster/profile report plus official schedule and roster notices',
    verification_status: 'official scheduled and post-event cohort records, enriched by a directly opened contemporaneous named-profile report',
    scope: 'Count one shared cohort-introduction topic, not separate events for each interview answer. Age is a report-date snapshot; formal membership start date and last-challenge route per person remain unknown.',
    content_sensitivity: 'public_cohort_introduction_and_attributed_member_self_introductions',
  },
];

const event = {
  id: eventId, generation: 18, member_ids: [], member_names_ja: [],
  event_date: '2022-10-09/2023-04-09', known_since: '2022-10-09',
  title: '18期生募集から「THE LAST CHALLENGE」、そして八名公開亮相',
  kind: '18th_generation_open_audition_and_supplementary_showroom_challenge',
  source_ids: newSources.map((row) => row.id), claim_ids: newClaims.map((row) => row.id),
  verification_status: 'official audition notices, directly opened platform rules, a same-day press scene, and the 2023 named as-run cohort report; route-to-member mapping remains unknown',
  actual_attendance: 'The public announcement and SHOWROOM application/round pages are documented; official and contemporaneous records document eight 18期研究生 introduced on 2023-04-09. Later in-person screening as-run details and which person used this supplementary route remain unknown.',
  access: {
    announcement: { date: '2022-10-09', venue: '日本武道館 concert announcement context', player_presence_or_ticket: 'unknown' },
    regular_audition_application_window: '2022-10-09 20:00 to 2022-11-19 (same-day press report; original official detail page is unavailable)',
    last_challenge_entry_window: '2022-12-21 19:00 to 2022-12-30 23:59 JST',
    preliminary_window: '2023-01-05 17:00 to 2023-01-09 19:59 JST',
    final_window: '2023-01-11 17:00 to 2023-01-17 19:59 JST',
    selection: 'Preliminary block top three and judge awards advance; final block top three and judge awards receive a seed to the fourth screening only; subsequent screenings and final membership are separate.',
    later_screenings: '2023-01-21 Tokyo singing/dance and 2023-01-28 Tokyo interview were listed as planned; entrant travel/accommodation self-funded. As-run and route-to-eight mapping unknown.',
    fan_access: 'A player may learn the announcement from press, group news or other fan media; actual concert ticket, stream viewing, archive lifetime, country/region access and an individual player’s awareness are unknown.',
    ordinary_audition_eligibility_full_terms: 'unknown; original detailed page returned 404. Late-route notice says original conditions still apply.',
  },
  playability: 'research_only; do not make the player an audition applicant or imply fan voting selects the final roster. Historical evidence is not connected to runtime.',
  scope_note: 'The added SHOWROOM round offered an additional screening route after ordinary application and early eliminations. The 2023 eight-person cohort follows as a public group result, but no source maps any named member to that route. Contestant user handles and minor candidates’ personal audition routes are intentionally not stored.',
  related_event_ids: [revealId],
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    premise: 'A fan sees an 18期 announcement while the first 17期 members are still new; after the regular application window closes, a public “last challenge” notice briefly reopens the audition story. Only later does the player meet eight named 18期 research students as a group.',
    routes: [
      { id: 'budokan_or_news_notice', condition: 'The player follows AKB news, attends an event for unrelated reasons, sees entertainment coverage, or hears a school/friend discussion.', outcome: 'The announcement can become an early clue to another generation; player attendance and response stay optional.' },
      { id: 'new_fan_or_returning_fan', condition: 'The player first meets AKB in 2022 or has returned after time away.', outcome: 'The current 17期 group may be the player’s first doorway; earlier generations are not required knowledge.' },
      { id: 'last_challenge_headline', condition: 'The player encounters the December notice after the regular deadline.', outcome: 'The player learns that eligible late applicants or people eliminated in early screening have one more route; this changes candidate opportunity, not the player’s voting power.' },
      { id: 'busy_live_window', condition: 'Work shifts, school, care, time zone, device or network conflict with the January live windows.', outcome: 'The player may read later coverage, see only a few updates, wait for the April public cohort reveal, or miss the stream entirely.' },
      { id: 'watch_without_spending', condition: 'The player chooses to follow only public notices or accessible free coverage.', outcome: 'No paid gift or direct contact is needed to follow the official schedule; no entrant’s result is attributed to the player.' },
      { id: 'wait_for_eight_names', condition: 'The player prefers to know members after public introduction.', outcome: 'On the April 9 reveal, offer the sourced eight-name full list, an optional later shortlist, a delayed choice, no 推し, or skip.' },
      { id: 'no_trigger_or_skip', condition: 'The player is not following AKB or declines audition content.', outcome: 'No penalty or forced attachment; the player may encounter the generation later through another public work.' },
    ],
    deferred_fan_choice: {
      options: ['choose from the complete eight-name public cohort list', 'receive a temporary random shortlist and keep browsing later', 'wait for later public work', 'follow the group with no 推し', 'skip'],
      rule: 'Offer only after the player has actually encountered the 2023 public introduction or a later accessible report. The named shortlist probability remains unresearched and unimplemented.',
    },
    proposed_memory_badge: {
      title: '次の世代は、もう次の世代',
      unlock_basis: 'The player remembers the short interval between 17期 first public introduction and the next audition announcement, then encounters the later 18期 reveal.',
      reward_policy: 'Memory only; not tied to paid gifts, attendance, exhausting schedules, applicant success, or member affection.',
    },
  },
};

const revealMemberRows = memberEvents.filter((row) => row.topic_group === '18th_generation_public_introduction');
must(revealMemberRows.length === 8 && new Set(revealMemberRows.map((row) => row.member_name_ja)).size === 8, 'Expected exactly eight existing 18期 public-introduction rows.');
for (const row of revealMemberRows) {
  row.source_ids = [...new Set([...row.source_ids, 'AKB15-S2027'])];
  row.claim_ids = [...new Set([...row.claim_ids, 'AKB15-C2135'])];
  row.verification_status = 'source-supported 2023 public activity; ORICON adds a report-date age snapshot and attributed public self-introduction; full formal membership interval unknown';
  row.scope_note = 'A shared public cohort introduction. Individual public words are attributed self-introductions, not a private personality profile or a fan-specific message. Age is a report-date snapshot; the sources do not map this member to the separate SHOWROOM last-challenge route.';
}
reveal.source_ids = [...new Set([...reveal.source_ids, 'AKB15-S2027'])];
reveal.claim_ids = [...new Set([...reveal.claim_ids, 'AKB15-C2135'])];
reveal.related_event_ids = [...new Set([...(reveal.related_event_ids ?? []), eventId])];
reveal.scope_note = `${reveal.scope_note} ORICON's same-day report adds public self-introductions and report-date ages; no named person is mapped to the prior SHOWROOM supplementary audition route.`;

for (const row of newSources) sources.push(row);
for (const row of newClaims) claims.push(row);
events.push(event);
const statLine = '2025來源／2128主張／1524團體事件／5354成員候選；421身份／1282點狀人年（完整分母unknown）／3565日期證據；矩陣467列／466 checks／449 gap';
const evidence = [
  ...newSources.map((row) => `data/research/2026-10-25-akb-milestones/sources.json#${row.id}`),
  ...newClaims.map((row) => `data/research/2026-10-25-akb-milestones/claims.json#${row.id}`),
  `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
  `data/research/2026-10-25-akb-milestones/events.json#${revealId}`,
  'data/research/2026-10-25-akb-milestones/member-events.json#18期 public-introduction rows (8 existing rows enriched; no new topic count)',
];
matrix.rows.push({
  id: 'H479', subject: '18期生徵選、截止後再挑戰與八人公開亮相', year_range: '2022-10-09 to 2023-04-09',
  claim_ids: newClaims.map((row) => row.id), claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '6 new sources / 6 claims / one new audition-arc event / one existing cohort reveal event enriched and linked / eight existing 18期 introduction candidates enriched / zero new member rows, identities, point-years or date facts.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Separate the Oct 9 regular audition announcement/window, the Dec 21 supplementary SHOWROOM application, its Jan preliminary/final windows, the seed to a later screening, and the Apr 9 eight-member public reveal. Treat the Tokyo in-person rounds as scheduled only; do not map a named trainee to THE LAST CHALLENGE or equate a seed with selection. Preserve the official-page 404, malformed SHOWROOM response date, participant-vs-viewer rules, and unknown individual access. Offer free/public-report, busy-window, delayed full-list, no-push and skip routes; never make spending or fan voting select the cohort. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence, note: 'Unknown: full standard audition terms, applicant counts, screening outcomes, actual as-run results of the Jan Tokyo stages, which of the eight members if any came through the supplementary route, player awareness/live/territory access, and final shortlist probability. Candidate user handles and personal profiles intentionally omitted.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const validatorPath = resolve(root, P.validator);
let validator = read(P.validator);
const allowed = "'H477','H478'].includes(researchSummary.latest_research_batch)";
must(validator.includes(allowed), 'H479 could not find latest-batch validator allow-list.');
validator = validator.replaceAll(allowed, "'H477','H478','H479'].includes(researchSummary.latest_research_batch)");
const marker = "check('H478 connects the 17期 stage postponement";
must(validator.includes(marker), 'H479 could not find H478 validator insertion point.');
const h479Check = `check('H479 links the 18期 audition, optional last-chance route, and public eight-member reveal',()=>{
 const src=['AKB15-S2022','AKB15-S2023','AKB15-S2024','AKB15-S2025','AKB15-S2026','AKB15-S2027'],cs=['AKB15-C2130','AKB15-C2131','AKB15-C2132','AKB15-C2133','AKB15-C2134','AKB15-C2135'],arc=groupEvents.find(x=>x.id==='akb-2022-18th-generation-audition-last-challenge'),reveal=groupEvents.find(x=>x.id==='akb-2023-18th-public-introduction'),rows=memberEvents.filter(x=>x.topic_group==='18th_generation_public_introduction'),r=historyMatrix.rows.find(x=>x.id==='H479'),report=readFileSync(resolve(root,'docs/research/akb-2022-2023-18th-audition-last-challenge-h479.md'),'utf8');
 requireValue(src.every(id=>sourceIds.has(id))&&cs.every(id=>claimIds.has(id))&&arc&&reveal&&arc.related_event_ids.includes(reveal.id)&&reveal.related_event_ids.includes(arc.id),'H479 source/claim provenance and the group-level audition-to-reveal link exist.');
 requireValue(arc.access.last_challenge_entry_window.includes('2022-12-21')&&arc.access.last_challenge_entry_window.includes('2022-12-30')&&arc.access.selection.includes('fourth-round seed only')&&arc.access.later_screenings.includes('listed as planned')&&arc.access.ordinary_audition_eligibility_full_terms==='unknown','H479 keeps re-entry window, seed-vs-selection boundary, planned in-person stages and missing original rules explicit.');
 requireValue(rows.length===8&&rows.every(x=>x.member_year_counted===true&&x.source_ids.includes('AKB15-S2027')&&x.claim_ids.includes('AKB15-C2135')&&x.scope_note.includes('does not map this member'))&&reveal.member_names_ja.length===8&&reveal.member_names_ja.every(n=>rows.some(x=>x.member_name_ja===n)),'All eight existing public-introduction rows gain the same-day profile source without adding duplicate topics or guessing an audition route.');
 requireValue(coverageRaw.members.length===421&&coverageRaw.member_years.length===1282&&coverageRaw.counts.verified_member_year_denominator===null&&memberEvents.length===5354&&memberRosterRegister.date_evidence.length===3565&&r.runtime_status==='gap'&&r.runtime_verified===false&&historyMatrix.counts.rows>=467&&historyMatrix.counts.checks>=466&&historyMatrix.counts.gap>=449&&researchSummary.h479_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&arc.narrative_design_candidate.routes.some(x=>x.id==='watch_without_spending')&&arc.narrative_design_candidate.routes.some(x=>x.id==='no_trigger_or_skip')&&report.toLowerCase().includes('research-only')&&report.includes('unknown'),'H479 remains research-only, denominator-safe, optional and explicit about unresolved route/player-access evidence.');
});
`;
validator = validator.replace(marker, `${h479Check}${marker}`);

const report = `# H479研究報告｜18期生徵選與「THE LAST CHALLENGE」\n\n## 核實結果\n\n2022年10月9日，AKB48在日本武道館的「僕はずっと忘れない」演唱會安可宣布第18期徵選。日刊スポーツ同日報道一般報名當晚開放，11月19日截止，並記錄17期研究生得知下期徵選時的部分現場反應及柏木由紀、向井地美音的公開回應。這只是一篇同期報道中的場景，沒有證據支持「全體成員／飯圈都如此」或某位玩家在場。\n\n一般截止後，AKB48官方在12月21日宣布SHOWROOM「THE LAST CHALLENGE」。符合原資格而錯過一般截止，或在第一至第三次審查未過者，可以參加這條額外路徑。官方與SHOWROOM頁面列出12月21日至30日申請、1月5日至9日預選、1月11日至17日決選。預選分組前三及若干審查員賞可進決選；決選前三及審查員賞得到第四次審查的種子資格。種子只是通過到下一輪，不是錄取。第四次東京歌唱／舞蹈及最終面談被列為1月21日及28日的預定安排，旅宿交通費由參賽者負擔；本批未取得這兩輪的完整as-run結果。\n\nSHOWROOM規則限制參賽者每日直播次數與總時數，未成年參賽者另有較早的直播結束時間。這些是候選人的規則，不是粉絲的觀看限制。候選人有公開排名與審查員賞機制，不等於粉絲投票選出18期；本批不存個別參賽者暱稱、留言、個人分數或未來成員對應表。\n\n2023年4月9日，AKB48劇場公開介紹八名18期研究生：秋山由奈、新井彩永、工藤華純、久保姫菜乃、迫由芽実、成田香姫奈、八木愛月、山口結愛。ORICON同日資料補充了該日年齡快照及各人公開自我介紹。這些自述可以成為日後玩家發現成員背景的材料，但不當作完整私人性格或面向玩家的親近感。沒有來源把八人任何一位對應到「THE LAST CHALLENGE」。\n\n原第18期官方詳細徵選頁目前直連回傳404；官方新聞索引保留公告標題，當日報名日期另由日刊スポーツ核對。SHOWROOM決選頁有一處明顯錯年的「2022/1/19」回覆期限，不納入日程。SHOWROOM頁面抬頭顯示經時區換算的時間，本文採用活動細則所列日本時間並與AKB官方公告對照。\n\n## 可玩寫作提案（未實作）\n\n可以讓玩家在仍記得17期新面孔時，突然從武道館報道或同學討論中聽到AKB又要招新。常規報名告一段落後，12月的「THE LAST CHALLENGE」又讓原本已錯過截止或初選落選的合資格參賽者有了另一條審查路徑；對玩家而言，這是追新聞的新節點，不是投票權。學生可以剛好遇上新聞但在直播時要上課，輪班者可能只讀到翌日摘要，海外玩家能否及時看到直播或回看仍要按當時平台與地區查證。玩家也可以等到2023年4月名單正式公開才接觸新成員，或完全沒有注意。\n\n若玩家確實遇到公開亮相，可提供八人全名選擇、臨時隨機候選、再等等公開工作、只追團體、維持無推或略過。任何粉絲禮物、付費或留言都不左右最終錄取；本次不把它們設成成員好感或成功條件。紀念標記「次の世代は、もう次の世代」只保存玩家對17期到18期快速交替的個人記憶，不代表粉絲共識。\n\n## 更新與驗收\n\n- 新增6來源／6主張／1筆2022–2023徵選事件；連結既有2023公開亮相事件，並用ORICON同日報道補強8筆既有成員公開介紹資料。\n- 新增0成員候選、0身份、0 point-year、0日期presence；不推測個別成員參加哪一輪，也不增加重複年度topic。完整人年分母仍unknown。\n- ${'2025來源／2128主張／1524團體事件／5354成員候選；421身份／1282點狀人年（完整分母unknown）／3565日期證據；矩陣467列／466 checks／449 gap。'}\n- Research-only；runtime／存檔／replay／凍結v0.11未改。驗收器只檢查來源連結、時間／身份界線、資料一致性及凍結版本完整性，不代表遊戲可玩或已實玩。\n\n## 來源\n\n- [AKB48官方「THE LAST CHALLENGE」公告](https://www.akb48.co.jp/news/detailpage/170280544)\n- [SHOWROOM官方預選規則](https://www.showroom-live.com/event/akb48_18th_yosen?block_id=3702)\n- [SHOWROOM官方決選規則](https://www.showroom-live.com/event/akb48_18th_last)\n- [日刊スポーツ：2022年10月9日徵選公布](https://www.nikkansports.com/entertainment/news/202210090001408.html)\n- [ORICON：18期研究生公開亮相與自我介紹](https://www.oricon.co.jp/news/2274653/full/)\n- [AKB48官方原徵選公告頁（現回傳404）](https://www.akb48.co.jp/news/detailpage/153606557)\n`;
write(reportPath, report);

const inventory = `## H479新增來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S2022 | AKB48官方第18期徵選公告（詳細頁現404） | https://www.akb48.co.jp/news/detailpage/153606557 | A；官方新聞索引保留標題與日期，詳細頁404；資格不宣稱已取回。 |\n| AKB15-S2023 | 日刊スポーツ：武道館公布與17期反應 | https://www.nikkansports.com/entertainment/news/202210090001408.html | B；同期報道核公布場景、報名窗口及被報道的成員回應；不泛化反應。 |\n| AKB15-S2024 | AKB48官方「THE LAST CHALLENGE」公告 | https://www.akb48.co.jp/news/detailpage/170280544 | A；核截止後參賽路徑與申請／預賽／決賽日期；原資格全文仍unknown。 |\n| AKB15-S2025 | SHOWROOM官方預選頁 | https://www.showroom-live.com/event/akb48_18th_yosen?block_id=3702 | A；核日本時間、每日直播規則及晉級方式；不保存用戶名、留言或個人結果。 |\n| AKB15-S2026 | SHOWROOM官方決選頁 | https://www.showroom-live.com/event/akb48_18th_last | A；核種子輪、東京後續審查預定安排；錯年回覆期限排除。 |\n| AKB15-S2027 | ORICON：18期亮相與公開自我介紹 | https://www.oricon.co.jp/news/2274653/full/ | B；核八人名單及公開自述；年齡只作報道日快照，未對應個別last-challenge路徑。 |\n\n`;
const sections = {
  'PROGRESS.md': `## H479｜18期生徵選、最後追加挑戰與八人公開亮相（驗收待跑）\n\n- 新增6來源／6主張／1筆新徵選arc；連結既有2023公開亮相；用同日ORICON補強8筆既有成員候選。不加新成員列、身份、人年或日期presence。${statLine}。\n- 原詳細徵選頁404；決選頁「2022/1/19」期限年份矛盾排除；第四次及最終東京審查只記為預定，不把seed當錄取、不把八名成員對應至last-challenge。\n- 官方最後追加路徑支援错過截止／初輪落選者再挑戰，但粉絲不是投票者；播放、免費報道、錯過、延後到完整八人名單、無推與跳過皆屬提案，未接runtime。\n- 研究驗收待跑；凍結v0.11、runtime／存檔／replay未改。見[H479研究稿](${reportPath})。\n\n`,
  'TASKS.md': `## H479｜18期生募集、截止後「THE LAST CHALLENGE」與公開亮相（研究驗收待跑）\n\n- [x] 以官方新聞索引與日刊スポーツ核對2022-10-09公告、同日報名開放與11月19日截止；記錄原官方詳細頁現404。\n- [x] 以AKB48、SHOWROOM官方頁核對12月補充路徑、預選決選規則、日期、候選人直播時限與第四審查seed；排除決選頁錯年期限。\n- [x] 以ORICON同日報道核八名18期研究生及公開自我介紹；補強八筆既有介紹列，不對應到個別追加審查路徑。\n- [x] 保持零新增member row／identity／point-year／date fact，並寫入生活排程、延後選推及no-trigger路線。\n- [ ] 只跑 node scripts/validate-r15-research.mjs；不得跑build/game/browser tests。\n\n`,
  'README.md': `## Latest research checkpoint — H479 (research applied; validator pending)\n\nH479 records the 18期 regular audition announcement and a separate post-deadline SHOWROOM “THE LAST CHALLENGE,” where eligible entrants could earn only a seed to a later screening. It links the existing April 2023 eight-member reveal and enriches those eight existing introduction rows with a same-day profile report, without guessing any person’s audition route. Six sources/six claims; zero new member rows, identities, point-years, or date-presence facts. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H479](${reportPath}).\n\n`,
  'SOURCE_INVENTORY.md': inventory,
  'RESEARCH_REPORT.md': `# H479研究摘要｜18期募集、last-chance審查與公開亮相\n\n6 new sources / 6 claims / 1 new audition-arc event / 1 existing public-introduction group record linked / 8 existing member rows enriched / 0 new identities, member rows, point-years or date facts. ${statLine}. Research-only; validator pending. See [H479](${reportPath}).\n\n`,
  'CODEX_HANDOFF.md': `## Latest checkpoint — H479 (research applied; validator pending)\n- Backup: ${backup}.\n- Regular 18期 audition announcement is dated 2022-10-09; original official detail page returns 404, so use same-day 日刊スポーツ for the reported application window.\n- The SHOWROOM last-chance route gave eligible entrants a seed to the fourth screening only. Jan 21/28 Tokyo rounds are schedule entries; the final page contains a malformed 2022/1/19 response date.\n- Do not map any named 18期 member to the supplementary route. Eight existing member introduction rows are source-enriched; no member/year counts added.\n- Run only node scripts/validate-r15-research.mjs; then finalize docs from saved artifact. No build/game/browser tests.\n\n`,
  'DEBUG_HANDOFF.md': `## Current checkpoint — H479 (research applied; validator pending)\n- Backup: ${backup}; no runtime/save/replay edits.\n- Validator was extended by one acceptance check; expected H479 artifact is 487 PASS / 0 FAIL if every source, provenance link, roster boundary and frozen-v0.11 check resolves.\n- Corrected H478 legacy checks preserve the two principal cast / two cameo boundary and the 17期 non-mandatory reference count.\n- Only run node scripts/validate-r15-research.mjs; do not run builds, game tests or browser tests.\n\n`,
};

for (const [p, block] of Object.entries(sections)) write(p, block + read(p));
Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: summary.known_verified_member_year_records, member_date_evidence_facts: summary.member_date_evidence_facts,
  latest_research_batch: 'H479', latest_research_batch_note: 'H479 records the 18期 regular audition and a separate SHOWROOM late-challenge route, links the 2023 public eight-member reveal, and preserves unknown person-to-route mappings.',
  latest_batch_sources_added: 6, latest_batch_sources_reused: 2, latest_batch_claims_added: 6,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_rows_updated: 8,
  latest_batch_member_event_candidates_added: 0, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0, latest_batch_member_years_updated: 0, latest_batch_identities_added: 0,
  latest_batch_date_presence_facts_added: 0, latest_batch_date_evidence_rows_added: 0, latest_batch_runtime_changed: false,
  latest_batch_member_year_names: [], latest_batch_new_member_year_names: [], latest_batch_member_year_names_updated: [],
  latest_research_batch_counts: { sources: 6, sources_reused: 2, claims: 6, group_events_added: 1, group_events_updated: 1, member_event_rows_added: 0, member_event_rows_updated: 8, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  h479_sources_added: 6, h479_sources_reused: 2, h479_claims_added: 6, h479_group_events_added: 1, h479_group_events_updated: 1,
  h479_member_rows_added: 0, h479_member_rows_updated: 8, h479_member_rows_counted: 0, h479_point_years_added: 0, h479_point_years_updated: 0,
  h479_date_facts_added: 0, h479_identities_added: 0, h479_runtime_changed: false, h479_backup: backup, h479_validated: false,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap, history_matrix_gap: matrix.counts.gap,
  current_history_matrix: { ...matrix.counts },
});
summary.research_validation_passed = null; summary.research_validation_failed = null;
summary.research_validation_note = 'Pending H479; research-data and frozen-v0.11 integrity only, not runtime or gameplay.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };

put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.members, memberEvents); put(P.summary, summary); put(P.matrix, matrix); write(P.validator, validator);
console.log(JSON.stringify({ batch: 'H479', backup, sources_added: 6, claims_added: 6, events_added: 1, events_linked: 1, existing_member_rows_enriched: 8, new_member_rows: 0, identities_added: 0, point_years_added: 0, date_facts_added: 0, totals: { sources: sources.length, claims: claims.length, events: events.length, member_events: memberEvents.length, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap }, validator: 'pending', research_only: true, runtime_changed: false }, null, 2));
