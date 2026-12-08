import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const validatorPath = path.resolve(root, 'scripts/validate-r15-research.mjs');
let source = readFileSync(validatorPath, 'utf8');
if (source.includes("check('H322 validates Sakura no Shiori Tokyo handshake access, reporting, member topics and unknown day-two outcome'")) {
  throw new Error('H322 validator section already exists; inspect before retrying.');
}

const replacements = [
  ['historyMatrix.counts.rows===309', 'historyMatrix.counts.rows===310'],
  ['historyMatrix.counts.rows === 309', 'historyMatrix.counts.rows === 310'],
  ['historyMatrix.counts.checks===308', 'historyMatrix.counts.checks===309'],
  ['historyMatrix.counts.checks === 308', 'historyMatrix.counts.checks === 309'],
  ['historyMatrix.counts.gap===292', 'historyMatrix.counts.gap===293'],
  ['historyMatrix.counts.gap === 292', 'historyMatrix.counts.gap === 293'],
  ['sources.length===1376', 'sources.length===1380'],
  ['sources.length === 1376', 'sources.length === 1380'],
  ['claims.length===1383', 'claims.length===1387'],
  ['claims.length === 1383', 'claims.length === 1387'],
  ['groupEvents.length===1073', 'groupEvents.length===1074'],
  ['groupEvents.length === 1073', 'groupEvents.length === 1074'],
  ['memberEvents.length===3992', 'memberEvents.length===4004'],
  ['memberEvents.length === 3992', 'memberEvents.length === 4004'],
  ['source_member_event_candidate_rows===3992', 'source_member_event_candidate_rows===4004'],
  ['source_member_event_candidate_rows === 3992', 'source_member_event_candidate_rows === 4004'],
  ['member_years_meeting_assigned_topic_target===490', 'member_years_meeting_assigned_topic_target===491'],
  ['member_years_meeting_assigned_topic_target === 490', 'member_years_meeting_assigned_topic_target === 491'],
  ['member_years_below_assigned_topic_target===499', 'member_years_below_assigned_topic_target===498'],
  ['member_years_below_assigned_topic_target === 499', 'member_years_below_assigned_topic_target === 498'],
  ["itanoYears.find((row) => row.year === 2010)?.counted_topic_count === 8", "itanoYears.find((row) => row.year === 2010)?.counted_topic_count === 9"],
  ["mayuyu?.counted_topic_count === 7", "mayuyu?.counted_topic_count === 8"],
  ["yukirin?.counted_topic_count === 15", "yukirin?.counted_topic_count === 16"],
  ["maedaYear.counted_topic_count === 16", "maedaYear.counted_topic_count === 17"],
  ["takahashiYear?.counted_topic_count === 10", "takahashiYear?.counted_topic_count === 11"],
  ["oshima?.counted_topic_count === 12", "oshima?.counted_topic_count === 13"],
  ["year.counted_topic_count === 12", "year.counted_topic_count === 13"],
  ["coverage.member_years.find((row) => row.name_ja === '大島優子' && row.year === 2010)?.counted_topic_count === 12", "coverage.member_years.find((row) => row.name_ja === '大島優子' && row.year === 2010)?.counted_topic_count === 13"],
  ["kojima2010?.counted_topic_count === 9", "kojima2010?.counted_topic_count === 10"],
  ["year?.counted_topic_count === 12 && year.required_topic_count === 8", "year?.counted_topic_count === 13 && year.required_topic_count === 8"],
  ["coverage.member_years.find((row) => row.name_ja === '大島優子' && row.year === 2010)?.counted_topic_count === 12", "coverage.member_years.find((row) => row.name_ja === '大島優子' && row.year === 2010)?.counted_topic_count === 13"],
  ["yuki?.counted_topic_count === 15", "yuki?.counted_topic_count === 16"],
  ["aki?.counted_topic_count === 10", "aki?.counted_topic_count === 11"],
  ["y2010('板野友美')?.counted_topic_count === 8", "y2010('板野友美')?.counted_topic_count === 9"],
  ["y2010('小嶋陽菜')?.counted_topic_count === 9", "y2010('小嶋陽菜')?.counted_topic_count === 10"],
  ["y2010('柏木由紀')?.counted_topic_count === 15", "y2010('柏木由紀')?.counted_topic_count === 16"],
  ["y2010('大島優子')?.counted_topic_count === 12", "y2010('大島優子')?.counted_topic_count === 13"],
  ["y2010('高橋みなみ')?.counted_topic_count === 10", "y2010('高橋みなみ')?.counted_topic_count === 11"],
  ["maeda2010?.counted_topic_count === 16", "maeda2010?.counted_topic_count === 17"],
  ["maeda?.counted_topic_count===16", "maeda?.counted_topic_count===17"],
];

for (const [before, after] of replacements) {
  if (!source.includes(before)) continue;
  source = source.replaceAll(before, after);
}

const h322 = `
check('H322 validates Sakura no Shiori Tokyo handshake access, reporting, member topics and unknown day-two outcome', () => {
 const route=sources.find(x=>x.id==='AKB15-S1378'), official=sources.find(x=>x.id==='AKB15-S1379'), mynavi=sources.find(x=>x.id==='AKB15-S1380'), thetv=sources.find(x=>x.id==='AKB15-S1381');
 const c1=claims.find(x=>x.id==='AKB15-C1384'), c2=claims.find(x=>x.id==='AKB15-C1385'), c3=claims.find(x=>x.id==='AKB15-C1386'), c4=claims.find(x=>x.id==='AKB15-C1387');
 const event=groupEvents.find(x=>x.id==='akb-2010-sakura-no-shiori-yomiuriland-two-day-handshake'), topic='akb_2010_sakura_no_shiori_yomiuriland_shared_handshake_event';
 const names=['板野友美','大島優子','柏木由紀','北原里英','小嶋陽菜','篠田麻里子','高城亜樹','高橋みなみ','前田敦子','宮崎美穂','宮澤佐江','渡辺麻友'];
 const graduating=['前田敦子','高橋みなみ','高城亜樹','北原里英','柏木由紀','板野友美'];
 const candidates=memberEvents.filter(x=>x.topic_group===topic), row=historyMatrix.rows.find(x=>x.id==='H322');
 const report=readFileSync(resolve(root,'docs/research/akb-2010-sakura-no-shiori-yomiuriland-handshake-h322.md'),'utf8');
 requireValue(route?.published_at==='2010-02-05'&&route.source_level.includes('index_excerpt')&&route.retrieval_status.includes('404')&&route.observed_via.includes('randomly specifies one of the two days')&&official?.published_at==='2010-03-26'&&official.source_level==='A_official_group_site_event_announcement_directly_opened'&&official.observed_via.includes('9:00')&&official.observed_via.includes('11:30'),'H322 must distinguish the index-only national itinerary from the directly opened Tokyo schedule and its exact announced access terms');
 requireValue(mynavi?.published_at==='2010-04-02T11:00:00+09:00'&&thetv?.published_at==='2010-04-05T21:00:00+09:00'&&mynavi.observed_via.includes('about 8,000 spectators')&&thetv.observed_via.includes('more than 10,000 fans')&&thetv.observed_via.includes('not a formal unique-attendee count'),'H322 must keep both contemporaneous reports and their unlike, unreconciled crowd metrics attributed');
 requireValue(c1?.known_since==='2010-02-05'&&c1.claim.includes('東京券隨機標明')&&c1.verification_status.includes('index')&&c2?.known_since==='2010-03-26'&&c2.claim.includes('200円')&&c2.claim.includes('14時過後')&&c2.scope.includes('not confirmed completed'),'H322 claims must preserve the ticket route, posted schedule and the distinction between plan and completion');
 requireValue(c3?.event_date==='2010-04-01'&&c3.known_since==='2010-04-02'&&names.every(name=>c3.claim.includes(name))&&graduating.every(name=>c3.scope.includes(name))&&c4?.claim.includes('約8,000人')&&c4.claim.includes('1万人以上')&&c4.scope.includes('不可轉成唯一到場人數'),'H322 completion claim names only the reported roster, keeps the six graduation acknowledgements inside the shared event, and does not turn press figures into a headcount');
 requireValue(event?.event_date==='2010-04-01/2010-04-02'&&event.known_since==='2010-02-05'&&event.member_names_ja.join('|')===names.join('|')&&event.status_timeline.some(x=>x.date==='2010-04-01')&&event.actual_attendance.includes('No source here confirms April 2 completion')&&event.playability.startsWith('research_only'),'H322 must link the scheduled two-day event to the report-confirmed first day while keeping the second day and player access unconfirmed');
 requireValue(candidates.length===12&&candidates.map(x=>x.member_name_ja).sort().join('|')===names.slice().sort().join('|')&&new Set(candidates.map(x=>x.member_id)).size===12&&candidates.every(x=>x.event_date==='2010-04-01'&&x.announcement_date==='2010-03-26'&&x.member_year_counted===true&&x.source_ids.includes('AKB15-S1379')&&x.source_ids.includes('AKB15-S1380')&&x.topic_group===topic),'H322 must create one shared 2010 topic per unique named participant without splitting same-event details');
 requireValue(graduating.every(name=>candidates.find(x=>x.member_name_ja===name)?.scope_note.includes('not a second separate member-topic'))&&coverage.counts.source_member_event_candidate_rows===4004&&coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&coverage.counts.member_years_meeting_assigned_topic_target===491&&coverage.counts.member_years_below_assigned_topic_target===498,'H322 adds no new people-years and keeps the 5/8 targets non-mandatory while updating only source-backed topic counts');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.claim_ids.join('|')==='AKB15-C1384|AKB15-C1385|AKB15-C1386|AKB15-C1387'&&row.evidence.some(x=>x.includes('AKB15-S1379'))&&row.acceptance_contract.includes('4/2只能保留scheduled-only')&&report.includes('隨機日期券')&&report.includes('不拆成額外成員topic')&&report.includes('research-only'),'H322 matrix and report must retain provenance, optional life paths, non-duplication and unimplemented status');
 requireValue(historyMatrix.counts.rows===310&&historyMatrix.counts.checks===309&&historyMatrix.counts.gap===293&&sources.length===1380&&claims.length===1387&&groupEvents.length===1074&&memberEvents.length===4004&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H322 aggregate counts must synchronize without changing identities, date facts or the unknown member-year denominator');
});
`;
const resultStart = source.lastIndexOf('const result = {');
if (resultStart < 0) throw new Error('Could not find validator insertion point for H322.');
source = `${source.slice(0, resultStart)}${h322}\n${source.slice(resultStart)}`;

const forbidden = [
  'historyMatrix.counts.rows===309', 'historyMatrix.counts.rows === 309',
  'historyMatrix.counts.checks===308', 'historyMatrix.counts.checks === 308',
  'historyMatrix.counts.gap===292', 'historyMatrix.counts.gap === 292',
  'sources.length===1376', 'sources.length === 1376', 'claims.length===1383', 'claims.length === 1383',
  'groupEvents.length===1073', 'groupEvents.length === 1073', 'memberEvents.length===3992', 'memberEvents.length === 3992',
  'source_member_event_candidate_rows===3992', 'source_member_event_candidate_rows === 3992',
];
const remaining = forbidden.filter((text) => source.includes(text));
if (remaining.length) throw new Error(`Stale H321 aggregate assertions remain: ${remaining.join(', ')}`);
if (!source.includes("maeda?.counted_topic_count===17") || !source.includes("coverage.counts.member_years_meeting_assigned_topic_target===491")) {
  throw new Error('H322 member-year topic counts or target summaries did not synchronize as expected.');
}
writeFileSync(validatorPath, source, 'utf8');
console.log('Synchronized H321 corpus assertions to H322 totals and added the H322 research-data assertions.');
