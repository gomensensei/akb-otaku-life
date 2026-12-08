import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(root, 'config/qa/playable-slice-matrix.json');
const baselinePath = path.join(root, 'output/h927/prewrite-2026-12-01/playable-slice-matrix-before-h927.json');
const outputPath = path.join(root, 'output/h927/playable-slice-matrix-h927.json');

const review = {
  id: 'H927-2005-h877-runtime-compatibility-review',
  title: '2005公開彩排路線：版本、舊存檔與replay唯讀相容性審閱',
  status: 'static_compatibility_review_complete',
  scope: 'Read-only review of the existing H877 route. Do not add a duplicate event or claim dynamic compatibility based on source routing alone.',
  acceptance: [
    {
      id: 'H927-A',
      criterion: '現行growth-0.124.0入口仍包含H877兩張2005 moment、日期條件及玩家日程／記錄／略過選項。',
      implemented: true,
      runtime_verified: false,
      evidence: ['src/sim/akb-life.ts', 'src/world/akb-moments-v107.ts', 'src/world/akb-moments-v103.ts'],
    },
    {
      id: 'H927-B',
      criterion: 'H877由growth-0.120.0加入；growth-0.119.0凍結engine/life配對雜湊吻合，且凍結life沒有H877路線識別字。',
      implemented: true,
      runtime_verified: false,
      evidence: ['src/sim/engine-v120.ts', 'src/sim/akb-life-v120.ts', 'src/sim/engine-v119.ts', 'src/sim/akb-life-v119.ts', 'output/h877/frozen-v119-sha256.json'],
    },
    {
      id: 'H927-C',
      criterion: '現行dispatcher靜態保留.119與.120的create、resources、choiceReason、command版本路由；replay按指定版本建立並逐條派發命令。',
      implemented: true,
      runtime_verified: false,
      evidence: ['src/sim/engine.ts'],
    },
    {
      id: 'H927-D',
      criterion: 'save schema維持1，解碼版本白名單包含現行.124及舊版.120、.119；這只證明白名單／路由文字存在，不代表實際解碼或replay通過。',
      implemented: true,
      runtime_verified: false,
      evidence: ['src/sim/save.ts'],
    },
    {
      id: 'H927-E',
      criterion: '不新增事件、成員credit、存檔欄位或runtime行為；H877仍標示runtime_verified=false，未宣稱實玩或舊檔驗收。',
      implemented: true,
      runtime_verified: false,
      evidence: ['config/qa/playable-slice-matrix.json', 'docs/qa/h877-2005-public-rehearsal-route-static-acceptance.md', 'docs/qa/h927-h877-runtime-compatibility-static-acceptance.md'],
    },
  ],
  validation_note: 'Static source and frozen-hash review only. No compiler, build, automated test, browser, gameplay, save-load, or replay was run.',
};

function build(raw) {
  const matrix = JSON.parse(raw);
  if (!Array.isArray(matrix.features)) throw new Error('Playable matrix is missing features[].');
  if (matrix.features.some((feature) => feature.id === review.id)) throw new Error('H927 row already exists in baseline.');
  if (!matrix.features.some((feature) => feature.id === 'H877-2005-public-rehearsal-player-route')) throw new Error('H877 baseline feature is missing.');
  matrix.updated_at = '2026-12-01';
  matrix.features.push(review);
  return `${JSON.stringify(matrix, null, 2)}\n`;
}

const mode = process.argv[2] ?? '--plan-only';
if (mode === '--plan-only') {
  const raw = fs.readFileSync(sourcePath, 'utf8');
  const before = JSON.parse(raw);
  const after = JSON.parse(build(raw));
  console.log(JSON.stringify({ mode, baseline_features: before.features.length, output_features: after.features.length, h877_status: before.features.find((feature) => feature.id === 'H877-2005-public-rehearsal-player-route')?.status, h927_runtime_verified: review.acceptance.some((item) => item.runtime_verified), write_paths: [baselinePath, outputPath] }, null, 2));
} else if (mode === '--write') {
  if (fs.existsSync(baselinePath) || fs.existsSync(outputPath)) throw new Error('H927 snapshot path already exists; refusing to overwrite.');
  const raw = fs.readFileSync(sourcePath, 'utf8');
  const output = build(raw);
  fs.mkdirSync(path.dirname(baselinePath), { recursive: true });
  fs.writeFileSync(baselinePath, raw, 'utf8');
  fs.writeFileSync(outputPath, output, 'utf8');
  console.log(JSON.stringify({ mode, baseline_features: JSON.parse(raw).features.length, output_features: JSON.parse(output).features.length, baselinePath, outputPath }, null, 2));
} else if (mode === '--verify-existing') {
  if (!fs.existsSync(baselinePath) || !fs.existsSync(outputPath)) throw new Error('H927 baseline or output snapshot is missing.');
  const expected = build(fs.readFileSync(baselinePath, 'utf8'));
  const actual = fs.readFileSync(outputPath, 'utf8');
  if (actual !== expected) throw new Error('H927 matrix snapshot differs from deterministic expected output.');
  console.log(JSON.stringify({ mode, baseline_features: JSON.parse(fs.readFileSync(baselinePath, 'utf8')).features.length, output_features: JSON.parse(actual).features.length, h927_status: JSON.parse(actual).features.find((feature) => feature.id === review.id).status, verified: true }, null, 2));
} else {
  throw new Error(`Unknown mode: ${mode}`);
}
