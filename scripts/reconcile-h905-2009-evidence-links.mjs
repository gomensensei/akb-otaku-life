import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const milestoneDir = 'data/research/2026-10-25-akb-milestones';
const eventFile = milestoneDir + '/member-events.json';
const stamp = '2026-12-01';
const prewriteDir = 'output/h905/prewrite-' + stamp;
const manifestFile = 'output/h905/member-event-link-manifest-' + stamp + '.json';
const assignments = [
  { member_event_id: 'akb15-member-2009-election-appeal-akimoto-sayaka', claim_ids: ['AKB15-C494'], event_id: 'akb-2009-election-first-appeal-stream-system-recovered' },
  { member_event_id: 'akb15-member-2009-election-appeal-itano-tomomi', claim_ids: ['AKB15-C494'], event_id: 'akb-2009-election-first-appeal-stream-system-recovered' },
  { member_event_id: 'akb15-member-2009-election-appeal-urano-kazumi', claim_ids: ['AKB15-C494'], event_id: 'akb-2009-election-first-appeal-stream-system-recovered' },
  { member_event_id: 'akb15-member-2009-japan-expo-kojima-press-conference', claim_ids: ['AKB15-C488'], event_id: 'akb-2009-japan-expo-paris-press-conference' },
  { member_event_id: 'akb15-member-2009-japan-expo-maeda-press-conference', claim_ids: ['AKB15-C488'], event_id: 'akb-2009-japan-expo-paris-press-conference' },
  { member_event_id: 'akb15-member-2009-japan-expo-shinoda-press-conference', claim_ids: ['AKB15-C488'], event_id: 'akb-2009-japan-expo-paris-press-conference' },
  { member_event_id: 'akb15-member-2009-japan-expo-akimoto-sayaka-public-comment', claim_ids: ['AKB15-C490'], event_id: 'akb-2009-japan-expo-paris-july-3-performance' },
  { member_event_id: 'akb15-member-kohaku-2009-maeda-public-comment', claim_ids: ['AKB15-C484'], event_id: 'akb-2009-kohaku-second-appearance-announcement' },
];
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const write = (file, value) => fs.writeFileSync(path.join(root, file), JSON.stringify(value, null, 2) + '\n', 'utf8');

const memberEvents = read(eventFile);
const events = read(milestoneDir + '/events.json');
const claims = read(milestoneDir + '/claims.json');
const eventById = new Map(events.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const changes = [];

for (const assignment of assignments) {
  const memberEvent = memberEvents.find((row) => row.id === assignment.member_event_id);
  const event = eventById.get(assignment.event_id);
  if (!memberEvent || !event) throw new Error('Missing member/event row: ' + JSON.stringify(assignment));
  for (const claimId of assignment.claim_ids) {
    const claim = claimById.get(claimId);
    if (!claim || !(claim.source_ids || []).some((id) => (memberEvent.source_ids || []).includes(id)) || !(claim.source_ids || []).some((id) => (event.source_ids || []).includes(id))) {
      throw new Error('Existing claim/source crosswalk failed: ' + memberEvent.id + ' -> ' + claimId);
    }
    if (!(event.claim_ids || []).includes(claimId)) throw new Error('Expected the claim already be linked from group event ' + event.id + ' -> ' + claimId);
  }
  if (!/^2009/.test(memberEvent.event_date || '') || !/^2009/.test(event.event_date || '') || !(memberEvent.source_ids || []).some((id) => (event.source_ids || []).includes(id))) {
    throw new Error('Event date/source boundary mismatch: ' + memberEvent.id);
  }
  const nextClaims = [...new Set([...(memberEvent.claim_ids || []), ...assignment.claim_ids])];
  if (JSON.stringify(nextClaims) !== JSON.stringify(memberEvent.claim_ids || [])) {
    changes.push({ id: memberEvent.id, field: 'claim_ids', before: memberEvent.claim_ids || [], after: nextClaims });
    memberEvent.claim_ids = nextClaims;
  }
  if (memberEvent.related_event_id !== assignment.event_id) {
    changes.push({ id: memberEvent.id, field: 'related_event_id', before: memberEvent.related_event_id || null, after: assignment.event_id });
    memberEvent.related_event_id = assignment.event_id;
  }
}

const writeMode = process.argv.includes('--write');
if (writeMode) {
  if (changes.length !== 16) throw new Error('Expected 8 missing claim links and 8 missing event relations; found ' + changes.length + ' field changes.');
  if (fs.existsSync(path.join(root, prewriteDir)) || fs.existsSync(path.join(root, manifestFile))) throw new Error('Refusing to overwrite H905 prewrite archive or manifest.');
  fs.mkdirSync(path.join(root, prewriteDir), { recursive: true });
  const before = sha(eventFile);
  const archive = prewriteDir + '/member-events.json';
  fs.copyFileSync(path.join(root, eventFile), path.join(root, archive), fs.constants.COPYFILE_EXCL);
  const archiveHash = sha(archive);
  if (before !== archiveHash) throw new Error('Prewrite snapshot hash mismatch.');
  write(eventFile, memberEvents);
  const manifest = {
    batch: 'H905', created_at: new Date().toISOString(),
    scope: 'Link eight 2009 member-event records to existing claims and matching group events; add no facts or rows.',
    assignments, changes,
    prewrite: { file: eventFile, archive, sha256: before, archive_sha256: archiveHash },
    postwrite: { file: eventFile, sha256: sha(eventFile) },
  };
  fs.writeFileSync(path.join(root, manifestFile), JSON.stringify(manifest, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' });
}

const unresolved = assignments.filter((assignment) => {
  const memberEvent = memberEvents.find((row) => row.id === assignment.member_event_id);
  return !memberEvent || assignment.claim_ids.some((id) => !(memberEvent.claim_ids || []).includes(id)) || memberEvent.related_event_id !== assignment.event_id;
});
if (unresolved.length) throw new Error('Unresolved H905 member-event links: ' + JSON.stringify(unresolved));
console.log(JSON.stringify({ batch: 'H905', mode: writeMode ? 'write_once' : 'read_only', member_event_rows_linked: assignments.length, member_event_fields_changed: changes.length, unresolved: unresolved.length }, null, 2));
