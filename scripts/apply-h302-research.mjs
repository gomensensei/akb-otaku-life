import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const read = (key) => JSON.parse(readFileSync(resolve(root, paths[key]), 'utf8'));
const write = (key, value) => writeFileSync(resolve(root, paths[key]), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const sources = read('sources');
const claims = read('claims');
const events = read('events');
const memberEvents = read('memberEvents');
const coverage = read('coverage');
const matrix = read('matrix');
if (sources.some((row) => row.id === 'AKB15-S1338') || claims.some((row) => row.id === 'AKB15-C1351') || matrix.rows.some((row) => row.id === 'H302')) {
  throw new Error('H302 IDs already exist; refusing to apply twice.');
}

const source = {
  id: 'AKB15-S1338',
  title: 'GirlsNews：AKB48＋10!回顧特番與首集內容報道（搜尋索引摘錄）',
  url: 'https://girlsnews.tv/akb/3776',
  published_at: null,
  publication_date_status: 'The search result shows a July 26 11:10 date fragment without a year. The article describes an upcoming August 1 Sunday special consistent with 2010, but the original page timed out on direct opening; keep the exact publication date unknown.',
  retrieved_at: '2026-11-15',
  source_level: 'B_contemporaneous_entertainment_media_search_excerpt',
  observed_via: 'The search-index result exposes the relevant article text. It describes AKB48＋10! #1, broadcast in October 2007 under the subtitle 「パーティーがはじまるよ」, and says its self-introductions included 平嶋夏海 and 渡辺麻友 showing personal favourite items. It also advertises a two-hour retrospective special scheduled for Sunday 2010-08-01 at 13:00 and same-day on-demand release. Direct opening of the article timed out on 2026-11-15. The excerpt does not supply the full #1 cast, an after-broadcast confirmation for the special, regional eligibility, or household viewing evidence.',
  content_sensitivity: 'Public media retrospective and scheduled-program metadata; no private reactions or fan consensus inferred.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full article or images copied',
  claims: ['AKB15-C1351', 'AKB15-C1352'],
  retrieval_status: 'Search-index excerpt contains the relevant paragraphs; direct article page timed out. Keep names limited to the two explicitly mentioned and retain the scheduled special as unconfirmed completion.',
};

const claimsToAdd = [
  {
    id: 'AKB15-C1351',
    claim: 'GirlsNews的搜尋索引摘錄回顧《AKB48＋10!》2007年10月首集「パーティーがはじまるよ」，並稱自我介紹片段包括平嶋夏海與渡辺麻友展示喜愛的私人物品。AKB48官方頻道檔案將首播列為2007-10-02，但官方檔案本身沒有具名名單；現只保存媒體報道明確點名的兩人，不視為完整出演名冊。原報道直接開頁逾時，其刊出年份及確切日期未核定。',
    source_ids: ['AKB15-S330', 'AKB15-S1338'],
    event_date: '2007-10-02',
    known_since: null,
    valid_from: null,
    valid_to: null,
    date_precision: 'The official broadcaster archive supplies the first broadcast date. The indexed retrospective names two people in the October 2007 first episode but does not itself establish the exact broadcast day; the article publication date is unknown.',
    verification_status: 'official_archive_verifies_episode_date; a media search-index excerpt names two reported participants; direct page timed out; no complete cast or independent as-broadcast roster',
    claim_type: '2007_TEAM_B_PLUS10_EPISODE1_TWO_NAMED_APPEARANCES_IN_RETROSPECTIVE_REPORT',
    module: 'MEMBER_PUBLIC_MEDIA_AND_GROUP_WORK',
    sensitivity: 'normal',
    content_sensitivity: 'Public television appearance metadata from a retrospective report; no member dialogue, private response, or fan consensus inferred.',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'The programme archive confirms the episode date and group description, while the GirlsNews search excerpt names only 平嶋夏海 and 渡辺麻友 in the self-introduction passage. Do not infer the complete cast, other members’ presence, player access, or what either member privately felt.',
    content_review_status: 'Keep the direct page timeout and publication-date uncertainty visible. This is a source-limited reported appearance, not an official cast list or exact episode transcript.',
  },
  {
    id: 'AKB15-C1352',
    claim: 'GirlsNews搜尋索引摘錄列出《AKB48＋10!》兩小時回顧特番預定於2010-08-01（日）13:00及同日開始オンデマンド配信；這是媒體預告的排程，不證明節目最終如期播出、配信完成、家庭／地域可觀看或玩家曾收看。',
    source_ids: ['AKB15-S1338'],
    event_date: '2010-08-01',
    known_since: null,
    valid_from: null,
    valid_to: null,
    date_precision: 'The indexed excerpt gives Sunday August 1 at 13:00 and same-day on-demand availability, consistent with 2010; the exact article publication date is not visible and direct page retrieval timed out.',
    verification_status: 'search_indexed_contemporaneous_media_schedule_only; broadcast and on-demand completion not independently confirmed',
    claim_type: '2010_AKB48_PLUS10_RETROSPECTIVE_SPECIAL_SCHEDULED_ONLY',
    module: 'MEDIA_ARCHIVE_AND_REVISIT_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'Public programme schedule; household access, service eligibility, and actual viewing unknown.',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'Treat August 1, 2010 as a reported planned slot only. No player location, subscription, device access, broadcast completion, or individual cast in the special is established.',
    content_review_status: 'Never describe the recap as a confirmed completed broadcast or a guaranteed viewing opportunity.',
  },
];

const premiere = events.find((row) => row.id === 'akb-2007-akb48-plus10-premiere');
if (!premiere) throw new Error('Existing 2007 AKB48＋10! premiere not found.');
premiere.source_ids.push('AKB15-S1338');
premiere.claim_ids.push('AKB15-C1351');
premiere.verification_status = 'official_archive_verifies_first_broadcast; media search-index excerpt names two reported participants in one introduction passage; no complete as-run cast; direct media page timed out';
premiere.scope_note = 'The official CS959 archive confirms the #1 schedule and group concept but has no individual list. A GirlsNews search-index excerpt names only 平嶋夏海 and 渡辺麻友 in the self-introduction segment; keep their member rows source-limited and do not expand the excerpt into a Team B roster.';
premiere.related_event_ids.push('akb-2010-akb48-plus10-retrospective-special-scheduled');

const retrospectiveEvent = {
  id: 'akb-2010-akb48-plus10-retrospective-special-scheduled',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2010-08-01',
  known_since: null,
  kind: 'two_hour_program_retrospective_special_scheduled_only',
  source_ids: ['AKB15-S1338'],
  claim_ids: ['AKB15-C1352'],
  verification_status: 'media search-index excerpt lists a planned broadcast/on-demand schedule; no after-air report or completion confirmation found in this batch',
  actual_attendance: 'Not applicable to a television/on-demand programme. Household access, regional eligibility, actual broadcast completion, and player viewing are unknown.',
  playability: 'research_only; the report offers a possible later archive route, but its exact publication date and the recap’s completed airing are unverified. Do not trigger as a guaranteed view; regional access, subscription, device, school/work schedule, and household choice would need separate evidence.',
  scope_note: 'The report advertises a two-hour recap for 2010-08-01 at 13:00 and same-day on-demand release. It describes selected past segments, not a complete programme or cast. Do not claim the special actually aired or that its named 2007 episode participants were present at the 2010 special.',
  related_event_ids: ['akb-2007-akb48-plus10-premiere'],
};

const newMemberRows = [
  {
    id: 'akb15-member-h302-akb48-plus10-episode1-hirashima-natsumi',
    generation: 1,
    cohort: '1期',
    member_id: 'akb-person:4d0591b9bcdb',
    member_name_ja: '平嶋夏海',
    event_date: '2007-10-02',
    announcement_date: null,
    known_since: null,
    kind: 'member_named_in_first_episode_self_introduction_by_retrospective_report',
    topic_group: 'akb_2007_team_b_plus10_episode1_named_appearances',
    related_event_id: premiere.id,
    source_ids: ['AKB15-S330', 'AKB15-S1338'],
    claim_ids: ['AKB15-C1351'],
    verification_status: 'One indexed media retrospective names this member in the first-episode self-introduction; the direct page timed out. The official channel archive confirms the episode date, not the individual cast.',
    content_sensitivity: 'Public programme appearance metadata from a retrospective report; no personal response or private trait inferred.',
    member_year_counted: true,
    research_target_tier: 'generation_1_to_7_5_topics',
    playability: 'research_only; no player channel access, episode viewing, member dialogue, or runtime choice implemented',
    date_precision: 'The 2007-10-02 first-broadcast date comes from the official channel archive; the retrospective names this member in the episode but its article publication date is unknown.',
    scope_note: 'Counts one shared 2007 programme topic for this named member-year. The media excerpt names only two people and is not a full Team B cast list or evidence of individual feelings.',
  },
  {
    id: 'akb15-member-h302-akb48-plus10-episode1-watanabe-mayu',
    generation: 3,
    cohort: '3期',
    member_id: 'akb-candidate:g3-watanabe-mayu',
    member_name_ja: '渡辺麻友',
    event_date: '2007-10-02',
    announcement_date: null,
    known_since: null,
    kind: 'member_named_in_first_episode_self_introduction_by_retrospective_report',
    topic_group: 'akb_2007_team_b_plus10_episode1_named_appearances',
    related_event_id: premiere.id,
    source_ids: ['AKB15-S330', 'AKB15-S1338'],
    claim_ids: ['AKB15-C1351'],
    verification_status: 'One indexed media retrospective names this member in the first-episode self-introduction; the direct page timed out. The official channel archive confirms the episode date, not the individual cast.',
    content_sensitivity: 'Public programme appearance metadata from a retrospective report; no personal response or private trait inferred.',
    member_year_counted: true,
    research_target_tier: 'historical_kami8_priority_8_topics',
    playability: 'research_only; no player channel access, episode viewing, member dialogue, or runtime choice implemented',
    date_precision: 'The 2007-10-02 first-broadcast date comes from the official channel archive; the retrospective names this member in the episode but its article publication date is unknown.',
    scope_note: 'Counts one shared 2007 programme topic for this named member-year. The media excerpt names only two people and is not a full Team B cast list or evidence of individual feelings.',
  },
];

for (const row of newMemberRows) {
  if (memberEvents.some((existing) => existing.id === row.id)) throw new Error(`Member event already exists: ${row.id}`);
}

const coverageUpdates = [
  { name: '平嶋夏海', memberId: 'akb-person:4d0591b9bcdb', cohort: '1期', generation: 1, target: 5, tier: 'generation_1_to_7_5_topics', before: 3 },
  { name: '渡辺麻友', memberId: 'akb-candidate:g3-watanabe-mayu', cohort: '3期', generation: 3, target: 8, tier: 'historical_kami8_priority_8_topics', before: 4 },
];
for (const item of coverageUpdates) {
  const person = coverage.members.find((row) => row.id === item.memberId);
  const year = coverage.member_years.find((row) => row.member_id === item.memberId && row.year === 2007);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === item.cohort);
  const event = newMemberRows.find((row) => row.member_id === item.memberId);
  if (!person || !year || !cohort || !event) throw new Error(`Coverage identity/year/cohort missing for ${item.name}`);
  if (year.counted_topic_count !== item.before || year.counted_topic_ids.includes(event.topic_group)) throw new Error(`Unexpected pre-H302 topic state for ${item.name}`);
  year.counted_topic_count += 1;
  year.counted_topic_ids.push(event.topic_group);
  person.member_event_candidates.push({
    id: event.id,
    event_date: event.event_date,
    event_year: 2007,
    kind: event.kind,
    topic_group: event.topic_group,
    source_ids: event.source_ids,
    verification_status: event.verification_status,
    counted_toward_member_year_target: true,
  });
  person.event_count_by_verified_year['2007'] = (person.event_count_by_verified_year['2007'] ?? 0) + 1;
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(event.id);
}
coverage.counts.source_member_event_candidate_rows += newMemberRows.length;

const matrixRow = {
  id: 'H302',
  subject: '《AKB48＋10!》首集兩位具名出鏡者與2010回顧特番排程',
  year_range: '2007-10-02 / 2010-08-01 scheduled',
  claim_ids: ['AKB15-C1351', 'AKB15-C1352'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '官方頻道頁核首集日期；GirlsNews搜尋索引摘錄點名平嶋夏海、渡辺麻友於首集自我介紹片段，但原頁逾時且不列完整cast；同篇報道列2010-08-01回顧特番預定時段，沒有播出完成證據。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '首集只為報道明確點名的兩位成員建立同一個Team B節目topic，不把搜尋摘錄擴成全體cast；官方頁只證日期與群體節目內容，GirlsNews直接頁開啟逾時、出版日期未核。兩位既有2007人年題材分別更新為平嶋夏海3→4/5、渡辺麻友4→5/8；兩條參考線仍非必交目標，亦不代表全體成員完成度。2010-08-01的兩小時回顧特番保持scheduled-only；不宣稱已播或玩家看過。若改寫成遭遇，可有已看過首集者重逢、第一次看到的玩家、只想看簡介、受家庭設備／班表限制而略過、或對節目無興趣等分支；不得捏造成員對玩家說話或因觀看增加私人好感。整批research-only，runtime gap。新增1來源／2主張／1團體事件／2具名共享題材；0新身份／人年／日期事實。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S330',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1338',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1351',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1352',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2010-akb48-plus10-retrospective-special-scheduled',
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-h302-akb48-plus10-episode1-hirashima-natsumi',
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-h302-akb48-plus10-episode1-watanabe-mayu',
    'docs/research/akb-2007-akb48-plus10-episode-one-and-2010-recap-h302.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: '新增1個媒體搜尋摘錄／2主張／1 scheduled-only團體事件／2個來源限定的2007具名共享topic；0身份、人年、日期事實。research-only，不是runtime或完整cast驗收。',
};

sources.push(source);
claims.push(...claimsToAdd);
events.push(retrospectiveEvent);
memberEvents.push(...newMemberRows);
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length || matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) {
  throw new Error('History matrix aggregate counts did not reconcile.');
}

write('sources', sources);
write('claims', claims);
write('events', events);
write('memberEvents', memberEvents);
write('coverage', coverage);
write('matrix', matrix);
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records, denominator: coverage.counts.verified_member_year_denominator, matrix: matrix.counts }, null, 2));
