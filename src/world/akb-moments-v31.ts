// H690: a same-night theatre report turns the 1,000th performance into a later reading encounter.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v30';

const newMoment:AkbMoment={
  id:'akb-2008-theater-1000th-attendee-report',kind:'report',
  date:'2008-05-26',available:'2008-05-27',
  publiclyKnownFrom:'AKB48＠メモリスト觀演整理頁標示2008-05-26 23:50；模擬按日推進，翌日呈現。',
  availabilityNote:'劇場第1000回紀念公演於5月26日舉行；玩家接觸點只採同晚23:50刊出的單一現場整理，因此遊戲5月27日才出現。官方支配人回顧確認日期及里程碑，但原文刊日不明，不作5月26日玩家已知公告。',
  title:'第1000回公演之後：一篇夜裡寫下的劇場報告',
  text:'一位觀演者在5月26日深夜整理了AKB48劇場第1000回紀念公演：Team A「ただいま、恋愛中」本篇後，文章記下五首Team A 1st Stage unit曲及「桜の花びらたち」；也描寫數位畢業成員回到舞台、和現役成員重逢的片段。這是單一觀演者的現場記錄，不是完整出演名單或官方逐字稿。另一份官方支配人回顧把同日列為由2005年12月8日劇場初日計起的第1000回，並把超過24萬寫作累計到場「計算」；沒有逐場台帳或稽核方法，不能解讀成24萬名不同訪客。你可以細讀、只記住「1000回」這個里程碑，或讓消息留在當年；這不表示你本人抽中、到場或已看過舞台。',
  sources:['AKB15-S740','AKB15-S742'],mode:'news',
};
const ID=newMoment.id;
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>moment.id!==ID),newMoment];
const sources=[
  {id:'AKB15-S740',title:'AKB48 Official Blog：2008年5月26日劇場1000回公演紀念回顧',url:'https://ameblo.jp/akihabara48/entry-10100284742.html'},
  {id:'AKB15-S742',title:'AKB48＠メモリスト：2008年5月26日劇場1000回紀念公演現場記錄',url:'https://akb48.blog.fc2.com/blog-entry-1197.html'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
