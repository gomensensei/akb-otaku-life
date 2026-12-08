// H677: a local, time-bounded Namba shop event from an official contemporaneous announcement.
// v17 remains frozen for growth-0.27 saves and replays.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v17';

const MOMENT_ID='akb-2016-kimi-wa-melody-namba-cafe-lyric-quiz';
const SOURCE_ID='AKB15-S2315';

export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,
  {id:SOURCE_ID,title:'AKB48官方：AKB48カフェ＆ショップなんば「聴かせて♪君のメロディー♪」活動公告',url:'https://www.akb48.co.jp/news/detailpage/3436442'},
];

const moments:AkbMoment[]=[...PREVIOUS_MOMENTS,
    {id:MOMENT_ID,kind:'report',available:'2016-03-07',date:'2016-03-07',title:'なんば店的《君はメロディー》歌詞小測',text:'AKB48官方網站在2016年3月5日公告：配合43rd單曲《君はメロディー》發售，AKB48カフェ＆ショップなんば會於3月7日至13日舉辦歌曲填字小測；答對者可獲贈品。公告列出平日14時、18時，週末14時、17時。這張卡只模擬大阪府生活圈內出現的一次地方活動機會，不表示你必定看到公告、能配合某一場、答對或領到贈品。活動費用及入場細則未由此公告確認；其他地區不會抽到這張難波現場卡，但仍可按通用消息接觸機制認識《君はメロディー》，不能據此推論官方網頁對外地不可讀。',sources:[SOURCE_ID],mode:'news',audienceCountries:['JP'],audiencePrefectures:['JP-27'],exposureChance:0.2,publiclyKnownFrom:'2016-03-05',closes:'2016-03-13'},
];

export const AKB_MOMENTS:readonly AkbMoment[]=moments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(x=>x.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(x=>x.id===id);
