// H699: the 2009 team reorganization and three separately dated 2010 stage reports.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v39';

const additions:AkbMoment[]=[
  {
    id:'akb-2009-team-shuffle-official-blog-followup',kind:'report',date:'2009-08-23',available:'2009-08-24',
    publiclyKnownFrom:'AKB48 Official Blog於2009年8月23日刊出組閣後的staff回顧；模擬按翌日新聞接觸呈現。',
    availabilityNote:'staff文章記述數名未具名成員在新內閣發表後受衝擊，也由staff角度說明改組的考慮。文章沒有點名個人反應；不推成每位成員同意、每位粉絲即時知情或玩家親歷。',
    title:'新內閣公布後：先讀staff的說法，還是等新隊伍真正開演？',
    text:'AKB48 Official Blog在「組閣祭り」後以staff角度回顧改組：文章提到數名未具名成員受到衝擊，也寫下管理方對調整隊伍的解釋。它沒有說明每位成員的想法，也不是粉絲共同反應調查。你可以讀這篇官方staff回顧、只把改組日期存起來，或等新隊伍分別開始公演再了解。',
    sources:['AKB15-S391'],mode:'news',exposureChance:0.28,
  },
  {
    id:'akb-2010-team-k-reset-observer-report',kind:'report',date:'2010-03-12',available:'2010-03-15',
    publiclyKnownFrom:'一位觀演者於2010年3月14日刊出Team K 6th Stage「RESET」初日記錄；模擬按翌日讀到該篇報告。',
    availabilityNote:'作者記錄3月12日公演，文章列出台上Team K演者與四位前座女孩。這是單一觀演者的報告，不是官方首日完整名冊或全場觀眾共識；不能由保存此文推定玩家到過AKB48劇場。',
    title:'新Team K終於開演：你要讀一位觀眾留下的初日筆記嗎？',
    text:'你遇到一位觀演者在3月14日發布的「RESET」初日記錄。作者把新Team K的首次公演與四位前座女孩分開列寫，並記下從上一年組閣公布到舞台真正開始之間的等待。這是一位作者的現場記述，不代表完整官方cast或你的入場記憶；你可以讀摘要、存下「RESET初日」，或跳過。',
    sources:['AKB15-S399'],mode:'news',exposureChance:0.24,
  },
  {
    id:'akb-2010-team-b-theater-no-megami-report',kind:'report',date:'2010-05-21',available:'2010-05-23',
    publiclyKnownFrom:'日刊スポーツ於2010年5月22日刊出新Team B「シアターの女神」初日報道；模擬按翌日呈現。',
    availabilityNote:'報道稱新Team B於5月21日舉行初日，並以16人中13人更替描述編成變動；柏木由紀的目標由該報轉述。這是該篇新聞的報道口徑，不是完整分隊名冊或所有成員的心聲。',
    title:'新Team B的第一晚：「シアターの女神」開始了',
    text:'日刊スポーツ翌日報道新Team B於5月21日開始「シアターの女神」，並形容原16人編成中有13人更替。文章也轉述柏木由紀希望成為觀眾心目中的「女神」。成員更替數與公開發言均按這篇報道歸因，不代表每位粉絲的看法或每場固定cast。你可讀摘要、存下新公演名稱，或略過。',
    sources:['AKB15-S401'],mode:'news',exposureChance:0.25,
  },
  {
    id:'akb-2010-team-a-mokugekisha-report',kind:'report',date:'2010-07-27',available:'2010-07-29',
    publiclyKnownFrom:'日刊スポーツ於2010年7月28日刊出Team A 6th Stage「目撃者」初日報道；模擬按翌日新聞接觸呈現。',
    availabilityNote:'報道稱前一日Team A在AKB48劇場開始「目撃者」，並回顧兩度延期；延期原因是該報的歸因，原定日期未列。篠田麻里子與前田敦子的舞台說法僅按報道轉述。',
    title:'等了幾個月，「目撃者」終於開幕',
    text:'你讀到日刊スポーツ對7月27日「目撃者」初日的報道。文章回望新Team A的公演曾兩度延期，將原因歸於成員繁忙，但沒有列出原定日期；它也轉述篠田麻里子對舞蹈方向的看法，以及前田敦子稱新Team A從此重新起步。這些均是新聞對公開發言與日程的記錄，不是全員共識，也不是你本人到場。',
    sources:['AKB15-S395'],mode:'news',exposureChance:0.25,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S391',title:'AKB48 Official Blog：組閣祭りを終えて',url:'https://ameblo.jp/akihabara48/entry-10327259832.html'},
  {id:'AKB15-S399',title:'AKB48＠メモリスト：Team K 6th「RESET」初日觀演記錄',url:'https://akb48.blog.fc2.com/blog-entry-3121.html'},
  {id:'AKB15-S401',title:'日刊スポーツ：新Team B「シアターの女神」初日報道',url:'https://www.nikkansports.com/entertainment/news/p-et-tp0-20100522-632588.html'},
  {id:'AKB15-S395',title:'日刊スポーツ：Team A 6th「目撃者」初日報道',url:'https://www.nikkansports.com/entertainment/news/f-et-tp0-20100728-658884.html'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
