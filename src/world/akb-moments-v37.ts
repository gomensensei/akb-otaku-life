// H696: one source-bounded overseas performance report, encountered the day after publication.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v36';

const additions:AkbMoment[]=[
  {
    id:'akb-2009-japan-expo-paris-live-2009-07-03',kind:'report',date:'2009-07-03',available:'2009-07-05',
    publiclyKnownFrom:'日刊スポーツ於2009年7月4日刊出巴黎Japan Expo現場報道；遊戲按翌日日級曝光。',
    availabilityNote:'報道以巴黎7月3日為採訪地點日期，稱AKB48在Japan Expo 2009演出，演唱10曲並包括《涙サプライズ！》。觀眾反應只按記者現場描述歸因；文章未提供完整出演名單、驗票數或玩家出席資料。',
    title:'隔海看到巴黎消息：AKB48登上Japan Expo',
    text:'日刊スポーツ報道AKB48於7月3日在巴黎Japan Expo 2009演出，稱她們唱跳了10首歌曲，包括新曲《涙サプライズ！》。記者描述現場有人歡呼，也記下一句日語回應；這是單篇記者的場景，不代表所有法國居民都知道這場演出。你可以花點時間讀這則遠方消息、保存標題，或讓它經過。報道沒有完整出演名單、個人觀眾數或你的出席證據。',
    sources:['AKB15-S2163'],mode:'news',exposureChance:0.18,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S2163',title:'日刊スポーツ同期報道：AKB48於巴黎Japan Expo演出',url:'https://www.nikkansports.com/entertainment/news/p-et-tp0-20090704-513932.html'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
