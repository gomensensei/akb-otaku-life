import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const write = process.argv.includes('--write');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const save = (file, value) => fs.writeFileSync(path.join(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const base = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const sourceFile = `${base}/sources.json`;
const claimsFile = `${base}/claims.json`;
const eventsFile = `${base}/events.json`;
const memberEventsFile = `${base}/member-events.json`;
const sourceRows = read(sourceFile);
const claims = read(claimsFile);
const events = read(eventsFile);
const memberEvents = read(memberEventsFile);
const baseline = read('output/h887/h865-opportunity-scan.json');
const coverage = read(`${chronology}/member-year-coverage.json`);

const sourceId = 'AKB15-S2404';
const claimId = 'AKB15-C2402';
const eventId = 'akb-2013-senbatsu-election-final-results-and-center-transition';
const olderEventId = 'akb-5th-senbatsu-election-final-results-2013-06-08';
const topicId = '2013_32nd_single_senbatsu_election_final_results';
const crosswalkFile = `${chronology}/member-year-owner-topic-crosswalk-h888.json`;
const underfloorNames = [
  ['岩佐美咲', 'akb-person:b6a51f4e8000', 3, 5],
  ['佐藤すみれ', 'akb-person:4677fcfefb2e', 2, 5],
  ['佐藤亜美菜', 'akb-person:4be98a066377', 2, 5],
  ['松井咲子', 'akb-person:f86d201d8df6', 4, 5],
  ['前田亜美', 'akb-person:d3e528ee5c4d', 3, 5],
  ['倉持明日香', 'akb-person:341d41227184', 4, 5],
  ['梅田彩佳', 'akb-person:bb56fd47f677', 4, 5],
  ['片山陽加', 'akb-person:f1ddb5551ebd', 3, 5],
];

if (baseline.baseline.rows !== 1413 || baseline.baseline.rows_meeting_floor !== 778 ||
    baseline.baseline.minimum_assignment_gap_slots !== 1210 || baseline.baseline.preferred_assignment_gap_slots !== 2571 ||
    baseline.priority_deficits_by_year['2013']?.rows !== 22 || baseline.priority_deficits_by_year['2013']?.gap_slots !== 68) {
  throw new Error('H888 baseline drift; rebuild the H865 effective owner-topic union before writing.');
}
if (sourceRows.some((row) => row.id === sourceId) || claims.some((row) => row.id === claimId) ||
    fs.existsSync(path.join(root, crosswalkFile))) throw new Error('H888 identifiers already exist; inspect before writing again.');

const primary = events.find((row) => row.id === eventId);
const older = events.find((row) => row.id === olderEventId);
if (!primary || !older) throw new Error('Expected pre-existing 2013 election result events are missing.');
const countedRows = memberEvents.filter((row) => row.topic_group === topicId && row.member_year_counted);
const exactRows = countedRows.filter((row) => row.member_id?.startsWith('akb-person:'));
if (countedRows.length !== 32 || exactRows.length !== 31) throw new Error(`Expected 32 existing counted rows (31 canonical people plus one candidate identity); found ${countedRows.length}/${exactRows.length}.`);
const priorOwnerEvidence = underfloorNames.map(([name, memberId, count, floor]) => {
  const row = coverage.member_years.find((item) => item.member_id === memberId && item.year === 2013);
  const link = exactRows.find((item) => item.member_id === memberId && item.member_name_ja === name);
  if (!row || !link) throw new Error(`Missing existing 2013 member-year/election-topic link for ${name}.`);
  return { name_ja: name, member_id: memberId, year: 2013, prior_effective_topics: count, floor, topic_id: topicId, existing_member_event_id: link.id, incremental_owner_credit: 0 };
});

const source = {
  id: sourceId,
  title: 'AKB48官方：第5回選抜総選挙最終結果（2013年6月8日）',
  url: 'https://www.akb48.co.jp/news/detailpage/11255',
  published_at: '2013-06-08',
  publication_date_status: 'The official result notice is dated 2013-06-08.',
  retrieved_at: '2026-11-30',
  source_level: 'A_contemporaneous_official_result_notice',
  retrieval_status: 'directly_opened_official_result_notice_2026-11-30',
  observed_via: 'Directly opened the AKB48 official result notice. It identifies the 2013-06-08 final count at Nissan Stadium, lists all 64 final ranks, and shows 指原莉乃 1st, 大島優子 2nd, 渡辺麻友 3rd. The official rules page AKB15-S690 separately specifies four 16-person rank groups and the first 16 as 32nd single selection. No player ballot, purchase, viewing, attendance, or individual vote eligibility is inferred.',
  content_sensitivity: 'public_official_election_result_metadata',
  rights_status: 'Source metadata and concise factual paraphrase only; no full result table, vote counts, photography, video or article text reproduced.',
  claims: [claimId],
};
const claim = {
  id: claimId,
  claim: 'AKB48官方2013年6月8日最終結果公告記錄第五回選拔総選挙在日產體育場開票，並列出第1至64名最終順位；前三名依次為指原莉乃、大島優子、渡辺麻友。官方規則頁將64席分為四組、每組16名，前16名列為32nd單曲選拔。此為公開排名與選拔規則，不是獨立投票人數、玩家投票／購買／出席證據或成員對玩家的私人回應。',
  source_ids: [sourceId, 'AKB15-S690'],
  event_date: '2013-06-08',
  known_since: '2013-06-08',
  valid_from: '2013-06-08',
  valid_to: '2013-06-08',
  date_precision: 'Official result notice dated 2013-06-08 and identifies that day as the final count at Nissan Stadium.',
  verification_status: 'Directly opened contemporaneous AKB48 official result notice and official rules announcement; exact result names/ranks and four-group structure crosschecked.',
  claim_type: 'OFFICIAL_FIFTH_SENBATSU_ELECTION_FINAL_RESULT_AND_RANK_GROUP_RULE',
  module: 'AKB48_GROUP_ELECTION_RESULTS_AND_PLAYER_MEDIA_ENCOUNTER',
  sensitivity: 'normal',
  content_sensitivity: 'public election result and official rules; no player ballot or private relationship inferred',
  rights_status: 'Factual metadata and paraphrase only; do not reproduce the complete source ranking table or vote counts.',
  scope: 'One shared 2013 final-result topic. The result page’s 64 names/ranks strengthen the existing roster record; the eight listed underfloor 1–7期 rows already carry this exact topic in the baseline, so this claim adds zero owner links or floor reduction. 渡辺麻友 remains an unlinked candidate identity under the existing policy.',
};

const appendUnique = (list, value) => list.includes(value) ? list : [...list, value];
const updatedPrimary = {
  ...primary,
  source_ids: appendUnique(primary.source_ids || [], sourceId),
  claim_ids: appendUnique(primary.claim_ids || [], claimId),
  verification_status: 'AKB48 official 2013-06-08 result notice directly confirms the final count at Nissan Stadium, all 64 ranks and top three; AKB official election rules support the four 16-person groups. Existing participant/member-year links are preserved, not counted twice.',
  playability: 'runtime_code_wired_unverified; result-summary player choices added in H888; not runtime or save/replay verified',
  scope_note: `${primary.scope_note || ''} H888 adds a directly opened official result notice for all 64 ranks and the top three; this enriches the existing final-election topic and does not create a second event or new member-year credits. Player reading remains optional and does not imply voting, purchase, viewing, attendance or private member response.`,
};
const updatedOlder = {
  ...older,
  source_ids: appendUnique(older.source_ids || [], sourceId),
  claim_ids: appendUnique(older.claim_ids || [], claimId),
  verification_status: 'Existing 2013 fifth-election result record crosschecked with the directly opened official 64-rank result notice and official election rules; its five-member legacy roster remains a partial subset, not a complete cast.',
  scope_note: `${older.scope_note || ''} H888 links the official 64-rank result notice as corroboration; the existing five-member member_ids list remains a legacy subset and is not expanded or presented as complete.`,
};
const updatedMemberEvents = memberEvents.map((row) => row.topic_group !== topicId || !row.member_year_counted ? row : ({
  ...row,
  source_ids: appendUnique(row.source_ids || [], sourceId),
  claim_ids: appendUnique(row.claim_ids || [], claimId),
  verification_status: `${row.verification_status || ''} H888 also crosschecks the public final rank against the directly opened AKB48 official 64-rank result notice; no new topic or player action is inferred.`.trim(),
  source_enrichment_note: 'AKB15-S2404/C2402 strengthens this existing final-result row. H888 adds no owner assignment because the election topic was already in the effective baseline.',
}));

const crosswalk = {
  schema: 'member-year-owner-topic-crosswalk-1',
  id: 'H888',
  created_at: '2026-11-30',
  status: 'source_checked_static_reconciliation_no_new_owner_credit',
  baseline: {
    artifact: 'H887 H865 effective owner-topic union before H888',
    rows: 1413,
    rows_meeting_floor: 778,
    minimum_assignment_gap_slots: 1210,
    preferred_assignment_gap_slots: 2571,
    known_row_meeting_rate_percent: 55.1,
    priority_2013_rows_below_floor: 22,
    priority_2013_gap_slots: 68,
  },
  event: {
    id: eventId,
    date: '2013-06-08',
    family_id: topicId,
    source_id: sourceId,
    claim_id: claimId,
    official_result_rows: 64,
    underfloor_1_to_7_member_rows_checked: priorOwnerEvidence.length,
    existing_topic_links_confirmed: priorOwnerEvidence.length,
    existing_result_topic_member_rows_enriched: countedRows.length,
    canonical_owner_rows_enriched: exactRows.length,
    new_member_events: 0,
    incremental_owner_links: 0,
    floor_crossings: 0,
    full_member_year_denominator: null,
    overall_completion_percent: null,
  },
  duplicate_screen: {
    existing_underfloor_owner_rows: priorOwnerEvidence,
    conclusion: 'All eight source-resolved underfloor 1–7期 names already had this exact 2013 election result topic in the H887 baseline. Adding a second event/source link as a new topic would double-count; enrich provenance only.',
    渡辺麻友: 'Official result name appears in the group result, but identity remains an existing candidate record; no person owner link is created.',
  },
  owner_credits: [],
  coverage_after: {
    rows: 1413,
    rows_meeting_floor: 778,
    minimum_assignment_gap_slots: 1210,
    preferred_assignment_gap_slots: 2571,
    priority_2013_rows_below_floor: 22,
    priority_2013_gap_slots: 68,
    full_member_year_denominator: null,
    overall_completion_percent: null,
  },
};

if (!write) {
  console.log(JSON.stringify({ source_id: sourceId, claim_id: claimId, event_id: eventId, existing_underfloor_rows: priorOwnerEvidence.length,
    existing_result_member_rows_enriched: countedRows.length, canonical_owner_rows_enriched: exactRows.length, incremental_owner_links: 0, owner_credits: 0, write_required: true }, null, 2));
} else {
  sourceRows.push(source);
  claims.push(claim);
  events[events.findIndex((row) => row.id === eventId)] = updatedPrimary;
  events[events.findIndex((row) => row.id === olderEventId)] = updatedOlder;
  save(sourceFile, sourceRows);
  save(claimsFile, claims);
  save(eventsFile, events);
  save(memberEventsFile, updatedMemberEvents);
  save(crosswalkFile, crosswalk);
  console.log(JSON.stringify({ written: true, source_id: sourceId, claim_id: claimId, events_enriched: 2,
    existing_result_member_rows_enriched: countedRows.length, canonical_owner_rows_enriched: exactRows.length, underfloor_duplicate_links_prevented: priorOwnerEvidence.length,
    new_member_events: 0, incremental_owner_links: 0, floor_crossings: 0 }, null, 2));
}
