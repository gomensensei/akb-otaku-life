import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES} from './akb-moments-v71';
import type {AkbMoment} from './akb-moments-v12';

export const BEGINNER_RECORD_AWARD_NOMINATION='akb-2010-beginner-record-award-nomination';
export const BEGINNER_RECORD_AWARD_RESULT='akb-2010-beginner-record-award-result';
export const FLYING_GET_RECORD_AWARD_RESULT='akb-2011-flying-get-record-award-result';
export const RECORD_AWARD_MOMENTS=[BEGINNER_RECORD_AWARD_NOMINATION,BEGINNER_RECORD_AWARD_RESULT,FLYING_GET_RECORD_AWARD_RESULT] as const;

const additions:AkbMoment[]=[
  {
    id:FLYING_GET_RECORD_AWARD_RESULT,kind:'report',date:'2011-12-30',available:'2011-12-30',
    publiclyKnownFrom:'日本作曲家協會第53回結果檔案記錄2011年12月30日授賞；獲獎歌曲為AKB48「フライングゲット」。',
    title:'年末回望：AKB48「フライングゲット」獲第53回日本レコード大賞',
    text:'日本作曲家協會官方檔案記錄，第53回日本レコード大賞於2011年12月30日舉行，最高獎項授予AKB48「フライングゲット」。若你曾留意上一年的《Beginner》獎季，這次可以成為自己記憶中的前後回聲；若你是後來才入坑，這也可以是首次知道這段獎項歷史。不同獎項年份不能改寫成玩家一路追看的證明，亦不表示所有粉絲都在現場或看了直播。',
    sources:['AKB15-S972'],mode:'news',exposureChance:0.13,
  },
];
const additionsById=new Set(additions.map(row=>row.id));
const knownSources=new Set(PREVIOUS_SOURCES.map(row=>row.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...(!knownSources.has('AKB15-S972')?[{id:'AKB15-S972',title:'日本作曲家協會官方：第53回日本レコード大賞（2011）結果',url:'https://www.jacompa.or.jp/record/53.php'}]:[])];
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(row=>!additionsById.has(row.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(row=>row.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(row=>row.id===id);
