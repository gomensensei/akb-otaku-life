import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const readText = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const readJson = (file) => JSON.parse(readText(file));
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').toUpperCase();
const checks = [];
const check = (id, condition, detail) => {
  checks.push({ id, status: condition ? 'PASS' : 'FAIL', detail });
  if (!condition) throw new Error(`${id}: ${detail}`);
};

const frozen = readJson('output/h885/frozen-v121-sha256.json');
for (const entry of frozen.files) check(`freeze:${entry.file}`, sha256(entry.file) === entry.sha256, `SHA-256 matches ${entry.sha256}`);
const frozenEngine = readText('src/sim/engine-v121.ts');
const frozenLife = readText('src/sim/akb-life-v121.ts');
const activeEngine = readText('src/sim/engine.ts');
const activeLife = readText('src/sim/akb-life.ts');
const save = readText('src/sim/save.ts');
const moments = readText('src/world/akb-moments-v105.ts');
check('freeze:life-import', frozenEngine.includes("from './akb-life-v121'"), 'frozen engine dispatches to the frozen life module');
check('freeze:moments-v104', frozenLife.includes("akb-moments-v104"), 'frozen .121 life keeps the prior moment collection');
check('active:version', activeEngine.includes("ENGINE_VERSION = 'growth-0.122.0'"), 'active engine is growth-0.122.0');
check('active:legacy-dispatch', ['create(', 'resources(', 'choiceReason(', 'command('].every((name) => activeEngine.includes(`PREVIOUS_GROWTH_121_ENGINE_VERSION)return v121.${name}`)), 'all four .121 API routes dispatch to the frozen engine');
check('active:moment-import', activeLife.includes("from '../world/akb-moments-v105'"), 'active AKB life uses moments v105');
check('active:save-schema', save.includes("schema:z.literal(1)") && save.includes('PREVIOUS_GROWTH_121_ENGINE_VERSION'), 'schema 1 accepts active and previous engine versions');
check('moment:date-source', moments.includes("id: TAKAHASHI_GRADUATION_VIDEO_RELEASE") && moments.includes("available: '2016-07-20'") && moments.includes("sources: ['AKB15-S91']"), 'moment date and source are present');
check('moment:weight-boundary', moments.includes('exposureChance: 0.12') && moments.includes('不是當年商品觸及率'), '0.12 is labelled as a game-only encounter weight');
check('route:choices', ['akb-takahashi-video-read', 'akb-takahashi-video-save', 'akb-takahashi-video-pass'].every((id) => activeLife.includes(id)), 'read, save-for-later and skip options are wired');
check('route:passive-save', activeLife.includes("new Set(['takahashi-video-save'])") && activeLife.includes("e.response==='takahashi-video-save'"), 'save-for-later avoids the ordinary interest increment');

const route = readJson('data/research/2026-10-25-member-chronology/player-route-h885.json');
check('route:research-record', route.id === 'H885' && route.runtime_verified === undefined && route.verification.runtime_verified === false, 'route record explicitly keeps runtime verification false');
check('source:claim-anchor', readJson('data/research/2026-10-25-akb-milestones/sources.json').some((source) => source.id === 'AKB15-S91') && readJson('data/research/2026-10-25-akb-milestones/claims.json').some((claim) => claim.id === 'AKB15-C2399'), 'route source and claim exist in the central research ledgers');

const history = readJson('config/qa/history-interaction-matrix.json');
const hRow = history.rows.find((row) => row.id === 'H885');
check('matrix:history-counts', history.rows.length === 664 && history.counts.rows === 664 && history.counts.checks === 662 && history.counts.code_wired_unverified === 26 && history.counts.runtime_verified_contracts === 0, `history counts are ${history.rows.length}/${history.counts.checks}, code-wired ${history.counts.code_wired_unverified}, runtime ${history.counts.runtime_verified_contracts}`);
check('matrix:history-status', Boolean(hRow) && hRow.runtime_verified === false && hRow.owner_assignments_added === 0 && hRow.candidate_families_reviewed === 0 && hRow.source_roster_name_placements === 0, 'H885 is a runtime-unverified route row with no member-owner reconciliation');
const playable = readJson('config/qa/playable-slice-matrix.json');
const pRow = playable.features.find((feature) => feature.id === 'H885-takahashi-video-release-player-route');
const criteria = playable.features.reduce((sum, feature) => sum + feature.acceptance.length, 0);
check('matrix:playable-counts', playable.features.length === 185 && criteria === 1749 && playable.engine_version === 'growth-0.122.0', `playable matrix is ${playable.features.length} features/${criteria} criteria at ${playable.engine_version}`);
check('matrix:playable-status', Boolean(pRow) && pRow.status === 'runtime_code_wired_unverified' && pRow.acceptance.length === 8 && pRow.acceptance.every((item) => item.runtime_verified === false), 'all eight H885 criteria remain runtime-unverified');
for (const file of [
  'docs/research/akb-2016-takahashi-video-release-player-route-h885.md',
  'docs/qa/h885-takahashi-video-release-route-static-acceptance.md',
  'PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
]) check(`artifact:${file}`, fs.existsSync(path.join(root, file)), 'file exists');

const result = {
  batch: 'H885',
  validation_type: 'static source and matrix reconciliation only',
  generated_at: '2026-11-30',
  pass: checks.length,
  fail: 0,
  runtime_verified: false,
  forbidden_checks_run: false,
  checks,
};
const out = 'output/h885/static-reconciliation-2026-11-30.json';
fs.mkdirSync(path.dirname(path.join(root, out)), { recursive: true });
fs.writeFileSync(path.join(root, out), `${JSON.stringify(result, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ batch: result.batch, pass: result.pass, fail: result.fail, runtime_verified: result.runtime_verified, output: out }, null, 2));
