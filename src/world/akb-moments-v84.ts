import { AKB_MOMENTS as V83, akbSourceLink as v83SourceLink } from './akb-moments-v83';
import type { AkbMoment } from './akb-moments-v12';

// H195/H196: keep election access, broadcast, results and team-pennant scoring
// distinct. Published results do not prove that an individual player voted.
const h195Moments: AkbMoment[] = [
  {
    id: 'akb-2014-37th-election-candidacy', kind: 'election',
    available: '2014-03-22', date: '2014-03-22', publiclyKnownFrom: '2014-03-22',
    title: '第6回選抜総選挙公布立候補辦法：成員自行申請',
    text: 'AKB48官方公布第6回選抜総選挙的成員立候補資格與受理安排，報名時段為3月31日至4月6日。五個名次區間各16席，共80個名次；這是成員側的選舉程序，玩家不能替成員報名或更改資格。你可以先記日期、了解制度，或略過。',
    sources: ['AKB15-S1012'], mode: 'news',
  },
  {
    id: 'akb-2014-37th-election-candidate-count', kind: 'election',
    available: '2014-05-08', date: '2014-05-08', publiclyKnownFrom: '2014-05-08',
    title: '立候補名單公布：296人競逐80個名次',
    text: '官方截至5月8日公布296名立候補者，來自AKB48、SKE48、NMB48、HKT48、JKT48與SNH48。這是有日期的候選名單快照，不等於完整在籍名冊；你可以從這個數字開始留意，也可以不追完整名單。',
    sources: ['AKB15-S1013'], mode: 'news',
  },
  {
    id: 'akb-2014-37th-election-vote-window', kind: 'election',
    available: '2014-05-20', date: '2014-05-20', publiclyKnownFrom: '2014-05-20',
    title: '第37張單曲選拔総選挙開始投票：12類入口各有條件',
    text: '官方投票方法列出12類會員、手機／App、直播服務及《ラブラドール・レトリバー》不同版本序號等入口；投票期為5月20日10時至6月6日15時JST。各路徑的資格與成本不同。官方未列跨入口總票數上限；手機路徑的門號限制不能泛化為整場投票的「一人一票」，海外認證、付款及玩家是否具資格也未知。',
    sources: ['AKB15-S1014'], mode: 'news',
  },
  {
    id: 'akb-2014-37th-election-broadcast-schedule', kind: 'report',
    available: '2014-05-22', date: '2014-05-22', publiclyKnownFrom: '2014-05-22',
    title: '開票日播送時段公布：先對自己的地域與班表',
    text: '選舉站索引列出6月7日不同播送時段，部分地域晚些開始；フジテレビ另有地上波生中繼節目頁。索引細頁目前直連404，時段依可見官方索引保留；節目頁不證明每地都有訊號。你可以比較班表、課業、家庭服務與所在地訊號，也可只等新聞或下班後看結果，不推定已收看。',
    sources: ['AKB15-S1015', 'AKB15-S1016'], mode: 'news',
  },
  {
    id: 'akb-2014-hakata-cafe-election-viewing-notice', kind: 'report',
    available: '2014-06-05', date: '2014-06-07', publiclyKnownFrom: '2014-06-05',
    title: '福岡CAFE&SHOP HAKATA公布店內觀戰方案',
    text: '官方預告福岡店內用螢幕播送開票，17時發整理券並可能抽選；套餐3,500円含稅，約18時以半立食方式重開，不保證座位，約21時關店。這是活動計劃，不是實際完成或玩家入場紀錄。公告沒有證明你有整理券、能負擔費用、住在福岡或已看過直播；其他地域可走家庭、電視新聞、文字消息或不跟進的路徑。',
    sources: ['AKB15-S1017'], mode: 'news',
  },
  {
    id: 'akb-2014-37th-election-results-night', kind: 'election',
    available: '2014-06-07', date: '2014-06-07', publiclyKnownFrom: '2014-06-07',
    title: '第6回選抜総選挙開票：新冠軍、雨中延遲與不同的觀看記憶',
    text: 'AKB48官方結果列渡辺麻友第1位159,854票、指原莉乃第2位141,954票、柏木由紀第3位104,364票。ORICON報道渡辺在第六次參選後首次奪冠，並記錄雨勢令原定首段團體Live延遲45分鐘；Billboard Japan以摘要記錄渡辺的公開得獎發言；日刊スポーツ報總投票數2,689,427，這是票數而非獨立粉絲人數。你可能在工作中錯過直播、只看到文字排名、按所在地收到節目，或多年後才回顧；不推定任何玩家投票、到場或有共同情緒。',
    sources: ['AKB15-S1016', 'AKB15-S1018', 'AKB15-S1021', 'AKB15-S1022', 'AKB15-S1023', 'AKB15-S1024'], mode: 'news',
  },
  {
    id: 'akb-2014-pennant-race-election-points', kind: 'report',
    available: '2014-06-10', date: '2014-06-10', publiclyKnownFrom: '2014-06-10',
    title: '總選得票被換算成隊伍賽勝點：個人榜外多一條支線',
    text: '官方ペナントレース規則把總選得票、劇場盤握手券銷售與劇場申請倍率列為三項指標。6月10日公告只公布總選這一項分數，例如Team B 41、Team A 36、Team K 33、Team 4 13勝點；不是10月底賽季最終排名。你可以將個人榜與隊伍旁支放在同一張筆記，也可只關心個人結果或完全略過。',
    sources: ['AKB15-S1019', 'AKB15-S1020'], mode: 'news',
  },
];

export const H837_AKB_MOMENT_SOURCES = [
  { id: 'AKB15-S1012', title: 'AKB48官方：第6回選抜総選挙開催與立候補資格公告', url: 'https://www.akb48.co.jp/news/detail.php?id=15016' },
  { id: 'AKB15-S1013', title: 'AKB48官方：296名立候補者與80席分組（2014-05-08）', url: 'https://www.akb48.co.jp/news/detailpage/15986' },
  { id: 'AKB15-S1014', title: 'AKB48官方：37th單曲選拔總選舉投票方法', url: 'https://www.akb48.co.jp/sousenkyo/37thsingle/vote.php' },
  { id: 'AKB15-S1015', title: 'AKB48官方選舉站索引：6月7日地上波與CS生中繼時段（細頁直連404）', url: 'https://cdn.akb48.co.jp/sousenkyo/37thsingle/Pid%3D16216_news_detail.html' },
  { id: 'AKB15-S1016', title: 'フジテレビ官方節目頁：第6回選拔總選舉地上波生中繼', url: 'https://www.fujitv.co.jp/b_hp/140607akbsousenkyo_pr/' },
  { id: 'AKB15-S1017', title: 'AKB48官方：AKB48 CAFE&SHOP HAKATA第6回總選舉觀戰公告', url: 'https://www.akb48.co.jp/news/detailpage/16408' },
  { id: 'AKB15-S1018', title: 'ORICON 2014-06-07雨中總選舉直播、加強檢查與開演延遲', url: 'https://www.oricon.co.jp/news/2038338/full/' },
  { id: 'AKB15-S1019', title: 'AKB48官方：2014ペナントレース規則與總選舉計點方式', url: 'https://www.akb48.co.jp/news/detail.php?id=15740' },
  { id: 'AKB15-S1020', title: 'AKB48官方：2014ペナントレース第6回總選舉團隊勝點', url: 'https://www.akb48.co.jp/news/detail.php?id=16481' },
  { id: 'AKB15-S1021', title: 'AKB48官方：第6回37th單曲選抜総選挙開票結果（1–80位）', url: 'https://www.akb48.co.jp/news/detail.php?id=16439' },
  { id: 'AKB15-S1022', title: 'ORICON 2014-06-07渡辺麻友第六次參選首次奪冠', url: 'https://www.oricon.co.jp/news/2038346/full/' },
  { id: 'AKB15-S1023', title: 'Billboard Japan 2014-06-07渡辺麻友得獎發言摘要', url: 'https://www.billboard-japan.com/d_news/detail/20432/2' },
  { id: 'AKB15-S1024', title: '日刊スポーツ2014-06-07總投票數報道', url: 'https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20140607-1313436.html' },
] as const;

export const AKB_MOMENTS: AkbMoment[] = [...V83, ...h195Moments]
  .sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));

export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => H837_AKB_MOMENT_SOURCES.find(source => source.id === id) ?? v83SourceLink(id);
