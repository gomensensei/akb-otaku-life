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
const writeText = (p, text) => {
  const file = path.join(root, p);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text, 'utf8');
};
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();

const p = {
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  h784: 'data/research/2026-10-25-member-chronology/member-year-priority-census-h784.json',
  h826: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-overlay-reconciliation-h826.json',
  h827: 'data/research/2026-10-25-member-chronology/member-year-effective-overlay-rebase-h827.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  priorities: 'data/research/2026-10-25-akb-milestones/member-priority-tiers.json',
  inventory: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h828.json',
  report: 'docs/research/member-year-owner-topic-crosswalk-h828.md',
  qa: 'docs/qa/h828-report.md',
  history: 'config/qa/history-interaction-matrix.json',
  budget: 'config/qa/content-budget-matrix.json',
};
const coverage = read(p.coverage);
const h784 = read(p.h784);
const h826 = read(p.h826);
const h827 = read(p.h827);
const event = read(p.events).find(row => row.id === 'akb-2016-team8-gunma-member-photo-release');
const sources = new Map(read(p.sources).map(row => [row.id, row]));
const claims = new Map(read(p.claims).map(row => [row.id, row]));
const priority = read(p.priorities);
if (!event || event.event_date !== '2016-01-12' || event.known_since !== '2016-01-12' || event.source_ids.join() !== 'AKB15-S814' || event.claim_ids.join() !== 'AKB15-C811') throw new Error('Gunma photo-release event/source baseline changed.');
if (!sources.has('AKB15-S814') || !claims.has('AKB15-C811') || claims.get('AKB15-C811').event_date !== '2016-01-12') throw new Error('Gunma source or claim record is missing.');
if (event.member_names_ja.join('|') !== '佐藤朱|舞木香純|佐藤栞|北玲名' || event.member_ids.length !== 4) throw new Error('Unexpected photo-release roster.');

const rows = coverage.member_years;
const rowById = new Map(rows.map(row => [row.id, row]));
const h784ById = new Map(h784.complete_rows.map(row => [row.member_year_id, row]));
const kami8 = new Set(priority.historical_kami8.member_names_ja);
const policy = priority.owner_target_update;
const target = row => kami8.has(row.name_ja) || (row.assigned_priority_groups ?? []).includes('historical_kami8')
  ? { tier: 'historical_kami8', floor: policy.historical_kami8.planning_target, preferred: policy.historical_kami8.planning_target }
  : (row.assigned_priority_groups ?? []).includes('early_1_to_7_and_1_5') || (Number.isInteger(row.generation) && row.generation >= 1 && row.generation <= 7) || (row.cohort_labels ?? []).includes('1.5期')
    ? { tier: 'early_1_to_7_and_1_5', floor: policy.generation_1_to_7.planning_target, preferred: policy.generation_1_to_7.planning_target }
    : { tier: 'general_member_year', floor: policy.general_member_year.planning_floor, preferred: policy.general_member_year.preferred_ceiling };
const topics = new Map(rows.map(row => [row.id, new Set([...(h784ById.get(row.id)?.counted_topic_group_ids ?? []), ...(row.counted_topic_ids ?? [])])]));
for (const credit of h826.credits) topics.get(`${credit.member_id}@${credit.year}`)?.add(credit.topic_id);
const credits = event.member_ids.map((memberId, i) => {
  const id = `${memberId}@2016`;
  const row = rowById.get(id);
  if (!row || row.name_ja !== event.member_names_ja[i]) throw new Error(`Current member-year/name mismatch: ${event.member_names_ja[i]}`);
  if (topics.get(id).has(event.id)) throw new Error(`Duplicate Gunma photo-release credit: ${id}`);
  const t = target(row);
  const count = topics.get(id).size;
  return { member_year_id: id, member_id: memberId, name_ja: row.name_ja, year: 2016, tier: t.tier, topic_id: event.id, source_ids: event.source_ids, claim_ids: event.claim_ids, topics_before: count, minimum_before: Math.max(0, t.floor - count), preferred_before: Math.max(0, t.preferred - count), evidence_scope: 'Official delayed photo publication; the named person is a camera operator for a 2015-12-19 segment. No 2016 performance or image-specific attribution is inferred.' };
});
if (new Set(credits.map(row => row.member_year_id)).size !== 4) throw new Error('Owner links are not four unique member-years.');

const rollup = () => {
  const out = { rows: rows.length, met: 0, below: 0, minimum: 0, preferred: 0, assignments: 0, annual: {} };
  for (const row of rows) {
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
    const y = out.annual[row.year] ?? (out.annual[row.year] = { rows: 0, met: 0, below: 0, minimum_slots: 0, preferred_slots: 0 });
    y.rows++; y.met += met ? 1 : 0; y.below += met ? 0 : 1; y.minimum_slots += minGap; y.preferred_slots += prefGap;
  }
  return out;
};
const before = rollup();
if (before.rows !== 1412 || before.met !== 622 || before.below !== 790 || before.minimum !== 1541 || before.preferred !== 3023 || before.assignments !== 5180) throw new Error(`H827 baseline mismatch: ${JSON.stringify(before)}`);
for (const credit of credits) topics.get(credit.member_year_id).add(event.id);
const after = rollup();
const year2016 = after.annual[2016];
if (after.met !== 622 || after.below !== 790 || after.minimum !== 1541 || after.preferred !== 3021 || after.assignments !== 5184 || year2016.minimum_slots !== 161 || year2016.preferred_slots !== 361) throw new Error(`Unexpected H828 result: ${JSON.stringify(after)}`);

const output = {
  schema: 'akb-member-year-owner-topic-crosswalk-h828-v1',
  id: 'H828',
  created_at: new Date().toISOString(),
  status: 'one-existing-official-group-publication-mapped-to-four-current-member-years; research-only',
  data_cutoff: coverage.data_cutoff,
  input_files: Object.values(p).filter(file => file !== p.inventory && file !== p.report && file !== p.qa && file !== p.history && file !== p.budget),
  event: { id: event.id, date: event.event_date, known_since: event.known_since, kind: event.kind, source_ids: event.source_ids, claim_ids: event.claim_ids, related_event_ids: event.related_event_ids, group_relation: event.group_relation, verification_status: event.verification_status, boundary: 'The official post names four photographers in the 2015-12-19 camera-allowed segment and publishes photos on 2016-01-12. It does not map images to individuals or establish fan access, attendance, or response.' },
  owner_credits: credits,
  adjusted_rollup: { rows: after.rows, rows_meeting_floor: after.met, rows_below_floor: after.below, known_row_meeting_rate_percent: Number((after.met / after.rows * 100).toFixed(1)), minimum_assignment_gap_slots: after.minimum, preferred_assignment_gap_slots: after.preferred, unique_member_year_topic_assignments: after.assignments, year_2016: year2016, exact_official_member_year_denominator: null, distinct_event_family_need: null, overall_completion_percent: null },
  topic_budget_effect: { shared_event_families_added: 1, owner_links_added: credits.length, minimum_slots_closed: before.minimum - after.minimum, preferred_slots_closed: before.preferred - after.preferred, rows_meeting_floor_added: after.met - before.met, interpretation: 'All four rows already meet the general 3-topic floor. This family closes two preferred 5-topic slots and no minimum slots.' },
  playable_seed_unimplemented: { premise: 'A home, commute, or break-time official photo-release post lets a player revisit a prior Gunma stop and learn four Team 8 members operated cameras.', choices: ['read now', 'save for later', 'skip'], no_images_copied: true, player_attendance_or_access_inferred: false, private_member_response_inferred: false, runtime_status: 'research_only_not_implemented' },
  data_changes: { new_sources: 0, new_claims: 0, new_group_events: 0, new_member_event_rows: 0, new_member_year_rows: 0, canonical_coverage_rows_modified: 0, playable_events_added: 0 },
  runtime_verified: false,
};

const prewriteFiles = [p.history, p.budget, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const backup = 'output/h828/prewrite-2026-11-26';
fs.mkdirSync(path.join(root, backup), { recursive: true });
if (!fs.existsSync(path.join(root, backup, 'manifest.json'))) {
  const manifest = [];
  for (const file of prewriteFiles) {
    const bytes = fs.readFileSync(path.join(root, file));
    fs.writeFileSync(path.join(root, backup, file.replaceAll('/', '__')), bytes);
    manifest.push({ path: file, sha256: sha(bytes), size: bytes.length });
  }
  write(`${backup}/manifest.json`, manifest);
}

const history = read(p.history);
history.research_budget_checkpoints ??= [];
const checkpoint = { id: 'H828', scope: 'Crosswalk the official 2016 Gunma member-photo release to four named current member-year rows as one shared topic.', report: p.report, machine_inventory: p.inventory, generator: 'scripts/crosswalk-h828-gunma-photo-release-owners.mjs', shared_families: 1, owner_topic_credits: credits.length, known_rows: after.rows, rows_meeting_floor: after.met, minimum_assignment_gap_slots: after.minimum, preferred_assignment_gap_slots: after.preferred, new_playable_events: 0, runtime_verified: false };
const ci = history.research_budget_checkpoints.findIndex(row => row.id === 'H828');
if (ci < 0) history.research_budget_checkpoints.push(checkpoint); else history.research_budget_checkpoints[ci] = checkpoint;
const budget = read(p.budget);
budget.latest_2016_gunma_photo_release_owner_crosswalk_h828 = { report: p.report, machine_inventory: p.inventory, source_ids: event.source_ids, claim_ids: event.claim_ids, shared_event_families: 1, owner_topic_credits: credits.length, minimum_slots_closed: before.minimum - after.minimum, preferred_slots_closed: before.preferred - after.preferred, runtime_verified: false };
budget.latest_effective_known_member_year_overlay_rebase_h828 = { known_member_year_rows: after.rows, rows_meeting_floor: after.met, rows_below_floor: after.below, minimum_assignment_gap_slots: after.minimum, preferred_assignment_gap_slots: after.preferred, full_member_year_denominator: null, unique_event_family_need: null, overall_completion_percent: null, runtime_verified: false };
write(p.inventory, output);
write(p.history, history);
write(p.budget, budget);
const report = `# H828｜2016群馬公演官方照片發布：四位成員共享一個媒體topic\n\n## 基線 → 本輪新增 → 實際核對 → 下一入口\n\nH827累積重算後，2016是已知年度中最低缺口最高的一年：148筆已知人年、54筆達標、最低差額161格；偏好差額363格。H828不重查整年新聞，而是從既有events表挑一項有官方來源、以前未列入member-event owner ledger的媒體發布。\n\nAKB48 Team 8官方於2016-01-12發布2015-12-19群馬公演「撮影OK」環節的照片，點名佐藤朱、舞木香純、佐藤栞、北玲名為拍攝者。四人共用一個event ID \`${event.id}\`，是**1個family／4個owner credits**，不是四件個人事件。四位加入前topic數為${credits.map(row => `${row.name_ja} ${row.topics_before}`).join('、')}；都已達一般tier最低3題，當中佐藤朱與北玲名尚未到偏好5題。\n\n合併後known rows維持1,412；622達標、790未達；minimum仍1,541，preferred由3,023降到**3,021**。2016最低缺口仍161，偏好由363降到**361**。這項資料可支援回看故事，但不會填平年度底線。\n\n## 可玩入口草案（尚未實作）\n\n玩家可在家、通勤或工作休息時看到官方照片發布；可立即閱讀、收藏稍後再看、略過並保留其他興趣路線。2015已追Team 8的玩家可把它當作去年群馬活動的延後回響；較晚入坑者亦可由這則消息首次認識成員參與拍攝的工作。是否能開啟頁面、實際閱讀及反應仍屬玩家生活狀況；不要求遠征或購買。不複製照片，不推測哪張照片由哪位成員拍攝，不寫成員認得玩家或對玩家作私人回應。\n\n## 實際核對與邊界\n\n- 復用官方來源 \`AKB15-S814\`與主張 \`AKB15-C811\`；既有metadata記錄官方頁於2016-01-12直接開啟。新來源／主張／事件／member-event／人年列均0。\n- 4/4名單精確對應目前canonical identity及2016人年列；topic先前未在這四列計入。\n- 2015-12-19是拍攝環節日期；owner credit是2016-01-12公開發布與回看入口，不代表四人在2016再次演出或2015現場出席。\n- history/content-budget matrix已記checkpoint；canonical coverage與runtime未修改。未跑R15 validator、build、tests、browser、gameplay、save／replay。\n- 全體member-year母數、unique event-family需求與整體完成率仍unknown/null；research-only，不算已可玩。\n\n## 產物\n\n- \`${p.inventory}\`、\`${p.report}\`、\`${p.qa}\`\n- 重現：\`node scripts/crosswalk-h828-gunma-photo-release-owners.mjs\`\n- 寫前封存：\`output/h828/prewrite-2026-11-26/manifest.json\`；寫後雜湊：\`output/h828/postwrite-2026-11-26/manifest.json\`\n`;
const qa = `# H828 QA｜官方照片發布owner crosswalk\n\n- [x] AKB15-S814／C811存在，發布日期、四名攝影成員及group event相符。\n- [x] 4/4 owner IDs join current 2016 member-year；四列原先都未計此topic。\n- [x] 1個共享event family、4個owner credits；不推定出席、實際看到照片或逐圖作者。\n- [x] 重算：1,412列、622達標、790未達、minimum 1,541、preferred 3,021；2016 minimum 161／preferred 361。\n- [x] 新來源／claim／event/member-event/member-year/runtime/playable moment=0；canonical coverage未修改。\n- [ ] 未執行研究validator、build、test、browser、gameplay、save/load或replay。\n\n**判定：**兩個preferred slots有來源支持的改善；minimum缺口不變，內容仍research-only。\n`;
writeText(p.report, report);
writeText(p.qa, qa);
const status = `# H828｜2016群馬照片發布：四位成員共用一個回看題材\n\n**基線 → 本輪新增 → 實際核對 → 下一入口：**H827有效known-row：1,412列、622達標、790未達、最低1,541／偏好3,023 → 對接官方2016-01-12照片發布與四位具名Team 8拍攝者 → 1個shared family／4個owner credits；最低差額不變、偏好降至3,021，2016最低161／偏好361 → source／claim／身份／人年精確核實；新增來源、事實列及可玩事件均0；canonical coverage未改 → 整體母數及unique family需求仍unknown；故事尚未實作 → 下一步沿H827年度gap排序，先用已有來源找可共享但未計入owner-topic的題材。\n\n- **產物：**[H828研究稿](docs/research/member-year-owner-topic-crosswalk-h828.md)、[機器索引](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h828.json)、[QA](docs/qa/h828-report.md)。\n- 官方照片不鏡像；不推定個別照片作者、玩家在場或已看過。沒有改runtime，未實玩。`;
const upsertBlock = (file, marker, body) => {
  const target = path.join(root, file);
  const current = fs.readFileSync(target, 'utf8');
  const start = `<!-- ${marker}-BEGIN -->`, end = `<!-- ${marker}-END -->`;
  const block = `${start}\n${body.trim()}\n${end}\n\n`;
  const a = current.indexOf(start), b = current.indexOf(end);
  writeText(file, a >= 0 && b >= a ? current.slice(0, a) + block + current.slice(b + end.length).replace(/^\r?\n+/, '') : block + current);
};
upsertBlock('README.md', 'H828-STATUS', status);
upsertBlock('PROGRESS.md', 'H828-STATUS', status);
upsertBlock('TASKS.md', 'H828-TASKS', `# H828｜群馬照片發布共享owner topic\n\n- [x] 復用官方AKB15-S814／C811與四人名單。\n- [x] 一個共享family連結四個已知2016人年，不推定2015現場出席或單張照片作者。\n- [x] preferred gap 3,023→3,021；minimum 1,541維持，2016最低缺口161。\n- [x] 更新QA、矩陣、progress與交接；canonical coverage/runtime未改。\n- [ ] 沿H827年度gap排序尋找source-backed unique topic，避免重複計數。`);
upsertBlock('CODEX_HANDOFF.md', 'H828-HANDOFF', `## H828 handoff｜Gunma official photo-release topic\n\n- Reused official source AKB15-S814 / claim AKB15-C811: 2016-01-12 publication of photos from the 2015-12-19 群馬 segment; names 佐藤朱、舞木香純、佐藤栞、北玲名 as camera operators. No image-to-person attribution.\n- One shared family / four existing 2016 member-year credits. No new source, claim, event, member-event, member-year, canonical coverage or runtime row.\n- Effective known-row rollup: 1,412 / 622 met / 790 below / minimum 1,541 / preferred 3,021. 2016 minimum 161 / preferred 361. Two preferred slots closed; no minimum slots.\n- Playable read/save/skip branch is a research seed only; no tests/build/browser/game/save/replay or R15 validator.\n- Next: use the H827 annual gap ranking and existing source inventory to locate additional unique owner-topic families.\n`);
upsertBlock('DEBUG_HANDOFF.md', 'H828-HANDOFF', `## H828 debug｜four-owner Gunma release\n\n- Repro: \`node scripts/crosswalk-h828-gunma-photo-release-owners.mjs\`; baseline assertions H827 1,412 / 622 / 1,541 / 3,023; four names and current member-year rows exact; event not previously counted for those owners.\n- Before counts: 佐藤朱 4, 舞木香純 5, 佐藤栞 5, 北玲名 3. All meet general floor 3. Add one topic each: minimum unchanged, preferred 3,023→3,021.\n- Photo work was in a 2015-12-19 segment; the 2016 owner topic is the delayed publication. No copied images or image-specific author claims.\n- Research only. No canonical coverage, runtime, tests, build, browser, gameplay, save/replay or R15 validator.\n`);
const postFiles = [p.inventory, p.report, p.qa, p.history, p.budget, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
write('output/h828/postwrite-2026-11-26/manifest.json', postFiles.map(file => ({ path: file, sha256: sha(fs.readFileSync(path.join(root, file))), size: fs.statSync(path.join(root, file)).size })));
console.log(JSON.stringify({ id: output.id, before: { rows: before.rows, met: before.met, minimum: before.minimum, preferred: before.preferred }, after: { rows: after.rows, met: after.met, below: after.below, minimum: after.minimum, preferred: after.preferred, assignments: after.assignments }, owners: credits.map(row => ({ name_ja: row.name_ja, topics_before: row.topics_before, minimum_before: row.minimum_before, preferred_before: row.preferred_before })), year2016, runtimeVerified: false }, null, 2));
