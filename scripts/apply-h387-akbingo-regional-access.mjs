import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const files = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`,
  memberEvents: `${base}member-events.json`, coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', report: 'docs/research/akb-2008-akbingo-regional-access-h387.md',
  inventory: 'SOURCE_INVENTORY.md', timeline: 'docs/research/akb-2005-2008-timeline.md',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
  readme: 'README.md', researchReport: 'RESEARCH_REPORT.md',
};
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const backupDir = resolve(root, 'output/r15/backups/H387-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const from = resolve(root, file), to = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(from), `Required H387 input missing: ${file}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sources = JSON.parse(read(files.sources));
const claims = JSON.parse(read(files.claims));
const events = JSON.parse(read(files.events));
const memberEvents = JSON.parse(read(files.memberEvents));
const coverage = JSON.parse(read(files.coverage));
const roster = JSON.parse(read(files.roster));
const matrix = JSON.parse(read(files.matrix));
const summary = JSON.parse(read(files.summary));
let validator = read(files.validator);
need(summary.latest_research_batch === 'H386' && sources.length === 1525 && claims.length === 1557
  && events.length === 1146 && memberEvents.length === 4163 && matrix.counts.rows === 374
  && matrix.counts.checks === 373 && matrix.counts.gap === 356
  && coverage.counts.unique_member_identity_records === 421
  && coverage.counts.known_verified_member_year_records === 1011
  && coverage.counts.verified_member_year_denominator === null
  && roster.counts.member_date_evidence_facts === 2706,
  'Expected validated H386 baseline before H387.');
need(!matrix.rows.some((row) => row.id === 'H387'), 'H387 matrix row already exists.');
const sourceId = 'AKB15-S1528', claimId = 'AKB15-C1558';
const eventId = 'akb-2008-akbingo-regional-broadcast-access-note';
const url = 'https://route207.net/blog_tv/archives/548';
need(!sources.some((row) => row.id === sourceId || row.url === url)
  && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId),
  'An H387 identifier or source URL already exists; inspect before reusing.');

sources.push({
  id: sourceId,
  title: 'Mamire Scenes on TV 関西版：2008-10-07《AKBINGO!》播映時差與地域收視記述（搜尋索引摘錄）',
  url, published_at: '2008-10-07',
  publication_date_status: 'The search-indexed post displays 2008-10-07; direct retrieval of the original page returned a cache miss.',
  retrieved_at: '2026-11-16',
  source_level: 'D_contemporary_fan_blog_search_index_excerpt_not_directly_retrieved',
  observed_via: 'Search result exposes the dated post body: the author describes the NTV 2008-10-08 AKBINGO! listing, says Kansai has no broadcast based on the author’s own programme-listing check and asks readers to report what they saw, and says the linked CTV listing appears to start in the Chukyo area on 2008-10-07, six days after the Kanto schedule. Directly opening the page returned cache miss; the linked CTV schedule was not retrieved. Reuse the already directly read NTV archive S368 only for the 2008-10-08 NTV episode listing. This is one contemporary fan-access note, not a station carriage survey or proof of household reception.',
  content_sensitivity: 'public_single_fan_regional_tv_access_note_search_index_only',
  rights_status: 'limited_attributed_factual_paraphrase_only_no_full_post_copied',
  claims: [claimId],
  retrieval_status: 'search_index_excerpt_only_direct_open_cache_miss_linked_ctv_table_not_retrieved',
});
claims.push({
  id: claimId,
  claim: '日本テレビ官方2008年10月節目索引列出10月8日《AKBINGO!》及「目指せ!100発100チュー」等節目內容；一位於2008-10-07發文的電視觀察博客作者稱關西找不到該節目播映，並表示所連結的中京テレビ節目表似乎安排10月7日開始播出、較關東遲六日。博客原頁與CTV排程本輪無法直讀，故只有NTV節目索引可直接核實；關西及中京地域說法只屬單一作者當時的節目表觀察／預告，不能證明實際播出、完整聯播範圍、家戶收訊或任何粉絲收看。',
  source_ids: [sourceId, 'AKB15-S368'], event_date: '2008-10-08', known_since: '2008-10-07',
  date_precision: 'The fan post is indexed at 2008-10-07; NTV’s directly read archive lists a 2008-10-08 episode. The CTV 2008-10-07 start is only the fan author’s reading of a linked schedule that was not retrieved.',
  verification_status: 'official_ntv_episode_index_directly_read;_regional_kansai_and_chukyo_schedule_details_single_fan_search_excerpt_only;_linked_ctv_schedule_not_retrieved',
  valid_from: '2008-10-07', valid_to: '2008-10-08',
  claim_type: 'CONTEMPORANEOUS_REGIONAL_BROADCAST_ACCESS_NOTE',
  module: 'PLAYER_LIFE_ROUTINE_AND_REGIONAL_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'programme_schedule_metadata_and_attributed_single_fan_access_observation',
  rights_status: 'limited_attributed_factual_paraphrase_only',
  scope: 'S368 directly supports only the NTV 2008-10-08 archive entry. The statement about no Kansai broadcast is one author’s listing check and invitation for reports; CTV timing is a schedule link paraphrased in the same indexed post. Neither establishes station carriage across an entire prefecture, completed broadcast, player access, actual viewing, a recording/replay route or fan consensus.',
  content_review_status: 'Can inspire conditional regional differences in discovery time and a player’s school/work/sleep choice. Do not label Kansai universally unavailable or guarantee a CTV airing, replay, audience response or later access.',
});
events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2008-10-08', event_end_date: null, known_since: '2008-10-07',
  kind: 'variety_programme_schedule_with_single_fan_regional_access_note',
  source_ids: [sourceId, 'AKB15-S368'], claim_ids: [claimId],
  verification_status: 'NTV directly lists an October 8 episode in its 2008 archive. A contemporary October 7 fan-blog search excerpt says the author could not find it in Kansai and that the linked CTV schedule appeared to start October 7 in Chukyo; the blog page and CTV schedule were not directly retrieved. No evidence of an individual viewer or household reception.',
  actual_attendance: 'Unknown; the author invites viewers to send reports and does not say they watched this episode. No complete viewer or station-carriage record is available.',
  playability: 'research_only; a player in the Kanto area might encounter the NTV schedule, a Chukyo player might see a reported six-day-offset CTV listing if locally valid, and another player might encounter only the author’s Kansai access comment. School, work, sleep, household equipment and local station carriage can lead to watching, waiting for a lawful later account if one is established, skipping, or never encountering the show. These are conditional story proposals, not runtime behavior.',
  scope_note: 'Keep the NTV archive, one indexed contemporary fan post, and its unretrieved CTV schedule link at separate evidence levels. Do not infer actual CTV transmission, all-Kansai unavailability, prefecture-wide reception, any named member’s appearance, a later replay, or player viewing.',
  related_event_ids: ['akb-2008-akbingo-title-era'],
});

matrix.rows.push({
  id: 'H387', subject: '《AKBINGO!》關東／中京時差與關西地域接觸記述',
  year_range: '2008-10-07 fan post; 2008-10-08 NTV episode archive; CTV date is an unretrieved linked schedule reported by one blogger',
  claim_ids: [claimId], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'NTV archive directly lists the October 8 episode. One contemporary fan-blog search excerpt reports that the author found no Kansai listing and that a linked CTV table appeared to start October 7 in Chukyo. The original blog and CTV schedule could not be retrieved; no household viewing or complete regional carriage is verified.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Preserve the directly read NTV archive separately from the single-author regional search excerpt. Treat 2008-10-07 CTV timing and the Kansai statement as attributed, not verified carrier-wide rules. Do not infer completed transmission, actual household reception, named member cast, replay access or player viewing. Player-story ideas may vary by location, school/work/sleep schedule and household access, and must allow wait/skip/no-contact branches. Research-only; do not change runtime, saves, replay or frozen v0.11.',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`,
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S368',
    `data/research/2026-10-25-akb-milestones/claims.json#${claimId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H387 adds one source, one claim, one group-level research record and one matrix row; no member candidate, member-year, identity or date-presence fact. Research-only.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

summary.sources += 1; summary.claims += 1; summary.group_events += 1;
summary.history_matrix_rows += 1; summary.history_matrix_checks += 1; summary.history_matrix_gaps += 1;
summary.current_history_matrix = { rows: matrix.counts.rows, checks: matrix.counts.checks,
  fully_verified_contracts: matrix.counts.fully_verified_contracts,
  partial_mechanism: matrix.counts.partial_mechanism, gap: matrix.counts.gap,
  reference_study_only: matrix.counts.reference_study_only };
summary.latest_research_batch = 'H387';
summary.latest_batch = 'H387 records the 2008-10-08 NTV AKBINGO! archive episode and one contemporary regional viewing-access note. The NTV archive is directly read; Kansai and CTV details remain one search-indexed fan report, with the CTV schedule page unretrieved. No member-level records were added.';
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 1; summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_date_evidence_rows_added = 0; summary.latest_batch_identities_added = 0;
summary.h387_sources_added = 1; summary.h387_claims_added = 1; summary.h387_group_events_added = 1;
summary.h387_member_event_candidates_added = 0; summary.h387_new_member_years_added = 0;
summary.h387_date_presence_facts_added = 0; summary.h387_date_evidence_facts_added = 0;
summary.h387_runtime_changed = false; summary.h387_matrix_rows_added = 1;
summary.latest_batch_counts = { sources: 1, claims: 1, group_events_added: 1,
  group_events_updated: 0, member_event_candidates_added: 0, member_years_added: 0,
  identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };

// Retain historical validations while allowing the newly added research-only batch.
validator = validator.replace(
  "sources.length===1525&&claims.length===1557&&groupEvents.length===1146&&memberEvents.length===4163",
  "sources.length>=1525&&claims.length>=1557&&groupEvents.length>=1146&&memberEvents.length>=4163",
);
validator = validator.replace(
  "memberRosterRegister.counts.member_date_evidence_facts===2706,'H386 corpus",
  "memberRosterRegister.counts.member_date_evidence_facts>=2706,'H386 corpus",
);
validator = validator.replace(
  "historyMatrix.counts.rows===374&&historyMatrix.counts.checks===373&&historyMatrix.counts.gap===356&&historyMatrix.counts.fully_verified_contracts===0&&researchSummary.latest_research_batch==='H386'",
  "historyMatrix.counts.rows>=374&&historyMatrix.counts.checks>=373&&historyMatrix.counts.gap>=356&&historyMatrix.counts.fully_verified_contracts===0&&['H386','H387'].includes(researchSummary.latest_research_batch)",
);
for (const before of [
  "['H385','H386'].includes(researchSummary.latest_research_batch)",
  "['H384','H385','H386'].includes(researchSummary.latest_research_batch)",
  "['H383','H384','H385','H386'].includes(researchSummary.latest_research_batch)",
  "['H382','H383','H384','H385','H386'].includes(researchSummary.latest_research_batch)",
  "['H381','H382','H383','H384','H385','H386'].includes(researchSummary.latest_research_batch)",
  "['H380','H381','H382','H383','H384','H385','H386'].includes(researchSummary.latest_research_batch)",
]) {
  need(validator.includes(before), `Historical validator allowance missing: ${before}`);
  validator = validator.replace(before, before.replace("'H386'", "'H386','H387'"));
}
const h386LatestPattern = "researchSummary.latest_research_batch==='H386'";
need(!validator.includes(h386LatestPattern), 'H386 exact latest-batch guard was not widened.');

const h387Check = `\ncheck('H387 separates NTV’s episode archive from one regional-access fan note',()=>{\n  const source=sources.find(x=>x.id==='${sourceId}'), claim=claims.find(x=>x.id==='${claimId}');\n  const event=groupEvents.find(x=>x.id==='${eventId}'), row=historyMatrix.rows.find(x=>x.id==='H387');\n  const report=readFileSync(resolve(root,'docs/research/akb-2008-akbingo-regional-access-h387.md'),'utf8');\n  requireValue(source?.url==='${url}'&&source.published_at==='2008-10-07'&&source.retrieval_status.includes('search_index_excerpt_only')&&source.retrieval_status.includes('cache_miss')&&source.retrieval_status.includes('not_retrieved'),'H387 must preserve the date and retrieval limit of the regional fan note');\n  requireValue(claim?.source_ids.includes('${sourceId}')&&claim?.source_ids.includes('AKB15-S368')&&claim?.verification_status.includes('single_fan_search_excerpt_only')&&claim?.scope.includes('家戶收訊'),'H387 must separate the official NTV date from unverified regional access claims');\n  requireValue(event?.event_date==='2008-10-08'&&event.member_ids.length===0&&event.member_names_ja.length===0&&event.actual_attendance.includes('Unknown'),'H387 must create only a group-level schedule/access note without inventing viewers or cast');\n  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&report.includes('CTV')&&report.includes('未接入runtime')&&report.includes('單一作者'),'H387 remains research-only and keeps regional claims attributed');\n  requireValue(!memberEvents.some(x=>x.related_event_id==='${eventId}')&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2706,'H387 must add no member candidates, identities, member-years or member date facts');\n  requireValue(sources.length>=1526&&claims.length>=1558&&groupEvents.length>=1147&&memberEvents.length>=4163&&historyMatrix.counts.rows>=375&&historyMatrix.counts.checks>=374&&historyMatrix.counts.gap>=357&&historyMatrix.counts.fully_verified_contracts===0&&researchSummary.latest_research_batch==='H387'&&researchSummary.latest_batch_runtime_changed===false,'H387 corpus/matrix totals and runtime status must reconcile');\n});\n`;
need(!validator.includes("check('H387 separates NTV’s episode archive"), 'H387 validator check already exists.');
const anchor = "check('H386 separates Akihabara shop activity";
need(validator.includes(anchor), 'Could not locate H386 validator anchor.');
validator = validator.replace(anchor, `${h387Check}\n${anchor}`);

write(files.sources, `${JSON.stringify(sources, null, 2)}\n`);
write(files.claims, `${JSON.stringify(claims, null, 2)}\n`);
write(files.events, `${JSON.stringify(events, null, 2)}\n`);
write(files.matrix, `${JSON.stringify(matrix, null, 2)}\n`);
write(files.summary, `${JSON.stringify(summary, null, 2)}\n`);
write(files.validator, validator);
console.log(JSON.stringify({
  batch: 'H387', source: sourceId, claim: claimId, event: eventId,
  sources: sources.length, claims: claims.length, groupEvents: events.length,
  memberEvents: memberEvents.length, matrix: matrix.counts,
  backup: 'output/r15/backups/H387-2026-11-16', runtimeChanged: false,
}, null, 2));
