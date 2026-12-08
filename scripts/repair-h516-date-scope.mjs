import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const sourceId = 'AKB15-S2085';
const names = [
  '小嶋陽菜', '駒谷仁美', '成田梨紗', '大江朝美', '川崎希', '前田敦子', '大島麻衣', '早野薫',
  '増田有華', '大堀恵', '小野恵令奈', '河西智美', '小林香菜', '高橋みなみ', '戸島花', '松原夏海',
  '板野友美', '大島優子', '奥真奈美', '佐藤由加理', '篠田麻里子', '峯岸みなみ',
];
const paths = [
  'data/research/2026-10-25-member-chronology/staged-members.json',
  'data/research/2026-10-25-akb-milestones/member-discoveries.json',
];
const records = paths.map((path) => ({ path, rows: read(path) }));
let cleaned = 0;
for (const name of names) {
  const matches = records.flatMap((record) => record.rows.map((person, index) => ({ record, person, index })))
    .filter(({ person }) => person.name_ja === name);
  if (matches.length !== 1) throw new Error(`Expected one H516 source row for ${name}, found ${matches.length}.`);
  const { person } = matches[0];
  const presence = (person.membership_intervals_verified ?? []).find((row) => row.activity_presence_at === '2007-11-03'
    && row.event_id === 'akb-2007-autumn-school-festival-tokyo');
  if (!presence?.source_ids?.includes(sourceId)) throw new Error(`Missing event-scoped H516 provenance for ${name}.`);
  if (!(person.membership_years_verified ?? []).includes(2007)) throw new Error(`Missing 2007 presence year for ${name}.`);
  const sourceIds = person.source_ids ?? [];
  if (sourceIds.includes(sourceId)) {
    person.source_ids = sourceIds.filter((id) => id !== sourceId);
    cleaned++;
  }
  const marker = '; H516 dated attendee report supports 2007-11-03 public work presence only, not a continuous interval';
  if (typeof person.verification_status === 'string' && person.verification_status.includes(marker)) {
    person.verification_status = person.verification_status.replaceAll(marker, '');
  }
}

const backupDir = resolve(root, 'output/r15/backups/H516-2026-11-19-preapply');
mkdirSync(backupDir, { recursive: true });
const manifestPath = 'output/r15/backups/H516-2026-11-19-preapply/backup-manifest.json';
const manifest = read(manifestPath);
for (const { path } of records) {
  const backupName = `${path.replaceAll('/', '__')}.postapply-before-scope-repair`;
  const backupPath = resolve(backupDir, backupName);
  if (!existsSync(backupPath)) copyFileSync(resolve(root, path), backupPath);
  if (!manifest.files.some((entry) => entry.backup === backupName)) {
    manifest.files.push({ path, backup: backupName, note: 'post-H516 intermediate copy before removing event source from identity-level provenance' });
  }
}
write(manifestPath, manifest);
for (const { path, rows } of records) write(path, rows);

const mergedRegisterPath = 'data/research/2026-10-25-member-chronology/member-roster-register.json';
const intermediateRegisterBackup = resolve(backupDir, 'member-roster-register-merged-polluted-2026-11-19.json');
if (existsSync(resolve(root, mergedRegisterPath)) && !existsSync(intermediateRegisterBackup)) {
  copyFileSync(resolve(root, mergedRegisterPath), intermediateRegisterBackup);
}
const preapplyRegister = resolve(backupDir, 'data__research__2026-10-25-member-chronology__member-roster-register.json');
copyFileSync(preapplyRegister, resolve(root, mergedRegisterPath));
const updatedManifest = read(manifestPath);
if (!updatedManifest.files.some((entry) => entry.backup === 'member-roster-register-merged-polluted-2026-11-19.json')) {
  updatedManifest.files.push({ path: mergedRegisterPath, backup: 'member-roster-register-merged-polluted-2026-11-19.json', note: 'merged intermediate kept for audit before corrected source-scoped rebuild' });
  write(manifestPath, updatedManifest);
}

const summaryPath = 'output/r15-summary.json';
const summaryBackupName = 'r15-summary-after-roster-merge-before-scope-repair.json';
const summaryBackupPath = resolve(backupDir, summaryBackupName);
if (!existsSync(summaryBackupPath)) copyFileSync(resolve(root, summaryPath), summaryBackupPath);
const summaryManifest = read(manifestPath);
if (!summaryManifest.files.some((entry) => entry.backup === summaryBackupName)) {
  summaryManifest.files.push({ path: summaryPath, backup: summaryBackupName, note: 'post-merge summary snapshot before the corrected roster register rebuild' });
  write(manifestPath, summaryManifest);
}

writeText(resolve(root, 'output/r15/backups/H516-2026-11-19-preapply/source-scope-repair-note.txt'), `H516 source scope repair\n\nThe cited attendee source ${sourceId} remains on each 2007-11-03 activity interval. It was removed from person-level source_ids because that field also supplies generic provenance for unrelated recorded join/departure fields. ${cleaned} identity-level references were removed across the ${names.length} shared participants. No event, topic, date interval, or member-year was removed. The previous roster register and post-repair intermediates are retained in this backup folder.\n`);
console.log(JSON.stringify({ repaired: true, sourceIdRemovedFromIdentityLevelFields: cleaned, eventScopedIntervalsPreserved: names.length, source: sourceId, report: 'output/r15/backups/H516-2026-11-19-preapply/source-scope-repair-note.txt' }, null, 2));
