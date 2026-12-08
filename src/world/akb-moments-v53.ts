import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v52';
const RELEASE='akb-2010-chance-no-junban-release-day';
const CHART='akb-2010-chance-no-junban-oricon-weekly-chart';
const additions:AkbMoment[]=[
 {id:RELEASE,kind:'release',date:'2010-12-08',available:'2010-12-08',publiclyKnownFrom:'AKB48官方唱片目錄記錄《チャンスの順番》劇場盤於2010-12-08發售；原頁本次直開僅呈網站外殼，官方搜尋索引顯示發售資料，原頁更新時間未知。',availabilityNote:'發售日是唱片資料，不證明你當天看到公告、唱片行有貨、住處有通路或買到商品。遊戲的個人接觸是虛構抽樣；境外資訊及供應不推定。',title:'猜拳勝者的單曲發售：《チャンスの順番》',text:'AKB48官方目錄記錄第19張單曲《チャンスの順番》於2010年12月8日發售。你可能在自己的消息來源中遇到發售日期，也可能較遲才讀到，或當時尚未關注AKB48；這張卡不推定唱片行庫存、跨境供應、聽過歌曲或購買。',sources:['AKB15-S415'],mode:'news',exposureChance:0.2},
 {id:CHART,kind:'report',date:'2010-12-08/2010-12-14',available:'2010-12-14',publiclyKnownFrom:'ORICON於2010-12-14 04:00刊出同期首週榜單報道；週間榜標示為12月20日付。',availabilityNote:'ORICON報道59.7萬枚為首週銷量、週間單曲榜首；同篇文章稱16人中8人首次入選及2010年五首週間首位的年度紀錄。統計口徑只按該報，不代表出貨、累計、獨立買家或玩家購買。',title:'59.7萬首週與年間五作首位：《チャンスの順番》登上週榜',text:'ORICON於12月14日報道《チャンスの順番》首週售出59.7萬枚，首次登上12月20日付週間單曲榜首；報道亦稱AKB48當年有五作登上週榜首位，與Pink Lady在1978年的數量並列女性歌手紀錄。報道指猜拳選拔16人中有8人首次入選，並以「不放棄夢想的人們的應援歌」描述歌曲。這些是ORICON文章的統計與評語；不代表每位聽眾的感受、每位粉絲都知道，或你買過／聽過。',sources:['AKB15-S416'],mode:'news',exposureChance:0.22}
];
const ids=new Set(additions.map(x=>x.id));
const sourceAdditions=[
 {id:'AKB15-S415',title:'AKB48官方唱片目錄：《チャンスの順番》劇場盤',url:'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=26&po=4'},
 {id:'AKB15-S416',title:'ORICON：《チャンスの順番》首週銷量及週間榜首報道',url:'https://www.oricon.co.jp/news/82953/full/'}
];
const sourceIds=new Set(PREVIOUS_SOURCES.map(x=>x.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(x=>!sourceIds.has(x.id))];
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(m=>!ids.has(m.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(m=>m.id===id);
