import { AKB_MOMENTS as previous, AKB_MOMENT_SOURCES as previousSources } from './akb-moments-v101';
export * from './akb-moments-v101';

type AkbMomentV101 = typeof previous[number];

const teamAFourthStageOpening: AkbMomentV101 = {
  id: 'akb-2007-team-a-fourth-stage-first-performance',
  kind: 'report',
  mode: 'news',
  date: '2007-02-25',
  available: '2007-02-25',
  publiclyKnownFrom: '2007-02-25',
  availabilityNote: '同日觀演記錄標示2007年2月25日23:55刊出；遊戲只以日期排序，接觸渠道與玩家反應屬虛構，不表示玩家曾到場。',
  title: 'Team A新公演「ただいま 恋愛中」迎來初日',
  text: '一篇同日觀演記錄寫下：新生Team A以16人規模演出4th stage「ただいま 恋愛中」，當晚全員出演，首曲亦是同名曲。這是一名觀演者的記錄，不代表所有觀眾的感受；你是否曾讀到、身在東京或已關注AKB48，都不作推定。你可以花兩小時閱讀、免費留下新公演的線索，或略過。',
  sources: ['AKB15-S2393'],
};

export const AKB_MOMENTS = [...previous, teamAFourthStageOpening].sort(
  (a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id),
);
export const AKB_MOMENT_SOURCES = [...previousSources,
  {
    id: 'AKB15-S2392',
    title: 'AKB48官方ディスコグラフィー：Team A 4th stage「ただいま 恋愛中」',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53',
  },
  {
    id: 'AKB15-S2393',
    title: 'AKB48＠メモリスト：Team A 4th stage「ただいま恋愛中」公演初日（2007-02-25）',
    url: 'https://akb48.blog.fc2.com/blog-entry-447.html',
  },
];
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id);
