import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v40';

const additions:AkbMoment[]=[
  {
    id:'akb-2010-team-a-osaka-namba-hatch-yokoyama-substitute-report',kind:'report',date:'2010-08-19',available:'2010-08-20',
    publiclyKnownFrom:'AKB48官方新聞頁於2010年8月19日刊出大阪なんばHatch「目撃者」公演首場記錄；文章稱篠田麻里子缺席，由研究生横山由依出演。',
    availabilityNote:'官方報告只支持2010-08-19該日第一場的一次代演，並以官方口吻正面描述表演；不推成升格、永久替補、所有場次安排、全體觀眾評價或玩家出席。遊戲次日提供摘要是模擬接觸設計。',
    title:'大阪なんばHatch的一場代演：研究生横山由依走上「目撃者」舞台',
    text:'AKB48官方於當日回顧大阪なんばHatch的Team A「目撃者」第一場：篠田麻里子缺席，由研究生横山由依出演。官方文章正面形容了她的表演；這只是一場有日期與地點的代演記錄，不表示升格、長期替補或觀眾看法一致。你可以讀報道、只保存這個研究生舞台線索，或略過。',
    sources:['AKB15-S397'],mode:'news',exposureChance:0.24,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S397',title:'AKB48官方：「ＡＫＢがやって来た！！」なんばHatch～目撃者公演～一回目',url:'https://www.akb48.co.jp/news/detailpage/6350'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
