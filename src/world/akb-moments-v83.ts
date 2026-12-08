import { AKB_MOMENTS as V82, akbSourceLink as v82SourceLink } from './akb-moments-v82';
import type { AkbMoment } from './akb-moments-v12';

// H194: preserve the ordinary DVD path and venue-limited route as different
// player decisions; the footage documents the completed March 29 solo show.
const h194Moments: AkbMoment[] = [
  {
    id: 'akb-2014-national-stadium-dvd-preorder-window', kind: 'report',
    available: '2014-04-30', date: '2014-04-30', publiclyKnownFrom: '2014-04-30',
    title: '國立首日公演DVD接受預約：可以回看，也可以只先記下',
    text: 'AKB48官方公布3月29日單獨公演DVD普通版預約期為4月30日至6月12日，計劃6月13日起一般販售；兩張DVD、20頁小冊子及隨機封入生寫真，未稅標價5,093円。這是商品與預定銷售路徑，不證明玩家下單、收到商品或已觀看；內容不包括3月30日被取消的另一場公演。海外寄送、現貨及現時串流仍未知。',
    sources: ['AKB15-S1009'], mode: 'news',
  },
  {
    id: 'akb-2014-national-stadium-dvd-package-reveal', kind: 'report',
    available: '2014-05-23', date: '2014-05-23', publiclyKnownFrom: '2014-05-23',
    title: '兩款封面與購入特典公開：影像相同，包裝各有安排',
    text: '官方公開普通版與會場限定原創封面版：兩款影像、內容與售價相同，只差封面；普通版特典為大島優子明信片，會場版可選兩款海報之一，DVD另隨機封入生寫真。隨機照片不保證推し，特典亦不代表玩家曾購買或成員認得玩家。',
    sources: ['AKB15-S1010'], mode: 'news',
  },
  {
    id: 'akb-2014-national-stadium-dvd-venue-sales-notice', kind: 'report',
    available: '2014-06-04', date: '2014-06-05', publiclyKnownFrom: '2014-06-04',
    title: '會場限定版明日起先售：存量與回家時間也要考慮',
    text: '官方通知會場限定封面版於6月5日至10日在選抜総選挙ミュージアム販售，並於6月7、8日在味之素スタジアム相關演唱會現場先行販售，數量有限。球場終演後可能停止銷售或延至22時後，影響回家交通；未滿18歲者22時後購買須監護人陪同。公告未說明是否需持演唱會門票，不能替玩家推定入場資格、買到或平安趕車。普通版要等一般販售。',
    sources: ['AKB15-S1010', 'AKB15-S1011'], mode: 'news',
  },
  {
    id: 'akb-2014-national-stadium-dvd-general-release', kind: 'report',
    available: '2014-06-13', date: '2014-06-13', publiclyKnownFrom: '2014-04-30',
    title: '普通版DVD按官方計劃開始一般販售：購入仍是玩家選擇',
    text: '官方先前公告普通版於6月13日起經指定商品目錄、AKB48商店與列名咖啡店一般販售。你可以把未稅標價和自己的生活預算比較、選擇本作的抽象購買模型、只留線索，或略過。日本渠道公告不能證明海外配送、當地現貨、後來的出租或現時合法數碼觀看；購買亦不等於已播放或看完。',
    sources: ['AKB15-S1009', 'AKB15-S1010'], mode: 'news',
  },
];

export const H836_AKB_MOMENT_SOURCES = [
  { id: 'AKB15-S1009', title: 'AKB48官方：國立競技場單獨春コンDVD先行預約開始（2014-04-30）', url: 'https://www.akb48.co.jp/news/detailpage/15879' },
  { id: 'AKB15-S1010', title: 'AKB48官方：國立單獨春コンDVD封面與購入特典公開（2014-05-23）', url: 'https://www.akb48.co.jp/news/detailpage/16246' },
  { id: 'AKB15-S1011', title: 'AKB48官方：國立限定DVD於總選舉博物館及味之素球場販售細節（2014-06-04）', url: 'https://www.akb48.co.jp/news/detailpage/16393' },
] as const;

export const AKB_MOMENTS: AkbMoment[] = [...V82, ...h194Moments]
  .sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));

export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => H836_AKB_MOMENT_SOURCES.find(source => source.id === id) ?? v82SourceLink(id);
