import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const paths = ['src/sim/engine-v121.ts', 'src/sim/akb-life-v121.ts'];
const rows = paths.map((file) => {
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute)) throw new Error(`Missing frozen v121 file: ${file}`);
  const bytes = fs.readFileSync(absolute);
  return { file, bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase() };
});
const output = path.join(root, 'output/h885/frozen-v121-sha256.json');
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, `${JSON.stringify({ batch: 'H885', frozen_engine: 'growth-0.121.0', frozen_moments: 'v104', files: rows }, null, 2)}\n`, 'utf8');
console.log(JSON.stringify(rows, null, 2));
