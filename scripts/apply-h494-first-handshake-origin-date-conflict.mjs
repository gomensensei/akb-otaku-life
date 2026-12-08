import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };

const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const backupFiles = [...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md'];
const backupDir = 'output/r15/backups/H494-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const file of backupFiles) {
    const destination = resolve(root, backupDir, file.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, file), destination);
  }
}

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents);
const coverage = json(p.coverage), roster = json(p.roster), matrix = json(p.matrix), summary = json(p.summary);
const eventId = 'akb-2005-theater-reported-first-handshake-origin-date-conflict';
must(summary.latest_research_batch === 'H493' && summary.h493_validated === true, 'H494 requires finalized H493.');
must(sources.length === 2050 && claims.length === 2162 && events.length === 1541 && memberEvents.length === 5399, 'H494 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 480, 'H494 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => ['AKB15-S2053','AKB15-S2054'].includes(x.id)) && !claims.some((x) => ['AKB15-C2170','AKB15-C2171'].includes(x.id)) && !events.some((x) => x.id === eventId) && !matrix.rows.some((x) => x.id === 'H494'), 'H494 records already exist.');

sources.push(
  {
    id: 'AKB15-S2053', title: '李世暉，〈AKB48風潮與日本音樂市場的創新模式：從商品消費到權利消費〉',
    url: 'https://ah.lib.nccu.edu.tw/bitstream/140.119/98772/1/11-31.pdf', published_at: '2015-12',
    publication_date_status: 'Journal issue identifies December 2015; exact online release timestamp not stated.',
    retrieval_status: 'directly_opened_academic_secondary_article', retrieved_at: '2026-11-18', source_level: 'B_scholarly_secondary',
    observed_via: 'Pages 20-21 describe a Dec 16, 2005 theater audio-equipment failure, cancellation of the performance and an onstage handshake/talk response attributed to producer 秋元康. Footnote 24 cites 秋元康、田原總一朗《AKB48の戦略！秋元康の仕事術》(2013). This is a later scholarly synthesis, not a contemporaneous event notice; its cited book was not directly inspected in this batch.',
    content_sensitivity: 'public_historical_secondary_source', rights_status: 'Bibliographic metadata and concise paraphrase only; no full paper text copied.', claims: ['AKB15-C2170'],
  },
  {
    id: 'AKB15-S2054', title: '久保内信行，〈AKB48が初めて握手をしたとき。AKB商法の黎明期から「悪魔の握手会」についてのメモ5/13〉',
    url: 'https://note.com/tabloid/n/n56c1f2a91f5c', published_at: '2020-05-13T03:41:00+09:00',
    publication_date_status: 'The page displays publication timestamp 2020-05-13 03:41.',
    retrieval_status: 'directly_opened_interview_based_media_account', retrieved_at: '2026-11-18', source_level: 'B_interview_based_media_report',
    observed_via: 'The writer says the article draws on interviews with some fans who followed AKB in its early period. It dates an electrical failure and cancelled show to Dec 15, followed by an improvised fan event and handshake. The excerpt does not identify which interviewee supports the date or show a contemporary record; treat as later attributed reporting, not eyewitness proof.',
    content_sensitivity: 'public_historical_media_account_and_unattributed_interview_material', rights_status: 'Metadata and brief paraphrase only; no interview notes or full article copied.', claims: ['AKB15-C2171'],
  },
);

claims.push(
  {
    id: 'AKB15-C2170', claim: '一篇2015年研究文章把AKB48最初握手會起源敘述為2005年12月16日劇場音響設備故障、原定公演取消後，秋元康讓觀眾與成員握手交談；註腳引用2013年秋元康、田原總一朗對談書。這是事後研究轉述，不是同期官方記錄，當日成員名單、觀眾人數、入場條件與完整流程未由該來源核定。',
    source_ids: ['AKB15-S2053'], event_date: '2005-12-16', known_since: '2015-12', date_precision: 'The secondary paper gives Dec 16, 2005; no contemporaneous record was opened.',
    verification_status: 'later_scholarly_secondary_account; primary_date_and_operational_details_unverified',
    scope: 'Supports the existence of a later published origin account, not a fully verified as-run event, its universal attendance, membership cast or later CD-handshake policy.',
    claim_type: 'SECONDARY_HISTORICAL_ORIGIN_ACCOUNT', module: 'THEATER_MEMBER_AND_FAN_CULTURE', sensitivity: 'normal',
    content_sensitivity: 'public_historical_secondary_source', rights_status: 'Concise factual paraphrase only.',
    content_review_status: 'Does not invent member names, audience count, access, individual response or authentic member dialogue.',
  },
  {
    id: 'AKB15-C2171', claim: '一篇2020年訪談整理型媒體文章把劇場電力故障及公演取消記於2005年12月15日，並敘述隨後出現臨時粉絲活動；與另一篇事後研究記錄的12月16日相差一天。文章未在可見段落標明該日期由哪位受訪者提供，也未出示同期公告，故僅作日期／原因差異線索，不用來確定活動單日或形式。',
    source_ids: ['AKB15-S2054'], event_date: '2005-12', known_since: '2020-05-13', date_precision: 'The article says Dec 15, while the 2015 research article says Dec 16; exact day remains disputed in the available secondary sources.',
    verification_status: 'later_interview_based_media_account_conflicts_with_other_secondary_date; primary_record_unverified',
    scope: 'Records the discrepancy without deciding whether the accounts refer to the same performance or whether either date is correct.',
    claim_type: 'CONFLICTING_SECONDARY_DATE_ACCOUNT', module: 'THEATER_MEMBER_AND_FAN_CULTURE', sensitivity: 'normal',
    content_sensitivity: 'public_historical_secondary_source', rights_status: 'Concise factual paraphrase only.',
    content_review_status: 'No interviewee identity, direct eyewitness status, player attendance or member statements are inferred.',
  },
);

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2005-12', known_since: null,
  kind: 'secondary_accounts_describe_the_origin_of_early_akb_handshake_activity_with_day_conflict', venue: 'AKB48劇場（reported; exact original notice and event-day record not located）',
  source_ids: ['AKB15-S2053','AKB15-S2054'], claim_ids: ['AKB15-C2170','AKB15-C2171'],
  verification_status: 'Two later accounts link an early handshake activity to a cancelled theater performance but differ on Dec 15 versus Dec 16 and equipment wording; exact day and as-run details remain unverified.',
  actual_attendance: 'Unknown. The available records do not establish a complete attendee count, named member lineup or access eligibility.',
  playability: 'research_only; a fictional player could later encounter conflicting anniversary/history accounts, or consider how a canceled performance affects work, school and travel plans. No claim that the player attended, met a member or could change the historical event.',
  date_precision: 'Month only in the group event index. One secondary paper reports Dec 16; one later interview-based account reports Dec 15.',
  scope_note: 'Do not promote the equipment-failure origin story to an uncontested contemporaneous fact. Do not infer that every audience member joined, that photos were universally allowed, or that later CD-ticket handshake procedures already applied.',
});

matrix.rows.push({
  id: 'H494', subject: '2005年首次握手會起源記述與日期差異', year_range: '2005-12',
  claim_ids: ['AKB15-C2170','AKB15-C2171'], claim_source: p.claims,
  research_status: 'two later secondary accounts describe the early handshake origin; one reports Dec 16 and one Dec 15; original event-day notice, complete cast, audience and access remain unverified',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the group event at month precision while both later accounts differ on Dec 15/16 and on equipment wording. Attribute the 2015 paper to a later scholarly synthesis citing a 2013 interview book and the 2020 article to an interview-based media account; neither is a contemporaneous official notice. Do not invent named members, attendee counts, universal access, photo rules or an individual player’s attendance. Do not back-project later CD-handshake ticket mechanics. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2053', 'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2054', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2170', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2171', `data/research/2026-10-25-akb-milestones/events.json#${eventId}`, 'docs/research/akb-2005-first-handshake-origin-date-conflict-h494.md'],
  note: 'Two secondary sources agree on a canceled-performance/handshake-origin motif but differ by one day. Their independence is unknown and a contemporary primary record remains missing.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const validator = read(p.validator);
const oldAllow = "'H493'].includes(researchSummary.latest_research_batch)";
const allowanceCount = validator.split(oldAllow).length - 1;
must(allowanceCount >= 70, `Expected at least 70 historical H493 allowlists; found ${allowanceCount}.`);
let nextValidator = validator.replaceAll(oldAllow, "'H493','H494'].includes(researchSummary.latest_research_batch)");
const oldH493Latest = "researchSummary.latest_research_batch==='H493'&&researchSummary.latest_batch_runtime_changed===false";
must(nextValidator.includes(oldH493Latest), 'H493 latest-batch acceptance condition changed.');
nextValidator = nextValidator.replace(oldH493Latest, "(researchSummary.latest_research_batch==='H493'||researchSummary.h493_validated===true)&&researchSummary.latest_batch_runtime_changed===false");
const oldH493Totals = 'sources.length===2050&&claims.length===2162&&groupEvents.length===1541&&memberEvents.length===5399';
must(nextValidator.includes(oldH493Totals), 'H493 exact group/source baseline assertion changed.');
nextValidator = nextValidator.replace(oldH493Totals, 'sources.length>=2050&&claims.length>=2162&&groupEvents.length>=1541&&memberEvents.length===5399');
const footerAt = nextValidator.indexOf('const result = {');
must(footerAt >= 0 && !nextValidator.includes("check('H494 "), 'H494 validator insertion point missing or already present.');
const acceptance = `check('H494 records the first-handshake origin as a disputed secondary account, not an exact-day verified event',()=>{
 const s1=sources.find(x=>x.id==='AKB15-S2053'),s2=sources.find(x=>x.id==='AKB15-S2054'),c1=claims.find(x=>x.id==='AKB15-C2170'),c2=claims.find(x=>x.id==='AKB15-C2171'),ev=groupEvents.find(x=>x.id==='${eventId}'),r=historyMatrix.rows.find(x=>x.id==='H494'),report=readFileSync(resolve(root,'docs/research/akb-2005-first-handshake-origin-date-conflict-h494.md'),'utf8');
 requireValue(s1?.source_level==='B_scholarly_secondary'&&s1?.published_at==='2015-12'&&s1?.url.includes('140.119/98772/1/11-31.pdf')&&s1?.observed_via.includes('not a contemporaneous event notice')&&s2?.published_at==='2020-05-13T03:41:00+09:00'&&s2?.observed_via.includes('Dec 15'),'H494 must preserve the later-secondary source levels and the conflicting date accounts.');
 requireValue(c1?.event_date==='2005-12-16'&&c1?.source_ids.includes('AKB15-S2053')&&c2?.event_date==='2005-12'&&c2?.source_ids.includes('AKB15-S2054')&&ev?.event_date==='2005-12'&&ev?.member_ids.length===0&&ev?.date_precision.includes('Dec 15')&&ev?.date_precision.includes('Dec 16'),'H494 keeps the group event at month precision and carries both exact-day accounts without choosing an unsupported single date.');
 requireValue(sources.length===2052&&claims.length===2164&&groupEvents.length===1542&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612,'H494 adds two group-history sources and claims without changing the member/year/date denominator.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&historyMatrix.counts.rows>=481&&historyMatrix.counts.checks>=480&&historyMatrix.counts.gap>=463&&researchSummary.latest_research_batch==='H494'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('12月15日')&&report.includes('12月16日')&&report.includes('未接入runtime')&&report.includes('未實玩'),'H494 remains an explicitly disputed research-only narrative seed with runtime/save/replay/frozen v0.11 unchanged.');
});
`;
nextValidator = nextValidator.slice(0, footerAt) + acceptance + '\n' + nextValidator.slice(footerAt);

summary.latest_research_batch = 'H494'; summary.latest_research_batch_date = '2026-11-18';
summary.latest_research_batch_note = 'H494 audits the first-handshake origin story through a 2015 scholarly secondary paper (Dec 16) and a 2020 interview-based article (Dec 15). The event index stays at month precision; date, equipment cause, named lineup, attendance and access remain unverified. Group-only, research-only, no member/year/date facts added.';
summary.latest_research_batch_counts = { sources: 2, sources_reused: 0, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h494_runtime_changed = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, nextValidator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H494', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicAllowListsExtended: allowanceCount, backup: backupDir }, null, 2));
