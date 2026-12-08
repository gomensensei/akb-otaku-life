import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v43';

const additions:AkbMoment[]=[
  {
    id:'akb-2006-team-k-seishun-girls-first-day-ticket-exchange-notice',kind:'report',date:'2006-07-08',available:'2006-07-06',
    publiclyKnownFrom:'AKB48 Official Blog於2006-07-05 18:07 JST刊出Team K「青春ガールズ」初日通知。7月8日是公告所列初日；7月6日為本作模擬的翌日媒體接觸日。',
    availabilityNote:'公告要求持「購入予約券」者於16:00起換取公演門票，但沒有說明預約券如何取得、適用資格、餘票數、容納量或保證入場。',
    title:'Team K「青春ガールズ」初日：預約券換票通知',
    text:'官方事前通知列出7月8日為Team K「青春ガールズ」初日，並把劇場開門時間改為16:00；公告要求持「購入予約券」者從16:00起換取門票。預約券取得方式、資格、座位和當日入場情況未在該頁確立。這是一張可選讀的消息卡，不表示你已取得票或去過秋葉原。',
    sources:['AKB15-S552'],mode:'news',exposureChance:0.22,
  },
  {
    id:'akb-2006-team-k-seishun-girls-opening-day-seat-layout',kind:'report',date:'2006-07-08',available:'2006-07-09',
    publiclyKnownFrom:'AKB48 Official Blog於2006-07-08 18:50 JST刊出初日同日補記；本作設定翌日可遇為模擬玩家媒體接觸日。',
    availabilityNote:'官方描述椅席及立見區位置調整，並說明其預期目標；沒有實際容量、個人座位視線或觀眾反應調查。',
    title:'「青春ガールズ」初日補記：座席配置與觀看距離',
    text:'AKB48 Official Blog在「青春ガールズ」初日同日發布座席補記，描述增加椅席並把立見最前排往後移；文章把設計目標表述為讓更多觀眾能坐下，也預期可能出現不同意見。這是官方對安排及目的的說明，不是容量數據、所有位置視線改善證據、完整出演名單或普遍粉絲評價。',
    sources:['AKB15-S553'],mode:'news',exposureChance:0.22,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S552',title:'AKB48 Official Blog：「7月8日」Team K初日票券預約券換票通知',url:'https://ameblo.jp/akihabara48/entry-10014356804.html'},
  {id:'AKB15-S553',title:'AKB48 Official Blog：「青春ガールズ公演」初日與劇場座席安排',url:'https://ameblo.jp/akihabara48/entry-10014465169.html'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
