import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v41';

const additions:AkbMoment[]=[
  {
    id:'akb-2006-skirt-hirari-udx-and-first-tv-report',kind:'report',date:'2006-06-09',available:'2006-06-10',
    publiclyKnownFrom:'AKB48官方staff blog回顧6月4日UDX活動，亦稱6月9日《スカート、ひらり》首次於電視節目曝光；テレビ朝日官方MUSIC STATION檔案列出2006-06-09演出名單包含AKB48。官方blog頁面的精確刊載時間未公開；遊戲次日出卡是模擬接觸設計。',
    availabilityNote:'37人、10時排隊800人以上及1,200人以上參加均是官方staff blog當時的敘述，未獨立核數，不是完整出演名冊、售票人數或unique attendees。官方blog列出Music Fighter 1:05–2:00的節目時間，這只證明公告時段；不單憑該頁宣稱節目如期播出。MUSIC STATION 6月9日名單有AKB48，但該archive沒有列歌曲或個別成員。',
    title:'UDX之後登上電視：《スカート、ひらり》的早期曝光與排練插曲',
    text:'AKB48官方staff blog回望6月4日的UDX活動，稱37人登台，並以官方口徑描述現場排隊及參加規模；文中亦提到Team K成員奥真奈美在排練時緊張的一幕，這是staff記下的單次公開插曲，不代表固定性格或對粉絲的反應。同一篇文章稱6月9日是《スカート、ひらり》首次登上電視節目；テレビ朝日官方檔案亦列出AKB48當晚的MUSIC STATION演出，但沒有歌曲或個別成員名單。blog另列Music Fighter的深夜預定時間，未能證明實際播出或你能收看。這些是不同的公開舞台與媒體節點，不是你的到場或觀看回憶。',
    sources:['AKB15-S529','AKB15-S530'],mode:'news',exposureChance:0.22,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S529',title:'AKB48 Official Blog：ミュージックステーション＆ミュージックファイター',url:'https://ameblo.jp/akihabara48/entry-10013411029.html'},
  {id:'AKB15-S530',title:'テレビ朝日：MUSIC STATION 2006-06-09 broadcast archive',url:'https://www.tv-asahi.co.jp/music/contents/m_lineup/backnumber/?p=66'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
