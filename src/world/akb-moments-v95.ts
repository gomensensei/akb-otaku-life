import {AKB_MOMENTS as V94,AKB_MOMENT_SOURCES as V94_SOURCES} from './akb-moments-v94';
export * from './akb-moments-v94';

type AkbMomentV94 = typeof V94[number];

export const STAGE_HANDOVER_ANNOUNCEMENT='akb-2018-research-stage-handover-announcement-2018-10-25';
export const STAGE_HANDOVER_STREAM_INDEX='akb-2018-idol-shugyo-finale-as-announced-2018-11-17';
export const STAGE_HANDOVER_MOMENTS=[STAGE_HANDOVER_ANNOUNCEMENT,STAGE_HANDOVER_STREAM_INDEX] as const;

const announcement:AkbMomentV94={
  id:STAGE_HANDOVER_ANNOUNCEMENT,kind:'report',available:'2018-10-25',date:'2018-11-17',publiclyKnownFrom:'2018-10-25',
  title:'公演只隔一夜交接：アイドル修業中千秋樂與研究生「パジャマドライブ」初日',
  text:'AKB48官方博客於10月25日公告：「アイドル修業中」公演預定11月17日千秋樂，研究生「パジャマドライブ」公演預定翌日11月18日開始。這是日期預告，並非玩家抽中、到場或已看完整演出的紀錄。',
  sources:['AKB15-S1805'],mode:'news',exposureChance:0.22,
};

const streamIndex:AkbMomentV94={
  id:STAGE_HANDOVER_STREAM_INDEX,kind:'report',available:'2018-11-17',date:'2018-11-17',publiclyKnownFrom:'2018-11-17',
  title:'官方配信索引列出舊公演千秋樂與翌日新公演入口',
  text:'AKB48官方NEWS索引列出11月17日13:00與17:00的「アイドル修業中」配信公告（17:00標題標明千秋樂），以及11月18日研究生「パジャマドライブ」初日配信公告。索引標題不證明直播完成、實際出演名單、購票、平台可用性或玩家觀看。',
  sources:['AKB15-S1807'],mode:'news',exposureChance:0.18,
};

const addedMoments:AkbMomentV94[]=[announcement,streamIndex];
const H852_SOURCES=[
  {id:'AKB15-S1805',title:'AKB48 Official Blog：舊公演千秋樂與新研究生公演初日公告',url:'https://ameblo.jp/akihabara48/entry-12414621623.html'},
  {id:'AKB15-S1807',title:'AKB48官方NEWS索引：2018年11月17日至18日劇場配信公告標題',url:'https://www.akb48.co.jp/news/?date=2018-11-19'},
] as const;

export const AKB_MOMENT_SOURCES=[...V94_SOURCES,...H852_SOURCES.filter(source=>!V94_SOURCES.some(existing=>existing.id===source.id))] as const;
export const AKB_MOMENTS:readonly AkbMomentV94[]=[...V94,...addedMoments].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
