import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const milestonesPath = 'data/research/2026-10-25-akb-milestones';
const chronologyPath = 'data/research/2026-10-25-member-chronology';
const writeMode = process.argv.includes('--write');
const read = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const optional = (relative) => fs.existsSync(path.join(root, relative)) ? read(relative) : null;
const writeJson = (relative, value) => {
  const target = path.join(root, relative);
  const temporary = `${target}.h875-tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(temporary, target);
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const ensureRecord = (rows, record, idField = 'id') => {
  const existing = rows.find((row) => row[idField] === record[idField]);
  if (existing && !same(existing, record)) throw new Error(`Conflicting existing ${record[idField]}`);
  if (!existing) rows.push(record);
};
const eventId = 'akb-2007-team-a-fourth-stage-first-performance';
const eventFamilyId = 'akb_2007_team_a_a4th_first_performance_2007-02-25';
const topicId = eventFamilyId;
const ownerEventKind = 'confirmed_public_participation_in_team_a_fourth_stage_first_performance';
const sourceIds = ['AKB15-S2392', 'AKB15-S2393'];
const claimIds = ['AKB15-C2388', 'AKB15-C2389'];
const memberNames = [
  '板野友美', '大江朝美', '大島麻衣', '川崎希', '小嶋陽菜', '駒谷仁美', '佐藤由加理', '篠田麻里子',
  '高橋みなみ', '戸島花', '中西里菜', '成田梨紗', '星野みちる', '前田敦子', '増山加弥乃', '峯岸みなみ',
];

const coverage = read(`${chronologyPath}/member-year-coverage.json`);
const census = read(`${chronologyPath}/member-year-priority-census-h784.json`);
const h826 = read(`${chronologyPath}/member-year-owner-topic-overlay-reconciliation-h826.json`);
const h766 = read(`${chronologyPath}/member-year-overlay-rebase-h766.json`);
const tiers = read(`${milestonesPath}/member-priority-tiers.json`);
const sources = read(`${milestonesPath}/sources.json`);
const claims = read(`${milestonesPath}/claims.json`);
const events = read(`${milestonesPath}/events.json`);
const memberEvents = read(`${milestonesPath}/member-events.json`);
const membersByName = new Map(coverage.members.map((member) => [member.name_ja, member]));
const memberYears = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));
const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const crosswalkIds = ['h828', 'h829', 'h830', 'h831', 'h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868', 'h869', 'h870', 'h872', 'h873'];
const previousCrosswalks = crosswalkIds.map((id) => optional(`${chronologyPath}/member-year-owner-topic-crosswalk-${id}.json`)).filter(Boolean);
const h860 = read(`${chronologyPath}/member-year-owner-topic-crosswalk-h860.json`);
const h861 = read(`${chronologyPath}/member-year-owner-topic-opportunity-scan-h861.json`);
const topics = new Map();
const addTopic = (memberId, year, topic) => {
  const key = `${memberId}@${year}`;
  if (!topics.has(key)) topics.set(key, new Set());
  topics.get(key).add(topic);
};
for (const row of census.complete_rows) for (const topic of row.counted_topic_group_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of coverage.member_years) for (const topic of row.counted_topic_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const crosswalk of previousCrosswalks) for (const row of crosswalk.owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h766.links) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h860.added_owner_credits) {
  const [memberId, year] = row.member_year_id.split('@');
  addTopic(memberId, Number(year), row.topic_id);
}
for (const row of h861.projected_new_owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);

const rollup = () => {
  let meeting = 0;
  let minimumGap = 0;
  let preferredGap = 0;
  for (const [key, row] of memberYears) {
    const count = topics.get(key)?.size || 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minimumGap += Math.max(0, floor - count);
    preferredGap += Math.max(0, Math.max(5, floor) - count);
  }
  return {
    rows: memberYears.size,
    rows_meeting_floor: meeting,
    rows_below_floor: memberYears.size - meeting,
    minimum_assignment_gap_slots: minimumGap,
    preferred_assignment_gap_slots: preferredGap,
    known_row_meeting_rate_percent: Number(((meeting / memberYears.size) * 100).toFixed(1)),
  };
};

const roster = memberNames.map((name) => {
  const member = membersByName.get(name);
  if (!member?.id?.startsWith('akb-person:')) throw new Error(`No exact canonical identity for official catalog roster name ${name}`);
  return { id: member.id, name };
});
const targets = roster.map((member) => ({
  ...member,
  memberYear: memberYears.get(`${member.id}@2007`),
})).filter((member) => member.memberYear && floorFor(member.memberYear) >= 5 &&
  (topics.get(`${member.id}@2007`)?.size || 0) < floorFor(member.memberYear));
if (targets.length !== 2 || !targets.some((member) => member.name === '駒谷仁美') || !targets.some((member) => member.name === '大江朝美')) {
  throw new Error(`Expected only the two known underfloor 1期 rows in this roster; got ${targets.map((row) => row.name).join(', ') || '(none)'}`);
}
if (events.some((event) => event.id === eventId) && !optional(`${chronologyPath}/member-year-owner-topic-crosswalk-h875.json`)) {
  throw new Error('The canonical event exists without the H875 owner-topic crosswalk; refusing a partial overwrite.');
}
if (memberEvents.some((row) => row.related_event_id === eventId) && !optional(`${chronologyPath}/member-year-owner-topic-crosswalk-h875.json`)) {
  throw new Error('H875 member-event rows exist without the H875 crosswalk; refusing a partial overwrite.');
}
if (sourceIds.some((id) => sources.some((row) => row.id === id)) && !optional(`${chronologyPath}/member-year-owner-topic-crosswalk-h875.json`)) {
  throw new Error('H875 source IDs already exist without the H875 crosswalk; refusing a partial overwrite.');
}

const baseline = rollup();
if (baseline.rows !== 1412 || baseline.rows_meeting_floor !== 774 || baseline.minimum_assignment_gap_slots !== 1235 || baseline.preferred_assignment_gap_slots !== 2596) {
  throw new Error(`Baseline drift: ${JSON.stringify(baseline)}; review the owner-topic union before writing.`);
}
const event = {
  id: eventId,
  generation: 1,
  member_ids: roster.map((member) => member.id),
  member_names_ja: roster.map((member) => member.name),
  event_date: '2007-02-25',
  known_since: '2007-02-25',
  kind: 'team_a_fourth_stage_first_performance',
  title: 'AKB48 Team A 4th stage「ただいま 恋愛中」初日',
  venue: 'AKB48劇場, 秋葉原, 東京',
  source_ids: sourceIds,
  claim_ids: claimIds,
  actual_attendance: 'A same-day attendee report states that the new 16-member Team A all appeared on the first performance night. The official catalog later lists sixteen recording members and the stage period; this does not establish the cast of every later performance or any player attendance.',
  verification_status: 'corroborated_same_day_attendee_report_and_official_stage_recording_roster; full cast list joined across sources; source perspective remains one attendee',
  actual_roster: { named_recording_members: 16, same_day_reported_full_cast: 16, per_song_member_roles_expanded: false },
  group_relation: 'One first-performance event for the new 16-member Team A 4th stage. The official recording roster and the attendee report are separate evidence; only the shared opening-night group topic is counted.',
  playability: 'runtime_code_wired_unverified; same-day report encounter can be read, noted for free, or skipped; no player attendance or contemporaneous awareness is inferred.',
  related_event_ids: [],
  scope_note: 'AKB48 official discography lists the recorded members and two separate stage runs. The 2007-02-25 attendee report says all sixteen appeared on opening night. Do not extend this cast to every date, infer continuous membership intervals, or count the 2008 revival as a 2007 event.',
};

const memberEventRows = targets.map((member, index) => {
  const nickname = member.name === '駒谷仁美' ? 'ひぃ' : 'おーぃえ';
  const idSuffix = member.id.slice('akb-person:'.length);
  return {
    id: `akb15-member-h875-team-a-a4-opening-${idSuffix}`,
    generation: 1,
    cohort: '1期',
    member_id: member.id,
    member_name_ja: member.name,
    event_date: '2007-02-25',
    announcement_date: null,
    known_since: '2007-02-25',
    kind: ownerEventKind,
    topic_group: topicId,
    related_event_id: eventId,
    source_ids: sourceIds,
    claim_ids: claimIds,
    verification_status: `The same-day report says all sixteen appeared and identifies ${nickname} in the first-night MC; the official discography independently lists ${member.name} among the sixteen recorded members. This cross-source join supports opening-night participation only.`,
    content_sensitivity: 'public_team_performance_metadata',
    member_year_counted: true,
    member_year_count_reason: 'Dated first-performance roster evidence supports this existing canonical 2007 person-year row; no accession date or continuous membership interval is inferred.',
    participation_role: 'Member of the sixteen-person opening-night cast as established by a same-day report plus the later official recording roster; no invented direct quotation or private interaction is used.',
    research_target_tier: 'early_1_to_7_and_1_5',
    playability: 'one shared group-history topic; member-specific dialogue or private player response is not modeled.',
    date_precision: 'The report is dated 2007-02-25 23:55 JST; the event is recorded at day precision only.',
    scope_note: 'One source-backed group-work topic for the 2007 member-year; not a claim of full stage-run participation or continuous AKB48 membership.',
    identity_resolution_status: 'canonical_name_matched_between_official_recording_roster_and_existing_identity_ledger; same-day report alias is supporting context only',
  };
});

const credits = targets.map((member, index) => {
  const key = `${member.id}@2007`;
  const before = topics.get(key)?.size || 0;
  const floor = floorFor(member.memberYear);
  const memberEvent = memberEventRows[index];
  return {
    member_id: member.id,
    member_name_ja: member.name,
    year: 2007,
    member_year_id: key,
    cohort_label: member.memberYear.cohort_label,
    target_tier: 'early_1_to_7_and_1_5',
    event_id: eventId,
    event_family_id: eventFamilyId,
    topic_id: topicId,
    source_ids: sourceIds,
    claim_ids: claimIds,
    basis: 'Same-day report confirms all sixteen appeared on the completed opening night; its nicknamed first-night MC context is cross-checked against the official later recording roster. One shared stage-opening topic only.',
    before_topic_count: before,
    after_topic_count: before + 1,
    target_floor: floor,
    member_event_id: memberEvent.id,
    membership_boundary: 'Date-specific public performance only; neither source proves a formal joining date or continuous membership interval.',
  };
});

const excluded = roster.filter((member) => !targets.some((target) => target.id === member.id)).map((member) => {
  const row = memberYears.get(`${member.id}@2007`);
  const count = row ? (topics.get(`${member.id}@2007`)?.size || 0) : null;
  const floor = row ? floorFor(row) : null;
  return {
    member_id: member.id,
    name_ja: member.name,
    current_2007_topic_count: count,
    floor,
    reason: !row ? 'No canonical 2007 member-year row exists in the current coverage ledger; preserve the group roster, do not create an inferred person-year.' : count >= floor ? 'Existing 2007 row already meets its applicable annual floor; do not duplicate-count this shared group topic.' : 'Outside the priority annual-floor cohort for this batch; retain in the group roster without an owner assignment.',
  };
});

const after = structuredClone(topics);
for (const credit of credits) {
  const key = `${credit.member_id}@${credit.year}`;
  if (!after.has(key)) after.set(key, new Set());
  after.get(key).add(credit.topic_id);
}
const baselineTopics = topics;
const afterRollup = (() => {
  topics.clear();
  for (const [key, values] of after) topics.set(key, values);
  const result = rollup();
  topics.clear();
  for (const [key, values] of baselineTopics) topics.set(key, values);
  return result;
})();
if (afterRollup.rows_meeting_floor !== 775 || afterRollup.minimum_assignment_gap_slots !== 1233 || afterRollup.preferred_assignment_gap_slots !== 2594) {
  throw new Error(`Unexpected post-credit rollup: ${JSON.stringify(afterRollup)}`);
}

const crosswalk = {
  schema: 'member-year-owner-topic-crosswalk-v1',
  id: 'H875',
  created_at: '2026-11-30',
  status: 'one_2007_team_a_fourth_stage_group_event_verified_two_underfloor_1st_generation_rows_linked_and_runtime_route_code_wired_unverified',
  baseline: { artifact: 'H874 effective owner-topic union', ...baseline },
  batch_rule: 'Treat the 2007-02-25 Team A fourth-stage opening as one shared group-work topic. Join the official retrospective recording roster to a same-day attendee report that says all sixteen appeared; only assign the event to extant underfloor priority person-years, preserve already-satisfied members and the member without a canonical 2007 row, and do not infer continuous membership.',
  event: { id: eventId, date: '2007-02-25', family_id: eventFamilyId, roster_size: 16, sources: sourceIds, claims: claimIds },
  owner_credits: credits,
  rejected_or_not_counted: excluded,
  focus_2007: {
    priority_owner_rows_before: targets.length,
    priority_owner_rows_after: targets.length,
    floor_crossings: credits.filter((credit) => credit.before_topic_count < credit.target_floor && credit.after_topic_count >= credit.target_floor).length,
    member_updates: credits.map((credit) => ({ member_id: credit.member_id, name_ja: credit.member_name_ja, before: credit.before_topic_count, after: credit.after_topic_count, floor: credit.target_floor })),
  },
  after: afterRollup,
  gap_reduction: {
    minimum_assignment_gap_slots: baseline.minimum_assignment_gap_slots - afterRollup.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: baseline.preferred_assignment_gap_slots - afterRollup.preferred_assignment_gap_slots,
    known_rows_meeting_floor: afterRollup.rows_meeting_floor - baseline.rows_meeting_floor,
  },
  counts: {
    source_roster_names: 16,
    canonical_roster_identity_matches: 16,
    existing_2007_member_year_rows_in_roster: roster.filter((member) => memberYears.has(`${member.id}@2007`)).length,
    owner_assignments_added: credits.length,
    duplicate_topic_assignments: 0,
    new_member_year_rows_created: 0,
    individual_public_events_invented: 0,
    runtime_moments_added: 1,
    runtime_verified_contracts: 0,
  },
  source_boundary: 'The 2007 attendee post is one contemporary observation, not audience consensus. The official catalog is retrospective and establishes the stage period and recording roster, not every later performance cast.',
  runtime_verified: false,
  full_member_year_denominator: null,
  overall_completion_percent: null,
};

const route = {
  schema: 1,
  id: 'H875-player-route',
  status: 'code_wired_unverified',
  moment_id: eventId,
  engine_version: 'growth-0.119.0',
  available: '2007-02-25',
  publicly_known_from: '2007-02-25',
  source_ids: ['AKB15-S2393'],
  claim_ids: ['AKB15-C2389'],
  fact_shown: 'A single attendee report says Team A’s new fourth stage opened with a sixteen-person performance and that the first song was 「ただいま 恋愛中」.',
  options: [
    { id: 'news-read', kind: 'read', time_hours: 2, money: 0 },
    { id: 'note', kind: 'keep_free_note', time_hours: 0, money: 0 },
    { id: 'ignore', kind: 'skip', time_hours: 0, money: 0 },
  ],
  constraints: ['News route is optional and availability uses day precision although the report is timestamped 23:55 JST.', 'No player attendance, purchase, contemporaneous awareness, fan mood consensus, direct member speech or private response is inferred.', 'Current simulator eligibility controls when the encounter can be surfaced; no ticket, travel or leave cost is added.'],
  runtime_verified: false,
};

const sourceRecords = [
  {
    id: 'AKB15-S2392',
    title: 'AKB48公式ディスコグラフィー：Team A 4th stage「ただいま 恋愛中」',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53',
    published_at: '2013-01-01',
    publication_date_status: 'The official discography lists the recording release date as 2013-01-01; original page publication/update date is unknown.',
    retrieved_at: '2026-11-30',
    source_level: 'A_official_discography_directly_opened',
    observed_via: 'Directly opened the official AKB48 discography page on 2026-11-30. It gives the 2007-02-25 to 2007-06-26 stage period, separately lists a 2008 revival period, and names sixteen recorded members. The roster labels recorded members, not attendance at every individual performance.',
    content_sensitivity: 'public_stage_and_recording_metadata; no lyrics or audiovisual material reproduced',
    claims: ['AKB15-C2388'],
    current_retrieval_status: 'official_discography_page_directly_opened_2026-11-30',
    last_retrieval_attempt_at: '2026-11-30',
    rights_status: 'Factual dates and concise roster metadata only; no artwork, lyrics, audio, video or full page text copied.',
  },
  {
    id: 'AKB15-S2393',
    title: 'AKB48＠メモリスト：Team A 4th stage「ただいま恋愛中」公演初日（2007-02-25）',
    url: 'https://akb48.blog.fc2.com/blog-entry-447.html',
    published_at: '2007-02-25T23:55:00+09:00',
    publication_date_status: 'The contemporary post is timestamped 2007-02-25 23:55; event and report time are date-bounded at minute precision only for the post.',
    retrieved_at: '2026-11-30',
    source_level: 'B_contemporary_attendee_report_directly_opened',
    observed_via: 'Directly opened the same-day attendee performance report on 2026-11-30. The author says the new sixteen-member Team A all appeared on opening night and identifies the first song. The post reflects one attendee viewpoint, not audience consensus or official cast paperwork.',
    content_sensitivity: 'public_performance_report; concise factual paraphrase only',
    claims: ['AKB15-C2389'],
    current_retrieval_status: 'same_day_attendee_report_directly_opened_2026-11-30',
    last_retrieval_attempt_at: '2026-11-30',
    rights_status: 'Factual metadata and concise paraphrase only; no images or full article text copied.',
  },
];
const claimRecords = [
  {
    id: 'AKB15-C2388',
    claim: 'AKB48官方ディスコグラフィー把Team A 4th stage「ただいま 恋愛中」的公演期列為2007年2月25日至6月26日，並列出16名錄音成員；錄音名單不等於每場演出的現場出席名單。',
    source_ids: ['AKB15-S2392'], event_date: '2007-02-25', known_since: '2013-01-01', valid_from: '2007-02-25', valid_to: '2007-06-26',
    date_precision: 'Official catalog stage-period dates and recording-release date; no individual performance cast is inferred from the archive roster.',
    verification_status: 'verified_official_discography_directly_opened_2026-11-30', claim_type: 'AKB48_OFFICIAL_STAGE_PERIOD_AND_RECORDING_ROSTER', module: 'TEAM_THEATER_HISTORY', sensitivity: 'normal', content_sensitivity: 'public performance metadata', rights_status: 'Factual metadata only.',
    scope: 'The official archive supplies a retrospective roster and stage period; a separate same-day report is required for the opening-night attendance statement.',
  },
  {
    id: 'AKB15-C2389',
    claim: 'AKB48＠メモリスト於2007年2月25日23:55刊出的公演紀錄稱，新生Team A的4th stage初日為16人出演，第一曲為「ただいま恋愛中」。這是單一觀演者的同期記錄，不代表所有觀眾感受或整段公演期。',
    source_ids: ['AKB15-S2393'], event_date: '2007-02-25', known_since: '2007-02-25', valid_from: '2007-02-25', valid_to: '2007-02-25',
    date_precision: 'Contemporary page timestamp is 2007-02-25 23:55 JST; performance fact is date-level.',
    verification_status: 'corroborated_contemporary_attendee_report_directly_opened_2026-11-30', claim_type: 'SAME_DAY_ATTENDEE_PERFORMANCE_REPORT', module: 'TEAM_THEATER_HISTORY', sensitivity: 'normal', content_sensitivity: 'public event account; one observer perspective', rights_status: 'Concise factual paraphrase only.',
    scope: 'The post identifies an opening-night performance and a sixteen-person show. Its reports of spectators, ticketing or member remarks are not generalized or reproduced in this claim.',
  },
];

const files = [
  [`${milestonesPath}/sources.json`, sources, sourceRecords],
  [`${milestonesPath}/claims.json`, claims, claimRecords],
  [`${milestonesPath}/events.json`, events, [event]],
  [`${milestonesPath}/member-events.json`, memberEvents, memberEventRows],
];
for (const [, rows, additions] of files) for (const record of additions) ensureRecord(rows, record);
const existingCrosswalk = optional(`${chronologyPath}/member-year-owner-topic-crosswalk-h875.json`);
if (existingCrosswalk && !same(existingCrosswalk, crosswalk)) throw new Error('Existing H875 crosswalk differs from the deterministic reconciliation result.');
const routePath = `${chronologyPath}/player-route-h875.json`;
const existingRoute = optional(routePath);
if (existingRoute && !same(existingRoute, route)) throw new Error('Existing H875 player-route artifact differs from the deterministic route contract.');

if (writeMode) {
  for (const [relative, rows] of files) writeJson(relative, rows);
  if (!existingCrosswalk) writeJson(`${chronologyPath}/member-year-owner-topic-crosswalk-h875.json`, crosswalk);
  if (!existingRoute) writeJson(routePath, route);
}

console.log(JSON.stringify({
  mode: writeMode ? 'write' : 'read_only_check',
  baseline,
  after: afterRollup,
  official_roster_count: roster.length,
  existing_2007_roster_rows: roster.filter((member) => memberYears.has(`${member.id}@2007`)).length,
  owner_credits: credits.map(({ member_name_ja, before_topic_count, after_topic_count, target_floor }) => ({ member_name_ja, before_topic_count, after_topic_count, target_floor })),
  floor_crossings: crosswalk.focus_2007.floor_crossings,
  source_ids: sourceIds,
  claim_ids: claimIds,
  duplicate_conflicts: 0,
  runtime_verified: false,
}, null, 2));
