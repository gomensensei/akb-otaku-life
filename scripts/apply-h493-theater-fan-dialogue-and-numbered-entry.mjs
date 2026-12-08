import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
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
const backupDir = 'output/r15/backups/H493-2026-11-18-preapply';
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
const conversationId = 'akb-2005-theater-producer-conversation-with-customers-after-performance';
const ticketId = 'akb-2005-theater-numbered-ticket-distribution-starts-dec25';
must(summary.latest_research_batch === 'H492' && summary.h492_validated === true, 'H493 requires finalized H492.');
must(sources.length === 2049 && claims.length === 2161 && events.length === 1539 && memberEvents.length === 5399, 'H493 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 479, 'H493 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2052') && !claims.some((x) => x.id === 'AKB15-C2169') && !events.some((x) => [conversationId, ticketId].includes(x.id)) && !matrix.rows.some((x) => x.id === 'H493'), 'H493 records already exist.');

sources.push({
  id: 'AKB15-S2052',
  title: 'AKB48 Official Blog 2005年12月「お知らせ」：秋元康與顧客對談及整理券入場通知',
  url: 'https://ameblo.jp/akihabara48/entry-10007381564.html',
  published_at: null,
  publication_date_status: 'Directly opened page is listed in the December 2005 official blog archive. The page has no exact timestamp; its “tomorrow (25th)” statement explicitly schedules the numbered-ticket change from Dec 25.',
  retrieval_status: 'directly_opened_official_contemporaneous_blog_post', retrieved_at: '2026-11-18',
  source_level: 'A_official_contemporaneous_blog_notice_and_report',
  observed_via: 'The writer says that after a recent performance producer Akimoto spoke directly with several customers about a new unit and which works might be released on CD; no participants, exact conversation date or later decision are named. The same notice says that from the 25th tickets would be numbered in the order they were purchased, with entry by number from 18:30. The exact post timestamp, ticket-sale start, ticket count, seating guarantee, availability and any concurrent alternative admission routes are not provided.',
  content_sensitivity: 'public_official_notice_and_unidentified_customer_conversation',
  rights_status: 'Metadata and concise paraphrase only; no usernames, full post or comments copied.',
  claims: ['AKB15-C2169'],
});

claims.push({
  id: 'AKB15-C2169',
  claim: 'AKB48 Official Blog的一篇2005年12月公告稱，先前某場公演結束後，秋元康曾與幾位顧客交談新unit及若製作CD應選哪些作品；公告作者表示自己在旁觀察並表達對這幾位顧客投入程度的感受。對談的確切日期、參與者、邀請方式和後續決策皆未交代。該公告另明確說從12月25日起，購票者按購票先後取得整理券，18:30開始按號碼入場；未列售票開始時間、票數、座位保證或同時適用的其他入場途徑。',
  source_ids: ['AKB15-S2052'], event_date: '2005-12', known_since: null,
  date_precision: 'The notice is in the official December 2005 archive. It explicitly states the numbered-ticket procedure starts on the 25th; the earlier conversation is only dated as following an unspecified prior performance.',
  verification_status: 'direct_official_contemporaneous_blog_report_and_ticket_notice; exact_conversation_date_and_consequences_unknown',
  scope: 'A limited report of one discussion with several customers and a separate prospective ticket procedure. Does not establish an open feedback forum, all-fan access, a policy or content decision resulting from that talk, complete ticket conditions, admission odds, cast, or individual attendance.',
  claim_type: 'OFFICIAL_CONTEMPORANEOUS_REPORT_AND_ACCESS_NOTICE', module: 'THEATER_MEMBER_AND_FAN_CULTURE', sensitivity: 'normal',
  content_sensitivity: 'unidentified_customer_conversation_and_ticketing_process',
  rights_status: 'Limited factual paraphrase only.',
  content_review_status: "Customers remain unidentified; no member quote, customer opinion, decision outcome or player's direct access is invented.",
});

events.push(
  {
    id: conversationId, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2005-12', known_since: null, kind: 'official_blog_reported_producer_customer_conversation_after_theater_performance',
    venue: 'AKB48劇場（prior performance context; exact event date not supplied）',
    source_ids: ['AKB15-S2052'], claim_ids: ['AKB15-C2169'],
    verification_status: 'Contemporaneous official blog reports that 秋元康 spoke with several customers after a recent performance; exact date, participants, invitation route and consequences unknown.',
    actual_attendance: 'Several unnamed customers are reported to have spoken with the producer. No complete count, participant identities, open invitation or individual player opportunity is documented.',
    playability: 'research_only; a player may encounter the report later, share song ideas with peers or wait for an independently documented public feedback channel; no access to the reported discussion or staff response is promised.',
    scope_note: 'Keep the writer’s positive impression as that writer’s assessment. Do not infer that the fans represented all customers or that their preferences determined a later release or unit.',
  },
  {
    id: ticketId, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2005-12-25', known_since: null, kind: 'official_numbered_ticket_distribution_and_ordered_theater_entry_notice',
    venue: 'AKB48劇場', source_ids: ['AKB15-S2052'], claim_ids: ['AKB15-C2169'],
    verification_status: 'Official contemporaneous post explicitly states that from Dec 25 tickets will be numbered in purchase order and entry begins at 18:30 in number order; full ticket terms and actual access remain unknown.',
    actual_attendance: 'Notice of an access procedure only; it does not document a specific show’s attendance, sold-out state or the player’s ticket.',
    access: {
      effective_date: '2005-12-25',
      ticket_number_assignment: 'In order of ticket purchase, per the official notice.',
      entry_time: '18:30, in numbered order, per the notice.',
      ticket_sale_start: 'unknown', ticket_count: 'unknown', seating_or_standing_assignment: 'unknown', availability: 'unknown', other_access_routes: 'unknown',
    },
    playability: 'research_only; a fictional player can compare purchase timing and 18:30 entry with work, school, travel and household schedules, or skip and read a later report. No ticket or preferred place is guaranteed; runtime access is not implemented.',
    scope_note: 'Do not describe this notice as a lottery or claim it was the only admission method. It documents purchase-order numbered entry beginning on Dec 25, not a full ticket policy or a player’s successful admission.',
  },
);

matrix.rows.push({
  id: 'H493', subject: '2005年劇場觀眾對談記錄與12月25日起整理券入場', year_range: '2005-12',
  claim_ids: ['AKB15-C2169'], claim_source: p.claims,
  research_status: 'one directly opened contemporary official blog post; limited post-show producer/customer conversation and dated numbered-ticket access notice kept as separate group events; no named members or customer identities',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the prior-show producer/customer conversation’s exact date, participant identities, invitation path and consequences unknown. Attribute the author’s assessment to that author. Separately preserve the explicit Dec 25 ticket-numbering rule: numbers follow purchase order and entry starts at 18:30 by number. Do not infer a lottery, complete ticket policy, odds, seat, availability or personal admission. Player choices may reflect schedule constraints, later reading or peer discussion; no staff access or response is guaranteed. Group-only, research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2052', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2169', `data/research/2026-10-25-akb-milestones/events.json#${conversationId}`, `data/research/2026-10-25-akb-milestones/events.json#${ticketId}`, 'docs/research/akb-2005-theater-fan-dialogue-and-numbered-entry-h493.md'],
  note: 'The source is one contemporaneous official blog post with no displayed exact timestamp. Its ticket notice provides an effective date, while the earlier conversation is described only as following a recent performance.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const validator = read(p.validator);
const oldAllow = "'H492'].includes(researchSummary.latest_research_batch)";
const allowanceCount = validator.split(oldAllow).length - 1;
must(allowanceCount >= 70, `Expected at least 70 historical H492 allowlists; found ${allowanceCount}.`);
let nextValidator = validator.replaceAll(oldAllow, "'H492','H493'].includes(researchSummary.latest_research_batch)");
const oldH492Latest = "researchSummary.latest_research_batch==='H492'&&researchSummary.latest_batch_runtime_changed===false";
must(nextValidator.includes(oldH492Latest), 'H492 latest-batch acceptance condition changed.');
nextValidator = nextValidator.replace(oldH492Latest, "(researchSummary.latest_research_batch==='H492'||researchSummary.h492_validated===true)&&researchSummary.latest_batch_runtime_changed===false");
const oldH492Totals = 'sources.length===2049&&claims.length===2161&&groupEvents.length===1539&&memberEvents.length===5399';
must(nextValidator.includes(oldH492Totals), 'H492 exact group/source baseline assertion changed.');
nextValidator = nextValidator.replace(oldH492Totals, 'sources.length>=2049&&claims.length>=2161&&groupEvents.length>=1539&&memberEvents.length===5399');
const footerAt = nextValidator.indexOf('const result = {');
must(footerAt >= 0 && !nextValidator.includes("check('H493 "), 'H493 validator insertion point missing or already present.');
const acceptance = `check('H493 separates the reported customer dialogue from the explicit Dec 25 numbered-entry procedure',()=>{
 const s=sources.find(x=>x.id==='AKB15-S2052'),c=claims.find(x=>x.id==='AKB15-C2169'),talk=groupEvents.find(x=>x.id==='${conversationId}'),ticket=groupEvents.find(x=>x.id==='${ticketId}'),r=historyMatrix.rows.find(x=>x.id==='H493'),report=readFileSync(resolve(root,'docs/research/akb-2005-theater-fan-dialogue-and-numbered-entry-h493.md'),'utf8');
 requireValue(s?.source_level==='A_official_contemporaneous_blog_notice_and_report'&&s?.published_at===null&&s?.url.includes('entry-10007381564.html')&&c?.source_ids.includes('AKB15-S2052'),'H493 uses the directly opened official notice while keeping its exact publication timestamp unknown.');
 requireValue(talk?.event_date==='2005-12'&&talk?.member_ids.length===0&&talk?.actual_attendance.includes('unnamed')&&talk?.scope_note.includes('all customers')&&c?.claim.includes('幾位顧客')&&c?.claim.includes('12月25日'),'The conversation remains a limited, non-member group report with the official ticket effective date separately recorded.');
 requireValue(ticket?.event_date==='2005-12-25'&&ticket?.access?.ticket_number_assignment.includes('order of ticket purchase')&&ticket?.access?.entry_time.includes('18:30')&&ticket?.access?.ticket_sale_start==='unknown'&&ticket?.scope_note.startsWith('Do not describe this notice as a lottery')&&ticket?.member_ids.length===0,'H493 preserves only the explicit purchase-order numbering and 18:30 entry rule without inventing complete ticket access.');
 requireValue(sources.length===2050&&claims.length===2162&&groupEvents.length===1541&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612,'H493 adds group research only and leaves member identity/year/date denominators unchanged.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&historyMatrix.counts.rows>=480&&historyMatrix.counts.checks>=479&&historyMatrix.counts.gap>=462&&researchSummary.latest_research_batch==='H493'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('未接入runtime')&&report.includes('未實玩'),'H493 remains a research-only topic with runtime/save/replay/frozen v0.11 unchanged.');
});
`;
nextValidator = nextValidator.slice(0, footerAt) + acceptance + '\n' + nextValidator.slice(footerAt);

summary.latest_research_batch = 'H493'; summary.latest_research_batch_date = '2026-11-18';
summary.latest_research_batch_note = 'H493 captures one official contemporary blog report of an earlier producer/customer conversation, and a separate explicit Dec 25, 2005 start date for purchase-order numbered tickets with 18:30 ordered entry. The conversation date, participants and effect remain unknown; ticket inventory, sales start and other routes remain unknown. Group-only, with no member, year or date-presence additions.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 2, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h493_runtime_changed = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, nextValidator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H493', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicAllowListsExtended: allowanceCount, backup: backupDir }, null, 2));

