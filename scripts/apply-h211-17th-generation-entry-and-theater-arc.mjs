import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const matrixPath = resolve(root, 'config/qa/history-interaction-matrix.json');
const matrix = JSON.parse(readFileSync(matrixPath, 'utf8'));
if (matrix.rows.some((row) => row.id === 'H211')) throw new Error('H211 already exists; refusing to overwrite');
if (!readFileSync(resolve(root, 'docs/research/akb-2022-17th-generation-entry-to-theater-debut-h211.md'), 'utf8').includes('H211｜2022年17期生')) {
  throw new Error('H211 report missing or incomplete');
}

const claimIds = [...Array.from({ length: 12 }, (_, index) => `AKB15-C${188 + index}`), 'AKB15-C1180'];
const sourceIds = Array.from({ length: 13 }, (_, index) => `AKB15-S${188 + index}`);
const eventIds = [
  'akb-2022-17th-theater-reveal-stream',
  'akb-2022-17th-tgc-teen-fukuoka',
  'akb-2022-17th-first-bomb-gravure',
  'akb-2022-17ken-stream-launch',
  'akb-2022-17th-theater-first-date-announced',
  'akb-2022-17th-theater-first-date-postponed',
  'akb-2022-17th-theater-first-date-rescheduled',
  'akb-2022-17th-theater-first-performance-held',
  'akb-2022-60th-single-and-firsts',
  'akb-2022-60th-vertical-mv-and-okinawa',
  'akb-2022-60th-wonderful-love-17th-track',
];
matrix.rows.push({
  id: 'H211',
  subject: '2022年17期生：從公開亮相、地方舞台與付費內容到劇場初日延期及回看',
  year_range: '2022',
  claim_ids: claimIds,
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'existing official and contemporaneous sources establish public reveal, Fukuoka performance, magazine and paid-stream paths, planned/postponed/rescheduled/held theater debut, one documented withdrawal, and 60th-single work; 43 member rows are shared/date-bounded candidates, not 43 individual biographies',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the Apr 30 reveal announcement, May 4 public reveal, May 8 Fukuoka appearance, May/June magazine, July paid channel, Aug 16 planned theater start, Aug 9 postponement, Sep 4 rescheduled performance, and Sep 5 archive route as distinct knowledge dates and access paths. Preserve the TGC teen venue rules, but leave the original publication date of ticket terms unknown. The official page dates the 17期 special-live listing May 5, after the Apr 17 application close; do not frame applying after learning AKB would appear as a reachable route. An eligible teen may have applied earlier for other lineup or event reasons, but no player application or win is presumed. Leave stream availability by region unknown. Treat the ¥880 subscription as a historical optional cost, with free announcement and skip routes. Name the eight announced theater performers only for that initial cast; the 2022-08-09 notice gives group-level postponement context and no individual diagnosis. Record 長谷川新奈’s Aug 28 activity end as 活動辞退/活動終了, retain the publicly stated university/activity balance and last-activity date without turning it into a private member story or an inevitable player loss. Keep 佐藤綺星’s first selection separate from players choosing an oshi; the 17期 group track does not prove every prior member remained in that product version. Player schedule, region, money, school, work, family and later discovery may change access; no ticket application, attendance, refund, viewing, purchase or fan reaction is presumed. All data and choices remain research-only; do not change runtime/save/replay or the frozen v0.11.',
  evidence: [
    ...sourceIds.map((id) => `data/research/2026-10-25-akb-milestones/sources.json#${id}`),
    ...claimIds.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    ...eventIds.map((id) => `data/research/2026-10-25-akb-milestones/events.json#${id}`),
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only synthesis of existing sourced records. Adds one matrix row only: zero new sources, claims, group events, member-event candidates, or verified member-years. The player routes are author-created design hypotheses, not tested gameplay or historical fan testimony.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
writeFileSync(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ id: 'H211', row_count: matrix.counts.rows, check_count: matrix.counts.checks, gap_count: matrix.counts.gap }, null, 2));
