import { AKB_MOMENTS as previous, AKB_MOMENT_SOURCES as previousSources } from './akb-moments-v105';
export * from './akb-moments-v105';

type AkbMomentV105 = typeof previous[number];

export const KFC_32ND_ELECTION_TOP_THREE = ['指原莉乃', '大島優子', '渡辺麻友'] as const;

const moments: AkbMomentV105[] = previous.map(moment => {
  if (moment.id !== 'akb-2013-election-final') return moment;
  return {
    ...moment,
    text: '第5回選抜総選挙於2013年6月8日公布最終結果：指原莉乃第1、大島優子第2、渡辺麻友第3。AKB48官方結果頁列出64個名次；官方規則將結果分為四組、每組16名，前16名進入32nd單曲選拔。速報與最終結果是不同時間點；此卡不把票數換算成投票人數，也不假設你曾購買、投票、到場或觀看。',
    sources: [...moment.sources, 'AKB15-S2404'],
  };
});

export const AKB_MOMENTS = moments.sort(
  (a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id),
);
export const AKB_MOMENT_SOURCES = [...previousSources,
  {
    id: 'AKB15-S2404',
    title: 'AKB48官方：第5回選抜総選挙最終結果（2013年6月8日）',
    url: 'https://www.akb48.co.jp/news/detailpage/11255',
  },
];

export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id);
