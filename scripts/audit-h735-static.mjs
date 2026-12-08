import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const read = (path) => readFileSync(path, 'utf8');
const json = (path) => JSON.parse(read(path));
const hash = (text) => createHash('sha256').update(text).digest('hex');
const checkList = [];
const check = (id, passed, evidence) => checkList.push({ id, status: passed ? 'PASS' : 'FAIL', evidence });
const packageJson = json('package.json');
const lock = json('package-lock.json');
const engine = read('src/sim/engine.ts');
const save = read('src/sim/save.ts');
const life = read('src/sim/akb-life.ts');
const life84 = read('src/sim/akb-life-v84.ts');
const engine84 = read('src/sim/engine-v84.ts');
const moments74 = read('src/world/akb-moments-v74.ts');
const freeze = json('output/h735/frozen-v84-sha256.json');
const prewrite = json('output/h735/prewrite-2026-11-24/manifest.json');
const playable = json('config/qa/playable-slice-matrix.json');
const history = json('config/qa/history-interaction-matrix.json');
const manifest = json('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h735.json');
const events = json('data/research/2026-10-25-akb-milestones/events.json');
const claims = json('data/research/2026-10-25-akb-milestones/claims.json');
const sources = json('data/research/2026-10-25-akb-milestones/sources.json');
const event = events.find((row) => row.id === 'akb-2010-kamikyokutachi-first-weekly-album-no1');
const feature = playable.features.find((row) => row.id === 'H735-2010-kamikyokutachi-album-chart-memory');
const historyRow = history.rows.find((row) => row.id === 'H735');

check('H735-01', prewrite.files.length === 14 && prewrite.files.every((row) => existsSync(row.backup) && hash(read(row.backup)) === row.sha256), 'All changed top-level code/config/docs have intact prewrite backup copies.');
check('H735-02', freeze.engine_version === 'growth-0.84.0' && freeze.files['src/sim/engine-v84.ts'] === hash(engine84) && freeze.files['src/sim/akb-life-v84.ts'] === hash(life84), 'Frozen .84 engine/life snapshots match their recorded SHA-256 hashes.');
check('H735-03', engine84.includes("ENGINE_VERSION = 'growth-0.84.0'") && life84.includes("from '../world/akb-moments-v73';") && engine84.includes("from './akb-life-v84';"), 'Frozen .84 remains bound to its unchanged .84 narrative/catalog modules.');
check('H735-04', packageJson.version === '0.85.0' && lock.version === '0.85.0' && lock.packages?.['']?.version === '0.85.0' && engine.includes("ENGINE_VERSION = 'growth-0.85.0'"), 'Active package and engine are .85.0.');
check('H735-05', moments74.includes("import {AKB_MOMENTS as V73") && moments74.includes('...V73,KAMIKYOKUTACHI_ALBUM_NO1_MOMENT') && moments74.includes("available:'2010-04-13'") && moments74.includes("date:'2010-04-19'") && moments74.includes("publiclyKnownFrom:'2010-04-13'"), 'New moment preserves 2010 publication, event and chart-issue dates separately.');
check('H735-06', moments74.includes("sources:['AKB15-S1387','AKB15-S1388','AKB15-S1389']") && moments74.includes("audienceCountries:['JP']") && moments74.includes('exposureChance:0.2') && moments74.includes('假設性遊戲抽選參數'), 'Moment is source-linked, Japan-scope and identifies the exposure number as an invented game parameter.');
check('H735-07', moments74.includes('4月19日付週間アルバムランキング首位') && moments74.includes('初週29.5萬枚') && moments74.includes('不是獨立買家、聽眾或新飯人數'), 'Chart title and reported first-week copy measure are properly bounded.');
check('H735-08', moments74.includes('官方目錄分列通常盤與劇場盤') && moments74.includes('不證明當年各地有貨') && moments74.includes('境外新聞觸及'), 'Official catalogue data is not turned into historic stock or worldwide reach.');
check('H735-09', !!event && event.event_date === '2010-04-19' && event.known_since === '2010-04-13' && event.source_ids.length === 3 && event.claim_ids.length === 3, 'Existing H324 group event remains the source/claim-linked history record.');
check('H735-10', ['AKB15-C1393', 'AKB15-C1394', 'AKB15-C1395'].every((id) => claims.some((row) => row.id === id)) && ['AKB15-S1387', 'AKB15-S1388', 'AKB15-S1389'].every((id) => sources.some((row) => row.id === id)), 'All three reused claims and sources still exist in the central indexes.');
check('H735-11', life.includes("from '../world/akb-moments-v74';") && ['kamikyokutachi-chart-read', 'kamikyokutachi-editions-compare', 'kamikyokutachi-save-date'].every((id) => life.includes(id)), 'Active life module imports moments v74 and declares all response IDs.');
check('H735-12', life.includes("'kamikyokutachi-chart-read','kamikyokutachi-editions-compare','kamikyokutachi-save-date'") && life.includes('const kamikyokutachiChoices=m.id===KAMIKYOKUTACHI_ID'), 'All three event-specific response choices are connected to the album card.');
check('H735-13', life.includes('kamikyokutachiLifeCue') && life.includes('schedule===\'rotating\'') && life.includes('課業和家庭零用安排'), 'Choice text adapts to life-stage and rotating-shift constraints without a purchase requirement.');
check('H735-14', life.includes("memory.id==='oogoe-diamond-2008'") && life.includes("memory.id==='akb-2009-14th-river-release'") && life.includes('新飯可以從這一天開始認識曲目'), 'Earlier song callback is based on personal memory; new fans have a standalone route.');
check('H735-15', life.includes('priorKamikyokutachi=m.id===ORICON_2010_ANNUAL_CHART') && life.includes('兩種榜單的範圍與日期不同') && life.includes("memory.id===KAMIKYOKUTACHI_ID&&KAMIKYOKUTACHI_RESPONSES.has(memory.response)"), 'Year-end callback requires a prior personal album-card response and distinguishes album and single lists.');
check('H735-16', life.includes('KAMIKYOKUTACHI_RESPONSES.has(e.response)') && life.includes('29.5萬枚按ORICON所述初週作品銷量保存') && life.includes('沒有記錄購買、聽歌'), 'Response handling records player memory without changing sales, purchase or attendance facts.');
check('H735-17', engine.includes("import * as v84 from './engine-v84';") && engine.includes('if(version===PREVIOUS_ENGINE_VERSION)return v84.create(config);') && engine.includes('return v84.resources') && engine.includes('return v84.choiceReason') && engine.includes('return v84.command'), 'All four versioned dispatchers route .84 sessions to the frozen engine.');
check('H735-18', save.includes("schema:z.literal(1)") && save.includes('ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION') && engine.includes("PREVIOUS_ENGINE_VERSION = 'growth-0.84.0'"), 'Save schema remains 1 and .84 joins the existing engine allowlist.');
check('H735-19', playable.engine_version === 'growth-0.85.0' && playable.features.length === 152 && !!feature && feature.acceptance.length === 19 && feature.acceptance.every((row) => row.implemented && !row.runtime_verified) && feature.runtime_verified === false, 'Playable matrix has one H735 feature with 19 statically wired, unverified criteria.');
check('H735-20', history.runtime === 'growth-0.85.0' && history.rows.length === 590 && history.counts.rows === 590 && history.counts.checks === 590 && history.counts.partial_mechanism === 66 && history.counts.gap === 522 && history.counts.reference_study_only === 2 && history.counts.runtime_verified_contracts === 0, 'History matrix aggregates match the H735 partial mechanism plus unchanged prior rows.');
check('H735-21', !!historyRow && historyRow.runtime_status === 'partial_mechanism' && historyRow.runtime_verified === false && historyRow.partial_mechanism_verified === false && historyRow.claim_ids.length === 3, 'H735 history matrix explicitly remains partial and unverified.');
check('H735-22', manifest.status === 'runtime_code_wired_unverified' && manifest.base_to_addition.additions.new_runtime_moments === 1 && manifest.base_to_addition.additions.sources_added === 0 && manifest.base_to_addition.additions.claims_added === 0 && manifest.base_to_addition.additions.group_events_added === 0 && manifest.base_to_addition.additions.member_year_rows_added === 0, 'Runtime manifest accurately records one card and no duplicated or person-year history rows.');
check('H735-23', manifest.base_to_addition.additions.candidate_families_compared === 3 && manifest.selection.candidates.length === 3 && manifest.selection.candidates.filter((row) => row.decision === 'selected').length === 1 && manifest.base_to_addition.additions.candidate_reserve.families === 18 && manifest.base_to_addition.additions.candidate_reserve.assignment_leads === 50, 'Three existing candidates were compared while the separate member-year reserve remains 18/50.');
check('H735-24', manifest.base_to_addition.additions.member_year_rows_after === 1331 && manifest.base_to_addition.additions.known_lower_bound_meeting_reference_target_after === 526 && manifest.base_to_addition.additions.remaining_topic_assignment_slots_after === 1689, 'Member-year census counters are unchanged and the full denominator is not estimated.');
check('H735-25', existsSync('docs/research/akb-2010-kamikyokutachi-runtime-h735.md') && existsSync('docs/qa/h735-kamikyokutachi-report.md') && read('README.md').startsWith('# 最新版本｜H735') && read('PROGRESS.md').startsWith('# H735 最新進度') && read('TASKS.md').startsWith('# 最新任務狀態 H735') && read('CODEX_HANDOFF.md').startsWith('# 最新交接 H735') && read('DEBUG_HANDOFF.md').startsWith('# 最新Debug交接 H735'), 'H735 source, QA, progress, task and handoff documents are present and lead with the active slice.');
check('H735-26', manifest.criteria.length === 19 && manifest.criteria.every((row) => row.implemented && !row.runtime_verified) && manifest.compatibility.save_schema === 1 && manifest.runtime_verified === false, 'Manifest keeps all 19 criteria and compatibility/gameplay claims explicitly unverified.');
check('H735-27', event.playability === 'research_only' || event.status === 'research_only' || JSON.stringify(event).includes('research_only'), 'The central history event remains research_only; runtime wiring is not promoted as verified gameplay.');

const passed = checkList.filter((row) => row.status === 'PASS').length;
const failed = checkList.length - passed;
const report = {
  id: 'H735-static-audit', date: '2026-11-24', scope: 'Source/data/code/version/matrix/backup static inspection only',
  passed, failed, checks: checkList, frozen_sha256: freeze.files, runtime_verified: false,
  note: 'No TypeScript compile, build, tests, browser, gameplay, save/load, old-save import, or replay was run.',
};
writeFileSync('output/h735/static-audit-2026-11-24.json', `${JSON.stringify(report, null, 2)}\n`, 'utf8');
console.log(`H735 static audit: ${passed}/${checkList.length} PASS, ${failed} FAIL`);
for (const row of checkList.filter((item) => item.status === 'FAIL')) console.log(`${row.id} FAIL: ${row.evidence}`);
if (failed) process.exitCode = 1;
