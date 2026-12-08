import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v42';

const additions:AkbMoment[]=[
  {
    id:'akb-2006-team-k-uemura-ayako-departure-notice-report',kind:'report',date:'2006-06-17',available:'2006-06-18',
    publiclyKnownFrom:'AKB48 Official Blog於2006-06-17 12:00 JST刊出Team K上村彩子公告，表示其AKB48活動當日結束；原文用語為「脱退」。本作設定翌日可遇是模擬媒體遭遇日。',
    availabilityNote:'官方全文包含健康相關說明；先以內容提示告知，只有玩家明確選讀完整公告時才展示該段。來源不提供診斷、確切最後登台或正式加入日期。',
    title:'Team K上村彩子：活動終止公告與聲優目標',
    text:'AKB48 Official Blog於6月17日刊出Team K上村彩子的公告，表示她的AKB48活動當日結束，原文使用「脱退」，並提到她公開的聲優目標。全文另涉及健康與劇場活動安排；你可以只留日期與原文用語、只讀職涯目標、明確選讀完整說明，或略過。這張媒體卡不記錄最後一次公演、玩家到場或任何私人互動。',
    sources:['AKB15-S550'],mode:'news',exposureChance:0.22,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S550',title:'AKB48 Official Blog：「チームＫ上村彩子について」',url:'https://ameblo.jp/akihabara48/entry-10013705673.html'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
