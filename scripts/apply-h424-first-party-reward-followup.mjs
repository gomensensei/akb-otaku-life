import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const p = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  staged: chronology + 'staged-members.json', coverage: chronology + 'member-year-coverage.json', roster: chronology + 'member-roster-register.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  readme: 'README.md', progress: 'PROGRESS.md', reportIndex: 'RESEARCH_REPORT.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
  tasks: 'TASKS.md', inventory: 'SOURCE_INVENTORY.md', report: 'docs/research/akb-2016-first-party-reward-delay-and-thumbnail-stage-h424.md',
  h419Report: 'docs/research/akb-2016-election-ballot-and-regional-access-h419.md',
};
const backup = 'output/r15/backups/H424-2026-11-17-preapply';
const sourceIds = Array.from({ length: 6 }, (_, i) => `AKB15-S${1698 + i}`);
const claimIds = Array.from({ length: 6 }, (_, i) => `AKB15-C${1727 + i}`);
const eventIds = ['akb-2016-first-party-new-stage-postponement', 'akb-2017-thumbnail-first-party-stage-debut'];
const topicGroup = 'akb_2017_thumbnail_first_party_reward_stage';
const read = (f) => readFileSync(resolve(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const put = (f, s) => writeFileSync(resolve(root, f), s, 'utf8');
const putJson = (f, x) => put(f, JSON.stringify(x, null, 2) + '\n');
const requireValue = (ok, reason) => { if (!ok) throw new Error(reason); };
const replaceOnce = (s, a, b, reason) => { requireValue(s.includes(a), reason); return s.replace(a, b); };
const unique = (arr, ...items) => [...new Set([...arr, ...items])];
const preserveEol = (f, value) => { const eol = read(f).includes('\r\n') ? '\r\n' : '\n'; put(f, value.replace(/\r?\n/g, eol)); };

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.members);
const staged = json(p.staged), roster = json(p.roster), summary0 = json(p.summary), matrix = json(p.matrix);
requireValue(sources.length === 1695 && claims.length === 1726 && events.length === 1278 && memberEvents.length === 4430
  && summary0.latest_research_batch === 'H423' && summary0.latest_batch_runtime_changed === false
  && matrix.counts.rows === 411 && matrix.counts.checks === 410 && matrix.counts.gap === 393,
  'Expected the validated H423 baseline; refusing to apply H424 to a changed corpus.');
requireValue(!existsSync(resolve(root, backup)) && !existsSync(resolve(root, p.report))
  && sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id))
  && eventIds.every((id) => !events.some((x) => x.id === id)) && !matrix.rows.some((x) => x.id === 'H424'),
  'H424 IDs, report or backup already exist; refusing duplicate import.');

const names = ['入山杏奈','佐々木優佳里','横山由依','峯岸みなみ','向井地美音','武藤十夢','茂木忍','柏木由紀','加藤玲奈','岩立沙穂','岡田奈々','川本紗矢','小嶋真子','込山榛香','高橋朱里','倉野尾成美'];
const unit = new Map([
  ['柏木由紀','コイントス（ソロ）'], ['高橋朱里','すべては途中経過'], ['小嶋真子','すべては途中経過'], ['加藤玲奈','すべては途中経過'], ['川本紗矢','すべては途中経過'], ['佐々木優佳里','すべては途中経過'],
  ['横山由依','過ち'], ['岡田奈々','過ち'], ['武藤十夢','ひび割れた鏡'], ['峯岸みなみ','ひび割れた鏡'], ['倉野尾成美','ひび割れた鏡'], ['茂木忍','ひび割れた鏡'], ['岩立沙穂','ひび割れた鏡'],
  ['向井地美音','バケット'], ['入山杏奈','バケット'], ['込山榛香','バケット'],
]);
const stagedByName = new Map(staged.map((x) => [x.name_ja, x]));
const people = names.map((name) => stagedByName.get(name));
requireValue(names.length === 16 && unit.size === 16 && people.every((x) => x?.id?.startsWith('akb-person:') && x.cohort), 'Expected 16 canonical staged-member identities.');

const sourceRows = [
  { id: sourceIds[0], title: 'AKB48官方2016年新聞索引：總選最多議席成員新公演延期公告標題', url: 'https://www.akb48.co.jp/news/?category=6&date=2016-10-09', published_at: '2016-10-03', publication_date_status: 'Official archive directly lists the dated notice title; detail body unavailable.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_news_archive_index_detail_unavailable', source_level: 'A_official_archive_index_title_only', observed_via: 'The archive lists 「選抜総選挙『最多議席メンバーによる新公演』延期のお知らせ」 on 2016-10-03. The notice body was unavailable, so reason and revised date are unknown.', content_sensitivity: 'public_schedule_change_notice_title', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[0]] },
  { id: sourceIds[1], title: 'AKB48官方：2017-04-30《サムネイル》初日公演演出者公告（搜尋索引）', url: 'https://www.akb48.co.jp/news/detailpage/12478283', published_at: '2017-04-30', publication_date_status: 'Official search-index result displays notice date; detail unavailable.', retrieved_at: '2026-11-17', retrieval_status: 'official_detail_search_index_full_excerpt_detail_unavailable', source_level: 'A_official_detail_search_index_excerpt', observed_via: 'Indexed official notice announces the 2017-05-12 first day and sixteen scheduled names. It is an advance roster, not as-run evidence; completion is crosschecked by same-day reports.', content_sensitivity: 'public_theatre_schedule_cast_notice', rights_status: 'Metadata and paraphrase only; no image or full article copied.', claims: [claimIds[1]] },
  { id: sourceIds[2], title: '日刊スポーツ：2016年第一黨感謝祭舉行及現場報道（搜尋索引）', url: 'https://www.nikkansports.com/entertainment/akb48/news/1691217.html', published_at: '2016-08-08T07:48:00+09:00', publication_date_status: 'Search-index metadata displays the next-day timestamp; direct page cache miss.', retrieved_at: '2026-11-17', retrieval_status: 'contemporaneous_news_search_index_full_excerpt_direct_body_unavailable', source_level: 'B_contemporaneous_entertainment_news_report_indexed', observed_via: 'The indexed next-day report says the August 7 event was held at Saitama Super Arena, reports 22 songs and about 16,000 attendees, and states 28 AKB ranked seats totaled 1,039,172 votes. The audience figure is a report, not an audit; ballots are not unique people.', content_sensitivity: 'public_event_completion_and_reported_metrics', rights_status: 'Metadata and paraphrase only; no photo or full article copied.', claims: [claimIds[2]] },
  { id: sourceIds[3], title: '日刊スポーツ：AKB48《サムネイル》初日公演完成報道', url: 'https://www.nikkansports.com/entertainment/akb48/news/1822368.html', published_at: '2017-05-12T20:29:00+09:00', publication_date_status: 'Same-day report timestamp directly opened.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_contemporaneous_completed_theatre_performance_report', source_level: 'B_contemporaneous_entertainment_news_report', observed_via: 'Reports AKB48 held the first 「サムネイル」 theatre performance on 2017-05-12 and lists its sixteen-song set. This confirms the public event, not player access.', content_sensitivity: 'public_theatre_performance_metadata', rights_status: 'Metadata and paraphrase only; no photo, lyrics or full article copied.', claims: [claimIds[3]] },
  { id: sourceIds[4], title: 'TV LIFE：第一黨獎勵《サムネイル》初日、延後與unit演出名單', url: 'https://www.tvlife.jp/entame/119090', published_at: '2017-05-12', publication_date_status: 'Contemporaneous article displays the date.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_contemporaneous_detailed_performance_and_unit_roster_report', source_level: 'B_contemporaneous_entertainment_media_report', observed_via: 'Reports the 2016 first-party reward show opened on 2017-05-12 after the planned 2016-10-30 date, and names sixteen performers across five units. One shared group topic is attached to those members; no solo highlights are invented.', content_sensitivity: 'public_group_performance_and_named_unit_roles', rights_status: 'Metadata and paraphrase only; no quotes, images, lyrics or full article copied.', claims: [claimIds[4]] },
  { id: sourceIds[5], title: 'AKB48官方唱片目錄：第一黨感謝祭及making-of收錄項目（搜尋索引）', url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=323', published_at: null, publication_date_status: 'Official indexed catalogue identifies the event date and footage; publication/release date and current access are not established.', retrieved_at: '2026-11-17', retrieval_status: 'official_discography_search_index_item_detail_body_unavailable', source_level: 'A_official_discography_indexed_retrospective_listing', observed_via: 'Official indexed listing names the 2016-08-07 festival and a making-of video. This is a retrospective catalogue route; sale window and player viewing are unknown.', content_sensitivity: 'public_archival_video_catalogue_metadata', rights_status: 'Metadata and paraphrase only; no video or artwork copied.', claims: [claimIds[5]] },
];
const claimRows = [
  { id: claimIds[0], claim: 'AKB48官方新聞索引把「選抜総選挙『最多議席メンバーによる新公演』延期のお知らせ」列於2016-10-03。細頁正文未取得，延期原因、新日期與公告細節未知；不能以後來開演日倒推。', source_ids: [sourceIds[0]], event_date: '2016-10-03', known_since: '2016-10-03', date_precision: 'official dated archive index title only', verification_status: 'official_index_confirms_notice_title_only; body_reason_and_revised_date_unknown', scope: 'Keep the original 2016-10-30 plan separate from the later 2017-05-12 show; invent no delay explanation.', valid_from: null, valid_to: null },
  { id: claimIds[1], claim: 'AKB48官方搜尋索引顯示2017-04-30公告預告《サムネイル》於2017-05-12舉行初日公演並列16名預定出演者。這是事前cast，不單獨證明最終演出；完成與個人舞台角色由同期報道另證。', source_ids: [sourceIds[1]], event_date: '2017-04-30/2017-05-12', known_since: '2017-04-30', date_precision: 'indexed official notice and announced show date', verification_status: 'official_indexed_advance_schedule_and_cast; detail_unavailable; completion_crosschecked_elsewhere', scope: 'Do not infer player access, ticket result or final attendance from an advance roster.', valid_from: null, valid_to: null },
  { id: claimIds[2], claim: '日刊スポーツ2016-08-08索引報道指第一黨感謝祭於2016-08-07在さいたまスーパーアリーナ舉行，報告22曲、約16,000觀眾，以及28個AKB上位席共1,039,172票。16,000是媒體數字、不是獨立人數審計；1,039,172是選票數、不是獨立粉絲數。', source_ids: [sourceIds[2], sourceIds[5]], event_date: '2016-08-07', known_since: '2016-08-08', date_precision: 'indexed next-day report with official retrospective catalogue cross-reference', verification_status: 'indexed_media_report_plus_official_retrospective_catalogue; metrics_keep_report_scope', scope: 'Event completion is documented; no player ticket/application/attendance is inferred.', valid_from: null, valid_to: null },
  { id: claimIds[3], claim: '日刊スポーツ2017-05-12同期報道確認AKB48劇場舉行《サムネイル》初日，並列出16首歌；這是完成的公開演出，不代表玩家一定知道或能觀看。', source_ids: [sourceIds[3]], event_date: '2017-05-12', known_since: '2017-05-12', date_precision: 'same-night completed-performance report', verification_status: 'directly_opened_contemporaneous_completed-performance-report', scope: 'No player attendance or viewing inferred.', valid_from: null, valid_to: null },
  { id: claimIds[4], claim: 'TV LIFE報道把2017-05-12《サムネイル》連回2016年第一黨獎勵，記錄横山由依所述原定2016-10-30及延期；文章列出16位成員分屬「コイントス」「すべては途中経過」「過ち」「ひび割れた鏡」「バケット」五首unit曲。成員只共享一筆公演題材，不寫成16段個人名場面或玩家私訊。', source_ids: [sourceIds[1], sourceIds[3], sourceIds[4]], event_date: '2017-05-12', known_since: '2017-05-12', date_precision: 'same-day report with named unit roles', verification_status: 'direct_report_names_all_sixteen_performers; official_advance_roster_is_index_only', scope: 'The original promise referred to top-80 group members; evidence does not explain its relationship to this sixteen-person stage cast.', valid_from: null, valid_to: null },
  { id: claimIds[5], claim: 'AKB48官方唱片目錄索引將2016-08-07第一黨感謝祭及making-of列為影像收錄項目，提供日後官方目錄回看路徑。現時可購買性、發售窗口、地域播放與玩家是否看過都未知。', source_ids: [sourceIds[5]], event_date: '2016-08-07', known_since: null, date_precision: 'event date displayed in current official indexed catalogue', verification_status: 'official_indexed_retrospective_catalogue; present_access_unknown', scope: 'Catalogue presence is not player purchase or viewing.', valid_from: null, valid_to: null },
];

const postponement = { id: eventIds[0], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-10-03', known_since: '2016-10-03', kind: 'first_party_new_stage_postponement_notice', title: '第一黨新公演按下延期：原因與新日期留白', source_ids: [sourceIds[0]], claim_ids: [claimIds[0]], verification_status: 'Official archive index confirms only the dated notice title; body, cause and revised date are unknown.', actual_attendance: 'Notice-date event only; no performance is claimed on this date.', announcement: { original_planned_first_day: '2016-10-30', notice_date: '2016-10-03', notice_title_confirmed: true, reason: 'unknown', replacement_date: 'unknown_not_retrieved' }, playability: 'research_only; a player may wait, follow other songs, hear a friend mention the notice, pause interest or skip; the game must not invent a reason or impose a penalty', related_event_ids: ['akb-2016-election-first-party-reward-rules', eventIds[1]], scope_note: 'The later date comes from separate 2017 sources; it is not in the unread 2016 notice body.' };
const stageEvent = {
  id: eventIds[1], generation: 0, member_ids: people.map((person) => person.id), member_names_ja: names,
  event_date: '2017-05-12', known_since: '2017-05-12', kind: 'first_party_reward_new_stage_first_day',
  title: '延期後的第一黨獎勵公演：《サムネイル》初日',
  source_ids: [sourceIds[1], sourceIds[3], sourceIds[4]], claim_ids: [claimIds[1], claimIds[3], claimIds[4]],
  verification_status: 'The 2017 official advance-cast notice is available only through search indexing; directly opened same-day Nikkan Sports and TV LIFE reports confirm the first-day performance, and TV LIFE names all sixteen performers across five units.',
  actual_attendance: 'The public theatre performance is confirmed; no individual player attendance, ticket result or viewing is inferred.',
  playability: 'research_only; interest may be current or discovered later, and the player may miss, skip or revisit it; no player pathway is implemented.',
  stage: {
    original_reward_announcement_date: '2016-06-01', original_planned_first_day: '2016-10-30',
    postponement_notice_date: '2016-10-03', postponement_reason: 'unknown',
    completed_first_day: '2017-05-12', title_ja: 'サムネイル', named_performer_count: 16,
    units: [...new Set(unit.values())], performers: Object.fromEntries(names.map((name) => [name, unit.get(name)])),
    original_top_80_scope_to_first_day_cast_relationship: 'unknown'
  },
  related_event_ids: ['akb-2016-election-first-party-reward-rules', eventIds[0], 'akb-2016-first-party-festival-oshi-and-dd-seats'],
  scope_note: 'Sixteen sourced first-day performers share one group-work topic. The available sources do not explain how this cast relates to the original top-80-member reward scope; do not infer full fulfilment.'
};
const festival = events.find((x) => x.id === 'akb-2016-first-party-festival-oshi-and-dd-seats');
const rules = events.find((x) => x.id === 'akb-2016-election-first-party-reward-rules');
requireValue(festival && rules, 'Expected H419 first-party event rows.');
festival.source_ids = unique(festival.source_ids, sourceIds[2], sourceIds[5]); festival.claim_ids = unique(festival.claim_ids, claimIds[2], claimIds[5]);
festival.verification_status = 'Official notice records a planned 102-member event and 103 seating choices; indexed next-day report and official retrospective catalogue confirm it was held on 2016-08-07. Individual player attendance remains unknown.';
festival.actual_attendance = 'Public event completion is reported; audience total remains media-reported. No player application, ticket, seat, attendance or viewing inferred.';
festival.seating = { ...festival.seating, completion_status: 'completed_event_supported_by_media_report_and_official_retrospective_catalogue', reported_audience: 16000, audience_is_audited_unique_people: false, reported_ballots: 1039172, ballots_are_unique_people: false, planned_102_is_not_actual_attendance_count: true };
rules.source_ids = unique(rules.source_ids, sourceIds[0], sourceIds[2], sourceIds[3], sourceIds[4], sourceIds[5]);
rules.claim_ids = unique(rules.claim_ids, claimIds[0], claimIds[2], claimIds[3], claimIds[4], claimIds[5]);
rules.verification_status = 'Original top-80 new-stage and 2016-10-30 were official plans; August festival completion is reported and indexed retrospectively; the October 3 postponement title is official but its body is unavailable; the later 2017 stage is documented with a 16-person cast whose relation to the full original scope is unexplained.';
rules.actual_attendance = 'Festival completion documented; no individual player attendance, ticket or member response inferred.';
rules.related_event_ids = unique(rules.related_event_ids, eventIds[0], eventIds[1], 'akb-2016-first-party-festival-oshi-and-dd-seats');

const stageNames = names;
const memberRows = people.map((person) => ({
  id: `akb15-member-h424-thumbnail-first-party-stage-2017-${person.id.replace(':','-')}`,
  generation: Number.isInteger(person.generation) ? person.generation : null, cohort: person.cohort,
  member_id: person.id, member_name_ja: person.name_ja, event_date: '2017-05-12', announcement_date: '2017-04-30', known_since: '2017-05-12',
  kind: 'first_party_reward_stage_named_unit_performance', topic_group: topicGroup,
  related_event_id: eventIds[1], related_event_ids: [...eventIds, 'akb-2016-election-first-party-reward-rules'],
  source_ids: [sourceIds[1], sourceIds[3], sourceIds[4]], claim_ids: [claimIds[1], claimIds[3], claimIds[4]],
  verification_status: 'One shared group-stage topic. Indexed official notice provides advance cast; opened same-day TV LIFE names this member in a performed unit and Nikkan Sports confirms the completed show.',
  content_sensitivity: 'public_named_group_performance; no private dialogue or relationship', member_year_counted: true,
  member_year_count_reason: 'A same-day public report names the member in an actual unit performance on this date; this supports one 2017 activity date, not a continuous membership span.',
  participation_role: `${unit.get(person.name_ja)}；《サムネイル》2017-05-12初日公演共同出演者。`, research_target_tier: 'shared_group_work_topic_non_mandatory',
  playability: 'research_only; later discovery, missed news, no viewing or a different entry route remain possible; no player encounter is implemented',
  date_precision: 'same-day report of completed performance and named unit role',
  scope_note: 'All sixteen rows share one group topic. Unit assignments do not become multiple annual topics; no individual personality, private reaction or player relationship is inferred.',
}));
memberEvents.push(...memberRows);
for (const person of people) {
  person.source_ids = unique(person.source_ids ?? [], sourceIds[3], sourceIds[4]);
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2017])].sort((a,b) => a-b);
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((x) => x.activity_presence_at === '2017-05-12' && x.source_ids?.includes(sourceIds[4]))) person.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2017-05-12', interval_type: 'date-specific named 「サムネイル」 first-day unit performance; no continuous membership inferred',
    source_ids: [sourceIds[3], sourceIds[4]], verification_status: 'same-day performance reports confirm completed show and name this member in a performed unit; date-specific presence only',
    scope: 'One public activity date only; no formal join/departure date or surrounding continuous interval inferred.',
  });
}
const dateFacts = people.map((person) => ({ member_id: person.id, cohort_label: person.cohort, cohort_path_labels: [person.cohort], fact_type: 'date_specific_public_activity_presence', date_value: '2017-05-12', date_precision: 'day', source_ids: [sourceIds[3], sourceIds[4]], status: 'Directly opened same-day reports confirm the completed show; TV LIFE names this member in a performed unit. One date only.', interpretation: 'Supports one 2017 public-work date and a shared group topic; not a formal joining date, continuous service, player attendance or private interaction.' }));
roster.date_evidence.push(...dateFacts); roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count += 16;

const h419 = matrix.rows.find((x) => x.id === 'H419');
h419.year_range = '2016-04-25 to 2017-05-12';
h419.research_status = 'Official rules document 20 ballot routes, the ordinary window, same-day concert-attendee extension and Niigata-resident special ticket route. H424 now documents the August 7 festival completion while player access remains unknown. The October 3 official archive index lists a postponement notice but its body, cause and replacement date are unavailable. Same-day reports confirm the 2017-05-12 Thumbnail first day with sixteen performers; relation to the original top-80 reward scope remains unresolved. The 2017 serial-card Sub-MC campaign remains separate.';
h419.acceptance_contract = 'Keep route-specific ballot qualifications separate; preserve the ordinary June 17 close and June 18 ticket-plus-attendance extension. Niigata residency limits only the special day-ticket route. SHOWROOM points do not directly change election results. The August festival is completed, but 102 planned participants, 28 ranked AKB seats, about 16,000 media-reported audience and 1,039,172 ballots are different denominators. The October postponement title is verified but cause/date body unknown. Link the later 16-person Thumbnail show without claiming full top-80 scope fulfillment. Keep the 2017 serial-card campaign distinct. Never infer player vote, spending, ticket, attendance, streaming, regional reception or private member affection; no runtime/save/replay change.';
h419.evidence = unique(h419.evidence, ...sourceIds.map((id) => akb + 'sources.json#' + id), ...claimIds.map((id) => akb + 'claims.json#' + id), ...eventIds.map((id) => akb + 'events.json#' + id));
h419.note = 'H419 ballot-route rules remain unchanged; H424 supplements public event outcomes. Festival completion is sourced, player attendance is not. The later sixteen-person stage is documented, but its relation to the original top-80 promise is unknown.';

const h424Row = { id: 'H424', subject: '2016第一黨感謝祭完成與延期公演後《サムネイル》初日', year_range: '2016-08-07 to 2017-05-12', claim_ids: claimIds, claim_source: akb + 'claims.json',
  research_status: 'Next-day indexed report and official retrospective catalogue support the 2016 festival completion; an official archive index supports only the October postponement notice title; directly opened same-day reports confirm the 2017 Thumbnail opening. The original top-80 promise and sixteen-person cast scope relationship remains unexplained.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep planned, postponed, completed and retrospective catalogue dates separate. 1,039,172 is ballots, not unique people; about 16,000 is a report figure, 102 was a planned member count, and 16 is the 2017 cast. Do not invent postponement reason or claim that the 16-person first day fulfils all top-80 scope. Optional wait, skip, friend recap, later discovery and re-entry are proposals only; never infer player access, ticket, attendance, travel or viewing. Research-only; no runtime/save/replay changes.',
  evidence: [...sourceIds.map((id) => akb + 'sources.json#' + id), ...claimIds.map((id) => akb + 'claims.json#' + id), ...eventIds.map((id) => akb + 'events.json#' + id), ...memberRows.map((row) => akb + 'member-events.json#' + row.id)],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0', note: 'Sixteen members each share one sourced group-stage topic. They are not sixteen individual highlights. Full member-year denominator remains unknown.' };
matrix.rows.push(h424Row); matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++;

const report = `# H424｜2016第一黨感謝祭完成、延期的新公演與《サムネイル》初日

日期：2026-11-17。狀態：research-only；未接入runtime，未更動存檔／replay或凍結v0.11。

## 查證後的時間線

1. **2016-06-01：公布第一黨獎勵。** AKB48官方預告，最多議席團體可獲「上位80名內該團體成員的新公演」、全團感謝祭及LINE貼圖，初日原排2016-10-30。[官方公告](https://www.akb48.co.jp/news/detailpage/5332822)
2. **2016-08-07：感謝祭確有舉行。** 次日日刊スポーツ報道活動於さいたまスーパーアリーナ舉行、演出22曲、觀眾約16,000。這是媒體口徑，不是審計後的獨立人數。報道也稱AKB48上位28席合計1,039,172票；這是選票數，不是獨立粉絲數。官方影像目錄索引把當日公演及making-of列作DVD內容。官方原先的102人參加計劃不是實際到場人數。[日刊スポーツ報道](https://www.nikkansports.com/entertainment/akb48/news/1691217.html)；[AKB48官方影像目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=323)
3. **2016-10-03：新公演延期公告。** 官方新聞索引直接列出「延期のお知らせ」標題，但細頁正文本輪取不到；延後原因、當時新日期與公告細節全記為未知，不從後來初日倒推。[AKB48官方新聞索引](https://www.akb48.co.jp/news/?category=6&date=2016-10-09)
4. **2017-04-30：公布新初日安排。** 官方搜尋索引列2017-05-12《サムネイル》初日及16名預定cast；細頁未能直讀，所以該名單本身只算預告。
5. **2017-05-12：公演完成。** 日刊スポーツ同期報道確認AKB48劇場舉行《サムネイル》初日並列出16首歌。TV LIFE報道把公演連回2016第一黨獎勵，記錄横山由依所述原定2016-10-30、延後至2017-05-12，並列出16名成員五首unit曲的演出分工。[日刊スポーツ完成報道](https://www.nikkansports.com/entertainment/akb48/news/1822368.html)；[TV LIFE同期報道](https://www.tvlife.jp/entame/119090)

官方最初說的是「上位80名內的最多議席團體成員」新公演；可查到的初日cast是16人。現有來源沒有解釋原始top-80範圍與16人初日如何對應，所以只記「第一黨獎勵公演後來以《サムネイル》初日演出」，不宣稱top-80全員曾演出或所有承諾均已交付。

## 16位同一舞台題材

依TV LIFE報道，柏木由紀演唱「コイントス」；高橋朱里、小嶋真子、加藤玲奈、川本紗矢、佐々木優佳里演唱「すべては途中経過」；横山由依、岡田奈々演唱「過ち」；武藤十夢、峯岸みなみ、倉野尾成美、茂木忍、岩立沙穂演唱「ひび割れた鏡」；向井地美音、入山杏奈、込山榛香演唱「バケット」。每位具名演出者只記一筆共享公演題材，不寫成個人名場面。13人因此新增一筆2017日期限定人年；峯岸みなみ、柏木由紀、倉野尾成美更新既有2017 topic數。這些一日出演不補造正式入團、畢業或連續在籍日期。

## 可以成為互動的粉絲生活路徑（提案，尚未實作）

- **等一個還未知道原因的延期**：玩家可能記得最初預告，後來只看到延期標題；可以繼續等、轉看別的節目、聽朋友簡述、暫停追蹤或略過。事件不自行補上延期原因。
- **感謝祭的現場不等於玩家必然到場**：推し席與DD席是可選的官方票種概念；地點、工作班表、假期、家庭責任、交通預算與抽選結果可限制玩家路線，但本批沒有任何個人中選／到場資料。
- **新飯、老飯、海外飯遇到同一個回歸**：劇場常客可能直接留意初日；遠方、輪班或當時不追AKB的角色可從朋友、報道、官方影像目錄在多年後重遇；也可以一直不知道。身份不鎖定必經事件。
- **消費不是成功條件**：DVD是可能的後來入口；購買窗口、現時可用性、跨區播放與角色是否觀看仍未知。花錢、熬夜、到場都不作成功分數；錯過、淡出、延期後回坑都能保留自己的記憶。
- **回響要尊重角色實際知道的事**：只有角色當年見過／看過的公開內容可記為親歷；多年後才讀到便是後來得知。公開訪談不會變成成員對玩家私下說話或私人好感。

## 驗收狀態與缺口

- 新增6來源、6主張、2群體事件；更新2筆既有第一黨事件；新增16筆成員共享題材、16筆日期presence、13個2017人年；新增1列研究矩陣。
- 2016延期公告正文、原因及新日期未知；2017官方出演公告只取得搜尋索引摘錄；16,000仍為媒體數字；top80承諾與16人初日名單範圍未解。
- 玩家申請／中選／到場／觀影、地方與海外串流、DVD實際購買與觀看均未知。這批未接runtime，尚未實玩。
- 指定研究驗收器 node scripts/validate-r15-research.mjs 執行前待驗；只檢查研究資料、矩陣與凍結版本，不等於遊戲實玩。
`;

let h419Report = read(p.h419Report) + `\n\n## H424來源補充：感謝祭已舉行，玩家到場仍未知\n\nH419當時只有官方售票公告，未證明現場活動完成。日刊スポーツ次日報道索引及AKB48官方影像目錄現補足：第一黨感謝祭於2016-08-07舉行；媒體約16,000觀眾與官方102名預定參加者是不同口徑。玩家申請、中選、到場與觀看仍未知。\n\n新公演原排2016-10-30，官方索引只留下2016-10-03「延期のお知らせ」標題；原因及當時新日期未知。《サムネイル》於2017-05-12初日，TV LIFE與日刊スポーツ確認完成及16人unit演出。這證明後來有一場第一黨獎勵公演，沒有解釋它與原始「top80成員新公演」的範圍關係；不可宣稱top80全員曾演出。詳見[H424研究稿](${p.report})。\n`;

let validator = read(p.validator);
const h424Check = `check('H424 verifies the 2016 first-party festival completion, postponement boundary and 2017 Thumbnail stage',()=>{
 const ids=${JSON.stringify(sourceIds)},cids=${JSON.stringify(claimIds)},eids=${JSON.stringify(eventIds)},names=${JSON.stringify(names)};
 const src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id)),ev=eids.map(id=>groupEvents.find(x=>x.id===id)),rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h424-thumbnail-first-party-stage-2017-')),row=historyMatrix.rows.find(x=>x.id==='H424'),h419=historyMatrix.rows.find(x=>x.id==='H419'),report=readFileSync(resolve(root,'${p.report}'),'utf8'),facts=memberRosterRegister.date_evidence.filter(x=>x.date_value==='2017-05-12'&&x.source_ids.includes('AKB15-S1701')&&x.source_ids.includes('AKB15-S1702'));
 const stage=ev[1],festival=groupEvents.find(x=>x.id==='akb-2016-first-party-festival-oshi-and-dd-seats');
 requireValue(src.length===6&&src[0]?.retrieval_status.includes('official_news_archive_index')&&src[1]?.retrieval_status.includes('official_detail_search_index')&&src[2]?.retrieval_status.includes('search_index_full_excerpt')&&src[3]?.retrieval_status.includes('completed_theatre_performance')&&src[4]?.retrieval_status.includes('detailed_performance')&&src[5]?.retrieval_status.includes('official_discography'),'H424 must preserve official-index limits, direct stage reports and retrospective catalogue.');
 requireValue(cls.length===6&&cls[0]?.claim.includes('原因、新日期')&&cls[2]?.claim.includes('1,039,172')&&cls[2]?.claim.includes('不是獨立')&&cls[4]?.claim.includes('ひび割れた鏡')&&cls[5]?.claim.includes('making-of'),'H424 claims must retain postponement unknowns, ballot denominator and archive boundary.');
 requireValue(ev.length===2&&ev[0]?.announcement?.reason==='unknown'&&stage?.stage?.named_performer_count===16&&stage?.stage?.original_planned_first_day==='2016-10-30'&&stage?.stage?.completed_first_day==='2017-05-12'&&stage?.member_ids.length===16&&festival?.seating?.completion_status.includes('completed_event'),'H424 events must separate notice, completed festival and delayed stage.');
 requireValue(rows.length===16&&new Set(rows.map(x=>x.member_id)).size===16&&new Set(rows.map(x=>x.topic_group)).size===1&&rows.every(x=>x.event_date==='2017-05-12'&&x.member_year_counted===true&&x.source_ids.includes('AKB15-S1701')&&x.source_ids.includes('AKB15-S1702'))&&facts.length===16,'H424 must add one shared sourced stage topic and exact-date presence for sixteen performers.');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&h419?.year_range.endsWith('2017-05-12')&&historyMatrix.counts.rows===412&&historyMatrix.counts.checks===411&&historyMatrix.counts.gap===394&&sources.length===1701&&claims.length===1732&&groupEvents.length===1280&&memberEvents.length===4446&&coverage.counts.source_member_event_candidate_rows===4446&&coverage.counts.known_verified_member_year_records===1083&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2911&&researchSummary.latest_research_batch==='H424'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&report.includes('top-80'),'H424 totals, unknown denominator and research-only boundary must reconcile.');
});`;
requireValue(!validator.includes("check('H424 verifies the 2016 first-party"), 'H424 validator check already exists.');
validator = replaceOnce(validator, "check('H423 verifies the 2016 LOVE TRIP", h424Check + "\n\ncheck('H423 verifies the 2016 LOVE TRIP", 'Cannot insert H424 validator before H423.');
validator = validator.replaceAll('===1070','>=1070').replaceAll('===2895','>=2895').replaceAll('===4430','>=4430').replaceAll('memberEvents.length===4430','memberEvents.length>=4430');
validator = validator.replaceAll('historyMatrix.counts.rows===411','historyMatrix.counts.rows>=411').replaceAll('historyMatrix.counts.checks===410','historyMatrix.counts.checks>=410').replaceAll('historyMatrix.counts.gap===393','historyMatrix.counts.gap>=393');
validator = validator.replaceAll('sources.length===1695','sources.length>=1695').replaceAll('claims.length===1726','claims.length>=1726').replaceAll('groupEvents.length===1278','groupEvents.length>=1278');
validator = validator.replaceAll("researchSummary.latest_research_batch==='H423'", "['H423','H424'].includes(researchSummary.latest_research_batch)");
validator = validator.replace(/'H423'\]\.includes\(researchSummary\.latest_research_batch\)/g, "'H423','H424'].includes(researchSummary.latest_research_batch)");
validator = validator.replaceAll('memberRosterRegister.counts.member_date_evidence_facts===2895','memberRosterRegister.counts.member_date_evidence_facts>=2895').replaceAll('memberRosterRegister.counts.member_date_evidence_facts === 2895','memberRosterRegister.counts.member_date_evidence_facts >= 2895');
validator = validator.replaceAll('coverage.counts.known_verified_member_year_records===1070','coverage.counts.known_verified_member_year_records>=1070').replaceAll('coverage.counts.known_verified_member_year_records === 1070','coverage.counts.known_verified_member_year_records >= 1070');
validator = validator.replaceAll('H419 must not add member rows, identities, person-years or date-presence claims.','H419 itself added no person rows; later H424 records are independently source-linked.');

const batch = '- [x] H424｜2016第一黨感謝祭完成、獎勵公演延期及《サムネイル》回歸（2026-11-17）：新增6來源／6主張／2群體研究事件、更新2筆既有第一黨事件；《サムネイル》初日16名具名演出者各新增1筆共享公開工作題材，16筆日期presence中新增13個2017來源支持人年、更新3個既有人年topic計數。2016-08-07感謝祭已由同期報道及官方影像目錄確認舉行；1,039,172是選票、約16,000是媒體觀眾口徑。2016-10-03官方索引只證明延期公告標題，原因／新日期未知；2017-05-12公演完成，原top80範圍與16人cast關係仍未解。玩家親歷、票務結果與觀影未知；research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H424研究稿](' + p.report + ').';
let inventory = read(p.inventory);
const inventoryBlock = `### H424｜第一黨感謝祭完成與《サムネイル》延期後初日（S1698–S1703／C1727–C1732）\n- [AKB48官方2016新聞索引](https://www.akb48.co.jp/news/?category=6&date=2016-10-09)列10月3日延期公告標題，細頁正文未得；官方2017初日公告只取得搜尋索引。\n- 日刊スポーツ次日搜尋索引報道感謝祭已在2016-08-07舉行（22曲、約16,000觀眾為媒體口徑）；官方影像目錄列making-of。日刊スポーツ與TV LIFE直讀報道確認《サムネイル》於2017-05-12初日完成，TV LIFE列16名unit演出者。\n- top80獎勵與16人初日cast的對應未解。新增6來源／6主張／2群體事件、更新2事件／16共享題材／13新人年／16日期presence、0新身份；新增矩陣H424。research-only。詳見[H424研究稿](${p.report})。\n\n`;
inventory = replaceOnce(inventory, '### H423｜', inventoryBlock + '### H423｜', 'Cannot find H423 source inventory anchor.');
let readme = replaceOnce(read(p.readme), '- [x] H423｜', batch + '\n- [x] H423｜', 'Cannot find README H423 anchor.');
let progress = replaceOnce(read(p.progress), '- [x] H423｜', batch + '\n- [x] H423｜', 'Cannot find PROGRESS H423 anchor.');
let reportIndex = replaceOnce(read(p.reportIndex), '- [x] H423｜', batch + '\n- [x] H423｜', 'Cannot find RESEARCH_REPORT H423 anchor.');
let tasks = replaceOnce(read(p.tasks), '- [x] H423：', `- [x] H424：第一黨感謝祭及《サムネイル》延期後公演；6來源／6主張／2新增群體事件、更新2事件、16成員共享題材、13新人年、16日期presence。延期原因與top80對16人cast範圍關係未知；research-only。\n- [x] H423：`, 'Cannot find TASKS H423 anchor.');
let handoff = replaceOnce(read(p.handoff), '## Latest checkpoint — H423', `## Latest checkpoint — H424\n- ${batch}\n- Totals after apply: 1,701 sources / 1,732 claims / 1,280 group records / 4,446 member candidates; 421 identities / 1,083 known member-years (denominator unknown) / 2,911 date facts. Matrix 412 / 411 / 394 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator result pending the designated research check.\n\n## Previous checkpoint — H423`, 'Cannot find CODEX_HANDOFF H423 anchor.');
let debug = replaceOnce(read(p.debug), '## Current checkpoint — after H423', `## Current checkpoint — after H424\n- H424 confirms the August 2016 festival completion, records only the October postponement notice title, and confirms the 2017-05-12 「サムネイル」 show through same-day reports. Sixteen performers receive one shared topic each; 13 new 2017 date-specific member-years and 3 existing year-topic counts are updated. The top-80 promise-to-16-person cast relation remains unknown.\n- Totals: 1,701 sources / 1,732 claims / 1,280 group records / 4,446 member candidates; 421 identities / 1,083 known member-years (denominator unknown) / 2,911 date facts. Matrix 412 / 411 / 394 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator result pending the designated research check.\n\n## Previous checkpoint — after H423`, 'Cannot find DEBUG_HANDOFF H423 anchor.');

const filesToBackup = [...new Set([...Object.values(p), 'output/r15/research-validation.json', chronology + 'member-year-coverage.json', chronology + 'member-year-evidence-overrides.json'])];
mkdirSync(resolve(root, backup), { recursive: false });
for (const f of filesToBackup) if (existsSync(resolve(root, f))) copyFileSync(resolve(root, f), resolve(root, backup, f.replaceAll('/', '__')));

putJson(p.sources, [...sources, ...sourceRows]); putJson(p.claims, [...claims, ...claimRows]); putJson(p.events, [...events, postponement, stageEvent]); putJson(p.members, memberEvents); putJson(p.staged, staged); putJson(p.roster, roster); putJson(p.matrix, matrix); put(p.validator, validator); put(p.report, report);
preserveEol(p.h419Report, h419Report); preserveEol(p.inventory, inventory); preserveEol(p.readme, readme); preserveEol(p.progress, progress); preserveEol(p.reportIndex, reportIndex); preserveEol(p.tasks, tasks); preserveEol(p.handoff, handoff); preserveEol(p.debug, debug);

execFileSync(process.execPath, ['scripts/build-member-year-coverage.mjs'], { cwd: root, stdio: 'inherit' });
const coverage = json(p.coverage);
roster.counts.known_date_presence_member_year_records = coverage.counts.known_verified_member_year_records;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
putJson(p.roster, roster);
const summary = json(p.summary);
summary.sources = sources.length + 6; summary.claims = claims.length + 6; summary.group_event_research_rows = events.length + 2; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H424'; summary.latest_research_batch_date = '2026-11-17'; summary.latest_batch_sources_added = 6; summary.latest_batch_claims_added = 6;
summary.latest_batch_group_events_added = 2; summary.latest_batch_group_events_updated = 2; summary.latest_batch_member_event_rows_added = 16; summary.latest_batch_member_event_candidates_added = 16;
summary.latest_batch_member_years_added = 13; summary.latest_batch_new_member_years = 13; summary.latest_batch_member_years_updated = 3;
summary.latest_batch_member_year_names_updated = '峯岸みなみ、柏木由紀、倉野尾成美'; summary.latest_batch_identity_records_added = 0; summary.latest_batch_identities_added = 0;
summary.latest_batch_provisional_member_identities_added = 0; summary.latest_batch_date_presence_facts_added = 16; summary.latest_batch_date_evidence_facts_added = 16; summary.latest_batch_date_evidence_rows_added = 16;
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0; summary.latest_batch_member_names = names.join('、'); summary.latest_batch_completed_member_topics = 16;
summary.latest_batch_completed_member_topic_names = names.join('、'); summary.latest_batch_topic_counts = { '2017': 16 }; summary.latest_batch_member_event_candidates_counted = 16;
summary.latest_batch_topic_counts_by_member = Object.fromEntries(names.map((name) => [name, 1]));
summary.latest_batch_counts = { sources: 6, claims: 6, group_events_added: 2, group_events_updated: 2, member_event_rows_added: 16, member_event_candidates_added: 16, member_event_candidates_updated: 0, member_years_added: 13, member_years_updated: 3, identities_added: 0, date_presence_facts_added: 16, date_evidence_rows_added: 16, matrix_rows_added: 1, annual_topic_counts_added: 16 };
summary.latest_research_batch_counts = summary.latest_batch_counts; summary.h424_sources_added = 6; summary.h424_claims_added = 6; summary.h424_group_events_added = 2; summary.h424_group_events_updated = 2; summary.h424_member_event_candidates_added = 16; summary.h424_member_years_added = 13; summary.h424_identities_added = 0; summary.h424_runtime_changed = false; summary.h424_matrix_rows_added = 1;
summary.latest_research_batch_note = batch; summary.latest_batch = batch; summary.latest_batch_note = batch;
summary.latest_batch_source_note = 'The 2016 delay is title-only evidence; the festival completion and 2017 stage are independently supported; player access and top-80-to-16 cast scope remain unknown.';
summary.member_year_coverage.source_member_event_candidate_rows = coverage.counts.source_member_event_candidate_rows; summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
putJson(p.summary, summary);

const finalCoverage = json(p.coverage), finalSummary = json(p.summary), finalRoster = json(p.roster);
console.log(JSON.stringify({ batch: 'H424', backup, sources_added: 6, claims_added: 6, group_events_added: 2, group_events_updated: 2, member_rows_added: 16, years_added: finalCoverage.counts.known_verified_member_year_records - 1070, date_facts_added: 16, totals: { sources: finalSummary.sources, claims: finalSummary.claims, groups: finalSummary.group_event_research_rows, members: finalSummary.member_event_candidates, identities: finalCoverage.counts.unique_member_identity_records, years: finalCoverage.counts.known_verified_member_year_records, year_denominator: finalCoverage.counts.verified_member_year_denominator, date_facts: finalRoster.counts.member_date_evidence_facts, matrix: matrix.counts } }, null, 2));
