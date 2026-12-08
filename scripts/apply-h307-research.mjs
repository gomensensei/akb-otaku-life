import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: `${dataRoot}/sources.json`, claims: `${dataRoot}/claims.json`, events: `${dataRoot}/events.json`,
  memberEvents: `${dataRoot}/member-events.json`, coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validation: 'output/r15/research-validation.json', validator: 'scripts/validate-r15-research.mjs',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', inventory: 'SOURCE_INVENTORY.md', codex: 'CODEX_HANDOFF.md',
  debug: 'DEBUG_HANDOFF.md', readme: 'README.md',
};
const backupDir = resolve(root, 'output/r15/backups/h307-before-apply');
const read = (key) => JSON.parse(readFileSync(resolve(root, paths[key]), 'utf8'));
const write = (key, value) => writeFileSync(resolve(root, paths[key]), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const sources = read('sources'), claims = read('claims'), events = read('events'), memberEvents = read('memberEvents');
const coverage = read('coverage'), matrix = read('matrix'), summary = read('summary');
const tvSourceId = 'AKB15-S1347', listingSourceId = 'AKB15-S1348';
const claimId = 'AKB15-C1359', fanClaimId = 'AKB15-C1360';
const eventId = 'akb-2008-akb059-sixth-gen-tv-theatre-and-fan-access';
const topicGroup = 'akb_2008_akb059_sixth_gen_tv_before_theatre_and_fan_access';
const takajoId = 'akb-person:fe5dc9d9c394', katanoId = 'akb-person:04025c83d272';
const takajo = coverage.members.find((row) => row.id === takajoId && row.name_ja === '高城亜樹');
const katano = coverage.members.find((row) => row.id === katanoId && row.name_ja === '片野友里恵');
const takajoYear = coverage.member_years.find((row) => row.member_id === takajoId && row.year === 2008);
const katanoYear = coverage.member_years.find((row) => row.member_id === katanoId && row.year === 2008);
const cohort = coverage.cohorts.find((row) => row.cohort_label === '6期');
if (!takajo || !katano || !takajoYear || katanoYear || !cohort) throw new Error('H307 canonical identity/year boundary changed; refusing to apply.');
if (sources.length !== 1345 || claims.length !== 1358 || events.length !== 1063 || memberEvents.length !== 3942 ||
    matrix.counts.rows !== 295 || matrix.counts.checks !== 294 || matrix.counts.gap !== 278 ||
    coverage.counts.known_verified_member_year_records !== 989 || coverage.counts.source_member_event_candidate_rows !== 3942 ||
    coverage.counts.verified_member_year_denominator !== null || takajoYear.counted_topic_count !== 2 ||
    takajoYear.reference_topic_count !== 5 || takajoYear.target_is_mandatory !== false) {
  throw new Error('H306 baseline or unknown-denominator guard changed; refusing to apply H307.');
}
if (sources.some((row) => [tvSourceId, listingSourceId].includes(row.id) || row.url === 'https://note.com/akb48_party/n/nfb1505ba9c53' || row.url === 'https://www.oricon.co.jp/prof/385015/tv/p/59/') ||
    claims.some((row) => [claimId, fanClaimId].includes(row.id)) || events.some((row) => row.id === eventId) ||
    memberEvents.some((row) => row.topic_group === topicGroup) || matrix.rows.some((row) => row.id === 'H307')) {
  throw new Error('H307 identifiers, sources, or topic already exist; refusing to apply twice.');
}
if (takajo.member_event_candidates.some((row) => row.topic_group === topicGroup) || katano.member_event_candidates.some((row) => row.topic_group === topicGroup)) {
  throw new Error('H307 coverage topic already exists; refusing to apply twice.');
}

mkdirSync(backupDir, { recursive: false });
for (const key of Object.keys(paths)) {
  const from = resolve(root, paths[key]);
  const to = resolve(backupDir, paths[key]);
  mkdirSync(resolve(to, '..'), { recursive: true });
  if (existsSync(to)) throw new Error(`H307 backup already exists: ${to}`);
  copyFileSync(from, to);
}

const tvSource = {
  id: tvSourceId,
  title: 'Note移載：一名粉絲記錄《AKB0じ59ふん！》中的6期研究生與劇場觀眾反應',
  url: 'https://note.com/akb48_party/n/nfb1505ba9c53',
  published_at: null,
  publication_date_status: 'The migrated page displays 2025-09-09 and preserves the original timestamp 2008-07-29 03:33:59; the timezone for the original blog timestamp is not stated. Comments are separately timestamped 2008-07-29 and 2008-07-30.',
  retrieved_at: '2026-11-15',
  source_level: 'C_contemporaneous_fan_blog_and_comments_migrated_to_Note_directly_opened',
  observed_via: 'Directly opened the Note-migrated 2008 blog post and its comments. The author says they returned home after a Team B night performance and had just watched AKB0じ59ふん. The author identifies 片野友里恵 and 高城亜樹 in the studio, reports that they joined the ending performance of Baby! Baby! Baby!, and separately describes their impression of Team B members wanting to appear on the programme. A commenter also says they recognized the two trainees. These are attributed fan accounts and opinions; no official episode cast sheet or full recording was reviewed.',
  content_sensitivity: 'Public programme and theatre observations plus attributed fan opinion; no private facts or member-player relationship inferred.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no post/comment text, images or media copied',
  claims: [claimId, fanClaimId],
  retrieval_status: 'Original Note page opened directly. It preserves the original 2008-07-29 03:33:59 timestamp; the author and one commenter separately report seeing the two named trainees in the broadcast. The page is one small fan discussion, not an official cast document or audience sample.',
};
const listingSource = {
  id: listingSourceId,
  title: 'ORICON TV出演情報：2008-07-28《AKB0じ59ふん！》排程',
  url: 'https://www.oricon.co.jp/prof/385015/tv/p/59/',
  published_at: null,
  publication_date_status: 'Current ORICON profile listing with historical July 2008 entries; original entry publication timestamp is not displayed.',
  retrieved_at: '2026-11-15',
  source_level: 'B_historical_tv_schedule_listing_provider_attributed_to_Nippon_Monitor',
  observed_via: 'Directly opened ORICON AKB48 TV-appearance listing. It labels the programme AKB0じ59ふん! on 2008-07-28, 24:59–25:29, and credits Nippon Monitor as the information provider. This verifies a dated schedule listing, not as-run timing or episode cast.',
  content_sensitivity: 'Broadcast schedule metadata only.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only',
  claims: [claimId],
  retrieval_status: 'Historical listing directly opened; it preserves the printed 24:59–25:29 slot. No official station as-run record or episode cast sheet was found in this batch.',
};

const claim = {
  id: claimId,
  claim: 'ORICON TV出演情報把《AKB0じ59ふん！》列於2008-07-28、24:59–25:29；一篇保留2008-07-29 03:33:59原始時間戳的Note移載日誌稱作者在看過Team B夜公演返家後「剛看完」該節目，並在攝影棚辨認片野友里恵與高城亜樹，稱兩人參與片尾《Baby! Baby! Baby!》表演。一名留言者也說自己認出兩人。ORICON只支持刊載的節目時段，成員與歌曲細節均為兩名網誌使用者的目擊報告；本輪未找到官方cast表或完整節目錄影。',
  source_ids: [tvSourceId, listingSourceId],
  event_date: '2008-07-28',
  known_since: '2008-07-29 03:33:59',
  valid_from: null,
  valid_to: null,
  date_precision: 'ORICON labels the schedule date 2008-07-28 and the slot 24:59–25:29, which crosses midnight under the printed notation. The directly opened blog timestamp is 2008-07-29 03:33:59 with no explicit timezone; preserve both forms rather than normalize them.',
  verification_status: 'Dated programme listing plus a directly opened contemporaneous fan diary and a separate comment on that page. Only the programme/time listing is corroborated by the schedule source; named participants and song appearance remain fan testimony, not an official cast list.',
  claim_type: '2008_LATE_NIGHT_PROGRAMME_ROOKIE_VISIBILITY_AND_FAN_REACTION',
  module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'Public programme and theatre exposure; fan assessment is attributed and not generalized.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'One 2008 late-night episode and one author’s linked theatre-to-home viewing route; no complete cast, all-episode appearance, national reach, or universal access inferred.',
  content_review_status: 'The game may present an optional television encounter, curiosity about less familiar trainees, or a player’s own sense of uneven media exposure; the post does not establish an official promotion policy or a fan consensus. Keep sleep, school/work schedules, geography, and later catch-up as distinct player conditions without asserting a 2008 stream or recording access route.',
};
const fanClaim = {
  id: fanClaimId,
  claim: '同一位2008年觀眾記錄：Team B夜公演的自我介紹MC談到想上《AKB0じ59ふん！》，觀眾認為部分成員的電視露出與劇場工作的機會不均，並提及一位B推朋友的即時不滿。這反映一位作者及其所述朋友的個人觀感；文內留言也有不同判斷，不足以代表Team B成員、全體粉絲或營運方立場。',
  source_ids: [tvSourceId],
  event_date: '2008-07-28',
  known_since: '2008-07-29 03:33:59',
  valid_from: null,
  valid_to: null,
  date_precision: 'The Note-migrated diary is timestamped 2008-07-29 03:33:59 and describes the Team B night performance before returning home to watch the late-night episode. The performance date is inferred as the prior evening from this sequence; no official schedule for that particular theatre show is added here.',
  verification_status: 'One fan author directly recounts an MC and their own interpretation; one friend reaction is reported second-hand. A small comment thread includes individual replies and is not a representative sample.',
  claim_type: '2008_FAN_REACTION_TO_TV_EXPOSURE_DISTRIBUTION',
  module: 'FAN_CULTURE_AND_MEDIA_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'Attributed public fan discussion only; paraphrase avoids presenting undocumented real-member quotations as authoritative.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'Preserve one blog author’s account and opinion only; do not infer that members felt rejected, that the programme selected trainees through a particular policy, or that the sentiment was shared by a fan community.',
  content_review_status: 'If adapted, let the player feel curiosity, fairness concerns, mixed reactions, or no strong opinion. Never award a member’s affection or penalize the player for supporting a different Team or cohort.',
};

const memberRows = [
  {
    id: 'akb15-member-h307-akb059-tv-fe5dc9d9c394', generation: 6, cohort: '6期', member_id: takajoId, member_name_ja: '高城亜樹',
    event_date: '2008-07-28', announcement_date: null, known_since: '2008-07-29 03:33:59',
    kind: 'single_fan_reported_late_night_variety_appearance_before_theatre_debut', topic_group: topicGroup,
    related_event_id: eventId, related_event_ids: [eventId], source_ids: [tvSourceId], claim_ids: [claimId],
    verification_status: 'A contemporaneous Note author and one commenter identify 高城亜樹 in the episode; the ORICON schedule does not name cast. Fan testimony only; no official episode cast sheet or full recording reviewed.',
    content_sensitivity: 'Public media appearance and attributed fan response only.', member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics',
    playability: 'research_only; no household reception, viewing, recording, member relationship or saved player memory is implemented',
    date_precision: 'ORICON prints 2008-07-28 24:59–25:29; the fan blog is timestamped 2008-07-29 03:33:59 without explicit timezone.',
    scope_note: 'One shared episode-level appearance topic. The contemporaneous source describes the author’s impression that the two 6期 members had not yet appeared in a theatre performance; this row does not independently establish absence from every earlier stage or promote any lifecycle date.',
  },
  {
    id: 'akb15-member-h307-akb059-tv-04025c83d272', generation: 6, cohort: '6期', member_id: katanoId, member_name_ja: '片野友里恵',
    event_date: '2008-07-28', announcement_date: null, known_since: '2008-07-29 03:33:59',
    kind: 'single_fan_reported_late_night_variety_appearance_before_theatre_debut', topic_group: topicGroup,
    related_event_id: eventId, related_event_ids: [eventId], source_ids: [tvSourceId], claim_ids: [claimId],
    verification_status: 'The Note author and a commenter identify 片野友里恵 in the programme. This row remains attached to the existing staged identity; no verified 2008 member-year, membership interval, or lifecycle date is created.',
    content_sensitivity: 'Public media appearance candidate and attributed fan response only.', member_year_counted: false,
    research_target_tier: 'generation_1_to_7_5_topics_unverified_member_year',
    playability: 'research_only; identity/year qualification and player exposure are not implemented',
    date_precision: 'The programme listing labels 2008-07-28 24:59–25:29; the fan blog post is timestamped the following date.',
    scope_note: 'One source-backed appearance candidate only. Do not promote the staged canonical identity, create a verified year or infer a complete cohort/cast from this single fan source.',
  },
];

const event = {
  id: eventId, generation: 6, member_ids: [takajoId, katanoId], member_names_ja: ['高城亜樹', '片野友里恵'],
  group_relation: '一篇同期日誌把Team B夜公演後、返家觀看《AKB0じ59ふん！》與兩名6期研究生的電視出現連在同一晚；成員辨認、片尾曲與劇場觀眾反應仍屬粉絲報告。',
  event_date: '2008-07-28', known_since: '2008-07-29 03:33:59', kind: 'late_night_trainee_tv_appearance_and_fan_access_discussion',
  source_ids: [tvSourceId, listingSourceId], claim_ids: [claimId, fanClaimId],
  verification_status: 'ORICON provides a dated programme-time listing. One directly opened contemporaneous diary and one commenter identify two trainees and describe a Team B MC/fan reaction. No official episode cast or full recording was reviewed; the commentary is a small, attributed sample.',
  actual_attendance: 'No player attendance or viewing is assumed. One diary author reports seeing the broadcast after a Team B night performance; one commenter separately confirms recognizing the two trainees.',
  playability: 'research_only; possible authored options include stay awake to watch, prioritize sleep before school/work, discover a later recap if a lawful route exists, or form no opinion on the reported exposure imbalance. No broadcast reception, cast, recording access or emotional outcome is guaranteed.',
  scope_note: 'One scheduled late-night broadcast, one direct viewer diary and a small comment thread. The source author’s interpretation of media opportunity is personal; do not generalize member morale, fan consensus, selection policy or individual access. Katano’s member-year remains unverified.',
  related_event_ids: ['akb-2008-akb-1ji59-first-broadcast', 'akb-2008-akbingo-title-era'],
};

const matrixRow = {
  id: 'H307', subject: '2008-07-28《AKB0じ59ふん！》研究生出鏡與一位劇場觀眾的媒體分配觀感',
  year_range: 'ORICON schedule label 2008-07-28 24:59–25:29; fan diary timestamp 2008-07-29 03:33:59',
  claim_ids: [claimId, fanClaimId], claim_source: `${dataRoot}/claims.json`,
  research_status: 'ORICON直接頁只核對節目名稱、日期和跨午夜時段；Note移載同期日誌及留言提供兩名研究生出鏡的粉絲辨認、片尾曲報告、Team B劇場MC與作者個人感受。沒有官方cast表或錄影核對。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把深夜節目、同日晚場公演、返家時間與翌日作息作為可分流的接觸條件。玩家可觀看、先睡、關注新臉孔、支持劇場成員、覺得曝光分配不均或無特別感受；需保留個人觀點，不宣稱成員真實心情或粉絲共識。時段按24:59 notation與次日blog時間分開保存；不推全國覆蓋、實際cast、觀看率、錄影／重播途徑或Katano的已核人年。仍未連runtime、存檔或replay。',
  evidence: [
    `${dataRoot}/sources.json#${tvSourceId}`, `${dataRoot}/sources.json#${listingSourceId}`,
    `${dataRoot}/claims.json#${claimId}`, `${dataRoot}/claims.json#${fanClaimId}`,
    `${dataRoot}/events.json#${eventId}`, ...memberRows.map((row) => `${dataRoot}/member-events.json#${row.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: '新增2來源／2主張／1團體事件／2成員候選；只為高城亜樹@2008新增1個計入題材（2→3），片野友里恵候選因缺已核人年而不計；0新身份／人年／日期事實。H307 research-only。',
};

const takajoEvent = memberRows[0];
const katanoEvent = memberRows[1];
for (const [person, row, counted] of [[takajo, takajoEvent, true], [katano, katanoEvent, false]]) {
  person.member_event_candidates.push({
    id: row.id, event_date: row.event_date, event_year: 2008, kind: row.kind, topic_group: topicGroup,
    source_ids: [tvSourceId], verification_status: row.verification_status, counted_toward_member_year_target: counted,
  });
  person.event_count_by_verified_year ??= {};
  if (counted) person.event_count_by_verified_year['2008'] = (person.event_count_by_verified_year['2008'] ?? 0) + 1;
}
takajoYear.counted_topic_count += 1;
takajoYear.counted_topic_ids.push(topicGroup);
takajoYear.coverage_status = takajoYear.counted_topic_count >= takajoYear.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
takajoYear.assigned_target_status = takajoYear.counted_topic_count >= takajoYear.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
for (const member of [takajo, katano]) {
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(member.member_event_candidates.at(-1).id);
}
coverage.counts.source_member_event_candidate_rows += memberRows.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;

sources.push(tvSource, listingSource); claims.push(claim, fanClaim); events.push(event); memberEvents.push(...memberRows); matrix.rows.push(matrixRow);
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length || matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) throw new Error('H307 matrix aggregates did not reconcile.');

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.latest_research_batch = 'H307'; summary.latest_batch = 'H307';
summary.latest_research_batch_note = 'H307: 2008-07-28 AKB0じ59ふん! schedule and one directly opened contemporaneous diary of a Team B theatre-to-home late-night viewing route. The author and a commenter identify 高城亜樹 and 片野友里恵 in the episode; cast/song details remain attributed fan testimony. A personal discussion records perceived TV exposure imbalance, not community consensus. One counted 高城亜樹@2008 topic (2→3); 片野友里恵 remains an uncounted candidate without a verified year. Research-only.';
summary.latest_batch_note = summary.latest_research_batch_note; summary.latest_batch_sources_added = 2; summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 0; summary.latest_batch_duplicate_member_rows_removed = 0;
summary.latest_batch_member_event_rows_added = 2; summary.latest_batch_member_event_candidates_added = 2; summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_new_member_year_names = []; summary.latest_batch_member_years_added = 0; summary.latest_batch_identity_records_added = 0;
summary.latest_batch_completed_member_topics = 1; summary.latest_batch_member_event_rows_promoted = 0; summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_member_names = ['高城亜樹', '片野友里恵']; summary.latest_batch_member_year_pairs = ['高城亜樹@2008']; summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = { sources: 2, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 2, member_years_added: 0, identities_added: 0 };
summary.latest_batch_topic_counts = { '高城亜樹': takajoYear.counted_topic_count, '片野友里恵': 'unverified-member-year; not counted' };
summary.h307_sources_added = 2; summary.h307_claims_added = 2; summary.h307_group_events_added = 1; summary.h307_member_event_candidates_added = 2; summary.h307_new_member_years_added = 0; summary.h307_runtime_changed = false;
summary.member_year_coverage = { ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
};

const report = `# H307｜2008年深夜節目、6期研究生與電視曝光的個人觀感

## 核對結果

- ORICON的AKB48電視出演資料列出《AKB0じ59ふん！》於2008-07-28的排程，印刷時段為24:59–25:29；該頁標示資訊提供者為ニホンモニター。這是排程表，不是日本テレビ當日播出紀錄或完整出演名單。
- 一篇直接開啟的Note移載同期網誌保留原始時間戳2008-07-29 03:33:59。作者說自己看過Team B夜公演後回家、剛看完節目，並報在攝影棚看到片野友里恵、高城亜樹，片尾兩人也參加《Baby! Baby! Baby!》表演。一位留言者表示也辨認出兩人。兩者是同一頁上的個人觀眾報告，並非官方cast核對或錄影逐格確認。
- 作者另記Team B公演MC中有人談想上該節目，並對電視曝光與劇場工作機會的差異有自己的看法；作者提到一位朋友的不滿。這是少數個人觀感，留言中亦有不同角度，不能寫成成員普遍不滿、營運用人政策或飯圈共識。
- 時間保留ORICON的7/28 24:59–25:29和網誌7/29 03:33:59原樣；節目時段跨午夜標記，不把它們壓成一個無爭議時間點。

## 成員索引

- 高城亜樹@2008新增一個共享節目題材，計入題材由2升至3；距離6期參考目標5尚有差距，目標仍非強制。
- 片野友里恵已有來源受限的canonical候選身份與2008-08-23共享live候選，但尚無已核會員年度列。H307只加未計入人年的來源候選，不補連續在籍區間、不新增身份或人年。

## 原創遊戲遭遇草稿（未實作）

玩家可能先在劇場看過Team B，再在回家途中決定熬夜看深夜節目；也可能為翌日上學、輪班或照顧家人先睡，稍後只從朋友的簡短描述知道有新研究生在螢幕出現。若玩家看了節目，可以對新臉孔感到好奇、惦記現場熟悉的成員、覺得工作曝光不均，或根本不把它當成大事。選擇不會改變成員的私人感受或人氣；節目完整cast、全國覆蓋、錄影／重播途徑、玩家能否收看都沒有被資料保證。以上草稿仍research-only，未接runtime、存檔或replay。

## 入庫與驗收

新增來源AKB15-S1347–S1348、主張AKB15-C1359–C1360、1個團體事件、2個成員事件候選與H307 matrix runtime gap；只有高城亜樹@2008計入一個新題材。新增0身份／人年／日期事實。完整成員與人年分母保持unknown。
`;
writeFileSync(resolve(root, 'docs/research/akb-2008-07-28-akb059-trainee-tv-exposure-and-fan-route-h307.md'), report, 'utf8');

for (const [key, value] of Object.entries({ sources, claims, events, memberEvents, coverage, matrix, summary })) write(key, value);
console.log(JSON.stringify({ batch: 'H307', sourcesAdded: 2, claimsAdded: 2, groupEventsAdded: 1, memberEventCandidatesAdded: 2, countedMemberTopic: `高城亜樹@2008=${takajoYear.counted_topic_count}`, uncountedCandidate: '片野友里恵@2008 (year unverified)', matrix: matrix.counts, backupDir }, null, 2));
