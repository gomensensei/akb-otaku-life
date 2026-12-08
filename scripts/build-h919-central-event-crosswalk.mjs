import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const output = chronology + '/member-event-central-event-crosswalk-h919.json';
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
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const eventById = new Map(events.map((row) => [row.id, row]));
const containsDate = (value, date) => {
  const parts = String(value || '').split('/');
  if (parts.length === 1) return parts[0] === date;
  if (parts.length !== 2) return false;
  return parts[0] <= date && date <= parts[1];
};

const rules = new Map([
  ['member_cohort_reveal_stream_candidate', {
    central_event_id: 'akb-2022-17th-theater-reveal-stream',
    evidence_claim_id: 'AKB15-C188',
    anchor_date: '2022-05-04',
  }],
  ['member_named_cohort_runway_and_live_performance', {
    central_event_id: 'akb-2022-17th-tgc-teen-fukuoka',
    evidence_claim_id: 'AKB15-C189',
    anchor_date: '2022-05-08',
  }],
  ['member_named_first_group_magazine_photography', {
    central_event_id: 'akb-2022-17th-first-bomb-gravure',
    evidence_claim_id: 'AKB15-C190',
    anchor_date: '2022-06-09',
  }],
  ['member_first_senbatsu_60th_single', {
    central_event_id: 'akb-2022-60th-single-and-firsts',
    evidence_claim_id: 'AKB15-C197',
    anchor_date: '2022-08-06',
  }],
  ['member_withdrawal_and_activity_end', {
    central_event_id: 'akb-2022-hasegawa-withdrawal',
    evidence_claim_id: 'AKB15-C196',
    anchor_date: '2022-08-28',
  }],
  ['member_named_first_theater_performance', {
    central_event_id: 'akb-2022-17th-theater-first-performance-held',
    evidence_claim_id: 'AKB15-C195',
    anchor_date: '2022-09-04',
  }],
]);

const candidates = memberEvents.filter((row) =>
  String(row.event_date || '').includes('2022') &&
  row.id?.startsWith('akb15-member-2022-') &&
  !row.related_event_id &&
  rules.has(row.kind));
const matches = candidates.map((row) => {
  const rule = rules.get(row.kind);
  const event = eventById.get(rule.central_event_id);
  const claim = claimById.get(rule.evidence_claim_id);
  if (!event || !claim) throw new Error('Missing central event or evidence claim for ' + row.id);
  if (!(row.claim_ids || []).includes(rule.evidence_claim_id) || !(event.claim_ids || []).includes(rule.evidence_claim_id)) {
    throw new Error('Evidence claim is not shared by owner and central event for ' + row.id);
  }
  if (!(row.source_ids || []).some((id) => (claim.source_ids || []).includes(id))) {
    throw new Error('Member event source does not support mapped evidence claim for ' + row.id);
  }
  if (!containsDate(event.event_date, rule.anchor_date) || !containsDate(row.event_date, rule.anchor_date)) {
    throw new Error('Anchor date does not occur in both member and central event ranges for ' + row.id);
  }
  if (!(event.source_ids || []).some((id) => (claim.source_ids || []).includes(id))) {
    throw new Error('Central event source does not support mapped evidence claim for ' + row.id);
  }
  return {
    member_event_id: row.id,
    member_id: row.member_id,
    member_name_ja: row.member_name_ja,
    member_event_kind: row.kind,
    member_event_date: row.event_date,
    central_event_id: rule.central_event_id,
    evidence_claim_id: rule.evidence_claim_id,
    anchor_date: rule.anchor_date,
    match_basis: 'Exact member-event kind and shared claim, with the dated public event included in both source-backed date ranges; static crosswalk only.',
  };
});

if (matches.length !== 43 || new Set(matches.map((row) => row.member_event_id)).size !== 43) {
  throw new Error('Expected 43 unique unresolved H919 central-event links; found ' + matches.length);
}

const packet = {
  schema: 1,
  batch: 'H919',
  status: 'source_claim_date_exact_semantic_crosswalk_research_only',
  purpose: 'Resolve missing central-event links for current 2022 member-event rows without changing canonical rows; leave already linked encore appearances untouched.',
  canonical_ledgers_modified: false,
  member_event_rows_added: 0,
  matches,
  counts: {
    canonical_2022_member_event_rows_matched: matches.length,
    rows_with_preexisting_direct_event_ids_not_rewritten: memberEvents.filter((row) => String(row.event_date || '').includes('2022') && row.id?.startsWith('akb15-member-2022-') && row.related_event_id).length,
    unmatched_supported_rows_in_scope: 0,
  },
  provenance: {
    source_ids: [...new Set(matches.flatMap((match) => {
      const row = memberEvents.find((item) => item.id === match.member_event_id);
      const event = eventById.get(match.central_event_id);
      const claim = claimById.get(match.evidence_claim_id);
      return [...(row?.source_ids || []), ...(event?.source_ids || []), ...(claim?.source_ids || [])];
    }))].sort(),
    claim_ids: [...new Set(matches.map((row) => row.evidence_claim_id))].sort(),
    central_event_ids: [...new Set(matches.map((row) => row.central_event_id))].sort(),
  },
};

if (process.argv.includes('--verify-existing')) {
  const saved = read(output);
  if (JSON.stringify(saved) !== JSON.stringify(packet)) throw new Error('Saved H919 central-event crosswalk differs from a fresh reconstruction.');
  console.log(JSON.stringify({ status: 'H919_central_event_crosswalk_matches', mapped_member_events: matches.length, output }, null, 2));
  process.exit(0);
}
if (!process.argv.includes('--write-once')) throw new Error('Use --write-once or --verify-existing.');
if (fs.existsSync(path.join(root, output))) throw new Error('Refusing to overwrite existing H919 crosswalk: ' + output);
fs.writeFileSync(path.join(root, output), JSON.stringify(packet, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H919_central_event_crosswalk_written_once', mapped_member_events: matches.length, output }, null, 2));
