import { AKB_MOMENTS as V89, AKB_MOMENT_SOURCES as V89_SOURCES, akbSourceLink as v89SourceLink } from './akb-moments-v89';
import type { AkbMoment } from './akb-moments-v12';

export const SIXTEENTH_ANNIVERSARY_REVEAL = 'akb-2016-11th-anniversary-16th-first-public-reveal';
export const SIXTEENTH_OFFICIAL_ROSTER = 'akb-2016-16th-official-photo-roster';

const reveal: AkbMoment = {
  id: SIXTEENTH_ANNIVERSARY_REVEAL,
  kind: 'anniversary',
  available: '2016-12-08',
  date: '2016-12-08',
  publiclyKnownFrom: '2016-12-08',
  title: 'AKB48劇場11周年：16期研究生19人首次公開',
  text: 'AKB48於AKB48劇場舉行11周年記念特別公演，16期研究生19人首次公開。ORICON報道記錄她們以「会いたかった」亮相，田口愛佳亦在「渚のCHERRY」擔任相關位置；同期報道也介紹了12期生武藤十夢的妹妹武藤小麟加入。這是媒體對公開舞台及團體消息的報道，不代表你曾在劇場、看過直播，或已決定追隨任何一人。',
  sources: ['AKB15-S1712'],
  mode: 'news',
  exposureChance: 0.18,
};

const roster: AkbMoment = {
  id: SIXTEENTH_OFFICIAL_ROSTER,
  kind: 'report',
  available: '2016-12-10',
  date: '2016-12-10',
  publiclyKnownFrom: '2016-12-10',
  title: '11周年記念生写真公告：打開16期研究生19人名單',
  text: 'AKB48官方公布11周年特別記念公演的分組合照資訊，當中列出16期生19人。你可以從日文名單中選一位記下「想多認識」，也可以先熟悉AKB、延期或略過；選擇只代表玩家自己的興趣，不代表成員私人回應、購買生寫真或在籍日期。若你之前沒有讀過16期亮相報道，也可以由這份名單開始。',
  sources: ['AKB15-S1713'],
  mode: 'news',
  memberRoster: {
    groupLabels: ['16期研究生'],
    groupSize: 19,
    selectableThrough: '2017-03-10',
  },
  exposureChance: 0.18,
};

const moments: AkbMoment[] = [...V89, reveal, roster];

export const AKB_MOMENT_SOURCES = [
  ...V89_SOURCES,
  { id: 'AKB15-S1712', title: 'ORICON同期報道：AKB48於劇場11周年公演首次公開16期研究生', url: 'https://www.oricon.co.jp/news/2082710/full/' },
  { id: 'AKB15-S1713', title: 'AKB48官方：11周年記念生写真與16期19人名單', url: 'https://www.akb48.co.jp/news/detailpage/9477124' },
] as const;

export const AKB_MOMENTS: readonly AkbMoment[] = moments.sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id) ?? v89SourceLink(id);
