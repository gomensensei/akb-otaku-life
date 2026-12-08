import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v59';
import {DRAFT3_RESULT_MOMENT,DRAFT3_REPORTED_MEMBER_IDS} from './akb-members-v32';

export const DRAFT3_METHOD='akb-2018-draft3-fan-representative-method';
export const DRAFT3_RESULT=DRAFT3_RESULT_MOMENT;
export const DRAFT3_MOMENTS=[DRAFT3_METHOD,DRAFT3_RESULT] as const;

const sourceAdditions=[
  {id:'AKB15-S1799',title:'ORICON：第3回AKB48集團Draft會議當日指名結果與台上反應',url:'https://www.oricon.co.jp/news/2104407/full/'},
  {id:'AKB15-S2318',title:'AKB48官方：第3回AKB48グループドラフト会議 候補者プロフィール・候補者選択／投票方法（PDF）',url:'https://www.akb48.co.jp/audition17/member/img/draft.pdf'},
];
const sourceIds=new Set(PREVIOUS_SOURCES.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(source=>!sourceIds.has(source.id))];

const additions:AkbMoment[]=[
  {
    id:DRAFT3_METHOD,kind:'notice',date:'2018-01-21',available:'2018-01-22',
    publiclyKnownFrom:'AKB48官方投票指南的原始發布日未知；指南標示候補プロフィール與志望チーム狀態為2018-01-19。ORICON於會議當晚20:46 JST刊出結果；遊戲只在翌日提供事後整理。',
    availabilityNote:'官方指南說第3回由各隊代表粉絲投票，並非所有觀眾即時自由投票；參與投票須登入SHOWROOM並使用指定房間／序號。15隊不含Team 8與研究生。候補個人資料在指南上列至72號，而ORICON當日報道稱68名候補；兩個日期口徑的差額原因未知。遊戲不模擬帳戶資格、地域可用性或真實投票。',
    title:'第三回ドラフト的規則：這次由各隊代表粉絲作指名',
    text:'你在一篇事後整理中讀到，第三回AKB48グループドラフト会議的指名不由隊長或成員決定，而由各隊代表粉絲為自己支持的隊伍投票。官方指南列出15支參與隊伍（不含Team 8及研究生），透過SHOWROOM登入指定房間；每輪可對候補投票，單一候補最多10票，結果以比例顯示，最高者成為該輪指名。這不是一般觀眾都能自由投票的活動，也不代表你曾註冊、登入、合資格或投過票。',
    sources:['AKB15-S2318'],mode:'news',exposureChance:0.24,
  },
  {
    id:DRAFT3_RESULT,kind:'report',date:'2018-01-21',available:'2018-01-22',
    publiclyKnownFrom:'ORICON於2018-01-21 20:46 JST刊出當日報道；遊戲以翌日作模擬新聞接觸日。官方指南的候補名冊狀態標示為1月19日。',
    availabilityNote:'ORICON報道稱會議日有68名候補、55人獲指名；官方指南候補資料列至72號，四個名額差異未有來源解釋。公開場面包括矢作萌夏由AKB Team K、B、4競爭後抽選歸Team K，Team K其後指名小林蘭，以及Team A隊長岡部麟公開歡迎新指名者。報道不提供完整現役出演名單、候補最終接受或個別正式加入日。',
    title:'68名候補、55人獲指名：抽選、再指名與各隊反應',
    text:'ORICON當晚報道稱，68名候補中有55人獲15支隊伍指名。官方指南的候補名冊標示截至1月19日並列至72號；活動日報道改用68名候補，差額原因未明，不能自行解釋為缺席或退出。AKB Team K、B、4同時指名矢作萌夏，抽選後由Team K獲得指名；Team K之後再指名小林蘭，報道亦描述隊內成員在公開會場的反應。Team A隊長岡部麟向新指名者公開表達歡迎。這些是報道中的隊伍決定與公開場面，不代表候補已接受、玩家曾投票，或成員曾私下回應任何粉絲。',
    sources:['AKB15-S1799','AKB15-S2318'],mode:'news',exposureChance:0.25,memberIds:[...DRAFT3_REPORTED_MEMBER_IDS],
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
