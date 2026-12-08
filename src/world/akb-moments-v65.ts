import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES} from './akb-moments-v64';
import type {AkbMoment} from './akb-moments-v12';

export const NAGAOKA_NOTICE='akb-2014-team8-nagaoka-festival-planned-stage-notice';
export const NAGAOKA_REPORT='akb-2014-team8-nagaoka-festival-official-retrospective';
export const NAGAOKA_MOMENTS=[NAGAOKA_NOTICE,NAGAOKA_REPORT] as const;
export const NAGAOKA_SCHEDULED_MEMBER_IDS=[
  'akb-person:a19bc4e95a37','akb-person:daf78d3cf03a','akb-person:9f90241ec256','akb-person:3727e64ae29f',
  'akb-person:d844972331b0','akb-person:0e3a383ff464','akb-person:bf65e0a53ba3','akb-person:b443df9c1990',
  'akb-person:0b4f1b4adee3','akb-person:9856d3239057','akb-person:d503ffec3a49','akb-person:ce748ea27821',
  'akb-person:4e6a39710b7a','akb-person:163192be0850','akb-person:770fda837046','akb-person:9f2c628f6141',
] as const;
export const NAGAOKA_REFLECTION_MEMBER_IDS=[
  'akb-person:b443df9c1990','akb-person:d844972331b0','akb-person:bf65e0a53ba3',
  'akb-person:d503ffec3a49','akb-person:4e6a39710b7a','akb-person:163192be0850',
] as const;

const sourceAdditions=[
  {id:'AKB15-S1262',title:'AKB48官方：長岡まつり2014 Team 8預定參加成員16名公告',url:'https://www.akb48.co.jp/news/detailpage/17115'},
  {id:'AKB15-S1263',title:'AKB48 Team 8官方活動日記：長岡まつり2014兩日演出回顧',url:'https://www.akb48team8.jp/report/list/20140806-01.php'},
];
const sourceIds=new Set(PREVIOUS_SOURCES.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(source=>!sourceIds.has(source.id))];

const additions:AkbMoment[]=[
  {
    id:NAGAOKA_NOTICE,kind:'concert',date:'2014-07-28',available:'2014-07-29',
    publiclyKnownFrom:'AKB48官方於2014-07-28公布Team 8在8月2、3日長岡まつり的預定出演時間與16名名單；公告稱免費入場，並提醒出演時間及參加成員可能變更。',
    title:'夏天的長岡祭典：免費入場，路程和兩日時間仍要自己衡量',
    text:'AKB48官方公布Team 8預定在新潟県長岡市アオーレ長岡參加長岡まつり2014：8月2日15:00及8月3日15:15各有舞台時段，時間仍可能更改，入場免費。公告列出16位預定成員，包括新潟県代表佐藤栞；健康等原因亦可能令成員不參加。免費入場不等於免費交通、能即日往返或一定有空。你可以看預定名單、對照兩天的工作／學業與家庭日程，或留待活動回顧。',
    sources:['AKB15-S1262'],mode:'news',exposureChance:0.16,memberIds:[...NAGAOKA_SCHEDULED_MEMBER_IDS],
    memberRoster:{groupLabels:['2014-07-28官方公告之Team 8預定16名'],groupSize:16,selectableThrough:'2014-08-03'},
  },
  {
    id:NAGAOKA_REPORT,kind:'report',date:'2014-08-06',available:'2014-08-07',
    publiclyKnownFrom:'Team 8官方活動日記於2014-08-06回顧8月2、3日長岡舞台，稱兩日合計16人參加；文章沒有提供完整最終姓名名單，但刊出六位成員的具名回顧。',
    title:'兩天後再看長岡：八首歌、一小時舞台與六位成員的公開回顧',
    text:'Team 8官方活動日記回顧兩日舞台：約一小時、八首歌，並以原文「計4000人」報道兩日到場數。文章沒有說明是否按獨立人士去重；這不是4,000名不同觀眾的核實人數，也不是你的出席紀錄。回顧說16人合計參加，卻沒有列完整的最終姓名名單；另外刊出佐藤栞、吉川七瀬、小田えりな、服部有菜、橋本陽菜、北玲名六人的公開心得。你可以讀其中一位、比較預告和回顧的差異，或只留意Team 8「会いに行く」活動如何接上即將開始的劇場公演。',
    sources:['AKB15-S1263'],mode:'news',exposureChance:0.12,memberIds:[...NAGAOKA_REFLECTION_MEMBER_IDS],
    memberRoster:{groupLabels:['2014-08-06官方活動日記具名回顧'],groupSize:6,selectableThrough:'2014-08-07'},
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
