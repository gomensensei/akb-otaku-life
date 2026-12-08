// H693: turn the 2009 first-election campaign and dated media checkpoints into optional encounters.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v33';

const additions:AkbMoment[]=[
  {
    id:'akb-2009-election-appeal-comment-program-announced',kind:'report',date:'2009-05-13',available:'2009-05-14',
    publiclyKnownFrom:'AKB48官方Blog於2009年5月13日21:46 JST刊出第13張單曲選拔總選舉公告；遊戲以5月14日作日級曝光。',
    availabilityNote:'公告列出投票資格途徑、政見影片安排與預定投票期；這是玩家讀到公告，不代表持有會員資格、購買CD、登記DMM或投票。',
    title:'先看規則，再決定追不追：第13張單曲總選舉公告',
    text:'2009年5月，AKB48官方公布第13張單曲選拔總選舉的投票資格與政見影片安排。公告列出《涙サプライズ！》通常盤、柱の会、有料AKB48 Mobile及AKB48 LIVE!! ON DEMAND月額會員等資格；劇場盤不附投票權。投票期間當時仍以6月23日至7月7日「予定」公布。你可以只讀規則、記下時間，或因課堂、輪班、家中安排而先放過。',
    sources:['AKB15-S507'],mode:'news',exposureChance:0.18,
  },
  {
    id:'akb-2009-election-first-ranked-snapshot',kind:'report',date:'2009-06-24',available:'2009-06-25',
    publiclyKnownFrom:'AKB48官方Blog於6月24日公告速報已在劇場公布；遊戲翌日呈現。官方頁中的順位圖片未在本卡轉錄。',
    availabilityNote:'這是投票期間的第一張速報消息，不是最終結果。同期Natalie頁面本次無法重開，故不採用其逐名順位。',
    title:'投票期間的第一張快照：速報公布',
    text:'官方Blog說明，6月24日分的開票速報剛在劇場公布。這個時間點讓選舉突然有了第一張公開計分板；但本卡只保留「速報已公布」與日期，不重列未能重新核對的順位，也不表示你在劇場或已投票。你可以讀公告、把速報日期留在自己的時間線，或繼續忙眼前的生活。',
    sources:['AKB15-S510'],mode:'news',exposureChance:0.18,
  },
  {
    id:'akb-2009-election-interim-ranked-snapshot',kind:'report',date:'2009-07-01',available:'2009-07-02',
    publiclyKnownFrom:'保存的官方Blog來源紀錄把此頁列為2009年7月1日中間結果公告；該頁本輪未能直開，故只使用公告存在及日期，不重列順位。',
    availabilityNote:'7月1日的中間結果是另一個資訊節點；本輪未能重開官方頁或Natalie同期報道，故不採用逐名順位、排名變動或剩餘票數。',
    title:'距離截止日更近一步：中間結果公告',
    text:'你又遇到一則選舉進度消息：保存的官方來源紀錄標示，AKB48官方Blog於7月1日公布中間結果。第一輪速報、這次中間更新與最後開票是不同時間點；目前只記錄中間結果曾被公告，不替未能重新核對的名單補上排名。若你之前錯過速報，這也可以是你第一次留意這場投票。',
    sources:['AKB15-S512'],mode:'news',exposureChance:0.17,
  },
  {
    id:'akb-2009-senbatsu-election-results',kind:'report',date:'2009-07-08',available:'2009-07-09',
    publiclyKnownFrom:'日刊スポーツ於2009年7月8日20:59 JST報道開票結果；遊戲以翌日作日級曝光。',
    availabilityNote:'報道列出前12名的媒體選拔、21名主曲選拔及22至30名c/w曲位置；這是2009年當次規則，不能外推至其他年份或選舉。',
    title:'第一屆開票夜：一張最終名單，也是一段青春的記憶',
    text:'日刊スポーツ報道，2009年7月8日舉行第1回「AKB48選抜総選挙」開票。報道列前12名為媒體選拔、前21名共同演唱主曲，22至30名演唱c/w曲；榜首為前田敦子，其次大島優子、篠田麻里子。那是當年採用的分組規則與報道結果，不是日後每屆都相同的制度。你可以看完整理、保存開票日，或把這場選舉留在別人的回憶裡。',
    sources:['AKB15-S387'],mode:'news',exposureChance:0.2,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S507',title:'AKB48 Official Blog：第13張單曲選拔總選舉公告',url:'https://ameblo.jp/akihabara48/entry-10260244797.html'},
  {id:'AKB15-S510',title:'AKB48 Official Blog：速報公告',url:'https://ameblo.jp/akihabara48/entry-10286819041.html'},
  {id:'AKB15-S512',title:'AKB48 Official Blog：中間結果公告（本輪未能重開）',url:'https://ameblo.jp/akihabara48/entry-10291344201.html'},
  {id:'AKB15-S387',title:'日刊スポーツ：第1回選抜総選挙開票報道',url:'https://www.nikkansports.com/entertainment/news/f-et-tp0-20090708-515854.html'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
