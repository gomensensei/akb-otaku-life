import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const path='data/research/2026-10-25-akb-milestones/claims.json';
const rows=JSON.parse(readFileSync(resolve(process.cwd(),path),'utf8'));
const row=rows.find(x=>x.id==='AKB15-C2240');
if(!row||!row.content_review_status.includes('do not infer typical fares'))throw new Error('Unexpected H537 privacy review row.');
if(!row.content_review_status.includes('Do not store the source author handle.'))row.content_review_status+=' Do not store the source author handle.';
writeFileSync(resolve(process.cwd(),path),`${JSON.stringify(rows,null,2)}\n`,'utf8');
console.log('H537 claim privacy instruction recorded.');
