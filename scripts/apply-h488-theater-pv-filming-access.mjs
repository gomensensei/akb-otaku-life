import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };

const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const sources = json(p.sources), claims = json(p.claims), events = json(p.events);
const matrix = json(p.matrix), summary = json(p.summary);
const eventId = 'akb-2005-12-21-theater-pv-filming-extras-reported';
must(summary.latest_research_batch === 'H487' && summary.h487_validated === true, 'H488 requires finalized H487.');
must(sources.length === 2045 && claims.length === 2152 && events.length === 1534, 'H488 corpus baseline changed.');
must(matrix.counts.rows === 474 && matrix.counts.checks === 473 && matrix.counts.gap === 456, 'H488 matrix baseline changed.');
must(!sources.some(x => ['AKB15-S2048','AKB15-S2049'].includes(x.id)) && !claims.some(x => ['AKB15-C2160','AKB15-C2161'].includes(x.id)) && !events.some(x => x.id === eventId) && !matrix.rows.some(x => x.id === 'H488'), 'H488 records already exist.');

sources.push(
  {
    id: 'AKB15-S2048',
    title: 'tubokura Hatena 2005年年檔：12月21日AKB48劇場PV撮影エキストラ見證',
    url: 'https://tubokura.hatenablog.com/archive/2005',
    published_at: null,
    publication_date_status: 'Year archive dates the individual excerpt to 2005-12-21; the linked full post was not retrievable in this pass.',
    retrieval_status: 'directly_opened_year_archive_with_embedded_post_excerpt; individual_post_link_cache_miss',
    retrieved_at: '2026-11-18',
    source_level: 'C_contemporaneous_fan_archive_excerpt',
    observed_via: 'A Dec 21 entry titled AKB48 at the theater describes free entry as a PV-filming extra, an 18:00 gathering time, and one writer’s attempt to reach the theater after leaving work and traveling by TX with little time to spare. The excerpt is incomplete; it gives no employer, departure point, selection procedure, named performers, PV title, or confirmed completion of filming.',
    content_sensitivity: 'single_fan_work_schedule_and_event_access',
    rights_status: 'Factual metadata and paraphrase only; no full post, member dialogue or imagery copied.',
    claims: ['AKB15-C2160'],
  },
  {
    id: 'AKB15-S2049',
    title: 'うみのひの日記 2005年年檔：劇場PV撮影ライブ摘要',
    url: 'https://uminohi.hatenadiary.org/archive/2005',
    published_at: null,
    publication_date_status: 'Year archive shows a 2005-12-21 entry; the linked individual post returned a cache-miss error.',
    retrieval_status: 'directly_opened_year_archive_with_embedded_post_excerpt; individual_post_link_cache_miss',
    retrieved_at: '2026-11-18',
    source_level: 'C_contemporaneous_fan_archive_excerpt',
    observed_via: 'The dated archive excerpt describes an AKB48 theater live framed as PV-filming extras, says admission was free for that extra participation, and says the stage content was the regular performance with cameras placed around the venue. It names no members or PV title and does not establish unrestricted public entry or full event terms.',
    content_sensitivity: 'single_fan_event_testimony',
    rights_status: 'Factual metadata and paraphrase only; no full post, member dialogue or imagery copied.',
    claims: ['AKB15-C2161'],
  },
);
claims.push(
  {
    id: 'AKB15-C2160',
    claim: '一則日期標示為2005年12月21日的個人現場年檔摘要，報告AKB48劇場有PV撮影エキストラ參加，參與者入場免費，集合時間為18:00。作者記錄若按平常時間下班並乘TX前往，抵達秋葉原時只剩很短的集合緩衝，需要趕路。此為一位作者的個人經歷／時間估算；年檔未交代作者起點、完整交通行程、招募或選取方式、成員名單、PV曲目及拍攝結果，單篇原文本次未能取用。',
    source_ids: ['AKB15-S2048'],
    event_date: '2005-12-21',
    known_since: '2005-12-21',
    date_precision: 'The open year archive labels the entry Dec 21; linked full post unavailable.',
    verification_status: 'single contemporaneous personal archive excerpt; reported conditions and commute are not official rules',
    scope: 'FAN_TESTIMONY only. “Free” applies to the writer’s described extra participation, not general theater admission. The schedule estimate does not prove timely arrival or completed filming.',
    claim_type: 'FAN_TESTIMONY',
    module: 'GROUP_EVENTS_AND_PLAYER_TIME_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'single_fan_work_schedule_and_reported_extra_access',
    rights_status: 'limited factual paraphrase only',
    content_review_status: 'Departure point and identity omitted; no event result or player access inferred.',
  },
  {
    id: 'AKB15-C2161',
    claim: '另一則日期標示為2005年12月21日的個人年檔摘要，也將AKB48劇場當日表演描述為PV撮影的エキストラライブ，並稱參與者免費入場、舞台內容與平常公演相同，場內另有攝影機。此摘錄沒有具名成員、PV名稱、其他入場資格、抽選／報名規則或拍攝完成結果；完整原文連結本次未能取用。',
    source_ids: ['AKB15-S2049'],
    event_date: '2005-12-21',
    known_since: '2005-12-21',
    date_precision: 'The open year archive labels the entry Dec 21; linked full post unavailable.',
    verification_status: 'second contemporaneous personal archive excerpt; no official access rules or title crosswalk established',
    scope: 'Supports an additional personal account of the same dated theater PV-filming-extra performance; does not establish general admission or a complete as-run roster.',
    claim_type: 'FAN_TESTIMONY',
    module: 'GROUP_EVENTS_AND_PLAYER_TIME_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'single_fan_event_testimony',
    rights_status: 'limited factual paraphrase only',
    content_review_status: 'No person-level member row or unrestricted access inference is added.',
  },
);
events.push({
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2005-12-21',
  known_since: '2005-12-21',
  kind: 'fan_reported_theater_pv_filming_extra_live',
  venue: 'AKB48劇場（秋葉原48劇場）',
  source_ids: ['AKB15-S2048', 'AKB15-S2049'],
  claim_ids: ['AKB15-C2160', 'AKB15-C2161'],
  verification_status: 'Two contemporaneous personal archive excerpts describe a Dec 21 theater performance with PV-filming cameras and free admission for extra participants; official terms, track title, cast and filming outcome unknown.',
  actual_attendance: 'No audience count or named performers. Two personal archive excerpts describe participation as extras; the linked full posts were unavailable.',
  access: {
    reported_extra_admission: 'free according to both personal archive excerpts; not general theater admission',
    reported_meeting_time: '18:00 in one account',
    selection_or_registration: 'unknown',
    workday_commute: 'one writer reports a narrow buffer after regular work departure and TX travel; origin and individual arrival time are not stored',
  },
  performance_context: 'One account describes the stage as the regular performance with cameras placed around the theater.',
  pv_title: 'unknown',
  related_event_ids: [],
  playability: 'research_only; composite player story may model a known free-extra opportunity against work end time and a meeting deadline, but eligibility, announcement path, travel time, successful arrival and runtime behavior are not established',
  scope_note: 'Keep as a C-level attributed report, not an official announcement or full member cast. AKB48 Chronicle separately lists a 2005-12-27 post-performance screening of 「桜のはなびらたち」PV, but these Dec 21 personal reports do not name the PV title; identity between the shoot and later screening is unverified.',
});

matrix.rows.push({
  id: 'H488',
  subject: '2005-12-21劇場PV撮影エキストラ：免費參與、集合時間與一位上班者行程',
  year_range: '2005-12-21',
  claim_ids: ['AKB15-C2160', 'AKB15-C2161'],
  claim_source: p.claims,
  research_status: 'two contemporaneous personal archive excerpts / two FAN_TESTIMONY claims / one group-only event added / zero named member rows, identities, person-years or date-presence facts.',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Preserve that the two archives report free entry specifically as PV-filming extras, not unrestricted theater admission. Store the 18:00 call time and one worker’s narrow post-work travel window only as personal testimony. Keep recruitment path, eligibility, PV title, cast, filming result, exact commute and arrival outcome unknown. A fictional player may attempt, decline, miss, or hear about the opportunity later according to their life schedule; never guarantee attendance or a member response. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2048',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2049',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2160',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2161',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'docs/research/akb-2005-hot-fantasy-pv-filming-route-h488.md',
  ],
  note: 'The opened archive pages display partial excerpts; the individual post pages returned cache-miss errors. The later official PV screening entry is nearby chronology only; the film title is not crosswalked.',
});
matrix.date = '2026-11-18';
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const validator = read(p.validator);
const oldAllow = "'H487'].includes(researchSummary.latest_research_batch)";
const allowanceCount = validator.split(oldAllow).length - 1;
must(allowanceCount >= 70, `Expected at least 70 historic H487 allowlists; found ${allowanceCount}.`);
let nextValidator = validator.replaceAll(oldAllow, "'H487','H488'].includes(researchSummary.latest_research_batch)");
nextValidator = nextValidator.replace("['H482','H483','H484','H485','H487'].includes(researchSummary.latest_research_batch)", "['H482','H483','H484','H485','H487','H488'].includes(researchSummary.latest_research_batch)");
const h487Latest = "researchSummary.latest_research_batch==='H487'&&researchSummary.latest_batch_runtime_changed===false";
must(nextValidator.includes(h487Latest), 'H487 latest-batch acceptance condition changed.');
nextValidator = nextValidator.replace(h487Latest, "(researchSummary.latest_research_batch==='H487'||researchSummary.h487_validated===true)&&researchSummary.latest_batch_runtime_changed===false");
const footer = 'const result = {';
const footerAt = nextValidator.indexOf(footer);
must(footerAt >= 0 && !nextValidator.includes("check('H488 "), 'H488 validator insertion point missing or duplicate exists.');
const acceptance = `check('H488 keeps the theater PV-extra reports, work-time account, and unknown film/cast separate',()=>{
 const s1=sources.find(x=>x.id==='AKB15-S2048'),s2=sources.find(x=>x.id==='AKB15-S2049'),c1=claims.find(x=>x.id==='AKB15-C2160'),c2=claims.find(x=>x.id==='AKB15-C2161'),ev=groupEvents.find(x=>x.id==='${eventId}'),r=historyMatrix.rows.find(x=>x.id==='H488'),report=readFileSync(resolve(root,'docs/research/akb-2005-hot-fantasy-pv-filming-route-h488.md'),'utf8');
 requireValue(s1?.source_level==='C_contemporaneous_fan_archive_excerpt'&&s2?.source_level==='C_contemporaneous_fan_archive_excerpt'&&s1?.retrieval_status.includes('individual_post_link_cache_miss')&&s2?.retrieval_status.includes('individual_post_link_cache_miss')&&c1?.claim_type==='FAN_TESTIMONY'&&c2?.claim_type==='FAN_TESTIMONY','H488 keeps both sources at personal-archive excerpt level and the claims attributed.');
 requireValue(c1?.event_date==='2005-12-21'&&c1?.claim.includes('18:00')&&c1?.claim.includes('TX')&&c2?.event_date==='2005-12-21'&&c2?.claim.includes('平常公演相同')&&c2?.scope.includes('general admission'),'The dated personal work/commute and regular-performance descriptions remain distinct and bounded.');
 requireValue(ev?.member_ids.length===0&&ev?.member_names_ja.length===0&&ev?.source_ids.length===2&&ev?.access?.reported_extra_admission.includes('not general')&&ev?.access?.selection_or_registration==='unknown'&&ev?.pv_title==='unknown'&&ev?.playability.startsWith('research_only')&&ev?.scope_note.includes('unverified'),'The group-only event retains extra-only free access, unknown selection, title and cast, with no runtime claim.');
 requireValue(coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberEvents.length===5396&&memberRosterRegister.date_evidence.length===3610,'H488 adds no member identity, candidate, year or member-presence date fact.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&historyMatrix.counts.rows>=475&&historyMatrix.counts.checks>=474&&historyMatrix.counts.gap>=457&&researchSummary.latest_research_batch==='H488'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('PV曲目未知')&&report.includes('research-only'),'H488 remains an evidence-bounded research-only design note with runtime/save/replay/frozen-v0.11 unchanged.');
});
`;
nextValidator = nextValidator.slice(0, footerAt) + acceptance + '\n' + nextValidator.slice(footerAt);

summary.latest_research_batch = 'H488';
summary.latest_research_batch_date = '2026-11-18';
summary.latest_research_batch_note = 'H488 adds two contemporary fan-archive excerpts for a Dec 21 theater PV-filming-extra performance, including one workday/time constraint account. Both describe free extra participation, not general entry. PV title, cast, recruitment rules and outcome remain unknown; no member rows were added.';
summary.latest_research_batch_counts = {
  sources: 2, sources_reused: 1, claims: 2, group_events_added: 1, group_events_updated: 0,
  member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0,
  member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0,
  date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0,
};
summary.h488_runtime_changed = false;

put(p.sources, sources); put(p.claims, claims); put(p.events, events); put(p.matrix, matrix);
write(p.validator, nextValidator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = json('data/research/2026-10-25-akb-milestones/member-events.json').length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H488', sources: 2, claims: 2, events: events.length, matrix: matrix.counts, historic_allowlists_extended: allowanceCount }, null, 2));
