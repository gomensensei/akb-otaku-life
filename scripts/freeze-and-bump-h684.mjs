import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = (...parts) => path.join(root, ...parts);
const sourceVersion = 'growth-0.34.0';
const nextVersion = 'growth-0.35.0';
const targets = [p('src/sim/engine-v34.ts'), p('src/sim/akb-life-v34.ts')];
const freezeExists = targets.map(file => fs.existsSync(file));
if (freezeExists.some(Boolean) && !freezeExists.every(Boolean)) throw new Error('Only part of the H684 freeze exists; stop rather than overwrite it.');

const currentEngine = fs.readFileSync(p('src/sim/engine.ts'), 'utf8');
const currentLife = fs.readFileSync(p('src/sim/akb-life.ts'), 'utf8');
if (!currentEngine.includes(`export const ENGINE_VERSION = '${sourceVersion}'`)) throw new Error('Active engine is not growth-0.34.0.');
if (!currentLife.includes("from './engine';")) throw new Error('Could not identify the active life-engine type import.');
if (freezeExists.every(Boolean)) {
  const frozenEngine = fs.readFileSync(targets[0], 'utf8');
  const frozenLife = fs.readFileSync(targets[1], 'utf8');
  if (!frozenEngine.includes(`export const ENGINE_VERSION = '${sourceVersion}'`) || !frozenEngine.includes("from './akb-life-v34';") || !frozenLife.includes("from '../world/akb-moments-v24';") || !frozenLife.includes("from './engine-v34';") || frozenLife.includes('regional-tv-check')) {
    throw new Error('Existing v34 files do not match a clean pre-H684 freeze; stop rather than overwrite them.');
  }
} else {
  if (!currentLife.includes("from '../world/akb-moments-v24';")) throw new Error('Expected active 0.34 life engine to use moments v24.');
  fs.writeFileSync(targets[0], currentEngine.replace("from './akb-life';", "from './akb-life-v34';"), 'utf8');
  fs.writeFileSync(targets[1], currentLife.replace("from './engine';", "from './engine-v34';"), 'utf8');
}

const rename = new Map([
  ['PREVIOUS_ENGINE_VERSION', 'PREVIOUS_PREVIOUS_ENGINE_VERSION'],
  ['PREVIOUS_PREVIOUS_ENGINE_VERSION', 'PREVIOUS_THIRD_ENGINE_VERSION'],
  ['PREVIOUS_THIRD_ENGINE_VERSION', 'PREVIOUS_FOURTH_ENGINE_VERSION'],
  ['PREVIOUS_FOURTH_ENGINE_VERSION', 'PREVIOUS_FIFTH_ENGINE_VERSION'],
  ['PREVIOUS_FIFTH_ENGINE_VERSION', 'PREVIOUS_SIXTH_ENGINE_VERSION'],
  ['PREVIOUS_SIXTH_ENGINE_VERSION', 'PREVIOUS_SEVENTH_ENGINE_VERSION'],
  ['PREVIOUS_SEVENTH_ENGINE_VERSION', 'PREVIOUS_EIGHTH_ENGINE_VERSION'],
  ['PREVIOUS_EIGHTH_ENGINE_VERSION', 'PREVIOUS_NINTH_ENGINE_VERSION'],
  ['PREVIOUS_NINTH_ENGINE_VERSION', 'PREVIOUS_TENTH_ENGINE_VERSION'],
  ['PREVIOUS_TENTH_ENGINE_VERSION', 'PREVIOUS_ELEVENTH_ENGINE_VERSION'],
  ['PREVIOUS_ELEVENTH_ENGINE_VERSION', 'PREVIOUS_TWELFTH_ENGINE_VERSION'],
  ['PREVIOUS_TWELFTH_ENGINE_VERSION', 'PREVIOUS_THIRTEENTH_ENGINE_VERSION'],
  ['PREVIOUS_THIRTEENTH_ENGINE_VERSION', 'PREVIOUS_FOURTEENTH_ENGINE_VERSION'],
  ['PREVIOUS_FOURTEENTH_ENGINE_VERSION', 'PREVIOUS_FIFTEENTH_ENGINE_VERSION'],
  ['PREVIOUS_FIFTEENTH_ENGINE_VERSION', 'PREVIOUS_SIXTEENTH_ENGINE_VERSION'],
  ['PREVIOUS_SIXTEENTH_ENGINE_VERSION', 'PREVIOUS_SEVENTEENTH_ENGINE_VERSION'],
  ['PREVIOUS_SEVENTEENTH_ENGINE_VERSION', 'PREVIOUS_EIGHTEENTH_ENGINE_VERSION'],
  ['PREVIOUS_EIGHTEENTH_ENGINE_VERSION', 'PREVIOUS_NINETEENTH_ENGINE_VERSION'],
  ['PREVIOUS_NINETEENTH_ENGINE_VERSION', 'PREVIOUS_TWENTIETH_ENGINE_VERSION'],
  ['PREVIOUS_TWENTIETH_ENGINE_VERSION', 'PREVIOUS_TWENTY_FIRST_ENGINE_VERSION'],
  ['PREVIOUS_TWENTY_FIRST_ENGINE_VERSION', 'PREVIOUS_TWENTY_SECOND_ENGINE_VERSION'],
]);
const shiftNames = text => text.replace(/\bPREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION\b/g, name => rename.get(name) ?? name);
function replaceOnce(text, from, to, file) {
  const count = text.split(from).length - 1;
  if (count !== 1) throw new Error(`${file}: expected one occurrence of ${from}, found ${count}`);
  return text.replace(from, to);
}
function read(relative) { return fs.readFileSync(p(relative), 'utf8'); }
function write(relative, text) { fs.writeFileSync(p(relative), text, 'utf8'); }

let engine = shiftNames(read('src/sim/engine.ts'));
engine = replaceOnce(engine, "import * as v33 from './engine-v33';", "import * as v33 from './engine-v33';\nimport * as v34 from './engine-v34';", 'engine.ts');
engine = replaceOnce(engine, "export const AKB_LIFE_VERSION = 'growth-0.12.0';", "export const AKB_LIFE_VERSION = 'growth-0.12.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.34.0';", 'engine.ts');
engine = replaceOnce(engine, `export const ENGINE_VERSION = '${sourceVersion}'`, `export const ENGINE_VERSION = '${nextVersion}'`, 'engine.ts');
engine = replaceOnce(engine, '  if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v33.create(config);', '  if(version===PREVIOUS_ENGINE_VERSION)return v34.create(config);\n  if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v33.create(config);', 'engine.ts create route');
engine = replaceOnce(engine, '  if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v33.resources(s as v33.State);', '  if(s.version===PREVIOUS_ENGINE_VERSION)return v34.resources(s as v34.State);\n  if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v33.resources(s as v33.State);', 'engine.ts resources route');
engine = replaceOnce(engine, '  if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v33.choiceReason(s as v33.State,c as v33.Choice);', '  if(s.version===PREVIOUS_ENGINE_VERSION)return v34.choiceReason(s as v34.State,c as v34.Choice);\n  if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v33.choiceReason(s as v33.State,c as v33.Choice);', 'engine.ts choice route');
engine = replaceOnce(engine, '  if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v33.command(session as v33.Session,input as v33.Command);', '  if(session.state.version===PREVIOUS_ENGINE_VERSION)return v34.command(session as v34.Session,input as v34.Command);\n  if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v33.command(session as v33.Session,input as v33.Command);', 'engine.ts command route');
write('src/sim/engine.ts', engine);

let save = shiftNames(read('src/sim/save.ts'));
save = replaceOnce(save, 'ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION,', 'ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION,', 'save.ts import');
save = replaceOnce(save, 'engine:z.enum([ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION,', 'engine:z.enum([ENGINE_VERSION,PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION,', 'save.ts allowlist');
write('src/sim/save.ts', save);

let ui = shiftNames(read('src/ui/main.ts'));
ui = replaceOnce(ui, 'ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION,', 'ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION,', 'main.ts import');
ui = replaceOnce(ui, 's.version===ENGINE_VERSION||s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION', 's.version===ENGINE_VERSION||s.version===PREVIOUS_ENGINE_VERSION||s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION', 'main.ts workplace predicate');
ui = replaceOnce(ui, "from '../world/akb-moments-v24';", "from '../world/akb-moments-v25';", 'main.ts active moments');
write('src/ui/main.ts', ui);

let life = read('src/sim/akb-life.ts');
life = replaceOnce(life, "from '../world/akb-moments-v24';", "from '../world/akb-moments-v25';", 'akb-life.ts active moments');
write('src/sim/akb-life.ts', life);

for (const relative of ['package.json', 'package-lock.json']) {
  const text = read(relative);
  if (!text.includes('"version": "0.34.0"')) throw new Error(`${relative}: expected package version 0.34.0`);
  write(relative, text.replaceAll('"version": "0.34.0"', '"version": "0.35.0"'));
}

const matrixPath = p('config/qa/playable-slice-matrix.json');
const matrix = JSON.parse(fs.readFileSync(matrixPath, 'utf8'));
if (matrix.engine_version !== sourceVersion) throw new Error(`matrix engine version must be ${sourceVersion}`);
matrix.engine_version = nextVersion;
matrix.updated_at = '2026-11-22';
fs.writeFileSync(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');

console.log(JSON.stringify({ frozen: ['src/sim/engine-v34.ts', 'src/sim/akb-life-v34.ts'], previous: sourceVersion, current: nextVersion, schema: 1, previously_supported_routes_retained: 21, versioned_previous_routes_now: 22, active_moments: 'v25' }, null, 2));
