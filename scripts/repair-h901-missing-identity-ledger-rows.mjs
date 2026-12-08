import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sourceFile = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimFile = 'data/research/2026-10-25-akb-milestones/claims.json';
const prewriteManifestFile = 'output/h901/prewrite-2026-12-01/manifest.json';
const crosswalkFile = 'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h901.json';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const hash = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const writeJson = (file, value) => {
  const target = path.join(root, file);
  const temporary = `${target}.h901-repair-tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(temporary, target);
};

const manifest = read(prewriteManifestFile);
const snapshot = new Map(manifest.files.map((row) => [row.path, row]));
for (const file of [sourceFile, claimFile]) {
  const original = snapshot.get(file);
  const snapshotFile = path.join(root, 'output/h901/prewrite-2026-12-01', file);
  assert(original && fs.existsSync(snapshotFile), `Missing H901 prewrite snapshot for ${file}.`);
  assert(hash(file) === original.sha256 &&
    crypto.createHash('sha256').update(fs.readFileSync(snapshotFile)).digest('hex') === original.sha256,
    `H901 ledger ${file} changed since the preserved prewrite snapshot; refusing repair.`);
}
const crosswalk = read(crosswalkFile);
assert(crosswalk.batch === 'H901' && crosswalk.identity_reconciliation?.source_ids?.includes('AKB15-S2416') &&
  crosswalk.identity_reconciliation?.claim_ids?.includes('AKB15-C2413'),
'H901 crosswalk does not request the expected identity source and claim.');
const sources = read(sourceFile);
const claims = read(claimFile);
assert(!sources.some((row) => row.id === 'AKB15-S2416') && !claims.some((row) => row.id === 'AKB15-C2413'),
  'One or both H901 identity ledger rows already exist; refusing duplicate repair.');

sources.push({
  id: 'AKB15-S2416',
  title: 'エケペディア：菊地あやか（旧芸名・Team B加入記録）',
  url: 'https://48pedia.org/%E8%8F%8A%E5%9C%B0%E5%BD%A9%E9%A6%99',
  published_at: null,
  publication_date_status: 'Page edit/publication dates vary; the current page was directly opened on 2026-12-01.',
  retrieved_at: '2026-12-01',
  source_level: 'D_secondary_fan_encyclopedia_member_bio',
  observed_via: 'Directly opened the secondary 48pedia profile on 2026-12-01. The page heading is 菊地あやか, identifies 菊地彩香 as her former stage name, lists the cohort label 3期生→7期生, and states a 2007-04-08 debut as a member of Team B. This supports only the name-alias and group-membership crosswalk used by H901; it does not name her in the Beijing delegation, prove travel or performance, or establish a complete formal membership interval.',
  content_sensitivity: 'public_member_name_and_group_history_only; unrelated personal material excluded',
  rights_status: 'metadata_and_factual_paraphrase_only',
  claims: ['AKB15-C2413'],
});
claims.push({
  id: 'AKB15-C2413',
  claim: 'エケペディアの菊地あやかプロフィールは菊地彩香を旧芸名として表示し、合格期を3期生→7期生、2007-04-08に初代Team Bの一員としてデビューしたと記す。これは旧名と現在のAKB48人年レコードをつなぐ二級identity/team-history evidenceであり、北京16人の個人名簿や菊地あやか本人の渡航・出演を証明しない。',
  source_ids: ['AKB15-S2416'],
  event_date: '2007-04-08',
  known_since: null,
  valid_from: '2007-04-08',
  valid_to: null,
  date_precision: 'The secondary profile states the Team B debut date; formal contract date and complete membership interval are not established by this page.',
  verification_status: 'secondary_profile_directly_opened_name_alias_and_team_debut_crosswalk_only; not evidence_of_beijing_as_run_attendance',
  claim_type: 'AKB48_KIKUCHI_AYAKA_FORMER_STAGE_NAME_AND_2007_TEAM_B_DEBUT_IDENTITY_CROSSWALK',
  module: 'MEMBER_IDENTITY_AND_TEAM_HISTORY',
  sensitivity: 'public_name_alias_and_group_membership; unrelated personal content excluded',
  rights_status: 'factual_paraphrase_only',
  content_review_status: 'Do not copy unrelated biographical or personal material from the profile. Do not use the identity claim as proof of Beijing travel, performance, or individual fan access.',
});
writeJson(sourceFile, sources);
writeJson(claimFile, claims);
assert(read(sourceFile).filter((row) => row.id === 'AKB15-S2416').length === 1 &&
  read(claimFile).filter((row) => row.id === 'AKB15-C2413').length === 1,
'H901 source/claim repair did not persist exactly one row each.');
console.log(JSON.stringify({ status: 'repaired_missing_identity_ledger_rows', source: 'AKB15-S2416', claim: 'AKB15-C2413',
  source_count: sources.length, claim_count: claims.length, prewrite_guard: 'passed' }, null, 2));
