import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v61';
import {ASIA_FESTIVAL_REPORT,ASIA_FESTIVAL_REPORTED_MEMBER_IDS} from './akb-members-v34';

export const ASIA_FESTIVAL_ANNOUNCEMENT='akb-2021-asia-festival-online-notice-2021-03-21';
export const ASIA_FESTIVAL_TP_UPDATE='akb-2021-asia-festival-teamtp-cancellation-update-2021-06-08';
export const ASIA_FESTIVAL_AFTERPARTY='akb-2021-asia-festival-afterparty-notice-2021-06-18';
export const ASIA_FESTIVAL_LINEUP='akb-2021-asia-festival-lineup-update-2021-06-20';
export const ASIA_FESTIVAL_MOMENTS=[ASIA_FESTIVAL_ANNOUNCEMENT,ASIA_FESTIVAL_TP_UPDATE,ASIA_FESTIVAL_AFTERPARTY,ASIA_FESTIVAL_LINEUP,ASIA_FESTIVAL_REPORT] as const;

const sourceAdditions=[
  {id:'AKB15-S1164',title:'AKB48 Group Asia Festival 2021 ONLINE官方活動網站與分區票務頁',url:'https://www.akb48asiafes.com/'},
  {id:'AKB15-S1165',title:'AKB48官方：Asia Festival 2021 ONLINE舉辦公告',url:'https://www.akb48.co.jp/news/detailpage/47960747'},
  {id:'AKB15-S1166',title:'AKB48官方：Asia Festival出演成員更改通知',url:'https://www.akb48.co.jp/news/detailpage/52161108'},
  {id:'AKB15-S1168',title:'AKB48 Team TP官方：Asia Festival台灣現場活動取消與退票通知',url:'https://www.tpe48.tw/blogs/events/65224'},
  {id:'AKB15-S1169',title:'AKB48官方：Asia Festival ONLINE後夜祭抽選與AKB48出演名單',url:'https://www.akb48.co.jp/news/detailpage/52067167'},
  {id:'AKB15-S1170',title:'日刊スポーツ：Asia Festival ONLINE當日報道與具名AKB48公開發言',url:'https://www.nikkansports.com/entertainment/akb48/news/202106270000765.html'},
  {id:'AKB15-S1171',title:'X-Bomber Thailand：Asia Festival ONLINE跨團演出完場回顧',url:'https://x-bomberth.com/20210628akbasiafes2021/'},
];
const sourceIds=new Set(PREVIOUS_SOURCES.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(source=>!sourceIds.has(source.id))];

const additions:AkbMoment[]=[
  {
    id:ASIA_FESTIVAL_ANNOUNCEMENT,kind:'notice',date:'2021-06-27',available:'2021-03-22',
    publiclyKnownFrom:'AKB48官方於2021-03-21公布活動；遊戲以翌日作模擬接觸日。官方活動頁與預告證明主辦方公布日期、八個團體及日本時間16:30開演，不證明玩家所在平台可用。',
    availabilityNote:'公布的是跨八個團體的ONLINE文化祭，並有東京主場及亞洲各地場館／平台安排。票務與回看方案分區，實際付款、連線和觀看權限須以當地當時公告為準；遊戲不替玩家確認或購票。',
    title:'跨八團連線的文化祭：你的時區與日程也算一部分',
    text:'AKB48公布「AKB48 Group Asia Festival 2021 ONLINE」，預定於6月27日日本時間16:30開演，連結AKB48與七個海外姊妹團。活動名稱有ONLINE，東京亦是主會場，官方另列多個地區場館、平台及各自票務方案。你可以先把開演時間換算成自己的日常時區，讀各地公告，或只記下八團同台這件事；看見「線上」不代表你所在地一定能登入、付款或收看。',
    sources:['AKB15-S1164','AKB15-S1165'],mode:'news',exposureChance:0.2,
  },
  {
    id:ASIA_FESTIVAL_TP_UPDATE,kind:'notice',date:'2021-06-08',available:'2021-06-09',
    publiclyKnownFrom:'AKB48 Team TP官方活動頁原刊於2021-04-28，包含2021-06-08更新；遊戲以更新翌日作新聞接觸點，不改寫為首次公告日期。',
    availabilityNote:'這項取消只涉及台灣原訂的線下前夜活動；Team TP官方說明線上Asia Festival主篇不受影響。退票流程只對應原先購買該線下活動票券者；遊戲不保存購票狀態、退款或銀行入帳。',
    title:'台灣前夜線下活動取消：主篇線上活動仍照公告分開處理',
    text:'AKB48 Team TP更新台灣現場前夜活動安排並公布取消／退票說明，同頁指出6月27日線上Asia Festival主篇不受這次取消影響。這是台灣特定場地的變動，不是整個亞洲活動取消。你可以讀清楚適用範圍，或把日程記下；是否曾買票、能否退款與款項何時入帳都不由這個模擬替你推定。',
    sources:['AKB15-S1168'],mode:'news',exposureChance:0.15,
  },
  {
    id:ASIA_FESTIVAL_AFTERPARTY,kind:'notice',date:'2021-06-18',available:'2021-06-19',
    publiclyKnownFrom:'AKB48官方後夜祭公告日期為2021-06-18；遊戲翌日提供模擬新聞接觸。',
    availabilityNote:'官方公告列出四個房間、每房最多10名及抽選，並說明後夜祭沒有archive。房間名單與票務不保證任何玩家合資格、中選或實際交談；本卡只供閱讀與時間取捨。',
    title:'後夜祭只此一晚：把深夜時段留給生活還是新聞？',
    text:'官方公布6月28日ONLINE後夜祭安排：四個房間、每房最多10名，採抽選，且沒有回看。這個時段和主篇不同，是否追看還要看當年的時區、上課／上班、休息與家庭日程。你可以讀規則、把時間記在個人時間線，或不再追這一場；這不會代替申請或抽選。',
    sources:['AKB15-S1169'],mode:'news',exposureChance:0.14,
  },
  {
    id:ASIA_FESTIVAL_LINEUP,kind:'report',date:'2021-06-20',available:'2021-06-21',
    publiclyKnownFrom:'AKB48官方於2021-06-20發布出演名單更改通知；遊戲翌日提供模擬閱讀。',
    availabilityNote:'此卡只記官方公開的最終預定AKB48名單更改：加藤玲奈替代向井地美音。頁面列有個人健康原因，遊戲不重述或轉成患病事件；預定名單本身不證明每人最終登台。',
    title:'官方更新最終出演名單：記錄變動，不猜測私人狀況',
    text:'活動前，官方把AKB48的預定出演名單更新為16人，並公布加藤玲奈替代向井地美音。你可以保存這則公開行程變動，或略過不作個人推測。這是出演安排的更新，不足以證明任何人最後登台，也不需要把私人健康理由拿來解釋成員或玩家的情緒。',
    sources:['AKB15-S1166'],mode:'news',exposureChance:0.16,
  },
  {
    id:ASIA_FESTIVAL_REPORT,kind:'report',date:'2021-06-27',available:'2021-06-30',
    publiclyKnownFrom:'日刊スポーツ於2021-06-27刊出當日報道；X-Bomber於2021-06-29刊出跨團回顧。遊戲以6月30日作兩來源皆已出現後的閱讀日。',
    availabilityNote:'兩篇報道對現場總人數的說法不同：日刊スポーツ報140人，X-Bomber約150人。四位AKB48成員在同期報道中有具名公開發言；這不構成完整登台名單、玩家觀看或跨區可用性證明。',
    title:'兩篇完場報道相差約十人：你記住哪一種跨團舞台？',
    text:'活動後的日刊スポーツ和泰國媒體X-Bomber各自整理這場跨團舞台；前者報道140人，後者約150人。報道有四位AKB48成員的具名公開發言，但兩篇都不是完整逐人完場表，也不證明你曾收看。你可以比較媒體口徑、挑一位報道中具名成員作閱讀焦點，或只把這場跨團文化祭存入自己的新聞記憶。',
    sources:['AKB15-S1170','AKB15-S1171'],mode:'news',exposureChance:0.22,memberIds:[...ASIA_FESTIVAL_REPORTED_MEMBER_IDS],
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
