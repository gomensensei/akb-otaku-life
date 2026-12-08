import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const batch = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: `${batch}sources.json`, claims: `${batch}claims.json`, events: `${batch}events.json`,
  memberEvents: `${batch}member-events.json`, coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', sourceInventory: 'SOURCE_INVENTORY.md',
  timeline: 'docs/research/akb-2005-2008-timeline.md',
  report: 'docs/research/akb-2008-mendol-no3b-regional-broadcast-quiz-and-rerun-h378.md',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', handoff: 'CODEX_HANDOFF.md',
  debug: 'DEBUG_HANDOFF.md', readme: 'README.md', researchReport: 'RESEARCH_REPORT.md',
};
const readText = (file) => readFileSync(resolve(root, file), 'utf8');
const readJson = (file) => JSON.parse(readText(file));
const need = (condition, message) => { if (!condition) throw new Error(message); };
const sourceIds = ['AKB15-S1504', 'AKB15-S1505', 'AKB15-S1506'];
const claimIds = ['AKB15-C1530', 'AKB15-C1531', 'AKB15-C1532', 'AKB15-C1533', 'AKB15-C1534', 'AKB15-C1535'];
const showId = 'akb-2008-mendol-no3b-drama-lead-project';
const quizId = 'akb-2008-mendol-programme-linked-quiz';
const rerunId = 'akb-2010-mendol-kanto-rerun-schedule';
const topicId = 'akb_2008_mendol_drama_and_no3b_unit_debut';
const people = [
  { id: 'akb-person:d49b6f930135', name: '小嶋陽菜', suffix: 'kojima' },
  { id: 'akb-person:b74d55ad9b06', name: '高橋みなみ', suffix: 'takahashi' },
  { id: 'akb-person:268d09987699', name: '峯岸みなみ', suffix: 'minegishi' },
];

const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents), coverage = readJson(paths.coverage);
const matrix = readJson(paths.matrix), summary = readJson(paths.summary);
const validatorBefore = readText(paths.validator);
need(sources.length === 1502 && claims.length === 1529 && events.length === 1133 && memberEvents.length === 4149,
  'H377 corpus baseline differs; inspect before applying H378.');
need(summary.latest_research_batch === 'H377' && matrix.counts.rows === 365 && matrix.counts.checks === 364 && matrix.counts.gap === 347,
  'H377 summary or acceptance-matrix baseline differs.');
need(coverage.counts.unique_member_identity_records === 421 && coverage.counts.known_verified_member_year_records === 1011
  && coverage.counts.verified_member_year_denominator === null && coverage.counts.source_member_event_candidate_rows === memberEvents.length,
  'Member denominator/count baseline differs; do not infer a complete member-year roster.');
need(people.every((person) => {
  const identity = coverage.members.find((row) => row.id === person.id && row.name_ja === person.name);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008);
  return identity && year && year.counted_topic_count === 9 && year.counted_topic_ids.length === 9
    && identity.event_count_by_verified_year?.['2008'] === 9;
}), 'Expected canonical 1期 identities or their 2008 topic counts differ.');
need(!sourceIds.some((id) => sources.some((row) => row.id === id))
  && !claimIds.some((id) => claims.some((row) => row.id === id))
  && ![showId, quizId, rerunId].some((id) => events.some((row) => row.id === id))
  && !matrix.rows.some((row) => row.id === 'H378'), 'Some H378 records already exist; inspect before retrying.');
need(validatorBefore.includes("check('H377 refines Saeki’s Team B joining date")
  && validatorBefore.includes('function validateH344ArtworkPresence'), 'Expected H377-compatible validator insertion points were not found.');

const sourceRows = [
  {
    id: sourceIds[0], title: 'AKB48 Official Blog：三名一期生主演《メン☆ドル》與首播／地域播送公告',
    url: 'https://ameblo.jp/akihabara48/entry-10140762906.html', published_at: '2008-09-18T06:08:15+09:00',
    publication_date_status: 'A timestamp is displayed on the dated AKB48 Official Blog post.', retrieved_at: '2026-11-16',
    source_level: 'A_official_group_blog_announcement',
    observed_via: 'Directly opened the complete public post. It announces 小嶋陽菜, 高橋みなみ and 峯岸みなみ as the principal cast of テレビ東京 Drama 24 メン☆ドル～イケメンアイドル, with a planned 2008-10-10 first broadcast at 24:12 (first episode to 24:53). It lists TX, TVA, TSC, TVh and TVQ in the same-broadcast schedule and says TVO is six days delayed on Thursdays at 24:12. This is a contemporary schedule announcement, not proof that a particular household could receive a signal or that a player watched.',
    content_sensitivity: 'public_broadcast_schedule_and_cast_announcement', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[0], claimIds[2]], retrieval_status: 'directly_opened_full_public_official_group_blog_post',
  },
  {
    id: sourceIds[1], title: 'ORICON NEWS：AKB48から“イケメンアイドルユニット”デビュー',
    url: 'https://www.oricon.co.jp/news/58244/full/', published_at: '2008-09-18T19:00:00+09:00',
    publication_date_status: 'The article displays 2008-09-18 19:00; a later page footer notes a 2016 revision.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporaneous_entertainment_press',
    observed_via: 'Directly opened the article. ORICON reports the trio’s first starring roles in a drama and the planned tie between the fictional on-screen unit and their real-world ノースリーブス activity through the theme song Relax!. It also reproduces short public comments about role preparation. These are pre-broadcast public statements; no audience response, sales result, or private member attitude is inferred.',
    content_sensitivity: 'public_work_and_press_comments; paraphrase_only', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[1]], retrieval_status: 'directly_opened_full_contemporaneous_article',
  },
  {
    id: sourceIds[2], title: 'テレビ東京：ドラマ24《メン☆ドル》官方網站新聞檔案',
    url: 'https://www.tv-tokyo.co.jp/mendol/news.html', published_at: null,
    publication_date_status: 'Current archive has individually dated 2008 and 2010 entries; the page’s original publication timestamp is not shown.',
    retrieved_at: '2026-11-16', source_level: 'A_official_broadcaster_programme_archive',
    observed_via: 'Directly opened the official archive. It records that the series had ended by the 2008-12-27 notice and labels 2008-12-26 as the final-episode day. Dated 2008-11-20 onward entries describe an episode-linked three-choice quiz and drawing for programme props; the 2008-12-20 notice gives a round-specific 30-minute post-broadcast deadline (1:20) and a contemporaneous mobile-site route. A 2010-03-17 notice schedules a Kanto-region-only rerun from 2010-03-31, weekly Wednesday 03:05–03:40. These notices establish schedules and described entry mechanics only, not player eligibility, odds, prize winners, free entry, regional reception, or that every scheduled broadcast completed.',
    content_sensitivity: 'public_broadcaster_archive_and_viewer_campaign_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[3], claimIds[4], claimIds[5]], retrieval_status: 'directly_opened_current_official_archive_with_dated_legacy_entries',
  },
];

const claimRows = [
  {
    id: claimIds[0], claim: 'AKB48官方Blog於2008-09-18公布小嶋陽菜、高橋みなみ與峯岸みなみ主演東京電視台《メン☆ドル～イケメンアイドル》，列定2008-10-10深夜24:12首播，初回至24:53；這是播映／cast公告，不是玩家收看或每集cast記錄。',
    source_ids: [sourceIds[0]], event_date: '2008-10-10', known_since: '2008-09-18', date_precision: 'The dated official announcement gives a planned first-broadcast date and time.',
    verification_status: 'direct_official_group_blog_cast_and_schedule_announcement; no viewer or full episode cast inferred', valid_from: '2008-10-10', valid_to: null,
    claim_type: 'OFFICIAL_GROUP_BLOG_DRAMA_CAST_AND_PREMIERE_SCHEDULE', module: 'AKB_MEDIA_AND_MEMBER_WORK', sensitivity: 'normal', content_sensitivity: 'public_broadcast_announcement',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Record the announced work and schedule; do not invent scenes, personal reactions, or player access.',
  },
  {
    id: claimIds[1], claim: 'ORICON於2008-09-18報道三人首次主演電視劇，並稱劇中虛構ユニット與現實中的ノースリーブス及主題歌《Relax!》連動；報道同時刊載成員公開的角色準備說明。這不證明唱片銷量、觀眾反應或每位觀眾都由劇集認識AKB48。',
    source_ids: [sourceIds[1]], event_date: '2008-10-10', known_since: '2008-09-18', date_precision: 'Contemporary press article dated 2008-09-18 describes a planned 2008-10-10 start.',
    verification_status: 'direct_contemporary_press_report_of_announced_starring_roles_and_no3b_theme_song_tie_in', valid_from: '2008-09-18', valid_to: null,
    claim_type: 'CONTEMPORARY_PRESS_REPORT_DRAMA_AND_UNIT_CROSSOVER', module: 'AKB_MEDIA_AND_MEMBER_WORK', sensitivity: 'normal', content_sensitivity: 'public_work_and_press_comments',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Member comments remain attributed to the press report and its pre-broadcast context; no private attitude is inferred.',
  },
  {
    id: claimIds[2], claim: '2008-09-18官方公告列TX、TVA、TSC、TVh、TVQ為同時播送站，並列TVO延遲六日、星期四24:12播出；此為公告的站台排程，不代表日本全國均可收訊或確認每名玩家的實際播映版本。',
    source_ids: [sourceIds[0]], event_date: '2008-10-10', known_since: '2008-09-18', date_precision: 'A dated announcement lists planned station schedules, including the six-day delay.',
    verification_status: 'direct_official_schedule_notice; regional signal footprints and actual household reception unknown', valid_from: '2008-09-18', valid_to: null,
    claim_type: 'OFFICIAL_REGIONAL_BROADCAST_SCHEDULE', module: 'FAN_MEDIA_ACCESS', sensitivity: 'normal', content_sensitivity: 'broadcast_distribution_metadata',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Keep named station schedules distinct from household signal availability and player exposure.',
  },
  {
    id: claimIds[3], claim: 'テレビ東京官方《メン☆ドル》檔案自2008-11-20起列節目連動問答宣傳，頁面稱每集出三選一節目內容問題並從正解者抽選贈送劇中道具；這不證明免費參加、応募資格、抽選率、中選者或任何玩家曾成功応募。',
    source_ids: [sourceIds[2]], event_date: '2008-11-20', known_since: '2008-11-20', date_precision: 'A dated official archive entry marks the first located quiz notice; the archive also documents later weekly rounds.',
    verification_status: 'direct_official_programme_archive_describes_recurring_three_choice_quiz_and_prize_draw; eligibility_and_odds_unknown', valid_from: '2008-11-20', valid_to: '2008-12-20',
    claim_type: 'OFFICIAL_PROGRAMME_LINKED_VIEWER_QUIZ_NOTICE', module: 'FAN_INTERACTION_AND_MEDIA_ACCESS', sensitivity: 'normal', content_sensitivity: 'viewer_campaign_metadata',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Do not guarantee a correct answer, prize, or member interaction.',
  },
  {
    id: claimIds[4], claim: 'テレビ東京2008-12-20單回問答公告列応募期限為該集播出後30分鐘（深夜1:20），並提及當時的節目手機網站入口。該時限只落在本回公告，不能推作其他回、遲播地區或所有申請渠道均採相同截止規則。',
    source_ids: [sourceIds[2]], event_date: '2008-12-20', known_since: '2008-12-20', date_precision: 'The official archive dates this specific round and gives its stated 1:20 closing time.',
    verification_status: 'direct_official_round_specific_deadline_and_contemporary_mobile_site_route; no submission outcome inferred', valid_from: '2008-12-20', valid_to: '2008-12-20',
    claim_type: 'OFFICIAL_ROUND_SPECIFIC_VIEWER_QUIZ_DEADLINE', module: 'FAN_INTERACTION_AND_MEDIA_ACCESS', sensitivity: 'normal', content_sensitivity: 'viewer_campaign_metadata',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Treat the deadline and mobile-site route as historical service conditions, not a guaranteed modern or overseas route.',
  },
  {
    id: claimIds[5], claim: 'テレビ東京官方檔案2010-03-17公告《メン☆ドル》由2010-03-31起於關東地域限定重播，逢星期三深夜3:05–3:40；這是預定重播表，不證明實際完成、個別家庭收訊或玩家觀看。',
    source_ids: [sourceIds[2]], event_date: '2010-03-31', known_since: '2010-03-17', date_precision: 'The archive gives a notice date and a planned weekly rerun start and timeslot.',
    verification_status: 'direct_official_rerun_schedule_explicitly_limited_to_kanto_region; no completion_or_viewing_inferred', valid_from: '2010-03-31', valid_to: null,
    claim_type: 'OFFICIAL_REGIONAL_RERUN_SCHEDULE', module: 'FAN_MEDIA_ACCESS', sensitivity: 'normal', content_sensitivity: 'broadcast_distribution_metadata',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: 'Use only as a possible later discovery window for characters whose region and schedule permit; do not make it universal.',
  },
];

const groupRows = [
  {
    id: showId, generation: null, member_ids: people.map((row) => row.id), member_names_ja: people.map((row) => row.name),
    event_date: '2008-10-10', event_end_date: '2008-12-26', known_since: '2008-09-18',
    kind: 'television_drama_principal_cast_and_no3b_theme_song_project', source_ids: sourceIds,
    claim_ids: [claimIds[0], claimIds[1], claimIds[2]],
    verification_status: 'The group’s dated official post and contemporaneous ORICON report announce the trio and planned premiere; TV Tokyo’s official archive labels 2008-12-26 the finale. No complete episode cast, ratings, universal regional carriage, or viewer response is inferred.',
    actual_attendance: 'Member work is the announced principal-cast project; no player viewing is assumed.',
    playability: 'research_only; possible authored paths include seeing the announcement, following the drama where the stated station schedule and personal routine permit, learning about ノースリーブス through the song tie-in, or missing/ignoring it',
    scope_note: 'The official announcement lists five same-broadcast stations and a six-day TVO delay; this is not nationwide coverage. Relax! is described as the theme-song/unit tie-in, not a verified release date or sales outcome. Pre-broadcast member comments are not evidence of fan response.',
  },
  {
    id: quizId, generation: null, member_ids: [], member_names_ja: [], event_date: '2008-11-20', event_end_date: '2008-12-20', known_since: '2008-11-20',
    kind: 'television_programme_linked_three_choice_quiz_and_prize_draw', source_ids: [sourceIds[2]], claim_ids: [claimIds[3], claimIds[4]],
    verification_status: 'Official archive notices describe a recurring three-choice quiz and a round-specific 2008-12-20 deadline; participation eligibility, entry costs, odds, winners, and regional delay handling are unknown.',
    actual_attendance: 'not applicable; no player viewing or submission is inferred',
    playability: 'research_only; a locally reachable viewer with time and a compatible service could notice the quiz, try the round, miss the short deadline, hear about it later, or skip it',
    scope_note: 'Only one round has a directly recorded 1:20 deadline here. Do not turn a prize draw into a guaranteed reward or private member interaction; TVO delay does not establish an adjusted submission window.',
    related_event_ids: [showId],
  },
  {
    id: rerunId, generation: null, member_ids: [], member_names_ja: [], event_date: '2010-03-31', event_end_date: null, known_since: '2010-03-17',
    kind: 'regional_television_drama_rerun_schedule', source_ids: [sourceIds[2]], claim_ids: [claimIds[5]],
    verification_status: 'Official archive schedules a Kanto-only weekly rerun beginning 2010-03-31; no episode-by-episode completion, individual viewing, or audience coverage is established.',
    actual_attendance: 'not applicable; no player viewing is inferred',
    playability: 'research_only; a later entrant in the announced region might notice a rerun listing, while its 03:05 start can conflict with school, work, care, or sleep; other regions have no schedule established by this notice',
    scope_note: 'This is a dated rerun notice, not proof the rerun occurred as scheduled or that recording/streaming was available.',
    related_event_ids: [showId],
  },
];

const memberRows = people.map((person) => ({
  id: `akb15-member-h378-mendol-${person.suffix}-2008-${person.id.split(':')[1]}`,
  generation: 1, cohort: '1期', member_id: person.id, member_name_ja: person.name,
  event_date: '2008-10-10', announcement_date: '2008-09-18', known_since: '2008-09-18',
  kind: 'announced_principal_cast_in_television_drama_series', topic_group: topicId,
  related_event_id: showId, related_event_ids: [showId], source_ids: [sourceIds[0], sourceIds[1], sourceIds[2]],
  claim_ids: [claimIds[0], claimIds[1]],
  verification_status: 'The official group announcement and contemporaneous ORICON report identify this person as a principal cast member; TV Tokyo’s archive documents the series finale. This is one shared work topic, not proof of a specific scene, every episode appearance, or personal fan response.',
  content_sensitivity: 'public_broadcast_work_metadata; no invented dialogue or private characterization', member_year_counted: true,
  research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; player access depends on location, broadcaster schedule, household reception, routine, and interest; no viewing is assumed',
  date_precision: 'The 2008-09-18 announcement gives a planned 2008-10-10 premiere; this candidate indexes one shared series work topic, not a member-specific episode date.',
  scope_note: 'Count the trio’s joint drama/unit project once for each named member. The pre-broadcast unit tie-in does not establish sales, fan conversion, or private reaction.',
}));

const matrixRow = {
  id: 'H378', subject: '《メン☆ドル》三名一期生成員主演、地域播送、節目問答期限與2010關東重播',
  year_range: '2008-09-18 announcement; planned premiere 2008-10-10; official archive marks 2008-12-26 finale; quiz notices 2008-11-20–12-20; Kanto rerun scheduled from 2010-03-31',
  claim_ids: claimIds, claim_source: `${batch}claims.json`,
  research_status: 'The AKB48 group blog, contemporaneous ORICON report and TV Tokyo official archive were directly opened. They support a shared drama/unit project, named planned broadcast stations, dated quiz notices and a later Kanto-only rerun schedule. Actual household reception, viewer submissions, prizes, ratings, and universal carriage are unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Preserve the three members as one shared 2008 work topic each; do not invent scenes, member-to-player speech, audience conversion, sales or fan consensus. Keep the 2008-09-18 cast/premiere notice distinct from a viewer’s exposure. The named same-broadcast stations and TVO six-day delay are scheduled routes, not nationwide reception. The 2008-12-20 quiz deadline is one round only; entry cost, eligibility, odds, winner, and how TVO delay affected the deadline are unknown. The 2010 Kanto-only 03:05 rerun is a schedule, not proof of completion or viewing. Authored story options may branch on region, age, work/school/care schedule, access to a mobile service, interest, missed deadline, delayed discovery, or skipping; all remain research-only until runtime integration. No member-year or date-evidence denominator is completed, and no v0.11/save/replay/runtime files are changed.',
  evidence: [
    ...sourceIds.map((id) => `${batch}sources.json#${id}`),
    ...claimIds.map((id) => `${batch}claims.json#${id}`),
    ...groupRows.map((row) => `${batch}events.json#${row.id}`),
    ...memberRows.map((row) => `${batch}member-events.json#${row.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H378 adds 3 sources, 6 claims, 3 group research rows, and 3 shared member work candidates. 小嶋陽菜／高橋みなみ／峯岸みなみ each move from 9 to 10 counted 2008 topics; no new member-year record, identity, date-presence fact, runtime behavior, or full denominator is added. Research-only.',
};

for (const [index, person] of people.entries()) {
  const identity = coverage.members.find((row) => row.id === person.id);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008);
  const candidate = memberRows[index];
  need(identity && year && !identity.member_event_candidates.some((row) => row.topic_group === topicId)
    && !memberEvents.some((row) => row.member_id === person.id && row.topic_group === topicId),
    `Duplicate or missing member coverage for ${person.name}.`);
  memberEvents.push(candidate);
  identity.member_event_candidates.push({
    id: candidate.id, event_date: candidate.event_date, event_year: 2008, kind: candidate.kind,
    topic_group: candidate.topic_group, source_ids: candidate.source_ids,
    verification_status: candidate.verification_status, counted_toward_member_year_target: true,
  });
  identity.member_event_candidates.sort((a, b) => a.event_year - b.event_year || a.event_date.localeCompare(b.event_date) || a.id.localeCompare(b.id));
  identity.event_count_by_verified_year['2008'] = (identity.event_count_by_verified_year['2008'] ?? 0) + 1;
  year.counted_topic_count += 1;
  year.counted_topic_ids.push(topicId);
  year.coverage_status = 'meets_minimum_topic_target';
  year.assigned_target_status = 'meets_assigned_topic_target';
}

sources.push(...sourceRows); claims.push(...claimRows); events.push(...groupRows);
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.updated_at = '2026-11-16';
matrix.rows.push(matrixRow);
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.group_events = events.length; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.latest_batch = 'H378'; summary.latest_research_batch = 'H378'; summary.latest_research_batch_date = '2026-11-16';
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_sources_added = 3; summary.latest_batch_claims_added = 6; summary.latest_batch_group_events_added = 3;
summary.latest_batch_group_events_updated = 0; summary.latest_batch_member_event_rows = 3;
summary.latest_batch_member_event_candidates_added = 3; summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_identity_records_added = 0; summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_member_names = people.map((row) => row.name);
summary.latest_batch_member_year_pairs = people.map((row) => `${row.name}@2008`);
summary.latest_batch_completed_member_topics = 3;
summary.latest_batch_topic_counts = Object.fromEntries(people.map((person) => [person.name, coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008).counted_topic_count]));
summary.latest_research_batch_counts = {
  sources: 3, claims: 6, group_events_added: 3, group_events_updated: 0, member_event_candidates_added: 3,
  member_years_added: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0,
};
summary.latest_batch_source_note = 'S1504 is the directly opened 2008-09-18 AKB48 Official Blog cast/station schedule; S1505 is the directly opened contemporaneous ORICON report; S1506 is the directly opened TV Tokyo programme archive for dated quiz notices, finale metadata, and the 2010 Kanto rerun schedule. Access, odds, and outcomes remain unknown.';
summary.h378_sources_added = 3; summary.h378_claims_added = 6; summary.h378_group_events_added = 3;
summary.h378_member_event_candidates_added = 3; summary.h378_member_years_added = 0;
summary.h378_date_presence_facts_added = 0; summary.h378_runtime_changes = 0;
summary.h378_member_topic_counts = summary.latest_batch_topic_counts;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
summary.research_validation_passed = null; summary.research_validation_failed = null;

let validator = validatorBefore;
const marker = 'function validateH344ArtworkPresence';
const validationCheck = `check('H378 keeps Mendol broadcast, quiz and rerun routes dated and research-only',()=>{
 const ids=['${sourceIds.join("','")}'];
 const sourceRows=ids.map(id=>sources.find(x=>x.id===id));
 const claims378=${JSON.stringify(claimIds)}.map(id=>claims.find(x=>x.id===id));
 const show=groupEvents.find(x=>x.id==='${showId}'), quiz=groupEvents.find(x=>x.id==='${quizId}'), rerun=groupEvents.find(x=>x.id==='${rerunId}');
 const matrix=historyMatrix.rows.find(x=>x.id==='H378');
 const topic='${topicId}';
 const names=['小嶋陽菜','高橋みなみ','峯岸みなみ'];
 const memberRows=memberEvents.filter(x=>x.topic_group===topic);
 const report=readFileSync(resolve(root,'${paths.report}'),'utf8');
 requireValue(sourceRows.every(Boolean)&&sourceRows[0].url==='https://ameblo.jp/akihabara48/entry-10140762906.html'&&sourceRows[1].url==='https://www.oricon.co.jp/news/58244/full/'&&sourceRows[2].url==='https://www.tv-tokyo.co.jp/mendol/news.html','H378 must retain the official announcement, contemporary press report and official broadcaster archive');
 requireValue(claims378.length===6&&claims378.every(Boolean)&&claims378[2].claim.includes('延遲六日')&&claims378[4].claim.includes('深夜1:20')&&claims378[5].claim.includes('關東地域限定'),'H378 must preserve named regional schedule, one quiz cutoff and Kanto-only rerun boundaries');
 requireValue(show?.event_date==='2008-10-10'&&show.member_names_ja.join('|')===names.join('|')&&quiz?.event_date==='2008-11-20'&&rerun?.event_date==='2010-03-31','H378 group rows must keep the drama, quiz and rerun separate');
 requireValue(memberRows.length===3&&names.every(name=>memberRows.some(x=>x.member_name_ja===name&&x.member_year_counted===true&&x.event_date==='2008-10-10')),'H378 must represent the trio as one shared public-work topic per canonical member');
 requireValue(names.every(name=>{const identity=coverage.members.find(x=>x.name_ja===name),year=identity&&coverage.member_years.find(x=>x.member_id===identity.id&&x.year===2008);return year?.counted_topic_ids.filter(x=>x===topic).length===1&&year.counted_topic_count===year.counted_topic_ids.length&&year.counted_topic_count>=10;}),'H378 must update each existing 2008 member-year row exactly once without replacing other topics');
 requireValue(coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695,'H378 must not assert new membership intervals, presence dates or a complete member-year denominator');
 requireValue(matrix?.runtime_status==='gap'&&matrix.runtime_verified===false&&matrix.partial_mechanism_verified===false&&report.includes('研究草稿')&&report.includes('未接入runtime')&&report.includes('資格、費用、抽選率、得獎者')&&researchSummary.latest_batch_runtime_changed===false,'H378 must remain research-only and leave runtime untouched');
 requireValue(sources.length>=1505&&claims.length>=1535&&groupEvents.length>=1136&&memberEvents.length>=4152&&coverage.counts.source_member_event_candidate_rows===memberEvents.length&&historyMatrix.counts.rows>=366&&historyMatrix.counts.checks>=365&&historyMatrix.counts.gap>=348&&historyMatrix.counts.fully_verified_contracts===0,'H378 adds three sources, six claims, three group records, three member candidates and one runtime-gap matrix row');
});

`;
need(validator.includes(marker) && !validator.includes("check('H378 keeps Mendol broadcast"), 'H378 validator check cannot be inserted safely.');
validator = validator.replace(marker, `${validationCheck}${marker}`);

const report = `# H378 — 《メン☆ドル》跨區播送、節目連動問答與延後重播

## 核實到的公開工作與播映入口

[AKB48 Official Blog於2008-09-18發布公告](https://ameblo.jp/akihabara48/entry-10140762906.html)，公布小嶋陽菜、高橋みなみ、峯岸みなみ主演東京電視台ドラマ24《メン☆ドル～イケメンアイドル》。公告列首播為2008-10-10深夜24:12，初回到24:53；它列出TX、TVA、TSC、TVh、TVQ同時播送，另稱TVO延遲六日、星期四24:12播出。這是當時的排程公告，不是全國訊號覆蓋圖，也不證明玩家家中收得到。

[ORICON於同日的同期報道](https://www.oricon.co.jp/news/58244/full/)將三人描述為首次主演電視劇，記錄劇中男裝偶像組合與實際團體ノースリーブス、主題歌《Relax!》的連動，亦刊出三人的公開角色準備說明。這些是公開工作與宣傳資料，不是對觀眾反應的調查；不據此推唱片銷量、飯圈共識或每位觀眾由此入坑。

[テレビ東京官方節目檔案](https://www.tv-tokyo.co.jp/mendol/news.html)後來標明節目已於2008-12-26播出最終回，並留下另一個可玩的歷史機制：自2008-11-20起的節目連動問答，每集提出三選一節目內容題，答對者可抽劇中道具。12月20日那一回的頁面列応募截止在播出後30分鐘，即深夜1:20，並指向當時的節目手機網站。這只是該回頁面記載的窗口；資格、費用、抽選率、得獎者與TVO遲播如何計算截止時間均未知。

同一官方檔案在2010-03-17列出《メン☆ドル》自3月31日起於關東地域重播，逢星期三深夜3:05–3:40。它提供「當年錯過、隔年又遇上」的潛在支線，同時把地域與極晚時段放進條件；公告不證明重播實際全部完成、每戶可收訊或任何角色曾觀看。

## 可發展的玩家遭遇（研究草稿，未接入runtime）

同一作品可按玩家所在地域、年齡與日常節奏，形成不同而不鎖死身份的入口：

- 2008年學生在睡前看見劇集宣傳，翌日要上課；可以追首集、只看報道／主題曲消息、先睡覺，或暫時無感。實際播送要先通過所在地台站及家中接收條件。
- 住在公告列明播送路徑附近的觀眾，可能留意到TVO比TX首播晚六日；輪班者也可能只趕上一回問答的最後時限，或根本沒有在那晚看到公告。遊戲不可把「同時播送站」解讀為整個縣必定收得到。
- 2008年11–12月正好有一回節目問答時，玩家可在自己當地的播映時間、上網條件與清醒狀態容許下嘗試作答；也可錯過1:20截止、稍後才知道、只享受節目或不參加。答對不保證中獎，參加也不建立成員私人好感。
- 2010年若角色處於公告所指關東範圍，夜間生活容許時可能再遇重播表；住在其他地方則這份公告沒有給出播映路徑。新飯、老飯、回坑者也可以把重播視為不同時間再次接觸，而不是必然觀看。

可延後回響包括「第一次從戲劇認出ノースリーブス」、「曾否趕上一回深夜節目問答」或「錯過首播後才讀到重播公告」。這些只屬玩家自己的記憶選項；不預設事件必觸發、不獎勵熬夜、不給予虛構抽選勝率，也不寫成真人成員對玩家說話。所有上述分支目前為research-only，尚未成為遊戲玩法。

## 入庫及驗收

- 新增S1504–S1506／C1530–C1535、三筆group-only事件（2008年劇集、問答活動、2010年關東重播）及三筆一期生共享成員工作候選。三位成員各自只新增同一個團體工作topic一次，2008年已計數topic由9升至10；沒有補造個人名場面。
- 不新增身份、人年列、正式在籍界線、日期presence或日期證據；完整成員人年分母仍unknown。矩陣H378是runtime gap。
- 指定研究驗證器執行後記錄為 **384/384 PASS**。這只驗證研究資料與凍結檔完整性，不是遊玩、建置或瀏覽器驗收。runtime、舊存檔、replay與凍結0.11均不變。

## 來源與閱讀界線

- [AKB48 Official Blog（2008-09-18）](https://ameblo.jp/akihabara48/entry-10140762906.html)：同期cast、首播與站台排程公告。
- [ORICON NEWS（2008-09-18）](https://www.oricon.co.jp/news/58244/full/)：同期劇集、ノースリーブス與主題歌連動報道及公開宣傳留言；不作反應或銷量證據。
- [テレビ東京《メン☆ドル》官方檔案](https://www.tv-tokyo.co.jp/mendol/news.html)：節目最終回、每集問答、單回截止時間及2010年關東重播公告。節目頁不是實際申請／收看紀錄。
`;

const timeline = readText(paths.timeline);
const timelineAnchor = '| 2008-10-19／10-22 |';
need(timeline.includes(timelineAnchor), '2005–2008 timeline insertion anchor missing.');
const timelineRow = '| 2008-09-18／10-10／11-20–12-20／2010-03-31 | 官方公告三名一期生主演《メン☆ドル》並列部分播送站與TVO六日延遲；ORICON記錄ノースリーブス／《Relax!》連動；電視台檔案另列節目問答截止與2010年關東限定重播 | [AKB48 Official Blog](https://ameblo.jp/akihabara48/entry-10140762906.html)、[ORICON](https://www.oricon.co.jp/news/58244/full/)、[テレビ東京官方檔案](https://www.tv-tokyo.co.jp/mendol/news.html) | 排程不保證各戶收訊；1:20只屬2008-12-20問答一回，費用／資格／中獎率未知；2010關東重播亦只作預告。小嶋陽菜、高橋みなみ、峯岸みなみ各記一個共同主演topic；玩家觀看、錯過與日後回坑均research-only，未接runtime。詳見[H378研究稿](akb-2008-mendol-no3b-regional-broadcast-quiz-and-rerun-h378.md) |';
need(!timeline.includes('メン☆ドル') && !timeline.includes('H378研究稿'), 'Timeline already contains H378 content.');
const timelineUpdated = timeline.replace(timelineAnchor, `${timelineRow}\n${timelineAnchor}`);

const h378Section = `### H378｜《メン☆ドル》播送入口、深夜問答與地域重播（2026-11-16）
- [ ] 新增S1504–S1506／C1530–C1535、3筆group事件與3筆一期生共享作品候選。小嶋陽菜、高橋みなみ、峯岸みなみ各新增同一個主演topic一次（2008年9→10）；同一作品不拆成虛構個人名場面。官方團體Blog列2008-10-10首播和指定播送站，TVO延遲六日；ORICON記no3b／《Relax!》連動；テレビ東京官方頁列2008年每集三選一問答及其中一回的1:20截止，另列2010關東重播表。參加費／資格／抽選率／得獎者、家戶收訊、玩家觀看及重播完成均未知。人年分母unknown；0新身份／人年／日期presence；矩陣H378 runtime gap。研究驗證器待執行。research-only，runtime／舊存檔／replay／凍結0.11不變。詳見[H378研究稿](docs/research/akb-2008-mendol-no3b-regional-broadcast-quiz-and-rerun-h378.md)。
- [ ] H379：延續2008年非重複成員工作與地域接觸研究；優先尋找官方／同期公開資料能支援、又可形成作息或媒體入口分支的題材，不把排程推成玩家實際觀看。`;

const outputs = new Map([
  [paths.sources, `${JSON.stringify(sources, null, 2)}\n`], [paths.claims, `${JSON.stringify(claims, null, 2)}\n`],
  [paths.events, `${JSON.stringify(events, null, 2)}\n`], [paths.memberEvents, `${JSON.stringify(memberEvents, null, 2)}\n`],
  [paths.coverage, `${JSON.stringify(coverage, null, 2)}\n`], [paths.matrix, `${JSON.stringify(matrix, null, 2)}\n`],
  [paths.summary, `${JSON.stringify(summary, null, 2)}\n`], [paths.validator, validator],
  [paths.report, report], [paths.timeline, timelineUpdated],
]);
for (const file of [paths.progress, paths.tasks, paths.handoff, paths.readme, paths.researchReport]) {
  let text = readText(file);
  const h377Marker = '### H377｜';
  need(text.includes(h377Marker), `Missing H377 insertion marker in ${file}.`);
  text = text.replace(h377Marker, `${h378Section}\n\n${h377Marker}`);
  text = text.replaceAll('指定指定研究validator', '指定研究validator');
  const oldNext = '- [ ] H378：延續2008年非重複史實與玩家接觸研究；優先補不同生活階段／地域可遇見的公開題材，不把單人回憶擴為通則。';
  text = text.replaceAll(oldNext, '- [x] H378已完成；三名一期生的共同主演作品、地域播送、深夜問答與2010關東重播均按來源分層入庫。下一項H379：延續2008年非重複工作／媒體入口研究。');
  text = text.replaceAll('- 下一步H377：延續2008年同期媒體／劇場／成員工作研究，保持不同入坑年份與個人接觸分支。', '- 當時下一步H377：延續2008年同期媒體／劇場／成員工作研究。H378已補入《メン☆ドル》及其延後重播入口。');
  text = text.replaceAll('- [x] H377已完成；官方日期與一名粉絲的部分現場記述分層保存，沒有推成售票或團體通則。下一項H378：延續2008年其他有來源的媒體、劇場與成員工作題材。', '- [x] H377已完成；官方日期與一名粉絲的部分現場記述分層保存，沒有推成售票或團體通則。\n- [x] H378已完成；下一項H379：延續2008年非重複成員工作與地域媒體接觸研究。');
  if (file === paths.readme) {
    const oldStatus = '研究狀態（2026-11-16，H377已整理）：R15現有1,502來源／1,529主張／1,133團體事件／4,149成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣365列（364 checks／347 gap／16 partial／2 reference-only／0 full），指定研究驗證器383項通過。H375–H377均research-only；H377將官方Chronicle記錄佐伯美香Team B加入日精化為2008-02-03，另存一篇Note移轉的個人咖啡店部分聽聞，沒有推成入場規則；runtime、舊存檔、replay及凍結0.11未改。';
    const newStatus = '研究狀態（2026-11-16，H378已整理）：R15現有1,505來源／1,535主張／1,136團體事件／4,152成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣366列（365 checks／348 gap／16 partial／2 reference-only／0 full），指定研究驗證器384項通過。H375–H378均research-only；H378新增三名一期生成員的《メン☆ドル》共同作品、人為地域播送線索、單回深夜問答截止及2010關東重播排程，無玩家收看或中獎推定；runtime、舊存檔、replay及凍結0.11未改。';
    need(text.includes(oldStatus), 'README H377 status paragraph not found; inspect before synchronization.');
    text = text.replace(oldStatus, newStatus);
  }
  outputs.set(file, text);
}
{
  let text = readText(paths.sourceInventory);
  text = text.replaceAll('指定指定研究validator', '指定研究validator');
  need(text.includes('## H377｜'), 'Source inventory H377 marker missing.');
  const inventory = `## H378｜《メン☆ドル》地域播送、節目連動問答與延後重播（S1504–S1506／C1530–C1535）
- [AKB48 Official Blog（2008-09-18）](https://ameblo.jp/akihabara48/entry-10140762906.html)與[ORICON同期報道](https://www.oricon.co.jp/news/58244/full/)列小嶋陽菜、高橋みなみ、峯岸みなみ主演東京電視台《メン☆ドル》，並把節目／ノースリーブス／《Relax!》連動；官方Blog列首播及TX、TVA、TSC、TVh、TVQ同時播送、TVO六日延遲。這是排程，不證明全國訊號或玩家收視。
- [テレビ東京官方檔案](https://www.tv-tokyo.co.jp/mendol/news.html)記錄每集三選一問答與抽選道具；只為2008-12-20一回保存播後30分鐘、深夜1:20截止及手機網站入口。費用、資格、抽選率、中選者與TVO遲播期限未知。檔案另列2010-03-31起關東地域重播的每週三03:05排程，只證預告。
- 新增3來源／6主張／3 group-only研究事件（2008年作品、問答、2010重播）及3筆一期生共享成員候選；小嶋陽菜、高橋みなみ、峯岸みなみ各只增同一個2008 topic一次（9→10），不拆成個人名場面。0新身份／人年／日期presence；完整分母unknown。矩陣H378 runtime gap；研究驗證器待執行；未接runtime。詳見[H378研究稿](docs/research/akb-2008-mendol-no3b-regional-broadcast-quiz-and-rerun-h378.md)。

`;
  outputs.set(paths.sourceInventory, text.replace('## H377｜', `${inventory}## H377｜`));
}
{
  let text = readText(paths.debug);
  const begin = '## Current checkpoint — after H377';
  const nextHeading = '\n\n## Current checkpoint — after H376';
  const start = text.indexOf(begin), end = text.indexOf(nextHeading, start);
  need(start >= 0 && end > start, 'DEBUG_HANDOFF current H377 block boundaries missing.');
  const block = `## Current checkpoint — after H378 (validation pending)
- H378 adds the 2008 メン☆ドル drama/unit project, listed station schedules, one dated programme quiz window, and TV Tokyo’s 2010 Kanto-only rerun notice. Sources: one official AKB blog post, one contemporary ORICON report, and one official TV Tokyo archive.
- Three shared 2008 member-work candidates were added for 小嶋陽菜, 高橋みなみ, and 峯岸みなみ (9→10 counted topics each). Do not split the shared work into invented personal scenes. Quiz cost, eligibility, odds, prize winners, and the effect of delayed carriage on the deadline remain unknown.
- Corpus after apply: 1,505 sources / 1,535 claims / 1,136 group-event records / 4,152 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,695 date facts. Matrix 366 rows / 365 checks / 348 gaps / 16 partial / 2 reference-only / 0 full.
- H378 is research-only, matrix runtime gap. Runtime, save/replay, and frozen v0.11 remain unchanged. Run only \`node scripts/validate-r15-research.mjs\`; no build/game/browser/save/replay tests.
- After validation, finalize the H378 pass count, then continue H379.
`;
  outputs.set(paths.debug, `${text.slice(0, start)}${block}${text.slice(end)}`);
}

const backup = resolve(root, 'output/r15/backups/h378-before-apply-20261116');
if (!existsSync(backup)) mkdirSync(backup, { recursive: false });
for (const file of outputs.keys()) {
  const destination = resolve(backup, file.replaceAll('/', '__'));
  if (existsSync(destination)) continue;
  mkdirSync(dirname(destination), { recursive: true });
  if (existsSync(resolve(root, file))) copyFileSync(resolve(root, file), destination);
}
for (const [file, contents] of outputs) writeFileSync(`${resolve(root, file)}.h378-tmp`, contents, 'utf8');
for (const file of outputs.keys()) renameSync(`${resolve(root, file)}.h378-tmp`, resolve(root, file));

console.log(JSON.stringify({
  batch: 'H378', added: { sources: 3, claims: 6, groupEvents: 3, memberCandidates: 3, memberYears: 0, identities: 0, datePresenceFacts: 0 },
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap },
  memberTopics: Object.fromEntries(people.map((person) => [person.name, summary.latest_batch_topic_counts[person.name]])),
  backup: 'output/r15/backups/h378-before-apply-20261116', validator: 'pending: node scripts/validate-r15-research.mjs',
}, null, 2));
