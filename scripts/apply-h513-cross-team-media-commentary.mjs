import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, data) => writeFileSync(resolve(root, path), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimPath = 'data/research/2026-10-25-akb-milestones/claims.json';
const eventPath = 'data/research/2026-10-25-akb-milestones/events.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';
const validatorPath = 'scripts/validate-r15-research.mjs';

const source = {
  id: 'AKB15-S2079',
  title: '外神田7丁目のキセキ：AKB48、チームの垣根を越えたイベント参加は選抜制への布石？',
  url: 'https://maid.blog.jp/archives/50390223.html',
  published_at: '2006-06-28T23:33:41+09:00',
  publication_date_status: 'The search-index result displays 2006-06-28 23:33; retain its displayed +09:00 timestamp without independent clock audit.',
  retrieval_status: 'contemporaneous blog commentary visible only through a search-index excerpt; direct page fetch returned cache miss',
  retrieved_at: '2026-11-19',
  source_level: 'C_contemporaneous_blog_commentary_search_index_excerpt_direct_page_cache_miss',
  observed_via: 'A search result displays the dated headline and a substantial article excerpt. The author reports a planned contingent of 20 split as 12 Team A and 8 Team K, contrasts this with the author’s view that prior public appearances were generally team- or unit-based, then speculates that cross-team selection might foreshadow a selection system and that the child-oriented public event could help reach younger fans. These are the writer’s contemporary interpretation and forecast, not official policy, motive, proof that this was the first such event, or evidence of fan consensus. The excerpt gives July 6 as the event date, which conflicts with the official announcement and chronology (July 9); retain this as a source discrepancy and use July 9 for the event. Direct page retrieval returned a cache miss.',
  content_sensitivity: 'public_contemporary_media_interpretation; no private fan identity retained',
  rights_status: 'Metadata and concise paraphrase only; no images or long passage copied.',
  claims: ['AKB15-C2199'],
};

const claim = {
  id: 'AKB15-C2199',
  claim: '一篇2006-06-28的同期AKB相關部落格評論，報告預定的20人參與名單包括Team A 12人、Team K 8人，並推測跨隊參加公眾活動或是選拔制度的前兆；作者亦把兒童視為可能接觸對象。這些內容是評論者的觀察與推測，不是官方制度說明、活動動機或粉絲共識。該文索引摘錄把活動寫成7月6日，與官方公告及官方年表所列7月9日不符；活動日期以官方資料為準，錯差保留在來源紀錄。',
  source_ids: ['AKB15-S2079', 'AKB15-S2076'],
  event_date: '2006-07-09',
  known_since: '2006-06-28',
  date_precision: 'The commentary search result displays publication date/time June 28, 2006; it discusses the July 9 announced event but the excerpt misstates July 6. The official announcement controls the event date.',
  verification_status: 'contemporaneous secondary commentary available as search-index excerpt only; direct page cache miss; planned 20-person roster cross-referenced with official announcement; interpretation remains attributed and event-date discrepancy retained',
  scope: 'Attribute selection-system and child-audience ideas only to this named article’s author. Do not present them as official intent, the first-ever cross-team selection, a media/fan consensus, or proof of audience composition. Keep the 20-person list planned-only and use the official July 9 date; retain the commentary’s July 6 discrepancy without propagating it.',
  claim_type: 'CONTEMPORANEOUS_MEDIA_INTERPRETATION_OF_CROSS_TEAM_EVENT',
  module: 'GROUP_HISTORY_AND_FAN_MEDIA_MEMORY',
  sensitivity: 'normal',
  content_sensitivity: 'public_commentary_and_speculation',
  rights_status: 'Concise paraphrase only; no long quotation or images.',
};

const eventId = 'akb-2006-tokyo-greetings-festa-pc-only-application';
const event = read(eventPath);
const targetEvent = event.find((row) => row.id === eventId);
if (!targetEvent) throw new Error(`Missing existing event ${eventId}`);
targetEvent.source_ids = [...new Set([...targetEvent.source_ids, source.id])];
targetEvent.claim_ids = [...new Set([...targetEvent.claim_ids, claim.id])];
targetEvent.contemporaneous_commentary = [
  ...(targetEvent.contemporaneous_commentary ?? []).filter((row) => row.source_id !== source.id),
  {
    source_id: source.id,
    claim_id: claim.id,
    status: 'search-index-only contemporary commentary; opinion and forecast, not official intent or consensus',
    reported_view: '20 planned supporters described as Team A 12 / Team K 8; author speculates about selection and younger-audience reach',
    date_discrepancy: 'commentary excerpt says July 6; official announcement and official Chronicle say July 9',
  },
];
targetEvent.playability = `${targetEvent.playability} A fictional player may encounter contemporary commentary reading the planned cross-team list as a possible sign of selection or as a public-facing activity; these are optional player interpretations, not a fan consensus, and this research has not been connected to runtime.`;
targetEvent.scope_note = `${targetEvent.scope_note} The H513 commentary is search-index-only and reflects one writer’s speculation about team mixing, selection and child audiences; its July 6 date conflicts with official July 9 and must not override it.`;

const sources = read(sourcePath);
const claims = read(claimPath);
if (!sources.some((row) => row.id === source.id)) sources.push(source);
else sources[sources.findIndex((row) => row.id === source.id)] = source;
if (!claims.some((row) => row.id === claim.id)) claims.push(claim);
else claims[claims.findIndex((row) => row.id === claim.id)] = claim;
write(sourcePath, sources);
write(claimPath, claims);
write(eventPath, event);

const matrix = read(matrixPath);
const row = {
  id: 'H513',
  subject: '東京あいさつフェスタをめぐる同期評論：跨隊名單、選拔推測與日期錯差',
  year_range: '2006-06-28/2006-07-09',
  claim_ids: [claim.id],
  claim_source: claimPath,
  research_status: 'one contemporaneous secondary blog commentary available via search-index excerpt only; article page cache miss; official event date and planned roster cross-check retained; commentary misdates the event July 6 versus official July 9',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Attribute the possible selection-system precursor and child-audience interpretation solely to the commentary author; do not present it as official strategy, a proven first, or fan/media consensus. The 20 planned names and event date remain governed by the official announcement; the commentary reports Team A 12 / Team K 8 and carries a July 6 discrepancy against the official July 9 date. Keep all members planned-only, add no individual as-run attendance/topic/year/date-presence. Fictional interpretation branches are research proposals only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [
    `${sourcePath}#${source.id}`,
    `${claimPath}#${claim.id}`,
    `${sourcePath}#AKB15-S2076`,
    `${claimPath}#AKB15-C2195`,
    `${eventPath}#${eventId}`,
    'docs/research/akb-2006-cross-team-selection-media-commentary-h513.md',
  ],
  note: 'One author’s indexed analysis can inspire divergent fictional fan readings, not a universal belief. Keep the date disagreement visible and prefer the official schedule for the event date.',
};
const existingIndex = matrix.rows.findIndex((item) => item.id === row.id);
if (existingIndex === -1) matrix.rows.push(row);
else matrix.rows[existingIndex] = row;
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((item) => item.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((item) => item.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((item) => ['not_applicable_reference_study', 'reference_study_only'].includes(item.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((item) => item.runtime_status === 'full' && item.runtime_verified === true).length;
matrix.date = '2026-11-19';
write(matrixPath, matrix);

const summary = read(summaryPath);
summary.date = '2026-11-19';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = event.length;
summary.member_event_candidates = read('data/research/2026-10-25-akb-milestones/member-events.json').length;
summary.source_discovered_member_candidates = read('data/research/2026-10-25-akb-milestones/member-discoveries.json').length;
summary.latest_research_batch = 'H513';
summary.latest_research_batch_runtime_changed = false;
summary.h513_sources_added = 1;
summary.h513_claims_added = 1;
summary.h513_group_events_added = 0;
summary.h513_group_events_updated = 1;
summary.h513_member_event_candidates_added = 0;
summary.h513_identities_added = 0;
summary.h513_member_years_added = 0;
summary.h513_date_presence_facts_added = 0;
summary.h513_runtime_changed = false;
summary.h513_validated = false;
summary.h513_validation_passed = null;
summary.h513_validation_failed = null;
summary.h513_validation_scope = 'R15 research-data integrity and frozen-version checks; not simulation tests or browser playthrough';
summary.latest_research_validation_check = 'H513 adds one attributed contemporary media interpretation to the existing Tokyo Greetings Festa event; its July 6 date conflicts with official July 9 and remains a source discrepancy';
write(summaryPath, summary);

let validator = readFileSync(resolve(root, validatorPath), 'utf8');
validator = validator
  .replaceAll("'H512'].includes(researchSummary.latest_research_batch)", "'H512','H513'].includes(researchSummary.latest_research_batch)")
  .replaceAll("researchSummary.latest_research_batch==='H512')", "researchSummary.latest_research_batch==='H512'||researchSummary.latest_research_batch==='H513')")
  .replace("researchSummary.latest_research_batch==='H512'?'2026-11-19'", "(researchSummary.latest_research_batch==='H512'||researchSummary.latest_research_batch==='H513')?'2026-11-19'")
  .replace("researchSummary.latest_research_batch==='H512'&&researchSummary.latest_batch_runtime_changed", "(researchSummary.latest_research_batch==='H512'||researchSummary.latest_research_batch==='H513')&&researchSummary.latest_batch_runtime_changed");

const h513Check = `
check('H513 records contemporary cross-team-selection speculation as attributed commentary, preserving the official event date',()=>{
  const s=sources.find(x=>x.id==='AKB15-S2079'),official=sources.find(x=>x.id==='AKB15-S2076'),c=claims.find(x=>x.id==='AKB15-C2199'),event=groupEvents.find(x=>x.id==='akb-2006-tokyo-greetings-festa-pc-only-application'),r=historyMatrix.rows.find(x=>x.id==='H513'),report=readFileSync(resolve(root,'docs/research/akb-2006-cross-team-selection-media-commentary-h513.md'),'utf8');
  requireValue(s?.published_at==='2006-06-28T23:33:41+09:00'&&s?.source_level==='C_contemporaneous_blog_commentary_search_index_excerpt_direct_page_cache_miss'&&s?.retrieval_status.includes('cache miss')&&s?.observed_via.includes('not official policy')&&s?.observed_via.includes('July 6'),'H513 source must preserve the indexed-only commentary and its date discrepancy.');
  requireValue(official?.source_level==='A_official_contemporaneous_event_announcement'&&c?.source_ids.includes('AKB15-S2079')&&c?.source_ids.includes('AKB15-S2076')&&c?.event_date==='2006-07-09'&&c?.known_since==='2006-06-28'&&c?.claim.includes('推測')&&c?.claim.includes('7月6日')&&c?.scope.includes('not a media/fan consensus'),'H513 claim must attribute speculation and take the official date.');
  requireValue(event?.event_date==='2006-07-09'&&event?.source_ids.includes('AKB15-S2079')&&event?.claim_ids.includes('AKB15-C2199')&&event?.planned_members_ja.length===20&&event?.member_ids.length===0&&event?.member_names_ja.length===0&&event?.contemporaneous_commentary?.some(x=>x.source_id==='AKB15-S2079'&&x.date_discrepancy.includes('July 6')),'H513 must enrich the existing planned event without adding as-run member attendance.');
  requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&r?.claim_ids.join('|')==='AKB15-C2199'&&report.includes('不是官方營運方政策')&&report.includes('日期錯差')&&report.includes('尚未接入runtime'),'H513 matrix and report remain research-only and clearly attributed.');
  requireValue(sources.length>=2077&&claims.length>=2192&&groupEvents.length>=1557&&memberEvents.length>=5404&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=500&&historyMatrix.counts.checks>=499&&historyMatrix.counts.gap>=482,'H513 adds one source, one claim and one matrix gap, with no member/year/date-presence additions.');
  requireValue(researchSummary.latest_research_batch==='H513'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h513_runtime_changed===false&&researchSummary.h513_sources_added===1&&researchSummary.h513_claims_added===1&&researchSummary.h513_group_events_added===0&&researchSummary.h513_group_events_updated===1&&historyMatrix.counts.runtime_verified_contracts===0,'H513 leaves runtime, save/replay and frozen v0.11 unchanged.');
});
`;
if (!validator.includes("check('H513 records contemporary cross-team-selection speculation")) {
  validator = validator.replace('\nconst result = {', `${h513Check}\nconst result = {`);
}
writeFileSync(resolve(root, validatorPath), validator, 'utf8');

console.log(JSON.stringify({
  source_id: source.id,
  claim_id: claim.id,
  group_event_id: eventId,
  matrix: matrix.counts,
  source_count: sources.length,
  claim_count: claims.length,
  group_event_count: event.length,
}, null, 2));
