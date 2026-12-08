import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: `${dataRoot}/sources.json`, claims: `${dataRoot}/claims.json`, events: `${dataRoot}/events.json`,
  memberEvents: `${dataRoot}/member-events.json`, coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validation: 'output/r15/research-validation.json', validator: 'scripts/validate-r15-research.mjs',
};
const backupDir = resolve(root, 'output/r15/backups/h306-before-apply');
const read = (key) => JSON.parse(readFileSync(resolve(root, paths[key]), 'utf8'));
const write = (key, value) => writeFileSync(resolve(root, paths[key]), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const sources = read('sources'), claims = read('claims'), events = read('events'), memberEvents = read('memberEvents');
const coverage = read('coverage'), matrix = read('matrix'), summary = read('summary');
const eventId = 'akb-2008-research-student-daytime-haruka-unit-substitution-moeno';
const topicGroup = 'akb_2008_research_student_daytime_unit_substitution_moeno';
const sourceId = 'AKB15-S1346', claimId = 'AKB15-C1358', memberId = 'akb-person:1a789dea6896';
const person = coverage.members.find((row) => row.id === memberId && row.name_ja === '仁藤萌乃');
const year = coverage.member_years.find((row) => row.member_id === memberId && row.year === 2008);
const cohort = coverage.cohorts.find((row) => row.cohort_label === '5期');
if (!person || !year || !cohort || person.cohort_labels.indexOf('5期') < 0) throw new Error('H306 canonical 5期 member/year linkage missing.');
if (sources.some((row) => row.id === sourceId) || claims.some((row) => row.id === claimId) || events.some((row) => row.id === eventId) || memberEvents.some((row) => row.topic_group === topicGroup) || matrix.rows.some((row) => row.id === 'H306')) throw new Error('H306 identifiers already exist; refusing to apply twice.');
if (sources.length !== 1344 || claims.length !== 1357 || events.length !== 1062 || memberEvents.length !== 3941 || matrix.counts.rows !== 294 || matrix.counts.checks !== 293 || matrix.counts.gap !== 277 || coverage.counts.known_verified_member_year_records !== 989 || coverage.counts.source_member_event_candidate_rows !== 3941 || coverage.counts.verified_member_year_denominator !== null || year.counted_topic_count !== 4 || year.reference_topic_count !== 5 || year.target_is_mandatory !== false) throw new Error('H305 corpus/member-year baseline changed; refusing to apply.');

mkdirSync(backupDir, { recursive: true });
for (const key of Object.keys(paths)) {
  const from = resolve(root, paths[key]), to = resolve(backupDir, paths[key]);
  mkdirSync(resolve(to, '..'), { recursive: true });
  if (existsSync(to)) throw new Error(`H306 backup already exists: ${to}`);
  copyFileSync(from, to);
}

const source = {
  id: sourceId,
  title: 'Note移載：一名研究生公演觀眾記錄仁藤萌乃代役「春が来るまで」',
  url: 'https://note.com/akb48_party/n/n614c4eb540fe',
  published_at: null,
  publication_date_status: 'The Note page displays a 2025-09-09 migration/publication display and preserves the original blog timestamp 2008-08-31 23:57:14; timezone is not stated. A comment on the page is timestamped 2008-09-01 07:27:43. Keep these original and migration timestamps separate.',
  retrieved_at: '2026-11-15',
  source_level: 'C_contemporaneous_fan_blog_and_comment_migrated_to_Note_directly_opened',
  observed_via: 'Directly opened the Note-migrated blog page. The main author labels the entry 2008-08-30 and describes the daytime 研究生「ただいま恋愛中」performance: they report 小原春香 was absent and 仁藤萌乃 substituted in the unit 「春が来るまで」. A separate commenter says they also watched the noon performance and comments on the same unit. Both are personal fan testimony; the page has no official cast sheet, full cast or final attendance record.',
  content_sensitivity: 'Public stage work and two attributed audience observations; no private facts or member-player relationship inferred.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no post/comment text, images or media copied',
  claims: [claimId],
  retrieval_status: 'Original migrated Note page opened directly; it retains an original 2008-08-31 timestamp. The main post and one comment both report viewing the daytime 2008-08-30 performance; these remain two individuals’ accounts, not an official lineup.',
};

const claim = {
  id: claimId,
  claim: '一篇由Note移載、保留2008年8月31日23:57:14原始時間戳的個人觀演日誌，標題及正文把場次指向8月30日昼公演。作者記錄小原春香缺席，仁藤萌乃代演「春が来るまで」；頁面另一名留言者表示自己也看了當日昼公演，並對萌乃該曲的演出留下個人觀感。這提供兩名讀者各自的觀演報告，但均屬粉絲證言，沒有官方cast表或全員名單，不能補成完整出演者。該作者對代役準備時間的推測不記為事實。',
  source_ids: [sourceId],
  event_date: '2008-08-30',
  known_since: '2008-08-31',
  valid_from: null,
  valid_to: null,
  date_precision: 'The migrated diary title labels Aug 30 and its body labels the daytime performance; original posting timestamp is Aug 31 23:57:14 without an explicit timezone. No exact show clock time or official attendance roster was found.',
  verification_status: 'Two individuals on one directly opened contemporaneous fan-blog page report seeing the daytime performance and identify 仁藤萌乃 as the substitute for 小原春香 in 春が来るまで. This corroborates the personal witness record but is not an official cast or full-stage list.',
  claim_type: '2008_FAN_WITNESSED_RESEARCH_STUDENT_DAYTIME_UNIT_SUBSTITUTION',
  module: 'MEMBER_PUBLIC_WORK_AND_FAN_MEMORY',
  sensitivity: 'normal',
  content_sensitivity: 'Publicly reported stage work and personal audience reactions only.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'Record one dated 仁藤萌乃 unit-performance topic, not a full cast. The individual report says the regular unit member 小原春香 was absent and 仁藤 substituted; neither the whole daytime roster nor cause/rehearsal process is established. A different attendee’s regret at missing the theatre is recorded separately under H305.',
  content_review_status: 'A story may connect the show to H305’s separate fan’s missed-opportunity memory, while allowing another player to attend, miss the show, prefer another task, or discover this performance years later. Audience reactions stay personal; no member-player relationship or guaranteed access is implied.',
};

const memberEvent = {
  id: 'akb15-member-h306-daytime-春が来るまで-nito-moe',
  generation: 5,
  cohort: '5期',
  member_id: memberId,
  member_name_ja: '仁藤萌乃',
  event_date: '2008-08-30',
  announcement_date: null,
  known_since: '2008-08-31',
  kind: 'named_unit_understudy_appearance_reported_by_two_fan_observers',
  topic_group: topicGroup,
  related_event_id: eventId,
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'One diary author reports watching the Aug 30 daytime performance and names 仁藤萌乃 as substitute for 小原春香 in 春が来るまで; a separate commenter on the same page also reports attending the noon performance. Fan testimony only; no official final cast sheet.',
  content_sensitivity: 'Public performance candidate and attributed personal reactions; no private detail or parasocial inference.',
  member_year_counted: true,
  research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; no theatre lottery, admission, stage assignment, player memory or save-state behavior is implemented',
  date_precision: 'The source labels this an Aug 30 daytime performance; the diary’s preserved original post timestamp is the next night. Exact show time and the full cast remain unknown.',
  scope_note: 'A separate 2008 public-work topic for 仁藤萌乃. Count only the named understudy unit assignment reported by attendees; do not infer why 小原春香 was absent, how much time 仁藤 had to prepare, or the full group-stage lineup.',
};

const event = {
  id: eventId,
  generation: 5,
  member_ids: [memberId],
  member_names_ja: ['仁藤萌乃'],
  group_relation: 'AKB48研究生「ただいま恋愛中」8月30日昼公演；個人日誌報小原春香缺席，由仁藤萌乃代演unit「春が来るまで」。',
  event_date: '2008-08-30',
  known_since: '2008-08-31',
  kind: 'fan_witnessed_research_student_daytime_stage_unit_understudy',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'The Note-migrated diary and one dated commenter provide two attendee reports for the daytime show; no official cast sheet was located in this batch. The result is a source-backed fan-witnessed performance candidate, not an official full roster.',
  actual_attendance: 'The post author and one commenter each say they attended the daytime performance. These are individual reports, not audience totals or a representative sample.',
  playability: 'research_only; no ticket lottery, attendance, substitute assignment, memory follow-up or saved-state transition is implemented. A player who had already drawn the theatre slot may choose it, choose the nearby convention, or miss both; later discovery and personal regret/relief remain optional.',
  scope_note: 'One named 仁藤萌乃 unit appearance in a research-student show. The source is fan testimony, not an official cast publication; it does not establish the full lineup, exact clock time, reason for 小原春香’s absence, or preparation timeline. It relates to H305’s separate Charahobby attendance-choice event but does not merge the two events.',
  related_event_ids: ['akb-2008-charahobi-akb-ske-cross-group-booth'],
};

const matrixRow = {
  id: 'H306',
  subject: '2008-08-30研究生昼公演・仁藤萌乃代演「春が来るまで」的兩名觀眾記錄',
  year_range: '2008-08-30 daytime performance / 2008-08-31 and 09-01 original blog/comment timestamps',
  claim_ids: [claimId],
  claim_source: `${dataRoot}/claims.json`,
  research_status: 'Note移載同期個人日誌直讀：作者報在8/30昼公演由仁藤萌乃代小原春香演「春が来るまで」；同頁另一名留言者亦報觀看昼公演。沒有官方cast表或完整名單；準備時間推測排除。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '只記兩名個別觀眾對同一昼公演及一個代役unit的報告；日誌及留言均不是官方cast來源。可讓玩家從劇場票、同日幕張活動、其他責任或略過之間取捨，並在日後讀到這段個案記憶；不得假設抽票結果、代役原因／準備時間、完整cast或成員對玩家有私人反應。H305與H306是同日相鄰但不同地點的兩項工作，不合併。仍未接runtime、存檔或replay。',
  evidence: [
    `${dataRoot}/sources.json#${sourceId}`,
    `${dataRoot}/claims.json#${claimId}`,
    `${dataRoot}/events.json#${eventId}`,
    `${dataRoot}/member-events.json#${memberEvent.id}`,
    'docs/research/akb-2008-charahobi-cross48-booth-theatre-choice-h305.md',
    'docs/research/akb-2008-30-research-student-noon-moeno-understudy-h306.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: '新增1來源／1主張／1團體事件／1個仁藤萌乃@2008題材；0身份、人年或履歷日期事實。H306 research-only。',
};

if (person.member_event_candidates.some((row) => row.topic_group === topicGroup)) throw new Error('H306 member topic already exists.');
year.counted_topic_count += 1;
year.counted_topic_ids.push(topicGroup);
year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
person.member_event_candidates.push({ id: memberEvent.id, event_date: memberEvent.event_date, event_year: 2008, kind: memberEvent.kind, topic_group: topicGroup, source_ids: [sourceId], verification_status: memberEvent.verification_status, counted_toward_member_year_target: true });
person.event_count_by_verified_year['2008'] = (person.event_count_by_verified_year['2008'] ?? 0) + 1;
cohort.member_event_candidate_record_count += 1;
cohort.member_event_candidate_ids.push(memberEvent.id);
coverage.counts.source_member_event_candidate_rows += 1;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;

sources.push(source); claims.push(claim); events.push(event); memberEvents.push(memberEvent); matrix.rows.push(matrixRow);
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length || matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) throw new Error('H306 matrix aggregates did not reconcile.');

summary.sources=sources.length; summary.claims=claims.length; summary.group_event_research_rows=events.length; summary.member_event_candidates=memberEvents.length;
summary.history_matrix_rows=matrix.counts.rows; summary.history_matrix_checks=matrix.counts.checks; summary.history_matrix_gaps=matrix.counts.gap;
summary.history_matrix_partial=matrix.counts.partial_mechanism; summary.history_matrix_reference_only=matrix.counts.reference_study_only; summary.history_matrix_full=matrix.counts.fully_verified_contracts;
summary.latest_research_batch='H306'; summary.latest_batch='H306';
summary.latest_research_batch_note='H306: 2008-08-30 daytime research-student theatre performance; two personal accounts on one Note-migrated page report 仁藤萌乃 substituting for 小原春香 in 春が来るまで. Fan-witness evidence only; no official full cast, role cause or preparation timeline. One sourced 仁藤萌乃@2008 topic; research-only.';
summary.latest_batch_note=summary.latest_research_batch_note; summary.latest_batch_sources_added=1; summary.latest_batch_claims_added=1;
summary.latest_batch_group_events_added=1; summary.latest_batch_group_events_updated=0; summary.latest_batch_duplicate_member_rows_removed=0;
summary.latest_batch_member_event_rows_added=1; summary.latest_batch_member_event_candidates_added=1; summary.latest_batch_new_member_years_added=0;
summary.latest_batch_new_member_year_names=[]; summary.latest_batch_member_years_added=0; summary.latest_batch_identity_records_added=0;
summary.latest_batch_completed_member_topics=1; summary.latest_batch_member_event_rows_promoted=0; summary.latest_batch_scheduled_only_member_candidates=0;
summary.latest_batch_member_names=['仁藤萌乃']; summary.latest_batch_member_year_pairs=['仁藤萌乃@2008']; summary.latest_batch_runtime_changed=false;
summary.latest_research_batch_counts={sources:1,claims:1,group_events_added:1,group_events_updated:0,member_event_candidates_added:1,member_years_added:0,identities_added:0};
summary.latest_batch_topic_counts={'仁藤萌乃':year.counted_topic_count}; summary.history_matrix_gaps=matrix.counts.gap;
summary.h306_sources_added=1; summary.h306_claims_added=1; summary.h306_group_events_added=1; summary.h306_member_event_candidates_added=1; summary.h306_new_member_years_added=0; summary.h306_runtime_changed=false;
summary.member_year_coverage={...summary.member_year_coverage,known_verified_member_year_records:coverage.counts.known_verified_member_year_records,verified_member_year_denominator:coverage.counts.verified_member_year_denominator,source_member_event_candidate_rows:coverage.counts.source_member_event_candidate_rows,member_years_meeting_assigned_topic_target:coverage.counts.member_years_meeting_assigned_topic_target,member_years_below_assigned_topic_target:coverage.counts.member_years_below_assigned_topic_target};

const report=`# H306｜2008-08-30研究生昼公演・仁藤萌乃代演「春が来るまで」\n\n## 核對結果\n\n- Note移載頁保留原始網誌時間「2008年8月31日23:57:14」，現在頁面另顯示2025-09-09移載。原文標題及內文標示8月30日昼公演。\n- 作者自述看了該場演出，記下小原春香缺席、仁藤萌乃代演unit「春が来るまで」。同頁一名留言者也自述看了當日昼公演，對萌乃的演出留下自己的觀感。這是兩名個別觀眾的報告，並非官方cast表或完整公演紀錄。\n- 原作者猜測可能是前一天臨時通知及密集排練；該段明示為推測，不記為事實。當日全出演名單、確切開始時間、小原缺席原因及排練長短仍unknown。\n\n## 對H305的連結\n\n另一位作者在H305的日誌記自己已抽中研究生當日第一場演出，後改去幕張キャラホビ；這批Note日誌提供可核對的代演單位和一名二次觀眾報告，解釋了「錯過的是哪一種工作」，但不表示兩位作者認識、同場交談或所有人都會後悔。兩個事件在同日、不同地點，地理和時間限制可以成為不同玩家路徑。\n\n## 成員年度索引與玩法草稿\n\n- 為既有身份「仁藤萌乃@2008」新增一個具來源的代演unit題材；其2008 counted topics由4升至5，5只是非強制研究參考線。沒有新增身份、人年或履歷日期事實。\n- 原創遭遇可讓有票玩家在劇場、同日幕張活動、工作／家庭安排或休息間選擇；也可讓未入場的玩家多年後才從日誌認識這段演出。等待、座位遮擋與代役信息只按個人記錄展示，不套成每位觀眾的固定體驗。\n- 這是research-only內容草稿，未連runtime、存檔或replay。\n\n## 入庫\n\n新增來源 AKB15-S1346、主張 AKB15-C1358、團體事件 ${eventId}、一筆仁藤萌乃@2008共享年度題材及H306矩陣runtime gap。`;
writeFileSync(resolve(root,'docs/research/akb-2008-30-research-student-noon-moeno-understudy-h306.md'),report,'utf8');
write('sources',sources);write('claims',claims);write('events',events);write('memberEvents',memberEvents);write('coverage',coverage);write('matrix',matrix);write('summary',summary);
console.log(JSON.stringify({batch:'H306',sourcesAdded:1,claimsAdded:1,groupEventsAdded:1,memberEventCandidatesAdded:1,memberYear:'仁藤萌乃@2008',topicCount:year.counted_topic_count,backupDir},null,2));
