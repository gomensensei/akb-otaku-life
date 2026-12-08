import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const milestoneDir = 'data/research/2026-10-25-akb-milestones';
const outputDir = 'output/h904';
const stamp = '2026-12-01';
const targets = [
  milestoneDir + '/events.json',
  milestoneDir + '/member-events.json',
];
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => fs.writeFileSync(path.join(root, file), JSON.stringify(value, null, 2) + '\n', 'utf8');
const prewriteDir = outputDir + '/prewrite-' + stamp;
const manifestFile = outputDir + '/ledger-link-manifest-' + stamp + '.json';

const expectedEventClaims = new Map([
  ['akb-first-terrestrial-variety', ['AKB15-C09']],
  ['akbingo-title-era', ['AKB15-C10']],
  ['akb-oogoe-diamond-and-jurina', ['AKB15-C11', 'AKB15-C12']],
]);
const departureRows = new Set([
  'akb15-member-departure-1ac9c3fe61',
  'akb15-member-departure-2f2aab15c9',
  'akb15-member-departure-ae4f916166',
  'akb15-member-departure-cdc239f2af',
  'akb15-member-departure-e2fb04674b',
]);
const expectedDepartureClaims = ['AKB15-C327', 'AKB15-C329'];

function reconcile({ writeChanges = false } = {}) {
  const eventPath = milestoneDir + '/events.json';
  const memberEventPath = milestoneDir + '/member-events.json';
  const events = read(eventPath);
  const memberEvents = read(memberEventPath);
  const claims = read(milestoneDir + '/claims.json');
  const claimById = new Map(claims.map((row) => [row.id, row]));
  const changes = [];

  for (const [eventId, claimIds] of expectedEventClaims) {
    const event = events.find((row) => row.id === eventId);
    if (!event) throw new Error('Missing central event: ' + eventId);
    for (const claimId of claimIds) {
      const claim = claimById.get(claimId);
      if (!claim || !(claim.source_ids || []).some((id) => (event.source_ids || []).includes(id))) {
        throw new Error('Claim/source crosswalk does not resolve: ' + eventId + ' -> ' + claimId);
      }
    }
    const next = [...new Set([...(event.claim_ids || []), ...claimIds])];
    if (JSON.stringify(next) !== JSON.stringify(event.claim_ids || [])) {
      changes.push({ file: eventPath, id: eventId, before: event.claim_ids || [], after: next });
      if (writeChanges) event.claim_ids = next;
    }
  }

  const matchedDepartures = memberEvents.filter((row) => departureRows.has(row.id));
  if (matchedDepartures.length !== departureRows.size) {
    throw new Error('Expected 5 named graduation member-event rows, found ' + matchedDepartures.length);
  }
  for (const row of matchedDepartures) {
    if (!(row.source_ids || []).includes('AKB15-S338')) throw new Error('Missing official graduation announcement source on ' + row.id);
    for (const claimId of expectedDepartureClaims) {
      const claim = claimById.get(claimId);
      if (!claim || !(claim.source_ids || []).includes('AKB15-S338')) throw new Error('Graduation claim/source crosswalk failed: ' + claimId);
    }
    const next = [...new Set([...(row.claim_ids || []), ...expectedDepartureClaims])];
    if (JSON.stringify(next) !== JSON.stringify(row.claim_ids || [])) {
      changes.push({ file: memberEventPath, id: row.id, before: row.claim_ids || [], after: next });
      if (writeChanges) row.claim_ids = next;
    }
  }

  if (writeChanges) {
    if (changes.length !== 8) throw new Error('Expected exactly 8 missing claim links, found ' + changes.length);
    if (fs.existsSync(path.join(root, prewriteDir)) || fs.existsSync(path.join(root, manifestFile))) {
      throw new Error('Refusing to overwrite existing H904 prewrite archive or manifest.');
    }
    fs.mkdirSync(path.join(root, prewriteDir), { recursive: true });
    const prewrite = targets.map((file) => {
      const source = path.join(root, file);
      const destination = path.join(root, prewriteDir, path.basename(file));
      fs.copyFileSync(source, destination, fs.constants.COPYFILE_EXCL);
      return { file, archive: prewriteDir + '/' + path.basename(file), sha256: sha(file), archive_sha256: sha(prewriteDir + '/' + path.basename(file)) };
    });
    write(eventPath, events);
    write(memberEventPath, memberEvents);
    const manifest = {
      batch: 'H904',
      scope: 'link existing 2008 claims to three group event records and five attributed graduation member-event records; add no facts or rows',
      created_at: new Date().toISOString(),
      changes,
      prewrite,
      postwrite: targets.map((file) => ({ file, sha256: sha(file) })),
    };
    fs.writeFileSync(path.join(root, manifestFile), JSON.stringify(manifest, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' });
  }

  const unresolved = [];
  for (const [eventId, claimIds] of expectedEventClaims) {
    const event = events.find((row) => row.id === eventId);
    if (!event || claimIds.some((id) => !(event.claim_ids || []).includes(id))) unresolved.push(eventId);
  }
  for (const row of matchedDepartures) {
    if (expectedDepartureClaims.some((id) => !(row.claim_ids || []).includes(id))) unresolved.push(row.id);
  }
  return { changes, unresolved, linked_events: expectedEventClaims.size, linked_member_event_rows: matchedDepartures.length };
}

const writeMode = process.argv.includes('--write');
const result = reconcile({ writeChanges: writeMode });
if (result.unresolved.length) throw new Error('Postcondition failed: ' + result.unresolved.join(', '));
console.log(JSON.stringify({ batch: 'H904', mode: writeMode ? 'write_once' : 'read_only', ...result }, null, 2));
