// H688: the single's release is historical; the player sees an ORICON article on the following game day.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v28';

const ID='akb-2007-seifuku-release-shibuya-report';
const sources=[
  {id:'AKB15-S321',title:'Sony Music Discography:「制服が邪魔をする」初回生産限定盤',url:'https://www.sonymusic.co.jp/artist/Akb48/discography/buy/DFCL-1335'},
  {id:'AKB15-S322',title:'ORICON同期報道：AKB48が秋葉原から渋谷に制服で登場',url:'https://www.oricon.co.jp/news/41796/full/'},
];
const newMoment:AkbMoment={
  id:ID,kind:'release',date:'2007-01-31',available:'2007-02-02',
  publiclyKnownFrom:'ORICON文章標示2007-02-01 19:00 JST；遊戲按日推進，因此在翌日呈現。Sony官方唱片目錄確認《制服が邪魔をする》於2007-01-31發行。',
  availabilityNote:'澀谷街頭表演已於發售日發生；玩家是在隔日讀到ORICON報道，不模擬玩家事前獲知、臨場目擊或到場。',
  title:'發售翌日：新聞說AKB48從秋葉原來到澀谷',
  text:'Sony Music目錄列《制服が邪魔をする》於1月31日發售，並說歌曲由Team A、Team K選拔14人重新錄製；ORICON在2月1日19時報道她們在發售日於澀谷作街頭表演，當日三個大型螢幕播放MV，現場一度騷動。報道只點名前田敦子，記錄她表示能在與MV相關的澀谷表演令她高興；文章沒有列14人全名或觀眾數。你在遊戲中是活動後才讀到這則消息：可以細讀、把單曲加入自己的音樂清單、選擇購買一張作紀念，或先忙自己的生活。這不代表你在澀谷、看過現場或買過CD。',
  sources:sources.map(source=>source.id),memberIds:['akb-person:6df6b6046973'],mode:'news',
};
const sourceIds=new Set(sources.map(source=>source.id));
const previousSources=PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>moment.id!==ID),newMoment];
const sourceLinks=[...previousSources,...sources];
export const AKB_MOMENT_SOURCES=sourceLinks;
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
