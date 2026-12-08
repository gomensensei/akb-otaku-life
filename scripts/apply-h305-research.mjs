import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: `${dataRoot}/sources.json`,
  claims: `${dataRoot}/claims.json`,
  events: `${dataRoot}/events.json`,
  memberEvents: `${dataRoot}/member-events.json`,
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validation: 'output/r15/research-validation.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const backupDir = resolve(root, 'output/r15/backups/h305-before-apply');
const read = (key) => JSON.parse(readFileSync(resolve(root, paths[key]), 'utf8'));
const write = (key, value) => writeFileSync(resolve(root, paths[key]), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const sources = read('sources');
const claims = read('claims');
const events = read('events');
const memberEvents = read('memberEvents');
const coverage = read('coverage');
const matrix = read('matrix');
const summary = read('summary');

const eventId = 'akb-2008-charahobi-akb-ske-cross-group-booth';
const topicGroup = 'akb_2008_charahobi_cross48_booth_live_video_games_shared_topic';
const sourceIds = ['AKB15-S1343', 'AKB15-S1344', 'AKB15-S1345'];
const claimIds = ['AKB15-C1356', 'AKB15-C1357'];
const day30Names = [
  '板野友美', '小嶋陽菜', '駒谷仁美', '佐藤由加理', '篠田麻里子', '高橋みなみ', '戸島花', '峯岸みなみ',
  '成田梨紗', '小野恵令奈', '大島優子', '大堀恵', '河西智美', '倉持明日香', '佐藤夏希', '成瀬理沙',
  '野呂佳代', '松原夏海', '宮澤佐江', '小原春香',
];
const day31Names = ['川崎希', '戸島花', '宮崎美穂', '佐藤夏希', '野呂佳代', '指原莉乃', '仁藤萌乃'];
const memberNames = [...new Set([...day30Names, ...day31Names])];
const members = memberNames.map((name) => {
  const matches = coverage.members.filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error(`H305 expected one current identity row for ${name}; found ${matches.length}.`);
  const person = matches[0];
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008);
  const cohort = person.cohort_labels.find((label) => /^\d+(?:\.\d+)?期$/.test(label));
  if (!year || !cohort) throw new Error(`H305 expected a date-specific 2008 member-year and cohort for ${name}.`);
  return { id: person.id, name, cohort, generation: Number.parseFloat(cohort), before: year.counted_topic_count, eventDate: day30Names.includes(name) ? '2008-08-30' : '2008-08-31' };
});

if (sources.some((row) => sourceIds.includes(row.id)) || claims.some((row) => claimIds.includes(row.id)) || events.some((row) => row.id === eventId) || memberEvents.some((row) => row.topic_group === topicGroup) || matrix.rows.some((row) => row.id === 'H305')) {
  throw new Error('H305 identifiers already exist; refusing to apply twice.');
}
if (sources.length !== 1341 || claims.length !== 1355 || events.length !== 1061 || memberEvents.length !== 3917 || matrix.counts.rows !== 293 || matrix.counts.checks !== 292 || matrix.counts.gap !== 276 || coverage.counts.known_verified_member_year_records !== 989 || coverage.counts.source_member_event_candidate_rows !== 3917 || coverage.counts.verified_member_year_denominator !== null) {
  throw new Error('H304 corpus baseline changed; refusing to apply against an unexpected snapshot.');
}
for (const person of members) {
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008);
  if (!year || year.counted_topic_count !== person.before || year.counted_topic_ids.includes(topicGroup)) throw new Error(`Unexpected H305 2008 topic count for ${person.name}.`);
}

mkdirSync(backupDir, { recursive: true });
for (const key of Object.keys(paths)) {
  const sourcePath = resolve(root, paths[key]);
  const backupPath = resolve(backupDir, paths[key]);
  mkdirSync(resolve(backupPath, '..'), { recursive: true });
  if (existsSync(backupPath)) throw new Error(`H305 backup already exists: ${backupPath}`);
  copyFileSync(sourcePath, backupPath);
}

const sourceRows = [
  {
    id: 'AKB15-S1343',
    title: 'AKB48 Official Blog：「キャラホビ2008」AKB48×SKE48ブース詳細與予定出演者公告',
    url: 'https://ameblo.jp/akihabara48/entry-10132901265.html',
    published_at: null,
    publication_date_status: 'The directly opened Ameba page gives the Aug 30–31 event dates but no publication timestamp in the captured page. By 2008-08-29, Dengeki Online independently reported the planned live schedule; do not assign an exact date to this blog post.',
    retrieved_at: '2026-11-15',
    source_level: 'A_official_group_blog_detailed_event_schedule_directly_opened',
    observed_via: 'Directly opened the AKB48 Official Blog detail page. It lists the planned Aug 30 AKB roster and Aug 31 AKB roster, an AKB stage and SKE stages, summer-festival and Request Hour video screenings, SKE footage, games, booth number, venue, adult ticket prices and under-elementary free admission. The page says schedules may change and lists stages as planned; the SKE performer list remains unnamed. It is not a final attendance log or stage-access guarantee.',
    content_sensitivity: 'Publicly announced group activity and event ticket information.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no article text, images or event media copied',
    claims: ['AKB15-C1356'],
    retrieval_status: 'Official blog page directly opened. Confirms the planned program, named AKB rosters and listed entry prices, not final per-stage appearances, audience access capacity or the unnamed SKE roster.',
  },
  {
    id: 'AKB15-S1344',
    title: '電撃オンライン：AKB48與SKE48預定在「キャラホビ」舉行live stage',
    url: 'https://dengekionline.com/elem/000/000/102/102095/',
    published_at: null,
    publication_date_status: 'The page displays publication date 2008-08-29 but no publication time in the directly inspected text.',
    retrieved_at: '2026-11-15',
    source_level: 'B_contemporaneous_entertainment_press_pre_event_schedule',
    observed_via: 'Directly read the contemporaneous Dengeki Online report dated Aug 29, 2008. It describes the Aug 30 AKB live at 14:00 and Aug 31 SKE lives at 12:00 and 16:00 as scheduled, reports the convention venue and ticket prices, and frames SKE as a Nagoya/栄 expansion project. It is pre-event reporting, not proof that every planned stage ran as scheduled.',
    content_sensitivity: 'Public event schedule and historical industry context.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no article text or images copied',
    claims: ['AKB15-C1356'],
    retrieval_status: 'Contemporaneous article directly opened from search-indexed text with publication date, schedule and fee details; it reports planned stages before the event.',
  },
  {
    id: 'AKB15-S1345',
    title: 'ZILLY’s blog：一位觀眾在研究生公演中選與キャラホビ的個人後記',
    url: 'https://zilly.hatenablog.com/entry/2008/08/30/182809',
    published_at: null,
    publication_date_status: 'The directly opened Hatena page labels the post 2008-08-30 18:28; timezone is not stated. The archive is now combined with later blog material, so retain the visible original timestamp separately from current page state.',
    retrieved_at: '2026-11-15',
    source_level: 'C_contemporaneous_single_fan_first_person_diary_directly_opened',
    observed_via: 'Directly opened one attendee’s personal 2008 diary. The author says a lottery ticket for the first research-student performance session that day had succeeded, but they chose キャラホビ; they report watching the AKB live and hearing ひまわり2nd songs, then express regret on learning that the theatre performance had an understudy appearance they wanted to see. This is one person’s recollection and regret, not a final roster or a general fan preference. The writer’s account that 大堀恵 appeared in a video-live talk but not the live stage is not independently corroborated.',
    content_sensitivity: 'One public fan diary and its personal feelings; no representative audience inference.',
    rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no post text or images copied',
    claims: ['AKB15-C1357'],
    retrieval_status: 'Original 2008 Hatena entry directly opened; firsthand for the author’s own choice and experience only. Do not generalize the regret or treat the post as an official cast list.',
  },
];

const claimRows = [
  {
    id: 'AKB15-C1356',
    claim: 'AKB48 Official Blog列出2008年8月30至31日幕張メッセ「キャラホビ2008」AKB48×SKE48 booth的兩日節目：8月30日預定AKB48 live stage、夏祭り及Request Hour影像、SKE48影像和遊戲；8月31日預定SKE48 12時及16時live，並列出兩日各自的AKB48預定出演者。電撃オンライン於8月29日亦報道兩場SKE及一場AKB live的預定時刻。官方公告列成人前売券1,300円、兩張券2,200円、當日券1,500円及小學生以下免費，但未證明單張入場票保證看到指定stage、實際排隊／容量、最終出演者、完整SKE名單或所有預定stage均完成。',
    source_ids: ['AKB15-S1343', 'AKB15-S1344'],
    event_date: '2008-08-30',
    known_since: '2008-08-29',
    valid_from: null,
    valid_to: null,
    date_precision: 'The two-day booth event ran on Aug 30–31 per official and contemporaneous pre-event reporting. event_date stores the first day; the official blog’s exact post-publication timestamp is not visible.',
    verification_status: 'Direct official schedule plus contemporaneous press dated Aug 29; confirms a planned program and prices, not every stage’s completion or admission to a particular stage.',
    claim_type: '2008_AKB48_SKE48_CHARAHOBI_CROSS_GROUP_BOOTH_SCHEDULE',
    module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'Public schedule, named planned AKB professional work and convention entry prices.',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'Keep the two-day planned schedule, named AKB rosters for each day, and unnamed SKE roster distinct. The attendance claims in one fan diary concern Aug 30 only. Do not treat convention entry as guaranteed live-stage access or infer complete final cast, SKE individuals, or individual appearances from planned rosters.',
    content_review_status: 'A future encounter may model a player balancing an existing theatre lottery win against travel to Makuhari, choosing either or neither, or encountering the booth schedule later. The choice is an original player route inspired by one diarist, not a universal fan behavior; no runtime is implemented.',
  },
  {
    id: 'AKB15-C1357',
    claim: '一名觀眾在2008年8月30日的個人後記稱自己已抽中AKB當日第一場研究生公演，最後仍改去幕張キャラホビ；作者表示看了AKB live，提到演出以「ひまわり2nd」曲目為主，並在得悉劇場公演有自己想看的代役出演後懊悔。作者亦稱大堀恵出現在影像演唱會talk、但沒有出現在live stage；這個個人觀察未有獨立cast紀錄佐證，不視為最終出演表。這是單一作者的取捨與情緒，不能推成一般粉絲偏好、抽票機率或活動整體評價。',
    source_ids: ['AKB15-S1345'],
    event_date: '2008-08-30',
    known_since: '2008-08-30',
    valid_from: null,
    valid_to: null,
    date_precision: 'The Hatena page labels the diary 2008-08-30 18:28; timezone not stated. The account describes the author’s own same-day event choice and recollection only.',
    verification_status: 'Directly opened single attendee diary. Firsthand only for the author’s reported lottery result, choice, attendance and reaction; understudy/cast detail and individual member-stage absence are not independently corroborated.',
    claim_type: '2008_SINGLE_FAN_TESTIMONY_CHARAHOBI_VS_RESEARCH_STUDENT_THEATRE',
    module: 'FAN_PERCEPTION_AND_MEDIATED_MEMORY',
    sensitivity: 'normal',
    content_sensitivity: 'One public attendee’s experience and regret; not representative and not a member-player relationship.',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'Use as one fan’s actual dilemma: a successful first-show lottery was weighed against the event, and the author later regretted the trade-off. The diary does not establish general lottery odds, complete cast substitutions, or final performance roster.',
    content_review_status: 'A player may prioritize the theatre, the hobby convention, work, family, another hobby or rest, and may later feel satisfied, curious or regretful. No choice is objectively correct and no spend or attendance guarantees a member response.',
  },
];

const memberRows = members.map((person) => ({
  id: `akb15-member-h305-charahobi-${person.id.split(':').at(-1)}`,
  generation: person.generation,
  cohort: person.cohort,
  member_id: person.id,
  member_name_ja: person.name,
  event_date: person.eventDate,
  announcement_date: '2008-08-29',
  known_since: '2008-08-29',
  kind: 'member_named_in_official_charahobi_2008_cross_group_booth_schedule',
  topic_group: topicGroup,
  related_event_id: eventId,
  source_ids: ['AKB15-S1343', 'AKB15-S1344'],
  claim_ids: ['AKB15-C1356'],
  verification_status: 'One shared 2008 public-work topic. The official blog lists this AKB48 member in the planned booth roster for the member event_date; Dengeki reports the broader schedule before the event. The event is not a verified individual stage appearance, and the schedule includes a change notice.',
  content_sensitivity: 'Public scheduled group activity; no private details or member-player relationship inferred.',
  member_year_counted: true,
  research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; no player notice, ticket acquisition, travel, work/school leave, queue, stage access, memory or saved state is implemented',
  date_precision: 'This member is named for the planned Aug 30 or Aug 31 booth program. Individual stage timing, actual appearance and final roster are not verified.',
  scope_note: 'Count one shared booth-topic row per named AKB member in 2008, using the official planned roster only. It is not an individual highlight or proof that the person appeared on every stage. SKE48 is named as a group, but no SKE individual identities are added because this source does not name them.',
}));

const event = {
  id: eventId,
  generation: null,
  member_ids: members.map((person) => person.id),
  member_names_ja: memberNames,
  group_relation: 'AKB48與新設SKE48以共同booth參加幕張メッセ「キャラホビ2008」；AKB官方預告兩日節目和AKB出演者，電撃報道預定live時刻；一位觀眾直接寫下8月30日取捨劇場抽選與活動的經驗。',
  event_date: '2008-08-30',
  known_since: '2008-08-29',
  kind: 'two_day_cross_group_hobby_convention_booth_live_video_and_game_program',
  source_ids: sourceIds,
  claim_ids: claimIds,
  verification_status: 'Direct official schedule and contemporaneous press establish the planned Aug 30–31 booth, programs and published ticket fees. A directly opened Aug 30 diary independently reports one attendee watched the AKB live after choosing the convention over an already-won research-student theatre performance lottery. No final complete cast, capacity or 31st-stage completion is established.',
  actual_attendance: 'One attendee’s direct diary reports attending the Aug 30 AKB live and describes the set as ひまわり2nd songs. This verifies the author’s reported experience only. No audience count, final stage roster, access procedure or SKE live completion report was added.',
  playability: 'research_only; no ticket, travel, schedule, work leave, queue, stage access, delayed fan-memory or saved-state mechanics are implemented. Draft routes can let a player with a separately obtained theatre lottery ticket choose the AKB/SKE convention, the research-student performance, another obligation or neither; later satisfaction or regret remains player-specific and may be delayed.',
  scope_note: 'Treat the two-day schedule as planned, with AKB’s named Aug 30 and Aug 31 rosters recorded separately and no individual SKE names inferred. The convention ran 10:00–17:00 with published adult entry fees and elementary-school-and-younger free admission; actual route costs, live-stage capacity, queue rules and a ticket’s ability to secure a view are unknown. One attendee’s hindsight is not a fan consensus or evidence of lottery odds. The note about 大堀恵 not appearing on the live stage is uncorroborated and not a final roster fact.',
  related_event_ids: ['ske48-first-public-introduction-at-akb48-summer-festival-2008-08-23'],
};

for (const person of members) {
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008);
  const member = coverage.members.find((row) => row.id === person.id);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  const addition = memberRows.find((row) => row.member_id === person.id);
  if (!member || !year || !cohort || !addition || !Array.isArray(member.member_event_candidates) || member.member_event_candidates.some((row) => row.topic_group === topicGroup)) throw new Error(`H305 member-year linkage failed for ${person.name}.`);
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
  id: 'H305',
  subject: '2008年キャラホビ2008幕張・AKB48×SKE48 booth 與一名觀眾的劇場／會場取捨',
  year_range: '2008-08-29 schedule reporting / 2008-08-30–31 planned convention / 2008-08-30 attendee diary',
  claim_ids: claimIds,
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'AKB官方Blog與8月29日電撃オンライン證明兩日AKB×SKE booth之預定節目、部分AKB預定名單及入場費；同期直讀個人日誌報作者放棄已抽中的研究生公演首場、改看8月30日AKB live，事後懊悔。正式最終cast、live stage容量、SKE具名出演者及8月31日完成情況未知。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '把8月30與31兩日預定節目和各日AKB名單分開；將作者親述的個人選擇／觀後感與官方預定資料分層。玩家若已有劇場抽選結果，可以在劇場、跨地區活動、工作／家庭安排和略過間取捨；另一玩家不一定抽到票或接觸到活動。角色可事後感到慶幸、遺憾、只記得一段歌或多年後才讀到日誌；不使用票價推成員好感，不假定live整理券／場地位置／抽選機率。以上仍是research-only遭遇設計，未接runtime、存檔或replay。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1343',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1344',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1345',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1356',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1357',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    ...memberRows.map((row) => `data/research/2026-10-25-akb-milestones/member-events.json#${row.id}`),
    'docs/research/akb-2008-charahobi-cross48-booth-theatre-choice-h305.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: '新增3來源／2主張／1團體事件／24個共享AKB成員topic；0新身份、人年或履歷日期事實。live access和最終出演仍未知；research-only。',
};

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(event);
memberEvents.push(...memberRows);
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length || matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) throw new Error('H305 history-matrix aggregate counts did not reconcile.');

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
summary.latest_research_batch = 'H305';
summary.latest_research_batch_note = 'H305: 2008年幕張キャラホビ的AKB48×SKE48兩日booth節目，以官方預告與同期報道核對；一名現場觀眾的個人後記記錄已抽中研究生公演與參加活動之間的取捨。最終個人出演、現場容量及SKE名單未知；research-only。';
summary.latest_batch = 'H305';
summary.latest_batch_note = summary.latest_research_batch_note;
summary.latest_batch_sources_added = sourceRows.length;
summary.latest_batch_claims_added = claimRows.length;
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
summary.latest_batch_member_names = memberNames;
summary.latest_batch_member_year_pairs = members.map((person) => `${person.name}@2008`);
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = { sources: sourceRows.length, claims: claimRows.length, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: memberRows.length, member_years_added: 0, identities_added: 0 };
summary.latest_batch_topic_counts = Object.fromEntries(members.map((person) => [person.name, person.before + 1]));
summary.history_matrix_gaps = matrix.counts.gap;
summary.h305_sources_added = sourceRows.length;
summary.h305_claims_added = claimRows.length;
summary.h305_group_events_added = 1;
summary.h305_member_event_candidates_added = memberRows.length;
summary.h305_new_member_years_added = 0;
summary.h305_runtime_changed = false;
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
};

const report = `# H305｜キャラホビ2008幕張・AKB48×SKE48 booth 與劇場抽選取捨\n\n## 研究問題\n\n2008年8月末，粉絲要在本地劇場抽選公演、幕張大型興趣展會的跨團體活動、工作／家庭及交通之間安排時間。這批只記官方可證的節目安排與一位觀眾的實際回憶；不把個案寫成飯圈常態。\n\n## 已核對資料\n\n- AKB48 Official Blog 的活動詳情列出幕張メッセ「キャラホビ2008」於8月30、31日舉行。30日預定AKB48 stage與夏祭り／Request Hour影像、SKE48影片及遊戲；31日列SKE48 12時、16時live預定，並分別列出兩天的AKB48預定成員。公告載明幕張メッセ國際展示場9–11號館、10:00–17:00、成人前售1,300円／兩張2,200円／當日1,500円及小學生以下免費。詳情頁本次未能確認刊登時間；因電撃於8月29日已有同一節目時刻的報道，最遲當日資訊已公開。\n- 電撃オンライン於2008-08-29報道30日14時AKB48、31日12時與16時SKE48 stage均為預定，並把SKE48描述為AKB48向名古屋擴展的新企劃。這是活動前報道，不是實演紀錄。\n- ZILLY’s blog 有一篇直讀的2008-08-30個人日誌。作者說自己已抽中當日第一場研究生公演，最後選擇キャラホビ；作者表示看了AKB live、聽到以「ひまわり2nd」曲目為主，後來得知劇場公演有自己期待的代役出演而懊悔。這是單一觀眾自己的取捨與感受。作者提及大堀恵未參加live stage的觀察，未有獨立最終出演名單佐證，不能當成正式cast事實。\n\n## 日期／名單限制\n\n| 層次 | 可記錄 | 不可外推 |\n|---|---|---|\n| 官方日程 | 8月30、31日的兩日booth、不同日的預定節目與AKB名單 | 全員最終出席、每人演出時段、演出已全數完成 |\n| SKE48 | 官方列團名及31日兩場預定live | 未被來源點名的個別SKE成員及全員名冊 |\n| 一人觀演日誌 | 作者本人已有抽票、改去活動、看AKB live及事後遺憾 | 一般抽票率、玩家必然可以二選一、粉絲普遍偏好 |\n| 門票 | 展會成人入場價及兒童免票公告 | 展會票一定能進live前排／不需等候／有固定容量 |\n\n官方列出的AKB預定名單跨兩天合併去重後，為24名2008題材候選。重疊出演名單者只計一個兩日booth共享topic；個別日期保留在成員候選列。這是團體公告的工作題材，不是24個個人名場面。未新增SKE個人身份。\n\n## 遊戲遭遇草稿（未實作）\n\n如果玩家之前真的抽中一場公演，可考慮：\n\n- **赴幕張**：展會票價可負擔、有交通時間並能調班，選擇AKB×SKE活動。事後可能滿足，也可能像日誌作者般後悔未看劇場代役；這個反應依玩家而異。\n- **守住劇場票**：已有公演中選結果，選擇看當天舞台；日後仍可能從新聞／朋友回憶認識キャラホビ。\n- **有行程但不到場**：工作、學業、照顧責任或距離令玩家略過，並可在稍後讀到別人的日誌。\n- **留在興趣展會但錯過stage**：可逛其他展區或玩booth活動；live容量、整理券與實際可視範圍仍未知，不能保證入場或看到成員。\n\n情境不承諾玩家必定抽到劇場票、live整理券或看見某位成員。活動花費不增加真實成員好感；不同取捨可在多年後形成不同的懷念、平淡或遺憾記憶。以上全部是研究／寫作草稿，未連runtime、存檔或replay。\n\n## 入庫與驗收\n\n- 新增來源 S1343–S1345、主張 C1356–C1357 及一項團體事件。\n- 按官方兩日AKB預定名單合併去重，新增24個AKB×2008共享topic列；0新身份、人年或履歷日期事實。\n- 來源及fan testimony、預定cast與觀眾個人記憶分層；H305 history-matrix仍為runtime gap。\n- research-only；不改0.11凍結檔、引擎、存檔、replay或正式遊戲流程。\n`;
writeFileSync(resolve(root, 'docs/research/akb-2008-charahobi-cross48-booth-theatre-choice-h305.md'), report, 'utf8');

write('sources', sources);
write('claims', claims);
write('events', events);
write('memberEvents', memberEvents);
write('coverage', coverage);
write('matrix', matrix);
write('summary', summary);

console.log(JSON.stringify({ batch: 'H305', sourcesAdded: sourceRows.length, claimsAdded: claimRows.length, groupEventsAdded: 1, sharedAkbMemberTopicsAdded: memberRows.length, names: memberNames, backupDir }, null, 2));
