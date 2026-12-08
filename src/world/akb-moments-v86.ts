import { AKB_MOMENTS as V85, akbSourceLink as v85SourceLink } from './akb-moments-v85';
import type { AkbMoment } from './akb-moments-v12';

// H839 reuses the H776 source-backed 33rd-single family; only the first-performance
// encounter is new. The October 30 release card remains the same family.
export const HEART_ELEKI_FIRST_PERFORMANCE = 'akb-2013-33rd-heart-eleki-first-performance';
export const HEART_ELEKI_SINGLE_RELEASE = 'akb-2013-33rd-release';
const h839Moments: AkbMoment[] = [{
  id: HEART_ELEKI_FIRST_PERFORMANCE, kind: 'report',
  available: '2013-09-18', date: '2013-09-18', publiclyKnownFrom: '2013-09-18',
  title: '第4回じゃんけん大会開場後，「ハート・エレキ」初披露：小嶋陽菜首次單曲Center',
  text: 'ORICON於2013年9月18日報道，AKB48在第4回じゃんけん大会東京武道館開場時首次演唱33rd單曲「ハート・エレキ」，作品預定10月30日發售。小嶋陽菜自2005年12月劇場出道以來首次擔任單曲Center；報道列出16名選拔者及樂隊設定暱稱，並記錄公開舞台的自我介紹與現場反應。這是同期媒體對舞台的描述，不推定玩家在場、觀看直播或所有粉絲有相同感受。',
  sources: ['AKB15-S2334', 'AKB15-S2178'], mode: 'news',
}];
const h839UpdatedBase=V85.map(moment=>moment.id===HEART_ELEKI_SINGLE_RELEASE?{
  ...moment,
  text: moment.text + ' 9月18日的選拔與初披露回想沿用同一33rd作品family；新Center身分取自ORICON同期報道，發售日期仍以官方目錄列示。',
  sources: [...moment.sources, 'AKB15-S2334'],
}:moment);
export const H839_AKB_MOMENT_SOURCES=[
  {id:'AKB15-S2334',title:'ORICON同期報道：33rd「ハート・エレキ」初披露、小嶋陽菜初Center及16人名單',url:'https://www.oricon.co.jp/news/2028798/full/'},
] as const;
export const AKB_MOMENTS: AkbMoment[]=[...h839UpdatedBase,...h839Moments]
  .sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>H839_AKB_MOMENT_SOURCES.find(source=>source.id===id)??v85SourceLink(id);
