import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = path.join(ROOT, 'output', 'h933');
const SHADOW = path.join(OUTPUT, 'shadow', 'src', 'sim');
const MODE = process.argv.includes('--write') ? 'write' : 'plan-only';
const TICK = String.fromCharCode(96);
const EOL = '\r\n';

const INPUTS = [
  { source: 'src/sim/akb-life-v119.ts', name: 'akb-life-v119.shadow.ts', sha256: 'efe61828fcfe11dfd92601b23dcf73abd8bfaa927b5da7eecd49207b1c391f7d' },
  { source: 'src/sim/akb-life-v120.ts', name: 'akb-life-v120.shadow.ts', sha256: 'fec5de0d671b5931f3694b7f759bb4fa0f8f6aab5f0360d9d8904faad7537da7' },
  { source: 'src/sim/akb-life.ts', name: 'akb-life-active-0.124.shadow.ts', sha256: 'a7083954c7282df8233bf17a5337afb7bad5ef8ccbf53a8c00bd9968e164225c' },
];

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function insist(condition, message) {
  if (!condition) throw new Error(message);
}

function replaceExact(text, before, after, expected, id, changes) {
  const actual = text.split(before).length - 1;
  insist(actual === expected, `${id}: expected ${expected} match(es), found ${actual}`);
  if (actual) text = text.replaceAll(before, after);
  changes.push({ id, expected, actual });
  return text;
}

function replaceRegex(text, regex, after, expected, id, changes) {
  const matches = [...text.matchAll(regex)];
  if (expected !== null) insist(matches.length === expected, `${id}: expected ${expected} match(es), found ${matches.length}`);
  text = text.replace(regex, after);
  changes.push({ id, expected: expected === null ? 'all scoped matches' : expected, actual: matches.length });
  return text;
}

function renameDeclarationLines(text, declaration, names, id, changes) {
  const lines = text.split(/\r?\n/);
  const indexes = [];
  for (let i = 0; i < lines.length; i++) if (lines[i].trimStart().startsWith(`const ${declaration}=`)) indexes.push(i);
  insist(indexes.length === names.length, `${id}: expected ${names.length} declarations, found ${indexes.length}`);
  for (let i = 0; i < indexes.length; i++) lines[indexes[i]] = lines[indexes[i]].replace(`const ${declaration}=`, `const ${names[i]}=`);
  changes.push({ id, expected: names.length, actual: indexes.length });
  return lines.join(EOL);
}

function transform(original, file) {
  let text = original.replace(/\r?\n/g, EOL);
  const changes = [];

  text = replaceExact(text, "|'maeda-march-save|'maeda-election-read'", "|'maeda-march-save'|'maeda-election-read'", 1, 'fix-response-union-quote', changes);
  const requestHourReturn = 'return ' + TICK + '${schedule}；${place}。' + TICK + ';};';
  text = replaceExact(text, 'return ${schedule}；;};', requestHourReturn, 1, 'repair-request-hour-template', changes);
  text = replaceExact(text, 'const electionAppealChoices=m.id===ELECTION_APPEAL_MOMENT?', 'const electionAppealChoices=m.id===ELECTION_APPEAL_MOMENT?[', 1, 'open-election-appeal-options-array', changes);
  text = replaceExact(text, 'const kamikyokutachiChoices=m.id===KAMIKYOKUTACHI_ID?', 'const kamikyokutachiChoices=m.id===KAMIKYOKUTACHI_ID?[', 1, 'open-kamikyokutachi-options-array', changes);

  text = renameDeclarationLines(text, 'ELECTION_RESULTS', ['ELECTION_2014_RESULTS', 'ELECTION_2009_RESULTS'], 'split-election-result-owners', changes);
  text = replaceExact(text,
    'const ELECTION_MOMENTS=[ELECTION_CAMPAIGN,ELECTION_FIRST,ELECTION_INTERIM,ELECTION_RESULTS] as const;',
    'const ELECTION_MOMENTS=[ELECTION_CAMPAIGN,ELECTION_FIRST,ELECTION_INTERIM,ELECTION_2009_RESULTS] as const;',
    1, 'bind-election-moments-to-2009-owner', changes);
  text = replaceExact(text, '[ELECTION_RESULTS]:{', '[ELECTION_2009_RESULTS]:{', 1, 'bind-election-copy-to-2009-owner', changes);
  text = replaceRegex(text, /\bELECTION_RESULTS\b/g, 'ELECTION_2014_RESULTS', null, 'bind-remaining-election-result-refs-to-2014-owner', changes);

  text = renameDeclarationLines(text, 'electionLifeCue', ['electionLifeCue2014', 'electionLifeCue2009'], 'split-election-life-cue-owners', changes);
  text = replaceRegex(text, /electionOptions\.(?:read|save)[^\r\n]*/g, (line) => line.replace(/\belectionLifeCue\(/g, 'electionLifeCue2009('), 2, 'bind-2009-election-choice-cues', changes);
  text = replaceRegex(text, /\belectionLifeCue\b/g, 'electionLifeCue2014', null, 'bind-remaining-election-cue-refs-to-2014-owner', changes);
  text = renameDeclarationLines(text, 'electionChoices', ['election2014Choices', 'election2009Choices'], 'split-election-choice-owners', changes);
  text = replaceExact(text, '...electionChoices,', '...election2014Choices,\r\n     ...election2009Choices,', 1, 'retain-both-election-choice-routes', changes);

  text = renameDeclarationLines(text, 'requestHourLifeCue', ['requestHourLifeCue2019', 'requestHourLifeCueLegacy'], 'split-request-hour-life-cue-owners', changes);
  text = replaceRegex(text, /\brequestHourLifeCue\b/g, 'requestHourLifeCue2019', null, 'bind-request-hour-cues-default-to-2019', changes);
  text = replaceRegex(text, /[^\r\n]*(?:akb-reqhour-|REQHOUR_FINAL|REQHOUR_PRODUCT)[^\r\n]*/g,
    (line) => line.replace(/\brequestHourLifeCue2019\(/g, 'requestHourLifeCueLegacy('), null, 'bind-legacy-request-hour-choice-and-handler-cues', changes);
  text = renameDeclarationLines(text, 'requestHourChoices', ['requestHour2019Choices', 'requestHourLegacyChoices'], 'split-request-hour-choice-owners', changes);
  const fakeNewline = TICK + 'r' + TICK + 'n';
  text = replaceExact(text,
    '...stageHandoverChoices,' + fakeNewline + '      ...requestHourChoices,',
    '...stageHandoverChoices,\r\n      ...requestHour2019Choices,',
    1, 'replace-literal-newline-and-bind-2019-options', changes);
  text = replaceExact(text, '...requestHourChoices,', '...requestHourLegacyChoices,', 1, 'bind-legacy-request-hour-options', changes);

  const teamKIf = 'if(e.id===TEAM_K_FINALE&&TEAM_K_FINALE_RESPONSES.has(e.response))';
  text = replaceExact(text, teamKIf + EOL + '      const saved=', teamKIf + ' {' + EOL + '      const saved=', 1, 'open-team-k-finale-handler-block', changes);

  const residuals = {
    unionTypo: (text.match(/\|'maeda-march-save\|'maeda-election-read'/g) || []).length,
    brokenRequestHourTemplate: (text.match(/return \$\{schedule\}；;};/g) || []).length,
    missingConditionalArrays: (text.match(/const (?:electionAppealChoices=m\.id===ELECTION_APPEAL_MOMENT|kamikyokutachiChoices=m\.id===KAMIKYOKUTACHI_ID)\?\r?\n/g) || []).length,
    literalNewlineToken: (text.match(new RegExp(TICK + 'r' + TICK + 'n', 'g')) || []).length,
    unblockedTeamKIf: (text.match(/if\(e\.id===TEAM_K_FINALE&&TEAM_K_FINALE_RESPONSES\.has\(e\.response\)\)\r?\n\s*const saved=/g) || []).length,
    duplicateOwners: {},
  };
  for (const name of ['ELECTION_RESULTS', 'electionLifeCue', 'electionChoices', 'requestHourLifeCue', 'requestHourChoices']) {
    residuals.duplicateOwners[name] = (text.match(new RegExp('^const ' + name + '=', 'gm')) || []).length;
  }
  insist(Object.values(residuals).filter((x) => typeof x === 'number').every((n) => n === 0), `${file}: known residual syntax signatures remain`);
  insist(Object.values(residuals.duplicateOwners).every((n) => n === 0), `${file}: a duplicate owner declaration remains`);
  return { text, changes, residuals };
}

function main() {
  insist(MODE === 'plan-only' || process.argv.includes('--write'), 'use --plan-only or --write');
  if (MODE === 'write') insist(!fs.existsSync(OUTPUT), `refusing to overwrite existing output: ${path.relative(ROOT, OUTPUT)}`);
  const records = [];
  for (const input of INPUTS) {
    const sourcePath = path.join(ROOT, input.source);
    const original = fs.readFileSync(sourcePath, 'utf8');
    const sourceHash = sha256(original);
    insist(sourceHash === input.sha256, `${input.source}: source hash changed; expected ${input.sha256}, got ${sourceHash}`);
    const result = transform(original, input.source);
    records.push({
      source: input.source,
      shadow: `output/h933/shadow/src/sim/${input.name}`,
      source_sha256: sourceHash,
      source_bytes_utf8: Buffer.byteLength(original, 'utf8'),
      shadow_sha256: sha256(result.text),
      shadow_bytes_utf8: Buffer.byteLength(result.text, 'utf8'),
      transformations: result.changes,
      residual_signatures: result.residuals,
      shadow_text: result.text,
    });
  }

  const report = {
    batch: 'H933',
    date: '2026-12-01',
    mode: MODE,
    purpose: 'Isolated reversible shadow-source preview; never connected to runtime router.',
    runtime_wired: false,
    parser_verified: false,
    runtime_verified: false,
    source_modified: false,
    restore_method: 'Delete only output/h933 after reviewing the manifest; original source paths remain byte-identical.',
    limitations: [
      'Textual transformations are a review artifact, not a TypeScript parser or compiler result.',
      'H877 historical save/replay behavior is not verified by this shadow preview.',
      'The output does not change frozen manifests or resolve parser defects outside the listed exact signatures.',
    ],
    files: records.map(({ shadow_text, ...record }) => record),
  };

  if (MODE === 'write') {
    fs.mkdirSync(SHADOW, { recursive: true });
    for (let i = 0; i < records.length; i++) fs.writeFileSync(path.join(SHADOW, INPUTS[i].name), records[i].shadow_text, { flag: 'wx' });
    fs.writeFileSync(path.join(OUTPUT, 'shadow-source-preview-h933.json'), JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
  }
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
}

try {
  main();
} catch (error) {
  process.stderr.write(`H933 shadow preview stopped safely: ${error.message}\n`);
  process.exitCode = 1;
}
