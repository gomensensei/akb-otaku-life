import { AKB_MOMENTS as V81, akbSourceLink as v81SourceLink } from './akb-moments-v81';
import type { AkbMoment } from './akb-moments-v12';

// H193: keep each public date separate. The 2014-03-29 solo concert completed;
// the 2014-03-30 group concert and Oshima Yuko graduation ceremony were canceled.
const h193Moments: AkbMoment[] = [
  {
    id: 'akb-2014-national-stadium-ticket-window', kind: 'concert',
    available: '2014-03-18', date: '2014-03-18', publiclyKnownFrom: '2014-03-18',
    title: '國立春コン售票公告：兩日演出進入抽選申請期',
    text: 'AKB48官方索引列出3月29日單獨公演、3月30日團體公演，指定席8,800円；一般申請不是先到先得，申請數多時抽選。這則公告沒有公布申請母數或中選率。你可以先比較交通、週末工作／課業、家庭安排和預算上限，也可以不申請或略過；記下公告不代表已買票、獲批假期或會到場。',
    sources: ['AKB15-S1005'], mode: 'news',
  },
  {
    id: 'akb-2014-national-stadium-weather-notice', kind: 'concert',
    available: '2014-03-24', date: '2014-03-24', publiclyKnownFrom: '2014-03-24',
    title: '完售、沒有戲院中繼：國立春コン的場地與天候公告',
    text: '官方表示指定席完售、沒有安排戲院中繼；死角席申請當時開放至3月25日15時。公告提醒夜間預報約10°C、降雨機率40%，雨天不得用傘但會免費派雨衣；若天候危險或有災害才可能取消。這是3月24日的預報和條件，不是3月29日實際天氣，也不代表玩家持票或成功申請。遠方粉絲可以改看同期新聞或等合法後續影像，不假設所在地有直播。',
    sources: ['AKB15-S1006'], mode: 'news',
  },
  {
    id: 'akb-2014-national-stadium-first-day-performance', kind: 'concert',
    available: '2014-03-29', date: '2014-03-29', publiclyKnownFrom: '2014-03-29',
    title: '國立首日單獨公演完成：石中登場與55曲舞台',
    text: 'ORICON於當晚報道，AKB48首日單獨公演演出約4小時、55首歌曲，並以約7萬名觀眾描述現場規模；這不是票務掃描或不同觀眾人數。日刊スポーツ記錄大島優子從石形裝置登場、粉紅旗與92名成員同台；報道沒有提供92人完整姓名表。首日公演確實完成，與明日原定的團體公演及大島優子卒業セレモニー是兩天不同安排。你可以從新聞、朋友談話或日後回顧第一次認識這晚，不替你補成親身到場。',
    sources: ['AKB15-S1007', 'AKB15-S1008'], mode: 'news',
    memberIds: ['akb-person:1cf17106cc30', 'akb-person:b74d55ad9b06'],
  },
  {
    id: 'akb-2014-national-stadium-second-day-cancel-notice', kind: 'report',
    available: '2014-03-30', date: '2014-03-30', publiclyKnownFrom: '2014-03-30',
    title: '第二日國立公演取消：首日完成，今日場次因荒天中止',
    text: 'Cinema Today於3月30日報道，原定當日舉行的AKB48單獨＆團體春コン及大島優子卒業セレモニー因荒天取消，13時作出中止判斷；報道提及雨勢、強風及雷擊風險。這不會改寫昨天已完成的AKB48單獨公演。當時替代安排尚未決定；玩家可以查官方後續、保存這個日期、略過，或從遠方媒體報道開始認識事件，不推定持票、退票金額或親自在場。',
    sources: ['AKB15-S73'], mode: 'news',
  },
];

export const H835_AKB_MOMENT_SOURCES = [
  { id: 'AKB15-S1005', title: 'AKB48官方索引：國立競技場春コン一般售票公告（索引可讀、舊直連未能重開）', url: 'https://www.akb48.co.jp/news/detailpage/14977' },
  { id: 'AKB15-S1006', title: 'AKB48官方：國立完售、沒有戲院中繼與天候指引（2014-03-24）', url: 'https://www.akb48.co.jp/news/detailpage/15030' },
  { id: 'AKB15-S1007', title: 'ORICON同期報道：國立首日單獨公演、55曲與報道中的觀眾規模（2014-03-29）', url: 'https://www.oricon.co.jp/news/2035764/' },
  { id: 'AKB15-S1008', title: '日刊スポーツ同期報道：大島優子的石中登場、粉紅旗與92名成員（2014-03-29）', url: 'https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20140329-1277354.html' },
] as const;

export const AKB_MOMENTS: AkbMoment[] = [...V81, ...h193Moments]
  .sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));

export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => H835_AKB_MOMENT_SOURCES.find(source => source.id === id) ?? v81SourceLink(id);
