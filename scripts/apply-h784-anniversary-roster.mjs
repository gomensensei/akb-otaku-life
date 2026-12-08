import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const prewriteRoot = 'output/h784/prewrite-2026-11-26';
const read = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const write = (p, value) => {
  const target = resolve(root, p);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, JSON.stringify(value, null, 2) + '\n', 'utf8');
};
const hash = (b) => createHash('sha256').update(b).digest('hex').toLowerCase();
const unique = (xs) => [...new Set(xs)];
const appendBlock = (path, start, end, body) => {
  const full = resolve(root, path);
  const text = readFileSync(full, 'utf8');
  if (text.includes(start) || text.includes(end)) throw new Error('Existing H784 block in ' + path);
  writeFileSync(full, start + '\n' + body.trim() + '\n' + end + '\n\n' + text, 'utf8');
};

const manifest = read(prewriteRoot + '/manifest.json');
if (manifest.id !== 'H784' || manifest.source_count !== 23) throw new Error('H784 prewrite archive incomplete.');
for (const entry of manifest.files) {
  const backup = readFileSync(resolve(root, prewriteRoot, entry.archive_name));
  if (hash(backup) !== entry.sha256) throw new Error('Prewrite checksum mismatch: ' + entry.path);
  if (hash(readFileSync(resolve(root, entry.path))) !== entry.sha256) throw new Error('Live input changed after archive: ' + entry.path);
}
const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json',
  history: 'config/qa/history-interaction-matrix.json',
  budget: 'config/qa/content-budget-matrix.json'
};
const source = read(p.sources), claims = read(p.claims), events = read(p.events);
const memberEvents = read(p.memberEvents), coverage = read(p.coverage);
const roster = read(p.roster), summary = read(p.summary);
const history = read(p.history), budget = read(p.budget);
const oldCoverage = read(prewriteRoot + '/data__research__2026-10-25-member-chronology__member-year-coverage.json');
const oldMemberEvents = read(prewriteRoot + '/data__research__2026-10-25-akb-milestones__member-events.json');
if (summary.latest_research_batch !== 'H783' || source.length !== 2217 || claims.length !== 2339 || events.length !== 1660 || memberEvents.length !== 5908 || coverage.member_years.length !== 1333) throw new Error('H783 baseline changed.');
if (source.some((x) => x.id === 'AKB15-S2354') || claims.some((x) => ['AKB15-C2348', 'AKB15-C2349'].includes(x.id))) throw new Error('H784 IDs already exist.');

const groups = [
  ['1期生','1期',1,['小嶋陽菜','峯岸みなみ']],
  ['3期生','3期',3,['柏木由紀','田名部生来','渡辺麻友']],
  ['4期生','4期',4,['大家志津香','中田ちさと']],
  ['5期生','5期',5,['宮崎美穂']],
  ['7期生','7期',7,['鈴木まりや']],
  ['9期生','9期',9,['島崎遥香','島田晴香','竹内美宥','中村麻里子','横山由依']],
  ['10期生','10期',10,['阿部マリア','伊豆田莉奈','入山杏奈','加藤玲奈','藤田奈那']],
  ['11期生','11期',11,['小嶋菜月']],
  ['12期生','12期',12,['大森美優','佐々木優佳里','高橋朱里','田野優花','武藤十夢']],
  ['13期生','13期',13,['相笠萌','岩立沙穂','梅田綾乃','大島涼花','岡田彩花','北澤早紀','篠崎彩奈','村山彩希','茂木忍']],
  ['14期生','14期',14,['岡田奈々','小嶋真子','西野未姫']],
  ['15期生','15期',15,['飯野雅','市川愛美','大川莉央','大和田南那','込山榛香','佐藤妃星','達家真姫宝','谷口めぐ','福岡聖菜','向井地美音','湯本亜美']],
  ['ドラフト1期生','ドラフト1期',null,['川本紗矢','後藤萌咲','下口ひなな','田北香世子','横島亜衿']],
  ['ドラフト2期生','ドラフト2期',null,['久保怜音','高橋希良','千葉恵里','西川怜','野村奈央','樋渡結依','山邊歩夢']],
  ['移籍メンバー・留学生','移籍・留学生',null,['中西智代梨','野澤玲奈','馬嘉伶']],
  ['兼任メンバー','兼任',null,['北川綾巴','渋谷凪咲','白間美瑠','兒玉遥','朝長美桜','宮脇咲良','矢吹奈子']],
  ['チーム8','Team 8',null,['坂口渚沙','佐藤朱','舞木香純','岡部麟','清水麻璃亜','髙橋彩音','吉川七瀬','小栗有以','小田えりな','佐藤栞','左伴彩佳','太田奈緒','山田菜々美','中野郁海','廣瀬なつき','福地礼奈']],
  ['16期生','16期',16,['浅井七海','稲垣香織','梅本和泉','黒須遥香','佐藤美波','庄司なぎさ','鈴木くるみ','田口愛佳','田屋美咲','長友彩海','野口菜々美','播磨七海','本間麻衣','前田彩佳','道枝咲','武藤小麟','安田叶','山内瑞葵','山根涼羽']]
];
const sourceRoster = groups.flatMap(([source_group_label, source_cohort_label, source_generation, names]) => names.map((name_ja) => ({name_ja, source_group_label, source_cohort_label, source_generation})));
if (groups.length !== 18 || sourceRoster.length !== 105 || new Set(sourceRoster.map((x) => x.name_ja)).size !== 105) throw new Error('Official roster group counts do not reconcile to 105 unique names.');

const identityByName = new Map();
for (const identity of coverage.members) {
  if (!identityByName.has(identity.name_ja)) identityByName.set(identity.name_ja, []);
  identityByName.get(identity.name_ja).push(identity);
}
const priorYearIds = new Set(oldCoverage.member_years.filter((x) => x.year === 2016).map((x) => x.member_id));
const yearById = new Map(coverage.member_years.map((x) => [x.member_id + '@' + x.year, x]));
const anniversaryId = 'akb-2016-11th-anniversary-16th-first-public-reveal';
const revealTopic = 'akb_2016_16th_generation_public_reveal';
const sharedTopic = 'akb_2016_11th_anniversary_shared_performance_roster';
const crosswalk = sourceRoster.map((item) => {
  const matches = identityByName.get(item.name_ja) ?? [];
  const ids = unique(matches.map((x) => x.id));
  let identity_status = 'unmatched_source_name_no_owner_link', member_id = null, candidate_record_ids = [];
  if (matches.length === 1 && ids.length === 1 && ids[0].startsWith('akb-person:')) {
    identity_status = 'canonical_owner_link'; member_id = ids[0];
  } else if (matches.length === 1 && ids.length === 1 && ids[0].startsWith('akb-candidate:')) {
    identity_status = 'candidate_identity_no_owner_link'; candidate_record_ids = ids;
  } else if (matches.length) {
    identity_status = 'ambiguous_identity_no_owner_link'; candidate_record_ids = ids;
  }
  const existingReveal = member_id && memberEvents.some((x) => x.member_id === member_id && x.topic_group === revealTopic && x.related_event_id === anniversaryId && x.member_year_counted === true);
  return {...item, identity_status, member_id, candidate_record_ids,
    member_year_2016_existed_before: Boolean(member_id && priorYearIds.has(member_id)),
    already_counted_16th_reveal_same_occurrence: Boolean(existingReveal),
    new_shared_roster_topic_owner_link: Boolean(member_id && !existingReveal)};
});
const canonical = crosswalk.filter((x) => x.identity_status === 'canonical_owner_link');
const candidates = crosswalk.filter((x) => x.identity_status === 'candidate_identity_no_owner_link');
const unmatched = crosswalk.filter((x) => x.identity_status === 'unmatched_source_name_no_owner_link');
const reveals = crosswalk.filter((x) => x.already_counted_16th_reveal_same_occurrence);
const newOwners = crosswalk.filter((x) => x.new_shared_roster_topic_owner_link);
const existingYears = canonical.filter((x) => x.member_year_2016_existed_before);
const missingYears = canonical.filter((x) => !x.member_year_2016_existed_before);
if (canonical.length !== 100 || candidates.length !== 3 || unmatched.length !== 2 || reveals.length !== 18 || existingYears.length !== 57 || missingYears.length !== 43 || newOwners.length !== 82) throw new Error('H784 name crosswalk totals differ from the audited 100/3/2, 18, 57/43, 82 counts.');
if (memberEvents.some((x) => x.topic_group === sharedTopic)) throw new Error('H784 shared topic already exists.');

const targetTiers = read('data/research/2026-10-25-akb-milestones/member-priority-tiers.json');
const kami8 = new Set(targetTiers.historical_kami8.member_names_ja);
const early = new Set(['1期','2期','3期','4期','5期','6期','7期','1.5期']);
const ownerTier = (member) => {
  if (kami8.has(member.name_ja)) return {id:'historical_kami8', floor:8, preferred:8};
  if ((member.cohort_labels ?? []).some((x) => early.has(x))) return {id:'early_1_to_7_and_1_5', floor:5, preferred:5};
  return {id:'general_member_year', floor:3, preferred:5};
};
function censusOf(cov, memberRows) {
  const byPersonYear = new Map();
  for (const row of memberRows) {
    if (row.member_year_counted !== true || !row.member_id) continue;
    const year = Number(String(row.event_date ?? row.event_year ?? '').slice(0,4));
    if (!Number.isInteger(year)) continue;
    const family = row.topic_group ?? row.related_event_id ?? row.id;
    const key = row.member_id + '|' + year;
    if (!byPersonYear.has(key)) byPersonYear.set(key,new Set());
    byPersonYear.get(key).add(family);
  }
  const identity = new Map(cov.members.map((x) => [x.id,x]));
  const seen = new Set(), rows = [], duplicates = [];
  for (const row of cov.member_years) {
    const key = row.member_id + '|' + row.year;
    if (seen.has(key)) {duplicates.push(key);continue;}
    seen.add(key);
    const person = identity.get(row.member_id);
    const labels = row.cohort_labels ?? person?.cohort_labels ?? [row.cohort_label].filter(Boolean);
    const tier = ownerTier({name_ja:row.name_ja ?? person?.name_ja,cohort_labels:labels});
    const indexed = new Set(row.counted_topic_ids ?? []);
    const central = byPersonYear.get(key) ?? new Set();
    const topics = new Set([...indexed,...central]);
    const count = topics.size;
    rows.push({member_year_id:row.id,member_id:row.member_id,member_name_ja:row.name_ja ?? person?.name_ja ?? null,
      cohort_labels:[...labels],year:row.year,target_tier:tier.id,minimum_planning_topics:tier.floor,
      preferred_planning_topics:tier.preferred,counted_topic_group_ids:[...topics].sort(),
      distinct_counted_topic_groups:count,central_only_topic_groups_added:[...central].filter((x)=>!indexed.has(x)).sort(),
      retained_index_only_topic_groups:[...indexed].filter((x)=>!central.has(x)).sort(),
      remaining_topic_assignments_to_floor:Math.max(0,tier.floor-count),
      remaining_topic_assignments_to_preferred:Math.max(0,tier.preferred-count),
      status:count>=tier.floor?'meets_planning_floor':count>0?'below_floor_with_sources':'no_counted_topic_in_index'});
  }
  const total={known_member_year_rows:rows.length,rows_meeting_floor:0,rows_below_floor:0,rows_meeting_preferred:0,remaining_topic_assignments_to_floor:0,remaining_topic_assignments_to_preferred:0,distinct_member_topic_group_assignments:0};
  const years={}, tiers={};
  for (const r of rows) {
    const y=years[String(r.year)]??={known_member_year_rows:0,rows_meeting_floor:0,rows_below_floor:0,rows_meeting_preferred:0,minimum_slots:0,preferred_slots:0};
    const t=tiers[r.target_tier]??={known_member_year_rows:0,rows_meeting_floor:0,rows_below_floor:0,rows_meeting_preferred:0,minimum_slots:0,preferred_slots:0};
    const meets=r.distinct_counted_topic_groups>=r.minimum_planning_topics;
    const meetsPref=r.distinct_counted_topic_groups>=r.preferred_planning_topics;
    y.known_member_year_rows++; t.known_member_year_rows++; total.rows_meeting_floor+=meets?1:0;
    total.rows_below_floor+=meets?0:1; total.rows_meeting_preferred+=meetsPref?1:0;
    y.rows_meeting_floor+=meets?1:0; y.rows_below_floor+=meets?0:1; y.rows_meeting_preferred+=meetsPref?1:0;
    const minGap=r.remaining_topic_assignments_to_floor, prefGap=r.remaining_topic_assignments_to_preferred;
    total.remaining_topic_assignments_to_floor+=minGap; total.remaining_topic_assignments_to_preferred+=prefGap;
    total.distinct_member_topic_group_assignments+=r.distinct_counted_topic_groups;
    y.minimum_slots+=minGap; y.preferred_slots+=prefGap; t.minimum_slots+=minGap; t.preferred_slots+=prefGap;
    t.rows_meeting_floor+=meets?1:0; t.rows_below_floor+=meets?0:1; t.rows_meeting_preferred+=meetsPref?1:0;
  }
  return {total,years,target_tiers:tiers,rows,duplicates};
}
const before = censusOf(oldCoverage,oldMemberEvents);
if (before.total.known_member_year_rows!==1333 || before.duplicates.length) throw new Error('Pre-H784 target census does not reconcile.');
const before2016=before.years['2016'];
const s1713Present = source.some((x)=>x.id==='AKB15-S1713');
if (!s1713Present) throw new Error('Existing official 105-name roster source S1713 is missing.');

source.push({
  id:'AKB15-S2354',title:'AKB48官方：劇場11周年特別記念公演休演與出演成員變更公告',
  url:'https://www.akb48.co.jp/news/detailpage/9404297',published_at:'2016-12-07',
  publication_date_status:'Official page displays 2016-12-07.',retrieved_at:'2026-11-26',
  retrieval_status:'directly_reopened_official_cast_change_notice',source_level:'A_official_event_cast_change_notice',
  observed_via:'Official notice says 小笠原茉由 and 濱松里緒菜 would not appear on 2016-12-08 and 太田奈緒 would replace 濱松. Records the announced change only; absence reasons, final stage segments and any player outcome are outside this claim.',
  content_sensitivity:'public_event_cast_change; personal reason details intentionally omitted',
  rights_status:'Metadata and paraphrase only; no images or full page text copied.',claims:['AKB15-C2348']
});
claims.push(
  {id:'AKB15-C2348',claim:'AKB48官方於2016-12-07更新翌日劇場11周年公演預定出演名單：小笠原茉由、濱松里緒菜不出演，Team 8的太田奈緒代替濱松。此為公告的名單變更；不推論任何粉絲抽中、到場或成員實際演出段落。',source_ids:['AKB15-S2354','AKB15-S1711'],event_date:'2016-12-07',known_since:'2016-12-07',date_precision:'official dated cast-change notice',verification_status:'direct_official_cast_change_notice_reopened_and_checked',scope:'Only the publicly announced roster revision is recorded; absence reasons are not carried into story data, and final participation is crosschecked separately.'},
  {id:'AKB15-C2349',claim:'AKB48官方2016-12-10公告記載劇場11周年特別記念公演的105名出演成員拍攝集合照，並依18組逐一列出姓名。此支持2016-12-08的官方事後具名名冊快照；不代表每位成員演唱同一首歌或每段均上台，也不推論粉絲購票、到場或正式入籍日期。',source_ids:['AKB15-S1713'],event_date:'2016-12-08',known_since:'2016-12-10',date_precision:'official post-event named roster notice published two days after performance',verification_status:'official_105_performer_statement_and_18_named_photo_groups',scope:'One dated event roster only, not formal membership intervals, setlist or player attendance.'}
);
const notice=events.find((x)=>x.id==='akb-2016-11th-anniversary-16th-reveal-notice');
const event=events.find((x)=>x.id===anniversaryId);
if (!notice || !event) throw new Error('Existing 2016 anniversary records missing.');
notice.source_ids=unique([...(notice.source_ids??[]),'AKB15-S2354']);
notice.claim_ids=unique([...(notice.claim_ids??[]),'AKB15-C2348']);
notice.roster_revision_notice={source_id:'AKB15-S2354',claim_id:'AKB15-C2348',published_at:'2016-12-07',omitted_from_final_roster:['小笠原茉由','濱松里緒菜'],named_replacement:'太田奈緒',note:'Roster change only; absence reasons are omitted.'};
notice.verification_status=(notice.verification_status??'')+' H784 adds the directly opened 2016-12-07 official roster revision; final participation is crosschecked against the 12/10 official 105-name roster.';
event.source_ids=unique([...(event.source_ids??[]),'AKB15-S1713','AKB15-S2354']);
event.claim_ids=unique([...(event.claim_ids??[]),'AKB15-C2348','AKB15-C2349']);
event.member_ids_scope='Existing member_ids are the canonical 16期 first-reveal subset (18 resolved IDs); the full shared 105-name event roster is stored in shared_performance_roster.';
event.shared_performance_roster={
  event_date:'2016-12-08',known_since:'2016-12-10',source_ids:['AKB15-S1713','AKB15-S2354'],claim_ids:['AKB15-C2348','AKB15-C2349'],
  source_stated_performer_count:105,source_photo_group_count:18,source_named_roster_count:105,
  source_groups:groups.map(([source_group_label,source_cohort_label,source_generation,names])=>({source_group_label,source_cohort_label,source_generation,member_count:names.length,member_names_ja:names})),
  canonical_roster_member_ids:canonical.map((x)=>x.member_id).sort(),identity_crosswalk:crosswalk,
  identity_crosswalk_summary:{source_names:105,canonical:100,candidate_names:3,unmatched_names:2,new_shared_topic_owner_links:82,already_counted_16th_reveal_same_occurrence:18,new_point_year_rows:43,existing_point_year_rows:57},
  interpretation:'Official notice states that 105 performers were photographed and gives 18 named groups. This is a shared-work snapshot, not a complete setlist, identical stage segment for everyone, ticket outcome or formal membership interval.'
};
event.verification_status=(event.verification_status??'')+' H784 crosschecks the 12/07 cast change against the official 12/10 final 105-person/18-group roster. The full roster remains separate from the 16期 reveal subset.';
event.actual_attendance='Same-day ORICON reports event completion and the 16期 reveal; the official 12/10 notice names 105 performers in event photo groups. No player attendance, ticket outcome or per-member stage segment is inferred.';
event.playability='research_only; future routing can distinguish a local player with a workable evening and lottery eligibility from a distant or shift-working player who defers to later official photo information or skips. No runtime encounter is implemented.';

const newOwnerSet=new Set(newOwners.map((x)=>x.member_id));
for (const owner of newOwners) {
  const identity=identityByName.get(owner.name_ja).find((x)=>x.id===owner.member_id);
  const tier=ownerTier({name_ja:owner.name_ja,cohort_labels:identity.cohort_labels??[]});
  const idSuffix=owner.member_id.slice('akb-person:'.length);
  memberEvents.push({id:'akb15-member-h784-2016-11th-anniversary-'+idSuffix,generation:owner.source_generation,
    cohort:(identity.cohort_labels??[owner.source_cohort_label]).join('／'),member_id:owner.member_id,member_name_ja:owner.name_ja,
    event_date:'2016-12-08',known_since:'2016-12-10',kind:'theater_11th_anniversary_shared_performance_roster',
    topic_group:sharedTopic,related_event_id:anniversaryId,source_ids:['AKB15-S1713'],claim_ids:['AKB15-C2349'],
    verification_status:'Official AKB48 post-event notice includes this name in the 105-performer photo roster; one shared topic and one event-date point only.',
    content_sensitivity:'public_group_performance_roster; no private response or player attendance inferred',member_year_counted:true,
    research_target_tier:tier.id,playability:'research_only; candidate evidence is not implemented in runtime',
    date_precision:'Official post-event notice identifies performers in the 2016-12-08 event; published 2016-12-10.',
    scope_note:'Do not infer a specific stage segment, formal join/departure date, continuous year-round membership, fan ticket outcome or private interaction.'});
}
const revealRows=memberEvents.filter((x)=>x.related_event_id===anniversaryId&&x.topic_group===revealTopic&&x.member_year_counted===true&&reveals.some((y)=>y.member_id===x.member_id));
if (revealRows.length!==18) throw new Error('Expected 18 existing 16期 rows.');
for(const row of revealRows){
  row.source_ids=unique([...(row.source_ids??[]),'AKB15-S1713']);
  row.claim_ids=unique([...(row.claim_ids??[]),'AKB15-C2349']);
  row.verification_status=(row.verification_status??'')+' H784 confirms the same participant in the official 105-name roster; this is the same performance and is not a second topic.';
  row.scope_note=((row.scope_note??'')+' H784 general anniversary roster refers to the same occurrence as this 16期 reveal; do not count again.').trim();
}
const yearMap=new Map(coverage.member_years.map((x)=>[x.member_id+'@'+x.year,x]));
const rosterEvidenceMap=new Map();
for(const item of roster.date_evidence){if(!rosterEvidenceMap.has(item.member_id))rosterEvidenceMap.set(item.member_id,[]);rosterEvidenceMap.get(item.member_id).push(item);}
for(const owner of canonical){
  const separate=newOwnerSet.has(owner.member_id);
  const identity=identityByName.get(owner.name_ja).find((x)=>x.id===owner.member_id);
  identity.source_ids=unique([...(identity.source_ids??[]),'AKB15-S1713']);
  identity.membership_years_verified=unique([...(identity.membership_years_verified??[]),2016]).sort((a,b)=>a-b);
  identity.coverage_status_by_year??={};
  identity.membership_intervals_verified??=[];
  let interval=identity.membership_intervals_verified.find((x)=>x.activity_presence_at==='2016-12-08'&&(x.source_ids??[]).includes('AKB15-S1713'));
  if(!interval){interval={valid_from:null,valid_to:null,activity_presence_at:'2016-12-08',interval_type:'official post-event named 11th-anniversary participation; date-specific point only',source_ids:['AKB15-S1713'],verification_status:'officially named in 105-performer photo roster; no formal accession/departure or continuous interval inferred',scope:'One dated event point only.'};identity.membership_intervals_verified.push(interval);}
  const key=owner.member_id+'@2016';
  let y=yearMap.get(key);
  if(!y){
    const labels=identity.cohort_labels??[owner.source_cohort_label];
    const isEarly=labels.some((x)=>early.has(x));
    const legacy=kami8.has(owner.name_ja)?8:isEarly?5:2;
    y={member_id:owner.member_id,name_ja:owner.name_ja,year:2016,interval_source_ids:['AKB15-S1713'],preserved_evidence_record_ids:[],supporting_date_facts:[],
      cohort_label:labels[0]??owner.source_cohort_label,counted_topic_count:0,counted_topic_ids:[],generation:owner.source_generation,
      assigned_priority_groups:kami8.has(owner.name_ja)?['historical_kami8']:isEarly?['early_1_to_7_and_1_5']:[],
      reference_topic_count:legacy,required_topic_count:legacy,target_is_mandatory:false,
      coverage_status:'source_supported_date_specific_public_activity_year; no continuous interval inferred',
      assigned_target_status:'below_assigned_target_no_forced_search',id:key,cohort_labels:[...labels]};
    coverage.member_years.push(y);yearMap.set(key,y);
  }else{y.interval_source_ids=unique([...(y.interval_source_ids??[]),'AKB15-S1713']);}
  y.supporting_date_facts??=[];
  const factKey='2016-12-08|'+sharedTopic;
  if(!y.supporting_date_facts.some((x)=>x.fact_key===factKey)){
    y.supporting_date_facts.push({fact_type:'date_specific_public_activity_presence',date_value:'2016-12-08',source_ids:['AKB15-S1713'],claim_ids:['AKB15-C2349'],
      status:'Official post-event AKB48 notice names this participant among the 105 performers in the 11th-anniversary photo groups; a single public activity date only.',
      interpretation:separate?'One shared public-work topic; no per-segment role, formal membership boundary or continuous interval inferred.':'Same event already counted under the 16期 reveal topic; evidence enrichment only, not a second topic.',
      topic_group:sharedTopic,counts_as_separate_member_year_topic:separate,fact_key:factKey});
  }
  y.counted_topic_ids??=[];
  if(separate)y.counted_topic_ids=unique([...y.counted_topic_ids,sharedTopic]).sort();
  y.counted_topic_count=new Set(y.counted_topic_ids).size;
  const oldTarget=y.required_topic_count??y.reference_topic_count??2;
  y.assigned_target_status=y.counted_topic_count>=oldTarget?'meets_assigned_target':'below_assigned_target_no_forced_search';
  if(y.counted_topic_count>=oldTarget)y.coverage_status='meets_minimum_topic_target';
  else if(y.counted_topic_count>0&&y.coverage_status!=='source_supported_date_specific_public_activity_year; no continuous interval inferred')y.coverage_status='below_minimum_no_forced_followup';
  identity.coverage_status_by_year['2016']=y.coverage_status;
  const facts=rosterEvidenceMap.get(owner.member_id)??[];
  let ev=facts.find((x)=>x.fact_type==='date_specific_public_activity_presence'&&x.date_value==='2016-12-08');
  if(!ev){ev={member_id:owner.member_id,cohort_label:identity.cohort_labels?.[0]??owner.source_cohort_label,cohort_path_labels:identity.cohort_labels??[owner.source_cohort_label],
    fact_type:'date_specific_public_activity_presence',date_value:'2016-12-08',date_precision:'day',source_ids:['AKB15-S1713'],
    status:'Official post-event notice names this member among the 105 performers in the 11th-anniversary event photo groups.',
    interpretation:'One point date only; no formal join/departure date, continuous interval, per-segment stage role or player attendance inferred.',
    event_id:anniversaryId,topic_group:sharedTopic,counts_as_separate_member_year_topic:separate};
    roster.date_evidence.push(ev);facts.push(ev);rosterEvidenceMap.set(owner.member_id,facts);
  }else{ev.source_ids=unique([...(ev.source_ids??[]),'AKB15-S1713']);ev.event_id=anniversaryId;ev.topic_group=sharedTopic;ev.counts_as_separate_member_year_topic=separate;
    ev.interpretation=separate?'One point date only; supports one shared performance topic and no continuous interval.':'Same anniversary occurrence as existing 16期 reveal; evidence enrichment without a duplicate topic or continuous interval.';}
}
coverage.updated_at='2026-11-26';
coverage.counts.known_verified_member_year_records=coverage.member_years.length;
coverage.counts.member_years_meeting_assigned_topic_target=coverage.member_years.filter((x)=>x.counted_topic_count>=(x.required_topic_count??x.reference_topic_count??Infinity)).length;
coverage.counts.member_years_below_assigned_topic_target=coverage.member_years.length-coverage.counts.member_years_meeting_assigned_topic_target;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline=coverage.member_years.filter((x)=>x.counted_topic_count>=2).length;
roster.updated_at='2026-11-26';roster.counts.member_date_evidence_facts=roster.date_evidence.length;
const after=censusOf(coverage,memberEvents);
if(after.total.known_member_year_rows!==1376||after.duplicates.length)throw new Error('Post-H784 owner census must contain 1,376 unique known member-years.');
const after2016=after.years['2016'];
const minDelta=after.total.remaining_topic_assignments_to_floor-before.total.remaining_topic_assignments_to_floor;
const prefDelta=after.total.remaining_topic_assignments_to_preferred-before.total.remaining_topic_assignments_to_preferred;
const auditPath='data/research/2026-10-25-member-chronology/member-year-h784-2016-11th-anniversary-roster-audit.json';
const censusPath='data/research/2026-10-25-member-chronology/member-year-priority-census-h784.json';
const overlayPath='data/research/2026-10-25-member-chronology/member-year-overlay-rebase-h784.json';
const materialPath='data/research/2026-10-25-member-chronology/member-year-owner-target-materialization-h784.json';
const reportPath='docs/research/akb-2016-theater-11th-anniversary-roster-h784.md';
const qaPath='docs/qa/h784-report.md';
const h783Legacy={minimum:1323,preferred:2680,note:'Historical H783 census under an earlier general target map; retained without overwrite.'};
const censusArtifact={
  schema:'akb-member-year-priority-census-v1',id:'member-year-priority-census-h784',as_of:'2026-11-26',data_cutoff:coverage.data_cutoff,
  input_paths:[p.coverage,p.memberEvents,'data/research/2026-10-25-akb-milestones/member-priority-tiers.json'],
  target_policy:{early_1_to_7_and_1_5:{minimum:5,preferred:5},historical_kami8:{minimum:8,preferred:8,official_classification:false},all_other_unified_paths:{minimum:3,preferred:5}},
  count_method:'H647 union of member-year counted_topic_ids and explicitly counted central member-event topic_group; deduplicated by member identity/year.',
  full_member_year_denominator:null,overall_completion_percent:null,
  before_h784:{...before.total,annual:before.years,target_tiers:before.target_tiers},
  after_h784:{...after.total,annual:after.years,target_tiers:after.target_tiers},
  year_2016_delta:{before:before2016,after:after2016,known_rows_added:43,owner_topic_assignments_added:82,new_event_family_need:null,
    interpretation:'The 43 new point-year records enlarge the known lower bound; assignment slots are not unique event needs.'},
  complete_rows:after.rows,h783_historical_census:h783Legacy
};
const ownerAudit={method:'H647 exact union/dedup method',target_policy:censusArtifact.target_policy,full_member_year_denominator:null,overall_completion_percent:null,
  before_h784:before.total,after_h784:after.total,year_2016_before:before2016,year_2016_after:after2016,
  annual_before:before.years,annual_after:after.years,target_tiers_before:before.target_tiers,target_tiers_after:after.target_tiers,
  duplicate_identity_years_before:before.duplicates,duplicate_identity_years_after:after.duplicates,
  note:'Recorded member-year lower bounds only; not unique missing events or overall completion.'};
const audit={
  schema:'akb-2016-event-roster-crosswalk-audit-v1',id:'member-year-h784-2016-11th-anniversary-roster-audit',researched_at:'2026-11-26',
  event_id:anniversaryId,event_date:'2016-12-08',source_notice_published:'2016-12-10',
  source_ids:['AKB15-S1711','AKB15-S1713','AKB15-S2354'],claim_ids:['AKB15-C2348','AKB15-C2349'],
  prewrite_manifest:prewriteRoot+'/manifest.json',source_method:'Directly reopened AKB48 official 12/1 planned roster/tickets, 12/7 cast change, 12/10 after-event 105-person/18-group roster. No photo copied.',
  roster_count_reconciliation:{planned_12_01_count:106,'12_07_notice_names_absent':['小笠原茉由','濱松里緒菜'],'12_07_notice_named_replacement':'太田奈緒',final_official_count:105,groups:18,grouped_name_total:sourceRoster.length},
  identity_summary:{source_names:105,canonical:100,candidate_names:candidates.map((x)=>({name_ja:x.name_ja,ids:x.candidate_record_ids})),unmatched_names:unmatched.map((x)=>x.name_ja),
    existing_2016_canonical_year_rows:57,new_point_year_rows:43,existing_16th_reveal_rows_enriched:18,new_shared_topic_owner_links:82},
  canonical_roster_owner_ids:canonical.map((x)=>x.member_id).sort(),
  crosswalk_by_group:groups.map(([label,, ,names])=>({source_group_label:label,source_names:names.length,canonical:crosswalk.filter((x)=>x.source_group_label===label&&x.identity_status==='canonical_owner_link').length,
    candidate_names:crosswalk.filter((x)=>x.source_group_label===label&&x.identity_status==='candidate_identity_no_owner_link').map((x)=>x.name_ja),
    unmatched_names:crosswalk.filter((x)=>x.source_group_label===label&&x.identity_status==='unmatched_source_name_no_owner_link').map((x)=>x.name_ja)})),
  identity_crosswalk:crosswalk,owner_target_reconciliation:ownerAudit,
  boundaries:['One event-date point only; no continuous member interval inferred.','18 16期 rows remain under one reveal topic; same event is not counted twice.',
    'Three candidate and two unmatched names remain unlinked.','No full setlist, per-member stage segment, fan ticket result or attendance is inferred.',
    'Research only; no runtime content was added.']
};
const overlay={schema:'akb-member-year-overlay-rebase-v1',id:'member-year-overlay-rebase-h784',created_at:'2026-11-26',
  status:'bounded_2016_official_11th_anniversary_shared_roster_research_only',runtime_verified:false,prewrite_manifest:prewriteRoot+'/manifest.json',
  source_ids:['AKB15-S2354','AKB15-S1711','AKB15-S1713'],claim_ids:['AKB15-C2348','AKB15-C2349'],
  selected_topic:{event_id:anniversaryId,topic_id:sharedTopic,source_roster_names:105,canonical_identities:100,new_owner_links:82,
    existing_16th_rows_enriched:18,candidate_names_excluded:3,unmatched_names_excluded:2,one_shared_event_per_owner:true},
  member_year_delta:{before:1333,new_point_years:43,after:1376,continuous_intervals_added:0},
  target_policy:'H647 current 5/8/3-5 rules with indexed-plus-central topic union and dedup.',
  totals:{minimum_before:before.total.remaining_topic_assignments_to_floor,minimum_after:after.total.remaining_topic_assignments_to_floor,minimum_net_change:minDelta,
    preferred_before:before.total.remaining_topic_assignments_to_preferred,preferred_after:after.total.remaining_topic_assignments_to_preferred,preferred_net_change:prefDelta,
    year_2016_minimum_before:before2016.minimum_slots,year_2016_minimum_after:after2016.minimum_slots,
    year_2016_preferred_before:before2016.preferred_slots,year_2016_preferred_after:after2016.preferred_slots},
  h783_historical_census:{...h783Legacy,overwritten:false}};
const material={schema:'akb-member-year-owner-target-materialization-v1',id:'member-year-owner-target-materialization-h784',created_at:'2026-11-26',
  runtime_verified:false,owner_assignments_added:82,new_year_rows:43,existing_year_rows_with_new_topic:39,existing_16th_rows_evidence_only:18,
  candidate_links:0,unmatched_links:0,duplicate_same_event_links:0,
  minimum_slots_before:before.total.remaining_topic_assignments_to_floor,minimum_slots_after:after.total.remaining_topic_assignments_to_floor,
  preferred_slots_before:before.total.remaining_topic_assignments_to_preferred,preferred_slots_after:after.total.remaining_topic_assignments_to_preferred,
  year_2016_minimum_before:before2016.minimum_slots,year_2016_minimum_after:after2016.minimum_slots,
  year_2016_preferred_before:before2016.preferred_slots,year_2016_preferred_after:after2016.preferred_slots,
  owner_topic_id:sharedTopic,owner_links:Object.fromEntries(newOwners.map((x)=>[x.member_id,sharedTopic]))};

const validationDiffPath='output/h784/r15-diff-2026-11-26.json';
const historyRow={id:'H784',subject:'2016 AKB48劇場11周年公演105人正式具名出演名冊與共享工作交叉表',year_range:'2016-12-01/2016-12-11',
  source_ids:['AKB15-S1711','AKB15-S1713','AKB15-S2354'],claim_ids:['AKB15-C2348','AKB15-C2349'],claim_source:p.claims,
  research_status:'官方12/1預告、12/7變更及12/10事後名冊直接核對；105名中100 canonical、3 candidate、2 unmatched。新增82共享topics及43個2016單日人年；18個16期reveal row只補證據。',
  runtime_status:'reference_study_only',runtime_verified:false,partial_mechanism_verified:false,tested_engine:null,
  acceptance_contract:'一場周年公演只作一個共享事件；保留時段、地域、工作假期、抽選、票價與其後官方生写真資訊作未來分支參考。姓名和點日期有官方來源；候選／未匹配身份不綁個人。16期同一出演不重複計owner topic。不得推每段舞台角色、正式在籍區間、玩家入場或成員私人反應。未實作。',
  evidence:['AKB15-S1711','AKB15-S1713','AKB15-S2354','AKB15-C2348','AKB15-C2349',anniversaryId,auditPath,censusPath,reportPath,qaPath],
  known_member_year_rows_reconciled:1376,shared_event_families:1,source_roster_names:105,canonical_roster_identities:100,
  unresolved_candidate_names:3,unmatched_names:2,owner_assignments_added:82,member_year_rows_added:43,
  existing_16th_rows_enriched_without_duplicate_topic:18,group_event_records_added:0,group_event_records_enriched:2,
  minimum_deficit_slots_before:before.total.remaining_topic_assignments_to_floor,minimum_deficit_slots_after:after.total.remaining_topic_assignments_to_floor,
  minimum_deficit_slots_delta_after_minus_before:minDelta,preferred_deficit_slots_before:before.total.remaining_topic_assignments_to_preferred,
  preferred_deficit_slots_after:after.total.remaining_topic_assignments_to_preferred,preferred_deficit_slots_delta_after_minus_before:prefDelta,
  year_2016_minimum_before:before2016.minimum_slots,year_2016_minimum_after:after2016.minimum_slots,
  year_2016_preferred_before:before2016.preferred_slots,year_2016_preferred_after:after2016.preferred_slots,
  full_member_year_denominator:null,overall_completion_percent:null,runtime_moments_added:0,new_playable_events:0,
  validation_status:'pending',validation_diff:validationDiffPath};
history.rows.push(historyRow);history.counts.rows++;history.counts.checks++;history.counts.reference_study_only++;history.date='2026-11-26';
history.overall_completion_percentage=null;history.member_year_denominator=null;
const budgetRecord={id:'H784',status:'research_only_pending_cumulative_validator',year:2016,candidate_families_compared:1,
  selected_family:'AKB48劇場11周年特別記念公演105人具名出演名冊',sources_added:1,sources_reused:['AKB15-S1711','AKB15-S1713'],
  claims_added:2,group_events_added:0,group_events_enriched:2,source_named_roster_count:105,canonical_roster_identities:100,
  unresolved_candidates:3,unmatched_names:2,owner_links_added:82,member_event_rows_added:82,existing_member_event_rows_enriched:18,
  member_year_rows_added:43,roster_date_evidence_rows_added:82,year_2016_before:before2016,year_2016_after:after2016,
  minimum_deficit_slots_delta_after_minus_before:minDelta,preferred_deficit_slots_delta_after_minus_before:prefDelta,
  owner_target_rules:'H647 current 5/8/3-5 rules; exact indexed-plus-central topic union, deduplicated by member/year.',
  h783_historical_target_snapshot:{minimum:1323,preferred:2680,used_as_current:false},
  full_member_year_denominator:null,overall_completion_percent:null,runtime_verified:false,playable_events_added:0,
  validation:{status:'pending',command:'node scripts/validate-r15-research.mjs',baseline:'output/h783/r15-current-after-h783.json',current:null,diff:validationDiffPath}};
budget.latest_2016_11th_anniversary_roster_h784=budgetRecord;
const progressBody=[
'# H784｜2016年劇場11周年105人出演名冊與共享題材','',
'- **基線：**H783為2,217來源／2,339主張／1,660團體事件／5,908中央成員事件列／1,333已知人年。H783的1,323／2,680差額保留為舊目標口徑；現行owner gap改依H647。',
'- **本輪新增：**1官方來源、2主張；0團體事件新增、補充2筆既有公演記錄。105名來源姓名中100 canonical、3 candidate、2 unmatched；82個共享owner topics、43個2016單日人年；18個16期reveal rows只補證據。',
'- **實際驗證：**累積R15 validator待執行；H783基線478/666 PASS、188既有FAIL，驗後逐項對照。',
'- **缺口口徑：**H647目標為1–7期／1.5期5、研究用神8為8、其他統一身份路徑3底線／5偏好。新增人年會擴大已知下限，故指派格可增加；完整人年分母和整體完成率null。',
'- **執行狀態：**研究only；0 runtime changes、0 playable events；growth-0.90.0／moments v79／members v43／schema1凍結。',
'- **產物：**[研究稿](docs/research/akb-2016-theater-11th-anniversary-roster-h784.md)、[QA](docs/qa/h784-report.md)、[audit](data/research/2026-10-25-member-chronology/member-year-h784-2016-11th-anniversary-roster-audit.json)、[census](data/research/2026-10-25-member-chronology/member-year-priority-census-h784.json)、[prewrite](output/h784/prewrite-2026-11-26/manifest.json)。',
'- **下一步：**跑指定R15 validator並比較H783逐項結果；再由已索引單曲／榜單／solo／写真必納題材做bounded盤點。'
].join('\n');
const tasksBody=[
'# 最新任務 H784｜2016年劇場11周年105人事後名冊','',
'- [x] 核對官方12/1出演公告、12/7變更及12/10事後105人／18組名冊。',
'- [x] 建立105姓名交叉表：100 canonical、3 candidate及2 unmatched均分開處理。',
'- [x] 新增1官方來源、2限定主張；擴充同一周年事件，不新增重複group event。',
'- [x] 新增82共享member-event links、43個point-year；18個16期reveal列只補證據。',
'- [x] 按H647 current target rules重算缺口，保留H783數字為歷史口徑。',
'- [x] 保存研究、QA、audit、census、overlay、materialization及prewrite archive。',
'- [ ] 執行指定R15 validator並比較H783的既有狀態／原因。',
'- [ ] 保持runtime凍結；research-only不標作已實玩。'
].join('\n');
const handoffBody=[
'## H784 handoff｜2016年劇場11周年105人共享名冊','',
'- Official sources: 12/1 schedule/ticket roster S1711; 12/7 changes S2354/C2348; 12/10 final 105-name, 18-group roster S1713/C2349; ORICON same-day 16期 debut report already in corpus.',
'- One existing anniversary event enriched; no duplicate event. 105 unique source names = 100 canonical identities, 3 candidate identities and 2 unmatched names; last five remain without owner credit.',
'- Add 82 shared-topic member-event rows and 43 date-specific 2016 point-year rows. Enrich the existing 18 canonical 16期 debut rows; do not count same performance twice.',
'- Prewrite: output/h784/prewrite-2026-11-26/manifest.json, 23 files, SHA-256 checked.',
'- H783 1,323/2,680 stays historical. H784 recalculates with H647 current 5/8/3-5 tiers and union/dedup counting; full denominator and overall completion stay null.',
'- Runtime frozen growth-0.90.0 / moments v79 / members v43 / schema1. Runtime and playable events added: 0.',
'- Validation pending. Baseline output/h783/r15-current-after-h783.json is 478/666 PASS with 188 inherited FAIL. Run only node scripts/validate-r15-research.mjs and compare every prior check status/reason.',
'- Artifacts: '+[reportPath,qaPath,auditPath,censusPath,overlayPath,materialPath,prewriteRoot+'/manifest.json'].join('; ')
].join('\n');
const debugBody=[
'## H784 debug｜cumulative validator pending','',
'- H784 prewrite archive contains 23 input files; source/target file hashes checked before applying.',
'- New member-year rows are one-day 2016-12-08 activity points. Existing 16期 member rows are evidence-enriched without a second credit for the same show.',
'- Validator inherited H778–H783 gates must accept H784 as a descendant; keep H783 historic artifact checks and add one H784-specific row/census crosswalk check.',
'- Sole validation command: node scripts/validate-r15-research.mjs. No build, game, browser, unit, save, replay or simulation tests.',
'- Expected matrix: 619 rows / 618 checks / 525 gaps / 26 reference-only. Runtime remains frozen.'
].join('\n');
const sourceBody=[
'# H784 sources｜2016年劇場11周年出演名冊','',
'- **AKB15-S2354**：[AKB48官方｜12/8公演休演與出演變更](https://www.akb48.co.jp/news/detailpage/9404297)，2016-12-07；只錄公告名單變動。',
'- **重用AKB15-S1711**：[AKB48官方｜11周年預定出演名單與票務](https://www.akb48.co.jp/news/detailpage/9284637)，2016-12-01；計畫與申請路線，不證明玩家抽中。',
'- **擴充AKB15-S1713**：[AKB48官方｜105名與18組周年生写真名冊](https://www.akb48.co.jp/news/detailpage/9477124)，2016-12-10；本輪依原頁補錄全部組別。',
'- **AKB15-C2348/C2349**限定記錄公告變更與官方事後名冊；不推完整setlist、連續在籍或粉絲到場。',
'- 參見H784研究稿、QA及名冊審計；資料保持research-only。'
].join('\n');
const readmeBody=[
'## H784 最新研究進度','',
'2016年劇場11周年官方105人／18組名冊已交叉整理：100 canonical、3 candidate、2未匹配；新增82個共享owner題材及43個單日point-year，18個16期reveal列只補證據。H783舊目標口徑保留，本批另按H647目標重算。研究only、runtime不變、validator待跑。詳見[研究稿](docs/research/akb-2016-theater-11th-anniversary-roster-h784.md)及[QA](docs/qa/h784-report.md)。'
].join('\n');
appendBlock('PROGRESS.md','<!-- H784-STATUS-BEGIN -->','<!-- H784-STATUS-END -->',progressBody);
appendBlock('TASKS.md','<!-- H784-TASKS-BEGIN -->','<!-- H784-TASKS-END -->',tasksBody);
appendBlock('CODEX_HANDOFF.md','<!-- H784-HANDOFF-BEGIN -->','<!-- H784-HANDOFF-END -->',handoffBody);
appendBlock('DEBUG_HANDOFF.md','<!-- H784-DEBUG-BEGIN -->','<!-- H784-DEBUG-END -->',debugBody);
appendBlock('SOURCE_INVENTORY.md','<!-- H784-SOURCES-BEGIN -->','<!-- H784-SOURCES-END -->',sourceBody);
appendBlock('README.md','<!-- H784 README STATUS -->','<!-- /H784 README STATUS -->',readmeBody);

const report=[
'# H784｜2016年AKB48劇場11周年公演：105人具名名冊與共享工作索引','',
'## 基線 → 本輪新增 → 實際驗證 → 下一入口','',
'H783結束時已知人年下限1,333列；11周年資料原本只列18位16期成員初披露。本輪重開AKB48官方12/1預告、12/7變更及12/10事後名冊，後者列出18組、105人 → 新增1官方來源、2項限定主張，擴充同一場公演；100個canonical身份中57列原已存在、43列新增單日point-year，82人新增共享topic owner link，18位16期僅補證據 → 依H647現行目標重算，完整人年分母仍未知；累積驗證待跑，runtime未改 → 下一入口做已索引單曲、榜單、solo和写真必納項盤點，按量得出的剩餘事件need做2×比較、3×封頂。','',
'## 查證內容','',
'- 官方12/1公告安排公演於2016-12-08 18:30在AKB48劇場舉行，列票價、劇場抽選和合資格者的ロビーモニター再抽選；這是預告，不證明任何玩家抽中或到場。',
'- 官方12/7公告更新預定名單：小笠原茉由、濱松里緒菜不出演，太田奈緒代替濱松。資料只保留名單更動，不複製缺席原因。',
'- 官方12/10公告記載105名出演者拍攝集合照，並列18組姓名，合計105。',
'- 同期ORICON報道支持公演完成及16期首次公開亮相；不推每位成員演出相同段落、完整setlist或粉絲共同反應。',
'- 公演時間為平日18:30；票價及抽選可供未來工作／地域／收入分支參考，12/11起亦公告劇場出售周年生写真。這些不是強制消費路線。','',
'## 人名對照與去重','',
'105個來源姓名互異；100人連到canonical身份，3人保留candidate，2人未匹配。100人中57列原已有2016 point-year，43列新增2016-12-08單日點；18個16期reveal rows屬同一場公演，只擴充證據不重複計數。其他82人新增共享出演topic。沒有建立連續在籍區間、正式入籍日或逐曲出演名單。','',
'完整105姓名及個人交叉表見[名冊audit](../../data/research/2026-10-25-member-chronology/member-year-h784-2016-11th-anniversary-roster-audit.json)。','',
'## 目標與差額','',
'H783的1,323／2,680為保留的歷史快照；該批一般成員目標與H647後來的owner target不一致。本批依H647聯集與去重算法重算，使用1–7期／1.5期5、研究用神8 8、其餘統一路徑3底線／5偏好。新增43個已知point-year可能擴大topic指派格差額；這是已知範圍擴大，不代表研究倒退。詳細前後數字見[H784 census](../../data/research/2026-10-25-member-chronology/member-year-priority-census-h784.json)。獨立事件need、完整分母及整體完成率仍unknown/null。','',
'## 未來遊戲候選（未實作）','',
'未來可按當晚是否可請假、工作時段、交通距離、抽選資格和預算，讓本地玩家申請公演、輪班者延期、遠方玩家略過或在其後看到官方生写真消息。玩家亦可不買、不推任何成員。任何朋友轉述及玩家感受都屬虛構路徑，不是團體史實。','',
'## 來源','',
'- [AKB48官方｜出演名單與票務](https://www.akb48.co.jp/news/detailpage/9284637)（2016-12-01）',
'- [AKB48官方｜休演與出演變更](https://www.akb48.co.jp/news/detailpage/9404297)（2016-12-07）',
'- [AKB48官方｜105人周年照片名冊](https://www.akb48.co.jp/news/detailpage/9477124)（2016-12-10）',
'- [ORICON同期報道｜16期初披露](https://www.oricon.co.jp/news/2082710/full/)（2016-12-08）','',
'狀態：research-only，不代表runtime／存檔／replay／browser實玩。保留growth-0.90.0、moments v79、members v43、schema1凍結。'
].join('\n')+'\n';
const qa=[
'# H784 QA｜2016年劇場11周年105人共享名冊','',
'- [x] 直接核對12/1預告、12/7更動及12/10官方事後名冊，保持一場活動、不重複建事件。',
'- [x] 18組105個唯一姓名：100 canonical、3 candidate、2 unmatched。',
'- [x] 新增1來源、2主張、0新團體事件、2筆既有事件補充。',
'- [x] 新增82個owner links、43個point-year；18個16期reveal列只補證據。',
'- [x] 五個未解身份不建立canonical credit；沒有正式加入日、離隊日或連續在籍推論。',
'- [x] 依H647現行目標和union/dedup方式計算前後差額；完整分母與整體完成率null。',
'- [x] 研究only；runtime moments 0、playable events 0，沒有存檔/replay/browser或模擬驗收。','',
'## 累積研究驗證','',
'待執行 node scripts/validate-r15-research.mjs。比較基線為H783 478/666 PASS、188既有FAIL；執行後須逐項確認歷史狀態與原因不變，否則記錄實際差異。','',
'## 可接受界線','',
'官方名冊證明列名於105人公演集合照組，不證明每人出現於每個表演段落、完整setlist、粉絲購票結果或私人回應。'
].join('\n')+'\n';

const h784Budget={
  sources_added:1,claims_added:2,group_events_added:0,group_events_enriched:2,member_event_rows_added:82,
  owner_links_added:82,member_year_rows_added:43,existing_reveal_rows_enriched:18,roster_date_evidence_rows_added:82,
  runtime_verified:false,playable_events_added:0,minimum_slots_before:before.total.remaining_topic_assignments_to_floor,
  minimum_slots_after:after.total.remaining_topic_assignments_to_floor,preferred_slots_before:before.total.remaining_topic_assignments_to_preferred,
  preferred_slots_after:after.total.remaining_topic_assignments_to_preferred,full_member_year_denominator:null,overall_completion_percent:null};
historyRow.owner_target_method='H647 current owner target union/dedup; not H783 historical 2/3-map totals.';
budget.latest_2016_11th_anniversary_roster_h784={id:'H784',status:'research_only_pending_cumulative_validator',year:2016,
  candidate_families_compared:1,selected_family:'劇場11周年105人名冊',...h784Budget,
  source_ids:['AKB15-S2354','AKB15-S1711','AKB15-S1713'],claim_ids:['AKB15-C2348','AKB15-C2349'],
  target_delta_minimum: minDelta,target_delta_preferred:prefDelta,year_2016_before:before2016,year_2016_after:after2016,
  validation:{status:'pending',command:'node scripts/validate-r15-research.mjs',baseline:'output/h783/r15-current-after-h783.json',current:null,diff:'output/h784/r15-diff-2026-11-26.json'}};
summary.latest_research_batch='H784';
summary.sources=source.length;summary.claims=claims.length;summary.group_event_research_rows=events.length;
summary.member_event_candidates=memberEvents.length;summary.latest_batch_member_event_rows_added=82;
summary.known_verified_member_year_records=coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator=null;summary.member_date_evidence_facts=roster.counts.member_date_evidence_facts;
summary.history_matrix_rows=history.counts.rows;summary.history_matrix_checks=history.counts.checks;summary.history_matrix_gaps=history.counts.gap;
summary.history_matrix_gap=history.counts.gap;summary.history_matrix_reference_only=history.counts.reference_study_only;
summary.history_matrix_reference_study_only=history.counts.reference_study_only;
summary.h784={id:'H784',status:'research_only_waiting_for_validator',year:2016,source_ids:['AKB15-S2354','AKB15-S1711','AKB15-S1713'],
  claim_ids:['AKB15-C2348','AKB15-C2349'],sources_added:1,claims_added:2,group_events_added:0,group_events_enriched:2,
  source_roster_names:105,canonical_roster_identities:100,candidate_names_without_owner_link:3,unmatched_names_without_owner_link:2,
  owner_links_added:82,member_event_rows_added:82,member_year_rows_added:43,existing_16th_rows_enriched:18,
  known_member_year_rows_before:1333,known_member_year_rows_after:1376,
  minimum_slots_before:before.total.remaining_topic_assignments_to_floor,minimum_slots_after:after.total.remaining_topic_assignments_to_floor,
  preferred_slots_before:before.total.remaining_topic_assignments_to_preferred,preferred_slots_after:after.total.remaining_topic_assignments_to_preferred,
  full_member_year_denominator:null,overall_completion_percent:null,runtime_verified:false,playable_events_added:0,
  census:censusPath,audit:auditPath,report:reportPath,qa_report:qaPath,
  validation:{status:'pending',command:'node scripts/validate-r15-research.mjs',baseline:'output/h783/r15-current-after-h783.json',current:null,diff:validationDiffPath}};

write(p.sources,source);write(p.claims,claims);write(p.events,events);write(p.memberEvents,memberEvents);
write(p.coverage,coverage);write(p.roster,roster);write(p.summary,summary);write(p.history,history);write(p.budget,budget);
write(auditPath,audit);write(censusPath,censusArtifact);write(overlayPath,overlay);write(materialPath,material);
write(reportPath,report);write(qaPath,qa);
write('output/h784/h784-apply-summary.json',{sources:source.length,claims:claims.length,group_events:events.length,member_event_rows:memberEvents.length,
  known_member_year_rows:coverage.member_years.length,roster_date_evidence:roster.date_evidence.length,source_names:105,canonical:100,candidates:3,unmatched:2,
  new_owner_links:82,new_year_rows:43,reveal_rows_enriched:revealRows.length,matrix:history.counts,
  h647_owner_target_before:before.total,h647_owner_target_after:after.total,year_2016_before:before2016,year_2016_after:after2016});
console.log(JSON.stringify({status:'applied',sources:source.length,claims:claims.length,group_events:events.length,member_event_rows:memberEvents.length,
  known_member_year_rows:coverage.member_years.length,roster_date_evidence:roster.date_evidence.length,source_names:105,canonical:100,candidates:3,unmatched:2,
  new_owner_links:82,new_year_rows:43,reveal_rows_enriched:revealRows.length,matrix:history.counts,
  h647_minimum_before:before.total.remaining_topic_assignments_to_floor,h647_minimum_after:after.total.remaining_topic_assignments_to_floor,
  h647_preferred_before:before.total.remaining_topic_assignments_to_preferred,h647_preferred_after:after.total.remaining_topic_assignments_to_preferred,
  year_2016_before:before2016,year_2016_after:after2016},null,2));

