import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const p=(...parts)=>path.join(root,...parts);
const stamp='2026-11-22';
const sourcesPath=p('data/research/2026-10-25-akb-milestones/sources.json');
const eventsPath=p('data/research/2026-10-25-akb-milestones/events.json');
const sources=JSON.parse(fs.readFileSync(sourcesPath,'utf8'));
const events=JSON.parse(fs.readFileSync(eventsPath,'utf8'));
for(const id of ['AKB15-S321','AKB15-S322']){
  const source=sources.find(row=>row.id===id);
  if(!source)throw new Error(`Expected existing source missing: ${id}`);
  source.retrieved_at=stamp;source.last_rechecked_at=stamp;
  source.last_recheck_note=id==='AKB15-S321'
    ?'Directly reopened the Sony Music discography page. It lists the January 31, 2007 release date, single classification, initial limited edition, 1,500 yen plus tax, two-disc package, and track listing; this is a surviving product catalogue, not proof of any player purchase or local stock.'
    :'Directly reopened the ORICON article dated February 1, 2007 at 19:00 JST. It reports the January 31 release-day Shibuya street performance, three large screens showing the PV, a 14-member selected performance without a full name list, a brief scene of commotion, and a public comment attributed to 前田敦子.';
  source.retrieval_status=`Directly reopened 2026-11-22; ${source.last_recheck_note}`;
}
const event=events.find(row=>row.id==='akb-2007-seifuku-release-shibuya-street-performance');
if(!event)throw new Error('Expected existing release-day event row missing; do not add a duplicate.');
event.playability='runtime_code_wired_unverified; the day-granular player reads the February 1 19:00 JST ORICON report from February 2, after the January 31 performance. Reading or checking the Sony catalogue does not establish the player was in Shibuya, heard the song, bought a CD, or received event access.';
event.narrative_design_candidate??=event.narrative??{};
event.narrative_design_candidate.implementation_status='runtime_code_wired_unverified';
event.narrative_design_candidate.runtime_slice='H688';
event.narrative_design_candidate.player_knowledge_window='The release is dated January 31 by Sony; the ORICON story is dated February 1 at 19:00 JST, so a daily simulation exposes the report on February 2.';
event.narrative_design_candidate.consequence_boundaries=[
  'The ORICON report names 前田敦子 but does not enumerate all fourteen selected performers or estimate the audience; do not create the full roster.',
  'A player report-reading choice is not a Shibuya sighting, nationwide broadcast, ticket, or attendance record.',
  'The Sony catalogue historical list price is not the simulation purchase price, current market price, or proof of stock.',
  'A later reader may remain uninterested, postpone, read, check catalogue information, or make the generic optional game CD purchase.'
];
fs.writeFileSync(sourcesPath,`${JSON.stringify(sources,null,2)}\n`,'utf8');
fs.writeFileSync(eventsPath,`${JSON.stringify(events,null,2)}\n`,'utf8');
console.log(JSON.stringify({sources_rechecked:2,central_rows_added:{sources:0,claims:0,events:0,member_events:0,member_years:0},event_status:event.narrative_design_candidate.implementation_status},null,2));
