import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n','utf8');
const base='data/research/2026-10-25-akb-milestones/';
const moment='akb-2010-oricon-annual-single-chart';
const family='akb-2010-oricon-year-end-singles-ranking-beginner-and-heavy-rotation';
const sourceIds=['AKB15-S1450','AKB15-S1451'];
const claimIds=['AKB15-C1456','AKB15-C1457'];
const responseIds=['oricon-annual-read','oricon-annual-compare','oricon-annual-save'];

const sources=read(base+'sources.json');
for(const id of sourceIds){
  const row=sources.find(x=>x.id===id);
  if(!row)throw new Error('Missing source '+id);
  row.retrieved_at='2026-11-23';
  const prefix='Directly reopened '+id+' on 2026-11-23; ';
  if(!row.observed_via.startsWith(prefix))row.observed_via=prefix+row.observed_via;
}
write(base+'sources.json',sources);
const claims=read(base+'claims.json');
for(const id of claimIds)if(!claims.some(x=>x.id===id))throw new Error('Missing claim '+id);
const events=read(base+'events.json');
const event=events.find(x=>x.id===family);
if(!event?.playability?.startsWith('research_only'))throw new Error('Central chart event must remain research_only.');

const criteria=[
 ['A','先凍結growth-0.82與akb-life-v82，再啟用.83並保留.82路由及schema 1版本白名單。','output/h733/frozen-v82-sha256.json; src/sim/engine.ts; src/sim/engine-v82.ts; src/sim/save.ts'],
 ['B','沿用既有2010-12-20 ORICON年度榜moment與原來源，不新增moment、source、claim或事件列。','akb-2010-oricon-annual-single-chart; AKB15-S1450/S1451; AKB15-C1456/C1457'],
 ['C','把官方榜期寫為2009-12-28付至2010-12-20付，不改稱完整曆年。','AKB15-C1456; src/sim/akb-life.ts'],
 ['D','把作品枚數榜、作品金額榜及歌手總額榜分清；不混為一個銷售數。','AKB15-S1450; src/sim/akb-life.ts'],
 ['E','將約95.4萬／71.3萬枚及Pink Lady歷史比較明確歸因同期MANTANWEB報道。','AKB15-S1451/C1457; src/sim/akb-life.ts'],
 ['F','選項可讀、比較、保存榜單；免費、不要求買CD、不推定玩家收聽或購買。','src/sim/akb-life.ts'],
 ['G','按學生、輪班／工作、家庭與地域加入生活提示，不把媒體接觸當作全國必然。','src/sim/akb-life.ts'],
 ['H','只為三種已定義response更新粉絲興趣，略過仍保留完整路線。','src/sim/akb-life.ts'],
 ['I','保存個人年度榜記憶，數年後回望時不將作品枚數寫成買家或粉絲數。','src/sim/akb-life.ts'],
 ['J','12月30日獎項結果只對曾接觸榜單者顯示個人消息次序，榜單與獎項不互相造成。','src/sim/akb-life.ts; H347 event'],
 ['K','2011回聲仍允許新飯首次接觸；不假設每位玩家曾在2010追看。','src/sim/akb-life.ts'],
 ['L','中央年度榜事件維持research_only；H733 matrix只標partial mechanism。','events.json; config/qa/history-interaction-matrix.json'],
 ['M','增加獨立H733 playable與history矩陣列；保持H347 gap、H732 partial及分母unknown。','config/qa/playable-slice-matrix.json; config/qa/history-interaction-matrix.json'],
 ['N','保留source／claim／group-event／member-event／member-year新增數為0。','sources.json; claims.json; events.json; member-events.json'],
 ['O','保留candidate pool 18 event families／50 assignment leads。','member-year-candidate-event-reconciliation-h728.json'],
 ['P','全部內容runtime_verified=false；不可把靜態審核稱作已實玩或存檔驗證。','runtime-vertical-slice-h733.json; QA report'],
];
const acceptance=criteria.map(([id,criterion,evidence])=>({id:'H733-'+id,criterion,evidence,implemented:true,runtime_verified:false}));
const playablePath='config/qa/playable-slice-matrix.json';
const playable=read(playablePath);
if(playable.features.length!==149||playable.features.some(x=>x.id==='H733-2010-oricon-annual-chart-and-award-memory'))throw new Error('Unexpected H733 playable baseline.');
playable.engine_version='growth-0.83.0';playable.updated_at='2026-11-23';
playable.features.push({
  id:'H733-2010-oricon-annual-chart-and-award-memory',
  title:'2010年ORICON年度榜：作品統計與唱片大賞分開',
  status:'runtime_code_wired_unverified',
  scope:'Add three optional read/compare/save choices to the existing 2010-12-20 chart news item. Preserve source category, chart period and rounded secondary figures. A dated personal memory may echo into the 2010-12-30 award result, but the chart and award are independent outcomes.',
  acceptance,runtime_verified:false,
  evidence:[...sourceIds,...claimIds,family,moment,'akb-2010-beginner-record-award-result','akb-2011-flying-get-record-award-result','src/sim/akb-life.ts','src/sim/engine-v82.ts','src/sim/akb-life-v82.ts','src/sim/engine.ts','src/sim/save.ts'],
  verification_note:'Static source/data/code/matrix review only; no TypeScript compile, build, tests, browser, gameplay, save/load, old-save or replay was run.'
});
write(playablePath,playable);

const historyPath='config/qa/history-interaction-matrix.json';
const history=read(historyPath);
if(history.rows.some(x=>x.id==='H733'))throw new Error('H733 history row already exists.');
const h347=history.rows.find(x=>x.id==='H347');
const h732=history.rows.find(x=>x.id==='H732');
if(!h347||h347.runtime_status!=='gap'||!h732||h732.runtime_status!=='partial_mechanism')throw new Error('H347/H732 boundary changed unexpectedly.');
history.rows.push({
  id:'H733',
  subject:'2010 ORICON年度單曲榜及《Beginner》獎季個人消息回聲',
  year_range:'2010-12-20/2010-12-30',
  claim_ids:claimIds,
  claim_source:base+'claims.json',
  research_status:'直接重開ORICON 2010-12-20官方公告及同期MANTANWEB報道；保留榜期、枚數／金額／歌手總額類別差異與約數來源口徑。',
  runtime_status:'partial_mechanism',
  runtime_verified:false,
  partial_mechanism_verified:false,
  tested_engine:'growth-0.83.0 code-wired; static inspection only',
  acceptance_contract:'沿用既有年度單曲榜moment與來源。玩家可讀、比較、保存或略過；學業、輪班、工時、家庭及地域改變虛構玩家提示，不改榜單。作品枚數不等於購買者／粉絲人數；12月20日年度榜記憶可在12月30日唱片大賞結果接成個人讀報先後，但兩種結果分屬不同制度，互不造成。沒有消費、收聽、現場或成員私訊假設。',
  evidence:[...sourceIds,...claimIds,family,moment,'akb-2010-beginner-record-award-result','src/sim/akb-life.ts','src/sim/engine.ts','src/sim/save.ts'],
  notes:'中央事件維持research_only；程式接線只作靜態確認。H347維持gap，H732維持partial mechanism；完整人年分母unknown。'
});
history.counts.rows++;history.counts.checks++;history.counts.partial_mechanism++;history.date='2026-11-23';
write(historyPath,history);

const summaryPath='output/r15-summary.json';
const summary=read(summaryPath);
summary.history_matrix_rows=history.counts.rows;summary.history_matrix_checks=history.counts.checks;
summary.history_matrix_gaps=history.counts.gap;summary.history_matrix_partial_mechanism=history.counts.partial_mechanism;
summary.history_matrix_reference_study_only=history.counts.reference_study_only;summary.history_matrix_full=history.counts.fully_verified_contracts;
summary.history_matrix_gap=history.counts.gap;summary.history_matrix_partial=history.counts.partial_mechanism;summary.history_matrix_reference_only=history.counts.reference_study_only;
summary.current_history_matrix={...history.counts};
summary.h733_runtime_catalog_delta={baseline_slice:'H732',baseline_runtime_moment_count:344,added_runtime_moments:0,runtime_moment_count_after_code_change:344,modified_existing_moment_id:moment,added_available_year:null,active_engine_version:'growth-0.83.0',runtime_verified:false,note:'H733 adds choices and a delayed memory link to an existing 2010 chart moment; it adds no moment card. R15 current_runtime_snapshot keeps the validator locked historical research count of 343.'};
write(summaryPath,summary);

const reconciliationPath='data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json';
const reconciliation=read(reconciliationPath);
const prior=reconciliation.remaining_candidate_pool_after_h732;
if(prior.distinct_event_families!==18||prior.candidate_member_year_assignment_leads!==50)throw new Error('Unexpected candidate reserve.');
reconciliation.selected_h733={event_family_id:family,event_date:'2010-12-20',followup_date:'2010-12-30',source_ids:sourceIds,claim_ids:claimIds,existing_group_event_rows_reused:1,existing_member_event_rows_reused:0,new_runtime_moments:0,new_source_rows:0,new_claim_rows:0,new_group_event_rows:0,new_member_event_rows:0,new_member_year_rows:0,member_year_credit_added:0,candidate_family_retired:0,candidate_leads_retired:0,reason:'Convert an already indexed mandatory 2010 ORICON annual chart into three optional choices and a conditional personal-memory bridge to the independently reported 2010 award result. No new candidate lead or event card is required.'};
reconciliation.remaining_candidate_pool_after_h733={...prior};
reconciliation.runtime_verified=false;write(reconciliationPath,reconciliation);

const manifest={id:'H733',status:'runtime_code_wired_unverified',runtime_verified:false,existing_event_family_id:family,existing_moment_id:moment,followup_moment_id:'akb-2010-beginner-record-award-result',source_ids:sourceIds,claim_ids:claimIds,response_ids:responseIds,criteria:acceptance,new_runtime_moments:0,new_source_rows:0,new_claim_rows:0,new_group_event_rows:0,new_member_event_rows:0,new_member_year_rows:0,member_year_credit_added:0,runtime_catalog_count_after_code_change:344,candidate_pool:{event_families:18,assignment_leads:50,full_member_year_denominator:null},evidence_note:'Both existing central chart and award rows remain research_only. H733 wires only optional player choices and conditional personal memory; no buyer count, audience reach, attendance, purchase or member response is inferred.'};
write(base+'runtime-vertical-slice-h733.json',manifest);
console.log('Applied H733 metadata: '+acceptance.length+' criteria; Playable '+playable.features.length+'; History '+history.counts.rows+'/'+history.counts.checks+'/'+history.counts.partial_mechanism+'/'+history.counts.gap+'/'+history.counts.reference_study_only+'/0; reserve 18/50.');
