import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v47';

const ANISON_NOTICE='akb-2008-anison-grand-prix-official-invitation-notice';
const ANISON_ATTENDEE='akb-2008-anison-grand-prix-attendee-first-unveiling-report';
const ANISON_MEDIA_REPORT='akb-2008-anison-grand-prix-post-event-report-and-animax-schedule';
const additions:AkbMoment[]=[
  {
    id:ANISON_NOTICE,kind:'report',date:'2008-09-08',available:'2008-09-09',
    publiclyKnownFrom:'AKB48 Official Blog於2008-09-08 12:40 JST刊出公告；2008-09-09是本作模擬的個人讀報日。',
    availabilityNote:'官方公告列150組／300個邀請席、9月12日申請截止和預定兩首歌；未提供申請母數、抽選率、玩家資格、中選結果或個人赴東京能力。',
    title:'新歌還未發售：AKB48預告アニソングランプリ來賓Live',
    text:'AKB48 Official Blog宣布，AKB48將以來賓身分參加9月21日在水道橋JCB Hall舉行的第2回全日本アニソングランプリ決勝，公告預定演出《大声ダイヤモンド》與《会いたかった》；申請觀覽的截止日是9月12日，官方列出150組、300個邀請席。這是申請窗口與演出計劃，不是你的申請／抽中／入場紀錄；官方沒有給申請母數或中選機率。遊戲只讓你讀公告、保存截止日或略過，不代你提交申請。',
    sources:['AKB15-S360'],mode:'news',exposureChance:0.3,
  },
  {
    id:ANISON_ATTENDEE,kind:'report',date:'2008-09-21',available:'2008-09-23',
    publiclyKnownFrom:'Note頁保留作者原文時間2008-09-22 00:12:51 JST，並另示遷移至Note的日期為2025-09-10；9月23日是模擬讀者接觸日。',
    availabilityNote:'一位觀眾的同期觀演記錄；歌曲順序與「初お披露目」由該作者描述。作者列出的20人名單是非官方且完整性未知，本卡不展示為正式cast；未引用個人郵件、私生活推測或成員對玩家的回應。',
    title:'一位觀眾的會場筆記：發售前聽見《大声ダイヤモンド》',
    text:'一位觀眾在翌日網誌記錄自己的アニソングランプリ經歷：作者寫到AKB48先演《会いたかった》，再演《大声ダイヤモンド》，並把後者描述為穿上相關服裝的首次お披露目。這是該作者的親歷說法，與活動前官方預告兩首歌相互對照，但不是官方完整節目單或全體觀眾共同記憶。作者列出一份非官方20人名單，未能證明完整cast；本卡不把它展示為官方名冊。King Records現行商品資料列單曲於10月22日發售；那是稍後的商品日期，不表示你曾在9月現場聽過。',
    sources:['AKB15-S564','AKB15-S360','AKB15-S359'],mode:'news',exposureChance:0.24,
  },
  {
    id:ANISON_MEDIA_REPORT,kind:'report',date:'2008-09-21',available:'2008-10-03',
    publiclyKnownFrom:'アニメイトタイムズ頁面刊出時間為2008-10-02 00:00 JST；10月3日是本作模擬的個人讀報日。',
    availabilityNote:'同期後續報道確認決賽已舉行及AKB48有來賓Live，但沒有列歌曲或出演名單；アニマックス 11月16日21:00只是報道所列排程，實際播出與地域接收未知。',
    title:'比賽後的報道確認AKB48登台；アニマックス排程仍待發生',
    text:'アニメイトタイムズ於10月2日回顧9月21日的決賽，確認AKB48有進行來賓Live；這篇報道沒有列AKB48歌曲或成員名單。文章另列アニマックス於11月16日21:00播出的排程，但我們沒有找到實際播出紀錄，也未核各地收訊、家中頻道或玩家是否能收看。你可讀報道、先保存排程或略過；只保存不代表節目如期播出。',
    sources:['AKB15-S563','AKB15-S360'],mode:'news',exposureChance:0.2,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S359',title:'King Records官方商品頁：「大声ダイヤモンド」',url:'https://www.kingrecords.co.jp/cs/g/gKIZM-23/'},
  {id:'AKB15-S360',title:'AKB48 Official Blog：全日本アニソングランプリ來賓表演及觀覽抽選',url:'https://ameblo.jp/akihabara48/entry-10136997776.html'},
  {id:'AKB15-S563',title:'アニメイトタイムズ：第2回全日本アニソングランプリ決勝報導',url:'https://www.animatetimes.com/news/details.php?id=1241741239'},
  {id:'AKB15-S564',title:'同期觀演者：『大声ダイヤモンド』お披露目於第2回決勝',url:'https://note.com/akb48_party/n/n51e460b06e5c'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
