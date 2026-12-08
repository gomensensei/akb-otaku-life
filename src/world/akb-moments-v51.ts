import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v50';
const HEAVY_RELEASE='akb-2010-17th-heavy-rotation-release';
const HEAVY_CHART='akb-2010-17th-heavy-rotation-oricon-first-week-report';
const additions:AkbMoment[]=[
 {id:HEAVY_RELEASE,kind:'release',date:'2010-08-18',available:'2010-08-18',publiclyKnownFrom:'AKB48官方於2010-08-18刊出當日晚間NHK-BS2節目公告；現行商品目錄提供發售日期但原始上架時間未標示。',availabilityNote:'KING RECORDS與AKB48官方目錄列發售日；官方同日節目通知預定20:00–21:29在NHK-BS2播出，並表示會首次披露新歌。這是節目預告，沒有獨立播出紀錄或家庭收視證據。',title:'17th「ヘビーローテーション」發售：今晚有一段電視預告',text:'「ヘビーローテーション」在8月18日發售。AKB48官方同日公告預告NHK-BS2的「AKB48ライブ＠YYG」安排在20:00–21:29，並稱會首次披露新歌。公告不是實際播出紀錄；你家能否接收BS2、當晚有沒有時間，仍由你的生活條件決定。你也可以只讀發售消息、保存時段、在工作／課業／照顧後才留意，或完全略過。',sources:['AKB15-S2178','AKB15-S420','AKB15-S421'],mode:'news',exposureChance:0.22},
 {id:HEAVY_CHART,kind:'report',date:'2010-08-24',available:'2010-08-24',publiclyKnownFrom:'ORICON於2010-08-24 04:00 JST刊出首週榜單報道。',availabilityNote:'ORICON把527,000枚列為初週銷售並報週間單曲榜首；其「女性團體首次連續兩作初週突破50萬枚」是該媒體的榜單框架，不是出貨量、累計銷量、獨立買家或普遍知名度。',title:'ORICON公布《ヘビーローテーション》初週榜單',text:'ORICON報道《ヘビーローテーション》首週售出52.7萬枚，登上8月30日付週間單曲榜首，並以連續兩作初週突破50萬枚描述當時紀錄。報道亦稱大島優子首次擔任這首歌的Center，並轉述她的公開留言。數字與紀錄口徑只按ORICON報道；不代表唱片出貨量、累計銷量、52.7萬名買家或人人都知道這條消息。',sources:['AKB15-S422'],memberIds:['akb-person:1cf17106cc30'],mode:'news',exposureChance:0.22}
];
const ids=new Set(additions.map(x=>x.id));
export const AKB_MOMENT_SOURCES=PREVIOUS_SOURCES;
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(m=>!ids.has(m.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(m=>m.id===id);