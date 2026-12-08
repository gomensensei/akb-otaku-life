// Current overlay: preserve the frozen v14 catalogue and append one sourced award-season topic.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v14';
export type {AkbMoment};

export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,
  {id:'AKB15-S1444',title:'公益社團法人日本作曲家協會：第52回日本レコード大賞官方結果頁',url:'https://www.jacompa.or.jp/record/52.php'},
  {id:'AKB15-S1445',title:'MANTANWEB 2010-11-20：第52回日本レコード大賞各賞公告',url:'https://mantan-web.jp/article/20101119dog00m200054000c.html'},
  {id:'AKB15-S1446',title:'MANTANWEB 2010-12-30：第52回日本レコード大賞最終審査',url:'https://mantan-web.jp/article/20101230dog00m200014000c.html'},
];

const moments:AkbMoment[]=[...PREVIOUS_MOMENTS,
  {id:'akb-2010-beginner-record-award-nomination',kind:'report',available:'2010-11-20',date:'2010-11-20',publiclyKnownFrom:'2010-11-20',title:'《Beginner》入選日本レコード大賞優秀作品賞：年末尚有一個結果待揭',text:'MANTANWEB於2010年11月20日報道，第52回「輝く！日本レコード大賞」公布獎項名單，AKB48「Beginner」列入十項「優秀作品賞」候選；典禮當時預定於12月30日在新國立劇場舉行，TBS系18:30直播亦屬會前安排。若你在典禮前遇到消息，可以留意播出安排；若此刻已過年末，也可以等結果或只把歌名記下。公告不表示你曾收看直播，亦未證所在地可收視或實際播出情況。',sources:['AKB15-S1445'],mode:'news'},
  {id:'akb-2010-beginner-record-award-result',kind:'report',available:'2010-12-30',date:'2010-12-30',publiclyKnownFrom:'2010-12-30',title:'《Beginner》獲優秀作品賞；日本レコード大賞由EXILE取得',text:'日本作曲家協會官方檔案記錄，AKB48「Beginner」獲第52回「優秀作品賞」；最高獎項「日本レコード大賞」則由EXILE「I Wish For You」取得。優秀作品賞與大賞是不同獎項，這不是AKB48全敗。MANTANWEB同日報道最終審查在新國立劇場舉行，但本卡不推定AKB的台上演出、完整直播結果或你的收看情況。你可以為歌曲入選而高興、覺得尚有一點可惜、只記下結果，或略過。',sources:['AKB15-S1444','AKB15-S1446'],mode:'news'},
];

export const AKB_MOMENTS:readonly AkbMoment[]=moments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(x=>x.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(x=>x.id===id);
