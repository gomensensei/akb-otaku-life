// H679: a dated cancellation notice and player-only contingency choices.
// v19 remains frozen for growth-0.29 saves and replays.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v19';

const MOMENT_ID='akb-2017-okinawa-election-cancellation-notice';
const SOURCE_ID='AKB15-S1741';

const moments:AkbMoment[]=[...PREVIOUS_MOMENTS,
  {id:MOMENT_ID,kind:'election',available:'2017-06-16',date:'2017-06-16',publiclyKnownFrom:'2017-06-16',closes:'2017-06-17',title:'沖繩總選前夕：戶外演唱會取消，開票安排改道',text:'AKB48官方在6月16日公布，因預報雷雨及觀眾安全，取消翌日原定於豊崎美らSUNビーチ舉行的團體演唱會與公開開票。官方公告表示演唱會及開票活動票券全額退款；JTB官方旅行團代金全額退款。另按6月14日已公布的規則，取消後與昼演唱會門票綁定的當日投票權作廢；這只涉及該項當日票權，不代表一般選舉投票都失效。持有演唱會與開票通し券者可獲100発98中權利；另正協調抽選制的五劇場免費公開觀看。這些只是公告列出的處理與協調安排，不表示個別玩家持票、已收到退款或抽中觀看。翌日開票另有無觀眾場地與結果消息。',sources:[SOURCE_ID,'AKB15-S1742'],mode:'news',exposureChance:0.2},
];

export const AKB_MOMENT_SOURCES=PREVIOUS_SOURCES;
export const AKB_MOMENTS:readonly AkbMoment[]=moments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(x=>x.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(x=>x.id===id);
