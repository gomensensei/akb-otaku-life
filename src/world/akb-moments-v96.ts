import {AKB_MOMENTS as V95,AKB_MOMENT_SOURCES as V95_SOURCES} from './akb-moments-v95';
export * from './akb-moments-v95';

type AkbMomentV95=typeof V95[number];
export const REQUEST_HOUR_VOTE_WINDOW='akb-2019-request-hour-vote-window-and-song-scope-2018-11-27';
export const REQUEST_HOUR_CINEMA='akb-2019-request-hour-national-cinema-live-viewing-2019-01-18';
export const REQUEST_HOUR_RESULTS='akb-2019-request-hour-team8-first-place';
export const REQUEST_HOUR_MOMENTS=[REQUEST_HOUR_VOTE_WINDOW,REQUEST_HOUR_CINEMA,REQUEST_HOUR_RESULTS] as const;

const vote:AkbMomentV95={
  id:REQUEST_HOUR_VOTE_WINDOW,kind:'report',available:'2018-11-11',date:'2018-11-27',publiclyKnownFrom:'2018-11-11',
  title:'一票選歌曲、不選成員：2019 Request Hour投票窗口',
  text:'AKB48官方於11月11日公布2019 Request Hour，投票期間為11月27日至12月11日。投的是歌曲，不保證由歌曲原始成員上台。官方列出十種會員／商品投票入口，但個人資格及跨入口總票數規則不能由這段劇情替玩家推定。',
  sources:['AKB15-S1823'],mode:'news',exposureChance:0.24,
};
const cinema:AkbMomentV95={
  id:REQUEST_HOUR_CINEMA,kind:'report',available:'2019-01-11',date:'2019-01-18',publiclyKnownFrom:'2019-01-11',
  title:'四場倒數也進戲院：Request Hour Live Viewing公告',
  text:'官方公告列出四個影院直播時段：1月18日19:00；1月19日11:00、15:00、19:00。先行票3,200円、影院當日票3,400円；各地實際場次、買到票、交通和玩家所在地支援仍各自未知。大阪另有未滿16歲且無監護人陪同的晚場入場限制。',
  sources:['AKB15-S1824'],mode:'news',exposureChance:0.18,
};
const results:AkbMomentV95={
  id:REQUEST_HOUR_RESULTS,kind:'report',available:'2019-01-19',date:'2019-01-19',publiclyKnownFrom:'2019-01-19',
  title:'四段倒數到冠軍：Team 8「47の素敵な街へ」首次奪得第1位',
  text:'官方Top100結果列出「47の素敵な街へ」第1、「ロマンティック病」第2、「センチメンタルトレイン」第3。ORICON同日回顧指出Team 8歌曲前兩年連續第2、今年終於第1；這是歌曲排名與媒體報道，不是每位粉絲的共同觀感或玩家曾投票證明。',
  sources:['AKB15-S1826','AKB15-S1828'],mode:'news',exposureChance:0.25,
};
const added:AkbMomentV95[]=[vote,cinema,results];
const H853_SOURCES=[
  {id:'AKB15-S1823',title:'AKB48官方：Request Hour 2019投票期間與資格',url:'https://www.akb48.co.jp/news/detailpage/31703952'},
  {id:'AKB15-S1824',title:'AKB48官方：Request Hour Live Viewing四場票務規則',url:'https://www.akb48.co.jp/news/detailpage/32822310'},
  {id:'AKB15-S1826',title:'ORICON同期報道：Request Hour 25至1位及Team 8初冠',url:'https://www.oricon.co.jp/news/2127839/full/'},
  {id:'AKB15-S1828',title:'AKB48官方：Request Hour 2019 Top 100結果',url:'https://www.akb48.co.jp/lp/request_hour/2019/ranking.html'},
] as const;
export const AKB_MOMENT_SOURCES=[...V95_SOURCES,...H853_SOURCES.filter(source=>!V95_SOURCES.some(existing=>existing.id===source.id))] as const;
export const AKB_MOMENTS:readonly AkbMomentV95[]=[...V95,...added].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
