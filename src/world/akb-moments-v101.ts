import { AKB_MOMENTS as previous, AKB_MOMENT_SOURCES as previousSources } from './akb-moments-v100';
export * from './akb-moments-v100';

type AkbMomentV100 = typeof previous[number];

const teamKAnniversaryArchive: AkbMomentV100 = {
  id: 'akb-2016-team-k-second-generation-10th-anniversary-archive',
  kind: 'report',
  mode: 'news',
  date: '2016-04-01',
  available: '2016-11-30',
  publiclyKnownFrom: '2016-11-30',
  title: '公演落幕八個月後，你在官方影像目錄再次遇見 Team K 二期生',
  text: '2016年4月1日，Team K 二期生十周年特別公演在AKB48劇場舉行。官方事前公告列出11名預定出演者，並註明名單可能變動；ORICON同日報道確認11名二期生為主陣容，另有奥真奈美、倉持明日香、近野莉菜部分出演，並列出21首曲目。AKB48官方商品目錄記錄2016年11月30日發售的劇場十周年Blu-ray，將這場公演列為Disc 3特典映像。當日官方亦曾公告LIVE!! ON DEMAND直播及限期回看。現在遇見的是後來可查的官方商品資料，不表示你買過、看過、當年接觸過消息或到過劇場。你可以花兩小時讀報道、只留下這段團體歷史，或略過；課業、輪班、工作、照顧安排與所在地的媒體接觸都可能令你選擇不同。',
  sources: ['AKB15-S2388', 'AKB15-S2389', 'AKB15-S2390', 'AKB15-S2391'],
};

export const AKB_MOMENTS = [...previous, teamKAnniversaryArchive].sort(
  (a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id),
);
export const AKB_MOMENT_SOURCES = [...previousSources,
  {
    id: 'AKB15-S2388',
    title: 'AKB48官方：チームK 2期生10周年記念特別公演 事前告知（出演予定11名・変更可能性あり）',
    url: 'https://www.akb48.co.jp/news/detailpage/3904671',
  },
  {
    id: 'AKB15-S2389',
    title: 'ORICON：チームK 2期生10周年記念特別公演 同日実施報道',
    url: 'https://www.oricon.co.jp/news/2069475/full/',
  },
  {
    id: 'AKB15-S2390',
    title: 'AKB48官方：2016年4月1日公演 LIVE!! ON DEMAND配信公告',
    url: 'https://www.akb48.co.jp/news/detailpage/4014201',
  },
  {
    id: 'AKB15-S2391',
    title: 'AKB48官方ディスコグラフィー：AKB48劇場10周年 記念祭&記念公演 Blu-ray',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=320&po=2',
  },
];
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id);
