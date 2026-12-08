import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`);
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value);

const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const h616 = read('data/research/2026-10-25-akb-milestones/akb-2012-member-mandatory-products-h616.json');
const h617 = read('data/research/2026-10-25-akb-milestones/akb-2012-sashihara-mandatory-member-events-h617.json');
const h635 = read('data/research/2026-10-25-akb-milestones/akb-2012-mandatory-overlay-rollup-h635.json');
const h636 = read('data/research/2026-10-25-akb-milestones/akb-2012-shared-member-topic-crosswalk-h636.json');
const h589 = read('data/research/2026-10-25-akb-milestones/akb-2012-runtime-slice-h589.json');
const momentText = readText('src/world/akb-moments-v12.ts');
const momentLines = momentText.split(/\r?\n/);
const moments = momentLines.map((line) => {
  const id = line.match(/\bid:'([^']+)'/)?.[1];
  if (!id) return null;
  const available = line.match(/\bavailable:'([^']+)'/)?.[1] ?? null;
  const date = line.match(/\bdate:'([^']+)'/)?.[1] ?? null;
  const sources = [...(line.match(/\bsources:\[([^\]]*)\]/)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((match) => match[1]);
  const memberIds = [...(line.match(/\bmemberIds:\[([^\]]*)\]/)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((match) => match[1]);
  const title = line.match(/\btitle:'([^']*)'/)?.[1] ?? '';
  return { id, available, date, sources, memberIds, title, line };
}).filter(Boolean);
const yearMoments = moments.filter((moment) => moment.available?.startsWith('2012-'));
if (yearMoments.length !== 33) throw new Error(`Expected the current 33-card 2012 slice; found ${yearMoments.length}.`);
const momentById = new Map(yearMoments.map((moment) => [moment.id, moment]));
const yearRows = coverage.member_years.filter((row) => row.year === 2012);
const yearById = new Map(yearRows.map((row) => [row.member_id, row]));
const impactsById = new Map(h636.memberImpacts.map((row) => [row.memberId, row]));

const uncoveredMandatory = [
  { momentId: 'akb-2012-watanabe-synchro-tokimeki-solo-single-release', workFamily: 'watanabe_mayu_first_solo_single', reason: '個人名義第一張單曲；作品與發售日已在Sony Music官方目錄來源卡記錄。' },
  { momentId: 'akb-2012-iwasa-mujineki-solo-debut-single-release', workFamily: 'iwasa_misaki_enka_solo_debut', reason: '個人演歌出道單曲；徳間ジャパン與AKB48官方來源均已在既有卡索引。' },
  { momentId: 'akb-2012-watanabe-otonajellybeans-solo-single-release', workFamily: 'watanabe_mayu_second_solo_single', reason: '第二張個人單曲；作品與發售日已在Sony Music官方目錄來源卡記錄。' },
  { momentId: 'akb-2012-kashiwagi-yukirin-second-photobook-release', workFamily: 'kashiwagi_yukiri_second_photobook', reason: '第二本個人写真集；集英社書誌已在既有來源卡記錄。' },
  { momentId: 'akb-2012-watanabe-hikaru-monotachi-solo-single-release', workFamily: 'watanabe_mayu_third_solo_single', reason: '第三張個人單曲；作品與發售日已在Sony Music官方目錄來源卡記錄。' },
].map((definition) => {
  const moment = momentById.get(definition.momentId);
  if (!moment) throw new Error(`Mandatory existing runtime card missing: ${definition.momentId}`);
  if (moment.memberIds.length !== 1 || moment.sources.length === 0) throw new Error(`Expected one source-linked member on ${definition.momentId}.`);
  const memberId = moment.memberIds[0];
  const yearRow = yearById.get(memberId);
  const impact = impactsById.get(memberId);
  if (!yearRow || !impact) throw new Error(`No currently known 2012 member-year/impact row for ${definition.momentId}.`);
  if (yearRow.name_ja !== (definition.momentId.includes('watanabe-') ? '渡辺麻友' : definition.momentId.includes('iwasa-') ? '岩佐美咲' : '柏木由紀')) {
    throw new Error(`Identity mismatch on ${definition.momentId}: ${yearRow.name_ja}`);
  }
  const priorTopicIds = [
    ...h616.mandatory_record_audit.topics.map((row) => row.moment_id),
    ...h617.mandatory_record_audit.topics.map((row) => row.moment_id),
    ...h636.memberAssignments.map((row) => row.topicId),
  ];
  if (priorTopicIds.includes(moment.id) || yearRow.counted_topic_ids.includes(moment.id)) {
    throw new Error(`Mandatory topic already counted in an earlier overlay or row: ${moment.id}`);
  }
  return {
    topicId: moment.id,
    eventFamilyId: definition.workFamily,
    memberId,
    memberNameJa: yearRow.name_ja,
    memberYearId: yearRow.id,
    date: moment.date,
    sourceIds: moment.sources,
    priorIndexedTopicCount: yearRow.counted_topic_count,
    referenceTarget: yearRow.reference_topic_count,
    residualAfterH636: impact.residualAfterH636,
    closesReferenceGap: false,
    reason: definition.reason,
  };
});

const historicalKami8 = new Set(read('data/research/2026-10-25-akb-milestones/member-priority-tiers.json').historical_kami8.member_names_ja);
const h616GapReduction = new Map(yearRows.map((row) => [row.member_id, 0]));
for (const item of h616.mandatory_record_audit.historical_kami8_assignments) {
  const row = yearRows.find((candidate) => candidate.name_ja === item.member_name_ja);
  if (row) h616GapReduction.set(row.member_id, h616GapReduction.get(row.member_id) + item.target_gap_closed);
}
h616GapReduction.set(h617.baseline.sashihara_member_id,
  h616GapReduction.get(h617.baseline.sashihara_member_id) + h617.mandatory_record_audit.sashihara_reference_shortfall_closed_in_runtime_overlay);
const h636NewLinks = new Map(yearRows.map((row) => [row.member_id, 0]));
for (const assignment of h636.memberAssignments) h636NewLinks.set(assignment.memberId, h636NewLinks.get(assignment.memberId) + 1);
const gapRemaining = new Map(yearRows.map((row) => {
  const target = historicalKami8.has(row.name_ja) ? 8 : /^(?:[1-7]期|1\.5期)$/.test(row.cohort_label) ? 5 : 3;
  return [row.member_id, Math.max(0, target - row.counted_topic_count - h616GapReduction.get(row.member_id) - h636NewLinks.get(row.member_id))];
}));
for (const assignment of uncoveredMandatory) {
  const before = gapRemaining.get(assignment.memberId) ?? 0;
  assignment.closesReferenceGap = before > 0;
  gapRemaining.set(assignment.memberId, Math.max(0, before - 1));
}
const knownRowResidualAfterH636 = h636.rollup.gapAfterH616H617H618H621;
const knownRowResidualAfterH637 = yearRows.reduce((sum, row) => sum + gapRemaining.get(row.member_id), 0);
const residualByTierAfterH637 = {
  historical_kami8: { rows: 0, belowReferenceRows: 0, residualReferenceSlots: 0 },
  generation_1_to_7_or_1_5: { rows: 0, belowReferenceRows: 0, residualReferenceSlots: 0 },
  general_floor_3: { rows: 0, belowReferenceRows: 0, residualReferenceSlots: 0 },
};
for (const row of yearRows) {
  const tier = historicalKami8.has(row.name_ja) ? 'historical_kami8' : /^(?:[1-7]期|1\.5期)$/.test(row.cohort_label) ? 'generation_1_to_7_or_1_5' : 'general_floor_3';
  const residual = gapRemaining.get(row.member_id);
  residualByTierAfterH637[tier].rows += 1;
  residualByTierAfterH637[tier].belowReferenceRows += residual > 0 ? 1 : 0;
  residualByTierAfterH637[tier].residualReferenceSlots += residual;
}
const knownRowsBelowReferenceAfterH637 = Object.values(residualByTierAfterH637).reduce((sum, row) => sum + row.belowReferenceRows, 0);
const allPreviousMandatory = [
  ...h616.mandatory_record_audit.topics.map((row) => row.moment_id),
  ...h617.mandatory_record_audit.topics.map((row) => row.moment_id),
  ...h636.topicMetrics.map((row) => row.topicId),
  ...uncoveredMandatory.map((row) => row.topicId),
];
if (new Set(allPreviousMandatory).size !== 18) throw new Error('Expected 18 deduplicated mandatory-topic cards across H616/H617/H636/H637.');

const productCardIds = yearMoments.filter((moment) => ['release', 'report'].includes(moment.line.match(/\bkind:'([^']+)'/)?.[1] ?? '')).map((moment) => moment.id);
const uniqueSourceCount = new Set(uncoveredMandatory.flatMap((row) => row.sourceIds)).size;
const output = {
  id: 'H637',
  title: '2012 mandatory individual-work inventory and bounded residual',
  createdAt: '2026-11-21',
  status: 'existing_card_mandatory_work_crosswalk; research_only; candidate_pool_still_bounded',
  inputs: [
    'src/world/akb-moments-v12.ts',
    'data/research/2026-10-25-member-chronology/member-year-coverage.json',
    'data/research/2026-10-25-akb-milestones/akb-2012-member-mandatory-products-h616.json',
    'data/research/2026-10-25-akb-milestones/akb-2012-sashihara-mandatory-member-events-h617.json',
    'data/research/2026-10-25-akb-milestones/akb-2012-mandatory-overlay-rollup-h635.json',
    'data/research/2026-10-25-akb-milestones/akb-2012-shared-member-topic-crosswalk-h636.json',
    'data/research/2026-10-25-akb-milestones/akb-2012-runtime-slice-h589.json',
  ],
  mandatoryFirstAudit: {
    current2012RuntimeCards: yearMoments.length,
    releaseOrReportCardsReviewed: productCardIds.length,
    fiveNumberedSinglesAlreadyPresent: ['GIVE ME FIVE!', '真夏のSounds good !', 'ギンガムチェック', 'UZA', '永遠プレッシャー'],
    recordTreatment: [
      '「真夏のSounds good !」首日紀錄沿用H589既有發行卡，不拆成另一張題材卡。',
      '「UZA」首週榜位及累計紀錄保留既有後續報道卡；不把榜單枚數解讀為個人購買或粉絲數。',
    ],
    previouslyCoveredUniqueMandatoryTopics: h616.mandatory_record_audit.topics.length + h617.mandatory_record_audit.topics.length + h636.topicMetrics.length,
    newlyCrosswalkedPersonalWorkTopics: uncoveredMandatory.length,
    allUniqueMandatoryTopicIdsAcrossH616H617H636H637: [...new Set(allPreviousMandatory)],
  },
  newAssignments: uncoveredMandatory,
  rollup: {
    newlyIdentifiedMandatoryTopics: uncoveredMandatory.length,
    newlyCrosswalkedMemberYearAssignments: uncoveredMandatory.length,
    newlyResolvedSourcesUsed: uniqueSourceCount,
    sourceRecordsAdded: 0,
    claimRowsAdded: 0,
    centralEventsAdded: 0,
    centralMemberEventRowsAdded: 0,
    runtimeMomentsAdded: 0,
    known2012PartialIndexRows: yearRows.length,
    known2012ResidualAfterH616H617: h635.tier_effect.known_2012_rows_total.raw_gap_after_h616_and_h617_only,
    known2012ResidualAfterH636: knownRowResidualAfterH636,
    known2012ResidualAfterH637MandatoryFirst: knownRowResidualAfterH637,
    known2012ReferenceGapClosedByH637: knownRowResidualAfterH636 - knownRowResidualAfterH637,
    knownRowsBelowReferenceAfterH637,
    residualByTierAfterH637,
    completeMemberYearDenominator: null,
    currentExactGlobalGap: null,
    distinctEventNeed: null,
  },
  boundedCandidatePolicy: {
    existingRuntimeCardInventoryReviewedOnce: true,
    datedRowsIndexedByH589: h589.candidate_funnel.indexed_event_rows_with_2012_date_token,
    rowsRemainingAfterPriorReviews: h636.candidateFunnel.rowsRemainingAfterPriorReviews,
    remainingRowsReviewedThisBatch: 0,
    nextReviewLimit: 'One pass over the remaining 49 already-indexed date rows; deduplicate by event family before evaluating member assignments.',
    candidateComparisonMultiplier: 2,
    hardCeilingMultiplier: 3,
    applyMultipliersTo: 'Residual distinct member-event need after mandatory work and shared source-backed topics are mapped; never to raw member-year assignment slots.',
    stopRule: 'After the one existing-index pass, compare 2x the measurable distinct event need and stop at 3x; if source evidence or candidates run out, record the unsatisfied remainder and move to gameplay integration instead of broadening searches.',
    candidateComparisonPoolSize: null,
    hardCeilingPoolSize: null,
  },
  annualBudget: {
    runtimeCards2012: 33,
    groupSharedAxisTopics2012: 16,
    optionalGroupTopicCapacity: 0,
    note: 'Do not add another optional group-news topic while the 2012 group/shared axis remains above the project 5–10 planning band.',
  },
  compatibility: {
    version011FreezeChanged: false,
    saveSchemaChanged: false,
    replaySchemaChanged: false,
    runtimeChanged: false,
    runtimeVerified: false,
  },
  validation: {
    status: 'pending',
    command: 'node scripts/validate-r15-research.mjs',
    passed: null,
    failed: null,
    archive: 'output/r15/h637-validation.json',
    archiveSha256: null,
    scope: 'Existing-card product inventory, source linkage and partial 2012 assignment arithmetic only; not gameplay, save or replay acceptance.',
    runtimeVerified: false,
  },
};

writeJson('data/research/2026-10-25-akb-milestones/akb-2012-mandatory-work-crosswalk-h637.json', output);

const report = `# H637｜先把2012必納個人作品對回成員年\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\nH636之後，已知2012部分人年列的目標差額是81格；這是題材指派格，不是81件事件。本輪只盤現有33張卡，不開新搜尋，從release／report卡中挑出5件尚未在H616／H617／H636名冊交叉帳出現的個人作品：渡辺麻友三張個人單曲、岩佐美咲「無人駅」、柏木由紀第二本写真集。5件作品均已有runtime卡及既有來源，只新增5條作品—成員年交叉連結；按參考目標封頂後只再關閉1格，已知93列殘額81→80。\n\n| 類型 | 既有runtime卡 | 本輪新增交叉連結 | 作品／來源 |\n|---|---|---:|---|\n| 個人單曲 | 「シンクロときめき」 | 1 | 渡辺麻友第一張個人單曲；Sony Music目錄AKB15-S2196 |\n| 個人單曲 | 「無人駅」 | 1 | 岩佐美咲演歌個人出道；徳間ジャパン及AKB官方AKB15-S2195／S2199 |\n| 個人單曲 | 「大人ジェリービーンズ」 | 1 | 渡辺麻友第二張個人單曲；Sony Music目錄AKB15-S2196 |\n| 個人写真集 | 「ゆ、ゆ、ゆきりん…」 | 1 | 柏木由紀第二本写真集；集英社書誌AKB15-S2198 |\n| 個人單曲 | 「ヒカルものたち」 | 1 | 渡辺麻友第三張個人單曲；Sony Music目錄AKB15-S2196 |\n\n## 必納量與不重複計法\n\n2012年的5張編號單曲均已在runtime目錄；「真夏のSounds good !」首日紀錄留在同一作品卡，「UZA」首週榜位／總銷量里程碑留在既有後續報道卡。H616的8個作品題材、H617的3項指原莉乃個人作品、H636的2個已存在發行題材，加上本輪5個個人作品，共18個不同mandatory topic ID。相同作品的版本、榜期、新聞轉述與收錄曲不重複加算；出貨、銷售或榜單數字也不等於買家或粉絲人數。\n\n渡辺麻友三項作品及柏木由紀写真集雖高於其經H616／H636後的參考剩額，仍列必納內容；「作品值得在遊戲出現」和「填補3／5／8題材參考格」是兩個不同判斷。岩佐美咲已有兩條H636單曲名單連結，這一項把她在現有來源索引中的剩餘4格再減1；其他四項不降低已封頂的目標差額。\n\n| 口徑 | 格數／件數 | 解讀 |\n|---|---:|---|\n| H616／H617後 | 161 | 93個目前已知2012人年列的參考差額 |\n| H636後 | 81 | 回對兩項現有發行名單後的已知列殘額 |\n| H637必納作品後 | 80 | 再回對5個現有個人作品；本輪只關1格 |\n| H637新增作品 | 5 | 五個不同的作品—成員年題材，不是五張新卡 |\n| 已知人年列／完整人年母數 | 93／unknown | 現有索引不是全員名冊 |\n\n因此，2012目前**已知部分索引**上的 mandatory-first 參考差額是80；全2012真實缺額、全局有效缺額、完整成員年分母與獨立事件需求仍是` + "`unknown`" + `.不可把80格直接乘2或3。\n\n## 有界候選池與進度\n\n已有的33張卡一輪盤點完成，本輪沒有新增source、claim、中央event、member-event或runtime moment；2012 group/shared軸仍16題，optional group-news容量0。下一批只把H589索引的剩餘49列作**一次性**event-family去重：先找已有史實和來源、再對有具名參與證據的已知人年、最後算剩餘獨立事件需求。只有該需求可測後才比較2倍候選，最多看至3倍；若索引列或來源已用盡，就記下未滿額部分並轉玩法接線，不開無限新聞搜尋。\n\n本輪沒有動runtime、v0.11、schema、存檔或replay；` + "`runtime_verified=false`" + `.研究validator通過前本記錄為pending；其範圍只驗現有卡、來源連結及預算算式，不是實玩驗收。\n`;
writeText('docs/research/akb-2012-mandatory-work-crosswalk-h637.md', report);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const checkpoint = {
  id: 'H637',
  scope: 'Mandatory-first audit of existing 2012 individual solo releases and photo book cards; source-backed member-year crosswalk only, with a one-pass candidate stopline.',
  report: 'docs/research/akb-2012-mandatory-work-crosswalk-h637.md',
  machine_inventory: 'data/research/2026-10-25-akb-milestones/akb-2012-mandatory-work-crosswalk-h637.json',
  existing_runtime_cards_reviewed: 33,
  new_mandatory_topics: 5,
  new_member_year_assignments: 5,
  verified_known_row_gap_reduction: 1,
  known_2012_gap_after_h636: 81,
  known_2012_gap_after_h637: 80,
  distinct_event_need: null,
  remaining_existing_index_rows: 49,
  candidate_comparison_multiplier: 2,
  hard_candidate_ceiling_multiplier: 3,
  new_sources_or_claims: 0,
  new_historical_event_rows: 0,
  new_member_event_rows: 0,
  runtime_moments_added: 0,
  playability_status: 'existing_mandatory_work_crosswalk_only',
  runtime_verified: false,
  validation_command: 'node scripts/validate-r15-research.mjs',
  validation_result: 'pending',
  validation_output: 'output/r15/h637-validation.json',
  validation_sha256: null,
  validation_scope: 'Existing-card/source mapping and partial-index arithmetic only; not runtime, save/replay or gameplay acceptance.',
};
const idx = matrix.research_budget_checkpoints.findIndex((row) => row.id === 'H637');
if (idx >= 0) matrix.research_budget_checkpoints[idx] = checkpoint;
else matrix.research_budget_checkpoints.push(checkpoint);
writeJson(matrixPath, matrix);

const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
summary.latest_planning_checkpoint = 'H637';
summary.latest_planning_checkpoint_note = 'H637 mapped five already-existing 2012 personal solo-release/photo-book cards to source-backed member-year rows; five mandatory assignments close one reference slot, leaving 80 in the partial 93-row index. Independent event need and full denominator remain unknown; 49 existing date-index rows are the finite next pass.';
summary.h637_2012_mandatory_work_crosswalk = {
  new_mandatory_topics: 5,
  new_member_year_assignments: 5,
  known_2012_partial_index_rows: 93,
  gap_after_h636: 81,
  gap_after_mandatory_first: 80,
  distinct_event_need: null,
  full_member_year_denominator: null,
  remaining_existing_candidate_rows: 49,
  candidate_comparison_multiplier: 2,
  candidate_hard_ceiling_multiplier: 3,
  new_sources: 0,
  new_runtime_moments: 0,
  runtime_verified: false,
  validation_result: 'pending',
  validation_sha256: null,
};
writeJson(summaryPath, summary);

const prependIfMissing = (path, header, body) => {
  const current = readText(path);
  if (current.startsWith(header)) return;
  writeText(path, `${body}\n${current}`);
};
prependIfMissing('PROGRESS.md', '# H637｜', `# H637｜2012必納個人作品先行回對（研究驗證待跑）\n\n**基線 → 本輪新增 → 實際驗證 → 下一入口：** H636已知2012索引殘額81 → 盤點現有33張卡，將渡辺麻友三張solo single、岩佐美咲「無人駅」、柏木由紀第二本写真集5項既有作品補入年度交叉帳 → 指定研究驗證器尚待執行，資料為research-only、runtime_verified=false → 五條新連結只關一格，殘額80；完整母數與獨立事件需求unknown。下一步一次性去重H589餘49列，能測到獨立事件需求後才比較2×候選、3×封頂，然後轉玩法接線。\n\n- 無新來源、claim、中央event、member-event、runtime卡；五項作品及來源均已在現有卡片／來源索引。已知2012列93；這不是完整名冊。\n- 2012年度group/shared仍16題、可選團體新聞容量0。作品必納與是否填滿參考數分開處理；不為達8/5/3目標重複拆版本、榜期或收錄曲。\n- 本輪未改v0.11、存檔／replay、schema或runtime；研究驗證不等於遊戲驗收。`);

const taskBody = `# H637｜2012必納個人作品與有界候選池\n\n- [x] 一輪盤點現有33張2012卡，核對五項尚未列入前批member-year crosswalk的個人作品：渡辺麻友三首solo single、岩佐美咲「無人駅」、柏木由紀写真集。\n- [x] 將五張既有作品卡及來源回對目前已知人年列；累計H616/H617/H636/H637有18個不重複mandatory topic ID；五個新增連結關閉1格，局部殘額81→80。\n- [x] 明確分開mandatory作品、參考目標額度、獨立事件需求；完整母數與獨立事件需求維持unknown。\n- [x] 候選止線定為一輪審完H589餘49列；差額可測後比較2×、3×封頂。不得把80個參考指派格直接乘倍數。\n- [x] 未增source／claim／event／member-event／runtime；不改v0.11、存檔或replay。\n- [ ] 執行唯一指定` + '`node scripts/validate-r15-research.mjs`' + `，封存H637並同步hash。\n- [ ] 完成餘49列的一輪event-family與已知成員年對照；若有來源不足或已到3×封頂就停止研究泛搜並轉玩法接線。\n- [ ] 研究及靜態交叉驗證不代表runtime實玩；保留` + '`runtime_verified=false`' + `。\n\n`;
prependIfMissing('TASKS.md', '# H637｜', taskBody);

const readmePath = 'README.md';
let readme = readText(readmePath);
if (!readme.startsWith('# 最新budget交接：H637')) {
  const end = readme.indexOf('\n\n', readme.indexOf('\n', 0) + 1);
  const restStart = readme.indexOf('\n\n', end + 2);
  const body = `# 最新budget交接：H637（2012必納個人作品先行；研究驗證待跑）\n\nH636後已知93列2012人年殘額81。本輪只盤現有33張runtime卡，將5項已有來源的個人作品回對成員年：渡辺麻友三張solo單曲、岩佐美咲「無人駅」、柏木由紀第二本写真集；新增5條mandatory topic—member-year連結，按3/5/8參考上限只關閉1格，局部殘額80。全體名冊分母、獨立事件需求仍unknown。\n\n作品必納與是否填滿參考格分開；source／claim／中央event／member-event／runtime新增均為0，2012 group/shared維持16、optional group-news容量0。指定研究驗證器待跑，` + '`runtime_verified=false`' + `。下一步一次盤點H589餘49列，event-family去重後才計獨立事件需求，2×比較／3×封頂。詳見[H637報告](docs/research/akb-2012-mandatory-work-crosswalk-h637.md)。\n`;
  if (restStart >= 0) readme = body + readme.slice(restStart + 2);
  else readme = body + readme;
  writeText(readmePath, readme);
}

prependIfMissing('CODEX_HANDOFF.md', '# H637接手｜', `# H637接手｜2012五項既有mandatory個人作品回對（research-only）\n\n最新工作：跑` + '`node scripts/build-h637-2012-mandatory-work-crosswalk.mjs`' + `重建機器資料及報告，再只執行` + '`node scripts/validate-r15-research.mjs`' + `。H636後已知2012 partial-index gap 81；新增五項已存在runtime產品作品連結（渡辺麻友三首個人單曲、岩佐美咲「無人駅」、柏木由紀第二本写真集），局部差額關1格至80。無新增source、claim、中央event、member-event、runtime card。完整母數與獨立事件需求unknown。2012 group/shared軸16，optional group-news capacity0。\n\n**驗收限制：**首次validator成功後複製` + '`output/r15/research-validation.json`' + `至` + '`output/r15/h637-validation.json`' + `，計SHA-256並更新H637 JSON、matrix checkpoint、summary、PROGRESS、README、TASKS、雙handoff；再重跑指定validator。不要跑build、TypeScript、game、browser、save/replay或unit tests。保留v0.11／舊save/replay；` + '`runtime_verified=false`' + `。下一批只審H589餘49列一輪，再按獨立事件需求2×／最多3×候選止線。\n\n`);
prependIfMissing('DEBUG_HANDOFF.md', '# H637 debug交接｜', `# H637 debug交接｜mandatory work crosswalk待驗證\n\nH637 builder已建立報告、JSON、summary及matrix checkpoint；五項來源均重用現有產品卡source alias：AKB15-S2196、AKB15-S2195/S2199、AKB15-S2198。請只跑` + '`node scripts/validate-r15-research.mjs`' + `；待通過後封存validator output至H637 archive、更新hash，再重跑一次。研究驗證只核現存卡／來源交叉及計算，不是runtime驗收。` + '`runtime_verified=false`' + `；H636與更早封存不可覆寫。\n\n`);

process.stdout.write(`H637 pending: ${uncoveredMandatory.length} existing mandatory works; 93 known rows; residual ${knownRowResidualAfterH636} -> ${knownRowResidualAfterH637}; existing candidate rows remaining ${h636.candidateFunnel.rowsRemainingAfterPriorReviews}.\n`);
