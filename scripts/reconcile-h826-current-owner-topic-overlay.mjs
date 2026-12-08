import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = relative => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const writeJson = (relative, value) => {
  const target = path.join(root, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};
const writeText = (relative, value) => {
  const target = path.join(root, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, value, 'utf8');
};
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
const textSha = file => sha(fs.readFileSync(path.join(root, file)));

const files = {
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  priorities: 'data/research/2026-10-25-akb-milestones/member-priority-tiers.json',
  identity: 'data/research/2026-10-25-member-chronology/identity-resolutions.json',
  milestones: 'data/research/2026-10-25-akb-milestones/member-events.json',
  h769: 'data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h769.json',
  h783: 'data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h783.json',
  h825: 'data/research/2026-10-25-member-chronology/member-year-current-owner-floor-rebase-h825.json',
};
const paths = {
  inventory: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-overlay-reconciliation-h826.json',
  report: 'docs/research/member-year-owner-topic-overlay-reconciliation-h826.md',
  qa: 'docs/qa/h826-report.md',
  h825Report: 'docs/research/member-year-current-owner-floor-rebase-h825.md',
  h825Qa: 'docs/qa/h825-report.md',
  historyMatrix: 'config/qa/history-interaction-matrix.json',
  budgetMatrix: 'config/qa/content-budget-matrix.json',
};

const coverage = read(files.coverage);
const priority = read(files.priorities);
const identity = read(files.identity);
const memberEvents = read(files.milestones);
const h769 = read(files.h769);
const h783 = read(files.h783);
const h825 = read(files.h825);
const memberRows = coverage.member_years;
const rowById = new Map(memberRows.map(row => [row.id, row]));
const eventById = new Map(memberEvents.map(row => [row.id, row]));
const resolution = identity.resolutions.find(row => row.id === 'IR-AKAYAKA-01');
const kikuchiLedger = eventById.get('akb15-member-team-b-opening-g3-kikuchi-ayaka');
const shihoriLedger = eventById.get('akb15-member-h783-new-cabinet-da44e32cb0c6');
const h769Candidate = h769.roster.rows.find(row => row.event_member_id === 'akb-candidate:g3-kikuchi-ayaka');

if (!resolution || resolution.canonical_member_id !== 'akb-person:67e340476ea3' || !resolution.status.startsWith('resolved_same_person')) {
  throw new Error('H826 cannot credit the H769 source-era name without the existing resolved identity record.');
}
if (!h769Candidate || h769Candidate.status !== 'candidate_identity_withheld') throw new Error('Expected H769 withheld candidate record is missing.');
if (!kikuchiLedger || kikuchiLedger.member_id !== resolution.source_member_id || kikuchiLedger.event_date !== '2007-04-08' || kikuchiLedger.member_year_counted !== true) {
  throw new Error('Kikuchi source ledger does not match the established point-year event scope.');
}
if (!shihoriLedger || shihoriLedger.member_id !== 'akb-person:da44e32cb0c6' || shihoriLedger.event_date !== '2009-08-23' || shihoriLedger.member_year_counted !== true) {
  throw new Error('Shihori source ledger does not match the official dated assignment.');
}
if (h783.selected_topic.event_id !== shihoriLedger.related_event_id || h783.selected_topic.topic_id !== shihoriLedger.topic_group || h783.selected_topic.canonical_roster_owner_links !== 52) {
  throw new Error('H783 selected roster crosswalk no longer matches the canonical member-event.');
}

const credits = [
  {
    credit_id: 'H769-resolved-kikuchi-ayaka-2007',
    member_id: resolution.canonical_member_id,
    name_ja: '菊地あやか',
    year: 2007,
    topic_id: kikuchiLedger.topic_group,
    member_event_id: kikuchiLedger.id,
    event_id: kikuchiLedger.related_event_id,
    source_ids: [...new Set([...kikuchiLedger.source_ids, ...resolution.source_ids])],
    claim_ids: kikuchiLedger.claim_ids,
    identity_resolution_id: resolution.id,
    evidence_scope: 'One source-named 2007-04-08 Team B stage-presence topic, matched through the resolved source-era name 菊地彩香. Does not infer formal accession, continuous membership, other performances, player attendance, or reaction.',
    provenance: 'Existing H769 candidate plus existing identity resolution; reclassified for the current owner-floor overlay only.',
  },
  {
    credit_id: 'H783-suzuki-shihori-team-assignment-2009',
    member_id: shihoriLedger.member_id,
    name_ja: shihoriLedger.member_name_ja,
    year: 2009,
    topic_id: shihoriLedger.topic_group,
    member_event_id: shihoriLedger.id,
    event_id: shihoriLedger.related_event_id,
    source_ids: shihoriLedger.source_ids,
    claim_ids: shihoriLedger.claim_ids,
    identity_resolution_id: null,
    evidence_scope: 'One official 2009-08-23 Team B assignment-announcement topic. This is a roster role, not concert attendance or a continuous-membership interval.',
    provenance: 'Existing H783 source-backed canonical roster owner link; no new history row or source is created.',
  },
];

for (const credit of credits) {
  const row = rowById.get(`${credit.member_id}@${credit.year}`);
  if (!row || row.member_id !== credit.member_id || row.year !== credit.year) throw new Error(`Missing exact current member-year row for ${credit.name_ja} ${credit.year}.`);
  if ((row.counted_topic_ids ?? []).includes(credit.topic_id)) throw new Error(`Credit already exists in canonical coverage: ${credit.credit_id}`);
  if (!row.supporting_date_facts.some(fact => fact.source_ids.some(id => credit.source_ids.includes(id)))) throw new Error(`Coverage date fact has no source overlap for ${credit.credit_id}.`);
  if (!credit.source_ids.length || !credit.claim_ids.length) throw new Error(`Missing provenance for ${credit.credit_id}.`);
}
if (new Set(credits.map(row => `${row.member_id}@${row.year}|${row.topic_id}`)).size !== credits.length) throw new Error('Duplicate member-year/topic overlays detected.');

const historicKami8 = new Set(priority.historical_kami8.member_names_ja);
const policy = priority.owner_target_update;
const tierFor = row => historicKami8.has(row.name_ja) || (row.assigned_priority_groups ?? []).includes('historical_kami8')
  ? 'historical_kami8'
  : (row.assigned_priority_groups ?? []).includes('early_1_to_7_and_1_5') || (Number.isInteger(row.generation) && row.generation >= 1 && row.generation <= 7) || (row.cohort_labels ?? []).some(label => /^1\.5期$/.test(label))
    ? 'early_1_to_7_and_1_5'
    : 'general_member_year';
const targets = {
  early_1_to_7_and_1_5: { floor: policy.generation_1_to_7.planning_target, preferred: policy.generation_1_to_7.planning_target },
  historical_kami8: { floor: policy.historical_kami8.planning_target, preferred: policy.historical_kami8.planning_target },
  general_member_year: { floor: policy.general_member_year.planning_floor, preferred: policy.general_member_year.preferred_ceiling },
};
const additionsByRow = new Map();
for (const credit of credits) {
  const key = `${credit.member_id}@${credit.year}`;
  if (!additionsByRow.has(key)) additionsByRow.set(key, new Set());
  additionsByRow.get(key).add(credit.topic_id);
}
const tierRollup = Object.fromEntries(Object.keys(targets).map(key => [key, { floor: targets[key].floor, preferred: targets[key].preferred, rows: 0, members: new Set(), met: 0, minimum_slots: 0, preferred_slots: 0, yearly: {} }]));
const rawZeroRows = memberRows.filter(row => (row.counted_topic_ids ?? []).length === 0).map(row => row.id);
for (const row of memberRows) {
  const key = tierFor(row);
  const bucket = tierRollup[key];
  const count = new Set([...(row.counted_topic_ids ?? []), ...(additionsByRow.get(`${row.member_id}@${row.year}`) ?? [])]).size;
  bucket.rows++;
  bucket.members.add(row.member_id);
  bucket.met += count >= bucket.floor ? 1 : 0;
  bucket.minimum_slots += Math.max(0, bucket.floor - count);
  bucket.preferred_slots += Math.max(0, bucket.preferred - count);
  const year = String(row.year);
  const yearly = bucket.yearly[year] ?? (bucket.yearly[year] = { rows: 0, met: 0, below: 0, minimum_slots: 0, preferred_slots: 0 });
  yearly.rows++;
  yearly.met += count >= bucket.floor ? 1 : 0;
  yearly.below += count < bucket.floor ? 1 : 0;
  yearly.minimum_slots += Math.max(0, bucket.floor - count);
  yearly.preferred_slots += Math.max(0, bucket.preferred - count);
}
const tiers = Object.fromEntries(Object.entries(tierRollup).map(([key, value]) => [key, {
  floor: value.floor,
  preferred: value.preferred,
  known_member_ids: value.members.size,
  known_member_year_rows: value.rows,
  rows_meeting_floor: value.met,
  rows_below_floor: value.rows - value.met,
  minimum_assignment_gap_slots: value.minimum_slots,
  preferred_assignment_gap_slots: value.preferred_slots,
  yearly: value.yearly,
}]));
const total = {
  known_member_year_rows: memberRows.length,
  unique_member_year_ids: new Set(memberRows.map(row => row.id)).size,
  rows_meeting_floor: Object.values(tiers).reduce((sum, row) => sum + row.rows_meeting_floor, 0),
  rows_below_floor: Object.values(tiers).reduce((sum, row) => sum + row.rows_below_floor, 0),
  known_row_meeting_rate_percent: Number((Object.values(tiers).reduce((sum, row) => sum + row.rows_meeting_floor, 0) / memberRows.length * 100).toFixed(1)),
  minimum_assignment_gap_slots: Object.values(tiers).reduce((sum, row) => sum + row.minimum_assignment_gap_slots, 0),
  preferred_assignment_gap_slots: Object.values(tiers).reduce((sum, row) => sum + row.preferred_assignment_gap_slots, 0),
  source_backed_owner_topic_credits_in_this_reconciliation: credits.length,
  raw_canonical_zero_topic_rows: rawZeroRows.length,
  adjusted_known_rows_with_zero_topics: rawZeroRows.filter(id => !additionsByRow.has(id.replace(/@(\d{4})$/, (match, year) => `@${year}`))).length,
  exact_official_member_year_denominator: null,
  distinct_event_family_need: null,
  overall_completion_percent: null,
};
if (h825.total.known_member_year_rows !== total.known_member_year_rows || h825.total.rows_meeting_floor !== 577 || h825.total.minimum_assignment_gap_slots !== 1672 || h825.total.preferred_assignment_gap_slots !== 3179) {
  throw new Error('H825 baseline changed; regenerate/review the H826 comparison before applying it.');
}
if (total.minimum_assignment_gap_slots !== 1670 || total.preferred_assignment_gap_slots !== 3177 || total.rows_meeting_floor !== 577 || total.raw_canonical_zero_topic_rows !== 2 || total.adjusted_known_rows_with_zero_topics !== 0) {
  throw new Error('Unexpected H826 adjusted rollup; review tier mapping and credits.');
}

const output = {
  schema: 'akb-member-year-owner-topic-overlay-reconciliation-h826-v1',
  id: 'H826',
  created_at: new Date().toISOString(),
  status: 'source_reconciled_research_only; existing topic credits overlaid on current known rows; no runtime or canonical coverage mutation',
  data_cutoff: coverage.data_cutoff,
  input_files: Object.values(files),
  planning_policy: {
    early_1_to_7_and_1_5: '5 topics per evidenced member-year, except historical Kami8 identities are assigned to the 8-topic priority tier',
    historical_kami8: '8 topics per evidenced member-year; project-defined research priority, not an official AKB label',
    general_member_year: '3-topic planning floor / 5-topic preferred target',
    shared_topic_rule: 'One source-supported group/topic credit per named canonical member-year; no credit implies player access, attendance or reaction.',
  },
  baseline_h825_raw_coverage: {
    known_member_year_rows: h825.total.known_member_year_rows,
    rows_meeting_floor: h825.total.rows_meeting_floor,
    minimum_assignment_gap_slots: h825.total.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: h825.total.preferred_assignment_gap_slots,
    exact_official_member_year_denominator: null,
  },
  credits,
  excluded_h769_candidate: {
    event_member_id: 'akb-candidate:g3-watanabe-mayu',
    reason: 'H769 continues to withhold this source identity in its owner crosswalk; this batch does not create a new identity resolution or infer an owner link.',
  },
  adjusted_rollup: { total, tiers },
  source_record_changes: { new_sources: 0, new_claims: 0, new_group_events: 0, new_member_event_rows: 0, new_member_year_rows: 0, canonical_coverage_rows_modified: 0 },
  playability: { runtime_moments_added: 0, playable_events_added: 0, runtime_verified: false },
  limitations: [
    'This two-credit reconciliation resolves existing records; it does not discover or prove that the remaining assignment slots correspond to distinct unique historical event families.',
    'The 1,412 rows are known lower-bound member-year records only; full official member-year denominator and overall completion remain unknown.',
    'Existing research-ledger credits are not proof that a player received, read, attended or reacted to the event.',
    'The source-era name alias does not establish formal accession date or continuous membership for 菊地あやか.',
  ],
  next_entry: 'Use the 2009 early-cohort high-gap bucket to reconcile a bounded set of already indexed source-backed member-event families against current member-year owners; do not expand search until current unique-family supply and duplicate joins are counted.',
};

const prior = h825.total;
const h825Doc = `# H825｜按最新5／8／3目標重算已知成員年分\n\n## 基線 → 本輪新增 → 實際核對 → 下一入口\n\nH823索引有1,412筆已知成員年分。H825按目前priority policy重算：early 1–7／1.5期（歷代神8優先改列8題tier）目標5，歷代神8目標8，其餘最低3／偏好5。結果為**${prior.rows_meeting_floor}/${prior.known_member_year_rows}筆已知列達最低目標**、${prior.rows_below_floor}列未達；現有列最低差額${prior.minimum_assignment_gap_slots}個topic assignment slots，偏好差額${prior.preferred_assignment_gap_slots}格。這些是來源題材指派槽，不等於唯一事件數。\n\n按各列的 counted_topic_ids 去重後，1,412筆key全唯一，重複topic及count mismatch皆0；兩列為零topic（菊地あやか@2007、鈴木紫帆里@2009）。1,412筆內的列達標率為${prior.known_row_meeting_rate_percent}%，只描述已知下限；正式全體人年分母、unique event-family demand及整體完成率仍unknown/null。團體題材沿用H756來源支持的22/22年至少5題下限，不推成active runtime family數或玩家曾看過。\n\n這是研究用重算，沒有改canonical coverage、來源／claim／事件列或runtime。另見H826對兩筆既有共享題材owner credit的核對。\n\n## 產物及實際檢查\n\n- H825機器基線：\`${files.h825}\`；重算器：\`scripts/rebase-h825-current-member-year-floor.mjs\`。\n- H825產生器先前exit 0；本次H826已重讀H825 JSON及coverage，核實總列數與基準數值。未執行研究validator、build、遊戲、browser、save／replay或測試。\n- 研究結論不能充當可玩驗收，亦不宣稱整體完成百分比。\n`;
const h825Qa = `# H825 QA｜已知成員年分目標重算\n\n- [x] 由目前1,412筆canonical member-year rows重算owner floor，沒有覆寫legacy required_topic_count或counted_topic_ids。\n- [x] 套用1–7／1.5期5題、歷代神8 8題、其他3題最低／5題偏好的planning policy。\n- [x] topic IDs去重及count一致性：重複0、count mismatch 0；正式全體分母unknown。\n- [x] 核實22/22 group/shared annual floor仍只代表來源供應下限，不代表runtime或實玩。\n- [ ] 全體member-year denominator、unique event-family demand及有效完成率仍待建立；不得由assignment gap推算唯一事件數。\n- [ ] Runtime、UI、舊檔相容、save/replay及可玩驗收未執行。\n\n**結果：**${prior.rows_meeting_floor}/${prior.known_member_year_rows} known rows meet floor；最低差額${prior.minimum_assignment_gap_slots} slots、偏好差額${prior.preferred_assignment_gap_slots} slots。\n`;
const changedFiles = [
  paths.historyMatrix, paths.budgetMatrix, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  paths.h825Report, paths.h825Qa, paths.report, paths.qa,
];
const backupDir = path.join(root, 'output/h826/prewrite-2026-11-26');
fs.mkdirSync(backupDir, { recursive: true });
const prewriteManifestPath = path.join(backupDir, 'manifest.json');
if (!fs.existsSync(prewriteManifestPath)) {
  const manifest = [];
  for (const relative of changedFiles.filter(file => fs.existsSync(path.join(root, file)))) {
    const bytes = fs.readFileSync(path.join(root, relative));
    const target = path.join(backupDir, relative.replaceAll('/', '__'));
    fs.writeFileSync(target, bytes);
    manifest.push({ path: relative, sha256: sha(bytes), size: bytes.length });
  }
  writeJson('output/h826/prewrite-2026-11-26/manifest.json', manifest);
}

const h825Status = `# H825｜5／8／3人年基線：1,412列，已知列達標577，最低差額1,672\n\n已知成員年分1,412列中577列達標、835列未達；最低題材指派差額1,672格、偏好差額3,179格。只係已知列的重算，正式人年分母及整體完成率unknown。沒有把runtime-only overlay混進canonical coverage，亦無新增可玩內容。H826再把兩項既有來源支持的shared-topic owner credit獨立核對，調整後最低差額為1,670。見[H825研究稿](docs/research/member-year-current-owner-floor-rebase-h825.md)及[H826報告](docs/research/member-year-owner-topic-overlay-reconciliation-h826.md)。`;
const h826Status = `# H826｜把兩項既有共享題材接回成員年分統計\n\n**基線 → 本輪新增 → 實際核對 → 下一入口：**H825原始canonical coverage 1,412列／577列達標／最低差額1,672、偏好3,179 → 核對H769菊地あやか@2007來源名候選現已有官方身份對照，及H783鈴木紫帆里@2009已核實Team B公告owner link → 只將既有兩個shared-topic credit加入H826計算側表；調整後577列達標、835列未達、最低差額1,670／偏好3,177，兩列仍未達個人目標 → 來源／claim／event／member-event／人年新增0，canonical coverage與runtime均未改；未跑研究validator、build、遊戲、browser、save/replay或tests → 完整人年分母、唯一event-family需求及整體完成率仍unknown → 下一步按最大known gap年份2009，從已索引member-event ledger做有限owner crosswalk，拒收身份未解或重複topic。**\n\n- **產物：**[H825基線](docs/research/member-year-current-owner-floor-rebase-h825.md)、[H826研究稿](docs/research/member-year-owner-topic-overlay-reconciliation-h826.md)、[H826機器索引](data/research/2026-10-25-member-chronology/member-year-owner-topic-overlay-reconciliation-h826.json)、[H826 QA](docs/qa/h826-report.md)。\n- 菊地事件只支持2007-04-08單日舞台出現，不推定正式加入或全年在籍；鈴木只計2009-08-23官方編組公告，不寫成演出出席。玩家觀看／入場／反應都沒有推定。研究索引不是可玩內容。`;

const h826Report = `# H826｜既有共享題材owner credit對接當前人年下限\n\n## 基線 → 本輪新增 → 實際核對 → 下一入口\n\nH825只按canonical \`member-year-coverage.json\` 的\`counted_topic_ids\`計數，發現兩列是零topic：菊地あやか@2007、鈴木紫帆里@2009。H826沒有另找新史實，而是對照已存在的member-event ledger、身份解析、H769／H783 crosswalk及兩列的source-linked date facts。\n\n| 人年 | 現存topic | 本輪採用credit | 邊界 |\n|---|---:|---|---|\n| 菊地あやか@2007 | 0 | \`team_b_first_stage_opening_2007-04-08\` | 當日來源記錄用「菊地彩香」；H769候選對照由既有IR-AKAYAKA-01映射同一canonical person。只算一次當日Team B舞台出現，不推定加入日、連續在籍或玩家入場。 |\n| 鈴木紫帆里@2009 | 0 | \`akb_2009_new_cabinet_roster_and_promotion_announcement\` | H783官方公告名單的Team B角色；不代表8月演出出席或整年在籍。 |\n\n菊地候選由H769當時保留，因當時identity crosswalk仍未接受；目前resolution已由官方2008離隊公告及2009再審甄選公告對照舊名「菊地彩香」與後來顯示名「菊地あやか」，同時明示中間無連續在籍推論。H783則已建立2009名單canonical link，member-event ledger標記\`member_year_counted:true\`及相關官方來源／claims。兩個topic目前未寫入canonical coverage；H826保留獨立owner-credit計算側表，避免靜默改動歷史主表。\n\n## 缺口重算\n\n把兩個既有owner credit各加一次後，已知1,412人年列中577列達最低目標、835列仍低於目標；最低assignment差額由1,672減至**1,670**，偏好差額由3,179減至**3,177**。兩列各自仍為1/5，因此達標列數不變。已知列達標率仍40.9%，它不是全體成員年分完成率。正式member-year分母、唯一event-family需求、整體完成百分比均unknown/null。\n\n團體題材總表仍沒有新增event family；這是兩個已存在題材各加一名owner，不能當作兩個新事件，也不能把1,670槽等同1,670個獨立歷史事件。\n\n## 實際核對與限制\n\n- 新增owner credit：2；新增source、claim、group event、member-event row、member-year row：各0。\n- H769另一個candidate（渡辺麻友）仍未作canonical升格；本輪不推定身份。\n- 重算器以現有H825基線作不變性斷言，核實總列數1,412、原始達標577、最低差額1,672、偏好差額3,179，再核實調整後最低1,670／偏好3,177。\n- 執行\`node scripts/reconcile-h826-current-owner-topic-overlay.mjs\`；沒有執行R15 research validator、build、test、browser、遊戲、save或replay。生成器assertions是資料crosswalk檢查，不等於runtime/玩法驗收。\n- H826未建立可玩事件，矩陣只增加research checkpoint。\n\n## 產物\n\n- \`${paths.inventory}\`\n- \`${paths.report}\`；\`${paths.qa}\`\n- H825基線稿：\`${paths.h825Report}\`；\`${paths.h825Qa}\`\n- 寫前封存：\`output/h826/prewrite-2026-11-26/manifest.json\`；寫後雜湊：\`output/h826/postwrite-2026-11-26/manifest.json\`\n`;
const h826Qa = `# H826 QA｜既有owner-topic credit對接\n\n- [x] 2007 Team B舞台presence以既有member-event ID、topic group、來源／claim及IR-AKAYAKA-01身份對照相符；只認當日出現。\n- [x] 2009新Team roster以鈴木紫帆里canonical member-event、日期、topic、官方來源／claim及H783 crosswalk相符；只認公告角色。\n- [x] 兩筆人年均存在於目前coverage，當前canonical topic為0；對接不重複。\n- [x] H825基線穩定：1,412列、577達標、1,672最低、3,179偏好；H826調整後1,412列、577達標、1,670最低、3,177偏好。\n- [x] 原始零topic rows=2；調整側表後零topic rows=0；canonical coverage檔案未變。\n- [x] 新增來源／claim／event/member-event/member-year/runtime/playable event=0；完整母數與整體完成率null。\n- [ ] 未執行research validator、build、tests、browser、gameplay、save/load或replay；未驗可玩性。\n\n**判定：**兩項既有topic owner credit可安全併入研究用調整統計；不提升至玩法已收錄。\n`;

const history = read(paths.historyMatrix);
history.research_budget_checkpoints ??= [];
const h825Checkpoint = history.research_budget_checkpoints.find(row => row.id === 'H825');
if (!h825Checkpoint) throw new Error('H825 checkpoint missing from history matrix; do not invent its acceptance context.');
const checkpoint = {
  id: 'H826',
  scope: 'Reconcile two existing source-backed shared-topic owner credits against the current 1,412-row member-year baseline; keep canonical coverage and runtime unchanged.',
  report: paths.report,
  machine_inventory: paths.inventory,
  generator: 'scripts/reconcile-h826-current-owner-topic-overlay.mjs',
  base_rows: total.known_member_year_rows,
  owner_topic_credits: credits.length,
  rows_meeting_owner_floor: total.rows_meeting_floor,
  minimum_assignment_gap_slots: total.minimum_assignment_gap_slots,
  preferred_assignment_gap_slots: total.preferred_assignment_gap_slots,
  distinct_event_family_need: null,
  new_playable_events: 0,
  runtime_verified: false,
};
const checkpointIndex = history.research_budget_checkpoints.findIndex(row => row.id === 'H826');
if (checkpointIndex < 0) history.research_budget_checkpoints.push(checkpoint); else history.research_budget_checkpoints[checkpointIndex] = checkpoint;

const budget = read(paths.budgetMatrix);
budget.latest_member_year_current_owner_floor_rebase_h825 = {
  report: paths.h825Report,
  machine_inventory: files.h825,
  known_member_year_rows: prior.known_member_year_rows,
  rows_meeting_floor: prior.rows_meeting_floor,
  minimum_assignment_gap_slots: prior.minimum_assignment_gap_slots,
  preferred_assignment_gap_slots: prior.preferred_assignment_gap_slots,
  overall_completion_percent: null,
  runtime_verified: false,
};
budget.latest_member_year_owner_topic_overlay_reconciliation_h826 = {
  report: paths.report,
  machine_inventory: paths.inventory,
  base_rows: total.known_member_year_rows,
  existing_owner_topic_credits_added_to_adjusted_rollup: credits.length,
  adjusted_rows_meeting_floor: total.rows_meeting_floor,
  adjusted_minimum_assignment_gap_slots: total.minimum_assignment_gap_slots,
  adjusted_preferred_assignment_gap_slots: total.preferred_assignment_gap_slots,
  full_member_year_denominator: null,
  unique_event_family_need: null,
  new_research_facts: 0,
  new_playable_events: 0,
  runtime_verified: false,
};

writeText(paths.h825Report, h825Doc);
writeText(paths.h825Qa, h825Qa);
writeJson(paths.inventory, output);
writeText(paths.report, h826Report);
writeText(paths.qa, h826Qa);
writeJson(paths.historyMatrix, history);
writeJson(paths.budgetMatrix, budget);

const prependBlock = (relative, marker, body) => {
  const target = path.join(root, relative);
  const current = fs.readFileSync(target, 'utf8');
  const start = `<!-- ${marker}-BEGIN -->`;
  const end = `<!-- ${marker}-END -->`;
  const block = `${start}\n${body.trim()}\n${end}\n\n`;
  const oldStart = current.indexOf(start);
  const oldEnd = current.indexOf(end);
  const next = oldStart >= 0 && oldEnd >= oldStart
    ? current.slice(0, oldStart) + block + current.slice(oldEnd + end.length).replace(/^\r?\n+/, '')
    : block + current;
  writeText(relative, next);
};
prependBlock('README.md', 'H826-STATUS', h826Status);
prependBlock('README.md', 'H825-STATUS', h825Status);
prependBlock('PROGRESS.md', 'H826-STATUS', h826Status);
prependBlock('PROGRESS.md', 'H825-STATUS', h825Status);
prependBlock('TASKS.md', 'H826-TASKS', `# H826｜兩項既有共享題材owner credit對接\n\n- [x] 按現行5／8／3 policy重算1,412筆known member-year rows；正式分母保留unknown。\n- [x] 以既有IR-AKAYAKA-01解析菊地彩香／菊地あやか來源名，為2007-04-08單日Team B題材建立一項canonical owner overlay。\n- [x] 對接H783鈴木紫帆里2009-08-23官方Team B公告topic；不推定活動出席或全年在籍。\n- [x] 重算調整後gap：577達標、835未達；minimum 1,670、preferred 3,177；canonical coverage沒有改寫。\n- [x] 更新來源界線、QA、progress、handoff及history/content budget matrix。\n- [ ] 下一步按最大known gap年份2009做有限的既有member-event owner crosswalk；身份未解及重複topic繼續排除。\n- [ ] 未做runtime、遊戲、UI、存檔／replay、build或測試驗收。`);
prependBlock('TASKS.md', 'H825-TASKS', `# H825｜目前5／8／3成員年分目標基線\n\n- [x] 重算1,412筆current known member-year rows；577達標、835未達；最低1,672、偏好3,179。\n- [x] 按早期1–7／1.5期5、歷代神8 8、一般3最低／5偏好分類；一般後續不得硬湊。\n- [x] 保留known-row rate與正式完整母數／整體完成率的差異；後者null。\n- [x] H826另行處理兩個既有shared-topic owner overlays，未改canonical coverage。\n- [ ] 以current unique topic-family joins重設已知人年供給，不把assignment slots乘成新事件搜尋量。`);
prependBlock('CODEX_HANDOFF.md', 'H826-HANDOFF', `## H826 handoff｜owner topic overlay對接\n\n- Current raw floor baseline H825: 1,412 known rows; 577 meet; 835 below; minimum 1,672 and preferred 3,179 assignment slots. Full denominator and overall completion are null.\n- H826 adds two existing sourced owner-topic credits to an adjusted sidecar: Kikuchi Ayaka's one-day 2007 Team B stage presence via resolved source-era alias; Suzuki Shihori's 2009 official Team B assignment announcement. Adjusted: 577 meet, 835 below, minimum 1,670 and preferred 3,177. Both rows remain below 5.\n- No canonical coverage mutation, new source/claim/event/member-event/member-year or runtime card. H769's Mayu Watanabe candidate remains unresolved and excluded.\n- Generator: \`node scripts/reconcile-h826-current-owner-topic-overlay.mjs\`; assertions compare H825 exact baseline and source/identity/topic joins. No tests/build/browser/game/save/replay or R15 validator. Research only.\n- Next: bounded 2009 source-backed owner crosswalk from already indexed member-event topics, deduplicating shared families before estimating remaining unique demand. Overall/event-family denominators remain null.\n`);
prependBlock('DEBUG_HANDOFF.md', 'H826-HANDOFF', `## H826 debug｜研究側表有兩項可核實owner credit\n\n- Repro: \`node scripts/reconcile-h826-current-owner-topic-overlay.mjs\`. It asserts H825 baseline 1,412 / 577 / 1,672 / 3,179, two current rows, H769 resolved source-era alias, H783 canonical owner record, exact source overlap, and no duplicate topic.\n- Kikuchi: \`akb-candidate:g3-kikuchi-ayaka\` → IR-AKAYAKA-01 → \`akb-person:67e340476ea3\`; dated 2007-04-08 event topic only. Does not infer continuous membership.\n- Shihori: canonical 2009-08-23 Team B assignment announcement; not concert attendance.\n- Adjusted rollup: 1,412 rows, 577 meet, 835 below, minimum 1,670, preferred 3,177. Both corrected rows still below their target. Canonical \`member-year-coverage.json\` unchanged.\n- No validator/build/test/browser/game/save/replay. Next is bounded 2009 crosswalk using existing source-linked member-event ledger.\n`);

const postwriteFiles = [paths.inventory, paths.report, paths.qa, paths.h825Report, paths.h825Qa, paths.historyMatrix, paths.budgetMatrix, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const postwriteManifest = postwriteFiles.map(relative => ({ path: relative, sha256: textSha(relative), size: fs.statSync(path.join(root, relative)).size }));
writeJson('output/h826/postwrite-2026-11-26/manifest.json', postwriteManifest);

console.log(JSON.stringify({
  id: output.id,
  raw_baseline: { rows: prior.known_member_year_rows, met: prior.rows_meeting_floor, below: prior.rows_below_floor, minimum: prior.minimum_assignment_gap_slots, preferred: prior.preferred_assignment_gap_slots },
  adjusted: { rows: total.known_member_year_rows, met: total.rows_meeting_floor, below: total.rows_below_floor, minimum: total.minimum_assignment_gap_slots, preferred: total.preferred_assignment_gap_slots, credits: credits.length },
  source_facts_added: 0,
  playable_events_added: 0,
  runtime_verified: false,
  archive: { prewrite_files: JSON.parse(fs.readFileSync(prewriteManifestPath, 'utf8')).length, postwrite_files: postwriteManifest.length },
}, null, 2));
