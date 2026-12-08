import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const catalogue = read('data/research/2026-10-25-akb-milestones/akb48-single-catalogue-census-h569.json');
const mandatory = read('data/research/2026-10-25-akb-milestones/akb-mandatory-first-budget-ledger-h642.json');
const solo = read('data/research/2026-10-25-akb-milestones/akb-solo-and-photobook-mandatory-core-h596.json');
const singles = read('data/research/2026-10-25-akb-milestones/akb-remaining-single-core-h594.json');
const memberBudget = read('data/research/2026-10-25-akb-milestones/akb-member-year-owner-target-budget-h647.json');
const bounded2012 = read('data/research/2026-10-25-akb-milestones/akb-2012-candidate-stopline-h638.json');
const runtimeSummary = read('output/r15-summary.json');
const floorReport = readFileSync(resolve(root, 'docs/research/akb-runtime-year-floor-current-h631.md'), 'utf8');

const yearlyRawCards = new Map();
for (const line of floorReport.split(/\r?\n/)) {
  const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean);
  if (cells.length !== 4) continue;
  for (let i = 0; i < 4; i += 2) {
    if (/^20\d\d$/.test(cells[i]) && /^\d+$/.test(cells[i + 1])) {
      yearlyRawCards.set(Number(cells[i]), Number(cells[i + 1]));
    }
  }
}

const yearRows = catalogue.group_topic_plan.by_year.map((row) => ({
  year: row.year,
  officialSingleReleaseTopics: row.catalogue_single_topics,
  shareOfFiveTopicReferenceFloorPercent: Math.round(row.catalogue_single_topics / 5 * 1000) / 10,
  grossOtherTopicsToFiveBeforeExistingTopicDedup: row.gross_gap_to_5_topic_floor_before_existing_event_deduplication,
  currentRawRuntimeMomentCards: yearlyRawCards.get(row.year) ?? null,
  eventFamilyCount: null,
  note: 'Gross difference is a planning reference before counting existing non-single moments; raw cards are not distinct event families.',
}));

const expectedSingleTotal = yearRows.reduce((sum, row) => sum + row.officialSingleReleaseTopics, 0);
const expectedRawFloor = yearlyRawCards.size * 5;
if (expectedSingleTotal !== 70 || catalogue.total_catalogue_single_entries !== 70) throw new Error('Official single catalogue no longer reconciles to 70 entries.');
if (singles.runtime_application.semantic_official_release_coverage_after !== '70/70') throw new Error('The post-H594 semantic release crosswalk is not 70/70.');
if (yearRows.length !== 22 || expectedRawFloor !== 110 || [...yearlyRawCards.values()].reduce((a, b) => a + b, 0) !== 343) throw new Error('The H631 22-year / 343-card raw floor snapshot changed.');
if (memberBudget.rebase_result.known_member_year_rows !== 1304 || memberBudget.rebase_result.distinct_event_need !== null) throw new Error('The H647 member-year boundary changed; review before rebuilding.');

const result = {
  id: 'H651',
  title: 'Launch-priority event budget reconciliation',
  as_of: '2026-11-21',
  status: 'research_only_priority_and_stopline',
  runtime_verified: false,
  overall_completion_percent: null,
  purpose: 'Translate the owner-approved event density targets into a bounded launch order by reusing already curated evidence. Stop broad research once mandatory material and measured candidate limits are reached; leave deeper archive expansion for later.',
  inputs: [
    'data/research/2026-10-25-akb-milestones/akb48-single-catalogue-census-h569.json',
    'data/research/2026-10-25-akb-milestones/akb-remaining-single-core-h594.json',
    'data/research/2026-10-25-akb-milestones/akb-solo-and-photobook-mandatory-core-h596.json',
    'data/research/2026-10-25-akb-milestones/akb-mandatory-first-budget-ledger-h642.json',
    'data/research/2026-10-25-akb-milestones/akb-2012-candidate-stopline-h638.json',
    'data/research/2026-10-25-akb-milestones/akb-member-year-owner-target-budget-h647.json',
    'docs/research/akb-runtime-year-floor-current-h631.md',
  ],
  baseline: {
    runtime_moments: runtimeSummary.current_runtime_snapshot.runtime_moment_count,
    years: 22,
    raw_runtime_floor: { floor_per_year: 5, filled_slots: 110, total_slots: 110, meaning: 'At least five raw runtime moment cards per year; not five unique group event families or verified player encounters.' },
    official_single_catalogue: {
      total_topics: 70,
      numbered_single_titles: 68,
      earlier_unnumbered_2006_titles: 2,
      semantically_mapped_to_runtime: 70,
      share_of_22_year_five_topic_reference_floor_percent: Math.round(70 / expectedRawFloor * 1000) / 10,
      bounded_yearly_distribution: yearRows,
      scope: 'AKB48 mainline single catalogue only; album, unit, sister-group and tie-in products are outside this denominator.',
    },
    solo_and_photobook: {
      source_backed_topics_in_bounded_pass: solo.mandatory_product_audit.unique_products_in_this_bounded_pass,
      solo_singles: solo.mandatory_product_audit.unique_solo_singles,
      photobooks: solo.mandatory_product_audit.unique_photobooks,
      total_solo_catalogue_denominator: null,
      total_photobook_catalogue_denominator: null,
      meaning: 'Known mandatory examples to reuse; not a complete product census or a target to invent work for each member.',
    },
    member_year_targets: {
      source: 'H647 owner-target rebase',
      known_lower_bound_rows: memberBudget.rebase_result.known_member_year_rows,
      full_denominator: null,
      rows_meeting_floor: memberBudget.rebase_result.rows_meeting_floor,
      rows_below_floor: memberBudget.rebase_result.rows_below_floor,
      known_lower_bound_floor_ratio_percent: memberBudget.rebase_result.floor_rows_percent_of_known_lower_bound,
      remaining_topic_assignment_slots_to_floor: memberBudget.rebase_result.remaining_assignment_slots_to_floor,
      remaining_topic_assignment_slots_to_preferred: memberBudget.rebase_result.remaining_assignment_slots_to_preferred,
      distinct_event_need: null,
      note: 'Assignment slots are not unique events; source-backed shared group work can serve more than one evidenced participant-year.',
    },
    selected_year_core_examples: mandatory.year_budgets,
  },
  owner_targets: {
    numbered_generations_1_to_7_and_1_5: 5,
    historical_kami8_project_tier: 8,
    other_unified_member_year_floor: 3,
    other_unified_member_year_preferred: 5,
    annual_group_distinct_event_family_soft_band: [5, 10],
    roster_identity_rule: '1–22期、1.5期、Team 8、選秀用一份canonical member/year identity system.',
  },
  mandatory_first_order: [
    { priority: 1, category: 'official numbered and earlier catalogue singles', rule: 'one release topic per title/date; reuse the existing 70/70 runtime mapping, do not re-research or split editions/tracks.' },
    { priority: 2, category: 'dated chart/sales milestones', rule: 'include high-signal records with distinct sourced windows or record claims; do not pad with routine weekly rankings or count sales units as people.' },
    { priority: 3, category: 'solo songs/singles and individual photobooks', rule: 'include source-confirmed dated public works; current ten-item sample is incomplete and does not justify inventing a work for every person.' },
    { priority: 4, category: 'major group events and shared member work', rule: 'share one occurrence across only the source-evidenced participants; do not duplicate its event count or invent individual presence.' },
    { priority: 5, category: 'optional fan/media/context candidates', rule: 'consider only after mandatory content and existing shared runtime topics are deducted, and only when the player exposure or choice can materially differ.' },
  ],
  worked_stopline_examples: {
    '2011': { mandatory_core_topics: 15, annual_runtime_topics: 18, optional_group_search_capacity: 0, source: 'H629/H642', why: 'Five releases, seven dated high-signal ORICON records and three solo/photo topics already exceed the group soft band with other public-contact topics.' },
    '2012': { annual_runtime_topics: 33, group_shared_topics: 16, bounded_story_slots: 4, compared_candidates: 8, hard_ceiling: 12, raw_rows_reserved_not_reviewed: 49, distinct_member_event_need: null, source: 'H638/H642', why: 'The four-slot story pool completed its 2x comparison. Preserve the 3x cap; do not reopen raw index rows without a named residual gap.' },
    '2018': { annual_runtime_topics: 11, release_topics: '4/4', optional_news_search_capacity: 0, source: 'H594/H602' },
    '2026': { annual_runtime_topics: 12, release_topics: '2/2', optional_news_search_capacity: 0, source: 'H594/H610' },
  },
  selection_and_deadline: {
    candidate_target_multiple: 2,
    candidate_hard_cap_multiple: 3,
    apply_to: 'unique source-backed candidate event occurrences for a named, measured independent need after deduplication',
    not_apply_to: ['raw news articles', 'release tracks or editions', 'member-year assignment slots', 'incomplete member rosters'],
    deadline: 'One pass over existing indexed evidence plus one capped source-validation pass; then close that batch and return to gameplay work.',
    zero_need_or_unknown_rule: 'If residual independent need is zero, unknown, or group capacity is already closed, do not open a broad search. Keep the gap explicit and continue game implementation.',
    sparse_member_rule: 'If a member has no distinct source-backed solo event, use shared group topics with documented participation; allow sparse years without a forced event quota.',
  },
  launch_gate: {
    research_targets_block_game_release: false,
    release_priority: 'Finish and validate a small number of source-backed, choice-changing player routes; continue enriching the archive after a game-ready build is acceptance-tested.',
    remaining_event_counts: 'The full unique event universe, full member-year denominator, all-member solo/photo catalogues, and event-family count across runtime cards remain unknown.',
    overall_completion_percent: null,
  },
  changes_this_batch: { sources: 0, claims: 0, group_events: 0, member_events: 0, runtime_moments: 0, engine_version: 'growth-0.21.0 unchanged' },
};

const outputPath = resolve(root, 'data/research/2026-10-25-akb-milestones/akb-launch-priority-event-budget-h651.json');
const matrixPath = resolve(root, 'config/qa/content-budget-matrix.json');
const budgetMatrix = JSON.parse(readFileSync(matrixPath, 'utf8'));
const previousH651Validation = budgetMatrix.launch_priority_reconciliation?.validation ?? { command: 'node scripts/validate-r15-research.mjs', result: 'pending', archive: null, archive_sha256: null, passed: null, failed: null, runtime_verified: false };
result.validation = previousH651Validation;
writeFileSync(outputPath, `${JSON.stringify(result, null, 2)}\n`);
budgetMatrix.launch_priority_reconciliation = {
  id: 'H651',
  status: 'research_only_not_runtime_verified',
  report: 'docs/research/akb-launch-priority-event-budget-h651.md',
  machine_ledger: 'data/research/2026-10-25-akb-milestones/akb-launch-priority-event-budget-h651.json',
  engine_version: 'growth-0.21.0',
  runtime_verified: false,
  overall_completion_percent: null,
  mandatory_single_catalogue: {
    topics: expectedSingleTotal,
    semantically_mapped_topics: singles.runtime_application.semantic_official_release_coverage_after,
    share_of_22_year_five_topic_reference_floor_percent: Math.round(expectedSingleTotal / expectedRawFloor * 1000) / 10,
  },
  bounded_solo_photobook_sample: {
    topics: solo.mandatory_product_audit.unique_products_in_this_bounded_pass,
    complete_product_denominators: null,
  },
  member_year_snapshot: {
    known_lower_bound: memberBudget.rebase_result.known_member_year_rows,
    rows_meeting_floor: memberBudget.rebase_result.rows_meeting_floor,
    rows_below_floor: memberBudget.rebase_result.rows_below_floor,
    assignment_gap_to_floor: memberBudget.rebase_result.remaining_assignment_slots_to_floor,
    distinct_event_need: null,
    full_denominator: null,
  },
  candidate_stopline: { comparison_target_multiple: 2, hard_cap_multiple: 3, deadline: 'one existing-index pass plus one capped source-validation pass' },
  evidence: ['H569', 'H594', 'H596', 'H629', 'H631', 'H638', 'H642', 'H647'],
  changes: { sources: 0, claims: 0, group_events: 0, member_events: 0, runtime_moments: 0 },
  validation: previousH651Validation,
};
writeFileSync(matrixPath, `${JSON.stringify(budgetMatrix, null, 2)}\n`);

const table = yearRows.map((row) => `| ${row.year} | ${row.officialSingleReleaseTopics} | ${row.shareOfFiveTopicReferenceFloorPercent}% | ${row.grossOtherTopicsToFiveBeforeExistingTopicDedup} | ${row.currentRawRuntimeMomentCards ?? 'unknown'} |`).join('\n');
const validationStatus = previousH651Validation.result === 'pending'
  ? '指定R15 validator待執行'
  : `指定R15 validator ${previousH651Validation.result}；封存${previousH651Validation.archive}，SHA-256 ${previousH651Validation.archive_sha256}`;
const report = `# H651｜以必納事件估量年度配額，設候選封頂並轉回遊戲交付\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\nH647已把成員目標與2×／3×候選止線定清；H642已收錄年度必納core例子，但目標和硬上限散在多份檔案，容易令人感覺要無止境搵事件 → 本批只重用70項官方單曲目錄、10項有限solo／写真樣本、H631 runtime年卡盤點，以及H629/H638/H647預算，不新增任何史實或runtime卡；把必納、選擇性與停止條件重排成發佈優先帳 → builder校核22年表、343張raw runtime卡、官方單曲70/70語義映射、member-year 1304列與既有2×／3×例子；${validationStatus}；runtime未驗 → 完成一次封頂索引／來源核查後把時間放回一條選擇會受工作、地域或興趣影響的遊戲路徑，不等全史資料庫完成。\n\n## 高把握必納內容已佔多少\n\n官方本隊編號單曲68首，加上2006年較早的兩首非編號單曲，共70個作品—發行題材；H594語義核對後，70/70已有runtime發行題材。以22年、每年5個group-topic的**規劃參考底線**計，70首約佔70/110＝**63.6%**。這只是必納單曲對參考底線的構成比例，並非AKB全史、所有玩家遭遇率或遊戲完成度。\n\n| 年 | 必納單曲題材 | 佔5題參考底線 | 扣除已存在其他題材前的參考差額 | 目前raw runtime卡 |\n|---:|---:|---:|---:|---:|\n${table}\n\n「扣除已存在其他題材前」是單曲數與5題之間的毛差額；不可當成需要新找的事件。343張runtime卡在22年均達raw 5卡底線，但卡數不是去重事件家族，也不證明玩家會遇到。對2011、2012、2018、2026已知core年份，應優先套用既有核算，毋須重新搜尋同一批單曲。\n\n## 成員人年目標：只計可核實作品和共享參與\n\n| 範圍 | 目標 | 已知列情況 |\n|---|---:|---:|\n| 1–7期／1.5期 | 每人年5項參考 | 已知377列中118達標、259低於目標 |\n| 歷代神8（專案研究分層） | 每人年8項參考 | 已知82列中42達標、40低於目標 |\n| 其他統一名冊路徑 | 每人年3最低、5偏好 | 已知845列中339達最低、506低於最低 |\n\n整體已知下限1,304列中499列達各自底線（38.3%只適用於已知列）；另有1,682個最低topic指派格與3,103個偏好格。它們都不是1,682／3,103宗待找事件：一個有名冊參與證據的團體工作可以共享給多人；未核完整名冊的年份不會因為沒有列而推定無工作。全史分母及獨立事件need仍是unknown。H596現有10項可核solo／写真作品（8首solo單曲、2本写真集），總作品母數未建立；不是每位成員都必須有個人工作。\n\n## 收錄排序與停止線\n\n1. **必納**：官方單曲發行；有清楚榜期／日期的高訊號銷量紀錄；來源確認的solo作品與個人写真；具獨立日期及玩家選擇價值的大型活動。\n2. **共用**：同一演出、選拔或團體工作只算一宗事件；只連結有來源支持的出席／參與成員年，不把參與者數量複製成多宗史實。\n3. **挑選**：必納與現存卡先扣除；只保留能改變曝光、時間、預算、地域或後續回想的候選。一般新聞、重複報道和重複商品版本不擴大事件量。\n4. **封頂**：某具名缺口若真需4宗獨立事件，先比8個候選，最多核12個；一輪舊索引檢查＋一輪來源核實後就封批。若需求unknown、可選團體容量為0或只差指派格，關閉泛搜並回到遊戲接線。\n\n既有例子已示範此停止線：2011 mandatory core 15題、全年18題，optional group search為0；2012已比較4個故事位所需的8個候選，3×硬上限12、另49個raw列只封存不自動變任務；2018／2026完成必納發行core後可選新聞容量亦為0。必納史實仍保留，即使超過group 5–10軟帶；軟帶只會關閉填充用新聞。\n\n## 驗收邊界\n\n本批輸入與生成器：\n- scripts/build-h651-launch-priority-ledger.mjs\n- data/research/2026-10-25-akb-milestones/akb-launch-priority-event-budget-h651.json\n- config/qa/content-budget-matrix.json（H651摘要）\n\n未新增來源、claim、group event、member-event或runtime moment；growth-0.21、schema 1、0.11凍結線不變。${validationStatus}。這份budget reconciliation不驗遊戲、UI、browser或save/replay；runtime_verified=false。完整事件母數、獨立event-family清單、solo／写真全集及全體member-year分母保持unknown。\n`;
writeFileSync(resolve(root, 'docs/research/akb-launch-priority-event-budget-h651.md'), report);
console.log(JSON.stringify({ id: result.id, outputPath, reportPath: 'docs/research/akb-launch-priority-event-budget-h651.md', singleTopics: expectedSingleTotal, singleShareOfFloorPercent: result.baseline.official_single_catalogue.share_of_22_year_five_topic_reference_floor_percent, runtimeMoments: result.baseline.runtime_moments, knownMemberYears: result.baseline.member_year_targets.known_lower_bound_rows }, null, 2));
