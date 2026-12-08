import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v55';

const HONG_KONG_ELECTION='akb48-hong-kong-selection-election-2011-06-10';
const additions:AkbMoment[]=[
  {
    id:HONG_KONG_ELECTION,kind:'report',date:'2011-06-10',available:'2011-06-12',
    publiclyKnownFrom:'AKB48官方結果頁日期為2011-06-12，並寫開票活動於6月10日舉行；日刊スポーツ同為6月12日刊出，報道稱結果於6月11日公布。遊戲於有來源頁可核的6月12日提供可選閱讀。',
    availabilityNote:'這是獨立的香港地域選舉結果，不併入日本6月9日第3回選抜総選挙有效票。官方前三名為前田敦子156票、渡辺麻友87票、大島優子84票；1,045總票只由日刊スポーツ報道。官方頁公布的排名票數與報道總數相差32票，原因未知。報道提及香港官方店販售附特別投票權的《Everyday、カチューシャ》，但沒有給出票數換算、購買／投票資格或價格。',
    title:'香港也有一張自己的榜：本地選舉結果公布',
    text:'AKB48官方頁公布「香港選抜総選挙」結果：開票活動在6月10日舉行，前田敦子、渡辺麻友、大島優子列前三。日刊スポーツ於6月12日報道，結果前一天公布，香港合計1,045票，並說這些票不計入日本6月9日總選舉有效票。這是一場地域分開的投票，不能把兩張榜合併。報道另提及當地官方店出售附特別投票權的《Everyday、カチューシャ》；每張唱片附幾票、投票資格和價格都沒有在這兩篇來源中交代。官方排名票數加總與1,045的差額仍未解釋。',
    sources:['AKB15-S576','AKB15-S577'],mode:'news',exposureChance:0.24,
  }
];
const addedIds=new Set(additions.map(moment=>moment.id));
const sourceAdditions=[
  {id:'AKB15-S576',title:'AKB48官方ニュース：香港選抜総選挙結果発表',url:'https://www.akb48.co.jp/news/detailpage/4752'},
  {id:'AKB15-S577',title:'日刊スポーツ：前田敦子香港でも１位 渡辺麻友が２位',url:'https://www.nikkansports.com/entertainment/news/p-et-tp0-20110612-789309.html'},
];
const sourceIds=new Set(PREVIOUS_SOURCES.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(source=>!sourceIds.has(source.id))];
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
