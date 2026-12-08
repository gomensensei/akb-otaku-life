import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v53';
const RELEASE='akb-2010-chance-no-junban-release-day';
const CHART='akb-2010-chance-no-junban-oricon-weekly-chart';
const BAYFM='akb-2010-heavy-rotation-bayfm-17-hour-radio-special';
const additions:AkbMoment[]=[
 {id:BAYFM,kind:'announcement',date:'2010-08-18',available:'2010-08-09',publiclyKnownFrom:'日刊スポーツ於2010-08-09 08:59預告bayfm將在8月18日《ヘビーローテーション》發售日播出17小時特別節目；BARKS列出約略時段，原頁刊登日未顯示。',availabilityNote:'這是事前預告與「頃」時段，不是完整播出紀錄。未確認你所在地收訊、實際各段播出、節目是否延誤或玩家收聽；同日單曲發售亦不代表必然知道或購買。',title:'發售日的17小時聲音馬拉松：bayfm預告',text:'日刊スポーツ預告bayfm於2010年8月18日05:00至22:00安排AKB48特別節目，與《ヘビーローテーション》發售同日。BARKS列出約略留言時段，包括清晨、白天、夜間及21時台大島優子與SDN48野呂佳代的預定對談。這些是節目前的安排，不是各段確實播出的證據；你可以較遲才讀到、先核對自己的課業／工班，或完全略過。',sources:['AKB15-S424','AKB15-S425'],mode:'news',exposureChance:0.18},
 {id:RELEASE,kind:'release',date:'2010-12-08',available:'2010-12-08',publiclyKnownFrom:'AKB48官方唱片目錄記錄《チャンスの順番》劇場盤於2010-12-08發售；原頁本次直開僅呈網站外殼，官方搜尋索引顯示發售資料，原頁更新時間未知。',availabilityNote:'發售日是唱片資料，不證明你當天看到公告、唱片行有貨、住處有通路或買到商品。遊戲的個人接觸是虛構抽樣；境外資訊及供應不推定。',title:'猜拳勝者的單曲發售：《チャンスの順番》',text:'AKB48官方目錄記錄第19張單曲《チャンスの順番》於2010年12月8日發售。你可能在自己的消息來源中遇到發售日期，也可能較遲才讀到，或當時尚未關注AKB48；這張卡不推定唱片行庫存、跨境供應、聽過歌曲或購買。',sources:['AKB15-S415'],mode:'news',exposureChance:0.2},
 {id:CHART,kind:'report',date:'2010-12-08/2010-12-14',available:'2010-12-14',publiclyKnownFrom:'ORICON於2010-12-14 04:00刊出同期首週榜單報道；週間榜標示為12月20日付。',availabilityNote:'ORICON報道59.7萬枚為首週銷量、週間單曲榜首；同篇文章稱16人中8人首次入選及2010年五首週間首位的年度紀錄。統計口徑只按該報，不代表出貨、累計、獨立買家或玩家購買。',title:'59.7萬首週與年間五作首位：《チャンスの順番》登上週榜',text:'ORICON於12月14日報道《チャンスの順番》首週售出59.7萬枚，首次登上12月20日付週間單曲榜首；報道亦稱AKB48當年有五作登上週榜首位，與Pink Lady在1978年的數量並列女性歌手紀錄。報道指猜拳選拔16人中有8人首次入選，並以「不放棄夢想的人們的應援歌」描述歌曲。這些是ORICON文章的統計與評語；不代表每位聽眾的感受、每位粉絲都知道，或你買過／聽過。',sources:['AKB15-S416'],mode:'news',exposureChance:0.22}
];
const ids=new Set(additions.map(x=>x.id));
const sourceAdditions=[
 {id:'AKB15-S424',title:'日刊スポーツ：bayfm「ヘビーローテーション」17小時特別節目預告',url:'https://www.nikkansports.com/entertainment/news/p-et-tp0-20100809-663795.html'},
 {id:'AKB15-S425',title:'BARKS：bayfm 17小時節目預定時段與具名コメント名單',url:'https://barks.jp/news/646075/'},
 {id:'AKB15-S415',title:'AKB48官方唱片目錄：《チャンスの順番》劇場盤',url:'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=26&po=4'},
 {id:'AKB15-S416',title:'ORICON：《チャンスの順番》首週銷量及週間榜首報道',url:'https://www.oricon.co.jp/news/82953/full/'}
];
const sourceIds=new Set(PREVIOUS_SOURCES.map(x=>x.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(x=>!sourceIds.has(x.id))];
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(m=>!ids.has(m.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(m=>m.id===id);
