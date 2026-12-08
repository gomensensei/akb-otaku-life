import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { API } from 'typescript/unstable/sync';
import { createVirtualFileSystem } from 'typescript/unstable/fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = path.join(ROOT, 'output', 'h936');
const REPORT_PATH = path.join(OUTPUT_DIR, 'shadow-syntax-only-h936.json');
const RUN = process.argv.includes('--run');
const apiPath = (value) => value.replace(/\\/g, '/');
const INPUTS = [
  { version: 'growth-0.119.0', shadow: 'output/h933/shadow/src/sim/akb-life-v119.shadow.ts' },
  { version: 'growth-0.120.0', shadow: 'output/h933/shadow/src/sim/akb-life-v120.shadow.ts' },
  { version: 'growth-0.124.0', shadow: 'output/h933/shadow/src/sim/akb-life-active-0.124.shadow.ts' },
];

function summarizeDiagnostic(diagnostic) {
  const message = typeof diagnostic.messageText === 'string'
    ? diagnostic.messageText
    : diagnostic.messageText?.messageText ?? 'unknown diagnostic';
  return { code: diagnostic.code, category: diagnostic.category, message };
}

function parseOne(input, index) {
  const shadowText = fs.readFileSync(path.join(ROOT, input.shadow), 'utf8');
  const virtualRoot = apiPath(path.join(OUTPUT_DIR, 'virtual', `case-${index + 1}`));
  const configPath = apiPath(path.join(virtualRoot, 'tsconfig.json'));
  const sourcePath = apiPath(path.join(virtualRoot, 'akb-life.ts'));
  const config = {
    compilerOptions: {
      target: 'ES2022',
      module: 'ESNext',
      moduleResolution: 'Bundler',
      noResolve: true,
      noLib: true,
      noEmit: true,
      strict: false,
    },
    files: ['./akb-life.ts'],
    include: [],
  };
  const virtualFs = createVirtualFileSystem({
    [configPath]: JSON.stringify(config),
    [sourcePath]: shadowText,
  });
  const api = new API({ cwd: apiPath(ROOT), fs: virtualFs });
  let snapshot;
  try {
    snapshot = api.updateSnapshot({ openProjects: [configPath], openFiles: [sourcePath] });
    const project = snapshot.getProject(configPath) ?? snapshot.getDefaultProjectForFile(sourcePath);
    if (!project) throw new Error('TypeScript API did not create the isolated configured project');
    const sourceNames = [...project.program.getSourceFileNames()].map((name) => path.normalize(name));
    const expectedSource = path.normalize(sourcePath);
    const diagnostics = project.program.getSyntacticDiagnostics(sourcePath).map(summarizeDiagnostic);
    return {
      version: input.version,
      source: input.shadow,
      virtual_source: sourcePath,
      source_sha256: crypto.createHash('sha256').update(shadowText, 'utf8').digest('hex'),
      parser_invoked: true,
      typecheck_invoked: false,
      module_resolution_invoked: false,
      source_file_names: sourceNames,
      isolated_to_target_source: sourceNames.length === 1 && sourceNames[0] === expectedSource,
      diagnostics,
      syntactic_diagnostic_count: diagnostics.length,
      pass: sourceNames.length === 1 && sourceNames[0] === expectedSource && diagnostics.length === 0,
    };
  } finally {
    snapshot?.dispose();
    api.close();
  }
}

if (!RUN) {
  process.stdout.write('No parser invoked. Pass --run to parse each H933 shadow in a one-file virtual project.\n');
} else {
  try {
    if (fs.existsSync(REPORT_PATH)) throw new Error('refusing to overwrite output/h936/shadow-syntax-only-h936.json');
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    const rows = [];
    for (let i = 0; i < INPUTS.length; i++) rows.push(await parseOne(INPUTS[i], i));
    const report = {
      batch: 'H936',
      date: '2026-12-01',
      scope: 'Per-file TypeScript 7 syntactic diagnostics over H933 shadows using a two-file virtual FS (one tsconfig plus one source) for each invocation.',
      parser_invoked: true,
      typecheck_invoked: false,
      module_resolution_invoked: false,
      runtime_wired: false,
      runtime_verified: false,
      rows,
      overall_parse_pass: rows.every((row) => row.pass),
      limitation: 'Parser-only evidence does not establish type correctness, import resolution, dispatcher behavior, saves, or replay compatibility.',
    };
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(JSON.stringify({
      batch: report.batch,
      rows: rows.map(({ version, isolated_to_target_source, syntactic_diagnostic_count, pass }) => ({ version, isolated_to_target_source, syntactic_diagnostic_count, pass })),
      overall_parse_pass: report.overall_parse_pass,
      report: path.relative(ROOT, REPORT_PATH),
      runtime_verified: false,
    }, null, 2) + '\n');
  } catch (error) {
    process.stderr.write(`H936 isolated parser run stopped: ${error.stack ?? error.message}\n`);
    process.exitCode = 1;
  }
}
