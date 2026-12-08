import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const batch = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: `${batch}sources.json`, claims: `${batch}claims.json`, events: `${batch}events.json`,
  memberEvents: `${batch}member-events.json`, coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2008-wakuwaku-takarajima-and-summer-lips-h383.md',
  sourceInventory: 'SOURCE_INVENTORY.md', timeline: 'docs/research/akb-2005-2008-timeline.md',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
  readme: 'README.md', researchReport: 'RESEARCH_REPORT.md',
};
const tracked = Object.values(paths).filter((file) => file !== paths.report);
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, content) => writeFileSync(resolve(root, file), content, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };

const backupDir = resolve(root, 'output/r15/backups/H383-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of tracked) {
  const source = resolve(root, file), backup = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(source), `Required H383 input missing: ${file}`);
  if (!existsSync(backup)) copyFileSync(source, backup);
}

const sources = JSON.parse(read(paths.sources)), claims = JSON.parse(read(paths.claims));
const events = JSON.parse(read(paths.events)), memberEvents = JSON.parse(read(paths.memberEvents));
const coverage = JSON.parse(read(paths.coverage)), matrix = JSON.parse(read(paths.matrix)), summary = JSON.parse(read(paths.summary));
const validatorBefore = read(paths.validator);
need(summary.latest_research_batch === 'H382' && sources.length === 1512 && claims.length === 1543 && events.length === 1139 && memberEvents.length === 4152,
  'Expected the finalized H382 corpus before H383.');
need(matrix.counts.rows === 370 && matrix.counts.checks === 369 && matrix.counts.gap === 352 && !matrix.rows.some((row) => row.id === 'H383'),
  'H382 matrix baseline differs; inspect before applying.');
need(coverage.counts.unique_member_identity_records === 421 && coverage.counts.known_verified_member_year_records === 1011
  && coverage.counts.verified_member_year_denominator === null && coverage.counts.source_member_event_candidate_rows === memberEvents.length,
  'Member-year denominator/count baseline differs.');

const people = [
  { id: 'akb-person:58aae5951bd8', name: '板野友美', generation: 1, cohort: '1期', tier: 'historical_kami8_priority_8_topics', before: 11 },
  { id: 'akb-person:893bd299b707', name: '河西智美', generation: 2, cohort: '2期', tier: 'generation_1_to_7_5_topics', before: 7 },
];
const sourceIds = ['AKB15-S1515', 'AKB15-S1516', 'AKB15-S1517', 'AKB15-S1518'];
const claimIds = ['AKB15-C1544', 'AKB15-C1545', 'AKB15-C1546', 'AKB15-C1547'];
const festivalId = 'akb-2008-wakuwaku-takarajima-yomiuri-tv-festival';
const liveId = 'akb-2008-summer-lips-wakuwaku-takarajima-live';
const topicId = 'akb_2008_summer_lips_wakuwaku_takarajima_live';
need(people.every((person) => {
  const identity = coverage.members.find((row) => row.id === person.id && row.name_ja === person.name);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008);
  return identity && year && year.counted_topic_count === person.before && year.counted_topic_ids.length === person.before
    && !identity.member_event_candidates.some((row) => row.topic_group === topicId)
    && !memberEvents.some((row) => row.member_id === person.id && row.topic_group === topicId);
}), 'Expected 2008 member-year baselines or no-duplicate topic state for Itano and Kasai.');
need(!sourceIds.some((id) => sources.some((row) => row.id === id)) && !claimIds.some((id) => claims.some((row) => row.id === id))
  && ![festivalId, liveId].some((id) => events.some((row) => row.id === id)), 'One or more H383 IDs already exist.');
need(validatorBefore.includes("check('H382 preserves the planned Kyoto campus event") && validatorBefore.includes("check('H381 separates ORICON"),
  'H382/H381 validator insertion anchor missing.');

const sourceRows = [
  {
    id: sourceIds[0], title: '京橋経済新聞：OBP一帯で夏イベント「わくわく宝島2008」',
    url: 'https://kyobashi.keizai.biz/headline/300/', published_at: '2008-08-08',
    publication_date_status: 'The local-news page displays 2008.08.08.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporaneous_local_news_event_preview',
    observed_via: 'Directly opened the full local-news report. It previews Yomiuri Television’s free-entry 「わくわく宝島2008」 in Osaka Business Park from August 23 through 31, lists seven event areas and says the Twin21 atrium わいわいアリーナ would host music, dance and comedy daily. It lists 10:30–19:00 hours, which differs from Hitachi’s August 18 press release listing 11:00–19:00. This is an event preview, not the day-by-day Summer Lips schedule or proof of every programme.',
    content_sensitivity: 'public_regional_festival_schedule_and_access', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[0]], retrieval_status: 'directly_opened_full_contemporaneous_local_news_preview',
  },
  {
    id: sourceIds[1], title: '日立ニュースリリース：わくわく宝島2008のエリア限定ワンセグ実証実験',
    url: 'https://www.hitachi.co.jp/New/cnews/month/2008/08/0818.html', published_at: '2008-08-18',
    publication_date_status: 'The company press release displays 2008-08-18.', retrieved_at: '2026-11-16',
    source_level: 'A_corporate_primary_source_for_technology_trial',
    observed_via: 'Directly opened the full Hitachi press release, jointly issued with Yomiuri TV, NTT Docomo Kansai and other firms. It says the August 23–31 event in Osaka Business Park would host an area-limited One-Seg trial with comedy-themed live-style programming and associated mobile video delivery; it lists 11:00–19:00. It documents a planned demonstration and technical delivery system, not individual reception, the Summer Lips set, or a home-region broadcast route. Its hours differ from the local-news preview’s 10:30 start and are retained as a source disagreement.',
    content_sensitivity: 'public_regional_mobile_broadcast_trial', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[1]], retrieval_status: 'directly_opened_full_corporate_press_release',
  },
  {
    id: sourceIds[2], title: '大阪LOVERブログ：わくわく宝島2008（8月24日來場回憶）',
    url: 'https://ameblo.jp/roserose190731/entry-12500026184.html', published_at: '2008-09-03',
    publication_date_status: 'The search-indexed entry identifies an original 2008-09-03 post; the current migrated page body directly states the visit date as 8/24, but does not display the original timestamp.',
    retrieved_at: '2026-11-16', source_level: 'D_single_fan_first_person_festival_visit_migrated_blog',
    observed_via: 'Directly opened the complete public migrated blog post. The author says they visited the festival on Sunday 8/24 after deciding not to attend the rainy opening day on 8/23; they describe that day as crowded and hot, discuss long waits, family choices, and a Summer Lips programme note. The post does not clearly say the author personally watched the duo perform, so it is not used as the direct stage-witness claim. Weather, attendance and queue descriptions remain this person’s account.',
    content_sensitivity: 'public_single_fan_family_visit_account; no family names recorded', rights_status: 'attributed_factual_paraphrase_only_no_images_or_full_post_copied',
    claims: [claimIds[2]], retrieval_status: 'directly_opened_migrated_full_blog_post; original_post_timestamp_from_index_only',
  },
  {
    id: sourceIds[3], title: 'こと寿司ブログ：わくわく宝島2008とSummer Lips舞台目擊',
    url: 'https://plaza.rakuten.co.jp/kotozusi/diary/200808250000/', published_at: '2008-08-25T11:39:11+09:00',
    publication_date_status: 'The directly opened blog page displays the 2008-08-25 post date and 11:39:11 update time.',
    retrieved_at: '2026-11-16', source_level: 'D_contemporaneous_single_fan_first_person_stage_witness',
    observed_via: 'Directly opened the full public blog post. The author describes being at Twin21’s わくわくアリーナ when AKB48 members 板野友美 and 河西智美, as the limited Summer Lips unit, were performing; the author says a child could not see the stage well, watched the stage and large screen, listened to several songs, then left for a Jizobon helper commitment. The page is dated 2008-08-25, but does not state the exact visit/performance date. This is one family’s witness, not a crowd consensus or complete set list.',
    content_sensitivity: 'public_single_fan_family_stage_witness; no child names recorded', rights_status: 'attributed_factual_paraphrase_only_no_images_or_full_post_copied',
    claims: [claimIds[3]], retrieval_status: 'directly_opened_full_contemporaneous_fan_blog_post_with_timestamp',
  },
];

const claimRows = [
  {
    id: claimIds[0], claim: '京橋経済新聞於2008-08-08預告読売テレビ主辦的「わくわく宝島2008」將於8月23日至31日在大阪ビジネスパーク舉辦，報道列入場免費、10:30–19:00、七個活動區及Twin21アトリウム的わいわいアリーナ主舞台安排。這是活動預告；文章沒有逐日節目表或Summer Lips演出時刻。',
    source_ids: [sourceIds[0]], event_date: '2008-08-23', known_since: '2008-08-08',
    date_precision: 'Contemporary event preview gives an August 23–31 period and a general daily schedule.',
    verification_status: 'direct_contemporaneous_local_news_preview; announced_festival_period_and_general_access; not_day_by_day_programme',
    valid_from: '2008-08-23', valid_to: '2008-08-31', claim_type: 'CONTEMPORARY_REGIONAL_FESTIVAL_ACCESS_AND_PROGRAMME_PREVIEW',
    module: 'REGIONAL_FAN_ACCESS_AND_LIFE_ROUTINES', sensitivity: 'normal', content_sensitivity: 'public_local_festival_schedule',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'The local report states the event entry was free and gives 10:30–19:00. It does not establish that every attraction or performance was free, when the Summer Lips stage occurred, or any particular player’s arrival.',
    content_review_status: 'Keep festival-wide entry separate from attraction spending, specific stage access, and the different 11:00 start listed in Hitachi’s announcement.',
  },
  {
    id: claimIds[1], claim: '日立於2008-08-18與読売テレビ、NTTドコモ関西等共同公告，在8月23日至31日的大阪ビジネスパーク「わくわく宝島2008」進行會場限定One-Seg實證，提供以お笑い為主題的生放送風格節目及手機影音連動；公告列11:00–19:00。此為技術試驗計劃，非個人收訊記錄，也不證明遠方家中可接收。',
    source_ids: [sourceIds[1]], event_date: '2008-08-23', known_since: '2008-08-18',
    date_precision: 'The company notice gives the planned event period and trial schedule; no individual reception date is available.',
    verification_status: 'direct_corporate_primary_source_for_planned_local_oneseg_trial; actual_household_reception_unknown',
    valid_from: '2008-08-23', valid_to: '2008-08-31', claim_type: 'OFFICIAL_LOCAL_ONESEG_EVENT_TRIAL_ANNOUNCEMENT',
    module: 'FAN_MEDIA_ACCESS_AND_TECHNOLOGY', sensitivity: 'normal', content_sensitivity: 'public_event_limited_mobile_broadcast_trial',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'The One-Seg service was described as area-limited at the event, with two OBP coverage areas in the press release. This does not establish actual reception by a particular device or any signal outside the venue. Hitachi’s listed 11:00 opening differs from the local-news preview’s 10:30 opening; neither is promoted to an as-run record.',
    content_review_status: 'Treat a compatible phone and physical presence as possible design conditions only; actual player reception and exact programme content remain unverified.',
  },
  {
    id: claimIds[2], claim: '一位粉絲在遷移後仍可直讀的博客正文中回憶自己於2008-08-24星期日前往わくわく宝島2008，並稱原本想在8月23日首日到訪、但因下雨改期；作者形容8月24日人多而炎熱，提及排隊、家庭選擇及Summer Lips節目資訊。由於原貼時間只見於搜尋索引、正文未清楚說作者親眼看過Summer Lips，以上只記為個人來場回憶，不當全場天氣／人潮統計或演出目擊。',
    source_ids: [sourceIds[2]], event_date: '2008-08-24', known_since: '2008-09-03',
    date_precision: 'The author explicitly dates their own visit to Sunday 2008-08-24; the original post timestamp comes from the search index and the current migrated page has no visible post time.',
    verification_status: 'directly_read_single_fan_visit_recollection; exact_original_post_metadata_index_only; no_direct_summer_lips_stage_witness_claim',
    valid_from: null, valid_to: null, claim_type: 'ATTRIBUTED_SINGLE_FAN_REGIONAL_FESTIVAL_VISIT_MEMORY',
    module: 'PLAYER_LIFE_ROUTINE_AND_REGIONAL_ACCESS', sensitivity: 'normal', content_sensitivity: 'public_single_fan_weather_crowd_and_family_account',
    rights_status: 'limited_attributed_factual_paraphrase_only',
    scope: 'The rain, heat, crowds, queues and day choice describe one blogger’s experience only. Do not infer measured local weather, attendance counts, universal family behavior, or a Summer Lips performance time.',
    content_review_status: 'Can inspire an optional weather-and-family schedule branch, but record the reported weather as that person’s memory and leave the game-world day variable until other evidence is found.',
  },
  {
    id: claimIds[3], claim: '一篇2008-08-25發布的家庭出遊博客記錄，作者當時在Twin21的わくわくアリーナ看見AKB48成員板野友美與河西智美以期間限定ユニットSummer Lips名義演出，並聽了數首歌曲。作者表示孩子看不清舞台，在舞台與大型螢幕之間觀看，之後因要幫忙地蔵盆而離場。該作者沒有寫明實際到訪／出演的日子；這是單一家人的現場描述，不是完整setlist、觀眾反應或其他成員出席證明。',
    source_ids: [sourceIds[3]], event_date: '2008-08-23/2008-08-31', known_since: '2008-08-25',
    date_precision: 'The witness report is posted 2008-08-25 and places the observed performance within the 2008-08-23–31 festival period; the exact stage date is not stated.',
    verification_status: 'direct_contemporaneous_single_fan_first_person_stage_witness; exact_visit_date_and_full_cast_unknown',
    valid_from: null, valid_to: null, claim_type: 'SINGLE_FAN_WITNESS_OF_SUMMER_LIPS_REGIONAL_FESTIVAL_STAGE',
    module: 'MEMBER_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'public_work_and_attributed_family_viewing_experience',
    rights_status: 'limited_attributed_factual_paraphrase_only',
    scope: 'Supports only the author’s report that the duo performed while the family was present, and their own limited listening/view. It does not give the set time, full songs, complete cast, audience size, member dialogue, or any player contact.',
    content_review_status: 'Use one shared group-work topic for the two named members and attribute the child’s visibility and family departure to this witness only. Do not attach the blog post date as the performance date.',
  },
];

const groupRows = [
  {
    id: festivalId, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2008-08-23', event_end_date: '2008-08-31', known_since: '2008-08-08',
    kind: 'yomiuri_tv_regional_festival_with_twin21_stage_and_local_oneseg_trial', source_ids: [sourceIds[0], sourceIds[1]],
    claim_ids: [claimIds[0], claimIds[1]],
    verification_status: 'A contemporaneous local-news preview and a corporate primary release jointly document the planned Osaka Business Park festival period, public programme zones and a venue-limited One-Seg service trial. The two sources give different opening times (10:30 and 11:00); no as-run schedule or individual reception is established.',
    actual_attendance: 'The festival occurred as a 2008 public event according to the contemporary sources; this research row does not contain an official final attendance count. Individual attendance is separately attributed only in the two fan records.',
    playability: 'research_only; possible paths include free entry to the broad festival, choosing among programme booths and a stage, deciding whether to pay for a specific optional activity, seeing a venue-only mobile broadcast trial, arriving during a crowd or schedule conflict, or skipping the trip. No player path is implemented.',
    scope_note: 'Keep general festival entry free (per the local preview) separate from individually priced attractions described by one fan. Do not apply One-Seg outside the event area or assume a compatible phone. Preserve the 10:30 versus 11:00 schedule discrepancy; previous-year attendance figures are not 2008 counts.',
    related_event_ids: [],
  },
  {
    id: liveId, generation: null, member_ids: people.map((row) => row.id), member_names_ja: people.map((row) => row.name),
    event_date: '2008-08-23/2008-08-31', event_end_date: null, known_since: '2008-08-25',
    kind: 'limited_unit_stage_appearance_with_single_family_witness', source_ids: [sourceIds[2], sourceIds[3]],
    claim_ids: [claimIds[2], claimIds[3]],
    verification_status: 'One contemporary first-person report directly says 板野友美 and 河西智美 performed as Summer Lips while the author’s family was at the Twin21 stage and listened to several songs. A second fan visit account explicitly dates its own outing to August 24 but does not clearly claim direct viewing of the duo. The duo’s exact performance date, full set list and other cast are unresolved.',
    actual_attendance: 'One named public performance is supported by a direct single-fan witness; this is not a total attendance figure or full member attendance register.',
    playability: 'research_only; possible authored situations include arriving during the duo’s set, finding a child cannot see over the crowd and switching to the screen, listening for a few songs before a family or community obligation, or choosing another festival attraction. These experiences belong to one witness and are not universal player outcomes.',
    scope_note: 'The exact stage date is not known; event_date stores the surrounding 2008-08-23–31 festival window. Count at most one shared work topic for 板野友美 and 河西智美; no member-to-player speech, private affection, exact live date, full setlist, or other cast is inferred.',
    related_event_ids: [festivalId],
  },
];

const memberRows = people.map((person) => ({
  id: `akb15-member-h383-summer-lips-${person.id.split(':')[1]}-2008`,
  generation: person.generation, cohort: person.cohort, member_id: person.id, member_name_ja: person.name,
  event_date: '2008-08-23/2008-08-31', announcement_date: null, known_since: '2008-08-25',
  kind: 'shared_limited_unit_live_appearance_during_regional_festival', topic_group: topicId,
  related_event_id: liveId, related_event_ids: [liveId, festivalId], source_ids: [sourceIds[0], sourceIds[1], sourceIds[2], sourceIds[3]],
  claim_ids: [claimIds[0], claimIds[1], claimIds[2], claimIds[3]],
  verification_status: 'One directly retrieved contemporary first-person account names this member as one half of Summer Lips and reports hearing several songs during the live stage. The exact appearance day is not stated; another author’s 8/24 visit account is not treated as a direct performance witness. This is a shared unit-work topic only, not a personal moment or fan consensus.',
  content_sensitivity: 'public_work_and_attributed_single_family_view; no invented dialogue or private characterization',
  member_year_counted: true, research_target_tier: person.tier,
  playability: 'research_only; player exposure depends on travel, schedule, family/community duties, crowd visibility, interest, and local event conditions; no viewing or spending is assumed',
  date_precision: 'The observed work is bounded to the festival period 2008-08-23–31; the witness post is dated 2008-08-25 but does not state the exact visit or performance day. No day-level date-presence fact is added.',
  scope_note: 'Share one Summer Lips live-work topic between 板野友美 and 河西智美. Do not multiply the same stage into separate personal anecdotes, invent stage dialogue or fan/member contact, or count the post date as performance date.',
}));

const matrixRow = {
  id: 'H383', subject: '大阪OBP「わくわく宝島2008」區域活動、One-Seg試播與Summer Lips家庭觀眾記錄',
  year_range: 'Festival scheduled 2008-08-23–31; local-news preview 2008-08-08; Hitachi release 2008-08-18; one attendee recollects 2008-08-24; another stage-witness blog posted 2008-08-25 but does not state visit day.',
  claim_ids: claimIds, claim_source: `${batch}claims.json`,
  research_status: 'A contemporaneous local-news preview and Hitachi corporate release establish the festival context and venue-limited One-Seg trial; their daily opening times differ (10:30 versus 11:00). Two directly read fan blogs provide personal access accounts. One attendee says they visited August 24 after avoiding rain on the 23rd; a separate dated August 25 family blog directly reports listening to Itano/Kasai’s Summer Lips stage, but leaves the visit date and full setlist unstated.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Separate the 2008-08-23–31 regional festival from the Summer Lips stage within it. Keep event entry reported free distinct from paid attractions in one family’s account; do not invent all-in costs. Keep local-news hours 10:30–19:00 and Hitachi hours 11:00–19:00 as a source conflict. Treat One-Seg as a planned venue-local trial, not an at-home regional channel or verified device reception. Count one shared 2008 work topic for 板野友美 and 河西智美 based on one direct fan witness; do not use the 2008-08-25 post date as exact stage date or create date-presence facts. Fan weather/crowd/sightline/family duty are attributed individual experiences; no universal reaction, complete lineup, setlist, attendance count, member speech, or player exposure is inferred. All encounter design remains research-only; no runtime, save/replay, identity, member-year row, or frozen-v0.11 change.',
  evidence: [
    ...sourceIds.map((id) => `${batch}sources.json#${id}`), ...claimIds.map((id) => `${batch}claims.json#${id}`),
    ...groupRows.map((row) => `${batch}events.json#${row.id}`), ...memberRows.map((row) => `${batch}member-events.json#${row.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H383 adds four sources, four claims, two group research records, and two shared member work candidates. 板野友美 moves from 11 to 12 and 河西智美 from 7 to 8 counted 2008 topics; no exact stage date, date-presence, new member-year row, runtime, or full denominator is added.',
};

for (const person of people) {
  const identity = coverage.members.find((row) => row.id === person.id);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008);
  const candidate = memberRows.find((row) => row.member_id === person.id);
  identity.member_event_candidates.push({
    id: candidate.id, event_date: candidate.event_date, event_year: 2008, kind: candidate.kind,
    topic_group: candidate.topic_group, source_ids: candidate.source_ids,
    verification_status: candidate.verification_status, counted_toward_member_year_target: true,
  });
  identity.member_event_candidates.sort((a, b) => a.event_year - b.event_year || a.event_date.localeCompare(b.event_date) || a.id.localeCompare(b.id));
  identity.event_count_by_verified_year['2008'] = (identity.event_count_by_verified_year['2008'] ?? 0) + 1;
  year.counted_topic_count += 1;
  year.counted_topic_ids.push(topicId);
}

sources.push(...sourceRows); claims.push(...claimRows); events.push(...groupRows); memberEvents.push(...memberRows);
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.updated_at = '2026-11-16';
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.group_events = events.length;
summary.member_event_candidates = memberEvents.length; summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.latest_batch = 'H383 documents a regional Yomiuri TV festival, a venue-local One-Seg trial, and one direct family witness of Summer Lips performing; crowd, weather, family duties and exact set date remain attributed or unknown.';
summary.latest_research_batch = 'H383'; summary.latest_research_batch_date = '2026-11-16';
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_sources_added = 4; summary.latest_batch_claims_added = 4; summary.latest_batch_group_events_added = 2; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows = 2; summary.latest_batch_member_event_candidates_added = 2; summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_identity_records_added = 0; summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_member_names = people.map((person) => person.name); summary.latest_batch_member_year_pairs = people.map((person) => `${person.name}@2008`);
summary.latest_batch_completed_member_topics = 2; summary.latest_batch_topic_counts = Object.fromEntries(people.map((person) => [person.name, coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008).counted_topic_count]));
summary.latest_research_batch_counts = { sources: 4, claims: 4, group_events_added: 2, group_events_updated: 0, member_event_candidates_added: 2, member_years_added: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };
summary.latest_batch_source_note = 'S1515 is the directly read 2008-08-08 local-news festival preview; S1516 is Hitachi’s directly read 2008-08-18 local One-Seg trial announcement. S1517 is a migrated fan’s first-person account explicitly dating their own visit to 8/24, with original timestamp available only in an index; S1518 is a directly read 2008-08-25 family witness of the Summer Lips stage that leaves the exact visit date unknown. Two event hours conflict, and one family witness is not a full cast or audience record.';
summary.h383_sources_added = 4; summary.h383_claims_added = 4; summary.h383_group_events_added = 2;
summary.h383_member_event_candidates_added = 2; summary.h383_member_years_added = 0; summary.h383_date_presence_facts_added = 0;
summary.h383_date_evidence_facts_added = 0; summary.h383_runtime_changes = 0; summary.h383_matrix_rows_added = 1;
summary.h383_member_topic_counts = summary.latest_batch_topic_counts;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
summary.research_validation_passed = null; summary.research_validation_failed = null;

const validation = `check('H383 keeps the Waku Waku festival, One-Seg trial, Summer Lips witness, and member topics bounded',()=>{
 const src=${JSON.stringify(sourceIds)}.map(id=>sources.find(x=>x.id===id)), cls=${JSON.stringify(claimIds)}.map(id=>claims.find(x=>x.id===id));
 const festival=groupEvents.find(x=>x.id==='${festivalId}'), live=groupEvents.find(x=>x.id==='${liveId}'), topic='${topicId}';
 const people=['板野友美','河西智美'], rows=memberEvents.filter(x=>x.topic_group===topic), matrix=historyMatrix.rows.find(x=>x.id==='H383');
 const report=readFileSync(resolve(root,'${paths.report}'),'utf8');
 requireValue(src.length===4&&src[0]?.url==='https://kyobashi.keizai.biz/headline/300/'&&src[1]?.url==='https://www.hitachi.co.jp/New/cnews/month/2008/08/0818.html'&&src[3]?.retrieval_status.includes('timestamp'),'H383 must keep its contemporary local and corporate sources plus dated fan witness');
 requireValue(cls[0]?.claim.includes('10:30–19:00')&&cls[0]?.claim.includes('入場免費')&&cls[1]?.claim.includes('One-Seg')&&cls[1]?.claim.includes('11:00–19:00'),'H383 must preserve festival access and the distinct technical-trial schedule');
 requireValue(festival?.event_date==='2008-08-23'&&festival?.event_end_date==='2008-08-31'&&festival?.member_names_ja.length===0&&festival?.scope_note.includes('10:30 versus 11:00'),'H383 must preserve the festival period, no cast, and source schedule disagreement');
 requireValue(cls[2]?.claim.includes('2008-08-24')&&cls[2]?.scope.includes('one blogger')&&cls[3]?.claim.includes('數首歌曲')&&cls[3]?.claim.includes('沒有寫明實際到訪／出演的日子'),'H383 must attribute the weather/visit account and leave the Summer Lips stage date unresolved');
 requireValue(live?.event_date==='2008-08-23/2008-08-31'&&live?.member_names_ja.join('|')===people.join('|')&&live?.verification_status.includes('exact appearance date')&&rows.length===2,'H383 must keep the Summer Lips appearance within the festival period without inventing a day');
 requireValue(people.every(name=>{const identity=coverage.members.find(x=>x.name_ja===name),year=identity&&coverage.member_years.find(x=>x.member_id===identity.id&&x.year===2008);return year?.counted_topic_ids.filter(x=>x===topic).length===1&&year.counted_topic_count===year.counted_topic_ids.length;}),'H383 must add the shared live topic exactly once to both member-year rows');
 requireValue(coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695,'H383 must not add a member-year row, exact date-presence fact, or complete denominator');
 requireValue(matrix?.runtime_status==='gap'&&matrix.runtime_verified===false&&matrix.partial_mechanism_verified===false&&report.includes('未接入runtime')&&report.includes('確切演出日')&&researchSummary.latest_research_batch==='H383'&&researchSummary.latest_batch_runtime_changed===false,'H383 must remain research-only and preserve its exact-date and runtime gap');
 requireValue(sources.length>=1516&&claims.length>=1547&&groupEvents.length>=1141&&memberEvents.length>=4154&&historyMatrix.counts.rows>=371&&historyMatrix.counts.checks>=370&&historyMatrix.counts.gap>=353&&historyMatrix.counts.fully_verified_contracts===0,'H383 corpus and matrix totals must reconcile without changing the unknown member-year denominator');
});

`;
const validator = validatorBefore.replace("check('H382 preserves the planned Kyoto campus event", `${validation}check('H382 preserves the planned Kyoto campus event`)
  .replace("researchSummary.latest_research_batch==='H382'", "['H382','H383'].includes(researchSummary.latest_research_batch)")
  .replace("['H380','H381','H382'].includes(researchSummary.latest_research_batch)", "['H380','H381','H382','H383'].includes(researchSummary.latest_research_batch)")
  .replace("['H381','H382'].includes(researchSummary.latest_research_batch)", "['H381','H382','H383'].includes(researchSummary.latest_research_batch)");
need(validator !== validatorBefore, 'H383 validator did not add or update compatibility assertions.');

const report = `# H383 — 大阪OBP「わくわく宝島2008」與Summer Lips區域舞台

## 史料主線

### 地區活動與媒體入口

[京橋経済新聞於2008-08-08的預告](https://kyobashi.keizai.biz/headline/300/)稱読売テレビ主辦的「わくわく宝島2008」將於8月23日至31日在大阪ビジネスパーク舉行，列入場免費、七個活動區、節目遊戲、餐飲攤位，以及Twin21アトリウム的わいわいアリーナ舞台。該報道列每日10:30–19:00。

[日立與読売テレビ、NTTドコモ関西等於8月18日發布的新聞稿](https://www.hitachi.co.jp/New/cnews/month/2008/08/0818.html)則列8月23日至31日的活動時間為11:00–19:00，並確認活動區內計劃進行限定One-Seg試播，使用分區訊號覆蓋和手機影音連動。這是場內技術試驗，不表示任何玩家在住家收到AKB內容，也沒有指稱Summer Lips節目內容。10:30與11:00兩個開門時間保留為來源差異。

### Summer Lips與個別觀眾視角

[大阪LOVER博客遷移頁](https://ameblo.jp/roserose190731/entry-12500026184.html)作者自述8月24日到場，原本打算首日8月23日去，但因下雨改期；作者把該日形容為人多、炎熱並提到排隊及家庭選擇。正文也列出Summer Lips資訊，但沒有清楚表示作者親眼觀看該表演，因此不把這篇當成演出目擊證詞。

[こと寿司博客於2008-08-25發布的出遊日記](https://plaza.rakuten.co.jp/kotozusi/diary/200808250000/)則直接寫到作者一家當時在Twin21的わくわくアリーナ，遇上板野友美和河西智美以期間限定ユニットSummer Lips名義演出，聽了數首歌曲。作者提到孩子看舞台不清楚，於是交替看舞台與大型螢幕；之後一家人因要幫忙地蔵盆而離開。文章沒有標明到訪／演出日期，所以本批只把演出日期限定在活動期內，不把8月25日的發文時間當成舞台日期。

## 可寫成的玩家遭遇

這個活動把「免費入口」與「到場後的時間、交通、排隊和支出選擇」分開。依同期地方報道，角色可以不消費而入場；一名家庭觀眾另外記錄會場代幣、100円換W100、部分體驗需付W1000。這些是個人記錄中的特定攤位價格，不是全場費用表。

玩家故事可因住在大阪周邊、跨縣旅行、當日是否下雨、學生／工作排班、是否帶小孩、家庭社區義務與對電視節目的興趣而改變：有人只在免費舞台停留；有人排隊後放棄某攤；有人從One-Seg試播攤位第一次接觸會場媒體；有人正好遇上Summer Lips的演出，但因視線被擋而轉看大螢幕；有人聽幾首就趕去幫忙地蔵盆；也有人只從翌日報道和網上日記得知活動。這些分支可導向家庭回憶、地方媒體接觸或之後認出板野／河西，但不是固定飯型或必經事件。

天候、人潮及視線均只按各作者個人經驗歸因。兩篇日記提供不同的日程與觀感；不足以推論全場實際天氣、人數、每個人都看過演出，或兩位成員對觀眾有任何私人回應。Summer Lips舞台的確切演出日、時間、完整曲目和其餘演出者仍未知。One-Seg試播只有在場內局部覆蓋的官方計劃證據；沒有玩家手機接收紀錄。

## 成員年度共用題材

- 板野友美（1期、2008年）及河西智美（2期、2008年）各新增同一個「Summer Lips在地方大型活動舞台」公開工作題材一次。板野的2008年度已計數主題由11增至12，河西由7增至8。
- 這是一個共享雙人組合工作，不拆成兩個個人名場面。沒有新增在籍身份、人年列或精確演出日presence；成員年度的整體母數仍unknown。

## 入庫與驗收

- 新增S1515–S1518／C1544–C1547、兩筆group-level研究記錄、兩筆共享成員工作候選及矩陣H383。
- H383仍為research-only runtime gap，未接入runtime。沒有修改0.12 runtime、存檔、replay或凍結v0.11檔案；指定研究驗證器執行結果待記錄。沒有執行build、遊戲模擬、存檔／replay或browser gameplay tests。
- 原文只作來源元資料與有限度事實轉述，未鏡像圖片、影片、音樂或完整文章。
`;

const timeline = read(paths.timeline);
const timelineMarker = '| 2008-08-04／11 |';
need(timeline.includes(timelineMarker) && !timeline.includes('わくわく宝島2008'), 'Timeline insertion anchor is missing or H383 is already present.');
const timelineRow = '| 2008-08-08／18／23–31 | 京橋経済新聞預告読売テレビ主辦「わくわく宝島2008」於大阪OBP舉行，入場免費、Twin21アトリウム設わいわいアリーナ舞台；日立與合作方另公告場內限定One-Seg試播。兩篇粉絲日記提供不同層級的Summer Lips／家庭觀眾線索，一人直述遇上板野友美與河西智美演出並聽數曲，但未記明實際出演日 | [京橋経済新聞](https://kyobashi.keizai.biz/headline/300/)、[日立新聞稿](https://www.hitachi.co.jp/New/cnews/month/2008/08/0818.html)、[大阪LOVER](https://ameblo.jp/roserose190731/entry-12500026184.html)、[こと寿司](https://plaza.rakuten.co.jp/kotozusi/diary/200808250000/) | 地方媒體列10:30開場，日立列11:00；兩筆均為預告。One-Seg只指會場限定試播。粉絲天氣／人潮／家庭視線屬個人記憶；Summer Lips精確演出日、曲目與完整名單未知。板野／河西各加一個共用topic，不新增日期presence；H383 research-only runtime gap。詳見[研究稿](akb-2008-wakuwaku-takarajima-and-summer-lips-h383.md) |';
const timelineUpdated = timeline.replace(timelineMarker, `${timelineRow}\n${timelineMarker}`);

for (const file of [paths.sources, paths.claims, paths.events, paths.memberEvents, paths.coverage, paths.matrix, paths.summary, paths.validator]) {
  const data = file === paths.sources ? sources : file === paths.claims ? claims : file === paths.events ? events : file === paths.memberEvents ? memberEvents : file === paths.coverage ? coverage : file === paths.matrix ? matrix : file === paths.summary ? summary : null;
  write(file, data ? `${JSON.stringify(data, null, 2)}\n` : validator);
}
write(paths.report, report); write(paths.timeline, timelineUpdated);
console.log(JSON.stringify({ batch: 'H383', sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, matrix: matrix.counts, memberTopicCounts: summary.latest_batch_topic_counts, backedUpFiles: tracked.length }, null, 2));
