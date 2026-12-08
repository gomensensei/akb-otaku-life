import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v63';

export const UZA_FUKUOKA_NOTICE='akb-2013-uza-fukuoka-kyushu-schedule-announcement';
export const UZA_FUKUOKA_UPDATE='akb-2013-uza-fukuoka-lane-list-update';
export const UZA_FUKUOKA_MOMENTS=[UZA_FUKUOKA_NOTICE,UZA_FUKUOKA_UPDATE] as const;
export const UZA_FUKUOKA_INITIAL_MEMBER_IDS=[
  'akb-person:f8804114dac9','akb-person:46cd10bce615','akb-person:67e340476ea3','akb-person:fa184c895afe',
  'akb-person:5545b8b6c087','akb-person:0c0fa9e4aee8','akb-person:f86d201d8df6','akb-candidate:g3-watanabe-mayu',
  'akb-person:dcd620ed3005','akb-person:58aae5951bd8','akb-person:1cf17106cc30','akb-person:9c82b4b78cbd',
  'akb-person:d05fc2cc24fd','akb-person:5ac014f3a16b','akb-person:952eeb36702b','akb-person:e61474d7bdcf',
] as const;
export const UZA_FUKUOKA_UPDATED_MEMBER_IDS=[
  'akb-person:1cf17106cc30','akb-person:614627867980','akb-candidate:g3-watanabe-mayu','akb-person:d05fc2cc24fd',
  'akb-person:67e340476ea3','akb-person:fa184c895afe','akb-person:f86d201d8df6','akb-person:58aae5951bd8',
  'akb-person:e61474d7bdcf','akb-person:d5fd5a394a81','akb-person:dcd620ed3005','akb-person:952eeb36702b',
  'akb-person:9c82b4b78cbd','akb-person:46cd10bce615','akb-person:5545b8b6c087','akb-person:f8804114dac9',
  'akb-person:5ac014f3a16b','akb-person:74fd2e1a9062','akb-person:0c0fa9e4aee8','akb-person:be366f9cb57a',
  'akb-person:9eaa4a1b979b','akb-person:929437455f6b','akb-person:d02d64016495','akb-person:9381db0a943b',
  'akb-person:49281d430e8c','akb-person:cf99e21c2a6c',
] as const;

const sourceAdditions=[
  {id:'AKB15-S680',title:'AKB48公式：UZA九州場福岡握手會時段、16人名單與mini FM',url:'https://www.akb48.co.jp/news/detailpage/9721'},
  {id:'AKB15-S689',title:'AKB48公式：UZA福岡握手場追加成員、握手lane及放送部名單',url:'https://www.akb48.co.jp/news/detailpage/9732'},
];
const knownSourceIds=new Set(PREVIOUS_SOURCES.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(source=>!knownSourceIds.has(source.id))];

const additions:AkbMoment[]=[
  {
    id:UZA_FUKUOKA_NOTICE,kind:'handshake',date:'2013-02-07',available:'2013-02-08',
    publiclyKnownFrom:'AKB48公式於2013-02-07公告2月11日福岡マリンメッセ的「UZA」九州全國握手會安排，列16名預定成員、活動券①／②、時間、AKB放送部mini FM及場地秩序提示。這是事前公告，不證明活動最後完成或玩家到場。',
    title:'「UZA」九州場公布：福岡近一點，時間和入場條件仍要對清楚',
    text:'AKB48官方公告列出2月11日（振替休日）於福岡マリンメッセ舉行的九州場：活動券①或②均適用，整理券兌換時間10:00–16:30，活動12:30開始，握手會預定17:30結束。公告列16名預定參加成員，亦提到場內放送可用mini FM收聽；頻率會在當日公布，天氣、收音機和接收狀況會影響收聽。官方同時禁止前夜深夜及清晨排隊，並提醒會場不預售附活動券CD，參加者須先備妥活動券。以上只還原公告安排，不代表你有券、能請假或有人最後到場。',
    sources:['AKB15-S680'],mode:'news',exposureChance:0.18,memberIds:[...UZA_FUKUOKA_INITIAL_MEMBER_IDS],
    memberRoster:{groupLabels:['2013-02-07官方九州場預定名單'],groupSize:16,selectableThrough:'2013-02-10'},
  },
  {
    id:UZA_FUKUOKA_UPDATE,kind:'handshake',date:'2013-02-08',available:'2013-02-09',
    publiclyKnownFrom:'AKB48官方於2013-02-08刊出lane及放送部名單更新；福岡九州場的lane表有26個不同姓名。當中六人另被明確標示為追加參加成員及放送部成員；另四個未出現在前一日16人表的姓名只見於lane表，來源未解釋其加入名單的時間。這仍是預定名單，不能當作完場名單。',
    title:'前一日名單再更新：lane表有26人，六位追加放送部成員另有安排',
    text:'2月8日的官方更新把福岡場lane列得更細：lane表共有26個不同姓名；六人另被稱作追加參加成員，並列入AKB放送部，其中部分lane要待放送部結束後才開始。與2月7日公告的16人相比，lane表還有四個姓名未在原表出現；公告沒有說明這四人的加入時間，所以這裏不代為推斷。成員和lane仍可能變更，頁面也沒有完場核對。你可以比較兩次公告、打開當時這份事件名單，或把它留作「預定安排曾更新」的記憶。',
    sources:['AKB15-S689'],mode:'news',exposureChance:0.15,memberIds:[...UZA_FUKUOKA_UPDATED_MEMBER_IDS],
    memberRoster:{groupLabels:['2013-02-08官方福岡場lane名單'],groupSize:26,selectableThrough:'2013-02-10'},
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
