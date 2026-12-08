import { AKB_MOMENTS as previous, AKB_MOMENT_SOURCES as previousSources } from './akb-moments-v99';
export * from './akb-moments-v99';

type AkbMomentV99 = typeof previous[number];

const archiveCatalog: AkbMomentV99 = {
  id: 'akb-2013-team-a-a3-recording-cast-archive',
  kind: 'report',
  mode: 'news',
  date: '2013-01-01',
  available: '2013-01-01',
  publiclyKnownFrom: '2013-01-01',
  title: '多年後，你在官方目錄重新遇見《誰かのために》',
  text: 'AKB48官方作品目錄列出Team A 3rd stage《誰かのために》的作品發售日期為2013年1月1日，並回列公演期2006年8月20日至2007年1月25日及20名「収録メンバー」。這是多年後可查閱的錄音作品資料，不是初日或逐場出演名單。你可以花時間讀、免費留下線索，或把這則目錄消息略過；不需要假裝自己在2006年已入坑、到過劇場或買過作品。',
  sources: ['AKB15-S534'],
  // Game encounter weight only; this is not a historical audience or fan-exposure statistic.
  exposureChance: 0.12,
};

export const AKB_MOMENTS = [...previous, archiveCatalog].sort(
  (a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id),
);
export const AKB_MOMENT_SOURCES = [...previousSources, {
  id: 'AKB15-S534',
  title: 'AKB48官方ディスコグラフィー：Team A 3rd stage「誰かのために」',
  url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=2',
}];
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id);
