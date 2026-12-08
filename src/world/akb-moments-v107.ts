import { AKB_MOMENTS as previous, AKB_MOMENT_SOURCES as previousSources } from './akb-moments-v106';
export * from './akb-moments-v106';

type AkbMomentV106 = typeof previous[number];

export const THEATER8_ANNIVERSARY_REPORT = 'akb-2013-theater-8th-anniversary-report';
export const THEATER8_DMM_REVIVAL = 'akb-2021-theater-8th-anniversary-dmm-revival';
export const THEATER8_MOMENTS = [THEATER8_ANNIVERSARY_REPORT, THEATER8_DMM_REVIVAL] as const;

const added: AkbMomentV106[] = [
  {
    id: THEATER8_ANNIVERSARY_REPORT,
    kind: 'anniversary',
    mode: 'news',
    date: '2013-12-08',
    available: '2013-12-09',
    publiclyKnownFrom: '2013-12-08',
    title: 'AKB48劇場八周年：期別歌聲由15期接力到1期',
    text: 'ORICON於12月8日報道AKB48劇場八周年特別公演：正規成員76人、研究生10人出演的報道數字，並記下由15期逐期接力至1期、最後全員演唱「桜の花びらたち」。這是公演後的公開報道，不代表你當天申請、入場或看過演出。兩份官方保存日程所列預定開演時間不同，實際開演時間仍未確認。',
    availabilityNote: 'ORICON報道刊於2013-12-08；遊戲在翌日解鎖，避免把日內報道時間誤作入場或開演時間。',
    sources: ['AKB15-S991', 'AKB15-S992', 'AKB15-S994'],
  },
  {
    id: THEATER8_DMM_REVIVAL,
    kind: 'report',
    mode: 'news',
    date: '2021-11-30–2021-12-12',
    available: '2021-11-30',
    publiclyKnownFrom: '2021-11-30',
    opens: '2021-11-30',
    closes: '2021-12-12',
    title: '八年後的回看窗口：劇場八周年公演復刻配信',
    text: 'AKB48官方公布，2013年12月8日的劇場八周年公演於2021年11月30日至12月12日納入DMM月額見放題復刻配信。公告證明曾有這段限期回看安排；月額會員要求不等於你已有會員、服務可用或實際觀看，來源也沒有在此記錄單件購買。',
    availabilityNote: '這是2021年公告的限期復刻配信窗口；窗口過後不再提供當年觀看安排。',
    sources: ['AKB15-S995'],
  },
];

export const AKB_MOMENTS: readonly AkbMomentV106[] = [...previous, ...added].sort(
  (a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id),
);
export const AKB_MOMENT_SOURCES = [
  ...previousSources,
  { id: 'AKB15-S991', title: 'ORICON：AKB48劇場八周年特別公演報道', url: 'https://www.oricon.co.jp/news/2031743/full/' },
  { id: 'AKB15-S992', title: 'HKT48 Mobile：八周年公演日程與大堂觀覽規則', url: 'https://sp.hkt48.jp/qschedule_detail?sche_id=386' },
  { id: 'AKB15-S994', title: 'AKB48 Official Blog：2013年12月公演預定表', url: 'https://ameblo.jp/akihabara48/entry-11694693276.html' },
  { id: 'AKB15-S995', title: 'AKB48官方：2021年周年公演復刻配信公告', url: 'https://www.akb48.co.jp/news/detailpage/81567930' },
];

export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id);
