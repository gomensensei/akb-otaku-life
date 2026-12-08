import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root=process.cwd();
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const write=(p,s)=>fs.writeFileSync(path.join(root,p),s,'utf8');
const jr=p=>JSON.parse(read(p));
const jw=(p,v)=>write(p,JSON.stringify(v,null,2)+'\n');
process.on('uncaughtException',error=>{
 try{
  const manifest=jr('output/h740/prewrite-2026-11-24/manifest.json');
  for(const entry of manifest.files)fs.copyFileSync(path.join(root,entry.backup),path.join(root,entry.path));
  for(const p of ['src/sim/engine-v89.ts','src/sim/akb-life-v89.ts','src/world/akb-moments-v79.ts','output/h740/frozen-v89-sha256.json','output/h740/runtime-vertical-slice-h740.json']){const q=path.join(root,p);if(fs.existsSync(q))fs.unlinkSync(q);}
  console.error('H740 apply aborted; restored verified prewrite backups.');
 }catch(rollbackError){console.error('H740 rollback failed:',rollbackError);}
 console.error(error);process.exitCode=1;
});
function once(s,a,b,label){const i=s.indexOf(a);if(i<0||s.indexOf(a,i+a.length)>=0)throw Error(label+' expected once');return s.slice(0,i)+b+s.slice(i+a.length);}
function appendUnique(a,rows,key,label){for(const x of rows){if(a.some(y=>y[key]===x[key]))throw Error(label+' duplicate '+x[key]);a.push(x);}}
if(fs.existsSync(path.join(root,'output/h740/runtime-vertical-slice-h740.json')))throw Error('H740 already applied');
if(JSON.parse(read('package.json')).version!=='0.89.0')throw Error('Expected 0.89.0 baseline');
const base='data/research/2026-10-25-akb-milestones/';
const ids={short:'akb-2013-kashiwagi-short-cake-solo-debut-single-release',chart:'akb-2013-kashiwagi-shortcake-oricon-daily-no1-notice',bluray:'akb-2013-kashiwagi-second-solo-live-bluray-release',birthday:'akb-2013-kashiwagi-birthday-wedding-solo-single-release'};
for(const f of ['src/sim/engine.ts','src/sim/akb-life.ts']){const dest=f==='src/sim/engine.ts'?'src/sim/engine-v89.ts':'src/sim/akb-life-v89.ts';if(fs.existsSync(path.join(root,dest)))throw Error(dest+' already exists');fs.copyFileSync(path.join(root,f),path.join(root,dest));}
let frozen=read('src/sim/engine-v89.ts');
frozen=once(frozen,"from './akb-life';","from './akb-life-v89';",'frozen life dependency');write('src/sim/engine-v89.ts',frozen);
const srcRows=[
{id:'AKB15-S2323',title:'エイベックス・ポータル公式ディスコグラフィー：柏木由紀の2013年ソロ作品',url:'https://avexnet.jp/contents/KAYUK-XXXX-XXXX/discography',published_at:null,publication_date_status:'現行公式作品目錄直接重開；原始頁面刊載／更新日期未保留。',retrieved_at:'2026-11-24',source_level:'A_official_current_artist_discography',retrieval_status:'directly_reopened_2026-11-24',observed_via:'頁面列「ショートケーキ」2013-02-06、「Birthday wedding」2013-10-16，以及「柏木由紀 2nd ソロライブ 寝ても覚めてもゆきりんワールド ～夢中にさせちゃうぞっ♡～」Blu-ray 2013-06-19。核實作品與列示日期；不證明玩家聽過、購買、借閱或現場參與。',content_sensitivity:'public_artist_discography_and_product_metadata',rights_status:'metadata and concise factual paraphrase only; no audio, images or lyrics copied',claims:['AKB15-C2319','AKB15-C2321','AKB15-C2322']},
{id:'AKB15-S2324',title:'Avex同期官方消息：ソロデビューシングル「ショートケーキ」及 2/6付 ORICON 日榜第一',url:'https://avexnet.jp/contents/KAYUK-XXXX-XXXX/news/1004370',published_at:'2013-02-07',publication_date_status:'官方新聞頁直接顯示2013-02-07。',retrieved_at:'2026-11-24',source_level:'A_official_contemporaneous_artist_news',retrieval_status:'directly_reopened_2026-11-24',observed_via:'Avex官方於2013-02-07公告，稱「ショートケーキ」在2/6付ORICONデイリーチャート獲第1位。只記公告歸因及日榜口徑；未列銷量數字或週榜排名。',content_sensitivity:'public_chart_announcement',rights_status:'metadata and concise factual paraphrase only; no article text, images, audio or lyrics copied',claims:['AKB15-C2319','AKB15-C2320']},
{id:'AKB15-S2325',title:'Avex Portal 官方「Birthday wedding」商品頁及歷史抽選／封入特典說明',url:'https://avexnet.jp/contents/KAYUK-XXXX-XXXX/discography/1005589',published_at:null,publication_date_status:'現行官方商品頁直接重開；原始頁面刊載／更新日期未保留。',retrieved_at:'2026-11-24',source_level:'A_official_product_metadata_current_page',retrieval_status:'directly_reopened_2026-11-24',observed_via:'官方頁列「Birthday wedding」2013-10-16發售、六種CD+DVD形態；頁面記載全形態應募券、抽選premium-seat企劃與限量／隨機特典。只記頁面條款，不代表個人資格、中選、派發或玩家消費。',content_sensitivity:'public_product_terms_and_lottery_offer',rights_status:'metadata and concise factual paraphrase only; no images, audio or lyrics copied',claims:['AKB15-C2321']}
];
const claimRows=[
{id:'AKB15-C2319',claim:'Avex官方目錄列柏木由紀「ショートケーキ」於2013-02-06發售；Avex翌日公告稱其為solo debut單曲。目錄／同期公告確認作品身分及發售日，不代表玩家收聽或購買。',source_ids:['AKB15-S2323','AKB15-S2324'],event_date:'2013-02-06',known_since:'2013-02-07',date_precision:'官方目錄列發售日；solo debut稱呼見次日同期官方公告。',verification_status:'verified_official_discography_crosschecked_with_contemporaneous_artist_news',scope:'One public solo-work topic; no player listening, purchase, ticket eligibility or attendance inferred.'},
{id:'AKB15-C2320',claim:'Avex官方2013-02-07消息稱柏木由紀solo debut單曲「ショートケーキ」在2/6付ORICONデイリーチャート取得第1位。這是官方對日榜結果的公告，不提供銷量枚數或週榜名次。',source_ids:['AKB15-S2324'],event_date:'2013-02-06',known_since:'2013-02-07',date_precision:'公告日2013-02-07；榜單日為2/6付，榜別明確為daily。',verification_status:'verified_official_artist_notice_of_daily_chart_result',scope:'Attribute the ranking to Avex; no units, weekly rank, fan count or player purchase inferred.'},
{id:'AKB15-C2321',claim:'Avex官方唱片目錄列「Birthday wedding」於2013-10-16發售；商品頁列六種CD+DVD形態及抽選premium-seat應募、隨機／限量特典。原始商品頁刊載／更新時間未保留。',source_ids:['AKB15-S2323','AKB15-S2325'],event_date:'2013-10-16',known_since:null,date_precision:'官方目錄列發售日；產品頁當前可見，原始公布時間unknown。',verification_status:'verified_official_discography_and_product_metadata_with_publication_date_unknown',scope:'Historic offer terms only; not player eligibility, application, win, item receipt, purchase or attendance.'},
{id:'AKB15-C2322',claim:'Avex官方唱片目錄列「柏木由紀 2nd ソロライブ 寝ても覚めてもゆきりんワールド ～夢中にさせちゃうぞっ♡～」Blu-ray發售日為2013-06-19。目錄可核商品與列示日期；不證明玩家取得或看過影像。',source_ids:['AKB15-S2323'],event_date:'2013-06-19',known_since:null,date_precision:'官方現行目錄列2013-06-19；原始頁面刊載／更新日期unknown。',verification_status:'verified_official_discography_product_metadata; original_publication_date_unknown',scope:'Optional later home-video access topic; no purchase, borrowing, availability, playback or live-show date inferred.'}
];
const eventRows=[
{id:'akb-2013-kashiwagi-shortcake-solo-debut-release',generation:3,member_ids:['akb-person:d05fc2cc24fd'],member_names_ja:['柏木由紀'],event_date:'2013-02-06',known_since:'2013-02-07',kind:'member_solo_single_release',source_ids:['AKB15-S2323','AKB15-S2324'],claim_ids:['AKB15-C2319'],verification_status:'official discography release date and contemporaneous Avex debut notice',actual_attendance:'not_applicable',playability:'research_only; product metadata does not prove player listening, purchase or access.',scope_note:'One solo-work family; release formats are not separate events.'},
{id:'akb-2013-kashiwagi-shortcake-oricon-daily-no1',generation:3,member_ids:['akb-person:d05fc2cc24fd'],member_names_ja:['柏木由紀'],event_date:'2013-02-06',known_since:'2013-02-07',kind:'official_artist_announcement_of_oricon_daily_chart_no1',source_ids:['AKB15-S2324'],claim_ids:['AKB15-C2320'],verification_status:'dated official Avex news; result explicitly says 2/6付 daily chart No.1',actual_attendance:'not_applicable',playability:'research_only; optional notice reading, no units or weekly rank inferred.',scope_note:'Separate date-stamped chart-announcement topic tied to the single; not a sales or fan-count claim.'},
{id:'akb-2013-kashiwagi-second-solo-live-bluray-release',generation:3,member_ids:['akb-person:d05fc2cc24fd'],member_names_ja:['柏木由紀'],event_date:'2013-06-19',known_since:null,kind:'member_named_solo_live_bluray_product_release',source_ids:['AKB15-S2323'],claim_ids:['AKB15-C2322'],verification_status:'current official Avex discography lists 2013-06-19 Blu-ray; original page publication date unknown',actual_attendance:'not_applicable',playability:'research_only; optional later catalogue lookup; no performance date, purchase, lending or viewing inferred.',scope_note:'Home-video product release only, not the date of the live performance.'},
{id:'akb-2013-kashiwagi-birthday-wedding-solo-release',generation:3,member_ids:['akb-person:d05fc2cc24fd'],member_names_ja:['柏木由紀'],event_date:'2013-10-16',known_since:null,kind:'member_solo_single_release_with_published_product_terms',source_ids:['AKB15-S2323','AKB15-S2325'],claim_ids:['AKB15-C2321'],verification_status:'official catalogue date and current product terms; original page date unknown',actual_attendance:'not_applicable',playability:'research_only; historical offer does not prove purchase, eligibility, application or result.',scope_note:'Six product forms count as one work; random bonuses are not additional works or guaranteed results.'}
];
const memberRows=[
{id:'akb15-member-h740-kashiwagi-shortcake-release-d05fc2cc24fd',generation:3,cohort:'3期',member_id:'akb-person:d05fc2cc24fd',member_name_ja:'柏木由紀',event_date:'2013-02-06',known_since:'2013-02-07',kind:'member_named_solo_debut_single_release',topic_group:'2013_kashiwagi_shortcake_solo_debut',related_event_id:eventRows[0].id,source_ids:['AKB15-S2323','AKB15-S2324'],claim_ids:['AKB15-C2319'],verification_status:'official current discography crosschecked with contemporaneous Avex announcement',content_sensitivity:'public professional work; no private response inferred',member_year_counted:true,research_target_tier:'historical_kami8_priority_8_topics',participation_role:'Avex labels this as her solo debut and lists the 2013-02-06 release.',playability:'runtime_code_wired_unverified; optional record reading, no purchase or listening presumed',date_precision:'release date in catalogue; debut label in 2013-02-07 notice',scope_note:'One work topic; formats are not counted separately.'},
{id:'akb15-member-h740-kashiwagi-shortcake-chart-d05fc2cc24fd',generation:3,cohort:'3期',member_id:'akb-person:d05fc2cc24fd',member_name_ja:'柏木由紀',event_date:'2013-02-06',known_since:'2013-02-07',kind:'official_daily_chart_result_announcement_for_solo_work',topic_group:'2013_kashiwagi_shortcake_oricon_daily_announcement',related_event_id:eventRows[1].id,source_ids:['AKB15-S2324'],claim_ids:['AKB15-C2320'],verification_status:'verified official artist announcement; explicitly daily chart',content_sensitivity:'public chart fact',member_year_counted:true,research_target_tier:'historical_kami8_priority_8_topics',participation_role:'Named solo single was announced as No.1 on the dated daily chart.',playability:'runtime_code_wired_unverified; news reading only; no units or weekly rank',date_precision:'announcement 2013-02-07 about 2/6付 chart',scope_note:'Separate chart-news topic, not sales quantity or audience measure.'},
{id:'akb15-member-h740-kashiwagi-solo-live-bluray-d05fc2cc24fd',generation:3,cohort:'3期',member_id:'akb-person:d05fc2cc24fd',member_name_ja:'柏木由紀',event_date:'2013-06-19',known_since:null,kind:'member_solo_live_home_video_release',topic_group:'2013_kashiwagi_second_solo_live_bluray',related_event_id:eventRows[2].id,source_ids:['AKB15-S2323'],claim_ids:['AKB15-C2322'],verification_status:'current official discography; original page date unknown',content_sensitivity:'public product metadata',member_year_counted:true,research_target_tier:'historical_kami8_priority_8_topics',participation_role:'Named in official catalogue entry for 2nd solo live Blu-ray product.',playability:'runtime_code_wired_unverified; later optional product lookup, no viewing or ownership inferred',date_precision:'catalogue lists product release date; performance date and original page date unknown',scope_note:'Separate from underlying live performance; no player access inferred.'},
{id:'akb15-member-h740-kashiwagi-birthday-wedding-d05fc2cc24fd',generation:3,cohort:'3期',member_id:'akb-person:d05fc2cc24fd',member_name_ja:'柏木由紀',event_date:'2013-10-16',known_since:null,kind:'member_solo_single_release',topic_group:'2013_kashiwagi_birthday_wedding_solo_single',related_event_id:eventRows[3].id,source_ids:['AKB15-S2323','AKB15-S2325'],claim_ids:['AKB15-C2321'],verification_status:'official discography and current terms page; original publication date unknown',content_sensitivity:'public work and product offer; no player result inferred',member_year_counted:true,research_target_tier:'historical_kami8_priority_8_topics',participation_role:'Named solo single release with historically listed offer terms.',playability:'runtime_code_wired_unverified; optional offer reading, no purchase, application or win inferred',date_precision:'catalogue release date; current terms page date unknown',scope_note:'Six forms and random bonuses collapse to one work topic.'}
];
const src=jr(base+'sources.json'),cl=jr(base+'claims.json'),ev=jr(base+'events.json'),me=jr(base+'member-events.json');
appendUnique(src,srcRows,'id','source');appendUnique(cl,claimRows,'id','claim');appendUnique(ev,eventRows,'id','event');appendUnique(me,memberRows,'id','member-event');
jw(base+'sources.json',src);jw(base+'claims.json',cl);jw(base+'events.json',ev);jw(base+'member-events.json',me);
const covPath='data/research/2026-10-25-member-chronology/member-year-coverage.json',cov=jr(covPath),my=cov.member_years.find(x=>x.id==='akb-person:d05fc2cc24fd@2013');
if(!my||my.counted_topic_count!==2||my.required_topic_count!==8)throw Error('柏木2013 baseline changed');
my.counted_topic_ids.push(...memberRows.map(x=>x.topic_group));my.counted_topic_count=6;my.assigned_target_status='below_assigned_target_no_forced_search';my.coverage_status='meets_minimum_topic_target';
my.supporting_date_facts.push(
{fact_type:'date_specific_public_solo_work',date_value:'2013-02-06',source_ids:['AKB15-S2323','AKB15-S2324'],status:'Avex目錄列「ショートケーキ」發售日，同期Avex新聞稱solo debut；不推定收聽或購買。',interpretation:'One sourced solo-work topic; formats are not separate events.'},
{fact_type:'official_chart_announcement',date_value:'2013-02-06',source_ids:['AKB15-S2324'],status:'Avex於2013-02-07公告「2/6付」ORICON日榜第一。',interpretation:'A chart-news topic; no units or weekly result inferred.'},
{fact_type:'date_specific_public_solo_home_video_release',date_value:'2013-06-19',source_ids:['AKB15-S2323'],status:'Avex現行官方目錄列2nd solo live Blu-ray發售日；原頁公告時間unknown。',interpretation:'One product topic, not proof of playback or concert date.'},
{fact_type:'date_specific_public_solo_work',date_value:'2013-10-16',source_ids:['AKB15-S2323','AKB15-S2325'],status:'Avex目錄列「Birthday wedding」發售日；現行頁列offer terms，原頁刊載時間unknown。',interpretation:'Six forms collapse to one work; no application or lottery result inferred.'});
cov.updated_at='2026-11-24';jw(covPath,cov);

const world=[
"import {AKB_MOMENTS as V78} from './akb-moments-v78';",
"import type {AkbMoment} from './akb-moments-v12';",
"export * from './akb-moments-v78';",
"export const KASHIWAGI_SHORTCAKE_RELEASE='"+ids.short+"';",
"export const KASHIWAGI_BIRTHDAY_WEDDING_RELEASE='"+ids.birthday+"';",
"export const KASHIWAGI_SHORTCAKE_CHART_NOTICE='"+ids.chart+"';",
"export const KASHIWAGI_SOLO_LIVE_BLURAY_RELEASE='"+ids.bluray+"';",
"const kashiwagiWorks=V78.map((m):AkbMoment=>{",
" if(m.id===KASHIWAGI_SHORTCAKE_RELEASE)return {...m,sources:['AKB15-S2323'],text:'Avex官方唱片目錄列柏木由紀個人出道單曲「ショートケーキ」於2013年2月6日發售。作品可成為當日接觸或日後補認識的入口；目錄日期不證明你聽過、買過或取得活動券。'};",
" if(m.id===KASHIWAGI_BIRTHDAY_WEDDING_RELEASE)return {...m,sources:['AKB15-S2323','AKB15-S2325'],text:'Avex官方目錄列「Birthday wedding」於2013年10月16日發售。官方商品頁另列六種形態及抽選／隨機特典；這些是頁面所示條款，不代表個人應募、抽中、購買或出席。可以聽歌、讀規則、略過或稍後回看。'};",
" return m;",
"});",
"export const KASHIWAGI_SOLO_WORK_MOMENTS:AkbMoment[]=[",
" {id:KASHIWAGI_SHORTCAKE_CHART_NOTICE,kind:'report',available:'2013-02-07',date:'2013-02-06',publiclyKnownFrom:'2013-02-07',title:'Avex公布：「ショートケーキ」2/6付 ORICON 日榜第一',text:'Avex於2013年2月7日公告，柏木由紀solo debut單曲「ショートケーキ」在2/6付ORICONデイリーチャート獲第1位。這是唱片公司公告的日榜消息；沒有銷量枚數或週榜名次。你可以免費讀公告、只記日期、稍後再查或略過。',sources:['AKB15-S2324'],mode:'news',memberIds:['akb-person:d05fc2cc24fd']},",
" {id:KASHIWAGI_SOLO_LIVE_BLURAY_RELEASE,kind:'release',available:'2013-06-19',date:'2013-06-19',title:'柏木由紀 2nd ソロライブ Blu-ray 商品目錄列示發售',text:'Avex現行官方目錄列「柏木由紀 2nd ソロライブ 寝ても覚めてもゆきりんワールド ～夢中にさせちゃうぞっ♡～」Blu-ray於2013年6月19日發售。原始頁刊載時間未保留；這是後來可查的家庭回看商品線索，不推定演出日期、玩家買到、借到、播放或所在地供應。',sources:['AKB15-S2323'],mode:'news',memberIds:['akb-person:d05fc2cc24fd']},",
"];",
"export const AKB_MOMENTS:AkbMoment[]=[...kashiwagiWorks,...KASHIWAGI_SOLO_WORK_MOMENTS];",
"export const akbMoment=(id:string)=>AKB_MOMENTS.find(x=>x.id===id);",""
].join('\n');
write('src/world/akb-moments-v79.ts',world);

let life=read('src/sim/akb-life.ts');
life=once(life,"from '../world/akb-moments-v78';","from '../world/akb-moments-v79';",'moment version import');
life=once(life,'RECORD_AWARD_MOMENTS} from','RECORD_AWARD_MOMENTS,KASHIWAGI_SHORTCAKE_RELEASE,KASHIWAGI_BIRTHDAY_WEDDING_RELEASE,KASHIWAGI_SHORTCAKE_CHART_NOTICE,KASHIWAGI_SOLO_LIVE_BLURAY_RELEASE} from','moment constants');
life=once(life,'const FRENCH_KISS_RESPONSES=new Set(','const KASHIWAGI_SOLO_RESPONSES=new Set(["kashiwagi-chart-read","kashiwagi-chart-save","kashiwagi-bluray-read","kashiwagi-bluray-save"]);\nconst FRENCH_KISS_RESPONSES=new Set(','response set');
life=once(life,"|'maeda-march-read'|'maeda-march-save'","|'kashiwagi-chart-read'|'kashiwagi-chart-save'|'kashiwagi-bluray-read'|'kashiwagi-bluray-save'|'maeda-march-read'|'maeda-march-save",'typed responses');
life=once(life,'const animeExpoLifeCue=(s:State)=>',"const kashiwagiSoloLifeCue=(s:State)=>{const schedule=age(s)<18?'你當時仍在學；可把新作品／榜單留到放學後':s.workplace?.schedule==='rotating'?'輪班和休息日未必配合；可先保存，毋須換班':s.job?'你可在工時外免費讀公告，再按收入與家庭責任決定是否買商品':'按家庭、學業和日常安排選擇閱讀、保存或略過';const region=s.residence.country==='JP'?'官方目錄不代表附近店舖有貨':'海外玩家可從公告或後來目錄認識；當年境外可達性未核';return schedule+'；'+region+'。不消費也能留下記憶。'};\nconst animeExpoLifeCue=(s:State)=>",'life cue');
life=once(life,"  const newsText=m.text+(m.quote?' '+m.quote:'')","  const priorKashiwagiSolo=s.akb!.memories.find(x=>(x.id===KASHIWAGI_SHORTCAKE_CHART_NOTICE||x.id===KASHIWAGI_SOLO_LIVE_BLURAY_RELEASE)&&KASHIWAGI_SOLO_RESPONSES.has(x.response));\n  const kashiwagiSoloFollowup=m.id===KASHIWAGI_BIRTHDAY_WEDDING_RELEASE&&priorKashiwagiSolo?(priorKashiwagiSolo.id===KASHIWAGI_SHORTCAKE_CHART_NOTICE?' 你早前讀過「ショートケーキ」日榜公告；現在可把首次solo作品和後來的單曲目錄連成個人追看線。':' 你此前查過solo live Blu-ray目錄；現在可把作品與影像商品放在自己的回看線。'):'';\n  const newsText=m.text+(m.quote?' '+m.quote:'')",'callback');
life=once(life,'+skeExclusiveFollowup;','+skeExclusiveFollowup+(kashiwagiSoloFollowup?\' \'+kashiwagiSoloFollowup:\'\');','callback append');
const choiceLines=[
"  const kashiwagiSoloChoices=m.id===KASHIWAGI_SHORTCAKE_CHART_NOTICE?[",
"    o('akb-kashiwagi-chart-read','免費讀Avex翌日榜單公告','花1小時核對公告日期與「2/6付」日榜口徑；學生可留到課後，輪班者可等休息時間；海外接觸只作虛構讀報路線。'+kashiwagiSoloLifeCue(s),{type:'react',id:m.id,response:'kashiwagi-chart-read'},0,1),",
"    o('akb-kashiwagi-chart-save','只保存榜單線索，之後再看','不花遊戲金錢或時間；先留作品名、榜別和日期。這是自己的消息記憶，不代表購買或聽過。'+kashiwagiSoloLifeCue(s),{type:'react',id:m.id,response:'kashiwagi-chart-save'})",
"  ]:m.id===KASHIWAGI_SOLO_LIVE_BLURAY_RELEASE?[",
"    o('akb-kashiwagi-bluray-read','查看官方影像作品目錄','花1小時確認Blu-ray商品名稱和列示日期；學生、輪班者、照顧家人者可留待空檔，不把查目錄當成看過演出。'+kashiwagiSoloLifeCue(s),{type:'react',id:m.id,response:'kashiwagi-bluray-read'},0,1),",
"    o('akb-kashiwagi-bluray-save','先存下日後回看線索','不花遊戲金錢或時間；只把產品目錄列示日期存入筆記。購買、借閱與當年供應情況未知。'+kashiwagiSoloLifeCue(s),{type:'react',id:m.id,response:'kashiwagi-bluray-save'})",
"  ]:[];"
].join('\n');
life=once(life,'  const seifukuChoices=m.id===SEIFUKU_SHIBUYA_REPORT?[',choiceLines+'\n  const seifukuChoices=m.id===SEIFUKU_SHIBUYA_REPORT?[','choices');
life=once(life,'    ...womenOnlyMediaChoices,\n    ...seifukuChoices,','    ...womenOnlyMediaChoices,\n    ...kashiwagiSoloChoices,\n    ...seifukuChoices,','choice spread');
life=once(life,"SEIBU_DOME_RESPONSES.has(e.response)||e.response==='chocolove-defer'","SEIBU_DOME_RESPONSES.has(e.response)||KASHIWAGI_SOLO_RESPONSES.has(e.response)||e.response==='chocolove-defer'",'interest bookkeeping');
const handler="    if(KASHIWAGI_SOLO_RESPONSES.has(e.response)) {\n      const text=e.id===KASHIWAGI_SHORTCAKE_CHART_NOTICE?e.response==='kashiwagi-chart-read'?'你讀了Avex於2013年2月7日發布的公告：它稱「ショートケーキ」在2/6付ORICON日榜第一；不是週榜、銷量枚數或粉絲人數。':'你保存了公告列出的作品、日榜口徑與日期；未推定收聽或購買。':e.response==='kashiwagi-bluray-read'?'你查看了Avex目錄列示的2nd solo live Blu-ray名稱與2013年6月19日商品發售日期；不代表你持有或看過影像。':'你把官方影像商品列示日期存成日後回看線索；商品可得性、購買與播放未知。';\n      note(s,text,'neutral',['來源只證明官方公告／目錄文字；玩家閱讀與保存是虛構選擇，不推定成員私人回應'],m.sources);return null;\n    }\n";
life=once(life,"    const streamSession=streamPurchase&&e.response.startsWith('stream-single:')?",handler+"    const streamSession=streamPurchase&&e.response.startsWith('stream-single:')?",'specific response handler');
write('src/sim/akb-life.ts',life);

let engine=read('src/sim/engine.ts');
engine=once(engine,"import * as v88 from './engine-v88';","import * as v89 from './engine-v89';\nimport * as v88 from './engine-v88';",'v89 import');
engine=once(engine,"export const ENGINE_VERSION = 'growth-0.89.0';","export const ENGINE_VERSION = 'growth-0.90.0';\nexport const PREVIOUS_GROWTH_089_ENGINE_VERSION = 'growth-0.89.0';",'engine version');
engine=once(engine,'  if(version===PREVIOUS_ENGINE_VERSION)return v88.create(config);','  if(version===PREVIOUS_GROWTH_089_ENGINE_VERSION)return v89.create(config);\n  if(version===PREVIOUS_ENGINE_VERSION)return v88.create(config);','create route');
engine=once(engine,'  if(s.version===PREVIOUS_ENGINE_VERSION)return v88.resources(s as v88.State);','  if(s.version===PREVIOUS_GROWTH_089_ENGINE_VERSION)return v89.resources(s as v89.State);\n  if(s.version===PREVIOUS_ENGINE_VERSION)return v88.resources(s as v88.State);','resource route');
engine=once(engine,'  if(s.version===PREVIOUS_ENGINE_VERSION)return v88.choiceReason(s as v88.State,c as v88.Choice);','  if(s.version===PREVIOUS_GROWTH_089_ENGINE_VERSION)return v89.choiceReason(s as v89.State,c as v89.Choice);\n  if(s.version===PREVIOUS_ENGINE_VERSION)return v88.choiceReason(s as v88.State,c as v88.Choice);','choice route');
engine=once(engine,'  if(session.state.version===PREVIOUS_ENGINE_VERSION)return v88.command(session as v88.Session,input as v88.Command);','  if(session.state.version===PREVIOUS_GROWTH_089_ENGINE_VERSION)return v89.command(session as v89.Session,input as v89.Command);\n  if(session.state.version===PREVIOUS_ENGINE_VERSION)return v88.command(session as v88.Session,input as v88.Command);','command route');
write('src/sim/engine.ts',engine);
let save=read('src/sim/save.ts');
const saveLines=save.split('\n');
const saveImportIndex=saveLines.findIndex(line=>line.startsWith('import { command, create, DOMAINS,'));
if(saveImportIndex<0||!saveLines[saveImportIndex].includes('ENGINE_VERSION, PREVIOUS_ENGINE_VERSION,'))throw Error('save import baseline missing');
saveLines[saveImportIndex]=saveLines[saveImportIndex].replace('ENGINE_VERSION, PREVIOUS_ENGINE_VERSION,','ENGINE_VERSION, PREVIOUS_GROWTH_089_ENGINE_VERSION, PREVIOUS_ENGINE_VERSION,');
save=saveLines.join('\n');
save=once(save,'z.enum([ENGINE_VERSION, PREVIOUS_ENGINE_VERSION','z.enum([ENGINE_VERSION, PREVIOUS_GROWTH_089_ENGINE_VERSION, PREVIOUS_ENGINE_VERSION','save enum');
save=once(save,'$'+'{ENGINE_VERSION}、'+'$'+'{PREVIOUS_ENGINE_VERSION}','$'+'{ENGINE_VERSION}、'+'$'+'{PREVIOUS_GROWTH_089_ENGINE_VERSION}、'+'$'+'{PREVIOUS_ENGINE_VERSION}','save error text');write('src/sim/save.ts',save);
const packageJson=jr('package.json');packageJson.version='0.90.0';jw('package.json',packageJson);
const packageLock=jr('package-lock.json');packageLock.version='0.90.0';packageLock.packages[''].version='0.90.0';jw('package-lock.json',packageLock);

const playablePath='config/qa/playable-slice-matrix.json',playable=jr(playablePath);
if(playable.engine_version!=='growth-0.89.0'||playable.features.length!==156)throw Error('Playable baseline changed');
playable.engine_version='growth-0.90.0';playable.updated_at='2026-11-24';
playable.features.push({id:'H740-2013-kashiwagi-solo-work-chart-and-bluray',title:'2013柏木由紀solo work：ショートケーキ日榜公告與Blu-ray回看入口',status:'runtime_code_wired_unverified',scope:'兩個日期消息新增官方日榜公告及solo live Blu-ray商品列示；兩張既有單曲卡改接中央來源，不重複作品。只有玩家選過早期消息，十月卡才顯示個人回聲。學業、輪班、照護、收入與地域影響接觸情境，略過仍有效。',acceptance:[
{id:'H740-A',criterion:'先凍結.89 engine/life模組。',evidence:'src/sim/engine-v89.ts; src/sim/akb-life-v89.ts; output/h740/frozen-v89-sha256.json',implemented:true,runtime_verified:false},
{id:'H740-B',criterion:'啟用.90；.89狀態走凍結路由，同時保留.88及更舊schema 1路由。',evidence:'src/sim/engine.ts; src/sim/save.ts',implemented:true,runtime_verified:false},
{id:'H740-C',criterion:'保留兩張已存在單曲卡並正規化來源ID，不重複作品。',evidence:'src/world/akb-moments-v79.ts; AKB15-S2323',implemented:true,runtime_verified:false},
{id:'H740-D',criterion:'新增兩個有日期來源的消息：翌日ORICON日榜公告與Blu-ray商品列示。',evidence:'src/world/akb-moments-v79.ts; AKB15-S2323/S2324',implemented:true,runtime_verified:false},
{id:'H740-E',criterion:'免費閱讀／保存／略過，提供學生、輪班、照護、收入及地域條件提示，不假定消費與入場。',evidence:'src/sim/akb-life.ts',implemented:true,runtime_verified:false},
{id:'H740-F',criterion:'十月個人回聲只在玩家此前選過日榜或Blu-ray消息時出現。',evidence:'src/sim/akb-life.ts',implemented:true,runtime_verified:false},
{id:'H740-G',criterion:'中央史實列仍為research_only；Blu-ray商品日與演出日分開。',evidence:'data/research/2026-10-25-akb-milestones/events.json',implemented:true,runtime_verified:false},
{id:'H740-H',criterion:'為現有人年加四個有來源topic；不新增重複member-year。',evidence:'data/research/2026-10-25-akb-milestones/member-events.json; member-year-coverage.json',implemented:true,runtime_verified:false},
{id:'H740-I',criterion:'不推定收聽、購買、應募、中選、現場、播放或成員私下回應。',evidence:'runtime-vertical-slice-h740.json; research report',implemented:true,runtime_verified:false},
{id:'H740-J',criterion:'所有runtime verified維持false，直至另有實玩／存檔證據。',evidence:'playable-slice-matrix.json; runtime-vertical-slice-h740.json',implemented:true,runtime_verified:false}
],runtime_verified:false,evidence:['AKB15-S2323','AKB15-S2324','AKB15-S2325','AKB15-C2319','AKB15-C2320','AKB15-C2321','AKB15-C2322',ids.short,ids.birthday,ids.chart,ids.bluray,'src/sim/engine-v89.ts','src/sim/akb-life-v89.ts','src/sim/engine.ts','src/sim/save.ts'],verification_note:'靜態檢視與R15研究驗證器；未編譯、建置、測試、瀏覽器實玩、save/load或replay。'});
jw(playablePath,playable);
const histPath='config/qa/history-interaction-matrix.json',hist=jr(histPath);
if(hist.counts.rows!==594||hist.counts.partial_mechanism!==70)throw Error('History baseline changed');
hist.date='2026-11-24';hist.runtime='growth-0.90.0';
hist.rows.push({id:'H740',subject:'2013柏木由紀solo單曲、ORICON日榜公告與2nd solo live Blu-ray回看入口',year_range:'2013-02-06/2013-10-16',claim_ids:['AKB15-C2319','AKB15-C2320','AKB15-C2321','AKB15-C2322'],claim_source:base+'claims.json',research_status:'新增3個官方Avex來源／4主張／4中央事件／4成員題材；六種單曲形態不拆行；日榜公告不改寫成週榜或銷量。',runtime_status:'partial_mechanism',runtime_verified:false,partial_mechanism_verified:false,tested_engine:'growth-0.90.0 code-wired; static inspection only',acceptance_contract:'兩張單曲、翌日ORICON daily No.1公告及2nd solo live Blu-ray目錄列示按日期出現。可讀、免費保存、延後或略過；學業、輪班、照護、收入與地域只改變玩家接觸，不推定購買、收聽、應募、中選、到場、播放或成員私下反應。原頁公告時間未知的current catalog明示不確定。',evidence:['AKB15-S2323','AKB15-S2324','AKB15-S2325','AKB15-C2319','AKB15-C2320','AKB15-C2321','AKB15-C2322',ids.short,ids.chart,ids.bluray,ids.birthday],runtime_note:'研究證據及程式接線；runtime verified remains false.'});
hist.counts.rows++;hist.counts.checks++;hist.counts.partial_mechanism++;hist.remaining.runtime_verified_contracts=0;jw(histPath,hist);
const runtime={id:'H740',date:'2026-11-24',status:'runtime_code_wired_unverified',runtime_verified:false,base_to_addition:{baseline:{package:'0.89.0',engine:'growth-0.89.0',moments:'v78',members:'v43',playable_features:156,history:{rows:594,partial_mechanism:70,gap:522,reference_study_only:2,runtime_verified:0},known_member_year_rows:1331,known_lower_bound_meeting_reference_target:526,remaining_topic_assignment_slots:1688,candidate_reserve:{families:18,assignment_leads:50}},additions:{package:'0.90.0',engine:'growth-0.90.0',moments:'v79',members:'v43',new_runtime_moments:2,existing_runtime_moments_source_normalized:2,playable_features:157,history:{rows:595,partial_mechanism:71,gap:522,reference_study_only:2,runtime_verified:0},sources_added:3,claims_added:4,group_events_added:4,member_events_added:4,member_year_rows_added:0,member_year_topic_credit_added:4,member_year_2013_kashiwagi_topics_before:2,member_year_2013_kashiwagi_topics_after:6,member_year_2013_kashiwagi_assigned_target:8,remaining_topic_assignment_slots_after:1684,known_member_year_rows_after:1331,known_lower_bound_meeting_reference_target_after:526,candidate_reserve:{families:18,assignment_leads:50}}},selection:{selection_rule:'只比較有限solo/product索引中的三個相鄰來源family；選官方目錄、日期榜單公告及影音商品列示，不作無界搜尋。',selected_topics:['ショートケーキ solo debut單曲','2/6付ORICON日榜公告','2nd solo live Blu-ray商品發售','Birthday wedding solo單曲'],reused_existing_candidates:[ids.short,ids.birthday],new_runtime_moments:[ids.chart,ids.bluray],sources:['AKB15-S2323','AKB15-S2324','AKB15-S2325'],claims:['AKB15-C2319','AKB15-C2320','AKB15-C2321','AKB15-C2322']},compatibility:{frozen_engine:'growth-0.89.0',schema:1,previous_engine_route:'growth-0.89.0 explicitly routed to frozen engine-v89/life-v89; .88 and older routes retained',save_load_verified:false,replay_verified:false},limits:{full_member_year_denominator:null,complete_solo_work_and_photobook_catalogue_unknown:true,ORICON_metric:'Avex所稱daily No.1；無銷量數字或週榜',bluray_performance_date:'unknown',birthday_wedding_original_product_page_publication_date:'unknown','2013_kashiwagi_remaining_kami8_reference_topics':2,player_purchase_or_attendance_inferred:false}};
jw('output/h740/runtime-vertical-slice-h740.json',runtime);
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
jw('output/h740/frozen-v89-sha256.json',{batch:'H740 frozen .89 compatibility snapshot',created_at:'2026-11-24',files:['src/sim/engine-v89.ts','src/sim/akb-life-v89.ts'].map(p=>({path:p,bytes:fs.statSync(path.join(root,p)).size,sha256:hash(p)}))});
console.log(JSON.stringify({applied:true,package:'0.89.0 -> 0.90.0',sources:src.length,claims:cl.length,events:ev.length,memberEvents:me.length,kashiwagi2013Topics:my.counted_topic_count,playable:playable.features.length,history:hist.counts},null,2));
