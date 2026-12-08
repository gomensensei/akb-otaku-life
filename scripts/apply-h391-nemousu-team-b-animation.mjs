import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const files = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`,
  members: `${base}member-events.json`, summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', coverage: coveragePath,
  validator: 'scripts/validate-r15-research.mjs',
};
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const backupDir = resolve(root, 'output/r15/backups/H391-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const from = resolve(root, file), to = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(from), `Required H391 input missing: ${file}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sources = JSON.parse(read(files.sources));
const claims = JSON.parse(read(files.claims));
const events = JSON.parse(read(files.events));
const memberEvents = JSON.parse(read(files.members));
const summary = JSON.parse(read(files.summary));
const matrix = JSON.parse(read(files.matrix));
const coverage = JSON.parse(read(files.coverage));
let validator = read(files.validator);
need(summary.latest_research_batch === 'H390' && sources.length === 1530 && claims.length === 1563
  && events.length === 1151 && memberEvents.length === 4164
  && matrix.counts.rows === 378 && matrix.counts.checks === 377 && matrix.counts.gap === 360
  && coverage.counts.source_member_event_candidate_rows === 4164
  && coverage.counts.known_verified_member_year_records === 1011,
  'Expected the validated H390 baseline before H391.');
need(!matrix.rows.some((row) => row.id === 'H391'), 'H391 matrix row already exists.');
const sourceIds = ['AKB15-S1533', 'AKB15-S1534'];
const claimIds = ['AKB15-C1564', 'AKB15-C1565'];
const eventId = 'akb-2009-nemousu-s2-team-b-animation-project';
const topic = 'akb_2009_nemousu_s2_team_b_animation_project';
const sourceUrls = [
  'https://prtimes.jp/a/?c=1542&f=70b908b3ec96ef65fbe3bb40b10a7b6d.pdf&r=4',
  'https://www.fami-geki.com/nemousu/season/index.html?nemousu_season_id=3',
];
need(!sources.some((row) => sourceIds.includes(row.id) || sourceUrls.includes(row.url))
  && !claims.some((row) => claimIds.includes(row.id))
  && !events.some((row) => row.id === eventId)
  && !memberEvents.some((row) => row.topic_group === topic),
  'An H391 source, claim, event, or topic is already present; inspect before reusing.');

sources.push({
  id: sourceIds[0], title: '株式会社ファミリー劇場：『ネ申テレビ シーズン2』Vol.4・5「Bメンよ、アニメを描け！」放送予告',
  url: sourceUrls[0], published_at: '2009-07-28',
  publication_date_status: 'Dated 2009-07-28 in the issuing broadcaster’s contemporaneous press release distributed via PR TIMES.',
  retrieved_at: '2026-11-16',
  source_level: 'A_contemporaneous_broadcaster_press_release_directly_opened',
  observed_via: 'Directly opened Family Gekijo press release. It schedules Vol.4 for 2009-07-31 and Vol.5 for 2009-08-07, both 23:00–23:30, names eight Team B members and describes the planned animation project. This is an advance notice, not an as-aired log or evidence of any household receiving or watching the channel.',
  content_sensitivity: 'public_group_programme_schedule_and_work_metadata',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[0]],
  retrieval_status: 'directly_opened_contemporaneous_broadcaster_release',
});
sources.push({
  id: sourceIds[1], title: 'ファミリー劇場官方《AKB48 ネ申テレビ》Season 2節目回顧頁：Vol.4–5「Bメンよ、アニメを描け！」',
  url: sourceUrls[1], published_at: null,
  publication_date_status: 'The current official episode archive does not expose its original publication or update date. Retrieved 2026-11-16; treated as a retrospective catalogue, not as a 2009 player-facing source.',
  retrieved_at: '2026-11-16',
  source_level: 'A_official_broadcaster_retrospective_episode_archive_directly_opened',
  observed_via: 'Directly opened current Family Gekijo episode archive for Season 2 Vol.4–5. It names the eight Team B participants, describes role-group assignments for drawing, backgrounds and sound effects, and says the completed short animation was previewed at a Team B performance on an unspecified date. The catalogue is not a dated as-run broadcast log and does not establish audience access or viewing.',
  content_sensitivity: 'public_group_programme_and_member_work_metadata',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[1]],
  retrieval_status: 'directly_opened_current_official_episode_archive',
});

claims.push({
  id: claimIds[0],
  claim: '株式会社ファミリー劇場於2009-07-28的同期發布公告，將《AKB48 ネ申テレビ シーズン2》Vol.4「Bメンよ、アニメを描け！」前編排於7月31日23:00–23:30、Vol.5後編排於8月7日23:00–23:30；公告列出浦野一美、多田愛佳、柏木由紀、片山陽加、指原莉乃、仲川遥香、仲谷明香及渡辺麻友八名Team B參與者。這是預定播出與名單，不證明兩集按時播出或任何觀眾能收看。',
  source_ids: [sourceIds[0]], event_date: '2009', known_since: '2009-07-28',
  date_precision: 'Year-only event scope. The release date is 2009-07-28; it schedules Vol.4 for 2009-07-31 and Vol.5 for 2009-08-07. Those are planned transmission slots, not proof of as-aired completion.',
  verification_status: 'direct_contemporaneous_broadcaster_advance_schedule_and_named_cast;_transmission_and_viewing_unknown',
  valid_from: null, valid_to: null, claim_type: 'NEMOUSU_S2_TEAM_B_ANIMATION_EPISODE_BROADCAST_SCHEDULE',
  module: 'AKB48_TELEVISION_AND_MEMBER_SHARED_PUBLIC_WORK', sensitivity: 'normal',
  content_sensitivity: 'public_media_schedule_and_named_group_cast',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'The release gives the schedule and eight named participants for the two-part project. It does not document whether the episodes aired as announced, CS reception in any prefecture, free or replay access, or a player viewing.',
  content_review_status: 'A research-only story may condition notice and viewing on actual household/channel access, time and interest. Keep the scheduled slots separate from completed work and let the player miss, defer, catch up only if a source-supported route exists, or ignore it.',
});
claims.push({
  id: claimIds[1],
  claim: 'ファミリー劇場現行官方回顧頁記載《ネ申テレビ シーズン2》Vol.4–5的Team B動畫企劃由八名具名成員共同製作短篇動畫；頁面分列作畫、背景與音效工作組，並表示成品曾於某場Team B公演試映。該回顧未提供製作日、試映日或各成員逐項完成工作的證據，亦不是2009年播出完成紀錄。',
  source_ids: [sourceIds[1]], event_date: '2009', known_since: null,
  date_precision: 'Year-only Season 2 project context corroborated by the contemporaneous 2009 schedule notice. The current archive supplies no production or preview calendar date and has no disclosed original publication date.',
  verification_status: 'current_official_episode_archive_retrospective_of_completed_group_project;_exact_dates_and_as_aired_status_unknown',
  valid_from: null, valid_to: null, claim_type: 'NEMOUSU_S2_TEAM_B_ANIMATION_PROJECT_RETROSPECTIVE',
  module: 'AKB48_TELEVISION_AND_MEMBER_SHARED_PUBLIC_WORK', sensitivity: 'normal',
  content_sensitivity: 'public_group_creative_work_metadata',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'The official page identifies eight participants and three role groups but not a dated production or preview roster. Record one shared project topic, not separate personal highlights or exact-date stage presence.',
  content_review_status: 'The project can be encountered as a later programme/archive memory. A player may have supported 「初日」, heard about the animation from another fan, find the retrospective later, or never see it; those are fictional access possibilities, not sourced viewer cases.',
});

const names = ['浦野一美', '多田愛佳', '柏木由紀', '片山陽加', '指原莉乃', '仲川遥香', '仲谷明香', '渡辺麻友'];
const roles = new Map([
  ['浦野一美', '現行官方節目回顧頁將其列入作畫組；此為分工名單，不能推成個別完成成果。'],
  ['仲川遥香', '現行官方節目回顧頁將其列入作畫組；此為分工名單，不能推成個別完成成果。'],
  ['仲谷明香', '現行官方節目回顧頁將其列入作畫組，後段亦列其為配音練習／收音者之一；不推成每項工作均完成。'],
  ['渡辺麻友', '現行官方節目回顧頁將其列入作畫組；此為分工名單，不能推成個別完成成果。'],
  ['指原莉乃', '現行官方節目回顧頁將其列入背景組；此為分工名單，不能推成個別完成成果。'],
  ['多田愛佳', '現行官方節目回顧頁將其列入背景組；此為分工名單，不能推成個別完成成果。'],
  ['片山陽加', '現行官方節目回顧頁將其列入音效組；此為分工名單，不能推成個別完成成果。'],
  ['柏木由紀', '現行官方節目回顧頁將其列入音效組，後段亦列其為配音練習／收音者之一；不推成每項工作均完成。'],
]);
const memberRows = [];
for (const name of names) {
  const person = coverage.members.find((row) => row.name_ja === name);
  need(person, `No shared chronology identity row for ${name}.`);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2009);
  need(year && person.membership_years_verified.includes(2009), `No already sourced 2009 member-year for ${name}.`);
  const cohort = person.cohort_labels.find((label) => /^\d+期$/.test(label));
  const generation = Number(cohort?.match(/^\d+/)?.[0]);
  need(Number.isInteger(generation) && generation <= 7, `Unexpected cohort path for ${name}: ${cohort}`);
  const memberIdSuffix = person.id.replace(/^akb-person:/, '').replace(/^akb-candidate:/, 'candidate-');
  const memberEventId = `akb15-member-h391-nemousu-b-animation-${memberIdSuffix}-2009`;
  need(!memberEvents.some((row) => row.id === memberEventId || (row.member_id === person.id && row.topic_group === topic)),
    `Duplicate member topic for ${name}.`);
  const priority = year.assigned_priority_groups.includes('historical_kami8');
  const memberRow = {
    id: memberEventId, generation, cohort, member_id: person.id, member_name_ja: name,
    event_date: '2009', announcement_date: '2009-07-28', known_since: '2009-07-28',
    kind: 'shared_team_b_nemousu_s2_original_animation_project', topic_group: topic,
    related_event_id: eventId, related_event_ids: [eventId, 'akb-2009-nemousu-season2-media-route'],
    source_ids: sourceIds, claim_ids: claimIds,
    verification_status: 'One shared 2009 Team B animation-project topic. A contemporaneous broadcaster release supplies the scheduled two-part programme and eight named participants; the current official episode archive supplies the later project synopsis and role-group list. Exact creation/preview dates, as-aired status, individual completion and viewer access remain unknown.',
    content_sensitivity: 'public_group_creative_work_metadata; no private motive or member-to-player relationship inferred',
    member_year_counted: true,
    research_target_tier: priority ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    participation_role: roles.get(name),
    playability: 'research_only; a player with accessible CS service and matching time may notice the announced slots, hear about the project later, or never watch it. No regional reception, viewing, vote or spending is assumed.',
    date_precision: 'Year-only (2009 project). Announcement dated 2009-07-28; production and Team B preview dates unknown; scheduled TV slots are not proof of actual transmission.',
    scope_note: 'Count one shared Team B creative-work topic for this source-named member in 2009. Do not split the project into multiple solo achievements, infer individual completion from assigned role, assert exact-date stage presence, or treat the archive as evidence of a player viewing.',
  };
  memberRows.push(memberRow);

  year.counted_topic_ids.push(topic);
  year.counted_topic_ids = [...new Set(year.counted_topic_ids)].sort();
  year.counted_topic_count = year.counted_topic_ids.length;
  person.event_count_by_verified_year['2009'] = year.counted_topic_count;
  person.member_event_candidates.push({
    id: memberEventId, event_date: '2009', event_year: 2009,
    kind: memberRow.kind, topic_group: topic, source_ids: sourceIds,
    verification_status: memberRow.verification_status,
    counted_toward_member_year_target: true,
  });
  const cohortPath = coverage.cohorts.find((row) => row.cohort_label === cohort && row.generation === generation);
  need(cohortPath, `Missing canonical cohort matrix row ${cohort}.`);
  cohortPath.member_event_candidate_ids.push(memberEventId);
  cohortPath.member_event_candidate_record_count = cohortPath.member_event_candidate_ids.length;
}

const event = {
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2009', event_end_date: null, known_since: '2009-07-28',
  kind: 'nemousu_s2_team_b_animation_project_and_two_part_broadcast_schedule',
  source_ids: sourceIds, claim_ids: claimIds,
  verification_status: 'One contemporary Family Gekijo press release scheduled Vol.4 for 2009-07-31 and Vol.5 for 2009-08-07 and named eight Team B members. The current official episode archive describes the completed short-animation project and its preview at an undated Team B performance. No as-aired log or player-viewing evidence was retrieved.',
  actual_attendance: 'The current archive describes a completed animation and an unspecified Team B performance preview. It supplies no production or preview date. The contemporary 2009 release only announces two planned broadcast slots; whether both aired as scheduled and who watched remain unknown.',
  playability: 'research_only; a player may follow a scheduled CS programme if the household actually has service and the time works, hear about the team project through a friend, encounter the official archive later if accessible, or miss/ignore the item. No nationwide reception, free viewing, subscription cost or replay is assumed.',
  scope_note: 'One shared Team B project with eight source-named participants. The retrospective assigns role groups but does not establish completion of each individual task. The dated notice is a schedule, not an as-run record. Keep 「初日」 fan voting as the programme’s retrospective context, not proof the player voted or that every fan shared the same feeling.',
  scheduled_broadcasts: [
    { episode: 'Vol.4 前編', date: '2009-07-31', time: '23:00–23:30', status: 'announced_schedule', source_id: sourceIds[0] },
    { episode: 'Vol.5 後編', date: '2009-08-07', time: '23:00–23:30', status: 'announced_schedule', source_id: sourceIds[0] },
  ],
  related_event_ids: ['akb-2009-nemousu-season2-media-route'],
};
events.push(event);
memberEvents.push(...memberRows);
coverage.counts.source_member_event_candidate_rows = memberEvents.length;

const row = {
  id: 'H391', subject: '《AKB48 ネ申テレビ シーズン2》Team B八人共同製作短篇動畫',
  year_range: '2009; July 28 schedule notice, Vol.4/5 planned July 31 and August 7; production/showcase day unknown',
  claim_ids: claimIds, claim_source: `${base}claims.json`,
  research_status: 'A contemporaneous broadcaster release schedules the two episode slots and names eight Team B participants. The current official episode archive retrospectively describes the completed short-animation project, the group role assignments and an undated Team B performance preview. Exact production/preview dates, actual transmissions, local CS reach and player viewing remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep this as one shared eight-member Team B project, with one topic per named member for 2009 and role-group annotations attributed to the current official retrospective. Do not assert exact-date presence, every assigned task completed, actual broadcast completion, regional reception, any player voting/viewing, or universal fan reaction. Allow schedule-following, later discovery, missed access and no interest. Research-only; no runtime, save/replay or frozen-v0.11 changes.',
  evidence: [
    ...sourceIds.map((id) => `${base}sources.json#${id}`),
    ...claimIds.map((id) => `${base}claims.json#${id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    ...memberRows.map((x) => `${base}member-events.json#${x.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H391 adds two sources, two claims, one shared group project, eight source-named member topic rows, and one matrix row. All eight already have a sourced 2009 member-year; it adds no person-year or exact-date-presence fact. Research-only.',
};
matrix.rows.push(row);
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources += 2; summary.claims += 2; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows += 1; summary.history_matrix_checks += 1; summary.history_matrix_gaps += 1;
summary.current_history_matrix = { rows: matrix.counts.rows, checks: matrix.counts.checks,
  fully_verified_contracts: matrix.counts.fully_verified_contracts,
  partial_mechanism: matrix.counts.partial_mechanism, gap: matrix.counts.gap,
  reference_study_only: matrix.counts.reference_study_only };
summary.latest_research_batch = 'H391';
summary.latest_batch = 'H391 adds a contemporaneous 2009 Family Gekijo schedule for two Team B animation-programme episodes and a current official retrospective describing the shared short-animation project. Eight source-named members receive one shared 2009 topic each; exact production/preview dates and as-aired/viewer access remain unknown.';
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 2; summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 8; summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_date_evidence_rows_added = 0; summary.latest_batch_identities_added = 0;
summary.h391_sources_added = 2; summary.h391_claims_added = 2; summary.h391_group_events_added = 1;
summary.h391_member_event_candidates_added = 8; summary.h391_member_years_added = 0;
summary.h391_date_presence_facts_added = 0; summary.h391_date_evidence_facts_added = 0;
summary.h391_runtime_changed = false; summary.h391_matrix_rows_added = 1;
summary.latest_batch_counts = { sources: 2, claims: 2, group_events_added: 1,
  group_events_updated: 0, member_event_candidates_added: 8, member_years_added: 0,
  identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };

const checkText = `\ncheck('H391 keeps the Team B animation as one year-only shared project and separates its announced television slots from actual access',()=>{\n  const ids=['AKB15-S1533','AKB15-S1534'], claimsH=['AKB15-C1564','AKB15-C1565'];\n  const names=['浦野一美','多田愛佳','柏木由紀','片山陽加','指原莉乃','仲川遥香','仲谷明香','渡辺麻友'];\n  const topic='${topic}', event=groupEvents.find(x=>x.id==='${eventId}'), row=historyMatrix.rows.find(x=>x.id==='H391');\n  const members=memberEvents.filter(x=>x.topic_group===topic), yearRows=names.map(name=>{const identity=coverage.members.find(m=>m.name_ja===name);return identity&&coverage.member_years.find(y=>y.member_id===identity.id&&y.year===2009);});\n  requireValue(ids.every(id=>sources.some(x=>x.id===id))&&claimsH.every(id=>claims.some(x=>x.id===id)),'H391 must retain both the contemporary release and current official retrospective');\n  requireValue(sources.find(x=>x.id===ids[0])?.published_at==='2009-07-28'&&claims.find(x=>x.id===claimsH[0])?.claim.includes('2009-07-31')&&claims.find(x=>x.id===claimsH[0])?.claim.includes('2009-08-07'),'H391 must preserve both dated broadcast slots as an advance schedule');\n  requireValue(event?.event_date==='2009'&&event?.scheduled_broadcasts.length===2&&event?.actual_attendance.includes('whether both aired as scheduled')&&event?.related_event_ids.includes('akb-2009-nemousu-season2-media-route'),'H391 must keep a year-only project and scheduled slots separate from actual transmission');\n  requireValue(members.length===8&&members.map(x=>x.member_name_ja).sort().join('|')===names.slice().sort().join('|')&&members.every(x=>x.member_year_counted===true&&x.event_date==='2009'&&x.topic_group===topic&&x.source_ids.includes(ids[0])&&x.source_ids.includes(ids[1])&&x.date_precision.includes('Year-only')),'H391 must add exactly one source-supported year-only shared topic for each of the eight named Team B members');\n  requireValue(yearRows.every(y=>y&&y.counted_topic_ids.includes(topic)&&y.counted_topic_count===y.counted_topic_ids.length)&&yearRows.length===8,'H391 must update the existing eight 2009 member-year topic indexes without creating new years');\n  requireValue(!memberRosterRegister.date_evidence.some(x=>x.source_ids.some(id=>ids.includes(id)))&&coverage.counts.known_verified_member_year_records===1011&&memberRosterRegister.counts.member_date_evidence_facts===2706,'H391 must not create exact-date presence facts or alter known year/date totals');\n  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===379&&historyMatrix.counts.checks===378&&historyMatrix.counts.gap===361&&sources.length===1532&&claims.length===1565&&groupEvents.length===1152&&memberEvents.length===4172&&researchSummary.latest_research_batch==='H391'&&researchSummary.latest_batch_runtime_changed===false,'H391 totals must reconcile while remaining research-only');\n});\n`;
need(!validator.includes("check('H391 keeps the Team B animation"), 'H391 validator check already exists.');
const anchor = "check('H390 preserves the RIVER Hiroshima same-day roster update";
need(validator.includes(anchor), 'Cannot locate the H390 validator anchor.');
validator = validator.replace(anchor, `${checkText}${anchor}`);

write(files.sources, `${JSON.stringify(sources, null, 2)}\n`);
write(files.claims, `${JSON.stringify(claims, null, 2)}\n`);
write(files.events, `${JSON.stringify(events, null, 2)}\n`);
write(files.members, `${JSON.stringify(memberEvents, null, 2)}\n`);
write(files.summary, `${JSON.stringify(summary, null, 2)}\n`);
write(files.matrix, `${JSON.stringify(matrix, null, 2)}\n`);
write(files.coverage, `${JSON.stringify(coverage, null, 2)}\n`);
write(files.validator, validator);
console.log(JSON.stringify({ batch: 'H391', sources: sources.length, claims: claims.length,
  groupEvents: events.length, memberCandidates: memberEvents.length, memberRowsAdded: memberRows.length,
  memberYearsAdded: 0, datePresenceFactsAdded: 0, matrix: matrix.counts, runtimeChanged: false,
}, null, 2));
