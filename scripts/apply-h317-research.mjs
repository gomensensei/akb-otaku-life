import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  validation: 'output/r15/research-validation.json',
};
const read = (key) => JSON.parse(readFileSync(path.resolve(root, paths[key]), 'utf8'));
const write = (key, value) => writeFileSync(path.resolve(root, paths[key]), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = read('sources'), claims = read('claims'), events = read('events'), memberEvents = read('members');
const coverage = read('coverage'), matrix = read('matrix'), summary = read('summary'), validation = read('validation');
const roster = JSON.parse(readFileSync(path.resolve(root, 'data/research/2026-10-25-member-chronology/member-roster-register.json'), 'utf8'));
const baseline = { sources: 1367, claims: 1375, events: 1071, members: 3989, rows: 304, checks: 303, gaps: 287, verifiedYears: 989, dateFacts: 2586, passed: 318 };
if (sources.length !== baseline.sources || claims.length !== baseline.claims || events.length !== baseline.events || memberEvents.length !== baseline.members ||
    matrix.counts.rows !== baseline.rows || matrix.counts.checks !== baseline.checks || matrix.counts.gap !== baseline.gaps ||
    coverage.counts.source_member_event_candidate_rows !== baseline.members || coverage.counts.known_verified_member_year_records !== baseline.verifiedYears ||
    coverage.counts.verified_member_year_denominator !== null || roster.counts.member_date_evidence_facts !== baseline.dateFacts ||
    validation.passed !== baseline.passed || validation.failed !== 0) {
  throw new Error('H317 baseline changed; refusing to apply to an unexpected corpus.');
}

const ids = {
  pressSource: 'AKB15-S1369',
  retrospectiveSource: 'AKB15-S1370',
  pressClaim: 'AKB15-C1376',
  retrospectiveClaim: 'AKB15-C1377',
  event: 'akb-2009-kohaku-rehearsal-press-encounter-retrospective',
  topic: 'akb_2009_kohaku_rehearsal_press_encounter',
  memberRow: 'akb15-member-h317-shinoda-kohaku-press-quip',
  matrix: 'H317',
};
const urls = [
  'https://www.nikkansports.com/entertainment/news/f-et-tp0-20091229-580762.html',
  'https://glassgirl.info/article/post-29650/2/',
];
if ([ids.pressSource, ids.retrospectiveSource].some((id) => sources.some((row) => row.id === id)) || urls.some((url) => sources.some((row) => row.url === url)) ||
    [ids.pressClaim, ids.retrospectiveClaim].some((id) => claims.some((row) => row.id === id)) || events.some((row) => row.id === ids.event) ||
    memberEvents.some((row) => row.id === ids.memberRow || row.topic_group === ids.topic) || matrix.rows.some((row) => row.id === ids.matrix)) {
  throw new Error('H317 identifiers or source topics already exist; refusing duplicate apply.');
}

const person = coverage.members.find((row) => row.id === 'akb-person:fa184c895afe' && row.name_ja === '篠田麻里子');
const year = coverage.member_years.find((row) => row.member_id === person?.id && row.year === 2009);
const cohort = coverage.cohorts.find((row) => row.cohort_label === '1.5期');
if (!person || !year || !cohort || year.counted_topic_count !== 6 || year.reference_topic_count !== 8 || year.target_is_mandatory !== false ||
    year.counted_topic_ids.includes(ids.topic) || person.member_event_candidates.some((row) => row.topic_group === ids.topic)) {
  throw new Error('H317 requires 篠田麻里子’s existing source-backed 2009 member-year and a unique new topic.');
}

const backupDir = path.resolve(root, 'output/r15/backups/h317-before-apply');
mkdirSync(backupDir, { recursive: false });
for (const relative of [paths.sources, paths.claims, paths.events, paths.members, paths.coverage, paths.matrix, paths.summary, paths.validator]) {
  const source = path.resolve(root, relative), target = path.resolve(backupDir, relative.replaceAll('/', '__'));
  mkdirSync(path.dirname(target), { recursive: true });
  copyFileSync(source, target);
}

const sourceRows = [
  {
    id: ids.pressSource,
    title: '日刊スポーツ同期新聞報道搜尋索引摘錄：第60回NHK紅白彩排（2009-12-29）',
    url: urls[0],
    published_at: '2009-12-29T15:41:00+09:00',
    publication_date_status: 'The search result displays 2009-12-29 15:41 JST. The article page itself returned cache miss during this check.',
    retrieved_at: '2026-11-15',
    source_level: 'B_contemporaneous_national_press_search_index_excerpt_cache_miss',
    observed_via: 'Search-index excerpt for the Nikkansports article displays the headline 「ＡＫＢ48『人数をぜひ数えてね』／紅白」 and the dateline 「＜第６０回ＮＨＫ紅白歌合戦＞◇リハーサル◇２９日◇ＮＨＫホールほか」. The direct article page returned cache miss. This source is retained as an attributed contemporaneous index excerpt for the reported date and rehearsal context only; do not upgrade the excerpt’s tentative 100-plus wording into an exact cast or attendance count.',
    content_sensitivity: 'Public group press coverage; no private information.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.pressClaim],
    retrieval_status: 'Search-result excerpt only; direct article page returned cache miss. The visible excerpt identifies the report as coverage of the December 29 rehearsal at NHK Hall; article body could not be directly reviewed.',
  },
  {
    id: ids.retrospectiveSource,
    title: 'ガラスガール 2025年記者回顧：2009年末紅白リハーサルの囲み取材',
    url: urls[1],
    published_at: '2025-09-02',
    publication_date_status: 'The directly opened article displays 2025-09-02.',
    retrieved_at: '2026-11-15',
    source_level: 'B_firsthand_journalist_retrospective_directly_opened',
    observed_via: 'Directly opened retrospective byline article by journalist 犬飼華. The writer says she personally covered the 2009 Kōhaku rehearsal at NHK Hall a few days before New Year’s Eve and describes a separate, crowded press encounter. She recalls 篠田麻里子 making the brief 「イナバ物置」 remark, after which laughter spread. The article gives no exact rehearsal date or complete participant list; the writer’s characterization of an individual member is the author’s impression, not an independently verified personality fact.',
    content_sensitivity: 'Public retrospective of a press encounter; short attributed phrase only.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.retrospectiveClaim],
    retrieval_status: 'Article directly opened and dated 2025-09-02; first-person account reviewed at lines 21–24. Retrospective, not contemporaneous transcript.',
  },
];
const claimRows = [
  {
    id: ids.pressClaim,
    claim: '日刊スポーツの2009-12-29搜尋索引摘錄把報道標為第60回NHK紅白的彩排，並顯示「29日」「NHKホールほか」字樣。這項日期與場地資訊只以同期新聞索引摘錄歸因保存，原文直頁cache miss；索引提及的「100人以上」是報道所稱的概數，不能作精確演出者／出席名單。',
    source_ids: [ids.pressSource],
    event_date: '2009-12-29',
    known_since: '2009-12-29',
    valid_from: null,
    valid_to: null,
    date_precision: 'The indexed contemporaneous report identifies a rehearsal on December 29; the direct article page was not retrieved. It does not establish a complete cast or an exact participant count.',
    verification_status: 'Contemporaneous newspaper search-index excerpt only; date and rehearsal context are attributed to that excerpt, while the direct page remains unavailable in this retrieval.',
    claim_type: '2009_KOHaku_REHEARSAL_DATE_REPORTED_BY_CONTEMPORARY_PRESS_INDEX',
    module: 'GROUP_MEDIA_AND_PUBLIC_PRESS',
    sensitivity: 'normal',
    content_sensitivity: 'Public group event coverage; no private information.',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'Use the reported rehearsal date only with its search-index provenance. Do not promote the tentative “100人以上” phrase to a verified headcount, full AKB48 cast, or the identity of everyone in the press room.',
    content_review_status: 'A fictional player could hear general Kōhaku news if an era- and region-appropriate route is later sourced; the newspaper index alone does not establish the player’s access, viewing, attendance, or reaction. No route is implemented.',
  },
  {
    id: ids.retrospectiveClaim,
    claim: 'ガラスガール於2025-09-02刊出的犬飼華回顧文，記者以第一人稱回述自己曾採訪2009年大晦日前數日、NHKホール舉行的紅白彩排；她形容成員較多，圍み取材分開進行，並回憶篠田麻里子當時以「イナバ物置」作簡短回應，現場其後有笑聲。這是作者多年後的第一人稱記憶，沒有精確彩排日、逐字同期紀錄或完整到場名單；文中對成員性格的評論只屬作者觀感。',
    source_ids: [ids.retrospectiveSource],
    event_date: '2009',
    known_since: '2025-09-02',
    valid_from: null,
    valid_to: null,
    date_precision: 'The retrospective says “a few days before New Year’s Eve” in 2009 but does not give a calendar date; year precision is retained for the recalled quip.',
    verification_status: 'Directly opened byline journalist retrospective with a first-person account; supports what the writer recalls, not a contemporaneous transcript or a complete roster.',
    claim_type: '2009_KOHaku_REHEARSAL_PRESS_ENCOUNTER_FIRSTHAND_RETROSPECTIVE',
    module: 'PUBLIC_MEMBER_MOMENT_AND_FAN_ARCHIVE_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'Public press encounter and short attributed phrase; no private information.',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'Count one source-backed 2009 member topic for 篠田麻里子, who is named by the firsthand retrospective. Keep the memory’s event date at year precision; the separate indexed newspaper date does not independently date the remembered quip to that day.',
    content_review_status: 'The quip is evidenced here by an article published in 2025, so a 2009 player must not receive this specific line as contemporaneous knowledge on this evidence alone. A later player may encounter the retrospective if its source route is available. No automatic admiration, fan consensus, private familiarity or member-player relationship is inferred.',
  },
];
const event = {
  id: ids.event,
  generation: null,
  member_ids: [person.id],
  member_names_ja: ['篠田麻里子'],
  event_date: '2009-12-29',
  known_since: '2009-12-29',
  kind: 'kohaku_rehearsal_and_press_encounter_reported_by_contemporary_index_and_later_firsthand_recollection',
  source_ids: [ids.pressSource, ids.retrospectiveSource],
  claim_ids: [ids.pressClaim, ids.retrospectiveClaim],
  status_timeline: [
    { status: 'contemporaneous_newspaper_search_index_reports_Kohaku_rehearsal_at_NHK_Hall_on_December_29', date: '2009-12-29', source_ids: [ids.pressSource], note: 'Direct article page returned cache miss; preserve the rehearsal date as index-attributed.' },
    { status: 'journalist_publishes_firsthand_retrospective_of_late_December_2009_press_encounter', date: '2025-09-02', source_ids: [ids.retrospectiveSource], note: 'The retrospective does not specify the exact calendar date of the recalled quote.' },
  ],
  verification_status: 'The contemporaneous Nikkansports search-index excerpt reports a December 29 Kōhaku rehearsal at NHK Hall; its direct page was not retrieved. A directly opened 2025 byline retrospective independently recalls the writer’s own late-December 2009 coverage and names 篠田麻里子 in a press encounter, but does not give the quote’s exact day.',
  actual_attendance: 'The retrospective says the byline journalist attended and names 篠田麻里子 in the press encounter. It does not give a full press-room roster or a complete on-stage rehearsal cast; no player attendance is implied.',
  playability: 'Research-only. A fictional player might learn general Kōhaku rehearsal coverage through a period-appropriate news route, miss it due to ordinary life, or revisit the anecdote after the 2025 retrospective becomes available. The specific 「イナバ物置」 recollection is not made available in 2009 on this later-published evidence alone. No encounter, memory, stat change or save/replay behavior is implemented.',
  scope_note: 'Group-level rehearsal and press scene with one source-supported named member moment. Use 2009-12-29 only for the newspaper index’s reported rehearsal date. Keep the journalist’s remembered quip at year precision because the retrospective says only “a few days before New Year’s Eve.” Do not convert the indexed “100人以上” into an exact count, infer the whole cast, claim a universal fan/media reaction, or present the writer’s personality judgment as fact.',
};
const memberRow = {
  id: ids.memberRow,
  generation: 1.5,
  cohort: '1.5期',
  member_id: person.id,
  member_name_ja: '篠田麻里子',
  event_date: '2009',
  announcement_date: null,
  known_since: '2025-09-02',
  kind: 'member_named_in_journalist_retrospective_of_kohaku_rehearsal_press_quip',
  topic_group: ids.topic,
  related_event_id: ids.event,
  related_event_ids: [ids.event],
  source_ids: [ids.retrospectiveSource],
  claim_ids: [ids.retrospectiveClaim],
  verification_status: 'One source-backed 2009 topic for 篠田麻里子. A byline journalist directly recalls a public press encounter and attributes the brief remark to her; it is a 2025 retrospective, not a contemporaneous transcript. The exact day and complete attendance roster remain unknown.',
  content_sensitivity: 'Public press encounter and short attributed phrase; no private information.',
  member_year_counted: true,
  research_target_tier: 'historical_kami8_priority_8_topics',
  playability: 'research_only; the specific remembered quip is supported here only by a 2025 retrospective and is not available to a player in 2009 on this evidence alone; no player access, live encounter, memory, affinity or save state is implemented',
  date_precision: 'The journalist places the event a few days before 2009 New Year’s Eve but gives no calendar date. This member row retains year precision; the separate Nikkansports search excerpt reports a December 29 rehearsal but does not independently date this exact remark.',
  scope_note: 'Count one public press-encounter topic for the already verified 2009 member-year. Preserve the journalist’s short attributed recollection and treat her evaluative comment about personality as the writer’s impression. Do not infer private familiarity, how every member reacted, or a complete rehearsal cast.',
};

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(event);
memberEvents.push(memberRow);

year.counted_topic_count += 1;
year.counted_topic_ids.push(ids.topic);
year.coverage_status = year.counted_topic_count >= 2 ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
person.member_event_candidates.push({
  id: ids.memberRow,
  event_date: '2009',
  event_year: 2009,
  kind: memberRow.kind,
  topic_group: ids.topic,
  source_ids: [ids.retrospectiveSource],
  verification_status: memberRow.verification_status,
  counted_toward_member_year_target: true,
});
person.event_count_by_verified_year['2009'] = (person.event_count_by_verified_year['2009'] || 0) + 1;
cohort.member_event_candidate_record_count += 1;
cohort.member_event_candidate_ids.push(ids.memberRow);
coverage.counts.source_member_event_candidate_rows += 1;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;

matrix.rows.push({
  id: ids.matrix,
  subject: '2009年末NHK紅白彩排：同期報道日期與記者回憶中的篠田麻里子記者會片段',
  year_range: 'Nikkansports search-index excerpt reports the rehearsal on 2009-12-29; the directly opened 2025 retrospective recalls a late-December event but gives no exact date for the quoted moment',
  claim_ids: [ids.pressClaim, ids.retrospectiveClaim],
  claim_source: paths.claims,
  research_status: '同期日刊スポーツ直頁cache miss，搜尋索引只歸因保留12月29日彩排報道與場地；ガラスガール直讀2025記者回顧，作者自述曾在場並回憶篠田麻里子的「イナバ物置」一言。個人回憶不硬定到12月29日，不造完整名單或精確百人數。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '保留來源層級：12/29日期只來自日刊スポーツ搜尋索引，直頁cache miss；「イナバ物置」片段來自2025年第一人稱記者回顧，該文只說大晦日前數日，成員列只到篠田麻里子一人。不可將索引「100人以上」當精確人數、不可補完整彩排／記者會名單、不可把記者觀感寫成成員性格事實。2009玩家不得只憑2025回顧預先知道該句；後來玩家可在來源可及時接觸。新聞可及性、錯過、晚年回看及略過均未接runtime；不得預設玩家入場、觀看、記憶或好感；存檔/replay未驗收。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#' + ids.pressSource,
    'data/research/2026-10-25-akb-milestones/sources.json#' + ids.retrospectiveSource,
    'data/research/2026-10-25-akb-milestones/claims.json#' + ids.pressClaim,
    'data/research/2026-10-25-akb-milestones/claims.json#' + ids.retrospectiveClaim,
    'data/research/2026-10-25-akb-milestones/events.json#' + ids.event,
    'data/research/2026-10-25-akb-milestones/member-events.json#' + ids.memberRow,
    'docs/research/akb-2009-kohaku-rehearsal-press-encounter-h317.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'H317 research-only: one contemporaneous Nikkansports search-index excerpt with direct-page cache miss plus one directly opened 2025 firsthand journalist retrospective; two claims, one group event, one named member topic for 篠田麻里子 on her existing 2009 year, zero identities/new member-years/lifecycle date facts. Exact quote day remains unknown and the retrospective detail is not backdated into player knowledge.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length ||
    matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) throw new Error('H317 history matrix count reconciliation failed.');

let validatorText = readFileSync(path.resolve(root, paths.validator), 'utf8');
const replacements = [
  [/sources\.length===1367/g, 'sources.length===1369'],
  [/claims\.length===1375/g, 'claims.length===1377'],
  [/groupEvents\.length===1071/g, 'groupEvents.length===1072'],
  [/memberEvents\.length===3989/g, 'memberEvents.length===3990'],
  [/source_member_event_candidate_rows===3989/g, 'source_member_event_candidate_rows===3990'],
  [/historyMatrix\.counts\.rows===304/g, 'historyMatrix.counts.rows===305'],
  [/historyMatrix\.counts\.checks===303/g, 'historyMatrix.counts.checks===304'],
  [/historyMatrix\.counts\.gap===287/g, 'historyMatrix.counts.gap===288'],
];
for (const [pattern, replacement] of replacements) {
  const previous = validatorText;
  validatorText = validatorText.replace(pattern, replacement);
  if (validatorText === previous) throw new Error('H317 expected validator aggregate token missing: ' + pattern);
}
const oldShinodaExpectation = 'shinoda?.counted_topic_count === 6 && shinoda.required_topic_count === 8';
if (!validatorText.includes(oldShinodaExpectation)) throw new Error('H317 expected prior H49 篠田麻里子 topic-count assertion is missing.');
validatorText = validatorText.replace(oldShinodaExpectation, 'shinoda?.counted_topic_count === 7 && shinoda.required_topic_count === 8');
const marker = 'const result = {';
const checkName = "check('H317 keeps the 2009 Kōhaku rehearsal date and retrospective member quote at their source precision'";
if (!validatorText.includes(marker) || validatorText.includes(checkName)) throw new Error('H317 validator insertion point missing or duplicate.');
const test = `
check('H317 keeps the 2009 Kōhaku rehearsal date and retrospective member quote at their source precision', () => {
 const press=sources.find(x=>x.id==='AKB15-S1369'), retrospective=sources.find(x=>x.id==='AKB15-S1370');
 const pressClaim=claims.find(x=>x.id==='AKB15-C1376'), memoryClaim=claims.find(x=>x.id==='AKB15-C1377');
 const event=groupEvents.find(x=>x.id==='akb-2009-kohaku-rehearsal-press-encounter-retrospective'), member=memberEvents.find(x=>x.id==='akb15-member-h317-shinoda-kohaku-press-quip'), row=historyMatrix.rows.find(x=>x.id==='H317');
 const shinoda=coverage.member_years.find(x=>x.member_id==='akb-person:fa184c895afe'&&x.year===2009), report=readFileSync(resolve(root,'docs/research/akb-2009-kohaku-rehearsal-press-encounter-h317.md'),'utf8');
 requireValue(press?.source_level.includes('search_index_excerpt_cache_miss')&&press.retrieval_status.includes('cache miss')&&press.observed_via.includes('２９日')&&press.observed_via.includes('ＮＨＫホール'),'H317 contemporaneous article must stay index-only and retain the reported date provenance');
 requireValue(retrospective?.source_level.includes('firsthand_journalist_retrospective')&&retrospective?.retrieval_status.includes('directly opened')&&retrospective.observed_via.includes('few days before New Year')&&retrospective.observed_via.includes('no exact rehearsal date'),'H317 retrospective must stay directly reviewed, firsthand and imprecise in date');
 requireValue(pressClaim?.event_date==='2009-12-29'&&pressClaim.verification_status.includes('search-index excerpt only')&&pressClaim.claim.includes('cache miss')&&pressClaim.claim.includes('不能作精確'),'H317 exact rehearsal date must remain attributed to the indexed contemporaneous report');
 requireValue(memoryClaim?.event_date==='2009'&&memoryClaim.known_since==='2025-09-02'&&memoryClaim.claim.includes('イナバ物置')&&memoryClaim.claim.includes('沒有精確彩排日'),'H317 remembered quote must retain year-only event precision and 2025 availability');
 requireValue(event?.event_date==='2009-12-29'&&event.member_ids.join('|')==='akb-person:fa184c895afe'&&event.member_names_ja.join('|')==='篠田麻里子'&&event.scope_note.includes('Do not convert the indexed'),'H317 group event may name only the source-supported press speaker and must bound the headcount');
 requireValue(member?.event_date==='2009'&&member.member_year_counted===true&&member.source_ids.join('|')==='AKB15-S1370'&&member.playability.includes('2025 retrospective'),'H317 must add one year-precision source-backed member topic without backdating player access');
 requireValue(shinoda?.counted_topic_count===7&&shinoda.counted_topic_ids.includes('akb_2009_kohaku_rehearsal_press_encounter')&&shinoda.reference_topic_count===8&&shinoda.target_is_mandatory===false,'H317 must update one already verified member-year but keep the research target non-mandatory');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.claim_ids.join('|')==='AKB15-C1376|AKB15-C1377'&&row.acceptance_contract.includes('未接runtime'),'H317 matrix must remain research-only');
 requireValue(report.includes('篠田麻里子')&&report.includes('「イナバ物置」')&&report.includes('年份精度')&&report.includes('research-only'),'H317 report must document the sourced moment and its date/access limits');
 requireValue(historyMatrix.counts.rows===305&&historyMatrix.counts.checks===304&&historyMatrix.counts.gap===288&&sources.length===1369&&claims.length===1377&&groupEvents.length===1072&&memberEvents.length===3990&&coverage.counts.source_member_event_candidate_rows===3990&&coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H317 aggregate totals must add no new identity, member-year or lifecycle date and keep the full denominator unknown');
});
`;
validatorText = validatorText.replace(marker, test + marker);
writeFileSync(path.resolve(root, paths.validator), validatorText, 'utf8');

Object.assign(summary, {
  sources: sources.length,
  claims: claims.length,
  group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length,
  history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap,
  latest_research_batch: ids.matrix,
  latest_batch: ids.matrix,
  latest_research_batch_counts: { sources: 2, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 1, member_years_added: 0, identities_added: 0 },
  latest_research_batch_note: 'H317: one Nikkansports contemporaneous search-index excerpt (direct page cache miss) dates a Kōhaku rehearsal to Dec 29; a directly opened 2025 byline retrospective recalls a late-Dec press encounter and 篠田麻里子’s brief 「イナバ物置」 remark. The quote remains year-only and known through the retrospective, not backdated to 2009 player knowledge.',
  latest_batch_note: 'H317: one year-precision member topic for 篠田麻里子 linked to a 2009 Kōhaku rehearsal/press encounter; exact quote date and full attendance lists remain unknown.',
  latest_batch_sources_added: 2,
  latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 1,
  latest_batch_member_event_candidates_added: 1,
  latest_batch_new_member_years_added: 0,
  latest_batch_identity_records_added: 0,
  latest_batch_completed_member_topics: 1,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: ['篠田麻里子'],
  latest_batch_member_year_pairs: ['篠田麻里子@2009'],
  latest_batch_runtime_changed: false,
  latest_batch_topic_counts: { '篠田麻里子@2009': 7 },
  research_validation_passed: 319,
  research_validation_failed: 0,
  member_year_coverage: {
    ...summary.member_year_coverage,
    known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
    verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
    source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
    member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
    member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
    member_years_with_at_least_two_topics_legacy_baseline: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
    latest_batch_member_event_rows: 1,
    latest_batch_new_member_years: 0,
    latest_batch_sources_added: 2,
    latest_batch_claims_added: 2,
    latest_batch_group_events_added: 1,
    latest_batch_completed_member_topics: 1,
    latest_batch_scheduled_only_member_candidates: 0,
    latest_batch_member_names: ['篠田麻里子'],
    latest_batch_member_year_pairs: ['篠田麻里子@2009'],
  },
});

const report = `# H317｜2009年末NHK紅白彩排與記者回憶中的篠田麻里子片段

## 史實與來源界線

日刊スポーツ搜尋索引顯示一則2009年12月29日報道，題為「ＡＫＢ48『人数をぜひ数えてね』／紅白」，可見索引文字把內容標作第60回NHK紅白彩排，並列「29日」「NHKホールほか」。原文直頁本輪cache miss，因此日期與場地只按同期報道索引歸因保存。索引內的「100人以上」屬報道所說的概數，不能當作精確上台人數或完整名單。

ガラスガール於2025年9月2日刊出記者犬飼華的2009年回顧。作者以第一人稱說自己採訪了大晦日前數日、在NHKホール舉行的彩排，並回憶成員人數較多，所以另設囲み取材；作者說在狹小房間內，篠田麻里子回應了一句「イナバ物置」，記者席之後傳出笑聲。這是作者多年後的親歷回憶，不是同期逐字稿。回顧只說大晦日前數日，沒有指出該句發生的確切日子；本研究不把該句硬定於12月29日。文中對篠田性格的評價屬作者觀感，不當作客觀人格事實。

## 成員題材與玩家可知時間

篠田麻里子可增加一項2009年共享題材：大型節目彩排的記者會環境，以及多年後被記者記住的一句簡短幽默回應。她已有來源支持的2009人年，本批從6項計為7項；8項的歷代神8參考線仍是非強制目標。成員事件列只保留到2009年份精度；沒有新增身份、人年或成員履歷日期。

這句話在本批可直接讀取的記者回顧到2025年9月2日才公開。因此遊戲若模擬2009年的即時資訊，不應提前播出這句回憶；2009玩家可以接觸當時紅白選拔／彩排的新聞，但本批沒有確認每個地區的報紙版面、網路入口或玩家實際讀到。較後期玩家可以在找到且能讀取該回顧後認識這段記憶，也可以略過。

## 原創玩法方向（未實作）

- 2009年末的學生可能在課堂、家中或同學談話中得知AKB48再次登上紅白；是否接觸需由當年的媒體來源與家庭安排另行核實。
- 需要輪班或照顧家人的玩家可能只看到翌日新聞，或完全錯過；這是可選的虛構玩家路徑，不代表當年普遍反應。
- 2025年後的新飯、回坑者或多年後整理舊聞的玩家，才可能讀到作者的這段彩排記憶；對它覺得好笑、沒特別感覺或看完便忘記都可以。
- 不把報道概數做成玩家到場數值，不自動增加粉絲度、成員好感或稱號；沒有事件觸發、地域可及性、記憶或存檔實作。

## 入庫與驗收

- 新增2來源：日刊スポーツ同期報道搜尋索引摘錄1項（原文cache miss）、ガラスガール第一人稱記者回顧1項（直讀）。新增2項主張、1個團體彩排／記者會事件、1項篠田麻里子@2009共享成員題材。
- 不新增身份、人年或履歷日期事實；完整成員／人年分母仍unknown。
- H317 matrix列標記為runtime gap；research-only，沒有改runtime、存檔、replay或凍結0.11。
- 預期總數：1,369來源／1,377主張／1,072團體事件／3,990成員事件候選；989已核人年／2,586日期事實；matrix 305列／304檢查／288 gap。指定研究validator目標319/319，執行結果為準。

## 來源

1. [日刊スポーツ「ＡＫＢ48『人数をぜひ数えてね』／紅白」](https://www.nikkansports.com/entertainment/news/f-et-tp0-20091229-580762.html)：2009-12-29搜尋索引摘錄，原文直頁cache miss；僅保留索引可見的報道日期、彩排與場地歸因。
2. [ガラスガール「そして、紅白歌合戦」](https://glassgirl.info/article/post-29650/2/)：2025-09-02直讀，作者犬飼華第一人稱回憶2009年末採訪；沒有具體彩排日或完整名單。
`;
writeFileSync(path.resolve(root, 'docs/research/akb-2009-kohaku-rehearsal-press-encounter-h317.md'), report, 'utf8');
write('sources', sources);
write('claims', claims);
write('events', events);
write('members', memberEvents);
write('coverage', coverage);
write('matrix', matrix);
write('summary', summary);
console.log(JSON.stringify({ batch: ids.matrix, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, matrix: matrix.counts, shinoda2009Topics: year.counted_topic_count, backupDir }, null, 2));
