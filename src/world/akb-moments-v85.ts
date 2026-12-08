import { AKB_MOMENTS as V84, akbSourceLink as v84SourceLink } from './akb-moments-v84';
import type { AkbMoment } from './akb-moments-v12';

// H838 keeps the three selected, distinct families from H197. The release and
// year-end chart remain their existing nodes, enriched with their own sources.
const h838Moments: AkbMoment[] = [
  {
    id: 'akb-2014-kokoro-staff-version', kind: 'report',
    available: '2014-08-04', date: '2014-08-04', publiclyKnownFrom: '2014-08-04',
    title: '326名工作人員一起跳《心のプラカード》：STAFF Ver.公開',
    text: 'AKB48官方於8月4日公開工作人員版本，公告稱拍攝約12日、由326名工作人員分組參與。這是官方對該影片製作的描述，不是全體員工普查，也不表示你已看過影片。你可以只讀公告、在合適空間私下試跳，或略過。',
    sources: ['AKB15-S1028'], mode: 'news',
  },
  {
    id: 'akb-2014-kokoro-video-award-opening', kind: 'report',
    available: '2014-08-27', date: '2014-08-27', publiclyKnownFrom: '2014-08-27',
    title: '《心のプラカード ビデオアワード》開始收件：同學、公司與地方團體也能參與',
    text: '官方活動索引列出的投稿窗口延續至2015年7月31日，邀請粉絲、自治體、企業與學校製作短版舞蹈影片；RBB於開始日報道活動收件。官方索引頁本體與完整細則未能直接讀取，合適作品「可能」在AKB官方YouTube頻道介紹，不保證投稿資格、入選、播放或成員回覆。本選項只讓你閱讀公告或草擬自己的想法，不會代你上傳。',
    sources: ['AKB15-S1029', 'AKB15-S1030'], mode: 'news', closes: '2015-07-31',
  },
  {
    id: 'akb-2014-kokoro-first-week-million', kind: 'report',
    available: '2014-09-02', date: '2014-08-25/2014-08-31', publiclyKnownFrom: '2014-09-02',
    title: '首週約100.6萬枚：《心のプラカード》週榜與百萬紀錄消息',
    text: '日刊スポーツ於9月2日轉述ORICON週間榜，報道8月25日至31日初動約100.6萬枚、初登場第1，並轉述唱片公司曾討論附握手券。這些是榜單及同期媒體的銷售枚數，不是獨立買家或粉絲人數；每個版本的握手券資格、活動日期、玩家購買及入場均未知。你可以讀榜單、只留一筆紀錄，或不追數字。',
    sources: ['AKB15-S1032'], mode: 'news',
  },
];

export const H838_AKB_MOMENT_SOURCES = [
  { id: 'AKB15-S1025', title: 'AKB48官方discography：心のプラカード Type A通常盤規格', url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=218&po=3' },
  { id: 'AKB15-S1026', title: 'AKB48官方：心のプラカード短版配信預告（2014-07-29；原公告直連404）', url: 'https://www.akb48.co.jp/news/detailpage/17125' },
  { id: 'AKB15-S1027', title: '日本電視台《AKBINGO!》2014年7–8月節目檔案', url: 'https://www.ntv.co.jp/AKBINGO/oa/index_24.html' },
  { id: 'AKB15-S1028', title: 'AKB48官方：心のプラカード STAFF Ver.（2014-08-04）', url: 'https://www.akb48.co.jp/news/detailpage/17206' },
  { id: 'AKB15-S1029', title: 'AKB48官方：心のプラカード ビデオアワード活動索引', url: 'https://www.akb48.co.jp/page/kokopla/' },
  { id: 'AKB15-S1030', title: 'RBB TODAY：心のプラカード ビデオアワード開始收件', url: 'https://www.rbbtoday.com/article/2014/08/27/122775.html' },
  { id: 'AKB15-S1031', title: 'Billboard Japan：澀谷發售日宣傳報道', url: 'https://www.billboard-japan.com/d_news/detail/22124/2' },
  { id: 'AKB15-S1032', title: '日刊スポーツ：心のプラカード首週榜與握手券報道', url: 'https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20140902-1360299.html' },
  { id: 'AKB15-S1033', title: 'ORICON：2014年度音樂年榜與心のプラカード推定累積銷量', url: 'https://bigiphealthcheck.oricon.co.jp/special/47530/2/' },
] as const;

const h838UpdatedBase = V84.map(moment => {
  if (moment.id === 'akb-2014-37th-release') {
    return {
      ...moment,
      text: `${moment.text} Type A通常盤規格見官方目錄；短版配信預告以官方索引所見計劃保留，索引細頁直連404，不推定所有平台或地域都可收聽。`,
      sources: [...moment.sources, 'AKB15-S1025', 'AKB15-S1026'],
    };
  }
  if (moment.id === 'akb-2014-oricon-annual-single-top-five') {
    return {
      ...moment,
      text: `${moment.text} ORICON年度頁另列《心のプラカード》推定累積1,058,059枚；這是年榜估算，與9月2日報道的首週約100.6萬枚分開，不等於獨立購買者或出貨量。`,
      sources: [...moment.sources, 'AKB15-S1033'],
    };
  }
  return moment;
});

export const AKB_MOMENTS: AkbMoment[] = [...h838UpdatedBase, ...h838Moments]
  .sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));

export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => H838_AKB_MOMENT_SOURCES.find(source => source.id === id) ?? v84SourceLink(id);

