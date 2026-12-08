import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const p=(...parts)=>path.join(root,...parts);
const file=p('data/research/2026-10-25-akb-milestones');
const stamp='2026-11-22';
function read(name){return JSON.parse(fs.readFileSync(path.join(file,name),'utf8'));}
function write(name,value){fs.writeFileSync(path.join(file,name),`${JSON.stringify(value,null,2)}\n`,'utf8');}
function unique(rows,id,label){const matches=rows.filter(row=>row.id===id);if(matches.length!==1)throw new Error(`${label} ${id}: expected exactly one row, found ${matches.length}`);return matches[0];}
function appendOnce(value,sentence){const current=String(value??'');return current.includes(sentence)?current:`${current} ${sentence}`.trim();}

const sources=read('sources.json');
const claims=read('claims.json');
const events=read('events.json');
const sourceS01=unique(sources,'AKB15-S01','source');
const sourceS26=unique(sources,'AKB15-S26','source');
const sourceS2125=unique(sources,'AKB15-S2125','source');
const sourceS2126=unique(sources,'AKB15-S2126','source');
const oldFinale=unique(events,'akb-2007-spring-tour-osaka-finale-chocolove-reveal','event');
const releaseEvent=unique(events,'akb-chocolove-debut-song-online-stream-2007-06-06','event');
const claim=unique(claims,'AKB15-C2239','claim');
if(!claim.source_ids.includes('AKB15-S2125')||!claim.source_ids.includes('AKB15-S2126'))throw new Error('H686 must preserve the two existing primary/contemporaneous claim sources.');

sourceS01.retrieved_at=stamp;
sourceS01.observed_via=appendOnce(sourceS01.observed_via,'Directly reopened on 2026-11-22; current official chronology separately lists the March 31 Osaka concert and Chocolove お披露目, plus the April 1 tour finale. This is a retrospective index and its original publication/update time is unknown.');
sourceS01.retrieval_status=appendOnce(sourceS01.retrieval_status,'Directly reopened 2026-11-22. Retrospective date entries can clarify the current official chronology but are not treated as information a 2007 player necessarily knew then.');
for(const [source,detail] of [[sourceS2125,'The contemporaneous official post was reopened on 2026-11-22; it identifies the trio, anime tie-in, planned June 6 release and the two planned Osaka show dates.'] ,[sourceS2126,'The contemporaneous April 1 report was reopened on 2026-11-22; its post-finale unit description and timing remain one attendee account.']]){
  source.retrieved_at=stamp;
  source.observed_via=appendOnce(source.observed_via,detail);
  source.retrieval_status=appendOnce(source.retrieval_status,'Directly reopened on 2026-11-22; original source date and scope are preserved.');
}
sourceS26.last_rechecked_at=stamp;
sourceS26.retrieval_status=appendOnce(sourceS26.retrieval_status,'Direct re-open attempted on 2026-11-22 through the web source tool, which returned an internal URL-access error. The historic direct-open record is retained; retrieved_at is not advanced.');

oldFinale.title='春のちょっとだけ全国ツアー 大阪ファイナル：Chocolove from AKB48の紹介と演出（一位觀演者記述）';
oldFinale.kind='tour_finale_with_attendee_reported_subunit_introduction_and_performance';
oldFinale.source_ids=[...new Set([...oldFinale.source_ids,'AKB15-S01'])];
oldFinale.verification_status='The current official retrospective Chronicle separately lists the March 31 Osaka concert with Chocolove お披露目 and the April 1 concert as the tour finale; the retrospective publication/update time is unknown. The 2007-04-01 same-day attendee report describes a post-finale unit introduction and song performance on April 1. Preserve the dates and source layers; do not call April 1 the first reveal or infer the March 31 as-run sequence from the April 1 account.';
oldFinale.scope_note='One April 1 Osaka tour-finale event with a one-attendee report of the post-finale Chocolove introduction/performance. The current official Chronicle separately records a March 31 Osaka concert and Chocolove お披露目, but is retrospective with unknown original publication time. Do not merge these dates, infer first appearance on April 1, or turn the report into a complete cast or audience record.';
oldFinale.playability='runtime_code_wired_unverified; H686 separates the March 24 official plan, the one-observer April 1 report and the June 6 release/stream report. The report-reading choice is not attendance, ticket access, a full concert record or universal fan response.';
releaseEvent.playability='runtime_code_wired_unverified; H686 offers a report-reading/stream-check or fictional listening attempt only. The 2007 RBB report does not prove a specific player region, device, network access or successful playback; ordinary CD purchase remains optional and grants no event access.';

write('sources.json',sources);
write('claims.json',claims);
write('events.json',events);
console.log(JSON.stringify({
  sources_directly_reopened:3,
  source_reopen_failure:1,
  retrieved_at_updated:['AKB15-S01','AKB15-S2125','AKB15-S2126'],
  retrieved_at_retained:['AKB15-S26'],
  claims_added:0,
  events_added:0,
  existing_events_updated:[oldFinale.id,releaseEvent.id],
  central_counts:{sources:sources.length,claims:claims.length,events:events.length},
  chronology_note:'March 31 official retrospective entry and April 1 attendee report remain separate dates.',
},null,2));
