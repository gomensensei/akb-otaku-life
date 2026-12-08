import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const liveFile = 'config/qa/history-interaction-matrix.json';
const backupFile = 'output/h894/prewrite-2026-11-30/config/qa/history-interaction-matrix.json';
const memberEventsFile = 'data/research/2026-10-25-akb-milestones/member-events.json';
const memberEventsBackupFile = 'output/h894/prewrite-2026-11-30/data/research/2026-10-25-akb-milestones/member-events.json';
const manifestFile = 'output/h894/postwrite-2026-11-30/manifest.json';
const batch = 'H894';
const topicId = 'akb_2006_team_k_k1_debut_stage_and_access_options';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const write = (file, value) => {
  const target = path.join(root, file);
  const temp = `${target}.repair-h894-tmp`;
  fs.writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(temp, target);
};
const assert = (ok, message) => { if (!ok) throw new Error(message); };

const base = read(backupFile);
const live = read(liveFile);
const memberEventsBase = read(memberEventsBackupFile);
const memberEventsLive = read(memberEventsFile);
const copies = live.rows.filter((row) => row.id === batch);
const withoutBatch = live.rows.filter((row) => row.id !== batch);
const topicCopies = memberEventsLive.filter((row) => row.topic_group === topicId);
const otherMemberEvents = memberEventsLive.filter((row) => row.topic_group !== topicId);
const strip = (value, keys) => Object.fromEntries(Object.entries(value).filter(([key]) => !keys.includes(key)));
assert(base.counts.rows === 671 && base.counts.checks === 669 && base.counts.reference_study_only === 51 && base.rows.length === 671,
  'H894 prewrite baseline no longer matches the recorded snapshot; refusing to rewrite.');
assert((copies.length === 1 || copies.length === 2) && copies.every((row) => JSON.stringify(row) === JSON.stringify(copies[0])),
  `Expected one or two identical H894 rows, found ${copies.length}.`);
assert(JSON.stringify(withoutBatch) === JSON.stringify(base.rows),
  'Non-H894 matrix rows differ from the prewrite snapshot; refusing to restore over unrelated work.');
assert(JSON.stringify(strip(live, ['rows', 'counts', 'date'])) === JSON.stringify(strip(base, ['rows', 'counts', 'date'])),
  'Other matrix metadata differs from the prewrite snapshot; refusing to rewrite.');
assert((topicCopies.length === 1 || topicCopies.length === 2) &&
  topicCopies.every((row) => JSON.stringify(row) === JSON.stringify(topicCopies[0])),
  `Expected one or two identical H894 member-event rows, found ${topicCopies.length}.`);
assert(JSON.stringify(otherMemberEvents) === JSON.stringify(memberEventsBase),
  'Non-H894 member-event rows differ from the prewrite snapshot; refusing to rewrite over unrelated work.');

const corrected = structuredClone(base);
corrected.date = '2026-11-30';
corrected.rows.unshift(copies[0]);
corrected.counts.rows = base.counts.rows + 1;
corrected.counts.checks = base.counts.checks + 1;
corrected.counts.reference_study_only = base.counts.reference_study_only + 1;
write(liveFile, corrected);
const correctedMemberEvents = [...memberEventsBase, topicCopies[0]];
write(memberEventsFile, correctedMemberEvents);

const manifest = read(manifestFile);
const postwriteArtifacts = [...new Set([...manifest.files.map((entry) => entry.path), liveFile,
  memberEventsFile, 'scripts/reconcile-h894-team-k-debut-uemura-owner.mjs', 'scripts/repair-h894-duplicate-matrix-row.mjs'])];
manifest.files = postwriteArtifacts.map((file) => ({
  path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file),
}));
write(manifestFile, manifest);

console.log(JSON.stringify({ batch, status: 'duplicate_matrix_and_member_event_rows_removed_from_prewrite_baseline',
  before_duplicate_rows: copies.length, after_rows: corrected.counts.rows, after_checks: corrected.counts.checks,
  after_reference_study_only: corrected.counts.reference_study_only, duplicate_member_event_rows: topicCopies.length,
  after_member_event_rows: correctedMemberEvents.filter((row) => row.topic_group === topicId).length, unrelated_rows_preserved: true,
  postwrite_manifest_files: manifest.files.length }, null, 2));
