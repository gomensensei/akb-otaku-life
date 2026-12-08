import { AKB_MOMENTS as previous, AKB_MOMENT_SOURCES as previousSources } from './akb-moments-v102';
export * from './akb-moments-v102';

type AkbMomentV102 = typeof previous[number];

export const EARLY_THEATER_REHEARSAL_INVITATION = 'akb-2005-theater-public-rehearsal-invitation';
export const EARLY_THEATER_REHEARSAL_POSTPONEMENT = 'akb-2005-theater-public-rehearsal-postponement';

const earlyTheaterRehearsalInvitation: AkbMomentV102 = {
  id: EARLY_THEATER_REHEARSAL_INVITATION,
  kind: 'report',
  mode: 'news',
  available: '2005-11-15',
  publiclyKnownFrom: '2005-11-15',
  date: '2005-11-30',
  closes: '2005-11-25',
  exposureChance: 0.12,
  availabilityNote: 'AKB48 Official Blog月別索引列「リハーサル」於2005-11-15 11:17:17刊出；12%是遊戲曝光權重，不是當年觸及率。文章後段含日期未明的增補，這張卡只採用原始邀請段落。',
  title: '秋葉原48劇場：公開彩排邀請送到你眼前',
  text: '2005年11月15日的官方網誌列出一則開幕前邀請：11月30日、秋葉原ドン・キホーテ8樓的秋葉原48劇場，16:00開始接待，11月25日截止，限250名獲邀者。你可能是在學校、工作或家中上網時讀到；公告沒有寫票價或個人中選率。東京以外的距離、課業、輪班、照顧責任與可用收入，都可能令「想知道」和「能否安排現場」成為兩回事。這不是玩家已申請、獲邀或到場的紀錄。',
  sources: ['AKB15-S2395', 'AKB15-S2397'],
};

const earlyTheaterRehearsalPostponement: AkbMomentV102 = {
  id: EARLY_THEATER_REHEARSAL_POSTPONEMENT,
  kind: 'report',
  mode: 'news',
  available: '2005-11-28',
  publiclyKnownFrom: '2005-11-28',
  date: '2005-12-07',
  exposureChance: 0.12,
  availabilityNote: '官方月別索引列通知於2005-11-28 00:44:02刊出；遊戲按日排序。通知稱原因為「諸般の事情」，並沒有說明具體原因。',
  title: '彩排延後一週：11月30日那天空了出來',
  text: '官方通知說，原定11月30日的公開彩排延後一週至12月7日，秋葉原48劇場 Grand Open 改為12月8日，接待時間仍由16:00開始。公告另稱第二場有少量新增名額，但沒有公布確實數量、新申請截止日、個人資格或結果；改期理由只寫「諸般の事情」。你可以重新對照自己的課表、輪班、家庭責任與到東京的距離，也可以只存下日期或略過。新的日期不會自動替你請到假、取得邀請或改變粉絲程度。',
  sources: ['AKB15-S2396', 'AKB15-S2397'],
};

export const AKB_MOMENTS = [...previous, earlyTheaterRehearsalInvitation, earlyTheaterRehearsalPostponement].sort(
  (a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id),
);

export const AKB_MOMENT_SOURCES = [...previousSources,
  {
    id: 'AKB15-S2395',
    title: 'AKB48 Official Blog「リハーサル」：公開彩排最初邀請段落',
    url: 'https://ameblo.jp/akihabara48/entry-10006164616.html',
  },
  {
    id: 'AKB15-S2396',
    title: 'AKB48 Official Blog「公開リハーサルに関してのお知らせ」：改期通知',
    url: 'https://ameblo.jp/akihabara48/entry-10006559601.html',
  },
  {
    id: 'AKB15-S2397',
    title: 'AKB48 Official Blog 2005年11月索引：記事日期與時刻',
    url: 'https://ameblo.jp/akihabara48/archive-200511.html',
  },
];

export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id);
