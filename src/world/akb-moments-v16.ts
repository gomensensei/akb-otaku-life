// H664: add one mandatory, publisher-sourced member publication topic; v15 stays frozen.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v15';
export type {AkbMoment};

export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,
  {id:'AKB15-S2312',title:'集英社書誌：篠田麻里子写真集「麻里子」（2010-07-02發售）',url:'https://www.shueisha.co.jp/books/items/contents.html?isbn=978-4-08-780570-3'},
];

const moments:AkbMoment[]=[...PREVIOUS_MOMENTS,
  {id:'akb-2010-shinoda-mariko-photobook-release',kind:'report',available:'2010-07-02',date:'2010-07-02',title:'篠田麻里子個人写真集《麻里子》發售',text:'集英社現行書目列明，AKB48篠田麻里子個人写真集《麻里子》紙版於2010年7月2日發售，ISBN 978-4-08-780570-3。本作以發售日作為你可能遇到這項公開作品消息的情境時間；該書目頁沒有交代最初公告何時刊出，所以不代表你當日必定看見、所在地書店有貨、已購買或曾接觸成員。你可以先留意篠田麻里子這項個人作品、記下書名、花時間了解公開書目，或讓消息掠過。',sources:['AKB15-S2312'],mode:'news',memberIds:['akb-person:fa184c895afe']},
];

export const AKB_MOMENTS:readonly AkbMoment[]=moments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(x=>x.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(x=>x.id===id);
