import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v62';

export const BEGINNER_PV_RUMOR='akb-2010-beginner-video-rumor-and-label-response';
export const BEGINNER_PV_RELEASE='akb-2010-beginner-original-and-dvd-video-release-routes';
export const BEGINNER_PV_CHART='akb-2010-beginner-original-video-recochoku-chart-report';
export const BEGINNER_PV_MOMENTS=[BEGINNER_PV_RUMOR,BEGINNER_PV_RELEASE,BEGINNER_PV_CHART] as const;

const sourceAdditions=[
  {id:'AKB15-S948',title:'J-CAST同期報道：〈Beginner〉原版PVの先行上映、ネット上の見方とKing Recordsの説明',url:'https://www.j-cast.com/2010/10/15078354.html?p=all'},
  {id:'AKB15-S949',title:'RBB TODAY同期報道：〈Beginner〉DVD版ダイジェストとオリジナル版配信予定',url:'https://www.rbbtoday.com/article/2010/10/26/71548.html'},
  {id:'AKB15-S950',title:'Searchina／livedoor同期転載：〈Beginner〉Recochoku動画日榜報道',url:'https://news.livedoor.com/article/detail/5111761/'},
  {id:'AKB15-S951',title:'King Records商品目錄：〈Beginner〉Type A「DVD VER.」記載',url:'https://www.kingrecords.co.jp/cs/g/gKIZM-63/'},
];
const knownSourceIds=new Set(PREVIOUS_SOURCES.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(source=>!knownSourceIds.has(source.id))];
const additions:AkbMoment[]=[
  {
    id:BEGINNER_PV_RUMOR,kind:'report',date:'2010-10-15',available:'2010-10-16',
    publiclyKnownFrom:'J-CAST於2010-10-15刊出同期報道，回顧兩次原版PV先行放映、描述網上傳聞，並引述King Records說原版原本沒有計劃作為CD附加內容，當時公開方式尚未決定。此卡只接觸該篇報道，不代表玩家見過先行放映或相信傳聞。',
    title:'《Beginner》原版PV傳聞浮上版面：報道和廠牌答覆要分開讀',
    text:'J-CAST報道提到，網上有人猜測原版PV沒有放進CD是因為受到批評；同一篇文章引述King Records表示，原版本來就沒有計劃作為CD附加影像，當時後續公開方式仍未決定。這是報道中的傳聞與廠牌答覆，不是整個飯圈的共識，也不是完整製作檔案。你可以只讀文字、保存兩種說法的來源，或讓討論從眼前略過。',
    sources:['AKB15-S948'],mode:'news',exposureChance:0.15,
  },
  {
    id:BEGINNER_PV_RELEASE,kind:'report',date:'2010-10-26',available:'2010-10-27',
    publiclyKnownFrom:'RBB TODAY於2010-10-26報道GyaO!公開DVD版節錄及Recochoku原版配信的預定安排，並刊出King Records內容警示；King Records商品頁另以DVD VER.標示收錄版本。這些是媒體報道與目錄記載，不保證任何地區、裝置或帳戶可用。',
    availabilityNote:'內容提示：只提供文字摘要，不播放PV或重現畫面。同期報道提及較強烈影像表現及廠牌內容警示；玩家可只讀中性摘要、比較版本記錄、延期或略過。平台地域、裝置支援、帳戶條件及數碼價格未知。',
    title:'DVD版與原版配信分開：先看內容提示，再決定讀到哪裏',
    text:'RBB TODAY報道GyaO!公開DVD版節錄，並預告原版翌日起經Recochoku配信；同篇刊出King Records的內容警示。官方商品目錄使用「Beginner MUSIC CLIP ＜DVD VER.＞」名稱。內容提示：這張卡只展示文字摘要，不會播放或描述畫面。報道沒有證明你所在地、帳戶或裝置當時可以使用服務；你可以只看版本差異、保存來源，或直接略過。',
    sources:['AKB15-S949','AKB15-S951'],mode:'news',exposureChance:0.15,
  },
  {
    id:BEGINNER_PV_CHART,kind:'report',date:'2010-11-02',available:'2010-11-03',
    publiclyKnownFrom:'Searchina經Livedoor轉載的同期報道日期為2010-11-02，稱原版在Recochoku影片日榜列第一，並以《ヘビーローテーション》作首日下載相對比較。原始平台榜單及下載數未取得；文章不是絕對觀看人數或獨立用戶統計。',
    title:'原版PV配信榜消息：一篇報道的排名和比較有幾多分量？',
    text:'Searchina經Livedoor轉載的報道稱，《Beginner》原版在Recochoku影片日榜初登場第一，首日下載約為前作《ヘビーローテーション》的三倍。原始榜單頁和絕對下載量未取得，因此這只是一篇同期報道的排名與相對比較，不是觀看人數、粉絲數或全體反應。你可以記下來源限制、把榜單放回作品脈絡，或不追這則後續消息。',
    sources:['AKB15-S950'],mode:'news',exposureChance:0.12,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
