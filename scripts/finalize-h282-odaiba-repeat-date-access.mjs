import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const files = {
  sources: base + '/sources.json', claims: base + '/claims.json', events: base + '/events.json', memberEvents: base + '/member-events.json',
  coverage: chronology + '/member-year-coverage.json', roster: chronology + '/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  report: 'docs/research/akb-2006-odaiba-bouken-oh-team-k-repeat-date-access-h282.md', validator: 'scripts/validate-r15-research.mjs',
};
const ids = {
  sources: ['AKB15-S1305','AKB15-S1306','AKB15-S1307','AKB15-S1308','AKB15-S1309'],
  claims: ['AKB15-C1317','AKB15-C1318','AKB15-C1319'],
  event: 'akb-2006-odaiba-bouken-oh-team-k-july-22',
  topic: '2006_odaiba_bouken_oh_team_k_repeat_date_access',
};
const names = ['大島優子','河西智美','大堀恵','宮澤佐江','秋元才加','野呂佳代','梅田彩佳','増田有華','松原夏海'];
const personIds = new Map([
  ['大島優子','akb-person:1cf17106cc30'],['河西智美','akb-person:893bd299b707'],['大堀恵','akb-person:96578de08477'],
  ['宮澤佐江','akb-person:6e30a19da54e'],['秋元才加','akb-person:b264a34e48ed'],['野呂佳代','akb-person:956c0ecc3696'],
  ['梅田彩佳','akb-person:bb56fd47f677'],['増田有華','akb-candidate:2ki-masuda-yuka'],['松原夏海','akb-person:b112fb4e7fb7'],
]);
const readText = (f) => readFileSync(resolve(root,f),'utf8');
const writeText = (f,v) => writeFileSync(resolve(root,f),v,'utf8');
const readJson = (f) => JSON.parse(readText(f));
const writeJson = (f,v) => writeText(f,JSON.stringify(v,null,2)+'\n');
function uniqueLine(file,prefix,replacement){const lines=readText(file).replace(/\r\n/g,'\n').split('\n');const at=lines.map((x,i)=>x.startsWith(prefix)?i:-1).filter(x=>x>=0);if(at.length!==1)throw new Error(`${file}: expected one ${prefix}, got ${at.length}`);lines[at[0]]=replacement;writeText(file,lines.join('\n'));}
function replaceOnce(file,from,to){const a=readText(file).split(from);if(a.length!==2)throw new Error(`${file}: expected one ${from}, got ${a.length-1}`);writeText(file,a[0]+to+a[1]);}
function insertBefore(file,anchor,marker,content){const s=readText(file).replace(/\r\n/g,'\n');if(s.includes(marker))throw new Error(`${file}: ${marker} already exists`);const i=s.indexOf(anchor);if(i<0||s.indexOf(anchor,i+anchor.length)>=0)throw new Error(`${file}: expected one anchor ${anchor}`);writeText(file,s.slice(0,i)+content+'\n\n'+s.slice(i));}
function add(rows,key,row){if(rows.some(x=>x[key]===row[key]))throw new Error(`Duplicate ${key} ${row[key]}`);rows.push(row);}

const sources=readJson(files.sources), claims=readJson(files.claims), events=readJson(files.events), memberEvents=readJson(files.memberEvents);
const coverage=readJson(files.coverage), roster=readJson(files.roster), matrix=readJson(files.matrix), summary=readJson(files.summary);
const validatorPath=files.validator;
if(sources.length!==1303||claims.length!==1316||events.length!==1045||memberEvents.length!==3889||
  coverage.counts.known_verified_member_year_records!==989||roster.counts.member_date_evidence_facts!==2577||
  matrix.counts.rows!==270||matrix.counts.checks!==269||matrix.counts.gap!==253||
  ids.sources.some(id=>sources.some(x=>x.id===id))||ids.claims.some(id=>claims.some(x=>x.id===id))||
  events.some(x=>x.id===ids.event)||existsSync(resolve(root,files.report))||
  readText(validatorPath).includes("check('H282 separates the July 22 repeat event from individual access reports'")) {
  throw new Error('H282 preflight did not match the intact H281 checkpoint; no changes made.');
}
const people=names.map(name=>{const p=coverage.members.find(x=>x.id===personIds.get(name));if(!p||p.name_ja!==name||!p.cohort_memberships?.some(x=>x.cohort_label==='2期')||!coverage.member_years.some(x=>x.member_id===p.id&&x.year===2006))throw new Error(`Missing canonical 2期/2006 member-year: ${name}`);return p;});
if(new Set(people.map(x=>x.id)).size!==9)throw new Error('Expected nine distinct names.');

const backups=[...Object.values(files).filter(x=>x!==files.report),'PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md','README.md'];
const backupRoot=resolve(root,'output/r15/backups/h282-before-apply');
for(const f of backups){const from=resolve(root,f);if(!existsSync(from))throw new Error(`Missing backup source ${f}`);const to=resolve(backupRoot,f.replaceAll('/','__'));if(!existsSync(to)){mkdirSync(resolve(to,'..'),{recursive:true});copyFileSync(from,to);}}

const newSources=[
  {id:ids.sources[0],title:'AKB48＠メモリスト：チームＫお台場イベント（7/22）',url:'https://akb48.blog.fc2.com/blog-entry-195.html',published_at:'2006-07-22T16:20:00+09:00',publication_date_status:'The search index displays 2006/07/22 16:20; the full page returned cache miss when opened.',retrieved_at:'2026-11-07',source_level:'D_contemporaneous_fan_report_search_excerpt_only',observed_via:'Search-index result exposes an extended excerpt of a same-day attendee post. It reports arrival around 09:40, a numbered pass, the 14:00 event, nine performers and three songs. Direct opening returned cache miss; arrival, queue and seat details remain this author’s account.',content_sensitivity:'Public event and one fan’s attendance report; no group-wide attendance statistic inferred.',rights_status:'bibliographic_metadata_and_limited_factual_paraphrase_only; no full diary or images copied',claims:[ids.claims[0],ids.claims[1]],retrieval_status:'extended same-day search-index excerpt; direct page cache miss; one attendee; no official as-run cast record'},
  {id:ids.sources[1],title:'☆akb48+1☆：2006年7月「0722 お台場冒険王」 archive excerpt',url:'https://blog.livedoor.jp/akb48plus1/archives/2006-07.html',published_at:null,publication_date_status:'The archive search excerpt labels the item 0722; its exact publication timestamp is not available.',retrieved_at:'2026-11-07',source_level:'D_contemporaneous_fan_blog_archive_search_excerpt_only',observed_via:'Search excerpt for the author’s July 2006 archive item “0722 お台場冒険王.” It describes the information-desk/distributor confusion, the author’s route to a numbered pass and the event. Direct archive retrieval timed out. Treat the alleged staff communication problem and all fan counts/access as one author’s account.',content_sensitivity:'Public venue logistics and one attendee’s opinion; no staff intent or general admission rule inferred.',rights_status:'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied',claims:[ids.claims[1]],retrieval_status:'search_result_excerpt_only; archive timed out; one author; no official incident confirmation'},
  {id:ids.sources[2],title:'北小金 葵 Hatena 2006年7月 archive：7月22日お台場Team K觀演記',url:'https://kitakogane-aoi.hatenadiary.org/archive/2006/07',published_at:'2006-07-22',publication_date_status:'The directly opened monthly archive places the event entry under 2006-07-22; no exact posting time is shown.',retrieved_at:'2026-11-07',source_level:'D_contemporaneous_fan_blog_archive_excerpt_directly_opened',observed_via:'Directly opened July archive lines 132–147 show a July 22 entry titled “お台場冒険王” Team K stage, 14:00–14:40. The visible excerpt says the author arrived at about 13:45, had no numbered ticket, joined the back of the queue and entered last. Clicking to the full post returned cache miss.',content_sensitivity:'One fan’s public attendance route and subjective remarks; no event-entry rule inferred.',rights_status:'bibliographic_metadata_and_limited_factual_paraphrase_only; no full post or images copied',claims:ids.claims,retrieval_status:'monthly_archive_directly_opened; individual event article cache miss; one attendee excerpt'},
  {id:ids.sources[3],title:'墨田ペトリ堂：2006-07-22 お台場冒険王 池広場特設ステージ',url:'https://petri.tdiary.net/20060722.html',published_at:'2006-07-22',publication_date_status:'The dated tDiary URL and search excerpt identify the day; direct page retrieval returned cache miss.',retrieved_at:'2026-11-07',source_level:'D_contemporaneous_fan_report_search_excerpt_only',observed_via:'Search excerpt for a date-specific first-person entry. It says the author skipped Akihabara and went to Odaiba, describes the nine “ふしだらな夏” members and a three-song mini-live with telephone-game activity. Direct page opening returned cache miss; this remains an individual account.',content_sensitivity:'Public fan event report; no official access details or fan consensus inferred.',rights_status:'bibliographic_metadata_and_limited_factual_paraphrase_only; no full diary or images copied',claims:[ids.claims[0]],retrieval_status:'date-specific search result excerpt only; direct page cache miss; one attendee; no official lineup record'},
  {id:ids.sources[4],title:'AKB48 Official Blog：明日のお台場！',url:'https://ameblo.jp/akihabara48/entry-10014926645.html',published_at:null,publication_date_status:'The title says “tomorrow” relative to the July 22 event, but the opened page exposes no publication timestamp; exact publication date remains unknown.',retrieved_at:'2026-11-07',source_level:'A_official_primary_advance_notice',observed_via:'Directly opened AKB48 Official Blog page. It names the nine planned Team K performers and gives July 22 numbered-pass distribution at 10:00 near Fuji TV Media Tower entrance Gate 8, 400 passes, reassembly at 13:30 there, a 14:00 live start, possible rain cancellation, and a prohibition on overnight waiting. It does not state whether ticketless walk-ins could enter.',content_sensitivity:'Public official event notice; planned arrangements only, not proof each rule was followed or event completed as scheduled.',rights_status:'bibliographic_metadata_and_limited_factual_paraphrase_only; no images or full text copied',claims:[ids.claims[2]],retrieval_status:'official page directly opened; publication timestamp not displayed; advance notice, not as-run report'},
];
for(const s of newSources)add(sources,'id',s);
const officialScheduleSource=sources.find(x=>x.id==='AKB15-S1303');
officialScheduleSource.claims=[...new Set([...(officialScheduleSource.claims??[]),ids.claims[0]])];
const newClaims=[
 {id:ids.claims[0],claim:'AKB48 Official Blog在前瞻中把2006-07-22列為Team Kお台場冒険王活動日；另有四位互不相同的觀眾在當日留下到場或觀察記錄。メモリスト同日搜尋摘錄與北小金 葵的7月archive均列出九位演出者：秋元才加、宮澤佐江、大島優子、大堀恵、河西智美、梅田彩佳、野呂佳代、増田有華、松原夏海；另外兩篇索引內容亦記錄當日Live。完成演出由同期觀眾資料支持，並非官方演後公告；九人是觀眾所報當日出演者，不是完整正式Team K名冊。三篇粉絲原文不可直讀，另有一則Hatena月archive可讀到條目摘要但個別文章cache miss。',source_ids:['AKB15-S1303',ids.sources[0],ids.sources[1],ids.sources[2],ids.sources[3]],event_date:'2006-07-22',known_since:'2006-07-22',valid_from:null,valid_to:null,date_precision:'Official advance notices specify July 22; contemporaneous fan reports and a dated July archive establish witness records. Exact post timestamp is visible only for the Memolist excerpt.',verification_status:'official planned date plus four independently authored contemporaneous fan accounts; two fan sources name the same nine; no official as-run roster',claim_type:'2006_TEAM_K_ODAIBA_JULY_22_MULTI_WITNESS_EVENT',module:'GROUP_STAGE_HISTORY_AND_MEMBER_PUBLIC_WORK',sensitivity:'normal',content_sensitivity:'Public group event; individual recollections only, no private contact or fan consensus inferred.',rights_status:'limited_factual_paraphrase_only',content_review_status:'The nine names are the shared set of fan-reported participants for this date, not a formal complete Team K membership or official as-run cast sheet. Keep every personal arrival, ticket/queue, timing, duration and line-management detail attributed; do not infer access odds, attendance total or universal outcome.'},
 {id:ids.claims[1],claim:'不同觀眾記錄呈現2006-07-22赴お台場的不同個人路線：メモリスト作者自述約09:40到場、10時取得36號整理券並坐到前排；北小金 葵archive作者稱約13:45到達、沒有整理券而排在隊尾並最後入場；Livedoor archive作者則描述資訊櫃檯曾告知派完、稍後又找到仍在派證的人員，並批評8號閘口指示不清。墨田ペトリ堂作者記述自己沒有先去秋葉原而到お台場，領整理券後去DoCoMo booth。這是四位作者各自的說法；官方前瞻另證實原定10:00於8號閘口附近派發400張整理券，並沒有說明無券人士能否入場。個別票號、隊列及櫃檯資訊落差不能推成普遍規則、成功率或全場統計。',source_ids:[...ids.sources.slice(0,4),ids.sources[4]],event_date:'2006-07-22',known_since:'2006-07-22',valid_from:null,valid_to:null,date_precision:'Three fan records are indexed to July 22; Hatena is a directly opened monthly archive excerpt; the official post does not display its publication timestamp.',verification_status:'four separately authored, uneven-access fan accounts plus a directly opened official advance notice; attributed routes are not policy beyond the stated 400-pass plan',claim_type:'2006_ODAIBA_TEAM_K_FAN_ACCESS_ROUTES_AND_SIGNAGE_TESTIMONY',module:'FAN_TIME_BUDGET_AND_EVENT_ACCESS',sensitivity:'normal',content_sensitivity:'Public venue experience; does not attribute intent or fault to named staff and includes no private applicant data.',rights_status:'limited_factual_paraphrase_only',content_review_status:'Model the records as distinct personal routes. The official notice supports the 400-pass plan, collection gate and times; walk-in eligibility, fees, actual enforcement and access odds remain unknown. Keep H281 photography permits distinct from July 22 numbered event passes.'},
 {id:ids.claims[2],claim:'AKB48 Official Blog的2006年7月22日活動前瞻列出Team K九名預定出演者，並公告10:00在フジテレビメディアタワー入口8ゲート附近派發400張整理券、13:30回到派券處集合、14:00開始Live；另提示雨天有可能中止及嚴禁徹夜等候。這是官方事前安排，不證明現場實際執行情形，也沒有說明無整理券人士能否入場。',source_ids:[ids.sources[4]],event_date:'2006-07-22',known_since:'2006-07-22',valid_from:null,valid_to:null,date_precision:'Event date is explicit; the official post publication timestamp is not exposed on the opened page.',verification_status:'directly opened official advance notice; planned pass arrangements only; exact publication timestamp and as-run implementation unknown',claim_type:'2006_TEAM_K_ODAIBA_OFFICIAL_PASS_AND_WEATHER_NOTICE',module:'GROUP_STAGE_HISTORY_AND_EVENT_ACCESS_RULES',sensitivity:'normal',content_sensitivity:'Public event instructions; no private data or attendee totals.',rights_status:'limited_factual_paraphrase_only',content_review_status:'Use the 400 numbered-pass plan, collection gate, return time, possible rain cancellation and no-overnight rule as the official advance notice. Do not infer ticketless entry, actual enforcement, actual cancellation, fee or probability.'},
];
for(const c of newClaims)add(claims,'id',c);
const performanceId='akb-2006-odaiba-bouken-oh-team-k-july-22';
add(events,'id',{
 id:ids.event,generation:2,member_ids:people.map(x=>x.id),member_names_ja:names,event_date:'2006-07-22',known_since:'2006-07-22',
 kind:'team_k_odaiba_repeat_date_multi_witness_report',source_ids:['AKB15-S1303',...ids.sources],claim_ids:ids.claims,
 verification_status:'AKB Official Blog H281 schedule and a directly opened advance notice titled “明日のお台場！” list the planned July 22 Team K event, nine planned performers and 400 numbered passes. The opened notice does not display its publication timestamp. Four independent fan records report the event; two name the same nine actual performers. No official as-run cast sheet found; the official access instructions do not resolve ticketless walk-ins.',
 actual_attendance:'Multiple separate authors report attending or observing the July 22 event. Their ticket/queue stories are individual; none supplies a population attendance count. The nine names are corroborated attendee-reported performers for this date, not a complete formal Team K roster.',
 playability:'research_only; the official notice announced 400 numbered passes from 10:00 at Gate 8, 13:30 reassembly, 14:00 start, possible rain cancellation and no overnight waiting. Fan reports describe an early numbered pass/front route, a late arrival entering last without a numbered ticket, an information-desk/distributor mismatch, or an Odaiba-only route. A future simulation could let work, school, transit, signage and arrival time change the route, while allowing miss/skip/late discovery. The notice does not say ticketless walk-ins were permitted; no access odds, fees or runtime branch exist.',
 scope_note:'This is the July 22 repeat appearance in the H281 Odaiba series. It supplies a second public-work date for the same nine source-listed members, but its topic is not counted as another distinct annual research target: the repeated group appearance adds coverage and a separate date slice, not a forced quota. Keep the H281 photography permit separate from the official 400 numbered event passes. The late ticketless entry and information-desk mismatch remain individual fan accounts; the advance notice does not explain them.',
 status_timeline:[
  {status:'scheduled',date:'2006-07-22',source_ids:['AKB15-S1303',ids.sources[4]],note:'AKB Official Blog lists the Team K time slot and gives 400 numbered passes, collection and weather instructions; exact post timestamp and implementation are unknown.'},
  {status:'reported_completed',date:'2006-07-22',source_ids:ids.sources.slice(0,4),note:'Four separate contemporary fan accounts report the event; only the Kitakogane monthly archive excerpt was directly opened.'},
 ],related_event_ids:['akb-2006-odaiba-bouken-oh-summer-schedule','akb-2006-odaiba-bouken-oh-team-k-july-16'],
});
const schedule=events.find(x=>x.id==='akb-2006-odaiba-bouken-oh-summer-schedule');
if(!schedule.related_event_ids.includes(performanceId))schedule.related_event_ids.push(performanceId);
const july16=events.find(x=>x.id==='akb-2006-odaiba-bouken-oh-team-k-july-16');
if(!july16.related_event_ids.includes(performanceId))july16.related_event_ids.push(performanceId);

for(const person of people){
 const name=person.name_ja;
 const suffix=person.id.split(':').pop().replace(/[^a-z0-9-]/gi,'');
 const candidateId='akb15-member-h282-odaiba-k-july22-'+suffix;
 add(memberEvents,'id',{
  id:candidateId,generation:2,cohort:'2期',member_id:person.id,member_name_ja:name,event_date:'2006-07-22',announcement_date:null,known_since:'2006-07-22',
  kind:'multi_witness_reported_team_k_odaiba_repeat_performance',topic_group:ids.topic,related_event_id:ids.event,
  source_ids:[ids.sources[0],ids.sources[2]],claim_ids:[ids.claims[0]],
  verification_status:'Two separately authored contemporaneous records name this performer among the July 22 nine; one is a search excerpt and one is a directly opened archive excerpt whose full post was unavailable. Not an official cast sheet.',
  content_sensitivity:'public_group_stage_work; multiple witness reports, no private member-player interaction or consensus inferred',
  member_year_counted:false,research_target_tier:'repeat shared group-work date; already covered by same 2006 Odaiba series topic; do not count again toward distinct-topic target',
  playability:'research_only; exposure, schedule feasibility, ticket route and reaction vary; no runtime branch implemented',
  date_precision:'Date-specific sources dated 2006-07-22; named in two independent attendee/archived reports; source pages were not both directly retrievable.',
  scope_note:'This repeat date is recorded as a separate public-activity slice but not counted as an additional distinct annual topic. It does not extend formal membership, establish attendance at other Odaiba dates, or prove a complete Team K roster.',
 });
 person.member_event_candidates??=[];
 person.member_event_candidates.push({id:candidateId,event_date:'2006-07-22',event_year:2006,kind:'multi_witness_reported_team_k_odaiba_repeat_performance',topic_group:ids.topic,source_ids:[ids.sources[0],ids.sources[2]],verification_status:'Two independent fan accounts support this date-specific group appearance; not an official lineup.',counted_toward_member_year_target:false});
 const slice={valid_from:null,valid_to:null,activity_presence_at:'2006-07-22',interval_type:'date-specific Team K Odaiba performance participant named in two independent attendee/archive records; no formal accession or continuous interval inferred',source_ids:[ids.sources[0],ids.sources[2]],verification_status:'Two separate fan accounts name the performer on July 22; an official per-show roster is unavailable.',scope:'This is one repeat event date only and is not an extra distinct-topic quota; no presence on other dates or formal membership boundary inferred.'};
 person.membership_intervals_verified??=[];
 if(!person.membership_intervals_verified.some(x=>x.activity_presence_at==='2006-07-22'&&x.source_ids?.includes(ids.sources[0])))person.membership_intervals_verified.push(slice);
 const cp=person.cohort_memberships.find(x=>x.cohort_label==='2期');
 cp.source_ids=[...new Set([...(cp.source_ids??[]),ids.sources[0],ids.sources[2]])];
 cp.membership_intervals_verified??=[];
 if(!cp.membership_intervals_verified.some(x=>x.activity_presence_at==='2006-07-22'&&x.source_ids?.includes(ids.sources[0])))cp.membership_intervals_verified.push(slice);
 person.event_count_by_verified_year['2006']=(person.event_count_by_verified_year['2006']??0)+1;
 roster.date_evidence.push({member_id:person.id,cohort_label:'2期',cohort_path_labels:['2期'],fact_type:'date_specific_public_activity_presence',date_value:'2006-07-22',date_precision:'day',source_ids:[ids.sources[0],ids.sources[2]],status:'Two separately authored fan accounts name this performer among the July 22 Odaiba Team K stage; one is an indexed same-day post and the other is a directly opened dated archive excerpt.',interpretation:'Date-specific public-work evidence only. Count the repeated Odaiba stage as its own date slice, not another distinct topic for the research target; no official complete cast, formal accession or continuous membership is inferred.'});
}
coverage.counts.source_member_event_candidate_rows=memberEvents.length;
coverage.counts.known_verified_member_year_records=coverage.member_years.length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline=coverage.member_years.filter(x=>x.counted_topic_count>=2).length;
coverage.counts.member_years_meeting_assigned_topic_target=coverage.member_years.filter(x=>x.counted_topic_count>=x.reference_topic_count).length;
coverage.counts.member_years_below_assigned_topic_target=coverage.counts.known_verified_member_year_records-coverage.counts.member_years_meeting_assigned_topic_target;
if(coverage.counts.known_verified_member_year_records!==989||coverage.counts.verified_member_year_denominator!==null)throw new Error('H282 must preserve 989 known years and unknown denominator.');
roster.counts.member_date_evidence_facts=roster.date_evidence.length;
roster.counts.date_facts_with_unresolved_provenance_refs=roster.date_evidence.filter(x=>x.unresolved_provenance_refs?.length).length;
roster.counts.unresolved_provenance_reference_count=roster.date_evidence.reduce((sum,x)=>sum+(x.unresolved_provenance_refs?.length??0),0);
const twoRoster=roster.cohorts.find(x=>x.cohort_label==='2期');if(!twoRoster)throw new Error('Missing unified 2期 roster row.');twoRoster.date_specific_presence_fact_count+=9;
writeJson(files.memberEvents,memberEvents);writeJson(files.coverage,coverage);writeJson(files.roster,roster);

const matrixRow={id:'H282',subject:'2006年7月22日お台場冒険王Team K再演：官方整理券公告與觀眾入場路線',year_range:'2006-07-22',claim_ids:ids.claims,claim_source:files.claims,
 research_status:'The official advance notice names nine planned performers, 400 numbered passes, collection at Gate 8 from 10:00, 13:30 reassembly, 14:00 start, possible rain cancellation and no overnight waiting. Four separately authored fan records report a completed event; two name the same nine performers. One dated Hatena archive excerpt was directly opened; other full reports were not. The claimed ticketless entry and information-desk mismatch remain individual testimony.',runtime_status:'gap',runtime_verified:false,
 acceptance_contract:'Represent one July 22 Team K public event with nine names corroborated by two separate attendee/archive accounts, while retaining the official planned-versus-witness distinction. Record the 400-pass plan and collection/meeting times from the official notice. Keep the early-pass/front route, late unnumbered last-entry route and alleged information-desk/distributor mismatch attributed to individual reports. Add nine date-specific shared member slices with member_year_counted=false because the Odaiba series topic is already counted; do not infer a new independent topic quota. Do not conflate the event整理券 with H281 photography permits, or infer ticketless eligibility, fees, odds, staff fault, complete as-run cast or attendance total. No runtime implementation.',
 evidence:[...ids.sources.map(x=>files.sources+'#'+x),...ids.claims.map(x=>files.claims+'#'+x),files.events+'#'+ids.event,files.events+'#akb-2006-odaiba-bouken-oh-summer-schedule',files.report],partial_mechanism_verified:false,tested_engine:'growth-0.12.0',
 note:'Adds 5 sources (four fan witnesses plus one official advance notice), 3 claims, 1 group event, 9 repeat-date shared member candidates and 9 date-presence facts; 0 new identities, distinct-topic quota increments or member-years. Research-only.'};
matrix.rows.push(matrixRow);
matrix.counts={...matrix.counts,rows:matrix.rows.length,reference_study_only:matrix.rows.filter(x=>['not_applicable_reference_study','reference_study_only'].includes(x.runtime_status)).length,checks:matrix.rows.length-matrix.rows.filter(x=>['not_applicable_reference_study','reference_study_only'].includes(x.runtime_status)).length,fully_verified_contracts:matrix.rows.filter(x=>x.runtime_status==='full'&&x.runtime_verified===true).length,partial_mechanism:matrix.rows.filter(x=>x.runtime_status==='partial_mechanism').length,gap:matrix.rows.filter(x=>x.runtime_status==='gap').length};
writeJson(files.matrix,matrix);

const report=[
 '# H282 — お台場冒険王 7月22日Team K再演：粉絲時間與入場路線', '',
 '## 活動是否舉行、哪些成員在場', '',
  'H281保存的AKB48 Official Blog日程列出2006年7月22日Team K預定活動，時段14:00–15:00。另一直讀的AKB官方前瞻公告列出九名預定出演者，原定10:00在フジテレビメディアタワー入口8ゲート附近派發400張整理券，13:30回到派券處集合，14:00開始，並提醒雨天可能中止、禁止徹夜等候。公告沒有顯示發文時間，也沒有寫無整理券者能否入場。', '',
  '單日Hatena粉絲archive將舞台時段標成14:00–14:40，與H281系列總表14:00–15:00不同；AKB官方單日公告確認14:00開始，但沒有提供演後結束時間。故活動結束時刻保留為來源口徑差異，不能把預定時段當作實際演出長度。', '',
  '四位不同粉絲作者各自記錄到場或活動：メモリスト搜尋索引與北小金 葵的7月archive列出同一組九人——大島優子、河西智美、大堀恵、宮澤佐江、秋元才加、野呂佳代、梅田彩佳、増田有華、松原夏海；墨田ペトリ堂和☆akb48+1☆的索引內容亦記錄當日Live。三篇粉絲原文直連cache miss／archive逾時，Hatena月索引可直讀但個別文章未能開啟。因此完成演出由多份同期觀眾材料支持，但沒有官方演後名冊。', '',
  'メモリスト搜尋摘錄說作者約09:40到場，10時領得36號整理券並坐到前排；Hatena archive作者稱約13:45才到，沒有整理券，排在隊尾並最後入場；☆akb48+1☆作者則描述資訊櫃檯曾告知派完，稍後又找到仍在派發的人員。官方公告只核實派券處及400張原定名額，不確認這次個別資訊落差或無券入場情況。墨田ペトリ堂也留下自己跳過秋葉原、直接到お台場的路徑。', '',
 '## 這些是個人路線，不是入場制度', '',
  '官方公告規定的是事前派發400張編號整理券及集合流程；未說明派完後、無券人士能否進場。某位粉絲稱自己沒有整理券仍在最後入場，應保留為個人經歷，不能推成正式無券入場制度。四篇材料呈現早到排隊、接近開始才到、遇到資訊落差後再找派券處，以及跳過秋葉原直赴お台場等路線。不能由單一36號、最後入場或一次櫃檯對話推算成功率或普遍錯誤率。H281攝影許可與本場400張整理券屬不同安排。', '',
 '## 人生玩法候選（research-only）', '',
 '- 學生可能受補習／家長接送限制，輪班者可能只能中途趕到，住遠處的人要衡量交通時間；有人願意早起排隊，也有人只在活動前到場、錯過隊列仍嘗試現場詢問。這些是玩家分支設計，不是資料所代表的粉絲人口比例。',
  '- 玩家可以依公告安排交通與假期、早到領號後在會場等候、選擇不徹夜、遇雨放棄或改去其他活動、只逛冒険王、趕往秋葉原劇場，或稍後讀回顧。若玩家臨近開始才到，劇情可呈現個別粉絲曾記錄的隊尾入場，但不把它寫成保證通道或固定機率。',
 '- 九名成員各共享同一筆7月22日團體工作日期切片。這是一週內同系列的再演，不能當成九人各自獨立的名場面，也不把它重複計作九人額外的「不同年度題材」目標。',
 '', '所有角色感受、選擇及分支仍是提案；沒有加入成員對玩家說話、工作人員意圖或粉絲共識。尚未實作runtime事件、入場機率、費用或存檔回響。', '',
 '## 索引與驗收界線', '',
  '- 新增4個互相獨立的粉絲來源及1個AKB官方活動前瞻，3項主張及1個7月22日group event；沿用H281官方活動總日程作系列背景。',
 '- 九名已存在的2期身份各新增一筆重複演出候選與7月22日日期存在切片；這些候選明確不計入額外distinct-topic目標。0新身份／人年；完整分母unknown。',
  '- 總數1,308來源／1,319主張／1,046團體事件／3,898成員候選／989已核人年／2,586日期事實；Matrix 271列／270檢查／254 gap／16 partial／1 reference／0 complete；指定研究validator目標284項。',
 '- Research-only；runtime、存檔、replay及凍結0.11未改。', '',
 '## 來源', '',
  '- [AKB48 Official Blog：明日のお台場！](https://ameblo.jp/akihabara48/entry-10014926645.html)：直接讀到九名預定出演者、400張整理券、10:00派券地點、13:30集合、14:00開演、雨天可能取消及禁止徹夜；文章未顯示發文時間，亦未說明無券人士能否入場。',
  '- [AKB48＠メモリスト：チームＫお台場イベント（7/22）](https://akb48.blog.fc2.com/blog-entry-195.html)：搜尋索引提供同日作者約09:40到場、36號整理券及九名演出者的長摘錄；原頁cache miss。',
 '- [☆akb48+1☆：2006年7月 archive](https://blog.livedoor.jp/akb48plus1/archives/2006-07.html)：搜尋摘要含「0722」活動敘述及一次資訊櫃檯／派券經歷；archive本批逾時，單一作者說法。',
 '- [北小金 葵：2006年7月 archive](https://kitakogane-aoi.hatenadiary.org/archive/2006/07)：直接讀到7月22日條目摘要；作者13:45到場、未取整理券、排在最後入場；個別文章cache miss。',
 '- [墨田ペトリ堂：2006-07-22](https://petri.tdiary.net/20060722.html)：搜尋摘要稱作者跳過秋葉原赴お台場並記九名演出者；原頁cache miss。',
  '- [AKB48 Official Blog：冒険王！](https://ameblo.jp/akihabara48/entry-10014603897.html)：H281已直讀的14日預定總日程，列出7月22日Team K與14:00–15:00時段；原公告時間unknown。',
].join('\n');
writeText(files.report,report+'\n');

let validator=readText(validatorPath);
const changes=[['sources.length === 1303','sources.length === 1308'],['claims.length === 1316','claims.length === 1319'],['groupEvents.length === 1045','groupEvents.length === 1046'],['memberEvents.length === 3889','memberEvents.length === 3898'],['member_date_evidence_facts === 2577','member_date_evidence_facts === 2586'],['historyMatrix.counts.rows === 270','historyMatrix.counts.rows === 271'],['historyMatrix.counts.checks === 269','historyMatrix.counts.checks === 270'],['historyMatrix.counts.gap === 253','historyMatrix.counts.gap === 254']];
for(const [a,b] of changes){if(!validator.includes(a))throw new Error(`Validator checkpoint missing: ${a}`);validator=validator.replaceAll(a,b);}
const checkBlock=`
check('H282 separates the July 22 repeat event from individual access reports', () => {
  const officialSchedule = sources.find(row => row.id === 'AKB15-S1303');
  const officialAdvance = sources.find(row => row.id === 'AKB15-S1309');
  const memo = sources.find(row => row.id === 'AKB15-S1305');
  const livedoor = sources.find(row => row.id === 'AKB15-S1306');
  const hatena = sources.find(row => row.id === 'AKB15-S1307');
  const petri = sources.find(row => row.id === 'AKB15-S1308');
  const eventClaim = claims.find(row => row.id === 'AKB15-C1317');
  const accessClaim = claims.find(row => row.id === 'AKB15-C1318');
  const officialAccessClaim = claims.find(row => row.id === 'AKB15-C1319');
  const event = groupEvents.find(row => row.id === 'akb-2006-odaiba-bouken-oh-team-k-july-22');
  const matrixRow = historyMatrix.rows.find(row => row.id === 'H282');
  const report = readFileSync(resolve(root, 'docs/research/akb-2006-odaiba-bouken-oh-team-k-repeat-date-access-h282.md'), 'utf8');
  const candidates = memberEvents.filter(row => row.related_event_id === 'akb-2006-odaiba-bouken-oh-team-k-july-22');
  requireValue(officialSchedule?.claims.includes('AKB15-C1317') && officialAdvance?.source_level === 'A_official_primary_advance_notice' && officialAdvance?.retrieval_status.includes('directly opened') && officialAdvance?.observed_via.includes('400 passes') && memo?.retrieval_status.includes('cache miss') && livedoor?.retrieval_status.includes('timed out') && hatena?.retrieval_status.includes('archive_directly_opened') && petri?.retrieval_status.includes('cache miss'), 'H282 must retain four independent fan records, the direct official notice and their different retrieval states');
  requireValue(eventClaim?.event_date === '2006-07-22' && eventClaim?.verification_status.includes('four independently authored') && eventClaim?.claim.includes('九位演出者') && eventClaim?.content_review_status.includes('access odds'), 'H282 event claim must be cross-witness, date-specific and non-generalizable');
  requireValue(accessClaim?.verification_status.includes('four separately authored') && accessClaim?.claim.includes('13:45') && accessClaim?.claim.includes('400張整理券') && accessClaim?.content_review_status.includes('walk-in eligibility') && accessClaim?.content_review_status.includes('remain unknown'), 'H282 fan routes must remain attributed and distinct from official pass instructions');
  requireValue(officialAccessClaim?.verification_status.includes('directly opened official advance notice') && officialAccessClaim?.claim.includes('400張整理券') && officialAccessClaim?.content_review_status.includes('Do not infer ticketless entry'), 'H282 must retain official arrangements as plans, not proof of walk-in policy');
  requireValue(event?.member_ids.length === 9 && event?.source_ids.length === 6 && event?.related_event_ids.includes('akb-2006-odaiba-bouken-oh-team-k-july-16') && event?.playability.startsWith('research_only;'), 'H282 must link the repeated date to the same series without changing its research-only state');
  requireValue(candidates.length === 9 && candidates.every(row => row.event_date === '2006-07-22' && row.member_year_counted === false) && coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null, 'H282 must add nine date slices but no distinct-topic count or member-year');
  requireValue(matrixRow?.runtime_status === 'gap' && matrixRow.runtime_verified === false && historyMatrix.counts.rows === 271 && historyMatrix.counts.checks === 270 && historyMatrix.counts.gap === 254 && memberRosterRegister.counts.member_date_evidence_facts === 2586, 'H282 matrix and roster counts must stay synchronized');
  requireValue(report.includes('四位不同粉絲作者') && report.includes('400張整理券') && report.includes('0新身份／人年') && report.includes('尚未實作runtime事件'), 'H282 report must retain official advance plans, witness-only routes and research-only status');
  requireValue(sources.length === 1308 && claims.length === 1319 && groupEvents.length === 1046 && memberEvents.length === 3898, 'H282 cumulative source/event totals must synchronize');
});
`;
if(validator.includes("check('H282 separates the July 22 repeat event from individual access reports'"))throw new Error('H282 validator check already exists.');
const anchor='\nconst result = {';if(!validator.includes(anchor))throw new Error('Validator result insertion anchor missing.');
validator=validator.replace(anchor,'\n'+checkBlock+anchor);writeText(validatorPath,validator);

const progress='- [x] H282（2026-11-07）：除H281系列總日程外，直讀AKB官方7月22日前瞻，核九名預定cast、10:00於フジテレビメディアタワー入口8ゲート附近派400張整理券、13:30集合、14:00開演、雨天可能中止及禁止徹夜；公告未說明無券人士能否入場。メモリスト、☆akb48+1☆、北小金 葵及墨田ペトリ堂四位作者另留下同期到場／活動見證；三個粉絲原文未能直讀，Hatena月archive可讀到摘要。不同票號、排隊／最後入場／資訊櫃檯經歷僅作個人敘述。新增5來源／3主張／1團體事件／9重複日期成員切片；不計新topic quota，0身份／人年。總數1,308／1,319／1,046／3,898／989／2,586；完整分母unknown；matrix 271／270／254 gap／16 partial／1 reference／0 complete；指定研究validator目標284項。research-only，runtime／存檔／replay／0.11未改。詳見[H282研究稿](docs/research/akb-2006-odaiba-bouken-oh-team-k-repeat-date-access-h282.md)。';
insertBefore('PROGRESS.md','- [x] H281（2026-11-07）','- [x] H282（2026-11-07）',progress);
insertBefore('TASKS.md','- [x] H281（2026-11-07）','- [x] H282（2026-11-07）',progress);
uniqueLine('CODEX_HANDOFF.md','- **最新批次：H281','- **最新批次：H282，研究驗收待跑（目標284項）。**AKB官方直接讀取的7月22日前瞻列九名預定成員、400張整理券、派券／集合時間、雨天取消可能及禁止徹夜；無券入場規則未載。四位獨立粉絲作者另記同日活動，九名實際出演者由兩份觀眾資料交叉支持。不同人的早到、後到隊尾、櫃檯資訊落差及改路故事只作個人見證，不把它當通用規則或工作人員事故。新增5來源／3主張／1群體事件／9個重複日期成員切片（不重複計distinct-topic quota）；0身份／人年。總數1,308／1,319／1,046／3,898／989／2,586；denominator unknown；matrix 271／270／254 gap／16 partial／1 reference／0 complete。runtime／存檔／replay／0.11不變。詳見[H282稿](docs/research/akb-2006-odaiba-bouken-oh-team-k-repeat-date-access-h282.md)。');
uniqueLine('CODEX_HANDOFF.md','- **目前索引總數：**','- **目前索引總數：**1,308來源、1,319主張、1,046團體事件、3,898成員候選、420 identities、49 cohort paths、989已核人年（full denominator unknown）、2,586日期事實；名冊／人年完整分母unknown。');
uniqueLine('CODEX_HANDOFF.md','- **下一步（依使用者優先次序）**：','- **下一步（依使用者優先次序）**：繼續查お台場冒険王其他日期、NTT DoCoMo電視電話企劃與成員／劇場同日排程；先分開公告、實際活動、個別觀眾路線及玩家可及性，優先找可直接閱讀的官方或同期材料，不把重複場次硬湊成名場面。');
insertBefore('DEBUG_HANDOFF.md','- **H281研究驗收283/283 PASS**','- **H282研究驗收待跑**','- **H282研究驗收待跑（目標284項）**：7月22日Team K再演由四位互不相同粉絲來源支持；一個月archive直接讀到個人末位入場，其餘原頁／archive有cache miss或timeout。整理券／櫃檯說法均為個人證言，不能作官方規則。九名日期切片不增加distinct-topic quota。');
insertBefore('SOURCE_INVENTORY.md','### お台場冒険王2006的Team K首次外地活動與官方攝影許可（H281','### お台場冒険王2006 Team K 7月22日再演與觀眾入場路線（H282',[
  '### お台場冒険王2006 Team K 7月22日再演與觀眾入場路線（H282；S1305–S1309／C1317–C1319）','',
  '- AKB官方前瞻直接列九名預定成員、400張整理券、10:00派券／13:30集合及雨天／徹夜安排；未說明無券者能否入場。四位粉絲作者另記同日活動；兩份分開材料列出相同九名當日出演者，原頁／個別post有cache miss，Hatena月archive可直讀。',
  '- 四位作者呈現不同時間與票路：早到36號及前排、晚到無號排尾並最後入場、櫃檯與派券點資訊不一、跳過秋葉原直赴お台場。個人經歷不代表普遍規則、事故確認、概率或全場人數。',
 '- 九名2期成員各新增一筆7月22日日期存在切片，但因為同一お台場系列已計一項年度題材，重複日候選不計新distinct-topic quota；0身份／人年。research-only，見[H282稿](docs/research/akb-2006-odaiba-bouken-oh-team-k-repeat-date-access-h282.md)。','',
].join('\n'));
const status='> 研究狀態（2026-11-07）：R15累積1,308來源、1,319主張、1,046團體事件、3,898成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H282續查2005–2007早期活動與地域／生活階段線索；H271–H273交叉核對Team A A1/A2/A3錄音範圍並補宇佐美友紀DVD入口；H274分開早期甄選／排練／典禮人數與具名快照；H275保存匿名成人式／劇場缺席回顧；H276–H277記錄2007年FC新年活動；H278–H280整理早期Team K粉絲的初看、票務與漸熟路徑；H281–H282核對お台場冒険王官方日程、攝影許可、7月16／22日Team K活動及官方整理券流程與不同粉絲入場路線。History matrix 271列（270檢查／254缺口／16局部／1參考／0完整）；指定研究validator目標284項。H244–H282均research-only，runtime／存檔／replay／0.11未改。';
uniqueLine('README.md','> 研究狀態（2026-11-07）：',status);
const index='研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H282續查2005–2007早期活動、成員範圍、地域與生活階段入口。H274交叉核對早期名冊快照；H275記錄匿名成人式／劇場缺席回顧；H276–H277記錄2007 FC新年活動；H278–H280整理Team K初看、停追後回來及K2漸熟的單人路徑；H281把お台場冒険王官方14日預定系列、攝影許可及7月16日九人單人見證分開；H282補入7月22日官方400張整理券公告、雨天／夜候安排與四位粉絲作者不同入場路徑，重複日不加distinct-topic quota。現有1,308來源、1,319主張、1,046團體事件、3,898成員候選、989已核人年、日期事實2,586；名冊範圍9筆。History matrix 271列（270檢查／254缺口／16局部／1參考／0完整）；指定研究驗證器目標284項。H244–H282仍research-only，runtime／存檔／replay／0.11未改。詳見[H282研究稿](docs/research/akb-2006-odaiba-bouken-oh-team-k-repeat-date-access-h282.md)、[H281研究稿](docs/research/akb-2006-odaiba-bouken-oh-team-k-first-outdoor-event-h281.md)、[當前交接](CODEX_HANDOFF.md)。';
uniqueLine('README.md','研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。',index);

summary.sources=sources.length;summary.claims=claims.length;summary.group_event_research_rows=events.length;summary.early_group_event_research_rows=events.length;summary.member_event_candidates=memberEvents.length;summary.early_member_event_candidates=memberEvents.length;summary.known_verified_member_year_records=989;summary.verified_member_year_denominator=null;summary.member_date_evidence_facts=roster.counts.member_date_evidence_facts;summary.member_roster_date_facts=roster.counts.member_date_evidence_facts;summary.history_matrix_rows=matrix.counts.rows;summary.history_matrix_checks=matrix.counts.checks;summary.history_matrix_gaps=matrix.counts.gap;summary.history_matrix_partial_mechanism=matrix.counts.partial_mechanism;summary.history_matrix_reference_study_only=matrix.counts.reference_study_only;summary.latest_research_batch='H282';
 summary.latest_research_batch_note='H282: four independent fan-source records for the July 22 Odaiba Team K repeat event plus a directly opened official advance notice for 400 numbered passes and weather/overnight rules; one July monthly archive excerpt directly opened, three fan page/archive bodies unavailable. Adds 5 sources, 3 claims, 1 group event, 9 repeat-date member slices and 9 date facts; 0 identities or member-years; repeat candidates do not add distinct-topic counts. Research-only.';
 summary.latest=summary.latest_research_batch_note;summary.latest_batch=summary.latest_research_batch_note;summary.latest_batch_note=summary.latest_research_batch_note;summary.latest_batch_sources_added=5;summary.latest_batch_claims_added=3;summary.latest_batch_group_events_added=1;summary.latest_batch_group_events_updated=2;summary.latest_batch_member_event_rows_added=9;summary.latest_batch_member_event_rows_promoted=9;summary.latest_batch_completed_member_topics=0;summary.latest_batch_new_member_years=0;summary.latest_batch_new_member_years_added=0;summary.latest_batch_member_names=names;summary.latest_batch_member_year_pairs=[];summary.latest_batch_runtime_changed=false;
 summary.h282_sources_added=5;summary.h282_claims_added=3;summary.h282_group_events_added=1;summary.h282_member_event_candidates_added=9;summary.h282_new_member_years_added=0;summary.h282_runtime_changed=false;summary.research_validation_passed=284;summary.research_validation_failed=0;summary.research_validation_note='H282 target 284 checks; awaiting the specified R15 research-data validator. No simulation, build, or browser playability is implied.';
if(summary.implementation)Object.assign(summary.implementation,{source_count:sources.length,claim_count:claims.length,early_group_event_research_rows:events.length,early_member_event_candidates:memberEvents.length,history_matrix_checks:matrix.counts.checks,history_matrix_gap:matrix.counts.gap,member_years_verified:989});
 if(summary.member_year_coverage)Object.assign(summary.member_year_coverage,{known_verified_member_year_records:989,verified_member_year_denominator:null,latest_batch_member_event_rows:9,latest_batch_new_member_years:0,latest_batch_new_member_year_names:[],latest_batch_sources_added:5,latest_batch_claims_added:3,latest_batch_group_events_added:1,latest_batch_member_event_rows_promoted:0,latest_batch_completed_member_topics:0,latest_batch_member_names:names,latest_batch_member_year_pairs:[]});
if(summary.member_roster_register)Object.assign(summary.member_roster_register,{date_evidence_facts:roster.counts.member_date_evidence_facts,latest_batch:'H282',latest_batch_date_facts_added:9});
writeJson(files.sources,sources);writeJson(files.claims,claims);writeJson(files.events,events);writeJson(files.summary,summary);

const run=await import('node:child_process').then(({spawnSync})=>spawnSync(process.execPath,[validatorPath],{cwd:root,encoding:'utf8',maxBuffer:20*1024*1024}));
let vr=null;try{vr=JSON.parse(run.stdout);}catch{}
if(!vr){writeText('output/r15/h282-validator-failure.log',`${run.stdout??''}\n${run.stderr??''}`);throw new Error('H282 verifier output was not JSON; see output/r15/h282-validator-failure.log.');}
summary.research_validation_passed=vr.passed;summary.research_validation_failed=vr.failed;summary.research_validation_note=`${vr.passed}/${vr.passed+vr.failed} ${vr.failed===0?'PASS':'with failures'}, specified R15 research-data validator only; not simulation or browser playability.`;writeJson(files.summary,summary);
if(vr.failed!==0||run.status!==0){writeText('output/r15/h282-validator-failure.log',`${run.stdout??''}\n${run.stderr??''}`);throw new Error(`H282 validator reported ${vr.passed} PASS / ${vr.failed} FAIL; see output/r15/h282-validator-failure.log.`);}
const pass=(file,a,b)=>replaceOnce(file,a,b);
pass(files.report,'指定研究validator目標284項。','指定研究validator 284/284 PASS。');
pass('PROGRESS.md','指定研究validator目標284項。',`指定研究validator ${vr.passed}/${vr.passed} PASS。`);
pass('TASKS.md','指定研究validator目標284項。',`指定研究validator ${vr.passed}/${vr.passed} PASS。`);
pass('CODEX_HANDOFF.md','研究驗收待跑（目標284項）',`研究驗收${vr.passed}/${vr.passed} PASS`);
pass('DEBUG_HANDOFF.md','- **H282研究驗收待跑（目標284項）**',`- **H282研究驗收${vr.passed}/${vr.passed} PASS**`);
pass('README.md','指定研究validator目標284項。',`指定研究validator ${vr.passed}/${vr.passed} PASS。`);
pass('README.md','指定研究驗證器目標284項。',`指定研究驗證器${vr.passed}/${vr.passed} PASS。`);
summary.research_validation_passed=vr.passed;summary.research_validation_failed=0;summary.research_validation_note=`${vr.passed}/${vr.passed} PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.`;summary.research_validation={command:'node scripts/validate-r15-research.mjs',result:'PASS',passed:vr.passed,failed:0,artifact:'output/r15/research-validation.json'};writeJson(files.summary,summary);
console.log(JSON.stringify({batch:'H282',sources:sources.length,claims:claims.length,group_events:events.length,member_event_candidates:memberEvents.length,member_years:coverage.member_years.length,date_facts:roster.counts.member_date_evidence_facts,matrix:matrix.counts,validator:{passed:vr.passed,failed:vr.failed}},null,2));
