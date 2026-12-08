import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { API } from 'typescript/unstable/sync';
import { createVirtualFileSystem } from 'typescript/unstable/fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = path.join(ROOT, 'output', 'h937');
const REPORT_PATH = path.join(OUTPUT_DIR, 'shadow-bind-diagnostics-h937.json');
const RUN = process.argv.includes('--run');
const slash = (value) => value.replace(/\\/g, '/');
const INPUTS = [
  { version: 'growth-0.119.0', shadow: 'output/h933/shadow/src/sim/akb-life-v119.shadow.ts' },
  { version: 'growth-0.120.0', shadow: 'output/h933/shadow/src/sim/akb-life-v120.shadow.ts' },
  { version: 'growth-0.124.0', shadow: 'output/h933/shadow/src/sim/akb-life-active-0.124.shadow.ts' },
];

function diagnosticRow(d) {
  const msg = typeof d.messageText === 'string' ? d.messageText : d.messageText?.messageText ?? 'unknown diagnostic';
  return { code: d.code, category: d.category, message: msg };
}

function inspect(input, index) {
  const originalPath = path.join(ROOT, input.shadow);
  const source = fs.readFileSync(originalPath, 'utf8');
  const virtualRoot = slash(path.join(OUTPUT_DIR, 'virtual', `case-${index + 1}`));
  const configPath = slash(path.join(virtualRoot, 'tsconfig.json'));
  const sourcePath = slash(path.join(virtualRoot, 'akb-life.ts'));
  const config = {
    compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', noResolve: true, noLib: true, noEmit: true, strict: false },
    files: ['./akb-life.ts'],
    include: [],
  };
  const vfs = createVirtualFileSystem({ [configPath]: JSON.stringify(config), [sourcePath]: source });
  const api = new API({ cwd: slash(ROOT), fs: vfs });
  let snapshot;
  try {
    snapshot = api.updateSnapshot({ openProjects: [configPath], openFiles: [sourcePath] });
    const project = snapshot.getProject(configPath) ?? snapshot.getDefaultProjectForFile(sourcePath);
    if (!project) throw new Error('isolated TS project unavailable');
    const sourceFiles = [...project.program.getSourceFileNames()].map((x) => slash(x));
    const bindDiagnostics = project.program.getBindDiagnostics(sourcePath).map(diagnosticRow);
    return {
      version: input.version,
      shadow: input.shadow,
      shadow_sha256: crypto.createHash('sha256').update(source).digest('hex'),
      source_files: sourceFiles,
      isolated_to_target_source: sourceFiles.length === 1 && sourceFiles[0] === sourcePath,
      bind_diagnostics: bindDiagnostics,
      bind_diagnostic_count: bindDiagnostics.length,
      pass: sourceFiles.length === 1 && sourceFiles[0] === sourcePath && bindDiagnostics.length === 0,
    };
  } finally {
    snapshot?.dispose();
    api.close();
  }
}

if (!RUN) {
  process.stdout.write('No binder diagnostics requested. Pass --run to inspect each isolated shadow file.\n');
} else {
  try {
    if (fs.existsSync(REPORT_PATH)) throw new Error('refusing to overwrite output/h937/shadow-bind-diagnostics-h937.json');
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    const rows = INPUTS.map(inspect);
    const report = {
      batch: 'H937',
      date: '2026-12-01',
      scope: 'Per-file TypeScript 7 binder diagnostics on H933 shadows using isolated one-source virtual projects.',
      parser_invoked: true,
      bind_invoked: true,
      semantic_typecheck_invoked: false,
      module_resolution_invoked: false,
      runtime_wired: false,
      runtime_verified: false,
      rows,
      overall_bind_pass: rows.every((x) => x.pass),
      limitation: 'Binder diagnostics are not semantic typecheck, module resolution, compilation, runtime, save or replay evidence.',
    };
    fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
    process.stdout.write(JSON.stringify({
      batch: report.batch,
      rows: rows.map(({ version, isolated_to_target_source, bind_diagnostic_count, pass }) => ({ version, isolated_to_target_source, bind_diagnostic_count, pass })),
      overall_bind_pass: report.overall_bind_pass,
      report: path.relative(ROOT, REPORT_PATH),
      runtime_verified: false,
    }, null, 2) + '\n');
  } catch (error) {
    process.stderr.write(`H937 isolated binder audit stopped: ${error.stack ?? error.message}\n`);
    process.exitCode = 1;
  }
}
