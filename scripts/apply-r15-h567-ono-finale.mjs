import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd(), batch = 'data/research/2026-10-25-akb-milestones', chron = 'data/research/2026-10-25-member-chronology';
const reportPath = 'docs/research/akb-2010-ono-graduation-final-stage-h567.md', backupName = 'output/r15/backups/H567-2026-11-20-preapply';
const P = {
  sources: batch + '/sources.json', claims: batch + '/claims.json', events: batch + '/events.json',
  memberEvents: batch + '/member-events.json', coverage: chron + '/member-year-coverage.json',
  roster: chron + '/member-roster-register.json', matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
  sourceInventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', handoff: 'CODEX_HANDOFF.md',
  debug: 'DEBUG_HANDOFF.md', readme: 'README.md',
};
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const readJson = (p) => JSON.parse(readText(p));
const put = (p, v) => writeFileSync(resolve(root, p), JSON.stringify(v, null, 2) + '\n', 'utf8');
const ensure = (v, m) => { if (!v) throw new Error(m); };
const unique = (xs) => [...new Set(xs)];
const once = (s, a, b, label) => { const n = s.split(a).length - 1; ensure(n === 1, label + ': expected 1 match, got ' + n); return s.replace(a, b); };
const prepend = (p, lines) => writeFileSync(resolve(root, p), lines.join('\n').trim() + '\n\n' + readText(p), 'utf8');

const sources = readJson(P.sources), claims = readJson(P.claims), events = readJson(P.events);
const memberEvents = readJson(P.memberEvents), coverage = readJson(P.coverage);
const roster = readJson(P.roster), matrix = readJson(P.matrix), summary = readJson(P.summary);
ensure(summary.latest_research_batch === 'H566' && summary.h566_validated === true && summary.h566_validation_failed === 0 && sources.length === 2170 && claims.length === 2272 && events.length === 1611 && memberEvents.length === 5617 && coverage.members.length === 421 && coverage.member_years.length === 1304 && roster.date_evidence.length === 3735 && matrix.counts.rows === 551 && matrix.counts.checks === 550 && matrix.counts.gap === 533, 'H567 baseline is not validated H566; stop and inspect.');
const S = ['AKB15-S2175', 'AKB15-S2176', 'AKB15-S2177'], C = ['AKB15-C2281', 'AKB15-C2282'];
const announcementId = 'akb-2010-ono-graduation-message-overseas-visit-plan';
const finaleId = 'akb-2010-ono-final-team-k-performance-and-graduation';
const topic = 'akb_2010_ono_final_stage_and_graduation_plan';
const onoId = 'akb-person:d97b20b602bd', itanoId = 'akb-person:58aae5951bd8';
const M = [
  { name: '小野恵令奈', id: onoId, generation: 2, cohort: '2期', role: 'Officially announced her last AKB48 activity as the September 27 Team K performance; Nikkan Sports reports she performed and graduated that day.' },
  { name: '板野友美', id: itanoId, generation: 1, cohort: '1期', role: 'Official post-event search excerpt describes her surprise appearance after work; this does not imply she performed in the Team K set.' },
].map((m) => ({ ...m, row: 'akb15-member-h567-ono-finale-' + m.id.slice(m.id.lastIndexOf(':') + 1) }));
ensure(!S.some((id) => sources.some((r) => r.id === id)) && !C.some((id) => claims.some((r) => r.id === id)) && !events.some((r) => [announcementId, finaleId].includes(r.id)) && !matrix.rows.some((r) => r.id === 'H567') && !memberEvents.some((r) => M.some((m) => m.row === r.id)), 'H567 destination occupied.');
for (const m of M) {
  ensure(coverage.members.some((r) => r.id === m.id && r.name_ja === m.name && r.cohort_labels.includes(m.cohort)), 'Unified member identity missing: ' + m.name);
  ensure(coverage.member_years.some((r) => r.member_id === m.id && r.year === 2010), 'Existing 2010 member-year missing: ' + m.name);
}
const files = [P.sources,P.claims,P.events,P.memberEvents,P.coverage,P.roster,P.matrix,P.summary,P.validator,P.sourceInventory,P.researchReport,P.progress,P.tasks,P.handoff,P.debug,P.readme];
const backup = resolve(root, backupName); mkdirSync(backup, { recursive: true });
for (const f of files) { const target = resolve(backup, f); mkdirSync(dirname(target), { recursive: true }); if (existsSync(target)) ensure(readFileSync(target).equals(readFileSync(resolve(root, f))), 'Existing H567 backup differs: ' + f); else copyFileSync(resolve(root, f), target); }

sources.push(
  {
    id:S[0], title:'AKB48公式ニュース：「小野恵令奈からファンの皆様へ」（2010-09-19）',
    url:'https://www.akb48.co.jp/news/detailpage/5356', published_at:'2010-09-19',
    publication_date_status:'Official news search excerpt displays 2010.09.19; timezone not shown. Direct URL returned HTTP 404 on 2026-11-20.',
    retrieved_at:'2026-11-20', source_level:'A_official_contemporaneous_news_search_excerpt_direct_open_404',
    retrieval_status:'Search index displays the dated official message and its text; direct page fetch returned HTTP 404. Retain as an official indexed excerpt, not a directly opened page.',
    observed_via:'The excerpt says 小野恵令奈 had announced graduation at the July Yoyogi concert; in October she planned to travel abroad to look for housing and visit schools; AKB48 activity would end after the September 27 Team K performance. It separately notes a November さんかく DVD event was planned. This does not establish the outcome of later school visits or a completed course.',
    content_sensitivity:'Official public graduation and future-plan notice.', rights_status:'Factual metadata and concise paraphrase only; no full statement reproduced.', claims:[C[0]],
  },
  {
    id:S[1], title:'AKB48公式ニュース：「小野卒業公演」（2010-09-29）',
    url:'https://www.akb48.co.jp/news/detailpage/6334', published_at:'2010-09-29',
    publication_date_status:'Official news search excerpt displays 2010.09.29; timezone not shown. Direct URL returned HTTP 404 on 2026-11-20.',
    retrieved_at:'2026-11-20', source_level:'A_official_post_event_news_search_excerpt_direct_open_404',
    retrieval_status:'Search index exposes the official post-event report opening; direct page fetch returned HTTP 404. Preserve the search-only retrieval limit.',
    observed_via:'The excerpt states that 小野恵令奈, a second-generation Team K member active since 2006, graduated on September 27. It describes the show as having a reported 142倍 high application ratio, an audience えれぴょん call, and 板野友美 arriving after work as a surprise. The ratio denominator and calculation are not visible and it is not a player-specific probability.',
    content_sensitivity:'Official public event recap and named public appearance.', rights_status:'Factual metadata and concise paraphrase only; no full report reproduced.', claims:[C[1]],
  },
  {
    id:S[2], title:'日刊スポーツ：「小野恵令奈ＡＫＢ涙の卒業式終え英国留学」（2010-09-28）',
    url:'https://www.nikkansports.com/entertainment/news/f-et-tp0-20100928-683974.html', published_at:'2010-09-28T09:28:00+09:00',
    publication_date_status:'Article page displays 2010-09-28 09:28 JST.', retrieved_at:'2026-11-20',
    source_level:'B_contemporaneous_press_report_directly_opened',
    retrieval_status:'Directly opened on 2026-11-20. The article reports she appeared at a Team K show in the AKB48 Theater and graduated on September 27; descriptions of emotion and future plans remain attributed to the outlet.',
    observed_via:'The article directly reports the September 27 Team K performance and graduation. It says she would pursue language study in the UK. The official September 19 indexed message describes an October visit to look at housing and schools; that plan is not proof that a particular school or course was completed.',
    content_sensitivity:'Contemporaneous public event reporting; emotional description attributed to the outlet.', rights_status:'Factual metadata and concise paraphrase only; no article text reproduced.', claims:[C[1]],
  },
);
claims.push(
  {
    id:C[0], claim:'AKB48官方新聞索引所示2010-09-19訊息轉述小野恵令奈確認：她已在7月代々木演唱會公布畢業，10月先赴海外看住所及學校，AKB48活動預定以9月27日Team K公演為最後一場；另有11月《さんかく》DVD活動分開預定。官方原頁本次直開404；海外行程及學校後續未由此訊息證實。',
    source_ids:[S[0]], event_date:'2010-09-19', known_since:'2010-09-19', valid_from:'2010-09-19', valid_to:'2010-09-19',
    date_precision:'Official news index labels the message 2010-09-19; timezone not displayed.',
    verification_status:'Official contemporaneous search excerpt; direct page 404. It verifies the dated public message and plan, not the later outcome of planned overseas school visits.',
    claim_type:'AKB48_2010_ONO_GRADUATION_MESSAGE_AND_FINAL_ACTIVITY_SCHEDULE', module:'MEMBER_YEAR_HISTORY_AND_OPTIONAL_FAN_LIFE_STORY', sensitivity:'normal',
    content_sensitivity:'Public departure announcement and stated future plan.', rights_status:'Metadata and concise paraphrase only.',
    scope:'Keep the September 19 public message distinct from the July announcement, September 27 completed activity and separate November film event. Do not infer school acceptance, course completion, private motive, player access or actual attendance.',
  },
  {
    id:C[1], claim:'日刊スポーツ於2010-09-28報道小野恵令奈已在前一日（9月27日）出演AKB48劇場Team K公演並畢業；AKB48官方新聞索引於9月29日刊出的事後回顧亦記她於9月27日畢業，並點名板野友美在工作後驚喜現身。官方索引另形容該公演抽選申請倍率為142倍，但分母及計算口徑未見，不能當成玩家中選率。',
    source_ids:[S[1],S[2]], event_date:'2010-09-27', known_since:'2010-09-28', valid_from:'2010-09-27', valid_to:'2010-09-27',
    date_precision:'The contemporaneous report was published 2010-09-28 09:28 JST and describes the prior day; the official post-event index is dated 2010-09-29.',
    verification_status:'Direct contemporaneous Nikkan Sports report confirms the completed date and Team K appearance; official post-event report is represented by a search excerpt whose direct page returned 404. The full roster is not inferred.',
    claim_type:'AKB48_2010_ONO_COMPLETED_FINAL_TEAM_K_PERFORMANCE_AND_GRADUATION', module:'MEMBER_YEAR_HISTORY_AND_OPTIONAL_FAN_LIFE_STORY', sensitivity:'normal',
    content_sensitivity:'Public final performance, departure and named public guest appearance.', rights_status:'Metadata and concise paraphrase only.',
    scope:'Attribute outlet-described emotion and surprise appearance to the reports. Keep the 142倍 label as official report wording with unknown denominator; do not use as a calculated probability. No full Team K cast, player attendance or fan-wide reaction inferred.',
  },
);
events.push(
  {
    id:announcementId, generation:null, member_ids:[onoId], member_names_ja:['小野恵令奈'], event_date:'2010-09-19', known_since:'2010-09-19',
    kind:'member_graduation_message_final_activity_and_overseas_visit_plan', title:'小野恵令奈向粉絲公布最後AKB48活動日與海外看校計畫',
    venue:'AKB48公式ニュース（網頁公告）', date_precision:'Official news index shows 2010-09-19; direct detail page returned 404.',
    source_ids:[S[0]], claim_ids:[C[0]], related_event_ids:[finaleId],
    verification_status:'Official search excerpt records the message and future plan; direct page was unavailable. Plans are not completed outcomes.',
    actual_attendance:'Not a physical event; player awareness or reading is unknown.',
    event_access:'Public web notice; original platform availability and individual player access in 2010 are not verified.',
    member_roles:[{member_id:onoId,name_ja:'小野恵令奈',role:'Public message confirms the planned final Team K activity date and October overseas school/housing visit.'}],
    playability:'research_only; an eligible player may first hear a graduation plan, note the short remaining window, follow a later report, choose another life priority, or learn after the event. No ticket, travel, attendance, school outcome or feeling is automatic.',
    scope_note:'Keep July announcement, September 19 confirmation, September 27 completed final activity and November film DVD event distinct. The overseas note describes a planned visit, not confirmed school admission or course completion.',
  },
  {
    id:finaleId, generation:null, member_ids:M.map((m)=>m.id), member_names_ja:M.map((m)=>m.name), event_date:'2010-09-27', known_since:'2010-09-28',
    kind:'member_final_team_k_theater_performance_and_graduation', title:'小野恵令奈最後のTeam K公演與AKB48卒業', venue:'AKB48劇場, 秋葉原',
    date_precision:'Nikkan Sports reports on 2010-09-28 09:28 JST that the performance and graduation took place the prior day; the official recap search result is dated 2010-09-29.',
    source_ids:[S[1],S[2]], claim_ids:[C[1]], related_event_ids:[announcementId,'akb-2010-19th-single-janken-selection-announcement-and-ono-withdrawal'],
    verification_status:'Completed Team K appearance and graduation corroborated by a directly opened contemporaneous press report and an official post-event search excerpt. Only Ono and the excerpt-named surprise guest Itano are listed; this is not a full cast.',
    actual_attendance:'Nikkan Sports reports Ono appeared at the Team K performance; no individual player attendance is established.',
    event_access:'The official post-event excerpt describes a 142倍 application ratio but gives no denominator or calculation. It is not player-specific odds. Ticket rules and player outcome are unknown.',
    member_roles:M.map((m)=>({member_id:m.id,name_ja:m.name,role:m.role})),
    playability:'research_only; connect the September 19 notice to September 27, then let work, school, transport, separately sourced ticket rules, later media, a missed chance or a deliberate skip shape the player memory. No attendance or reaction is automatic.',
    scope_note:'The 142倍 phrase is attributed and its basis unknown. 板野友美 is described as arriving after work for a surprise appearance; do not infer her full shift, participation in the full set or a general employment pattern. Keep overseas school visits as plans.',
  },
);
const sourceOnlyNote='H567 links the September 19 official-indexed final-activity plan to contemporaneously reported September 27 graduation; only two named members are included, and the official detail pages were not directly retrievable.';
for (const m of M) {
  const identity=coverage.members.find((r)=>r.id===m.id&&r.name_ja===m.name), year=coverage.member_years.find((r)=>r.member_id===m.id&&r.year===2010);
  ensure(!year.counted_topic_ids.includes(topic)&&!memberEvents.some((r)=>r.member_id===m.id&&r.topic_group===topic),'Duplicate H567 topic: '+m.name);
  identity.source_ids=unique([...(identity.source_ids??[]),...S]); identity.member_event_candidates??=[];
  identity.member_event_candidates.push({id:m.row,event_date:'2010-09-27',event_year:2010,kind:'member_named_in_final_graduation_stage_or_guest_report',topic_group:topic,source_ids:m.id===onoId?[...S]:[S[1]],verification_status:m.role,counted_toward_member_year_target:true});
  identity.membership_intervals_verified??=[];
  identity.membership_intervals_verified.push({valid_from:null,valid_to:null,activity_presence_at:'2010-09-27',interval_type:'date-specific final-stage or named guest presence; no formal accession or contract boundary inferred',source_ids:m.id===onoId?[...S]:[S[1]],verification_status:m.id===onoId?'Final Team K performance and graduation directly reported next day; no continuous interval inferred':'Official search excerpt names a surprise appearance after work; no set-list or continuous interval inferred'});
  identity.event_count_by_verified_year??={}; identity.event_count_by_verified_year['2010']=(identity.event_count_by_verified_year['2010']??0)+1;
  identity.roster_source_status=((identity.roster_source_status??'')+'; '+sourceOnlyNote).replace(/^; /,'');
  year.counted_topic_ids.push(topic); year.counted_topic_count=year.counted_topic_ids.length;
  year.supporting_date_facts.push({fact_type:'date_specific_final_activity_or_public_guest_presence',date_value:'2010-09-27',source_ids:m.id===onoId?[...S]:[S[1]],event_kind:'member_final_team_k_theater_performance_and_graduation',topic_group:topic,status:m.role,interpretation:'Date-specific event presence only; no full cast, audience behavior or formal contract interval inferred.'});
  const target=year.required_topic_count??year.reference_topic_count??2;
  year.assigned_target_status=year.counted_topic_count>=target?'meets_assigned_topic_target':'below_assigned_target_no_forced_search';
  year.coverage_status=year.counted_topic_count>=2?'meets_minimum_topic_target':'below_minimum_no_forced_followup';
  memberEvents.push({id:m.row,generation:m.generation,cohort:m.cohort,member_id:m.id,member_name_ja:m.name,event_date:'2010-09-27',event_year:2010,known_since:m.id===onoId?'2010-09-19':'2010-09-29',kind:'member_final_team_k_theater_performance_and_graduation',topic_group:topic,related_event_id:finaleId,related_event_ids:[announcementId,finaleId,'akb-2010-19th-single-janken-selection-announcement-and-ono-withdrawal'],source_ids:m.id===onoId?[...S]:[S[1]],claim_ids:m.id===onoId?[...C]:[C[1]],member_year_counted:true,research_target_tier:'early_generation_research_topic_target',verification_status:m.role,date_precision:'2010-09-27 completed performance; no continuous membership interval inferred.',content_sensitivity:'Public graduation and named appearance only; report-described emotions stay attributed.',rights_status:'Metadata and concise paraphrase only.',playability:'research_only; player attendance, access and reaction are not established.',scope_note:'One shared final-stage topic. Keep the planned overseas school visit distinct from completed activity; no full cast, ticket probability, private response or player outcome is inferred.'});
  roster.date_evidence.push({member_id:m.id,cohort_label:m.cohort,cohort_path_labels:[m.cohort],fact_type:'date_specific_public_activity_presence',date_value:'2010-09-27',date_precision:'day',source_ids:m.id===onoId?[...S]:[S[1]],status:m.role,interpretation:'One reported date-specific presence, not a full Team K roster or continuous membership interval.',topic_group:topic,member_event_id:m.row});
}
for(const label of unique(M.map((m)=>m.cohort))){const cohort=coverage.cohorts.find((r)=>r.cohort_label===label);ensure(cohort,'H567 canonical cohort missing: '+label);for(const m of M.filter((r)=>r.cohort===label))cohort.member_event_candidate_ids=unique([...(cohort.member_event_candidate_ids??[]),m.row]);cohort.member_event_candidate_record_count=cohort.member_event_candidate_ids.length;}
coverage.updated_at='2026-11-20'; coverage.counts.source_member_event_candidate_rows=memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target=coverage.member_years.filter((r)=>r.assigned_target_status==='meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target=coverage.member_years.length-coverage.counts.member_years_meeting_assigned_topic_target;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline=coverage.member_years.filter((r)=>r.counted_topic_count>=2).length; coverage.counts.verified_member_year_denominator=null;
roster.updated_at='2026-11-20'; roster.counts.member_date_evidence_facts=roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count=roster.date_evidence.filter((r)=>r.fact_type==='date_specific_public_activity_presence').length;

matrix.rows.push({id:'H567',subject:'2010小野恵令奈畢業公布與最後Team K公演',year_range:'2010-09-19 announcement / 2010-09-27 final activity / 2010-09-28–29 reports',claim_ids:C,claim_source:'data/research/2026-10-25-akb-milestones/claims.json',research_status:'3 sources (2 official search excerpts with direct-page 404, 1 directly opened contemporaneous press report) / 2 claims / 2 dated events / 2 named member rows / 2 existing 2010 member-years updated / 2 presence facts.',runtime_status:'gap',runtime_verified:false,partial_mechanism_verified:false,tested_engine:null,acceptance_contract:'Separate the September 19 plan from the completed September 27 Team K finale; the September 28 Nikkan Sports report confirms the appearance and graduation while the official September 29 recap is search-excerpt-only. Include only Ono and the officially named surprise guest Itano, not a full cast. Preserve 142倍 as attributed with unknown basis, never as a player probability. The October overseas school visit remains a plan. Allow work/school/transport, independently sourced ticket rules, later media, skip and missed-opportunity branches; no attendance or reaction is automatic. Research-only; frozen v0.11 unchanged.',evidence:[...S.map((id)=>'data/research/2026-10-25-akb-milestones/sources.json#'+id),...C.map((id)=>'data/research/2026-10-25-akb-milestones/claims.json#'+id),'data/research/2026-10-25-akb-milestones/events.json#'+announcementId,'data/research/2026-10-25-akb-milestones/events.json#'+finaleId,...M.map((m)=>'data/research/2026-10-25-akb-milestones/member-events.json#'+m.row)],note:'The official detail pages were unavailable directly; preserve their indexed excerpts. The press report directly confirms the completed date. The 142倍 description lacks a visible denominator and is never wired as odds.'});
matrix.counts.rows=matrix.rows.length;matrix.counts.checks=matrix.rows.filter((r)=>r.id!=='H19').length;matrix.counts.gap=matrix.rows.filter((r)=>r.runtime_status==='gap').length;
matrix.counts.partial_mechanism=matrix.rows.filter((r)=>r.runtime_status==='partial_mechanism').length;matrix.counts.reference_study_only=matrix.rows.filter((r)=>r.runtime_status==='not_applicable_reference_study').length;matrix.counts.runtime_verified_contracts=matrix.rows.filter((r)=>r.runtime_verified===true).length;

const report=[
'# H567｜小野恵令奈的最後Team K公演：先有告別日期，再由報道確認落幕','',
'研究日期：2026-11-20｜狀態：research-only；未接入runtime、存檔或replay。','',
'## 兩段公開時間線','',
'AKB48官方新聞索引顯示，2010-09-19刊出小野恵令奈給粉絲的訊息：她已在7月代々木演唱會宣布畢業，10月會先到海外看住所和學校，AKB48活動預定以9月27日Team K公演為最後一場。官方頁本次直開404，因此保留為官方搜尋索引摘錄；消息只證實當時公開的計畫，不證實後來入讀哪所學校或完成何種課程。11月《さんかく》DVD活動是另一項預定工作。','',
'《日刊スポーツ》2010-09-28 09:28 JST同期報道直接確認她前一日出演AKB48劇場Team K公演並畢業。AKB48官方新聞索引另收錄9月29日公演回顧，稱該場有142倍申請倍率，並描述板野友美工作後趕來驚喜現身。該數字缺分母及計算口徑，不可改成玩家中選率；官方原頁同樣直開404，板野到場只按官方摘錄歸因。','',
'2010-07-11已有公開宣布畢業的早期記錄；H567補上9月19日列出最後活動日，以及9月27日實際演出／畢業由翌日新聞確認。兩個日期可以形成先看倒數、後看落幕的不同媒體遭遇，但年度成員研究只計一個H567共享題材，不把同一告別弧拆成多份湊數。','',
'## 玩家故事素材（未實作）','',
'- 9月19日才讀到消息的學生，可能正值考試週；輪班者可能要先查能否換班。工作、校務與交通只改變玩家的可行選擇，不改寫演出史。',
'- 若玩家不在東京、抽選規則或資格不明，仍可在幾日後讀到同期報道、保留記憶、略過，或多年後回看。沒有到場不扣忠誠，也不要求購買商品。',
'- 官方報道提到板野友美工作後才趕到，適合作為「同一晚不同人的工作節奏」素材；不推成所有成員都能請假、她參加了整場Team K曲目，或一般粉絲皆有相同情緒。','',
'## 資料入庫與限制','',
'新增3來源、2主張、2日期事件、2具名成員列；只更新已有的2筆2010人年與身份，增加2個日期限定presence，沒有新身份或member-year。小野2010題材由3項不同topic變為4項；官方兩個detail page目前404，分別保留索引摘錄；《日刊スポーツ》頁面本次直接開啟。','',
'總計2173來源／2274主張／1613群體事件／5619成員事件列；421個identity／1304已知member-years（完整分母unknown）／3737 date facts。矩陣552列、551 checks、534 gaps、15個check內partial、2個reference-only、0個fully verified；H19不計入checks。完整玩法驗證0項，不能計整體完成率。','',
'指定研究驗證器待跑；research-only；runtime、save、replay及凍結v0.11未改。',
].join('\n');

let validator=readText(P.validator);
function addBatch(variable,label){const marker="'H566'].includes("+variable+")";const next=validator.replaceAll(marker,"'H566', 'H567'].includes("+variable+")");ensure(next!==validator,label+': no H566 guard found');validator=next;}
addBatch('batchAtLoad','batchAtLoad');addBatch('persistedLatestResearchBatch','latest batch');addBatch('row.id','row id');
validator=validator.replaceAll("'AKB15-S2174'].includes(row.id)","'AKB15-S2174', 'AKB15-S2175', 'AKB15-S2176', 'AKB15-S2177'].includes(row.id)");
validator=validator.replaceAll("'AKB15-C2280'].includes(row.id)","'AKB15-C2280', 'AKB15-C2281', 'AKB15-C2282'].includes(row.id)");
validator=validator.replaceAll("'akb-2010-team-b-hirajima-18th-birthday-theater-performance'].includes(row.id)","'akb-2010-team-b-hirajima-18th-birthday-theater-performance', '"+announcementId+"', '"+finaleId+"'].includes(row.id)");
validator=once(validator,"const h566MemberIds = new Set(persistedMemberEvents.filter((row) => h566MemberRowIds.has(row.id)).map((row) => row.member_id));","const h566MemberIds = new Set(persistedMemberEvents.filter((row) => h566MemberRowIds.has(row.id)).map((row) => row.member_id));\nconst h567Topic = '"+topic+"';\nconst h567SourceIds = new Set(['AKB15-S2175', 'AKB15-S2176', 'AKB15-S2177']);\nconst h567MemberRowIds = new Set(persistedMemberEvents.filter((row) => row.id.startsWith('akb15-member-h567-ono-finale-')).map((row) => row.id));\nconst h567MemberIds = new Set(persistedMemberEvents.filter((row) => h567MemberRowIds.has(row.id)).map((row) => row.member_id));",'define H567 projection');
validator=once(validator,"!h565MemberRowIds.has(row.id) && !h566MemberRowIds.has(row.id)) : persistedMemberEvents;","!h565MemberRowIds.has(row.id) && !h566MemberRowIds.has(row.id) && !h567MemberRowIds.has(row.id)) : persistedMemberEvents;",'filter H567 rows');
const projection=[
"  for (const member of view.members) {","    if (!h567MemberIds.has(member.id)) continue;","    member.source_ids = (member.source_ids ?? []).filter((id) => !h567SourceIds.has(id));","    member.member_event_candidates = (member.member_event_candidates ?? []).filter((row) => !h567MemberRowIds.has(row.id));",
"    member.membership_intervals_verified = (member.membership_intervals_verified ?? []).filter((row) => !(row.activity_presence_at === '2010-09-27' && row.source_ids?.some((id) => h567SourceIds.has(id))));",
"    if (member.event_count_by_verified_year?.['2010'] !== undefined) member.event_count_by_verified_year['2010'] -= 1;",
"    member.roster_source_status = (member.roster_source_status ?? '').replace(/; H567 links the September 19 official-indexed final-activity plan to contemporaneously reported September 27 graduation; only two named members are included, and the official detail pages were not directly retrievable\\./g, '');","  }",
"  for (const year of view.member_years) {","    if (year.year !== 2010 || !h567MemberIds.has(year.member_id)) continue;","    year.counted_topic_ids = (year.counted_topic_ids ?? []).filter((id) => id !== h567Topic);","    year.counted_topic_count = year.counted_topic_ids.length;","    year.supporting_date_facts = (year.supporting_date_facts ?? []).filter((fact) => fact.topic_group !== h567Topic);",
"    const target = year.required_topic_count ?? year.reference_topic_count ?? 2;","    year.assigned_target_status = year.counted_topic_count >= target ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';","    year.coverage_status = year.counted_topic_count >= 2 ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';","  }",
"  for (const cohort of view.cohorts) {","    const removed = (cohort.member_event_candidate_ids ?? []).filter((id) => h567MemberRowIds.has(id));","    cohort.member_event_candidate_record_count -= removed.length;","    cohort.member_event_candidate_ids = (cohort.member_event_candidate_ids ?? []).filter((id) => !h567MemberRowIds.has(id));","  }","  view.counts.source_member_event_candidate_rows -= h567MemberRowIds.size;",
].join('\n')+'\n';
validator=once(validator,'  view.counts.source_member_event_candidate_rows -= h550MemberRowIds.size + h558MemberRowIds.size + h561MemberRowIds.size;',projection+'  view.counts.source_member_event_candidate_rows -= h550MemberRowIds.size + h558MemberRowIds.size + h561MemberRowIds.size;','insert projection');
validator=validator.replaceAll("!row.source_ids?.some((id) => h566SourceIds.has(id)))","!row.source_ids?.some((id) => h566SourceIds.has(id)) && !row.source_ids?.some((id) => h567SourceIds.has(id)))");
validator=validator.replace("'H565', 'H566'].includes(row.id)) : persistedHistoryMatrix.rows","'H565', 'H566', 'H567'].includes(row.id)) : persistedHistoryMatrix.rows");
validator=validator.replaceAll("(persistedLatestResearchBatch === 'H566' && persistedMemberEvents.length === 5617)","(persistedLatestResearchBatch === 'H566' && persistedMemberEvents.length === 5617) || (persistedLatestResearchBatch === 'H567' && persistedMemberEvents.length === 5619)");
validator=validator.replaceAll("(persistedLatestResearchBatch === 'H566' && persistedMemberRosterRegister.date_evidence.length === 3735)","(persistedLatestResearchBatch === 'H566' && persistedMemberRosterRegister.date_evidence.length === 3735) || (persistedLatestResearchBatch === 'H567' && persistedMemberRosterRegister.date_evidence.length === 3737)");
validator=validator.replace("const h562Totals = (persistedSources.length === 2170 && persistedClaims.length === 2272 && persistedGroupEvents.length === 1611 && persistedHistoryMatrix.counts.rows === 551 && persistedHistoryMatrix.counts.checks === 550 && persistedHistoryMatrix.counts.gap === 533)","const h562Totals = (persistedSources.length === 2173 && persistedClaims.length === 2274 && persistedGroupEvents.length === 1613 && persistedHistoryMatrix.counts.rows === 552 && persistedHistoryMatrix.counts.checks === 551 && persistedHistoryMatrix.counts.gap === 534) || (persistedSources.length === 2170 && persistedClaims.length === 2272 && persistedGroupEvents.length === 1611 && persistedHistoryMatrix.counts.rows === 551 && persistedHistoryMatrix.counts.checks === 550 && persistedHistoryMatrix.counts.gap === 533)");
validator=once(validator,"persistedLatestResearchBatch === 'H566'\n    ? { sources: 2170, claims: 2272, groupEvents: 1611, rows: 551, checks: 550, gaps: 533 }","persistedLatestResearchBatch === 'H567'\n    ? { sources: 2173, claims: 2274, groupEvents: 1613, rows: 552, checks: 551, gaps: 534 }\n    : persistedLatestResearchBatch === 'H566'\n    ? { sources: 2170, claims: 2272, groupEvents: 1611, rows: 551, checks: 550, gaps: 533 }",'extend exact totals');
const h566Totals="persistedSources.length === 2170 && persistedClaims.length === 2272 && persistedGroupEvents.length === 1611 && persistedMemberEvents.length === 5617 && persistedCoverageRaw.members.length === 421 && persistedCoverageRaw.member_years.length === 1304 && persistedCoverageRaw.counts.verified_member_year_denominator === null && persistedMemberRosterRegister.date_evidence.length === 3735 && persistedHistoryMatrix.counts.rows === 551 && persistedHistoryMatrix.counts.checks === 550 && persistedHistoryMatrix.counts.gap === 533";
const h567Totals="persistedSources.length === 2173 && persistedClaims.length === 2274 && persistedGroupEvents.length === 1613 && persistedMemberEvents.length === 5619 && persistedCoverageRaw.members.length === 421 && persistedCoverageRaw.member_years.length === 1304 && persistedCoverageRaw.counts.verified_member_year_denominator === null && persistedMemberRosterRegister.date_evidence.length === 3737 && persistedHistoryMatrix.counts.rows === 552 && persistedHistoryMatrix.counts.checks === 551 && persistedHistoryMatrix.counts.gap === 534";
validator=once(validator,"requireValue(persistedLatestResearchBatch === 'H566' && "+h566Totals+" && persistedHistoryMatrix.counts.runtime_verified_contracts === 0, 'H566 totals and frozen-runtime boundary must match.');","requireValue((persistedLatestResearchBatch === 'H566' && "+h566Totals+" || persistedLatestResearchBatch === 'H567' && "+h567Totals+") && persistedHistoryMatrix.counts.runtime_verified_contracts === 0, 'H566 totals and frozen-runtime boundary must match through later batches.');",'extend H566 exact totals');
const h567Check = [
"check('H567 links Ono Erena’s announced final date to the reported completed Team K graduation and preserves source limits', () => {",
"  const notice = persistedSources.find((r) => r.id === 'AKB15-S2175'); const officialRecap = persistedSources.find((r) => r.id === 'AKB15-S2176'); const press = persistedSources.find((r) => r.id === 'AKB15-S2177');",
"  const announcement = persistedGroupEvents.find((r) => r.id === '"+announcementId+"'); const finale = persistedGroupEvents.find((r) => r.id === '"+finaleId+"');",
"  const rows = persistedMemberEvents.filter((r) => r.id.startsWith('akb15-member-h567-ono-finale-')); const matrixRow = persistedHistoryMatrix.rows.find((r) => r.id === 'H567');",
"  const report = readFileSync(resolve(root, '"+reportPath+"'), 'utf8');",
"  requireValue(notice?.source_level.includes('search_excerpt') && notice?.retrieval_status.includes('HTTP 404') && notice?.observed_via.includes('September 27') && officialRecap?.source_level.includes('search_excerpt') && officialRecap?.observed_via.includes('142倍') && officialRecap?.observed_via.includes('after work'), 'H567 must preserve official search-excerpt limits and attributed 142倍/Itano details.');",
"  requireValue(press?.source_level.includes('directly_opened') && press?.published_at === '2010-09-28T09:28:00+09:00' && press?.observed_via.includes('September 27'), 'H567 must preserve the directly opened next-day press confirmation.');",
"  requireValue(announcement?.event_date === '2010-09-19' && announcement?.claim_ids.join('|') === 'AKB15-C2281' && finale?.event_date === '2010-09-27' && finale?.claim_ids.join('|') === 'AKB15-C2282' && finale?.member_names_ja.join('|') === '小野恵令奈|板野友美', 'H567 must separate announcement and finale without claiming a full cast.');",
"  requireValue(rows.length === 2 && rows.every((r) => r.member_year_counted && r.topic_group === '"+topic+"') && rows.find((r) => r.member_id === '"+onoId+"')?.source_ids.length === 3 && rows.find((r) => r.member_id === '"+itanoId+"')?.source_ids.join('|') === 'AKB15-S2176', 'H567 rows must share one topic and preserve member-level sourcing.');",
"  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C2281|AKB15-C2282' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && matrixRow?.acceptance_contract.includes('142倍') && report.includes('未接入runtime'), 'H567 must remain research-only and retain the odds, plan and frozen-runtime boundaries.');",
"  requireValue(persistedLatestResearchBatch === 'H567' && "+h567Totals+" && persistedHistoryMatrix.counts.runtime_verified_contracts === 0, 'H567 totals and frozen-runtime boundary must match.');",
"  requireValue(persistedResearchSummary.h567_sources_added === 3 && persistedResearchSummary.h567_claims_added === 2 && persistedResearchSummary.h567_group_events_added === 2 && persistedResearchSummary.h567_member_event_candidates_added === 2 && persistedResearchSummary.h567_member_years_added === 0 && persistedResearchSummary.h567_member_years_updated === 2 && persistedResearchSummary.h567_date_evidence_facts_added === 2 && persistedResearchSummary.h567_runtime_changed === false && persistedResearchSummary.latest_batch_runtime_changed === false && persistedResearchSummary.latest_batch_save_changed === false && persistedResearchSummary.latest_batch_replay_changed === false, 'H567 summary must preserve exact counts and frozen version.');",
"});",
].join('\n');
validator=once(validator, '\nconst result = {', h567Check + '\nconst result = {', 'append H567 acceptance check');
validator=once(validator, 'summary.h566_validation_scope = result.scope;\nsummary.member_date_evidence_facts', 'summary.h566_validation_scope = result.scope;\nsummary.h567_validated = result.failed === 0;\nsummary.h567_validation_passed = result.passed;\nsummary.h567_validation_failed = result.failed;\nsummary.h567_validation_scope = result.scope;\nsummary.member_date_evidence_facts', 'persist H567 validator result');
summary.latest_research_batch='H567';summary.latest_batch='H567';summary.sources=2173;summary.claims=2274;summary.group_event_research_rows=1613;summary.member_event_candidates=5619;summary.member_date_evidence_facts=3737;
summary.member_year_coverage={...(summary.member_year_coverage??{}),unique_member_identity_records:421,known_verified_member_year_records:1304,verified_member_year_denominator:null};summary.current_history_matrix={...(summary.current_history_matrix??{}),...matrix.counts};
summary.latest_batch_counts={sources:3,sources_reused:0,claims:2,group_events_added:2,group_events_updated:0,member_event_rows_added:2,member_event_candidates_added:2,member_event_candidates_counted:2,member_years_added:0,member_years_updated:2,identities_added:0,identities_updated:2,date_presence_facts_added:2,date_evidence_rows_added:2,matrix_rows_added:1};
Object.assign(summary,{latest_batch_source_count:2173,latest_batch_claim_count:2274,latest_batch_group_event_count:1613,latest_batch_member_event_candidate_count:5619,latest_batch_member_year_count:1304,latest_batch_sources_added:3,latest_batch_sources_reused:0,latest_batch_claims_added:2,latest_batch_group_events_added:2,latest_batch_group_events_updated:0,latest_batch_member_event_rows_added:2,latest_batch_member_event_candidates_added:2,latest_batch_member_event_candidates_counted:2,latest_batch_member_years_added:0,latest_batch_member_years_updated:2,latest_batch_identity_records_updated:2,latest_batch_date_evidence_facts_added:2,latest_batch_matrix_rows_added:1,latest_batch_runtime_changed:false,latest_batch_save_changed:false,latest_batch_replay_changed:false,latest_batch_runtime_verified:false,h567_sources_added:3,h567_claims_added:2,h567_group_events_added:2,h567_member_event_candidates_added:2,h567_member_years_added:0,h567_member_years_updated:2,h567_date_evidence_facts_added:2,h567_runtime_changed:false,h567_validated:false,h567_validation_passed:0,h567_validation_failed:0});

const reportAbs=resolve(root,reportPath);if(existsSync(reportAbs))ensure(readText(reportPath)===report+'\n','Existing H567 report differs.');else writeFileSync(reportAbs,report+'\n','utf8');
prepend(P.progress,[
'## H567｜小野恵令奈畢業公布與最後Team K公演（指定驗證待跑）','',
'- 已完成：核對2010-09-19官方新聞索引、2010-09-29官方回顧索引（兩頁直開均404）及2010-09-28《日刊スポーツ》同期直讀報道；把預告、實際9月27日最終Team K公演與後續報道分開。官方回顧稱142倍但分母未知，板野友美工作後驚喜現身只照摘錄歸因。',
'- 新增：3來源／2主張／2日期事件／2具名共享成員列；更新2筆既有2010人年，新增2個日期presence，無新身份或人年；小野2010題材由3增至4，沒有按參考目標硬湊。',
'- 未完成／缺漏：正式票務規則、142倍計算口徑、完整出演名單、玩家申請／中選／到場、海外看校後續均未知；所有內容research-only。',
'- 進度：2173來源／2274主張／1613群體事件／5619成員事件列；421身份／1304已知人年（完整分母unknown）／3737日期facts；矩陣552列／551 checks／534 gaps、0 fully verified、玩法完整驗證0。無法報整體完成率。runtime、save、replay及凍結v0.11不變。下一步：驗證後沿2009–2010成員工作／生活階段入口續查，不重複計算同一告別弧。',
]);
prepend(P.tasks,[
'## H567｜小野恵令奈畢業公布與最後Team K公演','',
'- [x] 對照官方9月19日公告索引、官方9月29日公演回顧索引及《日刊スポーツ》同期直讀報道；保留兩個官方detail頁404限制。',
'- [x] 分清7月公開宣布、9月19日確認最後活動日、9月27日實際公演／畢業；142倍只作來源用語，不當中選機率。',
'- [x] 只列小野恵令奈與官方摘錄點名的板野友美，不推完整Team K名單；更新已有2010人年與兩筆日期presence。',
'- [ ] 執行 node scripts/validate-r15-research.mjs：驗證H567、舊批次相容、矩陣統計與凍結v0.11。',
'- [ ] 通過後繼續優先補可明確納入的年度核心事件，並建立量化候選池與member-year分母報表；低於參考題數時保留自然缺口。',
]);
prepend(P.handoff,[
'## Latest research checkpoint — H567 (designated validator pending)','',
'H567 links 小野恵令奈’s 2010-09-19 official-indexed message (announcing the planned September 27 last Team K activity and an October overseas housing/school visit) with her completed September 27 final performance/graduation, directly confirmed in a 2010-09-28 Nikkan Sports report. The official September 29 recap is search-excerpt-only; both official detail URLs returned 404. It describes a 142倍 application ratio with no visible denominator and names 板野友美 as a surprise appearance after work; preserve both as attributed, and never treat 142倍 as a player probability. Added 3 sources / 2 claims / 2 dated events / 2 named member rows; updated 2 existing 2010 member-years and added 2 date-specific presence facts, no new identities or years. Full Team K cast, access rules, actual odds, player attendance and overseas school outcome remain unknown. Report: '+reportPath+'.',
'',
'Expected totals: 2173 sources / 2274 claims / 1613 group events / 5619 member-event rows; 421 identities / 1304 known member-years (full denominator unknown) / 3737 date facts; matrix 552 rows / 551 checks / 534 gaps, 15 partial checks + 2 reference-only, 0 fully verified. Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged. Pre-apply snapshot: '+backupName+'.',
]);
prepend(P.debug,[
'## H567 validation checkpoint — pending','',
'- 3 sources / 2 claims / 2 dated events / 2 member rows / 2 existing member-years updated / 2 date facts / 1 matrix gap.',
'- Expected totals: 2173 sources / 2274 claims / 1613 events / 5619 member rows / 421 identities / 1304 known years / 3737 date facts; matrix 552 / 551 / 534; fully verified 0.',
'- Run only node scripts/validate-r15-research.mjs. Official pages are index-only/404; Nikkan Sports page directly opened. Keep 142倍 attributed with unknown basis. Frozen v0.11 runtime/save/replay unchanged.',
]);
prepend(P.sourceInventory,[
'## H567來源使用｜小野恵令奈畢業公布與最終公演','',
'- [AKB48官方新聞：「小野恵令奈からファンの皆様へ」](https://www.akb48.co.jp/news/detailpage/5356) — 2010-09-19索引摘錄；原頁本次HTTP 404。支持公開訊息與最後活動日計畫，不支持留學完成結果。',
'- [AKB48官方新聞：「小野卒業公演」](https://www.akb48.co.jp/news/detailpage/6334) — 2010-09-29索引摘錄；原頁本次HTTP 404。142倍與板野友美工作後現身都按官方摘錄歸因，倍率口徑未知。',
'- [日刊スポーツ同期報道](https://www.nikkansports.com/entertainment/news/f-et-tp0-20100928-683974.html) — 2010-09-28 09:28 JST直接開啟，確認9月27日Team K公演及畢業。',
]);
prepend(P.researchReport,[
'## H567｜2010小野恵令奈畢業公布與最後Team K公演','',
'- 官方9月19日與9月29日新聞索引（detail頁HTTP 404）配合《日刊スポーツ》9月28日同期直讀報道，分開確認告別安排與9月27日實際最終公演／畢業。官方142倍說法無分母，不能當玩家中選率；板野友美工作後現身只按來源描述。',
'- 新增3來源／2主張／2日期事件／2共享成員列；更新2筆已有2010人年、新增2筆presence與1個research-only矩陣缺口；小野2010題材3→4，無新身份／人年，runtime及v0.11未改。詳見docs/research/akb-2010-ono-graduation-final-stage-h567.md。',
]);
prepend(P.readme,[
'## Latest research update — H567','',
'H567 ties the official-indexed 2010-09-19 plan for 小野恵令奈’s final AKB48 activity to the completed September 27 Team K performance and graduation directly reported by Nikkan Sports the next day. The official September 29 recap is index-only (HTTP 404 on direct fetch); keep its 142倍 phrase attributed and its denominator unknown. Adds 3 sources / 2 claims / 2 dated events / 2 member rows and updates 2 existing 2010 member-years. Expected totals 2173 / 2274 / 1613 / 5619; matrix 552 / 551 / 534, 0 fully verified. Validator pending; research-only; runtime/save/replay/frozen v0.11 unchanged.',
]);

for(const [p,v] of [[P.sources,sources],[P.claims,claims],[P.events,events],[P.memberEvents,memberEvents],[P.coverage,coverage],[P.roster,roster],[P.matrix,matrix],[P.summary,summary]])put(p,v);
writeFileSync(resolve(root,P.validator),validator,'utf8');
console.log(JSON.stringify({batch:'H567',sources:sources.length,claims:claims.length,events:events.length,memberRows:memberEvents.length,memberYears:coverage.member_years.length,dateFacts:roster.date_evidence.length,matrix:matrix.counts,backup:backupName},null,2));


