// Public-name metadata only. These are six sourced generation slices, not the full 1st–22nd roster.
export type AkbMemberRecord={
  id:string;
  nameJa:string;
  generation:number;
  publiclyIntroduced:string;
  identityEvidenceFrom:string;
  publiclyActiveThrough?:string;
  publiclyUnavailableFrom?:string;
  sourceIds:string[];
  verification:'official_public_publication';
};

export const AKB_MEMBERS:readonly AkbMemberRecord[]=[
  {id:'akb-person:c79371a863ff',nameJa:'太田有紀',generation:17,publiclyIntroduced:'2022-05-04',identityEvidenceFrom:'2022-05-31',sourceIds:['AKB14-S09','AKB14-S11'],verification:'official_public_publication'},
  {id:'akb-person:3d03a7010790',nameJa:'小濱心音',generation:17,publiclyIntroduced:'2022-05-04',identityEvidenceFrom:'2022-05-31',sourceIds:['AKB14-S09','AKB14-S11'],verification:'official_public_publication'},
  {id:'akb-person:744aa6a86111',nameJa:'佐藤綺星',generation:17,publiclyIntroduced:'2022-05-04',identityEvidenceFrom:'2022-05-31',sourceIds:['AKB14-S09','AKB14-S11'],verification:'official_public_publication'},
  {id:'akb-person:d5b3b4959336',nameJa:'橋本恵理子',generation:17,publiclyIntroduced:'2022-05-04',identityEvidenceFrom:'2022-05-31',sourceIds:['AKB14-S09','AKB14-S11'],verification:'official_public_publication'},
  {id:'akb-person:0494e5b9b219',nameJa:'長谷川新奈',generation:17,publiclyIntroduced:'2022-05-04',identityEvidenceFrom:'2022-05-31',publiclyActiveThrough:'2022-08-28',sourceIds:['AKB14-S09','AKB14-S11','AKB14-S15'],verification:'official_public_publication'},
  {id:'akb-person:e8904ae495e5',nameJa:'畠山希美',generation:17,publiclyIntroduced:'2022-05-04',identityEvidenceFrom:'2022-05-31',sourceIds:['AKB14-S09','AKB14-S11','AKB14-S13'],verification:'official_public_publication'},
  {id:'akb-person:3755b080ae6a',nameJa:'平田侑希',generation:17,publiclyIntroduced:'2022-05-04',identityEvidenceFrom:'2022-05-31',sourceIds:['AKB14-S09','AKB14-S11','AKB14-S13'],verification:'official_public_publication'},
  {id:'akb-person:ad7b9e9d82c3',nameJa:'布袋百椛',generation:17,publiclyIntroduced:'2022-05-04',identityEvidenceFrom:'2022-05-31',sourceIds:['AKB14-S09','AKB14-S11','AKB14-S13'],verification:'official_public_publication'},
  {id:'akb-person:101878f1d4cc',nameJa:'正鋳真優',generation:17,publiclyIntroduced:'2022-05-04',identityEvidenceFrom:'2022-05-31',sourceIds:['AKB14-S09','AKB14-S11','AKB14-S13'],verification:'official_public_publication'},
  {id:'akb-person:40142935bd0e',nameJa:'水島美結',generation:17,publiclyIntroduced:'2022-05-04',identityEvidenceFrom:'2022-05-31',sourceIds:['AKB14-S09','AKB14-S11','AKB14-S13'],verification:'official_public_publication'},
  {id:'akb-person:40570880cd62',nameJa:'山﨑空',generation:17,publiclyIntroduced:'2022-05-04',identityEvidenceFrom:'2022-05-31',sourceIds:['AKB14-S09','AKB14-S11','AKB14-S13'],verification:'official_public_publication'},
  {id:'akb-person:416ae0480c35',nameJa:'秋山由奈',generation:18,publiclyIntroduced:'2023-04-09',identityEvidenceFrom:'2023-04-27',sourceIds:['AKB14-S25','AKB14-S26','AKB14-S27','AKB14-S42','AKB14-S43'],verification:'official_public_publication'},
  {id:'akb-person:7d0da387c052',nameJa:'新井彩永',generation:18,publiclyIntroduced:'2023-04-09',identityEvidenceFrom:'2023-04-27',sourceIds:['AKB14-S25','AKB14-S26','AKB14-S27','AKB14-S42','AKB14-S43'],verification:'official_public_publication'},
  {id:'akb-person:7a14efe3f42d',nameJa:'工藤華純',generation:18,publiclyIntroduced:'2023-04-09',identityEvidenceFrom:'2023-04-27',sourceIds:['AKB14-S25','AKB14-S26','AKB14-S27','AKB14-S42','AKB14-S43'],verification:'official_public_publication'},
  {id:'akb-person:fb7feb93e20c',nameJa:'久保姫菜乃',generation:18,publiclyIntroduced:'2023-04-09',identityEvidenceFrom:'2023-04-27',sourceIds:['AKB14-S25','AKB14-S26','AKB14-S27','AKB14-S42','AKB14-S43'],verification:'official_public_publication'},
  {id:'akb-person:b338dab0d025',nameJa:'迫由芽実',generation:18,publiclyIntroduced:'2023-04-09',identityEvidenceFrom:'2023-04-27',sourceIds:['AKB14-S25','AKB14-S26','AKB14-S27','AKB14-S42','AKB14-S43'],verification:'official_public_publication'},
  {id:'akb-person:10def5e42822',nameJa:'成田香姫奈',generation:18,publiclyIntroduced:'2023-04-09',identityEvidenceFrom:'2023-04-27',sourceIds:['AKB14-S25','AKB14-S26','AKB14-S27','AKB14-S42','AKB14-S43'],verification:'official_public_publication'},
  {id:'akb-person:21b6ceb35b80',nameJa:'八木愛月',generation:18,publiclyIntroduced:'2023-04-09',identityEvidenceFrom:'2023-04-27',sourceIds:['AKB14-S25','AKB14-S26','AKB14-S27','AKB14-S42','AKB14-S43'],verification:'official_public_publication'},
  {id:'akb-person:0eab45b41303',nameJa:'山口結愛',generation:18,publiclyIntroduced:'2023-04-09',identityEvidenceFrom:'2023-04-27',sourceIds:['AKB14-S25','AKB14-S26','AKB14-S27','AKB14-S42','AKB14-S43'],verification:'official_public_publication'},
  {id:'akb-person:28bfcbda720d',nameJa:'伊藤百花',generation:19,publiclyIntroduced:'2024-03-17',identityEvidenceFrom:'2024-03-18',sourceIds:['AKB14-S30','AKB14-S31','AKB14-S45','AKB14-S44'],verification:'official_public_publication'},
  {id:'akb-person:d0f3a3597bd2',nameJa:'奥本カイリ',generation:19,publiclyIntroduced:'2024-03-17',identityEvidenceFrom:'2024-03-18',sourceIds:['AKB14-S30','AKB14-S31','AKB14-S45'],verification:'official_public_publication'},
  {id:'akb-person:d4a8c7f4f1c5',nameJa:'川村結衣',generation:19,publiclyIntroduced:'2024-03-17',identityEvidenceFrom:'2024-03-18',sourceIds:['AKB14-S30','AKB14-S31','AKB14-S45','AKB14-S44'],verification:'official_public_publication'},
  {id:'akb-person:1eee9d93fdb0',nameJa:'白鳥沙怜',generation:19,publiclyIntroduced:'2024-03-17',identityEvidenceFrom:'2024-03-18',publiclyActiveThrough:'2026-05-31',sourceIds:['AKB14-S30','AKB14-S31','AKB14-S36','AKB14-S37','AKB14-S39','AKB14-S40','AKB14-S45'],verification:'official_public_publication'},
  {id:'akb-person:01a0706a658f',nameJa:'花田藍衣',generation:19,publiclyIntroduced:'2024-03-17',identityEvidenceFrom:'2024-03-18',publiclyActiveThrough:'2026-06-22',publiclyUnavailableFrom:'2026-05-01',sourceIds:['AKB14-S30','AKB14-S31','AKB14-S38','AKB14-S41','AKB14-S45'],verification:'official_public_publication'},
  {id:'akb-person:f28fb45970ac',nameJa:'大賀彩姫',generation:20,publiclyIntroduced:'2024-12-20',identityEvidenceFrom:'2024-12-20',sourceIds:['AKB14-S16','AKB14-S17','AKB14-S18'],verification:'official_public_publication'},
  {id:'akb-person:39bf712d563d',nameJa:'近藤沙樹',generation:20,publiclyIntroduced:'2024-12-20',identityEvidenceFrom:'2024-12-20',sourceIds:['AKB14-S16','AKB14-S17','AKB14-S18'],verification:'official_public_publication'},
  {id:'akb-person:f890e0faef0f',nameJa:'丸山ひなた',generation:20,publiclyIntroduced:'2024-12-20',identityEvidenceFrom:'2024-12-20',sourceIds:['AKB14-S16','AKB14-S17','AKB14-S18'],verification:'official_public_publication'},
  {id:'akb-person:e0988e02ae19',nameJa:'髙橋舞桜',generation:21,publiclyIntroduced:'2025-12-04',identityEvidenceFrom:'2025-12-04',sourceIds:['AKB14-S20','AKB14-S21','AKB14-S22'],verification:'official_public_publication'},
  {id:'akb-person:9db13beb912f',nameJa:'田中沙友利',generation:21,publiclyIntroduced:'2025-12-04',identityEvidenceFrom:'2025-12-04',sourceIds:['AKB14-S20','AKB14-S21','AKB14-S22'],verification:'official_public_publication'},
  {id:'akb-person:b48120dcf245',nameJa:'牧戸愛茉',generation:21,publiclyIntroduced:'2025-12-04',identityEvidenceFrom:'2025-12-04',sourceIds:['AKB14-S20','AKB14-S21','AKB14-S22'],verification:'official_public_publication'},
  {id:'akb-person:27bdb25322f4',nameJa:'森川優',generation:21,publiclyIntroduced:'2025-12-04',identityEvidenceFrom:'2025-12-04',sourceIds:['AKB14-S20','AKB14-S21','AKB14-S22'],verification:'official_public_publication'},
  {id:'akb-person:5489811db7cc',nameJa:'渡邉葵心',generation:21,publiclyIntroduced:'2025-12-04',identityEvidenceFrom:'2025-12-04',sourceIds:['AKB14-S20','AKB14-S21','AKB14-S22'],verification:'official_public_publication'},
  {id:'akb-person:e10c60069e3b',nameJa:'大西ゆな',generation:22,publiclyIntroduced:'2026-09-26',identityEvidenceFrom:'2026-09-26',sourceIds:['AKB14-S02','AKB14-S03','AKB14-S08'],verification:'official_public_publication'},
  {id:'akb-person:1c6d97006275',nameJa:'長谷川百々花',generation:22,publiclyIntroduced:'2026-09-26',identityEvidenceFrom:'2026-09-26',sourceIds:['AKB14-S02','AKB14-S03','AKB14-S08'],verification:'official_public_publication'},
  {id:'akb-person:ae8734a12028',nameJa:'前田衣澄',generation:22,publiclyIntroduced:'2026-09-26',identityEvidenceFrom:'2026-09-26',sourceIds:['AKB14-S02','AKB14-S03','AKB14-S08'],verification:'official_public_publication'},
  {id:'akb-person:9d362b4afb6c',nameJa:'山内利乃明',generation:22,publiclyIntroduced:'2026-09-26',identityEvidenceFrom:'2026-09-26',sourceIds:['AKB14-S02','AKB14-S03','AKB14-S08'],verification:'official_public_publication'},
];

export const akbMember=(id:string)=>AKB_MEMBERS.find(member=>member.id===id);
