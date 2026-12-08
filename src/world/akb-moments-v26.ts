// H685: enrich the existing Team B first-stage moment with one eyewitness report.
// The story is available the following game-day to avoid same-day time-order ambiguity.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v25';

const MOMENT_ID='team-b-first-stage-2007';
const TEAM_B_MEMBER_IDS=[
  'akb-person:9c9a05fc7050','akb-person:5b8b5d01ccba','akb-person:e339e66c49e4','akb-person:d05fc2cc24fd',
  'akb-person:f1ddb5551ebd','akb-candidate:g3-kikuchi-ayaka','akb-person:4f08340fc3c6','akb-person:46bb449f25c1',
  'akb-person:d1345d339665','akb-person:fcb20afe6315','akb-person:faa9bdd8be7b','akb-person:4d0591b9bcdb',
  'akb-person:c04e8fb0f5f1','akb-person:a899b22c255e','akb-person:076ca1ab0705','akb-candidate:g3-watanabe-mayu',
];
const sourceLinks=[
  {id:'AKB15-S325',title:'AKB48 Official Blog：48人體制與Team B舞台出道（2007-04-08）',url:'https://ameblo.jp/akihabara48/entry-10030234305.html'},
  {id:'AKB15-S326',title:'AKB48官方Stage Archive：「青春ガールズ」公演期間與收錄名單',url:'https://www.akb48.co.jp/studio_recordings_collection/b1/index.php'},
  {id:'AKB15-S327',title:'AKB48＠メモリスト：同期觀演報告「チームＢファースト公演ゲネプロ」',url:'https://akb48.blog.fc2.com/blog-entry-487.html'},
];
const sourceIds=new Set(sourceLinks.map(source=>source.id));

const moments:AkbMoment[]=PREVIOUS_MOMENTS.map(moment=>{
  if(moment.id!==MOMENT_ID)return moment;
  const onlineReport={...moment};
  delete onlineReport.audiencePrefectures;
  return {
    ...onlineReport,
    available:'2007-04-09',date:'2007-04-08',publiclyKnownFrom:'AKB48＠メモリスト頁標示2007-04-08 17:23 JST；同日官方Blog JSON-LD為17:28:17 JST。遊戲按日呈現，翌日才顯示合併資料。',closes:'2007-07-12',
    title:'「青春ガールズ」初日記錄：一位觀眾留下Team B的名字',
    text:'2007年4月8日，一位觀演者在同日文章中以「チームＢファースト公演ゲネプロ」為題，記下抽選約12:50開始、13:02開演，並在演出／MC記錄中點出16位表演者。AKB48 Official Blog在17:28:17 JST把同日稱為Team B的「ステージデビュー」；現行官方公演檔案列出《青春ガールズ》公演期間為2007-04-08至2007-10-02及16位錄音成員，但錄音名單不單獨證明首日出演。官方與目擊者對當日用詞不同，保留差異。這是一篇觀眾的報告，不代表一般入場規則、全場共同感受、你本人到場或16人整段在籍。你可花時間讀報告、等熟悉後看這份事件限定姓名表，或只記下劇場新隊伍的消息。',
    sources:['AKB15-S325','AKB15-S326','AKB15-S327'],memberIds:TEAM_B_MEMBER_IDS,
  };
});

export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sourceLinks];
export const AKB_MOMENTS:readonly AkbMoment[]=moments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
