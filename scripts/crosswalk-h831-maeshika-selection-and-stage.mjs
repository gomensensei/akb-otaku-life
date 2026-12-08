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
  h830: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h830.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  priorities: 'data/research/2026-10-25-akb-milestones/member-priority-tiers.json',
  inventory: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h831.json',
  report: 'docs/research/member-year-owner-topic-crosswalk-h831.md',
  qa: 'docs/qa/h831-report.md',
  history: 'config/qa/history-interaction-matrix.json',
  budget: 'config/qa/content-budget-matrix.json',
  sourceInventory: 'SOURCE_INVENTORY.md',
};
const eventId = 'akb-2014-35th-single-release-catalogue';
const sourceNikkansportsUrl = 'https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20140124-1248468.html';
const sourceOriconUrl = 'https://www.oricon.co.jp/news/2033363/full/';
const topicAliases = [eventId, 'akb-2014-35th-release'];
const fullRoster = [
  '大島優子', '高橋みなみ', '横山由依', '渡辺麻友', '川栄李奈', '松井珠理奈', '柏木由紀', '小嶋陽菜',
  '島崎遥香', '渡辺美優紀', '峯岸みなみ', '山本彩', '松井玲奈', '指原莉乃', '須田亜香里', '小嶋真子',
];
if (fullRoster.length !== 16 || new Set(fullRoster).size !== 16) throw new Error('The contemporaneous 16-name selection roster must remain unique and complete.');

const coverage = read(p.coverage);
const h784 = read(p.h784);
const h826 = read(p.h826);
const h828 = read(p.h828);
const h829 = read(p.h829);
const h830 = read(p.h830);
const priority = read(p.priorities);
const events = read(p.events);
const sources = read(p.sources);
const claims = read(p.claims);
const event = events.find(row => row.id === eventId);
if (!event || event.event_date !== '2014-02-26' || event.kind !== 'official_catalogued_numbered_single_release' || !event.source_ids.includes('AKB15-S2178') || !event.claim_ids.includes('AKB15-C2297')) throw new Error('Expected official 35th-single catalogue event changed.');
if (event.topic_group_id && event.topic_group_id !== eventId) throw new Error(`Unexpected 35th-single topic family: ${event.topic_group_id}`);

const memberYears = coverage.member_years;
const currentRowsByName = new Map(memberYears.filter(row => row.year === 2014).map(row => [row.name_ja, row]));
const owners = fullRoster.flatMap(name => {
  const row = currentRowsByName.get(name);
  return row ? [{ member_year_id: row.id, member_id: row.id.slice(0, row.id.lastIndexOf('@')), name_ja: name, year: 2014, row }] : [];
});
const unmapped = fullRoster.filter(name => !currentRowsByName.has(name));
if (owners.length !== 11 || unmapped.length !== 5) throw new Error(`Expected 11 current known rows and 5 roster names without a 2014 coverage row; got ${owners.length}/${unmapped.length}.`);

const h784ById = new Map(h784.complete_rows.map(row => [row.member_year_id, row]));
const topics = new Map(memberYears.map(row => [row.id, new Set([
  ...(h784ById.get(row.id)?.counted_topic_group_ids ?? []),
  ...(row.counted_topic_ids ?? []),
])]));
for (const credit of h826.credits) topics.get(`${credit.member_id}@${credit.year}`)?.add(credit.topic_id);
for (const credit of h828.owner_credits) topics.get(credit.member_year_id)?.add(credit.topic_id);
for (const credit of h829.owner_credits) topics.get(credit.member_year_id)?.add(credit.topic_id);
for (const credit of h830.owner_credits) topics.get(credit.member_year_id)?.add(credit.topic_id);
for (const owner of owners) {
  const existing = topics.get(owner.member_year_id);
  if (!existing || topicAliases.some(id => existing.has(id)) || [...existing].some(id => /maeshika|35th.*single.*release/i.test(id))) throw new Error(`Duplicate 35th single family or missing owner row: ${owner.member_year_id}`);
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
    source_reveal_date: '2014-01-24',
    release_date: '2014-02-26',
    source_ids: ['AKB15-S2178'],
    claim_ids: ['AKB15-C2297'],
    topics_before: beforeCount,
    minimum_before: Math.max(0, t.floor - beforeCount),
    preferred_before: Math.max(0, t.preferred - beforeCount),
    evidence_scope: 'The contemporaneous reports name this person among the 16 selected members who first performed the 35th single at Request Hour. Credit is for the single/performance family; it does not create individual fan access, travel, ticket purchase, private communication, or a separate topic for multiple reports of the same scene.',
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
if (before.rows !== 1412 || before.met !== 625 || before.below !== 787 || before.minimum !== 1515 || before.preferred !== 2993 || before.assignments !== 5214) throw new Error(`H830 baseline mismatch: ${JSON.stringify(before)}`);
for (const credit of credits) topics.get(credit.member_year_id).add(credit.topic_id);
const after = rollup();
const year2014 = after.annual[2014];
if (after.rows !== 1412 || after.met !== 632 || after.below !== 780 || after.minimum !== 1504 || after.preferred !== 2982 || after.assignments !== 5225 || year2014.minimum_slots !== 125 || year2014.preferred_slots !== 272) throw new Error(`Unexpected H831 rollup: ${JSON.stringify(after)}`);

const addSource = ({ url, findTitle, title, published, level, supports, observed }) => {
  let source = sources.find(row => row.url === url);
  if (!source) {
    const next = Math.max(0, ...sources.map(row => Number((row.id ?? '').match(/^AKB15-S(\d+)$/)?.[1] ?? 0))) + 1;
    source = { id: `AKB15-S${next}`, title, url, source_level: level, published_at: published, retrieval_status: 'directly_opened_2026-11-26', supports, observed_via: observed, claims: [], content_sensitivity: 'Public group work and performance reporting.', rights_status: 'Facts and concise paraphrase only; no article text, photographs, music, video, lyrics, or artwork copied.' };
    sources.push(source);
  }
  return source;
};
const nikkan = addSource({
  url: sourceNikkansportsUrl,
  title: '日刊スポーツ：大島優子新曲センター「最高に暴れます」',
  published: '2014-01-24 20:59 JST',
  level: 'B_contemporaneous_major_newspaper_directly_opened',
  supports: '2014-01-24 Request Hour announcement and first 35th-single performance; the 16-person selection list; 大島優子’s final selection-single statement, first producer-appointed solo center, the microphone mishap, and first-selection context for 小嶋真子.',
  observed: 'Directly opened the contemporaneous Nikkan Sports article on 2026-11-26. Article timestamp 2014-01-24 20:59; directly supports event, full selected roster, attributed public statement and the stage mishap. No player exposure or individual travel is inferred.',
});
const oricon = addSource({
  url: sourceOriconUrl,
  title: 'ORICON NEWS：大島優子、AKB卒業曲で大暴れ「マイク飛ばしちゃった…」',
  published: '2014-01-25 04:00 JST',
  level: 'B_contemporaneous_major_music_media_directly_opened',
  supports: 'A next-day account of the Request Hour 35th-single announcement and first performance, the 16 names being introduced in sequence, the microphone flying into the audience, 大島優子 borrowing 渡辺麻友’s microphone and checking the audience, and the reported reception.',
  observed: 'Directly opened ORICON News on 2026-11-26. The article reports the stage incident and sequence, serving as independent contemporaneous corroboration; wording and audience count remain attributed to this outlet.',
});

const addClaim = (source, type, text, date, knownSince, precision, scope) => {
  let claim = claims.find(row => row.claim_type === type && row.source_ids?.includes(source.id));
  if (!claim) {
    const next = Math.max(0, ...claims.map(row => Number((row.id ?? '').match(/^AKB15-C(\d+)$/)?.[1] ?? 0))) + 1;
    claim = { id: `AKB15-C${next}`, claim: text, source_ids: [source.id], event_date: date, known_since: knownSince, valid_from: null, valid_to: null, date_precision: precision, verification_status: 'verified_contemporaneous_report_directly_opened', claim_type: type, module: 'GROUP_DISCOGRAPHY_AND_OPTIONAL_FAN_DISCOVERY', sensitivity: 'normal', content_sensitivity: 'Public selection and performance reporting; no private state inferred.', rights_status: 'Factual metadata and concise paraphrase only; no protected assets copied.', scope };
    claims.push(claim);
  }
  source.claims = [...new Set([...(source.claims ?? []), claim.id])];
  return claim;
};
const selectionClaim = addClaim(nikkan, 'AKB48_35TH_SINGLE_SELECTION_AND_FIRST_PERFORMANCE', '日刊スポーツ2014-01-24 20:59報道記錄AKB48第35張單曲「前しか向かねえ」於當日Request Hour第2日公布，16名選拔成員首次演唱；大島優子稱這是她最後一次以單曲選拔成員身份演唱，並記錄由秋元康首次指定她為本作單獨Center。名單詳列於事件資料。', '2014-01-24', '2014-01-24', 'Contemporaneous article timestamp 2014-01-24 20:59 JST; event date is the announcement and first performance.', 'The full 16-person roster and first group performance are reported. This does not imply that any player obtained a ticket, attended, watched or voted.');
const sceneClaim = addClaim(oricon, 'AKB48_35TH_SINGLE_STAGE_MICROPHONE_SCENE', 'ORICON翌日報導將同一首曲初披露演出的片段描述為：大島優子揮動咪架時咪頭飛出，她借用渡辺麻友的咪完成演出，並關心觀眾有否受傷。這是媒體對同一舞台事件的記述，不另計新作品或第二個人年題材。', '2014-01-24', '2014-01-25', 'The report was published 2014-01-25 04:00 JST and describes the 2014-01-24 performance.', 'Contemporaneous media description of a brief stage mishap and recovery; do not turn it into a harmful spectacle, infer private relationships, or create a player attendance claim.');

const orderedRosterOwners = owners.map(owner => ({ ...owner, source_ids: ['AKB15-S2178', nikkan.id, oricon.id], claim_ids: ['AKB15-C2297', selectionClaim.id, sceneClaim.id] }));
for (const owner of orderedRosterOwners) {
  const credit = credits.find(row => row.member_year_id === owner.member_year_id);
  credit.source_ids = owner.source_ids;
  credit.claim_ids = owner.claim_ids;
  credit.selection_source_ids = [nikkan.id, oricon.id];
  credit.selection_claim_ids = [selectionClaim.id, sceneClaim.id];
}
event.source_ids = [...new Set([...(event.source_ids ?? []), nikkan.id, oricon.id])];
event.claim_ids = [...new Set([...(event.claim_ids ?? []), selectionClaim.id, sceneClaim.id])];
event.member_ids = owners.map(owner => owner.member_id);
event.member_names_ja = owners.map(owner => owner.name_ja);
event.reported_selection_member_names_ja = [...fullRoster];
event.reported_selected_count = 16;
event.center_name_ja = '大島優子';
event.topic_group_id = eventId;
event.known_since = '2014-01-24';
event.date_precision = 'Official current AKB48 catalogue lists release on 2014-02-26; contemporaneous Nikkan Sports reports the Jan 24 announcement and first performance, with ORICON corroboration published Jan 25.';
event.title = '35th Single「前しか向かねえ」發表／初披露／發售';
event.verification_status = 'official_release_date_plus_two_contemporaneous_reports_of_16_member_first_performance';
event.scope_note = 'The source-listed 16 selected performers are preserved in reported_selection_member_names_ja. member_ids/member_names_ja contain only the 11 identities with existing 2014 member-year rows. The other five remain source-named with no current 2014 year row; this is a coverage gap, not absence. One selection/performance/release work family includes Oshima’s attributed stage mishap; no player access or attendance inferred.';

const output = {
  schema: 'akb-member-year-owner-topic-crosswalk-h831-v1',
  id: 'H831',
  created_at: new Date().toISOString(),
  status: 'one-35th-single-announcement-first-performance-and-release-family-crosswalked-to-11-existing-2014-member-years; research-only',
  data_cutoff: coverage.data_cutoff,
  source_ids: ['AKB15-S2178', nikkan.id, oricon.id],
  claim_ids: ['AKB15-C2297', selectionClaim.id, sceneClaim.id],
  event_id: eventId,
  topic_aliases_checked: topicAliases,
  group_family_count_added: 1,
  reported_full_selection_count: 16,
  owner_credits: credits,
  source_names_without_current_2014_coverage_row: unmapped.map(name => ({ name_ja: name, status: 'source_named_but_no_current_2014_member_year_row', credit_added: false })),
  highlighted_member_notes: [
    { member_name_ja: '大島優子', sourced_detail: 'Her publicly described final 35th-single selection appearance and the reported microphone mishap during the first performance; one family only.', source_ids: [nikkan.id, oricon.id] },
    { member_name_ja: '小嶋真子', sourced_detail: 'The contemporaneous article identifies this as her first AKB48 single selection.', source_ids: [nikkan.id] },
    { member_name_ja: '須田亜香里', sourced_detail: 'The contemporaneous article distinguishes her prior election-song selection from her first selection outside an election-decided lineup; she has no current 2014 member-year row here.', source_ids: [nikkan.id] },
  ],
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
    interpretation: 'One 35th-single work family generates 11 evidenced 2014 owner links; seven known rows cross their planning floor (six general and 高橋みなみ at the historical project Kami8 target), without treating the reported stage mishap as a second event.',
  },
  playable_seed_unimplemented: {
    premise: 'On Jan 24 a player encounters news that 大島優子 will center her reported final selection single. The encore’s first performance includes a documented mic mishap. A person with a ticket and time may have been at Request Hour; others may learn through a next-day report, hear the song at release, or skip the story.',
    choices: ['follow the live event only if ticket, travel and schedule were already feasible', 'read the report later and decide whether Oshima’s final selection song or 小嶋真子’s first selection catches attention', 'keep the report unread and spend time/budget elsewhere'],
    historical_echo: 'The first performance was on 2014-01-24; the official discography lists release on 2014-02-26. Oshima was named sole center; the 16 names are fixed. The microphone scene is one sourced stage moment within this same family.',
    conditional_factors: ['concert access and travel distance', 'work/shift and family schedule', 'time to read media later', 'player’s existing interest in Oshima, a senior, a newcomer or the song', 'discretionary budget if they choose to buy'],
    outcomes: ['documented attention can create a later callback', 'a missed reveal can still be found through a later release or retrospect', 'no purchase, vote, fan identity or member affection is guaranteed'],
    runtime_status: 'An older moment declaration exists as akb-2014-35th-release; this crosswalk does not alter or verify its route, save, replay, or actual playability.',
  },
  data_changes: { new_sources: 2, new_claims: 2, new_group_events: 0, enriched_existing_group_event: 1, new_member_event_rows: 0, new_member_year_rows: 0, canonical_coverage_rows_modified: 0, new_playable_events: 0 },
  runtime_verified: false,
};

const changedPaths = [p.events, p.sources, p.claims, p.history, p.budget, p.sourceInventory, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const backupDir = 'output/h831/prewrite-2026-11-26';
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
const checkpoint = { id: 'H831', scope: 'Crosswalk the 2014 35th single’s Jan 24 selection announcement and first performance, Feb 26 release and one reported Oshima stage mishap as one family; map only 11 source-named owners with existing current 2014 member-year rows.', report: p.report, machine_inventory: p.inventory, generator: 'scripts/crosswalk-h831-maeshika-selection-and-stage.mjs', source_ids: output.source_ids, claim_ids: output.claim_ids, shared_families_added: 1, owner_topic_credits: credits.length, source_roster_count: fullRoster.length, source_names_without_current_year_row: unmapped.length, known_rows: after.rows, rows_meeting_floor: after.met, minimum_assignment_gap_slots: after.minimum, preferred_assignment_gap_slots: after.preferred, new_playable_events: 0, runtime_verified: false };
const checkpointIndex = history.research_budget_checkpoints.findIndex(row => row.id === 'H831');
if (checkpointIndex < 0) history.research_budget_checkpoints.push(checkpoint); else history.research_budget_checkpoints[checkpointIndex] = checkpoint;
const budget = read(p.budget);
budget.latest_2014_maeshika_selection_and_stage_owner_crosswalk_h831 = { report: p.report, machine_inventory: p.inventory, source_ids: output.source_ids, claim_ids: output.claim_ids, shared_event_families: 1, reported_roster_names: 16, current_year_owner_links: credits.length, source_names_without_current_year_row: unmapped.length, minimum_slots_closed: before.minimum - after.minimum, preferred_slots_closed: before.preferred - after.preferred, rows_meeting_floor_added: after.met - before.met, runtime_verified: false };
budget.latest_effective_known_member_year_overlay_rebase_h831 = { known_member_year_rows: after.rows, rows_meeting_floor: after.met, rows_below_floor: after.below, minimum_assignment_gap_slots: after.minimum, preferred_assignment_gap_slots: after.preferred, known_row_meeting_rate_percent: Number((after.met / after.rows * 100).toFixed(1)), full_member_year_denominator: null, unique_event_family_need: null, overall_completion_percent: null, runtime_verified: false };

const report = `# H831｜2014「前しか向かねえ」：畢業前最後選拔、初演麥克風意外與16人名單\n\n## 基線 → 本輪新增 → 實際核對 → 下一入口\n\nH830 effective known-row基線為1,412列、625達最低量、787未達、最低差額1,515、偏好差額2,993；2014年度87列、5列達標，最低缺口136、偏好283。今輪選入已存在於官方唱片目錄的35th作品，用兩篇同期報道確認1月24日初披露、舞台演出與成員名單，再把作品family連到既有2014人年。\n\nAKB48官方目錄確認第35張單曲「前しか向かねえ」於2014-02-26發售（AKB15-S2178/C2297）。日刊スポーツ於2014-01-24 20:59報道Request Hour第2日宣布Center和單曲，並記錄選拔16人於安可首次演唱；大島優子說這是她最後一次以單曲選拔成員身分演唱，並由秋元康首次指定她擔任本作單獨Center（AKB15-S${nikkan.id.match(/S(\d+)/)[1]}/C${selectionClaim.id.match(/C(\d+)/)[1]}）。ORICON翌晨報道補充名單逐人揭曉，以及麥克風飛出後她借用渡辺麻友的咪完成演出、並關心觀眾的場景（AKB15-S${oricon.id.match(/S(\d+)/)[1]}/C${sceneClaim.id.match(/C(\d+)/)[1]}）。這些全部視為同一晚、同一單曲family；舞台意外不另加一題。\n\n報道列出的完整16人為：${fullRoster.join('、')}。當前2014 member-year索引有11人可按姓名與canonical ID精確配對，另5名沒有當前年列，保留作來源姓名缺口，不推定其不在籍／無演出。\n\n合併後known rows仍1,412；達最低題材量升至632、未達降至780；最低差額降至1,504、偏好降至2,982；已知列達標率44.8%，只計1,412已知列。2014年達標列從5升至12／87，最低差額125、偏好272。此一個作品family產生11個owner links，11個最低及偏好格，7個人年跨過規劃線：六名general tier及高橋みなみ跨過專案神8的8題目標。神8只是項目研究分層，並非官方歷史分類。\n\n## 這裏值得寫進互動的，不只「畢業單曲」\n\n1月24日晚上，Request Hour安可揭曉一首寫着「前しか向かねえ」的作品。玩家如果有票、有交通方案、當晚抽得開時間，才有可能置身東京ドームシティホール；否則可能是輪班後讀到晚間快訊、翌日看報道、只在2月26日發售時聽見，或者根本略過。報道中的固定史實不因玩家是否在場而改變。\n\n大島優子不是從總選結果再獲center，而是被製作人指定為這首單曲的單獨Center；同一篇報道又稱這是她最後一次作為單曲選拔成員演唱。另一個容易記住的瞬間是咪架轉動時咪頭飛出，她接過渡辺麻友的咪繼續唱。這是短促舞台意外，不寫成危險表演或成員對玩家的私人互動。\n\n新入坑者可以先認得「大島優子最後一首選拔曲」；熟悉歷屆選拔的玩家可能留意她今次不是靠總選順位得到Center；喜歡養成線的玩家可把視線轉到小嶋真子首次進入單曲選拔；看重制度的玩家也能注意須田亜香里此前只在總選歌曲中入選，本次是非總選單曲的選拔。這些都出自同期報道，不為角色指定必然推し或反應。\n\n可選：有票／已在場者保留這夜的回憶；錯過者讀翌日媒體或在發售後補聽；只記住大島最後選拔與新Center安排；專注小嶋真子首次入選；或不追消息、不買、不投票。工作、交通、家庭責任、媒體可得性及可支配預算只改變接觸路徑，不能改寫歷史，也不保證任何成員好感。尚屬劇情設計種子，未接入runtime。\n\n## 證據與去重\n\n- 官方AKB目錄S2178/C2297只支援歌曲序號與2014-02-26發售日。日刊スポーツS${nikkan.id.match(/S(\d+)/)[1]}/C${selectionClaim.id.match(/C(\d+)/)[1]}支援1月24日公告、首演、16人名單、Center選定與具名成員公開說明。ORICON S${oricon.id.match(/S(\d+)/)[1]}/C${sceneClaim.id.match(/C(\d+)/)[1]}補充同一場舞台情節；不是新的作品／活動family。\n- 16人名單逐項校對；11個來源姓名精確連到現有2014 member-year；5個來源姓名無現行2014人年列。\n- 對照topic IDs akb-2014-35th-release及akb-2014-35th-single-release-catalogue，均未在11列重複。Jan24宣布／初演、翌晨新聞、Feb26發售與麥克風瞬間合併為一個35th作品family。\n- 只改中央既有event metadata以存全名單與owner IDs；不改canonical member-year coverage、不新增member-event/year列、不改runtime或舊存檔。\n- Node syntax check及generator內部來源、名單、身份、topic與rollup斷言通過。未跑R15 validator、build、tests、browser、gameplay、save/load或replay；runtime verified remains false。\n\n## 產物\n\n- ${p.inventory}、${p.report}、${p.qa}\n- 重現：node scripts/crosswalk-h831-maeshika-selection-and-stage.mjs\n- 寫前／寫後封存：output/h831/prewrite-2026-11-26/manifest.json、output/h831/postwrite-2026-11-26/manifest.json\n`;
const qa = `# H831 QA｜「前しか向かねえ」selection, first performance and release\n\n- [x] Official catalogue S2178/C2297 confirms 2014-02-26 release only.\n- [x] Direct-opened Nikkansports and ORICON contemporaneous reports support Jan 24 first performance, exact 16 names, Oshima as sole center, final selection-single context, and the reported microphone moment.\n- [x] Same-night event/next-day coverage/release/mic anecdote deduplicated as one title-track family.\n- [x] Full roster 16/16; 11 match current canonical 2014 member-years; 5 names remain explicit no-current-row gaps.\n- [x] H830 baseline 1,412 / 625 / 787 / 1,515 / 2,993 / 5,214 reproduced; after H831 1,412 / 632 / 780 / 1,504 / 2,982 / 5,225; 2014 minimum/preferred 125/272.\n- [x] Eleven links, one family; 7 rows cross their planning floor; no individual or shared story counted twice.\n- [x] Source/claim/event links, backups, matrix checkpoint, source inventory, report, QA and handoffs updated.\n- [x] Node syntax check and generator identity/source/topic/rollup assertions passed.\n- [ ] R15 validator, build, tests, browser, runtime play, save/load and replay not run; no playability claim.\n\n**判定：**一項有成員成長、畢業回望及可玩時機張力的作品事件，依證據對接11個當前年份；其餘5名只保持缺口。\n`;
const status = `# H831｜2014「前しか向かねえ」：大島優子最後選拔曲、16人首演與麥克風意外\n\n**基線 → 本輪新增 → 實際驗證 → 下一入口：**H830已知列1,412／625達標／787未達／最低1,515／偏好2,993，2014年最低136 → 加入1個35th單曲announcement/first-performance/release family；兩篇同期報道完整列出16名選拔成員，11人對應2014 member-year，另5人明示缺列；把大島優子最後選拔曲、製作人指定Center及麥克風瞬間寫成同一故事family → 調整後632達標／780未達／最低1,504／偏好2,982／assignments 5,225；2014最低125／偏好272；7列跨過規劃線 → generator斷言與Node語法檢查通過；source/claim/event/member-event ledger總量2,242/2,364/1,675/6,459，本輪+2/+2/+0/+0，既有event enriched；coverage/runtime未改 → 仍是研究／故事種子，無實玩；人年完整分母及unique family總需求unknown → 下一入口依用戶必納優先順序查2014第37張「心のプラカード」官方總選選拔結果與已有topic去重，再看缺年列身份研究。\n\n- **產物：**[H831研究稿](docs/research/member-year-owner-topic-crosswalk-h831.md)、[機器索引](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h831.json)、[QA](docs/qa/h831-report.md)。\n- **內容界線：**微克風飛脫取自媒體對公開舞台的報導；只作短暫意外與繼續演出的回憶，不渲染成受傷或私人互動。投票、購買、入場、收看皆由角色選擇及條件決定。\n- **相容及驗收：**沒有改runtime、存檔、replay或凍結0.11。資料驗證不等於實玩。\n`;
const upsertBlock = (file, marker, body) => {
  const current = fs.readFileSync(path.join(root, file), 'utf8');
  const start = `<!-- ${marker}-BEGIN -->`, end = `<!-- ${marker}-END -->`;
  const block = `${start}\n${body.trim()}\n${end}\n\n`;
  const a = current.indexOf(start), b = current.indexOf(end);
  if (a >= 0 && b >= a) writeText(file, current.slice(0, a) + block + current.slice(b + end.length).replace(/^\r?\n+/, ''));
  else writeText(file, block + current);
};
const tasks = `# H831｜2014年第35張單曲「前しか向かねえ」成員故事\n\n- [x] 讀取兩篇同期報道；官方目錄只用來確認發售日期。\n- [x] 一個單曲family合併公布、初演、隔日報道、發售與同台咪架意外。\n- [x] 16名來源名單中11名對接現有人年；5名無年份列留明確缺口。\n- [x] 更新source/claim/event metadata、owner crosswalk、content/history checkpoint、QA和交接。\n- [ ] 下一步研究2014「心のプラカード」官方總選選拔結果與已有coverage去重。`;
const handoff = `## H831 handoff｜2014 35th「前しか向かねえ」\n\n- Reused official catalogue AKB15-S2178/C2297 for 2014-02-26 release date. New direct-opened sources: Nikkan Sports AKB15-S${nikkan.id.match(/S(\d+)/)[1]} and ORICON AKB15-S${oricon.id.match(/S(\d+)/)[1]}; claims C${selectionClaim.id.match(/C(\d+)/)[1]} and C${sceneClaim.id.match(/C(\d+)/)[1]}.\n- Jan 24 Request Hour announcement and first 16-member performance; Oshima’s publicly attributed final selection-single statement, producer-selected solo center and the reported microphone mishap are all within one work/event family. Do not turn the mic mishap into a second count or hazardous spectacle.\n- 16 exact names; 11 match current known 2014 member-year rows. Five source-named members lack current year rows; leave as data gaps, not non-membership.\n- H830 effective baseline 1,412 / 625 met / 787 below / min 1,515 / preferred 2,993 / assignments 5,214. H831 after: 1,412 / 632 / 780 / min 1,504 / preferred 2,982 / assignments 5,225; 2014 min/preferred 125/272. Seven rows cross floor. Full denominator and family demand null.\n- No canonical coverage, member-event, runtime, save, replay or v0.11 change. Research-only; no validator/build/tests/browser/game/save/replay.\n- Repro: node scripts/crosswalk-h831-maeshika-selection-and-stage.mjs; script checks exact H830 baseline, roster and owner joins, source/event links, duplicate family, and final rollup.\n- Next: one official 2014 37th-election-result roster pass, then reconcile any missing current-year names without inflating event families.\n`;

write(p.inventory, output);
write(p.history, history);
write(p.budget, budget);
write(p.events, events);
write(p.sources, sources);
write(p.claims, claims);
writeText(p.report, report);
writeText(p.qa, qa);
upsertBlock('README.md', 'H831-STATUS', status);
upsertBlock('PROGRESS.md', 'H831-STATUS', status);
upsertBlock('TASKS.md', 'H831-TASKS', tasks);
upsertBlock('CODEX_HANDOFF.md', 'H831-HANDOFF', handoff);
upsertBlock('DEBUG_HANDOFF.md', 'H831-HANDOFF', `## H831 debug｜35th single event-family crosswalk\n\n- Repro: node scripts/crosswalk-h831-maeshika-selection-and-stage.mjs; exact baseline H830 1,412 / 625 / 787 / 1,515 / 2,993 / 5,214; post H831 1,412 / 632 / 780 / 1,504 / 2,982 / 5,225.\n- Full roster 16, current owner rows 11, missing current-year rows 5; no row or event duplicated. One event family closes 11 minimum and 11 preferred assignments; 7 known rows cross their floor.\n- Source chain: official S2178/C2297; contemporary Nikkan S${nikkan.id.match(/S(\d+)/)[1]}/C${selectionClaim.id.match(/C(\d+)/)[1]}; ORICON S${oricon.id.match(/S(\d+)/)[1]}/C${sceneClaim.id.match(/C(\d+)/)[1]}.\n- Source counts after H831 2,242/2,364/1,675/6,459; change +2/+2/+0/+0. No runtime, save, replay, canonical coverage or v0.11 change; no gameplay validation.\n`);
upsertBlock(p.sourceInventory, 'H831-SOURCE-USE', `## H831｜2014「前しか向かねえ」首曲公告／首演／發售同一family\n\n- AKB15-S2178/C2297: official current AKB48 catalogue, supports 35th title and 2014-02-26 release date.\n- AKB15-S${nikkan.id.match(/S(\d+)/)[1]}/C${selectionClaim.id.match(/C(\d+)/)[1]}: [日刊スポーツ同期報道](${sourceNikkansportsUrl}), 2014-01-24 20:59; direct open 2026-11-26. Lists all 16 and reports first performance, Oshima's final selection statement, named solo center, and the stage incident.\n- AKB15-S${oricon.id.match(/S(\d+)/)[1]}/C${sceneClaim.id.match(/C(\d+)/)[1]}: [ORICON同期報道](${sourceOriconUrl}), 2014-01-25 04:00; direct open 2026-11-26. Corroborates same performance and adds the brief recovery detail.\n- One release/performance family maps 11 source-named owners to current 2014 rows; five names have no current-year row. No player attendance, purchase, vote, personal access or private member response inferred; no media assets copied. See [H831 report](docs/research/member-year-owner-topic-crosswalk-h831.md).\n`);

const postFiles = [...changedPaths, p.inventory, p.report, p.qa, 'scripts/crosswalk-h831-maeshika-selection-and-stage.mjs'];
write('output/h831/postwrite-2026-11-26/manifest.json', postFiles.map(file => ({ path: file, sha256: sha(fs.readFileSync(path.join(root, file))), size: fs.statSync(path.join(root, file)).size })));
console.log(JSON.stringify({ id: 'H831', sources: [nikkan.id, oricon.id], claims: [selectionClaim.id, sceneClaim.id], before: { rows: before.rows, met: before.met, below: before.below, minimum: before.minimum, preferred: before.preferred, assignments: before.assignments }, after: { rows: after.rows, met: after.met, below: after.below, minimum: after.minimum, preferred: after.preferred, assignments: after.assignments }, year2014, roster: fullRoster.length, mappedOwners: credits.length, missingYearRows: unmapped.length, familyCount: 1, rowsCrossedFloor: after.met - before.met, runtimeVerified: false }, null, 2));
