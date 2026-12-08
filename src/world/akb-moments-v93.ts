import { AKB_MOMENTS as V92, AKB_MOMENT_SOURCES as V92_SOURCES, akbSourceLink as v92SourceLink } from './akb-moments-v92';
import type { AkbMoment } from './akb-moments-v12';

export const IDOL_SHUGYO_NOTICE = 'akb-kashiwagi-idol-shugyo-opening-notice-2018-04-29';
export const IDOL_SHUGYO_FIRST_DAY = 'akb-kashiwagi-idol-shugyo-first-day-as-run-2018-05-04';
export const IDOL_SHUGYO_MOMENTS = [IDOL_SHUGYO_NOTICE, IDOL_SHUGYO_FIRST_DAY] as const;
const rosterGroup = '「アイドル修業中♡」初日 as-run出演者';
const notice: AkbMoment = {
  id: IDOL_SHUGYO_NOTICE, kind: 'report', available: '2018-04-29', date: '2018-05-04', publiclyKnownFrom: '2018-04-29',
  title: '柏木由紀プロデュース「アイドル修業中♡」初日出演公告：預定名單有更正',
  text: 'AKB48官方4月29日公告5月4日18時30分的「アイドル修業中♡」初日預定名單，並補充先前公告的浅井七海因學業休演、由佐藤詩識代演。這是事前安排和更正；不代表玩家申請、抽中、請假或到場。官方同頁亦列當次票價與入場規則，查閱不等於購票。',
  sources: ['AKB15-S1802'], mode: 'news', exposureChance: 0.18,
};
const firstDay: AkbMoment = {
  id: IDOL_SHUGYO_FIRST_DAY, kind: 'report', available: '2018-05-04', date: '2018-05-04', publiclyKnownFrom: '2018-05-04',
  title: '「アイドル修業中♡」初日：16名實際出演、矢作萌夏獨唱與柏木由紀製作工作',
  text: 'ORICON於當日報道公演已在AKB48劇場舉行，並列出16名實際出演者。報道記錄矢作萌夏演唱公演唯一的獨唱曲「虫のバラード」，並轉述她在合宿舞蹈審查落選後把握歌唱項目的準備；柏木由紀則以製作人身份參與排練、歌曲與造型安排。這是一次具名公開舞台與工作記錄，不表示玩家曾到場，也不是成員對玩家的私人回應。',
  sources: ['AKB15-S1803', 'AKB15-S1802'], mode: 'news',
  memberRoster: { groupLabels: [rosterGroup], groupSize: 16, selectableThrough: '2018-12-31' }, exposureChance: 0.2,
};
const addedMoments: AkbMoment[] = [notice, firstDay];
export const AKB_MOMENT_SOURCES = [...V92_SOURCES] as const;
export const AKB_MOMENTS: readonly AkbMoment[] = [...V92, ...addedMoments].sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id) ?? v92SourceLink(id);
