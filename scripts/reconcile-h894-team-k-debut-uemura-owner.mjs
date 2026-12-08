import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const ms = 'data/research/2026-10-25-akb-milestones';
const ch = 'data/research/2026-10-25-member-chronology';
const out = 'output/h894';
const batch = 'H894';
const eventId = 'akb-2006-team-k-k1-debut-and-access-options';
const topicId = 'akb_2006_team_k_k1_debut_stage_and_access_options';
const claimId = 'AKB15-C2409';
const sourceIds = ['AKB15-S2410', 'AKB15-S2411', 'AKB15-S2412'];
const memberName = '上村彩子';
const memberId = 'akb-person:1ec4e3da2b47';
const writeMode = process.argv.includes('--write');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temporary = `${target}.h894-tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(temporary, target);
};
const writeText = (file, value) => fs.writeFileSync(path.join(root, file), value, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');

const sourceFile = `${ms}/sources.json`;
const claimFile = `${ms}/claims.json`;
const eventFile = `${ms}/events.json`;
const memberEventFile = `${ms}/member-events.json`;
const coverageFile = `${ch}/member-year-coverage.json`;
const crosswalkFile = `${ch}/member-year-owner-topic-crosswalk-h894.json`;
const analyzerFile = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const matrixFile = 'config/qa/history-interaction-matrix.json';
const budgetFile = 'config/qa/content-budget-matrix.json';
const sourceInventoryFile = 'SOURCE_INVENTORY.md';
const reportFile = 'docs/research/akb-2006-team-k-k1-debut-access-and-uemura-owner-h894.md';
const qaFile = 'docs/qa/h894-team-k-k1-uemura-owner-static-acceptance.md';
const scanFile = `${out}/h865-opportunity-scan.json`;
const scriptFile = 'scripts/reconcile-h894-team-k-debut-uemura-owner.mjs';
const prewriteDir = `${out}/prewrite-2026-11-30`;
const postwriteDir = `${out}/postwrite-2026-11-30`;
const crosswalkExists = fs.existsSync(path.join(root, crosswalkFile));

if (crosswalkExists && !writeMode) {
  const saved = read(crosswalkFile);
  const matrix = read(matrixFile);
  const memberEvents = read(memberEventFile);
  const topicLinks = memberEvents.filter((row) => row.topic_group === topicId);
  assert(saved.batch === batch && saved.owner_credits?.length === 1 && matrix.rows.filter((row) => row.id === batch).length === 1 &&
    matrix.counts.rows === 672 && matrix.counts.checks === 670 && matrix.counts.reference_study_only === 52 && topicLinks.length === 1,
    'H894 partial state detected; inspect files before continuing.');
  const after = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
  assert(after.baseline.rows_meeting_floor === 797 && after.baseline.minimum_assignment_gap_slots === 1167 &&
    after.baseline.preferred_assignment_gap_slots === 2528 && after.priority_deficits_by_year['2006'].gap_slots === 7,
  `H894 read-only H865 mismatch: ${JSON.stringify(after.baseline)}`);
  console.log(JSON.stringify({ batch, status: 'already_applied_read_only_verified', owner_links: 1, no_rewrite: true,
    member_event_topic_rows: topicLinks.length, baseline: after.baseline, year_2006: after.priority_deficits_by_year['2006'] }, null, 2));
  process.exit(0);
}
assert(writeMode, 'Refusing to mutate research ledgers without --write.');

const sources = read(sourceFile);
const claims = read(claimFile);
const events = read(eventFile);
const memberEvents = read(memberEventFile);
const coverage = read(coverageFile);
const matrix = read(matrixFile);
const budget = read(budgetFile);
const sourceById = new Map(sources.map((row) => [row.id, row]));
assert(!events.some((row) => row.id === eventId) && !claims.some((row) => row.id === claimId) && !matrix.rows.some((row) => row.id === batch),
  'H894 has an existing or partial event/claim/matrix write; do not overwrite.');
assert(!memberEvents.some((row) => row.topic_group === topicId), 'An H894 member-event topic already exists; inspect before writing.');
assert(sourceIds.every((id) => !sourceById.has(id)), 'An H894 source ID already exists; inspect before continuing.');
assert(matrix.counts.rows === 671 && matrix.counts.checks === 669 && matrix.counts.reference_study_only === 51,
  `H893 history-matrix baseline changed: ${JSON.stringify(matrix.counts)}`);

const before = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
assert(before.baseline.rows === 1413 && before.baseline.rows_meeting_floor === 797 &&
  before.baseline.minimum_assignment_gap_slots === 1168 && before.baseline.preferred_assignment_gap_slots === 2529,
  `H893 H865 baseline changed: ${JSON.stringify(before.baseline)}`);
assert(before.priority_deficits_by_year['2006']?.rows === 2 && before.priority_deficits_by_year['2006']?.gap_slots === 8 &&
  before.priority_deficits_by_year['2006'].names.includes('上村彩子:1/5'), 'Unexpected 2006 H865 priority baseline.');

const rosterNames = ['秋元才加', '今井優', '上村彩子', '梅田彩佳', '大島優子', '大堀恵', '奥真奈美', '小野恵令奈', '河西智美',
  '小林香菜', '佐藤夏希', '高田彩奈', '野呂佳代', '早野薫', '増田有華', '松原夏海', '宮澤佐江'];
assert(rosterNames.length === 17 && new Set(rosterNames).size === 17 && rosterNames.includes(memberName), 'Expected exact 17-name secondary Team K opening roster.');
const deficitByName = new Map(before.priority_deficits_by_year['2006'].names.map((value) => {
  const match = value.match(/^(.*):(\d+)\/(\d+)$/u);
  return match ? [match[1], { count: Number(match[2]), floor: Number(match[3]) }] : [];
}).filter(([name]) => name));
const owners = rosterNames.flatMap((name) => {
  const deficit = deficitByName.get(name);
  if (!deficit) return [];
  const row = coverage.member_years.find((item) => item.member_id === memberId && item.name_ja === name && item.year === 2006);
  assert(row && !row.counted_topic_ids?.includes(topicId), `Missing/duplicate 2006 owner row for ${name}.`);
  return [{ name, row, ...deficit }];
});
assert(owners.length === 1 && owners[0].name === memberName && owners[0].count === 1 && owners[0].floor === 5,
  `Expected only underfloor Team K opening owner 上村彩子, got ${owners.map((row) => row.name).join(',')}.`);
assert(sourceById.has('AKB15-S01') && sourceById.has('AKB15-S548') &&
  memberEvents.some((row) => row.member_name_ja === memberName && row.topic_group === '2006_uemura_ayako_team_k_withdrawal_and_voice_actor_goal'),
  'Expected the current official chronology, Team K recording-archive context, or existing departure owner to be present.');

const prewriteFiles = [sourceFile, claimFile, eventFile, memberEventFile, coverageFile, analyzerFile, matrixFile, budgetFile,
  sourceInventoryFile, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', scriptFile];
fs.mkdirSync(path.join(root, prewriteDir), { recursive: true });
for (const file of prewriteFiles) {
  const target = path.join(root, prewriteDir, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(path.join(root, file), target);
}
write(`${prewriteDir}/manifest.json`, { batch, created_at: '2026-11-30', files: prewriteFiles.map((file) => ({
  path: file, bytes: fs.statSync(path.join(root, prewriteDir, file)).size, sha256: sha(path.join(prewriteDir, file)),
})) });

const newSources = [
  {
    id: 'AKB15-S2410', title: 'AKB48 Official Blog：Team K初日と当日チケット／遠方視聴案内',
    url: 'https://ameblo.jp/akihabara48/entry-10010828183.html', published_at: '2006-04-01', publication_date_status: 'Direct official post is dated 2006-04-01; exact hour is not shown on the rendered page.',
    retrieved_at: '2026-11-30', source_level: 'A_contemporaneous_official_group_notice',
    observed_via: 'Directly opened the AKB48 Official Blog post 「初日」. It says this is Team K’s first day; the day’s tickets had sold out by the post, cancellation-wait slips were being handed out, the theater cafe would show the performance, and FOMA V-live was available as a remote viewing route. It does not name the cast, ticket price, waitlist odds, cafe terms, V-live fee, device eligibility, or a complete access procedure.',
    content_sensitivity: 'public_team_performance_and_access; no private statement or player attendance inferred', claims: [claimId],
  },
  {
    id: 'AKB15-S2411', title: '夏まゆみ公式年表：2006-04-01 Team K新成員公開',
    url: 'https://www.natsufun-keyhearts.co.jp/andnow_2006.html', published_at: '2006-04-01', publication_date_status: 'The current choreographer archive labels the 2006-04-01 entry as published that day.',
    retrieved_at: '2026-11-30', source_level: 'B_contemporaneous_choreographer_owned_archive',
    observed_via: 'Directly opened 夏まゆみ’s owned archive. The 2006-04-01 entry says 17 members selected by audition joined AKB48 and were introduced as Team K from that date. It does not print their names or a per-show cast list.',
    content_sensitivity: 'public_group_debut; no private information inferred', claims: [claimId],
  },
  {
    id: 'AKB15-S2412', title: 'エケペディア：Team K 1st Stage初演成員表（上村彩子を含む）',
    url: 'https://48pedia.org/%E3%83%81%E3%83%BC%E3%83%A0K_1st_Stage%E3%80%8CPARTY%E3%81%8C%E5%A7%8B%E3%81%BE%E3%82%8B%E3%82%88%E3%80%8D',
    published_at: null, publication_date_status: 'Page update/publication date unknown; accessed in rendered form on 2026-11-30.', retrieved_at: '2026-11-30',
    source_level: 'D_secondary_fan_encyclopedia_member_and_stage_roster',
    observed_via: 'Directly opened the secondary 48pedia page. Its Team K 1st Stage cast table lists 17 members with 2006-04-01 first-performance dates, including 上村彩子, and points to the official blog for the opening-day event. This is an attributed secondary roster, not an official as-run cast; the official blog/choreographer pages establish the group event and member count but do not independently name the 17.',
    content_sensitivity: 'public_stage_roster_metadata; secondary attribution retained', claims: [claimId],
  },
];
const claim = {
  id: claimId,
  claim: 'AKB48官方Blog於2006-04-01記載Team K初日，當日門票在發文前售罄，提供取消等候整理券、劇場咖啡觀看及FOMA V-live遠距觀看選項；夏まゆみ同期年表稱17名甄選成員於當日作為Team K公開。エケペディア的二級Stage名單把上村彩子列為2006-04-01首演成員。前兩項支持團體事件與名額／遠距觀看敘述，但沒有列出演員姓名；上村的個人參演歸屬因此保留為二級名單交叉標註，不稱官方as-run名單。',
  source_ids: ['AKB15-S01', 'AKB15-S2410', 'AKB15-S2411', 'AKB15-S2412'],
  event_date: '2006-04-01', known_since: '2006-04-01', valid_from: '2006-04-01', valid_to: '2006-04-01',
  date_precision: 'The official post and choreographer archive both identify 2006-04-01 as Team K’s first-day event. The exact as-run name list is available only through a secondary stage roster.',
  verification_status: 'official_contemporaneous_group_event_and_access_notice; 17-member count corroborated by choreographer archive and official retrospective; individual Uemura opening-day attribution is secondary-roster sourced, not independently named by the official post',
  claim_type: 'AKB48_2006_TEAM_K_K1_DEBUT_AND_THEATER_REMOTE_ACCESS', module: 'GROUP_STAGE_WORK_AND_FAN_ACCESS',
  sensitivity: 'public_group_work; no member private response or individual player access inferred', rights_status: 'metadata_and_factual_paraphrase_only',
  content_review_status: 'Research-only. Preserve the distinction between the official group notice and the secondary individual roster; do not infer waitlist odds, costs, eligibility, or Uemura-specific dialogue.',
};
const event = {
  id: eventId, generation: 2, member_ids: [memberId], member_names_ja: [memberName], event_date: '2006-04-01', known_since: '2006-04-01',
  kind: 'team_k_first_stage_opening_and_ticket_remote_viewing_access', title: 'Team K初日「PARTYが始まるよ」：售罄後的劇場與遠距觀看入口',
  venue: 'AKB48劇場、秋葉原、東京', source_ids: claim.source_ids, claim_ids: [claimId],
  verification_status: 'The official contemporary blog directly confirms the first-day event and access options; the choreographer archive confirms 17 new members debuted as Team K that day. 上村彩子’s first-day inclusion comes from a current secondary stage roster, so the event keeps that attribution level visible.',
  actual_attendance: 'The official post says tickets were sold out by posting time and cancellation-wait slips were being distributed; it does not report eventual entries or show attendance. A theater-cafe viewing and FOMA V-live were mentioned as options, with terms and technical requirements unknown.',
  actual_roster: { source_attributed_names: rosterNames, count: 17, type: 'Secondary compiled Team K 1st Stage roster; not an official per-performance attendance ledger', source_ids: ['AKB15-S2412'], identity_review_needed: ['増田有華 uses an unresolved candidate ID in the current member-year ledger; retain her Japanese name in the attributed roster, but do not create or promote an identity in this batch.'] },
  archive_context_source_ids: ['AKB15-S548'],
  group_relation: 'Count one shared Team K debut/access topic. Do not split the stage debut, sold-out notice, cancellation queue, cafe viewing, and FOMA V-live mention into separate owner topics; do not generalize a ticket lottery or access probability.',
  playability: 'research_only; possible future player responses include attempting a same-day ticket, trying the cancellation-wait route, watching at the cafe, using a remote route if eligible, keeping work/school plans, or hearing about the opening later. Costs, access rules, technical requirements and choice outcomes are not established; no runtime route has been added.',
  related_event_ids: ['akb-2006-team-k-uemura-ayako-withdrawal-notice'],
  scope_note: 'The official first-day post has no named cast. The current official K1 recording archive lists 16 recording credits over a stage period beginning 2006-04-01, which is not an opening-night cast and does not prove or disprove an individual appearance. 48pedia lists 17 opening-stage members including Uemura; keep that as a secondary-attributed roster. No player awareness, ticket purchase, entry, view, or travel is inferred.',
};

const memberLinks = owners.map(({ row, count, floor }) => ({
  id: `akb15-member-h894-team-k-k1-${row.member_id.slice('akb-person:'.length)}`,
  generation: row.generation ?? 2, cohort: row.cohort_label, member_id: row.member_id, member_name_ja: memberName,
  event_date: '2006-04-01', announcement_date: '2006-04-01', known_since: '2006-04-01',
  kind: 'shared_team_k_k1_first_day_stage_and_access_topic', topic_group: topicId, related_event_id: eventId,
  source_ids: claim.source_ids, claim_ids: [claimId],
  verification_status: 'The official Blog and choreographer archive corroborate the dated Team K first-day event and 17-member debut; a secondary stage roster lists Uemura as a first-day participant. The official notice does not name the cast, so this owner attribution remains explicitly secondary-sourced.',
  content_sensitivity: 'public_group_stage_work; no private inference, invented member response, or player attendance', member_year_counted: true,
  research_target_tier: 'generation_1_to_7_priority_5_topics', playability: 'research_only; no runtime route or player choice added',
  date_precision: 'Official group debut date is 2006-04-01; the individual inclusion is from a secondary stage roster, not a same-day official named cast.',
  scope_note: `One shared Team K debut/access topic. Existing 2006 H865 topics before this link: ${count}/${floor}. Official ticket/cafe/V-live wording describes options only; price, eligibility and successful entry are unknown.`,
}));
memberEvents.push(...memberLinks);
const ownerCredits = owners.map(({ row, count, floor }) => ({
  member_id: row.member_id, member_year_id: `${row.member_id}@2006`, year: 2006, name_ja: memberName,
  cohort_label: row.cohort_label, existing_topic_count: count, target_floor: floor, after_topic_count: count + 1,
  topic_id: topicId, event_family_id: eventId, source_ids: claim.source_ids, claim_ids: [claimId],
  credit_basis: 'Official sources establish the dated Team K opening and its 17-member debut; a secondary 1st Stage roster lists Uemura as a 2006-04-01 first performer. Preserve this as secondary-attributed owner evidence, not a named official as-run record.',
}));
const floorCrossings = ownerCredits.filter((row) => row.existing_topic_count < row.target_floor && row.after_topic_count >= row.target_floor).length;
assert(floorCrossings === 0, `Unexpected H894 floor crossing count: ${floorCrossings}`);

sources.push(...newSources);
claims.push(claim);
events.push(event);
const ownerCrosswalk = {
  schema: 1, batch, created_at: '2026-11-30', status: 'research_only_official_group_event_with_secondary_named_owner_attribution',
  event_id: eventId, topic_id: topicId, event_family_count_added: 1, new_member_year_rows_added: 0,
  source_ids_added: sourceIds, claim_ids_added: [claimId],
  source_attributed_roster: { count: 17, member_names_ja: rosterNames, named_list_source_ids: ['AKB15-S2412'], official_group_count_source_ids: ['AKB15-S01', 'AKB15-S2411'], roster_is_official_as_run: false },
  owner_credits: ownerCredits,
  baseline: { rows: before.baseline.rows, rows_meeting_floor: before.baseline.rows_meeting_floor,
    minimum_assignment_gap_slots: before.baseline.minimum_assignment_gap_slots, preferred_assignment_gap_slots: before.baseline.preferred_assignment_gap_slots,
    year_2006: before.priority_deficits_by_year['2006'] },
  expected_after: { rows: 1413, rows_meeting_floor: 797, known_row_meeting_rate_percent: 56.4,
    minimum_assignment_gap_slots: 1167, preferred_assignment_gap_slots: 2528,
    year_2006: { rows: 2, gap_slots: 7, names: ['宇佐美友紀:1/5', '上村彩子:2/5'] }, floor_crossings: 0 },
  caveats: [
    'The official blog confirms the group first-day and access options but names no performers; the choreographer archive confirms a 17-member Team K debut but also has no names.',
    'Only the secondary stage table names 上村彩子 on the 2006-04-01 first performance. It is retained as attributed evidence, not promoted to an official as-run cast.',
    'The official 16-person K1 studio recording credits are not an opening-night cast and do not establish individual recording or attendance dates.',
    'The single owner link reduces the known assignment gap by one but creates no floor crossing; complete member-year denominator and overall completion remain unknown.',
    'Ticket status is an instantaneous notice; no seat capacity, waitlist odds, price, cafe rules, FOMA device/fee terms or player outcome is known.',
  ],
};

const matrixRow = {
  id: batch, subject: 'Team K初日的門票售罄、候補／咖啡／FOMA遠距觀看入口；為上村彩子補一個secondary-attributed shared owner',
  year_range: '2006-04-01', source_ids: claim.source_ids, claim_ids: [claimId], runtime_status: 'reference_study_only',
  runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  research_status: 'Official contemporaneous group first-day and access notice; 17-member debut corroborated by choreographer archive. Uemura’s first-day owner link is based on an explicitly secondary named stage roster.',
  acceptance_contract: 'Count one shared Team K debut/access topic only. Keep the official access options separate from inferred eligibility or successful entry, and keep the secondary named roster separate from official as-run evidence.',
  evidence: [crosswalkFile, `${ms}/events.json#${eventId}`, analyzerFile], owner_assignments_added: 1, owner_floor_crossings: 0, event_families_added: 1,
};
matrix.rows.unshift(matrixRow); matrix.date = '2026-11-30'; matrix.counts.rows++; matrix.counts.checks++; matrix.counts.reference_study_only++;

const analyzerBefore = fs.readFileSync(path.join(root, analyzerFile), 'utf8');
assert(analyzerBefore.includes("const h893Path = chronology + '/member-year-owner-topic-crosswalk-h893.json';") &&
  !analyzerBefore.includes("const h894Path = chronology + '/member-year-owner-topic-crosswalk-h894.json';"), 'H865 H893 import point changed or H894 is already registered.');
let analyzerAfter = analyzerBefore.replace(
  "const h893Path = chronology + '/member-year-owner-topic-crosswalk-h893.json';\nconst h893 = fs.existsSync(path.join(root, h893Path)) ? read(h893Path) : null;",
  "const h893Path = chronology + '/member-year-owner-topic-crosswalk-h893.json';\nconst h893 = fs.existsSync(path.join(root, h893Path)) ? read(h893Path) : null;\nconst h894Path = chronology + '/member-year-owner-topic-crosswalk-h894.json';\nconst h894 = fs.existsSync(path.join(root, h894Path)) ? read(h894Path) : null;",
);
assert(analyzerAfter !== analyzerBefore, 'H865 H894 import declaration patch failed.');
analyzerAfter = analyzerAfter.replace('h891, h892, h893].filter(Boolean)', 'h891, h892, h893, h894].filter(Boolean)');
assert(analyzerAfter !== analyzerBefore && analyzerAfter.includes('h891, h892, h893, h894].filter(Boolean)'), 'H865 H894 aggregation patch failed.');

const report = `# H894｜Team K初日的入場與遠距觀看入口，補上村彩子一個來源標註owner\n\n2006-04-01是Team K的初日。AKB48官方Blog當日寫明：發文時門票已售罄、現場發放取消等候整理券，劇場咖啡可觀看公演，FOMA V-live亦提供遠距觀看。夏まゆみ同期年表記錄17名甄選新成員於當日作為Team K公開。這些事實能形成一個清楚的玩家情境：住得近但門票已售罄、嘗試候補、到咖啡觀看、從遠方使用遠距管道，或照常上學／上班後再補看消息。費用、資格、候補成功率、FOMA設備與收費條件均未知，所以沒有推算機率或玩家必然結果。\n\n**個人名單界線：**官方初日Blog與編舞者頁面均未列姓名。二級資料頁的K1首演表列上村彩子為2006-04-01首演成員；本批把她保留為「二級名單標註」而非官方as-run證明，只增加一筆共享Team K題材owner。官方K1錄音頁的16名「収録メンバー」是錄音credit，不是首演cast，也不能據此排除上村。\n\n**基線 → 本輪新增 → 實際驗證：**H865基線797／1,413（56.4%），minimum/preferred gap1,168／2,529；2006有2列、8槽。新增3 sources、1 claim、1 central event、1 event family、1 member-event／owner；人年列0，floor crossings 0。寫後為797／1,413（56.4%），gap1,167／2,528；2006仍2列但gap8→7，上村1/5→2/5。完整成員人年分母及整體完成率仍unknown。\n\n**runtime：**本批research-only；active growth-0.123.0／moments v106／save schema1不變，無route、moment、選項或存檔更改；研究稿不能當可玩驗收。\n`;
const qa = `# H894 static acceptance｜Team K opening / Uemura owner\n\n- [x] Baseline H865 read-only: 1,413 known rows, 797 at floor (56.4%); minimum/preferred gap 1,168/2,529; 2006 has two underfloor rows and eight slots.\n- [x] Official AKB48 Blog directly opened: Team K first day; ticket sold out as of post, waitlist slips, theater-cafe viewing and FOMA V-live described. The post names no cast.\n- [x] Choreographer-owned archive directly opened: 17 selected members are described as joining and debuting as Team K on 2006-04-01; no names.\n- [x] 48pedia page directly opened: its secondary stage table lists 17 first-performance names, including 上村彩子; this source is explicitly not treated as an official as-run cast.\n- [x] Exact roster/coverage intersection with H865 2006 underfloor rows is one person: 上村彩子; existing withdrawal topic remains separate.\n- [x] Added 3 sources, 1 claim, 1 event, 1 member-event/owner link and 1 event family; no member-year row or runtime feature added.\n- [x] H865 after: 797/1,413 remains 56.4%; gaps 1,168/2,529→1,167/2,528; 2006 gap 8→7; no floor crossing.\n- [x] Matrix 672/670, reference-only 52, code-wired-unverified 27, runtime verified 0; playable matrix unchanged at 186/1,757.\n- [x] No compiler/build/tests/browser/gameplay/save-load/replay/R15 validation executed.\n- [ ] Full official opening-night named cast, ticket prices/capacity/waitlist outcomes, cafe access terms, FOMA eligibility/fees, and player awareness remain unknown.\n`;
const heading = `# 最新進度｜H894（2026-11-30：Team K初日的候補／咖啡／FOMA入口，補上村彩子）\n\n## 基線 → 本輪新增 → 實際驗證 → 下一入口\n\n- **基線：**H893後H865為797／1,413已知人年列達floor（56.4%），minimum/preferred gap1,168／2,529；2006為2列／8槽。完整分母及整體完成率unknown。\n- **本輪新增：**AKB48官方Blog、夏まゆみ同期年表及エケペディアStage表新增3 sources、1 claim、1 central event、1 event family、1筆上村彩子member-event／owner link；新的人年列0。\n- **實際驗證：**官方Blog確認2006-04-01 Team K初日及當時門票售罄、候補整理券、咖啡觀看與FOMA V-live；夏まゆみ頁面確認17名新成員加入並公開。官方來源未列姓名；上村的首演日期只由二級Stage名單標註，未稱官方as-run。H865變成797／1,413（56.4%），gap1,167／2,528；2006 gap8→7，上村1/5→2/5，floor crossing0。\n- **未完成／限制：**首演官方完整姓名名單、票價／容量／候補成功率、咖啡觀看條件、FOMA使用資格與費用、玩家接觸時間均unknown。\n- **矩陣／runtime：**History672／670、reference-only52、code-wired27、runtime0；playable186／1,757。growth-0.123.0／moments v106／schema1不變。研究內容不是可玩驗收。\n- **下一步：**續找1–7期及歷代神8 underfloor的另一批不同官方／同期工作；優先有明確姓名參與的來源。對2005開荒期不把整體公演季拆卡湊數；完成候選budget後轉向玩法觸發與實玩驗收。\n\n產物：[H894研究稿](docs/research/akb-2006-team-k-k1-debut-access-and-uemura-owner-h894.md)、[靜態驗收](docs/qa/h894-team-k-k1-uemura-owner-static-acceptance.md)、[owner crosswalk](data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h894.json)、[H865重算](output/h894/h865-opportunity-scan.json)、[prewrite manifest](output/h894/prewrite-2026-11-30/manifest.json)、[postwrite manifest](output/h894/postwrite-2026-11-30/manifest.json)。\n\n---\n\n`;
const task = `# H894｜Team K初日與上村彩子shared owner（reference-study-only）\n\n- [x] 直接核對AKB官方Blog與夏まゆみ2006-04-01同期年表：Team K初日、17名新成員及售罄／候補／咖啡／FOMA觀看入口。\n- [x] 直接讀取二級エケペディア首演名單，保留其來源層級；官方來源未提供具名as-run cast。\n- [x] 只把H865 underfloor 2006的上村彩子連到一個Team K debut/access shared topic；不把官方16名錄音credit當首演名單。\n- [x] 新增3 sources／1 claim／1 central event／1 member-event-owner／1 family；新member-year0、floor crossing0。\n- [x] H865 gap1,168/2,529→1,167/2,528；2006 gap8→7；known-row rate維持797/1,413=56.4%。\n- [x] 更新H865 analyzer、source inventory、history/content matrices、研究／QA／進度／handoff及hash manifests。\n- [ ] 繼續找有來源且不重複的1–7期／歷代神8 shared work；完整分母仍unknown。\n\n---\n\n`;
const handoff = `# 最新交接｜H894（2026-11-30；Team K初日access event）\n\n- **Event/topic：**${eventId}／${topicId}；2006-04-01 Team K初日與當時售罄／候補／劇場咖啡／FOMA V-live觀看入口。\n- **Sources:** S2410 official blog, S2411 Natsu Mayumi choreographer archive, S2412 secondary 48pedia roster; also references official chronology S01 and official 16-person recording-credit source S548.\n- **Owner:** 上村彩子2006年由1/5→2/5。官方來源未列具名cast；個人初日列名出自二級Stage表，保留此層級。新增1 owner、0 crossing。\n- **H865:** 797/1,413仍56.4%；gap 1,168/2,529→1,167/2,528；2006 2列／8槽→2列／7槽。完整分母unknown。\n- **產物：**研究 ${reportFile}；QA ${qaFile}；crosswalk ${crosswalkFile}；scan ${scanFile}；pre/post manifests under ${out}/。\n- **Runtime:** growth-0.123.0／moments v106／schema1 unchanged；playable186/1,757；未改未實玩。\n- **下一步：**沿H865 early-cohort underfloor list找另一個日期獨立的、具名來源支持的群體工作。\n\n---\n\n`;
const debug = `# DEBUG／驗收交接｜H894\n\n- Write：node scripts/reconcile-h894-team-k-debut-uemura-owner.mjs --write；唯讀重跑：node scripts/reconcile-h894-team-k-debut-uemura-owner.mjs。\n- 腳本會檢查baseline、17人secondary roster、精確H865 owner交集、重複topic及寫後H865結果。\n- Research-only；未跑R15 validator、compiler/build/tests/browser/gameplay/save-load/replay。\n- Runtime、save schema、replay及playable matrix未改。\n\n---\n\n`;
const inventory = `# H894｜2006 Team K初日與觀看入口來源（2026-11-30）\n\n- **AKB15-S2410／C2409**：[AKB48 Official Blog](https://ameblo.jp/akihabara48/entry-10010828183.html)（2006-04-01）直開確認Team K初日；發文時票已售罄、分發取消等候整理券，提及咖啡觀看及FOMA V-live。名單、票價、容量、候補機率及遠距觀看條款未知。\n- **AKB15-S2411／C2409**：[夏まゆみ同期編舞者年表](https://www.natsufun-keyhearts.co.jp/andnow_2006.html)（2006-04-01）直開稱17名甄選新成員當日作為Team K公開；沒有姓名表。\n- **AKB15-S2412／C2409**：[エケペディア Team K 1st Stage表](https://48pedia.org/%E3%83%81%E3%83%BC%E3%83%A0K_1st_Stage%E3%80%8CPARTY%E3%81%8C%E5%A7%8B%E3%81%BE%E3%82%8B%E3%82%88%E3%80%8D)（直接檢視）列17名首演成員，含上村彩子；出版／更新日未知。只作二級歸屬證據，官方Blog與編舞者頁未獨立列出17人姓名。官方錄音頁AKB15-S548的16人recording credit不是首演名單。\n- H865只為一個未達floor人年列上村彩子新增shared topic；此資料不代表她當晚的具名官方演出記錄。研究稿、QA及reconciler見[H894研究](docs/research/akb-2006-team-k-k1-debut-access-and-uemura-owner-h894.md)。\n\n---\n\n`;

budget.as_of = '2026-11-30';
budget.latest_2006_team_k_k1_debut_uemura_owner_h894 = {
  id: batch, status: 'research_only_official_group_event_secondary_named_owner_attribution', year: 2006,
  new_sources: 3, new_claims: 1, new_central_events: 1, new_member_events: 1, new_member_year_rows: 0,
  new_distinct_event_families: 1, owner_links_added: 1, floor_crossings: 0,
  baseline_known_rows_meeting_floor: '797/1413', updated_known_rows_meeting_floor: '797/1413',
  baseline_gap_slots: { minimum: 1168, preferred: 2529 }, updated_gap_slots: { minimum: 1167, preferred: 2528 },
  year_2006_gap_slots: { before: 8, after: 7 }, denominator_complete: false, overall_completion_percent: null, runtime_verified: false,
  note: 'Official contemporaneous sources establish the Team K opening/access event and a 17-member debut, but do not name the cast. Uemura’s opening-day roster inclusion is attributed to a secondary stage table; do not describe the link as an official as-run lineup.',
};
budget.acceptance.push({ id: 'H642-H894', criterion: 'Keep the official Team K first-day access record separate from secondary individual cast attribution; add only the named underfloor owner.', evidence: 'H894; AKB15-S01/S2410/S2411/S2412/S548; C2409; H865 scan', research_verified: true, runtime_verified: false });

const files = [sourceFile, claimFile, eventFile, memberEventFile, crosswalkFile, analyzerFile, matrixFile, budgetFile, sourceInventoryFile,
  reportFile, qaFile, scanFile, 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', scriptFile];
write(sourceFile, sources); write(claimFile, claims); write(eventFile, events); write(memberEventFile, memberEvents);
write(crosswalkFile, ownerCrosswalk); write(matrixFile, matrix); write(budgetFile, budget); writeText(analyzerFile, analyzerAfter);
write(reportFile, report); write(qaFile, qa);
for (const [file, prefix] of [['README.md', heading], ['PROGRESS.md', heading], ['TASKS.md', task], ['CODEX_HANDOFF.md', handoff], ['DEBUG_HANDOFF.md', debug], [sourceInventoryFile, inventory]]) {
  const current = fs.readFileSync(path.join(root, file), 'utf8');
  assert(!current.startsWith(prefix), `${batch} prefix already present in ${file}; inspect partial state.`);
  writeText(file, `${prefix}${current}`);
}

const after = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
assert(after.baseline.rows === 1413 && after.baseline.rows_meeting_floor === 797 && after.baseline.minimum_assignment_gap_slots === 1167 &&
  after.baseline.preferred_assignment_gap_slots === 2528 && after.priority_deficits_by_year['2006']?.rows === 2 &&
  after.priority_deficits_by_year['2006']?.gap_slots === 7 && after.priority_deficits_by_year['2006']?.names.includes('上村彩子:2/5'),
`Unexpected H894 postwrite H865: ${JSON.stringify(after.baseline)} / ${JSON.stringify(after.priority_deficits_by_year['2006'])}`);
write(scanFile, after);
const postwriteFiles = [...new Set([...files, `${ch}/member-year-owner-topic-crosswalk-h894.json`])];
fs.mkdirSync(path.join(root, postwriteDir), { recursive: true });
write(`${postwriteDir}/manifest.json`, { batch, created_at: '2026-11-30', files: postwriteFiles.map((file) => ({
  path: file, bytes: fs.statSync(path.join(root, file)).size, sha256: sha(file),
})) });
console.log(JSON.stringify({ batch, new_sources: newSources.length, new_claims: 1, new_central_events: 1,
  new_event_families: 1, member_events_added: memberLinks.length, owner_links_added: owners.length, floor_crossings: floorCrossings,
  baseline: before.baseline, after: after.baseline, year_2006_after: after.priority_deficits_by_year['2006'],
  prewrite_files: prewriteFiles.length, postwrite_files: postwriteFiles.length, runtime_verified: false }, null, 2));
