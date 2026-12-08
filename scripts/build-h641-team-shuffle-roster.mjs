import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const manifestPath = resolve(root, 'data/research/2026-10-25-akb-milestones/akb-2012-team-shuffle-roster-h620.json');
const momentPath = resolve(root, 'src/world/akb-moments-v12.ts');
const outputPath = resolve(root, 'src/world/akb-members-v17.ts');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const momentSource = readFileSync(momentPath, 'utf8');
const participants = manifest.participant_crosswalk.participants;
const candidates = manifest.participant_crosswalk.unresolved_identity_candidates;
const momentStart = momentSource.indexOf("{id:'akb-2012-team-shuffle-announcement'");
const momentEnd = momentSource.indexOf('\n', momentStart);
const moment = momentSource.slice(momentStart, momentEnd);
const memberIdsMatch = moment.match(/memberIds:\[([^\]]*)\]/);
const momentIds = memberIdsMatch ? [...memberIdsMatch[1].matchAll(/'([^']+)'/g)].map((match) => match[1]) : [];
const participantIds = participants.map((row) => row.member_id);
const candidateIds = candidates.map((row) => row.candidate_id);

if (participants.length !== 65 || candidates.length !== 3 || manifest.participant_crosswalk.source_named_roster_rows !== 68) {
  throw new Error('H620 roster denominator changed; review the source crosswalk before generating H641.');
}
if (new Set(momentIds).size !== momentIds.length || participantIds.some((id) => !momentIds.includes(id)) || momentIds.some((id) => !participantIds.includes(id) && !candidateIds.includes(id))) {
  throw new Error('The existing H620 moment ids no longer match its source crosswalk.');
}
if (momentIds.length !== 65 && (momentIds.length !== 68 || candidateIds.some((id) => !momentIds.includes(id)))) {
  throw new Error('H620 must keep exactly the 65 resolved event links; the 68-name selection roster belongs only in eventScopes.');
}
if (momentIds.length === 68) {
  const updatedMoment = moment.replace(memberIdsMatch[0], `memberIds:[${participantIds.map((id) => `'${id}'`).join(',')}]`);
  writeFileSync(momentPath, momentSource.slice(0, momentStart) + updatedMoment + momentSource.slice(momentEnd), 'utf8');
}

const rows = [
  ...participants.map((row) => ({ id: row.member_id, nameJa: row.name_ja, identityStatus: 'resolved' })),
  ...candidates.map((row) => ({ id: row.candidate_id, nameJa: row.name_ja, identityStatus: 'candidate' })),
].sort((a, b) => a.nameJa.localeCompare(b.nameJa, 'ja'));

const h620Rows = rows.map((row) => `  {id:${JSON.stringify(row.id)},nameJa:${JSON.stringify(row.nameJa)},identityEvidenceFrom:'2012-08-24',sourceIds:['AKB15-S665'],verification:'official_public_publication',eventScopes:[{momentId:'akb-2012-team-shuffle-announcement',groupLabel:'組閣公表人事',evidenceFrom:'2012-08-24',sourceIds:['AKB15-S665'],selectableThrough:'2012-11-27',identityStatus:'${row.identityStatus}'}]},`).join('\n');

const output = `// 事件限定公開名單交叉表：H620（2012-08-24東京ドーム組閣）與H624（2012-10-21ウェイティング公演初日）。不等同於任何年度完整在籍名冊。\nimport {AKB_MEMBERS as SOURCE_MEMBERS} from './akb-members-v16';\n\nexport type EventScope={momentId:string;groupLabel:string;evidenceFrom:string;sourceIds:string[];selectableThrough:string;identityStatus:'resolved'|'candidate'};\nexport type AkbMemberRecord=Omit<import('./akb-members-v16').AkbMemberRecord,'eventScope'>&{eventScopes?:EventScope[]};\nexport type EventRosterConfig={groupLabels:string[];groupSize:number;selectableThrough:string;listTitle:string;noticeText:string};\n\nexport const EVENT_ROSTER_CONFIGS:Readonly<Record<string,EventRosterConfig>>={\n  'akb-2012-team-shuffle-announcement':{groupLabels:['組閣公表人事'],groupSize:68,selectableThrough:'2012-11-27',listTitle:'東京ドーム組閣公表人事名單',noticeText:'同期完整報道列出的新體制人事，包含隊伍安排、兼任、移籍與升格等公開變動；它不是新Team A／K／B單一隊伍的全員名冊，也不表示每人都在現場演出或推定在籍日期。'},\n};\n\nconst BASE_MEMBERS:readonly AkbMemberRecord[]=SOURCE_MEMBERS.map((member)=>{\n  const {eventScope,...base}=member;\n  return {...base,eventScopes:eventScope?[{...eventScope,evidenceFrom:member.identityEvidenceFrom,sourceIds:[...member.sourceIds]}]:[]};\n});\nconst H620_ROSTER:readonly AkbMemberRecord[]=[\n${h620Rows}\n];\nconst byId=new Map(BASE_MEMBERS.map(member=>[member.id,{...member,sourceIds:[...member.sourceIds],eventScopes:[...(member.eventScopes??[])]}]));\nfor(const row of H620_ROSTER){\n  const existing=byId.get(row.id);\n  if(!existing){byId.set(row.id,row);continue;}\n  const eventScopes=[...(existing.eventScopes??[])];\n  for(const scope of row.eventScopes??[])if(!eventScopes.some(item=>item.momentId===scope.momentId))eventScopes.push(scope);\n  byId.set(row.id,{...existing,sourceIds:[...new Set([...existing.sourceIds,...row.sourceIds])],eventScopes});\n}\nexport const AKB_MEMBERS:readonly AkbMemberRecord[]=[...byId.values()];\nexport const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);\nexport const eventScopeFor=(member:AkbMemberRecord,momentId:string)=>member.eventScopes?.find(scope=>scope.momentId===momentId);\nexport const eventRosterFor=(momentId:string)=>AKB_MEMBERS.filter(member=>!!eventScopeFor(member,momentId)).sort((a,b)=>{\n  const config=EVENT_ROSTER_CONFIGS[momentId];\n  const left=eventScopeFor(a,momentId)!;const right=eventScopeFor(b,momentId)!;\n  return (config?.groupLabels.indexOf(left.groupLabel)??0)-(config?.groupLabels.indexOf(right.groupLabel)??0)||a.nameJa.localeCompare(b.nameJa,'ja');\n});\nexport const eventRosterConfigFor=(momentId:string)=>EVENT_ROSTER_CONFIGS[momentId];\n`;

writeFileSync(outputPath, output, 'utf8');
process.stdout.write(`Generated ${outputPath} with ${rows.length} H620 names (${participants.length} resolved, ${candidates.length} identity candidates).\n`);
