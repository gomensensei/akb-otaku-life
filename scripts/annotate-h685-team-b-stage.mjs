import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const milestones=path.join(root,'data/research/2026-10-25-akb-milestones');
const today='2026-11-22';
function readRows(name){
  const file=path.join(milestones,name);
  const rows=JSON.parse(fs.readFileSync(file,'utf8'));
  if(!Array.isArray(rows))throw new Error(`${name} must be a JSON array`);
  return {file,rows};
}

const {file:sourceFile,rows:sources}=readRows('sources.json');
for(const id of ['AKB15-S325','AKB15-S326','AKB15-S327']){
  const matches=sources.filter(row=>row.id===id);
  if(matches.length!==1)throw new Error(`${id}: expected one source row, found ${matches.length}`);
  const row=matches[0];
  const note=id==='AKB15-S327'
    ?`H685 directly reopened on ${today}: the page is dated 2007-04-08 17:23 JST, its title calls the occasion ゲネプロ, and one observer records a 12:50 draw start, 13:02 opening and 16 named stage performers. This is one contemporaneous account, not general access rules or a complete audience survey.`
    :`H685 attempted a direct re-open on ${today} but could not retrieve this page in the current browser pass (${id==='AKB15-S326'?'official archive URL returned 404':'official blog URL returned an internal fetch error'}). Historic source observations are retained; retrieval date is not advanced and this attempt is not counted as a page opened.`;
  if(id==='AKB15-S327'){
    row.retrieved_at=today;
    row.last_rechecked_at=today;
  }else{
    row.last_rechecked_at=today;
  }
  row.observed_via??='';
  if(!row.observed_via.includes(note))row.observed_via=`${row.observed_via} ${note}`.trim();
}
fs.writeFileSync(sourceFile,`${JSON.stringify(sources,null,2)}\n`,'utf8');

const {file:eventFile,rows:events}=readRows('events.json');
const matches=events.filter(row=>row.id==='akb-2007-team-b-first-stage-opening-day');
if(matches.length!==1)throw new Error(`Team B event: expected one row, found ${matches.length}`);
const event=matches[0];
const annotation='runtime_code_wired_unverified; H685 updates the existing team-b-first-stage-2007 runtime moment to show the single contemporaneous AKB15-S327 report from the next game-day, and exposes only its 16 reported names as date-bounded event scopes. No player attendance, ticket outcome, full membership roster, joining/departure interval, or full-year member activity is inferred. Official same-day stage-debut wording and the eyewitness title ゲネプロ remain distinct.';
event.playability=annotation;
const note=' H685 adds an event-scoped player option to read one directly reopened contemporaneous report. Official blog and archive observations remain based on historic verified source records because current direct re-open attempts failed; their retrieval dates were not advanced. The 16 names are the eyewitness report’s named stage performers, not a complete Team B membership interval or general audience record.';
event.scope_note??='';
if(!event.scope_note.includes('H685 adds'))event.scope_note+=note;
fs.writeFileSync(eventFile,`${JSON.stringify(events,null,2)}\n`,'utf8');
console.log(JSON.stringify({directly_reopened:['AKB15-S327'],recheck_attempts:['AKB15-S325','AKB15-S326'],retrieval_date_advanced:['AKB15-S327'],event:event.id,playability:'runtime_code_wired_unverified'},null,2));
