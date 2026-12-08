import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataDir = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: `${dataDir}sources.json`, claims: `${dataDir}claims.json`, events: `${dataDir}events.json`,
  memberEvents: `${dataDir}member-events.json`, coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', report: 'docs/research/akb-2008-shiodome-daytime-stage-and-lottery-access-h385.md',
};
const tracked = Object.values(paths).filter((file) => file !== paths.report);
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };

const backupDir = resolve(root, 'output/r15/backups/H385-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of tracked) {
  const source = resolve(root, file), backup = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(source), `Required H385 input missing: ${file}`);
  if (!existsSync(backup)) copyFileSync(source, backup);
}

const sources = JSON.parse(read(paths.sources));
const claims = JSON.parse(read(paths.claims));
const events = JSON.parse(read(paths.events));
const memberEvents = JSON.parse(read(paths.memberEvents));
const coverage = JSON.parse(read(paths.coverage));
const roster = JSON.parse(read(paths.roster));
const matrix = JSON.parse(read(paths.matrix));
const summary = JSON.parse(read(paths.summary));
let validator = read(paths.validator);
need(summary.latest_research_batch === 'H384' && sources.length === 1517 && claims.length === 1548
  && events.length === 1141 && memberEvents.length === 4154 && matrix.counts.rows === 372
  && matrix.counts.checks === 371 && matrix.counts.gap === 354
  && coverage.counts.unique_member_identity_records === 421
  && coverage.counts.known_verified_member_year_records === 1011
  && coverage.counts.verified_member_year_denominator === null
  && roster.counts.member_date_evidence_facts === 2697,
  'Expected finalized H384 baseline before H385.');
need(!matrix.rows.some((row) => row.id === 'H385'), 'H385 matrix row already exists.');

const sourceIds = ['AKB15-S1520', 'AKB15-S1521', 'AKB15-S1522', 'AKB15-S1523'];
const claimIds = ['AKB15-C1549', 'AKB15-C1550', 'AKB15-C1551', 'AKB15-C1552'];
const eventIds = [
  'akb-2008-shiodome-go-go-festival',
  'akb-2008-shiodome-team-b-live-1st',
  'akb-2008-shiodome-priority-area-lottery-witness',
];
need(!sourceIds.some((id) => sources.some((row) => row.id === id))
  && !claimIds.some((id) => claims.some((row) => row.id === id))
  && !eventIds.some((id) => events.some((row) => row.id === id)), 'An H385 ID already exists.');
need(!sources.some((row) => row.url === 'https://www.ntv.co.jp/info/press/pdf/press65.pdf')
  && !sources.some((row) => row.url === 'https://www.walkerplus.com/article/277/'),
  'An H385 official/general source URL already exists; inspect for reuse before applying.');

const sourceRows = [
  {
    id: sourceIds[0], title: '日本テレビ 2008年6月定例社長会見：GO! GO! SHIODOMEジャンボリー開催予定',
    url: 'https://www.ntv.co.jp/info/press/pdf/press65.pdf', published_at: '2008-06-30',
    publication_date_status: 'The PDF is titled 「2008年6月30日日本テレビ 定例記者会見」.', retrieved_at: '2026-11-16',
    source_level: 'A_official_broadcaster_event_period_and_target',
    observed_via: 'Directly opened the complete NTV PDF. The president says the 2008 GO! GO! SHIODOMEジャンボリー was scheduled for July 19 through August 31 and sets a target of 2.3 million visitors. He does not name AKB48 or give the AKB stage schedule, ticket rules, or final attendance.',
    content_sensitivity: 'official_event_period_and_attendance_target_not_result', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[0]], retrieval_status: 'directly_opened_official_ntv_president_press_conference_pdf',
  },
  {
    id: sourceIds[1], title: '東京ウォーカー：日テレ「SHIODOMEジャンボリー」活動時間與免費入場',
    url: 'https://www.walkerplus.com/article/277/', published_at: '2008-08-16',
    publication_date_status: 'The article page displays 2008年8月16日.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporaneous_event_guide',
    observed_via: 'Directly opened the contemporaneous Walker Plus/Tokyo Walker article. It describes the festival as running through August 31, gives general hours 11:00–19:00 and states admission was free. These are general-festival details, not a specific AKB performance schedule or a guarantee that every viewing area was open to every visitor.',
    content_sensitivity: 'contemporaneous_general_festival_access', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[1]], retrieval_status: 'directly_opened_full_contemporaneous_event_guide',
  },
  {
    id: sourceIds[2], title: 'なるっぺの大冒険：2008-08-06 Team B SHIODOMEジャンボリー現場日記',
    url: 'https://ameblo.jp/inoue-naru/page-3.html', published_at: null,
    publication_date_status: 'The indexed page contains an entry headed 「8/6 チームB SHIODOMEジャンボリー」; the original post date was not independently recovered.',
    retrieved_at: '2026-11-16', source_level: 'C_single_fan_first_person_attendee_account',
    observed_via: 'Web search returned a substantial excerpt from the individual blog entry. Directly opening the archive page returned cache miss. The excerpt says the author found a weekday daytime visit difficult, arrived just before the live, watched about 40 minutes and immediately returned; it describes a ticketed front enclosure and the author viewing from a lower area. This remains one attributed account. No member-to-fan gesture, full cast, or setlist is used as verified fact.',
    content_sensitivity: 'single_attributed_fan_experience_search_index_only', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[2]], retrieval_status: 'search_index_excerpt_only_direct_open_cache_miss',
  },
  {
    id: sourceIds[3], title: 'ZILLY’s blog：2008-07-25 汐留夏ライブステージ前エリア抽選会的個人記錄',
    url: 'https://zilly.hatenablog.com/archive/2008/07', published_at: '2008-07-25',
    publication_date_status: 'The archive index lists the entry under 2008-07-25; direct access to the archive returned cache miss.',
    retrieved_at: '2026-11-16', source_level: 'C_single_fan_first_person_lottery_visit',
    observed_via: 'The dated archive search excerpt identifies an entry about visiting the stage-front viewing ticket lottery. Its short first-person excerpt describes heat, a queue forming around 13:00, and an approximately 30-minute wait before receiving a lottery ticket. Directly opening the archive returned cache miss. The excerpt does not establish the draw result, lottery odds, later attendance, or the official rules for all dates.',
    content_sensitivity: 'single_attributed_fan_queue_experience_search_index_only', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[3]], retrieval_status: 'dated_archive_search_excerpt_only_direct_open_cache_miss',
  },
];

const claimRows = [
  {
    id: claimIds[0], claim: '日本テレビ2008年6月30日定例記者會見將GO! GO! SHIODOMEジャンボリー的預定舉辦期列為2008年7月19日至8月31日，並把230萬列為目標來場人數；這不是活動結束後的實際入場統計，會見亦沒有列AKB48演出日、觀眾區規則或票務。',
    source_ids: [sourceIds[0]], event_date: '2008-07-19', known_since: '2008-06-30',
    date_precision: 'Official NTV press conference states the planned inclusive festival period, not an AKB stage date.',
    verification_status: 'direct_official_announcement_of_festival_period_and_target_only;_not_final_attendance_or_AKB_schedule',
    valid_from: '2008-07-19', valid_to: '2008-08-31', claim_type: 'OFFICIAL_EVENT_PERIOD_AND_TARGET',
    module: 'MEMBER_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'official_planned_period_and_attendance_target',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'The 2.3 million figure is the organizer’s stated target. No actual visitor count or AKB-specific schedule is established by this conference.',
    content_review_status: 'Use only as festival context; do not turn target attendance into measured attendance or infer AKB participation from this PDF.',
  },
  {
    id: claimIds[1], claim: '東京ウォーカー於2008年8月16日報道GO! GO! SHIODOMEジャンボリー持續至8月31日，寫一般開放時段為11:00至19:00且免費入場。此為整體活動指南，沒有指定AKB48舞台的開始時間，亦未保證舞台前區域人人可進。',
    source_ids: [sourceIds[1]], event_date: '2008-08-16', known_since: '2008-08-16',
    date_precision: 'Contemporaneous dated guide with general operating hours and admission statement.',
    verification_status: 'directly_opened_contemporaneous_general_event_guide;_scope_does_not_extend_to_AKB_stage_or_priority_area',
    valid_from: '2008-08-16', valid_to: '2008-08-31', claim_type: 'CONTEMPORARY_GENERAL_FESTIVAL_ACCESS',
    module: 'MEMBER_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'general_festival_hours_and_free_admission',
    rights_status: 'limited_factual_paraphrase_only',
    scope: 'The guide concerns the broader festival and attractions. It does not supply the AKB live timetable, capacity, draw terms, or a no-ticket viewing guarantee.',
    content_review_status: 'Keep the general free festival admission separate from the stage-front ticket lottery and any paid attractions.',
  },
  {
    id: claimIds[2], claim: '一篇索引可讀、原頁本輪無法直開的個人現場日記，把「8/6 チームB SHIODOMEジャンボリー」描述為平日日間活動；作者說自己在演出前趕到、看了約40分鐘後立即折返，並描述持預先中選券者進前方圍區、自己在較低一層後方觀看。這只是一位作者的個人路線，沒有可用的完整演出名單、官方開始時間或成員交流證據。',
    source_ids: [sourceIds[2], sourceIds[0], sourceIds[1]], event_date: '2008-08-06', known_since: null,
    date_precision: 'The date appears in the indexed blog-entry heading; original publication timestamp was not recovered. Festival-period sources provide broader context only.',
    verification_status: 'single_first_person_account_available_only_as_search_index_excerpt;_direct_archive_open_cache_miss;_not_independently_corroborated',
    valid_from: '2008-08-06', valid_to: '2008-08-06', claim_type: 'SINGLE_WITNESS_DAYTIME_STAGE_AND_TRAVEL_ACCOUNT',
    module: 'MEMBER_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'single_attributed_fan_experience;_no_private_member_interaction_claimed',
    rights_status: 'limited_attributed_paraphrase_only',
    scope: 'The 40-minute viewing, immediate return and lower viewing position belong to one author. Do not infer complete Team B attendance, universal outer-area access, or why the author had a weekday constraint.',
    content_review_status: 'Retain as a discovery-level fan-access lead with the retrieval limitation; omit the author’s subjective member-response interpretation.',
  },
  {
    id: claimIds[3], claim: 'ZILLY’s 2008年7月25日部落格索引列有前方區觀演券抽選會的個人記錄；可讀索引摘錄稱作者遇到炎熱天氣，隊伍約13:00形成，領取抽選券前等候約30分鐘。直接開啟索引失敗；不能據此推定官方排隊規則、抽選結果、中選率或作者其後有否到場。',
    source_ids: [sourceIds[3]], event_date: '2008-07-25', known_since: '2008-07-25',
    date_precision: 'Archive index date and entry title identify July 25; original post could not be directly opened in this pass.',
    verification_status: 'single_fan_archive_excerpt;_direct_open_cache_miss;_draw_result_and_official_rules_unknown',
    valid_from: '2008-07-25', valid_to: '2008-07-25', claim_type: 'SINGLE_WITNESS_PRIORITY_AREA_LOTTERY_QUEUE',
    module: 'MEMBER_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'single_attributed_queue_experience_search_index_only',
    rights_status: 'limited_attributed_paraphrase_only',
    scope: 'The author’s approximate wait and heat are not a measured queue standard. The excerpt says nothing about draw odds, ticket eligibility, or outcome.',
    content_review_status: 'Use only to design time/heat/queue trade-offs as possible individual encounters; keep win rates and rules unknown.',
  },
];

const groupRows = [
  {
    id: eventIds[0], generation: null, member_ids: [], member_names_ja: [], event_date: '2008-07-19', event_end_date: '2008-08-31',
    known_since: '2008-06-30', kind: 'ntv_summer_festival_public_event_period',
    source_ids: [sourceIds[0], sourceIds[1]], claim_ids: [claimIds[0], claimIds[1]],
    verification_status: 'NTV officially announced the festival period and a 2.3 million attendance target; a contemporaneous Walker Plus guide states the general daily hours and free admission while it was running. The target is not a final count, and neither source specifies an AKB live timetable.',
    actual_attendance: 'Unknown. 2.3 million was NTV’s stated target, not the verified outcome.',
    playability: 'research_only; the larger free-entry festival could create an incidental encounter route distinct from a paid ticketed concert, but a specific player presence is never assumed',
    scope_note: 'General Shiodome festival context only. Keep the official planned date range, the later general guide, the stated target and unknown final attendance distinct. The AKB stage and priority-area route have separate records.',
    related_event_ids: eventIds.slice(1),
  },
  {
    id: eventIds[1], generation: null, member_ids: [], member_names_ja: [], event_date: '2008-08-06', event_end_date: null,
    known_since: null, kind: 'single_fan_report_of_team_b_daytime_regional_live',
    source_ids: [sourceIds[2], sourceIds[0], sourceIds[1]], claim_ids: [claimIds[2], claimIds[0], claimIds[1]],
    verification_status: 'One individual archive excerpt labels the event 8/6 Team B SHIODOMEジャンボリー and describes the author’s own arrival, approximately 40-minute viewing and immediate return. The original page was not directly retrievable in this pass. No full cast, official start time or audience count is established.',
    actual_attendance: 'One first-person blog excerpt reports its author’s visit. It is not a full attendance record or independent confirmation of the complete lineup.',
    playability: 'research_only; possible situations include arriving in time only for part of the live, trying a front-area draw, watching from a lower area as one witness did, keeping the rest of the day for work/family, or skipping the event. The witness does not establish guaranteed access for all late arrivals.',
    scope_note: 'The broad festival was announced as free and daytime; one fan describes a weekday rush-in visit and a front enclosure for ticket holders. Do not infer the author’s occupation, exact 8/6 AKB start time, complete Team B roster, a universal view-from-outside rule, member response, or draw odds.',
    related_event_ids: [eventIds[0], eventIds[2]],
  },
  {
    id: eventIds[2], generation: null, member_ids: [], member_names_ja: [], event_date: '2008-07-25', event_end_date: null,
    known_since: '2008-07-25', kind: 'single_fan_report_of_priority_area_ticket_lottery_visit',
    source_ids: [sourceIds[3], sourceIds[0]], claim_ids: [claimIds[3], claimIds[0]],
    verification_status: 'A dated archive search excerpt describes one fan visiting an AKB 汐留夏ライブ stage-front viewing ticket lottery. It gives a personal queue and heat account only; the archive could not be directly opened and the result/rules remain unknown.',
    actual_attendance: 'One fan’s lottery-visit account is indexed; no draw result or later live attendance is stated.',
    playability: 'research_only; a player may allocate time to a queue, leave due to heat or work, try without any guaranteed result, or spend the day elsewhere. Do not assign a historical draw probability from one witness.',
    scope_note: 'This is a fan-access activity before the live, not proof of winning or attending the August 6 stage. The approximate 30-minute wait and sun exposure are one person’s account.',
    related_event_ids: [eventIds[0], eventIds[1]],
  },
];

const matrixRow = {
  id: 'H385', subject: '汐留夏ライブ：無料祭典、前方區抽選與平日日間粉絲路線',
  year_range: '2008-07-19–2008-08-31; fan access accounts dated/indexed 2008-07-25 and 2008-08-06',
  claim_ids: claimIds, claim_source: `${dataDir}claims.json`,
  research_status: 'NTV gives the planned festival period and visitor target; a contemporaneous Walker Plus article gives general free admission and hours. Two fan-blog search excerpts describe separate experiences: one 8/6 weekday rush-in viewing route and one 7/25 stage-front ticket-lottery queue. Both original pages failed direct retrieval in this pass, so the personal details remain single-witness leads, not universal terms or outcomes.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Add four provenance-labelled sources, four claims and exactly three group-level records for the festival, one fan-reported Team B daytime live and one fan-reported priority-area lottery visit. Preserve NTV’s 2.3 million as a target, not final attendance; keep the Walker general 11:00–19:00/free details separate from AKB show timing. Attribute the approximately 40-minute rush-in visit and approximately 30-minute hot queue to individual search-index-only excerpts. Add no member candidates, member-years, date evidence, cast, member interaction, draw odds, or guarantee of outer-area access. Add conditional, optional work/school/family/heat/time/travel story design as research-only; no runtime/save/replay/frozen-v0.11 changes.',
  evidence: [
    `${dataDir}sources.json#${sourceIds[0]}`, `${dataDir}sources.json#${sourceIds[1]}`,
    `${dataDir}sources.json#${sourceIds[2]}`, `${dataDir}sources.json#${sourceIds[3]}`,
    ...claimIds.map((id) => `${dataDir}claims.json#${id}`),
    ...eventIds.map((id) => `${dataDir}events.json#${id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. No member roster, identity, member-year or exact ticket outcome added. Search-index-only fan excerpts are retained with explicit retrieval limits.',
};

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(...groupRows);
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.group_events = events.length;
summary.member_event_candidates = memberEvents.length;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.latest_batch = 'H385 adds NTV’s planned Shiodome festival window, contemporaneous free-entry/daytime context and two attributed fan-access excerpts for a priority-area queue and a weekday Team B live visit. Both blogs remain search-index-only and single-witness; access rules, draw odds and full cast stay unknown.';
summary.latest_research_batch = 'H385';
summary.latest_research_batch_date = '2026-11-16';
summary.latest_batch_runtime_changed = false;
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_sources_added = 4;
summary.latest_batch_claims_added = 4;
summary.latest_batch_group_events_added = 3;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_identities_added = 0;
summary.latest_batch_date_evidence_facts_added = 0;

const h385Check = `check('H385 separates the free Shiodome festival context from two single-fan access accounts',()=>{
  const ids=['AKB15-S1520','AKB15-S1521','AKB15-S1522','AKB15-S1523'];
  const src=ids.map(id=>sources.find(x=>x.id===id)), cls=['AKB15-C1549','AKB15-C1550','AKB15-C1551','AKB15-C1552'].map(id=>claims.find(x=>x.id===id));
  const ids2=['akb-2008-shiodome-go-go-festival','akb-2008-shiodome-team-b-live-1st','akb-2008-shiodome-priority-area-lottery-witness'];
  const rows=ids2.map(id=>groupEvents.find(x=>x.id===id)), row=historyMatrix.rows.find(x=>x.id==='H385');
  const report=readFileSync(resolve(root,'docs/research/akb-2008-shiodome-daytime-stage-and-lottery-access-h385.md'),'utf8');
  requireValue(src.length===4&&src[0]?.url==='https://www.ntv.co.jp/info/press/pdf/press65.pdf'&&src[0]?.retrieval_status.includes('directly_opened')&&src[1]?.retrieval_status.includes('directly_opened'),'H385 must retain direct official/general context sources');
  requireValue(src[2]?.retrieval_status.includes('search_index_excerpt_only')&&src[2]?.retrieval_status.includes('cache_miss')&&src[3]?.retrieval_status.includes('search_excerpt_only')&&src[3]?.retrieval_status.includes('cache_miss'),'H385 must disclose the two fan-page retrieval limits');
  requireValue(cls[0]?.claim.includes('230萬')&&cls[0]?.claim.includes('目標')&&cls[1]?.claim.includes('免費入場')&&cls[1]?.claim.includes('11:00至19:00')&&cls[1]?.claim.includes('沒有指定AKB48舞台'),'H385 must keep the visitor target and general festival hours in scope');
  requireValue(cls[2]?.claim.includes('約40分鐘')&&cls[2]?.claim.includes('立即折返')&&cls[2]?.verification_status.includes('single_first_person')&&cls[3]?.claim.includes('約30分鐘')&&cls[3]?.verification_status.includes('single_fan_archive_excerpt'),'H385 must attribute the two individual access routes');
  requireValue(rows.length===3&&rows.every(x=>x.member_names_ja.length===0&&x.member_ids.length===0)&&rows[0]?.event_date==='2008-07-19'&&rows[0]?.event_end_date==='2008-08-31'&&rows[1]?.event_date==='2008-08-06'&&rows[2]?.event_date==='2008-07-25','H385 must add only three group-level records with no invented cast');
  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.claim_ids.join('|')===cls.map(x=>x.id).join('|')&&report.includes('未接入runtime')&&report.includes('抽選率未知'),'H385 must remain research-only with lottery odds unknown');
  requireValue(memberEvents.length===4154&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2697,'H385 must not add member candidates, identity, member-years or date evidence');
  requireValue(sources.length===1521&&claims.length===1552&&groupEvents.length===1144&&historyMatrix.counts.rows===373&&historyMatrix.counts.checks===372&&historyMatrix.counts.gap===355&&historyMatrix.counts.fully_verified_contracts===0&&researchSummary.latest_research_batch==='H385'&&researchSummary.latest_batch_runtime_changed===false,'H385 corpus and matrix totals must reconcile');
});

`;
const h384Start = "check('H384 dates the shared Summer Lips stage to 2008-08-24 from the official same-day entry',()=>{";
need(validator.includes(h384Start) && !validator.includes("check('H385 separates the free Shiodome festival"), 'H385 validator insertion point missing or already applied.');
validator = validator.replace(h384Start, `${h385Check}${h384Start}`);
validator = validator
  .replace("researchSummary.latest_research_batch==='H384'", "['H384','H385'].includes(researchSummary.latest_research_batch)")
  .replace("['H383','H384'].includes(researchSummary.latest_research_batch)", "['H383','H384','H385'].includes(researchSummary.latest_research_batch)")
  .replace("['H382','H383','H384'].includes(researchSummary.latest_research_batch)", "['H382','H383','H384','H385'].includes(researchSummary.latest_research_batch)")
  .replace("['H381','H382','H383','H384'].includes(researchSummary.latest_research_batch)", "['H381','H382','H383','H384','H385'].includes(researchSummary.latest_research_batch)")
  .replace("['H380','H381','H382','H383','H384'].includes(researchSummary.latest_research_batch)", "['H380','H381','H382','H383','H384','H385'].includes(researchSummary.latest_research_batch)")
  .replace('sources.length===1517&&claims.length===1548&&groupEvents.length===1141&&historyMatrix.counts.rows===372&&historyMatrix.counts.checks===371&&historyMatrix.counts.gap===354', 'sources.length>=1517&&claims.length>=1548&&groupEvents.length>=1141&&historyMatrix.counts.rows>=372&&historyMatrix.counts.checks>=371&&historyMatrix.counts.gap>=354');
need(validator.includes("check('H385 separates the free Shiodome festival")
  && validator.includes("historyMatrix.counts.rows===373")
  && validator.includes("['H384','H385'].includes(researchSummary.latest_research_batch)")
  && !validator.includes('sources.length===1517&&claims.length===1548&&groupEvents.length===1141'),
  'H385 validator change or historical compatibility update incomplete.');

const report = `# H385 — 汐留夏ライブ：免費祭典、前方區抽選與平日日間粉絲路線

## 史實與同期活動背景

日本テレビ2008年6月30日定例記者會見把「GO! GO! SHIODOMEジャンボリー」列為7月19日至8月31日舉行，並把230萬寫作目標來場人數；它不是最後實際人數，也沒有列AKB48演出日或票務。東京ウォーカー8月16日活動報道則寫整體祭典11:00–19:00、免費入場，並稱活動舉行至8月31日。這些資料描述大型電視台夏季活動的基本環境，不代表AKB舞台於同一時段開始，亦不代表前方區免票。

活動名「今回は、0じ59ふんから始まりません」可以保留作當年節目梗的入口；目前證據只確認廣泛活動日間開放，AKB單場的官方開始時間仍未找到。

## 兩條個人粉絲記錄（不推廣為普遍規則）

一篇標題索引為「8/6 チームB SHIODOMEジャンボリー」的個人日記，描述作者覺得平日日間行程難安排，臨開演前趕到，觀看約40分鐘後立即折返。作者還描述持事前中選券者進入前方圍區，其他觀眾在較低一層觀看。原始Ameba頁本輪直開回傳cache miss，因此只保存搜尋索引能讀到的有限轉述；不匯入曲目表、不補完整演者名單、不採用作者對成員回應的主觀解讀。

另一篇ZILLY’s blog的2008年7月25日索引列有汐留夏ライブ前方區觀演券抽選會。可讀摘錄說作者在炎熱天氣下排隊，約13:00隊伍形成，領券前等候約30分鐘。原文頁同樣無法直開；這只支持一位粉絲的抽選日行程，沒有中籤結果、抽選率、規則全文或其後到場證據。

## 可改寫為人生事件的分歧

這批資料可供後續事件寫作參考，仍屬research-only：

- 如果角色在東京附近得知活動，可評估把平日一段時間留給抽選排隊；排隊會與上班、上課、家庭責任或其他暑期安排競爭。中籤概率不從單一日記推算。
- 即使沒有前方區資格，單一見證者稱自己曾在較低位置看見舞台；遊戲只能把這視為一條可能路徑，不保證所有沒券或遲到者均看得到。
- 可以只看部分演出、趕車回去、改逛同期祭典展區、因天氣或工作離開，或完全錯過。免費入場不代表交通、餐食及時間零成本；本批沒有可用的票價或交通費依據，不填固定數字。
- 海外玩家、遠郊居民、學生、輪班者及照顧者可因接觸消息的時間、班表與交通而有不同機會；身分不鎖定結果。沒參加不扣粉絲度，也保留之後由其他媒體或朋友接觸AKB的路徑。

## 未核實及不可推定事項

未找到AKB單場的官方節目表、開始時間、全員名單、每個日期的前方區規則、申請母數；抽選率未知，中籤結果、實際觀眾數與海外人士適用條件亦未知。NTV的230萬是目標，不是人潮實績。兩篇粉絲記錄均是搜尋索引摘錄，尚未直讀原頁；不能代表其他粉絲，也不能據此宣稱每位沒券者均可旁觀。

本批新增4來源、4主張、3筆群體層記錄；沒有新增成員候選、人年、身份或日期證據。故事分支只是有證據邊界的設計提案，未接入runtime、存檔、replay或凍結v0.11。

## 來源

- [日本テレビ：2008年6月30日定例社長会見 PDF](https://www.ntv.co.jp/info/press/pdf/press65.pdf)（官方預定期與目標人數）
- [東京ウォーカー：入場無料でこの充実度 日テレ「SHIODOMEジャンボリー」](https://www.walkerplus.com/article/277/)（2008-08-16；整體活動時間及免費入場）
- [なるっぺの大冒険：索引頁](https://ameblo.jp/inoue-naru/page-3.html)（8月6日單人現場摘要；原頁未直讀）
- [ZILLY’s blog：2008年7月索引](https://zilly.hatenablog.com/archive/2008/07)（7月25日抽選會單人摘要；原頁未直讀）
`;

write(paths.sources, `${JSON.stringify(sources, null, 2)}\n`);
write(paths.claims, `${JSON.stringify(claims, null, 2)}\n`);
write(paths.events, `${JSON.stringify(events, null, 2)}\n`);
write(paths.matrix, `${JSON.stringify(matrix, null, 2)}\n`);
write(paths.summary, `${JSON.stringify(summary, null, 2)}\n`);
write(paths.validator, validator);
write(paths.report, report);

console.log(JSON.stringify({ batch: 'H385', sources: sources.length, claims: claims.length, groupEvents: events.length,
  memberCandidates: memberEvents.length, identities: coverage.counts.unique_member_identity_records,
  memberYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.counts.member_date_evidence_facts,
  matrix: matrix.counts, backedUpFiles: tracked.length }, null, 2));
