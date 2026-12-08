import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = 'data/research/2026-10-25-member-chronology/';
const B = 'data/research/2026-10-25-akb-milestones/';
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, value) => {
  const target = path.join(root, p);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(value, null, 2) + '\n', 'utf8');
};
const writeText = (p, value) => fs.writeFileSync(path.join(root, p), value, 'utf8');
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
const add = (map, key, value) => {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(value);
};
const replaceBlock = (source, id, body) => {
  const start = `<!-- ${id}-BEGIN -->`, end = `<!-- ${id}-END -->`;
  const block = `${start}\n${body.trim()}\n${end}\n\n`;
  const i = source.indexOf(start), j = source.indexOf(end);
  return i >= 0 && j >= i
    ? source.slice(0, i) + block + source.slice(j + end.length).replace(/^\r?\n+/, '')
    : block + source;
};
const backupRoot = 'output/h773/prewrite-2026-11-26';
const sourcePath = B + 'sources.json';
const claimPath = B + 'claims.json';
const eventPath = B + 'events.json';
const memberEventPath = B + 'member-events.json';
const backupFiles = [sourcePath, claimPath, eventPath, memberEventPath,
  'scripts/validate-r15-research.mjs', 'config/qa/history-interaction-matrix.json',
  'config/qa/content-budget-matrix.json', 'output/r15-summary.json', 'README.md',
  'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
if (fs.existsSync(path.join(root, backupRoot))) throw new Error('H773 prewrite folder already exists; inspect it before proceeding.');
const manifest = [];
for (const rel of backupFiles) {
  const bytes = fs.readFileSync(path.join(root, rel));
  const target = path.join(root, backupRoot, rel.replaceAll('/', '__'));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, bytes);
  manifest.push({ path: rel, sha256: sha256(bytes), size: bytes.length });
}
write(backupRoot + '/manifest.json', manifest);

const sourceId = 'AKB15-S2331';
const claimId = 'AKB15-C2328';
const topic = 'akb_2009_11th_single_10nen_sakura_release';
const sources = read(sourcePath);
const claims = read(claimPath);
const events = read(eventPath);
const memberEvents = read(memberEventPath);
const coverage = read(C + 'member-year-coverage.json');
const targets = read(C + 'member-year-owner-target-materialization-h753.json');
const baseline = read(C + 'member-year-priority-census-h772.json');
const previousOverlay = read(C + 'member-year-overlay-rebase-h772.json');
if (sources.some((x) => x.id === sourceId) || claims.some((x) => x.id === claimId)) throw new Error('H773 source or claim ID already exists.');
const maxSuffix = (rows, prefix) => Math.max(...rows.map((x) => Number(x.id.match(new RegExp(prefix + '(\\d+)$'))?.[1] || 0)));
if (maxSuffix(sources, 'S') + 1 !== 2331 || maxSuffix(claims, 'C') + 1 !== 2328) throw new Error('H773 next source/claim ID drift.');
if (baseline.known_lower_bound.known_rows !== 1332 || baseline.full_member_year_denominator !== null) throw new Error('H773 H772 baseline or denominator boundary changed.');

const event = events.find((x) => x.id === 'akb-2009-10nen-sakura-single-release');
const mai = coverage.members.filter((x) => x.name_ja === '大島麻衣' && !x.id.startsWith('akb-candidate:'));
const jurina = coverage.members.find((x) => x.name_ja === '松井珠理奈' && !x.id.startsWith('akb-candidate:'));
const rena = coverage.members.find((x) => x.name_ja === '松井玲奈' && !x.id.startsWith('akb-candidate:'));
if (!event || event.event_date !== '2009-03-04' || !Array.isArray(event.member_ids) || event.member_ids.length !== 0 ||
    !Array.isArray(event.member_names_ja) || event.member_names_ja.length !== 0) throw new Error('H773 10年桜 event is missing, already crosswalked, or has changed scope.');
if (mai.length !== 1 || !jurina || rena) throw new Error('H773 expected the unique Oshima Mai and Jurina identities while keeping Rena unmapped.');
const maiYear = coverage.member_years.find((x) => x.member_id === mai[0].id && x.year === 2009);
if (!maiYear || maiYear.generation !== 1 || (memberEvents.some((x) => x.member_id === mai[0].id && x.topic_group === topic))) throw new Error('H773 expected a generation-one 2009 row without the selected single topic.');
if (memberEvents.some((x) => x.id === 'akb15-member-h773-10nen-sakura-oshima-mai')) throw new Error('H773 member-event row already exists.');

const source = {
  id: sourceId,
  title: 'ORICON同期報道：AKB48「10年桜」發售預告、畢業季主題與具名選拔成員',
  url: 'https://www.oricon.co.jp/news/63454/',
  published_at: '2009-02-24T12:00:00+09:00',
  publication_date_status: 'The directly opened ORICON page displays 2009-02-24 12:00.',
  retrieved_at: '2026-11-26',
  source_level: 'B_contemporaneous_entertainment_report_directly_opened',
  observed_via: 'Directly opened ORICON/Deview preview. It describes 10年桜 as a graduation-season message song scheduled for release on March 4, names previously graduation-announced 大島麻衣 among the 18 selected AKB48 members, and names SKE48 members 松井珠理奈 and 松井玲奈 as the two additions, 20 performers total. It does not list the other 17 AKB48 selection members. Official King Records catalogue independently confirms the March 4 release and product contents.',
  content_sensitivity: 'public group work and member career metadata; no private-life inference',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [claimId],
  retrieval_status: 'direct_page_opened_full_text_visible',
};
const claim = {
  id: claimId,
  claim: 'ORICON於2009-02-24報道AKB48《10年桜》預定於3月4日發售，並把作品描述為畢業季訊息歌曲。報道說18名AKB48選拔成員之中包括已宣布畢業的大島麻衣，另加SKE48的松井珠理奈與松井玲奈，合計20人；它沒有列出其餘17名AKB48成員姓名。King Records官方目錄確認發售日。此資料只支持大島麻衣列入該單曲選拔，不推測玩家購買、聽過、入場或對成員的私人互動；不把SKE成員算作AKB48的2009人年。',
  source_ids: [sourceId, 'AKB15-S1232'],
  event_date: '2009-03-04',
  known_since: '2009-02-24T12:00:00+09:00',
  date_precision: 'scheduled release date corroborated by the current official label catalogue; advance report date shown by ORICON',
  verification_status: 'direct_contemporaneous_ORICON_preview_crosschecked_with_official_King_Records_catalogue; only the specifically named AKB48 participant is crosswalked; other 17 AKB48 roster names remain unavailable in the cited report',
  claim_type: '2009_10NEN_SAKURA_RELEASE_AND_NAMED_SELECTION_PARTICIPANT',
  module: 'SINGLE_RELEASE_AND_MEMBER_DISCOVERY',
  sensitivity: 'public_group_work_and_member_career_metadata',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  scope: 'Confirms a planned March 4 release and identifies 大島麻衣 as one of the 18 AKB48 selections; also names SKE48 松井珠理奈 and 松井玲奈 within the 20-person selection. It does not provide the other 17 AKB48 names, chart sales, individual audience response or full master recording credits. No player purchase, listening, access or private member interaction is inferred.',
};
sources.push(source);
claims.push(claim);

event.member_ids = [mai[0].id];
event.member_names_ja = ['大島麻衣'];
event.source_ids = [...new Set([...(event.source_ids || []), sourceId])];
event.claim_ids = [...new Set([...(event.claim_ids || []), claimId])];
event.known_since = claim.known_since;
event.group_relation = 'Official discography and ORICON product record document the March 4 release; contemporaneous ORICON preview names 大島麻衣 within the 18 AKB48 selections and names SKE48 松井珠理奈・松井玲奈 as the two additional participants. The remaining AKB48 names are not listed in that report.';
event.verification_status = 'Release/product verified by official King Records catalogue; contemporaneous ORICON preview confirms the 20-person selection structure and names 大島麻衣 plus two SKE48 participants. Full 18-person AKB48 roster is not asserted.';
event.scope_note = '10年桜 is a separately established 2009 release/chart topic. H773 adds one named AKB48 member-year link for 大島麻衣 only. Exact 十万桜／10万桜 nickname remains unverified; chart units and periods remain as previously recorded. The two named SKE48 members are documented in named_member_crosswalk but do not receive an AKB48 2009 owner link; 松井玲奈 remains identity-unmapped in the local canonical chronology.';
event.named_member_crosswalk = [
  { name_ja: '大島麻衣', member_id: mai[0].id, group_at_event: 'AKB48', member_year_owner_added: true, status: 'canonical_identity_and_2009_member_year' },
  { name_ja: '松井珠理奈', member_id: jurina.id, group_at_event: 'SKE48', member_year_owner_added: false, status: 'canonical_identity_but_no_AKB48_2009_member_year' },
  { name_ja: '松井玲奈', member_id: null, group_at_event: 'SKE48', member_year_owner_added: false, status: 'identity_unmapped_do_not_force' },
];

const memberEvent = {
  id: 'akb15-member-h773-10nen-sakura-oshima-mai',
  generation: 1,
  member_id: mai[0].id,
  member_name_ja: '大島麻衣',
  event_date: '2009-03-04',
  announcement_date: null,
  known_since: claim.known_since,
  kind: 'member_named_in_contemporaneous_10nen_sakura_release_and_selection_report',
  source_ids: [sourceId, 'AKB15-S1232'],
  verification_status: 'ORICON directly names 大島麻衣 as one of the 18 selected AKB48 members; King Records catalogue confirms the single release date. Full selection roster not imported.',
  content_sensitivity: 'public_member_work_metadata',
  member_year_counted: true,
  playability: 'research_only; player discovery, exposure, age, region, purchase and response remain authored conditional branches rather than historical claims',
  scope_note: 'One shared single-release topic. The report also names SKE48 松井珠理奈 and 松井玲奈, who are recorded only in the event crosswalk and are not assigned to the AKB48 2009 member-year denominator. No chart sales, personal audience response or private interaction is added.',
  claim_ids: [claimId, 'AKB15-C1228'],
  topic_group: topic,
  related_event_id: event.id,
};
memberEvents.push(memberEvent);

const coverageById = new Map(coverage.member_years.map((x) => [x.member_id + '@' + x.year, x]));
const targetById = new Map(targets.rows.map((x) => [x.member_year_id, x]));
const owner = new Map();
for (const row of read(C + 'member-year-runtime-overlay-reconciliation-h671.json').assignments) add(owner, row.member_id + '@' + row.year, row.moment_id);
for (const h of ['741', '743', '744', '745']) {
  const input = read(C + 'member-year-candidate-event-reconciliation-h' + h + '.json');
  for (const [i, row] of (input.credits || []).entries()) add(owner, row.member_id + '@' + row.year, row.topic_group || row.member_event_candidate_id || (row.member_event_candidate_ids || []).join('+') || `H${h}:${row.member_id}@${row.year}:${i}`);
}
for (const h of ['747','748','749','750','751','752','757','758','759','760','761','762']) {
  const input = read(C + 'member-year-owner-target-reconciliation-h' + h + '.json');
  const rows = h === '747' ? input.h747_assignments : h === '748' ? input.changed_member_years : (input['h' + h + '_member_year_topic_assignments'] || []);
  for (const [i, row] of rows.entries()) {
    const record = row.member_id ? coverageById.get(row.member_id + '@' + row.year) : coverage.member_years.find((x) => x.year === row.year && x.name_ja === row.member_name_ja);
    if (record) add(owner, record.member_id + '@' + record.year, row.topic_group_id || `H${h}:${record.member_id}@${record.year}:${i}`);
  }
}
for (const row of coverage.member_years) for (const topicId of row.counted_topic_ids || []) owner.get(row.member_id + '@' + row.year)?.delete(topicId);
for (const h of ['764','765','766','767','768','769','770','772']) {
  const input = read(C + 'member-year-overlay-rebase-h' + h + '.json');
  for (const link of input.links || []) add(owner, link.member_id + '@' + link.year, link.topic_id);
}
const calculate = () => {
  const bucketMap = new Map();
  for (const row of coverage.member_years) {
    const target = targetById.get(row.id);
    if (!target) throw new Error('Missing target: ' + row.id);
    const count = row.counted_topic_count + (owner.get(row.member_id + '@' + row.year)?.size || 0);
    const key = row.year + '|' + target.tier;
    if (!bucketMap.has(key)) bucketMap.set(key, { year: row.year, tier: target.tier, known_rows: 0, minimum: { meet: 0, below: 0, slots: 0 }, preferred: { meet: 0, below: 0, slots: 0 } });
    const bucket = bucketMap.get(key); bucket.known_rows++;
    for (const [band, needed] of [['minimum', target.current_minimum], ['preferred', target.preferred_target]]) {
      if (count >= needed) bucket[band].meet++; else { bucket[band].below++; bucket[band].slots += needed - count; }
    }
  }
  const years = [...new Set([...bucketMap.values()].map((x) => x.year))].map((year) => {
    const rows = [...bucketMap.values()].filter((x) => x.year === year);
    const sum = (band, field) => rows.reduce((n, x) => n + x[band][field], 0);
    return { year, known_rows: rows.reduce((n, x) => n + x.known_rows, 0), minimum: { meet: sum('minimum','meet'), below: sum('minimum','below'), slots: sum('minimum','slots') }, preferred: { meet: sum('preferred','meet'), below: sum('preferred','below'), slots: sum('preferred','slots') }, by_tier: rows.map(({ tier, known_rows, minimum, preferred }) => ({ tier, known_rows, minimum, preferred })) };
  }).sort((a, b) => b.minimum.slots - a.minimum.slots || b.minimum.below - a.minimum.below);
  return { years, total: { known_rows: coverage.member_years.length, minimum: { meet: years.reduce((n,x)=>n+x.minimum.meet,0), below: years.reduce((n,x)=>n+x.minimum.below,0), slots: years.reduce((n,x)=>n+x.minimum.slots,0) }, preferred: { meet: years.reduce((n,x)=>n+x.preferred.meet,0), below: years.reduce((n,x)=>n+x.preferred.below,0), slots: years.reduce((n,x)=>n+x.preferred.slots,0) } } };
};
const before = calculate();
for (const band of ['minimum','preferred']) for (const field of ['meet','below','slots']) {
  if (before.total[band][field] !== baseline.known_lower_bound[band][field]) throw new Error(`H772 baseline drift at ${band}.${field}`);
}
const yearBefore = baseline.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2009);
const maiRow = coverageById.get(mai[0].id + '@2009');
const maiTarget = targetById.get(maiRow.id);
if (maiTarget.tier !== 'early_1_to_7_and_1_5' || (maiRow.counted_topic_ids || []).includes(topic) || owner.get(mai[0].id + '@2009')?.has(topic)) throw new Error('H773 owner row is duplicated, in the wrong tier or already credited.');
const effectiveBefore = maiRow.counted_topic_count + (owner.get(mai[0].id + '@2009')?.size || 0);
add(owner, mai[0].id + '@2009', topic);
const after = calculate();
const yearAfter = after.years.find((x) => x.year === 2009);
const link = {
  batch_id: 'H773', year: 2009, member_id: mai[0].id, member_year_id: maiRow.id,
  name_ja: '大島麻衣', topic_id: topic, event_id: event.id, event_date: '2009-03-04',
  known_since: claim.known_since, source_ids: [sourceId, 'AKB15-S1232'], claim_ids: [claimId, 'AKB15-C1228'],
  evidence_scope: 'ORICON names 大島麻衣 among 18 selected AKB48 members for 10年桜; official King Records catalogue confirms release. Only this named AKB48 identity receives a 2009 owner link; other 17 AKB48 names are not listed in the cited article, and the two named SKE48 identities receive no AKB48 2009 link.',
};
const rebasePath = C + 'member-year-overlay-rebase-h773.json';
const censusPath = C + 'member-year-priority-census-h773.json';
const rebase = {
  schema: 'akb-member-year-owner-overlay-rebase-v1', id: 'member-year-overlay-rebase-h773', created_at: '2026-11-26',
  status: 'composed_research_only_pending_r15_validator', runtime_verified: false,
  baseline_census: C + 'member-year-priority-census-h772.json',
  scope: { year: 2009, candidate_families_compared: 3, open_ended_search: false, full_member_year_denominator: null, overall_completion_percent: null },
  source_ids: [sourceId, 'AKB15-S1232'], claim_ids: [claimId, 'AKB15-C1228'],
  candidate_comparison: [
    { family: '11th single 10年桜 selected-member preview', event_id: event.id, source: sourceId, report_named_AKB48_members: ['大島麻衣'], report_named_SKE48_members: ['松井珠理奈','松井玲奈'], stated_selection_composition: { AKB48: 18, SKE48: 2, total: 20 }, full_AKB48_roster_published_in_this_report: false, new_AKB_2009_owner_links: 1, minimum_slots_reduced: 1, preferred_slots_reduced: 1, selection_topic: topic },
    { family: '14th single RIVER Yomiuriland release event', event_id: 'akb-2009-river-yomiuriland-release-handshake-event', existing_named_rows: 12, already_counted_rows: 12, new_owner_links: 0, minimum_slots_reduced: 0, preferred_slots_reduced: 0, reason: 'H771 exact-topic dedup screen already counted the named event roster.' },
    { family: '14th single RIVER national handshake tour', event_id: 'akb-2009-river-national-handshake-tour-schedule', existing_named_rows: 16, completed_individual_attendance_established: false, new_owner_links: 0, minimum_slots_reduced: 0, preferred_slots_reduced: 0, reason: 'Existing evidence is an advance schedule; no full as-run roster is claimed.' },
  ],
  selected_topic: { topic_group: topic, reason: 'The single release is a distinct source-backed public-work topic; a contemporaneous report names Oshima Mai among the selected AKB48 group and does not enumerate the other 17 names. Do not create a 20-person crosswalk from an unenumerated source.' },
  selected_member_rows: [{ member_id: mai[0].id, member_year_id: maiRow.id, name_ja: '大島麻衣', tier: maiTarget.tier, effective_count_before: effectiveBefore, effective_count_after: effectiveBefore + 1, minimum_target: maiTarget.current_minimum, preferred_target: maiTarget.preferred_target, minimum_gap_before: Math.max(0, maiTarget.current_minimum - effectiveBefore), minimum_gap_after: Math.max(0, maiTarget.current_minimum - effectiveBefore - 1), preferred_gap_before: Math.max(0, maiTarget.preferred_target - effectiveBefore), preferred_gap_after: Math.max(0, maiTarget.preferred_target - effectiveBefore - 1) }],
  identity_audit: { report_named_members: event.named_member_crosswalk, positional_zip_used: false, complete_18_AKB_selection_roster: false, notes: ['ORICON explicitly identifies 大島麻衣 in the AKB48 selection and separately names SKE48 松井珠理奈・松井玲奈.', '松井玲奈 remains unmapped in the local canonical roster. Neither SKE48 name is counted as an AKB48 2009 member-year.', 'No selection member identity is inferred from music-video images or secondary fan databases.'] },
  totals: { h772: baseline.known_lower_bound, h773: after.total, delta: { owner_links_added: 1, unique_owner_topics_added: 1, source_records_added: 1, claim_records_added: 1, existing_event_rows_updated: 1, member_event_rows_added: 1, runtime_moments_added: 0, playable_events_added: 0, minimum_slots: after.total.minimum.slots - baseline.known_lower_bound.minimum.slots, preferred_slots: after.total.preferred.slots - baseline.known_lower_bound.preferred.slots } },
  year_2009: { baseline: yearBefore, current: yearAfter, delta_minimum_slots: yearAfter.minimum.slots - yearBefore.minimum.slots, delta_preferred_slots: yearAfter.preferred.slots - yearBefore.preferred.slots, member: link },
  caveats: ['The exact 十万桜／10万桜 nickname is not verified by this source; this batch does not add it as fact.', 'ORICON names only 大島麻衣 among AKB48’s 18 selection members; the other 17 names are not reconstructed.', 'SKE48 members 松井珠理奈 and 松井玲奈 appear in the article as additional participants; they do not receive AKB48 2009 member-year links.', 'Research/index update only. No runtime moment, playable event, saved game, replay, schema or engine change.'],
  links: [link], validation: { status: 'pending', runtime_verified: false },
};
write(rebasePath, rebase);

const census = JSON.parse(JSON.stringify(baseline));
census.id = 'member-year-priority-census-h773'; census.created_at = '2026-11-26'; census.status = 'selected_2009_named_single_member_overlay_research_only';
census.owner_target_sources = [...new Set([...(census.owner_target_sources || []), rebasePath])];
census.known_lower_bound = after.total; census.year_buckets_descending_by_minimum_assignment_slots = after.years;
census.highest_priority_years = after.years.slice(0, 10).map((x) => x.year);
census.prior_snapshot = { id: 'member-year-priority-census-h772', known_lower_bound: baseline.known_lower_bound, year_2009: yearBefore };
census.next_research_entry = { priority_year: 2009, minimum_slots: yearAfter.minimum.slots, reason: '2013 existing named member-event topics and mandatory single/chart core were already covered or scheduled-only. Continue with a capped review of distinct 2009 single/member roster sources; do not repeat RIVER event links or import a full 10年桜 roster from unnamed counts.' };
census.validation = { status: 'pending', runtime_verified: false };
write(censusPath, census);

const matrix = read('config/qa/history-interaction-matrix.json');
const matrixRow = {
  id: 'H773', subject: '2009 10年桜: one directly named AKB48 selection participant and source-bounded roster crosswalk', year_range: '2009',
  source_ids: rebase.source_ids, claim_ids: rebase.claim_ids, claim_source: claimPath,
  research_status: 'ORICON directly identifies 大島麻衣 among the 18 AKB48 selected members and separately names SKE48 松井珠理奈・松井玲奈. Only Oshima is credited to an AKB48 2009 member-year; the other 17 AKB names are not enumerated and 松井玲奈 remains unmapped.',
  runtime_status: 'reference_study_only', runtime_verified: false, partial_mechanism_verified: false,
  tested_engine: 'not run; frozen growth-0.90.0 / moments v79 / members v43 / schema1',
  acceptance_contract: 'Reproduce H772 1,332-row census; verify the source date, named participant and official release date; add exactly one source, one claim, one source-linked Oshima Mai member-event/owner link and one existing event crosswalk update; preserve the remaining roster and all runtime/save/replay files unchanged; run only the R15 research validator.',
  evidence: [rebasePath, censusPath, 'docs/qa/h773-report.md', 'docs/research/akb-2009-10nen-sakura-member-crosswalk-h773.md', backupRoot + '/manifest.json'],
  known_member_year_rows_reconciled: after.total.known_rows, shared_event_families: 1, owner_assignments_added: 1,
  runtime_moments_added: 0, new_playable_events: 0, runtime_verified_contracts: 0,
  full_member_year_denominator: null, overall_completion_percent: null, validation_result: 'pending',
};
matrix.rows = [matrixRow, ...matrix.rows.filter((x) => x.id !== 'H773')];
matrix.counts = { ...matrix.counts, rows: matrix.rows.length, checks: matrix.rows.filter((x) => x.id !== 'H19').length, gap: matrix.rows.filter((x) => x.runtime_status === 'gap').length, partial_mechanism: matrix.rows.filter((x) => x.runtime_status === 'partial_mechanism').length, reference_study_only: matrix.rows.filter((x) => ['not_applicable_reference_study','reference_study_only'].includes(x.runtime_status)).length, fully_verified_contracts: matrix.rows.filter((x) => x.runtime_status === 'full' && x.runtime_verified === true).length, runtime_verified_contracts: matrix.rows.filter((x) => x.runtime_verified === true).length };
write('config/qa/history-interaction-matrix.json', matrix);

const budget = read('config/qa/content-budget-matrix.json');
budget.latest_2009_10nen_sakura_member_crosswalk_h773 = { status: 'research_only_pending_validation', rebase: rebasePath, census: censusPath, report: 'docs/qa/h773-report.md', year_2009_minimum_slots: yearAfter.minimum.slots, year_2009_preferred_slots: yearAfter.preferred.slots, compared_candidate_families: 3, owner_links_added: 1, full_member_year_denominator: null, overall_completion_percent: null, runtime_verified: false, validation_result: 'pending' };
write('config/qa/content-budget-matrix.json', budget);

const summary = read('output/r15-summary.json');
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.latest_research_batch = 'H773';
summary.latest_research_batch_note = 'H773 adds one source-backed 2009 member-year link for 大島麻衣 through the 11th single 10年桜. ORICON names Oshima and two SKE48 members but does not list the other 17 AKB48 selection members. RIVER Yomiuriland was already counted; the national handshake roster remains scheduled-only. Research-only; runtime and save/replay unchanged; validator pending.';
summary.h773 = { sources_added: 1, claims_added: 1, group_events_added: 0, existing_group_events_updated: 1, member_event_rows_added: 1, owner_links_added: 1, candidate_families_compared: 3, year_2009_minimum_slots: yearAfter.minimum.slots, year_2009_preferred_slots: yearAfter.preferred.slots, full_member_year_denominator: null, overall_completion_percent: null, runtime_moments_added: 0, playable_events_added: 0, runtime_verified: false, validation: 'pending' };
write('output/r15-summary.json', summary);
write(sourcePath, sources); write(claimPath, claims); write(eventPath, events); write(memberEventPath, memberEvents);

const report = `# H773｜2009「10年桜」具名成員與人年去重

## 基線 → 本輪新增 → 驗證狀態

H772已知人年下限為${baseline.known_lower_bound.known_rows}列；minimum ${baseline.known_lower_bound.minimum.meet}/${baseline.known_lower_bound.minimum.below}/${baseline.known_lower_bound.minimum.slots}、preferred ${baseline.known_lower_bound.preferred.meet}/${baseline.known_lower_bound.preferred.below}/${baseline.known_lower_bound.preferred.slots}。2009最低欠槽${yearBefore.minimum.slots}、偏好欠槽${yearBefore.preferred.slots}。

ORICON於2009-02-24報道《10年桜》預定3月4日發售、定位為畢業季訊息歌曲，並明確稱大島麻衣在18名AKB48選拔成員之內；另點名SKE48松井珠理奈與松井玲奈，合計20人。AKB48官方編年史及King Records官方目錄支持發售日。報道沒有列出其餘17位AKB48選拔成員，所以本批只新增大島麻衣一條2009 AKB48人年連結。松井玲奈維持未映射；松井珠理奈不列為AKB48 2009人年。

新增1來源、1主張、0新group-event、更新1個既有作品event、1條member-event及1條owner link。十万櫻／10万櫻稱呼未由本批來源核實，仍不作史實。

## 有界候選比較

| 題材 | 對照結果 | 新增連結 |
|---|---|---:|
| 「10年桜」選拔預告 | 大島麻衣被具名；其餘17位AKB48名字未列 | 1 |
| 「RIVER」よみうりランド發售活動 | H771已按同一topic計入12條具名row | 0 |
| 「RIVER」全國握手會日程 | 來源是預定時段／名單，未核完成出席 | 0 |

本輪比較3個既有事件family後即收束，不把名單總數當新增覆蓋，也不開放式追新聞。

## 人年差額

大島麻衣屬1期生，採1–7期生最低5／偏好5目標；本批只為2009增加一個不同的單曲作品topic。2009 minimum ${yearBefore.minimum.slots} → ${yearAfter.minimum.slots}，preferred ${yearBefore.preferred.slots} → ${yearAfter.preferred.slots}。全庫minimum ${baseline.known_lower_bound.minimum.slots} → ${after.total.minimum.slots}，preferred ${baseline.known_lower_bound.preferred.slots} → ${after.total.preferred.slots}。完整成員人年母數unknown，總完成百分比null。

## 可改寫的遭遇（尚非runtime）

一位正逢升學／畢業季的學生，先在電視、朋友的播放清單或店內聽見一首以離校季為主題的AKB單曲；他可以問同學這首歌、用免費媒體再聽一次、只記得大島麻衣已宣布離隊的消息、在預算容許時買一張，或略過。成年輪班者可能在下班後才看到報道；海外玩家可以只讀到同期新聞或多年後回顧。這些是玩家遭遇的創作分支，不宣稱某地的實際播放覆蓋、不保證入手商品，也不替成員編造對玩家的對話或私人感情。延期、免費接觸、拒絕與多年後再入坑都可合流至同一首作品記憶。

## 來源與驗收界線

- [ORICON同期報道（2009-02-24）](https://www.oricon.co.jp/news/63454/)：畢業季主題、3月4日預定發行、20人組成及具名選拔成員。
- [King Records官方商品頁](https://www.kingrecords.co.jp/cs/g/gKIZM-25/)：官方產品目錄列發售日、曲目與DVD內容。
- [AKB48官方年表](https://www.akb48.co.jp/about/chronicle/)：2009年3月4日11th單曲發行記錄。
- 機器驗證待跑。此為來源、人名crosswalk與人年索引研究，不是runtime、觸發率、UI、存檔、replay或實玩驗收；growth-0.90.0／moments v79／members v43／schema1保持凍結。

產物：\n- \`${rebasePath}\`\n- \`${censusPath}\`\n- \`docs/research/akb-2009-10nen-sakura-member-crosswalk-h773.md\`\n- \`output/h773/prewrite-2026-11-26/manifest.json\`
`;
fs.mkdirSync(path.join(root, 'docs/qa'), { recursive: true });
writeText('docs/qa/h773-report.md', report);
const research = `# H773研究筆記｜「10年桜」具名選拔與畢業季入口

- ORICON/Deview同期報道（2009-02-24 12:00 JST）直接開啟：[原文](https://www.oricon.co.jp/news/63454/)。正文說《10年桜》將於3月4日發行，是畢業季訊息歌曲；18名AKB48選拔成員「以宣布畢業的大島麻衣為首」，另有SKE48松井珠理奈、松井玲奈兩人，合計20人。正文未列AKB48其餘17人的姓名。
- King Records官方目錄直接開啟：[商品頁](https://www.kingrecords.co.jp/cs/g/gKIZM-25/)，列2009-03-04發售及CD/DVD目錄；AKB48官方編年史也列同日11th single發行。
- 名冊crosswalk：大島麻衣唯一加入AKB48 2009人年owner；松井珠理奈有canonical identity但屬SKE48，無AKB48 2009 row；松井玲奈仍無唯一canonical identity，保留姓名不猜ID。
- 僅記錄出品與具名選拔參與。不得把ORICON沒有列出的AKB48其餘17人按猜測、MV畫面或第三方fan資料匯入。也不把「十万櫻」寫成已核實稱號。
- 玩法方向：可按學生畢業季、下班媒體接觸或海外晚得知而產生不同玩家遭遇；免費聽、問同學、買／不買、跳過、延後再發現都可用。人物對玩家的私人回應與實際地域播放覆蓋均不宣稱；文案及選項尚為research-only設計稿。
- 本批與「RIVER」已完成的12人發售活動名單及未完成的全国握手会排程比較後封頂。新增owner link +1、最低／偏好槽各減1，完整分母unknown。
`;
writeText('docs/research/akb-2009-10nen-sakura-member-crosswalk-h773.md', research);

const status = `# H773｜2009「10年桜」具名成員交叉核對

- **基線 → 本輪新增：**H772為1,332個已知人年列；minimum 642/690/1,393、preferred 349/983/2,765 → 新增1來源／1主張，具名核實大島麻衣列入AKB48選拔，member-event +1、owner link +1。
- **封頂去重：**比較「10年桜」具名選拔、「RIVER」已計入的よみうりランド活動，以及未證明實際出席的全國握手會預定表；只收一條。其餘17位AKB選拔名單不由20人總數反推，松井玲奈不硬配ID；「十万櫻」稱呼仍待證。
- **實際驗證：**指定R15研究驗證待執行；此刻只完成來源直讀與資料落盤。完整人年分母unknown、整體百分比null，未驗runtime實玩。
- **下一入口：**2009 minimum欠${yearAfter.minimum.slots}；沿有限核心作品與名單來源繼續，先查已存的候選及同一topic，無來源或無人年增益即關閉候選。不可重複加入RIVER名單。
- [H773 QA](docs/qa/h773-report.md) · [研究筆記](docs/research/akb-2009-10nen-sakura-member-crosswalk-h773.md) · [overlay](${rebasePath}) · [census](${censusPath})

---`;
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) writeText(file, replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), 'H773-STATUS', status));

const taskBlock = `# 最新任務 H773｜2009「10年桜」具名成員與人年去重

- [x] 直讀ORICON 2009-02-24預告及King Records／AKB48官方發售目錄；分清18名AKB選拔與兩名SKE成員。
- [x] 只為來源明確具名的大島麻衣建立2009 member-event與owner link；松井珠理奈不列AKB 2009人年、松井玲奈身份不猜。
- [x] 和兩個既存RIVER event family比較；已計入名單及預定未出席 roster 不再入帳。
- [x] 新增來源、claim、overlay/census、研究稿、QA矩陣與H773進度／交接；runtime/save/replay/schema/engine未改。
- [ ] 執行唯一允許的R15研究驗證器，與H772封存比較，保存結果並更新交接。
- [ ] 驗收後繼續2009高優先候選；若候選沒有具名來源或無槽位增益，依上限關閉並轉下一年。

---`;
writeText('TASKS.md', replaceBlock(fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8'), 'H773-TASKS', taskBlock));
const sourceNote = `# H773 source note｜2009「10年桜」release participant

AKB15-S2331 is the directly opened ORICON/Deview story dated 2009-02-24 12:00 JST. It names 大島麻衣 among 18 selected AKB48 members and separately names SKE48 松井珠理奈・松井玲奈; it does not enumerate the other 17 AKB48 names. Existing AKB15-S1232 is the official King Records release catalogue for 2009-03-04. Cite only this scope; no roster completion, chart-count reinterpretation or fictional player exposure.
`;
writeText('SOURCE_INVENTORY.md', replaceBlock(fs.readFileSync(path.join(root, 'SOURCE_INVENTORY.md'), 'utf8'), 'H773-SOURCE', sourceNote));
const handoff = `# 最新交接 H773｜2009「10年桜」具名選拔的一條AKB人年連結

- Baseline H772: 1,332 known member-year rows; minimum slots 1,393, preferred 2,765; full denominator null. 2009 minimum 123, preferred 125.
- Added AKB15-S2331 / C2328 from directly opened ORICON/Deview 2009-02-24 preview; reuses AKB15-S1232 official King Records catalogue. Updated the existing 10年桜 group event, added one 大島麻衣 member-event and one H773 overlay owner link.
- The article names Oshima Mai within the 18 AKB48 selection and names SKE48 松井珠理奈・松井玲奈 as the additional two of 20. It does not list the other 17 AKB48 members; only Oshima is credited to an AKB 2009 member-year. Jurina receives no AKB 2009 link; Rena remains unmapped.
- RIVER Yomiuriland 12-name roster already counted under its topic; RIVER national handshake evidence is planned-only. H773 owner links +1; minimum/preferred global slots 1,392 / 2,764, and 2009 122 / 124. No target floor crossed; complete denominator and total completion remain null.
- Research-only. Do not change runtime, save/replay, schema, engine, RNG or member roster. Run only node scripts/validate-r15-research.mjs; no build, browser, gameplay, unit, save/load or replay tests.
- Artifacts: ${rebasePath}; ${censusPath}; docs/qa/h773-report.md; docs/research/akb-2009-10nen-sakura-member-crosswalk-h773.md; output/h773/prewrite-2026-11-26/manifest.json.
- Next: execute the approved research validator, compare to H772, then continue a capped 2009 mandatory work crosswalk. Stop an event family when its roster is already counted, is schedule-only, or cannot map to a valid in-year identity.
`;
for (const [file, marker] of [['CODEX_HANDOFF.md','H773-CODEX'],['DEBUG_HANDOFF.md','H773-DEBUG']]) writeText(file, replaceBlock(fs.readFileSync(path.join(root, file), 'utf8'), marker, handoff));

console.log(JSON.stringify({ id: 'H773', baseline: baseline.known_lower_bound, total: after.total, year_2009_before: yearBefore, year_2009_after: yearAfter, selected_member: { name: '大島麻衣', effective_count_before: effectiveBefore, minimum_target: maiTarget.current_minimum, preferred_target: maiTarget.preferred_target }, owner_links_added: 1, source_records: sources.length, claims: claims.length, group_events: events.length, member_event_rows: memberEvents.length, backup_manifest: backupRoot + '/manifest.json' }, null, 2));
