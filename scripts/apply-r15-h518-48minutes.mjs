import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H518-2026-11-19-preapply');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
};

if (existsSync(backup)) throw new Error(`Refusing to overwrite existing backup: ${backup}`);
mkdirSync(backup, { recursive: true });
for (const [key, relative] of Object.entries(paths)) {
  const destination = resolve(backup, relative.replaceAll('/', '__'));
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, relative), destination);
}

const readJson = (relative) => JSON.parse(readFileSync(resolve(root, relative), 'utf8'));
const writeJson = (relative, value) => writeFileSync(resolve(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const uniqueAppend = (target, rows, key, label) => {
  for (const row of rows) {
    if (target.some((existing) => existing[key] === row[key])) throw new Error(`Duplicate ${label}: ${row[key]}`);
    target.push(row);
  }
};

const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents);
const coverage = readJson(paths.coverage);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);

const topicGroup = '2007_48minutes_fan_documented_tv_appearances';
const eventIds = [
  'akb-2007-48minutes-jan11-fan-viewing-note',
  'akb-2007-48minutes-episode-11-fan-archive',
];
const memberSpec = [
  { name: '河西智美', id: 'akb-person:893bd299b707', date: '2007-01-11', source: 'AKB15-S2090', claim: 'AKB15-C2209', before: 5 },
  { name: '小野恵令奈', id: 'akb-person:d97b20b602bd', date: '2007-01-11', source: 'AKB15-S2090', claim: 'AKB15-C2209', before: 5 },
  { name: '梅田彩佳', id: 'akb-person:bb56fd47f677', date: '2007-01-11', source: 'AKB15-S2090', claim: 'AKB15-C2209', before: 2 },
  { name: '大島優子', id: 'akb-person:1cf17106cc30', date: '2007-01-11', source: 'AKB15-S2090', claim: 'AKB15-C2209', before: 8 },
  { name: '佐藤夏希', id: 'akb-person:1db386f46abf', date: '2007-07-06', source: 'AKB15-S2091', claim: 'AKB15-C2210', before: 5 },
  { name: '奥真奈美', id: 'akb-person:3aff7e2c8c8d', date: '2007-07-06', source: 'AKB15-S2091', claim: 'AKB15-C2210', before: 3 },
  { name: '小林香菜', id: 'akb-person:5f82c6a406b1', date: '2007-07-06', source: 'AKB15-S2091', claim: 'AKB15-C2210', before: 3 },
  { name: '野呂佳代', id: 'akb-person:956c0ecc3696', date: '2007-07-06', source: 'AKB15-S2091', claim: 'AKB15-C2210', before: 4 },
];

if (summary.latest_research_batch !== 'H517' || sources.length !== 2085 || claims.length !== 2200 || events.length !== 1562 || memberEvents.length !== 5426) {
  throw new Error('Unexpected H518 pre-apply baseline; inspect current state before applying.');
}

const newSources = [
  {
    id: 'AKB15-S2090',
    title: '河西報知器：2007-01-11「AKB48〜48minutes〜」fan viewing note',
    url: 'https://kasaihouchiki.hateblo.jp/archive/2007/01',
    published_at: '2007-01-11',
    publication_date_status: 'The directly opened January 2007 archive displays an entry dated 2007-01-11; the original article body is embedded in the month index.',
    retrieval_status: 'Directly opened contemporaneous monthly archive; one author entry only, not an official program log.',
    retrieved_at: '2026-11-19',
    source_level: 'C_contemporaneous_fan_diary',
    observed_via: 'The 2007-01-11 entry is titled 「Music on TV『AKB48〜48minutes〜』」. Its author lists 河西智美、小野恵令奈、梅田彩佳、大島優子 as appearing and says 小野恵令奈 did the game segment. This is one fan writer’s dated program note; it does not establish an official cast list, exact transmission time, full episode or general audience access. The writer’s impression that 河西智美 looked tired is subjective and is not used as a member fact.',
    content_sensitivity: 'public_group_media_metadata_and_single_fan_viewing_note',
    rights_status: 'Metadata and concise paraphrase only; no images, video or extended text copied.',
    claims: ['AKB15-C2209'],
  },
  {
    id: 'AKB15-S2091',
    title: 'AKB48に関する画像ブログ：MUSIC ON! TV「48minutes #11」fan archive',
    url: 'https://muccmucc.blog.shinobi.jp/48minutes%E7%94%BB%E5%83%8F/',
    published_at: null,
    publication_date_status: 'The directly opened category page contains entries labelled 2007-06-28 (#10) and 2007-07-06 (#11); original page creation/update metadata and the underlying broadcast timestamps are not independently established.',
    retrieval_status: 'Directly opened category archive with episode text and dated headings; the individual #11 permalink returned a cache miss.',
    retrieved_at: '2026-11-19',
    source_level: 'C_contemporaneous_fan_media_archive',
    observed_via: 'The archive describes itself as using TV/DVD material to introduce AKB to people unable to visit the theater or unfamiliar with the group. Its 2007-07-06 heading labels a 「48minutes #11」 entry, lists 佐藤夏希、奥真奈美、小林香菜、野呂佳代, and summarizes a one-minute eyes-closed balance challenge in which 佐藤夏希 is reported to earn one additional minute of program time. The dated heading is preserved as the archive’s label, not independently verified as the transmission timestamp. The page also contains a separate #10 entry dated 2007-06-28; H518 does not count that as another member topic.',
    content_sensitivity: 'public_group_media_metadata_and_fan_archive',
    rights_status: 'Metadata and concise paraphrase only; no page images, video, screenshots or extended dialogue copied.',
    claims: ['AKB15-C2210'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C2209',
    claim: '一位同期粉絲的2007-01-11網誌條目以「Music on TV『AKB48〜48minutes〜』」為題，列出河西智美、小野恵令奈、梅田彩佳、大島優子四人，並把遊戲環節歸於小野恵令奈。這是單一作者的節目接觸記錄，不是官方出演名單、完整節目表或收視調查；網誌日期也未獨立證明原始播出時刻。作者對河西智美看起來疲倦的形容屬個人觀感，不作成員健康或性格事實。',
    source_ids: ['AKB15-S2090'],
    event_date: '2007-01-11',
    known_since: '2007-01-11',
    date_precision: 'Date is the fan archive entry heading; exact MUSIC ON! TV transmission time/date and the complete roster are not independently verified.',
    verification_status: 'One contemporaneous fan diary names four reported participants and one game segment; no station schedule or official cast list located in this batch.',
    claim_type: '48MINUTES_FAN_VIEWING_NOTE_JANUARY_2007',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_media_and_single_fan_testimony',
    rights_status: 'Concise paraphrase only.',
    content_review_status: 'Attribute the cast and game description to this author. Do not turn the writer’s subjective tiredness impression into a fact, member trait, or player-wide reaction.',
  },
  {
    id: 'AKB15-C2210',
    claim: '一個AKB48粉絲影像網誌的分類頁有一則標為2007-07-06的「48minutes #11」摘要，列出佐藤夏希、奥真奈美、小林香菜、野呂佳代，並記述閉眼單腳平衡挑戰；作者把佐藤夏希完成挑戰及節目時間增加一分鐘寫成該段結果。頁面另有2007-06-28的#10摘要。這些是粉絲檔案對節目的轉述，並非電視台播出記錄、逐字核對的官方字幕或獨立出演證明；日期先按檔案標籤保存，不能確定為傳送時間。',
    source_ids: ['AKB15-S2091'],
    event_date: '2007-07-06',
    known_since: '2007-07-06',
    date_precision: 'The archive labels the entry 2007-07-06; individual article permalink cache-missed and the broadcast timestamp is unverified.',
    verification_status: 'One fan media archive identifies episode #11, its reported four participants, challenge and reported outcome; no official episode log or independent cast source located in this batch.',
    claim_type: '48MINUTES_EPISODE_11_FAN_ARCHIVE_SUMMARY',
    module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'public_group_media_and_fan_archive',
    rights_status: 'Concise paraphrase only; no episode images, video, screenshots or dialogue reproduced.',
    content_review_status: 'Keep the lineup, challenge and outcome attributed to the fan archive. Do not infer a member’s private personality, a viewer’s access, or an exact transmission date from the page heading.',
  },
];

const newEvents = [
  {
    id: eventIds[0],
    generation: 2,
    member_ids: memberSpec.slice(0, 4).map((row) => row.id),
    member_names_ja: memberSpec.slice(0, 4).map((row) => row.name),
    event_date: '2007-01-11',
    known_since: '2007-01-11',
    kind: 'fan_reported_music_channel_group_program_appearance',
    source_ids: ['AKB15-S2090'],
    claim_ids: ['AKB15-C2209'],
    verification_status: 'A contemporaneous fan diary names four reported participants and one game segment; the dated page is not an official program schedule or complete cast record.',
    actual_attendance: 'No physical audience count applies. The diary documents one author’s reported program contact; other household viewing, reception and audience size are unknown.',
    event_access: 'The fan calls the show 「Music on TV」/「AKB48〜48minutes〜」. Historical channel package, local carriage, subscription, exact airtime, rerun and the player’s household access are unknown.',
    scope_note: 'Store the page date as the dated fan note, not as a verified transmission timestamp. Count one shared group-media topic, not a separate personality or quote for each member. Exclude the author’s subjective tiredness impression.',
    playability: 'research_only; channel access and viewing are conditional design assumptions, not measured or implemented; a player may read a fan note later, miss it, or opt out.',
  },
  {
    id: eventIds[1],
    generation: 2,
    member_ids: memberSpec.slice(4).map((row) => row.id),
    member_names_ja: memberSpec.slice(4).map((row) => row.name),
    event_date: '2007-07-06',
    known_since: '2007-07-06',
    kind: 'fan_archived_music_channel_episode_challenge_summary',
    source_ids: ['AKB15-S2091'],
    claim_ids: ['AKB15-C2210'],
    verification_status: 'One fan archive labels an entry 2007-07-06 as 「48minutes #11」 and reports four participants and a challenge outcome; the individual permalink and station transmission record were not retrievable.',
    actual_attendance: 'No venue attendance applies. The archive does not establish who watched, audience size, or the player’s exposure.',
    event_access: 'The archive names MUSIC ON! TV but gives no historical package, local carriage, subscription, airtime, rebroadcast or household access details.',
    scope_note: 'The one-minute balance challenge and reported extra program minute are paraphrased from a fan archive. Treat the date as the page’s label, not verified transmission time. It shares one program-level member topic with the January record; do not count #10 separately in this batch.',
    playability: 'research_only; no member dialogue or relationship is invented; story choices may involve viewing if already accessible, reading the recap later, missing it, or skipping it.',
  },
];

const newMemberRows = memberSpec.map((person) => ({
  id: `akb15-member-h518-48minutes-${person.date}-${person.id.split(':')[1]}`,
  generation: 2,
  cohort: '2期',
  member_id: person.id,
  member_name_ja: person.name,
  event_date: person.date,
  announcement_date: null,
  known_since: person.date,
  kind: 'fan_documented_music_channel_group_program_appearance',
  topic_group: topicGroup,
  related_event_id: person.date === '2007-01-11' ? eventIds[0] : eventIds[1],
  source_ids: [person.source],
  claim_ids: [person.claim],
  verification_status: 'One fan diary/archive names the member in a group television-program note; not an official cast record or proof of the player’s viewing.',
  content_sensitivity: 'public_group_media_metadata; no private motive, health state or authentic dialogue inferred',
  member_year_counted: true,
  research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; player channel access, exposure and response are conditional design assumptions and not implemented',
  date_precision: 'Fan entry heading only; underlying transmission date/time is not independently verified.',
  scope_note: 'One shared 2007 48minutes program topic for this named member. The record is source-attributed group work, not a personal highlight, official lineup, or evidence of player access.',
}));

const matrixRow = {
  id: 'H518',
  subject: 'MUSIC ON! TV「AKB48〜48minutes〜」的兩則同期粉絲節目記錄',
  year_range: '2007-01-11 / 2007-07-06 page labels; underlying transmission dates unverified',
  claim_ids: ['AKB15-C2209', 'AKB15-C2210'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '把2007-01-11同期粉絲日記與2007-07-06「48minutes #11」粉絲檔案分開記錄；日期是頁面條目標籤，不能當成電視台核實的傳送時間。八名被來源點名的2期生只共用一個2007節目題材；不把一位作者觀感升格為成員狀態、官方出演名冊或粉絲普遍反應。電視台套餐、地域收視、訂閱、時段、重播、家庭設備和玩家本人觀看均unknown；只能以明示的遊戲假設設計「有收視／讀後記／錯過／略過」分支，不預設每地可收看或有錄影。#11的平衡挑戰與多一分鐘只作粉絲轉述，不複製節目截圖／逐字台詞。新增2來源／2主張／2個group-only節目事件／8個共享成員候選／0新身份、人年或日期presence；runtime、存檔、replay及凍結v0.11不變，全部research-only。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2090',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2091',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2209',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2210',
    `data/research/2026-10-25-akb-milestones/events.json#${eventIds[0]}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventIds[1]}`,
    'data/research/2026-10-25-akb-milestones/member-events.json#shared-2007-topic',
    'docs/research/akb-2007-48minutes-fan-archived-tv-episodes-h518.md',
  ],
  research_status: 'H518 adds two C-level fan records and eight source-attributed member candidates under one shared topic. Neither article is an official episode log; dates label the fan records, not verified transmission times. Player access and runtime remain unverified.',
};

uniqueAppend(sources, newSources, 'id', 'source ID');
uniqueAppend(claims, newClaims, 'id', 'claim ID');
uniqueAppend(events, newEvents, 'id', 'group event ID');
uniqueAppend(memberEvents, newMemberRows, 'id', 'member event ID');
matrix.rows.push(matrixRow);

for (const person of memberSpec) {
  const member = coverage.members.find((row) => row.id === person.id);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2007);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === '2期');
  const event = newMemberRows.find((row) => row.member_id === person.id);
  if (!member || !year || !cohort || !event) throw new Error(`H518 coverage link missing for ${person.name}`);
  if (year.counted_topic_count !== person.before || year.counted_topic_ids.includes(topicGroup)) throw new Error(`Unexpected H518 pre-topic count for ${person.name}`);
  if (!Array.isArray(member.member_event_candidates) || member.member_event_candidates.some((row) => row.topic_group === topicGroup)) throw new Error(`Duplicate shared topic in coverage member row: ${person.name}`);
  year.counted_topic_ids.push(topicGroup);
  year.counted_topic_count = year.counted_topic_ids.length;
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  member.member_event_candidates.push({
    id: event.id,
    event_date: event.event_date,
    event_year: 2007,
    kind: event.kind,
    topic_group: event.topic_group,
    source_ids: event.source_ids,
    verification_status: event.verification_status,
    counted_toward_member_year_target: true,
  });
  member.event_count_by_verified_year['2007'] = (member.event_count_by_verified_year['2007'] ?? 0) + 1;
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(event.id);
}

coverage.counts.source_member_event_candidate_rows += newMemberRows.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;

matrix.date = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

summary.date = '2026-11-19';
summary.latest_research_batch = 'H518';
summary.latest_research_batch_runtime_changed = false;
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = coverage.counts.verified_member_year_denominator;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.current_history_matrix = { ...matrix.counts };
summary.latest_batch_member_event_rows = newMemberRows.length;
summary.latest_batch_member_event_rows_added = newMemberRows.length;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_new_member_names = [];
summary.latest_batch_member_year_names = [];
summary.latest_batch_member_year_pairs = [];
summary.latest_batch_member_topic_names = memberSpec.map((row) => row.name);
summary.latest_batch_existing_member_topic_year_pairs = memberSpec.map((row) => `${row.name}@2007`);
summary.latest_batch_sources_added = newSources.length;
summary.latest_batch_claims_added = newClaims.length;
summary.latest_batch_group_events_added = newEvents.length;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_completed_member_topics = 1;
summary.latest_batch_member_topic_groups_added = 1;
summary.latest_batch_topic_counts = Object.fromEntries(memberSpec.map((row) => [row.name, row.before + 1]));
summary.latest_research_batch_counts = { sources: newSources.length, claims: newClaims.length, group_events_added: newEvents.length, group_events_updated: 0, member_event_candidates_added: newMemberRows.length, shared_member_topic_groups: 1, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false };
summary.latest_research_batch_note = 'H518 adds two dated fan records for MUSIC ON! TV「AKB48〜48minutes〜」and one shared group-media topic for eight named 2期 members. The January diary and July #11 fan archive are not official episode logs; page labels are not verified transmission times. Channel package, region, household access, viewing and exact cast remain unknown. No identity, member-year, date-evidence, runtime, save or replay changes.';
Object.assign(summary, {
  h518_sources_added: newSources.length,
  h518_claims_added: newClaims.length,
  h518_group_events_added: newEvents.length,
  h518_member_event_candidates_added: newMemberRows.length,
  h518_shared_member_topic_groups_added: 1,
  h518_member_years_added: 0,
  h518_date_evidence_facts_added: 0,
  h518_identity_records_added: 0,
  h518_runtime_changed: false,
  h518_validated: false,
  h518_validation_passed: null,
  h518_validation_failed: null,
  h518_validation_scope: 'R15 research-data integrity, source attribution, member-topic linkage, matrix and frozen-version checks; not simulation or browser playthrough',
});
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  member_years_with_at_least_two_topics_legacy_baseline: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  latest_batch_member_event_rows: newMemberRows.length,
  latest_batch_new_member_years: 0,
  latest_batch_member_year_names: [],
  latest_batch_member_topic_names: memberSpec.map((row) => row.name),
};
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.distinct_counted_member_topic_groups = new Set(memberEvents.filter((row) => row.member_year_counted).map((row) => row.topic_group)).size;
summary.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.implementation.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.memberEvents, memberEvents);
writeJson(paths.coverage, coverage);
writeJson(paths.matrix, matrix);
writeJson(paths.summary, summary);

console.log(JSON.stringify({
  batch: 'H518',
  backup,
  additions: { sources: newSources.length, claims: newClaims.length, groupEvents: newEvents.length, memberCandidates: newMemberRows.length, sharedMemberTopicGroups: 1, memberYears: 0, dateEvidenceFacts: 0, identities: 0 },
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records, denominator: coverage.counts.verified_member_year_denominator },
  coverage: { meetsAssignedTarget: coverage.counts.member_years_meeting_assigned_topic_target, belowAssignedTarget: coverage.counts.member_years_below_assigned_topic_target, atLeastTwoTopics: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline },
  matrix: matrix.counts,
}, null, 2));
