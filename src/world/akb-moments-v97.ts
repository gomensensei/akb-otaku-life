import { AKB_MOMENTS as V96, AKB_MOMENT_SOURCES as V96_SOURCES } from './akb-moments-v96';
export * from './akb-moments-v96';

type AkbMomentV96 = typeof V96[number];

export const REQUEST_HOUR_MEMBER_FOCUS = 'akb-2019-request-hour-reported-stage-roles';

const memberFocus: AkbMomentV96 = {
  id: REQUEST_HOUR_MEMBER_FOCUS,
  kind: 'report',
  available: '2019-01-20',
  date: '2019-01-20',
  publiclyKnownFrom: '2019-01-20',
  title: '同一個リクアワ、八個舞台切口：要不要自選一位成員多認識？',
  text: 'Request Hour的同期報道不只寫冠軍歌曲：日刊スポーツ點出Team 8「47の素敵な街へ」舞台上的服部有菜、佐藤栞、吉田華恋、中野郁海、小栗有以與横山由依；另有報道提及松井珠理奈及大森美優的不同歌曲舞台角色。名單只收錄這批來源具名角色，並非完整出演名冊。你可以挑一位公開角色繼續讀、先等自己更熟悉AKB，或略過；選擇不表示曾投票、觀演或得到成員回應。',
  sources: ['AKB15-S1826', 'AKB15-S1827', 'AKB15-S1830'],
  mode: 'news',
  exposureChance: 0.16,
};

const added: AkbMomentV96[] = [memberFocus];

export const AKB_MOMENT_SOURCES = [...V96_SOURCES] as const;
export const AKB_MOMENTS: readonly AkbMomentV96[] = [...V96, ...added].sort(
  (a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id),
);
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id);
