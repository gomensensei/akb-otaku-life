import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v44';

const additions:AkbMoment[]=[
  {
    id:'akb-2006-team-k-party-first-stage-senshuraku-attendee-report',kind:'report',date:'2006-07-05',available:'2006-07-06',
    publiclyKnownFrom:'AKB48＠メモリスト同日觀演記頁面標示2006-07-05 23:43；這是事件翌日的模擬讀報入口，不代表當時每個地域都能接觸網頁。',
    availabilityNote:'單一觀演者的第一人稱記錄；其票券、入場巡次、視線、36人驚喜環節及往後觀劇打算均只歸因該作者，不是官方票務政策或粉絲整體反應。',
    title:'「PARTYが始まるよ」千秋樂：一位觀眾重排追場節奏',
    text:'一位當晚寫下觀演記的作者，把2006年7月5日稱為Team K「PARTYが始まるよ」公演千秋樂。他記下自己取得預約券、抽選後較後入場，以及視線受柱影響；又以36名成員合唱《桜の花びらたち》描述演後驚喜。作者說自己此前曾密集觀演，之後打算因時間與金錢減少到場。這是同一人的經歷、所見和當時計劃，不是完整官方名單、普遍入場規則或已證實的後續行為。你可以讀這位觀眾的回顧、只保存日期與生活取捨，或略過；你的課堂、工作和興趣仍按自己的節奏安排。',
    sources:['AKB15-S551'],mode:'news',exposureChance:0.18,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S551',title:'AKB48＠メモリスト：Team K「PARTYが始まるよ」千秋樂的同日觀演記',url:'https://akb48.blog.fc2.com/blog-entry-179.html'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
