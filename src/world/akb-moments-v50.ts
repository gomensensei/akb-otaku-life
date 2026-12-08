import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v49';
const KOHAKU_REPORT='akb-2008-nhk-hall-mynavi-redwhite-context-report';
const KOHAKU_ABSENCE='akb-2008-kohaku-53-act-lineup-akb-absence-report';
const KOHAKU_NEWYEAR='akb-2010-kohaku-member-authored-new-year-recap';
const additions:AkbMoment[]=[
 {id:KOHAKU_REPORT,kind:'report',date:'2008-11-23',available:'2008-11-24',publiclyKnownFrom:'マイナビニュース於2008-11-24 11:30 JST報道前一日NHK Hall演出；11月24日為本作模擬接觸日。',availabilityNote:'89人、33曲是該媒體報稱；12個照片說明姓名只屬該張照片，五位畢業成員最後舞台已有獨立topic。報道引述的紅白願望不是正式出場通知或全體粉絲心聲。',title:'NHK Hall：新聞記下AKB48與SKE48的89人舞台',text:'マイナビニュース於11月24日報道前一日NHK Hall演出，稱AKB48與從名古屋前來的SKE48成員合計89人、演出33曲。報道照片說明列出12位成員；不等於89人完整名冊或逐曲出演表。報道亦把這場演出與再次登上紅白的期待連在一起，並引述成員當時的公開發言；那不是確定入選消息、全體粉絲反應或你的現場記憶。'+ '如果你當時只能讀消息、忙於課業／工作，或從別的地區稍後才接觸，這些都是不同的玩家路徑。',sources:['AKB15-S569'],memberIds:['akb-person:58aae5951bd8','akb-person:69638ebca3fb','akb-person:6df6b6046973','akb-person:d49b6f930135','akb-candidate:g3-watanabe-mayu','akb-person:b74d55ad9b06','akb-person:fa184c895afe','akb-person:6e30a19da54e','akb-person:d6bade0931c7','akb-person:1cf17106cc30'],mode:'news',exposureChance:0.26},
 {id:KOHAKU_ABSENCE,kind:'report',date:'2008-11-25',available:'2008-11-26',publiclyKnownFrom:'日刊スポーツ報道名單於11月25日公布；マイナビニュース於11月26日刊出可讀的53組完整名單。',availabilityNote:'AKB48不在公開名單只說明未列入名單；來源不說原因、內部決策或成員／粉絲共同感受。11月26日為本作模擬接觸日，不聲稱每個地區同日看見。',title:'第59回紅白的53組名單刊出：沒有AKB48',text:'同期報道確認第59回紅白的53組名單在11月25日公布；翌日刊出的マイナビニュース完整名單沒有AKB48。這只能確認AKB48不在公開出場名單，不能推測原因、誰作了甚麼決定，或成員與粉絲都怎樣感受。你可以覺得有點失望、只記錄名單、當時不認識AKB48，或完全沒有看到這篇消息。',sources:['AKB15-S496','AKB15-S497'],mode:'news',exposureChance:0.28},
 {id:KOHAKU_NEWYEAR,kind:'report',date:'2009-12-31',available:'2010-01-01',publiclyKnownFrom:'AKB48官方網站於2010-01-01刊出9期研究生高松恵理署名的新年網誌；該日為本作模擬接觸日。',availabilityNote:'作者回顧前一日演出、點出《RIVERサプライズ！紅白Remix》並寫研究生參與《涙サプライズ！》；文章不是完整出演名單，也不證明玩家看過播送。',title:'元旦網誌回望紅白：研究生也參與一首驚喜曲',text:'AKB48官方網站於2010年元旦刊出9期研究生高松恵理署名的網誌，回顧前一晚紅白舞台，提到《RIVERサプライズ！紅白Remix》，並說研究生亦參與《涙サプライズ！》。這是成員署名的公開網誌內容，不是完整上台名單；你可以看過直播、只在翌日讀到、稍後才認識這段演出，或完全略過。',sources:['AKB15-S499'],mode:'news',exposureChance:0.2}
];
const added=new Set(additions.map(x=>x.id));
export const AKB_MOMENT_SOURCES=PREVIOUS_SOURCES;
const all:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(m=>!added.has(m.id)),...additions];
export const AKB_MOMENTS:readonly AkbMoment[]=[...all].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(m=>m.id===id);
