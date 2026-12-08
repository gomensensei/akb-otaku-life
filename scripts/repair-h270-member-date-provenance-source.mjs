import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const p = {
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  discoveries: 'data/research/2026-10-25-akb-milestones/member-discoveries.json',
  events: 'data/research/2026-10-25-akb-milestones/member-events.json',
};
const staged = read(p.staged), discoveries = read(p.discoveries), events = read(p.events);
const sourceOfTruth = [...staged, ...discoveries];
const h264 = [...new Map(events.filter((event) => event.source_ids?.includes('AKB15-S1284') && event.member_year_counted === true && event.event_date === '2006-11-18' && event.topic_group === 'akb_2006_first_gong_show_shared_theater_event').map((event) => [event.member_name_ja, event])).values()];
const h268 = [...new Map(events.filter((event) => event.source_ids?.includes('AKB15-S1292') && event.member_year_counted === true && event.event_date === '2006-10-24' && event.topic_group === 'akb_2006_aitakatta_release_eve_team_k_show_and_cd_handshake').map((event) => [event.member_name_ja, event])).values()];
if (h264.length !== 16 || h268.length !== 16) throw new Error(`Expected 16 shared names in H264 and H268; found ${h264.length} and ${h268.length}.`);
const backupDir = resolve(root, 'output/r15/backups/h270-index-repair-before');
mkdirSync(backupDir, { recursive: true });
for (const path of [p.staged, p.discoveries, p.events, 'data/research/2026-10-25-member-chronology/member-year-coverage.json', 'data/research/2026-10-25-member-chronology/member-roster-register.json']) copyFileSync(resolve(root, path), resolve(backupDir, path.replaceAll('/', '__')));

for (const person of sourceOfTruth) {
  if (person.source_ids?.includes('AKB15-S1293')) person.source_ids = person.source_ids.filter((id) => id !== 'AKB15-S1293');
}
function addPresence(event, sourceId, date, topic) {
  const matches = sourceOfTruth.filter((person) => person.name_ja === event.member_name_ja && person.cohort === event.cohort);
  if (matches.length !== 1) throw new Error(`Expected one source identity for ${event.member_name_ja}; found ${matches.length}.`);
  const person = matches[0];
  if (!person.membership_years_verified?.includes(Number(date.slice(0, 4)))) throw new Error(`${event.member_name_ja} has no pre-existing ${date.slice(0, 4)} member-year; resolve the cohort path before adding only a date slice.`);
  person.membership_intervals_verified ??= [];
  if (person.membership_intervals_verified.some((row) => row.activity_presence_at === date && row.source_ids?.includes(sourceId))) return;
  person.membership_intervals_verified.push({
    valid_from: null,
    valid_to: null,
    activity_presence_at: date,
    interval_type: 'date-specific named public group-event presence; this confirms the cited event date only, not formal accession or continuous membership',
    source_ids: [sourceId],
    verification_status: event.verification_status,
    scope: `Shared ${topic} topic; the source-supported event candidate names this member for ${date}. It does not establish a formal join date, activity on other dates, or a complete event roster.`,
  });
}
for (const row of h264) addPresence(row, 'AKB15-S1284', '2006-11-18', row.topic_group);
for (const row of h268) addPresence(row, 'AKB15-S1292', '2006-10-24', row.topic_group);
write(p.staged, staged);
write(p.discoveries, discoveries);

const reportPath = resolve(root, 'docs/research/akb-2005-opening-stage-named-roster-crosswalk-h270.md');
let report = readFileSync(reportPath, 'utf8').replaceAll('13人因此新增', '12人因此新增').replaceAll('新增13個來源支持人年', '新增12個來源支持人年');
writeFileSync(reportPath, report, 'utf8');
for (const path of ['SOURCE_INVENTORY.md']) {
  const file = resolve(root, path);
  writeFileSync(file, readFileSync(file, 'utf8').replaceAll('13個新2005人年', '12個新2005人年'), 'utf8');
}
const matrixPath = resolve(root, 'config/qa/history-interaction-matrix.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const h270 = matrix.rows.find((row) => row.id === 'H270');
if (!h270) throw new Error('H270 matrix row missing.');
h270.note = h270.note.replace('13 new person-year records', '12 new person-year records');
writeFileSync(matrixPath, JSON.stringify(matrix, null, 2) + '\n', 'utf8');

console.log(JSON.stringify({ repairedSharedDateSlices: { H264: h264.length, H268: h268.length }, removedUnrelatedSourceRefsFromIdentityHeaders: 20, backupDir }, null, 2));
