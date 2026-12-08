import fs from 'node:fs';

const date='2026-11-23';
const evidence=[
  'AKB15-S948','AKB15-S949','AKB15-S950','AKB15-S951',
  'AKB15-C944','AKB15-C945','AKB15-C946','AKB15-C947',
  'data/research/2026-10-25-akb-milestones/events.json#akb-2010-beginner-original-video-pre-release-screenings',
  'data/research/2026-10-25-akb-milestones/events.json#akb-2010-beginner-video-rumor-and-label-response',
  'data/research/2026-10-25-akb-milestones/events.json#akb-2010-beginner-original-and-dvd-video-release-routes',
  'data/research/2026-10-25-akb-milestones/events.json#akb-2010-beginner-original-video-recochoku-chart-report',
  'docs/research/akb-2010-beginner-video-version-and-media-route-h183.md',
  'src/world/akb-moments-v63.ts','src/sim/akb-life.ts',
];
const criteria=[
  ['A','Keep the October 15 article, October 26 media report, November 2 chart story and in-game availability dates distinct.','AKB15-S948; AKB15-S949; AKB15-S950; src/world/akb-moments-v63.ts'],
  ['B','Attribute the September 21 and October 10 preview screenings only to the later J-CAST report; do not turn them into player attendance or universal exposure.','AKB15-S948; docs/research/akb-2010-beginner-video-version-and-media-route-h183.md'],
  ['C','Attribute the online rumor to J-CAST and do not present it as fan consensus or a verified production cause.','AKB15-S948; src/world/akb-moments-v63.ts'],
  ['D','Attribute King Records’ “not originally planned as a CD extra” response through J-CAST, and preserve that the publication route was still undecided in that October 15 report.','AKB15-S948; AKB15-C944; AKB15-C945'],
  ['E','Keep the October 26 report as a later update; do not rewrite it as proof that the October 15 uncertainty was false or that all distribution details were settled.','AKB15-S948; AKB15-S949'],
  ['F','Attribute the GyaO! DVD-version digest, planned Recochoku original release and content warning to RBB; do not assert regional, device or account access.','AKB15-S949; AKB15-C946'],
  ['G','Use a text-only content warning and neutral summary; do not play, embed or reproduce graphic footage.','AKB15-S949; src/sim/akb-life.ts'],
  ['H','Use King Records’ “DVD VER.” product label only for the named catalog product, not as a complete edit history.','AKB15-S951; AKB15-C946'],
  ['I','Attribute the Recochoku daily-chart and relative-download claims to the syndicated Searchina/Livedoor report; keep the primary chart ledger and absolute count unknown.','AKB15-S950; AKB15-C947'],
  ['J','Keep three dated cards inside one media-topic family; do not count screenings, rumor, format update and chart report as four separate 2010 topics.','src/world/akb-moments-v63.ts; data/research/2026-10-25-akb-milestones/events.json'],
  ['K','Offer read, save, compare, delay or skip choices without requiring purchase, account registration, video playback, download or attendance.','src/sim/akb-life.ts'],
  ['L','Let age, work/shift, household resources and residence affect only optional time/access wording; do not claim actual platform availability or historical exposure rates.','src/sim/akb-life.ts'],
  ['M','Allow later rediscovery through the player’s own reading sequence without converting it into a prior viewing or attendance memory.','src/sim/akb-life.ts'],
  ['N','Reuse four existing sources and claims; add no central source, claim, event, member-event, member-year or member-topic rows.','AKB15-S948; AKB15-S949; AKB15-S950; AKB15-S951; src/world/akb-moments-v63.ts'],
  ['O','Freeze growth-0.72.0 and activate .73 with moments v63, members v35 and save schema 1.','src/sim/engine-v72.ts; src/sim/akb-life-v72.ts; src/sim/engine.ts'],
  ['P','Retain 60 old engine routes from .72 through .13 and mark all criteria code-wired but runtime unverified.','src/sim/engine.ts; H723 runtime manifest'],
].map(([suffix,criterion,source])=>({id:`H723-${suffix}`,criterion,source,implemented:true,runtime_verified:false}));

const playableFile='config/qa/playable-slice-matrix.json';
const playable=JSON.parse(fs.readFileSync(playableFile,'utf8'));
if(playable.engine_version!=='growth-0.72.0'||playable.features.length!==139||playable.features.some(row=>row.id.startsWith('H723-'))){
  throw new Error('Unexpected playable matrix baseline before H723');
}
playable.engine_version='growth-0.73.0';
playable.updated_at=date;
playable.features.push({
  id:'H723-2010-beginner-original-dvd-pv-media-chain',
  title:'2010《Beginner》原版／DVD PV：先行報道、版本分流與平台榜消息',
  status:'runtime_code_wired_unverified',
  scope:'Three optional text-only media cards in one event family. Source-attributed rumor and label response, later DVD/original distribution report with content warning, and one syndicated chart report. No video playback, download, purchase, attendance, regional access or member affinity is modeled.',
  acceptance:criteria,
  runtime_verified:false,
  evidence,
  verification_note:'Static code, source, matrix, version-route and backup-hash inspection only. No validator, typecheck, build, tests, browser, gameplay, save/load, old-save or replay was run.',
});

const historyFile='config/qa/history-interaction-matrix.json';
const history=JSON.parse(fs.readFileSync(historyFile,'utf8'));
if(history.runtime!=='growth-0.72.0'||history.counts.rows!==577||history.rows.some(row=>row.id==='H723'))throw new Error('Unexpected history matrix baseline before H723');
history.date=date;
history.runtime='growth-0.73.0';
history.current_engine='growth-0.73.0';
const oldH183=history.rows.find(row=>row.id==='H183');
if(!oldH183||oldH183.runtime_status!=='gap')throw new Error('Expected H183 research-only gap before runtime wiring');
oldH183.runtime_status='partial_mechanism';
oldH183.runtime_verified=false;
oldH183.tested_engine='growth-0.73.0 code-wired; static inspection only';
oldH183.note='H723 connects the existing research-only H183 into three optional text-only cards. Runtime, content warning UI, regional access, save/load and replay remain unverified.';
history.rows.push({
  id:'H723',
  subject:'2010《Beginner》原版／DVD PV報道與配信榜媒體鏈',
  year_range:'2010',
  claim_ids:['AKB15-C944','AKB15-C945','AKB15-C946','AKB15-C947'],
  claim_source:'data/research/2026-10-25-akb-milestones/claims.json',
  research_status:'Reuses H183’s four existing sources and four claims. The October 15 J-CAST rumor/label response, October 26 RBB distribution-route report, King Records DVD VER. catalog label, and November 2 syndicated chart report remain attributed to their own sources and dates.',
  runtime_status:'partial_mechanism',
  runtime_verified:false,
  partial_mechanism_verified:false,
  tested_engine:'growth-0.73.0 code-wired; static inspection only',
  acceptance_contract:'Present three optional, text-only cards as one media family. Separate the publication and in-game availability dates. Attribute the rumor, label response, GyaO!/Recochoku plans, DVD VER. product label and later chart claims to their actual source levels. Keep the original chart ledger, absolute downloads, exact edit rationale and regional/device/account access unknown. Use a content warning and opt-out without playing or reproducing imagery. Do not infer a player’s prior screening attendance, PV viewing, purchase, download or fan consensus. Reading order may create only a player-specific later-memory callback. No member-event or member-year row is created.',
  evidence,
  note:'Static wiring only; runtime, save/load, old-save, replay, browser and content-warning presentation are unverified.',
});
history.counts={rows:578,checks:577,fully_verified_contracts:0,partial_mechanism:54,gap:521,reference_study_only:2,runtime_verified_contracts:0};
history.overall_completion_percentage=null;
history.research_budget_checkpoints.push({
  id:'H723',
  scope:'One pre-indexed H183 media family selected after confirming the 2010 five-single release dates, Beginner chart/sales chain and award season were already connected; no duplicate mandatory-single or ranking topic was added.',
  candidate_comparison_multiplier:2,
  hard_candidate_ceiling_multiplier:3,
  selected_distinct_event_families:1,
  existing_family_reused:'H183 2010 Beginner original/DVD PV media route',
  existing_sources_reused:4,
  existing_claims_reused:4,
  new_sources:0,
  new_claims:0,
  new_group_events:0,
  new_member_events:0,
  new_member_years:0,
  new_topics:0,
  runtime_moments_added:3,
  runtime_verified:false,
  validation:'static source/reference/version/matrix/backup inspection only; no validator, typecheck, build, test, browser, gameplay, save/load or replay'
});

const manifest={
  id:'H723',date,status:'runtime_code_wired_unverified',
  baseline:{engine:'growth-0.72.0',moments:'v62',members:'v34',save_schema:1,playable_features:139,history:{rows:577,checks:576,partial_mechanism:52,gap:522,reference_study_only:2,runtime_verified:0}},
  candidate_comparison:[
    {family:'2010 official single release dates and chart/sales chain',decision:'already connected by H588/H710/H712; not duplicated'},
    {family:'H183 Beginner original/DVD PV media route',indexed_sources:['AKB15-S948','AKB15-S949','AKB15-S950','AKB15-S951'],decision:'selected; four existing sources/claims support a source-attributed media chain with content-warning and opt-out choices'},
  ],
  additions:{engine:'growth-0.73.0',moments:'v63',members:'v35',save_schema:1,moment_ids:['akb-2010-beginner-video-rumor-and-label-response','akb-2010-beginner-original-and-dvd-video-release-routes','akb-2010-beginner-original-video-recochoku-chart-report'],one_event_family:true,central_source_rows:0,central_claim_rows:0,central_group_events:0,central_member_events:0,central_member_years:0,central_topics:0,runtime_source_links_added:4,playable_features:140,criteria:criteria.length,criteria_code_wired:criteria.length,criteria_runtime_verified:0},
  sources:{reused_ids:['AKB15-S948','AKB15-S949','AKB15-S950','AKB15-S951'],newly_opened:0,runtime_catalog_links_added:4,central_research_source_rows_added:0},
  event:{existing_research_event_family:'H183',dated_source_claims_reused:4,prior_screenings_are_not_player_attendance:true,original_chart_ledger:'unknown',absolute_downloads:'unknown',regional_access:'unknown',content_playback:false,member_year_rows_added:0},
  h722_provenance_correction:{member_id:'akb-person:58acc539cf8e',name_ja:'久保怜音',previous_verification_label:'official_public_publication',corrected_verification_label:'contemporaneous_media_reporting',generation_or_accession_departure_dates_added:0,member_year_credit_added:0},
  verification:{history_rows:history.counts.rows,history_checks:history.counts.checks,history_partial:history.counts.partial_mechanism,history_gap:history.counts.gap,runtime_verified:0,validator:'not run',typecheck:'not run',build:'not run',tests:'not run',browser:'not run',gameplay:'not run',save_load:'not run',old_save:'not run',replay:'not run'},
  evidence,acceptance:criteria,
};
fs.writeFileSync(playableFile,JSON.stringify(playable,null,2)+'\n','utf8');
fs.writeFileSync(historyFile,JSON.stringify(history,null,2)+'\n','utf8');
fs.writeFileSync('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h723.json',JSON.stringify(manifest,null,2)+'\n','utf8');
console.log(`H723 matrices and runtime manifest updated; ${criteria.length}/${criteria.length} criteria are marked statically implemented, runtime verified 0.`);
