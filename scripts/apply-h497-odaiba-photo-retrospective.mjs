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
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
};
const backupFiles = [...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md'];
const backupDir = 'output/r15/backups/H497-2026-11-18-preapply';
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
const eventId = 'akb-2006-new-year-theater-closure-and-odaiba-only-schedule';
must(summary.latest_research_batch === 'H496' && summary.h496_validated === true, 'H497 requires finalized H496.');
must(sources.length === 2054 && claims.length === 2166 && events.length === 1543 && memberEvents.length === 5399, 'H497 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 483, 'H497 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2057') && !claims.some((x) => x.id === 'AKB15-C2174') && !matrix.rows.some((x) => x.id === 'H497'), 'H497 records already exist.');

sources.push({
  id: 'AKB15-S2057',
  title: 'つぼくら「成田梨紗cの画像で振り返るAKB48 Part.1」',
  url: 'https://blog.livedoor.jp/tbkr_essential/archives/881878.html',
  published_at: '2011-11-23T19:12:03+09:00',
  publication_date_status: 'The search index exposes the displayed post timestamp as 2011-11-23 19:12 JST; the article page itself returned a cache miss when opened.',
  retrieval_status: 'search_index_excerpt_only_direct_page_cache_miss', retrieved_at: '2026-11-18', source_level: 'C_single_fan_photo_retrospective',
  observed_via: 'A web-search excerpt exposes the retrospective post title, its HOT FANTASY Odaiba / CX 1F Pond Plaza heading, several dated photo-log headings, and the Jan 3, 2006 entry. The writer calls that date the final day of their 300mm-lens photo log and describes overcast, dim and windy conditions. The visible excerpt also describes the event as photo-permitted in the writer’s framing, contrasting it with theater photography restrictions. The original page was not retrievable in this pass; treat this as one later photographer’s retrospective, not an official as-run report, complete photo policy, cast list or audience sample.',
  content_sensitivity: 'public_fan_archival_photo_retrospective', rights_status: 'Metadata and concise paraphrase only; no fan photographs or full text copied.', claims: ['AKB15-C2174'],
});

claims.push({
  id: 'AKB15-C2174',
  claim: '一篇2011-11-23的粉絲攝影回顧搜尋索引摘錄，標題為〈成田梨紗cの画像で振り返るAKB48 Part.1〉，以「HOT FANTASY お台場＠CX 1F 池広場」為背景列出多個日期相片記錄，當中包括2006-01-03；作者稱這是自己使用300mm鏡頭記錄該系列的最後一天，並以個人語氣描述陰天、光線昏暗及強風。可見摘錄亦把該活動描述為可拍攝活動，並與作者理解的劇場不可拍攝作對比。原文直連本輪cache miss；僅作單一粉絲的多年後相簿／記憶線索，不證明官方完整拍攝規則、正式出演名單、每段預定演出均完成或一般觀眾經驗。',
  source_ids: ['AKB15-S2057'], event_date: '2006-01-03', known_since: '2011-11-23',
  date_precision: 'The article’s search-index excerpt shows a Jan 3, 2006 photo-log heading; original image set and item page were not retrievable in this pass.',
  verification_status: 'single_fan_retrospective_search_excerpt; individual memory only; original page unavailable',
  scope: 'Attach a single later photographer’s memory to the existing Jan 3 announced Odaiba schedule. The author’s “final day”, camera and weather comments are not official schedule facts; no audience estimate, full cast or general photography rule is inferred.',
  claim_type: 'FAN_TESTIMONY_RETROSPECTIVE_PHOTO_LOG', module: 'THEATER_MEMBER_AND_FAN_CULTURE', sensitivity: 'normal',
  content_sensitivity: 'public_individual_fan_memory', rights_status: 'Concise paraphrase only; no photos or usernames retained.',
  content_review_status: 'The title mentions 成田梨紗 but the inaccessible item does not establish a bounded individual performance/presence fact; no member-event candidate is added.',
});

const event = events.find((x) => x.id === eventId);
must(event && event.member_ids.length === 0 && event.event_date === '2006-01-01/2006-01-03', 'H496 group-only event changed unexpectedly.');
event.source_ids.push('AKB15-S2057'); event.claim_ids.push('AKB15-C2174');
event.actual_attendance = 'The official schedule notice gives no attendance or as-run record. A single 2011 fan-photo retrospective search excerpt labels Jan 3 as the final day of the writer’s photo log; its original page was not retrievable and it provides no audience count or complete performance record.';
event.later_fan_memory = 'One 2011 photographer retrospective search excerpt describes the Jan 3 entry as the final day in the author’s Odaiba photo log and recalls overcast, dim and windy conditions from that author’s perspective. It is one later account, not a group-wide or audience-wide experience.';
event.schedule.as_run = 'unknown';
event.scope_note += ' A 2011 fan photo retrospective is visible only through a search excerpt; its author’s personal photo-log and weather account does not prove all scheduled slots occurred or establish official photography rules, full cast, or a representative audience experience.';

matrix.rows.push({
  id: 'H497', subject: 'お台場元旦假期活動的單一粉絲攝影回顧與天候記憶', year_range: '2006-01',
  claim_ids: ['AKB15-C2174'], claim_source: p.claims,
  research_status: 'one 2011 fan photo retrospective is available only as a search-index excerpt; it attaches a photographer’s Jan 3 photo-log/weather memory to the H496 planned schedule, with no official as-run confirmation',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the 2011 blog excerpt as one attributed fan memory; its page returned a cache miss. Do not turn its personal photo-log, “final day”, camera detail, weather note or photo-permitted framing into official rules, complete attendance, a named member presence fact or a universal fan experience. Attach it to H496 without adding an event/member/year/date-presence row. Photo-taking, travel, work/family schedules and later archive discovery are narrative design ideas only; runtime/save/replay remain unchanged.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2057', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2174', `data/research/2026-10-25-akb-milestones/events.json#${eventId}`, 'docs/research/akb-2006-odaiba-photo-retrospective-h497.md'],
  note: 'The article heading mentions 成田梨紗, but the inaccessible original does not support a bounded individual activity/presence claim; keep the topic group-only.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

let validator = read(p.validator);
const historicalAllow = "'H496'].includes(researchSummary.latest_research_batch)";
const allowCount = validator.split(historicalAllow).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H496 allowlists; found ${allowCount}.`);
validator = validator.replaceAll("'H496']", "'H496','H497']");
const oldH496Latest = "researchSummary.latest_research_batch==='H496'&&researchSummary.latest_batch_runtime_changed===false";
must(validator.includes(oldH496Latest), 'H496 latest-batch assertion changed.');
validator = validator.replaceAll(oldH496Latest, "(researchSummary.latest_research_batch==='H496'||researchSummary.latest_research_batch==='H497')&&researchSummary.latest_batch_runtime_changed===false");
const oldH496Totals = 'sources.length===2054&&claims.length===2166&&groupEvents.length===1543&&memberEvents.length===5399';
must(validator.includes(oldH496Totals), 'H496 exact corpus assertion changed.');
validator = validator.replace(oldH496Totals, 'sources.length>=2054&&claims.length>=2166&&groupEvents.length>=1543&&memberEvents.length===5399');
const footerAt = validator.indexOf('const result = {');
must(footerAt >= 0 && !validator.includes("check('H497 "), 'H497 validator insertion point missing or already present.');
const acceptance = `check('H497 attaches a limited fan-photo retrospective to the planned Odaiba event without promoting it to official as-run evidence',()=>{
 const s=sources.find(x=>x.id==='AKB15-S2057'),c=claims.find(x=>x.id==='AKB15-C2174'),ev=groupEvents.find(x=>x.id==='${eventId}'),r=historyMatrix.rows.find(x=>x.id==='H497'),report=readFileSync(resolve(root,'docs/research/akb-2006-odaiba-photo-retrospective-h497.md'),'utf8');
 requireValue(s?.source_level==='C_single_fan_photo_retrospective'&&s?.published_at==='2011-11-23T19:12:03+09:00'&&s?.retrieval_status==='search_index_excerpt_only_direct_page_cache_miss'&&s?.url.includes('881878.html')&&c?.event_date==='2006-01-03'&&c?.known_since==='2011-11-23','H497 must retain the later source date and search-excerpt-only evidence level.');
 requireValue(ev?.event_date==='2006-01-01/2006-01-03'&&ev?.member_ids.length===0&&ev?.source_ids.includes('AKB15-S2056')&&ev?.source_ids.includes('AKB15-S2057')&&ev?.schedule.as_run==='unknown'&&ev?.later_fan_memory.includes('one later account'),'H497 attaches the memory to H496 but does not replace the planned schedule with an official completion record.');
 requireValue(sources.length===2055&&claims.length===2167&&groupEvents.length===1543&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=484&&historyMatrix.counts.checks>=483&&historyMatrix.counts.gap>=466,'H497 adds one source, claim and gap without a new event or any member/year/date-presence data.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&researchSummary.latest_research_batch==='H497'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('cache miss')&&report.includes('唔等於')&&report.includes('未實玩'),'H497 stays an attributed research-only memory, with no runtime, save or replay implementation.');
});
`;
validator = validator.slice(0, footerAt) + acceptance + '\n' + validator.slice(footerAt);

summary.latest_research_batch = 'H497'; summary.latest_research_batch_date = '2026-11-18'; summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_note = 'H497 adds a 2011 fan-photo retrospective visible only in search-index excerpts. The writer’s Jan 3, 2006 photo-log/weather memory is attached to the H496 official schedule, but does not establish as-run slots, cast, official photo policy or a general audience experience. No group event or member/year/date-presence row is added.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 0, group_events_updated: 1, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h497_runtime_changed = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H497', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicalAllowListsExtended: allowCount, backup: backupDir }, null, 2));
