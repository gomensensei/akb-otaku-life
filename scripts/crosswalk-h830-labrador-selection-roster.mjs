import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, value) => {
  const file = path.join(root, p);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};
const writeText = (p, value) => {
  const file = path.join(root, p);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, value, 'utf8');
};
const sha = value => crypto.createHash('sha256').update(value).digest('hex').toUpperCase();
const p = {
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  h784: 'data/research/2026-10-25-member-chronology/member-year-priority-census-h784.json',
  h826: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-overlay-reconciliation-h826.json',
  h828: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h828.json',
  h829: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h829.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  priorities: 'data/research/2026-10-25-akb-milestones/member-priority-tiers.json',
  inventory: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h830.json',
  report: 'docs/research/member-year-owner-topic-crosswalk-h830.md',
  qa: 'docs/qa/h830-report.md',
  history: 'config/qa/history-interaction-matrix.json',
  budget: 'config/qa/content-budget-matrix.json',
  sourceInventory: 'SOURCE_INVENTORY.md',
};
const sourceUrl = 'https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20140329-1277532.html';
const eventId = 'akb-2014-36th-single-release-catalogue';
const topicAliasIds = ['akb-2014-36th-release', eventId];
const fullRoster = [
  '入山杏奈', '川栄李奈', '小嶋陽菜', '島崎遥香', '高橋みなみ', '北原里英', '小嶋真子', '横山由依',
  '大和田南那', '高橋朱里', '渡辺麻友', '柏木由紀', '岡田奈々', '加藤玲奈', '木崎ゆりあ', '西野未姫',
  '峯岸みなみ', '北川綾巴', '松井珠理奈', '大場美奈', '古畑奈和', '須田亜香里', '木本花音', '松井玲奈',
  '山本彩', '矢倉楓子', '市川美織', '薮下柊', '渋谷凪咲', '渡辺美優紀', '指原莉乃', '田島芽瑠',
  '兒玉遥', '多田愛佳', '宮脇咲良', '朝長美桜',
];
if (fullRoster.length !== 36 || new Set(fullRoster).size !== 36) throw new Error('The contemporaneous 36-name roster must remain unique and complete.');

const coverage = read(p.coverage);
const h784 = read(p.h784);
const h826 = read(p.h826);
const h828 = read(p.h828);
const h829 = read(p.h829);
const priority = read(p.priorities);
const events = read(p.events);
const sources = read(p.sources);
const claims = read(p.claims);
const event = events.find(row => row.id === eventId);
if (!event || event.event_date !== '2014-05-21' || event.kind !== 'official_catalogued_numbered_single_release') throw new Error('Expected official 36th-single catalogue event changed.');
if (!event.claim_ids.includes('AKB15-C2298') || !event.source_ids.includes('AKB15-S2178')) throw new Error('The official release-date record must remain attached.');
if (event.topic_group_id && event.topic_group_id !== eventId) throw new Error(`Unexpected pre-existing topic family: ${event.topic_group_id}`);
if (events.some(row => row.id === 'akb-2014-labrador-selected-members-2014-03-29')) throw new Error('H830 duplicate supplemental event already exists.');

const memberYears = coverage.member_years;
const currentRowsByName = new Map(memberYears.filter(row => row.year === 2014).map(row => [row.name_ja, row]));
const owners = fullRoster.flatMap(name => {
  const row = currentRowsByName.get(name);
  return row ? [{ member_year_id: row.id, member_id: row.id.slice(0, row.id.lastIndexOf('@')), name_ja: name, year: 2014, row }] : [];
});
const unmapped = fullRoster.filter(name => !currentRowsByName.has(name));
if (owners.length !== 21 || unmapped.length !== 15) throw new Error(`Expected 21 current known rows and 15 roster names without a 2014 coverage row; got ${owners.length}/${unmapped.length}.`);
if (owners.some(owner => !fullRoster.includes(owner.name_ja))) throw new Error('Owner not on source roster.');

const h784ById = new Map(h784.complete_rows.map(row => [row.member_year_id, row]));
const topics = new Map(memberYears.map(row => [row.id, new Set([
  ...(h784ById.get(row.id)?.counted_topic_group_ids ?? []),
  ...(row.counted_topic_ids ?? []),
])]));
for (const credit of h826.credits) topics.get(`${credit.member_id}@${credit.year}`)?.add(credit.topic_id);
for (const credit of h828.owner_credits) topics.get(credit.member_year_id)?.add(credit.topic_id);
for (const credit of h829.owner_credits) topics.get(credit.member_year_id)?.add(credit.topic_id);
for (const owner of owners) {
  const existing = topics.get(owner.member_year_id);
  if (!existing || topicAliasIds.some(id => existing.has(id)) || [...existing].some(id => /labrador|36th.*single.*release/i.test(id))) {
    throw new Error(`Duplicate 36th single work topic or missing current row: ${owner.member_year_id}`);
  }
}

const kami8 = new Set(priority.historical_kami8.member_names_ja);
const policy = priority.owner_target_update;
const target = row => kami8.has(row.name_ja) || (row.assigned_priority_groups ?? []).includes('historical_kami8')
  ? { tier: 'historical_kami8', floor: policy.historical_kami8.planning_target, preferred: policy.historical_kami8.planning_target }
  : (row.assigned_priority_groups ?? []).includes('early_1_to_7_and_1_5')
    || (Number.isInteger(row.generation) && row.generation >= 1 && row.generation <= 7)
    || (row.cohort_labels ?? []).includes('1.5期')
    ? { tier: 'early_1_to_7_and_1_5', floor: policy.generation_1_to_7.planning_target, preferred: policy.generation_1_to_7.planning_target }
    : { tier: 'general_member_year', floor: policy.general_member_year.planning_floor, preferred: policy.general_member_year.preferred_ceiling };
const credits = owners.map(owner => {
  const t = target(owner.row);
  const beforeCount = topics.get(owner.member_year_id).size;
  return {
    member_year_id: owner.member_year_id,
    member_id: owner.member_id,
    name_ja: owner.name_ja,
    year: 2014,
    tier: t.tier,
    topic_id: eventId,
    source_roster_event_date: '2014-03-29',
    release_date: '2014-05-21',
    source_ids: ['AKB15-S2178'],
    claim_ids: ['AKB15-C2298'],
    selection_source_id: null,
    selection_claim_id: null,
    topics_before: beforeCount,
    minimum_before: Math.max(0, t.floor - beforeCount),
    preferred_before: Math.max(0, t.preferred - beforeCount),
    evidence_scope: 'The contemporaneous report names this person in the 36-member selection for the 36th single. Owner credit is for the shared title-track/release family; it does not claim solo work, an independently sourced individual scene, personal fan access, purchase, or a separately confirmed as-run appearance.',
  };
});

const rollup = () => {
  const out = { rows: memberYears.length, met: 0, below: 0, minimum: 0, preferred: 0, assignments: 0, annual: {} };
  for (const row of memberYears) {
    const t = target(row);
    const count = topics.get(row.id).size;
    const minGap = Math.max(0, t.floor - count);
    const prefGap = Math.max(0, t.preferred - count);
    const met = count >= t.floor;
    out.met += met ? 1 : 0;
    out.below += met ? 0 : 1;
    out.minimum += minGap;
    out.preferred += prefGap;
    out.assignments += count;
    const year = out.annual[row.year] ?? (out.annual[row.year] = { rows: 0, met: 0, below: 0, minimum_slots: 0, preferred_slots: 0 });
    year.rows++;
    year.met += met ? 1 : 0;
    year.below += met ? 0 : 1;
    year.minimum_slots += minGap;
    year.preferred_slots += prefGap;
  }
  return out;
};
const before = rollup();
if (before.rows !== 1412 || before.met !== 625 || before.below !== 787 || before.minimum !== 1536 || before.preferred !== 3014 || before.assignments !== 5193) throw new Error(`H829 baseline mismatch: ${JSON.stringify(before)}`);
for (const credit of credits) topics.get(credit.member_year_id).add(credit.topic_id);
const after = rollup();
const year2014 = after.annual[2014];
if (after.rows !== 1412 || after.met !== 625 || after.below !== 787 || after.minimum !== 1515 || after.preferred !== 2993 || after.assignments !== 5214 || year2014.minimum_slots !== 136 || year2014.preferred_slots !== 283) throw new Error(`Unexpected H830 rollup: ${JSON.stringify(after)}`);

const selectionUrl = sourceUrl;
let selectionSource = sources.find(row => row.url === selectionUrl);
if (!selectionSource) {
  const next = Math.max(0, ...sources.map(row => Number((row.id ?? '').match(/^AKB15-S(\d+)$/)?.[1] ?? 0))) + 1;
  selectionSource = {
    id: `AKB15-S${next}`,
    title: '日刊スポーツ：36th「ラブラドール・レトリバー」初披露與36人選拔名單',
    url: selectionUrl,
    source_level: 'B_contemporaneous_major_newspaper_directly_opened',
    published_at: '2014-03-29 20:42 JST',
    retrieval_status: 'directly_opened_2026-11-26',
    supports: '同期報道記錄「ラブラドール・レトリバー」於3月29日國立競技場公演首次披露、5月21日發售、選出36人及渡辺麻友Center，並逐名列出選拔名單。',
    observed_via: 'Directly opened the contemporaneous Nikkan Sports article on 2026-11-26. The page timestamp is 2014-03-29 20:42; article body directly lists all 36 selection names. Used for selection roster and first-presentation context, not the official catalogue release date, player access, purchase, or individual attendance.',
    claims: [],
    content_sensitivity: 'Public group-work and selection metadata.',
    rights_status: 'Facts and concise paraphrase only; no article text, photographs, music, video, lyrics, or artwork copied.',
  };
  sources.push(selectionSource);
}
let rosterClaim = claims.find(row => row.claim_type === 'AKB48_36TH_SINGLE_SELECTION_ROSTER_AND_FIRST_PRESENTATION' && row.source_ids?.includes(selectionSource.id));
if (!rosterClaim) {
  const next = Math.max(0, ...claims.map(row => Number((row.id ?? '').match(/^AKB15-C(\d+)$/)?.[1] ?? 0))) + 1;
  rosterClaim = {
    id: `AKB15-C${next}`,
    claim: '日刊スポーツ於2014-03-29 20:42的同期報道記錄AKB48第36張單曲「ラブラドール・レトリバー」在國立競技場公演首次披露，選出36名成員，並列出名單及渡辺麻友Center。這是作品選拔名單與首次披露報道；不推斷36人逐一實際演出、玩家收看或到場。',
    source_ids: [selectionSource.id],
    event_date: '2014-03-29',
    known_since: '2014-03-29',
    valid_from: null,
    valid_to: null,
    date_precision: 'Contemporaneous report timestamped 2014-03-29 20:42 JST; title-track selection roster and first-presentation context.',
    verification_status: 'verified_contemporaneous_report_directly_opened',
    claim_type: 'AKB48_36TH_SINGLE_SELECTION_ROSTER_AND_FIRST_PRESENTATION',
    module: 'GROUP_DISCOGRAPHY_AND_OPTIONAL_FAN_DISCOVERY',
    sensitivity: 'normal',
    content_sensitivity: 'Public group work and selection metadata; no private state inferred.',
    rights_status: 'Factual metadata and concise paraphrase only; no protected assets copied.',
    scope: 'One title-track work family. The 2014 AKB48 member-year index currently contains rows for only 21 of the 36 names; the other 15 remain source-named without a current year row and are not described as absent from the group.',
  };
  claims.push(rosterClaim);
}
selectionSource.claims = [...new Set([...(selectionSource.claims ?? []), rosterClaim.id])];
event.source_ids = [...new Set([...(event.source_ids ?? []), selectionSource.id])];
event.claim_ids = [...new Set([...(event.claim_ids ?? []), rosterClaim.id])];
event.member_ids = owners.map(owner => owner.member_id);
event.member_names_ja = owners.map(owner => owner.name_ja);
event.reported_selection_member_names_ja = [...fullRoster];
event.reported_selected_count = 36;
event.center_name_ja = '渡辺麻友';
event.topic_group_id = eventId;
event.known_since = '2014-03-29';
event.date_precision = 'The official current AKB48 catalogue lists release on 2014-05-21; the contemporaneous Nikkan Sports report dated 2014-03-29 names the selection and first-presentation context. Original notice posting time for the official catalogue is unknown.';
event.title = '36th Single「ラブラドール・レトリバー」選拔／發售';
event.verification_status = 'official_release_date_plus_contemporaneous_36_member_selection_roster';
event.scope_note = 'The complete 36-name selection is retained in reported_selection_member_names_ja. member_ids/member_names_ja contain only the 21 source-named identities with an existing 2014 member-year coverage row. The other 15 names are coverage gaps, not evidence of non-membership or non-participation. One shared title-track/release family; no player notice, purchase, attendance, or per-member as-run appearance inferred.';

const output = {
  schema: 'akb-member-year-owner-topic-crosswalk-h830-v1',
  id: 'H830',
  created_at: new Date().toISOString(),
  status: 'one-contemporaneous-36th-single-selection-roster-crosswalked-to-21-existing-2014-member-years; research-only',
  data_cutoff: coverage.data_cutoff,
  source_ids: ['AKB15-S2178', selectionSource.id],
  claim_ids: ['AKB15-C2298', rosterClaim.id],
  event_id: eventId,
  topic_aliases_checked: topicAliasIds,
  group_family_count_added: 1,
  reported_full_selection_count: 36,
  owner_credits: credits.map(row => ({ ...row, selection_source_id: selectionSource.id, selection_claim_id: rosterClaim.id, source_ids: [...row.source_ids, selectionSource.id], claim_ids: [...row.claim_ids, rosterClaim.id] })),
  source_names_without_current_2014_coverage_row: unmapped.map(name => ({ name_ja: name, status: 'source_named_but_no_current_2014_member_year_row', credit_added: false })),
  adjusted_rollup: {
    rows: after.rows,
    rows_meeting_floor: after.met,
    rows_below_floor: after.below,
    known_row_meeting_rate_percent: Number((after.met / after.rows * 100).toFixed(1)),
    minimum_assignment_gap_slots: after.minimum,
    preferred_assignment_gap_slots: after.preferred,
    unique_member_year_topic_assignments: after.assignments,
    year_2014: year2014,
    exact_official_member_year_denominator: null,
    distinct_event_family_need: null,
    overall_completion_percent: null,
  },
  topic_budget_effect: {
    shared_event_families_added: 1,
    owner_links_added: credits.length,
    minimum_slots_closed: before.minimum - after.minimum,
    preferred_slots_closed: before.preferred - after.preferred,
    rows_meeting_floor_added: after.met - before.met,
    source_names_not_credited_due_to_missing_year_row: unmapped.length,
    interpretation: 'The 36th single is one shared work family, not 21 separate events. The 21 source-named owners with current 2014 rows each gain one topic; no row crosses the planning floor in this batch.',
  },
  playable_seed_unimplemented: {
    premise: 'On March 29 the 36th single is first presented during the National Stadium spring concert, relayed with TBS’s All-Star Kanshasai. A player with the broadcast, time, location, and interest can follow the first reveal; another may hear the title from a classmate, colleague, or later release coverage; a third may skip it.',
    choices: ['follow an accessible live/broadcast report if the schedule permits', 'catch the song through a later release or recap', 'skip it and keep the current budget/time for another interest'],
    historical_echo: 'The contemporaneous report identifies 渡辺麻友 as Center and says the May 21 release included voting rights for the June 7 general-election count. The exact player eligibility/access path and their purchasing decision are not inferred here.',
    conditional_factors: ['age and school/work schedule', 'shift or care responsibilities', 'broadcast/recap access by region', 'travel distance from the venue', 'available discretionary budget', 'prior interest and whether the player chooses to follow the reveal'],
    runtime_status: 'An older moment declaration exists as akb-2014-36th-release; this crosswalk does not alter or verify that route, save, replay, or actual playability.',
  },
  data_changes: { new_sources: sources.some(row => row.id === selectionSource.id) ? 1 : 0, new_claims: 1, new_group_events: 0, enriched_existing_group_event: 1, new_member_event_rows: 0, new_member_year_rows: 0, canonical_coverage_rows_modified: 0, new_playable_events: 0 },
  runtime_verified: false,
};

const changedPaths = [p.events, p.sources, p.claims, p.history, p.budget, p.sourceInventory, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const backupDir = 'output/h830/prewrite-2026-11-26';
fs.mkdirSync(path.join(root, backupDir), { recursive: true });
if (!fs.existsSync(path.join(root, backupDir, 'manifest.json'))) {
  const manifest = [];
  for (const file of changedPaths) {
    const bytes = fs.readFileSync(path.join(root, file));
    fs.writeFileSync(path.join(root, backupDir, file.replaceAll('/', '__')), bytes);
    manifest.push({ path: file, sha256: sha(bytes), size: bytes.length });
  }
  write(`${backupDir}/manifest.json`, manifest);
}

const history = read(p.history);
history.research_budget_checkpoints ??= [];
const checkpoint = {
  id: 'H830',
  scope: 'Add one source-backed 2014 36th-single selection/release topic family and crosswalk only its 21 source-named owners that already have a current 2014 member-year row; retain 15 source names with missing current rows as explicit gaps.',
  report: p.report,
  machine_inventory: p.inventory,
  generator: 'scripts/crosswalk-h830-labrador-selection-roster.mjs',
  source_ids: output.source_ids,
  claim_ids: output.claim_ids,
  shared_families_added: 1,
  owner_topic_credits: credits.length,
  source_roster_count: fullRoster.length,
  source_names_without_current_year_row: unmapped.length,
  known_rows: after.rows,
  rows_meeting_floor: after.met,
  minimum_assignment_gap_slots: after.minimum,
  preferred_assignment_gap_slots: after.preferred,
  new_playable_events: 0,
  runtime_verified: false,
};
const checkpointIndex = history.research_budget_checkpoints.findIndex(row => row.id === 'H830');
if (checkpointIndex < 0) history.research_budget_checkpoints.push(checkpoint); else history.research_budget_checkpoints[checkpointIndex] = checkpoint;
const budget = read(p.budget);
budget.latest_2014_labrador_selection_owner_crosswalk_h830 = {
  report: p.report,
  machine_inventory: p.inventory,
  source_ids: output.source_ids,
  claim_ids: output.claim_ids,
  shared_event_families: 1,
  reported_roster_names: 36,
  current_year_owner_links: credits.length,
  source_names_without_current_year_row: unmapped.length,
  minimum_slots_closed: before.minimum - after.minimum,
  preferred_slots_closed: before.preferred - after.preferred,
  runtime_verified: false,
};
budget.latest_effective_known_member_year_overlay_rebase_h830 = {
  known_member_year_rows: after.rows,
  rows_meeting_floor: after.met,
  rows_below_floor: after.below,
  minimum_assignment_gap_slots: after.minimum,
  preferred_assignment_gap_slots: after.preferred,
  known_row_meeting_rate_percent: Number((after.met / after.rows * 100).toFixed(1)),
  full_member_year_denominator: null,
  unique_event_family_need: null,
  overall_completion_percent: null,
  runtime_verified: false,
};

const prewriteFiles = changedPaths.map(file => ({ path: file, sha256: sha(fs.readFileSync(path.join(root, file))), size: fs.statSync(path.join(root, file)).size }));
write(p.inventory, output);
write(p.history, history);
write(p.budget, budget);
write(p.events, events);
write(p.sources, sources);
write(p.claims, claims);

const rosterLine = fullRoster.join('、');
const report = `# H830｜2014「ラブラドール・レトリバー」選拔名單：單一作品連結21個既有人年\n\n## 基線 → 本輪新增 → 實際核對 → 下一入口\n\nH829有效known-row基線為1,412列、625達最低量、787未達、最低差額1,536格、偏好差額3,014格；2014年度為87列、最低缺口157、偏好缺口304。今輪把已列入官方作品目錄的36th單曲作一個候選作品family，先補上同期選拔名單，再只把可對應到既有2014 member-year row的身份計入。\n\n官方AKB48現行目錄確認「ラブラドール・レトリバー」為第36張編號單曲，2014-05-21發售（AKB15-S2178／C2298）。日刊スポーツ2014-03-29 20:42同期報導補足選拔與首次披露：國立競技場春季演唱會當晚首次披露，與TBS《オールスター感謝祭》連線；選出36名，Center為渡辺麻友（AKB15-S${selectionSource.id.match(/S(\d+)/)[1]}／C${rosterClaim.id.match(/C(\d+)/)[1]}）。它證明整個作品的36人selection roster；不推定36人逐一已完成演出、每位玩家看過、購買或到場。\n\n同期報導列出的完整36人：${rosterLine}。目前成員年表中只有21人已有2014人年列，故只增加21個owner link；另15名保留為「來源已具名、當前年份列缺漏」，不當成不在籍／未參與，也不自行補身份或人年。\n\n合併後known rows仍1,412列；625達標、787未達；最低差額降至1,515、偏好降至2,993；已知列達標率維持44.3%，2014最低差額降至136、偏好283。這一個作品family分配21個owner topics，令最低與偏好缺口各少21格；本批無人因此跨過個人最低線。正式人年分母與unique-family總需求仍unknown。\n\n## 來源角色及時間線\n\n- **2014-03-29：**同期報道刊出並記錄首次披露、Center及36人名單。這是作品首次露出的可知日期。\n- **2014-05-21：**官方目錄所列發售日；保持原官方發售claim，不用新聞報道取代。\n- **2014-06-07：**報道說這張單曲附總選投票權。具體票種資格／投票窗口另以該屆官方規則為準；本批不推定玩家符合資格或曾投票。\n- 該作品的「公告／初披露／發售」視作同一歌曲作品family；不把報紙報道、舞台初披露與CD發售拆成三個 member-year topic。\n\n## 玩家遭遇草案（研究用，未接runtime）\n\n傍晚的轉播畫面和翌日的班表撞在一起。住在東京、那晚有空的角色或可看到首次披露；地方玩家要視乎轉播可得性，輪班者可能只讀到翌日新聞，學生可能在同學間先聽到Center名字，家長或照護者可以留待休息日；也有人看過封面後仍決定不買、不投票、不追這場熱鬧。\n\n可選路徑：在時間與渠道許可時跟進轉播／報道；把作品留待發售後再聽；只和朋友聊選拔；暫不花預算並略過。資源只影響玩家可行的資訊來源與時間，不改變固定選拔名單，也不把購買／投票換成成員私人好感。這是改寫種子，未證明目前舊版moment route已有以上條件分支。\n\n## 證據、去重及邊界\n\n- 官方release event akb-2014-36th-single-release-catalogue沿用官方S2178／C2298，新增一個同期S${selectionSource.id}／C${rosterClaim.id} roster claim；沒有複製文章全文、圖片、MV或歌詞。\n- 同期新聞名單36/36按字面校對；21/36可與現存2014 member-year rows精確配對；15/36沒有現行2014 row。\n- 對照topic IDs akb-2014-36th-release與 akb-2014-36th-single-release-catalogue；21筆credit均無相同作品family重複。歷屆37th總選結果與本作選拔／發售是不同事件。\n- 原source-of-truth coverage及runtime未改；只有 H830研究sidecar與事件metadata增加owner roster，沒有新member-event row或member-year row。既有akb-2014-36th-release moment declaration未重驗路徑／存檔／replay，故runtime verified仍false。\n- Node syntax check及crosswalk generator內部ID、roster、source、alias、owner和rollup assertions通過；沒有跑R15 validator、build、tests、browser、gameplay、save/load或replay。\n\n## 產物\n\n- ${p.inventory}、${p.report}、${p.qa}\n- 重現：node scripts/crosswalk-h830-labrador-selection-roster.mjs\n- 寫前／寫後SHA-256 manifest：output/h830/prewrite-2026-11-26/manifest.json、output/h830/postwrite-2026-11-26/manifest.json\n`;
const qa = `# H830 QA｜36th single owner roster crosswalk\n\n- [x] Official catalogue S2178/C2298 remains the source for 2014-05-21 release date; direct-opened contemporaneous Nikkan Sports source/claim records the 2014-03-29 first presentation, 36-name selection roster and 渡辺麻友 Center.\n- [x] Full source roster has 36 unique names; 21 map exactly by canonical ID/name to existing 2014 member-year rows; 15 remain explicit no-current-row gaps.\n- [x] One title-track/release family mapped once per evidenced current owner; runtime moment alias and existing topic IDs checked for duplicates.\n- [x] Exact effective baseline H829 1,412 / 625 / 787 / 1,536 / 3,014 / 5,193 reproduced; after H830: 1,412 / 625 / 787 / 1,515 / 2,993 / 5,214; 2014 minimum 136 / preferred 283.\n- [x] Source, claim, and existing official event metadata updated with prewrite preservation and postwrite manifest.\n- [x] Research report, QA, history/content budget checkpoint, README, PROGRESS, TASKS, SOURCE_INVENTORY and handoffs updated.\n- [x] node --check scripts/crosswalk-h830-labrador-selection-roster.mjs and generator source/identity/topic/rollup assertions passed.\n- [ ] R15 validator, build, tests, browser, game, save/replay and actual runtime path not run; this research does not claim playability.\n\n**判定：**新增1個可追的group work family及21個已知人年歸屬；缺少2014 row的15個來源姓名保持明示，不假報完整36人年分母。\n`;
const status = `# H830｜2014「ラブラドール・レトリバー」36人選拔：21個既有人年owner links\n\n**基線 → 本輪新增 → 實際驗證 → 下一入口：**H829有效known rows 1,412／625達標／787未達／最低缺口1,536／偏好3,014 → 新增一個36th single selection/release family，source roster 36人，其中21人對接現存2014 member-year、15人標為缺當前年列 → 來源角色分開：AKB官方目錄支持5/21發售；同期日刊スポーツ支持3/29初披露及36人名單；owner ID/name 21/21、topic alias無重複；調整後最低1,515、偏好2,993、2014最低136／偏好283 → generator內部斷言及Node語法檢查通過；source/claim/event/member-event ledgers 2,240/2,362/1,675/6,459（本輪+1/+1/+0/+0），既有event補充名單；canonical coverage、runtime及member-event表未改 → 遊戲舊moment route未驗，無實玩；正式全員人年分母與unique family需求unknown → 下一入口先補查2014 35th「前しか向かねえ」同期選拔來源，並分開檢查剩餘名單缺列的身份年表，不把missing row當作無工作。\n\n- **產物：**[H830研究稿](docs/research/member-year-owner-topic-crosswalk-h830.md)、[機器索引](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h830.json)、[QA](docs/qa/h830-report.md)。\n- **界線：**一個歌曲作品family只計一題；36名來源名單不等於36筆可核member-year。沒有推定玩家看／買／投票／出席、也沒有捏造成員私人互動。\n- **凍結及驗收：**未動runtime、存檔、replay或0.11；未跑研究validator/build/test/browser/game/save/replay。研究索引不是實玩結果。\n`;

const upsertBlock = (file, marker, body) => {
  const current = fs.readFileSync(path.join(root, file), 'utf8');
  const start = `<!-- ${marker}-BEGIN -->`;
  const end = `<!-- ${marker}-END -->`;
  const block = `${start}\n${body.trim()}\n${end}\n\n`;
  const a = current.indexOf(start), b = current.indexOf(end);
  if (a >= 0 && b >= a) writeText(file, current.slice(0, a) + block + current.slice(b + end.length).replace(/^\r?\n+/, ''));
  else writeText(file, block + current);
};
const taskBlock = `# H830｜2014年第36張單曲source-backed owner crosswalk\n\n- [x] 新增日刊スポーツ同期來源／claim，官方目錄日期claim保留為發售日來源。\n- [x] 36名選拔名單核對；只把21名有現存2014人年列者對接一項共享作品topic。\n- [x] 將其餘15名標作缺current year row；不推論缺席、非成員或無作品。\n- [x] topic family/舊moment alias重複檢查；有效gap降至1,515／2,993。\n- [x] 更新QA、history/content-budget矩陣、progress、README、來源清單與交接；無runtime／存檔變更。\n- [ ] 下一入口：查2014 35th single可直接追溯的selection roster；另不斷開missing year rows與身份年表研究。`;
const handoff = `## H830 handoff｜2014 36th single「ラブラドール・レトリバー」\n\n- Official catalogue AKB15-S2178/C2298 supports the 2014-05-21 release. New contemporaneous Nikkan Sports AKB15-S${selectionSource.id.match(/S(\d+)/)[1]}/C${rosterClaim.id.match(/C(\d+)/)[1]} directly opened; timestamp 2014-03-29 20:42; names all 36 selected members, 渡辺麻友 center, and the first-presentation context at the National Stadium concert. It does not establish each named person's individual as-run attendance or player exposure.\n- One release/selection family; 21 source-named owners match existing current 2014 member-year rows. Other 15 full-roster names remain explicit source-named gaps without 2014 coverage rows; do not call them absent from the group.\n- Effective known-row baseline H829 1,412 / 625 met / 787 below / min 1,536 / preferred 3,014 / assignments 5,193. After H830: 1,412 / 625 / 787 / min 1,515 / preferred 2,993 / assignments 5,214; 2014 min 136 / preferred 283. One family, 21 owner links; no row crossed the floor.\n- Existing moment declaration akb-2014-36th-release remains untouched and unverified. No runtime, save, replay or v0.11 change. New source/claim, event metadata enrichment, one research sidecar/report/checkpoint only.\n- Repro: node scripts/crosswalk-h830-labrador-selection-roster.mjs; generator asserts 36 unique names, 21 exact owner matches, 15 missing rows, no duplicate family, exact H829 baseline and rollup. Node syntax check passed. No R15 validator/build/tests/browser/game/save/replay.\n- Next: directly source-check the 2014 35th single selection roster as a separate work family, then continue 2014 member-year row reconciliation without assuming absent rows mean no work.\n`;
upsertBlock('README.md', 'H830-STATUS', status);
upsertBlock('PROGRESS.md', 'H830-STATUS', status);
upsertBlock('TASKS.md', 'H830-TASKS', taskBlock);
upsertBlock('CODEX_HANDOFF.md', 'H830-HANDOFF', handoff);
upsertBlock('DEBUG_HANDOFF.md', 'H830-HANDOFF', `## H830 debug｜2014 Labrador roster crosswalk\n\n- Repro: ` + 'node scripts/crosswalk-h830-labrador-selection-roster.mjs' + `; static checks full roster 36/36, existing 2014 owner mappings 21/21, missing current rows 15/36, event alias no duplicate, H829 baseline 1,412/625/787/1,536/3,014/5,193, post overlay 1,412/625/787/1,515/2,993/5,214.\n- Owner links are one shared release/selection topic. No one crossed floor; minimum and preferred gaps each close 21 assignment slots. 2014 minimum/preferred now 136/283.\n- Evidence: official release catalogue S2178/C2298; contemporaneous Nikkan S${selectionSource.id.match(/S(\d+)/)[1]}/C${rosterClaim.id.match(/C(\d+)/)[1]} read direct on 2026-11-26. The 36-name source roster and 21 current-year mapping are distinct counts.\n- Existing runtime moment is not changed or playtested. Research only, no build/tests/browser/game/save/replay/R15 validator.\n`);
upsertBlock(p.sourceInventory, 'H830-SOURCE-USE', `## H830｜2014「ラブラドール・レトリバー」selection/release owner crosswalk\n\n- AKB15-S2178/C2298: official current AKB48 single catalogue, supports only title/number and 2014-05-21 release date.\n- AKB15-S${selectionSource.id.match(/S(\d+)/)[1]}/C${rosterClaim.id.match(/C(\d+)/)[1]}: [日刊スポーツ同期報道](<${sourceUrl}>), 2014-03-29 20:42; direct open 2026-11-26. Supports first-presentation context, 36-name selection list and 渡辺麻友 Center.\n- One shared work family; 21 source-named owners mapped to current 2014 member-year rows, 15 listed names lack current rows. No attendance, player exposure, purchase or vote inferred; no article/media assets copied. See [H830 report](docs/research/member-year-owner-topic-crosswalk-h830.md).\n`);

writeText(p.report, report);
writeText(p.qa, qa);
write(p.inventory, output);
const postFiles = [...changedPaths, p.inventory, p.report, p.qa, 'scripts/crosswalk-h830-labrador-selection-roster.mjs'];
const postManifest = postFiles.map(file => ({ path: file, sha256: sha(fs.readFileSync(path.join(root, file))), size: fs.statSync(path.join(root, file)).size }));
write('output/h830/postwrite-2026-11-26/manifest.json', postManifest);
console.log(JSON.stringify({ id: 'H830', source: selectionSource.id, claim: rosterClaim.id, before: { rows: before.rows, met: before.met, below: before.below, minimum: before.minimum, preferred: before.preferred, assignments: before.assignments }, after: { rows: after.rows, met: after.met, below: after.below, minimum: after.minimum, preferred: after.preferred, assignments: after.assignments }, year2014, roster: fullRoster.length, mappedOwners: credits.length, missingYearRows: unmapped.length, familyCount: 1, minSlotsClosed: before.minimum - after.minimum, preferredSlotsClosed: before.preferred - after.preferred, runtimeVerified: false, prewriteFiles: prewriteFiles.length, postwriteFiles: postFiles.length }, null, 2));
