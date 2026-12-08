import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const stagedPath = `${chronology}/staged-members.json`;
const coverage = read(`${chronology}/member-year-coverage.json`);
const roster = read(`${chronology}/member-roster-register.json`);
const staged = read(stagedPath);
const h558Rows = read('data/research/2026-10-25-akb-milestones/member-events.json').filter((row) => row.topic_group === 'akb_2009_bunshin_no_jutsu_team_b_nagoya_0812');
if (h558Rows.length !== 16) throw new Error(`Expected 16 H558 rows; found ${h558Rows.length}.`);

const backupDir = resolve(root, 'output/r15/backups/H558-staged-path-repair');
mkdirSync(backupDir, { recursive: true });
const backupFile = resolve(backupDir, 'staged-members.before.json');
if (!existsSync(backupFile)) copyFileSync(resolve(root, stagedPath), backupFile);

let updated = 0;
for (const row of h558Rows) {
  const member = staged.find((item) => item.id === row.member_id);
  if (!member) continue;
  const path = member.cohort_memberships?.find((item) => item.cohort_label === row.cohort);
  if (!path) {
    if (member.cohort_memberships?.length === 1) throw new Error(`Single staged cohort path mismatch for ${row.member_name_ja}.`);
    continue;
  }
  const point = roster.date_evidence.find((fact) => fact.member_id === row.member_id && fact.topic_group === row.topic_group);
  if (!point) throw new Error(`Missing H558 date fact for ${row.member_name_ja}.`);
  path.source_ids = [...new Set([...(path.source_ids ?? []), ...row.source_ids])];
  path.membership_intervals_verified ??= [];
  if (!path.membership_intervals_verified.some((item) => item.activity_presence_at === point.date_value && item.source_ids?.includes('AKB15-S2160'))) {
    const canonical = coverage.members.find((item) => item.id === row.member_id)?.membership_intervals_verified?.find((item) => item.activity_presence_at === point.date_value && item.source_ids?.includes('AKB15-S2160'));
    if (!canonical) throw new Error(`Missing canonical H558 point for ${row.member_name_ja}.`);
    path.membership_intervals_verified.push(structuredClone(canonical));
  }
  path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2009])].sort((a, b) => a - b);
  path.verification_status ??= [];
  const note = 'H558: official planned Team B roster and one attendee account name this member at the 2009-08-12 Nagoya stop; no other stop or continuous interval inferred.';
  if (Array.isArray(path.verification_status)) {
    if (!path.verification_status.includes(note)) path.verification_status.push(note);
  } else if (!path.verification_status.includes(note)) path.verification_status += `; ${note}`;
  updated += 1;
}

writeFileSync(resolve(root, stagedPath), `${JSON.stringify(staged, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ repaired_staged_paths: updated, total_h558_rows: h558Rows.length, backup: 'output/r15/backups/H558-staged-path-repair/staged-members.before.json' }));
