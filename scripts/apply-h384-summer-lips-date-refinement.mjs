import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const batch = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: `${batch}sources.json`, claims: `${batch}claims.json`, events: `${batch}events.json`,
  memberEvents: `${batch}member-events.json`, coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2008-summer-lips-exact-stage-date-h384.md', timeline: 'docs/research/akb-2005-2008-timeline.md',
  sourceInventory: 'SOURCE_INVENTORY.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', handoff: 'CODEX_HANDOFF.md',
  debug: 'DEBUG_HANDOFF.md', readme: 'README.md', researchReport: 'RESEARCH_REPORT.md',
};
const tracked = Object.values(paths).filter((file) => file !== paths.report);
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };

const backupDir = resolve(root, 'output/r15/backups/H384-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of tracked) {
  const source = resolve(root, file), backup = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(source), `Required H384 input missing: ${file}`);
  if (!existsSync(backup)) copyFileSync(source, backup);
}

const sources = JSON.parse(read(paths.sources)), claims = JSON.parse(read(paths.claims));
const events = JSON.parse(read(paths.events)), memberEvents = JSON.parse(read(paths.memberEvents));
const coverage = JSON.parse(read(paths.coverage)), roster = JSON.parse(read(paths.roster));
const matrix = JSON.parse(read(paths.matrix)), summary = JSON.parse(read(paths.summary));
const validatorBefore = read(paths.validator);
need(summary.latest_research_batch === 'H383' && sources.length === 1516 && claims.length === 1547
  && events.length === 1141 && memberEvents.length === 4154 && matrix.counts.rows === 371
  && matrix.counts.checks === 370 && matrix.counts.gap === 353 && roster.counts.member_date_evidence_facts === 2695,
  'Expected finalized H383 baseline before H384.');
need(coverage.counts.unique_member_identity_records === 421 && coverage.counts.known_verified_member_year_records === 1011
  && coverage.counts.verified_member_year_denominator === null && !matrix.rows.some((row) => row.id === 'H384'),
  'H384 must keep the unknown denominator and start from an unmodified matrix.');

const sourceId = 'AKB15-S1519', claimId = 'AKB15-C1548';
const liveId = 'akb-2008-summer-lips-wakuwaku-takarajima-live';
const topicId = 'akb_2008_summer_lips_wakuwaku_takarajima_live';
const people = [
  { id: 'akb-person:58aae5951bd8', name: '板野友美', cohort: '1期' },
  { id: 'akb-person:893bd299b707', name: '河西智美', cohort: '2期' },
];
need(!sources.some((row) => row.id === sourceId) && !claims.some((row) => row.id === claimId), 'H384 source or claim ID already exists.');
const live = events.find((row) => row.id === liveId);
need(live?.event_date === '2008-08-23/2008-08-31' && live.member_names_ja.join('|') === people.map((row) => row.name).join('|'),
  'Summer Lips event differs from the unresolved H383 baseline.');
for (const person of people) {
  const candidate = memberEvents.find((row) => row.member_id === person.id && row.topic_group === topicId);
  const identity = coverage.members.find((row) => row.id === person.id && row.name_ja === person.name);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008);
  need(candidate?.event_date === '2008-08-23/2008-08-31' && identity && year?.counted_topic_ids.filter((id) => id === topicId).length === 1,
    `H383 candidate baseline missing for ${person.name}.`);
}
need(validatorBefore.includes("check('H383 keeps the Waku Waku festival") && validatorBefore.includes("check('H382 preserves the planned Kyoto campus event"),
  'H383/H382 validator insertion anchors missing.');

const sourceRow = {
  id: sourceId,
  title: 'ytv主播本野大輔官方博客：わくわく宝島2008第二日與Summer Lips Live',
  url: 'https://www.ytv.co.jp/blog/announcers/motono/2008/08/',
  published_at: '2008-08-24', publication_date_status: 'The official ytv archive labels the entry 「わくわくしてます！」 and displays Sunday 2008-08-24.',
  retrieved_at: '2026-11-16', source_level: 'A_official_broadcaster_employee_same_day_event_diary',
  observed_via: 'Directly opened the official Yomiuri Telecasting Corporation announcer-blog monthly archive. Its 2008-08-24 Sunday entry says 「わくわく宝島も２日目」, that the author hosted the stage that afternoon, and lists the Summer Lips live among that day’s programme. The archive separately labels the 2008-08-23 entry as the festival opening. This is a same-day official organizer-side account that dates the unit live to August 24; it does not provide a stage time or full set list. A separate family eyewitness post identifies 板野友美 and 河西智美 as the Summer Lips performers, allowing one shared work date to be linked to the named duo.',
  content_sensitivity: 'public_broadcaster_organizer_side_same_day_stage_schedule', rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [claimId], retrieval_status: 'directly_opened_official_ytv_announcer_archive_entry_for_2008-08-24',
};
const claimRow = {
  id: claimId,
  claim: '読売テレビアナウンサー本野大輔的官方博客將「わくわく宝島も２日目」及當日下午由作者主持舞台、節目包含Summer Lips Live，標記為2008-08-24（星期日）；同一官方月誌另標示8月23日為活動開幕日。故可把Summer Lips於わいわいアリーナ的live日期精化為8月24日。先前一篇家庭現場記錄將Summer Lips演者指名為板野友美與河西智美；兩來源合併支持一項共享組合工作日期，但不代表其他時段的個別出席，也不提供準確上台時間、完整曲目或完整出演名單。',
  source_ids: [sourceId, 'AKB15-S1515', 'AKB15-S1518'], event_date: '2008-08-24', known_since: '2008-08-24',
  date_precision: 'Official same-day ytv announcer entry dated Sunday 2008-08-24 identifies the festival as day two and names the Summer Lips live in that day’s programme; official event preview identifies 2008-08-23 as opening day.',
  verification_status: 'official_organizer_side_same_day_entry_dates_summer_lips_live_to_2008-08-24; linked_to_a_single_family_witness_naming_itano_and_kasai_as_the_duo; no_exact_stage_time_or_full_setlist',
  valid_from: '2008-08-24', valid_to: '2008-08-24', claim_type: 'OFFICIAL_SAME_DAY_STAGE_DATE_REFINEMENT_WITH_NAMED_DUO_LINK',
  module: 'MEMBER_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'public_work_date_and_attributed_single_family_view',
  rights_status: 'limited_attributed_factual_paraphrase_only',
  scope: 'The ytv announcer’s same-day post dates the Summer Lips live to the festival’s second day, Sunday 2008-08-24. The separate family witness supplies the named duo. Together they support one shared unit-work date only; they do not establish exact stage time, a complete lineup or setlist, or any additional member presence.',
  content_review_status: 'Update the existing shared Summer Lips topic to 2008-08-24 and add date-specific activity evidence for its two named members. Do not create a second topic or convert the blog post date into a different event date.',
};
sources.push(sourceRow); claims.push(claimRow);
for (const id of ['AKB15-S1515', 'AKB15-S1518']) {
  const source = sources.find((row) => row.id === id);
  if (!source.claims.includes(claimId)) source.claims.push(claimId);
}

live.event_date = '2008-08-24'; live.event_end_date = null; live.known_since = '2008-08-24';
live.source_ids = [...new Set([...live.source_ids, sourceId])]; live.claim_ids = [...new Set([...live.claim_ids, claimId])];
live.verification_status = 'The official ytv announcer’s same-day 2008-08-24 entry says the festival was on its second day, that the author hosted the afternoon stage, and that the Summer Lips live was among the day’s programme. A separate family eyewitness names 板野友美 and 河西智美 as the Summer Lips performers. This supports one shared duo-work date; the stage time, full set list and complete cast remain unknown.';
live.actual_attendance = 'An official same-day organizer-side entry places the Summer Lips stage on 2008-08-24; one family eyewitness separately reports seeing the named duo perform. This is not a complete audience or attendance register.';
live.scope_note = 'Exact unit stage date refined to 2008-08-24 by the official ytv same-day entry; the family witness identifies 板野友美 and 河西智美 as Summer Lips. The two people share one work topic. Exact stage time, full setlist, complete cast and anyone’s attendance beyond the named single witness remain unknown. No private member-to-player response is inferred.';

for (const person of people) {
  const candidate = memberEvents.find((row) => row.member_id === person.id && row.topic_group === topicId);
  candidate.event_date = '2008-08-24'; candidate.known_since = '2008-08-24'; candidate.date_precision = 'day';
  candidate.source_ids = [...new Set([...candidate.source_ids, sourceId])]; candidate.claim_ids = [...new Set([...candidate.claim_ids, claimId])];
  candidate.verification_status = 'The official ytv announcer’s entry dated 2008-08-24 names the Summer Lips live in the second-day stage programme; a separate family eyewitness names this person as one of the two performers. This remains one shared unit-work topic, with no exact stage time, full set list or additional presence inferred.';
  const identity = coverage.members.find((row) => row.id === person.id);
  const coverageCandidate = identity.member_event_candidates.find((row) => row.topic_group === topicId && row.event_year === 2008);
  need(coverageCandidate, `Coverage index lacks the H383 candidate for ${person.name}.`);
  coverageCandidate.event_date = '2008-08-24'; coverageCandidate.source_ids = [...new Set([...coverageCandidate.source_ids, sourceId])];
  coverageCandidate.claim_ids = [...new Set([...(coverageCandidate.claim_ids ?? []), claimId])];
  coverageCandidate.verification_status = candidate.verification_status;
  roster.date_evidence.push({
    member_id: person.id, cohort_label: person.cohort, fact_type: 'date_specific_public_activity_presence',
    date_value: '2008-08-24', date_precision: 'day', source_ids: [sourceId, 'AKB15-S1515', 'AKB15-S1518'],
    status: 'Official ytv announcer blog entry for Sunday 2008-08-24 calls it the festival’s second day and lists Summer Lips live while the author hosted the afternoon stage; a separate family eyewitness names this member as a Summer Lips performer.',
    interpretation: 'One date-specific shared Summer Lips work topic. The official same-day entry dates the unit stage and the fan witness identifies the duo; no exact stage time, full setlist, complete cast or additional personal attendance is inferred.',
  });
}
coverage.updated_at = '2026-11-16';
roster.counts.member_date_evidence_facts += 2; roster.updated_at = '2026-11-16';

const matrixRow = {
  id: 'H384', subject: '「わくわく宝島2008」Summer Lips Live確切演出日的官方同日記錄精化', year_range: '2008-08-24',
  claim_ids: [claimId], claim_source: `${batch}claims.json`,
  research_status: 'The official ytv announcer monthly archive labels the 2008-08-24 Sunday entry as the festival’s second day and says the author hosted the stage that afternoon, listing Summer Lips live in that day’s programme. The official schedule start and the separate family witness naming 板野友美 and 河西智美 link the exact date to the same unit-work topic.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Refine the existing shared Summer Lips topic to 2008-08-24 using the official organizer-side same-day blog entry. Link that unit date to 板野友美 and 河西智美 using the separate family eyewitness that names them as performers. Add exactly one date-specific public-work evidence fact per member, while adding no new member candidate, member-year row, identity, private interaction, extra topic or full cast. Keep exact stage time, full setlist and broader audience unknown; the encounter remains research-only with no runtime, save/replay or frozen-v0.11 change.',
  evidence: [
    `${batch}sources.json#${sourceId}`, `${batch}claims.json#${claimId}`,
    `${batch}events.json#${liveId}`, ...people.map((person) => `${batch}member-events.json#akb15-member-h383-summer-lips-${person.id.split(':')[1]}-2008`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H384 adds one official same-day source and one date-refinement claim; it updates the existing group event and two existing member candidates to 2008-08-24, adds two date-specific evidence facts, and adds one matrix row. No new topic, member event candidate, identity or member-year row.',
};
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.group_events = events.length; summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.latest_batch = 'H384 dates the Summer Lips live to 2008-08-24 using a same-day official ytv announcer entry; an independent family witness names 板野友美 and 河西智美 as the duo. Exact time and full setlist remain unknown.';
summary.latest_research_batch = 'H384'; summary.latest_research_batch_date = '2026-11-16';
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_sources_added = 1; summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 0; summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows = 0; summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_member_event_candidates_updated = 2; summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_identity_records_added = 0; summary.latest_batch_date_presence_facts_added = 2;
summary.latest_batch_date_evidence_rows_added = 2; summary.latest_batch_member_names = people.map((person) => person.name);
summary.latest_batch_member_year_pairs = people.map((person) => `${person.name}@2008`);
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_topic_counts = Object.fromEntries(people.map((person) => [person.name,
  coverage.member_years.find((row) => row.member_id === person.id && row.year === 2008).counted_topic_count]));
summary.latest_research_batch_counts = { sources: 1, claims: 1, group_events_added: 0, group_events_updated: 1,
  member_event_candidates_added: 0, member_event_candidates_updated: 2, member_years_added: 0,
  identities_added: 0, date_presence_facts_added: 2, date_evidence_rows_added: 2, matrix_rows_added: 1 };
summary.latest_batch_source_note = 'S1519 is the directly read ytv announcer’s same-day 2008-08-24 entry: it calls the festival its second day and lists Summer Lips live while the author hosted the afternoon stage. S1515 marks the event opening on 8/23; S1518 is the separate family eyewitness naming Itano and Kasai. The exact stage hour and complete setlist remain unknown.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
summary.research_validation_passed = null; summary.research_validation_failed = null;

const vCheck = `check('H384 dates the shared Summer Lips stage to 2008-08-24 from the official same-day entry',()=>{
 const src=sources.find(x=>x.id==='${sourceId}'), claim=claims.find(x=>x.id==='${claimId}');
 const live=groupEvents.find(x=>x.id==='${liveId}'), topic='${topicId}';
 const names=['板野友美','河西智美'], ids=['akb-person:58aae5951bd8','akb-person:893bd299b707'];
 const rows=memberEvents.filter(x=>x.topic_group===topic), facts=memberRosterRegister.date_evidence.filter(x=>x.date_value==='2008-08-24'&&ids.includes(x.member_id)&&x.source_ids.includes('${sourceId}'));
 const matrix=historyMatrix.rows.find(x=>x.id==='H384'), report=readFileSync(resolve(root,'${paths.report}'),'utf8');
 requireValue(src?.url==='https://www.ytv.co.jp/blog/announcers/motono/2008/08/'&&src?.retrieval_status.includes('2008-08-24')&&claim?.claim.includes('2008-08-24')&&claim?.claim.includes('本野大輔'),'H384 must cite the official ytv same-day archive entry and exact date');
 requireValue(live?.event_date==='2008-08-24'&&live?.member_names_ja.join('|')===names.join('|')&&live?.source_ids.includes('${sourceId}')&&live?.claim_ids.includes('${claimId}'),'H384 must refine the existing shared event, not duplicate it');
 requireValue(rows.length===2&&rows.every(x=>x.event_date==='2008-08-24'&&x.source_ids.includes('${sourceId}')&&x.claim_ids.includes('${claimId}')),'H384 must update the same two member-topic candidates to the exact supported day');
 requireValue(facts.length===2&&ids.every(id=>facts.filter(x=>x.member_id===id).length===1)&&memberRosterRegister.counts.member_date_evidence_facts===2697,'H384 must add exactly two date-specific public-work facts');
 requireValue(coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberEvents.length===4154,'H384 must add no identity, member-year row or candidate');
 requireValue(matrix?.runtime_status==='gap'&&matrix.runtime_verified===false&&matrix.partial_mechanism_verified===false&&report.includes('2008-08-24')&&report.includes('未接入runtime')&&researchSummary.latest_research_batch==='H384'&&researchSummary.latest_batch_runtime_changed===false,'H384 must preserve the research-only runtime gap');
 requireValue(sources.length===1517&&claims.length===1548&&groupEvents.length===1141&&historyMatrix.counts.rows===372&&historyMatrix.counts.checks===371&&historyMatrix.counts.gap===354&&historyMatrix.counts.fully_verified_contracts===0,'H384 corpus and matrix totals must reconcile');
});

`;
let validator = validatorBefore.replace("check('H383 keeps the Waku Waku festival", `${vCheck}check('H383 keeps the Waku Waku festival`);
validator = validator.replace("live?.event_date==='2008-08-23/2008-08-31'", "live?.event_date==='2008-08-24'");
validator = validator.replace("memberRosterRegister.counts.member_date_evidence_facts===2695,'H383 must not add a member-year row, exact date-presence fact, or complete denominator'", "memberRosterRegister.counts.member_date_evidence_facts>=2695,'H383 must keep its original member-year denominator while later batches may refine exact dates'");
validator = validator.replace("researchSummary.latest_research_batch==='H383'", "['H383','H384'].includes(researchSummary.latest_research_batch)");
validator = validator.replace("researchSummary.latest_research_batch==='H382'", "['H382','H383','H384'].includes(researchSummary.latest_research_batch)");
validator = validator.replace("['H380','H381','H382','H383'].includes(researchSummary.latest_research_batch)", "['H380','H381','H382','H383','H384'].includes(researchSummary.latest_research_batch)");
validator = validator.replace("['H381','H382','H383'].includes(researchSummary.latest_research_batch)", "['H381','H382','H383','H384'].includes(researchSummary.latest_research_batch)");
need(validator !== validatorBefore && validator.includes("check('H384 dates the shared Summer Lips stage")
  && validator.includes("live?.event_date==='2008-08-24'"), 'H384 validation or predecessor compatibility was not updated.');

const report = `# H384 — 「わくわく宝島2008」Summer Lips Live日期精化

## 新增的官方同日記錄

[読売テレビ主播本野大輔的官方博客月誌](https://www.ytv.co.jp/blog/announcers/motono/2008/08/)列出2008年8月24日（星期日）的文章「わくわくしてます！」。作者稱當天是「わくわく宝島」第二日，並寫自己下午主持舞台，當日節目包括Summer Lips Live。該月誌另有8月23日的「わくわく宝島・開幕！」條目，因此8月24日第二日的時間關係可直接核對。單篇文章連結目前cache miss；本批直接讀取主辦電視台主播的官方月誌索引及完整條目文字。

H383的[家庭現場記錄](https://plaza.rakuten.co.jp/kotozusi/diary/200808250000/)沒有標明到訪／演出日期，但直接把演出者指為板野友美與河西智美，並稱當時聽了數首歌曲。官方同日記錄定位Summer Lips Live於8月24日，家庭觀眾記錄則命名該組合成員；兩個來源合併支持這兩位成員的同一項共享工作日期。該家庭文章的8月25日是發文日，不能單獨當作演出日。

現有group event與兩位成員既有題材已精化至2008-08-24，沒有新增第二個演出事件或重複topic。精確上台時間、完整曲目、完整出演者名單及其他時段的個別出席仍未知。玩家故事可從週日行程、通勤／跨縣交通、工作排班與同行家庭的時間限制分支，但不把官方主播或粉絲文章中的個人感受推成普遍觀眾經驗。

## 入庫與驗收

- 新增S1519／C1548；更新既有團體演出及兩筆成員候選的日期，新增兩筆date-specific public-work evidence；沒有新增成員候選、身份或人年列。
- 矩陣H384仍為research-only runtime gap；沒有修改runtime、存檔、replay或凍結v0.11內容。指定研究驗證器結果待記錄。
- 只保存來源中繼資料及有限事實轉述，不鏡像圖像、影音或完整文章。
`;

const timeline = read(paths.timeline);
const marker = '| 2008-08-08／18／23–31 |';
need(timeline.includes(marker) && timeline.includes('2008-wakuwaku-takarajima-and-summer-lips-h383.md'), 'H383 timeline entry missing before H384 refinement.');
const updatedTimelineRow = '| 2008-08-08／18／23–31 | 京橋経済新聞預告読売テレビ主辦「わくわく宝島2008」於大阪OBP舉行、免費入場；日立與合作方公告會場限定One-Seg試播。地方報道列10:30、日立列11:00。読売テレビ主播本野大輔的官方8月24日當日記錄確認Summer Lips Live在活動第二日，家庭觀眾記錄指名板野友美與河西智美並聽數曲 | [京橋経済新聞](https://kyobashi.keizai.biz/headline/300/)、[日立新聞稿](https://www.hitachi.co.jp/New/cnews/month/2008/08/0818.html)、[ytv主播官方博客](https://www.ytv.co.jp/blog/announcers/motono/2008/08/)、[大阪LOVER](https://ameblo.jp/roserose190731/entry-12500026184.html)、[こと寿司](https://plaza.rakuten.co.jp/kotozusi/diary/200808250000/) | Summer Lips舞台日期精化為8月24日；精確上台時間、曲目與完整出演者仍未知。兩位成員共用一項工作題材，新增兩筆日期證據但不增加topic、人年或身份。H383/H384均research-only runtime gap。詳見[H384研究稿](akb-2008-summer-lips-exact-stage-date-h384.md) |';
const timelineUpdated = timeline.replace(marker, updatedTimelineRow);

for (const file of [paths.sources, paths.claims, paths.events, paths.memberEvents, paths.coverage, paths.roster, paths.matrix, paths.summary, paths.validator]) {
  const data = file === paths.sources ? sources : file === paths.claims ? claims : file === paths.events ? events
    : file === paths.memberEvents ? memberEvents : file === paths.coverage ? coverage : file === paths.roster ? roster
      : file === paths.matrix ? matrix : file === paths.summary ? summary : null;
  write(file, data ? `${JSON.stringify(data, null, 2)}\n` : validator);
}
write(paths.report, report); write(paths.timeline, timelineUpdated);
console.log(JSON.stringify({ batch: 'H384', sources: sources.length, claims: claims.length, groupEvents: events.length,
  memberCandidates: memberEvents.length, dateEvidenceFacts: roster.counts.member_date_evidence_facts, matrix: matrix.counts,
  backedUpFiles: tracked.length }, null, 2));
