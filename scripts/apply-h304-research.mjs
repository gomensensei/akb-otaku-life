import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validation: 'output/r15/research-validation.json',
  validator: 'scripts/validate-r15-research.mjs',
  progress: 'PROGRESS.md',
  tasks: 'TASKS.md',
  sourceInventory: 'SOURCE_INVENTORY.md',
  codexHandoff: 'CODEX_HANDOFF.md',
  debugHandoff: 'DEBUG_HANDOFF.md',
  readme: 'README.md',
};
const backupDir = resolve(root, 'output/r15/backups/h304-before-apply');
const read = (key) => JSON.parse(readFileSync(resolve(root, paths[key]), 'utf8'));
const write = (key, value) => writeFileSync(resolve(root, paths[key]), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const sources = read('sources');
const claims = read('claims');
const events = read('events');
const memberEvents = read('memberEvents');
const coverage = read('coverage');
const matrix = read('matrix');
const summary = read('summary');

const eventId = 'akb-2008-24hour-tv-nissan-gallery-charity-event';
const topicGroup = 'akb_2008_24hour_nissan_gallery_charity_event_shared_topic';
const sourceIds = ['AKB15-S1341', 'AKB15-S1342'];
const claimIds = ['AKB15-C1354', 'AKB15-C1355'];
const members = [
  { id: 'akb-person:96578de08477', name: '大堀恵', generation: 2, cohort: '2期', before: 9 },
  { id: 'akb-person:1cf17106cc30', name: '大島優子', generation: 2, cohort: '2期', before: 8 },
  { id: 'akb-person:58aae5951bd8', name: '板野友美', generation: 1, cohort: '1期', before: 9 },
  { id: 'akb-person:fa184c895afe', name: '篠田麻里子', generation: 1.5, cohort: '1.5期', before: 5 },
  { id: 'akb-person:d49b6f930135', name: '小嶋陽菜', generation: 1, cohort: '1期', before: 7 },
  { id: 'akb-person:268d09987699', name: '峯岸みなみ', generation: 1, cohort: '1期', before: 7 },
  { id: 'akb-person:b74d55ad9b06', name: '高橋みなみ', generation: 1, cohort: '1期', before: 7 },
  { id: 'akb-person:5b8b5d01ccba', name: '浦野一美', generation: 1, cohort: '1期', before: 5 },
  { id: 'akb-candidate:g3-watanabe-mayu', name: '渡辺麻友', generation: 3, cohort: '3期', before: 8 },
];
const memberRows = members.map((person) => ({
  id: `akb15-member-h304-24hour-nissan-${person.id.split(':').at(-1)}`,
  generation: person.generation,
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name,
  event_date: '2008-08-31',
  announcement_date: '2008-08-28',
  known_since: '2008-08-28',
  kind: 'member_named_in_official_24hour_nissan_gallery_schedule_and_single_attendee_report',
  topic_group: topicGroup,
  related_event_id: eventId,
  source_ids: sourceIds,
  claim_ids: claimIds,
  verification_status: 'The AKB48 Official Blog named this member in the planned nine-person event roster; one contemporaneous fan-post search-index excerpt repeats that roster while reporting arrival during the auction. Individual stage time or presence at each segment is not verified.',
  content_sensitivity: 'Publicly announced group work and one attributed fan attendance account; no member-player relationship or community-wide opinion inferred.',
  member_year_counted: true,
  research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; player notice, travel, time off, venue access and later exposure are not implemented',
  date_precision: 'The official notice names August 31, 2008 as the event date and was published August 28; the indexed fan post preserves an original September 1 timestamp. No individual member appearance times are known.',
  scope_note: 'One shared 2008 public-work topic, not a per-member highlight. The roster was officially scheduled and appears in one attendee account; this does not establish the exact stage time for each person, television transmission of the venue segment, player attendance, successful auction bids, or objective popularity.',
}));

if (sources.some((row) => sourceIds.includes(row.id)) || claims.some((row) => claimIds.includes(row.id)) || events.some((row) => row.id === eventId) || memberEvents.some((row) => row.topic_group === topicGroup || memberRows.some((candidate) => candidate.id === row.id)) || matrix.rows.some((row) => row.id === 'H304')) {
  throw new Error('H304 identifiers already exist; refusing to apply twice.');
}
if (sources.length !== 1339 || claims.length !== 1353 || events.length !== 1060 || memberEvents.length !== 3908 || matrix.counts.rows !== 292 || matrix.counts.checks !== 291 || matrix.counts.gap !== 275 || coverage.counts.known_verified_member_year_records !== 989 || coverage.counts.source_member_event_candidate_rows !== 3908) {
  throw new Error('H303 corpus baseline changed; refusing to apply against an unexpected snapshot.');
}
for (const person of members) {
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008);
  if (!year || year.counted_topic_count !== person.before || year.counted_topic_ids.includes(topicGroup)) {
    throw new Error(`Unexpected H304 2008 topic count for ${person.name}.`);
  }
}

mkdirSync(backupDir, { recursive: true });
for (const key of Object.keys(paths)) {
  const sourcePath = resolve(root, paths[key]);
  const backupPath = resolve(backupDir, paths[key]);
  mkdirSync(resolve(backupPath, '..'), { recursive: true });
  if (existsSync(backupPath)) throw new Error(`H304 backup already exists: ${backupPath}`);
  copyFileSync(sourcePath, backupPath);
}

const sourceRows = [
  {
    id: 'AKB15-S1341',
    title: 'AKB48 Official Blog：24時間テレビ連動・日産本社ギャラリー活動公告',
    url: 'https://ameblo.jp/akihabara48/entry-10132643890.html',
    published_at: '2008-08-28T11:05:08+09:00',
    publication_date_status: 'The official Ameba page displays the publication timestamp 2008-08-28 11:05:08 JST.',
    retrieved_at: '2026-11-15',
    source_level: 'A_official_group_blog_event_announcement_directly_opened',
    observed_via: 'Directly opened the AKB48 Official Blog notice. It announces a 2008-08-31 program-linked event at 日産本社ギャラリー, calls entry free, lists a live performance and charity auction, names nine scheduled AKB48 members, and names the event hosts. It does not give a capacity, application/queue procedure, precise member times, or proof that the venue segment was televised; retain the roster as planned unless a separately attributed event account is used.',
    content_sensitivity: 'Public event schedule and named professional activity; no private information.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no event page or images copied',
    claims: ['AKB15-C1354'],
    retrieval_status: 'Official blog page directly opened. It confirms the announcement, planned roster, venue name and free-entry statement, not event completion or broadcast transmission.',
  },
  {
    id: 'AKB15-S1342',
    title: 'Note移載：一名觀眾的「24時間TV 日産ギャラリー」同期日誌索引摘錄',
    url: 'https://note.com/akb48_party/n/n30c8874bafb0',
    published_at: null,
    publication_date_status: 'The indexed article text preserves an original post timestamp of 2008-09-01 03:30:46; timezone is not explicitly stated. The current Note page shows a 2025-09-10 migration date, so the original date and migration display are kept separate.',
    retrieved_at: '2026-11-15',
    source_level: 'C_contemporaneous_fan_testimony_search_index_excerpt',
    observed_via: 'The Note page could not be directly opened; its search-index excerpt exposes the title, the embedded original 2008-09-01 timestamp, and the relevant text. One author says they arrived while the charity auction was already underway, lists the same nine members as the official planned roster, and describes signed items and their own impression that some audience members were comparing bids with member popularity. The author’s wording treats the opening song as something that had apparently already happened; that hearsay is not recorded as completed performance evidence. The post also discusses Makuhari/theater scheduling, but that cross-venue mapping is not independently verified and is excluded from claims.',
    content_sensitivity: 'One individual’s public event account and subjective fan interpretation; not a representative audience sample.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no article text, images or complete list of auction prices copied',
    claims: ['AKB15-C1355'],
    retrieval_status: 'Direct Note retrieval failed. Use only the visible search-index excerpt; it is one author, not independent corroboration or a complete attendee record.',
  },
];

const claimRows = [
  {
    id: 'AKB15-C1354',
    claim: 'AKB48 Official Blog於2008-08-28公告：8月31日將在日産本社ギャラリー舉行與「24時間テレビ」連動的活動，稱入場免費，並預告live及慈善拍賣；公告列出大堀恵、大島優子、板野友美、篠田麻里子、小嶋陽菜、峯岸みなみ、高橋みなみ、浦野一美及渡辺麻友九名預定參加。公告未列容量、申請／排隊程序、逐人登台時間或主節目播出證明；「免費入場」不代表交通、等候或可見度沒有成本。',
    source_ids: ['AKB15-S1341'],
    event_date: '2008-08-31',
    known_since: '2008-08-28',
    valid_from: null,
    valid_to: null,
    date_precision: 'Official notice gives the date and planned roster; exact event access logistics and each member’s appearance time are not stated.',
    verification_status: 'Direct official group announcement; confirms an intended event and free-entry notice, not completed individual appearances or TV transmission.',
    claim_type: '2008_AKB48_24HOUR_TV_NISSAN_GALLERY_SCHEDULED_CHARITY_EVENT',
    module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'Public event schedule and named professional activity; no private or audience-wide reaction inferred.',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'Treat this as a program-linked venue event at 日産本社ギャラリー. Do not state that AKB48’s live was broadcast on the main 24時間テレビ feed, that every planned member appeared for every segment, or that free entry guaranteed a place or clear view.',
    content_review_status: 'A future story may offer local travel, schedule/shift conflict, staying home, missing the live portion, or reading about the charity auction later. Any fan response or price/popularity interpretation remains an individual fictional or attributed view; no bid amount raises a member’s affection or objective popularity.',
  },
  {
    id: 'AKB15-C1355',
    claim: '一篇現由Note移載、可由搜尋索引讀到的同期個人網誌保留「2008年9月1日03:30:46」時間戳；作者稱自己在慈善拍賣進行途中到達「24時間TV 日産ギャラリー」，並列出與AKB官方預告相同的九名成員。作者描述拍賣物品及自己對部分觀眾比較競拍價格與成員人氣的印象；這只是一人的現場後記和主觀觀察，不能量化成員人氣或觀眾共識。原Note頁本次無法直開，故只把索引摘錄作低信度fan testimony；作者稱開場曲「似乎」已唱完的轉述、及文內幕張／劇場排程分配均不作已核實史實。',
    source_ids: ['AKB15-S1342'],
    event_date: '2008-08-31',
    known_since: '2008-09-01',
    valid_from: null,
    valid_to: null,
    date_precision: 'The official notice dates the event; the indexed personal account preserves the next-day original timestamp but the archived page could not be directly read.',
    verification_status: 'Single contemporaneous fan-post search-index excerpt; supports only the author’s reported arrival and personal observations, not a crowd count, universal opinion, audited auction outcome or complete member attendance log.',
    claim_type: '2008_SINGLE_FAN_TESTIMONY_NISSAN_GALLERY_CHARITY_AUCTION',
    module: 'FAN_PERCEPTION_AND_MEDIATED_MEMORY',
    sensitivity: 'normal',
    content_sensitivity: 'One fan’s public event account; explicitly not a representative sample and not a member-to-fan relationship.',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'Use only as one author’s account that they arrived during the auction and as their subjective interpretation of price comparisons. The opening song is hedged hearsay in the source; no full lineup timing, auction result list or Makuhari assignment is established.',
    content_review_status: 'A player may find the author’s comparison uncomfortable, amusing, or irrelevant, or may skip it. Do not implement auction price as a proxy for popularity, closeness, or member affection.',
  },
];

const event = {
  id: eventId,
  generation: null,
  member_ids: members.map((person) => person.id),
  member_names_ja: members.map((person) => person.name),
  group_relation: '「24時間テレビ」連動の日産本社ギャラリーlive／慈善拍賣預告；九名成員列於官方予定名單，一名觀眾的同期索引摘錄稱其在拍賣途中到場。',
  event_date: '2008-08-31',
  known_since: '2008-08-28',
  kind: 'program_linked_charity_venue_live_schedule_and_single_fan_account',
  source_ids: sourceIds,
  claim_ids: claimIds,
  verification_status: 'Official blog directly confirms the planned free-entry venue event and nine-person roster. A single contemporaneous personal-post excerpt, accessible only through search index, reports arrival during the auction and repeats the roster; it is not independent confirmation for each member’s exact stage time.',
  actual_attendance: 'One indexed personal account reports arriving during the auction. No audience count, admission capacity, viewing position, full event log or per-member stage-time record is known.',
  playability: 'research_only; no player notice, travel feasibility, work/school leave, capacity, queue, sightline, television carriage, charity participation or saved memory is implemented. Story routes may include trying to attend after seeing the free-entry notice, deciding travel/time still costs too much, staying with ordinary TV coverage without assuming the AKB segment aired, or learning about the auction later.',
  scope_note: 'Record one shared group topic for the nine announced names. The venue event is related to the 24時間テレビ campaign; do not infer the AKB venue live was televised. Free admission is not proof of unlimited capacity or guaranteed access. The indexed author’s bid-price/popularity impression is one subjective fan perception, not member ranking or fan consensus; the author’s hedged opening-song recollection and Makuhari/theater member-schedule mapping remain unverified.',
  related_event_ids: [],
};

for (const person of members) {
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008);
  const member = coverage.members.find((row) => row.id === person.id);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  const addition = memberRows.find((row) => row.member_id === person.id);
  if (!member || !year || !cohort || !addition || !Array.isArray(member.member_event_candidates) || member.member_event_candidates.some((row) => row.topic_group === topicGroup)) {
    throw new Error(`H304 member-year linkage failed for ${person.name}.`);
  }
  year.counted_topic_count += 1;
  year.counted_topic_ids.push(topicGroup);
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  member.member_event_candidates.push({
    id: addition.id,
    event_date: addition.event_date,
    event_year: 2008,
    kind: addition.kind,
    topic_group: addition.topic_group,
    source_ids: addition.source_ids,
    verification_status: addition.verification_status,
    counted_toward_member_year_target: true,
  });
  member.event_count_by_verified_year['2008'] = (member.event_count_by_verified_year['2008'] ?? 0) + 1;
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(addition.id);
}
coverage.counts.source_member_event_candidate_rows += memberRows.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;

const matrixRow = {
  id: 'H304',
  subject: '2008年「24時間テレビ」連動・日産本社ギャラリー慈善活動與一名觀眾後記',
  year_range: '2008-08-28 announcement / 2008-08-31 event / 2008-09-01 indexed diary timestamp',
  claim_ids: claimIds,
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'AKB官方Blog直接證明預告、免費入場、live／慈善拍賣及九名預定名單；一名同期個人日誌的搜尋索引摘錄稱其在拍賣途中到達。原Note頁未能直開，沒有觀眾總數、逐人演出時序、主節目播出證據或容量規則。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '把「24時間テレビ」主節目與日産本社ギャラリー連動活動分開；官方「免費入場」不等於免費交通、無須排隊、保證位置或一定看清舞台。只記九名預定成員共同一個2008題材；一篇搜尋索引個人後記提供一位作者在拍賣途中到達的報告，但沒有逐人登台時序。原文所說競拍價引起人氣比較，只是作者對部分觀眾的觀察，不建立排名或成員好感機制；對開場曲及幕張／劇場名單分流不作史實。故事可按生活圈距離、班表和家庭安排分成赴場、錯過live只看到拍賣、留家、看普通節目而不假設AKB有播出、事後讀日誌或略過；均為研究草案，無runtime、存檔或replay驗收。新增2來源／2主張／1團體事件／9共享成員題材；0新身份、人年或履歷日期事實。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1341',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1342',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1354',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1355',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    ...memberRows.map((row) => `data/research/2026-10-25-akb-milestones/member-events.json#${row.id}`),
    'docs/research/akb-2008-24hour-tv-nissan-gallery-charity-event-h304.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: '新增2來源／2主張／1團體事件／9共享成員topic；新增0身份、人年或履歷日期事實。正式入場規則與實播仍未知；研究及原創遭遇均未接runtime。',
};

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(event);
memberEvents.push(...memberRows);
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length || matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) {
  throw new Error('H304 history-matrix aggregate counts did not reconcile.');
}

summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.latest_research_batch = 'H304';
summary.latest_research_batch_note = 'H304: 2008年「24時間テレビ」連動の日産本社ギャラリー活動以官方免費入場／九人予定名單公告為準，一位同期日誌的搜尋索引摘錄記其在慈善拍賣途中到達並談及價格比較。沒有容量、隊員逐人時序或主節目播出證據；兩個成員反應皆只作個人／玩家層。新增2來源／2主張／1團體事件／9共享2008題材，0身份、人年或履歷日期事實；research-only。';
summary.latest_batch = 'H304';
summary.latest_batch_note = summary.latest_research_batch_note;
summary.latest_batch_sources_added = 2;
summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_duplicate_member_rows_removed = 0;
summary.latest_batch_member_event_rows_added = memberRows.length;
summary.latest_batch_member_event_candidates_added = memberRows.length;
summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_new_member_year_names = [];
summary.latest_batch_member_years_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_completed_member_topics = 1;
summary.latest_batch_member_event_rows_promoted = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_member_names = members.map((person) => person.name);
summary.latest_batch_member_year_pairs = members.map((person) => `${person.name}@2008`);
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = { sources: 2, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: memberRows.length, member_years_added: 0, identities_added: 0 };
summary.latest_batch_topic_counts = Object.fromEntries(members.map((person) => [person.name, person.before + 1]));
summary.history_matrix_gaps = matrix.counts.gap;
summary.h304_sources_added = 2;
summary.h304_claims_added = 2;
summary.h304_group_events_added = 1;
summary.h304_member_event_candidates_added = memberRows.length;
summary.h304_new_member_years_added = 0;
summary.h304_runtime_changed = false;
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
};

write('sources', sources);
write('claims', claims);
write('events', events);
write('memberEvents', memberEvents);
write('coverage', coverage);
write('matrix', matrix);
write('summary', summary);
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records, denominator: coverage.counts.verified_member_year_denominator, matrix: matrix.counts, assignedTargetCounts: { meeting: coverage.counts.member_years_meeting_assigned_topic_target, below: coverage.counts.member_years_below_assigned_topic_target }, h304Members: summary.latest_batch_member_names }, null, 2));
