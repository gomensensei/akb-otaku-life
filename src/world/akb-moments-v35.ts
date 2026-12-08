// H694: separate the reported release-day daily chart result from the later weekly No. 1 report.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v34';

const additions:AkbMoment[]=[
  {
    id:'akb-2009-river-release-day-daily-chart',kind:'report',date:'2009-10-22',available:'2009-10-23',
    publiclyKnownFrom:'ORICON於2009年10月22日11:00 JST報道《RIVER》發售初日的日榜與銷量；遊戲按翌日日級曝光。',
    availabilityNote:'文章將結果標作10/20付日榜，同時稱《RIVER》發售初日售出8.8萬枚。這是當時報道的單日銷售與日榜位置，不是週間累計或獨立購買人數。',
    title:'初日榜先響起：『RIVER』發售首日報道',
    text:'ORICON報道，《RIVER》發售初日售出8.8萬枚，並以10/20付デイリーシングルランキング初登場第1位。報道把發售日與榜單日期分別標出；這是一個初日訊號，不等於週間榜已結算。你可以看這則日榜消息、先記下標題等下一週再看，或照常過自己的日子。',
    sources:['AKB15-S500'],mode:'news',exposureChance:0.2,
  },
  {
    id:'akb-2009-river-first-weekly-single-no1',kind:'report',date:'2009-10-27',available:'2009-10-28',
    publiclyKnownFrom:'ORICON於2009年10月27日05:00 JST與スポニチ於同日上午報道週榜；遊戲翌日呈現。',
    availabilityNote:'ORICON報道17.9萬枚初動及11/2付週間シングルランキング首位，並稱為AKB48首次單曲週榜冠軍。スポニチ同日另報10月25日よみうりランド發售紀念握手活動及約8,000人到場；該數字是新聞估算，沒有核數方法或玩家入場資料。',
    title:'從初日走到週間首位：『RIVER』第一次週榜冠軍',
    text:'一週後，ORICON把《RIVER》列為11/2付週間シングルランキング第1位，報道17.9萬枚初動，並稱這是AKB48首次取得單曲週榜首位。初日的8.8萬枚與一週的17.9萬枚是不同統計口徑，不可相加或互換。スポニチ同日也報道10月25日よみうりランド發售紀念活動，稱約8,000人到場；這是報紙所報估算，不能當成獨立人數或你的親身經歷。你可以讀完整理、只保存「首次週榜首位」，或讓消息經過。',
    sources:['AKB15-S501','AKB15-S502'],mode:'news',exposureChance:0.2,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S500',title:'ORICON同期報道：『RIVER』初日8.8萬枚與デイリー1位',url:'https://www.oricon.co.jp/news/70000/'},
  {id:'AKB15-S501',title:'ORICON同期報道：『RIVER』17.9萬枚初動與首次週間首位',url:'https://www.oricon.co.jp/news/70103/'},
  {id:'AKB15-S502',title:'スポニチ同期報道：『RIVER』週間首位及よみうりランド發售紀念活動',url:'https://www.sponichi.co.jp/entertainment/news/2009/10/27/kiji/K20091027Z00000200.html'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
