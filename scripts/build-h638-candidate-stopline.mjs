import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`);
const writeText = (path, value) => writeFileSync(resolve(root, path), value);
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const policy = read('data/research/2026-10-25-akb-milestones/member-priority-tiers.json');
const h589 = read('data/research/2026-10-25-akb-milestones/akb-2012-runtime-slice-h589.json');
const h636 = read('data/research/2026-10-25-akb-milestones/akb-2012-shared-member-topic-crosswalk-h636.json');
const h637 = read('data/research/2026-10-25-akb-milestones/akb-2012-mandatory-work-crosswalk-h637.json');
const h616 = read('data/research/2026-10-25-akb-milestones/akb-2012-member-mandatory-products-h616.json');
const h617 = read('data/research/2026-10-25-akb-milestones/akb-2012-sashihara-mandatory-member-events-h617.json');
const h634 = read('data/research/2026-10-25-akb-milestones/akb-2012-runtime-member-link-inventory-h634.json');
const h637Path = 'data/research/2026-10-25-akb-milestones/akb-2012-mandatory-work-crosswalk-h637.json';
const moments = readFileSync(resolve(root, 'src/world/akb-moments-v12.ts'), 'utf8').split(/\r?\n/).filter((line) => /^\s*\{id:/.test(line) && /available:'2012-/.test(line));
const eventRows = read('data/research/2026-10-25-akb-milestones/events.json').filter((event) => /2012-\d{2}-\d{2}/.test(event.event_date ?? ''));
const rows = coverage.member_years.filter((row) => row.year === 2012);
const h8 = new Set(policy.historical_kami8.member_names_ja);
const h616Closed = new Map(rows.map((row) => [row.member_id, 0]));
for (const assignment of h616.mandatory_record_audit.historical_kami8_assignments) {
  const row = rows.find((candidate) => candidate.name_ja === assignment.member_name_ja);
  if (row) h616Closed.set(row.member_id, h616Closed.get(row.member_id) + assignment.target_gap_closed);
}
h616Closed.set(h617.baseline.sashihara_member_id, h616Closed.get(h617.baseline.sashihara_member_id) + h617.mandatory_record_audit.sashihara_reference_shortfall_closed_in_runtime_overlay);
const h636Links = new Map(rows.map((row) => [row.member_id, 0]));
for (const assignment of h636.memberAssignments) h636Links.set(assignment.memberId, h636Links.get(assignment.memberId) + 1);
const h637Links = new Map(rows.map((row) => [row.member_id, 0]));
for (const assignment of h637.newAssignments) h637Links.set(assignment.memberId, h637Links.get(assignment.memberId) + 1);
const residuals = rows.map((row) => {
  const tier = h8.has(row.name_ja) ? 'historical_kami8' : /^(?:[1-7]期|1\.5期)$/.test(row.cohort_label) ? 'generation_1_to_7_or_1_5' : 'general_floor_3';
  const target = tier === 'historical_kami8' ? 8 : tier === 'generation_1_to_7_or_1_5' ? 5 : 3;
  const remaining = Math.max(0, target - row.counted_topic_count - h616Closed.get(row.member_id) - h636Links.get(row.member_id) - h637Links.get(row.member_id));
  return { tier, remaining };
});
const tierSummary = Object.fromEntries(['historical_kami8', 'generation_1_to_7_or_1_5', 'general_floor_3'].map((tier) => {
  const subset = residuals.filter((row) => row.tier === tier);
  return [tier, { knownRows: subset.length, rowsBelowReference: subset.filter((row) => row.remaining > 0).length, remainingReferenceSlots: subset.reduce((sum, row) => sum + row.remaining, 0) }];
}));
const h589Funnel = h589.candidate_funnel;
const preexistingCandidateCount = h589Funnel.selected.length + h589Funnel.reserves.length;
if (moments.length !== 33 || eventRows.length !== 56 || rows.length !== 93 || preexistingCandidateCount !== 8) throw new Error('Current 2012 inventory no longer matches the H638 source snapshot; review before rebuilding.');
const output = {
  id: 'H638',
  title: 'Bound 2012 candidate stopline and return priority to playable integration',
  createdAt: '2026-11-21',
  status: 'planning_stopline_reconciled; candidate_raw_rows_deferred; research_only',
  inputs: [
    'data/research/2026-10-25-akb-milestones/akb-2012-runtime-slice-h589.json',
    'data/research/2026-10-25-akb-milestones/akb-2012-runtime-member-link-inventory-h634.json',
    'data/research/2026-10-25-akb-milestones/akb-2012-shared-member-topic-crosswalk-h636.json',
    h637Path,
    'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  ],
  existingStoryCandidateFunnel: {
    distinctSlotsInH589: h589Funnel.additional_story_slots_after_five_releases_and_existing_dome_plan,
    comparedSourceBackedLeads: preexistingCandidateCount,
    initiallyComparedTarget: h589Funnel.initial_comparison_pool_target,
    selected: h589Funnel.selected.length,
    reserved: h589Funnel.reserves.length,
    comparisonTargetMet: preexistingCandidateCount === h589Funnel.additional_story_slots_after_five_releases_and_existing_dome_plan * 2,
    hardCeiling: h589Funnel.hard_candidate_ceiling,
    remainingCandidateRoomBeforeCap: h589Funnel.hard_candidate_ceiling - preexistingCandidateCount,
    candidatesNewlyCompared: 0,
  },
  annualGroupStopline: {
    runtimeMoments2012: moments.length,
    groupSharedTopics2012: h637.annualBudget.groupSharedAxisTopics2012,
    preferredBand: [5, 10],
    optionalGroupTopicCapacity: 0,
    reason: 'Existing group/shared axis exceeds the preferred annual band; do not add optional group stories to fill raw member-year assignment gaps.',
  },
  rawIndexDisposition: {
    indexedDateRows: eventRows.length,
    h636ReportedRowsRemainingAfterPriorReviews: h636.candidateFunnel.rowsRemainingAfterPriorReviews,
    additionalRowsReviewed: 0,
    disposition: 'Keep as archival reserve rows, not an automatic task queue or a count of unique events. Reopen only when a named under-target member-year has a measurable distinct-event need that existing selected/shared content cannot cover.',
    rawRowsAreUniqueEventCount: false,
  },
  known2012PartialIndex: {
    knownRows: rows.length,
    fullMemberYearDenominator: null,
    residualReferenceSlotsAfterMandatoryFirst: residuals.reduce((sum, row) => sum + row.remaining, 0),
    rowsBelowReference: residuals.filter((row) => row.remaining > 0).length,
    tierSummary,
    residualSlotsAreNotEventNeed: true,
    distinctEventNeed: null,
  },
  nextGate: {
    additionalResearchNow: false,
    conditionToReopenSearch: 'Identify a specific member-year with a source-supported gap in distinct historical topics after mandatory work and shared sources are counted.',
    candidateComparisonMultiplier: 2,
    candidateHardCeilingMultiplier: 3,
    multipliersApplyTo: 'Measured distinct candidate events for the named gap only, never raw date rows or member-year assignment slots.',
    nextPriority: 'Wire already sourced 2012 moments into one playable life-condition slice; preserve free, defer, ignore and no-contact paths, then resume bounded content work.',
    externalSearchOpened: false,
  },
  changes: { sources: 0, claims: 0, centralEvents: 0, memberEvents: 0, runtimeMoments: 0, saveSchema: false, replaySchema: false, frozenV011: false },
  runtimeVerified: false,
  validation: { status: 'pending', command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null, archive: 'output/r15/h638-validation.json', archiveSha256: null, scope: 'Existing candidate funnel, raw index boundary and partial member-year arithmetic only; not runtime or gameplay acceptance.' },
};
writeJson('data/research/2026-10-25-akb-milestones/akb-2012-candidate-stopline-h638.json', output);

const report = `# H638｜候選池已達2×，停開2012團體泛搜\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\nH589在五張單曲與一張既有東京ドーム計劃之外，設定4個故事位；當時已比較8個有來源故事候選，選4、留4備用，正好達2×比較目標（硬上限12）。後續盤點顯示2012現有33張runtime卡、group/shared軸16題，超過5–10參考帶，可選團體新聞容量為0。因此本輪不再逐列清空49條raw date-index reserve，也不再加團體候選。\n\n| 已知項 | 數值 | 意義 |\n|---|---:|---|\n| H589故事位 | 4 | 當時年度故事規劃容量，不是全年總事件數 |\n| 已比較來源候選 | 8（4入選＋4備用） | 正好2×；超出部分不等於都要實作 |\n| H589比較硬上限 | 12 | 只有出現新量得需求時才可用到3× |\n| 2012 runtime卡／group shared軸 | 33／16 | 現有年度群體題材已高於軟帶 |\n| 可選團體故事位 | 0 | 不再加optional group news |\n| H636報稱尚餘raw date rows | 49 | 原始事件索引備用，並非49件未納入事件 |\n\nH637 mandatory-first 後，現有93條2012 member-year索引列仍有80個正差額格，47列低於3／5／8參考線；H8為0列，早期1–7期／1.5期為20/36列（38格），一般層27/49列（42格）。這些是局部規劃格，不是80件新事件，也不是全員名冊；全母數與獨立事件需求均unknown。團體共享題材已被計入部分成員列，但不能假設raw日期索引的每列都能補到每位缺額成員。\n\n## 停止條件與下一步\n\n本輪新增0 source／claim／central event／member-event／runtime moment，沒有外部搜尋；49列保留，未標記為已逐項review。只有在某個明確成員年經mandatory作品與已計共享topic後，能量出剩餘**獨立事件need**，才針對那個缺口比較2×來源候選，最高3×；如果母數或事件need仍unknown，暫停候選擴展，直接接現有runtime故事至一條可玩人生路線。\n\n下一入口改為玩法接線：選一張已核單曲或個人作品卡，讓國家／地域、年齡、學生／工作、收入、工時／假期、興趣熟悉度影響是否注意、何時回看與是否接觸；保留免費、略過、延期、無法參與及淡出路徑。不新增名人私人互動或假史實。研究validator通過前本記錄為pending；未動v0.11、存檔／replay或runtime，\`runtime_verified=false\`。\n`;
writeText('docs/research/akb-2012-candidate-stopline-h638.md', report);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const checkpoint = {
  id: 'H638', scope: 'Close the existing 2x H589 story candidate comparison, defer raw 2012 date-index rows as reserve, and return priority to playable integration.',
  report: 'docs/research/akb-2012-candidate-stopline-h638.md', machine_inventory: 'data/research/2026-10-25-akb-milestones/akb-2012-candidate-stopline-h638.json',
  h589_story_slots: 4, sourceBackedCandidatesCompared: 8, comparison_target_met: true, candidates_selected: 4, candidates_reserved: 4, hard_ceiling: 12,
  runtime_cards_2012: 33, group_shared_topics_2012: 16, optional_group_candidate_capacity: 0,
  raw_date_rows_preserved_as_reserve: 49, raw_rows_reviewed_this_batch: 0, known_partial_member_year_rows: 93, residual_reference_slots: 80, known_rows_below_reference: 47, distinct_event_need: null,
  new_sources: 0, new_claims: 0, new_group_events: 0, new_member_events: 0, runtime_moments_added: 0, runtime_verified: false,
  validation_command: 'node scripts/validate-r15-research.mjs', validation_result: 'pending', validation_output: 'output/r15/h638-validation.json', validation_sha256: null,
};
const index = matrix.research_budget_checkpoints.findIndex((row) => row.id === 'H638');
if (index < 0) matrix.research_budget_checkpoints.push(checkpoint); else matrix.research_budget_checkpoints[index] = checkpoint;
writeJson(matrixPath, matrix);

const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
summary.latest_planning_checkpoint = 'H638';
summary.latest_planning_checkpoint_note = 'H638 records that H589 already compared 8 sourced leads for 4 story slots (2x), while 2012 group/shared topics now total 16 and optional group capacity is 0. The 49 raw date-index rows are retained as reserve, not a blanket backlog; 80 partial-index member-year slots do not equal independent event need. Return to playable integration unless a named residual event need is measurable.';
summary.h638_2012_candidate_stopline = {
  storySlots: 4, candidatesCompared: 8, selected: 4, reserved: 4, targetMultiplier: 2, hardCap: 12,
  rawRowsReserved: 49, rowsReviewedNow: 0, groupSharedTopics2012: 16, optionalGroupCapacity: 0,
  knownMemberYearRows: 93, referenceSlotsResidual: 80, rowsBelowReference: 47, distinctEventNeed: null,
  newRuntimeMoments: 0, runtimeVerified: false, validationResult: 'pending', validationSha256: null,
};
writeJson(summaryPath, summary);

const prepend = (path, prefix, body) => {
  const current = readFileSync(resolve(root, path), 'utf8');
  if (!current.startsWith(prefix)) writeText(path, `${body}\n${current}`);
};
prepend('PROGRESS.md', '# H638｜', `# H638｜候選池收口並轉玩法接線（研究驗證待跑）\n\n**基線 → 本輪新增 → 實際驗證 → 下一入口：** H589已有4故事位／8個有來源候選（正好2×），其後2012 group/shared已16題 → 明確把49 raw日期列保留作reserve、不逐列當待辦；93列局部人年剩80參考格，47列在線下 → 指定研究validator待跑，無新增資料／玩法；runtime_verified=false → 團體候選位0、獨立事件need unknown，下一步改接現有事件到一條可玩生涯路線，不做泛搜。\n\nH8 8列全達參考線；早期20/36列尚欠38格；一般27/49列尚欠42格。總差額80為reference slots，不是80件事件，分母不完整。2×／3×只在具名成員年事件需求可測後使用；保留H589選出的4題及4個備用，不新增來源與runtime卡。`);
prepend('TASKS.md', '# H638｜', `# H638｜2×候選已達標；停止逐列清空raw索引\n\n- [x] 核H589已有4個故事位、8個有來源候選（4入選、4 reserve），已達2×比較目標；硬上限12不自動使用。\n- [x] 以H634/H636核2012共有33張runtime卡、group/shared16，optional group候選容量0。\n- [x] 93個已知部分人年列仍有80參考差額、47列低於參考；明確保留unknown分母／獨立事件need，不把差額當故事數。\n- [x] 把H636所稱49條raw日期索引列保留作reserve，不再視為必做清單；未稱已逐列review。\n- [ ] 只在具名成員年有可量度的不同事件need時，為該缺口比較2×候選，最多3×。\n- [ ] 下一步優先接入既有2012單曲／作品卡的生活條件與延期回響，保留免費、略過、延期、無法參與及淡出路徑。\n- [ ] 執行唯一指定` + '`node scripts/validate-r15-research.mjs`' + `後封存H638；` + '`runtime_verified=false`' + `。\n\n`);
let readme = readFileSync(resolve(root, 'README.md'), 'utf8');
if (!readme.startsWith('# 最新budget交接：H638')) {
  const rest = readme.indexOf('\n\n', readme.indexOf('\n\n') + 2);
  const section = `# 最新budget交接：H638（2×候選池已達；研究驗證待跑）\n\nH589已比較8個有來源故事候選填4個故事位，正好達2×；2012目前33張runtime卡、group/shared軸16題，選擇性團體故事位0。H637 mandatory-first後，93條已知部分人年列殘額80格、47列低於參考線；這不等於80件事件，完整分母與獨立事件need仍unknown。將49條raw日期索引保留作reserve，不當作逐列待辦；下一步接線既有事件至可玩人生條件。詳見[H638報告](docs/research/akb-2012-candidate-stopline-h638.md)。研究驗證待跑，` + '`runtime_verified=false`' + `。\n`;
  readme = section + (rest >= 0 ? readme.slice(rest + 2) : readme);
  writeText('README.md', readme);
}
prepend('CODEX_HANDOFF.md', '# H638接手｜', `# H638接手｜bounded pool達2×，下一步回玩法（research-only）\n\nH638把H589既有候選帳與目前2012 group/shared容量合併：4個故事位已比8個來源候選，4入選4備用，正好2×；硬上限12只作上界。現在group/shared 16題、optional group capacity0。H637後局部93人年列有80格差額、47列低於參考；分母與獨立事件need unknown，不能乘倍數。49 raw date-index rows留作reserve，不逐列追完。\n\n唯一指定研究validator待跑；通過後封存H638並同步hash。研究資料不代表實玩。下一步優先把已有2012作品卡接至一條依年齡、地域、生活、工時、財力及熟悉度變化的可玩路線；開發驗收依目前handoff限制。`);
prepend('DEBUG_HANDOFF.md', '# H638 debug交接｜', `# H638 debug交接｜2×候選止線與玩法入口（研究驗證待跑）\n\nH589的4個故事位已有8個來源候選比較（4 selected / 4 reserve），達2×；2012 group/shared 16，optional group pool=0。H637後known partial rows=93、reference gap=80、below-target rows=47，完整母數及distinct event need null。49個raw date rows僅為reserve；沒有逐列清空。本輪無source/event/runtime/save/replay變動。\n\n請只跑` + '`node scripts/validate-r15-research.mjs`' + `，封存H638驗證；保留` + '`runtime_verified=false`' + `及H637以前封存。下一步接已有事件進玩法，不開外部泛搜。`);
process.stdout.write(`H638 pending: 8 candidates / 4 story slots (2x); 16 shared topics -> optional group capacity 0; partial rows 93, below reference 47, residual slots 80; 49 raw rows deferred.\n`);
