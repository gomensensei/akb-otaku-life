import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = 'data/research/2026-10-25-member-chronology/';
const B = 'data/research/2026-10-25-akb-milestones/';
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, value) => {
  const target = path.join(root, p);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(value, null, 2) + '\n', 'utf8');
};
const writeText = (p, value) => fs.writeFileSync(path.join(root, p), value, 'utf8');
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
const add = (map, key, value) => {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(value);
};
const replaceBlock = (source, id, body) => {
  const start = '<!-- ' + id + '-BEGIN -->', end = '<!-- ' + id + '-END -->';
  const block = start + '\n' + body.trim() + '\n' + end + '\n\n';
  const i = source.indexOf(start), j = source.indexOf(end);
  return i >= 0 && j >= i
    ? source.slice(0, i) + block + source.slice(j + end.length).replace(/^\r?\n+/, '')
    : block + source;
};
const backupRoot = 'output/h774/prewrite-2026-11-26';
const sourcePath = B + 'sources.json', claimPath = B + 'claims.json';
const eventPath = B + 'events.json', memberEventPath = B + 'member-events.json';
const backupFiles = [sourcePath, claimPath, eventPath, memberEventPath,
  'scripts/validate-r15-research.mjs', 'config/qa/history-interaction-matrix.json',
  'config/qa/content-budget-matrix.json', 'output/r15-summary.json', 'README.md',
  'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
if (fs.existsSync(path.join(root, backupRoot))) throw new Error('H774 prewrite folder already exists; inspect it before proceeding.');
const manifest = [];
for (const rel of backupFiles) {
  const bytes = fs.readFileSync(path.join(root, rel));
  const target = path.join(root, backupRoot, rel.replaceAll('/', '__'));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, bytes);
  manifest.push({ path: rel, sha256: sha256(bytes), size: bytes.length });
}
write(backupRoot + '/manifest.json', manifest);

const sourceId = 'AKB15-S2332', claimId = 'AKB15-C2329';
const eventId = 'akb-2009-tears-surprise-selection-announced-2009-04-26';
const topic = 'akb_2009_12th_single_selection_reveal';
const originalTimestamp = '2009-04-26T21:37:32+09:00';
const sources = read(sourcePath), claims = read(claimPath), events = read(eventPath), memberEvents = read(memberEventPath);
const coverage = read(C + 'member-year-coverage.json');
const targets = read(C + 'member-year-owner-target-materialization-h753.json');
const baseline = read(C + 'member-year-priority-census-h773.json');
if (sources.some((x) => x.id === sourceId) || claims.some((x) => x.id === claimId) || events.some((x) => x.id === eventId)) throw new Error('H774 source, claim or event already exists.');
const maxSuffix = (rows, prefix) => Math.max(...rows.map((x) => Number(x.id.match(new RegExp(prefix + '(\\d+)$'))?.[1] || 0)));
if (maxSuffix(sources, 'S') + 1 !== 2332 || maxSuffix(claims, 'C') + 1 !== 2329) throw new Error('H774 next source/claim ID drift.');
if (baseline.known_lower_bound.known_rows !== 1332 || baseline.known_lower_bound.minimum.slots !== 1392 ||
    baseline.known_lower_bound.preferred.slots !== 2764 || baseline.full_member_year_denominator !== null) throw new Error('H774 H773 baseline or denominator boundary changed.');

const roster = [
  ['板野','板野友美','AKB48'],['優子','大島優子','AKB48'],['小野','小野恵令奈','AKB48'],
  ['河西','河西智美','AKB48'],['柏木','柏木由紀','AKB48'],['北原','北原里英','AKB48'],
  ['小嶋','小嶋陽菜','AKB48'],['小森','小森美果','AKB48'],['指原','指原莉乃','AKB48'],
  ['篠田','篠田麻里子','AKB48'],['高橋','高橋みなみ','AKB48'],['仁藤','仁藤萌乃','AKB48'],
  ['藤江','藤江れいな','AKB48'],['敦子','前田敦子','AKB48'],['松井J','松井珠理奈','SKE48'],
  ['松井R','松井玲奈','SKE48'],['峯岸','峯岸みなみ','AKB48'],['宮崎','宮崎美穂','AKB48'],
  ['宮澤','宮澤佐江','AKB48'],['渡辺','渡辺麻友','AKB48'],
];
const slugs = {
  '板野友美':'itano-tomomi','大島優子':'oshima-yuko','小野恵令奈':'ono-erena','河西智美':'kasai-tomomi',
  '柏木由紀':'kashiwagi-yuki','北原里英':'kitahara-rie','小嶋陽菜':'kojima-haruna','小森美果':'komori-mika',
  '指原莉乃':'sashihara-rino','篠田麻里子':'shinoda-mariko','高橋みなみ':'takahashi-minami','仁藤萌乃':'nito-moeno',
  '藤江れいな':'fujie-reina','前田敦子':'maeda-atsuko','峯岸みなみ':'minegishi-minami','宮崎美穂':'miyazaki-miho',
  '宮澤佐江':'miyazawa-sae','渡辺麻友':'watanabe-mayu',
};
const findPerson = (name) => {
  const found = coverage.members.filter((x) => x.name_ja === name);
  if (found.length > 1) throw new Error('Non-unique member identity: ' + name);
  return found[0] || null;
};
const identities = roster.map(([short,name,group]) => {
  const person = findPerson(name);
  if (!person && name !== '松井玲奈') throw new Error('Missing expected identity: ' + name);
  if (name === '松井玲奈') return { short, name, group, member_id:null, canonical:false, owner:false, status:'unmapped_identity_no_id_assigned' };
  const canonical = !person.id.startsWith('akb-candidate:');
  return { short, name, group, member_id:person.id, canonical, owner:group === 'AKB48' && canonical,
    status:group !== 'AKB48' ? 'SKE48_member_not_counted_as_AKB48_member_year' : canonical ? 'canonical_AKB48_2009_member_year' : 'candidate_alias_no_canonical_owner_link' };
});
const akb = identities.filter((x) => x.group === 'AKB48');
const selected = akb.filter((x) => x.owner);
if (identities.length !== 20 || akb.length !== 18 || selected.length !== 17 ||
    identities.filter((x) => x.group === 'SKE48').length !== 2 ||
    identities.find((x) => x.name === '松井玲奈').member_id !== null ||
    identities.find((x) => x.name === '渡辺麻友').canonical !== false) throw new Error('H774 roster crosswalk totals drifted.');
if (memberEvents.some((x) => x.topic_group === topic)) throw new Error('H774 selection topic already has member-event rows.');

const source = {
  id:sourceId, title:'同期ファンブログ移行記事：2009年4月26日「涙サプライズ！」選拔発表の20名転記',
  url:'https://note.com/akb48_party/n/n0eaa890dd993', published_at:'2025-09-15T20:59:00+09:00',
  original_publication_at:originalTimestamp,
  publication_date_status:'The Note page displays the original Blog timestamp 2009-04-26 21:37:32 and a separate 2025-09-15 migration date. The original timestamp is not independent proof the migrated page was available in 2009.',
  retrieved_at:'2026-11-26', source_level:'B_contemporaneous_fan_report_republished_and_directly_opened',
  observed_via:'Directly opened Note migration of a fan blog entry. It transcribes twenty abbreviated names and the author describes noticing 小森美果 on the screen. The original Blog timestamp is 2009-04-26 21:37:32, while the accessible Note copy was published in 2025. Existing RecoChoku S1243 independently confirms 18 AKB48 + 2 SKE48 and the team counts but not identities. This is not an official named roster; writer and commenters’ reactions are not fan consensus.',
  content_sensitivity:'public group work and member career metadata; no inference about private personalities',
  rights_status:'metadata and limited factual paraphrase only; no post text, comments, images or video mirrored',
  claims:[claimId], retrieval_status:'direct_page_opened_full_text_visible; migration and original timestamp distinguished',
};
const claim = {
  id:claimId,
  claim:'AKB48「涙サプライズ！」的選拔公布發生於2009-04-26。一篇現可直接閱讀的粉絲網誌遷移頁保留原文時間戳2009-04-26 21:37:32，轉錄20個選拔姓名（18名AKB48成員及2名SKE48成員；部分名字只寫姓氏或縮寫），並由作者敘述在螢幕名單見到研究生小森美果。RecoChoku同期官方配信公告交叉支持20人及Team構成但不列姓名；ORICON於6月29日列出12名已完成發售活動的選拔成員，僅作子集核對。此Note頁於2025年遷移發布，原Blog於2009年的可訪問狀態未核。此列表是一位粉絲的同期轉錄，不是官方完整名冊；作者與留言者觀感不概括為飯圈共識。',
  source_ids:[sourceId,'AKB15-S1243','AKB15-S1248','AKB15-S01'],
  event_date:'2009-04-26', known_since:originalTimestamp,
  date_precision:'The migrated page displays an original Blog timestamp of 2009-04-26 21:37:32 and a separate 2025 migration publication date. Exact announcement time during the event and availability of the old Blog to other fans are unknown.',
  verification_status:'one directly opened contemporaneous fan transcription; group counts corroborated by official RecoChoku notice; a later ORICON report validates twelve event participants but not the full roster; no official complete named roster found in this batch',
  claim_type:'2009_TEARS_SURPRISE_SELECTION_REVEAL_CONTEMPORANEOUS_FAN_TRANSCRIPTION',
  module:'SINGLE_RELEASE_MEMBER_SELECTION_AND_FAN_MEDIA',
  sensitivity:'public group-work and member career metadata; subjective reactions remain attributed',
  rights_status:'metadata and limited factual paraphrase only',
  scope:'The 20 names are one fan author’s contemporaneous transcription, not an official roster list. RecoChoku supports 18 AKB48 + 2 SKE48 but not names. Only 17 canonical AKB48 identities receive owner links; 渡辺麻友 stays a candidate alias, 松井珠理奈 is SKE48, and 松井玲奈 remains unmapped. The available Note page was migrated in 2025; original 2009 public access is not established. Do not infer attendance, universal reactions, private dialogue, purchase or voting.',
};
sources.push(source); claims.push(claim);

const event = {
  id:eventId, generation:null,
  group_relation:'The 12th single selection list was publicly disclosed in connection with the 2009-04-26 concert. The named list in this batch is one contemporary fan transcription; the existing RecoChoku release notice confirms the twenty-person composition but does not provide names.',
  member_ids:akb.map((x)=>x.member_id), member_names_ja:akb.map((x)=>x.name),
  event_date:'2009-04-26', known_since:originalTimestamp,
  kind:'twelfth_single_selection_announcement_transcribed_by_contemporary_fan',
  source_ids:[sourceId,'AKB15-S1243','AKB15-S1248','AKB15-S01'], claim_ids:[claimId],
  verification_status:'One directly opened fan transcription preserves twenty abbreviated names. Official RecoChoku corroborates group counts but not the named list. The Note copy was migrated in 2025; old Blog availability is unknown.',
  actual_attendance:'Selected-member identity does not prove every selection member attended the announcement concert or performed together. No player attendance is known.',
  playability:'research_only; player encounter, access, exposure, location and response have not been implemented.',
  scope_note:'The author attributes surprise at 小森美果’s name to their own reaction; it is not a survey. Do not turn comments or disparaging speculation about a real member into game text. One shared selection topic, not twenty personal stories.',
  related_event_ids:['akb-2009-tears-surprise-single-release'],
  named_member_crosswalk:identities.map((x)=>({name_ja:x.name,source_form:x.short,member_id:x.member_id,group_at_event:x.group,member_year_owner_added:x.owner,status:x.status})),
  selection_composition_crosscheck:{source_id:'AKB15-S1243',team_a:9,team_k:4,team_b:4,research_students:1,ske48:2,total:20,names_published_by_official_source:false},
};
if (events.some((x)=>x.id===eventId)) throw new Error('H774 event already exists.');
events.push(event);

const memberEventRows = selected.map((p) => {
  const row = coverage.member_years.find((x)=>x.member_id===p.member_id&&x.year===2009);
  if (!row || memberEvents.some((x)=>x.member_id===p.member_id&&x.topic_group===topic)) throw new Error('Missing or duplicated 2009 member topic: '+p.name);
  const person=findPerson(p.name);
  const cohort=person.cohort_labels?.find((x)=>/^\d+(?:\.\d+)?期$/.test(x))||null;
  const target=targets.rows.find((x)=>x.member_year_id===row.id);
  if (!target) throw new Error('Missing owner target: '+p.name);
  return {
    id:'akb15-member-h774-namida-selection-'+slugs[p.name],
    generation:cohort?Number(cohort.slice(0,-1)):null, cohort,
    member_id:p.member_id, member_name_ja:p.name,
    event_date:'2009-04-26', announcement_date:originalTimestamp, known_since:originalTimestamp,
    kind:'member_named_in_contemporaneous_fan_transcription_of_single_selection_announcement',
    topic_group:topic, related_event_id:eventId, source_ids:[sourceId,'AKB15-S1243','AKB15-S1248'], claim_ids:[claimId],
    verification_status:'One source-bounded shared group topic. The name is transcribed in a contemporaneous fan entry; RecoChoku corroborates group count and Team composition, not the individual identity. Not proof of performance attendance or member-player interaction.',
    content_sensitivity:'public career metadata; no private relationship or general fan reaction inferred',
    member_year_counted:true,
    research_target_tier:'one distinct shared single-selection topic; no separate individual quota or spotlight inferred',
    participation_role:'Named in the 20-person selection list transcribed by the contemporaneous fan-blog author; actual stage attendance is not established.',
    playability:'research_only; a player could learn through the stage announcement, a contemporary report, later archive or not at all; no location, access, exposure or response is assumed.',
    date_precision:'Original Blog timestamp displayed as 2009-04-26 21:37:32; current Note copy migrated in 2025. Exact stage announcement time and 2009 public online availability are unknown.',
    scope_note:'Counts once as a shared group selection topic. The reporter’s reaction and commenters’ opinions stay attributed and are not universalized. No player ticket, purchase, vote, media access or private member response is inferred.',
  };
});
memberEvents.push(...memberEventRows);

const coverageById=new Map(coverage.member_years.map((x)=>[x.member_id+'@'+x.year,x]));
const targetById=new Map(targets.rows.map((x)=>[x.member_year_id,x]));
const owner=new Map();
for(const row of read(C+'member-year-runtime-overlay-reconciliation-h671.json').assignments)add(owner,row.member_id+'@'+row.year,row.moment_id);
for(const h of ['741','743','744','745']){
 const input=read(C+'member-year-candidate-event-reconciliation-h'+h+'.json');
 for(const [i,row] of (input.credits||[]).entries())add(owner,row.member_id+'@'+row.year,row.topic_group||row.member_event_candidate_id||(row.member_event_candidate_ids||[]).join('+')||('H'+h+':'+row.member_id+'@'+row.year+':'+i));
}
for(const h of ['747','748','749','750','751','752','757','758','759','760','761','762']){
 const input=read(C+'member-year-owner-target-reconciliation-h'+h+'.json');
 const rows=h==='747'?input.h747_assignments:h==='748'?input.changed_member_years:(input['h'+h+'_member_year_topic_assignments']||[]);
 for(const [i,row] of rows.entries()){const rec=row.member_id?coverageById.get(row.member_id+'@'+row.year):coverage.member_years.find((x)=>x.year===row.year&&x.name_ja===row.member_name_ja);if(rec)add(owner,rec.member_id+'@'+rec.year,row.topic_group_id||('H'+h+':'+rec.member_id+'@'+rec.year+':'+i));}
}
for(const row of coverage.member_years)for(const topicId of row.counted_topic_ids||[])owner.get(row.member_id+'@'+row.year)?.delete(topicId);
for(const h of ['764','765','766','767','768','769','770','772','773'])for(const link of read(C+'member-year-overlay-rebase-h'+h+'.json').links||[])add(owner,link.member_id+'@'+link.year,link.topic_id);
const calculate=()=>{
 const map=new Map();
 for(const row of coverage.member_years){
  const t=targetById.get(row.id);if(!t)throw new Error('Missing target '+row.id);
  const count=row.counted_topic_count+(owner.get(row.member_id+'@'+row.year)?.size||0),key=row.year+'|'+t.tier;
  if(!map.has(key))map.set(key,{year:row.year,tier:t.tier,known_rows:0,minimum:{meet:0,below:0,slots:0},preferred:{meet:0,below:0,slots:0}});
  const b=map.get(key);b.known_rows++;
  for(const [band,need] of [['minimum',t.current_minimum],['preferred',t.preferred_target]])if(count>=need)b[band].meet++;else{b[band].below++;b[band].slots+=need-count;}
 }
 const years=[...new Set([...map.values()].map((x)=>x.year))].map((year)=>{
  const r=[...map.values()].filter((x)=>x.year===year),sum=(band,field)=>r.reduce((n,x)=>n+x[band][field],0);
  return {year,known_rows:r.reduce((n,x)=>n+x.known_rows,0),minimum:{meet:sum('minimum','meet'),below:sum('minimum','below'),slots:sum('minimum','slots')},preferred:{meet:sum('preferred','meet'),below:sum('preferred','below'),slots:sum('preferred','slots')},by_tier:r.map(({tier,known_rows,minimum,preferred})=>({tier,known_rows,minimum,preferred}))};
 }).sort((a,b)=>b.minimum.slots-a.minimum.slots||b.minimum.below-a.minimum.below);
 return {years,total:{known_rows:coverage.member_years.length,minimum:{meet:years.reduce((n,x)=>n+x.minimum.meet,0),below:years.reduce((n,x)=>n+x.minimum.below,0),slots:years.reduce((n,x)=>n+x.minimum.slots,0)},preferred:{meet:years.reduce((n,x)=>n+x.preferred.meet,0),below:years.reduce((n,x)=>n+x.preferred.below,0),slots:years.reduce((n,x)=>n+x.preferred.slots,0)}}};
};
const before=calculate();
for(const band of ['minimum','preferred'])for(const field of ['meet','below','slots'])if(before.total[band][field]!==baseline.known_lower_bound[band][field])throw new Error('H773 baseline drift '+band+'.'+field);
const yearBefore=baseline.year_buckets_descending_by_minimum_assignment_slots.find((x)=>x.year===2009);
const priorRows=new Map();
for(const p of selected){
 const row=coverageById.get(p.member_id+'@2009'),t=row&&targetById.get(row.id);
 if(!row||!t||(row.counted_topic_ids||[]).includes(topic)||owner.get(p.member_id+'@2009')?.has(topic))throw new Error('Duplicate or mis-tiered member owner '+p.name);
 priorRows.set(p.member_id,{row,target:t,count:row.counted_topic_count+(owner.get(p.member_id+'@2009')?.size||0)});
 add(owner,p.member_id+'@2009',topic);
}
const after=calculate(),yearAfter=after.years.find((x)=>x.year===2009);
const selectedRows=selected.map((p)=>{
 const q=priorRows.get(p.member_id),n=q.count+1;
 return {member_id:p.member_id,member_year_id:q.row.id,name_ja:p.name,tier:q.target.tier,effective_topic_count_before:q.count,effective_topic_count_after:n,minimum_target:q.target.current_minimum,preferred_target:q.target.preferred_target,minimum_gap_before:Math.max(0,q.target.current_minimum-q.count),minimum_gap_after:Math.max(0,q.target.current_minimum-n),preferred_gap_before:Math.max(0,q.target.preferred_target-q.count),preferred_gap_after:Math.max(0,q.target.preferred_target-n)};
});
const links=selectedRows.map((r)=>({batch_id:'H774',year:2009,member_id:r.member_id,member_year_id:r.member_year_id,name_ja:r.name_ja,topic_id:topic,event_id:eventId,event_date:'2009-04-26',known_since:originalTimestamp,source_ids:[sourceId,'AKB15-S1243','AKB15-S1248'],claim_ids:[claimId],evidence_scope:'One contemporaneous fan transcription names this member; official RecoChoku supports only the group composition. The accessible Note copy is a 2025 migration. Shared topic; not proof of attendance or fan consensus.'}));
const tierGaps=(tier)=>after.years.flatMap((y)=>{
 const s=y.by_tier.find((z)=>z.tier===tier);if(!s||!s.minimum.slots)return[];
 const ids=coverage.member_years.filter((r)=>r.year===y.year&&targetById.get(r.id).tier===tier).map((r)=>(r.counted_topic_count+(owner.get(r.member_id+'@'+r.year)?.size||0))<targetById.get(r.id).current_minimum?r.id:null).filter(Boolean);
 return [{year:y.year,tier,known_rows:s.known_rows,minimum:s.minimum,preferred:s.preferred,member_year_ids_below_minimum:ids}];
}).sort((a,b)=>b.minimum.slots-a.minimum.slots||b.preferred.slots-a.preferred.slots);

const rebasePath=C+'member-year-overlay-rebase-h774.json';
const censusPath=C+'member-year-priority-census-h774.json';
const auditPath=C+'member-year-h774-namida-selection-roster-audit.json';
const rebase={
 schema:'akb-member-year-owner-overlay-rebase-v1',id:'member-year-overlay-rebase-h774',created_at:'2026-11-26',
 status:'composed_research_only_pending_r15_validator',runtime_verified:false,baseline_census:C+'member-year-priority-census-h773.json',
 scope:{year:2009,candidate_families_compared:3,candidate_pool_cap:6,open_ended_search:false,full_member_year_denominator:null,overall_completion_percent:null},
 source_ids:[sourceId,'AKB15-S1243','AKB15-S1248','AKB15-S01'],claim_ids:[claimId],
 candidate_comparison:[
  {family:'2009-04-26 contemporary fan transcription of the selection reveal',event_id:eventId,source:sourceId,names:20,AKB48_names:18,canonical_AKB48_owner_links:17,candidate_identity_withheld:1,SKE48_names_excluded:2,minimum_slots_reduced:3,preferred_slots_reduced:3,limitation:'One fan account; current Note copy was migrated in 2025; official source confirms group counts but not names. Fourteen of the seventeen linked members already met the per-member floor.'},
  {family:'RecoChoku official 2009-06-10 feature-phone distribution notice',event_id:'akb-2009-tears-surprise-mobile-content-release',source:'AKB15-S1243',named_members:0,new_owner_links:0,minimum_slots_reduced:0,preferred_slots_reduced:0,reason:'Existing group-level distribution topic; supports composition counts but not identities.'},
  {family:'ORICON 2009-06-29 Yomiuriland release event',event_id:'akb-2009-tears-surprise-yomiuriland-event',named_members:12,already_counted_under_topic:12,new_owner_links:0,minimum_slots_reduced:0,preferred_slots_reduced:0,reason:'Completed event roster already counted separately; do not double count it as the selection announcement.'}
 ],
 selected_topic:{topic_group:topic,reason:'An earlier public selection announcement is a distinct topic from the June 24 release and June 28 handshake; only canonical AKB48 identities are assigned owner links.'},
 selected_member_rows:selectedRows,
 identity_audit:{full_transcribed_list:identities.map((x)=>({name_ja:x.name,source_form:x.short,member_id:x.member_id,group_at_event:x.group,owner_link_added:x.owner,status:x.status})),positional_zip_used:false,official_complete_named_roster_found:false,caveats:['RecoChoku confirms group counts and team composition but not names.','渡辺麻友 remains a candidate alias.','松井珠理奈 is excluded from AKB48 year accounting; 松井玲奈 remains unmapped.','The Note copy was migrated in 2025, so access to the original Blog in 2009 is unknown.','The writer’s reaction and commenters’ views are not universalized; abusive speculation is excluded.']},
 totals:{h773:baseline.known_lower_bound,h774:after.total,delta:{owner_links_added:links.length,unique_owner_topics_added:1,source_records_added:1,claim_records_added:1,group_events_added:1,member_event_rows_added:memberEventRows.length,runtime_moments_added:0,playable_events_added:0,minimum_slots:after.total.minimum.slots-baseline.known_lower_bound.minimum.slots,preferred_slots:after.total.preferred.slots-baseline.known_lower_bound.preferred.slots}},
 year_2009:{baseline:yearBefore,current:yearAfter,delta_minimum_slots:yearAfter.minimum.slots-yearBefore.minimum.slots,delta_preferred_slots:yearAfter.preferred.slots-yearBefore.preferred.slots},links,
 validation:{status:'pending',runtime_verified:false}
};
write(rebasePath,rebase);
write(auditPath,{id:'member-year-h774-namida-selection-roster-audit',source_id:sourceId,claim_id:claimId,event_id:eventId,source_migration:{current_publisher:'note.com',current_publication_at:'2025-09-15T20:59:00+09:00',original_timestamp:originalTimestamp,original_blog_availability_recovered:false},total_names:identities.length,entries:rebase.identity_audit.full_transcribed_list,canonical_AKB48_owner_links:links.length,withheld:rebase.identity_audit.full_transcribed_list.filter((x)=>!x.owner_link_added),official_composition_crosscheck:{source_id:'AKB15-S1243',AKB48:18,SKE48:2,total:20,complete_names:false},later_completed_event_subset:{source_id:'AKB15-S1248',already_counted_topic:'akb_2009_tears_surprise_yomiuriland_twelve_member_shared_event',count:12,does_not_establish_full_selection_roster:true},research_only:true});
const census=JSON.parse(JSON.stringify(baseline));
census.id='member-year-priority-census-h774';census.created_at='2026-11-26';census.status='selected_2009_selection_roster_overlay_research_only';
census.owner_target_sources=[...new Set([...(census.owner_target_sources||[]),rebasePath,auditPath])];
census.known_lower_bound=after.total;census.year_buckets_descending_by_minimum_assignment_slots=after.years;census.highest_priority_years=after.years.slice(0,10).map((x)=>x.year);
census.early_cohort_highest_gap=tierGaps('early_1_to_7_and_1_5');census.historical_kami8_highest_gap=tierGaps('historical_kami8');
census.prior_snapshot={id:'member-year-priority-census-h773',known_lower_bound:baseline.known_lower_bound,year_2009:yearBefore};
const nextYear=after.years[0];
census.next_research_entry={priority_year:nextYear.year,minimum_slots:nextYear.minimum.slots,reason:nextYear.year===2009?'2009 remains the highest minimum gap after the named selection-reveal crosswalk. Compare at most three mandatory event families; do not repeat the 10年桜, counted RIVER, or June Yomiuriland topic.':'2009 no longer ranks highest. Move to the newly ranked year and compare a finite candidate set of mandatory group work.'};
census.validation={status:'pending',runtime_verified:false};write(censusPath,census);

const matrix=read('config/qa/history-interaction-matrix.json');
const matrixRow={id:'H774',subject:'2009 涙サプライズ！ selection announcement fan transcript and canonical owner crosswalk',year_range:'2009',
 source_ids:rebase.source_ids,claim_ids:rebase.claim_ids,claim_source:claimPath,
 research_status:'A contemporaneous fan transcription lists 20 abbreviated names; official RecoChoku supports only 18 AKB48 + 2 SKE48 composition. Crosswalk adds 17 canonical AKB48 year links; 渡辺麻友 remains a candidate identity, 松井珠理奈 is not an AKB48 member-year, and 松井玲奈 remains unmapped. The accessible Note copy is a 2025 migration; original 2009 availability is unknown.',
 runtime_status:'reference_study_only',runtime_verified:false,partial_mechanism_verified:false,tested_engine:'not run; frozen growth-0.90.0 / moments v79 / members v43 / schema1',
 acceptance_contract:'Reproduce H773 census; inspect the 2009-stamped fan list and separate its 2025 migration date; crosscheck official group counts and the later 12-name ORICON subset; add one group event and exactly 17 canonical AKB48 owner links; withhold candidate/SKE/unmapped identities; compare three candidate families; prevent duplication of the June release and Yomiuriland event; preserve unknown denominator and runtime.',
 evidence:[rebasePath,censusPath,auditPath,'docs/qa/h774-report.md','docs/research/akb-2009-namida-surprise-selection-roster-h774.md',backupRoot+'/manifest.json'],
 known_member_year_rows_reconciled:after.total.known_rows,shared_event_families:1,owner_assignments_added:links.length,runtime_moments_added:0,new_playable_events:0,runtime_verified_contracts:0,full_member_year_denominator:null,overall_completion_percent:null,validation_result:'pending'};
matrix.rows=[matrixRow,...matrix.rows.filter((x)=>x.id!=='H774')];
matrix.counts={...matrix.counts,rows:matrix.rows.length,checks:matrix.rows.filter((x)=>x.id!=='H19').length,gap:matrix.rows.filter((x)=>x.runtime_status==='gap').length,partial_mechanism:matrix.rows.filter((x)=>x.runtime_status==='partial_mechanism').length,reference_study_only:matrix.rows.filter((x)=>['not_applicable_reference_study','reference_study_only'].includes(x.runtime_status)).length,fully_verified_contracts:matrix.rows.filter((x)=>x.runtime_status==='full'&&x.runtime_verified===true).length,runtime_verified_contracts:matrix.rows.filter((x)=>x.runtime_verified===true).length};
write('config/qa/history-interaction-matrix.json',matrix);
const budget=read('config/qa/content-budget-matrix.json');
budget.latest_2009_tears_surprise_selection_roster_h774={status:'research_only_pending_validation',rebase:rebasePath,census:censusPath,roster_audit:auditPath,report:'docs/qa/h774-report.md',year_2009_minimum_slots:yearAfter.minimum.slots,year_2009_preferred_slots:yearAfter.preferred.slots,candidate_families_compared:3,candidate_pool_cap:6,names_transcribed:identities.length,canonical_owner_links_added:links.length,owner_links_withheld:identities.length-links.length,full_member_year_denominator:null,overall_completion_percent:null,runtime_verified:false,validation_result:'pending'};
write('config/qa/content-budget-matrix.json',budget);
const summary=read('output/r15-summary.json');
summary.sources=sources.length;summary.claims=claims.length;summary.group_event_research_rows=events.length;summary.member_event_candidates=memberEvents.length;
summary.latest_research_batch='H774';summary.latest_research_batch_note='H774 adds one 2009 selection-announcement topic from a contemporaneous fan transcription migrated to Note in 2025. RecoChoku confirms group composition, not names. Seventeen canonical AKB48 owner links added; candidate/SKE/unmapped identities withheld. Research-only; runtime and save/replay unchanged; validator pending.';
summary.h774={sources_added:1,claims_added:1,group_events_added:1,member_event_rows_added:memberEventRows.length,canonical_owner_links_added:links.length,candidate_families_compared:3,candidate_pool_cap:6,year_2009_minimum_slots:yearAfter.minimum.slots,year_2009_preferred_slots:yearAfter.preferred.slots,full_member_year_denominator:null,overall_completion_percent:null,runtime_moments_added:0,playable_events_added:0,runtime_verified:false,validation:'pending'};
write('output/r15-summary.json',summary);
write(sourcePath,sources);write(claimPath,claims);write(eventPath,events);write(memberEventPath,memberEvents);

const report=[
'# H774｜2009「涙サプライズ！」選拔發表名單與人年去重',
'',
'## 基線 → 本輪新增 → 驗證狀態',
'',
'H773基線為'+baseline.known_lower_bound.known_rows+'個已知人年列；minimum欠'+baseline.known_lower_bound.minimum.slots+'、preferred欠'+baseline.known_lower_bound.preferred.slots+'。完整成員人年分母unknown，整體完成百分比null。',
'',
'直接開啟的Note遷移頁保留一篇原始時間戳為2009-04-26 21:37:32的同期粉絲網誌，逐名轉錄20人名單；Note現存頁於2025-09-15發布。RecoChoku同期官方公告核實20人構成為AKB48 Team A 9、Team K 4、Team B 4、研究生1及SKE48 2，但不列姓名。ORICON後來的讀賣樂園活動報道核對其中12人，不足以獨立核實完整名單。因此此名單仍標為一位粉絲的同期轉錄，不冒充官方完整名冊；舊Blog於2009年的公開可訪問性unknown。',
'',
'將20個縮寫姓名對照本地逐年名冊：18名AKB48中17人有canonical identity與2009年人年列，可新增共享題材連結；渡辺麻友保留candidate alias。松井珠理奈記為SKE48成員而不計AKB48 2009人年，松井玲奈維持unmapped。新增1來源、1主張、1個選拔公布事件、17條member-event及17條owner link。',
'',
'## 有界候選比較',
'',
'| 候選 | 證據與去重 | 新增canonical人年連結 |',
'|---|---|---:|',
'| 4月26日選拔名單同期粉絲轉錄 | 20名；官方公告只交叉支持團隊人數，非官方完整姓名名單 | 17 |',
'| RecoChoku手機配信公告 | 團體構成與feature-phone配信日期；既有來源及配信事件，不列人名 | 0 |',
'| 6月28日よみうりランド發售活動 | ORICON具名12人都已在既有完成活動topic計入 | 0 |',
'',
'只比較以上三個來源家族；不把一位作者對小森美果的意外感擴寫成全體飯反應，也不搬用留言中的貶抑內容。',
'',
'## 人年差額',
'',
'17條owner link當中，14位成員在新增前已達每年最低及偏好門檻；小森美果、仁藤萌乃、藤江れいな三人的差額各減一格。2009 minimum '+yearBefore.minimum.slots+' → '+yearAfter.minimum.slots+'，preferred '+yearBefore.preferred.slots+' → '+yearAfter.preferred.slots+'；全庫minimum '+baseline.known_lower_bound.minimum.slots+' → '+after.total.minimum.slots+'，preferred '+baseline.known_lower_bound.preferred.slots+' → '+after.total.preferred.slots+'。兩項缺口各減3格。完整分母仍unknown，沒有整體百分比。',
'',
'## 可改寫遭遇（研究稿，非runtime）',
'',
'2009年春季，玩家可能在現場看見下一張單曲名單，也可能幾天後才由同好或報道得知。同期作者注意到研究生小森美果列入名單，自己感到意外；這只能寫成「一位寫作者的反應」。玩家可以把小森或仁藤萌乃的新名字記下、查當時公演、先聽歌曲、只看團體消息、略過，或多年後再從回顧認識；不以消費、現場出席或成員私下回應作成功條件。遷移版未證明2009年網上接觸路徑，因此當前僅研究入帳，不開runtime觸發。',
'',
'## 驗收界線',
'',
'- [同期粉絲網誌遷移頁](https://note.com/akb48_party/n/n0eaa890dd993)：原始時間戳、作者自己的轉錄與觀感；現頁2025年遷移。',
'- [RecoChoku官方同期公告](https://recochoku.jp/corporate/wp-content/uploads/n_20090610_03.pdf)：20人及Team構成；不提供姓名。',
'- [ORICON同期活動報道](https://www.oricon.co.jp/news/67280/full/)：6月28日發售活動中12名選拔成員，非完整名單。',
'- [AKB48官方編年史](https://www.akb48.co.jp/about/chronicle/)：2009年活動及作品時間線。',
'- 機器驗證待跑。此批research-only，未動runtime／save／replay／schema／engine／RNG／正式成員名冊，未驗UI或遊戲實玩。',
'',
'產物：','- '+rebasePath,'- '+censusPath,'- '+auditPath,'- docs/research/akb-2009-namida-surprise-selection-roster-h774.md','- '+backupRoot+'/manifest.json'
].join('\n');
fs.mkdirSync(path.join(root,'docs/qa'),{recursive:true});
writeText('docs/qa/h774-report.md',report);
const research=[
'# H774研究筆記｜「涙サプライズ！」選拔名單與春季入口','',
'- [同期Blog原文遷移頁](https://note.com/akb48_party/n/n0eaa890dd993)：Note頁於2025-09-15遷移發布，但保留2009-04-26 21:37:32原始Blog時間戳。頁面直接列20個縮寫姓名，並描述作者本人見到小森美果出現在螢幕名單時的反應。僅作一位作者的同期轉錄，不當成官方公告全文或普遍粉絲情緒。',
'- [RecoChoku官方公告](https://recochoku.jp/corporate/wp-content/uploads/n_20090610_03.pdf)：2009-06-10公告列AKB48 Team A 9、Team K 4、Team B 4、研究生1、SKE48 2共20人；沒有姓名。此公告也描述feature-phone服務分批配信，但那是既有配信題材，不能當名單證據。',
'- [ORICON 6/28讀賣樂園發售活動](https://www.oricon.co.jp/news/67280/full/)：同期報道具名12位到場選拔成員，只能交叉核對該活動子集；12行已在既存yomiuriland topic計入，H774不再重複。',
'- 對照逐年名冊後新增17個canonical AKB48 2009人年共享topic link。渡辺麻友仍是候補ID；松井珠理奈是SKE48而不計AKB48年列，松井玲奈沒有唯一本地ID。',
'- 寫作可取「同一張選拔名單令熟悉名字與研究生新名字同時出現」作場景：玩家可能在場、讀到速報、由朋友提起、先不關心，或成年後補看。來源遷移版不證明2009原Blog可訪問，故目前不接runtime，不寫成所有粉絲都驚訝。',
'- 不搬用留言者的侮辱性傳言或推測；不把消費或成員對玩家的私人好感當作後果。'
].join('\n');
writeText('docs/research/akb-2009-namida-surprise-selection-roster-h774.md',research);
const status=[
'# H774｜2009「涙サプライズ！」同期名單與canonical人年索引','',
'- **基線 → 本輪新增：**H773已知人年1,332列；minimum欠1,392、preferred欠2,764 → 新增1來源／1主張／1公布事件，17個canonical AKB48人年共享topic link；候補、SKE成員、unmapped identity不加AKB owner。',
'- **候選封頂：**只比較同期20名轉錄、官方配信公告與ORICON已完成發售活動名單。RecoChoku不具名；よみうりランド12位已入帳，新增0。',
'- **實際驗證：**R15指定研究驗證器待跑；Note頁保留2009原始時間戳但現有副本於2025遷移，2009原Blog可訪問性未知。runtime／實玩未驗；完整人年分母仍null。',
'- **下一入口：**2009 minimum欠'+yearAfter.minimum.slots+'、preferred欠'+yearAfter.preferred.slots+'；沿唯一尚未封帳的必納團體作品／年度核心題材，最多三個來源family；優先多人且姓名可追溯的內容，不重複發售或活動topic。',
'- [H774 QA](docs/qa/h774-report.md) · [研究筆記](docs/research/akb-2009-namida-surprise-selection-roster-h774.md) · [roster audit]('+auditPath+') · [overlay]('+rebasePath+') · [census]('+censusPath+')',
'','---'
].join('\n');
for(const file of ['README.md','RESEARCH_REPORT.md','PROGRESS.md'])writeText(file,replaceBlock(fs.readFileSync(path.join(root,file),'utf8'),'H774-STATUS',status));
const taskBlock=[
'# 最新任務 H774｜2009「涙サプライズ！」選拔名單crosswalk','',
'- [x] 直讀同期Blog遷移頁，分清原始2009時間戳與Note 2025遷移發布日期。',
'- [x] 用RecoChoku官方數量／隊伍構成和ORICON已完成活動12人子集交叉核對；不把二手名單說成官方名冊。',
'- [x] 逐名對照20人表：18名AKB48中17 canonical owner links；Mayu候補不計、兩名SKE不併AKB年列、Rena不猜ID。',
'- [x] 比較三個候選family並重算H773 census；新增research事件、17 member-event、roster audit、驗收矩陣及交接。',
'- [ ] 執行唯一允許的R15研究驗證器，與H773封存逐檢查比較；留存目前及差異結果。',
'- [ ] 驗證完成後按新排名繼續有限2009必納題材盤點；不修改runtime或存檔線。',
'','---'
].join('\n');
writeText('TASKS.md',replaceBlock(fs.readFileSync(path.join(root,'TASKS.md'),'utf8'),'H774-TASKS',taskBlock));
const sourceNote='# H774 source note｜2009 涙サプライズ！ selection transcript\n\nAKB15-S2332 is a directly opened Note migration published 2025-09-15 that preserves an original fan-blog timestamp of 2009-04-26 21:37:32. It transcribes twenty abbreviated selection names. The original Blog availability in 2009 is not established. Existing AKB15-S1243 official RecoChoku announcement supports 20-person group composition (18 AKB48, 2 SKE48) but not identities; existing AKB15-S1248 ORICON report names a 12-person completed Yomiuriland subset already counted under its separate topic. H774 adds only 17 canonical AKB48 member-year links and remains research-only.';
writeText('SOURCE_INVENTORY.md',replaceBlock(fs.readFileSync(path.join(root,'SOURCE_INVENTORY.md'),'utf8'),'H774-SOURCE',sourceNote));
const handoff=[
'# 最新交接 H774｜2009「涙サプライズ！」選拔公布名單研究crosswalk','',
'- Baseline H773: 1,332 known member-year rows; minimum 1,392 slots, preferred 2,764; denominator and overall completion null. 2009 minimum 122, preferred 124.',
'- Added AKB15-S2332 / C2329 and the 2009-04-26 selection-announcement event from one fan transcription now available as a 2025 Note migration. RecoChoku S1243 supports 20-person team composition but not names; ORICON S1248 lists 12 completed Yomiuriland participants already counted under that separate topic.',
'- The 20-name transcription maps to 18 AKB48 + 2 SKE48. Add 17 canonical AKB48 member-year links; 渡辺麻友 stays a candidate ID, 松井珠理奈 is excluded from AKB48 year accounting, and 松井玲奈 remains unmapped. One shared group topic, not 17 personal stories or universal audience reaction.',
'- H774 overlay: '+after.total.known_rows+' known rows; minimum '+after.total.minimum.slots+' slots, preferred '+after.total.preferred.slots+'; 2009 minimum '+yearAfter.minimum.slots+' / preferred '+yearAfter.preferred.slots+'. Seventeen canonical owner links reduce the aggregate gap by three slots in each band; fourteen linked members were already at target. Full denominator remains unknown. Runtime/save/replay/schema/engine/RNG/member roster unchanged.',
'- Research validator pending. Run only node scripts/validate-r15-research.mjs; no build/browser/gameplay/unit/save-load/replay tests. Research-only, not gameplay acceptance.',
'- Artifacts: '+rebasePath+'; '+censusPath+'; '+auditPath+'; docs/qa/h774-report.md; docs/research/akb-2009-namida-surprise-selection-roster-h774.md; '+backupRoot+'/manifest.json.',
'- Next: validate against H773, then continue finite 2009 mandatory-work crosswalk with at most three candidate families; do not reopen H773 or duplicate the Yomiuriland topic.'
].join('\n');
for(const [file,marker] of [['CODEX_HANDOFF.md','H774-CODEX'],['DEBUG_HANDOFF.md','H774-DEBUG']])writeText(file,replaceBlock(fs.readFileSync(path.join(root,file),'utf8'),marker,handoff));

console.log(JSON.stringify({id:'H774',baseline:baseline.known_lower_bound,total:after.total,year_2009_before:yearBefore,year_2009_after:yearAfter,owner_links_added:links.length,names_transcribed:identities.length,canonical_AKB48_names:akb.length,withheld:identities.length-links.length,sources:sources.length,claims:claims.length,group_events:events.length,member_event_rows:memberEvents.length,backup_manifest:backupRoot+'/manifest.json'},null,2));
