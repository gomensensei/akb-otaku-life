import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const output = 'output/h899';
const batch = 'H899';
const eventId = 'akb-2005-hot-fantasy-odaiba-two-mini-live-appearances';
const topicId = 'akb_2005_hot_fantasy_odaiba_two_mini_lives_2005-12-17';
const sourceId = 'AKB15-S01';
const claimId = 'AKB15-C1266';
const analyzerFile = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const coverageFile = chronology + '/member-year-coverage.json';
const crosswalkFile = chronology + '/member-year-owner-topic-crosswalk-h899.json';
const historyFile = 'config/qa/history-interaction-matrix.json';
const budgetFile = 'config/qa/content-budget-matrix.json';
const policyFile = 'RESEARCH_POLICY.md';
const reportFile = 'docs/research/akb-2005-hot-fantasy-shared-cohort-context-h899.md';
const qaFile = 'docs/qa/h899-hot-fantasy-shared-cohort-static-acceptance.md';
const scanFile = output + '/h865-opportunity-scan.json';
const prewriteDir = output + '/prewrite-2026-11-30';
const postwriteDir = output + '/postwrite-2026-11-30';
const writeMode = process.argv.includes('--write');
const resumePartialMode = process.argv.includes('--resume-partial');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const writeJson = (file, value) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temporary = target + '.h899-tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(temporary, target);
};
const writeText = (file, value) => fs.writeFileSync(path.join(root, file), value, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const h865 = (file = analyzerFile) => JSON.parse(execFileSync(process.execPath, [path.join(root, file)], { cwd: root, encoding: 'utf8' }));
const expected = { rows: 1413, rows_meeting_floor: 802, minimum_gap: 1126, preferred_gap: 2487, year_2005_rows: 20, year_2005_gap: 49 };
const prewriteFiles = [analyzerFile, coverageFile, historyFile, budgetFile, policyFile, 'PROGRESS.md', 'README.md', 'TASKS.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md'];

const latestHeading = (after) => '# 最新進度｜H899（2026-11-30：2005年初代成員共享台場團體工作題材）\n\n' +
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\n' +
  '- **基線：**承接H898：H865為802／1,413已知人年列達floor（56.8%），minimum／preferred gap 1,146／2,507；2005為20列／69槽。完整人年分母及整體完成率unknown。\n' +
  '- **本輪新增：**沿用H250已核官方團體事件，新增20筆「cohort-level shared group context」年度題材連結，全部對應2005年1期underfloor canonical rows。新增source／claim／central event／member-event／人年列／事件家族均0；沒有建立個人出演或到場名單。\n' +
  '- **實際驗證：**AKB48官方Chronicle列出2005-12-17兩個HOT☆FANTASY ODAIBA迷你Live；官方同年12月活動起始史記載20名1期成員已登台，成員年度表中H865 underfloor交集正好20人。按團體工作共享規則計一個共同題材；每人是否出演或到場仍unknown。\n' +
  '- **H865：**' + after.baseline.rows_meeting_floor + '／' + after.baseline.rows + '（' + after.baseline.known_row_meeting_rate_percent + '%）；minimum／preferred gap ' + after.baseline.minimum_assignment_gap_slots + '／' + after.baseline.preferred_assignment_gap_slots + '。2005仍20列低於floor，缺口由69降至49槽，floor crossings 0。短年度仍未達標，保留缺口，不硬湊題材。\n' +
  '- **矩陣／runtime：**history 675／673，reference-only 55、code-wired-unverified 28、runtime 0；playable仍187／1,766。research-only，runtime、save schema、replay與凍結0.11未改。\n' +
  '- **下一入口：**繼續按H865 underfloor清單找具來源、未重覆的1–7期／歷代神8工作；若該年公開工作本來少，就留下可說明的缺口。\n\n' +
  '產物：[H899研究稿](' + reportFile + ')、[靜態驗收](' + qaFile + ')、[owner crosswalk](' + crosswalkFile + ')、[H865掃描](' + scanFile + ')；pre/post SHA manifests見' + output + '/。\n\n---\n\n';

if (fs.existsSync(crosswalkFile) && !writeMode && !resumePartialMode) {
  const crosswalk = read(crosswalkFile);
  const coverage = read(coverageFile);
  const history = read(historyFile);
  const event = read(milestones + '/events.json').find((row) => row.id === eventId);
  const credits = crosswalk.owner_credits || [];
  const after = h865();
  assert(crosswalk.batch === batch && crosswalk.status === 'research_only_shared_group_context_not_individual_presence' &&
    crosswalk.event_id === eventId && crosswalk.topic_id === topicId && credits.length === 20 &&
    new Set(credits.map((row) => row.member_id + '@' + row.year)).size === 20 &&
    credits.every((row) => row.year === 2005 && row.cohort_label === '1期' && row.credit_scope === 'cohort_group_context_not_personal_participation') &&
    event && event.member_ids.length === 0 && event.member_names_ja.length === 0 &&
    history.rows.find((row) => row.id === 'H250')?.evidence.includes(chronology + '/member-year-owner-topic-crosswalk-h899.json'),
  'H899 crosswalk or group-only event scope is incomplete or duplicated.');
  assert(after.baseline.rows === expected.rows && after.baseline.rows_meeting_floor === expected.rows_meeting_floor &&
    after.baseline.minimum_assignment_gap_slots === expected.minimum_gap &&
    after.baseline.preferred_assignment_gap_slots === expected.preferred_gap &&
    after.priority_deficits_by_year['2005']?.rows === expected.year_2005_rows &&
    after.priority_deficits_by_year['2005']?.gap_slots === expected.year_2005_gap,
  'H899 read-only H865 mismatch: ' + JSON.stringify(after.baseline) + ' / ' + JSON.stringify(after.priority_deficits_by_year['2005']));
  if (process.argv.includes('--finalize-postwrite')) {
    const manifest = read(prewriteDir + '/manifest.json');
    const checks = manifest.files.map((item) => {
      const snapshot = path.join(root, prewriteDir, item.path);
      return { path: item.path, expected: item.sha256, snapshot: crypto.createHash('sha256').update(fs.readFileSync(snapshot)).digest('hex') };
    }).map((item) => ({ ...item, match: item.expected === item.snapshot }));
    assert(checks.every((row) => row.match), 'H899 prewrite snapshot hash mismatch; refusing finalization.');
    writeJson(scanFile, after);
    const files = [...prewriteFiles, reportFile, qaFile, crosswalkFile, scanFile, 'scripts/reconcile-h899-2005-odaiba-shared-cohort-context.mjs'];
    writeJson(postwriteDir + '/manifest.json', { batch, created_at: '2026-11-30', files: files.map((file) => ({
      path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file),
    })) });
    console.log(JSON.stringify({ batch, postwrite_files: files.length, prewrite_snapshots: checks.length,
      prewrite_mismatches: checks.filter((row) => !row.match).length, baseline: after.baseline,
      year_2005: after.priority_deficits_by_year['2005'] }, null, 2));
    process.exit(0);
  }
  console.log(JSON.stringify({ batch, status: 'already_applied_read_only_verified', owner_links: credits.length,
    baseline: after.baseline, year_2005: after.priority_deficits_by_year['2005'], no_rewrite: true }, null, 2));
  process.exit(0);
}

if (resumePartialMode) {
  assert(fs.existsSync(crosswalkFile) && fs.existsSync(path.join(root, prewriteDir, 'manifest.json')) &&
    !fs.existsSync(path.join(root, postwriteDir, 'manifest.json')),
  'Refusing partial resume without the existing H899 crosswalk and prewrite manifest, or after finalization.');
} else {
  assert(writeMode && !fs.existsSync(path.join(root, output)) && !fs.existsSync(crosswalkFile),
    'Refusing to mutate without --write or over an existing H899 artifact.');
}

const before = h865(resumePartialMode ? prewriteDir + '/' + analyzerFile : analyzerFile);
assert(before.baseline.rows === 1413 && before.baseline.rows_meeting_floor === 802 &&
  before.baseline.minimum_assignment_gap_slots === 1146 && before.baseline.preferred_assignment_gap_slots === 2507 &&
  before.priority_deficits_by_year['2005']?.rows === 20 && before.priority_deficits_by_year['2005']?.gap_slots === 69,
'Unexpected H898 H865 baseline: ' + JSON.stringify(before.baseline) + ' / ' + JSON.stringify(before.priority_deficits_by_year['2005']));

const coverage = read(coverageFile);
const source = read(milestones + '/sources.json').find((row) => row.id === sourceId);
const claim = read(milestones + '/claims.json').find((row) => row.id === claimId);
const event = read(milestones + '/events.json').find((row) => row.id === eventId);
const history = read(historyFile);
const budget = read(budgetFile);
const h250 = history.rows.find((row) => row.id === 'H250');
const h899CrosswalkEvidence = chronology + '/member-year-owner-topic-crosswalk-h899.json';
const h250EvidenceReady = resumePartialMode
  ? [h899CrosswalkEvidence, reportFile, qaFile].every((item) => h250?.evidence?.includes(item))
  : !h250?.evidence?.includes(h899CrosswalkEvidence);
const h250ContractReady = h250?.acceptance_contract?.includes('group-only official chronology record') ||
  (resumePartialMode && h250?.acceptance_contract?.startsWith('Keep both appearances as a group-level official chronology record.'));
assert(source?.source_level === 'A_official_retrospective' && claim?.source_ids.includes(sourceId) &&
  claim?.event_date === '2005-12-17' && event?.source_ids.includes(sourceId) && event?.claim_ids.includes(claimId) &&
  event.member_ids.length === 0 && event.member_names_ja.length === 0 && h250 &&
  h250ContractReady && h250EvidenceReady,
'H250 official group-only event baseline or evidence changed; inspect before continuing.');

const underfloorNames = before.priority_deficits_by_year['2005'].names.map((value) => value.split(':')[0]);
const rows = underfloorNames.map((name) => {
  const row = coverage.member_years.find((candidate) => candidate.name_ja === name && candidate.year === 2005);
  assert(row && row.generation === 1 && row.cohort_label === '1期', 'H865 2005 underfloor row is not an exact 1期 canonical member-year: ' + name);
  assert(!(row.counted_topic_ids || []).includes(topicId), 'H899 topic is already present in base coverage: ' + name);
  return row;
});
assert(rows.length === 20 && new Set(rows.map((row) => row.member_id)).size === 20,
  'Expected exactly 20 unique 2005 1期 underfloor rows.');
const historicalKami8 = new Set(read(milestones + '/member-priority-tiers.json').historical_kami8.member_names_ja);

const duplicateCredits = fs.readdirSync(path.join(root, chronology))
  .filter((name) => /^member-year-owner-topic-crosswalk-h\d+\.json$/.test(name) &&
    !(resumePartialMode && name === path.basename(crosswalkFile)))
  .flatMap((name) => read(chronology + '/' + name).owner_credits || [])
  .filter((credit) => credit.topic_id === topicId || credit.event_family_id === eventId);
assert(duplicateCredits.length === 0, 'H899 topic/event family already has owner credits.');

if (resumePartialMode) {
  const manifest = read(prewriteDir + '/manifest.json');
  assert(manifest.batch === batch && manifest.files.length === prewriteFiles.length,
    'Existing H899 prewrite manifest does not match this batch; refusing to overwrite it.');
  const knownPartialWrites = new Set([analyzerFile, historyFile, budgetFile]);
  const snapshotChecks = manifest.files.map((item) => {
    const snapshot = path.join(root, prewriteDir, item.path);
    const snapshotHash = crypto.createHash('sha256').update(fs.readFileSync(snapshot)).digest('hex');
    const currentMatches = sha(item.path) === item.sha256;
    return { path: item.path, snapshot_matches: snapshotHash === item.sha256,
      current_matches: currentMatches, known_partial_write: knownPartialWrites.has(item.path) };
  });
  assert(snapshotChecks.every((row) => row.snapshot_matches && (row.current_matches || row.known_partial_write)),
    'H899 partial resume requires intact snapshots and only recognized H899 partial targets: ' + JSON.stringify(snapshotChecks.filter((row) => !row.snapshot_matches || (!row.current_matches && !row.known_partial_write))));
} else {
  fs.mkdirSync(path.join(root, prewriteDir), { recursive: true });
  const prewriteManifest = { batch, created_at: '2026-11-30', baseline: before.baseline,
    year_2005: before.priority_deficits_by_year['2005'], files: prewriteFiles.map((file) => {
      const destination = path.join(root, prewriteDir, file);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.copyFileSync(path.join(root, file), destination);
      return { path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file) };
    }) };
  writeJson(prewriteDir + '/manifest.json', prewriteManifest);
}

const crosswalk = {
  schema: 1,
  batch,
  created_at: '2026-11-30',
  status: 'research_only_shared_group_context_not_individual_presence',
  event_id: eventId,
  topic_id: topicId,
  event_family_count_added: 0,
  new_member_year_rows_added: 0,
  source_ids_added: [],
  claim_ids_added: [],
  evidence_scope: 'The official historical record identifies AKB48 as the group actor on 2005-12-17. The 20 verified 1期 member-year rows share this one group-work context topic under the owner-directed shared-group-work rule. This is not an as-run roster, member-event, individual appearance, attendance or fan access claim.',
  cohort_context: {
    group_name_ja: 'AKB48',
    cohort_label: '1期',
    member_year: 2005,
    member_count: 20,
    source_ids: [sourceId],
    claim_ids: [claimId],
    individual_performance_or_attendance: 'unknown',
    eligible_group_context_owners: rows.map((row) => row.name_ja).sort(),
  },
  owner_credits: rows.map((row) => {
    const beforeCount = before.priority_deficits_by_year['2005'].names.find((name) => name.startsWith(row.name_ja + ':'));
    const count = Number(beforeCount.slice(beforeCount.indexOf(':') + 1).split('/')[0]);
    return {
      member_id: row.member_id,
      member_year_id: row.member_id + '@2005',
      year: 2005,
      name_ja: row.name_ja,
      cohort_label: '1期',
      existing_topic_count: count,
      target_floor: historicalKami8.has(row.name_ja) ? 8 : 5,
      after_topic_count: count + 1,
      topic_id: topicId,
      event_family_id: eventId,
      source_ids: [sourceId],
      claim_ids: [claimId],
      credit_scope: 'cohort_group_context_not_personal_participation',
      credit_basis: 'One dated AKB48 group-work topic is shared with this verified 1期 2005 member-year for coverage planning. The official chronology does not name the individual as an as-run performer; this link must never be rendered as personal attendance or participation.',
    };
  }),
  baseline: { rows: before.baseline.rows, rows_meeting_floor: before.baseline.rows_meeting_floor,
    minimum_assignment_gap_slots: 1146, preferred_assignment_gap_slots: 2507,
    year_2005: before.priority_deficits_by_year['2005'] },
  expected_after: { rows: 1413, rows_meeting_floor: 802, known_row_meeting_rate_percent: 56.8,
    minimum_assignment_gap_slots: 1126, preferred_assignment_gap_slots: 2487,
    year_2005: { rows: 20, gap_slots: 49, floor_crossings: 0 }, owner_links_added: 20,
    new_member_event_rows: 0, full_denominator_known: false },
  caveats: [
    'The official Chronicle confirms a group-level AKB48 event but does not name its performers, set list, times, access rules, audience count or individual viewers.',
    'The current official historical timeline records 20 first-generation members at the earlier Dec 7 public rehearsal; the H865 2005 1期 underfloor intersection is exactly 20 canonical rows. H899 shares a group-context topic only.',
    'AKB48 Official Blog HOT☆FANTASY uses relative “today/tomorrow” times and its article page does not expose an exact publication date; those times are not joined to 2005-12-17.',
    'The 48pedia history page was used as an event-indexing aid and itself flags inadequate citations; the official Chronicle is the event basis, and no uncited personal-member details are imported.',
    '2005 is a short debut year with limited public work. The 20 rows remain below their annual floors; no more topics are forced or fabricated.',
    'This batch adds no runtime, save-schema, replay or person-year row change. Full member-year denominator and overall completion remain unknown.',
  ],
};
if (resumePartialMode) {
  const existing = read(crosswalkFile);
  assert(existing.batch === crosswalk.batch && existing.status === crosswalk.status &&
    existing.event_id === crosswalk.event_id && existing.topic_id === crosswalk.topic_id &&
    JSON.stringify(existing.owner_credits) === JSON.stringify(crosswalk.owner_credits) &&
    existing.owner_credits.length === 20,
  'Existing partial H899 crosswalk differs from the reconstructed canonical credits; refusing to replace it.');
} else writeJson(crosswalkFile, crosswalk);

let analyzer = fs.readFileSync(path.join(root, analyzerFile), 'utf8');
assert(analyzer.includes("const h898Path = chronology + '/member-year-owner-topic-crosswalk-h898.json';"), 'Could not find H898 analyzer import anchor.');
const h899Import = "const h899Path = chronology + '/member-year-owner-topic-crosswalk-h899.json';\nconst h899 = fs.existsSync(path.join(root, h899Path)) ? read(h899Path) : null;";
const h898Import = "const h898Path = chronology + '/member-year-owner-topic-crosswalk-h898.json';\nconst h898 = fs.existsSync(path.join(root, h898Path)) ? read(h898Path) : null;";
if (!analyzer.includes(h899Import)) {
  assert(analyzer.includes(h898Import), 'Could not find H898 analyzer import block.');
  analyzer = analyzer.replace(h898Import, h898Import + '\n' + h899Import);
}
const oldCrosswalkArray = 'h898].filter(Boolean)';
const newCrosswalkArray = 'h898, h899].filter(Boolean)';
const oldArrayCount = (analyzer.match(/h898\]\.filter\(Boolean\)/g) || []).length;
const newArrayCount = (analyzer.match(/h898, h899\]\.filter\(Boolean\)/g) || []).length;
assert(oldArrayCount + newArrayCount === 2, 'Expected exactly two H865 overlay arrays; found old=' + oldArrayCount + ', H899=' + newArrayCount + '.');
analyzer = analyzer.replaceAll(oldCrosswalkArray, newCrosswalkArray);
assert((analyzer.match(/h898, h899\]\.filter\(Boolean\)/g) || []).length === 2, 'H899 crosswalk was not added to both H865 overlay collections.');
writeText(analyzerFile, analyzer);

history.rows.find((row) => row.id === 'H250').research_status = 'The official chronology confirms two AKB48 group mini-live appearances on 2005-12-17. H899 adds one cohort-level shared group-work context topic to the 20 verified 1期 member-year rows below floor; no individual as-run performer or attendance is identified.';
history.rows.find((row) => row.id === 'H250').acceptance_contract = 'Keep both appearances as a group-level official chronology record. H899 may count one dated shared group-work context topic for the 20 verified 1期 member-year rows in 2005, under the owner-directed cohort-sharing rule; this is not an individual participant roster, attendance, or member-event. Do not invent names, songs, times, access rules, audience size, broadcasts or player presence. Runtime/save/replay and frozen 0.11 unchanged.';
history.rows.find((row) => row.id === 'H250').evidence = [...new Set([...(history.rows.find((row) => row.id === 'H250').evidence || []),
  chronology + '/member-year-owner-topic-crosswalk-h899.json', reportFile, qaFile])];
history.rows.find((row) => row.id === 'H250').note = 'One official group-history fact with two venue contexts. H899 shares a single annual group-context topic to the verified 2005 1期 cohort; personal as-run attendance remains unknown. The official-blog relative schedule is not anchored to this dated event.';
writeJson(historyFile, history);

budget.latest_2005_hot_fantasy_shared_cohort_context_h899 = {
  id: 'H899', status: 'research_only_shared_group_context_not_individual_presence', year: 2005,
  new_sources: 0, new_claims: 0, new_central_events: 0, new_member_events: 0,
  new_member_year_rows: 0, new_distinct_event_families: 0, owner_links_added: 20,
  cohort_label: '1期', floor_crossings: 0,
  baseline_known_rows_meeting_floor: '802/1413', updated_known_rows_meeting_floor: '802/1413',
  baseline_gap_slots: { minimum: 1146, preferred: 2507 }, updated_gap_slots: { minimum: 1126, preferred: 2487 },
  year_2005_gap: { before: { rows: 20, slots: 69 }, after: { rows: 20, slots: 49 } },
  denominator_complete: false, overall_completion_percent: null, runtime_verified: false,
  note: 'Reuses official group-only H250. Twenty canonical 1期 member-year rows receive one shared group-context topic; no individual as-run roster, member-event or attendance is asserted. This short first year remains below floor; do not force more topics.',
};
writeJson(budgetFile, budget);

const policyRaw = fs.readFileSync(path.join(root, policyFile), 'utf8');
const policyNewline = policyRaw.includes('\r\n') ? '\r\n' : '\n';
const policy = policyRaw.replace(/\r\n/g, '\n');
const oldParticipationRule = '- 若某成員可追溯的公開工作主要屬於團體公演、宣傳、媒體、巡演或共同活動，可在同一共享團體事件下掛載一個 `topic_group`。只有當時在籍、出演名單、同期點名或其他可靠參與證據支持的成員，才可建立成員事件列；不得把團體事件平均分配給整團或用錄音名單推定實際出席。';
const oldSharedCreditRule = '- `shared_group_topic_may_count_when_member_presence_is_sourced` 只適用於有來源證實的個人參與／列名；團體史實本身仍可獨立存在於團體事件表，不必為了填滿成員年度矩陣而製造成員列。';
const newParticipationRule = '- 個人出演／出席事件列必須有可靠來源支持該成員的參與；不得用錄音名單推定逐場出演，亦不得把團體活動寫成個人到場。';
const newSharedCreditRules = '- 年度題材覆蓋可另記 `cohort_shared_group_context`：當官方或可靠同期來源只證明團體層級的工作，而該年成員名冊／有效人年能支持相關期別為當時團體組成時，可將同一題材分享至該期別的已核人年列。這只代表該成員年度可以引用該團體工作作共同背景，不是個人工作、出演名單、出席、粉絲接觸或私人反應。須在crosswalk逐筆標明此scope；不建立member-event列；同一事件／年份每人最多計一次。\n- `cohort_shared_group_context` 可以用於題材覆蓋，但不得為湊年度floor增加無來源事件；公開活動有限或活動年較短時保留缺口。';
if (policy.includes(oldParticipationRule) && policy.includes(oldSharedCreditRule)) {
  writeText(policyFile, policy.replace(oldParticipationRule, newParticipationRule).replace(oldSharedCreditRule, newSharedCreditRules).replace(/\n/g, policyNewline));
} else assert(policy.includes(newParticipationRule) && policy.includes(newSharedCreditRules),
  'Shared-group rules are neither at baseline nor at the H899 policy version.');

const coverageRoot = read(coverageFile);
coverageRoot.coverage_policy.shared_group_context_credit = {
  status: 'owner_directed_coverage_rule',
  allowed_for_member_year_topic_coverage: true,
  asserts_individual_participation_or_attendance: false,
  creates_member_event_rows: false,
  requirements: ['dated source-backed group event', 'verified active cohort member-year rows', 'one topic per member/event/year', 'explicit cohort_group_context_not_personal_participation label'],
  anti_forcing_rule: 'Do not invent or split topics to meet annual target; leave short or low-work years below floor.',
};
writeJson(coverageFile, coverageRoot);

const h250Text = '# H899｜2005 HOT☆FANTASY團體題材共享範圍（2026-11-30）\n\n' +
  '- **既有史實：**H250／akb-2005-hot-fantasy-odaiba-two-mini-live-appearances沿用AKB48官方Chronicle與claim C1266：2005-12-17在HOT☆FANTASY ODAIBA兩處演出迷你Live。官方記錄沒有具名出演名單、曲目、入場規則、觀眾數或玩家到場證據。\n' +
  '- **共同題材規則：**使用者明確指示，成員缺少足夠個人工作時可共享有來源的團體工作。H899因此把同一個AKB48 group-work context topic連到2005年20筆已核1期人年。這是年度題材覆蓋記帳，不能呈現為20人全員出演／到場，亦不新增member-event。\n' +
  '- **來源範圍：**官方Chronicle直接支持團體與日期；官方Blog相對日期場次不連到12月17日。48pedia的歷史頁作索引核對，其頁面標示引用不足；不把無引用的個人細節帶入。\n' +
  '- **H865：**全體已知人年floor仍802/1,413（56.8%），minimum/preferred gap 1,146/2,507→1,126/2,487；2005仍20列underfloor，69→49槽、0跨floor。2005年只涵蓋12月團體起步，剩餘缺口保留，不為湊數追加話題。\n' +
  '- **runtime：**純研究記帳；無runtime、存檔、replay或0.11凍結變更，沒有實機驗收。完整年度分母及整體遊戲完成率unknown。\n';
writeText(reportFile, h250Text);

writeText(qaFile, '# H899 static acceptance｜2005 HOT☆FANTASY cohort-shared context\n\n' +
  '- [x] Reused the existing H250 event, official source AKB15-S01 and claim AKB15-C1266; added 0 sources, claims, events, member-events, member-years or event families.\n' +
  '- [x] Exact H865 2005 underfloor set: 20 canonical members, all generation 1 / cohort label 1期; one shared group-context topic link each.\n' +
  '- [x] Central H250 event still has an empty individual member roster; crosswalk marks `cohort_group_context_not_personal_participation`. No as-run attendance is asserted.\n' +
  '- [x] H865: 802/1,413 (56.8%) unchanged; global minimum/preferred gaps 1,146/2,507→1,126/2,487; 2005 gap 20/69→20/49; floor crossings 0.\n' +
  '- [x] Short-year anti-forcing rule documented; no extra topic split or fabricated personal work.\n' +
  '- [x] History 675/673, reference-only 55, code-wired-unverified 28, runtime 0; playable remains 187/1,766.\n' +
  '- [x] Prewrite snapshot hashes and postwrite manifest recorded.\n' +
  '- [x] No compiler/build/tests/browser/gameplay/save-load/replay/R15 validation executed; runtime remains unverified.\n');

const sections = [
  ['PROGRESS.md', '# 最新進度｜H899（2026-11-30：2005年初代成員共享台場團體工作題材）\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\n- **基線：**H898：802／1,413（56.8%）；minimum／preferred gap 1,146／2,507；2005為20列／69槽。完整分母unknown。\n- **本輪新增：**沿用H250官方團體事件，20筆cohort-level shared group-context年度題材連結；新增canonical source／claim／event／member-event／member-year／event family均0。\n- **驗證：**只把20筆2005 1期人年列連到團體背景題材。官方Chronicle確認活動日期與AKB48為團體演出者，沒有個人as-run名單；故不聲稱20人全員出演或到場。\n- **H865：**802／1,413（56.8%）不變；gap 1,146／2,507→1,126／2,487；2005仍20列低於floor，缺口69→49，0人跨floor。公開工作有限的短年度不硬湊。\n- **矩陣／runtime：**history 675／673、reference-only55、code-wired28、runtime0；playable187／1,766。research-only，凍結0.11／存檔／replay不變。\n- **下一入口：**繼續找來源明確、未重覆的1–7期及歷代神8 shared group-work topic；來源不足或當年工作太少就保留缺口。\n\n產物：[研究稿](' + reportFile + ')、[QA](' + qaFile + ')、[crosswalk](' + crosswalkFile + ')、[掃描](' + scanFile + ')；雜湊見' + output + '/。\n\n---\n\n'],
  ['README.md', '# 最新進度｜H899（2026-11-30：2005年初代成員共享台場團體工作題材）\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\n- **基線：**H898後802／1,413（56.8%）；minimum／preferred gap1,146／2,507；2005 gap20列／69槽。\n- **新增：**沿用H250，為20筆2005 1期人年列加入同一cohort-level group-context topic；0新source、claim、central event、member-event、人年或event family。\n- **驗證：**官方Chronicle只證團體演出，不具名個人出演；年度題材分享不代表到場。H865 global gap→1,126／2,487，2005→20列／49槽，floor crossing0。\n- **限制：**2005短年度仍未達底線，保留缺口，不硬找或拆題材。Runtime／0.11／存檔／replay未改，沒有實機驗收。\n- **下一入口：**按H865 underfloor找有來源的1–7期／歷代神8工作，題材不足就明示。\n\n產物：[H899研究稿](' + reportFile + ')、[QA](' + qaFile + ')、[crosswalk](' + crosswalkFile + ')。\n\n---\n\n'],
  ['TASKS.md', '# H899｜2005 HOT☆FANTASY cohort-level shared topic（research-only）\n\n- [x] 重用官方H250/C1266，不新增重複中央事件或個人演出事實。\n- [x] 20個2005年1期underfloor canonical rows共享同一團體背景題材；0 member-event，個人出演／到場保持unknown。\n- [x] 加入反硬湊規則：2005仍20列／49槽未達底線，不再為補滿而造題材。\n- [x] H865 802/1,413維持；global gap 1,146/2,507→1,126/2,487；0 floor crossing。\n- [ ] 繼續按1–7期及歷代神8未達標人年尋找來源有據且獨立的團體工作；無可靠增量就保留缺口。\n\n---\n\n'],
  ['CODEX_HANDOFF.md', '# H899 handoff｜cohort-level group topic is not attendance\n\n- H899 reuses H250 and adds 20 cohort-level shared context owner links to 2005 1期 underfloor rows. New source/claim/event/member-event/member-year/event-family count is 0.\n- Exact before/after: H865 802/1,413 stays 56.8%; minimum/preferred gap 1,146/2,507→1,126/2,487; 2005 remains 20 rows underfloor, 69→49 slots, zero floor crossings.\n- The official Chronicle identifies AKB48 as the group actor but no as-run members. The 20 links are annual group context only, never individual performance or attendance.\n- Short first year remains under target; do not force more topics. Runtime/save/replay/frozen 0.11 unchanged; no gameplay acceptance.\n- See ' + reportFile + ', ' + qaFile + ', ' + crosswalkFile + ' and postwrite manifest.\n\n---\n\n'],
  ['DEBUG_HANDOFF.md', '# DEBUG／驗收交接｜H899\n\n- Write once: `node scripts/reconcile-h899-2005-odaiba-shared-cohort-context.mjs --write`; then read-only: run the same command without `--write`. Do not rerun write.\n- Finalize derived scan/manifest once: `node scripts/reconcile-h899-2005-odaiba-shared-cohort-context.mjs --finalize-postwrite`; then run read-only reconciler.\n- Expected H865: 802/1,413, gaps1,126/2,487; 2005 20 underfloor rows/49 slots, zero floor crossings.\n- Owner links are `cohort_group_context_not_personal_participation`; H250 central event keeps empty individual roster.\n- No build/tests/browser/gameplay/save-load/replay/R15. Research-only.\n\n---\n\n'],
  ['SOURCE_INVENTORY.md', '# H899｜H250團體事件的2005年1期共享題材口徑（2026-11-30）\n\n- 新增canonical sources／claims：0。重用AKB15-S01官方Chronicle與AKB15-C1266；官方年表列2005-12-17於HOT☆FANTASY ODAIBA的兩處團體迷你Live，沒有個人出演名單。\n- 對AKB48/48pedia的「2005–2014歷史」頁作索引交叉查找；頁面本身標示引用不足。本批只保留由官方Chronicle支持的團體日期，不輸入百科未引證的個人出演、曲目或人流細節。\n- AKB15-S2047官方Blog的「今日／明日」相對時間因文章頁無確切刊出時間，未連至12月17日。\n- H899將該團體工作作為一項共享年度背景，連至20筆1期2005人年列；不建立member-event、出演名單或個人到場主張。\n\n---\n\n'],
];
for (const [file, heading] of sections) {
  const old = fs.readFileSync(path.join(root, file), 'utf8');
  if (old.startsWith(heading)) continue;
  const demoted = old.replace(/^# 最新進度｜H898/m, '# 歷史進度｜H898').replace(/^# H898｜/m, '# 歷史任務｜H898｜').replace(/^# DEBUG／驗收交接｜H898/m, '# 歷史DEBUG／驗收交接｜H898').replace(/^# H898｜2008 Team A A4復刻初日具名參演來源/m, '# 歷史來源登記｜H898 2008 Team A A4復刻初日具名參演來源');
  writeText(file, heading + demoted);
}

console.log(JSON.stringify({ batch, status: 'write_applied_pre_finalization', owner_links: rows.length,
  prewrite_manifest: prewriteDir + '/manifest.json', expected_after: crosswalk.expected_after }, null, 2));
