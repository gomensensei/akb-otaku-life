import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rel = (path) => resolve(root, path);
const sha = (buffer) => createHash('sha256').update(buffer).digest('hex').toUpperCase();
const manifestPath = 'output/h818/prewrite-2026-11-26/manifest.json';
const manifest = JSON.parse(readFileSync(rel(manifestPath), 'utf8'));
const expectedPartialHashes = new Map([
  ['data/research/2026-10-25-akb-milestones/sources.json', 'CA55D2FFDB9605F32AB32087E590D5613A2E0B09D9B250E4CC3BA018F11FC9C3'],
  ['data/research/2026-10-25-akb-milestones/claims.json', '095554B7A43F08C9542F52B2A3B40D17C8C27368D1C7A6E7C09AE0173B8168C2'],
  ['data/research/2026-10-25-akb-milestones/events.json', '9F6AFC21CA6889807E92CDCCCFF49DC8E7D2BEDF9C677E114A3DF283C8CF8BEB'],
  ['data/research/2026-10-25-akb-milestones/member-events.json', '871CD3ED794FA22625548EC62C8647EF805F84C0F9D85D0A5EAA418F4E4F1F51'],
  ['data/research/2026-10-25-member-chronology/member-year-coverage.json', '0A0AFBC86F6B871187217D4FA7895466D43335753798580B4C0BA029E5D36AB6'],
]);

const expectedIds = {
  sources: Array.from({ length: 11 }, (_, i) => `AKB15-S${2365 + i}`),
  claims: Array.from({ length: 10 }, (_, i) => `AKB15-C${2360 + i}`),
  events: [
    'akb-2016-crows-blood-hulu-original-drama', 'akb-2016-mayu-shiranai-uchini-photobook',
    'akb-2016-yukirin-1st-tour-2016', 'akb-2016-yamamoto-sayaka-rainbow-album',
    'akb-2016-yamamoto-sayaka-rainbow-tour-finale', 'akb-2016-sashihara-hkt-documentary-release',
    'akb-2016-sashihara-scandal-chudoku-photobook', 'akb-2016-kodama-lockon-photobook-and-launch-events',
    'akb-2016-tomonaga-hinata-photobook', 'akb-2016-shimazaki-nashigorenka-drama-premiere',
  ],
  memberEvents: null,
};

const files = [...expectedPartialHashes.keys()];
const observed = [];
for (const path of files) {
  const entry = manifest.files.find((item) => item.path === path);
  if (!entry) throw new Error(`Missing H818 archive entry for ${path}`);
  const archiveBytes = readFileSync(rel(`output/h818/prewrite-2026-11-26/${entry.archive_name}`));
  const currentBytes = readFileSync(rel(path));
  if (sha(archiveBytes) !== String(entry.sha256).toUpperCase()) throw new Error(`H818 archive hash mismatch for ${path}`);
  if (sha(currentBytes) !== expectedPartialHashes.get(path)) throw new Error(`Current partial state changed after audit for ${path}`);
  observed.push({ path, baseline_sha256: String(entry.sha256).toUpperCase(), partial_sha256: sha(currentBytes) });
}

for (const path of files.slice(0, 4)) {
  const entry = manifest.files.find((item) => item.path === path);
  const before = JSON.parse(readFileSync(rel(`output/h818/prewrite-2026-11-26/${entry.archive_name}`), 'utf8'));
  const current = JSON.parse(readFileSync(rel(path), 'utf8'));
  const key = path.endsWith('sources.json') ? 'sources' : path.endsWith('claims.json') ? 'claims' : path.endsWith('member-events.json') ? 'memberEvents' : 'events';
  const baseIds = new Set(before.map((item) => item.id));
  const added = current.filter((item) => !baseIds.has(item.id)).map((item) => item.id);
  const expectedCount = key === 'memberEvents' ? 17 : expectedIds[key].length;
  if (current.length - before.length !== expectedCount) throw new Error(`Unexpected partial row count for ${path}`);
  if (expectedIds[key] && JSON.stringify(added) !== JSON.stringify(expectedIds[key])) throw new Error(`Unexpected partial IDs for ${path}`);
  if (key === 'memberEvents' && !added.every((id) => id.startsWith('akb15-member-h818-2016-'))) throw new Error('Unexpected member-event IDs in partial write.');
  if (current.some((item, index) => index < before.length && item.id !== before[index].id)) throw new Error(`Existing rows reordered or replaced in ${path}`);
}

const covEntry = manifest.files.find((item) => item.path === 'data/research/2026-10-25-member-chronology/member-year-coverage.json');
const beforeCoverage = JSON.parse(readFileSync(rel(`output/h818/prewrite-2026-11-26/${covEntry.archive_name}`), 'utf8'));
const currentCoverage = JSON.parse(readFileSync(rel('data/research/2026-10-25-member-chronology/member-year-coverage.json'), 'utf8'));
const changedRows = currentCoverage.member_years.filter((row) => {
  const old = beforeCoverage.member_years.find((candidate) => candidate.member_id === row.member_id && candidate.year === row.year);
  return JSON.stringify(row) !== JSON.stringify(old);
});
if (changedRows.length !== 13 || changedRows.some((row) => row.year !== 2016)) throw new Error('Unexpected member-year coverage partial-write footprint.');
if (currentCoverage.member_years.length !== beforeCoverage.member_years.length) throw new Error('Partial write unexpectedly changed member-year denominator.');

const recovery = {
  id: 'H818-partial-write-recovery',
  created_at: '2026-11-26',
  status: 'verified_partial_batch_reverted_to_prewrite_before_retry',
  cause: 'The first H818 import wrote five existing data files, then attempted to read the not-yet-created ledger file while choosing its newline style and threw ENOENT.',
  failed_command: 'node scripts/ingest-h818-member-work.mjs',
  expected_additions_observed: { sources: 11, claims: 10, events: 10, member_event_rows: 17, member_year_rows: 0, changed_2016_owner_year_rows: 13, ledger_created: false },
  archived_files_verified_and_restored: observed,
  changed_owner_ids: changedRows.map((row) => row.member_id).sort(),
  failed_attempt_raw_error: "ENOENT opening data/research/2026-10-25-akb-milestones/akb-2016-member-work-canonical-ingest-h818.json during serializeLike after the five table writes.",
  recovery_boundary: 'Only the five exact H818 targets are restored; every current file hash had to match the inspected partial state and each archive hash had to match the H818 prewrite manifest.',
};
const recoveryDir = 'output/h818/partial-write-recovery-2026-11-26';
mkdirSync(rel(recoveryDir), { recursive: true });
writeFileSync(rel(`${recoveryDir}/partial-write-audit.json`), `${JSON.stringify(recovery, null, 2)}\n`, 'utf8');

for (const path of files) {
  const entry = manifest.files.find((item) => item.path === path);
  writeFileSync(rel(path), readFileSync(rel(`output/h818/prewrite-2026-11-26/${entry.archive_name}`)));
}
for (const item of manifest.files.filter((entry) => files.includes(entry.path))) {
  if (sha(readFileSync(rel(item.path))) !== String(item.sha256).toUpperCase()) throw new Error(`Restoration failed for ${item.path}`);
}
console.log(JSON.stringify({ status: recovery.status, restored_files: files.length, audit: `${recoveryDir}/partial-write-audit.json` }, null, 2));
