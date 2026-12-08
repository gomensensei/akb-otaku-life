import { AKB_MOMENTS as previous, AKB_MOMENT_SOURCES as previousSources } from './akb-moments-v107';
export * from './akb-moments-v107';

export const SIMULATION_END = '2026-12-31';
export const DECEMBER_2026_ANNOUNCEMENT = 'akb-2026-december-theater-notice';
export const DECEMBER_2026_RECOLLECTION = 'akb-2026-december-notebook';
export const DECEMBER_2026_SOURCE = 'H925-S008';

const added: (typeof previous)[number][] = [
  {
    id: DECEMBER_2026_ANNOUNCEMENT,
    kind: 'anniversary', mode: 'news', available: '2026-11-20', date: '2026-12-18',
    title: '16期生十周年的兩個開演時間',
    text: 'AKB48劇場的12月公告把16期生デビュー10周年公演排在12月18日，分別於12:30與18:30開演。名單列有黒須遥香、長友彩海、武藤小麟、山内瑞葵和山根涼羽，當日安排仍可變更。',
    availabilityNote: '2026年11月20日發表的官方預定表。年末模擬採用公告日程。',
    sources: [DECEMBER_2026_SOURCE],
  },
  {
    id: DECEMBER_2026_RECOLLECTION,
    kind: 'report', mode: 'news', available: '2026-12-19', date: '2026-12-18',
    title: '翻到手帳裡的十二月十八日',
    text: '遊戲日曆已經越過16期生十周年公演的預定日期。翻開這頁，你還記得當時留心的是甚麼嗎？',
    playerOnly: true, sources: [DECEMBER_2026_SOURCE],
  },
];

export const AKB_MOMENTS = [...previous, ...added].sort((a, b) =>
  a.available.localeCompare(b.available) || a.id.localeCompare(b.id));
export const AKB_MOMENT_SOURCES = [...previousSources, {
  id: DECEMBER_2026_SOURCE,
  title: 'AKB48官方 · 2026年11月20日公布的劇場公演時間表',
  url: 'https://org.akb48.co.jp/news/detailpage/497975022',
}];
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id);
