import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const file = path.resolve(root, 'scripts/validate-r15-research.mjs');
let text = readFileSync(file, 'utf8');
text = text.replace(/\r\n/g, '\n');
const replacements = [
  [/sources\.length\s*===\s*1388/g, 'sources.length===1391'],
  [/claims\.length\s*===\s*1395/g, 'claims.length===1399'],
  [/groupEvents\.length\s*===\s*1076/g, 'groupEvents.length===1077'],
  [/memberEvents\.length\s*===\s*4008/g, 'memberEvents.length===4010'],
  [/(?:historyMatrix|matrix)\.counts\.rows\s*===\s*312/g, (m) => m.replace(/312$/, '313')],
  [/(?:historyMatrix|matrix)\.counts\.checks\s*===\s*311/g, (m) => m.replace(/311$/, '312')],
  [/(?:historyMatrix|matrix)\.counts\.gap\s*===\s*295/g, (m) => m.replace(/295$/, '296')],
  [/coverage\.counts\.source_member_event_candidate_rows\s*===\s*4008/g, 'coverage.counts.source_member_event_candidate_rows===4010'],
  [/coverage\.counts\.member_years_meeting_assigned_topic_target\s*===\s*491/g, 'coverage.counts.member_years_meeting_assigned_topic_target===492'],
  [/coverage\.counts\.member_years_below_assigned_topic_target\s*===\s*499/g, 'coverage.counts.member_years_below_assigned_topic_target===498'],
];
for (const [pattern, replacement] of replacements) {
  const matches = text.match(pattern) ?? [];
  if (!matches.length) throw new Error(`Expected aggregate assertion not found: ${pattern}`);
  text = text.replace(pattern, replacement);
  console.log(`Updated ${matches.length} validator aggregate assertions: ${pattern}`);
}
text = text.replaceAll('972 known date-supported member-years', '990 known date-supported member-years');
text = text.replaceAll("c3.scope.includes('team-transfer effective dates')", "c3.scope.includes('轉Team生效日')");

const marker = "});\n\nconst result = {\n  scope: 'R15 research-data integrity and frozen-version checks; not simulation tests or browser playthrough',";
if (!text.includes(marker)) throw new Error('Could not locate H324 final block insertion point.');
const h325 = `});

check('H325 validates the 2010 election guidebook and profile erratum', () => {
 const official=sources.find(x=>x.id==='AKB15-S1390'), erratum=sources.find(x=>x.id==='AKB15-S1391'), publisher=sources.find(x=>x.id==='AKB15-S1392');
 const c1=claims.find(x=>x.id==='AKB15-C1396'), c2=claims.find(x=>x.id==='AKB15-C1397'), c3=claims.find(x=>x.id==='AKB15-C1398'), c4=claims.find(x=>x.id==='AKB15-C1399');
 const event=groupEvents.find(x=>x.id==='akb-2010-election-official-guidebook-reader-predictions-and-erratum'), row=historyMatrix.rows.find(x=>x.id==='H325');
 const report=readFileSync(resolve(root,'docs/research/akb-2010-election-official-guidebook-reader-predictions-and-erratum-h325.md'),'utf8');
 const topic='akb_2010_election_guidebook_profiles_prediction_and_erratum';
 const topics=memberEvents.filter(x=>x.topic_group===topic);
 const expected=['佐藤亜美菜','河西智美'];
 requireValue(official?.url==='https://www.akb48.co.jp/news/detailpage/5621'&&official.published_at==='2010-05-11'&&official.observed_via.includes('108')&&official.observed_via.includes('new fans')&&erratum?.published_at==='2010-05-15'&&erratum.observed_via.includes('second and later printings'),'H325 must preserve direct official announcement and dated erratum details');
 requireValue(publisher?.source_level==='A_official_publisher_search_index_excerpt_direct_page_403'&&publisher.retrieval_status.includes('HTTP 403')&&publisher.observed_via.includes('2010-05-10')&&publisher.observed_via.includes('¥1,047')&&c4?.verification_status.includes('Unresolved'),'H325 publisher metadata must remain index-only and unresolved');
 requireValue(c1?.claim.includes('2010-05-12')&&c1.claim.includes('1,000円')&&c2?.claim.includes('108名')&&c2.claim.includes('TOP10')&&c3?.claim.includes('佐藤亜美菜')&&c3.claim.includes('河西智美')&&c3.scope.includes('team-transfer effective dates'),'H325 claims must separate the planned date, book contents and editorial correction');
 requireValue(event?.event_date==='2010-05-10/2010-05-15'&&event.known_since==='2010-05-11'&&event.member_ids.length===0&&event.member_names_ja.length===0&&event.playability.startsWith('research_only')&&event.scope_note.includes('submission channel'),'H325 must remain group-level; unknown contest terms cannot become playable rules');
 requireValue(topics.length===2&&topics.map(x=>x.member_name_ja).sort().join('|')===expected.sort().join('|')&&topics.every(x=>x.member_year_counted===true&&x.topic_group===topic&&x.related_event_id===event.id&&x.source_ids.includes('AKB15-S1391')),'H325 must create exactly two shared, source-backed member topics without inventing member responses');
 const sato=coverage.member_years.find(x=>x.member_id==='akb-person:4be98a066377'&&x.year===2010), kasai=coverage.member_years.find(x=>x.member_id==='akb-person:893bd299b707'&&x.year===2010);
 requireValue(sato?.counted_topic_count===5&&sato.counted_topic_ids.filter(x=>x===topic).length===1&&sato.assigned_target_status==='meets_assigned_topic_target'&&kasai?.counted_topic_count===6&&kasai.counted_topic_ids.filter(x=>x===topic).length===1,'H325 must count one topic in each existing 2010 person-year and update the 1–7期 reference count');
 requireValue(coverage.counts.known_verified_member_year_records===990&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2587&&memberEvents.length===4010,'H325 must add no identity, member-year or date fact and retain unknown denominators');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.claim_ids.join('|')==='AKB15-C1396|AKB15-C1397|AKB15-C1398|AKB15-C1399'&&row.acceptance_contract.includes('HTTP 403')&&row.acceptance_contract.includes('research-only')&&report.includes('未實作、未實玩'),'H325 acceptance must retain the unresolved source limit and research-only status');
 requireValue(historyMatrix.counts.rows===313&&historyMatrix.counts.checks===312&&historyMatrix.counts.gap===296&&sources.length===1391&&claims.length===1399&&groupEvents.length===1077&&memberEvents.length===4010,'H325 aggregate counts must reconcile while preserving 990 person-years and no new date facts');
});

const result = {
  scope: 'R15 research-data integrity and frozen-version checks; not simulation tests or browser playthrough',`;
text = text.replace(marker, h325);
writeFileSync(file, text, 'utf8');
