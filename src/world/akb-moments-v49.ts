import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v48';

const REQHOUR_FINAL='akb-2008-request-hour-final-night-attendee-report';
const REQHOUR_PRODUCT='akb-2008-request-hour-dvd-photobook-official-preorder-notice';
const REQHOUR_RETRO='akb-2014-oricon-request-hour-first-winner-retrospective';
const additions:AkbMoment[]=[
  {
    id:REQHOUR_FINAL,kind:'report',date:'2008-01-24',available:'2008-01-25',
    publiclyKnownFrom:'一位觀演者在2008-01-24發表最後夜觀演記；2008-01-25是本作模擬的日後讀者接觸日，原文沒有可核的刊出時分。',
    availabilityNote:'這是作者對最後一夜的個人記錄：作者自述只看四晚中的兩晚，列出25至1位及51名參與成員。名單非官方完整cast，主觀場面和歌曲反應不推成全體粉絲共識。',
    title:'四晚之中的最後一夜：一位觀眾記下歌曲榜單',
    text:'一位觀眾在1月24日的個人網誌列出Request Hour最後一夜第25至第1位，並把「桜の花びらたち」記為第1位。作者自述四晚只看了首日和最後一日，文章也保留了他對歌曲、視線與現場的個人反應。這不是官方完整四晚節目表、正式出演名冊、投票紀錄或你的入場記憶。',
    sources:['AKB15-S565','AKB15-S566'],mode:'news',exposureChance:0.26,
  },
  {
    id:REQHOUR_PRODUCT,kind:'report',date:'2008-07-04',available:'2008-07-05',closes:'2008-07-21',
    publiclyKnownFrom:'AKB48 Official Blog於2008-07-04 21:00 JST開放網上先行預約；7月5日11:00起另有劇場預約。7月5日為本作模擬讀者接觸日。',
    availabilityNote:'官方公告列三片DVD、写真集及BOX價格，並列早鳥BOX期限和網上運送費。遊戲購買選項只用明示的模型預算單位；不代表玩家真實合資格、訂單獲接納、商品送達或看過影像。目錄搜尋索引的日期與公告不同，保留未決。',
    title:'首屆Request Hour四日影像，變成一份商品預約公告',
    text:'AKB48 Official Blog公告預約「リクエストアワー セットリスト ベスト100」三片DVD與写真集：DVD收錄全100曲，售價16,800円；写真集3,000円；BOX原價19,800円，7月21日前的公告早鳥價是16,800円。網上預約另列送料630円及代引手數料420円。公告把發售日列為7月25日；另一官方商品目錄搜尋索引列7月26日，但原頁本輪只回傳網站外殼，故不替差異裁定。',
    sources:['AKB15-S566','AKB15-S568'],mode:'news',exposureChance:0.28,
  },
  {
    id:REQHOUR_RETRO,kind:'report',date:'2008-01-24',available:'2014-01-24',
    publiclyKnownFrom:'ORICON NEWS回顧頁顯示發布日2014-01-23；2014-01-24是本作模擬讀者接觸日，不回填為2008年已知消息。',
    availabilityNote:'ORICON在2014年回顧Request Hour作粉絲投票歌曲排名Live，並列2008年初辦及「桜の花びらたち」第1位。該文不能證明2008年的投票資格、期限、渠道或玩家當時已知。',
    title:'多年後的回顧：原來最初第一位是「桜の花びらたち」',
    text:'ORICON於2014年的回顧把Request Hour描述為由粉絲投票排列歌曲、再以倒數形式演出的Live，並確認2008年是初開催、「桜の花びらたち」是當年第一位。這是2014年讀者可接觸的回顧，不是2008年的投票規則公告；當年投票資格、票數和你是否聽過歌曲仍未知。',
    sources:['AKB15-S567'],mode:'news',exposureChance:0.22,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S565',title:'同期觀演者：AKB48リクエストアワー セットリスト ベスト100（最終日）',url:'https://uranokazumi.hatenadiary.jp/entry/20080124/p1'},
  {id:'AKB15-S566',title:'AKB48 Official Blog：リクエストアワー DVD・写真集預約資訊',url:'https://ameblo.jp/akihabara48/entry-10112853630.html'},
  {id:'AKB15-S567',title:'ORICON NEWS：2014 Request Hour 回顧及歷代第一名',url:'https://www.oricon.co.jp/special/913/4/'},
  {id:'AKB15-S568',title:'AKB48官方Discography索引：Request Hour 2008 DVD日期（索引項）',url:'https://cdn.akb48.co.jp/about/discography'},
];
const replaced=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!replaced.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=[...allMoments].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
