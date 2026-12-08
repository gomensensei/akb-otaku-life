import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const today = '2026-11-26';
const prewrite = 'output/h813/prewrite-2026-11-26';
const readJson = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const writeJson = (p, value) => { const target = resolve(root, p); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, JSON.stringify(value, null, 2) + '\n', 'utf8'); };
const writeText = (p, value) => { const target = resolve(root, p); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, value, 'utf8'); };
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex').toLowerCase();
const unique = (values) => [...new Set(values)];
const anchorReplace = (path, anchor, replacement) => {
  const target = resolve(root, path); const source = readFileSync(target, 'utf8');
  if (source.split(anchor).length !== 2) throw new Error(`${path}: expected one insertion anchor ${anchor}`);
  writeFileSync(target, source.replace(anchor, replacement + anchor), 'utf8');
};

const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','TASKS.md','README.md','SOURCE_INVENTORY.md'];
const changedPaths = [...Object.values(paths), ...docs];

if (existsSync(resolve(root, prewrite, 'manifest.json'))) throw new Error('H813 prewrite snapshot already exists; refusing to overwrite it.');
mkdirSync(resolve(root, prewrite), { recursive: true });
const manifest = { id:'H813', created_at:today, files:[] };
for (const path of changedPaths) {
  const bytes = readFileSync(resolve(root, path));
  const archive_name = path.replaceAll('/', '__');
  copyFileSync(resolve(root, path), resolve(root, prewrite, archive_name));
  manifest.files.push({ path, archive_name, sha256:sha(bytes), bytes:bytes.length });
}
writeJson(prewrite + '/manifest.json', manifest);

const sources = readJson(paths.sources);
const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents);
const coverage = readJson(paths.coverage);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
const eventId = 'akb-2016-yume-kouhaku-final-48-selection';
const topic = 'akb_2016_yume_kouhaku_final_48_selection';
const sourceId = 'AKB15-S1662';
const claimId = 'AKB15-C1693';
const sourceNames = ['入山杏奈','大家志津香','大和田南那','岡田奈々','柏木由紀','加藤玲奈','川本紗矢','木崎ゆりあ','小嶋陽菜','小嶋真子','島崎遥香','峯岸みなみ','向井地美音','武藤十夢','村山彩希','横山由依','渡辺麻友'];
const canonicalByName = new Map([
  ['入山杏奈','akb-person:f8804114dac9'],['大家志津香','akb-person:87231df49b63'],['大和田南那','akb-person:e154c19fc42d'],
  ['岡田奈々','akb-person:3f9643b6390a'],['柏木由紀','akb-person:d05fc2cc24fd'],['加藤玲奈','akb-person:5ac014f3a16b'],
  ['川本紗矢','akb-person:3ce58544a023'],['小嶋陽菜','akb-person:d49b6f930135'],['小嶋真子','akb-person:bb28a665f56a'],
  ['島崎遥香','akb-person:952eeb36702b'],['峯岸みなみ','akb-person:268d09987699'],['向井地美音','akb-person:9ae91ffcbfd6'],
  ['武藤十夢','akb-person:be366f9cb57a'],['横山由依','akb-person:dcd620ed3005'],
]);
const candidateByName = new Map([['村山彩希','akb-candidate:13ki-murayama-yuiri'],['渡辺麻友','akb-candidate:g3-watanabe-mayu']]);
const crosswalk = sourceNames.map((name_ja) => {
  if (canonicalByName.has(name_ja)) return { source_name_ja:name_ja, member_id:canonicalByName.get(name_ja), identity_status:'exact_existing_canonical_identity', owner_credit:true };
  if (candidateByName.has(name_ja)) return { source_name_ja:name_ja, member_id:candidateByName.get(name_ja), identity_status:'provisional_candidate_identity_not_canonicalized', owner_credit:false };
  return { source_name_ja:name_ja, member_id:null, identity_status:'unresolved_name_only_spelling_variant_vs_existing_木﨑ゆりあ', owner_credit:false };
});
if (sourceNames.length !== 17 || canonicalByName.size !== 14 || candidateByName.size !== 2 || crosswalk.filter(x => x.member_id === null).length !== 1) throw new Error('H813 fixed source roster crosswalk totals changed.');

const source = sources.find((x) => x.id === sourceId);
const event = events.find((x) => x.id === eventId);
const claim = readJson(paths.claims).find((x) => x.id === claimId);
if (!source || !event || !claim || event.event_date !== '2016-12-29' || !event.source_ids.includes(sourceId) || !event.claim_ids.includes(claimId)) throw new Error('H813 must reuse the existing final-selection event, source and claim.');
if (memberEvents.some((x) => x.id.startsWith('akb15-member-h813-')) || matrix.research_design_notes?.some((x) => x.id === 'H813') || summary.h813_yume_kouhaku_finalist_crosswalk) throw new Error('H813 appears already applied.');

const baselineCounts = { sources:sources.length, claims:readJson(paths.claims).length, events:events.length, member_event_rows:memberEvents.length, known_member_year_rows:coverage.member_years.length, minimum_gap:null, preferred_gap:null };
const beforeMemberEvents = structuredClone(memberEvents);
const beforeCoverage = structuredClone(coverage);

source.retrieved_at = today;
source.last_retrieval_attempt_at = today;
source.current_retrieval_status = 'directly_reopened_2026-11-26';
source.observed_via = 'Directly reopened 2026-11-26. Lines 11, 18-23 name the final 48 from 342 members across the five domestic groups, report 460,856 ballots, state the 1-device/1-vote app wording, distinguish selection from 21:00 stage eligibility, and print all 17 AKB48 names. Ballots are not unique voters; the list is not attendance or individual voting evidence.';

event.akb48_finalist_crosswalk_h813 = {
  source_id:sourceId, claim_id:claimId, source_publication_date:'2016-12-29', source_total_final_selections:48,
  source_total_domestic_members:342, source_stated_akb48_selected_count:17, source_stated_akb48_applicant_pool:128,
  source_names_ja:sourceNames, canonical_crosswalk:crosswalk,
  interpretation:'ORICON reports 17 AKB48 members in the final selection list. This is a source-name roster/result crosswalk. It does not establish personal ballot submission, broadcast viewing, physical attendance, stage position, or uninterrupted membership.'
};

const coverageByKey = new Map(coverage.member_years.map((x) => [x.member_id + '@' + x.year,x]));
const additions = [];
const newTopicFacts = [];
for (const name of sourceNames) {
  const memberId = canonicalByName.get(name);
  if (!memberId) continue;
  const year = coverageByKey.get(memberId + '@2016');
  if (!year) throw new Error(`Missing known 2016 member-year for canonical finalist ${name}.`);
  if ((year.counted_topic_ids ?? []).includes(topic)) throw new Error(`H813 topic is already counted for ${name}.`);
  const factKey = `2016-12-29|${topic}`;
  const fact = {
    fact_type:'date_specific_public_selection_result', date_value:'2016-12-29', topic_group:topic,
    source_ids:[sourceId], claim_ids:[claimId], status:'ORICON’s final result list names this person among the 17 AKB48 selections from the domestic five-group result.',
    interpretation:'A dated selection-result listing only; it does not establish an individual vote, broadcast viewing, stage attendance, rank, or continuous AKB48 membership.',
    counts_as_separate_member_year_topic:true, fact_key:factKey
  };
  year.supporting_date_facts ??= [];
  if (!year.supporting_date_facts.some((x) => x.fact_key === factKey)) year.supporting_date_facts.push(fact);
  year.counted_topic_ids = unique([...(year.counted_topic_ids ?? []),topic]).sort();
  year.counted_topic_count = year.counted_topic_ids.length;
  const assignedTarget = year.required_topic_count ?? year.reference_topic_count ?? 2;
  year.assigned_target_status = year.counted_topic_count >= assignedTarget ? 'meets_assigned_target' : 'below_assigned_target_no_forced_search';
  newTopicFacts.push({ member_id:memberId, member_name_ja:name, before_topic_count:year.counted_topic_count - 1, after_topic_count:year.counted_topic_count, fact_key:factKey });
  additions.push({ name_ja:name, member_id:memberId, year, source_fact:fact });
}
if (additions.length !== 14 || new Set(additions.map(x => x.member_id)).size !== 14) throw new Error('H813 requires fourteen unique canonical AKB48 owner rows.');

for (const item of additions) {
  const y = item.year;
  const suffix = item.member_id.slice('akb-person:'.length);
  memberEvents.push({
    id:`akb15-member-h813-yume-kouhaku-finalist-${suffix}`, generation:y.generation ?? null,
    cohort:(y.cohort_labels ?? [y.cohort_label].filter(Boolean)).join('／'), member_id:item.member_id, member_name_ja:item.name_ja,
    event_date:'2016-12-29', known_since:'2016-12-29', kind:'yume_kouhaku_final_48_selection_shared_member_year_credit',
    topic_group:topic, related_event_id:eventId, related_event_ids:[eventId],
    source_ids:[sourceId], claim_ids:[claimId], verification_status:'ORICON’s contemporaneous final selection result explicitly names this member under AKB48; exact existing canonical identity crosswalk.',
    content_sensitivity:'public_result_roster; no private interaction or personal ballot inferred', member_year_counted:true,
    member_year_count_reason:'One shared 2016 final-selection result topic. Selection listing is not personal voting, broadcast viewing, stage attendance, or full-year membership evidence.',
    playability:'research_only; no player exposure, ballot, attendance, or outcome choice implemented',
    date_precision:'Contemporaneous ORICON result page published 2016-12-29; the list gives the final selection, not the live ranking.',
    scope_note:'The 17 AKB48 names are a subset of the source’s full 48 selections. Rank was revealed on 2016-12-31. Do not infer individual voting, access, physical attendance, or a private member-player relationship.'
  });
}

const targetTiers = readJson('data/research/2026-10-25-akb-milestones/member-priority-tiers.json');
const kami8 = new Set(targetTiers.historical_kami8.member_names_ja);
const early = new Set(['1期','2期','3期','4期','5期','6期','7期','1.5期']);
const ownerTier = (year) => {
  if (kami8.has(year.name_ja)) return { id:'historical_kami8', minimum:8, preferred:8 };
  if ((year.cohort_labels ?? []).some((x) => early.has(x))) return { id:'early_1_to_7_and_1_5', minimum:5, preferred:5 };
  return { id:'general_member_year', minimum:3, preferred:5 };
};
const censusOf = (cov, ownerRows) => {
  const central = new Map();
  for (const row of ownerRows) {
    if (row.member_year_counted !== true || !row.member_id) continue;
    const y = Number(String(row.event_date ?? row.event_year ?? '').slice(0,4));
    if (!Number.isInteger(y)) continue;
    const key = `${row.member_id}@${y}`;
    if (!central.has(key)) central.set(key,new Set());
    central.get(key).add(row.topic_group ?? row.related_event_id ?? row.id);
  }
  const rows = [];
  const seen = new Set();
  for (const y of cov.member_years) {
    const key = `${y.member_id}@${y.year}`;
    if (seen.has(key)) throw new Error('Duplicate member-year key in H813 census: ' + key);
    seen.add(key);
    const topics = new Set([...(y.counted_topic_ids ?? []),...(central.get(key) ?? [])]);
    const tier = ownerTier(y);
    rows.push({ id:key,name_ja:y.name_ja,year:y.year,tier:tier.id,count:topics.size,minimum:tier.minimum,preferred:tier.preferred,
      minimum_gap:Math.max(0,tier.minimum-topics.size),preferred_gap:Math.max(0,tier.preferred-topics.size) });
  }
  return { known_member_year_rows:rows.length, minimum_assignment_gap:rows.reduce((n,x)=>n+x.minimum_gap,0), preferred_assignment_gap:rows.reduce((n,x)=>n+x.preferred_gap,0),
    rows_below_minimum:rows.filter(x=>x.minimum_gap>0).length, rows_meeting_minimum:rows.filter(x=>x.minimum_gap===0).length,
    rows_meeting_preferred:rows.filter(x=>x.preferred_gap===0).length, annual_2016:rows.filter(x=>x.year===2016).reduce((a,x)=>({known_member_year_rows:a.known_member_year_rows+1,minimum_assignment_gap:a.minimum_assignment_gap+x.minimum_gap,preferred_assignment_gap:a.preferred_assignment_gap+x.preferred_gap}),{known_member_year_rows:0,minimum_assignment_gap:0,preferred_assignment_gap:0}), rows };
};
const before = censusOf(beforeCoverage,beforeMemberEvents);
const after = censusOf(coverage,memberEvents);
if (before.known_member_year_rows !== 1411 || before.minimum_assignment_gap !== 1574 || before.preferred_assignment_gap !== 3071) throw new Error('H813 baseline differs from the validated H812 census.');
if (after.known_member_year_rows !== 1411 || after.minimum_assignment_gap !== 1571 || after.preferred_assignment_gap !== 3063) throw new Error('H813 projected net coverage differs from expected 3/8 slot reduction.');
const minReduction = before.minimum_assignment_gap - after.minimum_assignment_gap;
const prefReduction = before.preferred_assignment_gap - after.preferred_assignment_gap;
const rowsCrossingMinimum = before.rows.filter(x=>x.minimum_gap>0).filter(x=>after.rows.find(y=>y.id===x.id)?.minimum_gap===0).length;
const assignedTargetCrossings = additions.filter(({year}) => { const old=beforeCoverage.member_years.find(x=>x.id===year.id); const target=old?.required_topic_count ?? old?.reference_topic_count ?? Infinity; return old && old.counted_topic_count < target && year.counted_topic_count >= target; }).length;
const twoTopicCrossings = additions.filter(({year}) => { const old=beforeCoverage.member_years.find(x=>x.id===year.id); return old && old.counted_topic_count < 2 && year.counted_topic_count >= 2; }).length;

coverage.updated_at = today;
coverage.counts.member_years_meeting_assigned_topic_target = beforeCoverage.counts.member_years_meeting_assigned_topic_target + assignedTargetCrossings;
coverage.counts.member_years_below_assigned_topic_target = beforeCoverage.counts.member_years_below_assigned_topic_target - assignedTargetCrossings;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = beforeCoverage.counts.member_years_with_at_least_two_topics_legacy_baseline + twoTopicCrossings;

const budget = {
  schema:'member-year-priority-budget-h813-v1', id:'H813', as_of:today, status:'verified-recalculation_research_only',
  purpose:'Bound the net member-year topic gain from the source-confirmed AKB48 subset of the 2016 NHK final selection. This measures assignment slots against the project planning targets, not event-family need or overall game completion.',
  inputs:[paths.coverage,paths.memberEvents,'data/research/2026-10-25-akb-milestones/member-priority-tiers.json','output/h812/r15-current-after-h812.json'],
  method:'Reproduce H784 censusOf: union coverage counted_topic_ids with explicitly counted central member-event topic_group, deduplicate per identity/year, apply 1期–7期/1.5期 floor/preferred 5/5, historical Kami8 8/8, general 3/5.',
  baseline:{known_member_year_rows:before.known_member_year_rows,minimum_assignment_gap:before.minimum_assignment_gap,preferred_assignment_gap:before.preferred_assignment_gap,year_2016:before.annual_2016},
  after:{known_member_year_rows:after.known_member_year_rows,minimum_assignment_gap:after.minimum_assignment_gap,preferred_assignment_gap:after.preferred_assignment_gap,year_2016:after.annual_2016},
  h813_delta:{source_names:17,canonical_owner_links:14,candidate_identities_not_credited:2,unresolved_name_only:1,new_member_event_rows:14,new_member_year_rows:0,new_unique_topic_assignments:14,
    minimum_assignment_gap_reduction:minReduction,preferred_assignment_gap_reduction:prefReduction,rows_crossing_minimum_target:rowsCrossingMinimum,
    assigned_legacy_target_rows_crossed:assignedTargetCrossings,legacy_two_topic_rows_crossed:twoTopicCrossings,
    full_member_year_denominator:null,unique_event_family_need:null},
  per_owner_topic_counts:newTopicFacts,
  full_member_year_denominator:null,overall_completion_percentage:null,runtime_verified:false,research_only:true,
  limitation:'The full person-year denominator and distinct event-family demand remain unknown. The 14 owner links represent one shared selection-result topic, not fourteen individual achievements.'
};

const audit = {
  schema:'akb-2016-yume-kouhaku-finalist-crosswalk-audit-h813-v1', id:'H813', created_at:today, data_cutoff:'2026-10-23',
  status:'source_backed_final_selection_member_crosswalk_research_only',
  source:{source_id:sourceId,claim_id:claimId,url:source.url,published_at:'2016-12-29',directly_reopened_at:today,source_level:'contemporaneous_result_reporting',source_lines:'ORICON lines 11, 18-23'},
  event:{event_id:eventId,event_date:'2016-12-29',topic_group:topic,related_live_rank_event_id:'akb-2016-yume-kouhaku-live-rank-reveal',separate_dates:true},
  counts:{source_akb48_names:17,exact_existing_canonical_identities:14,provisional_candidate_identities_not_credited:2,unresolved_name_only:1,existing_owner_rows_reused:0,new_member_event_rows:14,new_member_year_rows:0,new_unique_topic_credit_rows:14,new_roster_presence_facts:0,new_sources:0,new_claims:0,new_central_events:0,new_event_families:0,playable_events:0,acceptance_rows:0},
  source_names_ja:sourceNames,identity_crosswalk:crosswalk,
  candidate_identities:[{source_name_ja:'村山彩希',candidate_id:candidateByName.get('村山彩希')},{source_name_ja:'渡辺麻友',candidate_id:candidateByName.get('渡辺麻友')}],
  unresolved_name_only:[{source_name_ja:'木崎ゆりあ',existing_similar_spelling:'木﨑ゆりあ',resolution:'withheld; no exact canonical identity'}],
  new_owner_ids:additions.map(x=>`akb15-member-h813-yume-kouhaku-finalist-${x.member_id.slice('akb-person:'.length)}`).sort(),
  existing_related_owner_note:'島崎遥香 already has a 2016 graduation/departure topic row whose related_event_ids include the 12/31 live reveal. That row’s topic_group is her departure arc, not the 12/29 final-selection topic; H813 preserves it and adds one distinct shared selection topic row.',
  budget_artifact:'data/research/2026-10-25-member-chronology/member-year-priority-budget-h813.json',
  boundaries:['The source confirms final selection names, not personal voting, viewer access, or member physical presence.','Final selection on 12/29 and live ranking reveal on 12/31 remain separate dates and events.','The source list has 17 AKB48 names; two map only to provisional identities and one name remains unresolved.','The 14 resolved members share one selection-result topic; no individualized scene or private response is inferred.','Research only; no runtime or acceptance row added.'],
  prewrite_manifest:prewrite+'/manifest.json',validation:{status:'pending',validator:'node scripts/validate-r15-research.mjs',runtime_verified:false}
};

const note = {
  id:'H813',title:'2016 NHK「夢の紅白選抜」AKB48 final roster crosswalk',
  status:'source_backed_member_roster_crosswalk_research_only',source_ids:[sourceId,'AKB15-S1660','AKB15-S1664'],claim_ids:[claimId,'AKB15-C1696'],
  source_named_akb48_members:17,exact_canonical_identity_matches:14,provisional_candidate_refs_not_credited:2,unresolved_name_only:1,
  existing_related_rows_reused:0,new_member_event_rows_added:14,new_member_year_rows_added:0,new_unique_topic_credit_rows_added:14,
  minimum_assignment_gap_before:before.minimum_assignment_gap,minimum_assignment_gap_after:after.minimum_assignment_gap,minimum_assignment_gap_reduction:minReduction,
  preferred_assignment_gap_before:before.preferred_assignment_gap,preferred_assignment_gap_after:after.preferred_assignment_gap,preferred_assignment_gap_reduction:prefReduction,
  rows_crossing_minimum_target:rowsCrossingMinimum,playable_events_added:0,acceptance_rows_added:0,runtime_verified:false,
  physical_attendance_inferred:false,personal_ballot_inferred:false,full_member_year_denominator:null,overall_completion_percentage:null,
  audit_artifact:'data/research/2026-10-25-akb-milestones/akb-2016-yume-kouhaku-finalist-crosswalk-audit-h813.json',
  budget_artifact:'data/research/2026-10-25-member-chronology/member-year-priority-budget-h813.json'
};
matrix.research_design_notes.push(note);
if (matrix.research_budget_checkpoints?.some(x=>x.id==='H813')) throw new Error('H813 must not be added to research_budget_checkpoints.');

baselineCounts.minimum_gap = before.minimum_assignment_gap;
baselineCounts.preferred_gap = before.preferred_assignment_gap;
const reportPath = 'docs/research/akb-2016-yume-kouhaku-finalist-crosswalk-h813.md';
const research = `# H813｜2016年「夢の紅白選抜」AKB48 final roster crosswalk\n\n## 已核實的名單範圍\n\nORICON於2016-12-29列出NHK最終選出的48人，來源同時說明五團342名成員中以一般投票選出48位；報道列出AKB48 128人中的17名入選者。這個名單在12月29日只公布入選，並非12月31日直播排名。[ORICON同期報道](https://www.oricon.co.jp/news/2083875/full/)；企劃由紅白官方App及數據放送分段投票，並有「今年叶えた夢」介紹，與AKB年度總選有別。[共同通信系エンタメOVO](https://tvfan.kyodo.co.jp/news/topics/1079225)\n\n來源報道的票數為460,856票，不能當作獨立投票人數。來源列出AKB48的17個姓名：${sourceNames.join('、')}。本輪以現有chronology身份表精確對應14個canonical身份；村山彩希與渡辺麻友只對應 provisional candidate identity，沒有計入；「木崎ゆりあ」與現有「木﨑ゆりあ」字形不一致，本輪保留來源姓名，不作自動合併。\n\n## 成員年覆蓋的淨增量\n\n新增14條2016-12-29來源連結，全部共用一個「最終48人選出」topic；新增member-year列0、來源／claim／中央event 0。全庫已知人年維持${after.known_member_year_rows}。按H784同一套5／8／3–5題材槽算法，最低缺口${before.minimum_assignment_gap}→${after.minimum_assignment_gap}（減${minReduction}），偏好缺口${before.preferred_assignment_gap}→${after.preferred_assignment_gap}（減${prefReduction}）；0列跨過整體最低門檻。這些是已知人年assignment slots，並非整體完成率或仍欠幾個獨立歷史事件。\n\n島崎遥香舊owner row保留在畢業／離隊topic；雖然其related-event陣列提及12月31日揭榜，topic本身不是12月29日最終選拔。因此H813新增一條不同日期、不同shared topic的選拔結果連結，避免把兩個事件合併。來源名單只支持入選結果，不支持玩家投票、收看、成員本人到場、rank或連續在籍。\n\n## 遊戲內容的界線\n\nH418已為全團企劃建立夢想介紹、投票窗口、中間名單、最終48人、年齡時段、綵排與直播揭榜的研究設計。H813只把最終選拔名單中可唯一對應的AKB48成員接回年度索引，沒有另造14個個人事件，也沒有把固定結果改成玩家能改寫的賽果。新飯可由報道或朋友話題延後接觸；手機／家中電視／所在地域的可用性與個人投票仍未知，不能把研究圖稿當成已接入或已實玩流程。\n\n## 驗收入口\n\n- Machine crosswalk：\`data/research/2026-10-25-akb-milestones/akb-2016-yume-kouhaku-finalist-crosswalk-audit-h813.json\`\n- Net coverage budget：\`data/research/2026-10-25-member-chronology/member-year-priority-budget-h813.json\`\n- H813 prewrite manifest：\`${prewrite}/manifest.json\`\n- 狀態：研究驗證待跑；runtime／save／replay／UI／build／browser均未測。\n`;
writeText(reportPath,research);
writeJson('data/research/2026-10-25-akb-milestones/akb-2016-yume-kouhaku-finalist-crosswalk-audit-h813.json',audit);
writeJson('data/research/2026-10-25-member-chronology/member-year-priority-budget-h813.json',budget);

const qa = `# H813 QA｜2016 NHK「夢の紅白選抜」AKB48名單crosswalk\n\n- **基線 → 本輪新增 → 驗證 → 下一入口：**H812：6,358 member-event rows／1,411 known member-years／minimum-preferred gap 1,574／3,071 → ORICON final result列17個AKB48姓名；14 canonical credit、2 provisional候選不計、1 spelling-variant unresolved；新增14個owner/topic links、0人年／source／claim／event／playable／acceptance → R15待跑 → 用mandatory事件索引挑下一項淨新增覆蓋較高的年份／題材；整體member-year與family分母仍unknown。\n- **內容界線：**只記最終入選名單，不推玩家投票／收視／到場、成員rank（12/31才揭榜）或連續在籍；島崎遥香既有畢業topic列保留，H813另建獨立選拔topic。\n- **凍結：**history matrix acceptance列維持619／618 checks，無runtime；0.11、save及replay不變。本輪尚未跑指定研究驗證器。\n`;
writeText('docs/qa/h813-report.md',qa);

const progressBlock = `<!-- H813-STATUS-BEGIN -->\n# H813｜2016夢の紅白選抜AKB48名單crosswalk\n\n- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H812：6,358 member-event rows／1,411 known member-years／minimum-preferred gap 1,574／3,071 → ORICON最終名單17個AKB48姓名：14 canonical、2 candidate不計、1字形未解；新增14個日期限定owner及shared topic credit、0來源／claim／event／人年 → R15待跑 → 先完成H813驗收，再以mandatory事件與既有topic索引選下一項淨增量較高的題材。\n- **淨增量：**同H784 census，已知人年不變1,411；minimum gap減${minReduction}至${after.minimum_assignment_gap}，preferred gap減${prefReduction}至${after.preferred_assignment_gap}；0列跨最低目標。這不是遊戲完成率，完整人年及unique event-family分母unknown。\n- **驗收矩陣／凍結：**research_design_note新增1，acceptance維持619 rows／618 checks／0 runtime；H418已存在的七階段企劃不重複建立個人事件。0.11 runtime／save／replay／UI凍結未改，research-only。\n<!-- H813-STATUS-END -->\n`;
anchorReplace('PROGRESS.md','<!-- H812-STATUS-BEGIN -->',progressBlock);
anchorReplace('TASKS.md','<!-- H812-TASKS-BEGIN -->',`<!-- H813-TASKS-BEGIN -->\n# H813｜2016 NHK「夢の紅白選抜」AKB48入選者crosswalk\n\n- [x] 直接重開ORICON final result；核對AKB48 subset為17人並與五團342人／48名範圍分開。\n- [x] 交叉表：14 canonical owner、2 provisional candidate withheld、木崎ゆりあ字形差異保留name-only。\n- [x] 建立14條同一shared selection topic owner rows；member-year新增0，12/29選出與12/31揭榜分開。\n- [x] 以H784 census計淨增量：known years 1,411不變，minimum／preferred gap減${minReduction}／${prefReduction}；不加matrix checkpoint或acceptance row。\n- [ ] 執行指定R15 research validator，比對H812全部舊checks並完成交接。\n- [ ] 驗收後依mandatory event ledger挑高淨增量題材；保留完整人年及event-family分母unknown。\n<!-- H813-TASKS-END -->\n`);
anchorReplace('README.md','<!-- H812-README-BEGIN -->',`<!-- H813-README-BEGIN -->\n### H813研究索引｜2016「夢の紅白選抜」AKB48最終名單\n\nORICON列出17名AKB48最終入選姓名：14個現有canonical身份可連結、2個候選身份暫不計、1個字形不一致保留原名。新增14條同一選拔topic的成員年連結，未改名冊分母、事件或runtime。按H784題材槽計算minimum／preferred gap減3／8；R15驗收待跑，整體分母仍unknown，研究索引並非可玩功能。詳見[研究稿](docs/research/akb-2016-yume-kouhaku-finalist-crosswalk-h813.md)。\n<!-- H813-README-END -->`);
anchorReplace('SOURCE_INVENTORY.md','<!-- H812-SOURCE-BEGIN -->',`<!-- H813-SOURCE-BEGIN -->\n## H813 contemporaneous source recheck｜2016 NHK最終48名單\n\n- AKB15-S1662／claim AKB15-C1693｜[ORICON同期最終結果報道](https://www.oricon.co.jp/news/2083875/full/)，2016-12-29；於2026-11-26重開。AKB48 17/128、五團342人中選48；來源列17個AKB48姓名並說明部分名次於12/31直播才揭曉。460,856是報道票數，不是已核實唯一投票者。\n- 重用既有source／claim／event；新增14 canonical member-owner links及1 research design note，無新source／claim／event／acceptance/playable row。\n- 共通信源：[エンタメOVO／共同通信系](https://tvfan.kyodo.co.jp/news/topics/1079225)記錄夢想介紹及App／數據放送分階段，與AKB年度總選不同；[日刊スポーツ](https://www.nikkansports.com/entertainment/akb48/news/1759515.html)記錄12/31山本彩第1、指原莉乃第2、島崎遥香第3及具名成員個人反應。\n<!-- H813-SOURCE-END -->`);
anchorReplace('CODEX_HANDOFF.md','<!-- H812-HANDOFF-BEGIN -->',`<!-- H813-HANDOFF-BEGIN -->\n## H813 handoff｜2016「夢の紅白選抜」AKB48 final roster crosswalk\n\n- Baseline H812: 6,358 owner rows / 1,411 known member-years / minimum-preferred assignment gap 1,574 / 3,071; matrix 619 rows / 618 checks; runtime frozen at 0.11.\n- ORICON final list reopened 2026-11-26. 17 AKB source names: 14 exact canonical identities, 2 provisional candidates withheld, one 木崎／木﨑 spelling-only unresolved. 14 new owner rows share one 2016-12-29 final-selection topic; no new member-year, source, claim, event, event family, playable or acceptance row. Preserve 島崎遥香’s distinct departure-topic row even though its related-event list mentions the 12/31 reveal.\n- Net census H784 method: minimum gap 1,574→1,571 (−3); preferred 3,071→3,063 (−8); zero rows cross project minimum. Denominators and overall completion remain null.\n- Source facts: 342 domestic five-group members / 48 finalists; AKB subset 17/128; 460,856 reported ballots are not unique-voter count. Distinguish 12/29 selection from 12/31 live rank reveal.\n- **Next action:** run node scripts/validate-r15-research.mjs only; compare all H812 name/status/reason tuples; save H813 delta and finalized QA. No build/game/browser/save/replay tests.\n<!-- H813-HANDOFF-END -->`);
anchorReplace('DEBUG_HANDOFF.md','<!-- H812-DEBUG-BEGIN -->',`<!-- H813-DEBUG-BEGIN -->\n## H813 debug｜已知最終名單與避免誤合併\n\n- Source S1662 lines 11,18–23 lists AKB 17/128 in the five-group 48-member result. Exact-name canonical mapping is 14; provisional 村山彩希／渡辺麻友 are not credited, 木崎ゆりあ is not silently normalized to 木﨑ゆりあ.\n- 島崎遥香 has an existing owner whose topic is her graduation arc and whose related-event list includes 12/31 live reveal. It is not the 12/29 final-selection topic; H813 adds a distinct shared-topic row, preserving both.\n- Do not label final-selection row as attendance, personal vote, rank, viewing, or year-round membership. H418 already owns the seven-stage research draft.\n- H813 prewrite snapshot is output/h813/prewrite-2026-11-26/manifest.json; R15 pending. Runtime, save, replay, UI and 0.11 remain untouched.\n<!-- H813-DEBUG-END -->`);

const summaryFields = {
  status:'applied_pending_r15_research_validation',
  artifact:reportPath,
  audit:'data/research/2026-10-25-akb-milestones/akb-2016-yume-kouhaku-finalist-crosswalk-audit-h813.json',
  source:sourceId, claim:claimId, event:eventId, topic_group:topic,
  source_names:17,canonical_identities:14,provisional_candidates_not_credited:2,unresolved_name_only:1,
  owner_rows_added:14,member_year_rows_added:0,topic_credit_rows_added:14,
  playable_events_added:0,acceptance_rows_added:0,runtime_verified:false,
  minimum_assignment_gap_before:before.minimum_assignment_gap,minimum_assignment_gap_after:after.minimum_assignment_gap,minimum_assignment_gap_reduction:minReduction,
  preferred_assignment_gap_before:before.preferred_assignment_gap,preferred_assignment_gap_after:after.preferred_assignment_gap,preferred_assignment_gap_reduction:prefReduction,
  full_member_year_denominator:null,overall_completion_percentage:null,priority_budget_artifact:'data/research/2026-10-25-member-chronology/member-year-priority-budget-h813.json',
  r15_validation:{status:'pending'}
};
summary.h813_yume_kouhaku_finalist_crosswalk = summaryFields;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_date_evidence_facts = summary.member_date_evidence_facts;

const validatorPath = paths.validator;
let validator = readFileSync(resolve(root,validatorPath),'utf8');
const h812Anchor = "    const h812DescendantDateFacts = currentRoster.date_evidence.filter((x) => x.date_value === '2014-06-07' && x.source_ids?.includes('AKB15-S1021')).length;";
if (validator.split(h812Anchor).length !== 2) throw new Error('Cannot locate H812 validator descendant-count anchor.');
validator = validator.replace(h812Anchor,h812Anchor+"\n    const h813OwnerRows = currentMemberEvents.filter((x) => x.id.startsWith('akb15-member-h813-')).length;");
const h784Anchor = '+ h804DescendantRows + h812DescendantRows && currentCoverage.member_years.length';
if (validator.split(h784Anchor).length !== 2) throw new Error('Cannot locate H784 descendant member-event count formula.');
validator = validator.replace(h784Anchor,'+ h804DescendantRows + h812DescendantRows + h813OwnerRows && currentCoverage.member_years.length');
const old6319 = "6319 + rows.filter((x) => x.id.startsWith('akb15-member-h812-')).length";
if (validator.split(old6319).length !== 5) throw new Error('Expected four inherited H806-H809 roster descendant equations.');
validator = validator.replaceAll(old6319,old6319+" + rows.filter((x) => x.id.startsWith('akb15-member-h813-')).length");
const old6324 = "6324 + rows.filter((x) => x.id.startsWith('akb15-member-h812-')).length";
if (validator.split(old6324).length !== 2) throw new Error('Expected H810 descendant row equation and its H812 count.');
validator = validator.replace(old6324,old6324+" + rows.filter((x) => x.id.startsWith('akb15-member-h813-')).length");
const h813Check = `  check('H813 crosswalks the 2016 NHK final AKB48 selection roster without turning selection into attendance', () => {\n    const sources = readCurrent('data/research/2026-10-25-akb-milestones/sources.json');\n    const claims = readCurrent('data/research/2026-10-25-akb-milestones/claims.json');\n    const events = readCurrent('data/research/2026-10-25-akb-milestones/events.json');\n    const rows = readCurrent('data/research/2026-10-25-akb-milestones/member-events.json');\n    const coverage = readCurrent('data/research/2026-10-25-member-chronology/member-year-coverage.json');\n    const matrix = readCurrent('config/qa/history-interaction-matrix.json');\n    const budget = readCurrent('data/research/2026-10-25-member-chronology/member-year-priority-budget-h813.json');\n    const audit = readCurrent('data/research/2026-10-25-akb-milestones/akb-2016-yume-kouhaku-finalist-crosswalk-audit-h813.json');\n    const summary = readCurrent('output/r15-summary.json');\n    const beforeRows = readCurrent('output/h813/prewrite-2026-11-26/data__research__2026-10-25-akb-milestones__member-events.json');\n    const beforeYears = readCurrent('output/h813/prewrite-2026-11-26/data__research__2026-10-25-member-chronology__member-year-coverage.json');\n    const beforeSources = readCurrent('output/h813/prewrite-2026-11-26/data__research__2026-10-25-akb-milestones__sources.json');\n    const beforeClaims = readCurrent('output/h813/prewrite-2026-11-26/data__research__2026-10-25-akb-milestones__claims.json');\n    const beforeEvents = readCurrent('output/h813/prewrite-2026-11-26/data__research__2026-10-25-akb-milestones__events.json');\n    const beforeMatrix = readCurrent('output/h813/prewrite-2026-11-26/config__qa__history-interaction-matrix.json');\n    const event = events.find(x => x.id === 'akb-2016-yume-kouhaku-final-48-selection');\n    const source = sources.find(x => x.id === 'AKB15-S1662');\n    const claim = claims.find(x => x.id === 'AKB15-C1693');\n    const added = rows.filter(x => x.id.startsWith('akb15-member-h813-'));\n    const h813Topic = 'akb_2016_yume_kouhaku_final_48_selection';\n    const years = coverage.member_years.filter(x => x.year === 2016 && added.some(y => y.member_id === x.member_id));\n    const namedRoster = audit.source_names_ja ?? [];\n    const statuses = audit.identity_crosswalk ?? [];\n    const allOwnersValid = added.length === 14 && new Set(added.map(x => x.member_id)).size === 14 && added.every(x => x.member_id.startsWith('akb-person:') && x.topic_group === h813Topic && x.related_event_id === event?.id && x.event_date === '2016-12-29' && x.member_year_counted === true && x.source_ids.includes('AKB15-S1662') && x.claim_ids.includes('AKB15-C1693') && x.playability.startsWith('research_only'));\n    const yearsValid = years.length === 14 && years.every(x => x.counted_topic_ids.includes(h813Topic) && x.counted_topic_count === new Set(x.counted_topic_ids).size && x.supporting_date_facts.some(f => f.fact_key === '2016-12-29|' + h813Topic && f.fact_type === 'date_specific_public_selection_result' && f.counts_as_separate_member_year_topic === true));\n    const sourceNamesValid = namedRoster.length === 17 && new Set(namedRoster).size === 17 && statuses.filter(x => x.identity_status === 'exact_existing_canonical_identity' && x.owner_credit).length === 14 && statuses.filter(x => x.identity_status === 'provisional_candidate_identity_not_canonicalized' && !x.owner_credit).length === 2 && statuses.filter(x => x.member_id === null && !x.owner_credit).length === 1 && statuses.find(x => x.source_name_ja === '木崎ゆりあ')?.member_id === null;\n    requireValue(sourceNamesValid && event?.event_date === '2016-12-29' && event?.akb48_finalist_crosswalk_h813?.source_id === 'AKB15-S1662' && event.akb48_finalist_crosswalk_h813.source_stated_akb48_selected_count === 17 && source?.retrieved_at === '2026-11-26' && source?.last_retrieval_attempt_at === '2026-11-26' && source?.current_retrieval_status === 'directly_reopened_2026-11-26' && claim?.event_date === '2016-12-29', 'H813 must preserve the exact source-reported 17-name AKB subset, cautious identity crosswalk and dated final selection.');\n    requireValue(allOwnersValid && yearsValid && rows.length === beforeRows.length + 14 && coverage.member_years.length === beforeYears.member_years.length && coverage.counts.known_verified_member_year_records === beforeYears.counts.known_verified_member_year_records && added.some(x => x.member_name_ja === '島崎遥香') && rows.some(x => x.member_name_ja === '島崎遥香' && x.topic_group === 'akb_2016_shimazaki_departure_and_graduation' && x.related_event_ids?.includes('akb-2016-yume-kouhaku-live-rank-reveal')), 'H813 must add fourteen exact source-backed owner credits, no person-year row, and preserve Shimazaki’s distinct departure topic.');\n    requireValue(sources.length === beforeSources.length && claims.length === beforeClaims.length && events.length === beforeEvents.length && coverage.counts.member_years_meeting_assigned_topic_target === beforeYears.counts.member_years_meeting_assigned_topic_target + 1 && coverage.counts.member_years_below_assigned_topic_target === beforeYears.counts.member_years_below_assigned_topic_target - 1 && coverage.counts.member_years_with_at_least_two_topics_legacy_baseline === beforeYears.counts.member_years_with_at_least_two_topics_legacy_baseline + 1, 'H813 must change topic/status counters only where an existing 2016 owner crosses its assigned legacy threshold.');\n    requireValue(budget.h813_delta?.new_member_event_rows === 14 && budget.h813_delta?.new_member_year_rows === 0 && budget.h813_delta?.minimum_assignment_gap_reduction === 3 && budget.h813_delta?.preferred_assignment_gap_reduction === 8 && budget.after?.known_member_year_rows === beforeYears.member_years.length && budget.after?.minimum_assignment_gap === 1571 && budget.after?.preferred_assignment_gap === 3063 && budget.full_member_year_denominator === null && budget.overall_completion_percentage === null && audit.counts?.playable_events === 0 && audit.counts?.acceptance_rows === 0, 'H813 must report the bounded 3/8 net slot reduction and unknown full denominators without claiming runtime.');\n    const note = matrix.research_design_notes?.find(x => x.id === 'H813');\n    requireValue(matrix.counts.rows === beforeMatrix.counts.rows && matrix.counts.checks === beforeMatrix.counts.checks && matrix.research_budget_checkpoints.length === beforeMatrix.research_budget_checkpoints.length && note?.new_member_event_rows_added === 14 && note?.new_member_year_rows_added === 0 && note?.playable_events_added === 0 && note?.acceptance_rows_added === 0 && note?.runtime_verified === false && summary.h813_yume_kouhaku_finalist_crosswalk?.owner_rows_added === 14 && summary.h813_yume_kouhaku_finalist_crosswalk?.r15_validation?.status === 'pending', 'H813 must remain a research index outside acceptance and frozen runtime.');\n  });\n`;
const h810CheckAnchor = "  check('H810 links the five-member graduation announcement to the existing shared arc without duplicate topic credit', () => {";
if (validator.split(h810CheckAnchor).length !== 2) throw new Error('Cannot locate H810 validator insertion point.');
validator = validator.replace(h810CheckAnchor,h813Check+h810CheckAnchor);
writeText(validatorPath,validator);

writeJson(paths.sources,sources);
writeJson(paths.events,events);
writeJson(paths.memberEvents,memberEvents);
writeJson(paths.coverage,coverage);
writeJson(paths.matrix,matrix);
writeJson(paths.summary,summary);
writeJson('data/research/2026-10-25-akb-milestones/akb-2016-yume-kouhaku-finalist-crosswalk-audit-h813.json',audit);
writeJson('data/research/2026-10-25-member-chronology/member-year-priority-budget-h813.json',budget);
writeJson(reportPath,research);
writeText('docs/qa/h813-report.md',qa);
console.log(JSON.stringify({status:'applied_pending_validation',prewrite_manifest:prewrite+'/manifest.json',source_names:17,canonical:14,candidates:2,unresolved:1,new_member_event_rows:14,new_member_year_rows:0,topic_assignments:14,minimum_gap_before:before.minimum_assignment_gap,minimum_gap_after:after.minimum_assignment_gap,preferred_gap_before:before.preferred_assignment_gap,preferred_gap_after:after.preferred_assignment_gap,acceptance_rows_added:0,runtime_verified:false},null,2));
