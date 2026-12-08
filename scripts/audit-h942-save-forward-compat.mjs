import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = path.join(ROOT, 'output', 'h942');
const REPORT_PATH = path.join(OUTPUT_DIR, 'save-forward-compat-h942.json');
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
  return index < 0 ? null : { file, line: index + 1, excerpt: lines[index].trim().slice(0, 320) };
}

function assertion(id, statement, rows) {
  return { id, statement, passed: rows.every(Boolean), evidence: rows.filter(Boolean) };
}

const save = 'src/sim/save.ts';
const engine = 'src/sim/engine.ts';
const checks = [
  assertion('strict_save_envelope_schema1', 'The save envelope is strict schema 1 and carries format, engine, world, geo, rng, initial config, command log, checkpoint and checksum; command history is capped at 2,000.', [
    evidence(save, /const SaveSchema=z\.object\(\{format:z\.literal\('otaku-life-save'\),schema:z\.literal\(1\),engine:z\.enum\(/),
    evidence(save, /initial:ConfigSchema,commands:z\.array\(CommandSchema\)\.max\(2000\),checkpoint:z\.unknown\(\),checksum:z\.string\(\)\}\)\.strict\(\)/),
  ]),
  assertion('command_log_shape_is_bounded', 'Recorded command variants are advance, choose with a bounded string ID, careerFocus and learningFocus; a defer feature can use an existing choose ID without adding a new serialized command variant.', [
    evidence(save, /z\.object\(\{type:z\.literal\('choose'\),id:z\.string\(\)\.min\(1\)\.max\(60\)\}\)\.strict\(\)/),
    evidence(save, /const CommandSchema=z\.discriminatedUnion\('type',\[/),
  ]),
  assertion('encode_captures_checkpoint_and_log', 'Encoding persists the original Config, recorded commands, complete state checkpoint and checksum of canonical state.', [
    evidence(save, /initial:session\.initial,commands:session\.commands,checkpoint:session\.state,checksum:hash\(canonical\(session\.state\)\)\.toString\(16\)/),
  ]),
  assertion('decode_replays_pinned_engine', 'Decoding recreates the session using the saved engine string, replays each command, then compares both checksum and canonical state to the checkpoint; this is replay validation, not an automatic migration.', [
    evidence(save, /let session=create\(d\.initial,d\.engine\)/),
    evidence(save, /for\(const c of d\.commands\)session=command\(session,c\)/),
    evidence(save, /hash\(snapshot\)\.toString\(16\)!==d\.checksum\|\|canonical\(d\.checkpoint\)!==snapshot/),
  ]),
  assertion('engine_0124_and_0120_dispatch', 'The active engine identifies as growth-0.124.0 and create/command retain explicit dispatch for archived growth-0.120.0.', [
    evidence(engine, /export const ENGINE_VERSION = 'growth-0\.124\.0'/),
    evidence(engine, /if\(version===PREVIOUS_GROWTH_120_ENGINE_VERSION\)return v120\.create\(config\)/),
    evidence(engine, /if\(session\.state\.version===PREVIOUS_GROWTH_120_ENGINE_VERSION\)return v120\.command/),
  ]),
  assertion('current_0124_pair_not_yet_frozen', 'No immutable engine-v124.ts or akb-life-v124.ts snapshot exists yet; do not edit the active .124 pair for a new defer feature until its exact bytes and baseline behavior have been frozen and checked.', [
    !fs.existsSync(path.join(ROOT, 'src/sim/engine-v124.ts')) ? { file: 'src/sim/engine-v124.ts', line: null, excerpt: 'File absent: no engine-v124 immutable snapshot.' } : null,
    !fs.existsSync(path.join(ROOT, 'src/sim/akb-life-v124.ts')) ? { file: 'src/sim/akb-life-v124.ts', line: null, excerpt: 'File absent: no akb-life-v124 immutable snapshot.' } : null,
  ]),
  assertion('checkpoint_is_opaque_but_replay_checked', 'The outer validator treats checkpoint as unknown, but the decoder compares it with a full deterministic replay; an added state field therefore needs deterministic initialization and same-version replay semantics.', [
    evidence(save, /checkpoint:z\.unknown\(\)/),
    evidence(save, /canonical\(d\.checkpoint\)!==snapshot/),
    evidence(save, /function canonical\(value:unknown\)/),
  ]),
  assertion('version_envelope_is_not_generic_migration', 'Save parsing pins the world, geography and RNG revisions to current literal values and accepts only enumerated engine versions; save schema compatibility cannot be inferred from the opaque checkpoint alone.', [
    evidence(save, /world:z\.literal\(WORLD_VERSION\),geo:z\.literal\(GEO_CONFIG\.revision\),rng:z\.literal\(RNG_VERSION\)/),
    evidence(save, /engine:z\.enum\(\[ENGINE_VERSION, PREVIOUS_GROWTH_123_ENGINE_VERSION, PREVIOUS_GROWTH_122_ENGINE_VERSION, PREVIOUS_GROWTH_121_ENGINE_VERSION, PREVIOUS_GROWTH_120_ENGINE_VERSION/),
  ]),
];

const inputFiles = [save, engine, 'src/sim/engine-v120.ts', 'src/sim/akb-life-v120.ts', 'src/sim/akb-life.ts', 'src/ui/main.ts'];
const report = {
  batch: 'H942',
  date: '2026-12-01',
  scope: 'Read-only static audit of save schema, command replay and engine-version dispatch to define a forward-only contract for a future H877 defer/reminder state.',
  result: checks.every((check) => check.passed) ? 'PASS_STATIC_SAVE_COMPAT_TRACE' : 'FAIL_STATIC_SAVE_COMPAT_TRACE',
  checks,
  contract: [
    'Before any new runtime edit, preserve the exact current growth-0.124.0 engine.ts and active akb-life.ts as immutable versioned snapshots and verify their byte hashes; no such .124 pair currently exists.',
    'Implement defer/reminder only in a new engine growth version; preserve the former engine/life implementation and dispatch for existing saved engine versions.',
    'Prefer a new pending-choice ID carried by the existing choose command and a deterministic optional deferred-record state field. Do not add a new CommandSchema variant unless the serialized command shape truly needs it.',
    'Initialize the new state field identically for every new-version create/replay; keep prior engine state shapes and command logs unchanged. Bound and deterministically order deferred entries.',
    'Keep schema 1 only if the outer envelope and serialized command grammar remain unchanged; explicitly add the new engine version to SaveSchema.engine. Any envelope or command-format change needs a deliberate schema migration.',
    'When replaying an old save, the stored engine version selects old engine semantics. An opt-in migration to the new engine must be a separate, explicit path; do not silently reinterpret the old checkpoint.',
    'Do not call this compatible until actual old-save encode/decode/replay comparisons pass for representative engine versions and the new reminder path is verified.'
  ],
  not_verified: [
    'No save was encoded/decoded and no replay was executed; the audit proves source shape only.',
    'No engine-v124 immutable pair exists. Current .124 preservation and parser/runtime viability have not been established by this audit.',
    'No schema/state/command, router, RNG, UI, runtime or player data was changed; no build, browser, game or tests ran.'
  ],
  inputs: inputFiles.map((file) => {
    const data = fs.readFileSync(path.join(ROOT, file));
    return { path: file, bytes: data.length, sha256: sha256(data) };
  })
};

if (RUN) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n');
  const failed = checks.filter((check) => !check.passed);
  process.stdout.write(`${report.result}: ${checks.length - failed.length}/${checks.length} static assertions; ${path.relative(ROOT, REPORT_PATH)}\n`);
  if (failed.length) {
    for (const item of failed) process.stderr.write(`FAIL ${item.id}: ${item.statement}\n`);
    process.exitCode = 1;
  }
} else {
  process.stdout.write('Use --run to write the H942 static save compatibility trace.\n');
}
