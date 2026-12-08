import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = path.join(ROOT, 'output', 'h935', 'parser-gate-feasibility-h935.json');
const WRITE = process.argv.includes('--write');
const require = createRequire(import.meta.url);
const FILES = [
  { source: 'src/sim/akb-life-v119.ts', shadow: 'output/h933/shadow/src/sim/akb-life-v119.shadow.ts' },
  { source: 'src/sim/akb-life-v120.ts', shadow: 'output/h933/shadow/src/sim/akb-life-v120.shadow.ts' },
  { source: 'src/sim/akb-life.ts', shadow: 'output/h933/shadow/src/sim/akb-life-active-0.124.shadow.ts' },
];

const existsAsTs = (base) => [base + '.ts', base + '.tsx', base + '.d.ts', path.join(base, 'index.ts')].some((candidate) => fs.existsSync(candidate));
const linesOfImports = (text) => [...text.matchAll(/^import[^\r\n]*?from\s*["']([^"']+)["'];?\s*$/gm)].map((m) => m[1]);

try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const tsPackage = JSON.parse(fs.readFileSync(require.resolve('typescript/package.json'), 'utf8'));
  const tsApi = require('typescript');
  const astApi = await import('typescript/unstable/ast');
  const knownParsers = ['esbuild', 'oxc-parser', '@oxc-project/parser', '@swc/core', '@babel/parser', '@typescript/native-preview'];
  const parserPackages = Object.fromEntries(knownParsers.map((name) => {
    try { return [name, require.resolve(name)]; } catch { return [name, null]; }
  }));
  const rows = FILES.map(({ source, shadow }) => {
    const text = fs.readFileSync(path.join(ROOT, shadow), 'utf8');
    const imports = linesOfImports(text);
    const originalDir = path.dirname(path.join(ROOT, source));
    const shadowDir = path.dirname(path.join(ROOT, shadow));
    const resolvedOriginal = imports.map((id) => path.resolve(originalDir, id));
    const resolvedShadow = imports.map((id) => path.resolve(shadowDir, id));
    return {
      source,
      shadow,
      direct_imports: imports.length,
      original_relative_imports_resolved: resolvedOriginal.filter(existsAsTs).length,
      shadow_relative_imports_resolved: resolvedShadow.filter(existsAsTs).length,
      unresolved_shadow_specifiers: imports.filter((id, i) => !existsAsTs(resolvedShadow[i])),
    };
  });
  const report = {
    batch: 'H935',
    date: '2026-12-01',
    purpose: 'Static feasibility check for a parser-only gate over one H933 shadow file at a time.',
    typescript: {
      declared_version: packageJson.devDependencies?.typescript ?? null,
      installed_version: tsPackage.version,
      package_root_exports_only_version: Object.keys(tsApi).length <= 3 && typeof tsApi.createSourceFile !== 'function',
      createSourceFile_available: typeof tsApi.createSourceFile === 'function',
      unstable_ast_exports_parser: Object.keys(astApi).some((name) => /parse|createSourceFile/i.test(name)),
      unstable_sync_api_exports_syntactic_diagnostics: /getSyntacticDiagnostics\(file\??:/.test(fs.readFileSync(path.join(ROOT, 'node_modules/typescript/dist/api/sync/api.d.ts'), 'utf8')),
      note: 'TypeScript 7 exposes a server-backed sync API with per-file syntactic diagnostics; the package root does not expose the classic in-process createSourceFile API.',
    },
    direct_parser_packages: parserPackages,
    rows,
    finding: 'A parser-only pass can conceptually avoid resolving imports, but the H933 files are placed under output/h933 so their relative import specifiers do not resolve there. The available TypeScript path is a server API rather than a direct in-process parser call. No isolated project/virtual-filesystem adapter has yet been implemented or invoked.',
    decision: 'Do not use Vitest, tsc, build, or a module-aware transform as a substitute. Next, assess an isolated tsconfig/virtual-filesystem adapter using the installed TypeScript 7 sync API and its per-file syntactic-diagnostics method; make no dependency change unless that route is infeasible.',
    parser_invoked: false,
    runtime_wired: false,
    runtime_verified: false,
  };
  if (WRITE) {
    if (fs.existsSync(path.dirname(OUTPUT))) throw new Error('refusing to overwrite existing output/h935');
    fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
    fs.writeFileSync(OUTPUT, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
  }
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
} catch (error) {
  process.stderr.write(`H935 parser feasibility audit stopped: ${error.message}\n`);
  process.exitCode = 1;
}
