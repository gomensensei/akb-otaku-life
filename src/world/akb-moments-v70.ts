import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES} from './akb-moments-v69';
import type {AkbMoment} from './akb-moments-v12';

export const YAKUSHIJI_NOTICE='akb-2010-yakushiji-presale-announcement-2010-07-24';
export const YAKUSHIJI_LINEUP='akb-2010-yakushiji-planned-performers-2010-09-20';
export const YAKUSHIJI_LOGISTICS='akb-2010-yakushiji-site-and-goods-plan-2010-09-25';
export const YAKUSHIJI_EVENT_DAY='akb-2010-yakushiji-performance-scheduled-day-2010-09-26';
export const YAKUSHIJI_DVD='akb-2010-yakushiji-dvd-retrospective-2011-01-29';
export const YAKUSHIJI_MOMENTS=[YAKUSHIJI_NOTICE,YAKUSHIJI_LINEUP,YAKUSHIJI_LOGISTICS,YAKUSHIJI_EVENT_DAY,YAKUSHIJI_DVD] as const;
export const YAKUSHIJI_MEMBER_IDS=[
  'akb-person:f1ddb5551ebd','akb-person:341d41227184','akb-person:d49b6f930135','akb-person:5c726a530349',
  'akb-person:fa184c895afe','akb-person:fe5dc9d9c394','akb-person:b74d55ad9b06','akb-person:6df6b6046973',
  'akb-person:b264a34e48ed','akb-person:58aae5951bd8','akb-person:1cf17106cc30','akb-person:d97b20b602bd',
  'akb-person:1a789dea6896','akb-person:f86d201d8df6','akb-person:268d09987699','akb-person:6e30a19da54e',
  'akb-person:893bd299b707','akb-person:d05fc2cc24fd','akb-person:b44351c409fd','akb-person:4be98a066377',
  'akb-person:10c4d382c1d4','akb-candidate:g3-watanabe-mayu',
] as const;

const LABEL='2010年薬師寺奉納公演の公式予定出演メンバー';
const roster={groupLabels:[LABEL],groupSize:22,selectableThrough:'2011-01-29'};
const additions:AkbMoment[]=[
  {
    id:YAKUSHIJI_NOTICE,kind:'report',date:'2010-09-26',available:'2010-07-24',
    publiclyKnownFrom:'AKB48官方於2010年7月24日公布薬師寺奉納公演日期、會場、票價及柱の会會員先行抽選條件；演出成員當時尚待後續公告。',
    title:'奈良薬師寺要辦奉納公演：先行抽選有入會日期門檻',
    text:'AKB48官方公告把「薬師寺奉納公演2010『夢の花びらたち』」排在9月26日，17:15開場、18:00開演，地點為奈良・薬師寺大講堂特設舞台。全席指定票價6,800円，已包含800円拝観料；當日拝観時段為8:30至16:30。柱の会會員先行抽選只向7月15日前已完成入會付款者開放，申請需會員號碼及登記生日；成員名單當時仍未公布。',
    sources:['AKB15-S1410'],mode:'news',exposureChance:0.12,
  },
  {
    id:YAKUSHIJI_LINEUP,kind:'report',date:'2010-09-26',available:'2010-09-20',
    publiclyKnownFrom:'AKB48官方於2010年9月20日公布薬師寺奉納公演的22名預定出演者，並保留因體調等情況臨時更改的可能。',
    title:'名單公布：22名預定出演者，你想先認識誰？',
    text:'官方公布22名預定出演者，並提醒名單可能因體調不良等原因臨時更改。這是活動前的計畫名單，不是9月26日最終上台名單。你可以按自己的興趣從22個官方姓名中選一位想多了解，或先看整團安排、延期再選、直接略過；渡辺麻友的中央身份仍保留候選標記，這份來源不另行解決身份紀錄。',
    sources:['AKB15-S1411'],mode:'news',exposureChance:0.13,memberIds:[...YAKUSHIJI_MEMBER_IDS],memberRoster:roster,
  },
  {
    id:YAKUSHIJI_LOGISTICS,kind:'report',date:'2010-09-26',available:'2010-09-25',
    publiclyKnownFrom:'AKB48官方於2010年9月25日公布翌日周邊販售時間、入場條件及薬師寺境內17:00轉換安排。',
    title:'公演前一天：買周邊的時段、票與場地清場各有條件',
    text:'官方公告列出T恤2,500円、手ぬぐい500円、neon stick 1,500円。先行販售排在15:00至17:00，官方亦公布14:00開始排隊；17:15開場後的販售須持公演票。公告要求一般拝観與演唱會場地交接時所有人於17:00前離開境內，並說如來不及可截斷隊伍、商品數量有限。這些是活動前的營運安排，不證明任何玩家排隊、買到周邊或趕上下一段行程。',
    sources:['AKB15-S1412'],mode:'news',exposureChance:0.1,
  },
  {
    id:YAKUSHIJI_EVENT_DAY,kind:'report',date:'2010-09-26',available:'2010-09-26',
    publiclyKnownFrom:'今日は公式事前告知で予定されていた公演日。実施を確認する同時期の終了報告は、この時点の遭遇資料には含まれない。',
    title:'排期上的公演日到了：你今天有空追這條消息嗎？',
    text:'今天是官方預定的公演日期。玩家的上課、工作、輪班、居住地、交通與家庭安排可以決定是否再讀公告、暫時放下或略過；本卡不計抽選結果、請假批准、旅行、入場或台上名單。現有史料在今天以前只證明活動安排，公演確實舉行要等到後來的官方DVD目錄回顧才確認。',
    sources:['AKB15-S1410','AKB15-S1412'],mode:'news',exposureChance:0.06,
  },
  {
    id:YAKUSHIJI_DVD,kind:'report',date:'2011-01-29',available:'2011-01-29',
    publiclyKnownFrom:'AKB48官方DVD目錄標示VOL.06於2011年1月29日發售，並回顧2010年9月26日薬師寺奉納公演已舉行。',
    title:'隔年官方DVD回看：原來薬師寺公演已成為一場完整演出',
    text:'2011年1月29日的官方DVD目錄把120分鐘的AKB48 DVD MAGAZINE VOL.06列為薬師寺奉納公演紀錄，並確認演出於2010年9月26日在薬師寺舉行。目錄列出曲序、making，以及隨機封入五張活動T恤生写真；它沒有公布最終出演者姓名，也不代表你買過或看過DVD。早前只讀過排期的玩家，可以從這份後來的團體回顧補上「演出確實舉行」；新飯亦可直接從DVD目錄認識這一夜。',
    sources:['AKB15-S1413'],mode:'news',exposureChance:0.12,
  },
];
const sourceAdditions=[
  {id:'AKB15-S1410',title:'AKB48官方：薬師寺奉納公演2010「夢の花びらたち」柱の会先行抽選公告',url:'https://www.akb48.co.jp/news/detailpage/3801'},
  {id:'AKB15-S1411',title:'AKB48官方：薬師寺奉納公演「夢の花びらたち」出演メンバー公告',url:'https://www.akb48.co.jp/news/detailpage/5354'},
  {id:'AKB15-S1412',title:'AKB48官方：薬師寺奉納公演2010商品及境內轉場安排',url:'https://www.akb48.co.jp/news/detailpage/5342'},
  {id:'AKB15-S1413',title:'AKB48官方目錄：AKB48 DVD MAGAZINE VOL.06 薬師寺奉納公演',url:'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=193'},
];
const known=new Set(PREVIOUS_SOURCES.map(row=>row.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(row=>!known.has(row.id))];
const ids=new Set(additions.map(row=>row.id));
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(row=>!ids.has(row.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(row=>row.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(row=>row.id===id);
