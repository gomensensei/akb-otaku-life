import fs from 'node:fs';
import { createHash } from 'node:crypto';

const read = (path) => fs.readFileSync(path, 'utf8');
const json = (path) => JSON.parse(read(path));
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const responseIds = ['election-appeal-roster-read', 'election-appeal-access-check', 'election-appeal-save-date'];
const reportPath = 'output/h736/static-audit-2026-11-24.json';
const failures = [];
const checks = [];
function check(id, condition, evidence) {
  const row = { id, status: condition ? 'PASS' : 'FAIL', evidence };
  checks.push(row);
  if (!condition) failures.push(row);
}

const manifest = json('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h736.json');
const event = json('data/research/2026-10-25-akb-milestones/events.json').find((row) => row.id === 'akb-2010-election-appeal-comment-distribution-2010-05-19');
const source = json('data/research/2026-10-25-akb-milestones/sources.json').find((row) => row.id === 'AKB15-S1393');
const claim = json('data/research/2026-10-25-akb-milestones/claims.json').find((row) => row.id === 'AKB15-C1400');
const engine = read('src/sim/engine.ts');
const save = read('src/sim/save.ts');
const life = read('src/sim/akb-life.ts');
const moments = read('src/world/akb-moments-v75.ts');
const frozenEngine = read('src/sim/engine-v85.ts');
const frozenLife = read('src/sim/akb-life-v85.ts');
const freeze = json('output/h736/frozen-v85-sha256.json');
const playable = json('config/qa/playable-slice-matrix.json');
const history = json('config/qa/history-interaction-matrix.json');
const feature = playable.features.find((row) => row.id === 'H736-2010-election-appeal-daily-roster-and-streaming-conditions');
const historyRow = history.rows.find((row) => row.id === 'H736');
const backup = json('output/h736/prewrite-2026-11-24/manifest.json');

check('H736-01', freeze.engine_version === 'growth-0.85.0' && freeze.files['src/sim/engine-v85.ts'] === sha256(frozenEngine) && freeze.files['src/sim/akb-life-v85.ts'] === sha256(frozenLife), 'Frozen .85 engine/life files match their SHA manifest.');
check('H736-02', backup.files.length === 15 && backup.files.every((row) => fs.existsSync(row.backup) && sha256(read(row.backup)) === row.sha256), 'All 15 H736 write-input backups match prewrite hashes.');
check('H736-03', engine.includes("ENGINE_VERSION = 'growth-0.86.0'") && engine.includes("PREVIOUS_ENGINE_VERSION = 'growth-0.85.0'") && engine.includes("import * as v85 from './engine-v85';"), 'Active version is .86 and the frozen .85 module is imported.');
check('H736-04', ['v85.create(config)', 'v85.resources(', 'v85.choiceReason(', 'v85.command('].every((needle) => engine.includes(needle)), 'All four active dispatchers route .85 sessions through engine-v85.');
check('H736-05', engine.includes("PREVIOUS_SEVENTY_THIRD_ENGINE_VERSION = 'growth-0.13.0'") && save.includes('PREVIOUS_SEVENTY_THIRD_ENGINE_VERSION'), 'Older engine-version aliases shift in order and preserve the oldest supported version.');
check('H736-06', save.includes('schema:z.literal(1)') && save.includes('PREVIOUS_ENGINE_VERSION') && engine.includes("PREVIOUS_ENGINE_VERSION = 'growth-0.85.0'"), 'Save schema remains 1 and .85 is in the compatibility allowlist.');
check('H736-07', json('package.json').version === '0.86.0' && json('package-lock.json').version === '0.86.0', 'Package manifests agree on .86.0.');
check('H736-08', moments.includes("import {AKB_MOMENTS as V74") && moments.includes("available:'2010-05-19'") && moments.includes("id:ELECTION_APPEAL_ROSTER_2010"), 'v75 appends one dated moment to v74.');
check('H736-09', moments.includes('松原夏海') && moments.includes('米沢 瑠美') && moments.includes('渡辺 麻友') && moments.includes('若林 倫香'), 'The four official names are present in the new moment text.');
check('H736-10', moments.includes('頁面原文標作') && moments.includes('不把它當成已核實的米沢瑠美身份或在籍隊伍'), 'The printed team label is explicitly left unresolved.');
check('H736-11', moments.includes("sources:['AKB15-S1393']") && source.url.endsWith('/news/detailpage/5599') && claim.source_ids.includes('AKB15-S1393'), 'The card reuses the directly opened official source and linked claim.');
check('H736-12', source.retrieval_status?.includes('Directly opened official page') && source.observed_via?.includes('1MB streaming') && source.observed_via?.includes('no 3MB'), 'Official page retrieval records the roster and bandwidth terms.');
check('H736-13', moments.includes('不提供3MB或下載') && moments.includes('境外可達性'), 'The dated card preserves stream/download and unknown overseas access conditions.');
check('H736-14', moments.includes('exposureChance:0.14') && moments.includes('不是歷史觸及率'), 'Encounter chance is labelled as a simulation assumption.');
check('H736-15', life.includes("from '../world/akb-moments-v75';") && life.includes("const ELECTION_APPEAL_RESPONSES=new Set(['election-appeal-roster-read','election-appeal-access-check','election-appeal-save-date'])"), 'Active life module imports v75 and recognizes the three typed response IDs.');
check('H736-16', responseIds.every((id) => life.includes(id)), 'Each response is present in the action type and runtime paths.');
check('H736-17', life.includes('const electionAppealChoices=m.id===ELECTION_APPEAL_MOMENT') && life.includes('...electionAppealChoices,'), 'All three event-specific options are connected to the card choice list.');
check('H736-18', life.includes('electionAppealLifeCue') && life.includes('輪班') && life.includes('境外可達性'), 'Choice text adapts to life stage, work schedule and region without guaranteeing access.');
check('H736-19', life.includes('沒有影片逐字稿') && life.includes('會員投票資格') && life.includes('不等於每種方式完全沒有成本'), 'Response handling avoids invented transcript, ballot rights and blanket zero-cost claims.');
check('H736-20', life.includes('ELECTION_APPEAL_RESPONSES.has(e.response)') && life.includes('玩家自己的閱讀／保存記憶'), 'The response changes fictional personal memory/interest only.');
check('H736-21', event.playability?.startsWith('research_only;') && event.scope_note.includes('or a playback log'), 'The central history event remains research_only and does not prove viewing.');
check('H736-22', playable.engine_version === 'growth-0.86.0' && playable.features.length === 153 && feature?.acceptance.length === 17 && feature.acceptance.every((row) => row.implemented && !row.runtime_verified) && feature.runtime_verified === false, 'Playable matrix records one 17-criterion static-only H736 feature.');
check('H736-23', history.runtime === 'growth-0.86.0' && history.rows.length === 591 && history.counts.rows === 591 && history.counts.checks === 591 && history.counts.partial_mechanism === 67 && history.counts.gap === 522 && history.counts.reference_study_only === 2 && history.counts.runtime_verified_contracts === 0, 'Historical matrix counts reconcile to the new partial row; no runtime-verified row is introduced.');
check('H736-24', historyRow?.runtime_status === 'partial_mechanism' && historyRow.runtime_verified === false && historyRow.claim_ids.length === 1, 'H736 stays partial and links the one existing claim.');
check('H736-25', manifest.status === 'runtime_code_wired_unverified' && manifest.runtime_verified === false && manifest.base_to_addition.additions.new_runtime_moments === 1 && manifest.base_to_addition.additions.sources_added === 0 && manifest.base_to_addition.additions.claims_added === 0 && manifest.base_to_addition.additions.group_events_added === 0 && manifest.base_to_addition.additions.member_year_rows_added === 0, 'Manifest distinguishes one runtime moment from unchanged research/member rows.');
check('H736-26', manifest.criteria.length === 17 && manifest.criteria.every((row) => row.implemented && !row.runtime_verified) && manifest.compatibility.save_schema === 1 && manifest.limits.some((item) => item.includes('米沢瑠美 team label')), 'Manifest acceptance criteria and unresolved fact boundary are explicit.');
check('H736-27', fs.existsSync('docs/research/akb-2010-election-appeal-runtime-h736.md') && fs.existsSync('docs/qa/h736-report.md') && read('PROGRESS.md').startsWith('# H736 最新進度') && read('CODEX_HANDOFF.md').startsWith('# 最新交接 H736') && read('TASKS.md').startsWith('# 最新任務狀態 H736'), 'H736 research, QA and handoff files lead with the active slice.');
check('H736-28', ['README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'].every((path) => !read(path).includes('[object Object]')), 'Updated top-level records contain no accidental object placeholders.');

const passed = checks.filter((row) => row.status === 'PASS').length;
const report = { id: 'H736-static-audit', date: '2026-11-24', scope: 'Static code/data/matrix/backup inspection only', passed, failed: checks.length - passed, checks, runtime_verified: false, note: 'No TypeScript, build, tests, browser, gameplay, save/load, old-save import, or replay was run.' };
fs.mkdirSync('output/h736', { recursive: true });
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
console.log(`H736 static audit: ${passed}/${checks.length} PASS, ${checks.length - passed} FAIL`);
for (const row of failures) console.log(`${row.id} FAIL: ${row.evidence}`);
if (failures.length) process.exitCode = 1;

