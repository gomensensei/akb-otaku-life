// H691: add the dated SKE48 regional-expansion notice while preserving the later theater-debut moment.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v31';

const newMoment:AkbMoment={
  id:'ske48-2008-nagoya-expansion-project-announcement',kind:'report',
  date:'2008-05-30',available:'2008-05-31',
  publiclyKnownFrom:'AKB48 Official Blog新聞公告署2008年5月30日；模擬按日推進，翌日呈現。',
  availabilityNote:'官方公告日期為2008年5月30日；為免以無時分頁面假設玩家於公告當日即時看到，遊戲翌日出現。6月5日記者會只是公告預定安排；本卡不表示玩家參加或活動已按計劃舉行。',
  title:'名古屋・栄將成為下一個據點？SKE48計畫公開',
  text:'AKS／SKE48運營事務局一份署於2008年5月30日的公告，說明AKB48計劃在「今秋」向名古屋擴展，並以「SKE48」之名作為把劇場熱氣帶向全國的第一步；文中另列出6月5日在SUNSHINE SAKAE舉行項目記者會的安排。這是公開計畫，不代表SKE48已完成組成、已開始公演、記者會已如期舉行，或玩家已接觸到現場。你可以花時間讀這份計畫、把預定日期存起來等日後消息，或繼續自己的生活。',
  sources:['AKB15-S743'],mode:'news',
};
const ID=newMoment.id;
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>moment.id!==ID),newMoment];
const sources=[
  {id:'AKB15-S743',title:'AKB48 Official Blog：AKB48名古屋進出與SKE48計畫發布會公告',url:'https://ameblo.jp/akihabara48/entry-10101506536.html'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
