import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const readText = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const readJson = (file) => JSON.parse(readText(file));
const checks = [];
const check = (id, ok, detail) => {
  checks.push({ id, status: ok ? 'PASS' : 'FAIL', detail });
  if (!ok) throw new Error(`${id}: ${detail}`);
};

const source = readJson('data/research/2026-10-25-akb-milestones/sources.json').find((row) => row.id === 'AKB15-S1597');
const claim = readJson('data/research/2026-10-25-akb-milestones/claims.json').find((row) => row.id === 'AKB15-C1626');
const event = readJson('data/research/2026-10-25-akb-milestones/events.json').find((row) => row.id === 'akb-2014-nonaka-tour-twenty-three-remaining-schedule');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const ownerRows = memberEvents.filter((row) => row.id === 'akb15-member-h886-tour-route-kojima-d49b6f930135');
const crosswalk = readJson('data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h886.json');
const h865 = readJson('output/h886/h865-opportunity-scan.json');
const h880 = readJson('output/h886/central-roster-opportunity-scan.json');
const centralCandidate = h880.events.find((row) => row.event_id === 'akb-2014-nonaka-tour-twenty-three-remaining-schedule');
const history = readJson('config/qa/history-interaction-matrix.json');
const historyRow = history.rows.find((row) => row.id === 'H886');
const playable = readJson('config/qa/playable-slice-matrix.json');
const playableCriteria = playable.features.reduce((sum, row) => sum + row.acceptance.length, 0);

check('source:oricon-direct-reopen', source?.url === 'https://www.oricon.co.jp/news/2041096/full/' && source.retrieved_at === '2026-11-30' && source.retrieval_status.includes('directly_reopened'), 'contemporaneous ORICON page re-opened and retrieval noted');
check('claim:event-speakers', claim?.event_date === '2014-08-18' && claim.source_ids.includes('AKB15-S1597') && /小嶋陽菜/.test(claim.claim) && /高橋みなみ/.test(claim.claim), 'existing claim names the dated group announcement and both separately attributed speakers');
check('event:announcement-scope', event?.event_date === '2014-08-18' && event.member_ids.includes('akb-person:d49b6f930135') && event.member_ids.includes('akb-person:b74d55ad9b06') && event.remaining_venue_count === 23 && event.remaining_performance_count === 32, 'existing central event matches the schedule announcement');
check('owner:single-credit', ownerRows.length === 1 && ownerRows[0].member_year_counted === true && ownerRows[0].member_id === 'akb-person:d49b6f930135' && ownerRows[0].topic_group === crosswalk.owner_credits[0].topic_id, 'one exact canonical 小嶋陽菜 owner row with one event-family topic');
check('owner:no-duplicate', memberEvents.filter((row) => row.member_id === 'akb-person:d49b6f930135' && Number(row.member_year || row.event_date?.slice(0, 4)) === 2014 && row.topic_group === crosswalk.owner_credits[0].topic_id).length === 1, 'the 2014 member-year has exactly one H886 topic row');
check('crosswalk:projection', crosswalk.baseline.minimum_assignment_gap_slots === 1212 && crosswalk.after_projection.minimum_assignment_gap_slots === 1211 && crosswalk.after_projection.preferred_assignment_gap_slots === 2572 && crosswalk.counts.owner_assignments_added === 1 && crosswalk.counts.floors_crossed.length === 0, 'crosswalk reports one deficit slot reduced and no floor crossings');
check('h865:effective-union', h865.baseline.rows === 1413 && h865.baseline.rows_meeting_floor === 777 && h865.baseline.minimum_assignment_gap_slots === 1211 && h865.baseline.preferred_assignment_gap_slots === 2572 && h865.priority_deficits_by_year['2014'].gap_slots === 33 && h865.priority_deficits_by_year['2014'].names.includes('小嶋陽菜:7/8'), 'H865 analyzer includes H886 and reports the updated known-row union');
check('h880:candidate-closed', Boolean(centralCandidate) && centralCandidate.potential_net_owner_names.length === 0 && centralCandidate.members.some((row) => row.name_ja === '小嶋陽菜' && row.explicit_owner_row && row.family_already_counted), 'refreshed H880 scan no longer proposes the credited Kojima owner');
check('matrix:history-counts', history.rows.length === 665 && history.counts.rows === 665 && history.counts.checks === 663 && history.counts.reference_study_only === 46 && history.counts.code_wired_unverified === 26 && history.counts.runtime_verified_contracts === 0 && historyRow.runtime_verified === false, 'history matrix adds one reference-only row and preserves runtime zero');
check('matrix:playable-unchanged', playable.engine_version === 'growth-0.122.0' && playable.features.length === 185 && playableCriteria === 1749, 'no new route or runtime acceptance criteria added in H886');
check('artifacts:docs', ['docs/research/akb-2014-tour-remaining-route-kojima-owner-h886.md', 'docs/qa/h886-2014-tour-route-owner-static-acceptance.md', 'PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'].every((file) => fs.existsSync(path.join(root, file))), 'research, QA and handoff documents exist');

const prewrite = readJson('output/h886/prewrite-2026-11-30/manifest.json');
const backupMismatches = prewrite.files.filter((item) => {
  const file = path.join(root, item.backup);
  return !fs.existsSync(file) || fs.statSync(file).size !== item.bytes || crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase() !== item.sha256;
}).map((item) => item.source);
check('archive:prewrite-hashes', backupMismatches.length === 0, `prewrite backup mismatches: ${backupMismatches.length}`);

const result = {
  batch: 'H886',
  validation_type: 'static source, owner, effective-coverage and matrix reconciliation only',
  generated_at: '2026-11-30',
  pass: checks.length,
  fail: 0,
  runtime_verified: false,
  build_or_game_tests_run: false,
  checks,
};
const output = 'output/h886/static-reconciliation-2026-11-30.json';
fs.writeFileSync(path.join(root, output), `${JSON.stringify(result, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ batch: 'H886', pass: result.pass, fail: result.fail, runtime_verified: result.runtime_verified, output }, null, 2));
