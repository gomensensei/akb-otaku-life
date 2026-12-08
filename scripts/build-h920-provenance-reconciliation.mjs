import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const output = chronology + '/member-event-provenance-reconciliation-h920.json';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const memberEvents = read(milestones + '/member-events.json');
const events = read(milestones + '/events.json');
const sources = [
  ...read(milestones + '/sources.json'),
  ...read('data/research/2026-10-25-member-events/sources.json'),
];
const claims = [
  ...read(milestones + '/claims.json'),
  ...read('data/research/2026-10-25-member-events/claims.json'),
];
const rows2023 = memberEvents.filter((row) => String(row.event_date || '').includes('2023'));
const eventById = new Map(events.map((row) => [row.id, row]));
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));

const unresolvedEventLinks = rows2023.flatMap((row) => {
  const ids = [row.related_event_id, ...(row.related_event_ids || [])].filter(Boolean);
  return ids.length ? ids.filter((id) => !eventById.has(id)).map((id) => ({ member_event_id: row.id, central_event_id: id })) : [{ member_event_id: row.id, central_event_id: null }];
});
if (rows2023.length !== 149 || unresolvedEventLinks.length) {
  throw new Error('Unexpected current 2023 member-event link coverage: ' + JSON.stringify({ rows: rows2023.length, unresolvedEventLinks }));
}

const soloRow = memberEvents.find((row) => row.id === 'akb15-member-2023-solo-theater-d05fc2cc');
const soloEvent = eventById.get('akb-2023-kashiwagi-solo-theater');
const correctClaim = claimById.get('AKB15-C223');
const recordedClaim = claimById.get('AKB15-C222');
const officialSource = sourceById.get('AKB15-S230');
if (!soloRow || !soloEvent || !correctClaim || !recordedClaim || !officialSource ||
    !(soloRow.related_event_ids || []).includes(soloEvent.id) ||
    !(soloRow.source_ids || []).includes(officialSource.id) || !(correctClaim.source_ids || []).includes(officialSource.id) ||
    !(soloEvent.source_ids || []).includes(officialSource.id) || !(soloEvent.claim_ids || []).includes(correctClaim.id) ||
    (recordedClaim.source_ids || []).includes(officialSource.id)) {
  throw new Error('柏木由紀 solo theater source/claim correction is not supported by the existing ledgers.');
}
const showroomEvent = eventById.get('akb-2023-18th-showroom-and-individual');
const showroomClaim = claimById.get('AKB15-C1185');
const showroomSource = sourceById.get('AKB15-S1193');
if (!showroomEvent || !showroomClaim || !showroomSource ||
    !(showroomEvent.claim_ids || []).includes(showroomClaim.id) ||
    !(showroomClaim.source_ids || []).includes(showroomSource.id) ||
    (showroomEvent.source_ids || []).includes(showroomSource.id)) {
  throw new Error('18期 SHOWROOM event source-list correction is not supported by the existing ledgers.');
}

const packet = {
  schema: 1,
  batch: 'H920',
  status: 'existing_plural_event_links_and_source_bound_provenance_corrections_research_only',
  purpose: 'Normalize existing related_event_ids arrays in the audit and explicitly reconcile source/claim reference mismatches; do not synthesize missing event links or edit canonical rows.',
  canonical_ledgers_modified: false,
  member_event_rows_added: 0,
  synthesized_central_event_links: [],
  event_source_additions: [{
    central_event_id: showroomEvent.id,
    recorded_source_ids: showroomEvent.source_ids,
    added_source_ids: [showroomSource.id],
    supporting_claim_id: showroomClaim.id,
    correction_basis: 'AKB15-C1185 records the April 27 regular SHOWROOM schedule and cites AKB15-S1193; the combined group event already includes claim C1185 but its source_ids list omitted S1193. Keep the raw event row intact and add this existing source only in the H920 audit overlay.',
  }],
  claim_corrections: [{
    member_event_id: soloRow.id,
    member_name_ja: soloRow.member_name_ja,
    recorded_claim_ids: soloRow.claim_ids,
    resolved_claim_ids: [correctClaim.id],
    source_ids: [officialSource.id],
    central_event_id: soloEvent.id,
    correction_basis: 'The existing member-event and central-event rows point to the same official source AKB15-S230, whose claim is AKB15-C223. The member-event row instead points to unrelated AKB15-C222; preserve the recorded ID and apply this explicit audit-only resolution. The announcement publication date and player attendance remain unknown.',
  }],
  counts: {
    source_backed_2023_member_event_rows: rows2023.length,
    rows_with_singular_direct_central_event_reference: rows2023.filter((row) => row.related_event_id).length,
    rows_with_plural_direct_central_event_reference: rows2023.filter((row) => row.related_event_ids?.length).length,
    rows_with_no_existing_central_event_reference: rows2023.filter((row) => !row.related_event_id && !(row.related_event_ids || []).length).length,
    rows_whose_existing_central_event_references_all_resolve: rows2023.filter((row) => [row.related_event_id, ...(row.related_event_ids || [])].filter(Boolean).every((id) => eventById.has(id))).length,
    raw_claim_mismatch_corrections_for_audit_only: 1,
    group_event_source_list_additions_for_audit_only: 1,
  },
};

if (process.argv.includes('--verify-existing')) {
  const saved = read(output);
  if (JSON.stringify(saved) !== JSON.stringify(packet)) throw new Error('Saved H920 provenance reconciliation differs from a fresh reconstruction.');
  console.log(JSON.stringify({ status: 'H920_provenance_reconciliation_matches', member_event_rows: rows2023.length, claim_corrections: 1, output }, null, 2));
  process.exit(0);
}
if (!process.argv.includes('--write-once') && !process.argv.includes('--refresh-unsealed-draft')) throw new Error('Use --write-once, --refresh-unsealed-draft for the unsealed H920 draft, or --verify-existing.');
if (process.argv.includes('--write-once') && fs.existsSync(path.join(root, output))) throw new Error('Refusing to overwrite existing H920 reconciliation: ' + output);
if (process.argv.includes('--refresh-unsealed-draft') && !fs.existsSync(path.join(root, output))) throw new Error('Cannot refresh missing H920 reconciliation draft: ' + output);
fs.writeFileSync(path.join(root, output), JSON.stringify(packet, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: process.argv.includes('--write-once') ? 'H920_provenance_reconciliation_written_once' : 'H920_provenance_reconciliation_draft_refreshed', member_event_rows: rows2023.length, claim_corrections: 1, group_event_source_additions: 1, output }, null, 2));
