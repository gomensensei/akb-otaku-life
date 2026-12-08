import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const ms = 'data/research/2026-10-25-akb-milestones';
const ch = 'data/research/2026-10-25-member-chronology';
const out = 'output/h902';
const batch = 'H902';
const createdAt = '2026-12-01';
const writeMode = process.argv.includes('--write');
const finalizeMode = process.argv.includes('--finalize-postwrite');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const exists = (file) => fs.existsSync(path.join(root, file));
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const writeJson = (file, value) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temporary = target + '.h902-tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(temporary, target);
};
const writeText = (file, value) => {
  const target = path.join(root, file);
  const temporary = target + '.h902-tmp';
  fs.writeFileSync(temporary, value, 'utf8');
  fs.renameSync(temporary, target);
};
const analyzerFile = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const scriptFile = 'scripts/reconcile-h902-2008-annual-group-context-closeout.mjs';
const crosswalkFile = ch + '/member-year-owner-topic-crosswalk-h902.json';
const historyFile = 'config/qa/history-interaction-matrix.json';
const budgetFile = 'config/qa/content-budget-matrix.json';
const inventoryFile = 'SOURCE_INVENTORY.md';
const progressFile = 'PROGRESS.md';
const tasksFile = 'TASKS.md';
const readmeFile = 'README.md';
const handoffFile = 'CODEX_HANDOFF.md';
const debugFile = 'DEBUG_HANDOFF.md';
const reportFile = 'docs/research/akb-2008-annual-group-context-closeout-h902.md';
const qaFile = 'docs/qa/h902-2008-annual-closeout-static-acceptance.md';
const scanFile = out + '/h865-opportunity-scan.json';
const prewriteDir = out + '/prewrite-' + createdAt;
const postwriteDir = out + '/postwrite-' + createdAt;
const prewriteManifestFile = prewriteDir + '/manifest.json';
const postwriteManifestFile = postwriteDir + '/manifest.json';
const prewriteFiles = [
  analyzerFile, historyFile, budgetFile, inventoryFile, progressFile, tasksFile, readmeFile,
  handoffFile, debugFile, scriptFile
];
const topicPlans = [
  {
    event_id: 'akb-2008-theater-1000th-performance-and-alumni-return',
    event_family_id: 'akb-2008-theater-1000th-performance-and-alumni-return',
    topic_id: 'akb_2008_theater_1000th_group_milestone',
    event_date: '2008-05-26',
    source_ids: ['AKB15-S740'],
    claim_ids: ['AKB15-C724'],
    basis: 'One shared AKB48 theater-history topic: the manager retrospective dates the 1,000th-performance milestone. Link is year-level group context only, not an as-run cast, individual stage performance, audience attendance, player visit, or contemporaneous awareness.'
  },
  {
    event_id: 'ske48-regional-expansion-project-announced-2008-05-30',
    event_family_id: 'ske48-regional-expansion-project-announced-2008-05-30',
    topic_id: 'akb_2008_ske48_regional_expansion_announcement',
    event_date: '2008-05-30',
    source_ids: ['AKB15-S743'],
    claim_ids: ['AKB15-C729'],
    basis: 'One shared AKB48 group-history topic for the public announcement of the Nagoya/SKE48 regional project. This is not proof that an owner participated, lived in Nagoya, knew the announcement, or joined SKE48.'
  },
  {
    event_id: 'akb-2008-dai-goe-diamond-single-release',
    event_family_id: 'akb-2008-dai-goe-diamond-single-release-family',
    topic_id: 'akb_2008_dai_goe_diamond_numbered_single_release',
    event_date: '2008-10-22',
    source_ids: ['AKB15-S359'],
    claim_ids: ['AKB15-C349'],
    basis: 'One shared AKB48 discography topic for the official 10th single release. It does not assert an owner was selected, recorded, depicted, listened to, purchased the work, attended an event, or knew the release.'
  }
];

function runAnalyzer() {
  return JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
}

function resolvePlans(before) {
  const rows = before.priority_deficits_by_year['2008'];
  assert(rows && rows.rows === 25 && rows.gap_slots === 48, 'H902 expected the source-bounded 2008 baseline of 25 rows / 48 slots.');
  const coverage = read(ch + '/member-year-coverage.json');
  const names = rows.names.map((text) => {
    const split = text.lastIndexOf(':');
    return { name_ja: text.slice(0, split), topic_count: Number(text.slice(split + 1).split('/')[0]) };
  });
  assert(names.length === 25 && new Set(names.map((row) => row.name_ja)).size === 25, 'H902 baseline member list is not 25 unique names.');
  return names.map((entry) => {
    const row = coverage.member_years.find((item) => item.year === 2008 && item.name_ja === entry.name_ja);
    assert(row && row.member_id.startsWith('akb-person:'), 'Missing canonical 2008 member-year for ' + entry.name_ja);
    assert(/^([1-7])期$/.test(row.cohort_label || ''), 'H902 scope is early cohorts 1–7 only; got ' + row.cohort_label + ' for ' + entry.name_ja);
    return {
      member_id: row.member_id,
      member_year_id: row.member_id + '@2008',
      year: 2008,
      name_ja: row.name_ja,
      cohort_label: row.cohort_label,
      existing_topic_count: entry.topic_count,
      target_floor: 5
    };
  });
}

function validateSourcesAndEvents() {
  const sources = read(ms + '/sources.json');
  const claims = read(ms + '/claims.json');
  const events = read(ms + '/events.json');
  for (const plan of topicPlans) {
    const event = events.find((row) => row.id === plan.event_id);
    assert(event && event.event_date === plan.event_date, 'H902 event/date mismatch: ' + plan.event_id);
    assert(plan.source_ids.every((id) => sources.some((row) => row.id === id && (event.source_ids || []).includes(id))),
      'Missing or unlinked source for ' + plan.event_id);
    assert(plan.claim_ids.every((id) => claims.some((row) => row.id === id && (event.claim_ids || []).includes(id))),
      'Missing or unlinked claim for ' + plan.event_id);
    for (const claimId of plan.claim_ids) {
      const claim = claims.find((row) => row.id === claimId);
      assert(plan.source_ids.some((id) => (claim.source_ids || []).includes(id)), 'Claim/source mismatch: ' + claimId);
    }
  }
}

function buildCrosswalk(before, owners) {
  const topics = topicPlans.map((plan) => ({
    event_id: plan.event_id,
    related_event_ids: plan.event_id === 'akb-2008-dai-goe-diamond-single-release' ? ['akb-oogoe-diamond-and-jurina'] : [],
    event_family_id: plan.event_family_id,
    topic_id: plan.topic_id,
    event_date: plan.event_date,
    source_ids: plan.source_ids,
    claim_ids: plan.claim_ids,
    linked_owner_names: owners.map((owner) => owner.name_ja),
    credit_scope: 'cohort_group_context_not_personal_participation',
    source_limit: plan.basis
  }));
  const owner_credits = [];
  for (const plan of topicPlans) {
    for (const owner of owners) {
      owner_credits.push({
        member_id: owner.member_id,
        member_year_id: owner.member_year_id,
        year: 2008,
        name_ja: owner.name_ja,
        cohort_label: owner.cohort_label,
        existing_topic_count: owner.existing_topic_count,
        target_floor: 5,
        after_topic_count: owner.existing_topic_count + topicPlans.length,
        event_id: plan.event_id,
        event_family_id: plan.event_family_id,
        topic_id: plan.topic_id,
        event_date: plan.event_date,
        source_ids: plan.source_ids,
        claim_ids: plan.claim_ids,
        identity_source_ids: [],
        identity_claim_ids: [],
        credit_scope: 'cohort_group_context_not_personal_participation',
        credit_basis: plan.basis
      });
    }
  }
  assert(owner_credits.length === 75, 'H902 must produce exactly 75 unique owner/topic links.');
  assert(new Set(owner_credits.map((row) => row.member_id + '@' + row.topic_id)).size === 75, 'H902 contains duplicate owner/topic links.');
  const deficits = before.priority_deficits_by_year['2008'];
  return {
    schema: 1,
    batch: 'H902',
    created_at: createdAt,
    status: 'research_only_annual_group_context_closeout',
    year: 2008,
    candidate_event_families_reviewed: 3,
    distinct_topics_reviewed: 3,
    distinct_owner_topic_links_added: 75,
    new_sources_added: 0,
    new_claims_added: 0,
    new_central_events_added: 0,
    new_member_events_added: 0,
    new_member_year_rows_added: 0,
    new_event_families_added: 0,
    evidence_scope: 'This bounded 2008 pass attaches three already-documented AKB48 group-history topics to the 25 known H865 early-cohort underfloor member-year rows. These are group-context index links, not evidence of individual participation, selection, performance, travel, attendance, personal awareness, player exposure, purchase, or listening. No new central history record is created.',
    baseline: {
      known_rows: before.baseline.rows,
      rows_meeting_floor: before.baseline.rows_meeting_floor,
      minimum_gap_slots: before.baseline.minimum_assignment_gap_slots,
      preferred_gap_slots: before.baseline.preferred_assignment_gap_slots,
      year_underfloor_rows: deficits.rows,
      year_gap_slots: deficits.gap_slots
    },
    topics,
    owner_credits
  };
}

function addEvidence(row, values) {
  row.evidence ||= [];
  for (const value of values) if (!row.evidence.includes(value)) row.evidence.push(value);
}

function prepend(file, section) {
  const original = fs.readFileSync(path.join(root, file), 'utf8');
  assert(!original.startsWith('# H902') && !original.startsWith('# 最新進度｜H902'), 'H902 header already exists in ' + file);
  writeText(file, section + '\n---\n\n' + original);
}

function updateDocuments(crosswalk) {
  const history = read(historyFile);
  const records = [
    {
      id: 'H127',
      summary: ' H902 attaches the existing 2008-05-26 1,000th-performance milestone to 25 known 2008 early-cohort member-year rows as shared group context only; the full as-run roster and individual/player attendance remain unknown.',
      evidence: [crosswalkFile, reportFile, qaFile]
    },
    {
      id: 'H128',
      summary: ' H902 also indexes the existing 2008-05-30 Nagoya/SKE48 project announcement as shared AKB48 group context for the same 25 annual rows; it does not imply Nagoya residence, individual participation, SKE membership, or awareness.',
      evidence: [crosswalkFile, reportFile, qaFile]
    },
    {
      id: 'H43',
      summary: ' H902 links the already-catalogued 2008-10-22 「大声ダイヤモンド」 release as one shared annual group topic; it is not evidence that every owner was selected, heard or bought the single.',
      evidence: [crosswalkFile, reportFile, qaFile]
    }
  ];
  for (const item of records) {
    const row = history.rows.find((entry) => entry.id === item.id);
    assert(row, 'Missing history matrix row ' + item.id);
    if (!row.research_status.includes('H902')) row.research_status += item.summary;
    addEvidence(row, item.evidence);
  }
  writeJson(historyFile, history);

  const budget = read(budgetFile);
  assert(!budget.latest_2008_annual_group_context_closeout_h902, 'H902 budget entry already exists.');
  budget.latest_2008_annual_group_context_closeout_h902 = {
    id: 'H902',
    status: 'research_only_annual_group_context_closeout',
    year: 2008,
    candidate_event_families_reviewed: 3,
    distinct_topics_reviewed: 3,
    new_sources: 0,
    new_claims: 0,
    new_central_events: 0,
    new_member_events: 0,
    new_member_year_rows: 0,
    new_distinct_event_families: 0,
    owner_links_added: crosswalk.owner_credits.length,
    floor_crossings: 25,
    baseline_known_rows_meeting_floor: '805/1413',
    updated_known_rows_meeting_floor: '830/1413',
    baseline_gap_slots: { minimum: 1116, preferred: 2477 },
    updated_gap_slots: { minimum: 1068, preferred: 2429 },
    year_2008: {
      before: { underfloor_rows: 25, slots: 48 },
      after: { underfloor_rows: 0, slots: 0 },
      after_underfloor_names: []
    },
    denominator_complete: false,
    overall_completion_percent: null,
    runtime_verified: false,
    note: 'Three already-canonical topics (theater 1,000th, SKE48 regional project announcement, and the 10th single 「大声ダイヤモンド」) are shared as annual group-history context across 25 known 2008 early-cohort rows. Credits do not assert that each person was active on every event date, individually participated, was selected/performed, attended, knew the news, or had any player exposure. 2008 known early-cohort reference gaps close in H865; full active-member denominator and historical completeness remain unknown.'
  };
  writeJson(budgetFile, budget);

  const progress = [
    '# 最新進度｜H902（2026-12-01：2008年度團體題材封口）',
    '',
    '## 基線 → 本輪新增 → 實際驗證 → 下一入口',
    '',
    '- **基線：**承接H901，H865為805／1,413列達既知參考線（57.0%）；minimum／preferred gap 1,116／2,477。2008有25列、48槽未達早期期別5題參考線；完整人年分母unknown。',
    '- **本輪新增：**先審2008既有題材，重用3個互不相同的事件家族：劇場1000回、名古屋／SKE48區域計畫公告、第10張單曲「大声ダイヤモンド」發售。新增75筆年度群體脈絡owner links；source、claim、central event、member-event、人年列與event family新增均0。',
    '- **範圍界線：**75筆是索引層的cohort/group context，不是個人出演、被選拔、出席、旅行、購買、聆聽、當時知情或玩家接觸證據；沒有假造完整演出名單。三個題材各只計一次，不拆曲目、中心成員或同一作品的宣傳碎片。',
    '- **實際驗證：**H865由805／1,413升至830／1,413（58.7%）；minimum／preferred gap降至1,068／2,429。2008 known early-cohort underfloor由25列／48槽降至0／0，25列全部跨過5題參考線。全體完整分母及整體完成百分比仍unknown。',
    '- **矩陣/runtime：**history matrix 675列／673 checks、reference-only 55、code-wired 28、runtime 0；playable matrix 187項／1,766驗收條件。研究對帳不代表已接入或實玩。growth-0.124／moments v107／schema 1及凍結0.11、存檔、replay均未改；未跑build、遊戲測試、browser或R15 validator。',
    '- **年度封口：**只關閉目前來源池內2008 H865 early-cohort underfloor bounded pass，不宣稱全體成員名冊或史料窮盡；不再為已達參考線的人年硬補。下一入口另開2009。',
    '',
    '產物：[H902研究稿](docs/research/akb-2008-annual-group-context-closeout-h902.md)、[靜態驗收](docs/qa/h902-2008-annual-closeout-static-acceptance.md)、[owner crosswalk](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h902.json)、掃描與雜湊見output/h902/。'
  ].join('\n');
  const taskSection = [
    '# H902｜2008 annual group-context closeout',
    '',
    '- [x] 以H865當前優先列建立2008 bounded baseline：25列／48槽；完整成員年度分母維持unknown。',
    '- [x] 查重並重用3個既有題材：劇場1000回、SKE48名古屋計畫公告、「大声ダイヤモンド」10th single；沒有拆成重複歌曲／宣傳題。',
    '- [x] 為25個既知早期期別人年新增75筆明確標示的shared group-context連結；不宣稱個人出演、活動出席、當時知情或玩家接觸。',
    '- [x] H865重算：830／1,413達已知參考線；2008 underfloor 25／48→0／0；已知全局gap 1,068／2,429。',
    '- [x] 更新H127／H128／H43 history evidence、年度研究稿、QA、來源索引、budget matrix、進度及交接。',
    '- [x] 完成H902唯讀reconciler與pre/post SHA-256 manifest核對；不改runtime、save、replay或凍結0.11。',
    '- [ ] 下一年度入口：2009；先掃現存mandatory作品／總選及低覆蓋人年，遵循單一年份封口。'
  ].join('\n');
  const readme = [
    '# 最新進度｜H902（2026-12-01：2008年度團體題材封口）',
    '',
    '- 2008批次重用3個已核實群體事件，為25個已知早期期別underfloor member-year加75個group-context links；沒有新事實事件或成員個人出演主張。',
    '- H865已知參考線805／1,413→830／1,413（57.0%→58.7%）；2008年25列／48槽→0列／0槽。完整成員年分母及整體完成率unknown。',
    '- Group context不代表個人出席、被選拔、參與、當時知情或玩家接觸；Runtime、存檔、replay、0.11凍結不變，研究對帳不等於已實玩。',
    '- 下一入口：獨立處理2009年度。',
    '',
    '[H902研究稿](docs/research/akb-2008-annual-group-context-closeout-h902.md)、[靜態驗收](docs/qa/h902-2008-annual-closeout-static-acceptance.md)、[crosswalk](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h902.json)。'
  ].join('\n');
  const handoff = [
    '# H902 handoff｜2008年度group-context pass已封口；下一入口2009',
    '',
    '- H902 reviews exactly three existing 2008 event families: the theater 1,000th-show milestone, the May 30 Nagoya/SKE48 regional-project announcement, and the October 22 10th single 「大声ダイヤモンド」.',
    '- Adds 75 shared year-level group-context owner/topic links across the 25 known H865 early-cohort underfloor 2008 rows. No sources, claims, central events, member-events, member-year rows, or event families were added.',
    '- These links never assert individual participation, selected-member status, performance, attendance, travel, purchase, listening, contemporaneous awareness, or player exposure. No complete as-run roster is inferred.',
    '- H865: 805/1,413→830/1,413 known rows meeting the reference floor (57.0%→58.7%); minimum/preferred gaps 1,116/2,477→1,068/2,429; 2008 underfloor 25 rows/48 slots→0/0. Full member-year denominator and overall completion remain unknown.',
    '- Research-only. Matrix counts remain history675/673, reference-only55, code-wired28, runtime0; playable187/1,766. growth-0.124/moments v107/schema1, frozen .11, save and replay unchanged. No build, gameplay, browser, or R15 tests.',
    '- Read-only reconciliation: node scripts/reconcile-h902-2008-annual-group-context-closeout.mjs; do not repeat --write. See report, QA, crosswalk and output/h902/postwrite-2026-12-01/manifest.json.',
    '- Next annual entry: 2009, mandatory single/election works first, with duplicate-topic checks and low-activity rows left below floor if no distinct sourced topic exists.'
  ].join('\n');
  const debug = [
    '# DEBUG／驗收交接｜H902',
    '',
    '- H902 已套用；不可重跑 --write。唯讀reconciler：node scripts/reconcile-h902-2008-annual-group-context-closeout.mjs。',
    '- 新增腳本把三個既有事件分成三個distinct topic family，要求每個H865 2008 underfloor owner恰有三個唯一group-context link。它先核source／claim／event/date與H865 baseline及after-state。',
    '- H902 output保存prewrite snapshot；postwrite manifest列出本批所有研究／矩陣／交接產物。重新封口前先看兩個manifest，不可覆寫或假定舊雜湊。',
    '- 只允許重跑本批read-only reconciler與 node scripts/analyze-h865-early-cohort-opportunities.mjs；沒有TypeScript、build、unit/game/browser/save-load/replay/R15 validator。',
    '- Runtime、save schema、replay、active growth-0.124/moments v107及凍結0.11均未改。Research-only，不標runtime_verified。'
  ].join('\n');
  const inventory = [
    '# 最新來源使用｜H902（2026-12-01：2008年度群體題材封口）',
    '',
    '- H902沒有新增來源列；沿用已保存來源：AKB15-S740/C724（劇場第1000回）、AKB15-S743/C729（名古屋／SKE48區域計畫公告）、AKB15-S359/C349（「大声ダイヤモンド」發售）。每項已各自核對既有event及source/claim關係。',
    '- 三項只為2008年25個H865早期期別underfloor人年加年度group-context索引。這不是個人出演名冊、會員當時知情、消費或玩家可及的證據。',
    '- [H902研究稿](docs/research/akb-2008-annual-group-context-closeout-h902.md)、[QA](docs/qa/h902-2008-annual-closeout-static-acceptance.md)、[owner crosswalk](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h902.json)。'
  ].join('\n');
  prepend(progressFile, progress);
  prepend(tasksFile, taskSection);
  prepend(readmeFile, readme);
  prepend(handoffFile, handoff);
  prepend(debugFile, debug);
  prepend(inventoryFile, inventory);

  const report = [
    '# H902｜2008年度AKB群體題材封口',
    '',
    '## 範圍與方法',
    '',
    '本批只處理2008，依H865在H901後顯示的25個早期期別underfloor人年列建立bounded pass。目標是把來源已確認、事件家族彼此不同的AKB群體歷史放回當年度成員索引；不把群體事件轉寫成每位成員的個人工作或每位玩家必然經歷的事件。',
    '',
    '沿用三個已存在的事件與來源，不新增事件、來源或主張：',
    '',
    '| 日期 | 團體題材 | 證據和限制 |',
    '| --- | --- | --- |',
    '| 2008-05-26 | AKB48劇場第1000回 | 劇場支配人回顧提供日期與計數里程碑；完整出演名冊、單場觀眾及玩家是否到場仍未知。 |',
    '| 2008-05-30 | 名古屋進出與SKE48區域計畫公告 | 官方公告建立區域企劃公布日；不能推成當天已成立完整劇場活動，也不表示AKB成員／玩家住在名古屋或讀到公告。 |',
    '| 2008-10-22 | 第10張單曲「大声ダイヤモンド」發售 | 唱片公司商品頁確認發售日；本批不把選拔名單、銷量、聆聽或購買推給25個owner。 |',
    '',
    '每項只算一個group-history topic；同一作品不拆中心、team版本、現場或新聞碎片。owner crosswalk中的75筆是資料索引關聯，全部標記 cohort_group_context_not_personal_participation。',
    '',
    '## 可轉成的玩家遭遇方向（尚未接入玩法）',
    '',
    '- 劇場千回可以是老觀眾從回顧文章重讀「場數累積」的紀念，也可以是外地學生在多年後才知道的劇場史；不要求每個玩家趕赴秋葉原。',
    '- SKE48計畫公布可形成對地方據點的好奇、只保存地名、等待下一則可確認消息，或完全略過的分支；地理接觸與知道時間由角色媒體環境決定。',
    '- 「大声ダイヤモンド」可由玩家在唱片行、新聞或同伴談話中首次認識；實際可得性、是否買／聽、選拔成員名單知情與興趣增長均需由後續runtime條件決定，本研究不預設結果。',
    '- 免費保存與略過不受懲罰；晚入坑者可以先遇到作品，再回看舊年表。以上都是玩法設計方向，還不是已實裝遭遇。',
    '',
    '## 覆蓋變化',
    '',
    '- H865：805／1,413→830／1,413個已知人年列達參考線；57.0%→58.7%（只以已知列為分母）。',
    '- 2008 H865早期期別underfloor：25列／48槽→0列／0槽；25列都跨越5題索引參考線。',
    '- 全2008已知成員年度分母仍非完整名冊；短在籍邊界、其他期別以及非priority人年未因此完成。不得把58.7%說成全體史實或遊戲完成率。',
    '- history matrix 675列／673 checks、reference-only55、code-wired28、runtime0；playable matrix 187／1,766。這批沒有runtime接入或實玩驗證。',
    '',
    '## 來源',
    '',
    '- [AKB48官方劇場支配人回顧：劇場第1000回](https://ameblo.jp/akihabara48/entry-10100284742.html)（AKB15-S740/C724）。原頁刊登時間未確認；超過24萬是累計到場估算，不是單場觀眾或獨立人數。',
    '- [AKB48官方Blog：名古屋進出與SKE48計畫公告](https://ameblo.jp/akihabara48/entry-10101506536.html)（AKB15-S743/C729）。公告與後續劇場開幕是不同日期／階段。',
    '- [King Records商品頁：「大声ダイヤモンド」](https://www.kingrecords.co.jp/cs/g/gKIZM-23/)（AKB15-S359/C349）。只確認商品／發售資訊。',
    '- [AKB官方Chronicle](https://www.akb48.co.jp/about/chronicle/)用作年度脈絡；H902不依賴搜尋索引將未列出的成員或場次補成出演。',
    '',
    '## 未完成／邊界',
    '',
    '此處的「年度封口」只表示把本批三個可核團體題材與25個已知underfloor早期期別列對帳完畢。全2008所有類型、完整成員分母、每人逐年2–5個個人工作、玩家接觸、選擇結果與save/replay均未驗；不因H865此批變成0個underfloor就宣稱2008歷史完全或遊戲完成。'
  ].join('\n');
  writeText(reportFile, report + '\n');

  const qa = [
    '# H902 靜態對帳驗收｜2008年度團體題材封口',
    '',
    '- **層級：**research-only static reconciliation；不是runtime、UI、存檔、replay或遊玩驗收。',
    '- **baseline guard：**要求H865 1,413已知列、805達floor、minimum/preferred gap 1,116/2,477、2008有25列／48槽。',
    '- **來源 guard：**三個既有事件的日期、event source、claim source與claim/source交叉關係須存在且對應。H902不新增source、claim或central event。',
    '- **年度 owner guard：**精確取H865 2008優先underfloor name list的25個unique canonical AKB person-years；generation須為1–7期；每人收到三個distinct group topics。',
    '- **去重 guard：**75個member/topic pairs唯一；topic ID各只出現一次於每個owner；不拆同一作品與同一事件的宣傳素材。',
    '- **after-state guard：**H865必須為830/1,413；minimum/preferred gap1,068/2,429；2008 underfloor rows/slots為0/0；25人全跨5題floor。',
    '- **scope guard：**所有credits須為 cohort_group_context_not_personal_participation；不把中央event改成全員cast、不聲稱個人出演、選拔、出席、購買、聆聽、玩家接觸或當時知情。',
    '- **matrix guard：**沿用H127、H128、H43既有history rows；總列數與checks不變，runtime verified仍0。',
    '- **preservation guard：**runtime engine/life/moments、schema 1、save/replay及frozen 0.11均不修改；本批未執行build、遊戲測試、browser或R15驗證器。',
    '- **結果：**由 node scripts/reconcile-h902-2008-annual-group-context-closeout.mjs 唯讀重算並核對。hash與pre/post狀態見 output/h902/。'
  ].join('\n');
  writeText(qaFile, qa + '\n');
}

function validatePostwrite({ finalize = false } = {}) {
  const crosswalk = read(crosswalkFile);
  const sources = read(ms + '/sources.json');
  const claims = read(ms + '/claims.json');
  const events = read(ms + '/events.json');
  const after = runAnalyzer();
  assert(crosswalk.batch === batch && crosswalk.year === 2008 && crosswalk.status === 'research_only_annual_group_context_closeout',
    'H902 crosswalk metadata mismatch.');
  assert(crosswalk.topics.length === 3 && crosswalk.owner_credits.length === 75, 'H902 topic/link count mismatch.');
  assert(new Set(crosswalk.owner_credits.map((row) => row.member_id + '@' + row.topic_id)).size === 75, 'H902 owner/topic link duplication.');
  for (const topic of topicPlans) {
    const event = events.find((row) => row.id === topic.event_id);
    assert(event && event.event_date === topic.event_date, 'H902 event/date changed: ' + topic.event_id);
    assert(topic.source_ids.every((id) => sources.some((row) => row.id === id && (event.source_ids || []).includes(id))), 'H902 source missing: ' + topic.event_id);
    assert(topic.claim_ids.every((id) => claims.some((row) => row.id === id && (event.claim_ids || []).includes(id))), 'H902 claim missing: ' + topic.event_id);
    const rows = crosswalk.owner_credits.filter((row) => row.topic_id === topic.topic_id);
    assert(rows.length === 25 && rows.every((row) => row.event_id === topic.event_id && row.event_date === topic.event_date &&
      row.credit_scope === 'cohort_group_context_not_personal_participation'), 'H902 owner scope mismatch for ' + topic.topic_id);
  }
  assert(new Set(crosswalk.owner_credits.map((row) => row.name_ja)).size === 25, 'H902 must cover 25 distinct early-cohort names.');
  assert(after.baseline.rows === 1413 && after.baseline.rows_meeting_floor === 830 &&
    after.baseline.minimum_assignment_gap_slots === 1068 &&
    after.baseline.preferred_assignment_gap_slots === 2429 &&
    (after.priority_deficits_by_year['2008']?.rows || 0) === 0 &&
    (after.priority_deficits_by_year['2008']?.gap_slots || 0) === 0,
  'H902 H865 after-state mismatch: ' + JSON.stringify(after.baseline) + ' / ' + JSON.stringify(after.priority_deficits_by_year['2008']));
  const matrix = read(historyFile);
  assert(matrix.counts.rows === 675 && matrix.counts.checks === 673 &&
    matrix.counts.reference_study_only === 55 && matrix.counts.code_wired_unverified === 28 &&
    matrix.counts.runtime_verified_contracts === 0, 'H902 matrix counts/status changed.');
  for (const id of ['H127', 'H128', 'H43']) assert(matrix.rows.find((row) => row.id === id)?.evidence.includes(crosswalkFile), 'H902 evidence missing from ' + id);
  const budget = read(budgetFile).latest_2008_annual_group_context_closeout_h902;
  assert(budget && budget.owner_links_added === 75 && budget.floor_crossings === 25 &&
    budget.year_2008.after.underfloor_rows === 0 && budget.year_2008.after.slots === 0, 'H902 budget row mismatch.');
  if (finalize) {
    assert(!exists(postwriteManifestFile), 'H902 postwrite manifest already exists; refusing overwrite.');
    const pre = read(prewriteManifestFile);
    const checks = pre.files.map((item) => {
      const snapshot = path.join(root, prewriteDir, 'files', item.path);
      const snapshotHash = crypto.createHash('sha256').update(fs.readFileSync(snapshot)).digest('hex');
      return { path: item.path, expected_sha256: item.sha256, snapshot_sha256: snapshotHash, match: item.sha256 === snapshotHash };
    });
    assert(checks.every((item) => item.match), 'H902 prewrite snapshot mismatch; refusing finalization.');
    writeJson(scanFile, after);
    const files = [...new Set([...prewriteFiles, crosswalkFile, reportFile, qaFile, scanFile, prewriteManifestFile])];
    writeJson(postwriteManifestFile, {
      batch,
      created_at: createdAt,
      files: files.map((file) => ({ path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) }))
    });
    return { after, prewrite_checks: checks.length, prewrite_mismatches: checks.filter((item) => !item.match).length,
      postwrite_files: files.length };
  }
  return { after };
}

if (exists(crosswalkFile) && !writeMode) {
  const result = validatePostwrite({ finalize: finalizeMode });
  console.log(JSON.stringify({ batch, status: finalizeMode ? 'postwrite_manifest_created' : 'already_applied_read_only_verified',
    no_rewrite: !finalizeMode, ...result }, null, 2));
  process.exit(0);
}

assert(writeMode && !exists(crosswalkFile) && !exists(out), 'Refusing to mutate without a fresh --write or over an existing H902 artifact.');
validateSourcesAndEvents();
const before = runAnalyzer();
assert(before.baseline.rows === 1413 && before.baseline.rows_meeting_floor === 805 &&
  before.baseline.minimum_assignment_gap_slots === 1116 && before.baseline.preferred_assignment_gap_slots === 2477,
'H902 baseline changed; re-evaluate before writing.');
const owners = resolvePlans(before);
const crosswalk = buildCrosswalk(before, owners);
const coverage = read(ch + '/member-year-coverage.json');
for (const owner of owners) {
  const topics = coverage.member_years.find((row) => row.year === 2008 && row.member_id === owner.member_id).counted_topic_ids || [];
  assert(topicPlans.every((plan) => !topics.includes(plan.topic_id)), 'H902 would duplicate a topic for ' + owner.name_ja);
}
fs.mkdirSync(path.join(root, prewriteDir, 'files'), { recursive: true });
const snapshots = prewriteFiles.map((file) => {
  assert(exists(file), 'H902 prewrite file missing: ' + file);
  const snapshot = path.join(root, prewriteDir, 'files', file);
  fs.mkdirSync(path.dirname(snapshot), { recursive: true });
  fs.copyFileSync(path.join(root, file), snapshot);
  return { path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) };
});
writeJson(prewriteManifestFile, { batch, created_at: createdAt, files: snapshots });

writeJson(crosswalkFile, crosswalk);
let analyzerText = fs.readFileSync(path.join(root, analyzerFile), 'utf8');
const h901Decl = "const h901Path = chronology + '/member-year-owner-topic-crosswalk-h901.json';\nconst h901 = fs.existsSync(path.join(root, h901Path)) ? read(h901Path) : null;";
assert(analyzerText.includes(h901Decl), 'H865 analyzer import anchor for H901 not found.');
analyzerText = analyzerText.replace(h901Decl, h901Decl + "\nconst h902Path = chronology + '/member-year-owner-topic-crosswalk-h902.json';\nconst h902 = fs.existsSync(path.join(root, h902Path)) ? read(h902Path) : null;");
const importListAnchor = 'h900, h901].filter(Boolean)';
assert(analyzerText.includes(importListAnchor), 'H865 analyzer crosswalk union anchor not found.');
analyzerText = analyzerText.replace(importListAnchor, 'h900, h901, h902].filter(Boolean)');
writeText(analyzerFile, analyzerText);
updateDocuments(crosswalk);
const after = runAnalyzer();
writeJson(scanFile, after);
const result = validatePostwrite();
console.log(JSON.stringify({ batch, status: 'write_and_internal_reconciliation_passed',
  topics: topicPlans.length, owner_links: crosswalk.owner_credits.length, owners: owners.length,
  newly_added_sources: 0, newly_added_claims: 0, newly_added_events: 0, newly_added_member_events: 0,
  newly_added_member_years: 0, after: result.after.baseline, year_2008: result.after.priority_deficits_by_year['2008'] }, null, 2));




