import { AKB_MOMENTS as V86, akbSourceLink as v86SourceLink } from './akb-moments-v86';
import type { AkbMoment } from './akb-moments-v12';

export { HEART_ELEKI_FIRST_PERFORMANCE, HEART_ELEKI_SINGLE_RELEASE } from './akb-moments-v86';

// H840 reuses the H776 31st-single selection source and release node.
export const SAYONARA_CRAWL_FIRST_LINEUP = 'akb-2013-31st-sayonara-crawl-first-lineup';
export const SAYONARA_CRAWL_RELEASE = 'akb-2013-31st-release';
const h840Moments: AkbMoment[] = [{
  id: SAYONARA_CRAWL_FIRST_LINEUP, kind: 'report',
  available: '2013-04-28', date: '2013-04-28', publiclyKnownFrom: '2013-04-28',
  title: '「さよならクロール」32人選拔名單首次公開：HKT48五人入選',
  text: '日刊スポーツ於4月28日報道，AKB48在日本武道館的AKB48グループ臨時総会演唱會中，首次向粉絲公開第31張單曲「さよならクロール」32名選拔者。報道特別提到NMB48矢倉楓子首次進入AKB48單曲選拔，HKT48有五名成員入選。這是同期媒體對名單的摘要，不代表所有粉絲都看過或到場。官方目錄列發售日為5月22日。',
  sources: ['AKB15-S2333', 'AKB15-S2178'], mode: 'news',
}];
const h840UpdatedBase=V86.map(moment=>moment.id===SAYONARA_CRAWL_RELEASE?{
  ...moment,
  text: moment.text + ' 4月28日曾公布32名選拔者；同期報道特別記錄NMB48矢倉楓子首次入選及HKT48五人名單。名單回想沿用同一31st作品family。',
  sources: [...moment.sources, 'AKB15-S2333'],
}:moment);
export const H840_AKB_MOMENT_SOURCES=[
  {id:'AKB15-S2333',title:'日刊スポーツ同期報道：31st「さよならクロール」32人選拔首次公開',url:'https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20130428-1119225.html'},
] as const;
export const AKB_MOMENTS: AkbMoment[]=[...h840UpdatedBase,...h840Moments]
  .sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>H840_AKB_MOMENT_SOURCES.find(source=>source.id===id)??v86SourceLink(id);
