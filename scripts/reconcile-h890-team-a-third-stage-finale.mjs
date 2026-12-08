import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const ch = 'data/research/2026-10-25-member-chronology';
const ms = 'data/research/2026-10-25-akb-milestones';
const batch = 'H890';
const eventId = 'akb-2007-team-a-a3-finale-and-orii-graduation';
const topicId = 'akb_2007_team_a_a3_finale_farewell';
const writeMode = process.argv.includes('--write');
const sourceIds = ['AKB15-S2406', 'AKB15-S2407', 'AKB15-S2408'];
const claimIds = ['AKB15-C2404', 'AKB15-C2405', 'AKB15-C2406'];
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const write = (f, data) => {
  const target = path.join(root, f);
  const temp = `${target}.h890-tmp`;
  fs.writeFileSync(temp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(temp, target);
};
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex');

const sourceFile = `${ms}/sources.json`;
const claimFile = `${ms}/claims.json`;
const eventFile = `${ms}/events.json`;
const memberEventFile = `${ms}/member-events.json`;
const coverageFile = `${ch}/member-year-coverage.json`;
const crosswalkFile = `${ch}/member-year-owner-topic-crosswalk-h890.json`;
const analyzerFile = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const matrixFile = 'config/qa/history-interaction-matrix.json';
const budgetFile = 'config/qa/content-budget-matrix.json';
const backupFiles = [sourceFile, claimFile, eventFile, memberEventFile, coverageFile, analyzerFile,
  matrixFile, budgetFile, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];

const sources = read(sourceFile);
const claims = read(claimFile);
const events = read(eventFile);
const memberEvents = read(memberEventFile);
const coverage = read(coverageFile);
const matrix = read(matrixFile);
const budget = read(budgetFile);
const sourceById = new Map(sources.map((x) => [x.id, x]));
const claimById = new Map(claims.map((x) => [x.id, x]));
const rowsByName = new Map(coverage.member_years.map((x) => [`${x.name_ja}@${x.year}`, x]));
const exists = fs.existsSync(path.join(root, crosswalkFile));
if (exists && !writeMode) {
  const saved = read(crosswalkFile);
  assert(saved.batch === batch && events.some((x) => x.id === eventId) && matrix.rows.some((x) => x.id === batch),
    'H890 partial state detected; inspect artifacts before continuing.');
  console.log(JSON.stringify({ batch, status: 'already_applied_read_only_verified', no_rewrite: true }));
  process.exit(0);
}
assert(writeMode, 'Refusing to mutate research ledgers without --write.');
assert(!exists && !events.some((x) => x.id === eventId) && !matrix.rows.some((x) => x.id === batch),
  'H890 has a prior or partial write; inspect existing artifacts and do not overwrite.');
assert(sourceIds.every((id) => !sourceById.has(id)) && claimIds.every((id) => !claimById.has(id)),
  'An H890 source or claim ID already exists.');
assert(!memberEvents.some((x) => x.topic_group === topicId), 'H890 topic already exists in member events.');
assert(matrix.counts.rows === 667 && matrix.counts.checks === 665 && matrix.counts.reference_study_only === 47,
  `History matrix baseline changed: ${JSON.stringify(matrix.counts)}`);
assert(sourceById.has('AKB15-S01'), 'The existing current official Chronicle source is missing.');

const baseline = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' })).baseline;
assert(baseline.rows === 1413 && baseline.rows_meeting_floor === 786 &&
  baseline.minimum_assignment_gap_slots === 1198 && baseline.preferred_assignment_gap_slots === 2559,
  `H889 coverage baseline changed: ${JSON.stringify(baseline)}`);

const deficit = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' })).priority_deficits_by_year['2007'].names;
const counts = new Map(deficit.map((s) => { const m = s.match(/^(.*):(\d+)\/(\d+)$/u); return m ? [m[1], [Number(m[2]), Number(m[3])]] : []; }));
const recordingCastEvent = events.find((x) => x.id === 'akb-2006-team-a-a3-recording-cast-archive');
assert(recordingCastEvent?.member_names_ja?.length === 20 && recordingCastEvent.member_ids?.length === 20,
  'The official A3 recording-cast event must retain its 20 aligned names and canonical IDs.');
const rosterNames = recordingCastEvent.member_names_ja;
assert(new Set(rosterNames).size === 20, 'The official recording roster must contain 20 unique names.');
const members = [...counts.entries()].flatMap(([name, [count, floor]]) => {
  if (!rosterNames.includes(name)) return [];
  const row = rowsByName.get(`${name}@2007`);
  assert(row && !row.counted_topic_ids?.includes(topicId), `Missing exact 2007 row or duplicate topic for ${name}.`);
  return [{ name, row, count, floor }];
});
assert(members.length === 1 && members[0].name === '大江朝美' && members[0].count === 4 && members[0].floor === 5,
  `Unexpected roster/underfloor intersection: ${members.map((x) => x.name).join(', ')}`);

const sourcesToAdd = [
  {
    id: 'AKB15-S2406', title: 'AKB48 Official Blog：折井あゆみ於Team A 3rd stage千秋樂畢業的公告',
    url: 'https://ameblo.jp/akihabara48/entry-10023789493.html', published_at: null,
    publication_date_status: 'The post says the announcement occurred during that day’s performance and the graduation would be on the 25th of the month; no absolute publication date/time is visible.',
    retrieved_at: '2026-11-30', source_level: 'A_official_blog_announcement_directly_opened',
    observed_via: 'Directly opened 2026-11-30. The official post says 折井あゆみ announced her departure during a performance, would graduate at the current month’s 25th finale, and that the remaining Team A 3rd Stage performances would continue. The absolute post timestamp is not visible.',
    content_sensitivity: 'public_group_event_and_departure_announcement; keep publication-date uncertainty', claims: ['AKB15-C2404'],
  },
  {
    id: 'AKB15-S2407', title: 'AKB48＠メモリスト：2007-01-25 Team A 3rd Stage千秋樂回顧條目',
    url: 'https://akb48.blog.fc2.com/blog-entry-4242.html', published_at: '2011-01-25T07:55:00+09:00',
    publication_date_status: 'Page header displays 2011-01-25 07:55; this is a later retrospective, not a contemporaneous 2007 report.',
    retrieved_at: '2026-11-30', source_level: 'C_later_fan_event_log_recap',
    observed_via: 'Directly opened. Its 2007-01-25 entry calls the show the 83rd performance and finale, describes the 20-person Team A setup’s final show, one graduation and three transfers, and names 戸島花 and 小嶋陽菜 in farewell remarks. It is not a complete as-run cast or original transcript; the visible page gives no source notes for the reconstructed details.',
    content_sensitivity: 'public_group_performance_recap; do not present as official transcript', claims: ['AKB15-C2405'],
  },
  {
    id: 'AKB15-S2408', title: '2007-01-25 個人日記：月底工作與臨時排期影響千秋樂觀演',
    url: 'https://uranokazumi.hatenadiary.jp/archive/2007/01', published_at: '2007-01-25',
    publication_date_status: 'The monthly archive labels the entry 2007-01-25; its individual posting time is not displayed.',
    retrieved_at: '2026-11-30', source_level: 'C_contemporaneous_individual_fan_diary_archive',
    observed_via: 'Directly opened the January 2007 archive. One author said month-end work and short notice prevented attending the finale; after 21:45 the author went behind the theater and described the crowd as too large. This is one personal account only, not a general rule, attendee count, admission outcome, or member lineup. The author identity is not carried into game copy.',
    content_sensitivity: 'public_personal_diary; anonymize, paraphrase only, and do not generalize', claims: ['AKB15-C2406'],
  },
];
const claimsToAdd = [
  {
    id: 'AKB15-C2404',
    claim: 'AKB48官方Chronicle將2007-01-25列為Team A 3rd Stage「誰かのために」千秋樂，並記錄折井あゆみ當日從AKB48畢業；官方Blog亦公告她會在「本月25日」千秋樂離隊，但公告絕對發布日期不明。官方回顧核實事件日期，玩家於當年何時得知預告保留unknown。',
    source_ids: ['AKB15-S01', 'AKB15-S2406'], event_date: '2007-01-25', known_since: null,
    date_precision: 'The current official Chronicle dates the completed finale and departure; the official announcement page does not expose its absolute publication date.',
    verification_status: 'official_retrospective_and_official_announcement; notice_timestamp_unknown',
    claim_type: 'AKB48_2007_TEAM_A_A3_FINALE_AND_ORII_DEPARTURE', module: 'PUBLIC_STAGE_EVENT_AND_DEPARTURE',
    sensitivity: 'public_group_stage_and_member_departure', rights_status: 'metadata_and_factual_paraphrase_only',
    content_review_status: 'Do not imply fictional attendance or a precise pre-event trigger date.',
  },
  {
    id: 'AKB15-C2405',
    claim: 'AKB48＠メモリスト於2011-01-25發表的事後回顧，將Team A 3rd Stage「誰かのために」2007-01-25場次記為第83回及千秋樂，並描述為20人體制最後公演；回顧點名戸島花與小嶋陽菜在折井あゆみ送別環節發言，並記述折井於終曲「桜の花びらたち」居中演出。這是後來的粉絲紀錄，不是官方逐場完整出演表或原始文字稿。',
    source_ids: ['AKB15-S2407'], event_date: '2007-01-25', known_since: '2011-01-25T07:55:00+09:00',
    date_precision: 'Page date is 2011-01-25; event date is independently confirmed by the official Chronicle.',
    verification_status: 'later_fan_recap_directly_opened; named_speaker_details_attributed_to_recap; full_cast_unknown',
    claim_type: 'AKB48_2007_A3_FINALE_LATER_EVENT_RECAP', module: 'SHARED_STAGE_TOPIC_AND_NAMED_PUBLIC_REMARKS',
    sensitivity: 'public_performance_recap', rights_status: 'paraphrase_only; no quote copied to game',
    content_review_status: 'Count one finale family only; source basis for the recap is not stated.',
  },
  {
    id: 'AKB15-C2406',
    claim: '一篇標記為2007-01-25的個人飯圈日記記述：作者因月底工作及臨時排定的千秋樂無法入場，21:45後到劇場後方時稱人太多。這是單一作者的個人經歷，不代表一般工時、入場制度、現場人數或粉絲共識；作者身份不轉寫成遊戲角色。',
    source_ids: ['AKB15-S2408'], event_date: '2007-01-25', known_since: '2007-01-25',
    date_precision: 'The archive labels the entry 2007-01-25; exact posting time and wider audience reach are unknown.',
    verification_status: 'single_contemporaneous_personal_account_directly_opened; no_population_inference',
    claim_type: 'ANONYMIZED_FAN_SCHEDULE_STORY_SEED', module: 'FICTIONAL_PLAYER_SCHEDULE_CONSTRAINT_INSPIRATION',
    sensitivity: 'public personal account; anonymize and avoid author-identifying details',
    rights_status: 'paraphrase_only; do not reproduce diary prose',
    content_review_status: 'Research inspiration only; no runtime route or fictional attendance is implemented.',
  },
];

const event = {
  id: eventId, generation: 1, member_ids: [], member_names_ja: [], named_member_subjects: ['折井あゆみ'],
  event_date: '2007-01-25', known_since: null, kind: 'team_a_third_stage_finale_and_member_departure',
  title: '2007年 Team A 3rd Stage「誰かのために」千秋樂與折井あゆみ畢業', venue: 'AKB48劇場, 秋葉原, 東京',
  source_ids: ['AKB15-S01', 'AKB15-S534', ...sourceIds], claim_ids: ['AKB15-C2377', ...claimIds],
  verification_status: 'Official Chronicle verifies date and departure; a later fan recap names two farewell speakers; no full as-run cast; the personal diary is one person’s account only.',
  actual_attendance: 'The official Chronicle verifies the finale and departure. A later fan recap names 戸島花 and 小嶋陽菜 in farewell remarks. This is a partial named account only; no complete as-run lineup or player attendance is established.',
  event_access: 'The official announcement page gives the planned date but no visible publication timestamp, ticket rules, capacity, or admission outcome. One fan diary reports being unable to attend because of month-end work and short notice; this is not a general rule.',
  actual_roster: { official_recording_member_names: rosterNames, recording_cast_is_not_as_run_lineup: true, named_public_speakers_in_later_recap: ['戸島花', '小嶋陽菜'], named_departure_subject: '折井あゆみ', full_as_run_cast_available: false },
  group_relation: 'One Team A 3rd Stage finale/farewell topic. The official recording roster and later recap’s 20-person Team A description support a labelled shared-group roster crosswalk, not a nightly performer list.',
  playability: 'research_only_not_runtime_verified', related_event_ids: ['akb-2006-team-a-a3-recording-cast-archive'],
  scope_note: 'The later fan recap is not an official transcript. The recording roster is crosswalked only as a shared Team A group roster against the recap’s 20-person final-team description; it does not prove individual as-run performance. The 2007 diary is an anonymized single-person account and cannot establish population behavior. Official notice timestamp is unknown, so a contemporaneous trigger date remains unknown. No runtime moment, ticket success, player attendance, or member-to-player relationship is asserted.',
};

assert(!events.some((x) => x.id === eventId), 'H890 event already exists.');
const memberLinks = members.map(({ name, row }) => ({
  id: `akb15-member-2007-a3-finale-${row.member_id.slice('akb-person:'.length)}`,
  generation: row.generation ?? null, cohort: row.cohort_label, member_id: row.member_id, member_name_ja: name,
  event_date: '2007-01-25', known_since: '2013-01-01',
  kind: 'shared_team_finale_topic_via_official_recording_roster_crosswalk_not_as_run_credit', topic_group: topicId, related_event_id: eventId,
  source_ids: ['AKB15-S534', 'AKB15-S01', 'AKB15-S2407'], claim_ids: ['AKB15-C2377', 'AKB15-C2404', 'AKB15-C2405'],
  verification_status: 'Official page lists this person as a stage recording member and a later recap describes the 20-person Team A finale; this is a shared group roster crosswalk, not proof of individual as-run performance.',
  content_sensitivity: 'public_group_performance_and_farewell; no fictional private dialogue or member-to-player relationship',
  member_year_counted: true,
  research_target_tier: row.assigned_priority_groups?.includes('historical_kami8') ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
  playability: 'research_only; H890 adds no runtime moment or interaction',
  date_precision: 'The official recording archive became available on 2013-01-01 and lists a stage period ending 2007-01-25; the current Chronicle confirms the finale date. Individual night participation remains unknown.',
  scope_note: 'Counts one shared Team A finale topic through an official recording-roster/later team-size crosswalk. It does not assert individual as-run performance, a complete nightly cast, continuous membership, or fan relationship.',
}));
memberEvents.push(...memberLinks);
const ownerCredits = members.map(({ name, row, count: currentCount, floor }) => {
  return {
    member_id: row.member_id, member_year_id: `${row.member_id}@2007`, year: 2007, name_ja: name,
    cohort_label: row.cohort_label, existing_topic_count: currentCount, target_floor: floor,
    after_topic_count: currentCount + 1, topic_id: topicId, event_family_id: eventId,
    source_ids: ['AKB15-S534', 'AKB15-S01', 'AKB15-S2407'], claim_ids: ['AKB15-C2377', 'AKB15-C2404', 'AKB15-C2405'],
    credit_basis: 'one shared Team A finale topic through official recording-roster/later team-size crosswalk; not individual as-run proof',
  };
});
const crossings = ownerCredits.filter((x) => x.existing_topic_count < x.target_floor && x.after_topic_count >= x.target_floor).length;
assert(crossings === 1, `Unexpected H890 floor crossings: ${crossings}`);

const crosswalk = {
  schema: 1, batch, created_at: '2026-11-30', status: 'research_only_source_bounded_shared_topic_crosswalk; no runtime verification',
  event_id: eventId, topic_id: topicId, event_family_count_added: 1, new_member_year_rows_added: 0,
  sources_added: sourceIds.length, claims_added: claimIds.length,
  source_roster_scope: {
    official_recording_roster_event_id: recordingCastEvent.id,
    recording_roster_names: rosterNames,
    later_recap_named_speakers: ['戸島花', '小嶋陽菜'],
    departure_subject: '折井あゆみ',
    crosswalk_note: 'Official recording roster plus later recap of the 20-person Team A finale supports a labelled group-roster crosswalk only; it is not a named as-run cast.',
  },
  roster_crosswalk: rosterNames.map((name, index) => {
    const row = rowsByName.get(`${name}@2007`);
    const gap = counts.get(name);
    return {
      member_name_ja: name, source_stage_member_id: recordingCastEvent.member_ids[index],
      identity_status: recordingCastEvent.member_ids[index]?.startsWith('akb-person:') ? 'canonical_person_id' : 'candidate_identity_unresolved',
      member_year_record_exists: Boolean(row), underfloor_in_h865: Boolean(gap),
      owner_credit_added: members.some((member) => member.name === name),
      owner_credit_reason: members.some((member) => member.name === name)
        ? 'Canonical 2007 row is underfloor; one shared group-roster crosswalk link is added without claiming as-run performance.'
        : gap ? 'Underfloor name has no exact canonical 2007 row; do not create a person-year or identity merge.'
          : 'No H865 underfloor need for this name in 2007; do not add a redundant owner credit.',
    };
  }),
  selection_rule: 'Intersect the existing official 20-name A3 recording roster with current canonical 2007 H865 underfloor rows. The later recap confirms a 20-person Team A final-stage setup, not individual attendance or performance.',
  owner_credits: ownerCredits,
  baseline: { ...baseline, year_2007_priority_rows_below_floor: 27, year_2007_priority_gap_slots: 80 },
  expected_after: {
    rows: baseline.rows, rows_meeting_floor: baseline.rows_meeting_floor + crossings,
    rows_below_floor: baseline.rows_below_floor - crossings,
    minimum_assignment_gap_slots: baseline.minimum_assignment_gap_slots - crossings,
    preferred_assignment_gap_slots: baseline.preferred_assignment_gap_slots - crossings,
    known_row_meeting_rate_percent: Number((((baseline.rows_meeting_floor + crossings) / baseline.rows) * 100).toFixed(1)),
    owner_topic_links_added: ownerCredits.length, floor_crossings: crossings,
    year_2007_priority_rows_below_floor: 26, year_2007_priority_gap_slots: 79,
  },
  caveats: [
    'Official Chronicle verifies the date and departure but does not provide a full as-run cast.',
    'The two speaker names come from a 2011 fan recap without visible source notes; do not present it as official transcript.',
    'The official announcement timestamp, ticket rules and capacity remain unknown.',
    'The fan diary is one person’s account; it does not establish general work, travel or attendance conditions.',
    'No playable moment, player choice, save/replay behavior or runtime verification is added.',
  ],
};

const matrixRow = {
  id: batch, subject: '2007 Team A 3rd Stage千秋樂與折井あゆみ畢業；大江朝美共享題材補聯', year_range: '2007-01-25',
  source_ids: ['AKB15-S01', 'AKB15-S534', ...sourceIds], claim_ids: ['AKB15-C2377', ...claimIds],
  runtime_status: 'reference_study_only', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  research_status: 'Official Chronicle verifies the finale and departure; the official recording page lists 20 stage credits and a later recap describes the 20-person Team A finale. One underfloor canonical 2007 member-year intersects the roster; her shared group topic is credited through a labelled crosswalk, not an individual as-run claim. A separate fan diary is one anonymized schedule-bound account.',
  acceptance_contract: 'Keep official facts, recording credits, later fan recollection and the single diary distinct. Credit only underfloor canonical 2007 rows in the 20-name source roster as shared group topics; do not infer every member performed that night. Preserve unknown pre-finale awareness. No runtime content is added or verified.',
  evidence: [`${ms}/events.json#${eventId}`, `${ch}/member-year-owner-topic-crosswalk-h890.json`, 'scripts/analyze-h865-early-cohort-opportunities.mjs'],
  owner_assignments_added: ownerCredits.length, owner_floor_crossings: crossings, event_families_added: 1,
};
matrix.rows.unshift(matrixRow);
matrix.date = '2026-11-30';
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.reference_study_only += 1;

const h865ImportText = fs.readFileSync(path.join(root, analyzerFile), 'utf8');
assert(h865ImportText.includes("const h889Path = chronology + '/member-year-owner-topic-crosswalk-h889.json';") &&
  !h865ImportText.includes("const h890Path = chronology + '/member-year-owner-topic-crosswalk-h890.json';"), 'H865 import point changed; inspect before writing.');
let analyzerText = h865ImportText.replace(
  "const h889Path = chronology + '/member-year-owner-topic-crosswalk-h889.json';\nconst h889 = fs.existsSync(path.join(root, h889Path)) ? read(h889Path) : null;",
  "const h889Path = chronology + '/member-year-owner-topic-crosswalk-h889.json';\nconst h889 = fs.existsSync(path.join(root, h889Path)) ? read(h889Path) : null;\nconst h890Path = chronology + '/member-year-owner-topic-crosswalk-h890.json';\nconst h890 = fs.existsSync(path.join(root, h890Path)) ? read(h890Path) : null;",
);
assert(analyzerText !== h865ImportText, 'H865 crosswalk declaration was not patched.');
analyzerText = analyzerText.replace(
  '[h862, h863, h864, h865, h866, h867, h868, h869, h870, h872, h873, h875, h876, h878, h879, h881, h882, h883, h884, h886, h887, h888, h889].filter(Boolean)',
  '[h862, h863, h864, h865, h866, h867, h868, h869, h870, h872, h873, h875, h876, h878, h879, h881, h882, h883, h884, h886, h887, h888, h889, h890].filter(Boolean)',
);
assert(analyzerText !== h865ImportText, 'H865 aggregation array was not patched.');

const prewrite = path.join(root, 'output/h890/prewrite-2026-11-30');
fs.mkdirSync(prewrite, { recursive: true });
for (const file of backupFiles) {
  const destination = path.join(prewrite, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join(root, file), destination);
}
write('output/h890/prewrite-2026-11-30/manifest.json', {
  batch, created_at: '2026-11-30', files: backupFiles.map((file) => ({ path: file, bytes: fs.statSync(path.join(prewrite, file)).size, sha256: sha(file) })),
});

sources.push(...sourcesToAdd);
claims.push(...claimsToAdd);
sourceById.get('AKB15-S01').claims = [...new Set([...(sourceById.get('AKB15-S01').claims || []), 'AKB15-C2404'])];
sourceById.get('AKB15-S01').observed_via = `${sourceById.get('AKB15-S01').observed_via} Directly reopened 2026-11-30: its January 2007 entry lists the Team A 3rd Stage finale and 折井あゆみ’s departure on 2007-01-25.`;
events.push(event);

budget.as_of = '2026-11-30';
budget.latest_2007_team_a_a3_finale_h890 = {
  id: batch, status: 'research_only_shared_group_topic_crosswalk', year: 2007,
  new_sources: 3, new_claims: 3, new_central_events: 1, new_member_events: memberLinks.length, new_member_year_rows: 0,
  new_distinct_event_families: 1, owner_links_added: ownerCredits.length, floor_crossings: crossings,
  baseline_known_rows_meeting_floor: `${baseline.rows_meeting_floor}/${baseline.rows}`,
  updated_known_rows_meeting_floor: `${baseline.rows_meeting_floor + crossings}/${baseline.rows}`,
  baseline_gap_slots: { minimum: baseline.minimum_assignment_gap_slots, preferred: baseline.preferred_assignment_gap_slots },
  updated_gap_slots: { minimum: baseline.minimum_assignment_gap_slots - crossings, preferred: baseline.preferred_assignment_gap_slots - crossings },
  denominator_complete: false, overall_completion_percent: null, runtime_verified: false,
  note: 'Only the underfloor canonical 2007 row intersecting the official A3 recording roster receives a shared-group crosswalk link; the central event has no as-run roster and the unnamed fan recap supplies only group size and farewell context.',
};
budget.acceptance.push({ id: 'H642-H890', criterion: 'Reconcile the 2007 Team A 3rd Stage finale; credit only underfloor canonical rows in the official recording-roster crosswalk and preserve unknown full as-run cast, notice timestamp and player attendance.', evidence: 'H890; AKB15-S01/S2406-S2408; C2404-C2406; H865 scan', research_verified: true, runtime_verified: false });

write(sourceFile, sources); write(claimFile, claims); write(eventFile, events); write(memberEventFile, memberEvents);
write(crosswalkFile, crosswalk); write(matrixFile, matrix); write(budgetFile, budget);
fs.writeFileSync(path.join(root, analyzerFile), analyzerText, 'utf8');
const afterScan = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
const scanPath = 'output/h890/h865-opportunity-scan.json';
fs.mkdirSync(path.dirname(path.join(root, scanPath)), { recursive: true });
write(scanPath, afterScan);
assert(afterScan.baseline.rows_meeting_floor === 787 && afterScan.baseline.minimum_assignment_gap_slots === 1197 &&
  afterScan.baseline.preferred_assignment_gap_slots === 2558 && afterScan.priority_deficits_by_year['2007'].rows === 26 &&
  afterScan.priority_deficits_by_year['2007'].gap_slots === 79, `Unexpected postwrite H865 result: ${JSON.stringify(afterScan.baseline)}`);
console.log(JSON.stringify({ batch, sources_added: 3, claims_added: 3, events_added: 1, member_events_added: memberLinks.length, owner_links_added: ownerCredits.length, floor_crossings: crossings, baseline, after: afterScan.baseline, year_2007_after: afterScan.priority_deficits_by_year['2007'], prewrite_files: backupFiles.length, runtime_verified: false }, null, 2));
