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
  h828: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h828.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  priorities: 'data/research/2026-10-25-akb-milestones/member-priority-tiers.json',
  inventory: 'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h829.json',
  report: 'docs/research/member-year-owner-topic-crosswalk-h829.md',
  qa: 'docs/qa/h829-report.md',
  history: 'config/qa/history-interaction-matrix.json',
  budget: 'config/qa/content-budget-matrix.json',
};
const coverage = read(p.coverage);
const h784 = read(p.h784);
const h826 = read(p.h826);
const h828 = read(p.h828);
const event = read(p.events).find(row => row.id === 'akb-2018-group-center-test-member-results');
const sources = new Map(read(p.sources).map(row => [row.id, row]));
const claims = new Map(read(p.claims).map(row => [row.id, row]));
const priority = read(p.priorities);
const requiredNames = ['向井地美音', '岩立沙穂', '柏木由紀', '福岡聖菜', '横山由依', '佐々木優佳里', '川本紗矢', '小田えりな', '入山杏奈'];
if (!event || event.event_date !== '2018-03-15' || event.known_since !== '2018-03-13' || event.member_names_ja.join('|') !== requiredNames.join('|') || event.member_ids.length !== requiredNames.length) throw new Error('Center-exam result event/date/member baseline changed.');
if (event.source_ids.join('|') !== 'AKB15-S929|AKB15-S930|AKB15-S932' || event.claim_ids.join('|') !== 'AKB15-C929|AKB15-C930|AKB15-C932') throw new Error('Center-exam source/claim chain changed.');
for (const claimId of event.claim_ids) {
  const claim = claims.get(claimId);
  if (!claim || claim.source_ids.some(sourceId => !sources.has(sourceId))) throw new Error(`Missing source/claim reference: ${claimId}`);
}
if (claims.get('AKB15-C930').event_date !== '2018-03-15' || claims.get('AKB15-C932').event_date !== '2018-05-30') throw new Error('Result and later song-release dates were conflated.');
if (!event.related_event_ids.includes('akb-2018-kimi-wa-boku-no-kaze-mv-release')) throw new Error('Expected related follow-up song family is missing.');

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
for (const credit of h828.owner_credits) topics.get(credit.member_year_id)?.add(credit.topic_id);

const credits = event.member_ids.map((memberId, i) => {
  const id = `${memberId}@2018`;
  const row = rowById.get(id);
  if (!row || row.name_ja !== event.member_names_ja[i]) throw new Error(`Current member-year/name mismatch: ${event.member_names_ja[i]}`);
  if (topics.get(id).has(event.id)) throw new Error(`Duplicate center-exam result topic: ${id}`);
  const t = target(row);
  const count = topics.get(id).size;
  return { member_year_id: id, member_id: memberId, name_ja: row.name_ja, year: 2018, tier: t.tier, topic_id: event.id, source_ids: event.source_ids, claim_ids: event.claim_ids, topics_before: count, minimum_before: Math.max(0, t.floor - count), preferred_before: Math.max(0, t.preferred - count), evidence_scope: 'One shared owner topic for the reported 2018 AKB48 Group Center Examination result and top-16 selection. The nine names are the AKB48 identities attached to the group-wide selection; this is not a fan vote, a complete cross-group roster or a claim that every member appeared in the scheduled livestream.' };
});
if (new Set(credits.map(row => row.member_year_id)).size !== 9) throw new Error('Owner links are not nine unique member-years.');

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
if (before.rows !== 1412 || before.met !== 622 || before.below !== 790 || before.minimum !== 1541 || before.preferred !== 3021 || before.assignments !== 5184) throw new Error(`H828 effective baseline mismatch: ${JSON.stringify(before)}`);

// H145's 47 planned Okinawa identities must stay separate from attendance; its anniversary family is already credited to all 47 current 2016 rows.
const okinawa = read(p.events).find(row => row.id === 'akb-2016-team8-okinawa-anniversary-scheduled');
const okinawaTopic = 'akb_2016_team8_okinawa_anniversary_shared_group_event';
const okinawaDuplicateCheck = okinawa.member_ids.map((memberId, i) => {
  const id = `${memberId}@2016`;
  const row = rowById.get(id);
  return { member_year_id: id, name_ja: okinawa.member_names_ja[i], existing_group_topic: topics.get(id)?.has(okinawaTopic) ?? false, schedule_is_attendance: false, current_member_year_exists: Boolean(row && row.name_ja === okinawa.member_names_ja[i]) };
});
if (okinawa.member_ids.length !== 47 || okinawaDuplicateCheck.some(row => !row.current_member_year_exists || !row.existing_group_topic)) throw new Error('Okinawa planned-roster duplicate exclusion no longer matches all 47 credited rows.');

for (const credit of credits) topics.get(credit.member_year_id).add(credit.topic_id);
const after = rollup();
const year2018 = after.annual[2018];
if (after.met !== 625 || after.below !== 787 || after.minimum !== 1536 || after.preferred !== 3014 || after.assignments !== 5193 || year2018.minimum_slots !== 89 || year2018.preferred_slots !== 214) throw new Error(`Unexpected H829 result: ${JSON.stringify(after)}`);

const output = {
  schema: 'akb-member-year-owner-topic-crosswalk-h829-v1',
  id: 'H829',
  created_at: new Date().toISOString(),
  status: 'one-source-backed-cross-group-exam-result-topic-mapped-to-nine-current-akb-member-years; research-only',
  data_cutoff: coverage.data_cutoff,
  input_files: Object.values(p).filter(file => file !== p.inventory && file !== p.report && file !== p.qa && file !== p.history && file !== p.budget),
  event: { id: event.id, date: event.event_date, known_since: event.known_since, kind: event.kind, source_ids: event.source_ids, claim_ids: event.claim_ids, related_event_ids: event.related_event_ids, group_relation: event.group_relation, verification_status: event.verification_status, boundary: 'The 2018 Group Center Examination was an examination/result selection, not a fan vote. The March results and later May song release are separate dated topics. Only nine AKB48 canonical identities in the cross-group top-16 selection are credited here; no claim is made about player voting, viewing, attendance, or a complete group-wide denominator.' },
  owner_credits: credits,
  screened_duplicate_candidate: { event_id: okinawa.id, source_ids: okinawa.source_ids, claim_ids: okinawa.claim_ids, planned_identity_count: okinawa.member_ids.length, already_counted_shared_topic_id: okinawaTopic, matched_existing_2016_member_years: okinawaDuplicateCheck.length, already_credited_owner_rows: okinawaDuplicateCheck.filter(row => row.existing_group_topic).length, new_owner_credits_added: 0, attendance_inferred: false, decision: 'No extra credit: the same 47-member Team 8 anniversary is already present as one shared topic in all 47 current owner rows. Keep the February 2 schedule announcement separate as a dated knowledge/access point if it is ever implemented, but do not inflate the member-year topic count.' },
  adjusted_rollup: { rows: after.rows, rows_meeting_floor: after.met, rows_below_floor: after.below, known_row_meeting_rate_percent: Number((after.met / after.rows * 100).toFixed(1)), minimum_assignment_gap_slots: after.minimum, preferred_assignment_gap_slots: after.preferred, unique_member_year_topic_assignments: after.assignments, year_2018: year2018, exact_official_member_year_denominator: null, distinct_event_family_need: null, overall_completion_percent: null },
  topic_budget_effect: { shared_event_families_added: 1, owner_links_added: credits.length, minimum_slots_closed: before.minimum - after.minimum, preferred_slots_closed: before.preferred - after.preferred, rows_meeting_floor_added: after.met - before.met, interpretation: 'One result family closes five known minimum assignment slots and seven preferred slots among nine AKB48 member-year owners; three owner rows cross the minimum floor, while one historical kami8 row remains below its eight-topic target. It does not count as nine separate events.' },
  playable_seed_unimplemented: { premise: 'On March 13 a player sees the scheduled result announcement for the Group Center Examination; on March 15, a free evening, school workload, shift or access to SHOWROOM/news may determine whether they follow the reveal live or learn the result later.', choices: ['watch the scheduled stream if free and connected', 'read a contemporaneous results report later', 'save it for a day off', 'skip and keep another interest'], historical_echo: 'The sourced result has 向井地美音 first at 157/200, 岩立沙穂 and 柏木由紀 tied second at 135, and a top-16 special selection later released as「君は僕の風」with 向井地美音 center. Do not frame this as fan voting or guarantee any fan outcome.', runtime_status: 'research_only_not_implemented' },
  data_changes: { new_sources: 0, new_claims: 0, new_group_events: 0, new_member_event_rows: 0, new_member_year_rows: 0, canonical_coverage_rows_modified: 0, playable_events_added: 0 },
  runtime_verified: false,
};

const prewriteFiles = [p.history, p.budget, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md'];
const backup = 'output/h829/prewrite-2026-11-26';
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
const checkpoint = { id: 'H829', scope: 'Crosswalk the 2018 AKB48 Group Center Examination result/top-16 selection as one shared topic to nine current AKB48 member-year rows; screen the 47-name Okinawa scheduled list for duplicate credit.', report: p.report, machine_inventory: p.inventory, generator: 'scripts/crosswalk-h829-center-exam-results.mjs', shared_families_added: 1, owner_topic_credits: credits.length, duplicate_scheduled_owner_credits_rejected: okinawaDuplicateCheck.length, known_rows: after.rows, rows_meeting_floor: after.met, minimum_assignment_gap_slots: after.minimum, preferred_assignment_gap_slots: after.preferred, new_playable_events: 0, runtime_verified: false };
const hi = history.research_budget_checkpoints.findIndex(row => row.id === 'H829');
if (hi < 0) history.research_budget_checkpoints.push(checkpoint); else history.research_budget_checkpoints[hi] = checkpoint;
const budget = read(p.budget);
budget.latest_2018_center_exam_results_owner_crosswalk_h829 = { report: p.report, machine_inventory: p.inventory, source_ids: event.source_ids, claim_ids: event.claim_ids, shared_event_families: 1, owner_topic_credits: credits.length, minimum_slots_closed: before.minimum - after.minimum, preferred_slots_closed: before.preferred - after.preferred, runtime_verified: false };
budget.latest_2016_okinawa_scheduled_roster_duplicate_screen_h829 = { source_id: okinawa.source_ids[0], claim_id: okinawa.claim_ids[0], planned_roster_names: okinawa.member_ids.length, already_credited_shared_topic: okinawaTopic, new_credits: 0, attendance_inferred: false };
budget.latest_effective_known_member_year_overlay_rebase_h829 = { known_member_year_rows: after.rows, rows_meeting_floor: after.met, rows_below_floor: after.below, minimum_assignment_gap_slots: after.minimum, preferred_assignment_gap_slots: after.preferred, known_row_meeting_rate_percent: Number((after.met / after.rows * 100).toFixed(1)), full_member_year_denominator: null, unique_event_family_need: null, overall_completion_percent: null, runtime_verified: false };
write(p.inventory, output);
write(p.history, history);
write(p.budget, budget);

const report = `# H829｜センター試験結果：九位AKB成員共用一項結果題材

## 基線 → 本輪新增 → 實際核對 → 下一入口

H828的有效known-row基線為1,412列、622達最低量、790未達、最低差額1,541格、偏好差額3,021格。今輪從既有官方與同期來源中，選一個能補足2018成員題材缺口的公開事件：AKB48グループセンター試験結果公布。3月15日公布成績及前16名選拔；另外把沖繩47名「預定名單」列作重複候選盤點，因其周年題材已在成員年中共享計入而不再加分。

2018-03-13官方預告稱將於3月15日21:00以SHOWROOM公布成員成績，列出的八位是**預定出演者**。3月15日日刊スポーツ同期報導記錄向井地美音157/200第一、岩立沙穂與柏木由紀135並列第二，以及前16名組成特別選拔。AKB官方唱片目錄於5月30日確認「君は僕の風」16人名單及向井地美音Center。分數使用媒體來源口徑；沒有採用考試總參加人數，不把這項考試誤寫成粉絲投票。

成員軸只對接已知的9位AKB48身份：向井地美音、岩立沙穂、柏木由紀、福岡聖菜、横山由依、佐々木優佳里、川本紗矢、小田えりな、入山杏奈。這是**一個跨團體考試結果family／九個owner links**，不是九件個人工作，也不代表其餘48 Group成員不在前16名。

合併後known rows仍1,412列；達標升至**625**、未達降至**787**；最低差額由1,541降至**1,536**、偏好由3,021降至**3,014**。2018年度最低差額89、偏好214。單一題材補了5個最低格、7個偏好格；正式全員年分母及unique family need仍未知。

## 同輪重複篩選：沖繩預定名單不重算

AKB15-S827／C827列出的47位Team 8成員是2016-02-02公告中的計劃名單，公告亦說成員可能缺席；本輪核對的47/47個現有2016 member-year row已共享計入 topic ID akb_2016_team8_okinawa_anniversary_shared_group_event。所以不將公告名單另添一個owner topic、不推定實際演出或玩家到場。若日後做玩法，公告日期可用作「知道消息／選擇跟進」時間點，而不作第二件人年工作。

## 可玩入口草案（尚未實作）

3月13日看到公布成績的直播預告後，玩家可看直播（當晚有空且有網絡／平台渠道才可）、隔日讀同期報導、收藏至休息日、或略過。學生可能要溫習；輪班者可能錯過21:00；海外玩家可能因時差改看回顧。結果和成員名次是不可變史實，選擇只改變玩家何時得知及留下何種回憶。不要把考試理解為投票、消費競賽或成員對玩家作私人回應。

## 實際核對與邊界

- 復用AKB15-S929／C929（3月13日官方直播預告）、S930／C930（3月15日同期結果報導）及S932／C932（5月30日官方唱片名單）；全部來源／claim均已在既有來源庫，新增來源／claim／事件事實列為0。
- 九個canonical identity與九筆2018 current member-year row按ID和日文姓名逐項對照；現有top-16歌曲topic與3月結果公布為不同日期、不同family。
- 未複製SHOWROOM內容、歌詞、音訊或照片；不宣稱九人全部出席3月15日直播。
- 更新history-interaction與content-budget研究checkpoint、progress/task/handoff與source inventory；canonical coverage與runtime未改。
- 靜態crosswalk generator assertions通過；沒有跑R15 validator、build、遊戲test、browser、playthrough、save/replay。
- 研究稿不是已玩事件；全員member-year denominator、獨立event-family需求與整體百分比保持null。

## 產物

- ${p.inventory}、${p.report}、${p.qa}
- 重現：node scripts/crosswalk-h829-center-exam-results.mjs
- 寫前封存：output/h829/prewrite-2026-11-26/manifest.json；寫後雜湊：output/h829/postwrite-2026-11-26/manifest.json
`;
const qa = `# H829 QA｜中心考試結果owner crosswalk

- [x] S929/C929、S930/C930、S932/C932來源／claim鏈完整；3月結果與5月歌曲發售分開。
- [x] 九個AKB48 canonical IDs逐項符合2018 member-year列與日文姓名；共一個結果topic、九個owner links。
- [x] 標示此為知識／成績選拔，不是粉絲投票；不推定全員直播出席或玩家觀看。
- [x] H828基線精確重現；調整後1,412 rows、625達標、787未達、minimum 1,536、preferred 3,014；2018最低89／偏好214。
- [x] Okinawa公告47個預定身份全部已有同一周年shared-topic credit；拒絕重算47個scheduled-only owner credits。
- [x] 新來源／claim／event/member-event/member-year/runtime/playable moment=0；canonical coverage未改。
- [ ] 未執行研究validator、build、test、browser、gameplay、save/load或replay。

**判定：**一項可追來源的group-result topic為九名成員填入人年索引；minimum差額少5、preferred少7。所有玩法描述仍research-only。
`;
writeText(p.report, report);
writeText(p.qa, qa);

const status = `# H829｜AKB48グループセンター試験結果：一項共享題材連結九名成員

**基線 → 本輪新增 → 實際核對 → 下一入口：**H828有效known-row 1,412／622達最低量／790未達／最低差額1,541／偏好3,021 → 以3月15日成績公布／前16名選拔作1個group-result family，對接9位AKB48 member-year；同輪核查沖繩47人預定名單，因周年shared topic已計而拒絕重複 → 成員ID／日文姓名9/9吻合；result和5月歌曲發售分開；目前625達標／787未達／最低1,536／偏好3,014；2018最低89／偏好214 → scripts/crosswalk-h829… generator assertions pass；來源與claim均重用既有來源庫，canonical coverage／runtime未改 → 全體人年及唯一event-family分母仍unknown；玩法草案未實作／未實玩 → 下一步依年度owner gap找一件source-backed新family，明確比對既有topic alias和時間條件後再入帳。

- **產物：**[H829研究稿](docs/research/member-year-owner-topic-crosswalk-h829.md)、[機器索引](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h829.json)、[QA](docs/qa/h829-report.md)。
- **史實界線：**center exam不是粉絲投票；3月成績結果與5月發行分開；公告預定出演者不等同實際出席。未鏡像影音／圖片／歌詞，沒有改runtime或存檔。
- **驗證：**node --check scripts/crosswalk-h829-center-exam-results.mjs及generator內部來源、身份、topic與rollup assertions；未跑R15 validator、build、tests、browser、gameplay或save/replay。
`;
const upsertBlock = (file, marker, body) => {
  const current = fs.readFileSync(path.join(root, file), 'utf8');
  const start = `<!-- ${marker}-BEGIN -->`, end = `<!-- ${marker}-END -->`;
  const block = `${start}\n${body.trim()}\n${end}\n\n`;
  const a = current.indexOf(start), b = current.indexOf(end);
  writeText(file, a >= 0 && b >= a ? current.slice(0, a) + block + current.slice(b + end.length).replace(/^\r?\n+/, '') : block + current);
};
upsertBlock('README.md', 'H829-STATUS', status);
upsertBlock('PROGRESS.md', 'H829-STATUS', status);
upsertBlock('TASKS.md', 'H829-TASKS', `# H829｜中心考試結果共享owner topic\n\n- [x] 復用官方／同期AKB15-S929／S930／S932及C929／C930／C932；3月結果與5月歌曲release分開。\n- [x] 一個group-result family對接九個現存AKB48 2018人年；不當成九件個人事件。\n- [x] 檢查2016沖繩47人公告列：全部已有一項週年shared topic，排除重複credit。\n- [x] 更新QA、history/content-budget矩陣、progress、source inventory與交接；canonical coverage/runtime未改。\n- [ ] 下一個annual gap依既有topic alias去重後才選新family；追蹤可玩落地仍獨立於research。`);
upsertBlock('CODEX_HANDOFF.md', 'H829-HANDOFF', `## H829 handoff｜2018 Group Center Examination results\n\n- Reused source/claim chain AKB15-S929/C929 (official Mar 13 scheduled result stream), S930/C930 (contemporaneous Mar 15 scores/top-16 result) and S932/C932 (official May 30 song lineup). This is an exam result, not a fan vote; do not say all scheduled guests appeared.\n- One 2018 result family / nine existing AKB48 member-year owners. Result and later「君は僕の風」release remain separate dates/topics.\n- Effective known-row baseline H828 1,412 / 622 met / 790 below / min 1,541 / preferred 3,021; after H829: 625 / 787 / min 1,536 / preferred 3,014 / assignments 5,193. 2018 min 89 / preferred 214.\n- Screened the 47-name Okinawa scheduled roster: every 2016 owner already carries topic akb_2016_team8_okinawa_anniversary_shared_group_event; rejected 47 duplicate credits and made no attendance inference.\n- Research-only; no source/claim/event/member-event/member-year/runtime row or canonical coverage mutation. Generator: node scripts/crosswalk-h829-center-exam-results.mjs. Node syntax and generator assertions passed; no research validator/build/tests/browser/game/save/replay.\n- Next: rank one annual residual and choose a source-backed family only after matching known topic aliases; keep overall denominators null.\n`);
upsertBlock('DEBUG_HANDOFF.md', 'H829-HANDOFF', `## H829 debug｜nine-owner Center Exam result topic\n\n- Repro: node scripts/crosswalk-h829-center-exam-results.mjs; checks H828 exact baseline 1,412 / 622 / 790 / 1,541 / 3,021 / 5,184, source/claim chain, exact event dates, nine current IDs and names, duplicate topic absence, 47/47 Okinawa duplicate credits, and post-rollup 1,412 / 625 / 787 / 1,536 / 3,014 / 5,193.\n- Owner result counts before: 向井地美音6, 岩立沙穂2, 柏木由紀5 (historical kami8 target8), 福岡聖菜3, 横山由依7, 佐々木優佳里2, 川本紗矢2, 小田えりな3, 入山杏奈1. Minimum deficit closes 5; preferred closes 7.\n- March result and May release are separate; top-16 selection is not a fan vote. Schedule notice != actual appearance.\n- H829 only changes research indexes, QA/matrices/handoffs/source inventory; runtime, canonical coverage and saves untouched. No tests/build/browser/gameplay/save/replay/R15 validator.\n`);
upsertBlock('SOURCE_INVENTORY.md', 'H829-SOURCE-USE', `## H829｜既有來源鏈重用，沒有新增source rows\n\n- Center Exam result topic: AKB15-S929/C929 official scheduled stream notice; AKB15-S930/C930 contemporaneous results; AKB15-S932/C932 official later song lineup. See [H829 report](docs/research/member-year-owner-topic-crosswalk-h829.md).\n- Screened scheduled Team 8 Okinawa roster AKB15-S827/C827; all 47 current owner rows already share the anniversary topic, so no duplicate owner-topic rows were added.\n- No photos, audio, lyrics, broadcast footage or full article text copied.\n`);
const postFiles = [p.inventory, p.report, p.qa, p.history, p.budget, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md'];
write('output/h829/postwrite-2026-11-26/manifest.json', postFiles.map(file => ({ path: file, sha256: sha(fs.readFileSync(path.join(root, file))), size: fs.statSync(path.join(root, file)).size })));
console.log(JSON.stringify({ id: output.id, before: { rows: before.rows, met: before.met, below: before.below, minimum: before.minimum, preferred: before.preferred, assignments: before.assignments }, after: { rows: after.rows, met: after.met, below: after.below, minimum: after.minimum, preferred: after.preferred, assignments: after.assignments }, year2018, owners: credits.map(row => ({ name_ja: row.name_ja, topics_before: row.topics_before, minimum_before: row.minimum_before, preferred_before: row.preferred_before })), rejectedOkinawaCredits: okinawaDuplicateCheck.length, runtimeVerified: false }, null, 2));
