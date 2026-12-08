import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v56';

const NMB_FIRST_NOTICE='nmb48-2011-new-year-theater-first-day-announcement';
const NMB_OPENING_REPORT='nmb48-2011-new-year-first-theater-performance-dareka-no-tameni';
const additions:AkbMoment[]=[
  {
    id:NMB_FIRST_NOTICE,kind:'announcement',date:'2011-01-01',available:'2010-12-04',
    publiclyKnownFrom:'ORICON 於2010-12-04 12:00 JST刊出記者會報道；Mynavi News 同日21:00 JST刊出初日舞台與抽選受付細節。',
    availabilityNote:'兩篇同期報道說明NMB48劇場預定於2011年元旦在難波開幕。Mynavi News 稱初日公演為「誰かのために」，並報道預定從研究生選出16人組成Team N、初日公布成員與隊長；初日預售抽選受付安排為12月6日18時至24日、25日通知。這些是當時媒體報道的計畫，不證明中選機率、資格、玩家申請或後來所有安排。',
    title:'元旦新劇場：NMB48 預告難波初日公演',
    text:'2010年12月4日的同期報道宣布，NMB48劇場將在大阪・難波原 baseよしもと 場地開幕，首場預定於2011年元旦舉行。Mynavi News 稱首演公演曲目為「誰かのために」，Team N 預定從研究生中選出16人，成員與隊長安排在初日公布。報道列出初日前賣抽選受付日期，但沒有交代申請資格、抽選機率或個別玩家結果。新團的新據點出現了；你可以先記下日期，也可以把元旦留給自己的生活。',
    sources:['AKB15-S630','AKB15-S631'],mode:'news',exposureChance:0.26,
  },
  {
    id:NMB_OPENING_REPORT,kind:'report',date:'2011-01-01',available:'2011-01-06',
    publiclyKnownFrom:'関西ウォーカー／WalkerPlus 於2011-01-06刊出初日事後報道；文章回顧元旦劇場公演。',
    availabilityNote:'WalkerPlus 事後報道說元旦首場「誰かのために」已在NMB48劇場舉行，並稱16名成員出演。240席、50名取消候補及滿場、申請超過容量，以及至1月13日標示980日圓，均只歸因該篇地方媒體報道；不是獨立審計、官方完整名冊、中籤率或玩家到場證據。',
    title:'元旦之後的難波回聲：地方媒體回顧NMB48劇場初日',
    text:'1月6日的関西ウォーカー／WalkerPlus 回顧報道說，NMB48劇場在元旦舉行首場「誰かのために」，並稱16名成員登台。文章報稱場地有240席及50名取消候補、申請超過容量而滿場，也列出至1月13日的980日圓票價。這些數字是該篇地方報道的記述，沒有給出可計算的個人中選率，也不代表你曾抽票、入場或身在難波。你也可以只是事後讀到：新據點已經亮起第一晚的燈。',
    sources:['AKB15-S634'],mode:'news',exposureChance:0.24,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const sourceAdditions=[
  {id:'AKB15-S630',title:'ORICON：NMB48 元旦劇場初日公告',url:'https://www.oricon.co.jp/news/82684/full/'},
  {id:'AKB15-S631',title:'Mynavi News：NMB48 元旦劇場初日與抽選受付報道',url:'https://news.mynavi.jp/article/20101204-a035/'},
  {id:'AKB15-S634',title:'関西ウォーカー／WalkerPlus：NMB48 劇場初日回顧',url:'https://www.walkerplus.com/article/19666/'},
];
const sourceIds=new Set(PREVIOUS_SOURCES.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(source=>!sourceIds.has(source.id))];
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
