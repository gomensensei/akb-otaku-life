import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const ms = 'data/research/2026-10-25-akb-milestones';
const ch = 'data/research/2026-10-25-member-chronology';
const batch = 'H891';
const eventId = 'akb-2007-team-b-b1-midrun-photo-report-2007-08-28';
const topicId = 'akb_2007_team_b_b1_midrun_photo_report_20070828';
const sourceId = 'AKB15-S2409';
const claimId = 'AKB15-C2407';
const writeMode = process.argv.includes('--write');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, data) => {
  const target = path.join(root, file);
  const temp = `${target}.h891-tmp`;
  fs.writeFileSync(temp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(temp, target);
};
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');

const sourceFile = `${ms}/sources.json`;
const claimFile = `${ms}/claims.json`;
const eventFile = `${ms}/events.json`;
const memberEventFile = `${ms}/member-events.json`;
const coverageFile = `${ch}/member-year-coverage.json`;
const crosswalkFile = `${ch}/member-year-owner-topic-crosswalk-h891.json`;
const analyzerFile = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const matrixFile = 'config/qa/history-interaction-matrix.json';
const budgetFile = 'config/qa/content-budget-matrix.json';
const scanFile = 'output/h891/h865-opportunity-scan.json';
const backupFiles = [sourceFile, claimFile, eventFile, memberEventFile, coverageFile, analyzerFile, matrixFile, budgetFile,
  'scripts/reconcile-h891-team-b-midrun-photo-report.mjs', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];

const sources = read(sourceFile);
const claims = read(claimFile);
const events = read(eventFile);
const memberEvents = read(memberEventFile);
const coverage = read(coverageFile);
const matrix = read(matrixFile);
const budget = read(budgetFile);
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const rowsByName = new Map(coverage.member_years.map((row) => [`${row.name_ja}@${row.year}`, row]));
const crosswalkExists = fs.existsSync(path.join(root, crosswalkFile));

if (crosswalkExists && !writeMode) {
  const saved = read(crosswalkFile);
  assert(saved.batch === batch && events.some((row) => row.id === eventId) && matrix.rows.some((row) => row.id === batch),
    'H891 partial state detected; inspect artifacts before continuing.');
  console.log(JSON.stringify({ batch, status: 'already_applied_read_only_verified', no_rewrite: true }));
  process.exit(0);
}
assert(writeMode, 'Refusing to mutate research ledgers without --write.');
assert(!crosswalkExists && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === batch),
  'H891 has a prior or partial write; inspect existing artifacts and do not overwrite.');
assert(!sourceById.has(sourceId) && !claimById.has(claimId), 'H891 source or claim ID already exists.');
assert(!memberEvents.some((row) => row.topic_group === topicId), 'H891 topic already exists in member events.');
assert(matrix.counts.rows === 668 && matrix.counts.checks === 666 && matrix.counts.reference_study_only === 48,
  `H890 history matrix baseline changed: ${JSON.stringify(matrix.counts)}`);
assert(sourceById.has('AKB15-S01'), 'Current official Chronicle source is missing.');

const beforeScan = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
const baseline = beforeScan.baseline;
assert(baseline.rows === 1413 && baseline.rows_meeting_floor === 787 && baseline.minimum_assignment_gap_slots === 1197 &&
  baseline.preferred_assignment_gap_slots === 2558, `H890 H865 baseline changed: ${JSON.stringify(baseline)}`);
const deficitRows = beforeScan.priority_deficits_by_year['2007'].names.map((value) => {
  const match = value.match(/^(.*):(\d+)\/(\d+)$/u);
  return match ? { name: match[1], count: Number(match[2]), floor: Number(match[3]) } : null;
}).filter(Boolean);
const deficitByName = new Map(deficitRows.map((row) => [row.name, row]));

const sourceRoster = ['渡邊志穂', '浦野一美', '井上奈瑠', '米沢瑠美', '仲谷明香', '野口玲菜', '多田愛佳', '平嶋夏海',
  '柏木由紀', '渡辺麻友', '片山陽加', '早乙女美樹', '菊地彩香', '松岡由紀', '仲川遥香', '田名部生来'];
assert(new Set(sourceRoster).size === 16, 'The source-attributed B1 report roster must have 16 distinct names.');
const ownerCredits = ['松岡由紀', '早乙女美樹', '柏木由紀', '野口玲菜'].map((name) => {
  const deficit = deficitByName.get(name);
  const row = rowsByName.get(`${name}@2007`);
  assert(deficit && row && !row.counted_topic_ids?.includes(topicId), `Missing or duplicate H865 2007 owner row: ${name}`);
  return { name, row, currentCount: deficit.count, floor: deficit.floor };
});
const found = [...deficitByName.keys()].filter((name) => sourceRoster.includes(name));
assert(JSON.stringify(found.sort()) === JSON.stringify(ownerCredits.map((row) => row.name).sort()),
  `Unexpected exact source-roster/underfloor intersection: ${found.join(', ')}`);
assert(ownerCredits.filter((row) => row.floor - row.currentCount === 1).length === 4,
  'Expected four owners to cross their cohort floor, including the 8-topic historical-kami8 floor.');

const rosterCrosswalk = sourceRoster.map((name) => {
  const row = rowsByName.get(`${name}@2007`);
  const deficit = deficitByName.get(name);
  return {
    member_name_ja: name,
    member_year_record_exists: Boolean(row),
    below_floor_in_h865: Boolean(deficit),
    canonical_member_id: row?.member_id ?? null,
    owner_credit_added: ownerCredits.some((owner) => owner.name === name),
    note: name === '菊地彩香'
      ? 'The 2007 source spells the name 菊地彩香 and distinguishes it from 菊池; do not merge this spelling to 菊地あやか without an identity review.'
      : ownerCredits.some((owner) => owner.name === name)
        ? 'Exact name appears in the contemporaneous report; one shared topic is credited for this dated report/performance only.'
        : 'Retained as part of the source-attributed roster; no owner link added because no exact H865 underfloor row is present.'
  };
});

const source = {
  id: sourceId,
  title: 'スクランブルエッグ：AKB48 Team B「青春ガールズ」2007-08-28劇場公演フォトレポート',
  url: 'https://www.scramble-egg.com/artist/akb48/31team_b_1st1.htm',
  published_at: null,
  publication_date_status: 'The indexed article excerpt displays Last Updated: 2007-09-20; original publication date and first public availability are unknown.',
  retrieved_at: '2026-11-30',
  source_level: 'B_contemporaneous_idol_media_report_search_excerpt_direct_open_failed',
  observed_via: 'Web search returned a substantial excerpt of the original article. It identifies a Team B「青春ガールズ」photo report at AKB48劇場 on 2007-08-28 and includes 16 stage self-introduction names plus song-role details. Direct page opens on 2026-11-30 failed with cache miss; retain the retrieval limit and do not reproduce article prose or infer beyond the returned text.',
  content_sensitivity: 'public_performance_and_member_self_introductions; paraphrase only; no private-member inference',
  claims: [claimId],
};
const claim = {
  id: claimId,
  claim: 'スクランブルエッグ的同期フォト報導將取材演出標為2007-08-28、AKB48劇場Team B「青春ガールズ」公演；其搜索索引所提供的文章內容列出16名成員自我介紹及多首曲目的分組／演出角色。文章標示最後更新2007-09-20，但原始初刊日期未知；直接頁面抓取失敗，因此此批保留搜索索引摘錄的取材限制。',
  source_ids: [sourceId, 'AKB15-S01'], event_date: '2007-08-28', known_since: '2007-09-20',
  valid_from: '2007-08-28', valid_to: '2007-08-28',
  date_precision: 'The article excerpt identifies the photo-report shoot/performance date as 2007-08-28 and displays a 2007-09-20 last-updated date; initial publication date unknown.',
  verification_status: 'contemporaneous_source_search_excerpt; direct_page_open_failed_cache_miss; named_roster_attributed_to_report',
  claim_type: 'AKB48_2007_TEAM_B_B1_MIDRUN_PERFORMANCE_PHOTO_REPORT', module: 'DATED_STAGE_PERFORMANCE_AND_MEDIA_COVERAGE',
  sensitivity: 'public_group_performance_and_self_introductions', rights_status: 'metadata_and_factual_paraphrase_only',
  content_review_status: 'Research-only pending direct source-page retrieval; do not reproduce source prose or present search-excerpt status as direct page verification.',
};

const event = {
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2007-08-28', known_since: '2007-09-20', kind: 'team_b_first_stage_midrun_photo_report_and_dated_performance',
  title: '2007-08-28 Team B「青春ガールズ」劇場公演フォトレポート', venue: 'AKB48劇場, 秋葉原, 東京',
  source_ids: ['AKB15-S01', sourceId], claim_ids: [claimId],
  verification_status: 'A current official Chronicle places Team B 1st Stage「青春ガールズ」between 2007-04-08 and 2007-10-02; a contemporaneous media search excerpt dates its photo report to 2007-08-28 and lists 16 self-introductions. The original article could not be directly opened in this review.',
  actual_attendance: 'The source excerpt identifies member self-introductions during the dated performance and song roles. It is an article-based participant record, not an official roster or independent attendance register.',
  actual_roster: { source_attributed_names: sourceRoster, count: sourceRoster.length, type: 'contemporaneous article self-introductions/song-role notes; not official membership roster', identity_review_needed: ['菊地彩香'] },
  group_relation: 'One dated mid-run Team B B1 stage report/performance, distinct from the 2007-04-08 first-stage opening and the 2007 Beijing overseas show. Count one media/performance topic family, not each song or quote as a separate event.',
  playability: 'research_only; a future player could encounter a paraphrased report after its documented latest-update date if media access and interest allow; no runtime route is added.',
  related_event_ids: ['akb-2007-team-b-first-stage-opening-day'],
  scope_note: 'Search-result excerpt includes the article text; direct opens failed with cache miss. Use only facts shown in the returned excerpt, retain publication-date uncertainty and the 菊地彩香/菊地あやか identity distinction, and do not infer full Team B membership or any private feelings. The report’s reviewer commentary is not a group consensus.',
};

const memberLinks = ownerCredits.map(({ name, row, currentCount, floor }) => ({
  id: `akb15-member-2007-team-b-b1-report-${row.member_id.slice('akb-person:'.length)}`,
  generation: row.generation ?? null, cohort: row.cohort_label, member_id: row.member_id, member_name_ja: name,
  event_date: '2007-08-28', known_since: '2007-09-20', kind: 'shared_team_b1_midrun_photo_report_topic',
  topic_group: topicId, related_event_id: eventId,
  source_ids: [sourceId, 'AKB15-S01'], claim_ids: [claimId],
  verification_status: 'Exact name appears in the contemporaneous article search excerpt for self-introductions/performance; direct page retrieval failed and is recorded as a limitation.',
  content_sensitivity: 'public_group_performance; no invented dialogue or member-to-player relationship',
  member_year_counted: true,
  research_target_tier: floor === 8 ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_priority_5_topics',
  playability: 'research_only; no runtime route or player choice added',
  date_precision: 'Performance date shown as 2007-08-28; article last-updated date shown as 2007-09-20; initial publication date unknown.',
  scope_note: `One shared dated report/performance topic. Existing 2007 topics before this link: ${currentCount}/${floor}. This does not count the 2007-04-08 B1 opening or 2007 Beijing live again.`,
}));
memberEvents.push(...memberLinks);
const ownerCrosswalk = ownerCredits.map(({ name, row, currentCount, floor }) => ({
  member_id: row.member_id, member_year_id: `${row.member_id}@2007`, year: 2007, name_ja: name,
  cohort_label: row.cohort_label, existing_topic_count: currentCount, target_floor: floor,
  after_topic_count: currentCount + 1, topic_id: topicId, event_family_id: eventId,
  source_ids: [sourceId, 'AKB15-S01'], claim_ids: [claimId],
  credit_basis: 'Exact name in a contemporaneous report’s self-introductions/performance notes for the 2007-08-28 show; report was captured through indexed excerpt, with direct-open limitation retained.',
}));
const crossings = ownerCrosswalk.filter((row) => row.existing_topic_count < row.target_floor && row.after_topic_count >= row.target_floor).length;
assert(crossings === 4, `Unexpected H891 floor crossings: ${crossings}`);

const crosswalk = {
  schema: 1, batch, created_at: '2026-11-30', status: 'research_only_contemporaneous_report_excerpt; direct page retrieval pending; no runtime verification',
  event_id: eventId, topic_id: topicId, event_family_count_added: 1, new_member_year_rows_added: 0,
  source_ids_added: [sourceId], claim_ids_added: [claimId],
  retrieval_limit: 'Original article search excerpt was available; direct page opens returned cache miss. Facts and names are limited to that excerpt.',
  source_attributed_roster: sourceRoster,
  roster_crosswalk: rosterCrosswalk,
  owner_credits: ownerCrosswalk,
  baseline: { ...baseline, year_2007_priority_rows_below_floor: 26, year_2007_priority_gap_slots: 79 },
  expected_after: {
    rows: baseline.rows, rows_meeting_floor: baseline.rows_meeting_floor + crossings,
    rows_below_floor: baseline.rows_below_floor - crossings,
    minimum_assignment_gap_slots: baseline.minimum_assignment_gap_slots - crossings,
    preferred_assignment_gap_slots: baseline.preferred_assignment_gap_slots - crossings,
    known_row_meeting_rate_percent: Number((((baseline.rows_meeting_floor + crossings) / baseline.rows) * 100).toFixed(1)),
    owner_topic_links_added: ownerCrosswalk.length, floor_crossings: crossings,
    year_2007_priority_rows_below_floor: 22, year_2007_priority_gap_slots: 75,
  },
  caveats: [
    'The report is a contemporaneous media source, but its page was not directly retrievable in this review; the returned search excerpt is retained as a source limitation.',
    'The reported self-introduction list is not asserted to be an official complete membership roster.',
    'The article spelling 菊地彩香 is not automatically merged to canonical 菊地あやか.',
    'This is one dated mid-run photo-report/performance family, not a credit for every song or every stage show.',
    'No runtime moment, player attendance, ticket odds, dialogue, or member-to-player relationship is asserted.',
  ],
};

const matrixRow = {
  id: batch, subject: '2007-08-28 Team B「青春ガールズ」同期フォト報導／劇場公演', year_range: '2007-08-28',
  source_ids: ['AKB15-S01', sourceId], claim_ids: [claimId],
  runtime_status: 'reference_study_only', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  research_status: 'Official chronology bounds the B1 stage period; a contemporaneous media search excerpt dates the photo report and lists 16 self-introductions. Four exact underfloor names have shared topic links; page retrieval limitation and name-identity caveat retained.',
  acceptance_contract: 'Count one dated media/performance family only. Add links solely to exact canonical names that are underfloor in 2007; do not re-count the stage opening, second stage, or Beijing live; do not merge 菊地彩香 to 菊地あやか; do not claim direct page verification or runtime playability.',
  evidence: [`${ms}/events.json#${eventId}`, `${ch}/member-year-owner-topic-crosswalk-h891.json`, analyzerFile],
  owner_assignments_added: ownerCrosswalk.length, owner_floor_crossings: crossings, event_families_added: 1,
};
matrix.rows.unshift(matrixRow);
matrix.date = '2026-11-30';
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.reference_study_only += 1;

const analyzerBefore = fs.readFileSync(path.join(root, analyzerFile), 'utf8');
assert(analyzerBefore.includes("const h890Path = chronology + '/member-year-owner-topic-crosswalk-h890.json';") &&
  !analyzerBefore.includes("const h891Path = chronology + '/member-year-owner-topic-crosswalk-h891.json';"), 'H865 import point changed; inspect before writing.');
let analyzerAfter = analyzerBefore.replace(
  "const h890Path = chronology + '/member-year-owner-topic-crosswalk-h890.json';\nconst h890 = fs.existsSync(path.join(root, h890Path)) ? read(h890Path) : null;",
  "const h890Path = chronology + '/member-year-owner-topic-crosswalk-h890.json';\nconst h890 = fs.existsSync(path.join(root, h890Path)) ? read(h890Path) : null;\nconst h891Path = chronology + '/member-year-owner-topic-crosswalk-h891.json';\nconst h891 = fs.existsSync(path.join(root, h891Path)) ? read(h891Path) : null;",
);
assert(analyzerAfter !== analyzerBefore, 'H865 H891 crosswalk declaration was not patched.');
analyzerAfter = analyzerAfter.replace(
  '[h862, h863, h864, h865, h866, h867, h868, h869, h870, h872, h873, h875, h876, h878, h879, h881, h882, h883, h884, h886, h887, h888, h889, h890].filter(Boolean)',
  '[h862, h863, h864, h865, h866, h867, h868, h869, h870, h872, h873, h875, h876, h878, h879, h881, h882, h883, h884, h886, h887, h888, h889, h890, h891].filter(Boolean)',
);
assert(analyzerAfter !== analyzerBefore && analyzerAfter.includes('h891].filter(Boolean)'), 'H865 H891 aggregation array was not patched.');

const prewriteDir = 'output/h891/prewrite-2026-11-30';
fs.mkdirSync(path.join(root, prewriteDir), { recursive: true });
for (const file of backupFiles) {
  const destination = path.join(root, prewriteDir, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join(root, file), destination);
}
write(`${prewriteDir}/manifest.json`, {
  batch, created_at: '2026-11-30', files: backupFiles.map((file) => ({
    path: file, bytes: fs.statSync(path.join(root, prewriteDir, file)).size, sha256: sha(path.join(prewriteDir, file)),
  })),
});

sources.push(source); claims.push(claim); events.push(event);
sourceById.get('AKB15-S01').claims = [...new Set([...(sourceById.get('AKB15-S01').claims || []), claimId])];
budget.as_of = '2026-11-30';
budget.latest_2007_team_b_midrun_photo_report_h891 = {
  id: batch, status: 'research_only_contemporaneous_search_excerpt_with_direct_open_limit', year: 2007,
  new_sources: 1, new_claims: 1, new_central_events: 1, new_member_events: memberLinks.length,
  new_member_year_rows: 0, new_distinct_event_families: 1, owner_links_added: ownerCrosswalk.length, floor_crossings: crossings,
  baseline_known_rows_meeting_floor: `${baseline.rows_meeting_floor}/${baseline.rows}`,
  updated_known_rows_meeting_floor: `${baseline.rows_meeting_floor + crossings}/${baseline.rows}`,
  baseline_gap_slots: { minimum: baseline.minimum_assignment_gap_slots, preferred: baseline.preferred_assignment_gap_slots },
  updated_gap_slots: { minimum: baseline.minimum_assignment_gap_slots - crossings, preferred: baseline.preferred_assignment_gap_slots - crossings },
  denominator_complete: false, overall_completion_percent: null, runtime_verified: false,
  note: 'Four exact owner names are credited from a contemporaneous article excerpt. The page did not open directly; article date, original publication date and 菊地 name identity caveats are preserved.',
};
budget.acceptance.push({ id: 'H642-H891', criterion: 'Credit exact H865-underfloor members named in a dated Team B B1 mid-run report; preserve direct-open and publication-date limits, and avoid duplicate opening/Beijing topics.', evidence: 'H891; AKB15-S01/S2409; C2407; H865 scan', research_verified: true, runtime_verified: false });

write(sourceFile, sources); write(claimFile, claims); write(eventFile, events); write(memberEventFile, memberEvents);
write(crosswalkFile, crosswalk); write(matrixFile, matrix); write(budgetFile, budget);
fs.writeFileSync(path.join(root, analyzerFile), analyzerAfter, 'utf8');
const afterScan = JSON.parse(execFileSync(process.execPath, [path.join(root, analyzerFile)], { cwd: root, encoding: 'utf8' }));
fs.mkdirSync(path.dirname(path.join(root, scanFile)), { recursive: true });
write(scanFile, afterScan);
assert(afterScan.baseline.rows_meeting_floor === 791 && afterScan.baseline.minimum_assignment_gap_slots === 1193 &&
  afterScan.baseline.preferred_assignment_gap_slots === 2554 &&
  afterScan.priority_deficits_by_year['2007'].rows === 22 && afterScan.priority_deficits_by_year['2007'].gap_slots === 75,
  `Unexpected postwrite H865 result: ${JSON.stringify(afterScan.baseline)}`);
console.log(JSON.stringify({ batch, source_added: 1, claim_added: 1, event_added: 1, member_events_added: memberLinks.length,
  owner_links_added: ownerCrosswalk.length, floor_crossings: crossings, baseline, after: afterScan.baseline,
  year_2007_after: afterScan.priority_deficits_by_year['2007'], prewrite_files: backupFiles.length, runtime_verified: false }, null, 2));
