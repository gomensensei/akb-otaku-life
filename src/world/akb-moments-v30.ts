// H689: expose the Beijing live through two reports published on separate days.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v29';

const moments:AkbMoment[]=[
  {
    id:'akb-2007-beijing-team-b-nikkansports-report',kind:'report',
    date:'2007-09-22',available:'2007-09-23',
    publiclyKnownFrom:'日刊スポーツ於2007-09-22 19:40 JST刊出；模擬按日推進，翌日才顯示。',
    availabilityNote:'北京演出已於9月22日發生。官方Blog正文只說9月會參加北京活動，原刊日不明；此卡以同期日報刊出日作事後閱讀窗口，不假設玩家事前收到公告。',
    title:'北京Live翌日：Team B把劇場舞台帶到海外',
    text:'日刊スポーツ報道AKB48於北京參加「日中文化人懇談会2007～オープンカレッジin北京～」，並稱Team B有16人參與、用中文問候、演唱六首歌。文章稱這是AKB48首次北京Live／海外Live，另報道「600名當地粉絲」；人數是新聞記載，沒有驗票帳目或獨立核數。報道沒有列出16人的完整姓名、公開入場條件或旅程規則。你在模擬中可以讀這則消息、只記下「北京Live」，或把時間留給學業、工作與日常；讀到新聞不代表你曾在北京或看過現場。',
    sources:['AKB15-S514','AKB15-S515'],mode:'news',
  },
  {
    id:'akb-2007-beijing-team-b-livedoor-followup',kind:'report',
    date:'2007-09-22',available:'2007-09-24',
    publiclyKnownFrom:'livedoor於2007-09-23 20:30 JST刊出後續現場報道；模擬按日推進，9月24日顯示。',
    availabilityNote:'這是事後第二篇報道，不是活動前通知或玩家入場資格。它補充文化交流及歌名細節，不構成完整出演名單或觀眾調查。',
    title:'後續現場報道：中文自我介紹與一串歌名',
    text:'livedoor翌日報道補充：演出前曾到天安門廣場，Team B成員在中國芸術研究院作中文自我介紹；報道記述她們向觀眾學「チィーパオ」的發音。文中列出六曲：「青春ガールズ」、「ビーチサンダル」、「君が星になるまで」、「約束よ」、「転がる石になれ」、「シンデレラは騙されない」。同一報道也把演後公開感想歸於渡辺麻友及平嶋夏海；那是媒體記錄的公開說法，不是成員對玩家的私下回應。文章同樣寫到約600名觀眾，但沒有核數方法。你可以讀歌名與文化交流細節，或略過；不會因此自動成為誰的粉絲，也不會生成現場出席記錄。',
    sources:['AKB15-S516'],mode:'news',
  },
];
const newIds=new Set(moments.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!newIds.has(moment.id)),...moments];
const sources=[
  {id:'AKB15-S514',title:'AKB48 Official Blog：Team B北京演出預告',url:'https://ameblo.jp/akihabara48/entry-10047233479.html'},
  {id:'AKB15-S515',title:'日刊スポーツ同期報道：Team B北京Live',url:'https://www.nikkansports.com/entertainment/f-et-tp0-20070922-259883.html'},
  {id:'AKB15-S516',title:'livedoor同期現場報道：AKB48秋葉原至北京',url:'https://news.livedoor.com/article/detail/3317718/'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
