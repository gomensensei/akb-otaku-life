import { AKB_MOMENTS as previous, AKB_MOMENT_SOURCES as previousSources } from './akb-moments-v103';
export * from './akb-moments-v103';

type AkbMomentV103 = typeof previous[number];

export const HIMAWARI_2007_YEAR_END_FINAL_SHOW = 'akb-2007-himawari-2nd-year-end-final-show';

const himawari2007YearEndFinalShow: AkbMomentV103 = {
  id: HIMAWARI_2007_YEAR_END_FINAL_SHOW,
  kind: 'report',
  mode: 'news',
  available: '2007-12-26',
  publiclyKnownFrom: '2007-12-26',
  date: '2007-12-26',
  exposureChance: 0.12,
  availabilityNote: '12%只係遊戲內新聞遭遇權重。同期報告於2007-12-26 23:58 JST刊出；此時間是文章標示，遊戲只按日期排序。',
  title: '2007年最後一場劇場公演：一份年末觀演記錄',
  text: 'AKB48＠メモリスト當晚刊出的現場報告，將這場ひまわり組2nd「夢を死なせるわけにいかない」稱為2007年劇場最後公演。報告列出17名出演者（14名成員、3名研究生），並記載研究生宮崎美穂在高橋みなみ的位置出演M10至M12三曲。這是單一觀演者的當場記錄，不是官方完整名冊；作者的主觀觀後感不作成員設定。',
  sources: ['AKB15-S2399'],
};

export const AKB_MOMENTS = [...previous, himawari2007YearEndFinalShow].sort(
  (a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id),
);

export const AKB_MOMENT_SOURCES = [...previousSources,
  {
    id: 'AKB15-S2399',
    title: 'AKB48＠メモリスト「AKB48劇場、2007年最終公演（12/26 ひまわり組 2nd 13回目）」',
    url: 'https://akb48.blog.fc2.com/blog-entry-945.html',
  },
];

export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id);
