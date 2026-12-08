import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const today = '2026-11-26';
const prewrite = 'output/h814/prewrite-2026-11-26';
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, value) => { const t = resolve(root, p); mkdirSync(dirname(t), { recursive:true }); writeFileSync(t, value, 'utf8'); };
const putJson = (p, value) => put(p, JSON.stringify(value, null, 2) + '\n');
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex').toLowerCase();
const unique = (xs) => [...new Set(xs)];
const anchorInsertBefore = (path, anchor, block) => {
  const source = read(path);
  if (source.split(anchor).length !== 2) throw new Error(`${path}: insertion anchor must occur once: ${anchor}`);
  put(path, source.replace(anchor, block + anchor));
};
const anchorInsertAfter = (path, anchor, block) => {
  const source = read(path);
  if (source.split(anchor).length !== 2) throw new Error(`${path}: insertion anchor must occur once: ${anchor}`);
  put(path, source.replace(anchor, anchor + block));
};

const p = {
  sources:'data/research/2026-10-25-akb-milestones/sources.json',
  claims:'data/research/2026-10-25-akb-milestones/claims.json',
  events:'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents:'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage:'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster:'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix:'config/qa/history-interaction-matrix.json',
  summary:'output/r15-summary.json',
  validator:'scripts/validate-r15-research.mjs'
};
const docs = ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md','README.md'];
const changed = [...Object.values(p), ...docs];
if (existsSync(resolve(root, prewrite, 'manifest.json'))) throw new Error('H814 prewrite snapshot exists; refusing overwrite.');
mkdirSync(resolve(root, prewrite), { recursive:true });
const manifest = { id:'H814', created_at:today, files:[] };
for (const path of changed) {
  const bytes = readFileSync(resolve(root, path));
  const archive_name = path.replaceAll('/', '__');
  copyFileSync(resolve(root, path), resolve(root, prewrite, archive_name));
  manifest.files.push({ path, archive_name, sha256:sha(bytes), bytes:bytes.length });
}
putJson(prewrite + '/manifest.json', manifest);

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents);
const coverage = json(p.coverage), roster = json(p.roster), matrix = json(p.matrix), summary = json(p.summary);
const sourceId = 'AKB15-S1706', claimId = 'AKB15-C1735';
const eventId = 'akb-2016-sixth-kouhaku-completed-show';
const topic = 'akb_2016_sixth_kouhaku_shared_performance';
const source = sources.find(x => x.id === sourceId), claim = claims.find(x => x.id === claimId), event = events.find(x => x.id === eventId);
if (!source || !claim || !event || event.event_date !== '2016-12-15' || !event.source_ids.includes(sourceId) || !event.claim_ids.includes(claimId)) throw new Error('H814 must reuse the existing official roster source, claim and completed event.');
if (summary.h814_sixth_kouhaku_roster_crosswalk || matrix.research_design_notes?.some(x => x.id === 'H814') || memberEvents.some(x => x.id.startsWith('akb15-member-h814-'))) throw new Error('H814 has already been applied.');
if (coverage.member_years.length !== 1411 || memberEvents.length !== 6372 || summary.h813_yume_kouhaku_finalist_crosswalk?.status !== 'validated_research_index_only') throw new Error('H814 baseline differs from the validated H813 state.');

const red = ['大和田南那','宮崎美穂','田野優花','峯岸みなみ','柏木由紀','竹内美宥','横島亜衿','岩立沙穂','岡田彩花','北澤早紀','込山榛香','高橋朱里','坂口渚沙','谷川聖','舞木香純','吉川七瀬','永野芹佳','山田菜々美','倉野尾成美','田北香世子','阿部マリア','藤田奈那','大島涼花','木崎ゆりあ','馬嘉伶','飯野雅','大森美優','岡田奈々','小嶋真子','佐藤妃星','西野未姫','横山結衣','佐藤七海','岡部麟','小田えりな','大田奈緒','中野郁海'];
const white = ['入山杏奈','小笠原茉由','佐々木優佳里','谷口めぐ','中村麻里子','横山由依','市川愛美','篠崎彩奈','下口ひなな','中田ちさと','向井地美音','茂木忍','梅田綾乃','後藤萌咲','達家真姫宝','西川怜','山邊歩夢','伊豆田莉奈','千葉恵里','村山彩希','小栗有以','人見古都音','行天優莉奈','大家志津香','小嶋菜月','島崎遥香','中西智代梨','樋渡結依','相笠萌','久保怜音','島田晴香','鈴木まりや','野村奈央','武藤十夢','湯本亜美','加藤玲奈','高橋希良','田名部生来','福岡聖菜','渡辺麻友','川本紗矢','野澤玲奈','早坂つむぎ','長久玲奈','下尾みう'];
const sourceNames = [...red, ...white];
if (red.length !== 37 || white.length !== 45 || sourceNames.length !== 82 || new Set(sourceNames).size !== 82) throw new Error('Official PDF red/white roster must reconcile to 82 unique AKB48 source names.');
const leaderNames = ['柏木由紀','指原莉乃','倉野尾成美','古畑奈和','宮脇咲良','横山由依','中井りか','須藤凜々花'];
const identityByName = new Map();
for (const m of coverage.members) {
  if (!identityByName.has(m.name_ja)) identityByName.set(m.name_ja, []);
  identityByName.get(m.name_ja).push(m);
}
const candidateIds = new Map([['村山彩希','akb-candidate:13ki-murayama-yuiri'],['渡辺麻友','akb-candidate:g3-watanabe-mayu']]);
const forcedNameOnly = new Map([
  ['木崎ゆりあ','unresolved_name_only_spelling_variant_vs_木﨑ゆりあ'],
  ['大田奈緒','unresolved_name_only_spelling_variant_vs_太田奈緒'],
  ['達家真姫宝','unmatched_source_name_no_owner_link']
]);
const crosswalk = sourceNames.map(name => {
  const match = identityByName.get(name) ?? [];
  if (match.length === 1 && match[0].id.startsWith('akb-person:')) return { source_name_ja:name, member_id:match[0].id, identity_status:'exact_existing_canonical_identity', owner_credit:true };
  if (candidateIds.has(name) && match.length === 1 && match[0].id === candidateIds.get(name)) return { source_name_ja:name, member_id:match[0].id, identity_status:'provisional_candidate_identity_not_canonicalized', owner_credit:false };
  return { source_name_ja:name, member_id:null, identity_status:forcedNameOnly.get(name) ?? (match.length > 1 ? 'ambiguous_duplicate_name_no_owner_link' : 'unmatched_source_name_no_owner_link'), owner_credit:false };
});
const canonical = crosswalk.filter(x => x.identity_status === 'exact_existing_canonical_identity');
if (canonical.length !== 77 || crosswalk.filter(x => x.identity_status === 'provisional_candidate_identity_not_canonicalized').length !== 2 || crosswalk.filter(x => x.member_id === null).length !== 3) throw new Error(`H814 identity totals changed: canonical ${canonical.length}.`);

const beforeRows = structuredClone(memberEvents), beforeCoverage = structuredClone(coverage), beforeRoster = structuredClone(roster);
const existingOwners = new Map(memberEvents.filter(x => x.related_event_id === eventId && x.topic_group === topic).map(x => [x.member_id, x]));
const beforeOwnerOverlap = canonical.filter(x => existingOwners.has(x.member_id));
if (beforeOwnerOverlap.length !== 7) throw new Error(`Expected seven existing roster owner links; found ${beforeOwnerOverlap.length}.`);
const yearMap = new Map(coverage.member_years.map(x => [x.member_id + '@' + x.year, x]));
const profileById = new Map(coverage.members.map(x => [x.id, x]));
const rosterEvidenceIds = new Set(roster.date_evidence.filter(x => x.date_value === '2016-12-15' && x.source_ids?.includes(sourceId)).map(x => x.member_id));
const additions = [];
const pointYearIds = [];
const topicCreditIds = [];
const factKey = '2016-12-15|' + topic;
for (const entry of canonical) {
  const profile = profileById.get(entry.member_id);
  if (!profile || profile.name_ja !== entry.source_name_ja) throw new Error(`Canonical profile mismatch for ${entry.source_name_ja}.`);
  const key = entry.member_id + '@2016';
  let year = yearMap.get(key);
  if (!year) {
    if (entry.source_name_ja !== '小笠原茉由') throw new Error(`Unexpected missing 2016 member-year for ${entry.source_name_ja}.`);
    const labels = profile.cohort_labels ?? profile.cohort_memberships?.map(x => x.cohort_label).filter(Boolean) ?? [];
    const tier = labels.some(x => ['1期','2期','3期','4期','5期','6期','7期','1.5期'].includes(x)) ? 5 : 2;
    year = { member_id:entry.member_id, name_ja:entry.source_name_ja, year:2016, interval_source_ids:[sourceId], preserved_evidence_record_ids:[], supporting_date_facts:[],
      cohort_label:labels[0] ?? null, counted_topic_count:0, counted_topic_ids:[], generation:profile.generation ?? null,
      assigned_priority_groups:[], reference_topic_count:tier, required_topic_count:tier, target_is_mandatory:false,
      coverage_status:'source_supported_date_specific_public_activity_year; no continuous interval inferred',
      assigned_target_status:'below_assigned_target_no_forced_search', id:key, cohort_labels:labels };
    coverage.member_years.push(year); yearMap.set(key, year); pointYearIds.push(entry.member_id);
  }
  year.interval_source_ids = unique([...(year.interval_source_ids ?? []), sourceId]);
  year.supporting_date_facts ??= [];
  const newCredit = !(year.counted_topic_ids ?? []).includes(topic);
  if (newCredit) topicCreditIds.push(entry.member_id);
  if (!year.supporting_date_facts.some(x => x.fact_key === factKey)) year.supporting_date_facts.push({
    fact_type:'date_specific_public_activity_presence', date_value:'2016-12-15', topic_group:topic,
    source_ids:[sourceId], claim_ids:[claimId],
    status:'The official AKB48 event PDF lists this exact name in the red/white AKB48 participant roster; the source establishes a dated listed group-work role, not an individual highlight or physical attendance.',
    interpretation:newCredit ? 'One shared roster/performance topic only; no specific song, stage segment, ticket, viewing or continuous membership is inferred.' : 'Evidence link for a previously counted shared event topic; no duplicate member-year credit.',
    counts_as_separate_member_year_topic:newCredit, fact_key:factKey
  });
  year.counted_topic_ids = unique([...(year.counted_topic_ids ?? []), ...(newCredit ? [topic] : [])]).sort();
  year.counted_topic_count = year.counted_topic_ids.length;
  const target = year.required_topic_count ?? year.reference_topic_count ?? 2;
  year.assigned_target_status = year.counted_topic_count >= target ? 'meets_assigned_target' : 'below_assigned_target_no_forced_search';
  if (year.counted_topic_count >= target) year.coverage_status = 'meets_minimum_topic_target';
  else if (year.counted_topic_count > 0 && year.coverage_status !== 'source_supported_date_specific_public_activity_year; no continuous interval inferred') year.coverage_status = 'below_minimum_no_forced_followup';
  profile.source_ids = unique([...(profile.source_ids ?? []), sourceId]);
  profile.membership_years_verified = unique([...(profile.membership_years_verified ?? []),2016]).sort((a,b) => a-b);
  profile.coverage_status_by_year ??= {};
  profile.coverage_status_by_year['2016'] = year.coverage_status;
  profile.membership_intervals_verified ??= [];
  if (!profile.membership_intervals_verified.some(x => x.activity_presence_at === '2016-12-15' && x.source_ids?.includes(sourceId))) profile.membership_intervals_verified.push({
    valid_from:null, valid_to:null, activity_presence_at:'2016-12-15',
    interval_type:'official AKB48 event roster listing; one dated public-work point only', source_ids:[sourceId],
    verification_status:'The official event PDF lists this name in the AKB48 red/white roster; no formal accession, departure, performance segment, or continuous interval inferred.',
    scope:'One dated event roster point only. A planned/listed cast is not individual attendance evidence.'
  });
  if (!existingOwners.has(entry.member_id)) additions.push({ entry, year, profile, newCredit });
  if (!rosterEvidenceIds.has(entry.member_id)) {
    roster.date_evidence.push({ member_id:entry.member_id, cohort_label:(profile.cohort_labels ?? [])[0] ?? null, cohort_path_labels:profile.cohort_labels ?? [],
      fact_type:'date_specific_public_activity_presence', date_value:'2016-12-15', date_precision:'day', source_ids:[sourceId],
      status:'Official event roster PDF lists this canonical name among the 82 AKB48 red/white roster entries.',
      interpretation:'One date-specific listed public-work role only; not proof of physical presence, exact song/segment, year-round activity, or player access.',
      event_id:eventId, topic_group:topic, counts_as_separate_member_year_topic:newCredit });
    rosterEvidenceIds.add(entry.member_id);
  }
}
if (additions.length !== 70 || pointYearIds.length !== 1 || topicCreditIds.length !== 70) throw new Error(`H814 projected deltas mismatch: owners ${additions.length}, years ${pointYearIds.length}, topics ${topicCreditIds.length}.`);

const sourceNamesValid = new Set(sourceNames).size === 82;
source.retrieved_at = today; source.last_retrieval_attempt_at = today; source.current_retrieval_status = 'directly_reopened_2026-11-26';
source.observed_via = 'Directly reopened the official AKB48 PDF through the official URL/search index on 2026-11-26. PDF text lines 0-57 identify the event, Red/White captains/deputies, and 82 distinct AKB48 red/white roster names (37 Red, 45 White). Names are roster crosswalk evidence, not 82 individual highlights or proof of actual attendance.';
claim.claim += ' H814 directly reopened the official roster PDF and transcribed its 37 Red plus 45 White AKB48 participant names. These 82 names are the official AKB48 roster subset; the separate captain/deputy lines contain overlap and cross-group leaders. A roster listing is not an individually highlighted scene or player attendance.';
event.akb48_roster_crosswalk_h814 = {
  source_id:sourceId, claim_id:claimId, event_date:'2016-12-15', pdf_reopened_at:today,
  source_roster_count:82, source_roster_groups:{red:37,white:45}, red_names_ja:red, white_names_ja:white, source_names_ja:sourceNames,
  captains_and_deputies_names_ja:leaderNames,
  identity_crosswalk:crosswalk,
  counts:{canonical_identities:77, provisional_candidates_not_credited:2, unresolved_name_only:3, existing_owner_rows_reused:beforeOwnerOverlap.length,
    new_owner_rows_added:additions.length, new_member_year_rows_added:pointYearIds.length, existing_year_topic_credits_added:topicCreditIds.length - pointYearIds.length,
    new_unique_event_families:0, playable_events_added:0},
  interpretation:'One shared AKB48 event roster/work topic. Source roster inclusion is kept separate from the seven pre-existing event owners and two other named public roles (指原莉乃 as red deputy captain; 小嶋陽菜 as judge). The 82 names do not receive invented solo scenes, private dialogue or audience reactions. Candidate and name-only identities remain unlinked.'
};

for (const item of additions) {
  const e = item.entry, y = item.year;
  const tierLabels = y.cohort_labels ?? [];
  const early = tierLabels.some(x => ['1期','2期','3期','4期','5期','6期','7期','1.5期'].includes(x));
  const kami8 = (json('data/research/2026-10-25-akb-milestones/member-priority-tiers.json').historical_kami8.member_names_ja ?? []).includes(e.source_name_ja);
  memberEvents.push({
    id:'akb15-member-h814-sixth-kouhaku-roster-' + e.member_id.slice('akb-person:'.length), generation:y.generation ?? null,
    cohort:(y.cohort_labels ?? [y.cohort_label].filter(Boolean)).join('／'), member_id:e.member_id, member_name_ja:e.source_name_ja,
    event_date:'2016-12-15', known_since:'2016-12-15', kind:'official_2016_kouhaku_named_roster_shared_group_work',
    topic_group:topic, related_event_id:eventId, related_event_ids:[eventId], source_ids:[sourceId], claim_ids:[claimId],
    verification_status:'Official PDF exact-name roster crosswalk; one shared group-work topic only, without an independently reported individual highlight.',
    content_sensitivity:'public_group_roster; no private interaction, personal response or physical attendance inferred', member_year_counted:true,
    research_target_tier:kami8?'historical_kami8':early?'early_1_to_7_and_1_5':'general_member_year',
    participation_role:'官方紅／白組AKB48出演名單列名；未有獨立個人片段核實',
    playability:'research_only; source-backed group roster is not integrated into runtime or player encounter logic',
    date_precision:'Official roster PDF names the member for the 2016-12-15 event; the PDF publication date is not displayed.',
    scope_note:'A listed roster role is not proof of the individual’s physical attendance, an independently highlighted song/scene, a fan/player encounter, or year-round membership. No other member scene or fictional reaction is inferred.'
  });
}

const oldIds = new Set(beforeCoverage.member_years.map(x => x.id));
coverage.updated_at = today;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
roster.updated_at = today;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records += pointYearIds.length;
roster.counts.date_specific_presence_fact_count += roster.date_evidence.filter(x => x.date_value === '2016-12-15' && x.source_ids?.includes(sourceId) && !beforeRoster.date_evidence.some(y => y.member_id === x.member_id && y.date_value === x.date_value && y.source_ids?.includes(sourceId))).length;

const priorities = json('data/research/2026-10-25-akb-milestones/member-priority-tiers.json');
const kami8Set = new Set(priorities.historical_kami8.member_names_ja);
const earlySet = new Set(['1期','2期','3期','4期','5期','6期','7期','1.5期']);
const ownerTier = y => kami8Set.has(y.name_ja) ? {minimum:8,preferred:8} : (y.cohort_labels ?? []).some(x => earlySet.has(x)) ? {minimum:5,preferred:5} : {minimum:3,preferred:5};
const censusOf = (cov, ownerRows) => {
  const central = new Map();
  for (const row of ownerRows) {
    if (row.member_year_counted !== true || !row.member_id) continue;
    const year = Number(String(row.event_date ?? row.event_year ?? '').slice(0,4));
    if (!Number.isInteger(year)) continue;
    const key = `${row.member_id}@${year}`;
    if (!central.has(key)) central.set(key,new Set());
    central.get(key).add(row.topic_group ?? row.related_event_id ?? row.id);
  }
  const seen = new Set(), rows = [];
  for (const y of cov.member_years) {
    const key = `${y.member_id}@${y.year}`;
    if (seen.has(key)) throw new Error('Duplicate member-year key: ' + key);
    seen.add(key);
    const topics = new Set([...(y.counted_topic_ids ?? []), ...(central.get(key) ?? [])]);
    const tier = ownerTier(y);
    rows.push({id:key,name_ja:y.name_ja,year:y.year,count:topics.size,minimum:tier.minimum,preferred:tier.preferred,
      minimum_gap:Math.max(0,tier.minimum-topics.size),preferred_gap:Math.max(0,tier.preferred-topics.size)});
  }
  const total = {known_member_year_rows:rows.length, minimum_assignment_gap:rows.reduce((n,x)=>n+x.minimum_gap,0), preferred_assignment_gap:rows.reduce((n,x)=>n+x.preferred_gap,0),
    rows_below_minimum:rows.filter(x=>x.minimum_gap>0).length, rows_meeting_minimum:rows.filter(x=>x.minimum_gap===0).length, rows_meeting_preferred:rows.filter(x=>x.preferred_gap===0).length};
  const year2016=rows.filter(x=>x.year===2016).reduce((a,x)=>({known_member_year_rows:a.known_member_year_rows+1,minimum_assignment_gap:a.minimum_assignment_gap+x.minimum_gap,preferred_assignment_gap:a.preferred_assignment_gap+x.preferred_gap}),{known_member_year_rows:0,minimum_assignment_gap:0,preferred_assignment_gap:0});
  const beforeRows = rows.filter(x=>x.year===2016 && canonical.some(y=>y.member_id===x.id.split('@')[0]));
  return {total,year2016,rows,assignment_rows_crossed_minimum:beforeRows.filter(x=>x.minimum_gap===0).length};
};
const before = censusOf(beforeCoverage,beforeRows), after = censusOf(coverage,memberEvents);
if (before.total.known_member_year_rows !== 1411 || before.total.minimum_assignment_gap !== 1571 || before.total.preferred_assignment_gap !== 3063 || after.total.known_member_year_rows !== 1412) throw new Error('H814 census baseline/denominator changed unexpectedly.');
const minReduction = before.total.minimum_assignment_gap - after.total.minimum_assignment_gap;
const prefReduction = before.total.preferred_assignment_gap - after.total.preferred_assignment_gap;
const assignedTargetCrossings = coverage.member_years.filter(y => y.year===2016 && canonical.some(x=>x.member_id===y.member_id)).filter(y => {
  const old=beforeCoverage.member_years.find(x=>x.id===y.id); return old && old.counted_topic_count < (old.required_topic_count??old.reference_topic_count??Infinity) && y.counted_topic_count >= (y.required_topic_count??y.reference_topic_count??Infinity);
}).length;
const twoTopicCrossings = coverage.member_years.filter(y => y.year===2016 && canonical.some(x=>x.member_id===y.member_id)).filter(y => {
  const old=beforeCoverage.member_years.find(x=>x.id===y.id); return old && old.counted_topic_count<2 && y.counted_topic_count>=2;
}).length;
coverage.counts.member_years_meeting_assigned_topic_target = beforeCoverage.counts.member_years_meeting_assigned_topic_target + assignedTargetCrossings;
coverage.counts.member_years_below_assigned_topic_target = beforeCoverage.counts.member_years_below_assigned_topic_target + pointYearIds.length - assignedTargetCrossings;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = beforeCoverage.counts.member_years_with_at_least_two_topics_legacy_baseline + twoTopicCrossings;
const addedDateFacts = roster.date_evidence.length - beforeRoster.date_evidence.length;
if (addedDateFacts !== 70 || pointYearIds.length !== 1) throw new Error('H814 date evidence/member-year delta mismatch.');

matrix.research_design_notes ??= [];
matrix.research_design_notes.push({id:'H814',title:'2016年第6回AKB48紅白：官方AKB出演名冊共用題材交叉表',status:'official_roster_crosswalk_research_only',
  source_ids:[sourceId,'AKB15-S1707','AKB15-S1708'],claim_ids:[claimId],existing_event_ids:[eventId],existing_topic_group:topic,
  source_roster_names:82,canonical_identities:77,provisional_candidates_not_credited:2,unresolved_name_only:3,
  existing_owner_rows_reused:beforeOwnerOverlap.length,new_member_event_rows_added:additions.length,new_member_year_rows_added:pointYearIds.length,
   topic_credit_rows_added:topicCreditIds.length,existing_event_families_reused:1,new_event_families_added:0,
  playable_events_added:0,acceptance_rows_added:0,runtime_verified:false,prewrite_manifest:prewrite+'/manifest.json',
  note:'The roster is one shared group-work family, not 82 personal highlights. Existing owner rows remain; candidate/name-only rows receive no canonical credit. Source roster inclusion is not proof of physical attendance or a specific song/segment.'});

const audit = {schema:'akb-2016-sixth-kouhaku-roster-crosswalk-audit-h814-v1',id:'H814',created_at:today,status:'applied_pending_r15_research_validation',runtime_verified:false,
  event_id:eventId,event_date:'2016-12-15',source_id:sourceId,claim_id:claimId,source_pdf_url:source.url,source_reopened_at:today,
  source_roster:{red_names:red,white_names:white,captains_and_deputies:leaderNames,unique_akb48_member_names:82},identity_crosswalk:crosswalk,
  counts:{source_names:82,canonical_identities:77,provisional_candidates_not_credited:2,unresolved_name_only:3,existing_owner_rows_reused:beforeOwnerOverlap.length,
    member_event_rows_added:additions.length,member_year_rows_added:pointYearIds.length,existing_year_topics_added:topicCreditIds.length-pointYearIds.length,
    new_topic_credit_assignments:topicCreditIds.length,roster_date_evidence_rows_added:addedDateFacts,new_unique_event_families:0,playable_events:0,acceptance_rows:0},
  added_member_ids:additions.map(x=>x.entry.member_id).sort(),added_member_names_ja:additions.map(x=>x.entry.source_name_ja).sort(),
  point_year_member_ids_added:pointYearIds,assigned_target_crossings:assignedTargetCrossings,two_topic_threshold_crossings:twoTopicCrossings,
  census:{before:{...before.total,year_2016:before.year2016},after:{...after.total,year_2016:after.year2016},minimum_gap_reduction:minReduction,preferred_gap_reduction:prefReduction,
    full_member_year_denominator:null,overall_completion_percent:null},
  boundaries:['One shared group event/topic; no 82 independent personal stories.',
    'Official roster names are not proof of an individual highlight, physical attendance, fan exposure, or player access.',
    'No candidate or unresolved identity receives an owner link.',
    'The new 小笠原茉由 2016 row is one dated public roster point only, not continuous membership.',
    'No new central event family, playable event, acceptance row, runtime, save, replay, or UI change.']};

const budget = {schema:'member-year-priority-budget-h814-v1',id:'H814',as_of:today,status:'measured_roster_crosswalk_research_only',runtime_verified:false,
  baseline_h813:{known_member_year_rows:before.total.known_member_year_rows,minimum_assignment_gap:before.total.minimum_assignment_gap,preferred_assignment_gap:before.total.preferred_assignment_gap},
  h814_delta:{official_source_names:82,canonical_names:77,new_member_event_rows:additions.length,new_point_year_rows:pointYearIds.length,
    existing_member_year_topic_credits:topicCreditIds.length-pointYearIds.length,new_unique_topic_assignments:topicCreditIds.length,
    minimum_assignment_gap_reduction:minReduction,preferred_assignment_gap_reduction:prefReduction,assigned_target_crossings:assignedTargetCrossings,two_topic_crossings:twoTopicCrossings,
    event_families_added:0,event_families_reused:1,playable_events_added:0,acceptance_rows_added:0},
  after:{...after.total,year_2016:after.year2016},full_member_year_denominator:null,overall_completion_percent:null,
  note:'The current known-year subset and 2016 slice are lower-bound indexes. Assignment-gap reductions are not independent event counts or completion percentages.'};

const reportPath='docs/research/akb-2016-sixth-kouhaku-roster-crosswalk-h814.md';
const report=`# H814｜2016年第6回AKB48紅白：官方本部出演名冊交叉表\n\n## 基線 → 新增 → 驗證 → 下一個入口\n\nH813基線有1,411個已知member-year，minimum/preferred assignment gap為1,571/3,063；H425已記錄第6回活動，但只有9條有具名角色／場面owner rows。重開AKB48官方PDF後，分出紅組37名、白組45名，共82個不同本部名單姓名。精確canonical 77人，其中7條已有owner row沿用；新增70條共享活動owner連結，為原本沒有2016年列的小笠原茉由補一個2016-12-15點狀工作年，其餘69條接回既有年份。新增70條date-evidence，事件家族+0、runtime／playable／acceptance +0。\n\n目前已知人年1,411→${after.total.known_member_year_rows}；minimum gap ${before.total.minimum_assignment_gap}→${after.total.minimum_assignment_gap}（減${minReduction}），preferred gap ${before.total.preferred_assignment_gap}→${after.total.preferred_assignment_gap}（減${prefReduction}）。2016 known-year slice ${before.year2016.known_member_year_rows}→${after.year2016.known_member_year_rows}，minimum/preferred gap ${before.year2016.minimum_assignment_gap}/${before.year2016.preferred_assignment_gap}→${after.year2016.minimum_assignment_gap}/${after.year2016.preferred_assignment_gap}。完整member-year母數和全庫事件家族分母仍unknown，不能寫成完成率。\n\n## 來源名冊與身份邊界\n\n官方[出演成員PDF](https://www.akb48.co.jp/akb48_kouhaku_6th/member.pdf)於本輪直接重新開啟。它分列本部紅、白兩隊；同期ORICON報道記錄整場有國內五團共140名參賽者，但這不等於本部全員都獲具名個人描寫。[ORICON同夜報道](https://www.oricon.co.jp/news/2083076/full/)\n\n82個本部姓名逐一交叉：77 canonical、村山彩希與渡辺麻友2個provisional candidate不計、3個name-only保留（「木崎ゆりあ」對「木﨑ゆりあ」、「大田奈緒」對「太田奈緒」、以及尚未對到identity的達家真姫宝）。姓名variant不靠猜測合併。小笠原茉由的官方名單身份可對回既有canonical identity；因本索引原先沒有她的2016列，本批只新增一個具日期的點狀year fact，不推整年連續在籍。\n\n既有柏木由紀、中野郁海、横山由依、小栗有以、島崎遥香、久保怜音、加藤玲奈7條同topic owner rows不重複加；指原莉乃（紅組副隊長）與小嶋陽菜（審查員／公開演唱）仍保留原有具名角色列。官方名單列名只形成一項共用工作題材，不等同個別highlight、實際到場或玩家接觸。\n\n## 玩法研究用途與範圍\n\n這批資料適合將「看到公布名單／聽朋友說今晚跨隊紅白／錯過一晚／之後看重播或DVD／只記得特定公演曲」設計成共享團體事件的地域、排班、票務和延後記憶分支。它沒有把82人寫成82個專屬遭遇；表演片段只沿用H425已來源具名的少數例子。上述分支目前仍是研究方向，未接runtime。\n\n## 研究驗收\n\n- Machine crosswalk：data/research/2026-10-25-akb-milestones/akb-2016-sixth-kouhaku-roster-crosswalk-audit-h814.json\n- Member-year budget：data/research/2026-10-25-member-chronology/member-year-priority-budget-h814.json\n- Prewrite snapshot：${prewrite}/manifest.json\n- R15待跑；不得把研究索引寫成已實玩。\n`;
put(reportPath,report);
putJson('data/research/2026-10-25-akb-milestones/akb-2016-sixth-kouhaku-roster-crosswalk-audit-h814.json',audit);
putJson('data/research/2026-10-25-member-chronology/member-year-priority-budget-h814.json',budget);
put('docs/qa/h814-report.md',`# H814 QA｜第6回AKB48紅白名冊交叉表\n\n- **基線 → 新增 → 驗證 → 下一入口：**H813 1,411 known member-years、minimum/preferred gap 1,571/3,063 → 官方82名AKB本部紅白名冊，77 canonical、2 candidate withheld、3 name-only；70新owner rows、1點狀人年、69既有年新增topic、70日期證據 → R15 pending → 比對H813舊check tuples並驗H814名冊/年份差分。\n- **淨差：**minimum gap減${minReduction}至${after.total.minimum_assignment_gap}；preferred減${prefReduction}至${after.total.preferred_assignment_gap}。只新增1個共用團體題材覆蓋，不新增事件家族或82個獨立故事；整體分母unknown。\n- **凍結：**研究資料／索引；0.11、runtime、save、replay、UI和acceptance不變。未跑build/game/browser測試。\n`);

putJson(p.sources,sources); putJson(p.claims,claims); putJson(p.events,events); putJson(p.memberEvents,memberEvents);
putJson(p.coverage,coverage); putJson(p.roster,roster); putJson(p.matrix,matrix); putJson(p.summary,summary);

const h813CheckPath = p.validator;
let validator = read(h813CheckPath);
const h814Check = `  check('H814 crosswalks the 2016 sixth AKB48 Kouhaku official roster as one shared group-work topic', () => {
    const sources = readCurrent('data/research/2026-10-25-akb-milestones/sources.json');
    const claims = readCurrent('data/research/2026-10-25-akb-milestones/claims.json');
    const events = readCurrent('data/research/2026-10-25-akb-milestones/events.json');
    const rows = readCurrent('data/research/2026-10-25-akb-milestones/member-events.json');
    const coverage = readCurrent('data/research/2026-10-25-member-chronology/member-year-coverage.json');
    const roster = readCurrent('data/research/2026-10-25-member-chronology/member-roster-register.json');
    const matrix = readCurrent('config/qa/history-interaction-matrix.json');
    const audit = readCurrent('data/research/2026-10-25-akb-milestones/akb-2016-sixth-kouhaku-roster-crosswalk-audit-h814.json');
    const budget = readCurrent('data/research/2026-10-25-member-chronology/member-year-priority-budget-h814.json');
    const summary = readCurrent('output/r15-summary.json');
    const beforeDir = 'output/h814/prewrite-2026-11-26/';
    const bRows = readCurrent(beforeDir + 'data__research__2026-10-25-akb-milestones__member-events.json');
    const bCoverage = readCurrent(beforeDir + 'data__research__2026-10-25-member-chronology__member-year-coverage.json');
    const bRoster = readCurrent(beforeDir + 'data__research__2026-10-25-member-chronology__member-roster-register.json');
    const event = events.find(x => x.id === 'akb-2016-sixth-kouhaku-completed-show');
    const source = sources.find(x => x.id === 'AKB15-S1706');
    const claim = claims.find(x => x.id === 'AKB15-C1735');
    const added = rows.filter(x => x.id.startsWith('akb15-member-h814-'));
    const year = coverage.member_years.find(x => x.id === 'akb-person:444c4f2641bd@2016');
    const xwalk = audit.identity_crosswalk ?? [];
    const crosswalk = event?.akb48_roster_crosswalk_h814;
    const rosterRows = roster.date_evidence.filter(x => x.date_value === '2016-12-15' && x.source_ids?.includes('AKB15-S1706'));
    const h814Topic = 'akb_2016_sixth_kouhaku_shared_performance';
    requireValue(crosswalk?.source_roster_count === 82 && crosswalk.source_roster_groups?.red === 37 && crosswalk.source_roster_groups?.white === 45 && xwalk.length === 82 && new Set(xwalk.map(x => x.source_name_ja)).size === 82 && xwalk.filter(x => x.identity_status === 'exact_existing_canonical_identity' && x.owner_credit).length === 77 && xwalk.filter(x => x.identity_status === 'provisional_candidate_identity_not_canonicalized' && !x.owner_credit).length === 2 && xwalk.filter(x => x.member_id === null && !x.owner_credit).length === 3, 'H814 must preserve the official 82-name roster and explicitly withhold candidate/name-only identity links.');
    requireValue(source?.retrieved_at === '2026-11-26' && source?.last_retrieval_attempt_at === '2026-11-26' && source?.current_retrieval_status === 'directly_reopened_2026-11-26' && event?.event_date === '2016-12-15' && claim?.source_ids.includes('AKB15-S1706') && added.length === 70 && new Set(added.map(x => x.member_id)).size === 70 && added.every(x => x.topic_group === h814Topic && x.related_event_id === event.id && x.event_date === '2016-12-15' && x.member_year_counted === true && x.source_ids.includes('AKB15-S1706') && x.playability.startsWith('research_only')), 'H814 must add only seventy exact canonical roster links to the existing event/topic.');
    requireValue(year?.counted_topic_ids.includes(h814Topic) && year.counted_topic_count === new Set(year.counted_topic_ids).size && year.supporting_date_facts.some(x => x.fact_key === '2016-12-15|' + h814Topic) && rosterRows.length === bRoster.date_evidence.filter(x => x.date_value === '2016-12-15' && x.source_ids?.includes('AKB15-S1706')).length + 70 && coverage.member_years.length === bCoverage.member_years.length + 1 && coverage.counts.known_verified_member_year_records === bCoverage.counts.known_verified_member_year_records + 1, 'H814 must add one date-only 小笠原茉由 point-year and seventy new roster facts without implying a continuous interval.');
    requireValue(rows.length === bRows.length + 70 && budget.h814_delta?.new_unique_topic_assignments === 70 && audit.counts?.new_unique_event_families === 0 && audit.counts?.playable_events === 0 && audit.counts?.acceptance_rows === 0 && event.member_ids.length === 9 && event.member_names_ja.length === 9 && matrix.research_design_notes?.some(x => x.id === 'H814' && x.new_member_event_rows_added === 70 && x.new_member_year_rows_added === 1 && x.new_event_families_added === 0 && x.runtime_verified === false) && summary.h814_sixth_kouhaku_roster_crosswalk?.runtime_verified === false, 'H814 must keep the existing nine individually named event owners, add one shared roster topic, and remain research-only.');
  });
`;
const h813Anchor = "  check('H813 crosswalks the 2016 NHK final AKB48 selection roster without turning selection into attendance', () => {";
if (validator.split(h813Anchor).length !== 2) throw new Error('Cannot locate H813 insertion anchor.');
validator = validator.replace(h813Anchor, h814Check + h813Anchor);

// Descendant accounting for earlier source-roster checks: H814 adds 70 shared owner rows and one point-year.
const descendantReplacements = [
  ['+ h812Rows.length + h813Rows.length;', '+ h812Rows.length + h813Rows.length + memberEvents.filter((x) => x.id.startsWith(\'akb15-member-h814-\')).length;'],
  ['+ h812DescendantRows + h813OwnerRows && currentCoverage.member_years.length === beforeCoverage.member_years.length + 43 + h801DescendantMemberYears + h812DescendantMemberYears && currentRoster.date_evidence.length === beforeRoster.date_evidence.length + 82 + h801DateEvidenceFacts + h812DescendantDateFacts', '+ h812DescendantRows + h813OwnerRows + currentMemberEvents.filter((x) => x.id.startsWith(\'akb15-member-h814-\')).length && currentCoverage.member_years.length === beforeCoverage.member_years.length + 43 + h801DescendantMemberYears + h812DescendantMemberYears + 1 && currentRoster.date_evidence.length === beforeRoster.date_evidence.length + 82 + h801DateEvidenceFacts + h812DescendantDateFacts + 70'],
  ['+ rows.filter((x) => x.id.startsWith(\'akb15-member-h813-\')).length', '+ rows.filter((x) => x.id.startsWith(\'akb15-member-h813-\')).length + rows.filter((x) => x.id.startsWith(\'akb15-member-h814-\')).length']
];
for (const [a,b] of descendantReplacements) {
  if (!validator.includes(a)) throw new Error('Missing validator descendant-accounting expression: ' + a.slice(0,120));
  validator = validator.replaceAll(a,b);
}

// The H812 and H813 checks compare their own deltas to their own prewrite snapshots;
// add the independently measured H814 descendant deltas without changing those baselines.
validator = validator.replace(
  "    const h813Rows = currentRows.filter(x => x.id.startsWith('akb15-member-h813-'));\n    const h813AssignedTargetCrossings",
  "    const h813Rows = currentRows.filter(x => x.id.startsWith('akb15-member-h813-'));\n    const h814Audit = readCurrent('data/research/2026-10-25-akb-milestones/akb-2016-sixth-kouhaku-roster-crosswalk-audit-h814.json');\n    const h814Rows = currentRows.filter(x => x.id.startsWith('akb15-member-h814-'));\n    const h814PointYears = h814Audit.counts?.member_year_rows_added ?? 0;\n    const h814DateFacts = h814Audit.counts?.roster_date_evidence_rows_added ?? 0;\n    const h813AssignedTargetCrossings"
);
validator = validator.replaceAll('currentCoverage.counts.known_verified_member_year_records === bC.counts.known_verified_member_year_records + 34 && currentCoverage.member_years.length === bC.member_years.length + 34', 'currentCoverage.counts.known_verified_member_year_records === bC.counts.known_verified_member_year_records + 34 + h814PointYears && currentCoverage.member_years.length === bC.member_years.length + 34 + h814PointYears');
  validator = validator.replaceAll('currentCoverage.counts.member_years_meeting_assigned_topic_target === bC.counts.member_years_meeting_assigned_topic_target + h813AssignedTargetCrossings', 'currentCoverage.counts.member_years_meeting_assigned_topic_target === bC.counts.member_years_meeting_assigned_topic_target + h813AssignedTargetCrossings + (h814Audit.assigned_target_crossings ?? 0)');
  validator = validator.replaceAll('currentCoverage.counts.member_years_below_assigned_topic_target === bC.counts.member_years_below_assigned_topic_target + 34 - h813AssignedTargetCrossings', 'currentCoverage.counts.member_years_below_assigned_topic_target === bC.counts.member_years_below_assigned_topic_target + 34 + h814PointYears - h813AssignedTargetCrossings - (h814Audit.assigned_target_crossings ?? 0)');
  validator = validator.replaceAll('currentCoverage.counts.member_years_with_at_least_two_topics_legacy_baseline === bC.counts.member_years_with_at_least_two_topics_legacy_baseline + h813TwoTopicCrossings', 'currentCoverage.counts.member_years_with_at_least_two_topics_legacy_baseline === bC.counts.member_years_with_at_least_two_topics_legacy_baseline + h813TwoTopicCrossings + (h814Audit.two_topic_threshold_crossings ?? 0)');
validator = validator.replaceAll('currentRoster.counts.member_date_evidence_facts === bD.counts.member_date_evidence_facts + 34 && currentRoster.counts.known_date_presence_member_year_records === bD.counts.known_date_presence_member_year_records + 34 && currentRoster.counts.date_specific_presence_fact_count === bD.counts.date_specific_presence_fact_count + 34 && dateFacts.length === 34', 'currentRoster.counts.member_date_evidence_facts === bD.counts.member_date_evidence_facts + 34 + h814DateFacts && currentRoster.counts.known_date_presence_member_year_records === bD.counts.known_date_presence_member_year_records + 34 + h814PointYears && currentRoster.counts.date_specific_presence_fact_count === bD.counts.date_specific_presence_fact_count + 34 + h814DateFacts && dateFacts.length === 34');
validator = validator.replaceAll("rows.length === beforeRows.length + 14 && coverage.member_years.length === beforeYears.member_years.length && coverage.counts.known_verified_member_year_records === beforeYears.counts.known_verified_member_year_records", "rows.length === beforeRows.length + 14 + rows.filter(x => x.id.startsWith('akb15-member-h814-')).length && coverage.member_years.length === beforeYears.member_years.length + 1 && coverage.counts.known_verified_member_year_records === beforeYears.counts.known_verified_member_year_records + 1");
  validator = validator.replaceAll('coverage.counts.member_years_meeting_assigned_topic_target === beforeYears.counts.member_years_meeting_assigned_topic_target + 1 && coverage.counts.member_years_below_assigned_topic_target === beforeYears.counts.member_years_below_assigned_topic_target - 1 && coverage.counts.member_years_with_at_least_two_topics_legacy_baseline === beforeYears.counts.member_years_with_at_least_two_topics_legacy_baseline + 1', "coverage.counts.member_years_meeting_assigned_topic_target === beforeYears.counts.member_years_meeting_assigned_topic_target + 1 + (readCurrent('data/research/2026-10-25-akb-milestones/akb-2016-sixth-kouhaku-roster-crosswalk-audit-h814.json').assigned_target_crossings ?? 0) && coverage.counts.member_years_below_assigned_topic_target === beforeYears.counts.member_years_below_assigned_topic_target - 1 + 1 - (readCurrent('data/research/2026-10-25-akb-milestones/akb-2016-sixth-kouhaku-roster-crosswalk-audit-h814.json').assigned_target_crossings ?? 0) && coverage.counts.member_years_with_at_least_two_topics_legacy_baseline === beforeYears.counts.member_years_with_at_least_two_topics_legacy_baseline + 1 + (readCurrent('data/research/2026-10-25-akb-milestones/akb-2016-sixth-kouhaku-roster-crosswalk-audit-h814.json').two_topic_threshold_crossings ?? 0)");
if (validator === read(h813CheckPath)) throw new Error('H814 validator edits did not apply.');
put(h813CheckPath,validator);

const progressBlock = `<!-- H814-STATUS-BEGIN -->\n# H814｜2016年第6回AKB48紅白官方名冊交叉表\n\n- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H813已有1,411 known member-years、minimum/preferred gap 1,571/3,063；H425的本場已具9條具名角色owner → 官方PDF重新開啟，82個AKB本部名單姓名：77 canonical、2 provisional候選不計、3 name-only保留；新增70條共享owner links、1個小笠原茉由日期點狀人年、69個既有年新增topic credit、70個日期證據 → R15待跑，之後比較H813舊check tuples → 下一步回到有界年份family ledger；本批不新增事件家族。\n- **差額：**已知人年1,411→${after.total.known_member_year_rows}；minimum gap ${before.total.minimum_assignment_gap}→${after.total.minimum_assignment_gap}（−${minReduction}）；preferred ${before.total.preferred_assignment_gap}→${after.total.preferred_assignment_gap}（−${prefReduction}）。完整人年與全庫family分母維持unknown。\n- **矩陣／凍結：**新增1 research-design note，不增acceptance；0.11、runtime、save、replay及UI不變。\n<!-- H814-STATUS-END -->\n`;
anchorInsertBefore('PROGRESS.md','<!-- H813-STATUS-BEGIN -->',progressBlock);
anchorInsertBefore('TASKS.md','<!-- H813-TASKS-BEGIN -->',`<!-- H814-TASKS-BEGIN -->\n# H814｜2016年第6回AKB48紅白出演名冊交叉表\n\n- [x] 直接重開官方PDF，抄錄紅37／白45共82個不同AKB48名單姓名；分開隊長、副隊長名單。\n- [x] 對現有canonical/candidate身份：77 canonical、2 candidate withheld、3 name-only；不猜測木崎／木﨑、大田／太田，也不硬補達家真姫宝身份。\n- [x] 沿用同場既有7條owner rows；新增70條共用group-work owner rows，不造82個個人名場面。\n- [x] 為小笠原茉由加一個2016-12-15單日人年；追加總共70條source/date facts。\n- [x] 更新H784 priority census、QA、handoff與驗收矩陣research note；新增事件家族0、runtime/acceptance0。\n- [ ] 跑指定R15 validator，比對H813既有檢查狀態／原因並完成結果封存。\n<!-- H814-TASKS-END -->\n`);
anchorInsertBefore('CODEX_HANDOFF.md','<!-- H813-HANDOFF-BEGIN -->',`<!-- H814-HANDOFF-BEGIN -->\n## H814 handoff｜2016年第6回AKB紅白官方出演名冊\n\n- Reopened official PDF source AKB15-S1706 on 2026-11-26; list: red 37 + white 45 = 82 distinct AKB48 source names. Separately retain captains/deputies and the nine existing individually named event owners.\n- Crosswalk: 77 exact canonical identities, 2 provisional candidates withheld (村山彩希／渡辺麻友), 3 name-only unresolved (木崎ゆりあ／大田奈緒 spelling variants; 達家真姫宝 unmatched). Existing 7 roster-owner rows reused. New 70 rows; one date-only 小笠原茉由 2016 year, 69 existing-year topic credits.\n- H813 baseline 1,411 known years, minimum/preferred gap 1,571/3,063. H814 measured result: ${after.total.known_member_year_rows} years; gap ${after.total.minimum_assignment_gap}/${after.total.preferred_assignment_gap}; deltas −${minReduction}/−${prefReduction}; full denominator unknown.\n- One existing shared event family; 0 new central events, playable rows, acceptance rows or runtime changes. Research-only; R15 pending. Next: validate H813 tuples and resume bounded unique-family audit.\n<!-- H814-HANDOFF-END -->\n`);
anchorInsertBefore('DEBUG_HANDOFF.md','<!-- H813-DEBUG-BEGIN -->',`<!-- H814-DEBUG-BEGIN -->\n## H814 debug｜官方82名冊與既有少數highlight分開\n\n- Source S1706 directly reopened; lines 13–19 expose red 37 / white 45 AKB48 roster. 82 listed people are one shared group-work family, not 82 solo scenes.\n- 77 canonical mapped; two existing provisional candidates and three unresolved variants/name-only excluded from owner links. Seven existing same-topic rows retained. One point-year is added for 小笠原茉由 because the official dated roster supplies an activity point; no continuity inferred.\n- Validator H814 check added before H813. Earlier descendant checks are adjusted by H814 additive rows/point-year/date facts; H813 per-batch budget remains the historical pre-H814 snapshot. Research validation pending.\n<!-- H814-DEBUG-END -->\n`);
anchorInsertBefore('README.md','<!-- H813-README-BEGIN -->',`<!-- H814-README-BEGIN -->\n### H814研究索引｜2016年第6回AKB48紅白出演名冊\n\n官方PDF列出本部紅組37人、白組45人。77個canonical identity可安全對應，2個候選與3個來源姓名未綁身份；重用7條舊連結，新增70條共享團體工作owner links及1個點狀人年。此批不是82件個人事件或已接入玩法；R15待驗，整體分母unknown。詳見[研究稿](docs/research/akb-2016-sixth-kouhaku-roster-crosswalk-h814.md)。\n<!-- H814-README-END -->\n`);
anchorInsertAfter('SOURCE_INVENTORY.md','<!-- H813-SOURCE-END -->',`\n<!-- H814-SOURCE-BEGIN -->\n## H814 official roster reopen｜2016年第6回AKB紅白\n\n- AKB15-S1706／claim AKB15-C1735｜[AKB48官方出演成員PDF](https://www.akb48.co.jp/akb48_kouhaku_6th/member.pdf)，2026-11-26直接重開。PDF列出本部紅37、白45共82個不同名單姓名；隊長／副隊長另列且有重複或跨團身份。\n- ORICON同期報道稱五個國內團體共140人並記錄若干具名舞台片段；此數不能推成82位各自有獨立名場面。[ORICON](https://www.oricon.co.jp/news/2083076/full/)\n- H814交叉表77 canonical、2 candidate withheld、3 name-only；7個舊owner重用，新增70條同一shared event/topic row。新事件家族0。\n<!-- H814-SOURCE-END -->`);

summary.h814_sixth_kouhaku_roster_crosswalk = {status:'applied_pending_r15_validation',artifact:reportPath,audit:'data/research/2026-10-25-akb-milestones/akb-2016-sixth-kouhaku-roster-crosswalk-audit-h814.json',budget:'data/research/2026-10-25-member-chronology/member-year-priority-budget-h814.json',source:sourceId,claim:claimId,event:eventId,topic_group:topic,source_names:82,canonical_identities:77,provisional_candidates_not_credited:2,unresolved_name_only:3,existing_owner_rows_reused:7,owner_rows_added:70,member_year_rows_added:1,existing_year_topic_credits_added:69,new_topic_credit_assignments:70,roster_date_evidence_rows_added:70,new_event_families:0,playable_events_added:0,acceptance_rows_added:0,runtime_verified:false,minimum_assignment_gap_before:before.total.minimum_assignment_gap,minimum_assignment_gap_after:after.total.minimum_assignment_gap,minimum_assignment_gap_reduction:minReduction,preferred_assignment_gap_before:before.total.preferred_assignment_gap,preferred_assignment_gap_after:after.total.preferred_assignment_gap,preferred_assignment_gap_reduction:prefReduction,full_member_year_denominator:null,overall_completion_percent:null,r15_validation:{status:'pending'}};
putJson(p.summary,summary);
put(reportPath,report);
putJson('data/research/2026-10-25-akb-milestones/akb-2016-sixth-kouhaku-roster-crosswalk-audit-h814.json',audit);
putJson('data/research/2026-10-25-member-chronology/member-year-priority-budget-h814.json',budget);
console.log(JSON.stringify({status:'applied_pending_r15',source_names:82,canonical:77,candidates:2,unresolved:3,owners_added:additions.length,point_years:pointYearIds.length,topic_assignments:topicCreditIds.length,date_facts:addedDateFacts,minimum_gap_before:before.total.minimum_assignment_gap,minimum_gap_after:after.total.minimum_assignment_gap,preferred_gap_before:before.total.preferred_assignment_gap,preferred_gap_after:after.total.preferred_assignment_gap},null,2));
