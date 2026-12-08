import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = path.join(ROOT, 'output', 'h940');
const REPORT_PATH = path.join(OUTPUT_DIR, 'h877-trigger-window-h940.json');
const RUN = process.argv.includes('--run');
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const loaded = new Map();

function read(file) {
  if (!loaded.has(file)) loaded.set(file, fs.readFileSync(path.join(ROOT, file), 'utf8'));
  return loaded.get(file);
}

function evidence(file, pattern) {
  const lines = read(file).split(/\r?\n/);
  const index = lines.findIndex((line) => pattern.test(line));
  return index < 0 ? null : { file, line: index + 1, excerpt: lines[index].trim().slice(0, 240) };
}

function assertion(id, statement, rows) {
  return { id, statement, passed: rows.every(Boolean), evidence: rows.filter(Boolean) };
}

const lifeFiles = ['src/sim/akb-life-v120.ts', 'src/sim/akb-life.ts'];
const engineFiles = ['src/sim/engine-v120.ts', 'src/sim/engine.ts'];
const momentFile = 'src/world/akb-moments-v103.ts';
const checks = [
  assertion('moment_dates_and_exposure', 'The invitation is available 2005-11-15 and closes 2005-11-25; the postponement is available 2005-11-28; both 12% values are simulation exposure weights.', [
    evidence(momentFile, /available: '2005-11-15'/),
    evidence(momentFile, /closes: '2005-11-25'/),
    evidence(momentFile, /available: '2005-11-28'/),
    evidence(momentFile, /exposureChance: 0\.12/),
  ]),
  assertion('encounter_gate', 'Both life implementations require age 6+, Japan residence or date 2010+, and family media access, prior fan awareness, or language skill 4+ before searching for an AKB moment.', lifeFiles.map((file) => evidence(file, /age\(s\)>=6&&\(s\.residence\.country==='JP'\|\|s\.date>='2010-01-01'\)&&\(s\.origin\.family\.mediaAccess\|\|s\.fan\.aware\|\|s\.skills\.language>=4\)/))),
  assertion('moment_eligibility', 'The candidate search filters to published-by-date moments not predating the player, within the 95-day news window, unseen, and momentReachable; the invitation alone expires after its close date.', [
    ...lifeFiles.map((file) => evidence(file, /if\(m\.id===EARLY_THEATER_REHEARSAL_INVITATION&&m\.closes&&s\.date>m\.closes\)return false/)),
    ...lifeFiles.map((file) => evidence(file, /AKB_MOMENTS\.find\(x=>x\.available<=s\.date&&x\.available>=s\.origin\.birthDate&&daysSince\(x\.available,s\.date\)<=AKB_RULES\.newsWindowDays&&!a\.seen\.includes\(x\.id\)&&momentReachable\(s,x\)\)/)),
    evidence('src/sim/akb-life-v120.ts', /newsWindowDays:95/),
  ]),
  assertion('earliest_eligible_only', 'The ordered moment inventory is sorted by availability and the selector takes a single first match; later eligible events are not scanned in the same call.', [
    evidence('src/world/akb-moments-v103.ts', /AKB_MOMENTS = .*\.sort\(/),
    evidence('src/world/akb-moments-v107.ts', /\.sort\(/),
    ...lifeFiles.map((file) => evidence(file, /const m=AKB_MOMENTS\.find\(/)),
  ]),
  assertion('exposure_is_one_shot', 'The selector records a candidate as seen before drawing its exposure chance; a failed draw returns null and that moment is excluded from future searches.', lifeFiles.flatMap((file) => [
    evidence(file, /if\(m\)\{a\.seen\.push\(m\.id\);if\(m\.exposureChance!==undefined&&draw\(s\.rng,`akb\.exposure:\$\{m\.id\}`\)>=m\.exposureChance\)return null;return news\(s,m\);\}/),
  ])),
  assertion('proposal_priority', 'A pending event search runs before generic life prompts except while an active, unreviewed work peak blocks that call; outstanding ticket results/bookings/draw offers also take priority inside nextAkbPending.', [
    ...engineFiles.map((file) => evidence(file, /if\(!s\.workload\?\.active\|\|s\.workload\.active\.reviewed\|\|s\.employment\?\.arrangement==='leave'\)/)),
    ...lifeFiles.map((file) => evidence(file, /const unresolved=a\.draws\.find\(d=>!d\.resolved\);if\(unresolved\)return offer\(s,unresolved\);/)),
  ]),
  assertion('monthly_date_cadence', 'The state starts on its birth date; monthly advancement preserves the day when possible, clamps month-end, and then calls propose, which can query nextAkbPending.', [
    evidence('src/sim/engine.ts', /date:birthDate/),
    evidence('src/sim/engine.ts', /const day=d\.getUTCDate\(\)/),
    evidence('src/sim/engine.ts', /d\.setUTCDate\(Math\.min\(day,end\)\)/),
    evidence('src/sim/engine.ts', /propose\(s\);/),
    evidence('src/sim/engine.ts', /const akb=nextAkbPending\(s\)/),
  ]),
  assertion('world_log_is_separate', 'The month-end world chronicle records moments by availability interval without applying personal reachability or exposureChance; it is separate from an interactive pending encounter.', [
    evidence('src/sim/engine.ts', /recordAkbWorld\(s,from\)/),
    evidence('src/sim/akb-life.ts', /AKB_MOMENTS\.filter\(m=>m\.available>from&&m\.available<=s\.date&&!m\.playerOnly/),
  ]),
  assertion('life_cue_region_copy', 'H877 life cue has separate Tokyo-prefecture, other-Japan, and overseas text; overseas wording describes reading/saving although the pre-2010 encounter gate prevents overseas residence from reaching this 2005 moment.', [
    evidence('src/sim/akb-life.ts', /const place=s\.residence\.country==='JP'&&s\.residence\.prefecture==='JP-13'/),
    evidence('src/sim/akb-life.ts', /遠方玩家仍可只讀、保存或略過/),
    evidence('src/sim/akb-life.ts', /s\.residence\.country==='JP'\|\|s\.date>='2010-01-01'/),
  ]),
];

const inputFiles = [
  ...lifeFiles, ...engineFiles, momentFile, 'src/world/akb-moments-v107.ts',
];
const report = {
  batch: 'H940',
  date: '2026-12-01',
  scope: 'Static trigger-window trace for the H877 2005 public rehearsal invitation and postponement in frozen .120 and active .124 source.',
  result: checks.every((row) => row.passed) ? 'PASS_STATIC_TRIGGER_TRACE' : 'FAIL_STATIC_TRIGGER_TRACE',
  checks,
  derived_inferences: [
    { claim: 'Under ordinary monthly ticks and the H877 invitation window, a regular month/day anniversary lands within Nov 15–25 only on day 15 through day 25.', basis: ['birth-date state initialization', 'day-preserving addMonths', 'month() calls propose()', 'available=2005-11-15', 'closes=2005-11-25'], caveat: 'Static calendar inference, not an executed seed distribution. Scheduled ticket-result dates can call nextAkbPending between ordinary month ticks, so the day range is not a complete characterization of every call path.' },
    { claim: 'The invitation and postponement weights are 12% per eligible exposure draw, but each failed exposure is marked seen before returning, so it is a one-shot opportunity for that moment.', basis: ['exposureChance=0.12', 'a.seen.push before exposure draw'], caveat: 'This is a fictional game assumption, not historical media reach or a measured population probability.' },
    { claim: 'The overseas text branch in the H877 life cue is unreachable for overseas residents at the 2005 event date under the current global encounter gate.', basis: ['life cue country branches', 'canEncounterAkb requires Japan before 2010'], caveat: 'A source-level condition conflict; not browser or user-session evidence.' },
  ],
  not_verified: [
    'No seed was simulated; no demographic, calendar-day or country exposure rate was measured.',
    'No browser/gameplay, semantic/typecheck, module resolution, Vitest, build, save/load or replay ran.',
    'No official-source claim about who actually read the 2005 blog, overseas web access, applicant eligibility or real invite probabilities is inferred from the game gates.',
    'Static queue order does not prove the event reaches a player when prior pending systems or individual life conditions intervene.',
  ],
  inputs: inputFiles.map((file) => {
    const data = Buffer.from(read(file), 'utf8');
    return { path: file, bytes: data.length, sha256: sha256(data) };
  }),
};

if (!RUN) {
  process.stdout.write(`H940 plan: ${checks.length} static trigger assertions; run with --run to write ${path.relative(ROOT, REPORT_PATH)}.\n`);
} else {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n', 'utf8');
  process.stdout.write(`H940 ${report.result}: ${checks.filter((row) => row.passed).length}/${checks.length} static assertions; ${path.relative(ROOT, REPORT_PATH)}\n`);
  if (report.result !== 'PASS_STATIC_TRIGGER_TRACE') process.exitCode = 1;
}
