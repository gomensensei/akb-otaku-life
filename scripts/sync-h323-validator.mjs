import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const validatorPath = path.resolve(root, 'scripts/validate-r15-research.mjs');
let source = readFileSync(validatorPath, 'utf8');
if (source.includes("check('H323 validates Yokohama Arena fan access, public remarks, and one-date Matsui Jurina presence'")) {
  throw new Error('H323 validator section already exists; inspect before retrying.');
}

const replacements = [
  ['historyMatrix.counts.rows===310', 'historyMatrix.counts.rows===311'],
  ['historyMatrix.counts.rows === 310', 'historyMatrix.counts.rows === 311'],
  ['historyMatrix.counts.checks===309', 'historyMatrix.counts.checks===310'],
  ['historyMatrix.counts.checks === 309', 'historyMatrix.counts.checks === 310'],
  ['historyMatrix.counts.gap===293', 'historyMatrix.counts.gap===294'],
  ['historyMatrix.counts.gap === 293', 'historyMatrix.counts.gap === 294'],
  ['sources.length===1380', 'sources.length===1385'],
  ['sources.length === 1380', 'sources.length === 1385'],
  ['claims.length===1387', 'claims.length===1392'],
  ['claims.length === 1387', 'claims.length === 1392'],
  ['groupEvents.length===1074', 'groupEvents.length===1075'],
  ['groupEvents.length === 1074', 'groupEvents.length === 1075'],
  ['memberEvents.length===4004', 'memberEvents.length===4008'],
  ['memberEvents.length === 4004', 'memberEvents.length === 4008'],
  ['source_member_event_candidate_rows===4004', 'source_member_event_candidate_rows===4008'],
  ['source_member_event_candidate_rows === 4004', 'source_member_event_candidate_rows === 4008'],
  ['coverage.counts.known_verified_member_year_records===989', 'coverage.counts.known_verified_member_year_records===990'],
  ['coverage.counts.known_verified_member_year_records === 989', 'coverage.counts.known_verified_member_year_records === 990'],
  ['known_verified_member_year_records===989', 'known_verified_member_year_records===990'],
  ['known_verified_member_year_records === 989', 'known_verified_member_year_records === 990'],
  ['member_years_below_assigned_topic_target===498', 'member_years_below_assigned_topic_target===499'],
  ['member_years_below_assigned_topic_target === 498', 'member_years_below_assigned_topic_target === 499'],
  ['member_date_evidence_facts===2586', 'member_date_evidence_facts===2587'],
  ['member_date_evidence_facts === 2586', 'member_date_evidence_facts === 2587'],
  ["maedaYear.counted_topic_count === 17 && takahashiYear?.counted_topic_count === 11", "maedaYear.counted_topic_count === 18 && takahashiYear?.counted_topic_count === 12"],
  ["year.counted_topic_count === 13 && year.required_topic_count === 8", "year.counted_topic_count === 14 && year.required_topic_count === 8"],
  ["coverage.member_years.find((row) => row.name_ja === '大島優子' && row.year === 2010)?.counted_topic_count === 13", "coverage.member_years.find((row) => row.name_ja === '大島優子' && row.year === 2010)?.counted_topic_count === 14"],
  ["takahashi?.counted_topic_count === 11 && takahashi.required_topic_count === 8", "takahashi?.counted_topic_count === 12 && takahashi.required_topic_count === 8"],
  ["y2010('大島優子')?.counted_topic_count === 13 && y2010('高橋みなみ')?.counted_topic_count === 11", "y2010('大島優子')?.counted_topic_count === 14 && y2010('高橋みなみ')?.counted_topic_count === 12"],
  ["maeda2010?.counted_topic_count === 17 && maeda2010.counted_topic_ids", "maeda2010?.counted_topic_count === 18 && maeda2010.counted_topic_ids"],
  ["maeda?.counted_topic_count===17&&maeda.counted_topic_ids.includes('akb_2010_maeda_new_year_public_goal')", "maeda?.counted_topic_count===18&&maeda.counted_topic_ids.includes('akb_2010_maeda_new_year_public_goal')"],
];
const replacementCounts = [];
for (const [before, after] of replacements) {
  const count = source.split(before).length - 1;
  if (count) source = source.replaceAll(before, after);
  replacementCounts.push({ before, count });
}

const h323 = `
check('H323 validates Yokohama Arena fan access, public remarks, and one-date Matsui Jurina presence', () => {
 const ticket=sources.find(x=>x.id==='AKB15-S1382'), goods=sources.find(x=>x.id==='AKB15-S1383'), thetv=sources.find(x=>x.id==='AKB15-S1384'), arena=sources.find(x=>x.id==='AKB15-S1385'), oricon=sources.find(x=>x.id==='AKB15-S1386');
 const c1=claims.find(x=>x.id==='AKB15-C1388'), c2=claims.find(x=>x.id==='AKB15-C1389'), c3=claims.find(x=>x.id==='AKB15-C1390'), c4=claims.find(x=>x.id==='AKB15-C1391'), c5=claims.find(x=>x.id==='AKB15-C1392');
 const event=groupEvents.find(x=>x.id==='akb-2010-manseki-matsuri-yokohama-arena-concert'), topic='akb_2010_manseki_matsuri_yokohama_arena_press_and_concert_topic';
 const names=['高橋みなみ','大島優子','前田敦子','松井珠理奈'], candidates=memberEvents.filter(x=>x.topic_group===topic), row=historyMatrix.rows.find(x=>x.id==='H323');
 const jurina=coverageRaw.members.find(x=>x.id==='akb-person:d6bade0931c7'), jurinaYear=coverageRaw.member_years.find(x=>x.id==='akb-person:d6bade0931c7@2010');
 const stagedJurina=read('data/research/2026-10-25-member-chronology/staged-members.json').find(x=>x.id==='akb-person:d6bade0931c7');
 const jurinaCohort=coverageRaw.cohorts.find(x=>x.cohort_label==='SKE48 1期'), jurinaFact=memberRosterRegister.date_evidence.find(x=>x.member_id==='akb-person:d6bade0931c7'&&x.date_value==='2010-03-24'&&x.source_ids.includes('AKB15-S1384'));
 const report=readFileSync(resolve(root,'docs/research/akb-2010-manseki-matsuri-yokohama-arena-h323.md'),'utf8');
 requireValue(ticket?.published_at==='2010-01-28'&&ticket.source_level==='A_official_group_site_ticket_announcement_directly_opened'&&ticket.observed_via.includes('2010-03-24 18:00')&&ticket.observed_via.includes('2010-03-25 13:00')&&ticket.observed_via.includes('¥6,800')&&ticket.observed_via.includes('already-delivered')&&goods?.published_at==='2010-03-23'&&goods.observed_via.includes('without concert tickets')&&goods.observed_via.includes('ticket require'),'H323 must preserve official three-show presale conditions and distinguish ticketless 2F retail from ticket-required lobby sales');
 requireValue(thetv?.published_at==='2010-03-29T17:24:00+09:00'&&thetv.observed_via.includes('more than 30,000')&&thetv.observed_via.includes('press-facing public rehearsal')&&arena?.url==='https://www.yokohama-arena.co.jp/pastevents/2010'&&arena.observed_via.includes('3/24')&&arena.observed_via.includes('3/25'),'H323 must keep the media-reported audience estimate separate from the venue archive date corroboration');
 requireValue(oricon?.published_at==='2010-04-08T21:50:00+09:00'&&oricon.observed_via.includes('without identifying the exact sales window')&&c5?.scope.includes('no ticket probability')&&c5.claim.includes('即日完売'),'H323 must not infer the day or odds from ORICON’s “immediate sellout” wording');
 requireValue(c1?.claim.includes('6,800円')&&c1.claim.includes('會員證')&&c1.scope.includes('Application volume')&&c2?.claim.includes('センテニアルホール')&&c2.claim.includes('不等同獲准入場觀演')&&c3?.claim.includes('3万人以上')&&c3.scope.includes('not an audited unique-attendee count'),'H323 claims must cover ticket eligibility, ticketless retail, completed dates and outlet-attributed crowd limits');
 requireValue(c4?.claim.includes('高橋みなみ')&&c4.claim.includes('大島優子')&&c4.claim.includes('松井珠理奈')&&c4.claim.includes('前田敦子')&&c4.scope.includes('no formal accession date')&&event?.member_ids.length===0&&event.member_names_ja.length===0&&event.event_date==='2010-03-24/2010-03-25'&&event.playability.startsWith('research_only'),'H323 must attribute four public remarks without implying a complete performer roster or playable runtime');
 requireValue(candidates.length===4&&candidates.map(x=>x.member_name_ja).sort().join('|')===names.slice().sort().join('|')&&new Set(candidates.map(x=>x.member_id)).size===4&&candidates.every(x=>x.member_year_counted===true&&x.source_ids.join('|')==='AKB15-S1384'&&x.claim_ids.join('|')==='AKB15-C1391'&&x.topic_group===topic),'H323 creates exactly four distinct, source-backed shared member topics');
 requireValue(jurina?.membership_years_verified.includes(2010)&&stagedJurina?.membership_years_verified.includes(2010)&&jurina?.joined_at===null&&jurina?.last_enrolled_at===null&&jurina.membership_intervals_verified.some(x=>x.activity_presence_at==='2010-03-24'&&x.source_ids.includes('AKB15-S1384')&&x.valid_from===null&&x.valid_to===null)&&jurinaYear?.counted_topic_count===1&&jurinaYear.required_topic_count===2&&jurinaYear.target_is_mandatory===false&&jurinaYear.assigned_target_status==='below_assigned_target_no_forced_search','H323 adds a date-specific Matsui Jurina 2010 year without formal accession, continuous membership or forced follow-up');
 requireValue(jurinaCohort?.member_year_record_ids.includes(jurinaYear.id)&&jurinaCohort.member_event_candidate_ids.includes(candidates.find(x=>x.member_name_ja==='松井珠理奈').id)&&jurinaFact?.interpretation.includes('does not imply a formal join date')&&memberRosterRegister.counts.known_date_presence_member_year_records===990&&memberRosterRegister.counts.member_date_evidence_facts===2587,'H323 roster, canonical person-year and date evidence indexes must remain synchronized');
 requireValue(coverage.counts.source_member_event_candidate_rows===4008&&coverage.counts.known_verified_member_year_records===990&&coverage.counts.verified_member_year_denominator===null&&coverage.counts.member_years_meeting_assigned_topic_target===491&&coverage.counts.member_years_below_assigned_topic_target===499,'H323 must preserve an unknown full denominator and classify only the newly evidenced year as below its non-mandatory two-topic reference');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.claim_ids.join('|')==='AKB15-C1388|AKB15-C1389|AKB15-C1390|AKB15-C1391|AKB15-C1392'&&row.acceptance_contract.includes('無票購物不代表可進1F場內')&&row.acceptance_contract.includes('research-only')&&report.includes('松井珠理奈')&&report.includes('未實作、未實玩'),'H323 matrix and report must preserve evidence boundaries and research-only status');
 requireValue(historyMatrix.counts.rows===311&&historyMatrix.counts.checks===310&&historyMatrix.counts.gap===294&&sources.length===1385&&claims.length===1392&&groupEvents.length===1075&&memberEvents.length===4008&&memberRosterRegister.counts.member_date_evidence_facts===2587,'H323 aggregate counts must reconcile after one source-backed date-presence year and four shared topic rows');
});
`;
const resultStart = source.lastIndexOf('const result = {');
if (resultStart < 0) throw new Error('Could not find validator insertion point for H323.');
source = `${source.slice(0, resultStart)}${h323}\n${source.slice(resultStart)}`;

const forbidden = [
  'historyMatrix.counts.rows===310', 'historyMatrix.counts.rows === 310', 'historyMatrix.counts.checks===309', 'historyMatrix.counts.checks === 309',
  'historyMatrix.counts.gap===293', 'historyMatrix.counts.gap === 293', 'sources.length===1380', 'sources.length === 1380',
  'claims.length===1387', 'claims.length === 1387', 'groupEvents.length===1074', 'groupEvents.length === 1074',
  'memberEvents.length===4004', 'memberEvents.length === 4004', 'source_member_event_candidate_rows===4004', 'source_member_event_candidate_rows === 4004',
  'known_verified_member_year_records===989', 'known_verified_member_year_records === 989', 'member_date_evidence_facts===2586', 'member_date_evidence_facts === 2586',
];
const remaining = forbidden.filter((value) => source.includes(value));
if (remaining.length) throw new Error(`H322 aggregate assertions remain after synchronization: ${remaining.join(' | ')}`);
for (const marker of ["coverage.counts.known_verified_member_year_records===990", "coverage.counts.member_years_below_assigned_topic_target===499", 'H323 validates Yokohama Arena']) {
  if (!source.includes(marker)) throw new Error(`H323 validator synchronization marker missing: ${marker}`);
}
writeFileSync(validatorPath, source, 'utf8');
console.log(JSON.stringify({ synchronized_replacements: replacementCounts.filter((row) => row.count), ignored_missing_patterns: replacementCounts.filter((row) => !row.count).map((row) => row.before) }, null, 2));
