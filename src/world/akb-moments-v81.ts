import { AKB_MOMENTS as V80 } from './akb-moments-v80';
import { akbSourceLink as previousAkbSourceLink } from './akb-moments-v29';
import type { AkbMoment } from './akb-moments-v12';

// A second dated beat of the same 35th-single work family as the 2014-02-26
// release card. It is a separate player-facing news date, not another history
// topic or a claim that every player saw the performance live.
const maeshikaFirstPerformance: AkbMoment = {
  id: 'akb-2014-35th-first-performance',
  kind: 'report',
  available: '2014-01-24',
  date: '2014-01-24',
  publiclyKnownFrom: '2014-01-24',
  title: '35th單曲首次披露：大島優子最後一次選拔演唱',
  text: '2014年1月24日，Request Hour 2014第2日公布第35張單曲「前しか向かねえ」及16名選拔成員，並由選拔成員首次演唱。日刊スポーツ引述大島優子說，這是她最後一次以單曲選拔成員身分演唱；報道亦記錄由製作人指定她擔任本作單獨Center，以及小嶋真子首次入選。你可以留意這次世代交會、只記歌名，或先略過；新聞不等於你曾在場、購買或投票。',
  sources: ['AKB15-S2377'],
  mode: 'news',
  memberIds: ['akb-person:1cf17106cc30', 'akb-person:bb28a665f56a'],
};

const maeshikaNextMorningReport: AkbMoment = {
  id: 'akb-2014-35th-next-morning-stage-report',
  kind: 'report',
  available: '2014-01-25',
  date: '2014-01-24',
  publiclyKnownFrom: '2014-01-25',
  title: '翌晨的首演報道：換咪後把演出接下去',
  text: 'ORICON翌晨補記「前しか向かねえ」首次演唱中的一段舞台意外：咪架上的麥克風飛脫後，大島優子借用渡辺麻友的麥克風完成演出，並留意觀眾席情況。這是同一首演的翌日報道，不另計一個作品事件；卡片只保留現場應變，不推定有人受傷、也不虛構成員認識玩家。你可以把這段媒體記錄接到昨天的消息、單獨讀完或略過。',
  sources: ['AKB15-S2378'],
  mode: 'news',
};

export const H832_AKB_MOMENT_SOURCES = [
  { id: 'AKB15-S2377', title: '日刊スポーツ同期報道：「前しか向かねえ」選拔16人與Request Hour首演（2014-01-24）', url: 'https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20140124-1248468.html' },
  { id: 'AKB15-S2378', title: 'ORICON同期報道：「前しか向かねえ」16人首演與咪架意外後的舞台記錄（2014-01-25）', url: 'https://www.oricon.co.jp/news/2033363/full/' },
] as const;

export const AKB_MOMENTS: AkbMoment[] = [...V80, maeshikaFirstPerformance, maeshikaNextMorningReport]
  .sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));

export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => H832_AKB_MOMENT_SOURCES.find(source => source.id === id) ?? previousAkbSourceLink(id);
