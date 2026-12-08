import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const inventoryPath = 'output/h905/annual-inventory-2009-v1.json';
const baselinePath = 'output/h902/h865-opportunity-scan.json';
const crosswalkPath = chronology + '/member-year-owner-topic-crosswalk-h906.json';
const memberEventsPath = milestones + '/member-events.json';
const analyzerPath = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const outDir = 'output/h906';
const prewriteDir = outDir + '/prewrite-2026-12-01';
const postwriteDir = outDir + '/postwrite-2026-12-01';
const manifestPath = outDir + '/write-manifest-2026-12-01.json';
const finalManifestPath = postwriteDir + '/manifest.json';
const writeMode = process.argv.includes('--write');
const finalizeMode = process.argv.includes('--finalize-postwrite');
const recoverMode = process.argv.includes('--recover-after-h865');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const writeJsonExclusive = (file, value) => fs.writeFileSync(path.join(root, file), JSON.stringify(value, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' });

const topicPlans = [
  {
    event_id: 'akb-2009-10nen-sakura-single-release', event_family_id: 'akb-2009-11th-single-release-family',
    topic_id: 'akb_2009_11th_single_10nen_sakura_release', event_date: '2009-03-04',
    source_ids: ['AKB15-S1232'], claim_ids: ['AKB15-C1228'], title_ja: '11th single「10年桜」',
    source_limit: 'Official catalogue and product record confirm the AKB48 release date and editions. Shared owner links mean group-year history only, not selection, recording, performance, purchase, listening, or contemporaneous awareness.'
  },
  {
    event_id: 'akb-2009-tears-surprise-single-release', event_family_id: 'akb-2009-12th-single-release-family',
    topic_id: 'akb_2009_12th_single_namida_surprise_release', event_date: '2009-06-24',
    source_ids: ['AKB15-S1241'], claim_ids: ['AKB15-C1234'], title_ja: '12th single「涙サプライズ！」',
    source_limit: 'Official catalogue confirms the regular and theatre editions and release date. The year-level group-context link does not imply a particular member selection, edition purchase, vote eligibility, or player access.'
  },
  {
    event_id: 'akb-2009-13th-single-release-catalogue', event_family_id: 'akb-2009-13th-single-release-family',
    topic_id: 'akb_2009_13th_single_iwake_maybe_release', event_date: '2009-08-26',
    source_ids: ['AKB15-S2178'], claim_ids: ['AKB15-C2287'], title_ja: '13th single「言い訳Maybe」',
    source_limit: 'Current official discography lists the numbered single and release date. No member selection, recording, performance, purchase, listening, or player access is inferred.'
  },
  {
    event_id: 'akb-2009-river-release-day-daily-chart', event_family_id: 'akb-2009-14th-single-release-family',
    topic_id: 'akb_2009_14th_single_river_release', event_date: '2009-10-21',
    source_ids: ['AKB15-S500'], claim_ids: ['AKB15-C485'], title_ja: '14th single「RIVER」發售／初日榜報道',
    source_limit: 'The contemporaneous chart report identifies the October 21 release and separately reports the October 22 daily-chart result. This topic is the release family; it does not create extra member-specific sales or a weekly-chart result.'
  }
];

const newMemberEvents = [
  {
    id: 'akb15-member-h906-2009-10nen-sakura-selection-jurina', generation: null, cohort: 'SKE48 1期',
    member_id: 'akb-person:d6bade0931c7', member_name_ja: '松井珠理奈', event_date: '2009-03-04',
    known_since: '2009-02-24', kind: 'named_ske48_member_in_akb48_11th_single_selection',
    topic_group: 'akb_2009_11th_single_10nen_sakura_release',
    related_event_id: 'akb-2009-10nen-sakura-single-release',
    related_event_ids: ['akb-2009-10nen-sakura-single-release'],
    source_ids: ['AKB15-S2331', 'AKB15-S1232'], claim_ids: ['AKB15-C2328', 'AKB15-C1228'],
    verification_status: 'Contemporaneous ORICON preview names 松井珠理奈 as one of two SKE48 additions to the 20-person selection; the official catalogue confirms the AKB48 single release. Preserve her SKE48 1期 identity and do not add an AKB48 2009 member-year.',
    content_sensitivity: 'public_cross_group_release_selection_metadata; no private response or fan relationship inferred',
    member_year_counted: true, research_target_tier: 'general_member_year',
    participation_role: 'Named SKE48 member in the 11th AKB48 single selection; selection/release topic only.',
    date_precision: 'ORICON preview published 2009-02-24; release date 2009-03-04.',
    playability: 'research_only; a fictional player may encounter the release announcement, hear the title later, defer, or miss it. No player knowledge, purchase, attendance, recording-session presence, or member response is inferred; no runtime trigger is implemented.',
    scope_note: 'Count this once in Matsui Jurina’s SKE48 1期 2009 member-year. Do not map her to AKB48 generation numbering or treat selection as proof of recording attendance or a player’s access.'
  },
  {
    id: 'akb15-member-h906-2009-ske-tsuyoki-mono-yo-jurina-vocal-credit', generation: null, cohort: 'SKE48 1期',
    member_id: 'akb-person:d6bade0931c7', member_name_ja: '松井珠理奈', event_date: '2009-08-05',
    known_since: '2009-08-05', kind: 'member_named_in_official_ske48_first_single_vocal_credit',
    topic_group: 'ske_2009_tsuyoki_mono_yo_first_single_vocalist_credit',
    related_event_id: 'ske48-tsuyoki-mono-yo-national-cd-debut-and-event-windows-2009',
    related_event_ids: ['ske48-tsuyoki-mono-yo-national-cd-debut-and-event-windows-2009'],
    source_ids: ['AKB15-S2156'], claim_ids: ['AKB15-C2268'],
    verification_status: 'SKE48 official discography lists 松井珠理奈 among the 11 Team S singers for the first single 「強き者よ」 and gives the release date. This verifies a public release credit, not recording-session attendance.',
    content_sensitivity: 'public_group_release_and_named_vocal_credit; no private response or fan relationship inferred',
    member_year_counted: true, research_target_tier: 'general_member_year',
    participation_role: 'One of the Team S vocalists listed for SKE48’s first single 「強き者よ」.',
    date_precision: 'Official product catalogue release date: 2009-08-05.',
    playability: 'research_only; a fictional player may hear a song, see a local release notice, encounter the release later, or skip it. No player listening, purchase, event eligibility, or member-player interaction is inferred; no runtime trigger is implemented.',
    scope_note: 'One official vocalist credit and one SKE48 release topic. The catalogue’s displayed tax-inclusive price fields conflict; this record does not use a price or infer a player purchase.'
  }
];

const coverage = read(chronology + '/member-year-coverage.json');
const inventory = read(inventoryPath);
const baseline = read(baselinePath);
const sources = read(milestones + '/sources.json');
const claims = read(milestones + '/claims.json');
const events = read(milestones + '/events.json');
const memberEvents = read(memberEventsPath);
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const eventById = new Map(events.map((row) => [row.id, row]));
const yearRowByName = new Map(inventory.member_year_rows.map((row) => [row.name_ja, row]));
const priority = baseline.priority_deficits_by_year['2009'];
assert(inventory.year === 2009 && inventory.member_year_rows.length === 60, 'H905 bounded year baseline changed.');
assert(priority && priority.rows === 33 && priority.gap_slots === 82, 'Expected H865 2009 early-cohort baseline of 33 rows / 82 slots.');
assert(topicPlans.length === 4 && new Set(topicPlans.map((row) => row.topic_id)).size === 4, 'H906 must review four distinct single-release topics.');

for (const plan of topicPlans) {
  const event = eventById.get(plan.event_id);
  assert(event && event.event_date === plan.event_date, 'Event/date mismatch: ' + plan.event_id);
  for (const id of plan.source_ids) assert(sourceById.has(id) && (event.source_ids || []).includes(id), 'Source is not attached to event: ' + plan.event_id + ' -> ' + id);
  for (const id of plan.claim_ids) {
    const claim = claimById.get(id);
    assert(claim && (event.claim_ids || []).includes(id), 'Claim is not attached to event: ' + plan.event_id + ' -> ' + id);
    assert(plan.source_ids.some((sourceId) => (claim.source_ids || []).includes(sourceId)), 'Claim/source overlap failed: ' + id);
  }
}

for (const record of newMemberEvents) {
  const event = eventById.get(record.related_event_id);
  assert(event && String(event.event_date || '').startsWith('2009'), 'New member-event central event missing/year mismatch: ' + record.id);
  const stored = memberEvents.find((row) => row.id === record.id);
  if (stored) assert((finalizeMode || recoverMode) && JSON.stringify(stored) === JSON.stringify(record), 'Duplicate or changed member-event id: ' + record.id);
  assert(!memberEvents.some((row) => row.id !== record.id && row.member_id === record.member_id && row.topic_group === record.topic_group && Number(String(row.event_date || '').slice(0, 4)) === 2009), 'Duplicate owner/topic member-event: ' + record.id);
  for (const id of record.source_ids) assert(sourceById.has(id) && (event.source_ids || []).includes(id), 'New member-event source mismatch: ' + record.id + ' -> ' + id);
  for (const id of record.claim_ids) {
    const claim = claimById.get(id);
    assert(claim && (event.claim_ids || []).includes(id), 'New member-event claim mismatch: ' + record.id + ' -> ' + id);
    assert(record.source_ids.some((sourceId) => (claim.source_ids || []).includes(sourceId)), 'New member-event claim/source overlap failed: ' + record.id);
  }
}

const owners = priority.names.map((label) => {
  const split = label.lastIndexOf(':');
  const name = label.slice(0, split);
  const [beforeText, floorText] = label.slice(split + 1).split('/');
  const row = yearRowByName.get(name);
  assert(row && row.cohort_label && /^([1-7])期$/.test(row.cohort_label), 'H906 scope includes only known 1–7期 underfloor rows: ' + name);
  assert(Number(beforeText) === row.known_distinct_topics && Number(floorText) === 5, 'Baseline count mismatch for ' + name);
  return row;
});
assert(owners.length === 33 && new Set(owners.map((row) => row.member_id)).size === 33, 'H906 owner set must be 33 unique identities.');

const ownerCredits = [];
for (const plan of topicPlans) {
  const event = eventById.get(plan.event_id);
  for (const owner of owners) {
    if (owner.topic_ids.includes(plan.topic_id)) continue;
    ownerCredits.push({
      member_id: owner.member_id, member_year_id: owner.member_year_id, year: 2009,
      name_ja: owner.name_ja, cohort_label: owner.cohort_label,
      existing_topic_count: owner.known_distinct_topics, target_floor: 5,
      after_topic_count: owner.known_distinct_topics + new Set([...owner.topic_ids, ...topicPlans.map((row) => row.topic_id)]).size - owner.topic_ids.length,
      event_id: plan.event_id, event_family_id: plan.event_family_id,
      topic_id: plan.topic_id, event_date: plan.event_date,
      source_ids: plan.source_ids, claim_ids: plan.claim_ids,
      identity_source_ids: [], identity_claim_ids: [],
      credit_scope: 'cohort_group_context_not_personal_participation',
      credit_basis: 'One of AKB48’s four source-confirmed 2009 numbered-single releases, indexed as year-level group-history context for a currently evidenced 1–7期 member-year below the nonmandatory five-topic reference. This link does not claim the person was selected, recorded, performed, purchased, listened, or knew the release at the time. The story can be discovered later or skipped.'
    });
    assert(event && owner.member_year_id.endsWith('@2009'), 'Unexpected owner/event year.');
  }
}
assert(new Set(ownerCredits.map((row) => row.member_id + '@2009|' + row.topic_id)).size === ownerCredits.length, 'Duplicate owner-topic assignment in H906.');
const afterByMember = new Map(owners.map((owner) => [owner.member_id, new Set(owner.topic_ids)]));
for (const row of ownerCredits) afterByMember.get(row.member_id).add(row.topic_id);
assert([...afterByMember].every(([id, topics]) => topics.size >= 5), 'H906 leaves a 1–7期 priority member-year below five topics.');

const sourceHashes = [inventoryPath, baselinePath, chronology + '/member-year-coverage.json', milestones + '/events.json', milestones + '/member-events.json', milestones + '/sources.json', milestones + '/claims.json', analyzerPath]
  .map((file) => ({ file, sha256: sha(file) }));
const currentEventArrays = memberEvents;
const expectedRows = newMemberEvents.map((row) => ({ ...row }));
const crosswalk = {
  schema: 1, batch: 'H906', created_at: '2026-12-01', status: 'research_only_2009_single_release_group_context_and_named_ske48_work', year: 2009,
  candidate_event_families_reviewed: 4, distinct_topics_reviewed: 4,
  distinct_owner_topic_links_added: ownerCredits.length,
  new_sources_added: 0, new_claims_added: 0, new_central_events_added: 0,
  new_member_events_added: newMemberEvents.length, new_member_year_rows_added: 0,
  new_event_families_added: 0,
  evidence_scope: 'Reuse four existing source-backed AKB48 numbered-single release events as explicitly shared group context for the 33 current 1–7期 H865 priority rows below floor. Add two individually named, source-backed public-work records to 松井珠理奈’s existing SKE48 1期 2009 member-year: the 10年桜 selection and the official 強き者よ vocal credit. These are research overlays; no private/player exposure or individual participation is inferred for shared single contexts.',
  baseline: {
    h865_known_member_year_rows: baseline.baseline.rows,
    h865_rows_meeting_reference: baseline.baseline.rows_meeting_floor,
    h865_minimum_gap_slots: baseline.baseline.minimum_assignment_gap_slots,
    h865_preferred_gap_slots: baseline.baseline.preferred_assignment_gap_slots,
    year_2009_priority_underfloor_rows: priority.rows, year_2009_priority_gap_slots: priority.gap_slots,
    year_2009_priority_names: priority.names
  },
  topics: topicPlans.map((plan) => ({
    event_id: plan.event_id, related_event_ids: eventById.get(plan.event_id).related_event_ids || [],
    event_family_id: plan.event_family_id, topic_id: plan.topic_id, event_date: plan.event_date,
    title_ja: plan.title_ja, source_ids: plan.source_ids, claim_ids: plan.claim_ids,
    linked_owner_names: owners.map((row) => row.name_ja),
    credit_scope: 'cohort_group_context_not_personal_participation', source_limit: plan.source_limit
  })),
  owner_credits: ownerCredits,
  named_member_work_added: newMemberEvents.map((row) => ({
    member_event_id: row.id, member_id: row.member_id, member_year_id: row.member_id + '@2009',
    name_ja: row.member_name_ja, cohort_label: row.cohort,
    event_id: row.related_event_id, topic_id: row.topic_group, event_date: row.event_date,
    source_ids: row.source_ids, claim_ids: row.claim_ids,
    credit_scope: 'named_public_work_not_private_interaction', role: row.participation_role
  })),
  reference_floor_is_nonmandatory: true,
  low_activity_or_unverified_absence_forced: false,
  full_member_year_denominator_complete: false,
  overall_completion_percent: null,
  source_hashes: sourceHashes
};

if (finalizeMode) {
  assert(writeMode === false, 'Finalize mode is read-only and must not be combined with --write.');
  assert(fs.existsSync(path.join(root, crosswalkPath)) && fs.existsSync(path.join(root, outDir + '/h865-opportunity-scan.json')), 'Run the one-time writer and H865 analyzer first.');
  assert(!fs.existsSync(path.join(root, finalManifestPath)), 'Refusing to overwrite H906 postwrite manifest.');
  const tracked = [crosswalkPath, memberEventsPath, analyzerPath, 'output/h906/h865-opportunity-scan.json', 'docs/research/akb-2009-full-year-inventory-and-single-context-h906.md', 'docs/qa/h906-2009-single-context-static-acceptance.md', 'config/qa/content-budget-matrix.json', 'config/qa/history-interaction-matrix.json', 'SOURCE_INVENTORY.md', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'AGENTS.md'];
  const files = tracked.filter((file) => fs.existsSync(path.join(root, file))).map((file) => ({ file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) }));
  fs.mkdirSync(path.join(root, postwriteDir), { recursive: true });
  writeJsonExclusive(finalManifestPath, { batch: 'H906', created_at: '2026-12-01', files });
  console.log(JSON.stringify({ batch: 'H906', mode: 'finalize_postwrite', files: files.length, manifest: finalManifestPath }, null, 2));
  process.exit(0);
}

if (recoverMode) {
  assert(writeMode === false, 'Recovery mode is exclusive; do not combine with --write.');
  assert(fs.existsSync(path.join(root, prewriteDir)) && fs.existsSync(path.join(root, crosswalkPath)), 'Missing H906 prewrite archive or crosswalk.');
  assert(!fs.existsSync(path.join(root, manifestPath)) && !fs.existsSync(path.join(root, outDir + '/h865-opportunity-scan.json')), 'Refusing to overwrite H906 recovery outputs.');
  const storedCrosswalk = read(crosswalkPath);
  assert(storedCrosswalk.batch === 'H906' && storedCrosswalk.owner_credits.length === ownerCredits.length, 'Stored H906 crosswalk does not match the 131-link bounded plan.');
  assert(newMemberEvents.every((row) => memberEvents.some((stored) => stored.id === row.id && JSON.stringify(stored) === JSON.stringify(row))), 'One or more H906 named member-work rows are absent or changed.');
  const archiveMemberEvents = prewriteDir + '/member-events.json';
  const archiveAnalyzer = prewriteDir + '/analyze-h865-early-cohort-opportunities.mjs';
  assert(sha(archiveMemberEvents) === storedCrosswalk.source_hashes.find((row) => row.file === memberEventsPath)?.sha256, 'Prewrite member-event archive does not match the crosswalk input hash.');
  assert(sha(archiveAnalyzer) === storedCrosswalk.source_hashes.find((row) => row.file === analyzerPath)?.sha256, 'Prewrite analyzer archive does not match the crosswalk input hash.');
  for (const input of storedCrosswalk.source_hashes) {
    if (input.file === memberEventsPath || input.file === analyzerPath) continue;
    assert(sha(input.file) === input.sha256, 'H906 crosswalk input changed after the partial write: ' + input.file);
  }
  const after = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerPath)], { cwd: root, encoding: 'utf8' }));
  assert(after.baseline.rows_meeting_floor === baseline.baseline.rows_meeting_floor + 33 && after.baseline.rows === baseline.baseline.rows, 'H906 H865 global after-state mismatch.');
  const remaining = after.priority_deficits_by_year['2009'] || { rows: 0, gap_slots: 0 };
  assert(remaining.rows === 0 && remaining.gap_slots === 0, 'H906 expected 2009 early-cohort gap to be zero.');
  const scanFile = outDir + '/h865-opportunity-scan.json';
  writeJsonExclusive(scanFile, after);
  const snapshots = [memberEventsPath, analyzerPath].map((file) => {
    const archive = prewriteDir + '/' + path.basename(file);
    return { file, archive, bytes: fs.statSync(path.join(root, archive)).size, sha256: sha(archive), archive_sha256: sha(archive) };
  });
  const manifest = {
    batch: 'H906', created_at: '2026-12-01', status: 'recovered_after_static_h865_success',
    scope: '131 source-checked shared single-release context owner credits and two named SKE48 public-work records; zero new source, claim, central event, or member-year rows.',
    prewrite: snapshots, crosswalk: { file: crosswalkPath, sha256: sha(crosswalkPath) },
    member_events: { file: memberEventsPath, before_sha256: sha(archiveMemberEvents), after_sha256: sha(memberEventsPath), rows_added: newMemberEvents.map((row) => row.id) },
    analyzer: { file: analyzerPath, before_sha256: sha(archiveAnalyzer), after_sha256: sha(analyzerPath) },
    h865_after: { rows_meeting_floor: after.baseline.rows_meeting_floor, known_rows: after.baseline.rows, minimum_gap: after.baseline.minimum_assignment_gap_slots, preferred_gap: after.baseline.preferred_assignment_gap_slots, year_2009: remaining },
    owner_links_added: storedCrosswalk.owner_credits.length, member_event_rows_added: newMemberEvents.length,
    new_sources: 0, new_claims: 0, new_events: 0, new_member_year_rows: 0, runtime_verified: false
  };
  writeJsonExclusive(manifestPath, manifest);
  console.log(JSON.stringify({ batch: 'H906', mode: 'recover_after_h865', owner_links: manifest.owner_links_added, named_member_work_rows: manifest.member_event_rows_added, h865_rows_meeting_floor: after.baseline.rows_meeting_floor, known_rows: after.baseline.rows, remaining_2009_rows: remaining.rows, remaining_2009_slots: remaining.gap_slots, inventory: scanFile, manifest: manifestPath }, null, 2));
  process.exit(0);
}

if (writeMode) {
  assert(!fs.existsSync(path.join(root, prewriteDir)) && !fs.existsSync(path.join(root, manifestPath)), 'Refusing to overwrite H906 prewrite archive or write manifest.');
  assert(!fs.existsSync(path.join(root, crosswalkPath)), 'Refusing to overwrite existing H906 crosswalk.');
  const analyzerText = fs.readFileSync(path.join(root, analyzerPath), 'utf8');
  assert(analyzerText.includes("h901, h902].filter(Boolean)"), 'Expected H865 analyzer crosswalk list not found.');
  assert(!analyzerText.includes('h906'), 'H906 is already referenced by the H865 analyzer.');
  const currentIds = new Set(currentEventArrays.map((row) => row.id));
  for (const row of expectedRows) assert(!currentIds.has(row.id), 'Refusing duplicate new member-event ' + row.id);
  fs.mkdirSync(path.join(root, prewriteDir), { recursive: true });
  const snapshotFiles = [memberEventsPath, analyzerPath];
  const snapshots = snapshotFiles.map((file) => {
    const dest = prewriteDir + '/' + path.basename(file);
    fs.copyFileSync(path.join(root, file), path.join(root, dest), fs.constants.COPYFILE_EXCL);
    return { file, archive: dest, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file), archive_sha256: sha(dest) };
  });
  assert(snapshots.every((row) => row.sha256 === row.archive_sha256), 'H906 prewrite snapshot hash mismatch.');
  writeJsonExclusive(crosswalkPath, crosswalk);
  const memberEventsTemp = path.join(root, memberEventsPath + '.h906-tmp');
  fs.writeFileSync(memberEventsTemp, JSON.stringify([...memberEvents, ...newMemberEvents], null, 2) + '\n', 'utf8');
  fs.renameSync(memberEventsTemp, path.join(root, memberEventsPath));
  const patchedAnalyzer = analyzerText
    .replace("const h902 = fs.existsSync(path.join(root, h902Path)) ? read(h902Path) : null;", "const h902 = fs.existsSync(path.join(root, h902Path)) ? read(h902Path) : null;\nconst h906Path = chronology + '/member-year-owner-topic-crosswalk-h906.json';\nconst h906 = fs.existsSync(path.join(root, h906Path)) ? read(h906Path) : null;")
    .replace('h901, h902].filter(Boolean)', 'h901, h902, h906].filter(Boolean)')
    .replace('h889, h898, h899, h900].filter(Boolean)', 'h889, h898, h899, h900, h906].filter(Boolean)');
  assert(patchedAnalyzer !== analyzerText && patchedAnalyzer.includes('h906'), 'Failed to add H906 to the H865 analyzer.');
  const analyzerTemp = path.join(root, analyzerPath + '.h906-tmp');
  fs.writeFileSync(analyzerTemp, patchedAnalyzer, 'utf8');
  fs.renameSync(analyzerTemp, path.join(root, analyzerPath));
  const after = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerPath)], { cwd: root, encoding: 'utf8' }));
  assert(after.baseline.rows_meeting_floor === baseline.baseline.rows_meeting_floor + 33, 'Expected 33 floor crossings in H865 after-state.');
  assert(after.baseline.rows === baseline.baseline.rows, 'H906 must not add member-year denominator rows.');
  const remaining = after.priority_deficits_by_year['2009'] || { rows: 0, gap_slots: 0 };
  assert(remaining.rows === 0 && remaining.gap_slots === 0, 'H906 should close the 2009 early-cohort floor using the four existing release topics.');
  const scanTemp = path.join(root, outDir + '/h865-opportunity-scan.json.h906-tmp');
  fs.writeFileSync(scanTemp, JSON.stringify(after, null, 2) + '\n', 'utf8');
  fs.renameSync(scanTemp, path.join(root, outDir + '/h865-opportunity-scan.json'));
  const manifest = {
    batch: 'H906', created_at: '2026-12-01', status: 'written_once_research_only',
    scope: 'Add ' + ownerCredits.length + ' source-checked shared single-release context owner credits and two named SKE48 public-work records. No sources, claims, central events, or member-years added.',
    prewrite: snapshots, crosswalk: { file: crosswalkPath, sha256: sha(crosswalkPath) },
    member_events: { file: memberEventsPath, before_sha256: snapshots.find((row) => row.file === memberEventsPath).sha256, after_sha256: sha(memberEventsPath), rows_added: newMemberEvents.map((row) => row.id) },
    analyzer: { file: analyzerPath, before_sha256: snapshots.find((row) => row.file === analyzerPath).sha256, after_sha256: sha(analyzerPath) },
    h865_after: { rows_meeting_floor: after.baseline.rows_meeting_floor, known_rows: after.baseline.rows, minimum_gap: after.baseline.minimum_assignment_gap_slots, preferred_gap: after.baseline.preferred_assignment_gap_slots, year_2009: after.priority_deficits_by_year['2009'] || { rows: 0, gap_slots: 0 } },
    owner_links_added: ownerCredits.length, member_event_rows_added: newMemberEvents.length,
    new_sources: 0, new_claims: 0, new_events: 0, new_member_year_rows: 0,
    runtime_verified: false
  };
  writeJsonExclusive(manifestPath, manifest);
}

const unresolved = ownerCredits.filter((row) => !eventById.has(row.event_id) || !row.source_ids.every((id) => sourceById.has(id)) || !row.claim_ids.every((id) => claimById.has(id)));
assert(unresolved.length === 0, 'Unresolved H906 owners: ' + unresolved.length);
const afterOutput = writeMode ? read(outDir + '/h865-opportunity-scan.json') : null;
console.log(JSON.stringify({
  batch: 'H906', mode: writeMode ? 'write_once' : 'read_only_plan',
  priority_rows: owners.length, priority_gap_slots_before: priority.gap_slots,
  existing_single_topics_reviewed: topicPlans.length, distinct_shared_owner_links: ownerCredits.length,
  named_member_work_rows_planned: newMemberEvents.length,
  remaining_h865_2009_underfloor_rows: afterOutput?.priority_deficits_by_year['2009']?.rows ?? null,
  remaining_h865_2009_gap_slots: afterOutput?.priority_deficits_by_year['2009']?.gap_slots ?? null,
  runtime_verified: false
}, null, 2));
