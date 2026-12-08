import { AKB_MOMENTS as V87, akbSourceLink as v87SourceLink } from './akb-moments-v87';
import type { AkbMoment } from './akb-moments-v12';

// H841 joins the already-recorded fifth election result to the 32nd single.
export const KFC_ELECTION_FINAL = 'akb-2013-election-final';
export const KFC_32ND_SINGLE_RELEASE = 'akb-2013-32nd-release';
export const KFC_32ND_SELECTION_NAMES = [
  '指原莉乃', '大島優子', '渡辺麻友', '柏木由紀', '篠田麻里子', '松井珠理奈', '松井玲奈', '高橋みなみ',
  '小嶋陽菜', '宮澤佐江', '板野友美', '島崎遥香', '横山由依', '山本彩', '渡辺美優紀', '須田亜香里',
] as const;

const h841Moments: AkbMoment[] = V87.map(moment => {
  if (moment.id === KFC_ELECTION_FINAL) return {
    ...moment,
    text: moment.text + ' AKB48官方總選規則把前16名列為32nd單曲選拔成員；ORICON同期結果表依名次列出選拔名單。票數口徑在來源間有差異，本卡只提供姓名與名次，不重複展示爭議票數。',
    sources: [...moment.sources, 'AKB15-S690', 'AKB15-S701'],
  };
  if (moment.id === KFC_32ND_SINGLE_RELEASE) return {
    ...moment,
    text: moment.text + ' 這首單曲的選拔名單承接6月8日第五回總選舉的前16名；官方目錄列發售日為8月21日。若你曾存下名單，發售日可以成為之後再認識作品的個人回聲。',
    sources: [...moment.sources, 'AKB15-S690', 'AKB15-S701'],
  };
  return moment;
});

export const H841_AKB_MOMENT_SOURCES = [
  { id: 'AKB15-S690', title: 'AKB48官方：第五回選拔總選舉規則與32nd選拔名額', url: 'https://www.akb48.co.jp/news/detailpage/10874' },
  { id: 'AKB15-S701', title: 'ORICON同期報道：第五回總選舉64名結果表', url: 'https://contents.oricon.co.jp/news/2025436/full/' },
  { id: 'AKB15-S2178', title: 'AKB48官方discography：單曲目錄', url: 'https://www.akb48.co.jp/about/discography/?category=1' },
] as const;

export const AKB_MOMENTS: AkbMoment[] = h841Moments.sort((a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id));
export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => H841_AKB_MOMENT_SOURCES.find(source => source.id === id) ?? v87SourceLink(id);
