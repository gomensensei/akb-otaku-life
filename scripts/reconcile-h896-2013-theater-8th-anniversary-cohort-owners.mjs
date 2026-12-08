import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const output = 'output/h896';
const batch = 'H896';
const eventId = 'akb-2013-theater-8th-anniversary-performance-2013-12-08';
const topicId = '2013_akb_theater_8th_anniversary_cohort_relay';
const sourceId = 'AKB15-S2414';
const claimId = 'AKB15-C2411';
const sourceUrl = 'https://girlsnews.tv/akb/120190?amp=1';
const analyzer = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const sourceFile = milestones + '/sources.json';
const claimFile = milestones + '/claims.json';
const eventFile = milestones + '/events.json';
const memberEventFile = milestones + '/member-events.json';
const coverageFile = chronology + '/member-year-coverage.json';
const crosswalkFile = chronology + '/member-year-owner-topic-crosswalk-h896.json';
const historyMatrixFile = 'config/qa/history-interaction-matrix.json';
const budgetFile = 'config/qa/content-budget-matrix.json';
const sourceInventoryFile = 'SOURCE_INVENTORY.md';
const reportFile = 'docs/research/akb-2013-theater-8th-anniversary-cohort-owner-expansion-h896.md';
const qaFile = 'docs/qa/h896-theater-8th-anniversary-cohort-static-acceptance.md';
const scanFile = output + '/h865-opportunity-scan.json';
const scriptFile = 'scripts/reconcile-h896-2013-theater-8th-anniversary-cohort-owners.mjs';
const prewriteDir = output + '/prewrite-2026-11-30';
const postwriteDir = output + '/postwrite-2026-11-30';
const writeMode = process.argv.includes('--write');

const ownerSpecs = [
  { name: '岩佐美咲', generation: 7, count: 3, floor: 5, song: 'そばかすのキス' },
  { name: '前田亜美', generation: 7, count: 3, floor: 5, song: 'そばかすのキス' },
  { name: '松井咲子', generation: 7, count: 4, floor: 5, song: 'そばかすのキス' },
  { name: '鈴木まりや', generation: 7, count: 1, floor: 5, song: 'そばかすのキス' },
  { name: '佐藤すみれ', generation: 7, count: 2, floor: 5, song: 'そばかすのキス' },
  { name: '野中美郷', generation: 6, count: 2, floor: 5, song: '春が来るまで' },
  { name: '宮崎美穂', generation: 5, count: 1, floor: 5, song: '君が教えてくれた' },
  { name: '内田眞由美', generation: 5, count: 1, floor: 5, song: '君が教えてくれた' },
  { name: '倉持明日香', generation: 4, count: 4, floor: 5, song: '涙の湘南' },
  { name: '大家志津香', generation: 4, count: 2, floor: 5, song: '涙の湘南' },
  { name: '佐藤亜美菜', generation: 4, count: 2, floor: 5, song: '涙の湘南' },
  { name: '田名部生来', generation: 3, count: 1, floor: 5, song: 'ワッショイB！' },
  { name: '渡辺麻友', generation: 3, count: 4, floor: 8, song: 'ワッショイB！' },
  { name: '片山陽加', generation: 3, count: 3, floor: 5, song: 'ワッショイB！' },
  { name: '梅田彩佳', generation: 2, count: 4, floor: 5, song: 'くるくるぱー' },
  { name: '小林香菜', generation: 2, count: 1, floor: 5, song: 'くるくるぱー' },
];

const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temporary = target + '.h896-tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(temporary, target);
};
const writeText = (file, value) => fs.writeFileSync(path.join(root, file), value, 'utf8');
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const h865 = () => JSON.parse(execFileSync(process.execPath, [path.join(root, analyzer)], { cwd: root, encoding: 'utf8' }));

if (fs.existsSync(crosswalkFile) && !writeMode) {
  const crosswalk = read(crosswalkFile);
  const sources = read(sourceFile);
  const claims = read(claimFile);
  const events = read(eventFile);
  const memberEvents = read(memberEventFile);
  const matrix = read(historyMatrixFile);
  const owners = crosswalk.owner_credits || [];
  const event = events.find((row) => row.id === eventId);
  const links = memberEvents.filter((row) => row.topic_group === topicId && row.related_event_id === eventId);
  assert(crosswalk.batch === batch && owners.length === 16 && links.length === 16 &&
    ownerSpecs.every((owner) => links.filter((row) => row.member_name_ja === owner.name).length === 1) &&
    sources.filter((row) => row.id === sourceId).length === 1 && claims.filter((row) => row.id === claimId).length === 1 &&
    event?.source_ids.filter((id) => id === sourceId).length === 1 && event?.claim_ids.filter((id) => id === claimId).length === 1 &&
    owners.every((owner) => event.member_ids.includes(owner.member_id) && event.member_names_ja.includes(owner.name_ja)) &&
    matrix.rows.filter((row) => row.id === batch).length === 1,
  'H896 is partially applied or duplicated; inspect ledgers before proceeding.');
  const after = h865();
  assert(after.baseline.rows === 1413 && after.baseline.rows_meeting_floor === 800 &&
    after.baseline.minimum_assignment_gap_slots === 1149 && after.baseline.preferred_assignment_gap_slots === 2510 &&
    after.priority_deficits_by_year['2013']?.rows === 19 && after.priority_deficits_by_year['2013']?.gap_slots === 52,
  'H896 read-only H865 mismatch: ' + JSON.stringify(after.baseline));
  if (process.argv.includes('--finalize-postwrite')) {
    const prewrite = read(prewriteDir + '/manifest.json');
    const prewriteChecks = prewrite.files.map((entry) => {
      const snapshot = path.join(root, prewriteDir, entry.path);
      const snapshotHash = crypto.createHash('sha256').update(fs.readFileSync(snapshot)).digest('hex');
      return { path: entry.path, expected: entry.sha256, snapshot: snapshotHash, match: entry.sha256 === snapshotHash };
    });
    assert(prewriteChecks.every((entry) => entry.match), 'H896 prewrite snapshot hash mismatch; refusing manifest finalization.');
    write(scanFile, after);
    const files = [sourceFile, claimFile, eventFile, memberEventFile, coverageFile, analyzer,
      historyMatrixFile, budgetFile, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md',
      'DEBUG_HANDOFF.md', sourceInventoryFile, reportFile, qaFile, crosswalkFile, scanFile, scriptFile];
    write(postwriteDir + '/manifest.json', { batch, created_at: '2026-11-30', files: files.map((file) => ({
      path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file),
    })) });
    console.log(JSON.stringify({ batch, postwrite_manifest: postwriteDir + '/manifest.json',
      postwrite_files: files.length, prewrite_snapshot_checks: prewriteChecks.length,
      prewrite_snapshot_mismatches: prewriteChecks.filter((entry) => !entry.match).length,
      analyzer_recovered_from_snapshot: true, after: after.baseline }, null, 2));
    process.exit(0);
  }
  console.log(JSON.stringify({ batch, status: 'already_applied_read_only_verified', owner_links: links.length,
    baseline: after.baseline, year_2013: after.priority_deficits_by_year['2013'], no_rewrite: true }, null, 2));
  process.exit(0);
}

assert(writeMode && !fs.existsSync(crosswalkFile), 'Refusing to mutate without --write or over an existing H896 crosswalk.');
assert(!fs.existsSync(path.join(root, output)), 'H896 output path already exists; inspect it before writing.');

const sources = read(sourceFile);
const claims = read(claimFile);
const events = read(eventFile);
const memberEvents = read(memberEventFile);
const coverage = read(coverageFile);
const historyMatrix = read(historyMatrixFile);
const budget = read(budgetFile);
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const event = events.find((row) => row.id === eventId);
assert(event && event.event_date === '2013-12-08' && event.source_ids.includes('AKB15-S991') &&
  event.claim_ids.includes('AKB15-C998'), 'Expected the existing 2013 eighth-anniversary event and cohort-relay claim.');
assert(!sourceById.has(sourceId) && !claimById.has(claimId) && !historyMatrix.rows.some((row) => row.id === batch),
  'An H896 source, claim, or matrix row already exists.');
assert(historyMatrix.counts.rows === 673 && historyMatrix.counts.checks === 671 &&
  historyMatrix.counts.reference_study_only === 53,
  'Unexpected H895 history-matrix baseline: ' + JSON.stringify(historyMatrix.counts));
assert(!memberEvents.some((row) => row.topic_group === topicId), 'H896 cohort topic already exists; refusing duplicate credit.');
assert(!event.source_ids.includes(sourceId) && !event.claim_ids.includes(claimId), 'H896 references already partially exist on event.');

const before = h865();
assert(before.baseline.rows === 1413 && before.baseline.rows_meeting_floor === 797 &&
  before.baseline.minimum_assignment_gap_slots === 1165 && before.baseline.preferred_assignment_gap_slots === 2526 &&
  before.priority_deficits_by_year['2013']?.rows === 22 && before.priority_deficits_by_year['2013']?.gap_slots === 68,
  'Unexpected H895 H865 baseline: ' + JSON.stringify(before.baseline));
const yearDeficits = new Set(before.priority_deficits_by_year['2013'].names);
const memberRows = coverage.member_years;
const owners = ownerSpecs.map((spec) => {
  const row = memberRows.find((candidate) => candidate.name_ja === spec.name && candidate.year === 2013);
  assert(row && row.generation === spec.generation && row.cohort_label === spec.generation + '期',
    'Missing or cohort-mismatched 2013 member-year row: ' + spec.name);
  assert(yearDeficits.has(spec.name + ':' + spec.count + '/' + spec.floor),
    spec.name + ' is not at expected H865 2013 floor before H896.');
  assert(!row.counted_topic_ids?.includes(topicId), 'H896 topic already exists in base coverage for ' + spec.name);
  assert(!event.member_ids.includes(row.member_id), 'Member is already included in event roster: ' + spec.name);
  return { ...spec, row, id: row.member_id };
});
assert(owners.length === 16 && new Set(owners.map((owner) => owner.id)).size === 16,
  'Expected 16 unique underfloor members with exact names and generations.');
assert(memberEvents.filter((row) => row.related_event_id === eventId && owners.some((owner) => owner.id === row.member_id)).length === 0,
  'One of the H896 owners already has a member-event for this existing anniversary; inspect for duplicate central-event attribution.');

const source = {
  id: sourceId,
  title: 'GirlsNews同期報導：AKB48劇場8周年各期別曲目及具名出演名單',
  url: sourceUrl,
  published_at: '2013-12-09T19:45:00+09:00',
  publication_date_status: 'The GirlsNews page displays December 9 at 19:45 (Japan local time); the report follows the completed 2013-12-08 event.',
  retrieved_at: '2026-11-30',
  source_level: 'B_contemporaneous_detailed_performance_report',
  observed_via: 'Directly opened the full report. It lists named performers in the cohort-linked songs from 15th to 1st generation, including the 16 underfloor 1st–7th generation members in this crosswalk. It describes a total of 86, while also stating 内山奈月 was absent and represented by a panel; keep this count wording separate from ORICON/Mynavi reports and do not claim a complete verified attendance roll.',
  content_sensitivity: 'public event and named group performance; no private inference',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [claimId],
};
const claim = {
  id: claimId,
  claim: '同期GirlsNews於2013-12-09的劇場8周年特別公演報導逐期列出表演者。其名單明確點名16名仍低於H865 2013題材底線的1–7期AKB48成員：岩佐美咲、前田亜美、松井咲子、鈴木まりや、佐藤すみれ、野中美郷、宮崎美穂、内田眞由美、倉持明日香、大家志津香、佐藤亜美菜、田名部生来、渡辺麻友、片山陽加、梅田彩佳及小林香菜；各自分屬報導列出的7期至2期曲目。這只確認當晚公開演出工作，不補全86人名冊、不證明觀眾人人到場，也不把因其他原因離團者回填入場。',
  source_ids: ['AKB15-S991', sourceId],
  event_date: '2013-12-08',
  known_since: '2013-12-09T19:45:00+09:00',
  date_precision: 'The GirlsNews report is displayed at 19:45 on 2013-12-09 in Japan local time; the event itself was held 2013-12-08.',
  verification_status: 'contemporaneous_detailed_report_names_each_credited_member_by_cohort_song; no_full_86_person_roster_claimed',
  claim_type: '2013_AKB_THEATER_EIGHTH_ANNIVERSARY_NAMED_COHORT_PERFORMERS',
  module: 'MULTI_GENERATION_THEATER_HISTORY_AND_SHARED_GROUP_WORK',
  sensitivity: 'public group performance; no private or player-member relationship inference',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  content_review_status: 'One shared anniversary cohort-relay topic for explicitly listed 1st–7th generation performers. Do not split each song into a separate annual credit, infer unlisted performers, or claim player access or fan emotion.',
};

const links = owners.map((owner) => ({
  id: 'akb15-member-h896-theater-8th-cohort-' + owner.id.slice('akb-person:'.length),
  generation: owner.generation,
  cohort: owner.generation + '期',
  member_id: owner.id,
  member_name_ja: owner.name,
  event_date: '2013-12-08',
  known_since: '2013-12-09T19:45:00+09:00',
  kind: 'named_performer_in_theater_8th_anniversary_cohort_relay',
  topic_group: topicId,
  related_event_id: eventId,
  source_ids: ['AKB15-S991', sourceId],
  claim_ids: [claimId],
  verification_status: 'GirlsNews contemporaneous detailed setlist explicitly names this member in the listed cohort performance; this is one group topic, not a new central event or a complete performance-history claim.',
  content_sensitivity: 'public group performance; no private inference',
  member_year_counted: true,
  research_target_tier: owner.floor === 8 ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_priority_5_topics',
  participation_role: 'Explicitly named performer in ' + owner.generation + '期 song「' + owner.song + '」at the 2013-12-08 AKB48 theatre eighth-anniversary special performance.',
  playability: 'research_only; no player attendance, ticket outcome or individual fan memory is inferred',
  date_precision: 'Event date is 2013-12-08; performer names appear in the GirlsNews report displayed 2013-12-09 19:45 Japan local time.',
  scope_note: 'One shared event-level cohort-relay topic; H865 before H896: ' + owner.count + '/' + owner.floor + '. Explicit roster evidence is limited to the named song listed above.',
}));
const ownerCredits = owners.map((owner) => ({
  member_id: owner.id,
  member_year_id: owner.id + '@2013',
  year: 2013,
  name_ja: owner.name,
  cohort_label: owner.generation + '期',
  existing_topic_count: owner.count,
  target_floor: owner.floor,
  after_topic_count: owner.count + 1,
  topic_id: topicId,
  event_family_id: eventId,
  source_ids: ['AKB15-S991', sourceId],
  claim_ids: [claimId],
  credit_basis: 'A same-day detailed report explicitly lists the member in the 2013-12-08 anniversary cohort song; one shared topic is counted once per member, irrespective of the number of songs in the show.',
}));
const floorCrossings = ownerCredits.filter((row) => row.existing_topic_count < row.target_floor && row.after_topic_count >= row.target_floor).length;
assert(floorCrossings === 3, 'Expected three annual-floor crossings, found ' + floorCrossings);

const crosswalk = {
  schema: 1,
  batch,
  created_at: '2026-11-30',
  status: 'research_only_existing_event_expansion_with_contemporaneous_named_cohort_roster',
  event_id: eventId,
  topic_id: topicId,
  event_family_count_added: 0,
  new_member_year_rows_added: 0,
  source_ids_added: [sourceId],
  claim_ids_added: [claimId],
  owner_credits: ownerCredits,
  baseline: {
    rows: before.baseline.rows,
    rows_meeting_floor: before.baseline.rows_meeting_floor,
    minimum_assignment_gap_slots: before.baseline.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: before.baseline.preferred_assignment_gap_slots,
    year_2013: before.priority_deficits_by_year['2013'],
  },
  expected_after: {
    rows: 1413,
    rows_meeting_floor: 800,
    known_row_meeting_rate_percent: 56.6,
    minimum_assignment_gap_slots: 1149,
    preferred_assignment_gap_slots: 2510,
    year_2013: { rows: 22, gap_slots: 52, floor_crossings: 3 },
    owner_links_added: 16,
    distinct_event_families_added: 0,
    full_denominator_known: false,
  },
  exclusions: [
    'Only underfloor 2013 members explicitly named in the GirlsNews 1st–7th generation song roster are linked.',
    '河西智美、秋元才加、小森美果、仁藤萌乃、中塚智実 and 仲川遥香 were not added from this roster because they are not listed as performers in the source for this event; no absence reason is inferred.',
    '內山奈月 is listed by the source as absent and represented by a panel; no owner link is added.',
    'The report names the credited members in songs but does not reconstruct the full 86-person attendance roll. The reported 86 total is not reconciled here.',
  ],
  caveats: [
    'Reuses the existing 2013-12-08 central event and its existing cohort-relay claim; this batch creates one shared topic and no duplicate event family.',
    'The source is a contemporaneous detailed media report and is not the official complete cast archive.',
    'The 16 member-years are already present in the known denominator; this batch adds no member-year rows.',
    'No runtime moment, event route, save, replay, or player attendance evidence is added. Full member-year denominator and overall completion remain unknown.',
  ],
};

const matrixRow = {
  id: batch,
  subject: '2013 AKB48劇場8周年：為同期報導具名的1–7期 underfloor 演出者補一個共享期別曲目topic',
  year_range: '2013-12-08',
  source_ids: ['AKB15-S991', sourceId],
  claim_ids: [claimId],
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  research_status: 'Existing event; ORICON confirms the completed 86-person anniversary and generation-linked setlist, while GirlsNews provides an opened same-day detailed roster naming each owner in a cohort song.',
  acceptance_contract: 'Reuse the existing event and count one shared cohort-relay topic for the 16 exact 2013 H865 underfloor members named in the detailed report. Do not infer the full attendance roll or add a second credit per song.',
  evidence: [crosswalkFile, eventFile + '#' + eventId, analyzer],
  owner_assignments_added: 16,
  owner_floor_crossings: 3,
  event_families_added: 0,
};
historyMatrix.rows.unshift(matrixRow);
historyMatrix.date = '2026-11-30';
historyMatrix.counts.rows++;
historyMatrix.counts.checks++;
historyMatrix.counts.reference_study_only++;
budget.as_of = '2026-11-30';
budget.latest_2013_theater_8th_anniversary_cohort_owners_h896 = {
  id: batch,
  status: 'research_only_existing_event_named_cohort_owner_expansion',
  year: 2013,
  new_sources: 1,
  new_claims: 1,
  new_central_events: 0,
  updated_central_events: 1,
  new_member_events: 16,
  new_member_year_rows: 0,
  new_distinct_event_families: 0,
  owner_links_added: 16,
  floor_crossings: 3,
  baseline_known_rows_meeting_floor: '797/1413',
  updated_known_rows_meeting_floor: '800/1413',
  baseline_gap_slots: { minimum: 1165, preferred: 2526 },
  updated_gap_slots: { minimum: 1149, preferred: 2510 },
  year_2013_gap_slots: { before: 68, after: 52 },
  denominator_complete: false,
  overall_completion_percent: null,
  runtime_verified: false,
  note: 'One deduplicated cohort-relay topic based on a contemporaneous named setlist; one owner per named underfloor member, not one per song.',
};
budget.acceptance.push({
  id: batch,
  criterion: 'Reuse the existing theater eighth-anniversary event, add only exact underfloor members listed in the contemporaneous cohort setlist, and count one shared topic per person.',
  evidence: 'H896; AKB15-S991/S2414; AKB15-C2411; existing event ' + eventId + '; H865 scan',
  research_verified: true,
  runtime_verified: false,
});

const analyzerBefore = fs.readFileSync(path.join(root, analyzer), 'utf8');
assert(analyzerBefore.includes("const h895Path = chronology + '/member-year-owner-topic-crosswalk-h895.json';") &&
  !analyzerBefore.includes("const h896Path = chronology + '/member-year-owner-topic-crosswalk-h896.json';"),
  'H865 H895 import point changed or H896 is already registered.');
let analyzerAfter = analyzerBefore.replace(
  "const h895Path = chronology + '/member-year-owner-topic-crosswalk-h895.json';\nconst h895 = fs.existsSync(path.join(root, h895Path)) ? read(h895Path) : null;",
  "const h895Path = chronology + '/member-year-owner-topic-crosswalk-h895.json';\nconst h895 = fs.existsSync(path.join(root, h895Path)) ? read(h895Path) : null;\nconst h896Path = chronology + '/member-year-owner-topic-crosswalk-h896.json';\nconst h896 = fs.existsSync(path.join(root, h896Path)) ? read(h896Path) : null;",
);
assert(analyzerAfter !== analyzerBefore, 'Failed to add H896 import declaration to H865 analyzer.');
analyzerAfter = analyzerAfter.replace('h894, h895].filter(Boolean)', 'h894, h895, h896].filter(Boolean)');
assert(analyzerAfter.includes('h894, h895, h896].filter(Boolean)'), 'Failed to add H896 to H865 owner aggregation.');

const report = '# H896｜2013 AKB48劇場8周年特別公演：逐期曲目補聯具名成員\n\n' +
  '本批沿用既有「AKB48劇場8周年特別公演」中央事件。ORICON同日報道記錄2013-12-08秋葉原劇場公演、76名正規成員及10名研究生，並列出由15期至1期的期別曲目；GirlsNews翌日詳細報道逐首列出具名表演者。這讓早期成員與不同時期首次接觸AKB的玩家都有同一個歷史入口：熟悉各期曲的老飯可能記得自己認識的那一段，新飯也可從期別歌曲逐步認識團體發展；兩者都是遊戲中的可能回憶，不是對全體粉絲的概括。\n\n' +
  '**本批範圍：**從GirlsNews具名名單與H865 2013 underfloor交集選出16人。包括7期「そばかすのキス」的岩佐美咲、前田亜美、松井咲子、鈴木まりや、佐藤すみれ；6期「春が来るまで」的野中美郷；5期「君が教えてくれた」的宮崎美穂、内田眞由美；4期「涙の湘南」的倉持明日香、大家志津香、佐藤亜美菜；3期「ワッショイB！」的田名部生来、渡辺麻友、片山陽加；2期「くるくるぱー」的梅田彩佳、小林香菜。每位成員只得一個共享期別曲目topic，不按歌曲或身份重覆計算。\n\n' +
  '**排除規則：**不從其他年份的陣容或在籍推回當日出演。河西智美、秋元才加、小森美果、仁藤萌乃、中塚智実與仲川遥香沒有被GirlsNews列為當日表演者，因此不補入；這不表示她們缺席的原因已知。GirlsNews特別指出內山奈月因學業未出演、以面板呈現，故不加她的owner link。報導中的「86名」與「內山未出席」措辭張力保留在來源備註，不自行改寫成經核實的完整86人名冊。\n\n' +
  '**基線 → 新增 → 驗證：**H895後H865有797／1,413個已知人年列達floor（56.4%），minimum／preferred gap為1,165／2,526；2013有22列、68槽。新增1 source、1 claim、16 member-events／owner links，更新既有event 1個；新中央event、member-year row及event family均0。松井咲子、倉持明日香、梅田彩佳各由4/5到5/5，故已知列達floor變為800／1,413（56.6%），minimum／preferred gap為1,149／2,510，2013 gap降至52。完整人年母數與整體完成率仍unknown。\n\n' +
  '**玩法邊界：**這批只建立來源與成員年度交叉表，沒有新增可玩moment、觸發器或玩家選擇。可供未來設計的情境是：玩家在劇場八周年前後從新聞、期別歌曲或較晚的典藏影像接觸不同時代；能否到場仍受抽選、地點、時間與生活條件影響，亦可以只讀新聞、延後認識、略過或沒有遇到。本批不宣稱任何玩家出席或普遍感受，也未改runtime、save或replay。';

const qa = '# H896 static acceptance｜2013 theater eighth-anniversary cohort owner expansion\n\n' +
  '- [x] Reused existing event ' + eventId + '; added 0 central events and 0 new event families.\n' +
  '- [x] Directly opened ORICON same-day event report and GirlsNews next-day detailed setlist; preserved the source wording discrepancy around the 86-person count and 内山奈月 absence.\n' +
  '- [x] Matched exactly 16 H865 underfloor 2013 members from 1st–7th cohorts to the named report roster; did not add inactive, transferred, unlisted or already-covered members.\n' +
  '- [x] Added 1 source, 1 claim, 16 member-events/owner links, 0 member-year rows, 0 duplicate topic IDs. One shared topic is counted per person, not per song.\n' +
  '- [x] Three floor crossings: 松井咲子, 倉持明日香, 梅田彩佳, each 4/5→5/5. H865 known-row rate 797/1,413→800/1,413 (56.4%→56.6%); minimum/preferred gaps 1,165/2,526→1,149/2,510; 2013 gap68→52.\n' +
  '- [x] History matrix after H896: 674 rows / 672 checks, 54 reference-study-only, 27 code-wired-unverified, runtime-verified 0; playable matrix remains 186/1,757.\n' +
  '- [x] No compiler/build/tests/browser/gameplay/save-load/replay/R15 validation run; no runtime or save change.\n' +
  '- [ ] Full member-year denominator and overall completion percentage remain unknown; the complete 86-person as-run roster is not reconstructed.\n';

const progressHeading = '# 最新進度｜H896（2026-11-30：2013劇場8周年16名期別演出者共享補聯）\n\n' +
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\n' +
  '- **基線：**H895後H865為797／1,413已知人年列達floor（56.4%）；minimum／preferred gap1,165／2,526；2013為22列／68槽。完整分母與整體完成率unknown。\n' +
  '- **本輪新增：**GirlsNews逐期具名曲目名單與H865 underfloor交集16人；新增1 source、1 claim、16 member-events／owner links，更新既有event 1個；新中央event、member-year列、新event family均0。\n' +
  '- **實際驗證：**ORICON同日報道確認2013-12-08完成演出與期別曲目；直接開啟的GirlsNews翌日詳列七期至二期的具名歌者。只用同一個共享topic、不將每首歌拆分。內山奈月未演出及來源對「86名」的措辭按原樣留註。\n' +
  '- **H865：**800／1,413（56.6%）；gap1,165／2,526→1,149／2,510；2013 gap68→52。松井咲子、倉持明日香、梅田彩佳各4/5→5/5，floor crossings3。\n' +
  '- **矩陣／runtime：**History674／672、reference-only54、code-wired-unverified27、runtime0；playable186／1,757。此批research-only，未改runtime/save/replay。\n' +
  '- **下一入口：**沿H865低覆蓋年份查獨立事件家族，先對完整具名名單及已計topic；找不到新事件就保留缺口。之後另開凍結版本的玩法接線與實玩驗收批次。\n\n' +
  '產物：[H896研究稿](' + reportFile + ')、[靜態驗收](' + qaFile + ')、[crosswalk](' + crosswalkFile + ')、[H865掃描](' + scanFile + ')、pre/post manifests under ' + output + '/.\n\n---\n\n';
const taskHeading = '# H896｜2013劇場8周年期別曲目補16名具名member-year owner（research-only）\n\n' +
  '- [x] 重用2013-12-08既有中央事件及cohort-relay claim，不造重複事件。\n' +
  '- [x] 對照ORICON同日報道與直接開啟的GirlsNews同期逐期名單；已記錄內山奈月缺席與86人數表述限制。\n' +
  '- [x] 16名underfloor 1–7期具名成員共用一個topic；不按歌曲拆分或按身份加倍。\n' +
  '- [x] 新增1 source／1 claim／16 member-events；0 new central event／0 new member-year／0 new event family；3 floor crossings。\n' +
  '- [x] H865 797/1,413→800/1,413；global gaps1,165/2,526→1,149/2,510；2013 gap68→52。\n' +
  '- [x] 更新H865 analyzer、history/content matrices、progress、handoffs、source inventory及SHA manifests。\n' +
  '- [ ] 下一批找日期獨立、未重覆、可逐人追來源的1–7期／歷代神8團體工作；runtime route仍未實玩。\n\n---\n\n';
const handoffHeading = '# 最新交接｜H896（2026-11-30；劇場8周年期別歌曲具名owner補聯）\n\n' +
  '- **Event/topic：**' + eventId + '／' + topicId + '；reuse existing event, 0 new central events/families.\n' +
  '- **Owners：**16名H865 2013 underfloor 1–7期成員，名單與參演曲目在crosswalk；one shared topic per person. Floors crossed: 松井咲子、倉持明日香、梅田彩佳 4/5→5/5。\n' +
  '- **Evidence：**ORICON same-day report S991 + directly opened GirlsNews detailed report S2414; C2411. GirlsNews lists names by cohort song and notes 内山奈月 absent/panel; full 86-person roster remains unreconstructed.\n' +
  '- **H865:** 800/1,413 known rows meet floor (56.6%); gaps 1,149/2,510; 2013 gap52. Full denominator unknown.\n' +
  '- **Artifacts:** ' + reportFile + '; ' + qaFile + '; ' + crosswalkFile + '; ' + scanFile + '; pre/post manifests under ' + output + '/.\n' +
  '- **Runtime:** growth-0.123.0／moments v106／schema1 unchanged; playable186/1,757; research-only, not played.\n' +
  '- **Next:** search another genuinely distinct event family using current H865 deficits and exact duplicate topic screening.\n\n---\n\n';
const debugHeading = '# DEBUG／驗收交接｜H896\n\n' +
  '- Write once: node scripts/reconcile-h896-2013-theater-8th-anniversary-cohort-owners.mjs --write; read-only verify: node scripts/reconcile-h896-2013-theater-8th-anniversary-cohort-owners.mjs. Do not rerun --write after apply.\n' +
  '- Reconciler checks event reuse, duplicate topic absence, exact 16-member source/H865 intersection, 3 floor crossings, matrix baseline and expected after-state.\n' +
  '- Research-only; no compiler/build/tests/browser/gameplay/save-load/replay/R15 validation.\n' +
  '- Runtime, save schema, replay and playable matrix unchanged.\n\n---\n\n';
const inventoryHeading = '# H896｜2013 AKB48劇場8周年期別曲目具名名單來源（2026-11-30）\n\n' +
  '- **AKB15-S2414／C2411**：[GirlsNews同期詳細報導](https://girlsnews.tv/akb/120190?amp=1)（2013-12-09 19:45，Japan local time）直接列出AKB48劇場8周年各期歌曲與具名出演者。H896只將H865 underfloor 2013的16名1–7期成員逐人連到其列出的期別曲目，共用一個topic；不拆曲目湊數。\n' +
  '- 文章另稱86人並註明內山奈月學業缺席、以面板呈現。保留該措辭；完整出席母數及86人as-run名冊不在本批重建。既有ORICON與Mynavi來源確認活動與期別曲目但不列完整成員名單。\n' +
  '- 延伸：[H896研究稿](' + reportFile + ')；既有中央事件為' + eventId + '。來源只證公開演出，不證玩家出席、票務結果或觀眾一致感受。\n\n---\n\n';

const documentFiles = ['README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', sourceInventoryFile];
const fileSet = [sourceFile, claimFile, eventFile, memberEventFile, coverageFile, analyzer, historyMatrixFile,
  budgetFile, ...documentFiles, reportFile, qaFile, crosswalkFile, scanFile, scriptFile];
const prewriteFiles = [sourceFile, claimFile, eventFile, memberEventFile, coverageFile, analyzer,
  historyMatrixFile, budgetFile, ...documentFiles, scriptFile];
fs.mkdirSync(path.join(root, prewriteDir), { recursive: true });
const prewriteEntries = [];
for (const file of prewriteFiles) {
  const destination = path.join(root, prewriteDir, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join(root, file), destination);
  prewriteEntries.push({ path: file, bytes: fs.statSync(path.join(root, file)).size,
    sha256: sha(file), snapshot_sha256: crypto.createHash('sha256').update(fs.readFileSync(destination)).digest('hex') });
}
write(prewriteDir + '/manifest.json', { batch, created_at: '2026-11-30', files: prewriteEntries });

sources.push(source);
claims.push(claim);
memberEvents.push(...links);
event.source_ids = Array.from(new Set([...event.source_ids, sourceId]));
event.claim_ids = Array.from(new Set([...event.claim_ids, claimId]));
for (const owner of owners) {
  event.member_ids.push(owner.id);
  event.member_names_ja.push(owner.name);
}
event.verification_status += ' H896 adds 16 explicitly named 1st–7th generation performers from the contemporaneous GirlsNews cohort setlist; it does not reconstruct the full 86-person attendance roll.';
event.scope_note += ' H896 links only the named 1st–7th generation underfloor performers in the GirlsNews detailed report; each receives one shared cohort-relay topic, not a per-song duplicate.';

const progress = progressHeading + fs.readFileSync(path.join(root, 'PROGRESS.md'), 'utf8');
const readme = progressHeading + fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const tasks = taskHeading + fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8');
const codexHandoff = handoffHeading + fs.readFileSync(path.join(root, 'CODEX_HANDOFF.md'), 'utf8');
const debugHandoff = debugHeading + fs.readFileSync(path.join(root, 'DEBUG_HANDOFF.md'), 'utf8');
const sourceInventory = inventoryHeading + fs.readFileSync(path.join(root, sourceInventoryFile), 'utf8');
write(sourceFile, sources);
write(claimFile, claims);
write(eventFile, events);
write(memberEventFile, memberEvents);
write(crosswalkFile, crosswalk);
writeText(analyzer, analyzerAfter);
write(historyMatrixFile, historyMatrix);
write(budgetFile, budget);
writeText(reportFile, report + '\n');
writeText(qaFile, qa);
writeText('PROGRESS.md', progress);
writeText('README.md', readme);
writeText('TASKS.md', tasks);
writeText('CODEX_HANDOFF.md', codexHandoff);
writeText('DEBUG_HANDOFF.md', debugHandoff);
writeText(sourceInventoryFile, sourceInventory);

const after = h865();
assert(after.baseline.rows === 1413 && after.baseline.rows_meeting_floor === 800 &&
  after.baseline.known_row_meeting_rate_percent === 56.6 && after.baseline.minimum_assignment_gap_slots === 1149 &&
  after.baseline.preferred_assignment_gap_slots === 2510 && after.priority_deficits_by_year['2013']?.rows === 22 &&
  after.priority_deficits_by_year['2013']?.gap_slots === 52,
  'Unexpected H896 H865 after-state: ' + JSON.stringify(after.baseline) + ' / ' + JSON.stringify(after.priority_deficits_by_year['2013']));
write(scanFile, after);
const postwriteFiles = Array.from(new Set(fileSet));
write(postwriteDir + '/manifest.json', { batch, created_at: '2026-11-30', files: postwriteFiles.map((file) => ({
  path: file,
  bytes: fs.statSync(path.join(root, file)).size,
  sha256: sha(file),
})) });
console.log(JSON.stringify({ batch, status: 'applied', source_added: 1, claim_added: 1,
  central_events_added: 0, central_events_updated: 1, member_events_added: links.length,
  owner_links_added: ownerCredits.length, event_families_added: 0, floor_crossings: floorCrossings,
  baseline: before.baseline, after: after.baseline, year_2013_after: after.priority_deficits_by_year['2013'],
  matrix: historyMatrix.counts, prewrite_files: prewriteEntries.length, postwrite_files: postwriteFiles.length,
  runtime_verified: false }, null, 2));
