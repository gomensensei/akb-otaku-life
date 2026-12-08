import { AKB_MOMENTS as V97, AKB_MOMENT_SOURCES as V97_SOURCES } from './akb-moments-v97';
export * from './akb-moments-v97';

type AkbMomentV97 = typeof V97[number];

export const ELECTION_RADIO_MEMBER_FOCUS = 'akb-2019-election-pause-radio-member-focus';
const ELECTION_BREAK_NOTICE = 'akb-2019-election-break';

const electionBreakNotice: AkbMomentV97 = {
  ...V97.find(moment => moment.id === ELECTION_BREAK_NOTICE)!,
  text: 'AKB48 Group官方於3月13日宣布2019年不舉行選拔總選舉。公告只說前一年完成第十回、來到重要階段，沒有解釋不舉辦原因。你可以把自己的年度應援預算留著、改看其他消息，或讓公告經過；不會因為沒有總選而被扣粉絲資格。這頁官方公告目前可直接閱讀。',
};

const radioMemberFocus: AkbMomentV97 = {
  id: ELECTION_RADIO_MEMBER_FOCUS,
  kind: 'report',
  available: '2019-03-31',
  date: '2019-03-13',
  publiclyKnownFrom: '2019-03-31',
  title: '總選休止後的夜間電台回顧：四位成員談起往屆記憶',
  text: 'ニッポン放送於3月31日刊出報道，回顧3月13日深夜的「AKB48のオールナイトニッポン」：横山由依、岡田奈々、向井地美音、福岡聖菜四人以生出演形式談到當年不舉行選拔總選舉的消息及往屆回憶。報道只記錄四人共同出席與談話主題，並非完整逐字稿。你可以讀這篇回顧、從具名名單選一位繼續認識、稍後再決定，或略過；不假設你在3月13日收聽，也不替任何一位補寫個人反應。',
  sources: ['AKB15-S2379'],
  mode: 'news',
  exposureChance: 0.18,
};

const added: AkbMomentV97[] = [electionBreakNotice, radioMemberFocus];

export const AKB_MOMENT_SOURCES = [
  ...V97_SOURCES.map(source => source.id === 'AKB15-S132'
    ? { ...source, title: 'AKB48官方：2019年不舉行選拔總選舉', url: 'https://www.akb48.co.jp/news/detailpage/33942968' }
    : source),
  { id: 'AKB15-S2379', title: 'ニッポン放送 NEWS ONLINE：選拔總選舉見送り後的四位出演者回顧', url: 'https://news.1242.com/article/171752' },
] as const;
export const AKB_MOMENTS: readonly AkbMomentV97[] = [
  ...V97.filter(moment => moment.id !== ELECTION_BREAK_NOTICE),
  ...added,
].sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id);
