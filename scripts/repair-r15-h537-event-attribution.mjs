import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const path='data/research/2026-10-25-akb-milestones/events.json';
const rows=JSON.parse(readFileSync(resolve(process.cwd(),path),'utf8'));
const row=rows.find(x=>x.id==='akb-2007-osaka-finale-one-attendee-rail-journey');
if(!row||row.member_ids.length||row.member_names_ja.length)throw new Error('Unexpected H537 event shape.');
row.actual_attendance='One person’s self-reported journey is placed around the March 31/April 1 Osaka tour shows. This record does not establish any other person’s attendance or travel.';
writeFileSync(resolve(process.cwd(),path),`${JSON.stringify(rows,null,2)}\n`,'utf8');
console.log('H537 single-attendee scope recorded.');
