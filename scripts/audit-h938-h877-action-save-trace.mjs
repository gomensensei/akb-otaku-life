import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = path.join(ROOT, 'output', 'h938');
const REPORT_PATH = path.join(OUTPUT_DIR, 'h877-action-save-trace-h938.json');
const RUN = process.argv.includes('--run');
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const files = new Map();

function source(file) {
  if (!files.has(file)) files.set(file, fs.readFileSync(path.join(ROOT, file), 'utf8'));
  return files.get(file);
}

function lineEvidence(file, pattern) {
  const lines = source(file).split(/\r?\n/);
  const index = lines.findIndex((line) => pattern.test(line));
  return index < 0 ? null : { file, line: index + 1, excerpt: lines[index].trim().slice(0, 260) };
}

function check(id, description, evidence, passed = evidence.every(Boolean)) {
  return { id, description, passed, evidence: evidence.filter(Boolean) };
}

const checks = [];
const moments = 'src/world/akb-moments-v103.ts';
const lifeFiles = ['src/sim/akb-life-v120.ts', 'src/sim/akb-life.ts'];
const engineFiles = ['src/sim/engine-v120.ts', 'src/sim/engine.ts'];

checks.push(check('moment_ids', 'The two H877 moment identifiers are declared and used as moment IDs in the v103 data layer.', [
  lineEvidence(moments, /export const EARLY_THEATER_REHEARSAL_INVITATION =/),
  lineEvidence(moments, /export const EARLY_THEATER_REHEARSAL_POSTPONEMENT =/),
  lineEvidence(moments, /id: EARLY_THEATER_REHEARSAL_INVITATION/),
  lineEvidence(moments, /id: EARLY_THEATER_REHEARSAL_POSTPONEMENT/),
]));

const reexportFiles = [103, 104, 105, 106, 107].map((v) => `src/world/akb-moments-v${v}.ts`);
const reexportEvidence = reexportFiles.map((file, index) => lineEvidence(file, new RegExp(`export \\* from './akb-moments-v${index === 0 ? 102 : 102 + index}'`)));
checks.push(check('moment_reexport_chain', 'The v103 moment layer reaches active v107 through successive re-exports; frozen v120 imports v103 directly and active life imports v107.', [
  ...reexportEvidence,
  lineEvidence('src/sim/akb-life-v120.ts', /EARLY_THEATER_REHEARSAL_INVITATION.*EARLY_THEATER_REHEARSAL_POSTPONEMENT.*akb-moments-v103/),
  lineEvidence('src/sim/akb-life.ts', /EARLY_THEATER_REHEARSAL_INVITATION.*EARLY_THEATER_REHEARSAL_POSTPONEMENT.*akb-moments-v107/),
]));

checks.push(check('choice_and_lifecycle_gate', 'Both life implementations add the invitation/postponement calendar choice and enforce the invitation deadline gate.', lifeFiles.flatMap((file) => [
  lineEvidence(file, /if\(m\.id===EARLY_THEATER_REHEARSAL_INVITATION&&m\.closes&&s\.date>m\.closes\)return false/),
  lineEvidence(file, /o\('akb-early-rehearsal-calendar'.*type:'react',id:m\.id,response:'note'\},0,1\)/),
  lineEvidence(file, /\.\.\.earlyTheaterRehearsalChoices/),
])));

checks.push(check('generic_react_memory_handler', 'The common react handler accepts non-ignore responses, applies the note-interest path, and appends a dated FanMemory keyed by event ID and response.', lifeFiles.flatMap((file) => [
  lineEvidence(file, /if\(e\.type==='react'\)/),
  lineEvidence(file, /if\(e\.response!=='ignore'\)/),
  lineEvidence(file, /e\.response==='note'\?AKB_RULES\.quickNoteInterest/),
  lineEvidence(file, /a\.memories\.push\(\{id:e\.id,observed:s\.date,response:e\.response,echoed:false\}\)/),
])));

checks.push(check('engine_choice_dispatch_and_command_log', 'The .120 and active engines resolve a choice ID from pending choices, invoke the AKB handler, dispatch choose commands, and append the command to the session log.', engineFiles.flatMap((file) => [
  lineEvidence(file, /const c=p\.choices\.find\(x=>x\.id===id\)/),
  lineEvidence(file, /const followup=applyAkbAction\(s,c\)/),
  lineEvidence(file, /else if\(input\.type==='choose'\)choose\(s,input\.id\)/),
  lineEvidence(file, /next\.commands\.push\(structuredClone\(input\)\)/),
])));

checks.push(check('state_and_save_shape', 'State contains AkbLife, AkbLife contains FanMemory records, and save encoding places the entire state checkpoint plus command sequence in the save payload.', [
  lineEvidence('src/sim/engine.ts', /akb\?:AkbLife/),
  lineEvidence('src/sim/akb-life.ts', /memories:FanMemory\[\]/),
  lineEvidence('src/sim/save.ts', /initial:session\.initial,commands:session\.commands,checkpoint:session\.state,checksum:hash\(canonical\(session\.state\)\)/),
  lineEvidence('src/sim/save.ts', /checkpoint:z\.unknown\(\)/),
]));

checks.push(check('decode_replay_integrity_path', 'Decode reconstructs from the saved initial config and engine by replaying saved commands, then compares the replayed state hash and checkpoint; this is code evidence, not a round-trip execution.', [
  lineEvidence('src/sim/save.ts', /let session=create\(d\.initial,d\.engine\)/),
  lineEvidence('src/sim/save.ts', /for\(const c of d\.commands\)session=command\(session,c\)/),
  lineEvidence('src/sim/save.ts', /hash\(snapshot\).*d\.checksum.*canonical\(d\.checkpoint\).*snapshot/),
]));

const inputs = [
  ...reexportFiles,
  'src/sim/akb-life-v120.ts', 'src/sim/akb-life.ts',
  'src/sim/engine-v120.ts', 'src/sim/engine.ts', 'src/sim/save.ts',
];
const report = {
  batch: 'H938',
  date: '2026-12-01',
  scope: 'Static source trace for H877 2005 public-rehearsal invitation/postponement choice, action handler, memory, command log and save/replay shape.',
  result: checks.every((item) => item.passed) ? 'PASS_STATIC_TRACE' : 'FAIL_STATIC_TRACE',
  checks,
  not_verified: [
    'No runtime or gameplay execution.',
    'No save encode/decode round-trip or replay execution.',
    'No semantic/typecheck, module resolution, Vitest, build, browser, save/load or legacy replay validation.',
    'Static source links do not prove user-visible choice reachability, deterministic replay, persistence success or compatibility.',
  ],
  inputs: inputs.map((file) => {
    const data = Buffer.from(source(file), 'utf8');
    return { path: file, bytes: data.length, sha256: sha256(data) };
  }),
};

if (!RUN) {
  process.stdout.write(`H938 plan: ${checks.length} static assertions over ${inputs.length} source files; pass with --run to write ${path.relative(ROOT, REPORT_PATH)}.\n`);
} else {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n', 'utf8');
  process.stdout.write(`H938 ${report.result}: ${checks.filter((item) => item.passed).length}/${checks.length} static assertions; ${path.relative(ROOT, REPORT_PATH)}\n`);
  if (report.result !== 'PASS_STATIC_TRACE') process.exitCode = 1;
}
