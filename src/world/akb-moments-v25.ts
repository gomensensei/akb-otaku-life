// H684: a dated regional-TV fan diary and its next-morning follow-up.
// A scheduled slot and one writer's response are not a station as-run log.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v24';

const regionalTvMoments:AkbMoment[]=[
  {
    id:'akb-2007-regional-tv-story-vol2-mbs-diary',kind:'report',available:'2007-01-27',date:'2007-01-27',publiclyKnownFrom:'一位同期粉絲日記顯示2007-01-27 18:17 JST；遊戲按日而非小時呈現。Sony現存排程頁原始公開時間不明。',closes:'2007-01-27',
    title:'深夜的地方節目：《AKB48物語 Vol.2》今晚預定在MBS播出',
    text:'2007年1月27日，一位粉絲在日記寫道MBS當晚預定播出《AKB48物語 Vol.2》。作者自述尚未進過劇場、看過三次現場演出，並提到若「制服が邪魔をする」的宣傳來到大阪，自己可能要重新衡量；文中只說春季巡演大阪日期相當難安排，沒有交代原因。同期的晚間預告只證明這位作者如此期待，不證明節目實際播出、家中訊號、完整收看或全區粉絲都有同樣機會。',
    sources:['AKB15-S559','AKB15-S315'],mode:'news',
  },
  {
    id:'akb-2007-regional-tv-story-vol2-next-morning-diary',kind:'report',available:'2007-01-28',date:'2007-01-28',publiclyKnownFrom:'同一作者的翌晨日記標示2007-01-28 11:14 JST；遊戲按日呈現，不推定玩家已看到。',
    title:'翌晨的一則觀後日記：寫作者提到夏まゆみ先生',
    text:'1月28日早上，同一位日記作者寫到自己在節目中看到夏まゆみ先生，形容當下有點不是味；這是那位作者個人的情緒，不是AKB48成員發言、普遍粉絲反應或完整收視調查。這篇日記沒有證明節目完整播出、作者看完全集或任何其他家庭收看。玩家昨天若只核對過安排或嘗試留意，今天可以選擇讀這篇回應、略過，或留在自己的日常節奏。',
    sources:['AKB15-S560','AKB15-S559','AKB15-S315'],mode:'news',
  },
];

const extraSources=[
  {id:'AKB15-S315',title:'Sony Music Online Japan：AKB48地方電視／媒體排程',url:'https://www.akb48-web.com/m_media.html'},
  {id:'AKB15-S559',title:'同期粉絲日記：2007年1月27日《AKB48物語 Vol.2》放送前記',url:'https://behappy510.hatenadiary.com/entry/20070127/1169889434'},
  {id:'AKB15-S560',title:'同期粉絲日記：2007年1月28日《AKB48物語 Vol.2》翌晨反應',url:'https://behappy510.hatenadiary.com/entry/20070128/1169950494'},
];
const sourceIds=new Set(extraSources.map(source=>source.id));
const sources=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...extraSources];
const momentIds=new Set(regionalTvMoments.map(moment=>moment.id));
const moments=[...PREVIOUS_MOMENTS.filter(moment=>!momentIds.has(moment.id)),...regionalTvMoments];
export const AKB_MOMENT_SOURCES=sources;
export const AKB_MOMENTS:readonly AkbMoment[]=moments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
