import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const writeMode = process.argv.includes('--write');
if (!writeMode) throw new Error('Refusing to mutate the research ledger without --write.');

const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const write = (relative, value) => fs.writeFileSync(path.join(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const uniqueAppend = (original, additions) => [...new Set([...(original || []), ...additions])];
const must = (condition, message) => { if (!condition) throw new Error(message); };

const sourceFile = `${milestones}/sources.json`;
const claimFile = `${milestones}/claims.json`;
const eventFile = `${milestones}/events.json`;
const memberEventFile = `${milestones}/member-events.json`;
const coverageFile = `${chronology}/member-year-coverage.json`;
const ownerCrosswalkFile = `${chronology}/member-year-owner-topic-crosswalk-h889.json`;
const h865OutputFile = 'output/h889/h865-opportunity-scan.json';
const sources = read(sourceFile);
const claims = read(claimFile);
const events = read(eventFile);
const memberEvents = read(memberEventFile);
const coverage = read(coverageFile);
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const event = events.find((row) => row.id === 'akb-2007-beijing-team-b-overseas-live');
const stage = events.find((row) => row.id === 'akb-2007-team-b-first-stage-opening-day');
const coverageByKey = new Map(coverage.member_years.map((row) => [row.member_id + '@' + row.year, row]));
must(event && stage, 'Expected existing H78 Beijing group event and Team B stage roster.');
must(!sourceById.has('AKB15-S2405') && !claimById.has('AKB15-C2403'), 'H889 source or claim ID already exists; stop to avoid collision.');
must(event.member_ids?.length === 0 && event.member_names_ja?.length === 0, 'The central event already carries an individual roster; review before changing it.');

const compiledRoster = [
  '井上奈瑠', '浦野一美', '多田愛佳', '柏木由紀', '片山陽加', '菊地彩香', '早乙女美樹', '田名部生来',
  '仲川遥香', '仲谷明香', '野口玲菜', '平嶋夏海', '松岡由紀', '米沢瑠美', '渡邊志穂', '渡辺麻友',
];
must(compiledRoster.length === 16 && new Set(compiledRoster).size === 16, 'Fan compilation list must contain 16 unique names.');
must(stage.member_names_ja.length === 16 && [...stage.member_names_ja].sort().join('|') === [...compiledRoster].sort().join('|'), 'Fan compilation list must exactly match the saved 16-person official stage recording-cast list.');
must(stage.member_ids.length === stage.member_names_ja.length, 'Saved stage names and IDs must align position by position.');
must(!memberEvents.some((row) => row.related_event_id === event.id && row.topic_group === 'akb_2007_beijing_team_b_first_overseas_live'), 'The Beijing topic has already been crosswalked; refresh H865 before any new credit.');

const analyzer = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const baseline = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzer)], { cwd: root, encoding: 'utf8' }));
const deficitByName = new Map((baseline.priority_deficits_by_year['2007']?.names || []).map((value) => {
  const match = value.match(/^(.*):(\d+)\/(\d+)$/u);
  must(match, `Cannot parse H865 priority row: ${value}`);
  return [match[1], { count: Number(match[2]), floor: Number(match[3]) }];
}));

const roster = stage.member_ids.map((memberId, index) => {
  const name = stage.member_names_ja[index];
  const memberYear = coverageByKey.get(`${memberId}@2007`);
  return {
    member_name_ja: name,
    source_stage_member_id: memberId,
    identity_status: memberId.startsWith('akb-person:') ? 'canonical_person_id' : 'candidate_identity_unresolved',
    member_year_record_exists: Boolean(memberYear),
    owner_credit_added: false,
    owner_credit_reason: 'Roster crosswalk is not an individually verified as-run appearance; unresolved candidate identities receive no owner row.',
  };
});
must(roster.filter((row) => row.identity_status === 'canonical_person_id').length === 14, 'Expected 14 canonical identities in the saved stage cast.');
must(roster.filter((row) => row.identity_status === 'candidate_identity_unresolved').length === 2, 'Expected two unresolved candidate identities; do not force identity merges.');

const targets = roster.flatMap((row) => {
  if (!row.source_stage_member_id.startsWith('akb-person:')) return [];
  const current = deficitByName.get(row.member_name_ja);
  if (!current) return [];
  const memberYear = coverageByKey.get(`${row.source_stage_member_id}@2007`);
  must(memberYear && memberYear.name_ja === row.member_name_ja, `Canonical 2007 row/name mismatch for ${row.member_name_ja}.`);
  must(current.count < current.floor && current.floor >= 5, `Unexpected non-underfloor or non-priority candidate ${row.member_name_ja}.`);
  return [{ ...row, member_year: memberYear, count_before: current.count, floor: current.floor }];
});
must(targets.length === 12, `Expected 12 canonical underfloor 1–7期/Kami8 member-years, found ${targets.length}.`);
const crossings = targets.filter((row) => row.count_before + 1 >= row.floor);
must(crossings.length === 8, `Expected 8 floor crossings, found ${crossings.length}.`);

const rosterSource = {
  id: 'AKB15-S2405',
  title: 'AKB48海外公演整理：北京2007年Team B名單（事後粉絲彙整）',
  url: 'https://ameblo.jp/tatsu959/entry-11191680387.html',
  published_at: null,
  publication_date_status: 'The opened page body does not show a publication date for this article; do not infer one from the entry URL or crawl date.',
  retrieved_at: '2026-11-30',
  source_level: 'C_later_fan_compilation_of_overseas_performance_rosters',
  observed_via: 'Directly opened the page. Its Beijing section gives the 2007-09-22 event and lists 16 Team B names. The names exactly match the previously saved AKB48 official Team B 1st Stage recording-cast list. The compilation does not cite its roster source in the visible section; this match does not prove individual as-run attendance. Same-day Nikkansports and Livedoor reports independently confirm a 16-person Team B delegation but do not list all names.',
  content_sensitivity: 'public_member_name_and_performance_metadata; secondary compilation; do not infer individual presence beyond its stated group roster',
  claims: ['AKB15-C2403'],
};
const rosterClaim = {
  id: 'AKB15-C2403',
  claim: '一篇事後粉絲彙整的AKB48海外公演名單，在「日中文化人懇談会2007」北京項下列出2007-09-22 Team B的16個姓名；該名單與已保存的AKB48官方Team B 1st Stage錄音收錄成員名單完全一致。兩篇同期報道只確認16名Team B成員參與，沒有公布完整姓名表；粉絲彙整未在可見段落列出名單依據或出版日期。因此這項對照只支持有來源標籤的共享Team B團體題材／名冊交叉表，不是逐人同期出演證明、正式在籍日期或個人出席紀錄。',
  source_ids: ['AKB15-S2405'],
  event_date: '2007-09-22',
  known_since: null,
  date_precision: 'The group event date is reported contemporaneously; the later fan roster page exposes no publication date, so historical player awareness is unknown.',
  verification_status: 'secondary_named_roster_crosschecked_against_saved_official_recording_cast; same_day_press_confirms_group_count_only; individual_as_run_attendance_not_independently_verified',
  scope: 'Do not interpret this crosswalk as a complete member interval, proof that each named member personally traveled or performed, or proof that the list was publicly available in 2007. The unresolved 菊地彩香 and 渡辺麻友 identities stay candidate records and receive no canonical owner credit.',
};

sources.push(rosterSource);
claims.push(rosterClaim);
event.source_ids = uniqueAppend(event.source_ids, ['AKB15-S326', 'AKB15-S2405']);
event.claim_ids = uniqueAppend(event.claim_ids, ['AKB15-C316', 'AKB15-C2403']);
event.verification_status = 'official schedule plus two same-time completion reports; later fan-named roster crosswalk is secondary and does not individually verify as-run appearances';
event.scope_note += ' A later fan compilation (AKB15-S2405/C2403; visible page date unknown and no roster citation shown) lists 16 names matching the saved official Team B 1st Stage recording-cast list. This permits a labelled shared-group-topic crosswalk for canonical underfloor member-year rows; keep member_ids/member_names_ja empty because neither same-day report names the full delegation, and do not present the 12 owner links as independently verified individual appearances. Two candidate identities remain uncredited.';

const topicId = 'akb_2007_beijing_team_b_first_overseas_live';
const ownerCredits = targets.map((row) => {
  const memberId = row.source_stage_member_id;
  row.owner_credit_added = true;
  row.owner_credit_reason = 'Canonical identity and 2007 row confirmed; roster appears in the later fan compilation and aligns with the saved official recording cast; group reports confirm Team B 16 only. This is a shared topic credit, not individually verified as-run presence.';
  return {
    member_id: memberId,
    member_name_ja: row.member_name_ja,
    year: 2007,
    cohort_label: row.member_year.cohort_label,
    topic_id: topicId,
    event_family_id: event.id,
    baseline_topic_count: row.count_before,
    target_floor: row.floor,
    after_topic_count: row.count_before + 1,
    floor_crossing: row.count_before + 1 >= row.floor,
    source_ids: ['AKB15-S326', 'AKB15-S515', 'AKB15-S516', 'AKB15-S2405'],
    claim_ids: ['AKB15-C316', 'AKB15-C498', 'AKB15-C2403'],
    credit_basis: 'shared_team_group_topic_via_later_named_roster_crosswalk; not an independently verified individual appearance',
  };
});
const crosswalk = {
  schema: 1,
  batch: 'H889',
  created_at: '2026-11-30',
  status: 'research_only_source_bounded_crosswalk; no runtime verification',
  event_id: event.id,
  topic_id: topicId,
  event_family_count_added: 0,
  new_member_year_rows_added: 0,
  roster_crosswalk: roster,
  named_roster_counts: { total: 16, canonical_identity: 14, candidate_identity_unresolved: 2 },
  selection_rule: 'Intersect only the 16-name roster with existing canonical 2007 member-year rows that H865 currently marks below the 1–7期/Kami8 floor. Do not add floor-met rows or unresolved candidate identities.',
  owner_credits: ownerCredits,
  baseline: baseline.baseline,
  expected_after: {
    rows: baseline.baseline.rows,
    rows_meeting_floor: baseline.baseline.rows_meeting_floor + crossings.length,
    rows_below_floor: baseline.baseline.rows_below_floor - crossings.length,
    minimum_assignment_gap_slots: baseline.baseline.minimum_assignment_gap_slots - ownerCredits.length,
    preferred_assignment_gap_slots: baseline.baseline.preferred_assignment_gap_slots - ownerCredits.length,
    known_row_meeting_rate_percent: Number((((baseline.baseline.rows_meeting_floor + crossings.length) / baseline.baseline.rows) * 100).toFixed(1)),
    owner_links_added: ownerCredits.length,
    floor_crossings: crossings.length,
    priority_rows_below_floor: baseline.baseline.priority_rows_below_floor - crossings.length,
    unresolved_name_placements_not_credited: 2,
  },
  caveats: [
    'Contemporaneous reports substantiate a 16-person Team B delegation, not a public full-name roster.',
    'The fan compilation is C-level and has no visible page publication date or cited source for the list.',
    'The official stage archive page is a previously retrieved source record; a later direct re-open returned 404, so its retrieval date is not advanced.',
    'The group event remains member_ids:[] and member_names_ja:[]; owner rows are transparently marked shared-group-topic crosswalks, not as-run attendance claims.',
  ],
};

const newMemberEvents = ownerCredits.map((owner) => {
  const memberYear = coverageByKey.get(`${owner.member_id}@2007`);
  return {
    id: `akb15-member-2007-beijing-shared-${owner.member_id.slice('akb-person:'.length)}`,
    generation: memberYear.generation ?? null,
    cohort: memberYear.cohort_label,
    member_id: owner.member_id,
    member_name_ja: owner.member_name_ja,
    event_date: '2007-09-22',
    known_since: null,
    kind: 'shared_group_topic_via_later_roster_crosswalk_not_individually_verified_appearance',
    topic_group: topicId,
    related_event_id: event.id,
    source_ids: owner.source_ids,
    claim_ids: owner.claim_ids,
    verification_status: 'shared_group_topic_credit; later fan-named list aligns with saved official recording cast and same-day reports confirm a 16-person Team B delegation, but neither same-day report identifies this individual; as-run attendance remains unverified',
    content_sensitivity: 'public_performance_metadata; secondary roster list is provenance-bounded and not generalized into personal dialogue',
    member_year_counted: true,
    research_target_tier: memberYear.assigned_priority_groups?.includes('historical_kami8') ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    playability: 'research_only; existing H689 reading route does not expose this roster as a contemporaneous player-known lineup; no member selection or personal encounter is implied',
    date_precision: '2007-09-22 is the group event date. The date when this later compilation became public is unknown; do not backdate player awareness.',
    scope_note: 'Counts one shared Team B Beijing group topic in this canonical member-year solely for research coverage. It is not a verified individual travel, performance, attendance, official membership interval, or member-to-player interaction claim.',
  };
});
memberEvents.push(...newMemberEvents);

const preCount = { sources: sourceById.size, claims: claimById.size, events: events.length, member_events: memberEvents.length - newMemberEvents.length };
must(new Set(memberEvents.map((row) => row.id)).size === memberEvents.length, 'Member-event IDs must remain unique.');
must(new Set(ownerCredits.map((row) => row.member_id)).size === ownerCredits.length, 'Owner member IDs must be unique.');

write(sourceFile, sources);
write(claimFile, claims);
write(eventFile, events);
write(memberEventFile, memberEvents);
write(ownerCrosswalkFile, crosswalk);
fs.mkdirSync(path.join(root, 'output/h889'), { recursive: true });

const after = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzer)], { cwd: root, encoding: 'utf8' }));
const year2007 = after.priority_deficits_by_year['2007'];
must(after.baseline.rows === baseline.baseline.rows, 'Known member-year denominator changed unexpectedly.');
must(after.baseline.rows_meeting_floor === crosswalk.expected_after.rows_meeting_floor, 'Post-credit floor-row count differs from expected.');
must(after.baseline.minimum_assignment_gap_slots === crosswalk.expected_after.minimum_assignment_gap_slots, 'Post-credit minimum gap differs from expected.');
must(after.baseline.preferred_assignment_gap_slots === crosswalk.expected_after.preferred_assignment_gap_slots, 'Post-credit preferred gap differs from expected.');
must(after.baseline.priority_rows_below_floor === crosswalk.expected_after.priority_rows_below_floor, 'Post-credit priority deficit count differs from expected.');
must(year2007.rows === 27 && year2007.gap_slots === 80, 'Post-credit 2007 deficit rollup differs from expected.');
must(after.baseline.known_row_meeting_rate_percent === crosswalk.expected_after.known_row_meeting_rate_percent, 'Post-credit known-row percentage differs from expected.');
crosswalk.expected_after = { ...after.baseline, owner_links_added: ownerCredits.length, floor_crossings: crossings.length, unresolved_name_placements_not_credited: 2, year_2007_priority_rows_below_floor: year2007.rows, year_2007_gap_slots: year2007.gap_slots };
write(ownerCrosswalkFile, crosswalk);
write(h865OutputFile, after);

console.log(JSON.stringify({
  batch: 'H889',
  mutation: 'research-ledger-only',
  counts_before: preCount,
  added_sources: 1,
  added_claims: 1,
  added_central_events: 0,
  added_member_events: newMemberEvents.length,
  member_year_rows_added: 0,
  distinct_event_families_added: 0,
  roster: { total: roster.length, canonical: 14, unresolved_candidates: 2, owner_credits: ownerCredits.length },
  baseline: baseline.baseline,
  after: after.baseline,
  year_2007_after: year2007,
  floor_crossings: crossings.map((row) => row.member_name_ja),
  h865_output: h865OutputFile,
}, null, 2));
