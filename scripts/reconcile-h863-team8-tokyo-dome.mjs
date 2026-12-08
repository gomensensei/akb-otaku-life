import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const read = (relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
const write = (relativePath, value) => fs.writeFileSync(path.join(root, relativePath), JSON.stringify(value, null, 2) + '\n', 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };

const coverage = read(chronology + '/member-year-coverage.json');
const census = read(chronology + '/member-year-priority-census-h784.json');
const h826 = read(chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json');
const h766 = read(chronology + '/member-year-overlay-rebase-h766.json');
const crosswalks = ['h828', 'h829', 'h830', 'h831'].map((id) => read(chronology + '/member-year-owner-topic-crosswalk-' + id + '.json'));
const h857 = read(chronology + '/member-year-owner-topic-crosswalk-h857.json');
const h858 = read(chronology + '/member-year-owner-topic-crosswalk-h858.json');
const h860 = read(chronology + '/member-year-owner-topic-crosswalk-h860.json');
const h861 = read(chronology + '/member-year-owner-topic-opportunity-scan-h861.json');
const h862 = read(chronology + '/member-year-owner-topic-crosswalk-h862.json');
const tiers = read(milestones + '/member-priority-tiers.json');
const sources = read(milestones + '/sources.json');
const claims = read(milestones + '/claims.json');
const events = read(milestones + '/events.json');
const memberEvents = read(milestones + '/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');

const sourceId = 'AKB15-S2382';
const claimId = 'AKB15-C2376';
const eventId = 'akb-2014-team8-tokyo-dome-group-concert-appearance';
const rosterSourceId = 'AKB15-S776';
const sourceUrl = 'https://www.akb48team8.jp/report/list/20140822-01.php';
const topicIds = {
  group: 'akb_2014_team8_tokyo_dome_three_day_group_performance',
  song: 'akb_2014_team8_tokyo_dome_nen_zakura_selected_performance',
  birthdays: 'akb_2014_team8_tokyo_dome_two_member_birthday_moment',
};
const directSongNames = ['佐藤七海', '舞木香純', '本田仁美', '吉川七瀬', '小田えりな', '横道侑里', '服部有菜', '太田奈緒', '山田菜々美', '山本瑠香', '中野郁海', '人見古都音', '谷優里', '倉野尾成美', '下青木香鈴', '宮里莉羅'];
const birthdayNames = ['濵咲友菜', '中野郁海'];
const savedCrosswalkPath = chronology + '/member-year-owner-topic-crosswalk-h863.json';
if (fs.existsSync(path.join(root, savedCrosswalkPath))) {
  const saved = read(savedCrosswalkPath);
  const savedSource = sources.filter((row) => row.id === sourceId);
  const savedClaim = claims.filter((row) => row.id === claimId);
  const savedEvent = events.filter((row) => row.id === eventId);
  const savedMemberEvents = memberEvents.filter((row) => row.related_event_id === eventId);
  const savedMatrixRow = matrix.rows.filter((row) => row.id === 'H863');
  const memberTopicKeys = new Set(savedMemberEvents.map((row) => row.member_id + '@' + row.topic_group));
  need(saved.id === 'H863' && saved.counts.unique_owner_topic_links_added === 65 && saved.counts.floor_crossings === 6
    && saved.after.rows_meeting_floor === 760 && saved.after.minimum_assignment_gap_slots === 1277 && saved.after.preferred_assignment_gap_slots === 2638,
  'Saved H863 crosswalk metrics drift.');
  need(savedSource.length === 1 && savedSource[0].url === sourceUrl && savedClaim.length === 1 && savedEvent.length === 1
    && savedEvent[0].member_ids.length === 47 && savedEvent[0].source_ids.includes(sourceId),
  'Saved H863 source, claim or group event is missing or duplicated.');
  need(savedMemberEvents.length === 65 && memberTopicKeys.size === 65 && saved.owner_credits.every((row) => memberTopicKeys.has(row.member_id + '@' + row.topic_id))
    && savedMatrixRow.length === 1 && matrix.counts.rows === 643 && matrix.counts.checks === 641 && matrix.counts.reference_study_only === 31,
  'Saved H863 member-event or history-matrix crosswalk drift.');
  console.log(JSON.stringify({
    id: 'H863',
    status: 'already_applied; read-only verification passed',
    source_rows: savedSource.length,
    claim_rows: savedClaim.length,
    group_event_rows: savedEvent.length,
    member_event_rows: savedMemberEvents.length,
    owner_topic_links: saved.owner_credits.length,
    floor_crossings: saved.counts.floor_crossings,
    known_rows_meeting_floor: saved.after.rows_meeting_floor + '/' + saved.after.rows,
    history_matrix: matrix.counts,
    no_rewrite: true,
  }, null, 2));
  process.exit(0);
}
const oldSource = sources.find((row) => row.id === rosterSourceId);
const oldTheaterEvent = events.find((row) => row.id === 'akb-2014-team8-theater-debut-route');
need(oldSource && oldTheaterEvent, 'H863 requires the existing official H862 roster source and theater event.');
need(oldSource.url === 'https://www.akb48team8.jp/report/list/20140819-01.php', 'H862 roster source URL drift.');
need(sources.every((row) => row.id !== sourceId && row.url !== sourceUrl), 'H863 source ID or URL already exists.');
need(claims.every((row) => row.id !== claimId), 'H863 claim ID already exists.');
need(events.every((row) => row.id !== eventId), 'H863 event ID already exists.');

const memberYears = new Map(coverage.member_years.map((row) => [row.member_id + '@' + row.year, row]));
const topicSets = new Map();
const addTopic = (memberId, year, topicId) => {
  const key = memberId + '@' + year;
  if (!topicSets.has(key)) topicSets.set(key, new Set());
  topicSets.get(key).add(topicId);
};
for (const row of census.complete_rows) for (const topicId of row.counted_topic_group_ids || []) addTopic(row.member_id, row.year, topicId);
for (const row of coverage.member_years) for (const topicId of row.counted_topic_ids || []) addTopic(row.member_id, row.year, topicId);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const crosswalk of crosswalks) for (const row of crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h766.links) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h857.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h858.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h860.added_owner_credits) {
  const split = row.member_year_id.split('@');
  addTopic(split[0], Number(split[1]), row.topic_id);
}
for (const row of h861.projected_new_owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h862.owner_credits) addTopic(row.member_id, row.year, row.topic_id);

const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const rollup = () => {
  let meeting = 0;
  let minimumGap = 0;
  let preferredGap = 0;
  for (const [key, row] of memberYears) {
    const count = topicSets.get(key)?.size || 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minimumGap += Math.max(0, floor - count);
    preferredGap += Math.max(0, (floor === 3 ? 5 : floor) - count);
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
const before = rollup();
need(before.rows === 1412 && before.rows_meeting_floor === 754 && before.minimum_assignment_gap_slots === 1283 && before.preferred_assignment_gap_slots === 2699,
  'H863 requires the accepted H862 baseline; got ' + JSON.stringify(before));
const beforeCounts = new Map([...memberYears.keys()].map((key) => [key, topicSets.get(key)?.size || 0]));

const team8Members = h862.owner_credits.map((row) => {
  const known = memberYears.get(row.member_year_id);
  need(known && known.name_ja === row.name_ja && known.cohort_label === 'チーム8' && known.year === 2014,
    'H863 roster/year join failed: ' + row.member_year_id);
  return { member_id: row.member_id, member_year_id: row.member_year_id, name_ja: row.name_ja };
});
need(team8Members.length === 47 && new Set(team8Members.map((row) => row.member_id)).size === 47,
  'H863 expected the 47-member official theater-report roster union.');
const resolveMember = (name) => {
  const hits = team8Members.filter((row) => row.name_ja === name);
  need(hits.length === 1, 'H863 expected one canonical 2014 Team 8 identity for ' + name + '; got ' + hits.length);
  return hits[0];
};
const selectedMembers = directSongNames.map(resolveMember);
const birthdayMembers = birthdayNames.map(resolveMember);
need(selectedMembers.length === 16 && new Set(selectedMembers.map((row) => row.member_id)).size === 16, 'H863 direct 10年桜 named cast mismatch.');
need(birthdayMembers.length === 2 && new Set(birthdayMembers.map((row) => row.member_id)).size === 2, 'H863 final-day birthday names mismatch.');
const namedTopics = [
  ...team8Members.map((row) => ({ member: row, topicId: topicIds.group, category: 'all_47_group_performance' })),
  ...selectedMembers.map((row) => ({ member: row, topicId: topicIds.song, category: 'named_16_song_performance' })),
  ...birthdayMembers.map((row) => ({ member: row, topicId: topicIds.birthdays, category: 'named_two_member_birthday_moment' })),
];
const duplicates = [];
const invalid = [];
const ownerCredits = [];
for (const item of namedTopics) {
  const key = item.member.member_year_id;
  const known = memberYears.get(key);
  if (!known || known.name_ja !== item.member.name_ja || known.cohort_label !== 'チーム8' || known.year !== 2014) {
    invalid.push({ member_year_id: key, name_ja: item.member.name_ja, topic_id: item.topicId });
    continue;
  }
  if (topicSets.get(key)?.has(item.topicId)) {
    duplicates.push({ member_year_id: key, topic_id: item.topicId });
    continue;
  }
  addTopic(item.member.member_id, 2014, item.topicId);
  const dates = item.category === 'all_47_group_performance' ? ['2014-08-18/2014-08-20']
    : item.category === 'named_16_song_performance' ? ['2014-08-18'] : ['2014-08-20'];
  ownerCredits.push({
    member_id: item.member.member_id,
    member_year_id: key,
    year: 2014,
    name_ja: item.member.name_ja,
    topic_id: item.topicId,
    event_family_id: eventId,
    topic_category: item.category,
    event_dates: dates,
    venues: ['東京ドーム'],
    source_ids: item.category === 'all_47_group_performance' ? [sourceId, rosterSourceId] : [sourceId],
    claim_ids: [claimId],
    evidence_scope: item.category === 'all_47_group_performance'
      ? 'The official Aug. 22 report says all 47 Team 8 members performed 「47の素敵な街へ」 during the Aug. 18–20 Tokyo Dome concerts. Names are identity-matched to the 47-person unique cast union in the official Aug. 19 theater report. No exact per-show lineup is inferred.'
      : item.category === 'named_16_song_performance'
        ? 'The official report names this member among the 16 selected through the 「ネ申テレビ」 song, dance and MC lesson segment to perform 「10年桜」 on Aug. 18.'
        : 'The official report identifies this member as one of the two members whose birthday was celebrated backstage after the Aug. 20 final concert; no private response is inferred.',
  });
}
const after = rollup();
const crossings = [...memberYears].filter(([key, row]) => (beforeCounts.get(key) || 0) < floorFor(row) && (topicSets.get(key)?.size || 0) >= floorFor(row)).map(([key]) => key).sort();
need(duplicates.length === 0 && invalid.length === 0, 'H863 found duplicate or invalid owner joins: ' + JSON.stringify({ duplicates, invalid }));
need(ownerCredits.length === 65 && crossings.length === 6 && after.rows === 1412 && after.rows_meeting_floor === 760 && after.rows_below_floor === 652 && after.known_row_meeting_rate_percent === 53.8,
  'H863 owner-credit or row-floor rollup drift: ' + JSON.stringify({ links: ownerCredits.length, crossings: crossings.length, after }));

const source = {
  id: sourceId,
  title: 'AKB48 Team 8公式活動日記：「AKB48 Team 8が東京ドームのステージに登場！」',
  url: sourceUrl,
  published_at: '2014-08-22',
  publication_date_status: 'Official Team 8 activity report is dated August 22, 2014 and was directly opened.',
  retrieved_at: '2026-11-27',
  source_level: 'A_official_post_event_group_performance_report_directly_opened',
  observed_via: 'The official retrospective says Team 8 appeared at the Aug. 18–20 AKB48 Group Tokyo Dome concerts. It names 16 members chosen through AKB48 ネ申テレビ song/dance/MC lessons for the Aug. 18 「10年桜」 performance; says all 47 performed 「47の素敵な街へ」; reports encore appearances and prefecture-shaped hair accessories; and says 濵咲友菜 and 中野郁海 had birthdays on Aug. 20 and were celebrated backstage. The reported 42,000 spectators is attributed to this report, not audited.',
  content_sensitivity: 'public_group_performance_and_attributed_member_comments; no private response inferred',
  rights_status: 'limited factual paraphrase and metadata only; no media copied',
  claims: [claimId],
  retrieval_status: 'directly_opened_official_page',
};
const claim = {
  id: claimId,
  claim: 'Team 8官方2014-08-22活動回顧確認其出演8月18日至20日AKB48 Group東京ドームコンサート；報告列出16名成員於18日演出「10年桜」，並稱47名全員演出「47の素敵な街へ」。報告亦記載濵咲友菜與中野郁海在20日生日，並於後台獲慶祝。約42,000名觀眾只按官方報告歸因，未作獨立核算。',
  source_ids: [sourceId],
  event_date: '2014-08-18/2014-08-20',
  known_since: '2014-08-22',
  date_precision: 'Official report dates the three-day concert Aug. 18–20, names the Aug. 18 10年桜 performance, and identifies the birthday celebration on Aug. 20.',
  verification_status: 'official_post_event_report_directly_opened; attendance figure retained as source-attributed',
  scope: 'The report does not provide the day-by-day full cast or any player ticket/viewing outcome. The 47 identities are crosswalked from the official theater-cast union; no all-three-days individual attendance is inferred.',
};
const event = {
  id: eventId,
  generation: null,
  group_relation: 'Team 8於AKB48 Group東京ドームコンサート出演，完成「47の素敵な街へ」等舞台；首日另有16名成員出演「10年桜」。',
  member_ids: team8Members.map((row) => row.member_id),
  member_names_ja: team8Members.map((row) => row.name_ja),
  event_date: '2014-08-18/2014-08-20',
  known_since: '2014-08-22',
  kind: 'completed_team8_tokyo_dome_concert_appearance_and_shared_group_song',
  source_ids: [sourceId, rosterSourceId],
  claim_ids: [claimId],
  verification_status: 'Official post-event report confirms the three-day appearance, the named 16-person first-day song cast, the 47-member group song, and the two final-day birthdays.',
  actual_attendance: 'The report says 42,000 spectators; this is attributed to the official publisher and is not an audited count or player attendance.',
  playability: 'research_only; a player may learn through a recap, a household broadcast if available, a friend, or later fan discussion, or miss/skip it; no ticket, travel, leave or viewing is guaranteed',
  scope_note: 'The report does not give a full cast for each of the three days. It directly names 16 members for the Aug. 18 「10年桜」 segment, states all 47 performed 「47の素敵な街へ」, and names the Aug. 20 birthday pair. The 47-person identity list is joined to the earlier official theater-cast union; the official 42,000 figure remains attributed.',
  related_event_ids: ['akb-2014-team8-theater-debut-route'],
};
const memberEventRows = ownerCredits.map((credit) => {
  const groupTopic = credit.topic_id;
  const kind = credit.topic_category === 'all_47_group_performance' ? 'official_team8_tokyo_dome_shared_group_performance'
    : credit.topic_category === 'named_16_song_performance' ? 'official_named_team8_member_selected_10nen_zakura_performance'
      : 'official_named_team8_member_final_day_birthday_celebration';
  return {
    id: 'akb15-member-h863-tokyo-dome-' + groupTopic.replace('akb_2014_team8_tokyo_dome_', '') + '-' + credit.member_id.slice(-12),
    generation: null,
    cohort: 'チーム8',
    member_id: credit.member_id,
    member_name_ja: credit.name_ja,
    event_date: credit.topic_category === 'all_47_group_performance' ? '2014-08-18/2014-08-20'
      : credit.topic_category === 'named_16_song_performance' ? '2014-08-18' : '2014-08-20',
    announcement_date: '2014-08-22',
    known_since: '2014-08-22',
    kind,
    topic_group: groupTopic,
    related_event_id: eventId,
    source_ids: credit.source_ids,
    claim_ids: [claimId],
    verification_status: credit.evidence_scope,
    content_sensitivity: 'public_group_performance_metadata; no private motive or audience response inferred',
    member_year_counted: true,
    research_target_tier: credit.topic_category === 'all_47_group_performance'
      ? 'one shared Team 8 group-work topic; not an individual-highlight quota or claim that the member-year target is complete'
      : credit.topic_category === 'named_16_song_performance'
        ? 'one separately documented named song-performance topic; no annual quota completion inferred'
        : 'one shared named birthday moment; no private-affection or popularity inference',
    playability: 'research_only; this sourced member topic is not wired to a playable encounter or runtime event',
    date_precision: credit.topic_category === 'all_47_group_performance'
      ? 'The official report confirms the group concert dates and the shared song, but not each member’s exact show-day appearance.'
      : credit.topic_category === 'named_16_song_performance'
        ? 'The official retrospective explicitly places this 10年桜 performance on the first day, August 18.'
        : 'The official retrospective places this birthday celebration after the final-day concert on August 20.',
    scope_note: credit.evidence_scope,
  };
});
need(memberEventRows.length === 65 && new Set(memberEventRows.map((row) => row.id)).size === 65, 'H863 member-event IDs are not unique.');
need(memberEvents.every((row) => !memberEventRows.some((candidate) => candidate.id === row.id || (candidate.member_id === row.member_id && candidate.topic_group === row.topic_group))),
  'H863 duplicate member-event ID/topic already exists.');

const matrixBaseline = { ...matrix.counts };
need(!matrix.rows.some((row) => row.id === 'H863'), 'H863 history-matrix row already exists.');
const matrixRow = {
  id: 'H863',
  subject: '2014 Team 8東京ドーム出演：47名共通演出、16名「10年桜」及兩名生日成員',
  year_range: '2014',
  source_ids: [sourceId, rosterSourceId],
  claim_ids: [claimId],
  claim_source: 'AKB48 Team 8 official post-event report dated 2014-08-22, joined to the earlier official 47-name theater-cast union for identity resolution.',
  research_status: 'Added one canonical Tokyo Dome group event, 65 canonical member-topic records (47 shared group performance, 16 directly named 「10年桜」 performers, two named birthday participants), and 65 unique 2014 owner-topic links. The 16 and two are separate documented subtopics, not invented personalities. The reported audience size remains attributed.',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Require direct official source S2382 and claim C2376; join the all-47 shared group topic to the H862 official roster union and existing 2014 Team 8 member-year rows; resolve the exact 16 named 10年桜 performers and the two birthday participants; assert 65 unique member-year-topic links, zero duplicates/invalid joins, six floor crossings and exact 754-to-760 rollup. Do not infer each member’s show-day attendance, player access, audited attendance, runtime or gameplay.',
  evidence: [sourceUrl, 'data/research/2026-10-25-akb-milestones/sources.json', 'data/research/2026-10-25-akb-milestones/claims.json', 'data/research/2026-10-25-akb-milestones/events.json', 'data/research/2026-10-25-akb-milestones/member-events.json', chronology + '/member-year-owner-topic-crosswalk-h863.json', 'scripts/reconcile-h863-team8-tokyo-dome.mjs', 'docs/research/akb-2014-team8-tokyo-dome-owner-crosswalk-h863.md', 'docs/qa/h863-team8-tokyo-dome-static-acceptance.md'],
  known_member_year_rows_reconciled: after.rows,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_names: 16,
  owner_assignments_added: ownerCredits.length,
  minimum_deficit_slots_reduced: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
  preferred_deficit_slots_reduced: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
  full_2009_gap_ledger_rebuilt: false,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  validation_status: 'Static source/event/member-topic reconciliation: ' + ownerCredits.length + ' unique owner-topic links; ' + crossings.length + ' floor crossings; one group event, one new source and claim; 65 canonical member-event rows; runtime remains unverified.',
  validation_diff: 'docs/qa/h863-team8-tokyo-dome-static-acceptance.md',
};
matrix.rows.push(matrixRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
need(matrixBaseline.rows === 642 && matrixBaseline.checks === 640 && matrix.counts.rows === 643 && matrix.counts.checks === 641 && matrix.counts.reference_study_only === 31 && matrix.counts.runtime_verified_contracts === 0,
  'H863 history matrix baseline or counts drift: ' + JSON.stringify(matrix.counts));

const crossingsById = crossings.map((id) => ({ member_year_id: id, name_ja: memberYears.get(id).name_ja }));
const artifact = {
  schema: 'akb-member-year-owner-topic-crosswalk-v1',
  id: 'H863',
  created_at: '2026-11-27',
  status: 'official_group_event_and_member_topics_source_verified_research_only',
  baseline: { artifact: 'H862 accepted Team 8 theater roster crosswalk', ...before },
  source: { source_id: sourceId, claim_id: claimId, event_id: eventId, url: sourceUrl, published_at: source.published_at, retrieved_at: source.retrieved_at, supporting_roster_source_id: rosterSourceId },
  event_topics: [
    { topic_id: topicIds.group, event_family_id: eventId, owner_count: 47, description: 'One shared owner topic for the Team 8 Tokyo Dome three-day group appearance and 「47の素敵な街へ」 performance; no exact day-by-day cast assumption.' },
    { topic_id: topicIds.song, event_family_id: eventId, owner_count: 16, description: 'A distinct named subtopic for the 16 members the official report says were selected through the ネ申テレビ lesson segment to perform 「10年桜」 on Aug. 18.' },
    { topic_id: topicIds.birthdays, event_family_id: eventId, owner_count: 2, description: 'One shared named backstage birthday-celebration topic for 濵咲友菜 and 中野郁海 on Aug. 20.' },
  ],
  counts: {
    canonical_group_events_added: 1,
    sources_added: 1,
    claims_added: 1,
    canonical_member_event_rows_added: memberEventRows.length,
    existing_2014_member_year_rows_matched: team8Members.length,
    official_named_song_cast: selectedMembers.length,
    named_birthday_members: birthdayMembers.length,
    unique_owner_topic_links_added: ownerCredits.length,
    duplicate_links: duplicates.length,
    invalid_identity_or_year_joins: invalid.length,
    floor_crossings: crossings.length,
    new_playable_events: 0,
    runtime_verified: false,
  },
  roster_members: team8Members,
  directly_named_10nen_zakura_members: selectedMembers,
  named_birthday_members: birthdayMembers,
  owner_credits: ownerCredits,
  duplicate_links: duplicates,
  invalid_joins: invalid,
  floor_crossings: crossingsById,
  after,
  gap_reduction: {
    minimum: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
    preferred: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
  },
  status_boundary: 'Reference-only research. The official article describes the group across three days but does not give a complete daily lineup; it names 16 members for the first-day 10年桜 performance and names the birthday pair. The reported 42,000 audience is not independently audited. No player attendance, ticket access, television reception, leave, runtime or gameplay is inferred.',
  prewrite_manifest: 'output/h863/prewrite-2026-11-27/manifest.json',
  runtime_verified: false,
  matrix_counts: matrix.counts,
};

sources.push(source);
claims.push(claim);
events.push(event);
memberEvents.push(...memberEventRows);
write(milestones + '/sources.json', sources);
write(milestones + '/claims.json', claims);
write(milestones + '/events.json', events);
write(milestones + '/member-events.json', memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
write(chronology + '/member-year-owner-topic-crosswalk-h863.json', artifact);
console.log(JSON.stringify({
  id: 'H863',
  before,
  counts: artifact.counts,
  after,
  gap_reduction: artifact.gap_reduction,
  floor_crossings: crossingsById,
  matrix: matrix.counts,
  catalog_counts: { sources: sources.length, claims: claims.length, events: events.length, member_events: memberEvents.length },
}, null, 2));
