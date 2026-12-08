import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v54';
const NOTICE='akb-2010-akb600sec-broadcast-notice';
const JULY12='akb-2010-akb600sec-july12-member-feature-report';
const additions:AkbMoment[]=[
 {id:NOTICE,kind:'announcement',date:'2010-07-05',available:'2010-07-02',publiclyKnownFrom:'MANTANWEB於2010-07-02 07:00報道日本テレビ的《AKB600sec.》將於7月5日開始，預定一個月、週一至週四深夜播出共16回。',availabilityNote:'S443寫週一至週四深夜1時29分；這是事前節目表資訊，不證明玩家當地頻道、接收條件或每回實播。成員名單依原文說法會在播出中公布；不預先把後來提到的人名塞回7月2日公告。',title:'深夜一點半的600秒：《AKB600sec.》開播預告',text:'MANTANWEB報道日本テレビ將在7月5日起播出一個月限定的《AKB600sec.》，每週一至週四深夜1時29分，共16回；節目將以每回一名成員的一日跟拍剪成600秒，並加短訪談。這是節目企劃的宣傳描述與預定時段，不是未經剪輯的「真實私生活」紀錄，也不代表你當時有電視訊號、熬夜收看或知道出演名單。',sources:['AKB15-S443'],mode:'news',exposureChance:0.2},
 {id:JULY12,kind:'report',date:'2010-07-12',available:'2010-07-12',publiclyKnownFrom:'MANTANWEB於2010-07-12 12:00發表同日節目預告；文章回述已介紹四位成員，並預告高橋みなみ該夜節目內容。',availabilityNote:'S444稱此前板野友美、小嶋陽菜、柏木由紀、大島優子已出演，並預告高橋みなみ將在該夜節目剪髮；同文列1時09分，與S443對系列的一般時段1時29分不同，兩種來源用語與時點並存，未查明差異。這是電視報道／預告，不代表每位玩家看見或收看。',title:'報道列出四位已登場成員，也預告高橋みなみ的一夜',text:'MANTANWEB在7月12日中午報道：《AKB600sec.》已有板野友美、小嶋陽菜、柏木由紀、大島優子四位成員登場，並預告高橋みなみ當夜的節目剪輯。報道把洗髮、工作間隙查看手機、點外賣與剪髮等列作節目片段；這些是製作後的電視內容與媒體描述，不代表未經剪輯的私人生活。該頁寫當夜1時09分，7月2日系列預告則寫週一至週四1時29分；時段差異保留，不自行合併。',sources:['AKB15-S444'],mode:'news',exposureChance:0.22}
];
const ids=new Set(additions.map(x=>x.id));
export const AKB_MOMENTS:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(x=>!ids.has(x.id)),...additions];
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES];
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
