import { AKB_MOMENTS as V93, AKB_MOMENT_SOURCES as V93_SOURCES, akbSourceLink as v93SourceLink } from './akb-moments-v93';
import type { AkbMoment } from './akb-moments-v12';

export const THEATER13_NOTICE = 'akb-2018-theater-13th-anniversary-schedule-2018-11-24';
export const THEATER13_STREAM = 'akb-2018-theater-13th-anniversary-00-first-part-stream-notice-2018-12-08';
export const THEATER13_AS_RUN = 'akb-2018-theater-13th-anniversary-10-as-run-report-2018-12-08';
export const THEATER13_HANDOVER = 'akb-2018-theater-13th-anniversary-15-next-general-manager-nomination-2018-12-08';
export const THEATER13_PROMOTIONS = 'akb-2018-theater-13th-anniversary-20-five-research-member-promotions-2018-12-08';
export const THEATER13_MOMENTS = [THEATER13_NOTICE, THEATER13_STREAM, THEATER13_AS_RUN, THEATER13_HANDOVER, THEATER13_PROMOTIONS] as const;
export const THEATER13_PROMOTION_GROUP = '劇場13周年公演で昇格を発表された研究生5名';

const notice: AkbMoment = {
  id: THEATER13_NOTICE, kind: 'anniversary', available: '2018-11-24', date: '2018-12-08', publiclyKnownFrom: '2018-11-24',
  title: 'AKB48劇場13周年特別記念公演：昼から夜までの二部構成を発表',
  text: 'AKB48官方預告12月8日在秋葉原劇場舉行13周年特別記念公演，預定109名成員參加。官方表示要回顧13年曲目，安排13:00前半部與17:30後半部，中間休息；後半部另行重新抽選入場順。這是事前公告，不是實際出演、玩家申請、中選或到場紀錄。',
  sources: ['AKB15-S1810'], mode: 'news', exposureChance: 0.2,
};

const stream: AkbMoment = {
  id: THEATER13_STREAM, kind: 'report', available: '2018-12-08', date: '2018-12-08', publiclyKnownFrom: '2018-12-08',
  title: '13周年公演前半部配信公告：13:00直播與當日23:00起回看',
  text: 'AKB48官方配信公告列出12月8日13:00前半部公演的直播安排，並稱同日23:00開始提供30日限定的archive。這只確認官方公告中的第一部配信時段；不證明玩家有帳號、付款、所在地支援、網絡或成功觀看。官方索引雖列17:30後半部公告，本批未取得其細頁條款。',
  sources: ['AKB15-S1813'], mode: 'news', exposureChance: 0.2,
};

const asRun: AkbMoment = {
  id: THEATER13_AS_RUN, kind: 'anniversary', available: '2018-12-08', date: '2018-12-08', publiclyKnownFrom: '2018-12-08',
  title: '13周年公演事後報道：109人、57首單曲全曲與一段劇場回望',
  text: 'ORICON於12月8日21:35報道，13周年公演由109名成員分前後兩部演出，歷時六小時，完整演唱57首單曲表題曲；由最新單曲「NO WAY MAN」開場，之後按發售順序從「会いたかった」回望。報道亦記錄峯岸みなみ在「夕陽を見ているか？」前分享劇場回憶，並將初公演20名成員與7名觀眾作為媒體回顧敘述。這些數字與場面均歸於ORICON報道，不推作所有人的共同記憶。',
  sources: ['AKB15-S1811'], mode: 'news', exposureChance: 0.22,
};

const handover: AkbMoment = {
  id: THEATER13_HANDOVER, kind: 'anniversary', available: '2018-12-08', date: '2018-12-08', publiclyKnownFrom: '2018-12-08',
  title: '横山由依公開指名向井地美音為次期総監督',
  text: 'ORICON同日報道記錄，現任総監督横山由依在13周年公演中公開提名向井地美音為次期総監督，向井地亦在舞台上回應。這是職務交接的公開提名場面；不把12月8日寫成即時完成正式交接，也不添加兩人未有來源的私人對話。',
  sources: ['AKB15-S1811'], mode: 'news',
  memberIds: ['akb-person:dcd620ed3005', 'akb-person:9ae91ffcbfd6'], exposureChance: 0.2,
};

const promotions: AkbMoment = {
  id: THEATER13_PROMOTIONS, kind: 'report', available: '2018-12-08', date: '2018-12-08', publiclyKnownFrom: '2018-12-08',
  title: '13周年公演公布研究生五人昇格：從公告中挑一位繼續認識',
  text: 'ORICON同日報道記錄山根涼羽昇格Team A、長友彩海與矢作萌夏昇格Team K、大盛真歩昇格Team B、多田京加昇格Team 4。這是五名研究生的昇格報道，不是109名舞台出演者的完整名單；不推定玩家此前已認識她們，也不推定成員知道玩家的選擇。',
  sources: ['AKB15-S1811'], mode: 'news',
  memberRoster: { groupLabels: [THEATER13_PROMOTION_GROUP], groupSize: 5, selectableThrough: '2019-12-31' },
  exposureChance: 0.2,
};

const addedMoments: AkbMoment[] = [notice, stream, asRun, promotions];
export const AKB_MOMENT_SOURCES = [...V93_SOURCES,
  { id: 'AKB15-S1810', title: 'AKB48官方：劇場13周年公演預告與票務安排', url: 'https://www.akb48.co.jp/news/detailpage/31947863' },
  { id: 'AKB15-S1811', title: 'ORICON：劇場13周年公演109人、57首單曲與昇格報道', url: 'https://www.oricon.co.jp/news/2125010/full/' },
  { id: 'AKB15-S1813', title: 'AKB48官方：13:00前半部DMM直播與archive公告', url: 'https://www.akb48.co.jp/news/detailpage/32204177' },
] as const;
export const AKB_MOMENTS: readonly AkbMoment[] = [...V93, ...addedMoments].sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id) ?? v93SourceLink(id);
