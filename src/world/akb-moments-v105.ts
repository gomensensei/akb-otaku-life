import { AKB_MOMENTS as previous, AKB_MOMENT_SOURCES as previousSources } from './akb-moments-v104';
export * from './akb-moments-v104';

type AkbMomentV104 = typeof previous[number];

export const TAKAHASHI_GRADUATION_VIDEO_RELEASE = 'akb-2016-takahashi-graduation-video-release-catalogue';

const takahashiGraduationVideoRelease: AkbMomentV104 = {
  id: TAKAHASHI_GRADUATION_VIDEO_RELEASE,
  kind: 'report',
  mode: 'news',
  date: '2016-07-20',
  available: '2016-07-20',
  publiclyKnownFrom: '2016-07-20',
  exposureChance: 0.12,
  availabilityNote: '0.12是遊戲內可選新聞遭遇權重，不是當年商品觸及率、購買率或海外供應數據。日期依官方目錄所列發售日。',
  title: '畢業公演留在官方影像目錄：兩個舞台，兩種回望',
  text: 'AKB48官方目錄列出高橋みなみ畢業演唱會DVD／Blu-ray於2016年7月20日發售：Disc 1收錄3月27日横浜スタジアム演唱會，Disc 2收錄4月8日AKB48劇場特別畢業公演。商品說明記錄高橋みなみ以Center演唱31曲、前田敦子由首曲登場，並提及大島優子、板野友美、篠田麻里子等畢業生出演。這是一項後來可查的官方商品目錄消息，不表示你購買、觀看、到場或當時已是粉絲。',
  sources: ['AKB15-S91'],
};

export const AKB_MOMENTS = [...previous, takahashiGraduationVideoRelease].sort(
  (a, b) => a.available.localeCompare(b.available) || a.id.localeCompare(b.id),
);
export const AKB_MOMENT_SOURCES = [...previousSources,
  {
    id: 'AKB15-S91',
    title: 'AKB48官方ディスコグラフィー：高橋みなみ卒業コンサート DVD／Blu-ray',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=310',
  },
];

export const akbMoment = (id: string) => AKB_MOMENTS.find(moment => moment.id === id);
export const akbSourceLink = (id: string) => AKB_MOMENT_SOURCES.find(source => source.id === id);
