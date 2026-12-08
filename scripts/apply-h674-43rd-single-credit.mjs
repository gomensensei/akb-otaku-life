import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const apply = process.argv.includes('--apply');
const paths = {
  events: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  overrides: 'data/research/2026-10-25-member-chronology/member-year-evidence-overrides.json',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const expectedNames = [
  '板野友美', '大島優子', '篠田麻里子', '高橋みなみ', '前田敦子',
  '入山杏奈', '柏木由紀', '加藤玲奈', '木﨑ゆりあ', '北原里英', '小嶋陽菜', '指原莉乃',
  '島崎遥香', '松井珠理奈', '峯岸みなみ', '宮澤佐江', '宮脇咲良', '向井地美音', '山本彩', '横山由依', '渡辺麻友',
];
const productTopic = '2016_43rd_kimi_wa_melody_title_track_shared_credit';
const events = read(paths.events);
const coverage = read(paths.coverage);
const overrides = read(paths.overrides);
const eventRows = events.filter((row) => row.topic_group === productTopic && row.event_date === '2016-03-09');
const actualNames = eventRows.map((row) => row.member_name_ja).sort((a, b) => a.localeCompare(b, 'ja'));
const wantedNames = [...expectedNames].sort((a, b) => a.localeCompare(b, 'ja'));
if (eventRows.length !== 21 || JSON.stringify(actualNames) !== JSON.stringify(wantedNames)) {
  throw new Error(`Expected the official 21-name title-track credit crosswalk; found ${eventRows.length} rows.`);
}
for (const row of eventRows) {
  if (!row.member_id || !row.source_ids?.includes('AKB15-S1120') || !row.claim_ids?.includes('AKB15-C1112')) {
    throw new Error(`Incomplete source/identity link for ${row.member_name_ja}.`);
  }
  if (!coverage.members.some((member) => member.id === row.member_id && member.name_ja === row.member_name_ja)) {
    throw new Error(`No canonical identity row for ${row.member_name_ja} (${row.member_id}).`);
  }
}

const byCoverageId = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));
const overrideById = new Map(overrides.records.map((row) => [row.id, row]));
const addedFact = (sourceIds, claimIds, status, interpretation, dateValue) => ({
  fact_type: 'date_specific_public_activity_presence',
  date_value: dateValue,
  source_ids: sourceIds,
  claim_ids: claimIds,
  status,
  interpretation,
});
const factFor43rd = addedFact(
  ['AKB15-S1120'],
  ['AKB15-C1112'],
  'KING RECORDS lists this member by name among the「君はメロディー」All Stars singers and dates the product 2016-03-09; this establishes a public product credit only, not recording-session or event attendance.',
  'One shared title-track product-credit topic. For a former member, this records a 2016 credited work only and does not imply AKB48 membership, continuous activity, or a private interaction.',
  '2016-03-09',
);
const dedupe = (items, key) => [...new Map(items.map((item) => [key(item), item])).values()];
const sourceIdsOfFacts = (facts) => facts.flatMap((fact) => fact.source_ids ?? []);
const claimIdsOfFacts = (facts) => facts.flatMap((fact) => fact.claim_ids ?? []);
const memberById = new Map(coverage.members.map((member) => [member.id, member]));
const initialOverrideCount = overrides.records.length;
const newlyCreatedOverrideIds = new Set();

function mergeOverride({ memberId, name, year, currentRow, extraTopicIds = [], extraFacts = [] }) {
  const id = `${memberId}@${year}`;
  const previous = overrideById.get(id);
  if (!previous) newlyCreatedOverrideIds.add(id);
  const member = memberById.get(memberId);
  const cohort = currentRow?.cohort_label ?? previous?.cohort_label ?? member?.cohort_labels?.[0];
  if (!cohort) throw new Error(`Cannot choose the existing shared roster path for ${name} (${id}).`);
  const facts = dedupe([
    ...(previous?.supporting_date_facts ?? []),
    ...(currentRow?.supporting_date_facts ?? []),
    ...extraFacts,
  ], (fact) => `${fact.fact_type}|${fact.date_value}|${[...(fact.source_ids ?? [])].sort().join(',')}|${[...(fact.claim_ids ?? [])].sort().join(',')}`);
  const topics = [...new Set([
    ...(previous?.counted_topic_ids ?? []),
    ...(currentRow?.counted_topic_ids ?? []),
    ...extraTopicIds,
  ])];
  const sources = [...new Set([
    ...(previous?.source_ids ?? []),
    ...(currentRow?.interval_source_ids ?? []),
    ...sourceIdsOfFacts(facts),
  ])].sort();
  const record = {
    ...(previous ?? {}),
    id,
    member_id: memberId,
    name_ja: name,
    year,
    cohort_label: cohort,
    coverage_status: previous?.coverage_status ?? currentRow?.coverage_status ?? 'source_supported_date_specific_public_activity_year; no continuous interval inferred',
    source_ids: sources,
    membership_intervals_verified: previous?.membership_intervals_verified ?? [],
    counted_topic_ids: topics,
    supporting_date_facts: facts,
    continuity_inference: false,
  };
  overrideById.set(id, record);
  return record;
}

const changedCounts = { already_counted_credit_rows: 0, promoted_credit_rows: 0, new_member_year_rows: 0, existing_member_year_rows: 0 };
for (const row of eventRows) {
  const id = `${row.member_id}@2016`;
  const currentRow = byCoverageId.get(id);
  const wasCounted = row.member_year_counted === true;
  mergeOverride({
    memberId: row.member_id,
    name: row.member_name_ja,
    year: 2016,
    currentRow,
    extraTopicIds: [productTopic],
    extraFacts: [factFor43rd],
  });
  row.member_year_counted = true;
  row.verification_status = 'Official KING RECORDS product page names this member among the「君はメロディー」All Stars singers and confirms the 2016-03-09 release; dated product credit only, with no recording date, attendance, or continuous AKB48 membership inferred.';
  if (wasCounted) changedCounts.already_counted_credit_rows += 1;
  else changedCounts.promoted_credit_rows += 1;
  if (currentRow) changedCounts.existing_member_year_rows += 1;
  else changedCounts.new_member_year_rows += 1;
}

// Reconcile earlier promotions and an existing sourced point-year slice into
// the preservation ledger before rebuilding the canonical coverage table.
const preexistingRowsToReconcile = [
  { member_id: 'akb-person:952eeb36702b', name: '島崎遥香', year: 2016 },
  { member_id: 'akb-candidate:g3-watanabe-mayu', name: '渡辺麻友', year: 2013 },
  { member_id: 'akb-person:765c39dc4362', name: '山内瑞葵', year: 2020 },
  { member_id: 'akb-person:d6bade0931c7', name: '松井珠理奈', year: 2021 },
];
for (const promotion of preexistingRowsToReconcile) {
  const currentRow = byCoverageId.get(`${promotion.member_id}@${promotion.year}`);
  if (!currentRow) throw new Error(`H673 coverage row is missing: ${promotion.member_id}@${promotion.year}`);
  mergeOverride({
    memberId: promotion.member_id,
    name: promotion.name,
    year: promotion.year,
    currentRow,
    extraTopicIds: currentRow.counted_topic_ids,
    extraFacts: currentRow.supporting_date_facts,
  });
}

overrides.records = [...overrideById.values()].sort((a, b) => a.year - b.year || a.id.localeCompare(b.id));
overrides.counts.preserved_member_year_slices = overrides.records.length;
overrides.updated_at = '2026-11-22';
overrides.scope = `${overrides.scope} H673 promotions and H674 dated official 43rd-single product credits are reconciled into this source-preservation ledger; these product credits do not extend membership intervals.`;

const result = {
  batch: 'H674',
  official_title_track_credit_names: eventRows.length,
  already_counted_credit_rows: changedCounts.already_counted_credit_rows,
  newly_counted_credit_rows: changedCounts.promoted_credit_rows,
  existing_member_year_rows: changedCounts.existing_member_year_rows,
  new_date_specific_member_year_rows: changedCounts.new_member_year_rows,
  preexisting_sourced_rows_reconciled: preexistingRowsToReconcile.length,
  initial_override_rows: initialOverrideCount,
  newly_created_override_rows: newlyCreatedOverrideIds.size,
  new_override_ids: [...newlyCreatedOverrideIds].sort(),
  override_rows: overrides.records.length,
  runtime_changed: false,
  mode: apply ? 'apply' : 'dry-run',
};

if (apply) {
  const backupDir = resolve(root, 'output/r15/backups/H674-2026-11-22-pre-generator');
  if (existsSync(backupDir)) throw new Error(`Refusing to overwrite existing backup ${backupDir}`);
  mkdirSync(backupDir, { recursive: true });
  for (const relativePath of [paths.events, paths.overrides, paths.coverage, 'data/research/2026-10-25-member-chronology/member-roster-register.json', 'output/r15-summary.json', 'docs/research/akb-member-generation-coverage.md']) {
    const destination = resolve(backupDir, relativePath.replaceAll('/', '__'));
    copyFileSync(resolve(root, relativePath), destination);
  }
  write(paths.events, events);
  write(paths.overrides, overrides);
}

console.log(JSON.stringify(result, null, 2));
