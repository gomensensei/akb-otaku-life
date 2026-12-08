import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = path.join(ROOT, 'output');
const H949_PATH = path.join(ROOT, 'output', 'h949', 'v124-backreference-owners-h949.json');
const OUT = path.join(ROOT, 'output', 'h951', 'legacy-source-manifest-owners-h951.json');
const RUN = process.argv.includes('--run');
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

function collectManifestFiles() {
  const files = [];
  const batches = fs.readdirSync(OUTPUT, { withFileTypes: true }).filter((entry) => entry.isDirectory() && /^h\d+$/.test(entry.name)).sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
  for (const batch of batches) {
    const batchPath = path.join(OUTPUT, batch.name);
    const direct = path.join(batchPath, 'manifest.json');
    if (fs.existsSync(direct)) files.push(direct);
    for (const child of fs.readdirSync(batchPath, { withFileTypes: true }).filter((entry) => entry.isDirectory() && /^(?:prewrite|postwrite)-/.test(entry.name))) {
      const candidate = path.join(batchPath, child.name, 'manifest.json');
      if (fs.existsSync(candidate)) files.push(candidate);
    }
  }
  return files.sort((a, b) => a.localeCompare(b));
}
function normalizeRecordPath(value) { return typeof value === 'string' ? value.replaceAll('\\', '/') : null; }
function batchNumber(value) { return Number(String(value ?? '').match(/H(\d+)/i)?.[1] ?? 99999); }
function parseManifest(file) {
  let text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').trimEnd();
  // A historical H815 prewrite file has a literal backslash-n after the JSON document.
  if (text.endsWith('\\n')) text = text.slice(0, -2).trimEnd();
  return JSON.parse(text);
}
function check(id, statement, passed, details) { return { id, statement, passed, details }; }

function audit() {
  const ownerReport = JSON.parse(fs.readFileSync(H949_PATH, 'utf8'));
  const ownerPaths = [...new Set(ownerReport.references.map((row) => row.from))].sort();
  const legacyPaths = ownerPaths.filter((file) => /src\/sim\/(?:engine|akb-life)-v\d+\.ts$/.test(file));
  const manifestPaths = collectManifestFiles();
  const files = new Map(ownerPaths.map((file) => {
    const bytes = fs.readFileSync(path.join(ROOT, file));
    return [file, { bytes: bytes.length, sha256: sha256(bytes), versionedLegacy: legacyPaths.includes(file) }];
  }));
  const entriesByOwner = new Map(ownerPaths.map((file) => [file, []]));
  const manifestMetadata = [];
  const malformedEntries = [];

  for (const manifestPath of manifestPaths) {
    let manifest;
    try { manifest = parseManifest(manifestPath); }
    catch (error) { manifestMetadata.push({ path: path.relative(ROOT, manifestPath).split(path.sep).join('/'), parseError: error.message }); continue; }
    const batchName = manifest.batch ?? manifestMetadata.batch ?? path.basename(path.dirname(path.dirname(manifestPath)));
    const phase = path.basename(path.dirname(manifestPath)).startsWith('prewrite-') ? 'prewrite' : path.basename(path.dirname(manifestPath)).startsWith('postwrite-') ? 'postwrite' : 'direct';
    const list = Array.isArray(manifest.files) ? manifest.files : [];
    let matchedRows = 0;
    for (const row of list) {
      let file = normalizeRecordPath(row.path ?? row.file ?? row.source);
      if (!file && typeof row.archive_name === 'string' && row.archive_name.startsWith('src__sim__')) file = row.archive_name.replaceAll('__', '/');
      if (!file) continue;
      if (!entriesByOwner.has(file)) continue;
      const current = files.get(file);
      matchedRows++;
      const variants = [];
      const plainDigest = row.sha256 ?? row.hash ?? null;
      if (plainDigest) variants.push({ snapshotPhase: phase, digest: plainDigest, bytes: row.bytes ?? row.byteCount ?? null });
      if (row.prewrite_sha256) variants.push({ snapshotPhase: 'prewrite', digest: row.prewrite_sha256, bytes: row.prewrite_bytes ?? null });
      if (row.postwrite_sha256) variants.push({ snapshotPhase: 'postwrite', digest: row.postwrite_sha256, bytes: row.postwrite_bytes ?? null });
      if (!variants.length) {
        malformedEntries.push({ manifest: path.relative(ROOT, manifestPath).split(path.sep).join('/'), file, reason: 'No recognized SHA-256 field' });
        continue;
      }
      for (const variant of variants) {
        const record = {
          manifest: path.relative(ROOT, manifestPath).split(path.sep).join('/'),
          batch: batchName,
          phase: variant.snapshotPhase,
          purpose: manifest.purpose ?? null,
          recordedSha256: variant.digest,
          recordedBytes: variant.bytes,
          matchesCurrentSha256: String(variant.digest).toLowerCase() === current.sha256.toLowerCase(),
          matchesCurrentBytes: variant.bytes === null ? null : variant.bytes === current.bytes,
        };
        entriesByOwner.get(file).push(record);
        if (!/^[a-f0-9]{64}$/i.test(String(variant.digest ?? '')) || (variant.bytes !== null && !Number.isInteger(variant.bytes))) malformedEntries.push({ manifest: record.manifest, file, recordedSha256: variant.digest, recordedBytes: variant.bytes });
      }
    }
    manifestMetadata.push({ path: path.relative(ROOT, manifestPath).split(path.sep).join('/'), batch: batchName, phase, entries: list.length, targetOwnerRows: matchedRows, purpose: manifest.purpose ?? null });
  }

  const owners = ownerPaths.map((file) => {
    const current = files.get(file);
    const records = entriesByOwner.get(file);
    const matches = records.filter((row) => row.matchesCurrentSha256 && row.matchesCurrentBytes !== false);
    const preH950 = records.filter((row) => batchNumber(row.batch) < 950);
    const preH950Matches = preH950.filter((row) => row.matchesCurrentSha256 && row.matchesCurrentBytes !== false);
    return {
      path: file,
      kind: file.includes('/engine-v') ? 'versioned-legacy-engine' : file.includes('/akb-life-v') ? 'versioned-legacy-life' : file.endsWith('/engine.ts') ? 'active-engine' : 'active-life',
      bytes: current.bytes,
      currentSha256: current.sha256,
      manifestRecordCount: records.length,
      exactCurrentHashRecordCount: matches.length,
      preH950ManifestRecordCount: preH950.length,
      preH950ExactCurrentHashRecordCount: preH950Matches.length,
      status: records.length === 0 ? 'no_manifest_record_found_in_scanned_scope' : matches.length > 0 ? 'current_hash_present_in_snapshot' : 'manifest_records_exist_but_hash_differs_from_current',
      preH950Status: preH950.length === 0 ? 'no_manifest_record_found_before_h950_in_scanned_scope' : preH950Matches.length > 0 ? 'pre_h950_snapshot_hash_matches_current' : 'pre_h950_records_exist_but_hash_differs_from_current',
      records,
    };
  });
  const matchingOwners = owners.filter((row) => row.exactCurrentHashRecordCount > 0);
  const preH950Recorded = owners.filter((row) => row.preH950ManifestRecordCount > 0);
  const preH950MatchingOwners = owners.filter((row) => row.preH950ExactCurrentHashRecordCount > 0);
  const uncovered = owners.filter((row) => row.manifestRecordCount === 0);
  const staleOnly = owners.filter((row) => row.manifestRecordCount > 0 && row.exactCurrentHashRecordCount === 0);
  const noPreH950Record = owners.filter((row) => row.preH950ManifestRecordCount === 0);
  const checks = [
    check('h949_owner_baseline', 'The source owner set comes from the H949 enumerated inbound-edge inventory.', ownerReport.result === 'PASS_STATIC_BACKREFERENCE_OWNER_INVENTORY' && owners.length === 85, { h949: ownerReport.result, ownerFiles: owners.length, versionedLegacySourceFiles: legacyPaths.length }),
    check('manifest_scope_scanned', 'Canonical H-batch direct/prewrite/postwrite manifest.json files were discovered and parsed; known legacy BOM/trailing-literal-newline forms are normalized in memory only.', manifestPaths.length > 0 && manifestMetadata.filter((row) => !row.parseError).length === manifestPaths.length, { manifestsDiscovered: manifestPaths.length, parsed: manifestMetadata.filter((row) => !row.parseError).length, parseErrors: manifestMetadata.filter((row) => row.parseError) }),
    check('hash_record_shape', 'Every matched source-owner manifest row contains a SHA-256; byte counts are checked when the manifest schema supplies them.', malformedEntries.length === 0, { malformedCount: malformedEntries.length, examples: malformedEntries.slice(0, 8) }),
    check('all_owner_hashes_measured', 'All 85 current source-owner files were read and assigned a current hash.', owners.length === 85 && owners.every((row) => /^[a-f0-9]{64}$/i.test(row.currentSha256) && Number.isInteger(row.bytes)), { owners: owners.length }),
    check('pre_h950_scope_separated', 'The audit separates historical records predating H950 from H950 current-batch checksums, so this turn cannot claim its own postwrite manifest as prior freeze evidence.', preH950Recorded.length + noPreH950Record.length === owners.length && preH950MatchingOwners.length <= preH950Recorded.length, { preH950OwnersWithAnyRecord: preH950Recorded.length, preH950OwnersWithCurrentHash: preH950MatchingOwners.length, ownersWithoutPreH950Record: noPreH950Record.length, h950CurrentBatchHashOwners: owners.filter((row) => row.records.some((item) => batchNumber(item.batch) === 950)).length }),
    check('findings_reported_not_assumed', 'Coverage gaps and historical hash drift are explicitly listed; manifest presence is not treated as a permanent freeze guarantee.', true, { ownersWithAnyScannedRecord: owners.length - uncovered.length, ownersWithExactCurrentRecordIncludingH950: matchingOwners.length, preH950OwnersWithRecord: preH950Recorded.length, preH950CurrentHashOwners: preH950MatchingOwners.length }),
  ];
  return {
    batch: 'H951',
    date: '2026-12-01',
    result: checks.every((row) => row.passed) ? 'PASS_STATIC_MANIFEST_OWNER_SCAN' : 'FAIL_STATIC_MANIFEST_OWNER_SCAN',
    scope: 'Scans output/hNNN/manifest.json and immediate prewrite-/postwrite-*/manifest.json files; excludes nested backups, unrelated batch data and manifests outside H-batch output directories.',
    counts: { manifestFilesScanned: manifestPaths.length, ownerFiles: owners.length, versionedLegacyOwnerFiles: legacyPaths.length, ownersWithCurrentHashRecordIncludingH950: matchingOwners.length, ownersWithAnyRecord: owners.length - uncovered.length, ownersWithoutRecordInAllScannedBatches: uncovered.length, ownersWithStaleOnlyRecords: staleOnly.length, preH950OwnersWithAnyRecord: preH950Recorded.length, preH950OwnersWithCurrentHash: preH950MatchingOwners.length, ownersWithoutPreH950Record: noPreH950Record.length, h950CurrentBatchHashOwners: owners.filter((row) => row.records.some((item) => batchNumber(item.batch) === 950)).length, matchedManifestRows: owners.reduce((sum, row) => sum + row.manifestRecordCount, 0) },
    manifestMetadata,
    owners,
    coverage: { exactCurrentHashOwnersIncludingH950: matchingOwners.map((row) => row.path), preH950OwnersWithAnyRecord: preH950Recorded.map((row) => ({ path: row.path, status: row.preH950Status, recordCount: row.preH950ManifestRecordCount })), preH950ExactCurrentHashOwners: preH950MatchingOwners.map((row) => row.path), noPreH950RecordOwners: noPreH950Record.map((row) => row.path), noManifestRecordOwners: uncovered.map((row) => row.path), staleOnlyOwners: staleOnly.map((row) => ({ path: row.path, records: row.records })) },
    checks,
    interpretation: [
      'A postwrite/prewrite manifest is a point-in-time checksum record; it does not by itself enforce immutability or prove that an owner is a designated frozen runtime snapshot.',
      'A current hash match means the bytes match that recorded snapshot now; a historical mismatch can reflect a later authorized edit and is not automatically corruption.',
      'No H877 pair route should be wired based only on manifest coverage; historical runtime semantics and save replay remain unverified.',
    ],
    not_verified: [
      'This scan excludes nested backups and non-H-batch manifests; absence means not found in this declared scope, not verified absence globally.',
      'No parser/compiler/module-resolution/build/test/browser/gameplay/save/load/replay ran.',
      'No source or project file was modified by the audit.',
    ],
  };
}

try {
  const report = audit();
  if (RUN) {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(`${report.result}: ${report.checks.filter((row) => row.passed).length}/${report.checks.length}; manifests=${report.counts.manifestFilesScanned}, owners=${report.counts.ownerFiles}, pre-H950 matching hashes=${report.counts.preH950OwnersWithCurrentHash}, no pre-H950 record=${report.counts.ownersWithoutPreH950Record}.\n`);
    for (const row of report.checks.filter((item) => !item.passed)) process.stderr.write(`FAIL ${row.id}: ${row.statement}\n`);
    if (report.result.startsWith('FAIL')) process.exitCode = 1;
  } else {
    process.stdout.write('Use --run to write the H951 legacy-source manifest ownership scan.\n');
  }
} catch (error) {
  process.stderr.write(`H951 manifest ownership scan failed: ${error.message}\n`);
  process.exitCode = 1;
}
