import { AKB_MOMENTS as V88, AKB_MOMENT_SOURCES as V88_SOURCES, akbSourceLink as v88SourceLink } from './akb-moments-v88';
import type { AkbMoment } from './akb-moments-v12';

export const TEAM8_PROJECT_ANNOUNCEMENT = 'akb-2014-team8-project-announcement';
export const TEAM8_FIRST_REVEAL = 'akb-2014-team8-first-reveal';

const team8ProjectMoment: AkbMoment = {
  id: TEAM8_PROJECT_ANNOUNCEMENT,
  kind: 'report',
  available: '2014-01-23',
  date: '2014-01-23',
  publiclyKnownFrom: '2014-01-23',
  title: 'AKB48 × TOYOTA「Team 8 Project」始動：47個都道府縣也可能成為追星入口',
  text: 'AKB48於2014年1月23日公布第五隊Team 8企劃，由TOYOTA支援，以「会いに行くアイドル」為概念，預定透過甄選組成新隊伍並走訪全國。官方招募公告按申請者居住都道府縣分流；報名者須為12至20歲、未屬經紀公司的女性（2014年4月1日基準，小學生不可），合格後需能日常前往東京都內練習。網上報名期限為2月23日23:59，郵寄則須於同日送達。這些是甄選規則，不是成員名單、入選結果或玩家能否申請的判定。',
  sources: ['AKB15-S769'],
  mode: 'news',
  exposureChance: 0.18,
};

const moments: AkbMoment[] = [...V88, team8ProjectMoment];
export const AKB_MOMENT_SOURCES = [
  ...V88_SOURCES,
  { id: 'AKB15-S769', title: 'AKB48官方：「AKB48 × TOYOTA Team 8 Project」始動', url: 'https://www.akb48.co.jp/news/detailpage/14363' },
] as const;

export const AKB_MOMENTS: readonly AkbMoment[] = moments.sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id) ?? v88SourceLink(id);
