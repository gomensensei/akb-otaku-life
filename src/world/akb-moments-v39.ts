// H698: 2009 Nippon Budokan performance reports and a later scheduled broadcast notice.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v38';

const additions:AkbMoment[]=[
  {
    id:'akb-2009-budokan-first-live-sponichi-report',kind:'report',date:'2009-08-22',available:'2009-08-23',
    publiclyKnownFrom:'スポニチ於2009年8月22日20:37 JST刊出日本武道館首日現場報道；遊戲按翌日日級呈現。',
    availabilityNote:'報道把這場演出稱為AKB48首次日本武道館Live，並以報道口徑稱約1萬人、AKB48／研究生／SKE48共74人、演唱30多首及歷時約2小時40分鐘。這些是單篇同期報道數字，不是核數後人數或完整出演名單。',
    title:'隔天讀到報紙：AKB48第一次站上日本武道館',
    text:'スポニチ於8月22日晚上刊出日本武道館首日報道，形容AKB48第一次在武道館開Live。報道稱AKB48、研究生與SKE48合計74人登台、演唱30多首、歷時約2小時40分鐘，並把入場規模報為約1萬人。這些數字只保留為該報的現場報道口徑，並非完整出演表、經審計入場數或你的到場記憶。你可以讀摘要、存下「初武道館」這個新聞節點，或讓它成為人生掠過的一則消息。',
    sources:['AKB15-S754'],mode:'news',exposureChance:0.30,
  },
  {
    id:'akb-2009-budokan-wowow-telecast-notice',kind:'announcement',date:'2009-08-31',available:'2009-09-01',
    publiclyKnownFrom:'WOWOW於2009年8月31日15:06 JST發出播送新聞稿；遊戲按翌日日級呈現。',
    availabilityNote:'WOWOW新聞稿稱8月23日公演的內容預定於10月31日20:00由WOWOW獨家播送，並由播送方回顧歌曲、現場演出與新隊伍發表。這證明公告中的播送安排及新聞稿敘述，不獨立證明節目最後如期播出、某地能接收或玩家觀看。',
    title:'兩個月後才有電視檔期：你會先查家中與班表嗎？',
    text:'WOWOW於8月31日宣布，8月23日日本武道館公演內容預定在10月31日20:00獨家播送；新聞稿回顧了當晚舞台及新體制發表，並稱這個瞬間或會成為轉折。後一句是播送方的宣傳性評語。你可以讀這份節目安排、把日期留在個人日程，或先比較晚間工作、課堂與家庭責任，再核對家中服務及設備是否適用。這些選擇不代表節目如期播出、你已訂閱／收到訊號或實際觀看。',
    sources:['AKB15-S753'],mode:'news',exposureChance:0.26,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S754',title:'スポニチ同期報道：AKB48首次日本武道館演出',url:'https://www.sponichi.co.jp/entertainment/news/2009/08/22/kiji/K20090822Z00001120.html'},
  {id:'AKB15-S753',title:'株式会社WOWOW新聞稿：日本武道館演出與10月31日獨家播送預定',url:'https://prtimes.jp/main/html/rd/p/000000093.000001355.html'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
