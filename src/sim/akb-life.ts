import { hasStoryJournal } from './journal-editions';
import { concertPage } from './concert-diary';
import {draw} from './random';
import {travelTier,placeName} from './geography';
import {AKB_MOMENTS,akbMoment,DECEMBER_2026_ANNOUNCEMENT,DECEMBER_2026_RECOLLECTION,DECEMBER_2026_SOURCE,SIMULATION_END,THEATER13_NOTICE,THEATER13_STREAM,THEATER13_AS_RUN,THEATER13_HANDOVER,THEATER13_PROMOTIONS,THEATER13_MOMENTS,STAGE_HANDOVER_ANNOUNCEMENT,STAGE_HANDOVER_STREAM_INDEX,STAGE_HANDOVER_MOMENTS,REQUEST_HOUR_VOTE_WINDOW,REQUEST_HOUR_CINEMA,REQUEST_HOUR_RESULTS,REQUEST_HOUR_MOMENTS,EARLY_THEATER_REHEARSAL_INVITATION,EARLY_THEATER_REHEARSAL_POSTPONEMENT,HIMAWARI_2007_YEAR_END_FINAL_SHOW,THEATER8_ANNIVERSARY_REPORT,THEATER8_DMM_REVIVAL,THEATER8_MOMENTS} from '../world/akb-moments-v108';
import {HEART_ELEKI_FIRST_PERFORMANCE,HEART_ELEKI_SINGLE_RELEASE,SAYONARA_CRAWL_FIRST_LINEUP,SAYONARA_CRAWL_RELEASE} from '../world/akb-moments-v87';
import {TAKAHASHI_GRADUATION_VIDEO_RELEASE} from '../world/akb-moments-v107';
import {KFC_ELECTION_FINAL,KFC_32ND_SINGLE_RELEASE,KFC_32ND_SELECTION_NAMES} from '../world/akb-moments-v88';
import {TEAM8_PROJECT_ANNOUNCEMENT,TEAM8_FIRST_REVEAL} from '../world/akb-moments-v89';
import {SIXTEENTH_ANNIVERSARY_REVEAL,SIXTEENTH_OFFICIAL_ROSTER} from '../world/akb-moments-v90';
import {TEAM8_THIRD_TICKET_NOTICE,TEAM8_THIRD_SSA_REPORT,TEAM8_THIRD_THEATER_REPORT,TEAM8_THIRD_MOMENTS} from '../world/akb-moments-v91';
import {CENTER_EXAM_NOTICE,CENTER_EXAM_RESULTS,CENTER_EXAM_SONG,CENTER_EXAM_MOMENTS} from '../world/akb-moments-v92';
import {IDOL_SHUGYO_NOTICE,IDOL_SHUGYO_FIRST_DAY,IDOL_SHUGYO_MOMENTS} from '../world/akb-moments-v93';
import {BEGINNER_RECORD_AWARD_NOMINATION,BEGINNER_RECORD_AWARD_RESULT,FLYING_GET_RECORD_AWARD_RESULT,RECORD_AWARD_MOMENTS} from '../world/akb-moments-v72';
import {KFC_32ND_ELECTION_TOP_THREE} from '../world/akb-moments-v107';
import {KASHIWAGI_SHORTCAKE_RELEASE,KASHIWAGI_BIRTHDAY_WEDDING_RELEASE,KASHIWAGI_SHORTCAKE_CHART_NOTICE,KASHIWAGI_SOLO_LIVE_BLURAY_RELEASE,KASHIWAGI_2016_FIRST_TOUR} from '../world/akb-moments-v80';
import {YAKUSHIJI_NOTICE,YAKUSHIJI_LINEUP,YAKUSHIJI_LOGISTICS,YAKUSHIJI_EVENT_DAY,YAKUSHIJI_DVD,YAKUSHIJI_MOMENTS} from '../world/akb-moments-v70';
import {AKI_MATSURI_DAY,AKI_MATSURI_RECAP,AKI_MATSURI_MOMENTS} from '../world/akb-moments-v71';
import {TEAM_B_WAITING_ANNOUNCEMENT,TEAM_B_WAITING_LINEUP,TEAM_B_WAITING_OPENING_DAY,TEAM_B_WAITING_NAMING,TEAM_B_WAITING_MOMENTS} from '../world/akb-moments-v69';
import {AKBINGO_OHORI_START,AKBINGO_REGIONAL_NOTE,AKBINGO_OHORI_OCT08,AKBINGO_OHORI_OCT15,AKBINGO_RETROSPECTIVE_2019,AKBINGO_2008_MOMENTS} from '../world/akb-moments-v68';
import {BINGO_SHIBUYA_NOTICE,BINGO_SHIBUYA_RESULT_WINDOW,BINGO_SHIBUYA_EVENT_DAY,BINGO_SHIBUYA_MOMENTS} from '../world/akb-moments-v67';
import {DAREKA_NOTICE,DAREKA_THEATER_REPORT,DAREKA_MOMENTS} from '../world/akb-moments-v66';
import {NAGAOKA_NOTICE,NAGAOKA_REPORT,NAGAOKA_MOMENTS} from '../world/akb-moments-v65';
import {UZA_FUKUOKA_NOTICE,UZA_FUKUOKA_UPDATE,UZA_FUKUOKA_MOMENTS} from '../world/akb-moments-v64';
import type {AkbMoment} from '../world/akb-moments-v12';
import {SEIBU_DOME_NOTICE,SEIBU_DOME_OVERSEAS,SEIBU_DOME_GUIDE,SEIBU_DOME_DAY1,SEIBU_DOME_TEAM4,SEIBU_DOME_FINAL} from '../world/akb-moments-v58';
import {OKINAWA_ANNIVERSARY_NOTICE,OKINAWA_TICKET_NOTICE,OKINAWA_SCHEDULE_UPDATE,OKINAWA_DAY1_REPORT,OKINAWA_DAY2_REPORT,TEAM8_OKINAWA_MOMENTS} from '../world/akb-moments-v59';
import {DRAFT3_METHOD,DRAFT3_RESULT,DRAFT3_MOMENTS} from '../world/akb-moments-v60';
import {NAEBA_TOUR_RETROSPECTIVE,NAEBA_TOUR_MOMENTS} from '../world/akb-moments-v61';
import {ASIA_FESTIVAL_ANNOUNCEMENT,ASIA_FESTIVAL_TP_UPDATE,ASIA_FESTIVAL_AFTERPARTY,ASIA_FESTIVAL_LINEUP,ASIA_FESTIVAL_MOMENTS} from '../world/akb-moments-v62';
import {BEGINNER_PV_RUMOR,BEGINNER_PV_RELEASE,BEGINNER_PV_CHART,BEGINNER_PV_MOMENTS} from '../world/akb-moments-v63';
import {NAEBA_TOUR_NOTICE,ASIA_FESTIVAL_REPORT,akbMember,eventRosterConfigFor,eventRosterFor,eventScopeFor,type EventRosterConfig,DRAFT3_REPORTED_MEMBER_IDS,NAEBA_PLANNED_MEMBER_IDS} from '../world/akb-members-v52';
import {AKB_CONCERT_SCHEDULE_OVERRIDES} from '../world/akb-concert-schedules-v05';
import {hasJapaneseAudience,meetAtVenue} from './venue-neighbours';
import type {State,Choice,Pending,LogEntry} from './engine';

// Original game assumptions. No official ticket odds, wages, prices or actual performance calendar.
export const AKB_RULES={singleChance:0.04,domeChance:0.12,anniversaryChance:0.08,maxDates:20,maxSelectableSessions:8,applicationHoursPerFour:1,theaterTicket:3,domeTicket:12,streamSingleTicket:4,streamPassTicket:10,newsWindowDays:95,echoMonths:12,planningCooldown:3,memberSuggestionThreshold:12,memberSuggestionWideThreshold:30,quickNoteInterest:2,tourYouthSupport:55} as const;
export type Pool={id:string;title:string;kind:'theater'|'concert';eventMonth:string;dates:number;chance:number;ticket:number;travel:number;hours:number;leave:number;sources:string[];moment?:string;opens?:string;closes?:string;schedule?:string[];sessionLabels?:Record<string,string>;ticketPriceJpy?:number;planningNote?:string};
export type FanMemory={id:string;observed:string;response:string;echoed:boolean;recollection?:string};
export type DrawRecord={pool:Pool;appliedAt:string;count:number;wins:number;resolved:boolean;status:'lost'|'offered'|'reserved'|'declined';wonDates?:string[];selectedDates?:string[];phase?:'primary'|'waitlist';waitlistRegistered?:boolean;resultDate?:string};
export type Booking={pool:Pool;paid:number;bookedAt:string;eventDate?:string};
export type MemberFocus={memberId:string;firstNotedAt:string;moments:string[]};
export type DeferredMemberRoster={momentId:string;deferredAt:string;interestAtDeferral:number;memoryCountAtDeferral:number};
export type AkbLife={seen:string[];memories:FanMemory[];cds:string[];modeledBudgetChoices?:string[];draws:DrawRecord[];scheduled:{pool:Pool;count:number;submitAt:string;preparedAt:string;dates?:string[];resultDate?:string;phase?:'primary'|'waitlist';waitlistRegistered?:boolean}|null;monthAdvanceFrom?:string;monthAdvanceUntil?:string;booking:Booking|null;visits:{id:string;date:string;kind:string}[];missed:string[];lastPlan:string|null;lastProject:string|null;projects:string[];memberFocus?:MemberFocus[];deferredMemberRosters?:DeferredMemberRoster[]};
export type AkbAction={type:'react';id:string;response:'note'|'listen'|'buy'|'ignore'|'plan'|'theater8-report-read'|'theater8-report-save'|'theater8-report-pass'|'theater8-archive-check'|'theater8-archive-save'|'theater8-archive-pass'|'dance'|'ticket-check'|'weather-check'|'cancel-check'|'national-dvd-budget-check'|'national-dvd-defer'|'national-dvd-package-compare'|'national-dvd-venue-check'|'national-dvd-release-pass'|'national-dvd-model-purchase'|'election-candidate-read'|'election-count-note'|'election-route-check'|'election-route-defer'|'election-broadcast-check'|'election-broadcast-defer'|'election-hakata-check'|'election-hakata-pass'|'election-results-note'|'election-speech-note'|'election-results-brief'|'election-points-compare'|'election-points-note'|'kokoro-staff-read'|'kokoro-staff-dance'|'kokoro-staff-pass'|'kokoro-award-terms-check'|'kokoro-award-project-plan'|'kokoro-award-pass'|'kokoro-chart-read'|'kokoro-chart-note'|'kokoro-chart-pass'|'heart-eleki-lineup-note'|'heart-eleki-center-note'|'heart-eleki-defer'|'heart-eleki-pass'|'sayonara-roster-note'|'sayonara-crossgroup-note'|'sayonara-defer'|'sayonara-pass'|'kfc-lineup-read'|'kfc-lineup-defer'|'kfc-lineup-pass'|'kfc-results-read'|'kfc-results-save'|'kfc-results-pass'|'team8-project-read'|'team8-project-watch'|'team8-project-pass'|'team8-anniversary-read'|'team8-anniversary-note'|'team8-anniversary-center-note'|'team8-anniversary-save'|'team8-anniversary-pass'|'16th-reveal-report-read'|'16th-reveal-taguchi-note'|'16th-reveal-sister-note'|'16th-reveal-save'|'16th-reveal-pass'|'team8-third-ticket-read'|'team8-third-ticket-plan'|'team8-third-ticket-save'|'team8-third-ticket-pass'|'team8-third-ssa-read'|'team8-third-ssa-stage-note'|'team8-third-ssa-booth-note'|'team8-third-ssa-save'|'team8-third-ssa-pass'|'team8-third-theater-read'|'team8-third-theater-noda-note'|'team8-third-theater-save'|'team8-third-theater-pass'|'center-exam-notice-read'|'center-exam-notice-calendar'|'center-exam-notice-save'|'center-exam-notice-pass'|'center-exam-results-read'|'center-exam-results-compare'|'center-exam-results-save'|'center-exam-results-pass'|'center-exam-song-credit'|'center-exam-song-save'|'center-exam-song-pass'|'teacher-sales-record-read'|'teacher-sales-record-sequence'|'teacher-sales-record-discuss'|'teacher-sales-record-save'|'teacher-sales-record-pass'|'takahashi-video-save'|'oricon-half-read'|'oricon-half-compare'|'oricon-half-save'|'oricon-half-pass'|'oricon-annual-read'|'oricon-annual-dance-note'|'oricon-annual-save'|'oricon-annual-pass'|'idol-shugyo-notice-read'|'idol-shugyo-ticket-terms'|'idol-shugyo-notice-save'|'idol-shugyo-notice-pass'|'idol-shugyo-stage-read'|'idol-shugyo-kashiwagi-note'|'idol-shugyo-yahagi-note'|'idol-shugyo-stage-save'|'idol-shugyo-stage-pass'|'theater13-notice-read'|'theater13-notice-calendar'|'theater13-notice-save'|'theater13-notice-pass'|'theater13-stream-terms'|'theater13-stream-save'|'theater13-stream-pass'|'theater13-report-read'|'theater13-report-setlist'|'theater13-report-save'|'theater13-report-pass'|'theater13-promotions-read'|'theater13-promotions-save'|'theater13-promotions-pass'|'theater13-handover-read'|'theater13-handover-reflect'|'theater13-handover-save'|'theater13-handover-pass'|'local-attend'|'local-check'|'local-plan'|'broadcast-check'|'broadcast-watch'|'fan-video-watch'|'fan-video-share'|'regional-tv-check'|'regional-tv-watch'|'regional-tv-followup-read'|'team-b-report-read'|'team-b-beijing-headline-read'|'team-b-beijing-headline-save'|'team-b-beijing-detail-read'|'theater-1000-report-read'|'theater-1000-save'|'ske-project-read'|'ske-project-save'|'nemousu-preview-read'|'nemousu-access-check'|'nemousu-dvd-read'|'nemousu-dvd-save'|'election-read'|'election-save'|'river-report-read'|'river-report-save'|'river-tour-read'|'river-tour-save'|'paris-expo-report-read'|'paris-expo-report-save'|'kagekidan-schedule-read'|'kagekidan-schedule-save-a'|'kagekidan-schedule-save-b'|'kagekidan-schedule-compare'|'kagekidan-pia-read'|'kagekidan-pia-save'|'kagekidan-diary-read'|'kagekidan-diary-save'|'budokan-first-read'|'budokan-first-save'|'budokan-wowow-read'|'budokan-wowow-calendar'|'budokan-wowow-save'|'team-shuffle-read'|'team-shuffle-save'|'team-k-reset-read'|'team-k-reset-save'|'team-b-stage-read'|'team-b-stage-save'|'team-a-stage-read'|'team-a-stage-save'|'team-a-osaka-read'|'team-a-osaka-save'|'june2006-week-read'|'june2006-week-save'|'uemura-full-read'|'uemura-date-only'|'uemura-career-read'|'team-k-first-day-read'|'team-k-first-day-save'|'team-k-seating-read'|'team-k-seating-save'|'team-k-finale-read'|'team-k-finale-save'|'hanayashiki-notice-read'|'hanayashiki-notice-save'|'hanayashiki-report-read'|'hanayashiki-report-save'|'regional-tour-offer-read'|'regional-tour-offer-save'|'regional-tour-report-read'|'regional-tour-report-save'|'anison-notice-read'|'anison-notice-save'|'anison-attendee-read'|'anison-attendee-save'|'anison-media-read'|'anison-media-save'|'reqhour-ranking-read'|'reqhour-ranking-save'|'reqhour-product-read'|'reqhour-product-save'|'reqhour-dvd-order'|'reqhour-photobook-order'|'reqhour-early-box-order'|'reqhour-retro-read'|'reqhour-retro-save'|'kohaku-report-read'|'kohaku-report-save'|'kohaku-absence-read'|'kohaku-absence-save'|'kohaku-newyear-read'|'kohaku-newyear-save'|'heavy-release-read'|'heavy-release-save'|'heavy-chart-read'|'heavy-chart-save'|'janken-notice-read'|'janken-notice-save'|'janken-result-read'|'janken-result-save'|'chance-release-read'|'chance-release-save'|'chance-chart-read'|'chance-chart-save'|'radio-special-read'|'radio-morning-save'|'radio-evening-save'|'akb600sec-notice-read'|'akb600sec-notice-save'|'akb600sec-july12-read'|'akb600sec-july12-save'|'hk-election-read'|'hk-election-save'|'hk-election-compare'|'nmb-notice-read'|'nmb-notice-save'|'nmb-notice-compare'|'nmb-report-read'|'nmb-report-save'|'seibu-notice-read'|'seibu-notice-save'|'seibu-notice-compare'|'seibu-overseas-read'|'seibu-overseas-save'|'seibu-overseas-check'|'seibu-guide-read'|'seibu-guide-save'|'seibu-guide-compare'|'seibu-day1-read'|'seibu-day1-save'|'seibu-day1-compare'|'seibu-team4-read'|'seibu-team4-save'|'seibu-team4-compare'|'seibu-final-read'|'seibu-final-save'|'seibu-final-compare'|'team8-okinawa-notice-read'|'team8-okinawa-notice-save'|'team8-okinawa-ticket-read'|'team8-okinawa-ticket-save'|'team8-okinawa-route-read'|'team8-okinawa-route-save'|'team8-okinawa-day1-read'|'team8-okinawa-day1-save'|'team8-okinawa-day2-read'|'team8-okinawa-day2-save'|'draft3-method-read'|'draft3-method-save'|'draft3-result-read'|'draft3-yahagi-follow'|'draft3-kobayashi-follow'|'draft3-result-save'|'naeba-notice-read'|'naeba-notice-save'|'naeba-budget-check'|'naeba-retro-read'|'naeba-retro-compare'|'naeba-retro-save'|'asiafest-notice-read'|'asiafest-notice-save'|'asiafest-notice-plan'|'asiafest-tp-cancel-read'|'asiafest-tp-cancel-save'|'asiafest-afterparty-read'|'asiafest-afterparty-compare'|'asiafest-lineup-read'|'asiafest-lineup-save'|'asiafest-report-read'|'asiafest-report-compare'|'asiafest-report-save'|'beginner-pv-rumor-read'|'beginner-pv-rumor-save'|'beginner-pv-version-read'|'beginner-pv-version-compare'|'beginner-pv-version-save'|'beginner-pv-chart-read'|'beginner-pv-chart-compare'|'beginner-pv-chart-save'|'uza-fukuoka-read'|'uza-fukuoka-calendar'|'uza-fukuoka-lanes-read'|'uza-fukuoka-lanes-compare'|'uza-fukuoka-lanes-save'|'nagaoka-notice-read'|'nagaoka-date-plan'|'nagaoka-report-read'|'nagaoka-report-compare'|'nagaoka-report-save'|'dareka-notice-read'|'dareka-tee-budget-check'|'dareka-theater-report-read'|'dareka-stream-check'|'dareka-report-save'|'bingo-notice-read'|'bingo-budget-check'|'bingo-notice-save'|'bingo-window-read'|'bingo-window-save'|'bingo-eventday-read'|'bingo-eventday-compare'|'bingo-eventday-save'|'akbingo08-start-read'|'akbingo08-start-save'|'akbingo08-watch-route'|'akbingo08-region-read'|'akbingo08-region-compare'|'akbingo08-region-save'|'akbingo08-oct08-read'|'akbingo08-oct08-save'|'akbingo08-oct15-read'|'akbingo08-oct15-save'|'akbingo19-retro-read'|'akbingo19-retro-compare'|'akbingo19-retro-save'|'team-b-waiting-system-read'|'team-b-waiting-system-compare'|'team-b-waiting-system-save'|'team-b-waiting-lineup-read'|'team-b-waiting-lineup-compare'|'team-b-waiting-lineup-save'|'team-b-waiting-opening-recheck'|'team-b-waiting-opening-reflect'|'team-b-waiting-opening-save'|'team-b-waiting-name-read'|'team-b-waiting-name-compare'|'team-b-waiting-name-save'|'yakushiji-notice-read'|'yakushiji-notice-calendar'|'yakushiji-notice-save'|'yakushiji-lineup-read'|'yakushiji-lineup-calendar'|'yakushiji-lineup-save'|'yakushiji-logistics-read'|'yakushiji-logistics-calendar'|'yakushiji-logistics-save'|'yakushiji-day-read'|'yakushiji-day-reflect'|'yakushiji-day-save'|'yakushiji-dvd-read'|'yakushiji-dvd-compare'|'yakushiji-dvd-save'|'aki-matsuri-day-read'|'aki-matsuri-beginner-note'|'aki-matsuri-nmb-follow'|'aki-matsuri-recap-read'|'aki-matsuri-compare'|'aki-matsuri-save'|'record-award-nomination-note'|'record-award-nomination-track'|'record-award-nomination-defer'|'record-award-result-read'|'record-award-result-reflect'|'record-award-result-save'|'record-award-flying-get-compare'|'record-award-flying-get-read'|'record-award-flying-get-save'|'oricon-annual-read'|'oricon-annual-compare'|'oricon-annual-save'|'ske-exclusive-report-read'|'ske-exclusive-arc-compare'|'ske-exclusive-headline-save'|'anime-expo-notice-read'|'anime-expo-plan-check'|'anime-expo-post-report-read'|'kashiwagi-chart-read'|'kashiwagi-chart-save'|'kashiwagi-bluray-read'|'kashiwagi-bluray-save'|'maeda-march-read'|'maeda-march-save'|'maeda-election-read'|'maeda-election-reflect'|'dome-1830m-read'|'dome-first-contact-save'|'french-kiss-unit-read'|'french-kiss-anime-route-check'|'french-kiss-schedule-save'|'french-kiss-budget-compare'|'french-kiss-release-report-read'|'french-kiss-new-fan-memory-save'|'anime-expo-report-save'|'election-appeal-roster-read'|'election-appeal-access-check'|'election-appeal-save-date'|'kamikyokutachi-chart-read'|'kamikyokutachi-editions-compare'|'kamikyokutachi-save-date'|'chocolove-follow'|'chocolove-defer'|'chocolove-report-read'|'chocolove-stream-check'|'chocolove-stream-attempt'|'women-only-check'|'women-only-apply'|'women-only-defer'|'women-only-result-plan'|'women-only-contingency-check'|'women-only-attend'|'women-only-cafe'|'women-only-standby'|'women-only-decline'|'women-only-recap-read'|'women-only-sl-check'|'women-only-sl-attempt'|'women-only-media-read'|'seifuku-report-read'|'seifuku-release-check'|`team8-route-check:${string}`|`team8-route-plan:${string}`|'tour-check'|`tour-plan:${string}`|'stream-pass'|'stream-defer'|`stream-single:${string}`}|{type:'member_focus';memberId:string;momentId:string}|{type:'member_roster';momentId:string;response:'open'|'defer'|'skip'}|{type:'apply';count:number;dates?:string[];waitlist?:boolean}|{type:'reserve';eventDate?:string}|{type:'decline'|'attend'|'skip'|'home'|'echo'|'project'|'close';id?:string};
export const newAkbLife=():AkbLife=>({seen:[],memories:[],cds:[],draws:[],scheduled:null,booking:null,visits:[],missed:[],lastPlan:null,lastProject:null,projects:[],modeledBudgetChoices:[],memberFocus:[],deferredMemberRosters:[]});
const months=(a:string,b:string)=>(Number(b.slice(0,4))-Number(a.slice(0,4)))*12+Number(b.slice(5,7))-Number(a.slice(5,7));
const age=(s:State)=>Math.floor((months(s.origin.birthDate,s.date)-(s.date.slice(8)<s.origin.birthDate.slice(8)?1:0))/12);
const household=(s:State)=>s.household??{...s.origin.family,contribution:0,change:null};
const nextMonth=(d:string)=>{const t=new Date(d+'T00:00:00Z');t.setUTCDate(1);t.setUTCMonth(t.getUTCMonth()+1);return t.toISOString().slice(0,7);};
const daysSince=(a:string,b:string)=>(Date.parse(b)-Date.parse(a))/86400000;
const clamp=(n:number)=>Math.max(0,Math.min(100,n));
const memberIsEligible=(member:NonNullable<ReturnType<typeof akbMember>>,date:string,momentId?:string)=>{
  const scope=momentId?eventScopeFor(member,momentId):undefined;
  return member.eventScopes?.length
    ?!!scope&&scope.evidenceFrom<=date&&date<=scope.selectableThrough
    :member.identityEvidenceFrom<=date&&(!member.publiclyActiveThrough||date<=member.publiclyActiveThrough)&&(!member.publiclyUnavailableFrom||date<member.publiclyUnavailableFrom);
};
const rosterConfigFor=(m:AkbMoment):EventRosterConfig|undefined=>eventRosterConfigFor(m.id)??(m.memberRoster?{...m.memberRoster,listTitle:'初日名單',noticeText:'官方公告列出的三隊初日預定陣容；這不是當年全體在籍名冊，也不證明每場實際出演。'}:undefined);
const memberListedForMoment=(m:AkbMoment,memberId:string)=>!!m.memberIds?.includes(memberId)||eventRosterFor(m.id).some(member=>member.id===memberId);
const maeshikaLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；可先記住歌名，等課業與家人安排容許時再回看':s.workplace?.schedule==='rotating'?'你先對照輪班與休息日；這則消息不代表能換班或請假':s.job?'你可按工時與可用空檔決定讀多少，毋須為追進度壓縮休息':(s.household?.careLoad??0)>=8?'你當時有照顧責任；先記日期或略過都可以':'你可按自己的生活節奏選擇讀多少';
  const access=s.residence.country==='JP'?(s.residence.prefecture==='JP-13'?'舞台消息發生在東京；居住東京也不等於你曾在場':'舞台消息發生在東京；本作不推定你有交通、門票或到場條件'):'這是本作提供的來源回顧，不推定你在所在地當日讀到日文新聞';
  return `${schedule}；${access}。`;
};
const THEATER8_REPORT_ACTIVE_RESPONSES=new Set(['theater8-report-read']);
const THEATER8_ARCHIVE_ACTIVE_RESPONSES=new Set(['theater8-archive-check']);
const THEATER8_ACTIVE_RESPONSES=new Set([...THEATER8_REPORT_ACTIVE_RESPONSES,...THEATER8_ARCHIVE_ACTIVE_RESPONSES]);
const THEATER8_PASSIVE_RESPONSES=new Set(['theater8-report-save','theater8-report-pass','theater8-archive-save','theater8-archive-pass']);
const THEATER8_RESPONSES=new Set([...THEATER8_ACTIVE_RESPONSES,...THEATER8_PASSIVE_RESPONSES]);
const THEATER8_RECALL_RESPONSES=new Set([...THEATER8_REPORT_ACTIVE_RESPONSES,'theater8-report-save']);
const theater8LifeCue=(s:State,archive=false)=>{
  const stage=age(s)<18?'你當時仍在學，課表和家人安排可以先於追劇場消息':s.workplace?.schedule==='rotating'?'你的輪班可能令可用時間不固定，閱讀或保存都不等於能換班':s.job?'你的工作時間和可用空檔會影響閱讀長度，不代表僱主批准假期':(s.household?.careLoad??0)>=8?'照顧責任可能壓縮空檔，這則消息可以留到之後':'你可以按當時的生活節奏決定看多少';
  const distance=s.residence.country!=='JP'?'當時居住在日本以外，公開報道／官方回放公告提供遠距離接觸線索，不推定你能跨境赴場或使用服務':travelTier(s.residence)>=3?'你當時離秋葉原較遠；這則消息不把遠征當作粉絲義務':'即使當時身在日本或東京近郊，也不推定你有門票或實際入場';
  const budget=archive?'來源只確認月額會員回放方式，沒有在本事件記錄月費；先查當時預算與服務資格，不自動扣款':'讀取同期報道不花門票或交通費';
  return `${stage}；${distance}；${budget}。`;
};
const NATIONAL_STADIUM_TICKET='akb-2014-national-stadium-ticket-window';
const NATIONAL_STADIUM_WEATHER='akb-2014-national-stadium-weather-notice';
const NATIONAL_STADIUM_FIRST_DAY='akb-2014-national-stadium-first-day-performance';
const NATIONAL_STADIUM_CANCEL='akb-2014-national-stadium-second-day-cancel-notice';
const NATIONAL_STADIUM_NOTE_RESPONSES=new Set(['note','ticket-check','weather-check','cancel-check']);
const NATIONAL_DVD_PREORDER='akb-2014-national-stadium-dvd-preorder-window';
const NATIONAL_DVD_PACKAGE='akb-2014-national-stadium-dvd-package-reveal';
const NATIONAL_DVD_VENUE='akb-2014-national-stadium-dvd-venue-sales-notice';
const NATIONAL_DVD_RELEASE='akb-2014-national-stadium-dvd-general-release';
const NATIONAL_DVD_RESPONSES=new Set(['note','national-dvd-budget-check','national-dvd-defer','national-dvd-package-compare','national-dvd-venue-check','national-dvd-release-pass','national-dvd-model-purchase']);
const ELECTION_CANDIDACY='akb-2014-37th-election-candidacy';
const ELECTION_CANDIDATE_COUNT='akb-2014-37th-election-candidate-count';
const ELECTION_VOTE_WINDOW='akb-2014-37th-election-vote-window';
const ELECTION_BROADCAST='akb-2014-37th-election-broadcast-schedule';
const ELECTION_HAKATA='akb-2014-hakata-cafe-election-viewing-notice';
const ELECTION_2014_RESULTS='akb-2014-37th-election-results-night';
const ELECTION_PENNANT='akb-2014-pennant-race-election-points';
const KOKORO_STAFF='akb-2014-kokoro-staff-version';
const KOKORO_AWARD='akb-2014-kokoro-video-award-opening';
const KOKORO_FIRST_WEEK='akb-2014-kokoro-first-week-million';
const HEART_ELEKI_RESPONSES=new Set(['heart-eleki-lineup-note','heart-eleki-center-note','heart-eleki-defer','heart-eleki-pass']);
const HEART_ELEKI_RECALL_RESPONSES=new Set(['heart-eleki-lineup-note','heart-eleki-center-note','heart-eleki-defer']);
const HEART_ELEKI_ACTIVE_RESPONSES=new Set(['heart-eleki-lineup-note','heart-eleki-center-note']);
const HEART_ELEKI_PASSIVE_RESPONSES=new Set(['heart-eleki-defer','heart-eleki-pass']);
const SAYONARA_CRAWL_RESPONSES=new Set(['sayonara-roster-note','sayonara-crossgroup-note','sayonara-defer','sayonara-pass']);
const SAYONARA_CRAWL_RECALL_RESPONSES=new Set(['sayonara-roster-note','sayonara-crossgroup-note','sayonara-defer']);
const SAYONARA_CRAWL_ACTIVE_RESPONSES=new Set(['sayonara-roster-note','sayonara-crossgroup-note']);
const SAYONARA_CRAWL_PASSIVE_RESPONSES=new Set(['sayonara-defer','sayonara-pass']);
const KFC_LINEUP_RESPONSES=new Set(['kfc-lineup-read','kfc-lineup-defer','kfc-lineup-pass','kfc-results-read','kfc-results-save','kfc-results-pass']);
const KFC_LINEUP_RECALL_RESPONSES=new Set(['kfc-lineup-read','kfc-lineup-defer','kfc-results-read','kfc-results-save']);
const KFC_LINEUP_PASSIVE_RESPONSES=new Set(['kfc-lineup-defer','kfc-lineup-pass','kfc-results-save','kfc-results-pass']);
const KFC_LINEUP_ACTIVE_RESPONSES=new Set(['kfc-lineup-read','kfc-results-read']);
const TEAM8_PROJECT_RESPONSES=new Set(['team8-project-read','team8-project-watch','team8-project-pass']);
const TEAM8_PROJECT_RECALL_RESPONSES=new Set(['team8-project-read','team8-project-watch']);
const TEAM8_PROJECT_ACTIVE_RESPONSES=new Set(['team8-project-read']);
const TEAM8_PROJECT_PASSIVE_RESPONSES=new Set(['team8-project-watch','team8-project-pass']);
const TEAM8_FIRST_ANNIVERSARY='akb-2015-team8-anniversary';
const TEAM8_ANNIVERSARY_RESPONSES=new Set(['team8-anniversary-read','team8-anniversary-note','team8-anniversary-center-note','team8-anniversary-save','team8-anniversary-pass']);
const TEAM8_ANNIVERSARY_RECALL_RESPONSES=new Set(['team8-anniversary-read','team8-anniversary-note','team8-anniversary-center-note','team8-anniversary-save']);
const TEAM8_ANNIVERSARY_ACTIVE_RESPONSES=new Set(['team8-anniversary-read','team8-anniversary-note','team8-anniversary-center-note']);
const TEAM8_ANNIVERSARY_PASSIVE_RESPONSES=new Set(['team8-anniversary-save','team8-anniversary-pass']);
const SIXTEENTH_REVEAL_RESPONSES=new Set(['16th-reveal-report-read','16th-reveal-taguchi-note','16th-reveal-sister-note','16th-reveal-save','16th-reveal-pass']);
const SIXTEENTH_REVEAL_RECALL_RESPONSES=new Set(['16th-reveal-report-read','16th-reveal-taguchi-note','16th-reveal-sister-note','16th-reveal-save']);
const SIXTEENTH_REVEAL_ACTIVE_RESPONSES=new Set(['16th-reveal-report-read','16th-reveal-taguchi-note','16th-reveal-sister-note']);
const SIXTEENTH_REVEAL_PASSIVE_RESPONSES=new Set(['16th-reveal-save','16th-reveal-pass']);
const TEAM8_THIRD_RESPONSES=new Set(['team8-third-ticket-read','team8-third-ticket-plan','team8-third-ticket-save','team8-third-ticket-pass','team8-third-ssa-read','team8-third-ssa-stage-note','team8-third-ssa-booth-note','team8-third-ssa-save','team8-third-ssa-pass','team8-third-theater-read','team8-third-theater-noda-note','team8-third-theater-save','team8-third-theater-pass']);
const TEAM8_THIRD_RECALL_RESPONSES=new Set(['team8-third-ticket-read','team8-third-ticket-plan','team8-third-ticket-save','team8-third-ssa-read','team8-third-ssa-stage-note','team8-third-ssa-booth-note','team8-third-ssa-save','team8-third-theater-read','team8-third-theater-noda-note','team8-third-theater-save']);
const TEAM8_THIRD_PASSIVE_RESPONSES=new Set(['team8-third-ticket-save','team8-third-ticket-pass','team8-third-ssa-save','team8-third-ssa-pass','team8-third-theater-save','team8-third-theater-pass']);
const CENTER_EXAM_RESPONSES=new Set(['center-exam-notice-read','center-exam-notice-calendar','center-exam-notice-save','center-exam-notice-pass','center-exam-results-read','center-exam-results-compare','center-exam-results-save','center-exam-results-pass','center-exam-song-credit','center-exam-song-save','center-exam-song-pass']);
const CENTER_EXAM_PASSIVE_RESPONSES=new Set(['center-exam-notice-save','center-exam-notice-pass','center-exam-results-save','center-exam-results-pass','center-exam-song-save','center-exam-song-pass']);
const CENTER_EXAM_ACTIVE_RESPONSES=new Set(['center-exam-notice-read','center-exam-notice-calendar','center-exam-results-read','center-exam-results-compare','center-exam-song-credit']);
const TEACHER_SALES_RECORD='akb-2018-52nd-sales-record';
const TEACHER_SALES_RESPONSES=new Set(['teacher-sales-record-read','teacher-sales-record-sequence','teacher-sales-record-discuss','teacher-sales-record-save','teacher-sales-record-pass']);
const TEACHER_SALES_PASSIVE_RESPONSES=new Set(['teacher-sales-record-save','teacher-sales-record-pass']);
const TEACHER_SALES_ACTIVE_RESPONSES=new Set(['teacher-sales-record-read','teacher-sales-record-sequence','teacher-sales-record-discuss']);
const ORICON_2018_HALF='akb-2018-oricon-first-half-no1-streak-top-two-ends';
const ORICON_2018_ANNUAL='akb-2018-oricon-annual-single-v9-top-two';
const ORICON_2018_CHART_RESPONSES=new Set(['oricon-half-read','oricon-half-compare','oricon-half-save','oricon-half-pass','oricon-annual-read','oricon-annual-dance-note','oricon-annual-save','oricon-annual-pass']);
const ORICON_2018_CHART_PASSIVE_RESPONSES=new Set(['oricon-half-save','oricon-half-pass','oricon-annual-save','oricon-annual-pass']);
const ORICON_2018_CHART_ACTIVE_RESPONSES=new Set(['oricon-half-read','oricon-half-compare','oricon-annual-read','oricon-annual-dance-note']);
const ORICON_2018_CHART_RECALL_RESPONSES=new Set(['oricon-half-read','oricon-half-compare','oricon-half-save']);
const IDOL_SHUGYO_RESPONSES=new Set(['idol-shugyo-notice-read','idol-shugyo-ticket-terms','idol-shugyo-notice-save','idol-shugyo-notice-pass','idol-shugyo-stage-read','idol-shugyo-kashiwagi-note','idol-shugyo-yahagi-note','idol-shugyo-stage-save','idol-shugyo-stage-pass']);
const IDOL_SHUGYO_PASSIVE_RESPONSES=new Set(['idol-shugyo-notice-save','idol-shugyo-notice-pass','idol-shugyo-stage-save','idol-shugyo-stage-pass']);
const IDOL_SHUGYO_ACTIVE_RESPONSES=new Set(['idol-shugyo-notice-read','idol-shugyo-ticket-terms','idol-shugyo-stage-read','idol-shugyo-kashiwagi-note','idol-shugyo-yahagi-note']);
const IDOL_SHUGYO_RECALL_RESPONSES=new Set(['idol-shugyo-notice-read','idol-shugyo-ticket-terms','idol-shugyo-notice-save']);
const THEATER13_RESPONSES=new Set(['theater13-notice-read','theater13-notice-calendar','theater13-notice-save','theater13-notice-pass','theater13-stream-terms','theater13-stream-save','theater13-stream-pass','theater13-report-read','theater13-report-setlist','theater13-report-save','theater13-report-pass','theater13-handover-read','theater13-handover-reflect','theater13-handover-save','theater13-handover-pass','theater13-promotions-read','theater13-promotions-save','theater13-promotions-pass']);
const THEATER13_PASSIVE_RESPONSES=new Set(['theater13-notice-save','theater13-notice-pass','theater13-stream-save','theater13-stream-pass','theater13-report-save','theater13-report-pass','theater13-handover-save','theater13-handover-pass','theater13-promotions-save','theater13-promotions-pass']);
const THEATER13_ACTIVE_RESPONSES=new Set(['theater13-notice-read','theater13-notice-calendar','theater13-stream-terms','theater13-report-read','theater13-report-setlist','theater13-handover-read','theater13-handover-reflect','theater13-promotions-read']);
const THEATER13_RECALL_RESPONSES=new Set(['theater13-notice-read','theater13-notice-calendar','theater13-notice-save','theater13-stream-terms','theater13-stream-save','theater13-report-read','theater13-report-setlist','theater13-report-save','theater13-handover-read','theater13-handover-reflect','theater13-handover-save','theater13-promotions-read','theater13-promotions-save']);
const STAGE_HANDOVER_RESPONSES=new Set(['note','plan','listen','ignore']);
const STAGE_HANDOVER_PASSIVE_RESPONSES=new Set(['ignore']);
const REQUEST_HOUR_RESPONSES=new Set(['note','plan','listen','ignore']);
const REQUEST_HOUR_PASSIVE_RESPONSES=new Set(['ignore']);
const ELECTION_RESPONSES=new Set(['note','election-candidate-read','election-count-note','election-route-check','election-route-defer','election-broadcast-check','election-broadcast-defer','election-hakata-check','election-hakata-pass','election-results-note','election-speech-note','election-results-brief','election-points-compare','election-points-note']);
const ELECTION_PASSIVE_RESPONSES=new Set(['election-route-defer','election-broadcast-defer','election-hakata-pass']);
const KOKORO_RESPONSES=new Set(['kokoro-staff-read','kokoro-staff-dance','kokoro-staff-pass','kokoro-award-terms-check','kokoro-award-project-plan','kokoro-award-pass','kokoro-chart-read','kokoro-chart-note','kokoro-chart-pass']);
const KOKORO_PASSIVE_RESPONSES=new Set(['kokoro-staff-pass','kokoro-award-pass','kokoro-chart-pass']);
const sayonaraCrawlLifeCue=(s:State)=>{
  const schedule=age(s)<18?'按課業和家人安排決定是否花一小時讀選拔報道':s.workplace?.schedule==='rotating'?'可先看輪班與休息日；報道不要求即時赴東京':s.job?'可下班後讀報道或存到發售日，不需要請假':(s.household?.careLoad??0)>=8?'照顧安排優先也成立，可以只存日期或略過':'按可用空檔讀報道、存提醒或略過';
  const access=s.residence.country==='JP'?'這是日本武道館公布名單的同期報道；居住地不代表你能到場':'本作提供新聞回顧，不推定你當日能接觸日文媒體或在當地看見消息';
  return schedule+'；'+access+'。';
};
const team8ProjectLifeCue=(s:State)=>{
  const schedule=age(s)<18?'可以只了解消息，不必把甄選當成自己的目標':s.workplace?.schedule==='rotating'?'可在休息空檔讀一小時；這則公告沒有要求即時赴會':s.job?'可下班後讀公告或只存名單提醒，不用請假':(s.household?.careLoad??0)>=8?'照顧責任優先也成立，可以只存提示或略過':'按自己有空的時段讀公告、等名單或略過';
  const region=s.residence.country==='JP'?'日本生活圈可先從熟悉的都道府縣開始找名單；不自動認定有家鄉代表':'海外／遠方玩家可以之後從完整都道府縣名單自選；不推定當地同步曝光或甄選可及性';
  return `${schedule}；${region}。`;
};
const sixteenthLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時可能仍在上學；可以只讀短摘要，或把時間留給功課與家人':s.workplace?.schedule==='rotating'?'先看輪班與休息空檔；這不是需要即時追看的直播':s.job?'可以下班後讀報，無須為此請假':(s.household?.careLoad??0)>=8?'照顧安排優先也成立，可以保存、延期或略過':'按當時生活節奏讀報或略過';
  const access=s.residence.country==='JP'?'事件在東京劇場舉行；日本居住地不等於曾入場或看過直播':'本作只提供可稍後閱讀的公開來源，不推定你當日接觸日文媒體';
  return `${schedule}；${access}。`;
};
const team8AnniversaryLifeCue=(s:State)=>{
  const schedule=age(s)<18?'按課業和家人安排，讀一小時報道、只存標題或略過都可以':s.workplace?.schedule==='rotating'?'輪班者可用休息空檔讀報道；事件已過去，不必為此請假或出行':s.job?'工作者可在下班後看官方回顧；不用挪用休假或現場預算':(s.household?.careLoad??0)>=8?'照顧責任優先也成立，可以只保存線索或略過':'按自己的空檔閱讀、保存或略過';
  const region=s.residence.country==='JP'?'可由福岡代表與47都道府縣這條地域線索開始；居住地不代表曾到東京會場':'海外／遠方玩家可從本作提供的官方事後報道認識Team 8，不推定當年同步接觸或到場';
  return schedule+'；'+region+'。';
};
const team8ThirdLifeCue=(s:State)=>{
  const schedule=age(s)<18?'可先看短摘要，再按課業和家人安排決定是否繼續':s.workplace?.schedule==='rotating'?'先對照輪班與休息日；公告不代表能換班或請假':s.job?'下班後看回顧或只保存線索，不需挪用休假':(s.household?.careLoad??0)>=8?'照顧責任優先也成立，可以延期或略過':'按自己的空檔讀報、做日程比較或略過';
  const region=s.residence.country==='JP'?(s.residence.prefecture==='JP-11'?'埼玉縣生活圈也不等於曾到さいたまスーパーアリーナ':'活動在埼玉與東京；日本居住地不代表交通、門票或現場經歷'):'海外／遠方玩家可由本作事後回顧認識活動，不推定當年接觸日文公告或能出行';
  return schedule+'；'+region+'。';
};
const centerExamLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，可先存下公告，等課業和家人安排容許再看':s.workplace?.schedule==='rotating'?'你先對照輪班與休息時間；21時預定直播不代表能換班或請假':s.job?'可在下班空檔讀結果，毋須為追直播壓縮休息':(s.household?.careLoad??0)>=8?'照顧安排可優先；延期或略過都成立':'按自己的空檔選擇讀公告、看結果或稍後再查';
  const access=s.residence.country==='JP'?'所在地不代表當時有SHOWROOM帳號、網絡或空檔；後來讀報亦可':'海外／遠方玩家可透過本作來源回顧接觸消息，不推定當晚能觀看或即時讀懂日文';
  return `${schedule}；${access}。`;
};
const teacherSalesLifeCue=(s:State)=>{
  const schedule=age(s)<18?'可把榜單當作歌名話題，放學後再看；不用購買唱片證明喜歡':s.workplace?.schedule==='rotating'?'這是事後榜單報道，可在休息空檔看，不需調班或追現場':s.job?'下班後讀摘要已足夠，不需要挪用休假或購買預算':(s.household?.careLoad??0)>=8?'照顧責任優先也成立；免費保存或略過都可以':'按自己的空檔看數字、連結歌名或略過';
  const access=s.residence.country==='JP'?'榜單在日本公布；居住地不代表玩家當時看見報道':'海外／遠方玩家可透過本作提供的來源回顧接觸，不推定當年同步收訊或讀懂日文';
  return `${schedule}；${access}。`;
};
const oricon2018ChartLifeCue=(s:State)=>{
  const schedule=age(s)<18?'可以把榜單當作同學間的歌名話題，也可以只自己閱讀或先不理會':s.workplace?.schedule==='rotating'?'輪班期間可只讀摘要，年榜不是必須即時追看的活動':s.job?'按下班後的空檔讀報道，不用請假或購買唱片':(s.household?.careLoad??0)>=8?'照顧安排優先；免費保存或略過都成立':'可以讀榜單、寫自己的比較，或把時間留給其他生活';
  const access=s.residence.country==='JP'?'遊戲提供事後新聞回顧，不推定玩家當年讀到報道':'遠方玩家可由本作的事後回顧接觸，不推定當年同步取得日本媒體資訊';
  return `${schedule}；${access}。`;
};
const idolShugyoLifeCue=(s:State)=>{
  const schedule=age(s)<18?'公告時你可先看名單和學校安排；未成年人的票務／監護條件不由遊戲代辦':s.workplace?.schedule==='rotating'?'你可對照5月4日班表與休息日；看報道不需要換班':s.job?'下班後讀公告或事後報道，不把請假或到場當成必經':(s.household?.careLoad??0)>=8?'照顧責任優先；保存名單或略過同樣成立':'按生活空檔查看名單、製作工作或舞台回顧';
  const access=s.residence.country==='JP'?(s.residence.prefecture==='JP-13'?'活動在東京秋葉原；居住東京仍不代表有票或到場':'日本其他地域玩家仍需考慮交通、休假與票務，遊戲不替你申請'):'海外玩家透過本作的事後來源回顧接觸，不推定當年同步讀到日文報道';
  return `${schedule}；${access}。`;
};
const stageHandoverLifeCue=(s:State)=>{const schedule=age(s)<18?'課業與家人安排優先，公告可先保存':s.workplace?.schedule==='rotating'?'先看輪班空檔，不把公演日當成必須換班':s.job?'下班後再讀報道也來得及':(s.household?.careLoad??0)>=8?'照顧安排優先，保存或略過都成立':'按自己的空檔決定是否追看';const distance=s.residence.country==='JP'?'日期屬東京劇場公告，讀取不等於到場':'遠距玩家可以等官方索引或事後報道；不推定當日可觀看';return `${schedule}；${distance}`;};
const earlyTheaterRehearsalLifeCue=(s:State)=>{const schedule=age(s)<18?'你仍可能要配合課表與家人交通安排':s.workplace?.schedule==='rotating'?'輪班與臨時換班會影響是否能對上新日期':s.job?'工作時數與請假批准未知，可先只比較行事曆':(s.household?.careLoad??0)>=8?'照顧責任可優先，保存或略過都成立':'按自己的日常空檔衡量是否繼續追這條消息';const place=s.residence.country==='JP'&&s.residence.prefecture==='JP-13'?'活動在秋葉原；居住東京都也不等於已安排交通或獲邀':s.residence.country==='JP'?'活動在東京秋葉原；其他都道府縣玩家可讀公告，但交通、收入及當日空檔未知':'這是東京秋葉原的線下活動公告；遠方玩家仍可只讀、保存或略過，不推定當年媒體覆蓋';return `${schedule}；${place}。讀公告不扣生活費；申請涉及的個人資料不會在遊戲輸入或保存。`;};
const requestHourModernLifeCue=(s:State)=>{const schedule=age(s)<18?'課業和家人安排優先，結果稍後再看也可以':s.workplace?.schedule==='rotating'?'先看四場時段是否碰上輪班，無需硬換班':s.job?'下班後分段看結果和報道':(s.household?.careLoad??0)>=8?'照顧安排優先，免費保存或略過都成立':'依自己的空檔安排';const place=s.residence.country==='JP'?'戲院場次與東京會場是不同選擇，實際地方場次仍未知':'海外玩家可讀官方榜單，不推定可參與投票或觀看直播';return `${schedule}；${place}。`;};
const theater13LifeCue=(s:State)=>{
  const schedule=age(s)<18?'六小時公演公告可以先看摘要；課業與家人安排優先':s.workplace?.schedule==='rotating'?'先對照輪班與休息日；新聞回顧不需要換班或請假':s.job?'可用下班空檔分次讀公告與回顧，不必一次追完整場':(s.household?.careLoad??0)>=8?'照顧安排優先；存下日期或略過同樣成立':'可把前後兩部時間放進自己的日程筆記，這不會替你報名或安排出行';
  const region=s.residence.country==='JP'?(s.residence.prefecture==='JP-13'?'劇場在東京秋葉原；居住東京不代表曾到場':'住在日本其他地域仍需考慮交通、門票與休假，遊戲不推定行程'):'海外／遠方玩家可以由本作提供的來源回顧接觸，不推定當年看過日文直播';
  return schedule+'；'+region+'。';
};
const heartElekiLifeCue=(s:State)=>{
  const schedule=age(s)<18?'按課業與家庭安排決定是否花時間讀這段報道':s.workplace?.schedule==='rotating'?'先對照輪班與休息日；不把初披露當成必須即時追看的行程':s.job?'可在空檔讀報道或留待發售日；不需要為此請假':(s.household?.careLoad??0)>=8?'照顧安排可優先，保存提醒或略過都成立':'按自己的空檔決定讀消息、存提醒或略過';
  const access=s.residence.country==='JP'?'報道回顧東京武道館的公開舞台；遊戲不推定你在場或看過直播':'海外／跨地域資訊接觸只由本作提供回顧，不推定你當日看得到日文報道';
  return `${schedule}；${access}。`;
};
const nationalStadiumLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你可先看公告，再按課業和家人安排決定是否追看':s.workplace?.schedule==='rotating'?'你可先對照輪班表與休息日；沒有假期批准紀錄':s.job?'你可按工時和可用空檔決定讀多少，不壓縮休息':(s.household?.careLoad??0)>=8?'你可先處理照顧責任，記日期或略過都可以':'你可按自己的生活節奏閱讀或略過';
  const access=s.residence.country==='JP'?'國立競技場在東京；住在日本其他地區也不代表交通、門票或假期已安排':'官方沒有安排戲院中繼；遠方玩家可以由新聞或後來回顧接觸，不推定當地同步收到消息';
  return `${schedule}；${access}。`;
};
const nationalDvdLifeCue=(s:State,venue=false)=>{
  const schedule=age(s)<18?(venue?'若未滿18歲並在22時後購買，官方要求監護人陪同；先和家人核對安排':'可先和家人比較商品預算，或等一般版發售再決定'):s.workplace?.schedule==='rotating'?'先對照輪班與休息日，不把臨時售賣寫成必須追上的行程':s.job?'按工時和可用預算考慮；不需要用休息換取限量版':(s.household?.careLoad??0)>=8?'照顧安排可以優先；留下公告或不購買都成立':'按目前收入、基本生活支出和可用時間自行衡量';
  const access=s.residence.country==='JP'?'公告列出日本境內的官方商品目錄、商店與指定咖啡店；居住日本不代表附近有貨':'公告列出日本境內渠道，海外配送與所在地現貨未知；可只讀來源或先留記憶';
  return `${schedule}；${access}。`;
};
const election2014LifeCue=(s:State,hakata=false)=>{
  const schedule=age(s)<18?'你可按課業、家庭與可用媒體安排，未參與投票或觀戰也很自然':s.workplace?.schedule==='rotating'?'先對照輪班與截稿／播送時間，不把趕直播當責任':s.job?'可下班後讀結果；不需要為直播壓縮休息':(s.household?.careLoad??0)>=8?'照顧安排可以優先，稍後讀摘要或略過都成立':'按當時可用時間選擇追開票或只留一則消息';
  const region=hakata?(s.residence.country==='JP'&&s.residence.prefecture==='JP-40'?'你的生活圈在福岡縣；公告仍只是店內觀戰計劃，整理券可能抽選':'HAKATA店內方案只適用到福岡店的玩家行程，不外推成全日本或海外都有現場'):(s.residence.country==='JP'?'日本播送時段按渠道與地域而異，居住地不保證能接收':'跨地域節目／新聞可得性未確立；可以只讀翌日結果或不追直播');
  return `${schedule}；${region}。`;
};
const kokoroLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你可先按課業和家庭安排決定是否看或跳':s.workplace?.schedule==='rotating'?'先看輪班和休息日，不為追短片熬夜':s.job?'可在休息日或下班後讀公告；不需要犧牲睡眠':(s.household?.careLoad??0)>=8?'照顧安排可優先，留線索或略過都成立':'按當時空檔選擇閱讀、練習或略過';
  const access=s.residence.country==='JP'?'官方影片與活動頁的地域可用性仍按當年平台而異':'海外平台與徵件資格未確立；可以只讀報道或日後回看';
  return `${schedule}；${access}。`;
};
export const anyWinChance=(p:number,n:number)=>1-(1-p)**n;
export const chanceLabel=(p:number,n:number)=>`${(100*anyWinChance(p,n)).toFixed(1)}%`;
const o=(id:string,label:string,description:string,action:AkbAction,cost=0,time=0,leave=0,minEnergy?:number,practice?:'movement'):Choice=>({id,label,description,cost,time,leave,minEnergy,effect:{akb:action,...(practice?{practice}:{})}});
const TEAM8_ROUTE_OVERVIEW='akb-2014-team8-prefecture-route-launch';
const TOUR_ANNOUNCEMENT='akb-2006-first-national-tour-advance-announcement';
const TOUR_ROSTER_POOL='akb-2007-first-tour-roster-pool';
const TOUR_CITY_UPDATE='akb-2007-first-tour-aichi-fukuoka-schedule-change';
const TOUR_OPENING_REPORT='akb-2007-first-tour-tokyo-opening-contemporary-report';
const REGIONAL_TV_FIRST='akb-2007-regional-tv-story-vol2-mbs-diary';
const REGIONAL_TV_FOLLOWUP='akb-2007-regional-tv-story-vol2-next-morning-diary';
const TEAM_B_FIRST_STAGE='team-b-first-stage-2007';
const CHOCOLOVE_ANNOUNCEMENT='chocolove-unit-announcement-2007';
const CHOCOLOVE_OSAKA_REPORT='akb-2007-osaka-tour-finale-chocolove-report';
const CHOCOLOVE_STREAM='akb-chocolove-debut-song-online-stream-2007-06-06';
const WOMEN_ONLY_NOTICE='akb-women-only-theater-notice-2007';
const WOMEN_ONLY_RESULT='akb-women-only-theater-application-result-2007-05-28';
const WOMEN_ONLY_PERFORMANCE='akb-women-only-theater-performance-2007-06-03';
const WOMEN_ONLY_AFTERMATH='akb-women-only-theater-after-report-2007-06-04';
const WOMEN_ONLY_MEDIA='akb-women-only-barks-report-2007-undated';
const SEIFUKU_SHIBUYA_REPORT='akb-2007-seifuku-release-shibuya-report';
const EARLY_THEATER_REHEARSAL_MOMENTS=[EARLY_THEATER_REHEARSAL_INVITATION,EARLY_THEATER_REHEARSAL_POSTPONEMENT] as const;
const TAKAHASHI_VIDEO_RESPONSES=new Set(['note','takahashi-video-save']);
const TAKAHASHI_VIDEO_PASSIVE_RESPONSES=new Set(['takahashi-video-save']);
const takahashiVideoLifeCue=(s:State)=>`${age(s)<18?'你仍在學，可把長篇資料留到課業較鬆時閱讀':s.workplace?.schedule==='rotating'?'輪班未必配合閱讀時間，可以只存日期':'按工時、收入、休息與照顧責任決定要不要花兩小時'}；海外或日本地方玩家都可以只讀目錄，不需要購買、觀看或遠征。`;
const himawariYearEndLifeCue=(s:State)=>`${age(s)<18?'你仍在學，這篇夜間報告可留到放學或翌日閱讀':s.workplace?.schedule==='rotating'?'輪班生活未必要追同晚消息，可留待休息時閱讀':s.job?'你可按工時、家庭照顧與休息安排讀報':'你可按當時的家庭、課業與生活節奏決定讀多少'}；東京以外或海外玩家可只讀報，不必遠征；12%是遊戲新聞遭遇權重，不是當年觸及率。閱讀不扣金錢，也不代表購票、到場或成員私人回應。`;
const TEAM_B_BEIJING_HEADLINE='akb-2007-beijing-team-b-nikkansports-report';
const TEAM_B_BEIJING_DETAIL='akb-2007-beijing-team-b-livedoor-followup';
const THEATER_1000_REPORT='akb-2008-theater-1000th-attendee-report';
const SKE_PROJECT_ANNOUNCEMENT='ske48-2008-nagoya-expansion-project-announcement';
const NEMOUSU_PREVIEW='akb-2008-nemousu-first-episode-preview-report';
const NEMOUSU_DVD_REPORT='akb-2009-nemousu-dvd-release-12-episode-report';
const ELECTION_CAMPAIGN='akb-2009-election-appeal-comment-program-announced';
const ELECTION_FIRST='akb-2009-election-first-ranked-snapshot';
const ELECTION_INTERIM='akb-2009-election-interim-ranked-snapshot';
const ELECTION_2009_RESULTS='akb-2009-senbatsu-election-results';
const ELECTION_MOMENTS=[ELECTION_CAMPAIGN,ELECTION_FIRST,ELECTION_INTERIM,ELECTION_2009_RESULTS] as const;
const RIVER_DAILY='akb-2009-river-release-day-daily-chart';
const RIVER_WEEKLY='akb-2009-river-first-weekly-single-no1';
const RIVER_TOUR_ROUTE='akb-2009-river-national-tour-route-announced';
const RIVER_TOUR_SAPPORO='akb-2009-river-sapporo-time-update';
const RIVER_TOUR_REMAINING='akb-2009-river-four-stops-time-update';
const RIVER_TOUR_MOMENTS=[RIVER_TOUR_ROUTE,RIVER_TOUR_SAPPORO,RIVER_TOUR_REMAINING] as const;
const PARIS_EXPO_REPORT='akb-2009-japan-expo-paris-live-2009-07-03';
const KAGEKIDAN_NOTICE='akb-2009-infinity-cast-and-schedule-notice';
const KAGEKIDAN_PRESS='akb-2009-infinity-public-rehearsal-report';
const KAGEKIDAN_DIARY='akb-2009-infinity-single-attendee-diary';
const KAGEKIDAN_MOMENTS=[KAGEKIDAN_NOTICE,KAGEKIDAN_PRESS,KAGEKIDAN_DIARY] as const;
const KAGEKIDAN_RESPONSES=new Set(['kagekidan-schedule-read','kagekidan-schedule-save-a','kagekidan-schedule-save-b','kagekidan-schedule-compare','kagekidan-pia-read','kagekidan-pia-save','kagekidan-diary-read','kagekidan-diary-save']);
const BUDOKAN_FIRST='akb-2009-budokan-first-live-sponichi-report';
const BUDOKAN_BROADCAST='akb-2009-budokan-wowow-telecast-notice';
const BUDOKAN_MOMENTS=[BUDOKAN_FIRST,BUDOKAN_BROADCAST] as const;
const BUDOKAN_RESPONSES=new Set(['budokan-first-read','budokan-first-save','budokan-wowow-read','budokan-wowow-calendar','budokan-wowow-save']);
const TEAM_SHUFFLE_NOTICE='akb-2009-team-shuffle-official-blog-followup';
const TEAM_K_RESET='akb-2010-team-k-reset-observer-report';
const TEAM_B_THEATER='akb-2010-team-b-theater-no-megami-report';
const TEAM_A_MOKUGEKISHA='akb-2010-team-a-mokugekisha-report';
const TEAM_STAGE_MOMENTS=[TEAM_K_RESET,TEAM_B_THEATER,TEAM_A_MOKUGEKISHA] as const;
const TEAM_ROLLOUT_MOMENTS=[TEAM_SHUFFLE_NOTICE,...TEAM_STAGE_MOMENTS] as const;
const TEAM_ROLLOUT_RESPONSES=new Set(['team-shuffle-read','team-shuffle-save','team-k-reset-read','team-k-reset-save','team-b-stage-read','team-b-stage-save','team-a-stage-read','team-a-stage-save']);
const TEAM_OSAKA_YOKOYAMA='akb-2010-team-a-osaka-namba-hatch-yokoyama-substitute-report';
const TEAM_OSAKA_RESPONSES=new Set(['team-a-osaka-read','team-a-osaka-save']);
const JUNE2006_WEEK='akb-2006-skirt-hirari-udx-and-first-tv-report';
const JUNE2006_RESPONSES=new Set(['june2006-week-read','june2006-week-save','june2006-oku-read']);
const UEMURA_NOTICE='akb-2006-team-k-uemura-ayako-departure-notice-report';
const UEMURA_RESPONSES=new Set(['uemura-full-read','uemura-date-only','uemura-career-read']);
const TEAM_K_OPENING_NOTICE='akb-2006-team-k-seishun-girls-first-day-ticket-exchange-notice';
const TEAM_K_SEATING_NOTE='akb-2006-team-k-seishun-girls-opening-day-seat-layout';
const TEAM_K_OPENING_MOMENTS=[TEAM_K_OPENING_NOTICE,TEAM_K_SEATING_NOTE] as const;
const TEAM_K_OPENING_RESPONSES=new Set(['team-k-first-day-read','team-k-first-day-save','team-k-seating-read','team-k-seating-save']);
const TEAM_K_FINALE='akb-2006-team-k-party-first-stage-senshuraku-attendee-report';
const TEAM_K_FINALE_RESPONSES=new Set(['team-k-finale-read','team-k-finale-save']);
const HANAYASHIKI_NOTICE='akb-2006-skirt-hirari-bonus-benefit-schedule';
const HANAYASHIKI_REPORT='akb-2006-asakusa-hanayashiki-tour-and-onigiri-attendee-report';
const HANAYASHIKI_MOMENTS=[HANAYASHIKI_NOTICE,HANAYASHIKI_REPORT] as const;
const HANAYASHIKI_RESPONSES=new Set(['hanayashiki-notice-read','hanayashiki-notice-save','hanayashiki-report-read','hanayashiki-report-save']);
const REGIONAL_TOUR_OFFER='akb-2006-akb48-regional-fan-support-tour-offer';
const REGIONAL_TOUR_REPORT='akb-2006-akb48-regional-fan-support-tour-attendee-report';
const REGIONAL_TOUR_MOMENTS=[REGIONAL_TOUR_OFFER,REGIONAL_TOUR_REPORT] as const;
const REGIONAL_TOUR_RESPONSES=new Set(['regional-tour-offer-read','regional-tour-offer-save','regional-tour-report-read','regional-tour-report-save']);
const ANISON_NOTICE='akb-2008-anison-grand-prix-official-invitation-notice';
const ANISON_ATTENDEE='akb-2008-anison-grand-prix-attendee-first-unveiling-report';
const ANISON_MEDIA_REPORT='akb-2008-anison-grand-prix-post-event-report-and-animax-schedule';
const ANISON_MOMENTS=[ANISON_NOTICE,ANISON_ATTENDEE,ANISON_MEDIA_REPORT] as const;
const ANISON_RESPONSES=new Set(['anison-notice-read','anison-notice-save','anison-attendee-read','anison-attendee-save','anison-media-read','anison-media-save']);
const REQHOUR_FINAL='akb-2008-request-hour-final-night-attendee-report';
const REQHOUR_PRODUCT='akb-2008-request-hour-dvd-photobook-official-preorder-notice';
const REQHOUR_RETRO='akb-2014-oricon-request-hour-first-winner-retrospective';
const REQHOUR_MOMENTS=[REQHOUR_FINAL,REQHOUR_PRODUCT,REQHOUR_RETRO] as const;
const REQHOUR_RESPONSES=new Set(['reqhour-ranking-read','reqhour-ranking-save','reqhour-product-read','reqhour-product-save','reqhour-dvd-order','reqhour-photobook-order','reqhour-early-box-order','reqhour-retro-read','reqhour-retro-save']);
const REQHOUR_GAME_PRICE_UNITS={dvd:18,photobook:5,earlyBox:18} as const;
const REQHOUR_PURCHASES=new Set(['reqhour-dvd-order','reqhour-photobook-order','reqhour-early-box-order']);
const KOHAKU_REPORT='akb-2008-nhk-hall-mynavi-redwhite-context-report';
const KOHAKU_ABSENCE='akb-2008-kohaku-53-act-lineup-akb-absence-report';
const KOHAKU_NEWYEAR='akb-2010-kohaku-member-authored-new-year-recap';
const KOHAKU_MOMENTS=[KOHAKU_REPORT,KOHAKU_ABSENCE,KOHAKU_NEWYEAR] as const;
const KOHAKU_RESPONSES=new Set(['kohaku-report-read','kohaku-report-save','kohaku-absence-read','kohaku-absence-save','kohaku-newyear-read','kohaku-newyear-save']);
const HEAVY_RELEASE='akb-2010-17th-heavy-rotation-release';
const HEAVY_CHART='akb-2010-17th-heavy-rotation-oricon-first-week-report';
const HEAVY_MOMENTS=[HEAVY_RELEASE,HEAVY_CHART] as const;
const HEAVY_RESPONSES=new Set(['heavy-release-read','heavy-release-save','heavy-chart-read','heavy-chart-save']);
const JANKEN_NOTICE='akb-2010-janken-cinema-relay-announcement';
const JANKEN_RESULT='akb-2010-janken-tournament-oricon-and-roster-report';
const JANKEN_MOMENTS=[JANKEN_NOTICE,JANKEN_RESULT] as const;
const JANKEN_RESPONSES=new Set(['janken-notice-read','janken-notice-save','janken-result-read','janken-result-save']);
const CHANCE_RELEASE='akb-2010-chance-no-junban-release-day';
const CHANCE_CHART='akb-2010-chance-no-junban-oricon-weekly-chart';
const CHANCE_MOMENTS=[CHANCE_RELEASE,CHANCE_CHART] as const;
const CHANCE_RESPONSES=new Set(['chance-release-read','chance-release-save','chance-chart-read','chance-chart-save']);
const RADIO_SPECIAL='akb-2010-heavy-rotation-bayfm-17-hour-radio-special';
const RADIO_RESPONSES=new Set(['radio-special-read','radio-morning-save','radio-evening-save']);
const AKB600SEC_NOTICE='akb-2010-akb600sec-broadcast-notice';
const AKB600SEC_JULY12='akb-2010-akb600sec-july12-member-feature-report';
const AKB600SEC_MOMENTS=[AKB600SEC_NOTICE,AKB600SEC_JULY12] as const;
const AKB600SEC_RESPONSES=new Set(['akb600sec-notice-read','akb600sec-notice-save','akb600sec-july12-read','akb600sec-july12-save']);
const HONG_KONG_ELECTION='akb48-hong-kong-selection-election-2011-06-10';
const HONG_KONG_ELECTION_RESPONSES=new Set(['hk-election-read','hk-election-save','hk-election-compare']);
const NMB_FIRST_NOTICE='nmb48-2011-new-year-theater-first-day-announcement';
const NMB_OPENING_REPORT='nmb48-2011-new-year-first-theater-performance-dareka-no-tameni';
const NMB_THEATER_RESPONSES=new Set(['nmb-notice-read','nmb-notice-save','nmb-notice-compare','nmb-report-read','nmb-report-save']);
const SEIBU_DOME_MOMENTS=[SEIBU_DOME_NOTICE,SEIBU_DOME_OVERSEAS,SEIBU_DOME_GUIDE,SEIBU_DOME_DAY1,SEIBU_DOME_TEAM4,SEIBU_DOME_FINAL] as const;
const SEIBU_DOME_RESPONSES=new Set(['seibu-notice-read','seibu-notice-save','seibu-notice-compare','seibu-overseas-read','seibu-overseas-save','seibu-overseas-check','seibu-guide-read','seibu-guide-save','seibu-guide-compare','seibu-day1-read','seibu-day1-save','seibu-day1-compare','seibu-team4-read','seibu-team4-save','seibu-team4-compare','seibu-final-read','seibu-final-save','seibu-final-compare']);
const TEAM8_OKINAWA_RESPONSES=new Set(['team8-okinawa-notice-read','team8-okinawa-notice-save','team8-okinawa-ticket-read','team8-okinawa-ticket-save','team8-okinawa-route-read','team8-okinawa-route-save','team8-okinawa-day1-read','team8-okinawa-day1-save','team8-okinawa-day2-read','team8-okinawa-day2-save']);
const DRAFT3_RESPONSES=new Set(['draft3-method-read','draft3-method-save','draft3-result-read','draft3-yahagi-follow','draft3-kobayashi-follow','draft3-result-save']);
const NAEBA_RESPONSES=new Set(['naeba-notice-read','naeba-notice-save','naeba-budget-check','naeba-retro-read','naeba-retro-compare','naeba-retro-save']);
const ASIA_FESTIVAL_RESPONSES=new Set(['asiafest-notice-read','asiafest-notice-save','asiafest-notice-plan','asiafest-tp-cancel-read','asiafest-tp-cancel-save','asiafest-afterparty-read','asiafest-afterparty-compare','asiafest-lineup-read','asiafest-lineup-save','asiafest-report-read','asiafest-report-compare','asiafest-report-save']);
const BEGINNER_PV_RESPONSES=new Set(['beginner-pv-rumor-read','beginner-pv-rumor-save','beginner-pv-version-read','beginner-pv-version-compare','beginner-pv-version-save','beginner-pv-chart-read','beginner-pv-chart-compare','beginner-pv-chart-save']);
const UZA_FUKUOKA_RESPONSES=new Set(['uza-fukuoka-read','uza-fukuoka-calendar','uza-fukuoka-lanes-read','uza-fukuoka-lanes-compare','uza-fukuoka-lanes-save']);
const NAGAOKA_RESPONSES=new Set(['nagaoka-notice-read','nagaoka-date-plan','nagaoka-report-read','nagaoka-report-compare','nagaoka-report-save']);
const DAREKA_RESPONSES=new Set(['dareka-notice-read','dareka-tee-budget-check','dareka-theater-report-read','dareka-stream-check','dareka-report-save']);
const BINGO_SHIBUYA_RESPONSES=new Set(['bingo-notice-read','bingo-budget-check','bingo-notice-save','bingo-window-read','bingo-window-save','bingo-eventday-read','bingo-eventday-compare','bingo-eventday-save']);
const AKBINGO_2008_RESPONSES=new Set(['akbingo08-start-read','akbingo08-start-save','akbingo08-watch-route','akbingo08-region-read','akbingo08-region-compare','akbingo08-region-save','akbingo08-oct08-read','akbingo08-oct08-save','akbingo08-oct15-read','akbingo08-oct15-save','akbingo19-retro-read','akbingo19-retro-compare','akbingo19-retro-save']);
const TEAM_B_WAITING_RESPONSES=new Set(['team-b-waiting-system-read','team-b-waiting-system-compare','team-b-waiting-system-save','team-b-waiting-lineup-read','team-b-waiting-lineup-compare','team-b-waiting-lineup-save','team-b-waiting-opening-recheck','team-b-waiting-opening-reflect','team-b-waiting-opening-save','team-b-waiting-name-read','team-b-waiting-name-compare','team-b-waiting-name-save']);
// Game-only sample rate. The official notices give no seats, applicant total, or draw odds.
const WOMEN_ONLY_GAME_SELECTION_CHANCE=AKB_RULES.singleChance;
const seifukuLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，讀報可以留到放學或功課後':s.workplace?.schedule==='rotating'?'你當時要按輪班與休息時間安排閱讀':s.job?'你當時可在工時以外留意音樂消息':'你當時可按家庭與日常安排決定';
  const place=s.residence.country!=='JP'?'你身處日本以外；文章是遊戲中的個人接觸，不能推成2007年跨境可讀率。':s.residence.prefecture==='JP-13'?'你身處東京都，但文章刊出時活動已結束，不證明你曾在澀谷。':`你當時住在${s.residence.prefecture??'日本其他地區'}；這則消息回顧東京已發生的活動，無須把遠征當成粉絲義務。`;
  return `${schedule}；${place}`;
};
const draft3LifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，可把長報道留到放學或功課後':s.workplace?.schedule==='rotating'?'你當時要先對照輪班與休息時間':s.job?'你當時可按工時與休息安排決定讀多少':'你當時可按家庭與日常責任決定讀多少';
  const place=s.residence.country==='JP'?'這是模擬中的事後新聞接觸，不代表你身在東京、加入投票隊伍或使用SHOWROOM。':'你身處日本以外；遊戲中的事後報道接觸不證明當年服務在所在地可用或你曾投票。';
  return `${schedule}；${place}`;
};
const naebaLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；這類過夜行程要先看校曆與家人安排':s.workplace?.schedule==='rotating'?'你當時要對照輪班表與連續休息日':s.job?'你當時要比較工時、收入與可請假時間':'你當時要把家庭責任、預算和兩日行程放在一起考慮';
  const means=household(s).resources==='severe'?'家中資源當時較緊，先顧日常需要也完全合理':household(s).resources==='tight'?'家中預算需要仔細安排，不必為了活動承擔額外壓力':'你可以按當時的家庭資源和個人優先次序衡量';
  const place=s.residence.country==='JP'?`你住在${s.residence.prefecture??'日本'}；這仍不代表苗場在你附近或交通方便`:'你身處日本以外；這是日本境內旅行公告，不推定你當時看得到詳情頁或有跨境參加條件';
  return `${schedule}；${means}；${place}。`;
};
const asiaFestivalLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，先看當地時間會否撞上上課和休息':s.workplace?.schedule==='rotating'?'你當時要把日本開演時間和輪班、休息日對照':s.job?'你當時可先看工作班表與下班後是否有空':'你當時可按家庭日程、照顧責任和休息安排決定';
  const location=s.residence.country==='JP'?'官方開演時間以日本時間標示；仍不代表你當時有設備或能即時收看。':'你身處日本以外；先換算時差並核對當地公告，不能假設平台、付款或直播都可用。';
  const resources=household(s).resources==='severe'?'生活資源較緊時，先顧日常需要完全合理':'是否追看可按當時可用時間、網絡與生活安排決定';
  return `${schedule}；${location}；${resources}。`;
};
const beginnerVideoLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；可以留到放學、補習或功課後讀文字摘要':s.workplace?.schedule==='rotating'?'你當時要按輪班與休息時間決定是否追讀後續':s.job?'你當時可在工時與休息以外決定讀到哪一步':'你當時可按家庭責任、休息和其他興趣自行取捨';
  const place=s.residence.country==='JP'?'模擬接觸的是新聞摘要，不代表你當時看過PV或能使用某個配信服務。':'你身處日本以外；新聞接觸是遊戲中的個人路線，不證明2010年的配信服務在所在地可用。';
  const resources=household(s).resources==='severe'?'生活資源緊張時，免費讀摘要、延期或跳過都合理':'不需買碟、登入平台或觀看影像才算留意過這段歷史';
  return `${schedule}；${place}；${resources}。`;
};
const uzaFukuokaLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；假期公告也不代表可以自行遠行，先看校曆和家人安排':s.workplace?.schedule==='rotating'?'你當時需要把福岡場的固定時段與輪班、休息日對照':s.job?'你當時要看工時、請假可能和來回交通時間':'你當時可按家庭日程、照顧責任和休息安排決定';
  const place=s.residence.country==='JP'?`你住在${s.residence.prefecture??'日本'}；福岡是活動地點，不代表交通方便或能在當天往返`:'你身處日本以外；遊戲中的新聞閱讀不表示你有跨境參加條件或當時取得日本公告';
  const resources=household(s).resources==='severe'?'不必購買CD、付交通費或取得活動券才算讀過這段歷史':'遊戲只比較公告條件，不替你購票、買CD、請假或安排旅行';
  return `${schedule}；${place}；${resources}。`;
};
const nagaokaLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，應先看校曆及家人是否能陪同':s.workplace?.schedule==='rotating'?'你當時要對照兩日的輪班和休息時間':s.job?'你當時要衡量工時、請假可能和往返交通':'你當時可按照顧責任、家庭日程及休息安排決定';
  const place=s.residence.country!=='JP'?'你身處日本以外；新聞閱讀不代表有跨境出席條件':s.residence.prefecture==='JP-15'?'你住在新潟県，場地可能較近，但仍不代表當時能抽空前往':`你住在${s.residence.prefecture??'日本'}；免費入場仍不會消除交通、住宿或時間成本`;
  return schedule+'；'+place+'。';
};
const darekaLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；3月11日是星期一，先看上課安排和家人意見':s.workplace?.schedule==='rotating'?'你當時要對照輪班、休息與換班可能':s.job?'你當時要衡量工時、休息時間和請假是否可行':'你當時可按家庭、照顧責任和休息安排決定';
  const place=s.residence.country==='JP'?'四座劇場分別在秋葉原、栄、難波、博多；居住地只影響你會留意哪一場，不代表有席或到場':'你身處日本以外；官方列出的免費配信期限不證明所在地、端末或網絡當時可用';
  const resources=household(s).resources==='severe'?'讀報、跳過或不買T恤都合理；千円商品不是支持活動的門檻':'可先衡量千円T恤是否符合自己的可支配預算；這個選項不會實際扣款';
  return `${schedule}；${place}；${resources}。`;
};
const bingoShibuyaLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；7月17至20日的購買、查號和晚間時段要先看上課、家人與交通安排':s.workplace?.schedule==='rotating'?'你當時要把7月17至20日的購買窗口、輪班及休息日分開比較':s.job?'你當時要衡量指定店購買窗口、工時和7月20日19時的晚間行程':'你當時可按家庭責任、休息與日常安排決定是否再讀這則公告';
  const place=s.residence.country!=='JP'?'你身處日本以外；東京店舖購買及現場規則不代表你當年可參與或看得到公告':s.residence.prefecture==='JP-13'?'你身處東京都；仍須考慮到渋谷交通、時間和資格，不代表住在店附近':'你身處日本其他地區；往Tower Records渋谷的交通與時間仍是現實門檻，讀報不等於遠征';
  const resources=household(s).resources==='severe'?'家中資源較緊時，略過CD消費完全合理；公告沒有列CD價格，也沒有保證抽中':'公告未列CD價格、抽選總數或中選率；只可衡量自己的預算，不能估算抽中機會';
  return `${schedule}；${place}；${resources}。`;
};
const AKBINGO_KANTO_PREFECTURES=new Set(['JP-08','JP-09','JP-10','JP-11','JP-12','JP-13','JP-14']);
const akbingoLifeCue=(s:State,momentId:string)=>{
  const schedule=age(s)<18?'你當時仍在學；比較是否追節目時可先看校曆、家庭電視安排和自己的休息':s.workplace?.schedule==='rotating'?'你當時要把節目日期、輪班和休息時間一起衡量':s.job?'你當時可按工作班表和家庭責任決定要讀、保存或跳過':'你當時可按家庭、照顧責任與日常安排決定是否追讀';
  const region=momentId===AKBINGO_RETROSPECTIVE_2019
    ?s.residence.country!=='JP'?'J-CAST回顧提供的是日本節目沿革，不證明你所在地有合法電視／回看途徑。':'J-CAST只把早期範圍概括為關東地方；具體台網、縣市覆蓋和你家收視仍未知。'
    :s.residence.country!=='JP'?'日本以外的播出與回看途徑未核實；不推定跨境收視或錄影。'
      :AKBINGO_KANTO_PREFECTURES.has(s.residence.prefecture??'')?'你住在關東範圍；官方檔案是節目列表，不等於你家收到訊號或當晚看過。'
        :'你住在日本其他地區；一則個人節目表記述不能代表整個地區的播出情況。';
  const resources=household(s).resources==='severe'?'不用添置設備、付費訂閱或熬夜才算認識節目；讀官方節目表或略過都可以':'本作不假設家中電視設備、地方台覆蓋、訂閱或錄影條件；可只讀文字';
  const timestamp='已開啟的官方節目檔案沒有標示原始上架時間或各地播出時刻，不由本作補造。';
  return `${schedule}；${region}；${resources}；${timestamp}`;
};
const teamBWaitingLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；先看上課、補習、家人安排與晚間休息':s.workplace?.schedule==='rotating'?'你當時要把18:30公告時段和輪班、換班可能及休息日放在一起':s.job?'你當時可衡量下班時間、收入與是否有空讀消息':'你當時可按家庭日程、照顧責任與休息安排決定';
  const resources=household(s).resources==='severe'?'生活資源較緊時，免費讀公告、稍後再看或跳過都合理':household(s).resources==='tight'?'不需要為了這份名單支出；先顧生活預算亦可':'追不追、記不記名單由你自己的時間和資源決定';
  const place=s.residence.country==='JP'?'公告地點是東京秋葉原劇場；居住在日本不代表交通方便、取得門票或入場':'身處日本以外時，遊戲中的讀報路徑不證明當年有跨境觀看或入場途徑';
  return `${schedule}；${resources}；${place}。`;
};
const yakushijiLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；先看上課、補習、家人安排與晚間休息':s.workplace?.schedule==='rotating'?'你當時要把奈良的公演日期、輪班與休息日放在一起比較，不預設能換班':s.job?'你當時可按工時、收入與休假條件衡量是否繼續追消息':'你當時可按家庭日程、照顧責任與休息安排決定';
  const resources=household(s).resources==='severe'?'生活資源較緊時，免費讀公告、保存日期或略過都合理':household(s).resources==='tight'?'讀報與日程比較不需支出，先顧生活預算亦可':'不必為了理解這場公演購買會員、門票或周邊';
  const place=s.residence.country!=='JP'?'你身處日本以外；本作只模擬一次遊戲內消息接觸，不推定2010年官方網頁的跨境可達性或赴日能力':s.residence.prefecture==='JP-29'?'你住在奈良県；地理接近仍不等於有空、持票或能進入薬師寺':s.residence.prefecture==='JP-13'?'你住在東京都，活動仍在奈良；行程距離與休假需要由玩家自行衡量':'你住在日本其他地區；奈良公演可以先從公告或後來的官方回顧認識，遠征不是追星義務';
  const care=(s.household?.careLoad??0)>=8?'你亦有較重的照顧安排，可把閱讀留待稍後或直接略過':'家庭與日常安排仍可優先';
  return schedule+'；'+resources+'；'+place+'；'+care+'。';
};
const YAKUSHIJI_RESPONSES=new Set(['yakushiji-notice-read','yakushiji-notice-calendar','yakushiji-notice-save','yakushiji-lineup-read','yakushiji-lineup-calendar','yakushiji-lineup-save','yakushiji-logistics-read','yakushiji-logistics-calendar','yakushiji-logistics-save','yakushiji-day-read','yakushiji-day-reflect','yakushiji-day-save','yakushiji-dvd-read','yakushiji-dvd-compare','yakushiji-dvd-save']);
const AKI_MATSURI_RESPONSES=new Set(['aki-matsuri-day-read','aki-matsuri-beginner-note','aki-matsuri-nmb-follow','aki-matsuri-recap-read','aki-matsuri-compare','aki-matsuri-save']);
const RECORD_AWARD_RESPONSES=new Set(['record-award-nomination-note','record-award-nomination-track','record-award-nomination-defer','record-award-result-read','record-award-result-reflect','record-award-result-save','record-award-flying-get-compare','record-award-flying-get-read','record-award-flying-get-save']);
const ORICON_2010_ANNUAL_CHART='akb-2010-oricon-annual-single-chart';
const ORICON_ANNUAL_RESPONSES=new Set(['oricon-annual-read','oricon-annual-compare','oricon-annual-save']);
const SKE_EXCLUSIVE_MOMENT='${MOMENT}';
const SKE_EXCLUSIVE_RESPONSES=new Set(['ske-exclusive-report-read','ske-exclusive-arc-compare','ske-exclusive-headline-save']);
const KAMIKYOKUTACHI_RESPONSES=new Set(['kamikyokutachi-chart-read','kamikyokutachi-editions-compare','kamikyokutachi-save-date']);
const KAMIKYOKUTACHI_ID='akb-2010-kamikyokutachi-first-weekly-album-no1';
const ELECTION_APPEAL_MOMENT='${momentId}';
const ELECTION_APPEAL_RESPONSES=new Set(['election-appeal-roster-read','election-appeal-access-check','election-appeal-save-date']);
const ANIME_EXPO_NOTICE='akb-2010-anime-expo-provisional-live-lineup-and-la-planning';
const ANIME_EXPO_REPORT='akb-2010-anime-expo-local-reports-and-one-attendee-memory';
const FRENCH_KISS_ANNOUNCEMENT='akb-2010-french-kiss-unit-and-anime-theme-announcement',FRENCH_KISS_SCHEDULE='akb-2010-french-kiss-event-schedule-and-cost-check',FRENCH_KISS_RELEASE_REPORT='akb-2010-french-kiss-release-day-screening-report';
const MAEDA_ANNOUNCEMENT='akb-2012-maeda-graduation-announcement-and-election-decline',MAEDA_ELECTION_DECLINE='akb-2012-maeda-election-decline-video-report',MAEDA_DOME_RECAP='akb-2012-tokyo-dome-opening-recap';
const MAEDA_DOME_RESPONSES=new Set(["maeda-march-read","maeda-march-save","maeda-election-read","maeda-election-reflect","dome-1830m-read","dome-first-contact-save"]);
const KASHIWAGI_SOLO_RESPONSES=new Set(["kashiwagi-chart-read","kashiwagi-chart-save","kashiwagi-bluray-read","kashiwagi-bluray-save"]);
const FRENCH_KISS_RESPONSES=new Set(["french-kiss-unit-read","french-kiss-anime-route-check","french-kiss-schedule-save","french-kiss-budget-compare","french-kiss-release-report-read","french-kiss-new-fan-memory-save"]);
const ANIME_EXPO_RESPONSES=new Set(["anime-expo-notice-read","anime-expo-plan-check","anime-expo-post-report-read","anime-expo-report-save"]);
const akiMatsuriLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；放學後讀報或只記下《Beginner》發售日都可以':s.workplace?.schedule==='rotating'?'你當時要把週末戶外活動放回輪班與休息表，不預設能換班':s.job?'你當時可按工時、照顧責任與收入選擇讀報或略過':'你當時可按家庭、學業與日常安排決定要看哪一段';
  const place=s.residence.country==='JP'?(s.residence.prefecture==='JP-13'?'活動在東京・葛西臨海公園；身在東京也不代表能到場':s.residence.prefecture==='JP-27'?'你住在大阪府，NMB48的新消息有地域吸引力；東京現場仍不等於你能遠征':'你住在日本其他地區；這張新聞卡不代表即時觸及或交通可行'):'你身在日本以外；這是模擬的個人新聞接觸，不推定當年跨境媒體、購票或旅程可達';
  return `${schedule}；${place}；雨中演出只是一段報道，不要求你到場或冒雨追星。`;
};
const recordAwardLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；可等放學或功課後讀年末消息':s.workplace?.schedule==='rotating'?'你當時要把12月30日年末時段和輪班、休息日一起衡量，不預設能換班':s.job?'你當時可在工時外讀結果；錯過18:30不會改變獎項':'你當時可按家庭、學業或工作安排決定何時讀報';
  const place=s.residence.country==='JP'?(s.residence.prefecture==='JP-13'?'你在東京都；新聞提到新國立劇場與TBS預定直播，但不代表已獲票或有空收看':s.residence.prefecture==='JP-27'?'你在大阪府；獎項消息可以成為本地生活中的音樂話題，來源沒有證明你能收TBS直播':'你在日本其他地區；預定直播不等於每個地方的實際收視條件'):'你身在日本以外；日本的TBS預定直播不代表所在地有轉播，仍可從當時能接觸的文字消息入坑';
  return schedule+'；'+place+'；不用消費、投票或守候直播來證明喜歡。';
};
const frenchKissLifeCue=(s:State)=>{const schedule=age(s)<18?'你當時仍在學；動畫時段和放學、補習或家庭電視安排可能撞在一起':s.workplace?.schedule==='rotating'?'你要把19時配信與東京活動放回輪班、休息日及通勤表':s.job?'你可按工時、收入和家庭責任比較只讀消息或規劃遠行':'你可依家庭、學業和所在地決定只聽消息、保存日期或略過';const place=s.residence.country==='JP'?'你住在日本仍未必靠近東京；NHK播映、配信及現場活動是不同接觸路徑':'日本節目與配信是否能在你所在地收看未知，仍可由日後報道第一次認識';return schedule+'；'+place+'。消費、申請和成員回應不作推定。'};
const maedaDomeLifeCue=(s:State)=>{const schedule=age(s)<18?'你當時仍在學；先讀新聞或留待課後，不必守候官方影片':s.workplace?.schedule==='rotating'?'輪班者可等休息時讀報，不預設能調班或即時收看':s.job?'你可以按工時、家庭照顧和收入選擇免費閱讀或略過':'可按家庭、學業和生活階段決定何時接觸這段歷史';const place=s.residence.country==='JP'?'地點只影響這個模擬玩家的媒體接觸；居於日本亦不保證看到官方影片或能赴東京':'海外玩家的當年YouTube／Google+可達性未經證實，卡片只模擬一條個人新聞閱讀路徑';return schedule+'；'+place+'。所有選項不花遊戲金錢、不代表到場、觀看或成員私人回應。'};
const kashiwagiSoloLifeCue=(s:State)=>{const schedule=age(s)<18?'你當時仍在學；可把新作品／榜單留到放學後':s.workplace?.schedule==='rotating'?'輪班和休息日未必配合；可先保存，毋須換班':s.job?'你可在工時外免費讀公告，再按收入與家庭責任決定是否買商品':'按家庭、學業和日常安排選擇閱讀、保存或略過';const region=s.residence.country==='JP'?'官方目錄不代表附近店舖有貨':'海外玩家可從公告或後來目錄認識；當年境外可達性未核';return schedule+'；'+region+'。不消費也能留下記憶。'};
const animeExpoLifeCue=(s:State)=>{const schedule=age(s)<18?'你仍在學；洛杉磯的7月行程要和假期、家人及學校安排一起想':s.workplace?.schedule==='rotating'?'你要先看輪班及休息日；展會四天與一場演唱會並不等於你可請到假':s.job?'你可按工時、收入、家庭責任和旅行餘裕比較計劃，不會自動訂票':'你可依家庭、學業、工作和所在地決定要不要追這則海外消息';const place=s.residence.country==='US'?'活動在洛杉磯；身在美國不代表住在洛杉磯附近或有交通／假期':'你在美國以外；是否看見日文公告或洛杉磯英文報道，取決於虛構媒體接觸，來源沒有證明當地普遍可達';return schedule+'；'+place+'。旅費、簽證、演唱會門票及現場到達條件不作推定。'};
const electionAppealLifeCue=(s:State)=>{const schedule=age(s)<18?'你可先在放學後讀名單，不必趕在當日嘗試串流':s.workplace?.schedule==='rotating'?'若輪班或休息不固定，可先保存公告，毋須為一段配信改班':'你可按工作、家庭與休息時間決定是否查閱';const place=s.residence.country==='JP'?'你住在日本；公告上的登記方式仍不代表你的帳號或裝置符合條件':'你住在日本以外；官方頁沒有交代境外可達性，這張卡只模擬個人讀到公開公告，不保證當年影片可播放';return schedule+'；'+place+'。不需要付費、投票或觀看影片來證明喜歡。'};
const kamikyokutachiLifeCue=(s:State)=>`${age(s)<18?'你可以按課業和家庭零用安排，先讀榜或只存日期':s.workplace?.schedule==='rotating'?'你可以把細讀放在輪班表與休息空檔，不需要追即時消息':s.job?'你可在工餘比較目錄，也可只保存資料':'你可以按家庭、興趣與日常時間決定看多少'}。這些只影響虛構玩家的時間取捨，不產生購買或收聽。`;
const skeExclusiveLifeCue=(s:State)=>`${age(s)<18?'你當時仍在學，可把細讀安排在放學後與休息之間':s.workplace?.schedule==='rotating'?'你當時按輪班表及休息時間決定是否細讀':s.job?'你可以在工餘留一小時讀報，也可以只保存日期':'你按家庭、課業與生活安排決定花多少時間'}。這些是虛構玩家的時間取捨；遊戲沒有扣金錢，也不要求購買、請假、收聽直播或改變原有推し。`;
const oriconAnnualLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；可以放學後讀標題，考試與休息優先':s.workplace?.schedule==='rotating'?'你當時按輪班與休息空檔決定是否細讀，不預設可以換班':s.job?'你當時可在工餘讀榜單或只留下日期':'你當時按家庭、學業與日常安排決定要不要花時間比較';
  const resources=household(s).resources==='severe'?'生活資源較緊時，免費讀報或只存日期不需動用購買預算':household(s).resources==='tight'?'讀報不花金錢，可以把有限時間留給更急的生活安排':'閱讀不需購買CD或付費服務';
  const care=(s.household?.careLoad??0)>=8?'你也要先安排照顧責任和休息':'家庭安排仍可優先';
  const place=s.residence.prefecture==='JP-13'?'你住在東京都；住在東京不證明已讀到報道':s.residence.prefecture==='JP-27'?'你住在大阪府；是否接觸報道仍取決於當時可得媒體':'你住在日本其他地區；不把全國媒體接觸當作必然';
  return schedule+'；'+resources+'；'+care+'；'+place+'；保存或略過都不要求購買單曲。';
};
const teamBBeijingLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，讀報可以留到放學或功課後':s.workplace?.schedule==='rotating'?'你當時要按輪班與休息時間安排閱讀':s.job?'你當時可在工時以外留意這則消息':'你當時可按家庭與日常安排決定';
  const place=s.residence.country==='CN'?'你身在中國；事件地點雖是北京，來源沒有說明公開入場條件，也不代表你住在附近或能到場。':s.residence.country==='JP'?'你在日本，這是一則事後報道；不推定新聞在全國同時觸及。':'你身在日本以外；這是模擬中的個人媒體接觸，不推定當年跨境普及或服務可達。';
  return `${schedule}；${place}`;
};
const theaterMilestoneLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，讀完一篇長報告可以留到功課後':s.workplace?.schedule==='rotating'?'你當時要按輪班與休息時間決定是否細讀':s.job?'你當時可在工時以外留意這則劇場消息':'你當時可按家庭與日常安排決定';
  const place=s.residence.country==='JP'&&s.residence.prefecture==='JP-13'?'你住在東京都；讀到報告仍不代表當晚到過秋葉原或進入劇場。':s.residence.country==='JP'?'你住在日本其他地區；可以讀報回看劇場里程碑，不必把遠征當成粉絲義務。':'你身處日本以外；這是模擬中的個人媒體接觸，不推定當年跨境可讀率或現場出席。';
  return `${schedule}；${place}`;
};
const skeProjectLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，讀完公告可以留到放學或功課後':s.workplace?.schedule==='rotating'?'你當時要按輪班與休息時間安排閱讀':s.job?'你當時可在工時以外留意名古屋的新計畫':'你當時可按家庭與日常安排決定是否追看';
  const place=s.residence.country==='JP'&&s.residence.prefecture==='JP-23'?'你住在愛知県；名古屋・栄成為一個近身的新方向，但記者會是公告安排，不代表你能入場或曾到場。':s.residence.country==='JP'?'你住在日本其他地區；名古屋是新的地方據點，關注它不代表你需要遠征。':'你身處日本以外；這是模擬中的個人消息接觸，不推定當年跨境媒體服務或普及率。';
  return `${schedule}；${place}`;
};
const nemousuLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，可先看翌日課堂與家中作息':s.workplace?.schedule==='rotating'?'你當時要對照輪班表、換班可能與睡眠':s.job?'你當時可先看翌日早班、工時與休息安排':'你當時可按家庭作息與其他責任決定';
  const access=s.residence.country==='JP'?'報道指定CSファミリー劇場，但沒有確定你家是否訂閱、設備能否收看或所在地區是否有可用服務。':'你身處日本以外；來源未確立跨境播放或你所在地的可用途徑。';
  return `${schedule}；${access}`;
};
const election2009LifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，可把消息留到放學或功課後':s.workplace?.schedule==='rotating'?'你當時要按輪班表與休息日安排閱讀':s.job?'你當時可在工時以外了解選舉消息':'你當時可按家庭與日常安排決定是否追看';
  const place=s.residence.country==='JP'&&s.residence.prefecture==='JP-13'?'你在東京都；官方提到劇場公布與影片安排，但這不代表你進場或實際收看。':s.residence.country==='JP'?'你在日本其他地區；可留意自己能接觸的媒體，無須把前往東京當成粉絲義務。':'你在日本以外；這是模擬中的個人消息接觸，不推定當年跨境資訊普及或服務可達。';
  return `${schedule}；${place}`;
};
const riverLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，可在放學或功課後看音樂新聞':s.workplace?.schedule==='rotating'?'你當時要在輪班空檔或休息日再看榜單':s.job?'你當時可在工時以外抽空讀消息':'你當時可按家庭與日常安排決定';
  const place=s.residence.country==='JP'&&s.residence.prefecture==='JP-13'?'你身處東京都；這是模擬中的報道接觸，不代表你到過發售活動。':s.residence.country==='JP'?'你身處日本其他地區；新聞摘要可成為追看入口，無須為了排名遠征。':'你身處日本以外；這段個人閱讀不推定當年海外榜單傳播或服務可達。';
  return `${schedule}；${place}`;
};
const parisExpoLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，可把報道留到放學或功課後':s.workplace?.schedule==='rotating'?'你當時要按輪班空檔與休息時間安排閱讀':s.job?'你當時可先看工時與休息日':(s.household?.careLoad??0)>=8?'你當時亦要安排照顧責任，先看有沒有不擠壓休息的空檔':'你當時可按家庭與生活安排決定';
  const place=s.residence.country==='FR'?'你住在法國，與報道所述演出同國；這不代表你在巴黎、知道活動或曾到場。':s.residence.country==='JP'?'你住在日本；遊戲把翌日日本報紙報道抽成一次個人接觸，不推定全國同時得知或赴巴黎。':'你住在日本以外；這是遊戲摘要的一次個人媒體遭遇，不推定2009年當地日文報道可達或跨境傳播普及。';
  return `${schedule}；${place}`;
};
const budokanLifeCue=(s:State,broadcast:boolean)=>{
  const schedule=age(s)<18?'你當時仍在學，可把新聞留到放學後，或先看翌日課堂安排':s.workplace?.schedule==='rotating'?'你當時需要對照輪班及夜班，不預設能換班或熬夜看節目':s.job?'你當時可按工時與休息日決定何時讀報或核對晚間節目':(s.household?.careLoad??0)>=8?'你當時亦有照顧責任，可選擇只保存日期或略過':'你當時可按工作、家庭與日常作息安排消息時間';
  const access=broadcast?(s.residence.country==='JP'?'WOWOW公告是日本境內的獨家播送安排；當時訂閱、接收設備與個人觀看均未核實。':'這份公告是日本WOWOW的獨家播送安排；海外服務可達性未核，本作不推定你能收看。'):'本作抽出一則報紙摘要接觸，不表示你當年實際讀過スポニチ原頁或到過武道館。';
  return `${schedule}；${access}`;
};
const teamRolloutLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，可把長篇報道留到放學或功課後':s.workplace?.schedule==='rotating'?'你當時要按輪班與睡眠安排閱讀，不預設能換班':s.job?'你當時可在工時與休息之外讀消息':(s.household?.careLoad??0)>=8?'你當時亦有照顧責任，可只存標題或略過':'你當時可按家庭、學習與日常作息安排消息時間';
  const place=s.residence.country==='JP'&&s.residence.prefecture==='JP-13'?'舞台消息與東京劇場有關，但閱讀不代表你到過秋葉原或能入場。':s.residence.country==='JP'?'東京公演與你的生活圈可能有距離；讀報不要求遠征，也不推定地方媒體觸及。':'這是遊戲中的個人媒體接觸，不推定你所在地當年可讀日文消息或能跨境赴場。';
  return `${schedule}；${place}`;
};
const teamOsakaLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，可等放學或功課後再讀':s.workplace?.schedule==='rotating'?'你當時要按輪班與睡眠安排閱讀，不預設能換班':s.job?'你當時可在工時與休息之外讀報':(s.household?.careLoad??0)>=8?'你當時亦有照顧責任，可只存線索或略過':'你當時可按自己的學習、工作與家庭日程決定';
  const place=s.residence.country==='JP'&&s.residence.prefecture==='JP-27'?'演出地點在大阪府，與你的生活圈地理上接近；距離不等於有空、買票或入場。':s.residence.country==='JP'?'這是大阪一場有日期的巡演記錄；遠征不是認識它的必要條件。':'你當時在日本以外；這張遊戲媒體卡不推定2010年官方網站的跨境觸及或赴日機會。';
  return `${schedule}；${place}`;
};
const june2006LifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；20:00節目時間與深夜1:05的預定時段分開看，休息與翌日上學都可以優先':s.workplace?.schedule==='rotating'?'你當時要對照晚班、夜班和休息時間；本作不預設能換班或熬夜':s.job?'你當時可按工時與翌日安排決定是否只存下節目時段':(s.household?.careLoad??0)>=8?'你當時亦有照顧責任，可先保存日期或略過，不必犧牲睡眠':'你當時可按學習、工作、家庭與睡眠安排決定是否讀這週報';
  const place=s.residence.country==='JP'&&s.residence.prefecture==='JP-13'?'UDX活動在東京，但住在東京也不等於你到場；各地電視接收情況不由遊戲推定。':s.residence.country==='JP'?'這段回顧提到東京UDX與日本節目時段；地方距離、轉播可達及你是否收看都未知。':'你當時在日本以外；不推定2006年海外電視觸及或你能即時看到日文網頁。';
  return `${schedule}；${place}`;
};
const uemuraLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；可只留下日期或略過，不必即時理解公告的全部內容':s.workplace?.schedule==='rotating'?'你當時要先對照輪班與休息；只讀公告不代表能改變任何成員安排':s.job?'你當時可按工時與日常安排選讀一段或先保存日期':(s.household?.careLoad??0)>=8?'你當時亦有照顧責任；可以保留最短線索或略過，毋須擠壓休息':'你當時可按自己的生活節奏選擇讀多少內容';
  const place=s.residence.country==='JP'?'這是AKB48官方Blog公告；居住日本不代表你當時讀過文章、在劇場或知道最後演出':'本作提供的是來源回顧卡，不證明你在日本以外曾即時看到2006年的日文公告';
  return `${schedule}；${place}`;
};
const teamKOpeningLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；可以先記下日期，稍後再對照課堂和家人安排':s.workplace?.schedule==='rotating'?'你當時需要把公告時間同輪班、休息日對照；保存日期不代表成功換班':s.job?'你當時可先對照工時與可申請空檔；遊戲不替你請假或安排旅程':(s.household?.careLoad??0)>=8?'你當時亦有照顧責任；可以只讀一段或略過，不必擠壓休息':'你當時可按學習、工作與家庭日程決定讀多少';
  const place=s.residence.country!=='JP'?'這是本作的模擬媒體接觸；2006年海外網頁觸及與日文可讀性未核實。':s.residence.prefecture==='JP-13'?'劇場在秋葉原；住在東京都仍不代表你有時間、預約券或能入場。':'劇場在東京秋葉原；日本其他地域的交通與當日可行性未在這張閱讀卡中模擬。';
  return schedule+'；'+place;
};
const teamKFinaleLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；可以讀完報道再回到課堂，不必把追場當作每日功課':s.workplace?.schedule==='rotating'?'你當時需要把這位觀眾的時間取捨，放回自己的輪班與休息節奏中':s.job?'你當時可按工時、收入與可用空檔決定追場密度；這張卡不替你安排請假':'你當時可按家庭責任、興趣和休息需要，決定要不要深入閱讀';
  const place=s.residence.country!=='JP'?'這是本作提供的同期記錄回顧；不表示2006年文章在你的所在地普遍可讀。':s.residence.prefecture==='JP-13'?'即使住在東京都，閱讀也不等於你取得門票或曾在秋葉原。':'你住在日本其他地區；劇場在東京，這張卡只模擬讀報，不假設交通、旅費或入場。';
  return `${schedule}；${place}`;
};
const hanayashikiLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；校曆、暑假與家人安排要按所在地實際情況看':s.workplace?.schedule==='rotating'?'你當時要把7月的活動消息放回輪班與休息日，不假設可以調班':s.job?'你當時可先對照工時、可用時間與生活支出；讀公告不等於請假或得獎':(s.household?.careLoad??0)>=8?'你當時亦有照顧責任；可以只存日期、稍後再看或略過':'你當時可按課堂、工作與家庭日程，決定閱讀多少';
  const place=s.residence.country!=='JP'?'這張模擬媒體卡不證明特典公告在2006年曾廣泛傳到海外，也不推定郵寄可達。':s.residence.prefecture==='JP-13'?'活動在淺草；住在東京都仍不表示你有特典資格或能抽中。':'活動在東京淺草；日本其他地區的交通與特典資格均未在卡中模擬。';
  return `${schedule}；${place}`;
};
const regionalFanSupportTourLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；先看課堂、假期與家人安排，不預設能自行出遠門':s.workplace?.schedule==='rotating'?'你當時要把活動日期對照輪班、換班可能與翌日休息，不預設可請假':s.job?'你當時可對照下班時間、工時與可用預算；只讀資料不會替你訂行程':(s.household?.careLoad??0)>=8?'你當時亦有照顧責任，可以只讀公告或等別人分享，不必把遠征列為義務':'你當時可按學習、工作、家庭和休息安排選讀或略過';
  const prefecture=s.residence.prefecture;
  const departure=prefecture==='JP-27'?'大阪':prefecture==='JP-23'?'名古屋':prefecture==='JP-40'?'福岡':prefecture==='JP-01'?'札幌':null;
  const place=s.residence.country!=='JP'?'你身處日本以外；兩篇報道沒有說明海外參加資格、跨境服務或你的實際可讀途徑。':departure?`報道列有${departure}出發方案；同府県不等於集合地相同、旅費可負擔或當日能出門。`:`報道所列出發地是大阪、名古屋、福岡與札幌；你當時住在${prefecture??'日本其他地區'}，不自動推定路線、轉乘或成本。`;
  return `${schedule}；${place}`;
};
const anisonLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；申請期限與放學、課業及家人安排可能碰在一起':s.workplace?.schedule==='rotating'?'你當時要對照輪班表、截止時間與休息日；遊戲不假設能換班':s.job?'你當時可在工時外讀公告或保存日期，沒有替你請假':'你當時可按家庭、學習與休息安排選讀、保存或略過';
  const place=s.residence.country==='JP'?(s.residence.prefecture==='JP-13'?'活動公告指向水道橋JCB Hall；住在東京都也不等於你能到場':'活動在東京都；住在日本其他地區不自動推定交通或赴場'): '這張模擬媒體遭遇不證明2008年消息曾普遍傳到你所在國，也不推定跨境申請、旅行或收視途徑';
  return `${schedule}；${place}`;
};
const requestHourEarlyLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；首屆活動已過，讀報或購買選擇不要求缺課':s.workplace?.schedule==='rotating'?'你當時要配合輪班與休息時間；存下日記不等於請假追場':s.job?'你當時可把公告商品價放入工時與生活預算考慮':'你當時可按家庭、學習和休息安排選擇讀報、保存或略過';
  const place=s.residence.country==='JP'?(s.residence.prefecture==='JP-13'?'活動在渋谷的SHIBUYA-AX；身處東京都也不證明你曾入場': '你住在日本，但首屆活動在東京；不補造你當時的交通或出席'): '你身處日本以外；這是模擬個人媒體接觸，不證明2008年跨境傳播、訂購或配送可達';
  return `${schedule}；${place}`;
};
const kohakuLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；可以放學後讀報，或只留下日期，毋須為追消息犧牲休息':s.workplace?.schedule==='rotating'?'你當時要把年末消息放回輪班與休息時間，不預設可以換班':s.job?'你當時可按工時、休息日與照顧安排決定讀多少':'你當時可按家庭、學習與日常作息決定讀報、保存或略過';
  const place=s.residence.country==='JP'?'本作只模擬一次個人新聞接觸，不推定全日本同步得知、NHK收視、到場或家庭設備':'本作只模擬一次個人新聞接觸，不推定你所在地當年能即時收到日本新聞、收看NHK或跨境出行';
  return schedule+'；'+place;
};
const heavyRotationLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；可以放學後讀消息，不必熬夜收看':s.workplace?.schedule==='rotating'?'你當時要把8月18日預告放回輪班和休息表，不預設能換班':s.job?'你當時可按工時、休息日和照顧安排決定是否讀報':(s.household?.careLoad??0)>=8?'你當時亦有照顧責任，可只存標題或略過':'你當時可按家庭、學習與日常作息決定讀報或保存';
  const access=s.residence.country==='JP'?'這是個人模擬新聞接觸；官方預告指向NHK-BS2，沒有證明你家有設備或節目如期播出。':'這是個人模擬新聞接觸；不推定日本以外能收NHK-BS2、看到當時日文網頁或即時收到ORICON消息。';
  return schedule+'；'+access;
};
const jankenLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；可以放學後讀，不必為中繼犧牲休息':s.workplace?.schedule==='rotating'?'你當時要先對照輪班與9月21日休息安排，不預設能換班':s.job?'你當時可按工時、休息日及照顧責任決定何時讀報':'你當時可按家庭與生活日程決定讀報、保存或略過';
  const access=s.residence.country==='JP'?'影院清單未能核實；即使在日本，也不推定你所在城市有場次或能買到票。':'這是遊戲中的個人媒體接觸；不推定你所在地當年可收日本消息、存在影院場次或有跨境入場途徑。';
  return schedule+'；'+access;
};
const chanceLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；可放學後讀消息，不必把買碟或聽歌當成粉絲義務':s.workplace?.schedule==='rotating'?'你當時要把發售與榜單消息放回輪班、休息和家庭安排，不預設能換班':s.job?'你當時可在工時及照顧責任以外讀報，也可只保存日期':'你當時可按學習、家庭、照顧與日常時間決定讀報或略過';
  const access=s.residence.country==='JP'?'這是個人模擬新聞接觸，不代表你住處附近有唱片行或當日買到商品。':'這是個人模擬新聞接觸，不推定當年海外可即時讀日文網頁、收到榜單或取得唱片。';
  return schedule+'；'+access;
};
const radioLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；清晨留言、白天課堂與夜間作息未必相配，可只保存線索或略過':s.workplace?.schedule==='rotating'?'你當時要先對照早班、夜班與休息時段；預定節目跨越整日，不代表你可換班':s.job?'你當時可把預定時段放回通勤、工時與照顧安排，再決定只讀還是保存':'你當時可按家中日程與休息需要決定讀報、保存一個時段或略過';
  const reach=s.residence.country==='JP'?'來源沒有列出bayfm收訊範圍或你家中的收音設備；居於日本也不代表實際收聽':'來源沒有列出跨境播送或串流；你身處日本以外時，只能把這張卡視為個人遇到的預告資料';
  return `${schedule}；${reach}`;
};
const akb600secLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，深夜時段可以留到翌日讀報；不需犧牲睡眠':s.workplace?.schedule==='rotating'?'先對照輪班與休息日；看報道不代表成功換班或熬夜追播':s.job?'先放回下班、通勤與照顧時間，亦可只保存消息':'先按家中作息和休息安排，決定讀報、保存或略過';
  const access=s.residence.country==='JP'?'仍需確認當地頻道、家庭設備與實際播出':'來源沒有證明境外可收看或跨境服務';
  return `${schedule}；${access}`;
};
const hongKongElectionLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，可以放學後讀報或只保存日期':s.workplace?.schedule==='rotating'?'先按輪班與休息時段安排；不必為這則報道換班':s.job?'先看工作、通勤與照顧安排，再決定花一兩小時讀資料':'按家庭日程與休息需要選讀、保存或略過';
  const place=s.residence.country==='HK'?'你住在香港；這是本地開票消息，但遊戲接觸不代表你去了官方店、買唱片或參與投票':s.residence.country==='JP'?'你住在日本；香港榜與6月9日日本總選有效票分開，毋須把兩地名次合併':'這則報道談香港的獨立榜；你遇到新聞不代表當地有相同活動、媒體觸及或參與資格';
  return `${schedule}；${place}`;
};
const nmbTheaterLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；可以把12月底與元旦安排留給課堂假期、家人或休息':s.workplace?.schedule==='rotating'?'你當時要先看跨年輪班與休息日；保存日期不代表能換班':s.job?'你當時可先對照跨年工時、休假與照顧責任，再決定花時間讀消息':(s.household?.careLoad??0)>=8?'你當時亦有照顧責任；可以只存一個日期，或把新年安排放在前面':'你當時可按自己的工作、家庭與元旦日程決定是否追看';
  const place=s.residence.country==='JP'&&s.residence.prefecture==='JP-27'?'你當時住在大阪府，劇場位於難波；地理接近不等於有空、申請資格或能入場':s.residence.country==='JP'?'公演在大阪・難波；遠方可以讀地方報道，無須把跨縣遠征當成粉絲義務': '你身處日本以外；這是遊戲中的個人新聞接觸，不推定2010至2011年間海外媒體觸及或赴日條件';
  return `${schedule}；${place}`;
};
const seibuDomeLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；先對照暑假、家庭同行安排和交通接送':s.workplace?.schedule==='rotating'?'你當時要逐日對照輪班、換班可能與休息時間；不預設能請假':s.job?'你當時可把三個日期放回工時、休假申請與照顧責任旁邊':(s.household?.careLoad??0)>=8?'你當時亦有照顧責任，可以只讀消息或選擇休息':'你當時可按工作、家庭、學習與休息安排選讀或保存';
  const place=s.residence.country==='JP'&&s.residence.prefecture==='JP-11'?'你在遊戲中的居住地是埼玉県；場館交通與當日可行性仍未知，接近不等於到場':s.residence.country==='JP'?`你在遊戲中的居住地是${placeName(s.residence)}；西武ドーム行程仍要另查交通與生活成本，這裡不替你算出發或批假結果`:`你在遊戲中的居住地是${placeName(s.residence)}；這張個人新聞接觸不證明當年境外觸及、簽證、跨境交通或你能申請`;
  return `${schedule}；${place}`;
};
const team8OkinawaLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，可按課堂與家人安排決定何時讀消息':s.workplace?.schedule==='rotating'?'你當時要先對照輪班與休息時間，無需假設能換班':s.job?'你當時可把消息放回工作工時與休假安排旁邊':(s.household?.careLoad??0)>=8?'你當時亦有照顧責任，可只保存標題或略過':'你當時可按自己的家庭、學習與休息安排選讀';
  const place=s.residence.country==='JP'&&s.residence.prefecture==='JP-47'?'你在遊戲中的居住地屬沖繩県；公告仍不代表你買票、到場或能用特定交通':s.residence.country==='JP'?'你在遊戲中的居住地是'+placeName(s.residence)+'；沖繩交通與出行成本仍需自行查證':'你在遊戲中的居住地是'+placeName(s.residence)+'；模擬新聞接觸不代表當年境外普遍可讀或能赴日';
  return schedule+'；'+place;
};
const kagekidanLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學；先對照課堂、放學時間與家人同行安排，不預設你能購票。':s.workplace?.schedule==='rotating'?'你當時要逐一比對晚班、輪班和休息日；選擇只記下日程，不代表成功換班。':s.job?'你當時可先對照工時、下班時間與可申請空檔；沒有替你請假或預留交通。':(s.household?.careLoad??0)>=8?'你當時亦有照顧責任；可只存一組日期或略過，不必擠壓休息。':'你當時可按家庭、學習與生活安排選擇是否比較日期。';
  const place=s.residence.country==='JP'&&s.residence.prefecture==='JP-13'?'你住在東京都；場地仍需另查交通與當時可行性，不能直接推成你能到場。':s.residence.country==='JP'?'你住在日本其他地區；東京場次可能涉及交通或住宿，這裡只比較日曆，不替你判定負擔。':'你身處日本以外；官方公告不證明當地曾廣泛傳播或你能跨境出行。';
  return `${schedule}；${place}`;
};
const riverTourLifeCue=(s:State)=>{
  const schedule=age(s)<18?'你當時仍在學，日期可以留到放學後再慢慢比較':s.workplace?.schedule==='rotating'?'你當時要把公告時段與輪班表、休息日逐項對照':s.job?'你當時可以先對照工時與可用週末，不預設一定請到假':'你當時可按家庭責任與日常日程決定要不要記下某一站';
  const stops=[{prefecture:'JP-34',city:'広島'},{prefecture:'JP-01',city:'札幌'},{prefecture:'JP-04',city:'仙台'},{prefecture:'JP-23',city:'名古屋'},{prefecture:'JP-27',city:'大阪'},{prefecture:'JP-40',city:'福岡'}];
  const local=stops.find(stop=>stop.prefecture===s.residence.prefecture);
  const region=s.residence.country==='JP'&&local?`遊戲中的居住地與${local.city}站同屬一道府県；這不等於路程可負擔、行程可配合或你能參加。`:s.residence.country==='JP'?'六站分布在不同地方，你的住處不在主辦城市所在府県；不靠猜測替你計算路程或請假結果。':'六站都在日本；這份模擬不推定海外新聞可達、跨境交通、簽證或你曾到場。';
  return `${schedule}；${region}`;
};
const TOUR_SLOTS=[
  {date:'2007-03-10',city:'東京',prefecture:'東京都',venue:'東京厚生年金会館',time:'開場16:30／開演17:00'},
  {date:'2007-03-11',city:'東京',prefecture:'東京都',venue:'東京厚生年金会館',time:'開場15:30／開演16:00'},
  {date:'2007-03-17',city:'愛知',prefecture:'愛知県',venue:'愛知厚生年金会館',time:'開場16:30／開演17:00'},
  {date:'2007-03-18',city:'福岡',prefecture:'福岡県',venue:'福岡国際会議場メインホール',time:'開場16:30／開演17:00'},
  {date:'2007-03-31',city:'大阪',prefecture:'大阪府',venue:'NHK大阪ホール',time:'開場16:30／開演17:00'},
  {date:'2007-04-01',city:'大阪',prefecture:'大阪府',venue:'NHK大阪ホール',time:'開場15:30／開演16:00'},
] as const;
const tourSlotLabel=(date:string)=>{const slot=TOUR_SLOTS.find(item=>item.date===date);return slot?`${slot.city} ${slot.date}（${slot.time}，均為公告預定時間）`:date;};
const tourPlanLabel=(response:string)=>{
  const match=response.match(/^tour-plan:(single|multi)(?::(.+))?$/);
  if(!match)return '';
  if(match[1]==='multi')return match[2]==='all-six'?'六個預定日期':'多個可能場次';
  return match[2]?tourSlotLabel(match[2]):'一個可能場次';
};
const tourPlanTouchesOsaka=(response:string)=>response.includes('2007-03-31')||response.includes('2007-04-01')||response.includes('all-six');
const tourLocationCue=(s:State)=>{
  if(s.residence.country!=='JP')return '你當時身處日本以外；仍可閱讀公告，但跨境交通、入場途徑與個人資格未由來源確立。';
  const prefecture=s.residence.prefecture;
  if(!prefecture)return '先按所在地比較東京、愛知、福岡、大阪四個站點的交通與生活安排。';
  if(TOUR_SLOTS.some(slot=>slot.prefecture===prefecture))return `你當時住在${prefecture}，可先比較同縣站點；實際交通與可否出門仍要看個人安排。`;
  return `你當時住在${prefecture}，公告列出的站點在東京、愛知、福岡、大阪；跨縣距離與交通成本須按個人情況另查。`;
};
const regionalTvScheduleCue=(s:State)=>s.residence.country!=='JP'?'你身處日本以外；同期日記只提MBS，先核對當時是否有可行接收途徑，沒有也可以略過':age(s)<18?'先跟家人核對電視時段和翌日課堂':s.workplace?.schedule==='rotating'?'先看翌日輪班、休息時間與換班可能':s.job?'先看翌日工時、早班與休息時間':'先衡量家庭作息、睡眠和其他安排';
const teamBReportLifeCue=(s:State)=>`${age(s)<18?'你當時仍在學，可先看放學與功課後的空檔':s.workplace?.schedule==='rotating'?'你當時要按輪班表找時間':s.job?'你當時可按工作班表與休息時間安排':'你當時可按家庭與日常安排決定'}；${s.residence.country==='JP'?(s.residence.prefecture==='JP-13'?'你身處東京都，劇場消息較貼近所在地，但這篇報告仍不證明你能入場。':'你當時身處東京以外，可只讀報告，不必把跨區交通當成必要選擇。'):'你身處日本以外；玩家是否遇到這篇公開網誌屬遊戲情境，不推定當年普遍跨境可讀或可赴日。'}只記錄讀報／了解，不代表本人抽中或到場。`;
const womenOnlyOutcome=(s:State)=>s.akb?.memories.find(memory=>memory.id===WOMEN_ONLY_NOTICE&&memory.response.startsWith('women-only-result-'))?.response;
const womenOnlyLifeCue=(s:State)=>{
  const schedule=s.workplace?.schedule==='rotating'?'先對照輪班、換班與休息日':age(s)<18?'先跟家人核對課堂、同行和交通接送':s.job?'先對照工時、休假申請和往返餘裕':(s.household?.careLoad??0)>=8?'先安排照顧責任及可替手時段':'先看家庭、工作及其他生活安排';
  const place=s.residence.country!=='JP'?'你身處日本以外；公告沒有確立跨境交通、當年網路可達性或你的入場資格。':s.residence.prefecture==='JP-13'?'你在東京都，但仍須自行衡量東京市內往返、時間和家庭安排。':`你在${s.residence.prefecture??'日本其他地區'}；跨區到秋葉原的車程、費用及能否同行均要按角色生活判斷。`;
  return `${schedule}。${place}`;
};
const womenOnlyTrip=(s:State)=>{
  const tier=travelTier(s.residence);
  return {travel:16+tier*18,hours:5+tier*2,leave:s.residence.country!=='JP'?3:tier>=3?2:1};
};
const chocoloveLifeCue=(s:State,channel:'announcement'|'report'|'stream')=>{
  const schedule=age(s)<18?'你當時仍在學，可先衡量功課、社團與家中共用設備':s.workplace?.schedule==='rotating'?'你當時要按輪班與休息日安排':s.job?'你當時可先看工時與休假是否留得出空檔':'你當時可按家庭與日常安排決定';
  const access=channel==='stream'
    ?(s.residence.country==='JP'?'RBB報道免費串流，但未證明你的電腦／網路一定能播放；只核對或嘗試，不保證成功。':'你身處日本以外；報道沒有證明Yahoo!動画在你的地區可用。可只記下歌曲或略過，不需要付費。')
    :channel==='report'
      ?(s.residence.country==='JP'?(s.residence.prefecture==='JP-27'?'你身處大阪府，但讀到報告仍不等於當年持票或本人入場。':'你當時不在大阪府，可讀一位作者的記錄，不必把跨縣交通當成粉絲義務。'):'你身處日本以外；這是玩家閱讀公開網誌的虛構接觸，不代表當時跨境接收率或實體到場。')
      :'公告列出大阪兩場預定お披露目；沒有票價、抽選資格或你的入場途徑，無論遠近都可以先只記消息。';
  return `${schedule}；${access}`;
};
const TEAM8_ROUTES=[
  {slug:'kumamoto',prefecture:'熊本県',place:'熊本',moment:TEAM8_ROUTE_OVERVIEW,source:'AKB15-S771'},
  {slug:'tokushima',prefecture:'徳島県',place:'徳島',moment:'akb-2014-team8-tokushima-event-update',source:'AKB15-S772'},
  {slug:'shizuoka',prefecture:'静岡県',place:'靜岡',moment:'akb-2014-team8-shizuoka-event-update',source:'AKB15-S773'},
  {slug:'nagano',prefecture:'長野県',place:'長野',moment:'akb-2014-team8-nagano-event-update',source:'AKB15-S774'},
] as const;
const team8RouteForMoment=(momentId:string)=>TEAM8_ROUTES.find(route=>route.moment===momentId);
const note=(s:State,text:string,valence:LogEntry['valence']='neutral',causes:string[]=[],sources:string[]=[])=>s.log.push({id:`${s.date}:${s.log.length}`,date:s.date,kind:'life',valence,text,causes,sourceIds:sources});
function pending(s:State,rule:string,title:string,text:string,choices:Choice[],causes:string[]=[],meta?:Pending['akb']):Pending {
  return {id:`${rule}:${s.date}:${s.akb!.seen.length}:${s.akb!.draws.length}`,rule,title,text,choices,causes,origin:'composite_fiction',akb:meta};
}
const dateLabel=(date:string)=>{const [,year,month,day,hour,minute]=date.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/)??[];return year?`${year}年${Number(month)}月${Number(day)}日${hour?` ${hour}:${minute}`:''}`:date;};
const sessionLabel=(p:Pool,session:string)=>p.sessionLabels?.[session]??dateLabel(session);
function dateSubsets(values:string[],maxSize:number):string[][] {
  const results:string[][]=[];
  const visit=(start:number,current:string[])=>{
    if(current.length)results.push([...current]);
    if(current.length>=maxSize)return;
    for(let i=start;i<values.length;i++)visit(i+1,[...current,values[i]!]);
  };
  visit(0,[]);return results;
}
export function canEncounterAkb(s:State):boolean {
  return age(s)>=6&&(s.residence.country==='JP'||s.date>='2010-01-01')&&(s.origin.family.mediaAccess||s.fan.aware||s.skills.language>=4);
}
export function recordAkbWorld(s:State,from:string):void {
  for(const m of AKB_MOMENTS.filter(m=>m.available>from&&m.available<=s.date&&!m.playerOnly&&(m.id!==UEMURA_NOTICE||s.config.healthStories)))s.log.push({id:`${m.available}:${s.log.length}`,date:m.available,kind:'world',valence:'neutral',text:`${m.title}：${m.text}`,causes:[m.availabilityNote??`公開可知日期 ${m.available}；所述實際／預定日期 ${m.date}`],sourceIds:m.sources});
}
function momentReachable(s:State,m:AkbMoment):boolean {
  if (m.id === DECEMBER_2026_RECOLLECTION) {
    return !!s.akb?.memories.some(memory => memory.id === DECEMBER_2026_ANNOUNCEMENT);
  }
  if(m.id===UEMURA_NOTICE&&!s.config.healthStories)return false;
  if(m.id===THEATER8_DMM_REVIVAL&&m.closes&&s.date>m.closes)return false;
  if(m.id===EARLY_THEATER_REHEARSAL_INVITATION&&m.closes&&s.date>m.closes)return false;
  if(m.id===WOMEN_ONLY_RESULT&&(!['women-only-result-selected','women-only-result-not-selected'].includes(womenOnlyOutcome(s)??'')||s.date>(m.closes??'2007-06-02')))return false;
  if(m.audienceCountries&&!m.audienceCountries.includes(s.residence.country))return false;
  if(m.audiencePrefectures&&!m.audiencePrefectures.includes(s.residence.prefecture??''))return false;
  if((m.audiencePrefectures||m.id==='akb-2016-makuhari-national-handshake-event'||m.id==='akb-2017-okinawa-election-cancellation-notice'||m.id==='akb-2019-akbingo-finale')&&m.closes&&s.date>m.closes)return false;
  return true;
}
// Leave is a monthly capacity proxy, never evidence a particular employer approved a calendar date.
export function feasibleDates(s:State):number {
  const w=s.workplace;
  let n=!s.job||s.employment?.arrangement==='leave'?20:w?.schedule==='flexible'?20:w?.notice==='early'||w?.advance?20:w?.schedule==='rotating'?2:4;
  n=Math.min(n,Math.max(0,Math.floor(s.leave))*10,Math.max(0,Math.floor(s.freeHours))*4);
  if((s.household?.careLoad??0)>=12)n=Math.min(n,6);
  if(s.health.temporaryUntil)n=Math.min(n,4);
  return Math.max(0,Math.min(AKB_RULES.maxDates,n));
}
function canPlanConcert(s:State,m:AkbMoment):boolean {
  if(m.id!==KASHIWAGI_2016_FIRST_TOUR)return age(s)>=18;
  const playerAge=age(s);
  return playerAge>=6&&(playerAge>=18||(s.household?.support??0)>=AKB_RULES.tourYouthSupport);
}
function kashiwagiTourAgeNote(s:State):string {
  const playerAge=age(s),support=s.household?.support??0;
  if(playerAge<6)return '小學生以上須購票、未就學兒童不可入場；這次不提供未滿6歲玩家的現場申請路線。';
  if(playerAge<18&&support<AKB_RULES.tourYouthSupport)return `你仍可讀或保存消息；6至17歲現場規劃另要求遊戲家庭支援值達${AKB_RULES.tourYouthSupport}，目前為${support}。這是安排同行的虛構代理值，不是官方資格規定；陪同者票數未模擬。`;
  if(playerAge<18)return `小學生以上須購票；你可按現有家庭支援值${support}規劃一場。支援值門檻${AKB_RULES.tourYouthSupport}只是遊戲同行安排代理，不是官方資格規定；陪同者票數未模擬。`;
  return '成年玩家可自行比較場次；地域旅費、班表與請假均是遊戲估算，不代表真實票價或僱主批准。';
}
export function theaterPool(s:State):Pool {
  const tier=travelTier(s.residence),leave=s.residence.country!=='JP'?3:tier>=3?2:1;
  return {id:`theater:${s.date.slice(0,7)}`,title:'AKB48劇場觀覽',kind:'theater',eventMonth:nextMonth(s.date),dates:20,chance:AKB_RULES.singleChance,ticket:AKB_RULES.theaterTicket,travel:12+tier*16,hours:4+tier*2,leave,sources:[]};
}
export function domePool():Pool {
  const m=akbMoment('dome-2012')!;
  return {id:'dome-2012',title:'2012東京ドーム',kind:'concert',eventMonth:'2012-08',dates:3,chance:AKB_RULES.domeChance,ticket:AKB_RULES.domeTicket,travel:0,hours:0,leave:0,sources:m.sources,moment:m.id};
}
function concertPool(s:State,m=akbMoment('dome-2012')!):Pool {
  const override=AKB_CONCERT_SCHEDULE_OVERRIDES[m.id],sessions=override?.sessions;
  const schedule=sessions?.map(session=>session.dateTime)??(m.dates&&m.dates.length<=3?[...m.dates]:undefined);
  const labels=sessions?Object.fromEntries(sessions.map(session=>[session.dateTime,session.label])):undefined;
  const p:Pool={id:m.id,title:m.title,kind:'concert',eventMonth:schedule?.[0]?.slice(0,7)??m.dates?.[0]?.slice(0,7)??'2025-12',dates:schedule?.length??m.dates?.length??6,chance:m.planChance??AKB_RULES.anniversaryChance,ticket:m.planTicket??AKB_RULES.domeTicket,travel:0,hours:0,leave:0,sources:[...new Set([...m.sources,...(override?.sourceIds??[])])],moment:m.id,opens:override?.opensDate??m.opens,closes:override?.closesDate??m.closes,...(schedule?{schedule}:{}),...(labels?{sessionLabels:labels}:{}),...(override?{ticketPriceJpy:override.ticketPriceJpy,planningNote:override.planningNote}:{})},tier=travelTier(s.residence);
  return {...p,travel:16+tier*18,hours:5+tier*2,leave:s.residence.country!=='JP'?3:tier>=3?2:1};
}
export function poolCapacity(s:State,p:Pool):number {
  // No application to dates the monthly life/work model already rules out.
  const minimumAge=p.id===KASHIWAGI_2016_FIRST_TOUR?6:18;
  if(age(s)<minimumAge||(p.id===KASHIWAGI_2016_FIRST_TOUR&&age(s)<18&&(s.household?.support??0)<AKB_RULES.tourYouthSupport)||s.leave<p.leave||s.freeHours<p.hours||s.energy<55)return 0;
  return Math.min(p.dates,feasibleDates(s));
}
export function lotteryPending(s:State,p:Pool):Pending {
  const n=poolCapacity(s,p),single=n?1:0;
  const scheduled=!!p.opens&&s.date<p.opens;
  const selectableDates=p.id===KASHIWAGI_2016_FIRST_TOUR?Math.min(1,n):n;
  const dateOptions=p.schedule&&p.schedule.length<=4?dateSubsets(p.schedule,selectableDates):p.schedule&&p.schedule.length<=AKB_RULES.maxSelectableSessions?dateSubsets(p.schedule,selectableDates):[];
  const applyChoices:Choice[]=dateOptions.length?dateOptions.flatMap(dates=>{
    const count=dates.length,when=dates.map(session=>sessionLabel(p,session)).join('、'),indices=dates.map(session=>String(p.schedule!.indexOf(session)+1)).join('-');
    const gameDesc=`只為列明場次送出遊戲申請；每場 ${100*p.chance}% 為模擬假設，並非官方中籤率。實際能否配合要看活動月的工作、空檔、旅費、家庭與體力；月度空檔不是僱主批准證明。${p.planningNote?` ${p.planningNote}`:''}${scheduled?`等${p.opens}起才送出。`:''}`;
    const primary=o(`apply-session-set:${indices}`,`${count===1?'只申請':'申請'}${when}｜只參加初回抽選`,gameDesc,{type:'apply',count,dates,...(p.id===KASHIWAGI_2016_FIRST_TOUR?{waitlist:false}:{})},0,Math.ceil(count/4));
    if(p.id!==KASHIWAGI_2016_FIRST_TOUR)return [primary];
    return [primary,o(`apply-session-set:${indices}:waitlist`,`${count===1?'只申請':'申請'}${when}｜初回未中時也參加候補二次抽選`,`${gameDesc} 這會一併登記官方公告所列的候補抽選；若初回已中，遊戲不再抽候補。候補模擬勝率仍是遊戲假設。`,{type:'apply',count,dates,waitlist:true},0,Math.ceil(count/4))];
  }):p.id===KASHIWAGI_2016_FIRST_TOUR?[]:[
    o('apply-one',`${scheduled?'安排':'只'}申請一場 · 至少一中 ${chanceLabel(p.chance,single)}`,`每場 ${100*p.chance}% 假設；先花1小時整理，不收票費。${p.planningNote?` ${p.planningNote}`:''}${scheduled?`等${p.opens}起才送出遊戲申請，下次月度檢查才知道結果。`:''}`,{type:'apply',count:1},0,1),
    ...(n>1?[o('apply-all',`${scheduled?'安排':'申請'}可去的全部 ${n} 場 · 至少一中 ${chanceLabel(p.chance,n)}`,`按獨立抽選假設計算，並非必中。最多${n}場，只保留一場行程。${p.planningNote?` ${p.planningNote}`:''}${scheduled?`等${p.opens}起才送出，期間生活改變可能減少可申請場數。`:''}`,{type:'apply',count:n},0,Math.ceil(n/4))]:[]),
  ];
  return pending(s,'akb_lottery',`${p.title}：要怎樣申請？`,
    `${p.schedule?.length?`按公布的個別場次申請；`:'選定一場，還是申請目前可去的多場？'}中籤只是下一步；要另付票費，活動月再檢查旅費、班表與體力。本段抽選及${p.kind==='theater'?'20個模擬檔期':'個人票務'}為遊戲設定。${p.ticketPriceJpy?` ${p.planningNote??''}遊戲票費${p.ticket}為抽象生活單位，不作日圓換算。`:''}`,[
      ...applyChoices,
      o('lottery-home','今次先在宅關注','不申請、不花費，也不會減少對團體的喜愛。',{type:'home'}),
      o('lottery-skip','先把時間留給其他生活','日後還可以重新規劃；這個檔期不會無限保留。',{type:'close'}),
    ],[`本次可申請 ${n}/${p.dates} 場；受班表、空檔、家庭與本月時間限制`,`單場${100*p.chance}%，至少一次中籤=1−(1−p)^n；假設各場獨立`,`票費 ${p.ticket}；活動月旅費 ${p.travel}／時間 ${p.hours}／空檔 ${p.leave}；均為抽象生活單位`,...(p.ticketPriceJpy?[`官方一般席票價 ${p.ticketPriceJpy} 日圓；遊戲票費不作匯率換算`]:[])],{pool:p});
}
export function akbChoiceReason(s:State,c:Choice):string|null {
  if(c.effect.akb?.type==='member_focus'){
    const moment=akbMoment(c.effect.akb.momentId),member=akbMember(c.effect.akb.memberId);
    if(!moment||!memberListedForMoment(moment,c.effect.akb.memberId)||!member||!memberIsEligible(member,s.date,moment.id))return '這位成員不在這次事件的公開名單或可選日期範圍內';
    if(s.akb?.memberFocus?.some(x=>x.memberId===member.id))return '你已記下想多認識這位成員';
  }
  if(c.effect.akb?.type==='member_roster'){
    const moment=akbMoment(c.effect.akb.momentId);
    const roster=moment?rosterConfigFor(moment):undefined;
    const eventMembers=moment?eventRosterFor(moment.id):[];
    if(!moment||!roster||eventMembers.length!==roster.groupSize*roster.groupLabels.length)return '這則事件沒有可用的具名完整名單';
    if(c.effect.akb.response!=='skip'&&s.date>roster.selectableThrough)return '這份事件名單的遊戲自選期限已過';
    if(c.effect.akb.response==='open'&&s.fan.interest<AKB_RULES.memberSuggestionThreshold)return `熟悉度達 ${AKB_RULES.memberSuggestionThreshold} 後才可查看完整名單`;
  }
  if(c.effect.akb?.type==='apply'){
    const p=s.pending?.akb?.pool;if(!p)return '目前沒有可申請檔期';
    if(c.effect.akb.waitlist&&p.id!==KASHIWAGI_2016_FIRST_TOUR)return '只有這次巡演公告設有候補登記選項';
    if(s.akb?.booking)return '先完成或放下已有行程';
    if(s.akb?.scheduled)return '已有一段待開放的申請安排';
    if(s.akb?.draws.some(d=>d.pool.id===p.id))return '這一輪已申請，不能重抽';
    if(poolCapacity(s,p)<c.effect.akb.count)return `目前班表／交通／體力只容許 ${poolCapacity(s,p)} 場，這個安排不可行`;
    if(c.effect.akb.dates&&(!p.schedule||c.effect.akb.dates.length!==c.effect.akb.count||new Set(c.effect.akb.dates).size!==c.effect.akb.dates.length||c.effect.akb.dates.some(date=>!p.schedule!.includes(date))))return '申請日期與這段已核實的公演日程不一致';
    const futureTourSession=p.id===KASHIWAGI_2016_FIRST_TOUR&&!!c.effect.akb.dates?.some(date=>date.slice(0,10)>s.date);
    if(p.eventMonth<=s.date.slice(0,7)&&!futureTourSession)return '活動月份已到，不能回頭申請';
    if(p.closes&&s.date>p.closes)return `本段公告販售期已於 ${p.closes} 結束，不補造新售票輪次`;
  }
  if(c.effect.akb?.type==='reserve'&&c.effect.akb.eventDate){
    const d=s.akb?.draws.find(item=>!item.resolved);
    if(!d?.wonDates?.includes(c.effect.akb.eventDate))return '只能保留本輪實際抽中的日期';
  }
  return null;
}
function memberRosterPending(s:State,m:AkbMoment,returning=false):Pending {
  const roster=rosterConfigFor(m);
  if(!roster)throw new Error('這則事件沒有設定成員名單分組');
  const members=eventRosterFor(m.id).filter((member):member is NonNullable<ReturnType<typeof akbMember>>=>!!member&&memberIsEligible(member,s.date,m.id));
  const expected=roster.groupSize*roster.groupLabels.length;
  const memberIds=members.map(member=>member.id);
  const groupCounts=new Map(roster.groupLabels.map(label=>[label,0]));
  for(const member of members){const scope=eventScopeFor(member,m.id);if(scope&&groupCounts.has(scope.groupLabel))groupCounts.set(scope.groupLabel,groupCounts.get(scope.groupLabel)!+1);}
  if(new Set(memberIds).size!==expected||members.length!==expected||roster.groupLabels.some(label=>groupCounts.get(label)!==roster.groupSize))throw new Error(`事件限定名單不完整：預期${expected}人，實際${members.length}人`);
  const choices=members.map(member=>{const scope=eventScopeFor(member,m.id)!;return o(`akb-member:${member.id}`,`${scope.groupLabel}${scope.subgroupLabel?`｜${scope.subgroupLabel}`:''}｜${member.nameJa}${scope.identityStatus==='candidate'?'（身份對應候選）':''}`,`按這份事件名單的公開姓名記下想多了解的人；這是玩家自己的追蹤方向，不表示成員私人回應。${scope.identityStatus==='candidate'?'中央身份對應仍待核，本次只按來源姓名列出。':''}`,{type:'member_focus',memberId:member.id,momentId:m.id},0,2);});
  choices.push(o('akb-member-roster-defer',returning?'之後再看看':'先多認識AKB，遲些再選','不作單一成員選擇；待之後再接觸AKB消息、熟悉度到達門檻時，才重新提供這份有期限的名單。',{type:'member_roster',momentId:m.id,response:'defer'}));
  choices.push(o('akb-member-roster-skip','暫時不選，繼續自己的生活','不記下推し、不扣興趣；今次選擇可以略過。',{type:'member_roster',momentId:m.id,response:'skip'}));
  const groups=roster.groupLabels.length===1?`${roster.groupLabels[0]}共${expected}名`:roster.groupLabels.map(label=>`${label} ${roster.groupSize}名`).join('、');
  return pending(s,'akb_member_roster',returning?`你說過想再熟悉一些：要看看${roster.listTitle}嗎？`:`${roster.listTitle}：想先認識哪一位？`,
    `${groups}。${roster.noticeText}${returning?'延期後你又接觸過AKB消息，現在可以重新查看。':''}`,
    choices,[`來源：${m.sources.join('、')}；名單只適用於這次事件`,`名單選項期限 ${roster.selectableThrough} 是遊戲窗口，不是成員在籍日期`,`候選身份保留為候選，不推定個人履歷或私人互動`],{moment:m.id});
}
function deferredMemberRosterPending(s:State,m:AkbMoment):Pending {
  const roster=rosterConfigFor(m);
  if(!roster)throw new Error('缺少延期名單設定');
  return pending(s,'akb_member_roster_return','你又多認識了一點AKB：要重看當年的名單嗎？',
    `你之前選擇先不決定；延期後又接觸了其他AKB消息，熟悉度也達到遊戲門檻。要重新查看${roster.listTitle}，還是繼續留白？`,[
      o('akb-member-roster-return-open',`重新打開${roster.listTitle}`,`打開同一份${roster.groupSize*roster.groupLabels.length}人事件名單；可以選一位、再等等或直接略過。`,{type:'member_roster',momentId:m.id,response:'open'}),
      o('akb-member-roster-return-defer','再過一段時間才決定','如果期限前又有新的AKB接觸、熟悉度仍達門檻，之後才再提醒一次。',{type:'member_roster',momentId:m.id,response:'defer'}),
      o('akb-member-roster-return-skip','不再追這份名單','保留自己的生活節奏；不會減少已累積的喜愛。',{type:'member_roster',momentId:m.id,response:'skip'}),
    ],[`延期後新增至少一次AKB記憶；熟悉度門檻 ${AKB_RULES.memberSuggestionWideThreshold} 為遊戲設計假設`,`完整名單仍限於事件公告，不代表完整在籍資料`],{moment:m.id});
}
function budokanStreamChoices(s:State,m:AkbMoment):Choice[] {
  if(m.id!=='budokan-hulu-streams-20'||!m.closes||s.date>m.closes)return [];
  const sessions=AKB_CONCERT_SCHEDULE_OVERRIDES['budokan-20']?.sessions??[];
  return [
    ...sessions.map(session=>o(`akb-stream-single:${session.dateTime}`,`選購單場配信券 · ${session.label}（¥3,900）`,`官方單場價格為¥3,900；遊戲扣${AKB_RULES.streamSingleTicket}生活單位及1小時，均為本作抽象假設。這只記錄購票選擇，不代表平台已完成交易或你已觀看。播映與回看日期依官方公告；所在地服務、付款方式與時差仍須自行確認。`,{type:'react',id:m.id,response:`stream-single:${session.dateTime}`},AKB_RULES.streamSingleTicket,1)),
    o('akb-stream-pass','選購六場通行券（¥9,800）','官方通行券包含六場配信及兩次Watch Party；遊戲扣10生活單位及1小時是抽象假設。此選項只記錄購票決定，不代表平台交易成功或看完任何一場；所在地可用性和付款方式仍須自行確認。',{type:'react',id:m.id,response:'stream-pass'},AKB_RULES.streamPassTicket,1),
    o('akb-stream-defer','先確認所在地服務與支付方式，之後再決定','不扣生活費。可在官方售票期限前延後一個月再看一次選項；本作沒有自行檢查Hulu的地域支援或帳戶資格。',{type:'react',id:m.id,response:'stream-defer'},0,1),
  ];
}
export function recordDecemberReflection(s: State): void {
  const diary = s.akb?.memories.find(memory => memory.id === DECEMBER_2026_ANNOUNCEMENT);
  if (!diary) return;
  const reflection = diary.response === 'listen'
    ? '手帳裡留著你抄下的五個名字。這一年，你曾停下來，讀過她們十周年的公演公告。'
    : '手帳裡還有你圈起的兩個開演時間。這一年，你把偶像的日程放進自己的生活裡，認真比較過一次。';
  note(s, reflection, 'positive', [diary.observed + ' 的個人選擇'], [DECEMBER_2026_SOURCE]);
}

function news(s:State,m:AkbMoment):Pending {
  if (m.id === DECEMBER_2026_ANNOUNCEMENT || m.id === DECEMBER_2026_RECOLLECTION) {
    const react = (id: string, label: string, description: string, response: 'note'|'listen'|'ignore', hours: number) =>
      o(id, label, description, {type:'react', id:m.id, response}, 0, hours);
    const earlier = s.akb?.memories.find(memory => memory.id === DECEMBER_2026_ANNOUNCEMENT);
    const recalling = m.id === DECEMBER_2026_RECOLLECTION;
    const context = s.residence.country !== 'JP' ? '你在遠方看到日本時間的日程。'
      : s.workplace?.schedule === 'rotating' ? '下個月的輪班表還得一起看。'
      : age(s) < 18 ? '你拿出自己的課表。' : '你打開日曆，看看那天原有的安排。';
    const annotation = earlier?.response === 'listen' ? '上次抄下的五個名字還在頁角。' : '上次圈起的兩個開演時間還在頁角。';
    const options = recalling ? [
      react('dec26-revisit', '為這頁添一句自己的感想', '花一小時回看先前留下的筆記。', 'listen', 1),
      react('dec26-close', '合上手帳', '帶著原本的記憶繼續生活。', 'ignore', 0),
    ] : [
      react('dec26-names', '抄下五位16期生的名字', '花一小時認識預定名單，留下一頁成員筆記。', 'listen', 1),
      react('dec26-times', '把午場、晚場與自己的日程放在一起', '花一小時比對兩個開演時間，記下生活安排。', 'note', 1),
      react('dec26-pass', '先忙自己的事', '關上這份公告。', 'ignore', 0),
    ];
    return pending(s, 'akb_news', m.title, m.text + (recalling ? annotation : context), options,
      [m.availabilityNote ?? '來自先前寫下的個人筆記'], {moment:m.id});
  }
  const old=s.akb!.memories.some(x=>x.id==='10nen-release');
  const yakushijiSeenBefore=YAKUSHIJI_MOMENTS.some(id=>id!==m.id&&s.akb!.memories.some(memory=>memory.id===id&&YAKUSHIJI_RESPONSES.has(memory.response)));
  const yakushijiFollowup=YAKUSHIJI_MOMENTS.includes(m.id as typeof YAKUSHIJI_MOMENTS[number])&&yakushijiSeenBefore?' 你把先前的公演公告／名單與這次消息連成自己的追看次序；這只記錄個人讀報回憶，不代表入會、抽選、買到周邊、赴場或成員私人回應。':'';
  const akiMatsuriSeenBefore=AKI_MATSURI_MOMENTS.some(id=>id!==m.id&&s.akb!.memories.some(memory=>memory.id===id&&AKI_MATSURI_RESPONSES.has(memory.response)));
  const akiMatsuriFollowup=AKI_MATSURI_MOMENTS.includes(m.id as typeof AKI_MATSURI_MOMENTS[number])&&akiMatsuriSeenBefore?' 你把秋祭首日新聞與後來的回顧連成自己的消息順序；這不是到場、收聽或看到NMB48全體名單的證明。':'';
  const priorHanayashikiNotice=m.id==='akb-2006-hanayashiki-single-attendee-diary'&&s.akb!.memories.some(memory=>memory.id==='akb-2006-skirt-hirari-benefit-followup');
  const priorBeginnerNomination=m.id===BEGINNER_RECORD_AWARD_RESULT&&s.akb!.memories.some(memory=>memory.id===BEGINNER_RECORD_AWARD_NOMINATION&&RECORD_AWARD_RESPONSES.has(memory.response));
  const priorKamikyokutachi=m.id===ORICON_2010_ANNUAL_CHART&&s.akb!.memories.some(memory=>memory.id===KAMIKYOKUTACHI_ID&&KAMIKYOKUTACHI_RESPONSES.has(memory.response));
  const priorKamikyokutachiSongs=m.id===KAMIKYOKUTACHI_ID&&s.akb!.memories.some(memory=>(memory.id==='oogoe-diamond-2008'||memory.id==='akb-2009-14th-river-release'||memory.id==='akb-2009-river-first-weekly-no1')&&memory.response!=='ignore');
  const kamikyokutachiFollowup=m.id===KAMIKYOKUTACHI_ID?(priorKamikyokutachiSongs?'你之前曾留意一首收錄曲的公開發售或榜單，現在可從合輯重新整理自己的聆聽線索；這不表示你買過唱片。':'若你此時才開始認識AKB48，也可以從《神曲たち》曲目清單回看早期作品，不需要補造2008或2009年的入坑記憶。'):'';
  const priorOriconAnnual=m.id===BEGINNER_RECORD_AWARD_RESULT&&s.akb!.memories.some(memory=>memory.id===ORICON_2010_ANNUAL_CHART&&ORICON_ANNUAL_RESPONSES.has(memory.response));
  const priorOogoeRelease=m.id===SKE_EXCLUSIVE_MOMENT&&s.akb!.memories.some(memory=>memory.id==='oogoe-diamond-2008'&&memory.response!=='ignore');
  const skeExclusiveFollowup=m.id===SKE_EXCLUSIVE_MOMENT?(priorOogoeRelease?'你曾在2008年留意《大声ダイヤモンド》；現在可以把當年的個人接觸與2015年新消息放在同一條記憶線上，兩件事沒有互相造成。':'如果你在2015年才開始接觸AKB48，這篇報道也可以是第一次認識七年前的W Center；不需要假裝自己當年已經入坑。'):'';
  const recordAwardCallback=m.id===FLYING_GET_RECORD_AWARD_RESULT&&s.akb!.memories.some(memory=>(RECORD_AWARD_MOMENTS.includes(memory.id as typeof RECORD_AWARD_MOMENTS[number])&&RECORD_AWARD_RESPONSES.has(memory.response))||(memory.id===ORICON_2010_ANNUAL_CHART&&ORICON_ANNUAL_RESPONSES.has(memory.response)));
  const priorSuperMarikoBook=m.id==='akb-2010-shinoda-mariko-photobook-release'&&s.akb!.memories.some(memory=>memory.id==='akb-2009-shinoda-super-mariko-photobook-release'&&memory.response!=='ignore');
  const anisonAttendeeMemory=s.akb!.memories.find(memory=>memory.id===ANISON_ATTENDEE&&(memory.response==='anison-attendee-read'||memory.response==='anison-attendee-save'));
  const anisonReleaseFollowup=m.id==='oogoe-diamond-2008'&&anisonAttendeeMemory?` 你在${anisonAttendeeMemory.observed}讀過／保存過一位觀眾對發售前披露的記述；今日是正式發售日。這只把兩個公開日期接到你的個人記憶，不證明你曾在會場聽過、買到初回盤或取得握手券。`:'';
  const reqHourRankingMemory=s.akb!.memories.some(memory=>memory.id===REQHOUR_FINAL&&(memory.response==='reqhour-ranking-read'||memory.response==='reqhour-ranking-save'));
  const reqHourProductMemory=s.akb!.memories.some(memory=>memory.id===REQHOUR_PRODUCT&&(memory.response==='reqhour-product-read'||memory.response==='reqhour-product-save'||memory.response==='reqhour-dvd-order'||memory.response==='reqhour-photobook-order'||memory.response==='reqhour-early-box-order'));
  const reqHourFollowup=m.id===REQHOUR_PRODUCT&&reqHourRankingMemory?' 你早前讀過一位觀眾的最後夜報告；現在看到的是官方後來公布的家庭回看商品，不代表你曾入場。':m.id===REQHOUR_RETRO&&(reqHourRankingMemory||reqHourProductMemory)?' 你之前曾讀過最後夜報告或保存過商品公告；如今才在2014年接觸ORICON回顧。舊訊息與後來的整理分屬不同年份，預算模擬不等於收到或播放DVD。':'';
  const kohakuReportRead=s.akb!.memories.some(memory=>memory.id===KOHAKU_REPORT&&(memory.response==='kohaku-report-read'||memory.response==='kohaku-report-save'));
  const kohakuReturnRead=s.akb!.memories.some(memory=>memory.id==='akb-2009-kohaku-return-selection'&&memory.response!=='ignore');
  const kohakuReturnFollowup=m.id==='akb-2009-kohaku-return-selection'&&kohakuReportRead?' 你在2008年先讀過一篇NHK Hall報道中對紅白的期待；如今才遇上2009年的出場名單消息。這只是你的閱讀次序，不代表前一年的報道促成了入選。':'';
  const kohakuAbsenceFollowup=m.id===KOHAKU_ABSENCE&&kohakuReportRead?' 你先讀過演出報道，再遇上公開名單；這是玩家自己的消息順序，不能推成名單缺席原因或任何人的共同感受。':'';
  const kohakuNewYearFollowup=m.id===KOHAKU_NEWYEAR&&kohakuReturnRead?' 你之前已留意2009年的出場公告，現在讀到一位研究生在元旦發出的前夜回顧；閱讀不證明你看過直播或認識完整出演名單。':'';
  const heavyReleaseMemory=s.akb!.memories.some(memory=>memory.id===HEAVY_RELEASE&&(memory.response==='heavy-release-read'||memory.response==='heavy-release-save'));
  const heavyChartFollowup=m.id===HEAVY_CHART&&heavyReleaseMemory?' 你先前讀過或保存發售日及電視預告；現在再遇到ORICON的首週榜單。這只是你的消息閱讀順序，不證明你買碟、聽過首播或看過NHK-BS2。':'';
  const jankenNoticeMemory=s.akb!.memories.some(memory=>memory.id===JANKEN_NOTICE&&(memory.response==='janken-notice-read'||memory.response==='janken-notice-save'));
  const jankenFollowup=m.id===JANKEN_RESULT&&jankenNoticeMemory?' 你之前讀過或保存了影院中繼預告；現在才看到賽果與參賽者轉錄。這只記錄你的消息先後，不代表你到影院、買票或看過直播。':'';
  const jankenResultMemory=s.akb!.memories.some(memory=>memory.id===JANKEN_RESULT&&(memory.response==='janken-result-read'||memory.response==='janken-result-save'));
  const chanceReleaseMemory=s.akb!.memories.some(memory=>memory.id===CHANCE_RELEASE&&(memory.response==='chance-release-read'||memory.response==='chance-release-save'));
  const chanceFollowup=m.id===CHANCE_RELEASE&&jankenResultMemory?' 你早前讀過猜拳大會賽果；現在遇上19th單曲發售日。這是你的閱讀先後，不表示你買碟、聽過歌或認為銷量由比賽造成。':m.id===CHANCE_CHART&&chanceReleaseMemory?' 你之前讀過或保存發售日期；現在接觸ORICON首週報道。這只記錄自己的消息次序，不代表購買或收聽。':m.id===CHANCE_CHART&&jankenResultMemory?'你早前讀過猜拳賽果；如今直接讀到ORICON年末榜單。這是你的個人閱讀順序，不證明你當時留意過每個成員或買過單曲。':'';
  const akb600secNoticeMemory=s.akb!.memories.some(memory=>memory.id===AKB600SEC_NOTICE&&(memory.response==='akb600sec-notice-read'||memory.response==='akb600sec-notice-save'));
  const akb600secFollowup=m.id===AKB600SEC_JULY12&&akb600secNoticeMemory?' 你早前先讀到系列預告，現在才讀到首批成員報道與高橋みなみ的當夜預告；這只記錄個人讀報次序，不代表你有電視設備或實際收看。':'';
  const nmbNoticeMemory=s.akb!.memories.some(memory=>memory.id===NMB_FIRST_NOTICE&&(memory.response!=='ignore'));
  const nmbOpeningFollowup=m.id===NMB_OPENING_REPORT&&nmbNoticeMemory?' 你之前曾讀過或保存初日公告，現在才遇到地方媒體的事後回顧；這是你的個人消息次序，不代表你申請、中選或到場。':'';
  const team8FirstAnniversaryMemory=s.akb!.memories.some(memory=>memory.id===TEAM8_FIRST_ANNIVERSARY&&TEAM8_ANNIVERSARY_RECALL_RESPONSES.has(memory.response));
  const team8OkinawaPrior=s.akb!.memories.some(memory=>memory.id!==m.id&&TEAM8_OKINAWA_MOMENTS.includes(memory.id as typeof TEAM8_OKINAWA_MOMENTS[number])&&TEAM8_OKINAWA_RESPONSES.has(memory.response));
  const team8OkinawaFollowup=TEAM8_OKINAWA_MOMENTS.includes(m.id as typeof TEAM8_OKINAWA_MOMENTS[number])&&(team8OkinawaPrior||team8FirstAnniversaryMemory)?(team8FirstAnniversaryMemory?' 你在自己的時間線讀過或保存Team 8一周年報道；如今遇到沖繩二周年消息，兩者只連起個人讀報先後，不表示申請、中籤、旅行或在場。':' 你先前已在自己的時間線留意過這場沖繩二周年的另一則消息；這次只接上個人讀報先後，不表示申請、中籤、出發或在場。'):'';
  const draft3MethodMemory=m.id===DRAFT3_RESULT&&s.akb!.memories.some(memory=>memory.id===DRAFT3_METHOD&&(memory.response==='draft3-method-read'||memory.response==='draft3-method-save'));
  const draft3ResultFollowup=draft3MethodMemory?' 你之前先讀過投票方法，現在才遇到指名結果；這只記下自己的新聞次序，不表示曾登入、投票或參與選隊。':'';
  const draft3YahagiMemory=m.id==='akb-2019-56th-release'&&s.akb!.memories.some(memory=>memory.id===DRAFT3_RESULT&&memory.response==='draft3-yahagi-follow');
  const naebaNoticeMemory=m.id===NAEBA_TOUR_RETROSPECTIVE&&s.akb!.memories.some(memory=>memory.id===NAEBA_TOUR_NOTICE&&(memory.response==='naeba-notice-read'||memory.response==='naeba-notice-save'||memory.response==='naeba-budget-check'));
  const naebaFollowup=naebaNoticeMemory?' 你在2007年曾把苗場一泊二日公告留在個人時間線；今天只是多年後再讀到相關回顧，不能證明你曾報名、付費、出發或見過任何成員。':'';
  const asiaFestivalPrior=m.id!==ASIA_FESTIVAL_ANNOUNCEMENT&&s.akb!.memories.some(memory=>memory.id===ASIA_FESTIVAL_ANNOUNCEMENT&&ASIA_FESTIVAL_RESPONSES.has(memory.response));
  const asiaFestivalFollowup=ASIA_FESTIVAL_MOMENTS.includes(m.id as typeof ASIA_FESTIVAL_MOMENTS[number])&&asiaFestivalPrior?' 你早前已把3月的跨團公告放入自己的時間線；這次是另一則地區／名單／媒體消息，不代表曾購票、觀看或參與。':'';
  const beginnerPvPrior=m.id!==BEGINNER_PV_RUMOR&&s.akb!.memories.some(memory=>BEGINNER_PV_MOMENTS.includes(memory.id as typeof BEGINNER_PV_MOMENTS[number])&&BEGINNER_PV_RESPONSES.has(memory.response));
  const beginnerPvFollowup=BEGINNER_PV_MOMENTS.includes(m.id as typeof BEGINNER_PV_MOMENTS[number])&&beginnerPvPrior?' 你先前已在自己的時間線讀過這個版本話題的另一則報道；這只連結個人讀報順序，不補成看過PV或認同任何傳聞。':'';
  const uzaFukuokaPrior=m.id===UZA_FUKUOKA_UPDATE&&s.akb!.memories.some(memory=>memory.id===UZA_FUKUOKA_NOTICE&&UZA_FUKUOKA_RESPONSES.has(memory.response));
  const uzaFukuokaFollowup=m.id===UZA_FUKUOKA_UPDATE&&uzaFukuokaPrior?' 你先前讀過2月7日的16人預定公告；這次是2月8日lane表更新。它提供了另一個日期的閱讀記憶，但沒有證明任何人最後出演或你到場。':'';
  const nagaokaPrior=m.id===NAGAOKA_REPORT&&s.akb!.memories.some(memory=>memory.id===NAGAOKA_NOTICE&&NAGAOKA_RESPONSES.has(memory.response));
  const nagaokaFollowup=m.id===NAGAOKA_REPORT&&nagaokaPrior?' 你先前保存過長岡祭典的預定名單或日程；現在讀到官方活動後回顧。這只連結自己的讀報次序，不表示曾到場。':'';
  const darekaPrior=m.id===DAREKA_THEATER_REPORT&&s.akb!.memories.some(memory=>memory.id===DAREKA_NOTICE&&DAREKA_RESPONSES.has(memory.response));
  const darekaFollowup=m.id===DAREKA_THEATER_REPORT&&darekaPrior?' 你此前先讀過或評估過當日公告；現在才遇到四劇場回顧。這只連接自己的消息先後，不代表買過T恤、獲得座位或曾觀看配信。':'';
  const draft3YahagiFollowup=draft3YahagiMemory?' 你在2018年曾留意矢作萌夏由多隊競逐、抽選後歸AKB Team K的公開報道；現在讀到她於2019年獲選為56th Single「サステナブル」Center的公告。這只是你的回看線索，不能推成選秀造成該任命、她知道你的支持，或你一路追蹤到此。':'';
  const team8Route=team8RouteForMoment(m.id);
  const team8PriorPlan=team8Route&&s.akb!.memories.some(memory=>memory.response===`team8-route-plan:${team8Route.slug}`&&memory.observed<m.available);
  const tourPlan=s.akb!.memories.find(memory=>memory.id===TOUR_ANNOUNCEMENT&&memory.response.startsWith('tour-plan:'));
  const tourPlanKind=tourPlan?tourPlanLabel(tourPlan.response):'';
  const regionalTvPrior=s.akb!.memories.find(memory=>memory.id===REGIONAL_TV_FIRST&&(memory.response==='regional-tv-check'||memory.response==='regional-tv-watch'));
  const womenOutcome=womenOnlyOutcome(s);
  const womenDayMemory=s.akb!.memories.find(memory=>memory.id===WOMEN_ONLY_PERFORMANCE);
  const linkedFocusNames=(s.akb!.memberFocus??[]).filter(item=>m.memberIds?.includes(item.memberId)).map(item=>akbMember(item.memberId)?.nameJa??item.memberId);
  const focusContext=linkedFocusNames.length?`你之前記下想多了解${linkedFocusNames.join('、')}；這則公開消息亦列出相關成員。這是你留意到的公開資料連結，不表示成員知道你的存在或作出私人回應。`:'';
  const noticedSkirtBefore=m.id==='akb-2006-skirt-hirari-benefit-followup'&&s.akb!.memories.some(memory=>memory.id==='indie-second-skirt-hirari-2006');
  const team8TimeCue=s.workplace?.schedule==='rotating'?'先對照輪班表與可換班的日子':age(s)<18?'先和家人核對課堂、交通接送與同行安排':s.job?'先對照班表、休假申請時間和往返餘裕':'先對照家庭安排、交通時間與其他生活責任';
  const team8PlaceCue=team8Route?(s.residence.country==='JP'&&s.residence.prefecture===team8Route.prefecture?`你目前的起點在${team8Route.prefecture}，可先查當地交通與活動窗口；公告免費入場不代表交通免費。`:s.residence.country==='JP'?`如要由現居地跨縣到${team8Route.prefecture}，需另查車程、費用與是否需要住宿。`:`如果身處日本以外，公告不提供跨境交通或入境安排；先核對自己的時間、費用與當時可行性。`):'';
  const team8Ended=!!m.closes&&s.date>m.closes;
  const team8Context=m.id===TEAM8_ROUTE_OVERVIEW?`${team8Ended?'四個週末的公告窗口已過；現在只可回看路線，不能補記成當年出席。':`${team8TimeCue}。四站距離與交通條件各異，免費入場不代表旅費免費；你可先比較地點，不必選行程。`}`:team8Route?(team8Ended?`活動窗口已過；${team8PriorPlan?`你當時曾暫存${team8Route.prefecture}週末，但計劃沒有被記成請假、出發或出席。`:''}現在只可回看公告，不能補記成當年到場。`:team8PriorPlan?`你早前把${team8Route.prefecture}這個週末暫存為可能行程；本次公告補上當時公布的場地／時段，讓你重新衡量。之前的計劃仍不等於請假、出發或到場。`:`${team8TimeCue}。${team8PlaceCue}`):'';
  const tourContext=m.id===TOUR_ANNOUNCEMENT?(s.date>'2007-01-15'?'柱の会先行登記期限已過；這不代表曾有一般販售或其他入場途徑。':`${tourLocationCue(s)}${age(s)<18?'先與家人核對同行、課堂和交通安排。':s.workplace?.schedule==='rotating'?'先對照輪班表和可換班日期。':s.job?'先對照工作班表、休假申請與跨城市交通。':'先核對工作、家庭和出行時間。'}這張卡只記規劃意向，不代表會員身分、實際申請或入場。`):m.id===TOUR_ROSTER_POOL&&tourPlan?`你早前把「${tourPlanKind}」放進私人日程筆記；1月19日公告仍只是26名候選、預定選出20人，每站人選要待拍攝班表後公布。沒有實際送出FC申請。`:m.id===TOUR_CITY_UPDATE&&tourPlan?`你之前比較過「${tourPlanKind}」；這次官方更新涉及愛知、福岡的預定出演安排，可以重新衡量想追的城市。先前的日程筆記不代表已抽中或到場。`:m.id===TOUR_OPENING_REPORT&&tourPlan?`你早前比較過「${tourPlanKind}」；現在讀到東京首站的同期報道。這不證明你曾到任何場次，也不替你補造巡演其他場次的出席紀錄。`:'';
  const regionalTvContext=m.id===REGIONAL_TV_FIRST&&tourPlan&&tourPlanTouchesOsaka(tourPlan.response)?`你早前把大阪3月31日／4月1日的預定日，或整組巡演日期，列入私人比較；這位日記作者也寫大阪行程難安排，但沒有解釋原因。這只是兩份個人日程各自碰上同一日期，不表示你的工作、家庭或預算與作者相同。`:m.id===REGIONAL_TV_FOLLOWUP&&regionalTvPrior?`你前一日選擇核對MBS時段／家庭安排，或嘗試留意預定節目；翌晨這位作者發了自己的觀後日記。它不證明你的訊號正常、節目完整播出或你看過同一內容。`:'';
  const womenOnlyContext=m.id===WOMEN_ONLY_RESULT
    ?womenOutcome==='women-only-result-selected'?`本作抽樣結果：你收到模擬當選通知。抽樣沿用一般劇場玩法的${Math.round(WOMEN_ONLY_GAME_SELECTION_CHANCE*100)}%參數，只是GAME_ASSUMPTION，絕非當年官方中籤率；下一步仍要衡量行程。`:`本作抽樣結果：你沒有收到模擬當選通知。這是遊戲抽樣，不是歷史個人紀錄；官方曾列咖啡區螢幕與候補流程，仍可選擇查看。`
    :m.id===WOMEN_ONLY_PERFORMANCE
      ?womenOutcome==='women-only-result-selected'?`你早前選擇模擬報名，本作抽樣把你列作「模擬當選」；只有玩家再選擇並支付抽象成本，才會記作虛構觀演。這不是歷史中選或實際入場紀錄。`:womenOutcome==='women-only-result-not-selected'?`你早前選擇模擬報名，但本作抽樣沒有給你當選名額；如果當時條件適用且能到場，仍可考慮候補或咖啡螢幕，結果不會自動成功。`:`目前沒有你的模擬報名／當選紀錄；當日公告仍容許其他女性領取候補整理券，是否符合條件與能否前往由玩家自行判斷。`
    :m.id===WOMEN_ONLY_AFTERMATH
      ?womenDayMemory?.response==='women-only-attend'?`你在遊戲中選擇了按模擬當選安排前往；這是玩家生成的親歷路線，不表示真實玩家身份或成員認識你。`:womenDayMemory?.response==='women-only-cafe'?`你在遊戲中選擇到咖啡區看螢幕；這不代表取得劇場票或與成員互動。`:womenDayMemory?.response==='women-only-standby'?`你在遊戲中嘗試候補，但沒有把未知的取消結果改寫成成功入場。`:''
    :'';
  const skeProjectMemory=s.akb!.memories.find(memory=>memory.id===SKE_PROJECT_ANNOUNCEMENT&&(memory.response==='ske-project-read'||memory.response==='ske-project-save'));
  const nemousuPreviewMemory=s.akb!.memories.find(memory=>memory.id===NEMOUSU_PREVIEW&&(memory.response==='nemousu-preview-read'||memory.response==='nemousu-access-check'));
  const skeDebutFollowup=m.id==='ske48-2008-sunshine-sakae-theater-debut'&&skeProjectMemory?(skeProjectMemory.response==='ske-project-read'?' 你在初夏讀過名古屋擴展計畫；現在才從後來的報道得知劇場初日，當時的「今秋」已成為一段新據點的開始。這是你自己的追看脈絡，不表示你參加了記者會或去過劇場。':' 你曾把6月5日記者會安排存下，等秋天再看消息；現在讀到劇場初日的後續報道。保存日期不表示你到場、聽到記者會內容或見證公演。'):'';
  const nemousuDvdFollowup=m.id===NEMOUSU_DVD_REPORT&&nemousuPreviewMemory?` 你去年曾讀過節目預告或核對過家中收視與夜間作息；這次只讀到DVD發售報道。之前的核對不證明你收過訊號，也不代表現在買到或看過DVD。`:'';
  const electionCampaignMemory=s.akb!.memories.some(memory=>memory.id===ELECTION_CAMPAIGN&&(memory.response==='election-read'||memory.response==='election-save'));
  const electionFirstMemory=s.akb!.memories.some(memory=>memory.id===ELECTION_FIRST&&(memory.response==='election-read'||memory.response==='election-save'));
  const electionInterimMemory=s.akb!.memories.some(memory=>memory.id===ELECTION_INTERIM&&(memory.response==='election-read'||memory.response==='election-save'));
  const electionFollowup=m.id===ELECTION_FIRST&&electionCampaignMemory?' 你之前讀過或保存過規則公告；現在才看到第一張速報。這是自己的消息順序，不代表投票或進過劇場。':m.id===ELECTION_INTERIM&&electionFirstMemory?' 你在較早時留意過速報；如今再遇中間結果。這只連起兩次個人讀報記憶，不重建名單或票數變化。':m.id===ELECTION_2009_RESULTS&&(electionCampaignMemory||electionFirstMemory||electionInterimMemory)?' 這場選舉在你自己的時間線裡曾有公告、速報或中間更新；讀過哪些部分由你決定，沒有記成投票、到場或完整跟看。':'';
  const riverDailyMemory=s.akb!.memories.some(memory=>memory.id===RIVER_DAILY&&(memory.response==='river-report-read'||memory.response==='river-report-save'));
  const riverFollowup=m.id===RIVER_WEEKLY&&riverDailyMemory?' 你之前已讀過或保存《RIVER》初日榜消息；這次才遇上首週週榜結果。日榜與週間榜各有自己的統計期，之前的記憶不代表購買唱片或連續追蹤。':'';
  const riverTourMemory=s.akb!.memories.some(memory=>RIVER_TOUR_MOMENTS.includes(memory.id as typeof RIVER_TOUR_MOMENTS[number])&&(memory.response==='river-tour-read'||memory.response==='river-tour-save'));
  const riverTourFollowup=RIVER_TOUR_MOMENTS.includes(m.id as typeof RIVER_TOUR_MOMENTS[number])&&riverTourMemory?' 你之前已讀過或保存過《RIVER》全國握手會預告；這則更新只把新的官方預定時段接到你的個人消息時間線，不代表買碟、出行或到場。':'';
  const infinityScheduleMemory=s.akb!.memories.find(memory=>memory.id===KAGEKIDAN_NOTICE&&['kagekidan-schedule-read','kagekidan-schedule-save-a','kagekidan-schedule-save-b','kagekidan-schedule-compare'].includes(memory.response));
  const infinityPressMemory=s.akb!.memories.find(memory=>memory.id===KAGEKIDAN_PRESS&&(memory.response==='kagekidan-pia-read'||memory.response==='kagekidan-pia-save'));
  const infinityContext=m.id===KAGEKIDAN_PRESS&&infinityScheduleMemory?' 你之前整理過兩組預定時段；這篇公開彩排報道補上作品介紹，但不代表你成功申請或看過演出。':m.id===KAGEKIDAN_DIARY&&(infinityScheduleMemory||infinityPressMemory)?' 你之前留過官方時段或讀過開演前報道；這是一位觀眾對11月7日下午B組場次的個人記述，與你的私人日程筆記並列，不證明你本人到場。':'';
  const budokanReportMemory=s.akb!.memories.some(memory=>memory.id===BUDOKAN_FIRST&&(memory.response==='budokan-first-read'||memory.response==='budokan-first-save'));
  const budokanContext=m.id===BUDOKAN_BROADCAST&&budokanReportMemory?' 你之前已在自己的消息時間線留意過初武道館報道；這次只多了一個播送方公布的預定電視檔期，沒有替你補成收看紀錄。':'';
  const priorTeamRolloutMemory=s.akb!.memories.some(memory=>TEAM_ROLLOUT_MOMENTS.includes(memory.id as typeof TEAM_ROLLOUT_MOMENTS[number])&&TEAM_ROLLOUT_RESPONSES.has(memory.response));
  const teamRolloutFollowup=TEAM_STAGE_MOMENTS.some(id=>id===m.id)&&priorTeamRolloutMemory?' 你早前已讀過或保存過組閣／另一隊的新公演消息；這次只是下一段報道接上自己的追看時間線，不代表熟悉全部成員、到場或每一隊都跟過。':'';
  const electionAppealReminder=m.id===ELECTION_APPEAL_MOMENT?' 公告列名和串流條件只提供查閱線索，沒有影片對白或成功觀看證據。':'';
  const maedaDomePrior=m.id===MAEDA_ELECTION_DECLINE?s.akb!.memories.some(x=>x.id===MAEDA_ANNOUNCEMENT&&MAEDA_DOME_RESPONSES.has(x.response)):m.id===MAEDA_DOME_RECAP?s.akb!.memories.some(x=>(x.id===MAEDA_ANNOUNCEMENT||x.id===MAEDA_ELECTION_DECLINE)&&MAEDA_DOME_RESPONSES.has(x.response)):false;
  const maedaDomeCallback=m.id===MAEDA_ANNOUNCEMENT?' 新飯可以由3月25日公開公告開始':m.id===MAEDA_ELECTION_DECLINE?(maedaDomePrior?'你曾記下3月25日的公告；4月4日是後來公開的選舉決定。':'若你到4月4日才接觸這段消息，可由今天開始，不補造3月記憶。'):m.id===MAEDA_DOME_RECAP?(maedaDomePrior?'你曾保存春天的公告或退選消息；這是8月的演出及翌日回顧，個人記憶可以接連起來。':'你可以在巨蛋首日後才第一次認識這段故事；沒有追過前面消息也完全成立。'):'';
  const frenchKissPrior=m.id===FRENCH_KISS_SCHEDULE?s.akb!.memories.some(x=>x.id===FRENCH_KISS_ANNOUNCEMENT&&FRENCH_KISS_RESPONSES.has(x.response)):m.id===FRENCH_KISS_RELEASE_REPORT?s.akb!.memories.some(x=>x.id===FRENCH_KISS_SCHEDULE&&FRENCH_KISS_RESPONSES.has(x.response)):false;
  const frenchKissCallback=m.id===FRENCH_KISS_ANNOUNCEMENT?' 新飯可以從劇場公告與動畫歌曲消息開始':m.id===FRENCH_KISS_SCHEDULE?(frenchKissPrior?' 你曾讀過新單位消息，現在把預告日期和生活班表放在一起':' 若你此時才認識這組人，可以先只存日期'):m.id===FRENCH_KISS_RELEASE_REPORT?(frenchKissPrior?' 你早前讀過預告；現在把預告和事後報道分開':' 這篇事後報道也可以成為你的首次接觸') :'';
  const animeExpoPriorNotice=m.id===ANIME_EXPO_REPORT&&s.akb!.memories.some(memory=>memory.id===ANIME_EXPO_NOTICE&&ANIME_EXPO_RESPONSES.has(memory.response));
  const animeExpoCallback=m.id===ANIME_EXPO_NOTICE?' 你正讀的是事前行程與暫定名單，後續仍要分辨實際報道':m.id===ANIME_EXPO_REPORT?(animeExpoPriorNotice?' 你先前讀過官方預告；現在把兩則事後報道與事前名單分開，沒有把單一遊記推成普遍規則':' 若你此時才接觸AKB48，也可從一位海外新飯的個人故事開始，無須補造早年入坑經歷') :'';
  const priorKashiwagiSolo=s.akb!.memories.find(x=>(x.id===KASHIWAGI_SHORTCAKE_CHART_NOTICE||x.id===KASHIWAGI_SOLO_LIVE_BLURAY_RELEASE)&&KASHIWAGI_SOLO_RESPONSES.has(x.response));
  const kashiwagiSoloFollowup=m.id===KASHIWAGI_BIRTHDAY_WEDDING_RELEASE&&priorKashiwagiSolo?(priorKashiwagiSolo.id===KASHIWAGI_SHORTCAKE_CHART_NOTICE?' 你早前讀過「ショートケーキ」日榜公告；現在可把首次solo作品和後來的單曲目錄連成個人追看線。':' 你此前查過solo live Blu-ray目錄；現在可把作品與影像商品放在自己的回看線。'):'';
  const h193HasNote=(momentId:string)=>s.akb!.memories.some(memory=>memory.id===momentId&&NATIONAL_STADIUM_NOTE_RESPONSES.has(memory.response));
  const priorNationalDvd=s.akb!.memories.find(memory=>[NATIONAL_DVD_PREORDER,NATIONAL_DVD_PACKAGE,NATIONAL_DVD_VENUE].includes(memory.id as typeof NATIONAL_DVD_PREORDER|typeof NATIONAL_DVD_PACKAGE|typeof NATIONAL_DVD_VENUE)&&NATIONAL_DVD_RESPONSES.has(memory.response));
  const nationalDvdContext=m.id===NATIONAL_DVD_PREORDER?nationalDvdLifeCue(s):m.id===NATIONAL_DVD_PACKAGE?nationalDvdLifeCue(s)+(priorNationalDvd?.id===NATIONAL_DVD_PREORDER?' 你較早前留意了普通版預約期；今天補上封面與特典差異，並不代表你已下單。':''):m.id===NATIONAL_DVD_VENUE?nationalDvdLifeCue(s,true)+(priorNationalDvd?' 你之前已把DVD列入消息筆記；會場版仍可能售罄，仍可選一般版或不買。':''):m.id===NATIONAL_DVD_RELEASE?nationalDvdLifeCue(s)+(priorNationalDvd?' 你之前已查過預約、版別或會場銷售；今天普通版開始一般販售，這只延續你的讀報次序。':h193HasNote(NATIONAL_STADIUM_FIRST_DAY)?' 你先前記下3月29日單獨公演；這是該場演出的普通版DVD消息，不包含翌日取消的公演。':' 若你現在才認識這場演出，也可以從普通版發售消息開始；不必補造早期粉絲記憶。'):'';
  const nationalStadiumContext=m.id===NATIONAL_STADIUM_TICKET?nationalStadiumLifeCue(s):m.id===NATIONAL_STADIUM_WEATHER?nationalStadiumLifeCue(s)+(h193HasNote(NATIONAL_STADIUM_TICKET)?' 你較早前記過一般售票公告；這次是另一則官方完售與天候通知，並不代表你已申請死角席。':''):m.id===NATIONAL_STADIUM_FIRST_DAY?nationalStadiumLifeCue(s)+((h193HasNote(NATIONAL_STADIUM_TICKET)||h193HasNote(NATIONAL_STADIUM_WEATHER))?' 你此前讀過行程或天候公告；今天的媒體報道確認3月29日單獨公演完成，並沒有替你補成到場記憶。':''):m.id===NATIONAL_STADIUM_CANCEL?nationalStadiumLifeCue(s)+(h193HasNote(NATIONAL_STADIUM_FIRST_DAY)?' 你昨天記下首日單獨公演完成；今天取消的是原定另一場團體公演和卒業セレモニー，兩天的結果分開保留。':''):m.id==='akb-2014-oshima-graduation-weather-arc'&&h193HasNote(NATIONAL_STADIUM_CANCEL)?' 你曾在3月30日記下取消公告；6月的補行回顧接上後續安排，不替你假設購票、赴場或獲退款。':'';
  const hasElectionNote=(momentId:string)=>s.akb!.memories.some(memory=>memory.id===momentId&&ELECTION_RESPONSES.has(memory.response));
  const priorElectionMemory=s.akb!.memories.find(memory=>[ELECTION_CANDIDACY,ELECTION_CANDIDATE_COUNT,ELECTION_VOTE_WINDOW,ELECTION_BROADCAST,ELECTION_HAKATA].includes(memory.id as typeof ELECTION_CANDIDACY|typeof ELECTION_CANDIDATE_COUNT|typeof ELECTION_VOTE_WINDOW|typeof ELECTION_BROADCAST|typeof ELECTION_HAKATA)&&ELECTION_RESPONSES.has(memory.response));
  const hasKokoroMemory=(ids:string[])=>s.akb!.memories.some(memory=>ids.includes(memory.id)&&KOKORO_RESPONSES.has(memory.response)&&!KOKORO_PASSIVE_RESPONSES.has(memory.response));
  const hasSayonaraCrawlMemory=s.akb!.memories.some(memory=>memory.id===SAYONARA_CRAWL_FIRST_LINEUP&&SAYONARA_CRAWL_RECALL_RESPONSES.has(memory.response));
   const sayonaraCrawlContext=m.id===SAYONARA_CRAWL_FIRST_LINEUP?sayonaraCrawlLifeCue(s)+(hasSayonaraCrawlMemory?' 你曾把32人名單或姊妹團焦點留作回想。':' 若你到發售日才第一次認識這首歌，也可以直接開始。'):m.id===SAYONARA_CRAWL_RELEASE&&hasSayonaraCrawlMemory?' 你在4月把選拔名單或稍後回看提示留了下來；發售日讀到同一作品時，這成為個人閱讀回聲，不代表購買或投票。':'';
   const hasKfcLineupMemory=s.akb!.memories.some(memory=>memory.id===KFC_ELECTION_FINAL&&KFC_LINEUP_RECALL_RESPONSES.has(memory.response));
   const kfcLineupContext=m.id===KFC_ELECTION_FINAL?' 官方規則把總選前16名列為32nd單曲選拔；可展開前16名或正式結果摘要、稍後再看，亦可略過。':m.id===KFC_32ND_SINGLE_RELEASE&&hasKfcLineupMemory?' 你曾把32nd選拔名單或總選結果提示留作回想；發售日可以成為個人回看線索，不代表購買、投票或到場。':'';
   const team8ProjectMemory=s.akb!.memories.find(memory=>memory.id===TEAM8_PROJECT_ANNOUNCEMENT&&TEAM8_PROJECT_RECALL_RESPONSES.has(memory.response));
   const team8ProjectContext=m.id===TEAM8_FIRST_REVEAL&&team8ProjectMemory?(team8ProjectMemory.response==='team8-project-read'?' 你在1月讀過Team 8企劃；如今官方公開47名初期成員，可以從熟悉都道府縣查找，也可以任選其他地域或略過。這是前後兩則公開消息的個人閱讀回聲，不是甄選或現場參與。':' 你曾選擇等首批名單；現在可按都道府縣認識一兩位、打開完整47人名單、延期或略過。姓名及縣份表有官方搜尋索引來源限制，不代表你參與甄選或現場活動。'):'';
  const sixteenthRevealMemory=s.akb!.memories.some(memory=>memory.id===SIXTEENTH_ANNIVERSARY_REVEAL&&SIXTEENTH_REVEAL_RECALL_RESPONSES.has(memory.response));
  const sixteenthRosterFollowup=m.id===SIXTEENTH_OFFICIAL_ROSTER?(sixteenthRevealMemory?' 你此前讀過或保存16期首次公開消息；現在這份官方照片公告列出19人，你可以按自己的興趣再選、延後或略過。這只記錄你的閱讀順序。':' 如果你到12月10日才第一次遇上16期消息，可以直接從這份官方19人名單開始；不必補造更早的粉絲記憶。'):'';
  const hasHeartElekiMemory=s.akb!.memories.some(memory=>memory.id===HEART_ELEKI_FIRST_PERFORMANCE&&HEART_ELEKI_RECALL_RESPONSES.has(memory.response));
  const heartElekiContext=m.id===HEART_ELEKI_FIRST_PERFORMANCE?heartElekiLifeCue(s)+(hasHeartElekiMemory?' 你已把初披露報道留作記憶。':' 若你在這次才認識「ハート・エレキ」，也可以從發售日開始接觸。'):m.id===HEART_ELEKI_SINGLE_RELEASE&&hasHeartElekiMemory?' 你在9月把初披露或稍後回看提示留了下來；今天讀到正式發售消息時，兩個日期接成自己的閱讀記憶，不代表曾購買或到場。':'';
  const kokoroContext=m.id===KOKORO_STAFF?kokoroLifeCue(s):m.id===KOKORO_AWARD?kokoroLifeCue(s)+(hasKokoroMemory([KOKORO_STAFF])?' 你之前主動留意過STAFF Ver.；這次才看到參與者投稿計劃，兩件事仍可分開略過。':' 若你今次才遇到這首歌，也可由徵件公告開始，不必補造早期記憶。'):m.id===KOKORO_FIRST_WEEK?kokoroLifeCue(s)+(hasKokoroMemory([KOKORO_STAFF,KOKORO_AWARD])?' 你之前看過舞蹈或徵件消息；現在另讀首週榜單，不把榜單換算成你或其他粉絲的購買數。':' 若你到榜單公布時才認識這首歌，也可以只看新聞數字或略過。'):'';
  const electionContext=m.id===ELECTION_CANDIDACY?election2014LifeCue(s):m.id===ELECTION_CANDIDATE_COUNT?election2014LifeCue(s)+(hasElectionNote(ELECTION_CANDIDACY)?' 你之前記過成員自行立候補的公告；這次是5月8日候選名單快照。':''):m.id===ELECTION_VOTE_WINDOW?election2014LifeCue(s)+(hasElectionNote(ELECTION_CANDIDATE_COUNT)?' 你先前看過296人候選快照；現在可核對投票入口，但不代表你有資格或已投票。':''):m.id===ELECTION_BROADCAST?election2014LifeCue(s)+(hasElectionNote(ELECTION_VOTE_WINDOW)?' 你早前查看過投票方法；現在可以把播送時段與班表分開比較，沒有假設你投票。':''):m.id===ELECTION_HAKATA?election2014LifeCue(s,true)+(priorElectionMemory?' 你之前已留意選舉消息；這次的福岡店方案仍是預定觀戰安排，不代表你抽中整理券。':''):m.id===ELECTION_2014_RESULTS?election2014LifeCue(s)+(priorElectionMemory?' 你此前記下過候選、投票或觀戰安排；今天才把正式結果接回自己的閱讀時間線，不補成投票或收看記憶。':' 若你到開票日才開始留意AKB48，也可由結果和公開演說摘要入坑，不必補造早年經歷。'):m.id===ELECTION_PENNANT?election2014LifeCue(s)+(hasElectionNote(ELECTION_2014_RESULTS)?' 你先前看過個人結果；6月10日再看到同一批總選得票被換算為隊伍勝點。':' 你可以由隊伍點數首次認識ペナントレース，不需要先投票或追完整開票。'):'';
  const newsText=m.text+(team8ProjectContext?' '+team8ProjectContext:'')+(kfcLineupContext?' '+kfcLineupContext:'')+(m.quote?' '+m.quote:'')+(maedaDomeCallback?' '+maedaDomeCallback:'')+(frenchKissCallback?' '+frenchKissCallback:'')+(animeExpoCallback?' '+animeExpoCallback:'')+(electionAppealReminder?' '+electionAppealReminder:'')+(kamikyokutachiFollowup?' '+kamikyokutachiFollowup:'')+(priorKamikyokutachi?' 你春天先讀過專輯週榜消息；這次是年末單曲作品榜，兩種榜單的範圍與日期不同。':'')+(m.id==='10nen-sales'&&old?' 你想起之前留意《10年桜》的那一次。':'')+(noticedSkirtBefore?' 你之前已把《スカート、ひらり》留作一段記憶；這次是公告更新，並不代表特典資格或抽選結果。':'')+(priorHanayashikiNotice?'你早前讀過官方的預定安排；這篇是活動當日一名參加者的網誌，兩者分屬官方公告與個人目擊。':'')+(priorBeginnerNomination?'你之前記下了《Beginner》入選的消息；如今讀到結果，等待的這段時間也成為你自己的年末記憶。':'')+(priorOriconAnnual?'你早前記下了《Beginner》年度榜；今天的年度獎項結果屬另一套評選，不能互相代替。':'')+(recordAwardCallback?'你把2010年《Beginner》年度榜或獎季消息接到2011年《フライングゲット》獲獎；榜單與獎項不互相造成，也不是所有粉絲的共同記憶。':'')+(priorSuperMarikoBook?'你去年曾留意《SUPER MARIKO》；這是另一冊獨立出版物，之前的記憶不代表你買過任何一本。':'')+(nationalStadiumContext?' '+nationalStadiumContext:'')+(nationalDvdContext?' '+nationalDvdContext:'')+(electionContext?' '+electionContext:'')+(focusContext?' '+focusContext:'')+(team8Context?' '+team8Context:'')+(tourContext?' '+tourContext:'')+(regionalTvContext?' '+regionalTvContext:'')+(womenOnlyContext?' '+womenOnlyContext:'')+skeDebutFollowup+nemousuDvdFollowup+electionFollowup+riverFollowup+riverTourFollowup+infinityContext+budokanContext+teamRolloutFollowup+anisonReleaseFollowup+reqHourFollowup+kohakuReturnFollowup+kohakuAbsenceFollowup+kohakuNewYearFollowup+heavyChartFollowup+jankenFollowup+chanceFollowup+akb600secFollowup+nmbOpeningFollowup+team8OkinawaFollowup+draft3ResultFollowup+draft3YahagiFollowup+naebaFollowup+asiaFestivalFollowup+beginnerPvFollowup+uzaFukuokaFollowup+nagaokaFollowup+darekaFollowup+yakushijiFollowup+akiMatsuriFollowup+skeExclusiveFollowup+(kashiwagiSoloFollowup?' '+kashiwagiSoloFollowup:'')+(kokoroContext?' '+kokoroContext:'')+(heartElekiContext?' '+heartElekiContext:'')+(sayonaraCrawlContext?' '+sayonaraCrawlContext:'')+((m.id===EARLY_THEATER_REHEARSAL_INVITATION||m.id===EARLY_THEATER_REHEARSAL_POSTPONEMENT)?' '+earlyTheaterRehearsalLifeCue(s):'')+(m.id===EARLY_THEATER_REHEARSAL_POSTPONEMENT&&s.akb!.memories.some(memory=>memory.id===EARLY_THEATER_REHEARSAL_INVITATION&&memory.response!=='ignore')?' 你之前已把初次邀請放進自己的日程，現在重新核對一週後的日期；這只連接個人閱讀次序，不代表成功申請、獲邀、請假或到場。':'');
  const visibleMemberIds=rosterConfigFor(m)?eventRosterFor(m.id).map(member=>member.id):(m.memberIds??[]);
  const visibleMembers=visibleMemberIds.map(akbMember).filter((member):member is NonNullable<ReturnType<typeof akbMember>>=>!!member&&memberIsEligible(member,s.date,m.id)&&!s.akb!.memberFocus?.some(x=>x.memberId===member.id));
  const suggestionCount=s.fan.interest>=AKB_RULES.memberSuggestionWideThreshold?3:2;
  const suggestions:typeof visibleMembers=[];
  const remaining=[...visibleMembers];
  while(remaining.length&&suggestions.length<suggestionCount){
    const i=Math.floor(draw(s.rng,`akb.member-suggestions:${m.id}`)*remaining.length);
    suggestions.push(remaining.splice(i,1)[0]!);
  }
  const focusChoices=s.fan.interest>=AKB_RULES.memberSuggestionThreshold?suggestions.map(member=>{const scope=eventScopeFor(member,m.id);return o(`akb-member:${member.id}`,`多認識一點：${scope?.subgroupLabel?`${scope.subgroupLabel}｜`:''}${member.nameJa}${scope?.identityStatus==='candidate'?'（身份對應候選）':''}`,`按公開姓名記下一位你想繼續了解的成員；這不是正式推し承諾，也不表示成員對你有私人回應。${scope?.identityStatus==='candidate'?'中央身份對應仍待核，本次只按來源姓名列出。':''}`,{type:'member_focus',memberId:member.id,momentId:m.id},0,2);}):[];
  const roster=rosterConfigFor(m);
  const fullRosterChoice=roster&&s.date<=roster.selectableThrough?[s.fan.interest>=AKB_RULES.memberSuggestionThreshold
    ?o('akb-member-roster-open',`查看${roster.listTitle}（${eventRosterFor(m.id).length}人）`,`按這次事件公布的名單自行選擇；它不代表當時全體在籍成員。可以先看名單、延期，或略過。`,{type:'member_roster',momentId:m.id,response:'open'})
    :o('akb-member-roster-defer-news','先多認識AKB，之後再決定','先不選成員；日後再接觸AKB消息並達到熟悉度門檻時，才重新提供這份有期限的名單。',{type:'member_roster',momentId:m.id,response:'defer'})]:[];
  const nationalStadiumChoices=m.id===NATIONAL_STADIUM_TICKET?[o('akb-national-stadium-ticket-check','先核對週末班表、交通與支出上限，不立即申請','花2小時閱讀售票公告；8,800円是來源中的指定席標價。這只記錄查詢，不代表已送申請、抽中、買票或獲批假期；中選率未知，遊戲不替官方抽選估機率。',{type:'react',id:m.id,response:'ticket-check'},0,2)]:m.id===NATIONAL_STADIUM_WEATHER?[o('akb-national-stadium-weather-check','核對入口、保暖與雨天注意事項','花1小時讀官方場地提醒；預報與雨衣安排只代表3月24日當時公告，不作實際天氣預測，也不確認你持票或到場。',{type:'react',id:m.id,response:'weather-check'},0,1)]:m.id===NATIONAL_STADIUM_CANCEL?[o('akb-national-stadium-cancel-check','只確認取消時間與後續公告，不先推測退票結果','花1小時核對當天13時取消消息和「替代安排待公布」狀態；不代表你有票、在場、申請退款或已收到退款。',{type:'react',id:m.id,response:'cancel-check'},0,1)]:[];
  const nationalDvdChoices=m.id===NATIONAL_DVD_PREORDER?[
    o('akb-national-dvd-budget-check','先把5,093円未稅標價放進本月預算比較','花2小時檢視收入、基本支出和預約期限；只做比較，不代表已預約、付款或收到DVD。海外寄送與現時存貨未知。'+nationalDvdLifeCue(s),{type:'react',id:m.id,response:'national-dvd-budget-check'},0,2),
    o('akb-national-dvd-defer','先記下6月13日普通版發售日，之後再決定','不用現在消費或追限量版；這只保存官方計劃日期，沒有替你預留商品。'+nationalDvdLifeCue(s),{type:'react',id:m.id,response:'national-dvd-defer'}),
  ]:m.id===NATIONAL_DVD_PACKAGE?[
    o('akb-national-dvd-package-compare','比較普通版與會場版差異，不先下單','花1小時核對：兩版影像、內容和售價相同，主要差封面與特典；隨機生寫真不保證出現你的推し。'+nationalDvdLifeCue(s),{type:'react',id:m.id,response:'national-dvd-package-compare'},0,1),
  ]:m.id===NATIONAL_DVD_VENUE?[
    o('akb-national-dvd-venue-check','先核對地點、班表和末班交通，再決定是否理會限量版','花1小時查公告中的博物館與味之素スタジアム販售時段。存量有限、終演後可能停賣或晚於22時；不推定你持票、能入場、買到或安全趕車。'+nationalDvdLifeCue(s,true),{type:'react',id:m.id,response:'national-dvd-venue-check'},0,1),
    o('akb-national-dvd-venue-defer','不追會場版，等一般版日期','可以把時間留給原定總選／演唱會安排或日常生活；沒有錯過懲罰，也不代表普通版一定買得到。'+nationalDvdLifeCue(s),{type:'react',id:m.id,response:'national-dvd-defer'}),
  ]:m.id===NATIONAL_DVD_RELEASE?[
    o('akb-national-dvd-model-purchase','以本作預算模型選擇普通版DVD','花6個遊戲生活單位及1小時。本作只用抽象單位模擬一次購買取捨，不是5,093円的匯率換算；現實訂單、付款、配送、持有與觀看都未知。'+nationalDvdLifeCue(s),{type:'react',id:m.id,response:'national-dvd-model-purchase'},6,1),
    o('akb-national-dvd-release-pass','不購入；只留下一則發售線索或略過','不花生活單位，亦不降低粉絲興趣。當時公告列出日本境內渠道，海外寄送及現時合法數碼觀看仍未知。'+nationalDvdLifeCue(s),{type:'react',id:m.id,response:'national-dvd-release-pass'}),
  ]:[];
  const election2014Choices=m.id===ELECTION_CANDIDACY?[
    o('akb-election-candidacy-read','只了解成員自行立候補的規則','花1小時看資格與3月31日至4月6日的受理日期；這是成員側程序，不代表你替任何成員報名或改變資格。'+election2014LifeCue(s),{type:'react',id:m.id,response:'election-candidate-read'},0,1),
  ]:m.id===ELECTION_CANDIDATE_COUNT?[
    o('akb-election-count-note','記下296名候選與80個名次，不追完整名單','花1小時了解官方5月8日快照；候選數不是完整在籍名冊，也不要求你立刻選定推し。'+election2014LifeCue(s),{type:'react',id:m.id,response:'election-count-note'},0,1),
  ]:m.id===ELECTION_VOTE_WINDOW?[
    o('akb-election-route-check','花時間核對12類投票入口與自己的資格','花2小時讀官方入口說明；只記錄你查過哪些條件，不創作跨路徑票數上限、付款資格或已投票。'+election2014LifeCue(s),{type:'react',id:m.id,response:'election-route-check'},0,2),
    o('akb-election-route-defer','目前不核對投票，也不購買額外商品','免費略過或等開票新聞；沒有投票、粉絲興趣或成員私人好感懲罰。'+election2014LifeCue(s),{type:'react',id:m.id,response:'election-route-defer'}),
  ]:m.id===ELECTION_BROADCAST?[
    o('akb-election-broadcast-check','比較播送時段、所在地與工作班表','花1小時核對官方索引與フジテレビ節目頁；不保證所在地有訊號、家庭設備可用或你已看直播。'+election2014LifeCue(s),{type:'react',id:m.id,response:'election-broadcast-check'},0,1),
    o('akb-election-broadcast-defer','先把晚間留給工作、上課或休息','不花遊戲金錢或時間；可以等隔日文字結果，也可以完全不追。'+election2014LifeCue(s),{type:'react',id:m.id,response:'election-broadcast-defer'}),
  ]:m.id===ELECTION_HAKATA?[
    o('akb-election-hakata-check','只核對福岡店觀戰公告，不視為已報名','花1小時查看整理券、3,500円含稅套餐與關店時間；可能抽選、不保證座位，公告不證明你能到場或活動已照計劃完成。'+election2014LifeCue(s,true),{type:'react',id:m.id,response:'election-hakata-check'},0,1),
    o('akb-election-hakata-pass','不為福岡店安排遠征，選一般新聞或不跟進','免費略過，不扣粉絲興趣；這份地方公告不代表其他地域有同款觀戰活動。'+election2014LifeCue(s),{type:'react',id:m.id,response:'election-hakata-pass'}),
  ]:m.id===ELECTION_2014_RESULTS?[
    o('akb-election-results-note','記下官方前三名與票數口徑','花1小時讀官方結果：渡辺麻友159,854、指原莉乃141,954、柏木由紀104,364；總票數是投票張數，不是獨立粉絲數或玩家貢獻。',{type:'react',id:m.id,response:'election-results-note'},0,1),
    o('akb-election-speech-note','只保存渡辺麻友得獎發言的媒體摘要','花1小時讀Billboard Japan摘要；內容是公開舞台發言，不是對玩家的私訊，也不照抄長篇逐字稿。',{type:'react',id:m.id,response:'election-speech-note'},0,1),
    o('akb-election-results-brief','只看結果摘要，先不展開票數與演說','不消耗遊戲預算；可以知道榜單，也可以之後再回看或略過。'+election2014LifeCue(s),{type:'react',id:m.id,response:'election-results-brief'}),
  ]:m.id===ELECTION_PENNANT?[
    o('akb-election-points-compare','把個人名次與隊伍勝點分開記在筆記','花1小時比較6月7日選舉結果與6月10日公告；總選只是ペナントレース一項分數，並非賽季最終名次。',{type:'react',id:m.id,response:'election-points-compare'},0,1),
    o('akb-election-points-note','只保存Team B、A、K等已公布的分數','不必追完整規則或所有隊伍；這是總選分項，不會替你投票或決定粉絲取向。',{type:'react',id:m.id,response:'election-points-note'}),
  ]:[];
  const kokoroChoices=m.id===KOKORO_STAFF?[
    o('akb-kokoro-staff-read','看STAFF Ver.公告，先認識影片怎樣拍成','花1小時讀官方公告：326名工作人員、約12日拍攝是該公告的製作描述，不是全公司統計或你已觀看。'+kokoroLifeCue(s),{type:'react',id:m.id,response:'kokoro-staff-read'},0,1),
    o('akb-kokoro-staff-dance','在安全、合適的空間試跳一段；不錄影也可以','花2小時和少量體力練習；可獨自活動，無須邀請他人或公開上傳。這是玩家自己的休閒選擇，不是完成影片活動。'+kokoroLifeCue(s),{type:'react',id:m.id,response:'kokoro-staff-dance'},0,2,0,30,'movement'),
    o('akb-kokoro-staff-pass','先不看影片，保留時間給日常生活','免費略過；不扣興趣、金錢或精力。'+kokoroLifeCue(s),{type:'react',id:m.id,response:'kokoro-staff-pass'}),
  ]:m.id===KOKORO_AWARD?[
    o('akb-kokoro-award-terms-check','讀活動索引和截止日期，暫不投稿','花1小時查看活動期間至2015年7月31日；原始細則頁本輪無法直接讀取，故只記公告，不推定上傳資格、授權或入選。'+kokoroLifeCue(s),{type:'react',id:m.id,response:'kokoro-award-terms-check'},0,1),
    o('akb-kokoro-award-project-plan','只寫一個可能的短片構想，先不約人或拍攝','花1小時留一個個人草稿；不代表有同伴同意、場地、設備、上傳或官方播放安排。'+kokoroLifeCue(s),{type:'react',id:m.id,response:'kokoro-award-project-plan'},0,1),
    o('akb-kokoro-award-pass','這次不參加徵件，也不追入選消息','免費略過；官方只說合適作品可能被介紹，沒有參加也不扣興趣。'+kokoroLifeCue(s),{type:'react',id:m.id,response:'kokoro-award-pass'}),
  ]:m.id===KOKORO_FIRST_WEEK?[
    o('akb-kokoro-chart-read','讀初週榜，把單曲銷量和粉絲人數分開','花1小時核對日刊スポーツ轉述的8月25日至31日約100.6萬枚與首位；這是榜單枚數，不等於獨立買家或你的購買。'+kokoroLifeCue(s),{type:'react',id:m.id,response:'kokoro-chart-read'},0,1),
    o('akb-kokoro-chart-note','只記下「首週約100.6萬」和報道日期','花1小時留一個榜單線索；不需要購買CD或參與握手會。'+kokoroLifeCue(s),{type:'react',id:m.id,response:'kokoro-chart-note'},0,1),
    o('akb-kokoro-chart-pass','不追銷量新聞，讓這則消息留在背景','免費略過；不扣興趣，也不推定你曾買或拒買。'+kokoroLifeCue(s),{type:'react',id:m.id,response:'kokoro-chart-pass'}),
  ]:[];
  const sayonaraCrawlChoices=m.id===SAYONARA_CRAWL_FIRST_LINEUP?[
    o('akb-sayonara-roster-note','讀32人名單，看看AKB與姊妹團如何同台','花1小時讀日刊スポーツ同期名單：來源列出32人，並註明兼任符號；不推定逐人都在該演唱會登台。'+sayonaraCrawlLifeCue(s),{type:'react',id:m.id,response:'sayonara-roster-note'},0,1),
    o('akb-sayonara-crossgroup-note','留意矢倉楓子首次入選與HKT48五人名單','花1小時把報道突出的兩個姊妹團訊息記下；這是媒體選擇的報道角度，不代表其他入選者不重要。'+sayonaraCrawlLifeCue(s),{type:'react',id:m.id,response:'sayonara-crossgroup-note'},0,1),
    o('akb-sayonara-defer','存下5月22日發售日，稍後再認識名單','免費保存提示；不增加隱藏興趣，不代表購買、投票或到場。'+sayonaraCrawlLifeCue(s),{type:'react',id:m.id,response:'sayonara-defer'}),
    o('akb-sayonara-pass','先略過名單，留時間給自己的生活','免費略過；不扣興趣，也不設錯過懲罰。'+sayonaraCrawlLifeCue(s),{type:'react',id:m.id,response:'sayonara-pass'}),
  ]:[];
  const kfcLineupChoices=m.id===KFC_ELECTION_FINAL?[
    o('akb-kfc-lineup-read','展開32nd單曲選拔16人名單','花2小時對照官方規則與ORICON同期結果表，只留姓名和名次，不顯示存在差異的票數。'+election2014LifeCue(s),{type:'react',id:m.id,response:'kfc-lineup-read'},0,2),
    o('akb-kfc-results-read','讀官方開票摘要：前三名與64人結果','花1小時查看AKB48官方公布的第1至64名次摘要；指原莉乃第1、大島優子第2、渡辺麻友第3。官方規則列四組各16名；不顯示票數，也不記作你投票、購買或到場。'+election2014LifeCue(s),{type:'react',id:m.id,response:'kfc-results-read'},0,1),
    o('akb-kfc-results-save','保存官方結果頁，稍後再看','免費留下官方最終結果頁的回看提示；不增加隱藏興趣，也不代表你已投票或追看開票。'+election2014LifeCue(s),{type:'react',id:m.id,response:'kfc-results-save'}),
    o('akb-kfc-results-pass','略過開票摘要，先處理生活安排','免費略過；不扣興趣、不設錯過懲罰，也不要求你當時已是粉絲。'+election2014LifeCue(s),{type:'react',id:m.id,response:'kfc-results-pass'}),
    o('akb-kfc-lineup-defer','先存8月21日發售提示，稍後再認識作品','免費留下稍後回看的提示；不增加隱藏興趣，也不代表購買或投票。'+election2014LifeCue(s),{type:'react',id:m.id,response:'kfc-lineup-defer'}),
    o('akb-kfc-lineup-pass','略過完整名單，按自己的節奏生活','免費略過；不扣興趣、不設錯過懲罰，也不要求你當時已是粉絲。'+election2014LifeCue(s),{type:'react',id:m.id,response:'kfc-lineup-pass'}),
  ]:[];
  const team8AnniversaryChoices=m.id===TEAM8_FIRST_ANNIVERSARY?[
    o('akb-team8-anniversary-read','讀Team 8一周年官方回顧','花1小時看4月3日公演的官方事後報道；文中所稱約2,000名觀眾是官方敘述，不代表你曾到場。'+team8AnniversaryLifeCue(s),{type:'react',id:m.id,response:'team8-anniversary-read'},0,1),
    o('akb-team8-anniversary-fukuoka-note','記下福岡新代表的首次公開登台','花1小時記錄官方報道提到的吉田華恋首次公開登台及獨唱「ロマンスかくれんぼ」；這是公開演出資訊，不推測她的私人感受。'+team8AnniversaryLifeCue(s),{type:'react',id:m.id,response:'team8-anniversary-note'},0,1),
    o('akb-team8-anniversary-center-note','留意「47の素敵な街へ」與小栗有以的Center','花1小時讀官方演出記錄，記下東京代表小栗有以擔任「47の素敵な街へ」Center；這是公開舞台安排，不推測她的私人感受或你曾到場。'+team8AnniversaryLifeCue(s),{type:'react',id:m.id,response:'team8-anniversary-center-note'},0,1),
    o('akb-team8-anniversary-save','免費保存這則報道，日後再看','先留下回看提示，不增加隱藏興趣，也不代表購票、赴東京或已選定推し。'+team8AnniversaryLifeCue(s),{type:'react',id:m.id,response:'team8-anniversary-save'}),
    o('akb-team8-anniversary-pass','略過，留時間給眼前生活','免費略過；不扣興趣、不設錯過懲罰，以後仍可從其他Team 8消息開始。'+team8AnniversaryLifeCue(s),{type:'react',id:m.id,response:'team8-anniversary-pass'}),
  ]:[];
  const sixteenthRevealChoices=m.id===SIXTEENTH_ANNIVERSARY_REVEAL?[
    o('akb-16th-reveal-report-read','讀同期報道，先認識16期初次亮相','花1小時讀ORICON對11周年公演及19名16期研究生的報道。報道提及「会いたかった」、田口愛佳獲選演出前田敦子曾擔任Center的「渚のCHERRY」位置，以及武藤小麟與武藤十夢的姊妹關係；不代表你曾到場或看過直播。'+sixteenthLifeCue(s),{type:'react',id:m.id,response:'16th-reveal-report-read'},0,1),
    o('akb-16th-reveal-taguchi-note','只記下田口愛佳的兩個舞台線索','花1小時記錄ORICON所述的「会いたかった」初披露，以及田口愛佳獲選演出「渚のCHERRY」內前田敦子曾擔任Center的位置；這是公開舞台安排，不推測個人感受或成員回應。'+sixteenthLifeCue(s),{type:'react',id:m.id,response:'16th-reveal-taguchi-note'},0,1),
    o('akb-16th-reveal-sister-note','留意武藤十夢與武藤小麟的姊妹成員消息','花1小時讀報道所記的姊妹成員關係；這是公開資料，不把家人關係寫成玩家和成員之間的私人連結。'+sixteenthLifeCue(s),{type:'react',id:m.id,response:'16th-reveal-sister-note'},0,1),
    o('akb-16th-reveal-save','免費保存，稍後再看周年名單','先留一張閱讀提示；不增加隱藏興趣，也不代表看過演出、買過生寫真或已選推し。'+sixteenthLifeCue(s),{type:'react',id:m.id,response:'16th-reveal-save'}),
    o('akb-16th-reveal-pass','略過，讓這則消息留在背景','免費略過，不扣興趣，也不設錯過懲罰；往後仍可從官方名單或其他年份的AKB消息開始。'+sixteenthLifeCue(s),{type:'react',id:m.id,response:'16th-reveal-pass'}),
  ]:[];
  const centerExamChoices=m.id===CENTER_EXAM_NOTICE?[
    o('akb-center-exam-notice-read','讀預告，記下成績發表時間與預定來賓','花1小時看官方3月13日公告：3月15日21:00–21:45（予定）公布成績，八人只屬預定出演名單；不推定當晚收看或實際出演。'+centerExamLifeCue(s),{type:'react',id:m.id,response:'center-exam-notice-read'},0,1),
    o('akb-center-exam-notice-calendar','把21時直播和自己的課表／班表並排','花1小時比較時段與生活安排；只記錄可否留意，不代表取得平台、網絡、假期或監護人安排。'+centerExamLifeCue(s),{type:'react',id:m.id,response:'center-exam-notice-calendar'},0,1),
    o('akb-center-exam-notice-save','免費保存標題，稍後看成績報道','延期不消耗生活資源、不增加興趣，也不假定你錯過直播。'+centerExamLifeCue(s),{type:'react',id:m.id,response:'center-exam-notice-save'}),
    o('akb-center-exam-notice-pass','略過預告，先處理眼前生活','免費略過；不扣興趣，也可在後來從結果或歌曲名單開始。'+centerExamLifeCue(s),{type:'react',id:m.id,response:'center-exam-notice-pass'}),
  ]:m.id===CENTER_EXAM_RESULTS?[
    o('akb-center-exam-results-read','讀同期結果：分數與前16名特別選拔','花1小時讀日刊スポーツ3月15日結果報道；向井地美音157／200分第一，岩立沙穂與柏木由紀135並列第二。這是知識測驗，不是粉絲投票；不採用口徑不一致的考生總數。'+centerExamLifeCue(s),{type:'react',id:m.id,response:'center-exam-results-read'},0,1),
    o('akb-center-exam-results-compare','逐名對照16人名單，看看熟悉誰的名字','花1小時讀完跨團體名單，再按公開資料辨認AKB48本隊與姊妹團成員；不表示你當晚看直播、認得所有人或推測成員感受。'+centerExamLifeCue(s),{type:'react',id:m.id,response:'center-exam-results-compare'},0,1),
    o('akb-center-exam-results-save','保存結果標題，稍後再整理','免費留下回看提示，不增加興趣或推定即時收看。'+centerExamLifeCue(s),{type:'react',id:m.id,response:'center-exam-results-save'}),
    o('akb-center-exam-results-pass','略過成績排行','免費略過；不扣興趣，也不阻止你日後接觸歌曲或其他AKB年份。'+centerExamLifeCue(s),{type:'react',id:m.id,response:'center-exam-results-pass'}),
  ]:m.id===CENTER_EXAM_SONG?[
    o('akb-center-exam-song-credit','讀「君は僕の風」的官方歌唱名單','花1小時看唱片目錄：歌曲收錄於「Teacher Teacher」，16人選拔由向井地美音擔任Center。這是作品資料，不代表購買、播放或看過MV。'+centerExamLifeCue(s),{type:'react',id:m.id,response:'center-exam-song-credit'},0,1),
    o('akb-center-exam-song-save','保存日文歌名與名單入口','免費保存；熟悉AKB後仍可再打開九名本隊成員名單，亦可不選。'+centerExamLifeCue(s),{type:'react',id:m.id,response:'center-exam-song-save'}),
    o('akb-center-exam-song-pass','先不追這首歌','免費略過；不扣興趣，不把消費、播放或選推當作完成條件。'+centerExamLifeCue(s),{type:'react',id:m.id,response:'center-exam-song-pass'}),
  ]:[];
  const teacherSalesChoices=m.id===TEACHER_SALES_RECORD?[
    o('akb-teacher-sales-record-read','核對首週榜單數字與統計週期','花1小時讀ORICON 6月5日報道：「Teacher Teacher」初週1,661,038枚，集計期間為5月28日至6月3日，6月11日付週間單曲榜初登場第一；連續榜首達39作，初週百萬連續第33作、累計第34作。這是榜單唱片枚數，不是獨立購買者或粉絲人數。'+teacherSalesLifeCue(s),{type:'react',id:m.id,response:'teacher-sales-record-read'},0,1),
    o('akb-teacher-sales-record-sequence','把3月センター試験、5月歌名與6月榜單接在一起','花1小時整理個人閱讀順序：3月結果公布、5月30日發行「君は僕の風」與「Teacher Teacher」、6月5日榜單報道。這只連結作品與自己的接觸，不代表看直播、買CD或認識全部成員。'+teacherSalesLifeCue(s),{type:'react',id:m.id,response:'teacher-sales-record-sequence'},0,1),
    o('akb-teacher-sales-record-discuss','把它當成一段同學／同事間可分享的歌名話題','花1小時寫下「首週賣出唱片枚數不等於粉絲人數」與歌曲名；這是虛構玩家的交流選擇，不宣稱當年每個圈子都有討論。'+teacherSalesLifeCue(s),{type:'react',id:m.id,response:'teacher-sales-record-discuss'},0,1),
    o('akb-teacher-sales-record-save','免費保存榜單回顧，稍後再看','保存不消費、不增加隱藏興趣，也不把你列成買家或當年讀者。'+teacherSalesLifeCue(s),{type:'react',id:m.id,response:'teacher-sales-record-save'}),
    o('akb-teacher-sales-record-pass','略過銷量話題，留時間給生活','免費略過；不扣興趣，也可以只喜歡歌曲或日後再遇上AKB。'+teacherSalesLifeCue(s),{type:'react',id:m.id,response:'teacher-sales-record-pass'}),
  ]:[];
  const oricon2018HalfChoices=m.id===ORICON_2018_HALF?[
    o('akb-oricon-2018-half-read','讀上半期榜：連續V8仍在，Top 2組合改變','花1小時讀ORICON 6月25日上半期榜：AKB48「Teacher Teacher」第1，為2011年後連續第8年取得上半期單曲榜首；第2位是乃木坂46「シンクロニシティ」，AKB48連續獨占上半期第1、2位的紀錄告終。這同時是延續與轉折。'+oricon2018ChartLifeCue(s),{type:'react',id:m.id,response:'oricon-half-read'},0,1),
    o('akb-oricon-2018-half-compare','把兩首歌放進自己的年中歌單比較','花1小時按自己的聆聽或閱讀經驗比較「Teacher Teacher」與「シンクロニシティ」；只形成玩家自己的觀察，不代表粉絲共識或作品優劣。'+oricon2018ChartLifeCue(s),{type:'react',id:m.id,response:'oricon-half-compare'},0,1),
    o('akb-oricon-2018-half-save','免費保存年中榜單回顧','留下榜單入口，稍後再看或一直不讀都可以；不增加隱藏興趣。'+oricon2018ChartLifeCue(s),{type:'react',id:m.id,response:'oricon-half-save'}),
    o('akb-oricon-2018-half-pass','略過榜單，留時間給其他事','免費略過，不扣興趣或造成錯過懲罰；仍可從其他年份或其他興趣接觸AKB。'+oricon2018ChartLifeCue(s),{type:'react',id:m.id,response:'oricon-half-pass'}),
  ]:[];
  const oricon2018AnnualChoices=m.id===ORICON_2018_ANNUAL?[
    o('akb-oricon-2018-annual-read','讀年榜：AKB48單曲Top 2連續第九年','花1小時讀ORICON 12月20日年榜：AKB48「Teacher Teacher」第1、「センチメンタルトレイン」第2，延續連續第九年包辦年度單曲第1、2位的紀錄。這是榜單排列，不換算成獨立買家或每位粉絲的喜好。'+oricon2018ChartLifeCue(s),{type:'react',id:m.id,response:'oricon-annual-read'},0,1),
    o('akb-oricon-2018-annual-dance-note','記下年末回顧中的「NO WAY MAN」舞蹈練習話題','花1小時整理ORICON年末回顧對柏木由紀的轉述：她談到「NO WAY MAN」舞蹈難度與反覆練習。這是媒體轉述的公開工作話題，不添加成員未說過的台詞，也不把高強度練習當成粉絲成功標準。'+oricon2018ChartLifeCue(s),{type:'react',id:m.id,response:'oricon-annual-dance-note'},0,1),
    o('akb-oricon-2018-annual-save','免費保存年度榜單與舞蹈回顧','保存兩個報道題目，之後可只讀榜單、只看舞蹈話題或略過；不增加隱藏興趣。'+oricon2018ChartLifeCue(s),{type:'react',id:m.id,response:'oricon-annual-save'}),
    o('akb-oricon-2018-annual-pass','略過年度榜單，讓一年安靜收尾','免費略過；不扣興趣，也不會把玩家固定成某一團的支持者。'+oricon2018ChartLifeCue(s),{type:'react',id:m.id,response:'oricon-annual-pass'}),
  ]:[];
  const idolShugyoNoticeChoices=m.id===IDOL_SHUGYO_NOTICE?[
    o('akb-idol-shugyo-notice-read','讀官方更正：預定名單與實際代演要分開','花1小時看4月29日公告：5月4日18:30初日公演原先預告浅井七海，官方因學業安排更正為佐藤詩識出演。這仍是事前公告；實際演出名單要等當日報道。'+idolShugyoLifeCue(s),{type:'react',id:m.id,response:'idol-shugyo-notice-read'},0,1),
    o('akb-idol-shugyo-ticket-terms','核對票價、現金與入場權利限制','花1小時讀同一公告所列當次條件：一般男性2,100円、一般女性及小學生至高校生1,100円、未就學兒童免費但須成人陪同；劇場只收日圓現金。初日不可用100発98中及100MVP權利，100発100中權利可用。這只記錄當次規則，不替你申請、估中選率或購票。'+idolShugyoLifeCue(s),{type:'react',id:m.id,response:'idol-shugyo-ticket-terms'},0,1),
    o('akb-idol-shugyo-notice-save','免費保存公告，等初日後再看','保存名單更正與開演時間；不用花錢、不增加隱藏興趣，也不代表申請或請到假。'+idolShugyoLifeCue(s),{type:'react',id:m.id,response:'idol-shugyo-notice-save'}),
    o('akb-idol-shugyo-notice-pass','略過初日公告，留時間給生活','免費略過；沒有錯過懲罰，之後仍可從事後報道或其他年份重新接觸AKB。'+idolShugyoLifeCue(s),{type:'react',id:m.id,response:'idol-shugyo-notice-pass'}),
  ]:[];
  const idolShugyoStageChoices=m.id===IDOL_SHUGYO_FIRST_DAY?[
    o('akb-idol-shugyo-stage-read','讀初日完演報道，分清預告和實際名單','花1小時讀ORICON 5月4日報道：公演已在AKB48劇場舉行，文中列出16名實際出演者；報道將代演姓名寫作「佐藤詩織」，官方預告寫作「佐藤詩識」，本作保留來源異文並按官方原文顯示。這不是完整年度名冊，也不證明玩家抽中門票或曾到場。'+idolShugyoLifeCue(s),{type:'react',id:m.id,response:'idol-shugyo-stage-read'},0,1),
    o('akb-idol-shugyo-kashiwagi-note','留意柏木由紀作為製作人的公開工作','花1小時記下ORICON報道所述的排練參與、曲目及造型安排；這是公開製作職責，不推測私人性格或成員對玩家的回應。'+idolShugyoLifeCue(s),{type:'react',id:m.id,response:'idol-shugyo-kashiwagi-note'},0,1),
    o('akb-idol-shugyo-yahagi-note','記下矢作萌夏的獨唱舞台與準備過程','花1小時讀報道所述公演唯一獨唱曲「虫のバラード」及矢作萌夏的合宿準備回顧；只作公開履歷與媒體轉述，不添加她未說過的對白。'+idolShugyoLifeCue(s),{type:'react',id:m.id,response:'idol-shugyo-yahagi-note'},0,1),
    o('akb-idol-shugyo-stage-save','免費保存初日報道與16人名單','保存後可打開完整日文出演名單，自選一位、稍後再選或略過；不推定成員知道你的存在。'+idolShugyoLifeCue(s),{type:'react',id:m.id,response:'idol-shugyo-stage-save'}),
    o('akb-idol-shugyo-stage-pass','略過這場公演回顧','免費略過；不扣興趣，亦不阻止玩家以後再認識這16位成員或其他舞台。'+idolShugyoLifeCue(s),{type:'react',id:m.id,response:'idol-shugyo-stage-pass'}),
  ]:[];
  const modernRequestHourChoices=REQUEST_HOUR_MOMENTS.includes(m.id as typeof REQUEST_HOUR_MOMENTS[number])?(m.id===REQUEST_HOUR_VOTE_WINDOW?[
    o('akb-request-hour-vote-read','讀歌曲投票規則','花1小時看官方列出的投票入口和歌曲範圍；未核個人資格，不記成你已投票。'+requestHourModernLifeCue(s),{type:'react',id:m.id,response:'note'},0,1),
    o('akb-request-hour-vote-plan','寫下自己希望聽到的歌曲方向','這是個人預想，不會送出官方投票或增加任何歌曲票數。'+requestHourModernLifeCue(s),{type:'react',id:m.id,response:'plan'},0,1),
    o('akb-request-hour-vote-pass','保存規則或暫時略過','免費保存／略過；不扣興趣，也不需要會員或購買才可看結果。'+requestHourModernLifeCue(s),{type:'react',id:m.id,response:'ignore'}),
  ]:m.id===REQUEST_HOUR_CINEMA?[
    o('akb-request-hour-cinema-read','查看四場影院直播時段','讀1月18日19:00及1月19日11:00、15:00、19:00四場，並留意先行3,200円／當日3,400円。地方場次、買到票及到場仍未知。'+requestHourModernLifeCue(s),{type:'react',id:m.id,response:'listen'},0,1),
    o('akb-request-hour-cinema-plan','按班表、課表與戲院距離比較','花1小時比對四個時段和當次票價；不扣款、不申請，也不保證你所在地有場。'+requestHourModernLifeCue(s),{type:'react',id:m.id,response:'plan'},0,1),
    o('akb-request-hour-cinema-pass','保存場次或不安排觀看','免費略過，沒有錯過懲罰；日後可直接讀官方榜單。'+requestHourModernLifeCue(s),{type:'react',id:m.id,response:'ignore'}),
  ]:[
    o('akb-request-hour-results-read','查看Top 3與Team 8首次奪冠','讀官方第1至第3位，並看ORICON如何回顧「47の素敵な街へ」連續兩年第二後首奪第一；是歌曲排名，不等同玩家有投票。'+requestHourModernLifeCue(s),{type:'react',id:m.id,response:'note'},0,1),
    o('akb-request-hour-results-plan','把自己的舊預想和官方結果並排','你可記錄當初的個人期待；如先前沒讀過投票公告，就由結果開始認識亦可。'+requestHourModernLifeCue(s),{type:'react',id:m.id,response:'plan'},0,1),
    o('akb-request-hour-results-pass','保存結果或略過長榜單','免費保存／略過；不懲罰沒投票、沒去戲院或第一次聽到這首歌。'+requestHourModernLifeCue(s),{type:'react',id:m.id,response:'ignore'}),
  ]):[];
  const theater13NoticeChoices=m.id===THEATER13_NOTICE?[
    o('akb-theater13-notice-read','讀109人周年公演與票務公告','花1小時整理預定109名成員、13:00與17:30兩部時段、中間休息及後半部另抽入場順序。實際出演仍以事後報道為準；查公告不代表申請、抽中或到場。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-notice-read'},0,1),
    o('akb-theater13-notice-calendar','把長場公演放進自己的課表、班表或照顧日程','花1小時比較前後兩部及休息安排。這只保存玩家自己的日程想像，不送出申請、不換班，也不記錄假期批准。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-notice-calendar'},0,1),
    o('akb-theater13-notice-save','免費保存公告，之後再讀完演回顧','保存來源入口，不增加隱藏興趣、不代表購票或看完整場。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-notice-save'}),
    o('akb-theater13-notice-pass','略過長場公演消息','免費略過；生活、課業、工作與照顧可先行，沒有錯過懲罰。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-notice-pass'}),
  ]:[];
  const theater13StreamChoices=m.id===THEATER13_STREAM?[
    o('akb-theater13-stream-terms','核對前半部直播及回看期限','花1小時查看官方13:00前半部直播與當日23:00起30日限定archive公告。費用、境外可用性、個人帳號和實際播放結果未在此確認；第二部17:30細頁未核實。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-stream-terms'},0,1),
    o('akb-theater13-stream-save','免費保存官方配信公告','只存已直接核對的第一部配信資訊；不記錄付款、登入或觀看。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-stream-save'}),
    o('akb-theater13-stream-pass','不追直播，等文字回顧或略過','免費略過；不把繁忙、網絡或地域條件寫成粉絲程度不足。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-stream-pass'}),
  ]:[];
  const theater13AsRunChoices=m.id===THEATER13_AS_RUN?[
    o('akb-theater13-report-read','讀六小時、57首單曲的舞台回望','花1小時讀ORICON同日報道：109名成員分兩部演出，完整表演57首單曲表題曲。這是媒體報道口徑，不代表你到場或看過直播。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-report-read'},0,1),
    o('akb-theater13-report-setlist','沿發售順序重聽自己的記憶，不補造收聽','花2小時整理報道所述「NO WAY MAN」開場、之後由「会いたかった」按發售順序回顧的編排。只建立玩家自己的歌單／閱讀筆記；沒有推定購買或聽過原演出。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-report-setlist'},0,2),
    o('akb-theater13-report-save','免費保存周年報道，稍後看演說與名單','保存ORICON報道入口；稍後仍可分開讀舞台回顧或五人昇格名單。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-report-save'}),
    o('akb-theater13-report-pass','略過長篇周年回顧','免費略過；不扣興趣，也不要求補追13年歷史。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-report-pass'}),
  ]:[];
  const theater13HandoverChoices=m.id===THEATER13_HANDOVER?[
    o('akb-theater13-handover-read','讀横山由依公開提名向井地美音的報道','花1小時了解次期総監督的公開提名與舞台回應；這是ORICON記錄的工作交接消息，不代表當日職務已即時移交，也不添加私人對話。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-handover-read'},0,1),
    o('akb-theater13-handover-reflect','把世代交替寫成自己的周年筆記','花1小時記下現任與被提名者的公開職務；可以感到期待、陌生或暫時沒特別感受，這只是玩家的反應，不代表粉絲共識。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-handover-reflect'},0,1),
    o('akb-theater13-handover-save','免費保存總監督提名報道','只保存公開消息入口；不推定玩家認同任何一方或成員對玩家作出回應。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-handover-save'}),
    o('akb-theater13-handover-pass','略過職務交接消息','免費略過；不用因為周年新聞而立即選邊或表達立場。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-handover-pass'}),
  ]:[];
  const theater13PromotionChoices=m.id===THEATER13_PROMOTIONS?[
    o('akb-theater13-promotions-read','讀五名研究生昇格報道','花1小時讀ORICON列出的Team A、K、B、4昇格消息；五名事件名單不等於109人演出名冊。之後可以自選一位、延期或完全不選。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-promotions-read'},0,1),
    o('akb-theater13-promotions-save','免費保存五人名單提示','保存報道；完整事件限定名單可另行打開，不會替你選定推し。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-promotions-save'}),
    o('akb-theater13-promotions-pass','略過昇格名單','免費略過；不扣興趣。日後仍可從其他成員或團體消息開始認識AKB。'+theater13LifeCue(s),{type:'react',id:m.id,response:'theater13-promotions-pass'}),
  ]:[];
  const stageHandoverChoices=STAGE_HANDOVER_MOMENTS.includes(m.id as typeof STAGE_HANDOVER_MOMENTS[number])?(m.id===STAGE_HANDOVER_ANNOUNCEMENT?[
    o('akb-stage-handover-read','讀公演交接公告','花1小時了解官方預定11月17日千秋樂、11月18日新研究生公演初日；日期是公告，不是你的入場或觀看紀錄。'+stageHandoverLifeCue(s),{type:'react',id:m.id,response:'note'},0,1),
    o('akb-stage-handover-plan','把舊公演與新公演分開記入追看清單','用自己的方式比較想保留的舊舞台和想認識的新舞台；不用即刻選邊或保證兩場都追。'+stageHandoverLifeCue(s),{type:'react',id:m.id,response:'plan'},0,1),
    o('akb-stage-handover-pass','先保存日期，或暫時略過','免費保存／略過都可以；沒有錯過懲罰，也不會降低興趣。'+stageHandoverLifeCue(s),{type:'react',id:m.id,response:'ignore'}),
  ]:[
    o('akb-stage-handover-index-read','查看兩日劇場配信索引','花1小時讀11月17日兩個「アイドル修業中」配信標題及翌日「パジャマドライブ」初日配信標題；只確認公告，不推定直播完成或你有收看。'+stageHandoverLifeCue(s),{type:'react',id:m.id,response:'listen'},0,1),
    o('akb-stage-handover-index-plan','把索引存成稍後回看提示','保存官方索引入口；不能由索引標題推定平台資格、海外可用或實際入場。'+stageHandoverLifeCue(s),{type:'react',id:m.id,response:'plan'},0,1),
    o('akb-stage-handover-index-pass','不安排觀看，改日再說','免費略過；不扣興趣或把忙碌寫成粉絲程度不足。'+stageHandoverLifeCue(s),{type:'react',id:m.id,response:'ignore'}),
  ]):[];
  const team8ThirdChoices=m.id===TEAM8_THIRD_TICKET_NOTICE?[
    o('akb-team8-third-ticket-read','讀售票條款與一小時祭典限制','花1小時核對7,800円指定席、每次最多兩張、超額抽選與四區隨機參加證規則；抽選率和各區機率均未公布。讀公告不代表你申請、中選、買票或能請假。'+team8ThirdLifeCue(s),{type:'react',id:m.id,response:'team8-third-ticket-read'},0,1),
    o('akb-team8-third-ticket-plan','把申請窗口與自己的班表／課表放在一起比較','花1小時查看3月17日至19日受理、3月20日起公布結果，以及4月2日兩場時段；只作遊戲日程比較，不替你送出申請、估中選率或保證交通可行。'+team8ThirdLifeCue(s),{type:'react',id:m.id,response:'team8-third-ticket-plan'},0,1),
    o('akb-team8-third-ticket-save','免費保存回顧提示，稍後再看','不增加隱藏興趣、不建立申請或購票紀錄；日後仍可以從活動回顧開始。'+team8ThirdLifeCue(s),{type:'react',id:m.id,response:'team8-third-ticket-save'}),
    o('akb-team8-third-ticket-pass','略過售票消息，留時間給眼前生活','免費略過；不扣興趣，也沒有錯過或未抽中懲罰。'+team8ThirdLifeCue(s),{type:'react',id:m.id,response:'team8-third-ticket-pass'}),
  ]:m.id===TEAM8_THIRD_SSA_REPORT?[
    o('akb-team8-third-ssa-read','讀さいたまスーパーアリーナ官方事後回顧','花1小時了解47人聚集、20種部活攤位、車椅子籃球／ボッチャ體驗與晝夜不同的前座；47人是報道所述，不是你曾到場的證明。'+team8ThirdLifeCue(s),{type:'react',id:m.id,response:'team8-third-ssa-read'},0,1),
    o('akb-team8-third-ssa-stage-note','記下髙橋彩音與埼玉地區舞台線','花1小時讀官方對夜場關東九人演出及埼玉代表髙橋彩音舞台工作的記錄；這是公開編排，不推測她的私人感受或你的到場。'+team8ThirdLifeCue(s),{type:'react',id:m.id,response:'team8-third-ssa-stage-note'},0,1),
    o('akb-team8-third-ssa-booth-note','留意四區參加證和一小時限時攤位','花1小時整理公告與回顧中的活動規則；區域是隨機分派、各區機率未知，每人只可在所屬區域選一個攤位，排隊未完亦會按時結束。'+team8ThirdLifeCue(s),{type:'react',id:m.id,response:'team8-third-ssa-booth-note'},0,1),
    o('akb-team8-third-ssa-save','免費保存回顧，之後再讀','不推定你參與攤位、抽到想看的區域或曾旅行；可日後再看、轉向其他興趣或略過。'+team8ThirdLifeCue(s),{type:'react',id:m.id,response:'team8-third-ssa-save'}),
    o('akb-team8-third-ssa-pass','略過活動回顧','免費略過；不扣興趣或回憶，也可以在5月的劇場消息再認識Team 8。'+team8ThirdLifeCue(s),{type:'react',id:m.id,response:'team8-third-ssa-pass'}),
  ]:m.id===TEAM8_THIRD_THEATER_REPORT?[
    o('akb-team8-third-theater-read','讀五位成員的劇場初出演與「7時12分の初恋」','花1小時讀官方事後報道；將五位初出演者作共同舞台題材，不把同一首歌重複拆成人氣事件。'+team8ThirdLifeCue(s),{type:'react',id:m.id,response:'team8-third-theater-read'},0,1),
    o('akb-team8-third-theater-noda-note','記下野田陽菜乃自我介紹時落淚的公開場面','花1小時記錄官方回顧所寫的一幕；只描述單一報道中的舞台時刻，不推斷她的私人性格或對玩家的反應。'+team8ThirdLifeCue(s),{type:'react',id:m.id,response:'team8-third-theater-noda-note'},0,1),
    o('akb-team8-third-theater-save','免費保存五人名單，稍後再自選','先留下事件名單提示；熟悉AKB後可以再看五個日文姓名，也可以一直不選。'+team8ThirdLifeCue(s),{type:'react',id:m.id,response:'team8-third-theater-save'}),
    o('akb-team8-third-theater-pass','略過名單，繼續自己的生活','免費略過；不扣興趣或回憶，也不妨礙從其他年份重新接觸AKB。'+team8ThirdLifeCue(s),{type:'react',id:m.id,response:'team8-third-theater-pass'}),
  ]:[];
  const team8ProjectChoices=m.id===TEAM8_PROJECT_ANNOUNCEMENT?[
    o('akb-team8-project-read','讀企劃公告與都道府縣甄選方式','花1小時了解第五隊Team 8、「会いに行くアイドル」概念及官方甄選條件；只記錄公開資訊，不代表你符合資格或曾報名。'+team8ProjectLifeCue(s),{type:'react',id:m.id,response:'team8-project-read'},0,1),
    o('akb-team8-project-watch','先存提示，等4月首批47名公開再認識','免費留下回看提示；日本玩家可從熟悉地域查找，海外或遠方玩家亦可自行選一個縣份了解。沒有預設你參與甄選、見過成員或認識當地代表。'+team8ProjectLifeCue(s),{type:'react',id:m.id,response:'team8-project-watch'}),
    o('akb-team8-project-pass','這次先略過，留時間給眼前生活','免費略過；不扣興趣、不設錯過懲罰，也不影響之後認識Team 8。'+team8ProjectLifeCue(s),{type:'react',id:m.id,response:'team8-project-pass'}),
  ]:[];
  const heartElekiChoices=m.id===HEART_ELEKI_FIRST_PERFORMANCE?[
    o('akb-heart-eleki-lineup-note','讀16名選拔者與樂隊設定的同期報道','花1小時讀ORICON的初披露報道；只記錄公開名單與舞台設定，不代表曾到場或觀看。'+heartElekiLifeCue(s),{type:'react',id:m.id,response:'heart-eleki-lineup-note'},0,1),
    o('akb-heart-eleki-center-note','把小嶋陽菜首次單曲Center留作一段消息','花1小時記下ORICON所報的小嶋陽菜首次單曲Center；這是公開作品履歷，不推斷成員私下感受。'+heartElekiLifeCue(s),{type:'react',id:m.id,response:'heart-eleki-center-note'},0,1),
    o('akb-heart-eleki-defer','存下10月30日發售日，稍後再看','免費留下稍後回看的提示；不增加隱藏興趣，也不代表購買或到場。'+heartElekiLifeCue(s),{type:'react',id:m.id,response:'heart-eleki-defer'}),
    o('akb-heart-eleki-pass','這次先略過，留時間給眼前生活','免費略過；不扣興趣、不設錯過懲罰，也不預設你已是AKB粉絲。'+heartElekiLifeCue(s),{type:'react',id:m.id,response:'heart-eleki-pass'}),
  ]:[];
  const streamChoices=budokanStreamChoices(s,m);
  const nambaChoices=m.id==='akb-2016-kimi-wa-melody-namba-cafe-lyric-quiz'&&!!m.closes&&s.date<=m.closes?[o('akb-namba-visit','對照班表與家庭安排，找一個時段去難波試試','花3小時及1日空檔的遊戲容量；不模擬真實門票或贈品資格。公告列有平日與週末時段，但活動費用與入場規則未核實。',{type:'react',id:m.id,response:'local-attend'},0,3,1,45)]:[];
  const makuhariChoices=m.id==='akb-2016-makuhari-national-handshake-event'&&!!m.closes&&s.date<=m.closes?[
    o('akb-makuhari-ticket-check','先核對活動券、工作班表和家庭安排','花2小時查對哪些初回限定盤活動券適用，以及自己能否安排11月26日；只記錄查詢，不代表已有活動券、獲批假期或到場。',{type:'react',id:m.id,response:'local-check'},0,2),
    ...(s.date<m.date?(()=>{const tier=travelTier(s.residence),travel=16+tier*18,hours=5+tier*2,leave=s.residence.country!=='JP'?3:tier>=3?2:1;return [o('akb-makuhari-plan','按目前生活能力預留幕張行程','預留交通生活單位、時間及空檔都是遊戲模型；這代表先作計劃，不代表已有合資格券、僱主批准、買到會場CD或活動實際舉行。',{type:'react',id:m.id,response:'local-plan'},travel,hours,leave,55)];})():[]),
  ]:[];
  const okinawaChoices=m.id==='akb-2017-okinawa-election-cancellation-notice'&&!!m.closes&&s.date<=m.closes?[
    o('akb-okinawa-contingency-check','對照自己的活動票或旅行安排，查看取消後如何處理','花2小時核對官方公告：活動票與JTB官方旅行團退款、通し券後續權益及劇場觀看抽選安排。只記錄查詢，不表示你持有票、已買旅行、收到退款或抽中觀看；自行安排的交通住宿如何處理仍未由此公告確立。',{type:'react',id:m.id,response:'local-check'},0,2),
  ]:[];
  const akbingoScheduleCue=s.workplace?.schedule==='rotating'?'先核對輪班表與翌日休息安排':s.job?'先核對翌日班表和早班時間':age(s)<18?'先核對翌日課堂與家庭安排':'先核對翌日工作、家庭與生活安排';
  const akbingoChoices=m.id==='akb-2019-akbingo-finale'&&!!m.closes&&s.date<=m.closes?[
    o('akb-akbingo-access-check','查所在地電視播出與官方回看服務','花2小時對照地方電視台班表及映像倉庫規則。官方2019年2月公告列月費980円（未稅）及逐週當日配信安排；此處只做歷史資訊查核，不扣會員費、不假設服務在你的地域／海外可用，也不證明最終回曾上架。',{type:'react',id:m.id,response:'broadcast-check'},0,2),
    o('akb-akbingo-watch','若已有合法收看途徑，按生活安排決定是否看最終回',`${akbingoScheduleCue}；當年節目表標示日本時間24:59（民用時鐘翌日00:59）。花1小時遊戲時間；只有選此項才記作虛構玩家選擇的收看經歷，不表示各地都有播出、官方服務可跨境或最終回必定上架，也不替你購買會員。`,{type:'react',id:m.id,response:'broadcast-watch'},0,1),
  ]:[];
  const kfcFanLifeCue=s.workplace?.schedule==='rotating'?'先看輪班表和下一段休息日':age(s)<18?'等放學與課業安排允許':'先看工作、家庭和生活空檔';
  const kfcFanVideoChoices=m.id==='akb-2013-kfc-fan-version-global-submissions'?[ 
    o('akb-fan-video-watch','若當時所在地能看，找一個空檔看 FAN Ver',`${kfcFanLifeCue}；花1小時觀看官方頻道的參與者合輯。這只記錄虛構玩家自行選擇觀看，不代表玩家參與製作、所在國列入影片或任何地區普遍可用。`,{type:'react',id:m.id,response:'fan-video-watch'},0,1),
    o('akb-fan-video-share','把官方連結傳給一位朋友，聊聊這首歌怎樣傳到不同地方',`若當時有合適的朋友和空檔，花1小時分享公開連結。對方是否觀看或回覆不作保證，也不把任何真實參與者寫成認識玩家。`,{type:'react',id:m.id,response:'fan-video-share'},0,1),
  ]:[];
  const team8RoutesForCard=m.id===TEAM8_ROUTE_OVERVIEW?TEAM8_ROUTES:team8Route?[team8Route]:[];
  const team8Choices=!team8Ended&&team8RoutesForCard.length?[
    ...team8RoutesForCard.map(route=>o(`akb-team8-check:${route.slug}`,`核對${route.prefecture}公告與自己的班表`,`花2小時讀這一站的官方行程。只記錄查公告，不表示你持有交通票、獲批假期、已出發或到場；${route.prefecture}活動免費入場不代表旅費免費。`,{type:'react',id:m.id,response:`team8-route-check:${route.slug}`},0,2)),
    ...team8RoutesForCard.map(route=>o(`akb-team8-plan:${route.slug}`,`暫存${route.prefecture}這個週末作為可能行程`,`${team8TimeCue}；花1小時作遊戲內日程整理，不扣旅行費、不代請假，也不承諾同行或出發。官方公告所述為預定出演，免費入場不等於零交通成本；只有此選擇會留下「暫存計劃」記憶，不記作出席。`,{type:'react',id:m.id,response:`team8-route-plan:${route.slug}`},0,1)),
  ]:[];
  const tourAnnouncementChoices=m.id===TOUR_ANNOUNCEMENT&&!!m.closes&&s.date<=m.closes?[
    o('akb-tour-check','先查柱の会先行規則與六個預定日','花2小時整理官方公告。公告給出每次最多4張、可申請多場，但未給票價、中籤率、一般販售規則或玩家當時資格；只記查詢，不代表持有會員資格或送出申請。',{type:'react',id:m.id,response:'tour-check'},0,2),
    ...TOUR_SLOTS.map(slot=>o(`akb-tour-plan-single:${slot.date}`,`暫存${tourSlotLabel(slot.date)}為一場候選`,`花1小時比較這個預定場次與工作、課堂、家庭安排。公告時間仍屬預定；只記一個日期偏好，不扣旅費、不請假、不提交申請。`,{type:'react',id:m.id,response:`tour-plan:single:${slot.date}`},0,1)),
    o('akb-tour-plan-multi-all','把六個預定日期一併列入比較筆記','花2小時比較東京、愛知、福岡、大阪六個預定日期；公告允許FC申請多場，但此選項只記比較所有日期，不代表你要全部申請，不提交申請，不套用虛構中籤率，也不假定買得起或能請假。',{type:'react',id:m.id,response:'tour-plan:multi:all-six'},0,2),
  ]:[];
  const tourUpdateChoices=[TOUR_ROSTER_POOL,TOUR_CITY_UPDATE,TOUR_OPENING_REPORT].includes(m.id)?[
    o('akb-tour-update-read','整理這次巡演更新，保留預定與已報道內容的分別','花2小時讀這篇公告／同期報道。只記錄了解消息；不生成門票、出席、最終全巡演名單或玩家觀演。',{type:'react',id:m.id,response:'tour-check'},0,2),
  ]:[];
  const regionalTvChoices=m.id===REGIONAL_TV_FIRST&&!!m.closes&&s.date<=m.closes?[
    o('akb-regional-tv-check','先核對本地電視台、家中接收情況和翌日安排','花1小時整理一位作者的MBS預告與自己的家庭作息。只記錄核對，不代表家中能收MBS、節目實際播出或當時其他地區可收看。',{type:'react',id:m.id,response:'regional-tv-check'},0,1),
    o('akb-regional-tv-watch','若家中能收MBS，衡量作息後嘗試留意深夜時段',`${regionalTvScheduleCue(s)}；遊戲花2小時容量，時間設定不是節目時長或健康要求。只有此選擇會記作虛構玩家嘗試留意作者所說的預定節目；不證明實際播出、收訊、看完整集或任何地方可收看。`,{type:'react',id:m.id,response:'regional-tv-watch'},0,2,0,35),
  ]:[];
  const regionalTvFollowupChoices=m.id===REGIONAL_TV_FOLLOWUP?[
    o('akb-regional-tv-followup-read','讀這位觀眾翌晨留下的個人日記','花1小時閱讀一則同期網誌。只記錄你讀到一位作者的個人觀後反應，不把它當全體收視、節目完整播出或成員發言。',{type:'react',id:m.id,response:'regional-tv-followup-read'},0,1),
  ]:[];
  const teamBReportChoices=m.id===TEAM_B_FIRST_STAGE?[
    o('akb-team-b-report-read','讀同期觀演報告，看看新Team B如何登上劇場舞台',`花2小時遊戲容量整理一位觀眾記下的抽選、開演與16個名字；這是單一觀察，不是普遍票務規則。${teamBReportLifeCue(s)}`,{type:'react',id:m.id,response:'team-b-report-read'},0,2),
  ]:[];
  const teamBBeijingHeadlineChoices=m.id===TEAM_B_BEIJING_HEADLINE?[
    o('akb-team-b-beijing-headline-read','讀日刊短訊：Team B赴北京演出','花1小時閱讀活動後報道。16人、中文問候、六曲及約600名觀眾均只按新聞原文歸因；沒有完整16人名單或驗票數。這只代表讀報，不代表你在場。'+teamBBeijingLifeCue(s),{type:'react',id:m.id,response:'team-b-beijing-headline-read'},0,1),
    o('akb-team-b-beijing-headline-save','先記下「北京Live」，有空再看詳情','花1小時把這則消息留在自己的記憶裡；不預設你事前收到公告、能前往北京或已看過現場。'+teamBBeijingLifeCue(s),{type:'react',id:m.id,response:'team-b-beijing-headline-save'},0,1),
  ]:[];
  const teamBBeijingDetailChoices=m.id===TEAM_B_BEIJING_DETAIL?[
    o('akb-team-b-beijing-detail-read','讀後續報道：整理中文交流和六首曲目','花2小時閱讀livedoor記下的中文自我介紹、觀眾教「チィーパオ」發音及六首歌名。渡辺麻友與平嶋夏海的說法只作媒體歸因的公開演後感想；約600仍是報道數字，沒有核數方法。'+teamBBeijingLifeCue(s),{type:'react',id:m.id,response:'team-b-beijing-detail-read'},0,2),
  ]:[];
  const theater1000Choices=m.id===THEATER_1000_REPORT?[
    o('akb-theater-1000-report-read','細讀一位觀演者的第1000回公演記錄',`花2小時讀同晚發布的現場整理：先看Team A本篇，再看作者記下的五首unit曲與「桜の花びらたち」，以及畢業成員回到舞台的片段。這是一位觀眾的選擇性記錄，不是完整名單或逐字稿；${theaterMilestoneLifeCue(s)}`,{type:'react',id:m.id,response:'theater-1000-report-read'},0,2),
    o('akb-theater-1000-save','先記住「劇場1000回」，有空再讀細節','花1小時把里程碑留在自己的消息記錄；官方回顧提到的累計到場計算不等於不同訪客人數，也不證明你當晚到過秋葉原。'+theaterMilestoneLifeCue(s),{type:'react',id:m.id,response:'theater-1000-save'},0,1),
  ]:[];
  const skeProjectChoices=m.id===SKE_PROJECT_ANNOUNCEMENT?[
    o('akb-ske-project-read','讀官方公告：名古屋・栄將有SKE48新計畫',`花2小時讀公告；它只說「今秋」名古屋計畫及6月5日記者會安排，尚未證明劇場公演已開始或記者會已舉行。${skeProjectLifeCue(s)}`,{type:'react',id:m.id,response:'ske-project-read'},0,2),
    o('akb-ske-project-save','先把6月5日記者會日期存起來，等秋季再看進展',`花1小時留下官方公告中的預定日期；不代表你到過SUNSHINE SAKAE、參加媒體活動或知道會上公布甚麼。${skeProjectLifeCue(s)}`,{type:'react',id:m.id,response:'ske-project-save'},0,1),
  ]:[];
  const nemousuPreviewChoices=m.id===NEMOUSU_PREVIEW?[
    o('akb-nemousu-preview-read','讀節目預告，先認識這檔深夜綜藝',`花2小時整理シネマトゥデイ的節目預告。報道刊於6月30日，遊戲翌日才顯示；文章列的是預定時段，不能證明實際播出、你的家庭收訊或個人觀看。${nemousuLifeCue(s)}`,{type:'react',id:m.id,response:'nemousu-preview-read'},0,2),
    o('akb-nemousu-access-check','只核對夜間作息與家中可能的收視途徑',`花1小時查看翌日課堂、輪班／工作與家庭安排，並確認自己是否已有合法的CS收視途徑。這只記錄查核，不推定訂閱、設備、所在地服務或成功收看。${nemousuLifeCue(s)}`,{type:'react',id:m.id,response:'nemousu-access-check'},0,1),
  ]:[];
  const electionCopy:Record<string,{read:string;save:string;detail:string}>={
    [ELECTION_CAMPAIGN]:{read:'讀投票資格與政見影片安排',save:'先記下總選舉時程，等有空再研究',detail:'公告列出當時的投票資格、劇場盤不附投票權及政見影片安排；投票日期仍以公告中的預定安排呈現。只讀或留線索，不購買CD、不登記服務，也不會自動投票。'},
    [ELECTION_FIRST]:{read:'讀速報公告，先看見第一張計分板',save:'保存「6月24日速報」這個時間點',detail:'官方Blog確認6月24日分速報已在劇場公布；未轉錄頁面圖片中的排名。閱讀不代表你到場或已投票。'},
    [ELECTION_INTERIM]:{read:'讀中間結果公告，看看選舉進到哪裡',save:'保存「7月1日中間結果」日期',detail:'本卡只記錄保存來源中的中間結果公告及日期，不列本輪無法重新核對的順位或票數。'},
    [ELECTION_2009_RESULTS]:{read:'讀開票報道，認識首屆總選的結果規則',save:'保存第一屆開票日與幾個關鍵名次',detail:'閱讀日刊スポーツ同期報道所列最終結果與2009年當次分組規則；這不代表你投票、看直播或參與成員互動。'},
  };
  const electionOptions=electionCopy[m.id];
  const election2009Choices=electionOptions?[
    o('akb-election-read',electionOptions.read,`花2小時讀這則總選消息。${electionOptions.detail}${election2009LifeCue(s)}`,{type:'react',id:m.id,response:'election-read'},0,2),
    o('akb-election-save',electionOptions.save,`花1小時只把日期與標題留作稍後線索；你可以之後再看、略過下一則更新，或完全不跟這場活動。${election2009LifeCue(s)}`,{type:'react',id:m.id,response:'election-save'},0,1),
  ]:[];  const riverCopy:Record<string,{read:string;save:string;detail:string}>={
    [RIVER_DAILY]:{read:'看《RIVER》發售初日的日榜報道',save:'先把「初日8.8萬」消息存起來',detail:'ORICON稱發售初日銷售8.8萬枚，列在10/20付日榜第1位。這是報道中的單日銷售與日榜結果，不表示你買了CD或已知週間榜結果。'},
    [RIVER_WEEKLY]:{read:'讀首週首位報道，分清日榜與週榜',save:'保存「AKB48首次單曲週間第1位」',detail:'ORICON報道17.9萬枚初動與11/2付週榜第1位；スポニチ另報10月25日よみうりランド活動及約8,000人估算。這些是不同報道內容，不代表你的購買或出席。'},
  };
  const riverOptions=riverCopy[m.id];
  const riverChoices=riverOptions?[
    o('akb-river-report-read',riverOptions.read,`花2小時讀這則《RIVER》榜單／活動報道。${riverOptions.detail}${riverLifeCue(s)}`,{type:'react',id:m.id,response:'river-report-read'},0,2),
    o('akb-river-report-save',riverOptions.save,`花1小時只保存標題與消息日期；不必為了看榜單購買CD、前往活動或繼續追蹤。${riverLifeCue(s)}`,{type:'react',id:m.id,response:'river-report-save'},0,1),
  ]:[];
  const riverTourOptions:Record<string,{read:string;save:string}>={
    [RIVER_TOUR_ROUTE]:{read:'把《RIVER》全國六站排在同一張時間線上',save:'先保存六站日期，稍後再挑想了解的地方'},
    [RIVER_TOUR_SAPPORO]:{read:'對照札幌場的派券與活動時段',save:'把札幌預定時段留在日程旁'},
    [RIVER_TOUR_REMAINING]:{read:'比較仙台、名古屋、大阪、福岡四站',save:'保存後四站時間，先不決定是否追下去'},
  };
  const riverTourOption=riverTourOptions[m.id];
  const riverTourChoices=riverTourOption?[
    o('akb-river-tour-read',riverTourOption.read,`花2小時讀官方預定路線與時段。這只是一段媒體接觸；不建立唱片或參加券、交通、住宿、請假核准、入場、握手或成員實際出演紀錄。${riverTourLifeCue(s)}`,{type:'react',id:m.id,response:'river-tour-read'},0,2),
    o('akb-river-tour-save',riverTourOption.save,`花1小時只保存站名與公告日期；你可以之後再比較、轉看其他興趣或略過，不必把路線變成出行承諾。${riverTourLifeCue(s)}`,{type:'react',id:m.id,response:'river-tour-save'},0,1),
  ]:[];
  const parisExpoChoices=m.id===PARIS_EXPO_REPORT?[
    o('akb-paris-expo-report-read','讀AKB48在巴黎Japan Expo的同期報道',`花2小時讀日刊スポーツ於2009年7月4日刊出的現場報道摘要。報道以巴黎7月3日為現場日期，稱AKB48演唱10曲，包括《涙サプライズ！》；歡呼與日語回應是記者描述，不代表所有觀眾或居民。文章沒有完整出演名單、單場人數或你的出席紀錄。${parisExpoLifeCue(s)}`,{type:'react',id:m.id,response:'paris-expo-report-read'},0,2),
    o('akb-paris-expo-report-save','先保存演出日期與報道標題',`花1小時留作日後線索；不安排赴法、買票、請假或到場。即使你當時住在法國，也不推定你在巴黎或接觸到這篇日文報道。${parisExpoLifeCue(s)}`,{type:'react',id:m.id,response:'paris-expo-report-save'},0,1),
  ]:[];
  const teamShuffleChoices=m.id===TEAM_SHUFFLE_NOTICE?[
    o('akb-team-shuffle-read','讀AKB48 Official Blog的staff回顧','花2小時了解2009年組閣發表後的官方staff說法。文章提及數名未具名成員受到衝擊；不把反應派給實名成員，也不當作所有成員同意或粉絲共識。',{type:'react',id:m.id,response:'team-shuffle-read'},0,2),
    o('akb-team-shuffle-save','只保存「組閣祭り」日期，等新隊伍開演再看','花1小時留下新聞節點；之後可以只看某一隊、讀回顧或略過其他消息，不需承諾追完整個改組。',{type:'react',id:m.id,response:'team-shuffle-save'},0,1),
  ]:[];
  const teamKResetChoices=m.id===TEAM_K_RESET?[
    o('akb-team-k-reset-read','讀一位觀演者的「RESET」初日記錄','花2小時讀2010年3月14日發布的觀演報告。作者分開記錄16位台上演者與四位前座女孩；這是單一作者的記事，不是官方首日完整cast或你的劇場入場證明。',{type:'react',id:m.id,response:'team-k-reset-read'},0,2),
    o('akb-team-k-reset-save','只記住「RESET」和3月12日初日','花1小時保存公演名與日期；不表示你已看過表演、識齊成員或到過東京。',{type:'react',id:m.id,response:'team-k-reset-save'},0,1),
  ]:[];
  const teamBStageChoices=m.id===TEAM_B_THEATER?[
    o('akb-team-b-stage-read','讀新Team B「シアターの女神」初日報道','花2小時讀日刊スポーツ5月22日的後續報道。報道稱初日為5月21日，並以16人中13人更替描述編成；柏木由紀的目標按新聞轉述，不代替完整官方名冊或其他成員的想法。',{type:'react',id:m.id,response:'team-b-stage-read'},0,2),
    o('akb-team-b-stage-save','先保存新公演名稱和初日日期','花1小時留下一個日後回看的線索；不推定你熟悉舊隊或新隊的全體成員，也不生成購票或出席。',{type:'react',id:m.id,response:'team-b-stage-save'},0,1),
  ]:[];
  const teamAStageChoices=m.id===TEAM_A_MOKUGEKISHA?[
    o('akb-team-a-stage-read','讀「目撃者」首日報道，看看等待如何落地','花2小時讀日刊スポーツ對7月27日初日的報道。兩度延期及原因按該報說法，原定日期未知；篠田麻里子與前田敦子的公開發言只按報道轉述。',{type:'react',id:m.id,response:'team-a-stage-read'},0,2),
    o('akb-team-a-stage-save','只存下「目撃者」初日，改日再讀','花1小時留下標題與日期；消息不會替你補成到場，也不要求你比較或支持哪支隊伍。',{type:'react',id:m.id,response:'team-a-stage-save'},0,1),
  ]:[];
  const teamOsakaChoices=m.id===TEAM_OSAKA_YOKOYAMA?[
    o('akb-team-a-osaka-read','讀AKB48官方的大阪現場記錄','花2小時讀2010年8月19日大阪なんばHatch「目撃者」第一場報道。官方文章記錄研究生横山由依代演篠田麻里子；這只是一場有日期的演出，不是升格或長期替補。',{type:'react',id:m.id,response:'team-a-osaka-read'},0,2),
    o('akb-team-a-osaka-save','先保存「横山由依・研究生代演・大阪」線索','花1小時留下官方報道日期與地點，稍後再看她的其他公開活動；不表示你看過演出或現場。',{type:'react',id:m.id,response:'team-a-osaka-save'},0,1),
  ]:[];
  const june2006Choices=m.id===JUNE2006_WEEK?[
    o('akb-june2006-week-read','讀官方週報，分清UDX現場與電視曝光','花2小時整理6月4日UDX活動與6月9日電視節點。37人及排隊／參加規模按staff blog自述歸因；テレビ朝日檔案只列AKB48，沒有歌曲或完整成員名單。深夜Music Fighter只有預定時段，不能當作實際播出或你收看。',{type:'react',id:m.id,response:'june2006-week-read'},0,2),
    o('akb-june2006-week-save','保存「UDX之後上電視」時間線，稍後再看','花1小時留下兩個日期和來源；不用到東京、收看電視或追完所有節目。當時的節目接收、你所在地的媒體觸及及現場完整名單均未知。',{type:'react',id:m.id,response:'june2006-week-save'},0,1),
    o('akb-june2006-oku-detail','多讀一段奥真奈美的公開排練插曲','花1小時看官方staff blog記下的單次排練片段：文中稱Team K成員奥真奈美當時緊張，並記下她在手掌寫字、重覆三次的小動作。只把它當一次公開舞台記錄，不推成固定性格、人設或對粉絲的反應。',{type:'react',id:m.id,response:'june2006-oku-read'},0,1),
  ]:[];
  const uemuraChoices=m.id===UEMURA_NOTICE?[
    o('akb-uemura-full-read','閱讀完整官方公告（含健康／公演安排說明）','花2小時讀AKB48 Official Blog原文摘要。你會看到官方對上村彩子健康狀況與其聲優學習／劇場活動安排的說明；這不是診斷或最後一場演出紀錄，亦不代表你要同意官方的詮釋。',{type:'react',id:m.id,response:'uemura-full-read'},0,2),
    o('akb-uemura-date-only','只保存6月17日與原文「脱退」，不讀健康細節','花1小時留下成員姓名、公告日及官方用語；原因摘要維持未讀。這不表示她的最後一次公演已知，也不要求你作情緒反應。',{type:'react',id:m.id,response:'uemura-date-only'},0,1),
    o('akb-uemura-career-only','只留意公開的聲優目標，略過健康說明','花1小時記下她公開追求聲優工作的方向及公告日期；完整原因未讀，不推定她往後的職業結果或私人想法。',{type:'react',id:m.id,response:'uemura-career-read'},0,1),
  ]:[];
  const teamKOpeningChoices=m.id===TEAM_K_OPENING_NOTICE?[
    o('akb-team-k-first-day-read','閱讀初日公告：日期、開門時間與換票條件','花2小時讀官方於7月5日刊出的通知：Team K初日為7月8日，劇場開門時間改為16:00，公告要求持「購入予約券」者於16:00起換取公演門票。預約券如何取得、資格、票量、座位及能否入場均未知；這不是購票或遠征安排。'+teamKOpeningLifeCue(s),{type:'react',id:m.id,response:'team-k-first-day-read'},0,2),
    o('akb-team-k-first-day-save','只保存7月8日與16:00換票提醒','花1小時把日期、公告時間和「購入予約券」條件留作個人筆記；再對照課堂、輪班或家庭日程。沒有幫你申請、取得預約券、請假或安排交通。'+teamKOpeningLifeCue(s),{type:'react',id:m.id,response:'team-k-first-day-save'},0,1),
  ]:m.id===TEAM_K_SEATING_NOTE?[
    o('akb-team-k-seating-read','閱讀初日座席補記：新增椅席與立見區調整','花2小時讀官方同日補記：文章說劇場增加椅席並把立見最前排往後移，將目的表述為希望更多人能坐下，並預期會有正反意見。沒有實際座位數、容量、每個位置視線或普遍觀眾反應。'+teamKOpeningLifeCue(s),{type:'react',id:m.id,response:'team-k-seating-read'},0,2),
    o('akb-team-k-seating-save','只保存座席改動摘要，暫不判斷效果','花1小時記下官方所述的座席調整與其目標；效果是否改善每個人的觀看體驗仍未知。這是讀取公告，不代表你曾在現場或看見實際座位。'+teamKOpeningLifeCue(s),{type:'react',id:m.id,response:'team-k-seating-save'},0,1),
  ]:[];
  const teamKFinaleChoices=m.id===TEAM_K_FINALE?[
    o('akb-team-k-finale-read','讀一位觀眾的千秋樂記錄','花2小時讀同日觀演記，了解作者記下的票序、柱影視線、演後驚喜，以及他本人對往後觀劇時間與開支的打算。這不是正式入場規則、完整官方名單或你的現場記憶。'+teamKFinaleLifeCue(s),{type:'react',id:m.id,response:'team-k-finale-read'},0,2),
    o('akb-team-k-finale-save','先記下千秋樂與「追場也要配合生活」','花1小時把日期和一位作者的時間／金錢取捨存作回看線索；不替你決定往後出席頻率，也不表示作者確實照計劃減少觀演。'+teamKFinaleLifeCue(s),{type:'react',id:m.id,response:'team-k-finale-save'},0,1),
  ]:[];
  const hanayashikiChoices=m.id===HANAYASHIKI_NOTICE?[
    o('akb-hanayashiki-notice-read','讀A／K／B賞各自的最新進度','花2小時整理官方7月5日公告：A賞花やしきツアー預定7月23日、K賞ゲネプロ日期未定、B賞DVD可於劇場換取而遠方郵寄預計延至翌週末。資格、抽選、名額、郵費與寄送完成均未知；不模擬買CD或得獎。'+hanayashikiLifeCue(s),{type:'react',id:m.id,response:'hanayashiki-notice-read'},0,2),
    o('akb-hanayashiki-notice-save','只保存7月23日花やしき日期與未定事項','花1小時存下A賞日期，並註明K賞仍待日程、B賞遠方郵寄只屬預定。保存公告不表示你買過指定CD、合資格、抽中或安排了赴東京。'+hanayashikiLifeCue(s),{type:'react',id:m.id,response:'hanayashiki-notice-save'},0,1),
  ]:m.id===HANAYASHIKI_REPORT?[
    o('akb-hanayashiki-report-read','讀一位參加者的花やしきツアー日記','花2小時讀同日個人記錄，了解作者提到的飯糰環節、八架巴士抽籤、觀眾換號與強雨縮短流程。作者只點出部分成員；不把日記寫成完整名單、官方特典規則或所有人的共同體驗。'+hanayashikiLifeCue(s),{type:'react',id:m.id,response:'hanayashiki-report-read'},0,2),
    o('akb-hanayashiki-report-save','只保存「花やしきツアー遇上現場改動」','花1小時存一位參加者的活動日記線索；雨勢只按作者當日所記，不代表每名參加者的感受或所有活動安排。即使之前看過特典公告，也不表示你曾符合資格或到場。'+hanayashikiLifeCue(s),{type:'react',id:m.id,response:'hanayashiki-report-save'},0,1),
  ]:[];
  const regionalFanSupportTourChoices=m.id===REGIONAL_TOUR_OFFER?[
    o('akb-regional-tour-offer-read','比較大阪、名古屋、福岡與札幌出發的行程差異','花2小時讀Travel Vision與BARKS兩篇同期報道：公告所列有巴士日歸、巴士跨夜及一晚兩日航空；名古屋19,800円與大阪航空49,800円起只按BARKS廣告歸因。兩篇對每場250人的「募集／先着」措辭不同；不推定最終名額、資格、成團、玩家負擔或海外參加。'+regionalFanSupportTourLifeCue(s),{type:'react',id:m.id,response:'regional-tour-offer-read'},0,2),
    o('akb-regional-tour-offer-save','先存出發地與旅程長短，暫不決定去不去','花1小時保存幾種歷史行程作日後比較；廣告價格不會扣遊戲金錢，也不代表你買得起或訂了位置。你可以等參加者回顧、只讀報道或跳過。'+regionalFanSupportTourLifeCue(s),{type:'react',id:m.id,response:'regional-tour-offer-save'},0,1),
  ]:m.id===REGIONAL_TOUR_REPORT?[
    o('akb-regional-tour-report-read','讀一位參加者的放工後名古屋路程','花2小時閱讀一位參加者的同期網誌：下班後轉乘、深夜抵達、短暫休息與翌晨集合，連同作者記下的延誤、豪雨及個人花費，都只代表這一位作者。出演陣容與普遍套餐成本不明；讀日記不代表你到場。'+regionalFanSupportTourLifeCue(s),{type:'react',id:m.id,response:'regional-tour-report-read'},0,2),
    o('akb-regional-tour-report-save','只記下「路程和班表也是遠征的一部分」','花1小時保存一位參加者的路程線索，並對照自己當時的住處、班次與休息安排；不模擬請假獲批、預約、交通或現場參加。之前讀過公告只形成你自己的閱讀次序。'+regionalFanSupportTourLifeCue(s),{type:'react',id:m.id,response:'regional-tour-report-save'},0,1),
  ]:[];
  const anisonChoices=m.id===ANISON_NOTICE?[
    o('akb-anison-notice-read','讀觀覽招募公告：名額、截止日與預定曲目','花2小時讀AKB48 Official Blog於9月8日刊出的公告：9月21日水道橋JCB Hall決賽列有AKB48來賓Live，預告《大声ダイヤモンド》與《会いたかった》，並列150組／300個邀請席及9月12日截止。來源未列申請母數、抽選率、你的資格或中選結果；只讀公告，不替你提交申請。'+anisonLifeCue(s),{type:'react',id:m.id,response:'anison-notice-read'},0,2),
    o('akb-anison-notice-save','只保存9月12日截止日，稍後再想是否跟進','花1小時把觀覽截止日、活動地點與預定曲目留下；保存不代表申請、合資格、中選、買票、請假或前往。'+anisonLifeCue(s),{type:'react',id:m.id,response:'anison-notice-save'},0,1),
  ]:m.id===ANISON_ATTENDEE?[
    o('akb-anison-attendee-read','讀一位觀眾的決勝日記：新歌在發售前登台','花2小時讀作者翌日寫下的個人觀演記錄：作者描述先唱《会いたかった》、後唱《大声ダイヤモンド》，並稱後者為初お披露目。歌曲次序和首次披露屬作者記述，不是官方節目單；文章列出的20個姓名亦非官方完整名單。'+anisonLifeCue(s),{type:'react',id:m.id,response:'anison-attendee-read'},0,2),
    o('akb-anison-attendee-save','只記下「發售前曾有觀眾提到新歌首披露」','花1小時保存來源和日期，並記住這是單一觀眾的說法；不把你寫成現場觀眾，也不把作者列名當正式cast。'+anisonLifeCue(s),{type:'react',id:m.id,response:'anison-attendee-save'},0,1),
  ]:m.id===ANISON_MEDIA_REPORT?[
    o('akb-anison-media-read','讀同期賽後報道，對照官方預告和現場日記','花2小時讀アニメイトタイムズ10月2日報道：文章確認決勝已舉行及AKB48有來賓Live，但沒有列AKB歌曲或出演名單；アニマックス11月16日21:00仍是報道所列排程，未有實際播出證據。'+anisonLifeCue(s),{type:'react',id:m.id,response:'anison-media-read'},0,2),
    o('akb-anison-media-save','先保存11月16日播送排程，之後再核對家中收視條件','花1小時保存報道中的預定時段；當時所在地、頻道訂閱、訊號、實際播出與你是否收看都未知，保存不等於看過。'+anisonLifeCue(s),{type:'react',id:m.id,response:'anison-media-save'},0,1),
  ]:[];
  const earlyRequestHourChoices=m.id===REQHOUR_FINAL?[
    o('akb-reqhour-final-read','讀最後一夜的25位倒數與作者觀後感','花2小時讀一位觀眾在1月24日刊出的最後夜報告。作者列出25至1位、說自己只看了四晚中的兩晚，也寫下個人對名次和舞台的感受；這不是官方完整cast、所有四晚清單或粉絲普遍反應。'+requestHourEarlyLifeCue(s),{type:'react',id:m.id,response:'reqhour-ranking-read'},0,2),
    o('akb-reqhour-final-save','只保存「首屆最後夜由桜の花びらたち列第一」','花1小時記下來源日期與榜首；不表示你在SHIBUYA-AX、參與投票或曾看過這一夜。'+requestHourEarlyLifeCue(s),{type:'react',id:m.id,response:'reqhour-ranking-save'},0,1),
  ]:m.id===REQHOUR_PRODUCT?[
    o('akb-reqhour-product-read','讀官方DVD／写真集公告，先看內容與價錢','花2小時讀2008年7月公告：三片DVD收錄全100曲，另有写真集與BOX；保留公告價、線上送料／着払い費及早鳥期限。公告只證明商品提案，不證明你買到、收貨或看過。'+requestHourEarlyLifeCue(s),{type:'react',id:m.id,response:'reqhour-product-read'},0,2),
    ...((s.date<=(m.closes??'2008-07-21'))?[
      o('akb-reqhour-dvd-model-order',`只把DVD放進本作預算模擬（${REQHOUR_GAME_PRICE_UNITS.dvd}單位）`,'本作專用換算：DVD公告價16,800円，加線上送料630円及着払い420円，共17,850円；按每1,000円向上換算為18遊戲生活單位。這不是匯率／物價模型，也不證明訂單獲接納、商品送達、持有或播放。'+requestHourEarlyLifeCue(s),{type:'react',id:m.id,response:'reqhour-dvd-order'},REQHOUR_GAME_PRICE_UNITS.dvd,1),
      o('akb-reqhour-photobook-model-order',`只把写真集放進本作預算模擬（${REQHOUR_GAME_PRICE_UNITS.photobook}單位）`,'本作專用換算：写真集公告價3,000円，加線上送料630円及着払い420円，共4,050円；按每1,000円向上換算為5遊戲生活單位。這不是匯率／物價模型，也不證明訂單獲接納、商品送達、持有或翻閱。'+requestHourEarlyLifeCue(s),{type:'react',id:m.id,response:'reqhour-photobook-order'},REQHOUR_GAME_PRICE_UNITS.photobook,1),
      o('akb-reqhour-box-model-order',`比較早鳥BOX：DVD加写真集（${REQHOUR_GAME_PRICE_UNITS.earlyBox}單位）`,'官方公告列BOX早鳥價16,800円，條件是7月21日前網上預約或在劇場預約購買；本作以早鳥價加線上運送費合計17,850円，換為18遊戲生活單位。這是假設的預算選擇，不證明你符合條件、完成預約、收貨或觀看。'+requestHourEarlyLifeCue(s),{type:'react',id:m.id,response:'reqhour-early-box-order'},REQHOUR_GAME_PRICE_UNITS.earlyBox,1),
    ]:[]),
    o('akb-reqhour-product-save',s.date>(m.closes??'2008-07-21')?'只保存已過期的早鳥商品公告':'只記下商品內容，暫不作預算選擇',s.date>(m.closes??'2008-07-21')?'早鳥期限已過；只保存公告歷史，不模擬補購或假設仍有庫存。':'花1小時記下DVD、写真集與BOX差異；可以日後再看，也可以不買。歷史標價不直接換成你的生活費。'+requestHourEarlyLifeCue(s),{type:'react',id:m.id,response:'reqhour-product-save'},0,1),
  ]:m.id===REQHOUR_RETRO?[
    o('akb-reqhour-retro-read','讀ORICON多年後的首屆回顧','花2小時讀2014年文章：它把Request Hour描述為粉絲投票歌曲排名Live，確認2008年初辦及「桜の花びらたち」第一。這是2014年才讀到的回顧，不能倒填2008年投票規則或你的舊記憶。'+requestHourEarlyLifeCue(s),{type:'react',id:m.id,response:'reqhour-retro-read'},0,2),
    o('akb-reqhour-retro-save','保存首屆與榜首線索，稍後再聽歌或補看資料','花1小時保存一條後來才讀到的歷史線索；有沒有看過DVD、參加2008年活動或喜歡這個榜首仍由你自己的經歷決定。'+requestHourEarlyLifeCue(s),{type:'react',id:m.id,response:'reqhour-retro-save'},0,1),
  ]:[];
  const kohakuChoices=m.id===KOHAKU_REPORT?[
    o('akb-kohaku-report-read','讀NHK Hall演出報道與再次登上紅白的期待','花2小時閱讀マイナビニュース翌日報道：89人、33曲是該媒體報稱，照片說明列出的12人不代表完整出演表。文中的紅白期待屬被報道的公開說法，並非正式入選消息或全體粉絲心聲。'+kohakuLifeCue(s),{type:'react',id:m.id,response:'kohaku-report-read'},0,2),
    o('akb-kohaku-report-save','只保存「NHK Hall之後，曾有人談起紅白」','花1小時留下報道日期和主題；不補成你的入場或收看記憶，也不預先猜測出場名單。'+kohakuLifeCue(s),{type:'react',id:m.id,response:'kohaku-report-save'},0,1),
  ]:m.id===KOHAKU_ABSENCE?[
    o('akb-kohaku-absence-read','讀第59回紅白53組完整名單','花2小時對照11月25日公布與翌日的完整名單報道：AKB48沒有列入53組。來源沒有交代原因；你可以失望、只記錄、當時未入坑、晚些才看到，或不作反應。'+kohakuLifeCue(s),{type:'react',id:m.id,response:'kohaku-absence-read'},0,2),
    o('akb-kohaku-absence-save','只記下今年名單沒有AKB48，不追問未公開原因','花1小時保存這條公開名單資訊；不把未出場說成私人拒絕，也不推定成員或粉絲的共同情緒。'+kohakuLifeCue(s),{type:'react',id:m.id,response:'kohaku-absence-save'},0,1),
  ]:m.id===KOHAKU_NEWYEAR?[
    o('akb-kohaku-newyear-read','讀高松恵理的元旦網誌回望前一晚','花2小時讀AKB48官方網站於2010年元旦刊出的9期研究生署名網誌。作者提及《RIVERサプライズ！紅白Remix》與研究生參與《涙サプライズ！》；文章不是完整出演名冊，也不證明你當晚看過直播。'+kohakuLifeCue(s),{type:'react',id:m.id,response:'kohaku-newyear-read'},0,2),
    o('akb-kohaku-newyear-save','只保存兩首歌與研究生網誌的回顧線索','花1小時留下官方文章日期和曲名；不推定每位研究生都上台、你能收看或有完整現場記憶。'+kohakuLifeCue(s),{type:'react',id:m.id,response:'kohaku-newyear-save'},0,1),
  ]:[];
  const heavyRotationChoices=m.id===HEAVY_RELEASE?[
    o('akb-heavy-release-read','讀官方發售目錄與今晚節目預告','花2小時閱讀官方商品資料及同日公告。現行目錄列《ヘビーローテーション》2010-08-18發售；AKB48官方預告20:00–21:29的NHK-BS2節目並稱會首次披露新歌。這是預告，不證實實際播出或你家能收台。'+heavyRotationLifeCue(s),{type:'react',id:m.id,response:'heavy-release-read'},0,2),
    o('akb-heavy-release-save','只保存8月18日發售日和20:00節目時段','花1小時保存日期，再對照上學、工時、輪班與家庭電視安排；保存不等於購買、收訊或收看。'+heavyRotationLifeCue(s),{type:'react',id:m.id,response:'heavy-release-save'},0,1),
  ]:m.id===HEAVY_CHART?[
    o('akb-heavy-chart-read','讀ORICON首週榜：52.7萬枚與週間第一','花2小時閱讀8月24日ORICON報道。數字是該報所列首週銷售、並報8月30日付週間單曲榜首；媒體另稱連續兩作初週50萬枚創女性團體紀錄。這不是出貨量、累計銷售、獨立買家或所有粉絲都知道。'+heavyRotationLifeCue(s),{type:'react',id:m.id,response:'heavy-chart-read'},0,2),
    o('akb-heavy-chart-save','只保存《ヘビーローテーション》首週數字與榜單日期','花1小時保存ORICON文章和統計口徑；若之前讀過發售預告，這兩段消息可成為你的追看次序，但不表示買碟或看過電視。'+heavyRotationLifeCue(s),{type:'react',id:m.id,response:'heavy-chart-save'},0,1),
  ]:[];
  const jankenChoices=m.id===JANKEN_NOTICE?[
    o('akb-janken-notice-read','讀官方公告：17:30生中繼與19:00延遲中繼','花2小時讀9月11日官方預告：9月21日活動安排29間影院、42個銀幕，生／延遲中繼分別為29／13個銀幕，票價2,400円含稅，預定9月13日售票。場館清單未能核實；這不代表你所在城市有場、仍有票或你能到場。'+jankenLifeCue(s),{type:'react',id:m.id,response:'janken-notice-read'},0,2),
    o('akb-janken-notice-save','只保存兩個預定時段與公告日期','花1小時記下9月21日17:30與19:00預定時段，以及9月13日預定售票日。只保存資料，不作購票、交通、請假或收看安排。'+jankenLifeCue(s),{type:'react',id:m.id,response:'janken-notice-save'},0,1),
  ]:m.id===JANKEN_RESULT?[
    o('akb-janken-result-read','讀賽果：內田眞由美由51人競逐中勝出','花2小時讀ORICON同期結果與次日逐場轉錄。ORICON報51人競逐16席，內田眞由美首次入選並任Center，石田晴香第二、小嶋陽菜第三；51名具名參賽者名單只來自次日的メモリスト轉錄，非官方完整成員名冊。'+jankenLifeCue(s),{type:'react',id:m.id,response:'janken-result-read'},0,2),
    o('akb-janken-result-save','保存賽果與「猜拳大會具名參賽者」線索','花1小時記下賽果日期、三位有ORICON具名名次的成員及次日逐場轉錄來源。若興趣達門檻，可另開這次事件的51名具名名單自行選擇關注；這不表示任何成員知道或回應你。'+jankenLifeCue(s),{type:'react',id:m.id,response:'janken-result-save'},0,1),
  ]:[];
  const chanceChoices=m.id===CHANCE_RELEASE?[
    o('akb-chance-release-read','讀官方目錄：第19張單曲今日發售','花2小時閱讀《チャンスの順番》發售資訊。官方目錄列出的日期是2010年12月8日；目錄原始刊載時間未標示，這不代表你在當日看到頁面、唱片行有貨、買到或聽過單曲。'+chanceLifeCue(s),{type:'react',id:m.id,response:'chance-release-read'},0,2),
    o('akb-chance-release-save','只保存《チャンスの順番》發售日期','花1小時記下2010年12月8日和曲名；不選購版本、不扣生活費，也不推定你聽過歌曲。'+chanceLifeCue(s),{type:'react',id:m.id,response:'chance-release-save'},0,1),
  ]:m.id===CHANCE_CHART?[
    o('akb-chance-chart-read','讀ORICON：首週59.7萬枚、週間榜首','花2小時讀12月14日ORICON報道：首週59.7萬枚、12月20日付週間單曲榜首；報道亦稱AKB48當年五作登上週榜首位，與Pink Lady於1978年的數量並列女性歌手紀錄。文章說16名猜拳選拔中8人首次入選，並以應援歌曲形容作品。這些是ORICON的銷售與報道口徑，不是出貨、累計、買家數或所有粉絲反應。'+chanceLifeCue(s),{type:'react',id:m.id,response:'chance-chart-read'},0,2),
    o('akb-chance-chart-save','只保存ORICON首週數字與榜單日期','花1小時記下首週59.7萬枚、12月20日付榜首及「16人中8人首次選拔」的文章說法；不代表你購買、聽過歌曲或認同媒體評語。'+chanceLifeCue(s),{type:'react',id:m.id,response:'chance-chart-save'},0,1),
  ]:[];
  const radioChoices=m.id===RADIO_SPECIAL?[
    o('akb-bayfm-schedule-read','讀完整份17小時預告與約略留言表','花2小時整理05:00至22:00的節目安排。日刊スポーツ稱每小時有成員留言，BARKS列出約略留言時段、14:00與20:00預定生出演，以及21:00台大島優子和SDN48野呂佳代對談；不把預定表當成實際播出表。'+radioLifeCue(s),{type:'react',id:m.id,response:'radio-special-read'},0,2),
    o('akb-bayfm-morning-save','只保存清晨約05:37時段','花1小時記下BARKS列出的秋元才加留言「約」05:37。可對照上學、早班、通勤或睡眠安排；保存時段不等於你能收訊、聽到或節目確實按時播出。'+radioLifeCue(s),{type:'react',id:m.id,response:'radio-morning-save'},0,1),
    o('akb-bayfm-evening-save','只保存21時台預定對談','花1小時記下預告中的大島優子與SDN48野呂佳代對談時段；這只是個人日程筆記，不代表你會收聽、所在地有訊號或該時段最後照表播出。'+radioLifeCue(s),{type:'react',id:m.id,response:'radio-evening-save'},0,1),
  ]:[];
  const akb600secChoices=m.id===AKB600SEC_NOTICE?[
    o('akb-600sec-notice-read','讀《AKB600sec.》播出預告','花1小時讀MANTANWEB 7月2日預告：日本テレビ安排週一至週四深夜1時29分播出、共16回。這是事前排程，不證明你當地收到頻道、節目逐回如期播出或你收看。'+akb600secLifeCue(s),{type:'react',id:m.id,response:'akb600sec-notice-read'},0,1),
    o('akb-600sec-notice-save','只保存系列名稱與深夜時段','花1小時把《AKB600sec.》和預告時間記在自己的媒體清單；7月12日另有一則報道列出幾位成員，不必現在決定追看。保存不等於預約、收看或購買延長版。'+akb600secLifeCue(s),{type:'react',id:m.id,response:'akb600sec-notice-save'},0,1),
  ]:m.id===AKB600SEC_JULY12?[
    o('akb-600sec-july12-read','讀首批成員與高橋みなみ專題預告','花2小時讀MANTANWEB 7月12日報道：文章稱板野友美、小嶋陽菜、柏木由紀、大島優子此前已登場，並預告高橋みなみ的當夜內容。報道描述的是剪輯後的節目；此頁稱1時09分，早前系列預告則寫1時29分，差異未釐清。'+akb600secLifeCue(s),{type:'react',id:m.id,response:'akb600sec-july12-read'},0,2),
    o('akb-600sec-july12-save','保存五位成員名字與來源日期','花1小時留下媒體線索，並保留「四位已登場」及「高橋みなみ當夜預告」的來源時態。這不證明你看過節目或接觸成員私人生活。'+akb600secLifeCue(s),{type:'react',id:m.id,response:'akb600sec-july12-save'},0,1),
  ]:[];
  const hongKongElectionChoices=m.id===HONG_KONG_ELECTION?[
    o('akb-hk-election-read','讀官方榜單前三名','花1小時讀AKB48官方公布的香港本地結果；只看前三名，不推定你當時投票或到店。'+hongKongElectionLifeCue(s),{type:'react',id:m.id,response:'hk-election-read'},0,1),
    o('akb-hk-election-save','保存開票日與公布日期','花1小時記下6月10日開票、6月11日結果公布的同期報道，以及官方頁刊出日期6月12日。保存不表示你當時已知。'+hongKongElectionLifeCue(s),{type:'react',id:m.id,response:'hk-election-save'},0,1),
    o('akb-hk-election-compare','比較香港榜與日本總選報道','花2小時對照兩份來源：香港結果不計入日本6月9日有效票；1,045總票是日刊スポーツ的報道數字，官方列出的排名票數合計差32票，原因未知。唱片附投票權的具體規則亦未確認。'+hongKongElectionLifeCue(s),{type:'react',id:m.id,response:'hk-election-compare'},0,2),
  ]:[];
  const team8OkinawaChoices=m.id===OKINAWA_ANNIVERSARY_NOTICE?[
    o('akb-team8-okinawa-notice-read','讀官方兩日公告與47人預定名單','花2小時讀活動日期和西日本／東日本祭典分組。名單屬預定安排；'+team8OkinawaLifeCue(s),{type:'react',id:m.id,response:'team8-okinawa-notice-read'},0,2),
    o('akb-team8-okinawa-notice-save','先記下兩個活動日，稍後再認人','花1小時只存日期與公告標題；不必即時選推，也不代表打算購票或出行。'+team8OkinawaLifeCue(s),{type:'react',id:m.id,response:'team8-okinawa-notice-save'},0,1),
  ]:m.id===OKINAWA_TICKET_NOTICE?[
    o('akb-team8-okinawa-ticket-read','讀追加座位申請條件與官方票價','花2小時整理4,800円票價、申請窗口及超額抽選規則；官方沒有公布中選率。本選項不扣金錢、不送出申請。'+team8OkinawaLifeCue(s),{type:'react',id:m.id,response:'team8-okinawa-ticket-read'},0,2),
    o('akb-team8-okinawa-ticket-save','只保存申請日期，對照課業／班表','花1小時把3月1至5日窗口留作新聞筆記；不代表你有資格、提交申請、獲批休假或負擔得起赴場。'+team8OkinawaLifeCue(s),{type:'react',id:m.id,response:'team8-okinawa-ticket-save'},0,1),
  ]:m.id===OKINAWA_SCHEDULE_UPDATE?[
    o('akb-team8-okinawa-route-read','讀官方時程及交通修訂','花2小時核對開場、祭典及演唱會時間，並讀停車場不可用的提醒；不會替你規劃車程或預訂接駁。'+team8OkinawaLifeCue(s),{type:'react',id:m.id,response:'team8-okinawa-route-read'},0,2),
    o('akb-team8-okinawa-route-save','只把變更後時間存起來','花1小時留下12:00開場、17:00演唱會等更新；不預留假期或建立出席記錄。'+team8OkinawaLifeCue(s),{type:'react',id:m.id,response:'team8-okinawa-route-save'},0,1),
  ]:m.id===OKINAWA_DAY1_REPORT?[
    o('akb-team8-okinawa-day1-read','細讀首日回顧：三名缺席與三則畢業宣布','花2小時閱讀官方4月2日回顧；公告宣布不等於正式離隊日期，也不把成員或粉絲反應推成共同感受。'+team8OkinawaLifeCue(s),{type:'react',id:m.id,response:'team8-okinawa-day1-read'},0,2),
    o('akb-team8-okinawa-day1-save','只保存「首日活動與畢業宣布」標題','花1小時留下一個新聞線索；可以稍後再看，也可以不再追這件事。'+team8OkinawaLifeCue(s),{type:'react',id:m.id,response:'team8-okinawa-day1-save'},0,1),
  ]:m.id===OKINAWA_DAY2_REPORT?[
    o('akb-team8-okinawa-day2-read','讀第二日回顧：最後致意與「夢へのルート」首演','花2小時閱讀官方4月3日回顧；「延べ4,800人」按官方報道口徑保留，不作去重觀眾數。'+team8OkinawaLifeCue(s),{type:'react',id:m.id,response:'team8-okinawa-day2-read'},0,2),
    o('akb-team8-okinawa-day2-save','先記下新曲首演與報道日期','花1小時保存「夢へのルート」與報道日期；這是消息記憶，不是你看過現場的證明。'+team8OkinawaLifeCue(s),{type:'react',id:m.id,response:'team8-okinawa-day2-save'},0,1),
  ]:[];
  const draft3Choices=m.id===DRAFT3_METHOD?[
    o('akb-draft3-method-read','讀官方規則：各隊代表粉絲投票指名','花2小時整理SHOWROOM指定房間、每輪投票和各隊名額安排；官方指南原始發布日期未知。此選項不建立帳戶、不判定投票資格，也不代表你曾投票。'+draft3LifeCue(s),{type:'react',id:m.id,response:'draft3-method-read'},0,2),
    o('akb-draft3-method-save','先存下規則與名冊日期，稍後再看結果','花1小時記下指南標示的候補資料日期為2018年1月19日；可以稍後再讀，也可以就此略過。保存不代表加入投票房或熟悉所有候補。'+draft3LifeCue(s),{type:'react',id:m.id,response:'draft3-method-save'},0,1),
  ]:m.id===DRAFT3_RESULT?[
    o('akb-draft3-result-read','讀當日總結：68名候補、55人獲指名','花2小時閱讀ORICON當晚報道及三隊競逐抽選等公開場面。官方指南列至72號的差異仍未解釋；不推定四人缺席／退出，也不把指名寫成接受或入團。'+draft3LifeCue(s),{type:'react',id:m.id,response:'draft3-result-read'},0,2),
    o('akb-draft3-yahagi-follow','追看矢作萌夏由三隊競逐到Team K抽選結果','花2小時記下報道中的AKB Team K、B、4競逐與抽選結果；這是對公開職涯節點的興趣，不代表玩家投票、候補接受指名或成員知道你的支持。'+draft3LifeCue(s),{type:'react',id:m.id,response:'draft3-yahagi-follow'},0,2),
    o('akb-draft3-kobayashi-follow','留意Team K其後指名小林蘭的公開場面','花2小時看報道如何記錄其後的隊伍指名；不替隊內成員補寫原文沒有的私人對白，也不推定候補已接受。'+draft3LifeCue(s),{type:'react',id:m.id,response:'draft3-kobayashi-follow'},0,2),
    o('akb-draft3-result-save','只存下名冊數字和待查差異，暫不選個人焦點','花1小時留下「官方指南列至72號／ORICON報68名」這項未解差異；不必即時選推，可稍後再從本次報道具名的名單自選或延期。'+draft3LifeCue(s),{type:'react',id:m.id,response:'draft3-result-save'},0,1),
  ]:[];
  const naebaTourChoices=m.id===NAEBA_TOUR_NOTICE?[
    o('akb-naeba-notice-read','讀官方公告與19名預定名單','花2小時整理一泊二日行程、名單可能變更及三人預定較晚加入的註記；這不是最終出席名單。'+naebaLifeCue(s),{type:'react',id:m.id,response:'naeba-notice-read'},0,2),
    o('akb-naeba-notice-save','先存起公告與旅行日期線索','花1小時留下官方文章和10月20日晚這個行程提示；不預留假期、不查出行價格，也不提交任何申請。'+naebaLifeCue(s),{type:'react',id:m.id,response:'naeba-notice-save'},0,1),
    o('akb-naeba-budget-check','先對照兩日行程、學校／工作和家庭安排','花2小時作自己的可行性筆記。官方售旅詳情連結曾列明更新時間，但本研究未能取回完整條款；這項選擇不扣錢、不請假、不報名或推定可負擔。'+naebaLifeCue(s),{type:'react',id:m.id,response:'naeba-budget-check'},0,2),
  ]:m.id===NAEBA_TOUR_RETROSPECTIVE?[
    o('akb-naeba-retro-read','讀多年後的旅行回顧，分清轉述層級','花2小時閱讀2015年文章及其轉述的2010年雜誌說法；39,800円、200人與30分鐘額滿不是官方售票紀錄或實到人數。'+naebaLifeCue(s),{type:'react',id:m.id,response:'naeba-retro-read'},0,2),
    o('akb-naeba-retro-compare','把被轉述的費用放回自己的生活脈絡','花2小時比較當時收入、家庭必需開支、休假與兩日行程。金額只按多年後文章轉引保留，不作購買門檻或扣款，也不代表你曾有報名資格。'+naebaLifeCue(s),{type:'react',id:m.id,response:'naeba-retro-compare'},0,2),
    o('akb-naeba-retro-save','只保存這段回憶的來源註記','花1小時記下「2007旅行／2010雜誌轉述／2015回顧」三層時間線；保留未知，不需選成員或消費。'+naebaLifeCue(s),{type:'react',id:m.id,response:'naeba-retro-save'},0,1),
  ]:[];
  const asiaFestivalChoices=m.id===ASIA_FESTIVAL_ANNOUNCEMENT?[
    o('akb-asiafest-notice-read','讀八團公告與日本時間開演安排','花1小時整理官方公告列出的團體和16:30日本時間；不推定所在地平台支援、付款資格或即時收看。'+asiaFestivalLifeCue(s),{type:'react',id:m.id,response:'asiafest-notice-read'},0,1),
    o('akb-asiafest-notice-save','把日期和時區換算線索存入自己的時間線','花1小時記下6月27日及日本時間；不替你設鬧鐘、請假、購票或開通平台。'+asiaFestivalLifeCue(s),{type:'react',id:m.id,response:'asiafest-notice-save'},0,1),
    o('akb-asiafest-notice-plan','比較開演時段和學校／工作／家庭日程','花2小時只作私人時間比較。官方分區票務和平台標示不代表你所在地一定能使用；沒有模擬付款或觀看。'+asiaFestivalLifeCue(s),{type:'react',id:m.id,response:'asiafest-notice-plan'},0,2),
  ]:m.id===ASIA_FESTIVAL_TP_UPDATE?[
    o('akb-asiafest-tp-cancel-read','讀Team TP台灣現場取消與退款適用範圍','花1小時分清6月26日線下前夜場與6月27日ONLINE主篇。只記公開公告；除非玩家另有明確購票紀錄，不能生成退款或入帳。'+asiaFestivalLifeCue(s),{type:'react',id:m.id,response:'asiafest-tp-cancel-read'},0,1),
    o('akb-asiafest-tp-cancel-save','只保存「台灣線下取消、線上主篇不受影響」','花1小時留下地域與場次界線；不推定你在台灣、買過票、申請退款或曾觀看線上活動。'+asiaFestivalLifeCue(s),{type:'react',id:m.id,response:'asiafest-tp-cancel-save'},0,1),
  ]:m.id===ASIA_FESTIVAL_AFTERPARTY?[
    o('akb-asiafest-afterparty-read','讀後夜祭四房抽選與無回看安排','花1小時整理四個房間、每房最多10人、抽選及不設archive的官方公告；不模擬申請、中選或和成員交談。'+asiaFestivalLifeCue(s),{type:'react',id:m.id,response:'asiafest-afterparty-read'},0,1),
    o('akb-asiafest-afterparty-compare','把深夜時段放回自己的休息和照顧安排','花2小時比較時差、班表、課業和家庭責任。這不是購票或放棄中選名額的紀錄；略過也不減少粉絲興趣。'+asiaFestivalLifeCue(s),{type:'react',id:m.id,response:'asiafest-afterparty-compare'},0,2),
  ]:m.id===ASIA_FESTIVAL_LINEUP?[
    o('akb-asiafest-lineup-read','讀官方最終預定名單變更','花1小時記錄加藤玲奈替代向井地美音及16人預定名單；不重述私人健康細節，也不推定每人最終登台。'+asiaFestivalLifeCue(s),{type:'react',id:m.id,response:'asiafest-lineup-read'},0,1),
    o('akb-asiafest-lineup-save','只保存名單更新，不猜測原因','花1小時留下官方公開的行程變動；可以只記消息，也可以不再追看。'+asiaFestivalLifeCue(s),{type:'react',id:m.id,response:'asiafest-lineup-save'},0,1),
  ]:m.id===ASIA_FESTIVAL_REPORT?[
    o('akb-asiafest-report-read','讀兩地媒體的完場回顧與四位具名公開發言','花2小時閱讀日刊スポーツ和X-Bomber；四位具名成員只是報道焦點，不是完整登台表。沒有把文字閱讀寫成直播或現場觀看。'+asiaFestivalLifeCue(s),{type:'react',id:m.id,response:'asiafest-report-read'},0,2),
    o('akb-asiafest-report-compare','比較140人與約150人的媒體口徑','花2小時把兩個來源並列，保留計數口徑未統一；不把其中一個說法升格為最終官方總數。'+asiaFestivalLifeCue(s),{type:'react',id:m.id,response:'asiafest-report-compare'},0,2),
    o('akb-asiafest-report-save','只留下一段跨團舞台的新聞記憶','花1小時存下八團同台及來源差異；可稍後再從四位報道具名成員中選閱讀焦點，亦可完全不選。'+asiaFestivalLifeCue(s),{type:'react',id:m.id,response:'asiafest-report-save'},0,1),
  ]:[];
  const beginnerVideoChoices=m.id===BEGINNER_PV_RUMOR?[
    o('akb-beginner-pv-rumor-read','讀報道並分開傳聞與廠牌答覆','花1小時讀J-CAST對網上說法及King Records回應的轉述；不把單篇報道當作全體粉絲看法或完整製作原因。'+beginnerVideoLifeCue(s),{type:'react',id:m.id,response:'beginner-pv-rumor-read'},0,1),
    o('akb-beginner-pv-rumor-save','只保存兩種說法各自的來源日期','花1小時記下10月15日報道及當時仍未定的公開方式；日後可以再看，也可以不跟進。'+beginnerVideoLifeCue(s),{type:'react',id:m.id,response:'beginner-pv-rumor-save'},0,1),
  ]:m.id===BEGINNER_PV_RELEASE?[
    o('akb-beginner-pv-version-read','先讀內容提示和中性版本摘要','花1小時只讀RBB報道及商品目錄，不載入任何PV。內容提示：同期報道提到較強烈影像與廠牌警示；可以只讀摘要或停止，不必觀看。'+beginnerVideoLifeCue(s),{type:'react',id:m.id,response:'beginner-pv-version-read'},0,1),
    o('akb-beginner-pv-version-compare','比較DVD VER.與原版配信報道','花2小時核對商品目錄的DVD VER.名稱、媒體報道的GyaO!節錄與預定配信。未知地區、裝置、帳戶與價格；不模擬登入、播放或購買。'+beginnerVideoLifeCue(s),{type:'react',id:m.id,response:'beginner-pv-version-compare'},0,2),
    o('akb-beginner-pv-version-save','只留下警示和版本分流的來源註記','花1小時保存來源，不播放影像、不還原畫面，也不必表態支持哪個版本。'+beginnerVideoLifeCue(s),{type:'react',id:m.id,response:'beginner-pv-version-save'},0,1),
  ]:m.id===BEGINNER_PV_CHART?[
    o('akb-beginner-pv-chart-read','讀一篇配信榜回顧','花1小時讀Searchina／Livedoor的同期報道；第一位與約三倍都是該篇文章所述，未取得平台原始榜單或絕對下載量。'+beginnerVideoLifeCue(s),{type:'react',id:m.id,response:'beginner-pv-chart-read'},0,1),
    o('akb-beginner-pv-chart-compare','分清平台排名、下載比較與觀眾人數','花2小時對照報道和前一則版本新聞；不把日榜第一或相對下載比較換算成獨立觀眾、粉絲數或普遍反應。'+beginnerVideoLifeCue(s),{type:'react',id:m.id,response:'beginner-pv-chart-compare'},0,2),
    o('akb-beginner-pv-chart-save','把這段話題留成文字記憶','花1小時保存來源限制與自己的追讀次序；不記錄觀看、下載或消費。'+beginnerVideoLifeCue(s),{type:'react',id:m.id,response:'beginner-pv-chart-save'},0,1),
  ]:[];
  const uzaFukuokaChoices=m.id===UZA_FUKUOKA_NOTICE?[
    o('akb-uza-fukuoka-read','先讀公告，核對地點、時間和券種','花1小時整理福岡場地點、12:30開始時間、①／②券及當日沒有附券CD銷售的公告；不購買、不換券，也不記作你有入場資格。'+uzaFukuokaLifeCue(s),{type:'react',id:m.id,response:'uza-fukuoka-read'},0,1),
    o('akb-uza-fukuoka-calendar','只把日期放進自己的行程比較','花2小時對照學校、工作班表、交通與家庭安排；這是虛構玩家的行程草稿，不代表請假獲批、預訂交通或實際出席。'+uzaFukuokaLifeCue(s),{type:'react',id:m.id,response:'uza-fukuoka-calendar'},0,2),
  ]:m.id===UZA_FUKUOKA_UPDATE?[
    o('akb-uza-fukuoka-lanes-read','讀取2月8日lane及放送部更新','花1小時看更新後的26人lane表，並把明確稱為追加／放送部的六人，與另外四個只出現在lane表的姓名分開記錄。沒有核實完場名單。'+uzaFukuokaLifeCue(s),{type:'react',id:m.id,response:'uza-fukuoka-lanes-read'},0,1),
    o('akb-uza-fukuoka-lanes-compare','比較兩日公告，保留名單變更的未知','花2小時對照2月7日16名預定表和2月8日lane表；不替四個其餘姓名猜測加入時間，也不把預定改寫成實際出演。'+uzaFukuokaLifeCue(s),{type:'react',id:m.id,response:'uza-fukuoka-lanes-compare'},0,2),
    o('akb-uza-fukuoka-lanes-save','保存這份當時的行程限制','花1小時保存券種、時段、mini FM接收限制與禁止前夜排隊提示；不模擬購買、排隊、旅行或入場。'+uzaFukuokaLifeCue(s),{type:'react',id:m.id,response:'uza-fukuoka-lanes-save'},0,1),
  ]:[];
  const nagaokaChoices=m.id===NAGAOKA_NOTICE?[
    o('akb-nagaoka-notice-read','查看長岡祭典的兩日公告','花1小時讀公告中的場地、免費入場、兩個預定時間及16人名單；出演時間和成員可能更改，不代表你買到交通票或會到場。'+nagaokaLifeCue(s),{type:'react',id:m.id,response:'nagaoka-notice-read'},0,1),
    o('akb-nagaoka-date-plan','比較週末、交通與家庭／工作日程','花2小時把兩日預定時段與學業、輪班、照顧責任和休息排在一起；免費入場不代表交通免費，也不替你請假或預訂住宿。'+nagaokaLifeCue(s),{type:'react',id:m.id,response:'nagaoka-date-plan'},0,2),
  ]:m.id===NAGAOKA_REPORT?[
    o('akb-nagaoka-report-read','讀官方兩日回顧和具名心得','花1小時閱讀約一小時舞台、八首歌及六位成員的公開回顧；官方原文「計4000人」是兩日合計，不是不同觀眾數或你的出席紀錄。'+nagaokaLifeCue(s),{type:'react',id:m.id,response:'nagaoka-report-read'},0,1),
    o('akb-nagaoka-report-compare','對照預定名單與事後報道','花2小時比較官方事前16人名單與事後只確認16人合計參加的報道；最終完整姓名和每日分配未知，不替人補名。'+nagaokaLifeCue(s),{type:'react',id:m.id,response:'nagaoka-report-compare'},0,2),
    o('akb-nagaoka-report-save','保存一位成員的公開回顧作歷史筆記','花1小時從六位具名評論中選一位，記下舞台與接下來Team 8劇場公演的時間關係；只摘述公開工作，不模擬成員對玩家說話。'+nagaokaLifeCue(s),{type:'react',id:m.id,response:'nagaoka-report-save'},0,1),
  ]:[];
  const bingoShibuyaChoices=m.id===BINGO_SHIBUYA_NOTICE?[
    o('akb-bingo-notice-read','讀Tower Records渋谷店限定的《BINGO!》抽選公告','花1小時整理指定店、7月17至18日購買窗口、每張CD一張抽選券，以及預約不合資格等條件。官方沒有列CD價格、總名額或中選率；閱讀不代表購買、抽中或到場。'+bingoShibuyaLifeCue(s),{type:'react',id:m.id,response:'bingo-notice-read'},0,1),
    o('akb-bingo-budget-check','把購買窗口、預算和自己的日程放在一起衡量','花2小時比較7月17至18日能否前往指定店、當時預算、上課／輪班及交通；不推定你買過CD、獲批假期或擁有抽選券。'+bingoShibuyaLifeCue(s),{type:'react',id:m.id,response:'bingo-budget-check'},0,2),
    o('akb-bingo-notice-save','保存抽選規則，暫不決定是否參與','花1小時留下一份規則摘要；沒有消費、抽選結果或握手紀錄。'+bingoShibuyaLifeCue(s),{type:'react',id:m.id,response:'bingo-notice-save'},0,1),
  ]:m.id===BINGO_SHIBUYA_RESULT_WINDOW?[
    o('akb-bingo-window-read','讀原公告：中選編號預定今日中午公布','花1小時重讀公告所列的預定公布時間和查詢地點；本作沒有輸入或重現實際中選編號，也不知道玩家是否持有抽選券。'+bingoShibuyaLifeCue(s),{type:'react',id:m.id,response:'bingo-window-read'},0,1),
    o('akb-bingo-window-save','只保存「公布時間是公告安排」這項筆記','花1小時保存來源與限制，不生成抽選結果、得獎通知或入場資格。'+bingoShibuyaLifeCue(s),{type:'react',id:m.id,response:'bingo-window-save'},0,1),
  ]:m.id===BINGO_SHIBUYA_EVENT_DAY?[
    o('akb-bingo-eventday-read','重讀換票時間與入場號另抽規則','花1小時整理17:30起換票、入場號另行抽選、每人握手一次和勿提早排隊等公告條款；不表示你中選、換票、到場或握手。'+bingoShibuyaLifeCue(s),{type:'react',id:m.id,response:'bingo-eventday-read'},0,1),
    o('akb-bingo-eventday-compare','比較19時活動與自己的學校、輪班和交通','花2小時回看公告安排和自己的生活條件；公告沒有證明當日活動最終舉行，也沒有玩家中選／換票資料，故不生成赴場行程。'+bingoShibuyaLifeCue(s),{type:'react',id:m.id,response:'bingo-eventday-compare'},0,2),
    o('akb-bingo-eventday-save','保存早期商店抽選活動的規則記憶','花1小時留下規則摘要；不把購買、抽中、入場或成員互動當成粉絲成就。'+bingoShibuyaLifeCue(s),{type:'react',id:m.id,response:'bingo-eventday-save'},0,1),
  ]:[];
  const teamBWaitingChoices=m.id===TEAM_B_WAITING_ANNOUNCEMENT?[
    o('akb-team-b-waiting-system-read','先讀新隊制度與「ウェイティング公演」','花1小時整理公告：新體制排定11月1日開始；原創公演推出前，各隊以既有歌曲討論編成特別setlist。每場預計16人並輪替，這是制度計畫，不表示你已看過演出。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-system-read'},0,1),
    o('akb-team-b-waiting-system-compare','把新消息排進自己當年的生活時間表','花2小時比較11月初的學校、輪班、家庭責任及所在地。這只是日程推演，不生成交通、門票、請假批准或出席。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-system-compare'},0,2),
    o('akb-team-b-waiting-system-save','保存「每場16人、名單會輪替」','花1小時保存公告裡的規則；稍後可再看初日名單，也可以不追這段安排。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-system-save'},0,1),
  ]:m.id===TEAM_B_WAITING_LINEUP?[
    o('akb-team-b-waiting-lineup-read','讀Team B初日的16人預定名單','花1小時看官方10月21日公告：11月3日18:30排定Team B初日。公告亦說研究生會繼續研究生公演，不會代役正規隊伍公演。下方可以按你的熟悉程度打開這份16人名單、選一位想了解的人，或者延期／略過。這是starting lineup，不是完整隊伍名冊或完演證明。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-lineup-read'},0,1),
    o('akb-team-b-waiting-lineup-compare','比較開演時段與自己的班表、校曆及交通','花2小時想像當時是否有空接觸消息；不把比較當成已買票、能請假或能赴秋葉原。名單以官方日文姓名保留。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-lineup-compare'},0,2),
    o('akb-team-b-waiting-lineup-save','先保存16人名單與初日日期','花1小時留下一段個人追看線索；你可以晚些才選推し，也可以只對整隊制度感興趣。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-lineup-save'},0,1),
  ]:m.id===TEAM_B_WAITING_OPENING_DAY?[
    o('akb-team-b-waiting-opening-recheck','重看公告，確認今天原定18:30開演','花1小時回看10月21日的排程。現有來源只支持「原先排定」，本作不把它補成完演、最終出演名單或你的入場經歷。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-opening-recheck'},0,1),
    o('akb-team-b-waiting-opening-reflect','今天你可能在上課、輪班或照顧家人','花2小時把公告時段與自己的生活並列；即使錯過當天消息，往後仍可從隊伍名稱或其他公演資料重新認識。這不是出席／缺席紀錄。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-opening-reflect'},0,2),
    o('akb-team-b-waiting-opening-save','把今天記成「公告所列的初日日期」','花1小時保存日期與資料限制；保留實際舉行與出席情況未知。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-opening-save'},0,1),
  ]:m.id===TEAM_B_WAITING_NAMING?[
    o('akb-team-b-waiting-name-read','讀官方隊名：「梅田チームB」','花1小時讀11月19日官方命名公告：新體制的Team B稱「梅田チームB」，舊體制稱「柏木チームB」。你也可以從這天才開始認識。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-name-read'},0,1),
    o('akb-team-b-waiting-name-compare','把今天的隊名與早前名單記憶連起來','花2小時回看自己的讀報選擇；如果之前沒有接觸Team B，這張卡也可以是首次入坑線索。它不表示你到過劇場或知道當晚實況。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-name-compare'},0,2),
    o('akb-team-b-waiting-name-save','保存隊名沿革，繼續自己的其他興趣','花1小時留下「柏木チームB → 梅田チームB」的官方稱呼資料；之後可以再看、轉看其他成員或完全略過。'+teamBWaitingLifeCue(s),{type:'react',id:m.id,response:'team-b-waiting-name-save'},0,1),
  ]:[];
  const yakushijiChoices=m.id===YAKUSHIJI_NOTICE?[
    o('akb-yakushiji-notice-read','讀7月24日公告：日期、票價與會員先行資格','花2小時整理9月26日奈良薬師寺公演時段及6,800円票價（內含800円拝観料）。先行抽選只向7月15日前已完成入會付款的柱の会會員開放；公告發布時期限已過，不提供補入會取得資格的選項。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-notice-read'},0,2),
    o('akb-yakushiji-notice-calendar','把公演日期與自己的校曆、班表、收入和家庭日程並列','花1小時作遊戲內日程比較；不提交申請、不扣會費或票價，也不把工作／學校假期視為已獲批准。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-notice-calendar'},0,1),
    o('akb-yakushiji-notice-save','只記下「9月26日、奈良薬師寺」','保存日期標題即可；你可以等名單公布再決定是否追看，也可以到此為止。沒有加入會員、購票或遠征要求。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-notice-save'},0,1),
  ]:m.id===YAKUSHIJI_LINEUP?[
    o('akb-yakushiji-lineup-read','讀22名預定出演者名單，再選擇要不要打開名單','花1小時了解9月20日公布的22人預定名單。官方提醒可能臨時更改；這不是最終出演者證據。若你想多認識某位，可以另開事件名單自選或稍後再選；名字保留日文。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-lineup-read'},0,1),
    o('akb-yakushiji-lineup-calendar','比較活動日期與自己的學業／輪班／工作空檔','花2小時把奈良演出排期和你當年的日常放在一起衡量；不生成請假批准、交通預訂、門票、入場或成員實際出演。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-lineup-calendar'},0,2),
    o('akb-yakushiji-lineup-save','先保存名單公告，不急著定推し','花1小時留下「22名預定」與「可能變更」兩條筆記。現在不選人仍可稍後從DVD目錄或其他AKB消息重新接觸。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-lineup-save'},0,1),
  ]:m.id===YAKUSHIJI_LOGISTICS?[
    o('akb-yakushiji-logistics-read','讀公演前一天的商品與17:00場地交接安排','花1小時整理9月25日公告：周邊預售時段、14:00起排隊、17:00前清場，以及入場後購物須有公演票；官方也保留截隊與售罄可能。這些是預定規則，不代表你排隊或買到商品。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-logistics-read'},0,1),
    o('akb-yakushiji-logistics-calendar','比較14:00排隊、17:00清場與你自己的可用時段','花2小時比較時段、工作／課堂及家庭安排；不代替你排隊、不扣周邊價格，也不假定你能在兩個時段之間趕到會場。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-logistics-calendar'},0,2),
    o('akb-yakushiji-logistics-save','只保存周邊與場地規則，繼續自己的安排','不花金錢；留下一段可回看的公告摘要，之後仍可略過活動日消息。商品不是成為粉絲或支持成員的必要條件。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-logistics-save'},0,1),
  ]:m.id===YAKUSHIJI_EVENT_DAY?[
    o('akb-yakushiji-day-read','讀今天原定的公演日期與場地安排','花1小時回看官方預定日期；當時這組來源仍沒有活動完場證明。你可以只讀、把注意力留給工作／課堂或略過，不會被寫成中籤、赴奈良或缺席者。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-day-read'},0,1),
    o('akb-yakushiji-day-reflect','按自己的生活條件想想今天會否有空追消息','花2小時整理學業、工時、輪班、休假、居住地與家庭責任；這是玩家的日程感受，不代表請假成功或曾到場。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-day-reflect'},0,2),
    o('akb-yakushiji-day-save','保存「官方原定今日舉行」，不補寫實際經歷','留下日期與「當日是否完成仍待後來來源確認」的註記；直接略過亦不扣興趣或生活資源。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-day-save'},0,1),
  ]:m.id===YAKUSHIJI_DVD?[
    o('akb-yakushiji-dvd-read','讀官方DVD目錄：確認9月26日公演確實舉行','花2小時讀官方目錄對VOL.06的記載：120分鐘、2010年9月26日薬師寺公演、曲序與making。頁面沒有最終出演姓名；讀目錄不代表買過、租借或看過DVD。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-dvd-read'},0,2),
    o('akb-yakushiji-dvd-compare','把早前的排期記憶與官方事後目錄並列','花2小時分清2010年公告中的預定安排與2011年官方目錄對實際演出的回顧。若你之前沒看過公告，也可以從今天開始認識這場演出；未知名單仍不補猜。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-dvd-compare'},0,2),
    o('akb-yakushiji-dvd-save','保存官方回顧，無須購買或播放DVD','花1小時只記下日期、場地與來源；不扣任何商品成本，也不以消費換取成員關注或成就。之後可以略過。'+yakushijiLifeCue(s),{type:'react',id:m.id,response:'yakushiji-dvd-save'},0,1),
  ]:[];
  const akiMatsuriChoices=m.id===AKI_MATSURI_DAY?[
    o('akb-aki-matsuri-day-read','讀雨中現場報道：歌、天氣與新團首次亮相','花2小時讀MANTANWEB當晚報道：兩場合計約26,000人的數字是媒體估算；雨勢接近豪雨、《Beginner》在正式發售前首度披露，NMB48一期研究生亦首次公開亮相。報道不是你的入場或收視證明。'+akiMatsuriLifeCue(s),{type:'react',id:m.id,response:'aki-matsuri-day-read'},0,2),
    o('akb-aki-matsuri-beginner-note','先記住《Beginner》：六種Center編舞的嘗試','花1小時留意前田敦子擔任當日Center，以及歌曲按Center不同安排六種舞步；可等10月27日官方發售資料再看，也可只留下這個舞台線索。沒有購買或聽歌要求。'+akiMatsuriLifeCue(s),{type:'react',id:m.id,response:'aki-matsuri-beginner-note'},0,1),
    o('akb-aki-matsuri-nmb-follow','對大阪・難波的新姊妹團多看一眼','花1小時記下同期報道所稱的NMB48公開亮相及26名一期研究生；這個報道口徑不是永久名冊，也不把NMB期別併入AKB48。你可以往後留意、先不選成員或完全略過。'+akiMatsuriLifeCue(s),{type:'react',id:m.id,response:'aki-matsuri-nmb-follow'},0,1),
  ]:m.id===AKI_MATSURI_RECAP?[
    o('akb-aki-matsuri-recap-read','讀10月11日回顧：白天卡拉OK、晚上演唱會','花2小時讀WEBザテレビジョン後續報道：白天有卡拉OK與才藝環節，晚上是演唱會；「每場約13,000人」仍是新聞報道數字，不當驗票結果。報道亦記錄高橋みなみ對雨勢與到場觀眾的公開致謝。'+akiMatsuriLifeCue(s),{type:'react',id:m.id,response:'aki-matsuri-recap-read'},0,2),
    o('akb-aki-matsuri-compare','把《Beginner》首次披露與正式發售日分開保存','花1小時整理10月9日舞台初披露與10月27日單曲發售的時間差；你可以從任何一天才認識歌曲，不需要先到東京現場。'+akiMatsuriLifeCue(s),{type:'react',id:m.id,response:'aki-matsuri-compare'},0,1),
    o('akb-aki-matsuri-save','存下秋祭新聞，今天留給自己的生活','花1小時只保存回顧日期或NMB48線索，也可以把時間留給課業、工作、照顧和休息。略過不會扣粉絲度或成就。'+akiMatsuriLifeCue(s),{type:'react',id:m.id,response:'aki-matsuri-save'},0,1),
  ]:[];
  const maedaDomeChoices=m.id===MAEDA_ANNOUNCEMENT?[
    o('akb-maeda-march-read','讀3月25日的畢業公告','花1小時讀同日報道：前田敦子在さいたまスーパーアリーナ最終日宣布畢業，離隊日期當時未定。選讀報道不代表你在現場。'+maedaDomeLifeCue(s),{type:'react',id:m.id,response:'maeda-march-read'},0,1),
    o('akb-maeda-march-save','只保存公告日，先不推測後續','花1小時把3月25日記成「公開宣布日」，把正式離隊日留作未知。你可以只保存日期，也可以不追這條消息。'+maedaDomeLifeCue(s),{type:'react',id:m.id,response:'maeda-march-save'},0,1),
  ]:m.id===MAEDA_ELECTION_DECLINE?[
    o('akb-maeda-election-read','讀4月4日的總選舉消息','花1小時了解她公開表示不參加第4回選拔總選舉；把今天的表態與3月25日畢業公告分開記錄，不替她補寫私人原因。'+maedaDomeLifeCue(s),{type:'react',id:m.id,response:'maeda-election-read'},0,1),
    o('akb-maeda-election-reflect','保存「兩個日期、兩種決定」','花1小時整理3月公告與4月表態的先後；若你沒有先讀過3月那篇，今天也可以成為首次認識這段事件的入口。'+maedaDomeLifeCue(s),{type:'react',id:m.id,response:'maeda-election-reflect'},0,1),
  ]:m.id===MAEDA_DOME_RECAP?[
    o('akb-dome-1830m-read','讀東京巨蛋首日的劇場回聲','花2小時讀官方回顧與同期報道：8月24日首曲是「PARTYが始まるよ」，翌日官方以劇場與巨蛋作對照。約48,000是報道數字，不是你的人生獎勵或到場紀錄。'+maedaDomeLifeCue(s),{type:'react',id:m.id,response:'dome-1830m-read'},0,2),
    o('akb-dome-first-contact-save','把這篇回顧記作自己的初次接觸','花1小時保存你今天讀到的東京巨蛋故事；即使錯過3月與4月消息，也不用補造早期粉絲記憶。'+maedaDomeLifeCue(s),{type:'react',id:m.id,response:'dome-first-contact-save'},0,1),
  ]:[];
  const frenchKissChoices=m.id===FRENCH_KISS_ANNOUNCEMENT?[
    o('akb-french-kiss-unit-read','先認識三人新單位，再決定要不要追','花1小時讀柏木由紀、高城亜樹、倉持明日香組成フレンチ・キス的公開消息；報道提到Team B劇場公布及《ずっと前から》的新作安排。這不是你曾在場或已認識任何成員的證明。'+frenchKissLifeCue(s),{type:'react',id:m.id,response:'french-kiss-unit-read'},0,1),
    o('akb-french-kiss-anime-route-check','把動畫片尾曲和晚上配信當兩種可能入口','花1小時整理《メジャー 第6シリーズ》7月3日起使用歌曲及當晚19時配信的報道；是否看過節目、所在地能否收看或是否下載都不作推定。'+frenchKissLifeCue(s),{type:'react',id:m.id,response:'french-kiss-anime-route-check'},0,1),
  ]:m.id===FRENCH_KISS_SCHEDULE?[
    o('akb-french-kiss-schedule-save','只保存三個劇場日期和每場名額','花1小時記下8月21、23、31日預告、每場200名及總計600名；該來源沒有在此說明申請規則或你能否取得席位。'+frenchKissLifeCue(s),{type:'react',id:m.id,response:'french-kiss-schedule-save'},0,1),
    o('akb-french-kiss-budget-compare','先比較CD版本價格與自己的預算，不購買','花1小時比較報道列出的三種價格及9月8日新宿活動安排。這個選項只寫預算與交通假設，不會替你扣錢、申請或排入參加者。'+frenchKissLifeCue(s),{type:'react',id:m.id,response:'french-kiss-budget-compare'},0,1),
  ]:m.id===FRENCH_KISS_RELEASE_REPORT?[
    o('akb-french-kiss-release-report-read','看發售日四場活動的報道','花2小時讀9月9日事後報道：短劇上映、舞台問候、迷你Live及握手會；四場各400名、共1,600是報道口徑，不推成普遍粉絲反應或你的入場經歷。'+frenchKissLifeCue(s),{type:'react',id:m.id,response:'french-kiss-release-report-read'},0,2),
    o('akb-french-kiss-new-fan-memory-save','把這天記作第一次聽說フレンチ・キス','花1小時保存你今天讀到的名字和作品；即使之前沒有接觸AKB48，也可以由這條作品線開始。也可以略過，不會失去後續入坑路線。'+frenchKissLifeCue(s),{type:'react',id:m.id,response:'french-kiss-new-fan-memory-save'},0,1),
  ]:[];
  const animeExpoNoticeChoices=m.id===ANIME_EXPO_NOTICE?[
    o('akb-anime-expo-notice-read','讀官方公告：16人是預定名單，還可能臨時變更','花1小時讀5月27日官方名單及7月1日Nokia Theatre的預定演出。名單是事前安排，不是最後確認；「仁籐」保留頁面寫法。'+animeExpoLifeCue(s),{type:'react',id:m.id,response:'anime-expo-notice-read'},0,1),
    o('akb-anime-expo-plan-check','比較展會通行證和演唱會資訊，再看自己時間','花2小時讀LA Times的單日45美元／四日85美元展會通行證資料，另記下午4時預定開演。這些數字不證明演唱會票價、入場保證或你已安排旅行。'+animeExpoLifeCue(s),{type:'react',id:m.id,response:'anime-expo-plan-check'},0,2),
  ]:[];
  const animeExpoReportChoices=m.id===ANIME_EXPO_REPORT?[
    o('akb-anime-expo-post-report-read','把電台人流估計和一位到場者遊記分開讀','花2小時對照7月2日近35,000人的全展會開幕日估計，以及7月7日作者自述的排隊與Meet & Greet經歷；兩者都不是AKB演唱會人數或官方抽選規則。'+animeExpoLifeCue(s),{type:'react',id:m.id,response:'anime-expo-post-report-read'},0,2),
    o('akb-anime-expo-report-save','記下「朋友介紹、新地方入坑」的個人故事','花1小時保存一位作者說自己在洛杉磯由朋友帶著認識AKB48的回憶。這只是一人的經歷；你也可以第一次由這篇報道接觸，或直接略過。'+animeExpoLifeCue(s),{type:'react',id:m.id,response:'anime-expo-report-save'},0,1),
  ]:[];
  const electionAppealChoices=m.id===ELECTION_APPEAL_MOMENT?[
    o('akb-election-appeal-roster-read','讀當日四人名單：把熟悉或陌生的名字記下','花1小時閱讀官方5月19日名單：松原夏海、米沢瑠美、渡辺麻友、若林倫香。米沢的隊伍字樣照頁面保留並標作未解；來源沒有影片逐字稿，這個選項不會替任何人創作台詞。'+electionAppealLifeCue(s),{type:'react',id:m.id,response:'election-appeal-roster-read'},0,1),
    o('akb-election-appeal-access-check','查看當年的配信條件：1MB、串流而非下載','花1小時整理公告列出的登記路徑、1MB串流和不提供下載的限制。頁面稱所列方式可免費觀看，但其中包含月額見放題會員；這不等於每種方式完全沒有成本，也不代表你的登記、網絡或播放成功。'+electionAppealLifeCue(s),{type:'react',id:m.id,response:'election-appeal-access-check'},0,1),
    o('akb-election-appeal-save-date','先存下5月19日公告，有空再回來','花0小時只在個人日記留下公告日期與未解標籤；今日可以先處理課業、輪班、工作、家庭或其他興趣。略過或稍後再讀都不會扣粉絲度。',{type:'react',id:m.id,response:'election-appeal-save-date'},0,0),
  ]:[];
  const kamikyokutachiChoices=m.id===KAMIKYOKUTACHI_ID?[
    o('akb-kamikyokutachi-chart-read','讀ORICON週榜：AKB48首張專輯週榜第一','花2小時整理ORICON於4月13日刊出的消息：榜期是4月19日付，初週29.5萬枚；這是作品枚數，不是買家、聽眾或新飯數。'+kamikyokutachiLifeCue(s),{type:'react',id:m.id,response:'kamikyokutachi-chart-read'},0,2),
    o('akb-kamikyokutachi-editions-compare','比較官方目錄：通常盤與劇場盤內容不同','花2小時看官方目錄目前列出的兩版內容：通常盤為16首CD曲目與三段振付映像DVD；劇場盤列14首與解說CD。這不證明你所在店舖有貨，也不要求購買任何版本。'+kamikyokutachiLifeCue(s),{type:'react',id:m.id,response:'kamikyokutachi-editions-compare'},0,2),
    o('akb-kamikyokutachi-save-date','只記下發售日和榜期，有空再回來','花1小時保存4月7日發售、4月13日報道與4月19日付週榜首位；今天可以先處理學業、工作、家庭或其他興趣，不扣粉絲度。'+kamikyokutachiLifeCue(s),{type:'react',id:m.id,response:'kamikyokutachi-save-date'},0,1),
  ]:[];
  const skeExclusiveChoices=m.id===SKE_EXCLUSIVE_MOMENT?[
    o('akb-ske-exclusive-report-read','細讀ORICON報道：意向公布與正式解除日期分開','花2小時整理松井珠理奈在10月21日深夜的公開宣布，以及ORICON寫明正式解除兼任日期仍未定；短句按報道歸因，不推定私人原因或飯圈共識。'+skeExclusiveLifeCue(s),{type:'react',id:m.id,response:'ske-exclusive-report-read'},0,2),
    o('akb-ske-exclusive-arc-compare','把2008與2015放進自己的七年時間線',priorOogoeRelease?'花1小時回望你曾留意的《大声ダイヤモンド》，再讀2015年的SKE48專任方向；這是個人追看次序，不是前者造成後者。':'花1小時由這篇2015報道第一次認識2008年的W Center背景；新飯不需要已有舊記憶，兩件事亦沒有互相造成。'+skeExclusiveLifeCue(s),{type:'react',id:m.id,response:'ske-exclusive-arc-compare'},0,1),
    o('akb-ske-exclusive-headline-save','只存下今天的標題，之後再決定要不要追',`花1小時保存這篇報道日期。你可以保留AKB48、SKE48或其他生活興趣，不必立刻選邊或承諾推し。${skeExclusiveLifeCue(s)}`,{type:'react',id:m.id,response:'ske-exclusive-headline-save'},0,1),
  ]:[];
  const oriconAnnualChoices=m.id===ORICON_2010_ANNUAL_CHART?[
    o('akb-oricon-annual-read','讀年度榜：作品榜前兩位都是AKB48歌曲','花1小時看2010年度單曲作品榜：「Beginner」在「作品別売上枚数ランキング」第一、「ヘビーローテーション」第二。ORICON所列榜期是2009年12月28日付至2010年12月20日付，不是完整曆年；約數銷量按同期MANTANWEB歸因，不等於買家或粉絲人數。'+oriconAnnualLifeCue(s),{type:'react',id:m.id,response:'oricon-annual-read'},0,1),
    o('akb-oricon-annual-compare','比較作品枚數、作品金額與歌手總額三種榜','花2小時分清「作品別売上枚数ランキング」、「作品別売上金額ランキング」與「アーティスト別トータルセールス」：ORICON列「Beginner」在頭兩類的單曲作品榜第一，歌手總銷售額榜第一則為嵐。這些統計不代表獨立消費者數，也不表示你買過或聽過。'+oriconAnnualLifeCue(s),{type:'react',id:m.id,response:'oricon-annual-compare'},0,2),
    o('akb-oricon-annual-save','只存日期與榜期，今天留給生活','花1小時保存公布日與榜期，或之後有空再讀；免費保存、略過都成立，不需購買CD或即時追完整表格。'+oriconAnnualLifeCue(s),{type:'react',id:m.id,response:'oricon-annual-save'},0,1),
  ]:[];
  const recordAwardChoices=m.id===BEGINNER_RECORD_AWARD_NOMINATION?[
    o('akb-record-award-nomination-note','先把「優秀作品賞候選」記下來','花1小時保存11月20日會前消息：《Beginner》列入十項優秀作品賞候選，12月30日新國立劇場與18:30直播只是當時預定安排；你可以之後再看或完全略過。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-nomination-note'},0,1),
    o('akb-record-award-nomination-track','分清入選、類別獎與最高大賞','花2小時整理候選名單與年末預定時程，不把「候選」寫成已得大賞，也不假設家中頻道、地區播出或你本人有空收看。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-nomination-track'},0,2),
    o('akb-record-award-nomination-defer','先顧課業、工作或家庭，等結果再讀','保存一個稍後回看的提醒即可；輪班、考試、照顧與休息都可以排在直播前面，不因錯過預定時段而扣興趣。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-nomination-defer'},0,1),
  ]:m.id===BEGINNER_RECORD_AWARD_RESULT?[
    o('akb-record-award-result-read','讀官方結果：類別獎項與最高大賞分開','花1小時確認《Beginner》獲優秀作品賞，而「日本レコード大賞」本賞由EXILE「I Wish For You」取得。這不是全敗，也不是玩家能改變的比賽結果。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-result-read'},0,1),
    o('akb-record-award-result-reflect','為作品受肯定高興，也容許自己覺得可惜','花1小時留一段個人感受；喜歡歌曲的人可以有不同反應，這不代表全體飯圈同聲失望或歡呼。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-result-reflect'},0,1),
    o('akb-record-award-result-save','只保存結果，不把獎項當團體成敗判決','花1小時記下兩個獎項名稱與得主；不購買商品、不投票，也不把新聞接觸寫成看過直播。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-result-save'},0,1),
  ]:m.id===FLYING_GET_RECORD_AWARD_RESULT?[
    o('akb-record-award-flying-get-compare','把2010等待結果的記憶接到2011','若你曾留意《Beginner》獎季，可用2小時比較兩年的個人追看次序；若你是新飯，這只是由《フライングゲット》首次認識年度大賞。沒有早期記憶也完全成立。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-flying-get-compare'},0,2),
    o('akb-record-award-flying-get-read','讀日本作曲家協會官方結果頁','花1小時確認第53回大賞授予AKB48「フライングゲット」。獎項是固定史實，玩家先前有沒有看直播、買CD或追投票都不影響結果。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-flying-get-read'},0,1),
    o('akb-record-award-flying-get-save','留下年末成就線索，今天不追長篇回顧','花1小時保存官方獲獎日期，或把時間留給工作、家人與休息；不會因略過而失去粉絲資格或紀念章。'+recordAwardLifeCue(s),{type:'react',id:m.id,response:'record-award-flying-get-save'},0,1),
  ]:[];
  const akbingo2008Choices=m.id===AKBINGO_OHORI_START?[
    o('akbingo08-start-read','讀NTV官方節目檔案，先認識節目題目','花1小時閱讀10月1日的節目表：AKepedia和大堀めしべ的solo企劃都在其上。節目表沒有完整企劃規則、結果、各台播出範圍或個人收視資料。'+akbingoLifeCue(s,m.id),{type:'react',id:m.id,response:'akbingo08-start-read'},0,1),
    o('akbingo08-watch-route','若家中設備與當地節目表都適用，試著跟一集','只在虛構玩家路線中記錄你按自己可確認的地方節目表與家庭安排作出收看選擇；本作不驗證訊號、實際收視或錄影，也不推定全關東可看。'+akbingoLifeCue(s,m.id),{type:'react',id:m.id,response:'akbingo08-watch-route'},0,1),
    o('akbingo08-start-save','把新節目標題與公開企劃留作文字記憶','花1小時保存節目檔案線索；不寫成你看過畫面或知道企劃結局。'+akbingoLifeCue(s,m.id),{type:'react',id:m.id,response:'akbingo08-start-save'},0,1),
  ]:m.id===AKBINGO_REGIONAL_NOTE?[
    o('akbingo08-region-read','讀一位作者的節目表搜尋記述及來源限制','花1小時讀搜尋索引顯示的單一作者觀察；原Blog頁與其連結的CTV節目表本輪未取回。這不是關西無播或中京已播的確認。'+akbingoLifeCue(s,m.id),{type:'react',id:m.id,response:'akbingo08-region-read'},0,1),
    o('akbingo08-region-compare','用自己當時找得到的本地節目表作比較','花2小時做玩家自己的查表比較；沒有資料時保留空白，不替所在縣市補一張假台網表，也不記作實際收看。'+akbingoLifeCue(s,m.id),{type:'react',id:m.id,response:'akbingo08-region-compare'},0,2),
    o('akbingo08-region-save','只保存這則未能重開的同期索引摘錄','花1小時記下作者觀察、搜尋索引來源及CTV表未取回；不把一人的查表結果推廣到整個地域。'+akbingoLifeCue(s,m.id),{type:'react',id:m.id,response:'akbingo08-region-save'},0,1),
  ]:m.id===AKBINGO_OHORI_OCT08?[
    o('akbingo08-oct08-read','讀10月8日官方節目檔案和延續企劃名稱','花1小時核對NTV列出的當日題目與大堀めしべ企劃；這是同一條已列出的節目工作線，不是第二個大堀個人主題，也不是玩家收視證明。'+akbingoLifeCue(s,m.id),{type:'react',id:m.id,response:'akbingo08-oct08-read'},0,1),
    o('akbingo08-oct08-save','保存日期與企劃仍在節目表中的線索','花1小時保存官方索引；不補出未刊載的企劃結果或完整出演名單。'+akbingoLifeCue(s,m.id),{type:'react',id:m.id,response:'akbingo08-oct08-save'},0,1),
  ]:m.id===AKBINGO_OHORI_OCT15?[
    o('akbingo08-oct15-read','讀10月15日節目表：跟進同一企劃或由此停下','花1小時閱讀最新一條已核對的官方索引；三個日期仍是一項連續企劃，不拆成三個人年topic。'+akbingoLifeCue(s,m.id),{type:'react',id:m.id,response:'akbingo08-oct15-read'},0,1),
    o('akbingo08-oct15-save','保存三個日期的公開記錄，保留結果未知','花1小時把10月1、8、15日的節目條目並列；來源沒有給出整段企劃結果。'+akbingoLifeCue(s,m.id),{type:'react',id:m.id,response:'akbingo08-oct15-save'},0,1),
  ]:m.id===AKBINGO_RETROSPECTIVE_2019?[
    o('akbingo19-retro-read','讀11年節目沿革回顧與地區範圍說明','花1小時閱讀J-CAST對前身節目、AKBINGO!名稱和後來播出範圍的回顧。報道引述網上惜別聲音，不代表所有粉絲共同反應。'+akbingoLifeCue(s,m.id),{type:'react',id:m.id,response:'akbingo19-retro-read'},0,1),
    o('akbingo19-retro-compare','比較自己2008年留下的讀報／查表記憶','花2小時把當年的個人記憶和2019年的媒體回顧並列；若以前沒遇到這個節目，也可由今天首次認識。不能由回憶推回你的家戶收視或全地區覆蓋。'+akbingoLifeCue(s,m.id),{type:'react',id:m.id,response:'akbingo19-retro-compare'},0,2),
    o('akbingo19-retro-save','保存節目沿革與個人感受，略過全體粉絲結論','花1小時留下一段自己的回顧；不替所有粉絲下結論，也不補造任何成員對你的私人回應。'+akbingoLifeCue(s,m.id),{type:'react',id:m.id,response:'akbingo19-retro-save'},0,1),
  ]:[];
  const darekaChoices=m.id===DAREKA_NOTICE?[
    o('akb-dareka-notice-read','讀當日劇場公告與捐款商品條件','花1小時讀28名預定出演者、八樓ロビー的換票者販售條件，以及翌日AKB48 SHOP一般販售時段；預定名單不是完演名單。'+darekaLifeCue(s),{type:'react',id:m.id,response:'dareka-notice-read'},0,1),
    o('akb-dareka-tee-budget','先評估是否預留1,000円，不作購買','花1小時衡量「誰かのためにTシャツ2013」標價與自己的家庭預算；這只是一項消費規劃，沒有實際購買或捐款紀錄。'+darekaLifeCue(s),{type:'react',id:m.id,response:'dareka-tee-budget-check'},0,1),
  ]:m.id===DAREKA_THEATER_REPORT?[
    o('akb-dareka-theater-report-read','比較四座劇場同日舉行的公演','花1小時閱讀秋葉原、栄、難波、博多各於18:30開演、曲序不同且免費入場的官方摘要；不代表有座位或曾入場。'+darekaLifeCue(s),{type:'react',id:m.id,response:'dareka-theater-report-read'},0,1),
    o('akb-dareka-stream-check','核對免費DMM配信期限與所在地條件','花1小時記下官方公告的免費期限至2013年4月10日22:59，再自行考慮設備、網絡和地域可用性；不表示實際觀看。'+darekaLifeCue(s),{type:'react',id:m.id,response:'dareka-stream-check'},0,1),
    o('akb-dareka-report-save','保存一份四地公演的文字回顧','花1小時記錄四座劇場同日舉行、各有不同曲序；不補造被災地經歷、現場記憶或成員對玩家的私人反應。'+darekaLifeCue(s),{type:'react',id:m.id,response:'dareka-report-save'},0,1),
  ]:[];
  const seibuDomeChoices=m.id===SEIBU_DOME_NOTICE?[
    o('akb-seibu-notice-read','讀三日公演與柱の会先行公告','花1小時閱讀官方排期、開場時間與公告票價；這只記錄新聞閱讀，不表示有柱の会會籍、符合申請資格、中選或到場。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-notice-read'},0,1),
    o('akb-seibu-notice-save','把7月22、23、24日放進自己的日曆','花1小時記下三個日期與每場15:00開場、17:00開演；不預留假期、交通或住宿，也不作售票申請。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-notice-save'},0,1),
    o('akb-seibu-notice-compare','比較三個日子與暑期生活安排','花2小時把三日與課業、輪班、工作、照顧或休息放在一起看。6,800円及27,200円是官方公告標價，未扣遊戲金錢；不替你估交通、批假、資格或抽中結果。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-notice-compare'},0,2),
  ]:m.id===SEIBU_DOME_OVERSEAS?[
    o('akb-seibu-overseas-read','讀官方海外特別申請條件','花1小時整理居海外、一個月內可證明入境、在日本收發電郵及日圓付款等條件；這不代表你當時申請、入境或獲得名額。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-overseas-read'},0,1),
    o('akb-seibu-overseas-check','核對地域、日期和行程是否相容','花2小時對照居住地、公告所需入境證明、7月4至9日申請窗口與活動日；不替你判定簽證、申請資格或可請到假。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-overseas-check'},0,2),
    o('akb-seibu-overseas-save','只保存海外路線的官方條件','花1小時保留英文頁與三日分開申請的資訊。官方沒有公布名額、售價、中選率或結果；保存不等於申請、付款或旅行。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-overseas-save'},0,1),
  ]:m.id===SEIBU_DOME_GUIDE?[
    o('akb-seibu-guide-read','讀防暑、救護與入口公告','花1小時閱讀當日指南：自行預備防暑、場內外救護點、臨時列車和16:00–16:30三壘側入口限制。這不是到場或身體狀況紀錄。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-guide-read'},0,1),
    o('akb-seibu-guide-save','保存入口時間與替代入口提醒','花1小時只記下限制時段及一壘側入口仍可使用的公告。未模擬你的票位、交通、入場或任何事故。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-guide-save'},0,1),
    o('akb-seibu-guide-compare','先按自己的班表與體力比較，再決定是否讀演出回顧','花2小時把場館提醒放回輪班、工作、家人、天氣準備和休息需要旁邊；比較不會替你買票、換班或計算交通。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-guide-compare'},0,2),
  ]:m.id===SEIBU_DOME_DAY1?[
    o('akb-seibu-day1-read','讀官方首日相片回顧','花2小時看官方所列的部分節目片段，包括Team 4／研究生及姊妹團演出；回顧不是完整歌單或完整出演名單，也不是你的觀演記憶。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-day1-read'},0,2),
    o('akb-seibu-day1-save','保存「首場已舉行」和跨團舞台線索','花1小時留下7月22日場次與翌日回顧日期；只保存公開新聞，不補寫入場、票券或個人現場感受。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-day1-save'},0,1),
    o('akb-seibu-day1-compare','比較公告中的三日安排與首日回顧','花2小時把原先保存的檔期與官方局部節目報道並列；資料沒有完整每日歌單、全員名單或逐場人數。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-day1-compare'},0,2),
  ]:m.id===SEIBU_DOME_TEAM4?[
    o('akb-seibu-team4-read','讀チーム4隊長與正式加入公告','花1小時讀大場美奈任キャプテン、阿部マリア與入山杏奈正式加入チーム4的公開消息；這是三項有日期的工作資訊，不是私人對話或完整在籍區間。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-team4-read'},0,1),
    o('akb-seibu-team4-save','只保存三人的公開隊伍變動','花1小時留下公告日期與三項人事，不推定每位玩家當年都知道，也不替成員寫私人反應。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-team4-save'},0,1),
    o('akb-seibu-team4-compare','對照首日回顧與翌日人事公告','花2小時把7月22日部分舞台報道與7月23日正式公告分開整理；阿部參加研究生預備戰時仍未正式升格，不能用後來身份倒填。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-team4-compare'},0,2),
  ]:m.id===SEIBU_DOME_FINAL?[
    o('akb-seibu-final-read','讀ORICON三日公演回顧','花2小時讀ORICON對7月24日最終場的報道；約9萬是三日合計，45曲及約3個半小時則是最終場口徑。這不證明你在場或全體觀眾有同一反應。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-final-read'},0,2),
    o('akb-seibu-final-save','把「首次巨蛋、三日約9萬」留作剪報','花1小時保存ORICON的三日合計口徑與最後一日摘要；不把它拆成每場人數、不同入場者或個人出席紀錄。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-final-save'},0,1),
    o('akb-seibu-final-compare','回看自己之前留過的日程或場館提示','花2小時把早前保存的三日檔期、場館提醒或翌日報道與ORICON後記並列；這只是你的讀報次序，不會把它改寫成中籤、請假或到場。'+seibuDomeLifeCue(s),{type:'react',id:m.id,response:'seibu-final-compare'},0,2),
  ]:[];
  const nmbTheaterChoices=m.id===NMB_FIRST_NOTICE?[
    o('akb-nmb-notice-read','讀難波劇場元旦初日公告','花1小時閱讀12月4日的同期報道：首場預定於2011年元旦舉行，初日公演曲目為「誰かのために」。'+nmbTheaterLifeCue(s),{type:'react',id:m.id,response:'nmb-notice-read'},0,1),
    o('akb-nmb-notice-save','保存抽選受付日期，先不決定行程','花1小時記下報道所列的12月6日至24日初日前賣受付期，以及25日通知日。這不是申請、抽選資格或中選紀錄；也不需要先答應放棄元旦的家庭、工作或休息安排。'+nmbTheaterLifeCue(s),{type:'react',id:m.id,response:'nmb-notice-save'},0,1),
    o('akb-nmb-notice-compare','把開幕消息放進自己的跨年日程旁','花2小時對照報道所列時程與上學、輪班、跨年工作或照顧安排；只做遊戲內的時間整理，不替你申請、請假、買票或安排交通。'+nmbTheaterLifeCue(s),{type:'react',id:m.id,response:'nmb-notice-compare'},0,2),
  ]:m.id===NMB_OPENING_REPORT?[
    o('akb-nmb-report-read','讀関西ウォーカー的初日回顧','花2小時閱讀地方報道：文章稱元旦首場已舉行、16名成員出演，並報稱240席、50名取消候補及滿場。數字只歸因該篇報道，不是可計算的中選率或你的入場證明。'+nmbTheaterLifeCue(s),{type:'react',id:m.id,response:'nmb-report-read'},0,2),
    o('akb-nmb-report-save','只保存「難波劇場元旦開幕」這個記憶點','花1小時留下初日日期、舞台名稱與地方報道來源；不把自己補寫成在場觀眾，也不推定人人都關注新團。'+nmbTheaterLifeCue(s),{type:'react',id:m.id,response:'nmb-report-save'},0,1),
  ]:[];
  const kagekidanChoices=m.id===KAGEKIDAN_NOTICE?[
    o('akb-infinity-schedule-read','讀完整份公告，對照兩組各七個預定時段',`花2小時整理官方公布的A組（秋元才加・高橋みなみ）與B組（宮澤佐江・柏木由紀）時段，以及預售／一般發售日和指定席5,500円的歷史標價。這只代表讀到售票資訊，沒有模擬資格、申請、票量、中籤或買票。${kagekidanLifeCue(s)}`,{type:'react',id:m.id,response:'kagekidan-schedule-read'},0,2),
    o('akb-infinity-save-a','先把A組日期放在自己的比較筆記',`花1小時保存秋元才加・高橋みなみ組的公告日期；再對照課堂、工時與家庭日程。只是個人偏好筆記，不是申請或觀演承諾。${kagekidanLifeCue(s)}`,{type:'react',id:m.id,response:'kagekidan-schedule-save-a'},0,1),
    o('akb-infinity-save-b','先把B組日期放在自己的比較筆記',`花1小時保存宮澤佐江・柏木由紀組的公告日期；若之後有空，仍可與另一組時段比較。這不代表購票、成行或放棄其他喜好。${kagekidanLifeCue(s)}`,{type:'react',id:m.id,response:'kagekidan-schedule-save-b'},0,1),
    o('akb-infinity-calendar-compare','暫不選組，先比較日場、晚場與生活日程',`花2小時並列14個公告時段，看哪些日子可能撞上上課、輪班、工作或照顧責任。指定席5,500円是當年官方公告標價，不會扣成本；交通、住宿、售票資格與票量仍未計算。${kagekidanLifeCue(s)}`,{type:'react',id:m.id,response:'kagekidan-schedule-compare'},0,2),
  ]:m.id===KAGEKIDAN_PRESS?[
    o('akb-infinity-pia-read','讀Ticket Pia的公開彩排與記者會報道','花2小時讀10月30日20:00 JST刊出的報道：文中記載前一日公開ゲネプロ與記者會，列出四位主角及広井王子，並稱作品以劇場公演曲目重構；報道說共14場，沒有逐場實演表或每場完整名單。你之前存過的日期仍只是一份日程筆記。',{type:'react',id:m.id,response:'kagekidan-pia-read'},0,2),
    o('akb-infinity-pia-save','只保存開演前報道的日期與標題','花1小時保存媒體線索；公開彩排報道不是你的入場或觀看紀錄，也不替未知的票務結果補答案。',{type:'react',id:m.id,response:'kagekidan-pia-save'},0,1),
  ]:m.id===KAGEKIDAN_DIARY?[
    o('akb-infinity-diary-read','讀一位觀眾的11月7日觀劇日記','花2小時讀一則個人記述。作者自述看了宮澤佐江・柏木由紀組當日下午的最後一場，並稱首次到シアターGロッソ；這只代表該作者，評論不等於粉絲共識，亦非你的觀演證明。',{type:'react',id:m.id,response:'kagekidan-diary-read'},0,2),
    o('akb-infinity-diary-save','保存「一位觀眾的Gロッソ日記」','花1小時留下一個回看線索；沒有先讀官方公告也可讀這篇，也可以直接略過。',{type:'react',id:m.id,response:'kagekidan-diary-save'},0,1),
  ]:[];
  const budokanChoices=m.id===BUDOKAN_FIRST?[
    o('akb-budokan-report-read','讀スポニチ的武道館首日報道','花2小時讀單篇同期報道；約1萬人、74人及30多曲均只按該報口徑記錄，不當作審計數、完整出演表或你的現場記憶。',{type:'react',id:m.id,response:'budokan-first-read'},0,2),
    o('akb-budokan-report-save','保存「AKB48初武道館」這個新聞節點','花1小時留下事件日期與標題；不生成購票、赴東京或到場。',{type:'react',id:m.id,response:'budokan-first-save'},0,1),
  ]:m.id===BUDOKAN_BROADCAST?[
    o('akb-budokan-wowow-read','讀WOWOW的獨家播送公告','花2小時閱讀播送方對8月23日公演的回顧及10月31日20:00 JST預定播送時間。這只代表接觸公告，未證節目如期播出或你能收看。',{type:'react',id:m.id,response:'budokan-wowow-read'},0,2),
    o('akb-budokan-wowow-calendar','先比較10月31日晚間班表、課堂與家中服務設備','花2小時作個人日程核對；只保存「可再查」或「時間不合」的玩家安排，不模擬訂閱、收訊或收看。',{type:'react',id:m.id,response:'budokan-wowow-calendar'},0,2),
    o('akb-budokan-wowow-save','只保存10月31日20:00的公告檔期','花1小時留日期標題，之後仍可略過或再核對家庭作息；不記實際播送或觀看。',{type:'react',id:m.id,response:'budokan-wowow-save'},0,1),
  ]:[];
  const nemousuDvdChoices=m.id===NEMOUSU_DVD_REPORT?[
    o('akb-nemousu-dvd-read','讀DVD報道：原來首季已收錄全12話',`花2小時讀RBB TODAY於3月13日刊出的DVD報道。它報告DVD當日發售並收錄已播出的全12話；不代表你買到、借到、播放成功或看完整季。${nemousuLifeCue(s)}`,{type:'react',id:m.id,response:'nemousu-dvd-read'},0,2),
    o('akb-nemousu-dvd-save','先記下「ネ申テレビ DVD／全12話」',`花1小時留下稍後查閱的標題，不作購買或借閱。去年讀過的播出預告不等於當時看過節目；現在也可以只留一個線索或完全略過。${nemousuLifeCue(s)}`,{type:'react',id:m.id,response:'nemousu-dvd-save'},0,1),
  ]:[];
  const chocoloveAnnouncementChoices=m.id===CHOCOLOVE_ANNOUNCEMENT?[
    o('akb-chocolove-follow','先把三人新單位和動畫主題曲記入追看清單','花2小時了解官方公布的單位成員、歌曲與預定發行日。只記錄玩家想繼續留意，不代表購買、赴大阪或已聽過歌曲。',{type:'react',id:m.id,response:'chocolove-follow'},0,2),
    o('akb-chocolove-defer','先記下6月6日，等歌曲推出再決定','花1小時把預定發售日留在自己的日程旁；屆時仍可免費略過或再查播放條件。日期提醒是遊戲設計，沒有替你買CD或預留入場券。',{type:'react',id:m.id,response:'chocolove-defer'},0,1),
  ]:[];
  const chocoloveReportChoices=m.id===CHOCOLOVE_OSAKA_REPORT?[
    o('akb-chocolove-report-read','讀一位觀演者記下的最終場與Chocolove演出','花2小時閱讀單一作者的4月1日記述，分清主場落幕與其後的單位介紹／演唱；報告不是完整觀眾調查，也不是你的現場記憶。',{type:'react',id:m.id,response:'chocolove-report-read'},0,2),
  ]:[];
  const chocoloveStreamChoices=m.id===CHOCOLOVE_STREAM&&(!m.closes||s.date<=m.closes)?[
    o('akb-chocolove-stream-check','核對免費串流報道與自己所在地、設備和時間','花1小時整理RBB TODAY提到的Yahoo!動画期限、播放器與網路條件。只記錄查詢，不推定你的區域能開啟服務或設備相容。',{type:'react',id:m.id,response:'chocolove-stream-check'},0,1),
    o('akb-chocolove-stream-attempt','若家中網路與設備合適，試著開啟歌曲串流',`${chocoloveLifeCue(s,'stream')}花2小時遊戲容量嘗試，不扣生活費；只記錄一次虛構嘗試，不寫成播放成功或完整收聽。`,{type:'react',id:m.id,response:'chocolove-stream-attempt'},0,2),
  ]:[];
  const womenOnlyNoticeChoices=m.id===WOMEN_ONLY_NOTICE?[
    o('akb-women-only-check','先核對女性限定條件、截止時間與自己的東京行程','花1小時整理官方電郵報名、5月27日截止和工作／課堂／家庭安排。詳細身份審核政策、票價與抽選率都未知；只記錄核對，不表示符合資格或已申請。',{type:'react',id:m.id,response:'women-only-check'},0,1),
    ...(s.date<=m.closes!?[o('akb-women-only-apply','若當年條件適用且你願意，模擬寄出一封申請',`花1小時處理遊戲內申請。其後抽樣使用本作${Math.round(WOMEN_ONLY_GAME_SELECTION_CHANCE*100)}%的劇場參數；這只是一個GAME_ASSUMPTION，並非官方中籤率。官方沒有公布名額、申請總數或個人結果。${womenOnlyLifeCue(s)}`,{type:'react',id:m.id,response:'women-only-apply'},0,1)]:[]),
    o('akb-women-only-defer','只記住6月3日這件事，等翌日報道再了解','不假設你有申請資格、能赴東京或已知道公告；官方6月4日後記與媒體報道仍可成為另一條接觸路線。',{type:'react',id:m.id,response:'women-only-defer'},0,1),
  ]:[];
  const womenOutcomeNow=womenOnlyOutcome(s);
  const womenOnlyResultChoices=m.id===WOMEN_ONLY_RESULT?[
    ...(womenOutcomeNow==='women-only-result-selected'?[o('akb-women-only-result-plan','抽中模擬名額：衡量東京交通、班表與同行安排',`花2小時規劃，不扣實際旅行費或票價；官方票價未知。${womenOnlyLifeCue(s)}先作比較，不等於假期獲批或已買票。`,{type:'react',id:m.id,response:'women-only-result-plan'},0,2)]:[]),
    ...(womenOutcomeNow==='women-only-result-not-selected'?[o('akb-women-only-contingency-check','未中模擬名額：讀候補號與咖啡廳螢幕安排','花1小時核對6月3日現場替代方案。取消量、實際候補成功率與咖啡區個別觀演結果未知；只記錄閱讀，不生成入場。',{type:'react',id:m.id,response:'women-only-contingency-check'},0,1)]:[]),
  ]:[];
  const womenTrip=womenOnlyTrip(s);
  const womenOnlyPerformanceChoices=m.id===WOMEN_ONLY_PERFORMANCE&&s.date<=m.date?[
    ...(womenOutcomeNow==='women-only-result-selected'?[o('akb-women-only-attend','用模擬當選名額衡量並前往劇場','只有玩家選擇這條虛構現場路線才會留下出席記憶。票價未知，本作以3個遊戲生活單位作抽象門票、再按所在地扣交通／時間／空檔；它不是2007年日圓票價，也不證明獲批休假。未成年者需自行按家庭同行情況判斷。',{type:'react',id:m.id,response:'women-only-attend'},AKB_RULES.theaterTicket+womenTrip.travel,womenTrip.hours,womenTrip.leave,55)]:[]),
    ...(womenOutcomeNow!=='women-only-result-selected'?[o('akb-women-only-standby','若條件適用且趕得上，試領取消候補整理券','按來源先預留交通、時間和空檔；只記錄候補嘗試，不擲造取消率、售票成功或入場。若未有票，官方曾列咖啡區螢幕作替代方案。',{type:'react',id:m.id,response:'women-only-standby'},womenTrip.travel,womenTrip.hours,womenTrip.leave,45)]:[]),
    ...(womenOutcomeNow!=='women-only-result-selected'?[o('akb-women-only-cafe','若符合當日條件並能到場，改看咖啡區螢幕','官方事前通知列出未獲選者可看螢幕；票價及咖啡區收費資料不明，本作不扣現金，只計抽象交通、時間與空檔。這條路線不等於進入劇場觀眾席。',{type:'react',id:m.id,response:'women-only-cafe'},womenTrip.travel,womenTrip.hours,womenTrip.leave,45)]:[]),
    o('akb-women-only-decline','留在原本生活；不把錯過當成退坑','不扣金錢、時間或興趣；本作不會把無申請／不適用／未能前往寫成玩家的失敗。',{type:'react',id:m.id,response:'women-only-decline'}),
  ]:[];
  const womenOnlyAfterChoices=m.id===WOMEN_ONLY_AFTERMATH?[
    o('akb-women-only-recap-read','讀6月4日官方後記，看看當日觀眾與後續安排','花2小時了解螢光棒／mix準備、問卷提及的觀劇經驗，以及本月Team B女性限定公演仍待公布的安排；問卷分母未載，不把轉述推成所有女性粉絲的樣貌。',{type:'react',id:m.id,response:'women-only-recap-read'},0,2),
    o('akb-women-only-sl-check','先核對Second Life帳戶、家用電腦與圖像效能','花1小時查官方後記列出的Chocolove House入口。當年註冊與程式下載寫為免費，但實際連線、所在地支援和設備成功未知；只記錄核對。',{type:'react',id:m.id,response:'women-only-sl-check'},0,1),
    o('akb-women-only-sl-attempt','若當時設備和網路容許，試著進入Chocolove House','花2小時遊戲容量作虛構嘗試；官方後記提醒圖像效能可能令程式無法啟動。只記錄嘗試，不宣稱已登入、看到演出影片或與成員聊天。',{type:'react',id:m.id,response:'women-only-sl-attempt'},0,2),
  ]:[];
  const womenOnlyMediaChoices=m.id===WOMEN_ONLY_MEDIA?[ 
    o('akb-women-only-media-read','讀BARKS的現場報道，看看第二次安可演了甚麼','花2小時閱讀媒體對三位Chocolove成員、兩首歌曲與訪問的記述。「約300人」是報道約數，沒有計數方法；刊登日也未確認。',{type:'react',id:m.id,response:'women-only-media-read'},0,2),
  ]:[];
  const kashiwagiSoloChoices=m.id===KASHIWAGI_SHORTCAKE_CHART_NOTICE?[
    o('akb-kashiwagi-chart-read','免費讀Avex翌日榜單公告','花1小時核對公告日期與「2/6付」日榜口徑；學生可留到課後，輪班者可等休息時間；海外接觸只作虛構讀報路線。'+kashiwagiSoloLifeCue(s),{type:'react',id:m.id,response:'kashiwagi-chart-read'},0,1),
    o('akb-kashiwagi-chart-save','只保存榜單線索，之後再看','不花遊戲金錢或時間；先留作品名、榜別和日期。這是自己的消息記憶，不代表購買或聽過。'+kashiwagiSoloLifeCue(s),{type:'react',id:m.id,response:'kashiwagi-chart-save'})
  ]:m.id===KASHIWAGI_SOLO_LIVE_BLURAY_RELEASE?[
    o('akb-kashiwagi-bluray-read','查看官方影像作品目錄','花1小時確認Blu-ray商品名稱和列示日期；學生、輪班者、照顧家人者可留待空檔，不把查目錄當成看過演出。'+kashiwagiSoloLifeCue(s),{type:'react',id:m.id,response:'kashiwagi-bluray-read'},0,1),
    o('akb-kashiwagi-bluray-save','先存下日後回看線索','不花遊戲金錢或時間；只把產品目錄列示日期存入筆記。購買、借閱與當年供應情況未知。'+kashiwagiSoloLifeCue(s),{type:'react',id:m.id,response:'kashiwagi-bluray-save'})
  ]:[];
  const previouslyFollowedKashiwagiSolo=s.akb!.memories.some(memory=>new Set<string>([KASHIWAGI_SHORTCAKE_RELEASE,KASHIWAGI_BIRTHDAY_WEDDING_RELEASE,KASHIWAGI_SHORTCAKE_CHART_NOTICE,KASHIWAGI_SOLO_LIVE_BLURAY_RELEASE]).has(memory.id)&&memory.response!=='ignore');
  const kashiwagiTourFollowup=m.id===KASHIWAGI_2016_FIRST_TOUR?(previouslyFollowedKashiwagiSolo?'你早前曾從柏木由紀的solo作品消息開始認識她；今天的巡演公告可以接在自己的追看時間線上，但不代表你申請、買票或到場。':'若你到2016年才開始認識柏木由紀，亦可以由這份巡演公告入坑，不必補造早年的追星記憶。'):'';
  const earlyTheaterRehearsalChoices=EARLY_THEATER_REHEARSAL_MOMENTS.includes(m.id as typeof EARLY_THEATER_REHEARSAL_MOMENTS[number])?[
    o('akb-early-rehearsal-calendar','把公告日期和自己的生活日程並排','花1小時比較截止日／改期日期與課表、輪班、工作工時、家庭照顧和往返秋葉原的距離。這只是一份個人日程筆記；不提交申請、不提供姓名或聯絡資料、不模擬獲邀結果，也不扣旅費。'+earlyTheaterRehearsalLifeCue(s),{type:'react',id:m.id,response:'note'},0,1),
  ]:[];
  const takahashiVideoChoices=m.id===TAKAHASHI_GRADUATION_VIDEO_RELEASE?[
    o('akb-takahashi-video-read','花兩小時對照體育館與劇場的兩段畢業公演','整理官方目錄列出的3月27日横浜演唱會與4月8日劇場公演，並留意商品描述如何記錄高橋みなみ與具名OG的演出。這是閱讀摘要，不代表購買、播放或到場。'+takahashiVideoLifeCue(s),{type:'react',id:m.id,response:'note'},0,2),
    o('akb-takahashi-video-save','免費記下發售日，留待有空再回顧','保存官方目錄入口和2016年7月20日日期；不花時間或金錢，也不增加隱藏興趣。'+takahashiVideoLifeCue(s),{type:'react',id:m.id,response:'takahashi-video-save'}),
    o('akb-takahashi-video-pass','略過這則商品目錄消息','免費略過；不扣興趣或造成錯過懲罰，日後仍可從其他舞台或年代認識AKB。'+takahashiVideoLifeCue(s),{type:'react',id:m.id,response:'ignore'}),
  ]:[];
  const himawariYearEndChoices=m.id===HIMAWARI_2007_YEAR_END_FINAL_SHOW?[
    o('akb-himawari-yearend-report','讀一位觀演者的年末記錄','花2小時了解年末最後公演、研究生代役及報告的名單界線。'+himawariYearEndLifeCue(s),{type:'react',id:m.id,response:'listen'},0,2),
  ]:[];
  const theater8Choices:Choice[]=m.id===THEATER8_ANNIVERSARY_REPORT?[
    o('akb-theater8-report-read','讀同期報道：看看期別歌如何由15期接到1期','花2小時讀公演後報道，記下「桜の花びらたち」的收尾、官方預定時間差異與大堂觀覽限制。這不是入場或觀看記錄；'+theater8LifeCue(s),{type:'react',id:m.id,response:'theater8-report-read'},0,2),
    o('akb-theater8-report-save','免費保存報道入口，之後再看','不花生活費或時間；只留下公開報道線索，實際開演時間仍維持unknown。'+theater8LifeCue(s),{type:'react',id:m.id,response:'theater8-report-save'}),
    o('akb-theater8-report-pass','略過公演細節，繼續自己的生活','不花費、不扣興趣，也不替你補造當年缺席或入場經歷。',{type:'react',id:m.id,response:'theater8-report-pass'}),
  ]:m.id===THEATER8_DMM_REVIVAL?[
    o('akb-theater8-archive-check','核對月額會員方式、回放期限與自己的預算','花2小時整理2013公演的回放公告；窗口為2021年11月30日至12月12日，方式是DMM月額見放題。來源未在此記下月費或你的服務資格，所以這只代表查詢，沒有付款或觀看。'+theater8LifeCue(s,true),{type:'react',id:m.id,response:'theater8-archive-check'},0,2),
    o('akb-theater8-archive-save','免費保存這段限期回看消息','不花生活費或時間，不代表你已是DMM會員、所在地可用或已看回放。'+theater8LifeCue(s,true),{type:'react',id:m.id,response:'theater8-archive-save'}),
    o('akb-theater8-archive-pass','不追這次回放公告','你可以把預算和時間留給當時的工作、學業、家庭或其他興趣；沒有錯過懲罰。',{type:'react',id:m.id,response:'theater8-archive-pass'}),
  ]:[];
  const seifukuChoices=m.id===SEIFUKU_SHIBUYA_REPORT?[
    o('akb-seifuku-report-read','讀ORICON翌日報道：14人由秋葉原到澀谷',`花2小時閱讀發售日的街頭表演報告、MV大螢幕宣傳與前田敦子的公開回應。報道沒有列14人全名或觀眾數；${seifukuLifeCue(s)}`,{type:'react',id:m.id,response:'seifuku-report-read'},0,2),
    o('akb-seifuku-release-check','看看Sony目錄中的曲目與限定版資訊','花1小時整理發售日期、曲目以及官方目錄列出的初回生產限定盤資訊；頁面列舊定價為1,500円加稅，這不是本作遊戲價格，也不代表你買過。',{type:'react',id:m.id,response:'seifuku-release-check'},0,1),
  ]:[];
  const maeshikaContext=m.id==='akb-2014-35th-first-performance'?' '+maeshikaLifeCue(s):m.id==='akb-2014-35th-next-morning-stage-report'?' '+maeshikaLifeCue(s)+(s.akb!.memories.some(memory=>memory.id==='akb-2014-35th-first-performance'&&memory.response==='note')?' 你昨天已把首演選拔消息留在手帳；今天的翌晨報道替這段回憶補上媒體跟進，沒有增加另一件作品。':''):m.id==='akb-2014-35th-release'&&s.akb!.memories.some(memory=>(memory.id==='akb-2014-35th-first-performance'||memory.id==='akb-2014-35th-next-morning-stage-report')&&memory.response==='note')?' 你早前把首演消息或翌晨回顧記進手帳；正式發售日再次遇上歌名時，你把這段消息接回個人記憶。這是玩家自己的回想，不代表曾購買或到場。':'';
  return pending(s,'akb_news',m.title,newsText+maeshikaContext+(sixteenthRosterFollowup?' '+sixteenthRosterFollowup:'')+(kashiwagiTourFollowup?' '+kashiwagiTourFollowup:''),[
    ...focusChoices,
    ...fullRosterChoice,
    ...nationalStadiumChoices,
    ...nationalDvdChoices,
    ...election2014Choices,
    ...election2009Choices,
    ...kokoroChoices,
    ...sayonaraCrawlChoices,
     ...kfcLineupChoices,
    ...team8ProjectChoices,
    ...team8AnniversaryChoices,
    ...sixteenthRevealChoices,
    ...centerExamChoices,
    ...teacherSalesChoices,
     ...oricon2018HalfChoices,
     ...oricon2018AnnualChoices,
     ...idolShugyoNoticeChoices,
     ...idolShugyoStageChoices,
      ...theater13NoticeChoices,
      ...theater13StreamChoices,
      ...theater13AsRunChoices,
      ...theater13HandoverChoices,
      ...theater13PromotionChoices,
      ...stageHandoverChoices,
    ...team8ThirdChoices,
    ...heartElekiChoices,
    ...streamChoices,
    ...nambaChoices,
      ...makuhariChoices,
    ...okinawaChoices,
    ...akbingoChoices,
    ...kfcFanVideoChoices,
    ...team8Choices,
    ...tourAnnouncementChoices,
    ...tourUpdateChoices,
    ...regionalTvChoices,
    ...regionalTvFollowupChoices,
    ...teamBReportChoices,
    ...teamBBeijingHeadlineChoices,
    ...teamBBeijingDetailChoices,
    ...theater1000Choices,
    ...skeProjectChoices,
    ...nemousuPreviewChoices,
    ...riverChoices,
    ...riverTourChoices,
    ...parisExpoChoices,
    ...teamShuffleChoices,
    ...teamKResetChoices,
    ...teamBStageChoices,
    ...teamAStageChoices,
    ...teamOsakaChoices,
    ...june2006Choices,
    ...uemuraChoices,
    ...teamKOpeningChoices,
    ...teamKFinaleChoices,
    ...hanayashikiChoices,
    ...regionalFanSupportTourChoices,
    ...anisonChoices,
    ...modernRequestHourChoices,
    ...earlyRequestHourChoices,
    ...kohakuChoices,
    ...heavyRotationChoices,
    ...jankenChoices,
    ...chanceChoices,
    ...radioChoices,
    ...akb600secChoices,
    ...hongKongElectionChoices,
    ...team8OkinawaChoices,
    ...draft3Choices,
    ...naebaTourChoices,
    ...asiaFestivalChoices,
    ...beginnerVideoChoices,
    ...uzaFukuokaChoices,
    ...nagaokaChoices,
    ...darekaChoices,
    ...bingoShibuyaChoices,
    ...teamBWaitingChoices,
    ...yakushijiChoices,
    ...akiMatsuriChoices,
    ...kamikyokutachiChoices,
    ...electionAppealChoices,
    ...maedaDomeChoices,
    ...frenchKissChoices,
    ...animeExpoNoticeChoices,
    ...animeExpoReportChoices,
    ...oriconAnnualChoices,
    ...skeExclusiveChoices,
    ...recordAwardChoices,
    ...akbingo2008Choices,
    ...seibuDomeChoices,
    ...nmbTheaterChoices,
    ...kagekidanChoices,...budokanChoices,
    ...nemousuDvdChoices,
    ...chocoloveAnnouncementChoices,
    ...chocoloveReportChoices,
    ...chocoloveStreamChoices,
    ...womenOnlyNoticeChoices,
    ...womenOnlyResultChoices,
    ...womenOnlyPerformanceChoices,
    ...womenOnlyAfterChoices,
    ...womenOnlyMediaChoices,
    ...kashiwagiSoloChoices,
    ...earlyTheaterRehearsalChoices,
    ...takahashiVideoChoices,
    ...himawariYearEndChoices,
    ...theater8Choices,
    ...seifukuChoices,
    o('akb-note',m.id==='akb-2014-35th-first-performance'?'把這晚的選拔變化記進手帳':m.id==='akb-2014-35th-next-morning-stage-report'?'把翌晨的舞台報道接回手帳':m.id===UEMURA_NOTICE?'只記公告日期與「脱退」用語，不展開健康說明':'先記下標題，日後有空再留意',m.id==='akb-2014-35th-first-performance'?'不花生活費或本月時間；把大島優子的最後一次選拔與小嶋真子的首次入選記成個人回想，翌晨報道和歌曲發售時都可再遇上這段記憶。':m.id==='akb-2014-35th-next-morning-stage-report'?'不花生活費或本月時間；把翌晨補充的舞台報道存作一則玩家回憶，不推定到場或與成員交談。':m.id===UEMURA_NOTICE?'不花生活費或本月時間；只留公告日期及原文用語，不記健康細節或現場經歷。':'不花生活費或本月時間；只留下一點標題記憶，熟悉感少量增加。這不代表已細讀報道或參加活動。',{type:'react',id:m.id,response:'note'}),
    ...(['akb-2013-kfc-staff-dance','akb-2013-kfc-fan-version-global-submissions'].includes(m.id)?[o('akb-dance',m.id==='akb-2013-kfc-fan-version-global-submissions'?'按自己的步調練幾個舞步；不必錄影或投稿':age(s)<18?'和同學試跳一段；也可以只練幾個動作':'和朋友、家人或同事試跳一段；也可以只練幾個動作',`${kfcFanLifeCue}；花2小時及一些體力，不花遊戲生活費；練習計入運動技能。可以只留在私人記憶，不代表上傳影片或有人看見。`,{type:'react',id:m.id,response:'dance'},0,2,0,30,'movement')]:[]),
      o('akb-listen',m.id===UEMURA_NOTICE?'只讀公告日期與聲優目標，保留健康細節不展開':m.id==='akb-2016-makuhari-national-handshake-event'?'讀完整份公告，了解場次與會場企劃':m.id==='akb-2017-okinawa-election-cancellation-notice'?'讀官方取消公告，等翌日開票消息':m.id==='akb-2019-akbingo-finale'?'翌日只讀日本テレビ公開的最終回概要，不熬夜':m.kind==='election'?'讀讀公開發言與結果':roster?'了解這份公表名單，暫時不選單一成員':m.memberIds?'先認識這份成員名單，暫時不選單一成員':'花一點時間了解這段消息',m.id==='akb-2016-makuhari-national-handshake-event'?'花2小時閱讀公告，分清已公布的票券條件、預定時程與可能變動的企劃；不檢查個人是否持券，也不代表你打算到場。':m.id==='akb-2017-okinawa-election-cancellation-notice'?'花2小時整理取消原因、已公布的退款範圍及仍在協調的劇場觀看安排；此選項只讀公開消息，不表示你持票或有旅行計劃。':m.id==='akb-2019-akbingo-finale'?'用2小時閱讀公開節目概要及節目沿革；這是讀文字資料，不代表看過整集影片。':m.id===UEMURA_NOTICE?'花2小時只整理日期、原文用語與公開職涯目標；健康相關全文只有在你另選完整公告時才呈現。':'留下這次接觸記憶；熟悉感可以慢慢累積，不會直接替你決定入坑。',{type:'react',id:m.id,response:'listen'},0,2),
    ...(m.kind==='release'?[o('akb-buy','買一張CD留作自己的紀念','6生活單位是遊戲售價；只記普通收藏，不保證附活動券。興趣增加與免費了解相同。',{type:'react',id:m.id,response:'buy'},6,1)]:[]),
      ...(m.mode==='plan'&&canPlanConcert(s,m)?[o('akb-plan',m.id===KASHIWAGI_2016_FIRST_TOUR?'比較六場日期與生活行程':'看看現場規劃與申請取捨',m.id===KASHIWAGI_2016_FIRST_TOUR?`選一場核對班表、家庭支援、交通估算與申請窗口。${kashiwagiTourAgeNote(s)}不選也可以免費讀、保存或略過。`:'先看可去幾場及遊戲機率；不即時扣旅費或保證請假。',{type:'react',id:m.id,response:'plan'})]:[]),
    o('akb-ignore','這次先不深入','史實照常發生，你仍有自己的生活和其他興趣。',{type:'react',id:m.id,response:'ignore'}),
  ],[`事件／發售日期 ${m.date}；遊戲情境解鎖日 ${m.available}`,`來源所證公告／最早公開日 ${m.publiclyKnownFrom??'尚未核實；情境解鎖日不代表來源公布日'}`,m.quote?'同期報道的公開發言；中文為譯意':'個人相遇渠道為虛構，並非當地普及率',`個人接觸抽樣 ${m.exposureChance===undefined?'未另設比例':`${(m.exposureChance*100).toFixed(0)}%`}；遊戲權重，不是收視率或歷史粉絲比例`,`玩家於 ${s.date} 得知；不代表曾在現場`,...(m.id===KASHIWAGI_2016_FIRST_TOUR?[kashiwagiTourAgeNote(s),'官方精確售票時刻以日本時間列於來源；遊戲時間以日期粒度處理。']:[]),...(m.memberIds&&s.fan.interest<AKB_RULES.memberSuggestionThreshold?[`成員隨機提示門檻 ${AKB_RULES.memberSuggestionThreshold}；目前熟悉度尚未到達，可先認識整屆或略過`]:[])],{moment:m.id});
}
function offer(s:State,d:DrawRecord):Pending {
  const reserveChoices:Choice[]=d.wonDates?.length?d.wonDates.map((eventDate,index)=>o(`akb-reserve:${index+1}`,`保留 ${sessionLabel(d.pool,eventDate)} · 票費 ${d.pool.ticket}`,`只保留這個中籤場次；活動月再檢查旅費、工時、空檔與體力。這是遊戲票務，不代表實際官方入場資格。`,{type:'reserve',eventDate},d.pool.ticket)):[o('akb-reserve',`保留一場 · 先付票費 ${d.pool.ticket}`,`活動月 ${d.pool.eventMonth} 再檢查旅費、時間和空檔。這是遊戲票務，放棄行程不退已付票費；不等於真實官方券。`,{type:'reserve'},d.pool.ticket)];
  const gameTimed=d.pool.id===KASHIWAGI_2016_FIRST_TOUR;
  const phaseLabel=d.phase==='waitlist'?'キャンセル待ち二次抽選':'初回抽選';
  const resultLabel=gameTimed?`遊戲模擬${phaseLabel}`:'抽選';
  const waitlistFollows=gameTimed&&d.phase==='primary'&&!d.wins&&d.waitlistRegistered;
  const timingNote=gameTimed?`這是 ${d.resultDate??s.date} 的遊戲抽選結果，不是官方個人中選紀錄；8%每場為本作假設。官方公告列初回結果4月5日、候補結果4月8日。${waitlistFollows?'你已預先登記候補；如接受初回未中結果，遊戲會在4月8日再顯示一次模擬抽選。':''}`:'';
  return pending(s,'akb_offer',!d.count?'安排改變：這次沒有送出申請':d.wins?`${resultLabel}結果：有一個可以考慮的名額`:`${resultLabel}結果：這一輪未中籤`,
    !d.count?'等待開放期間，班表、交通或體力已不容許這段行程。整理時間不退，沒有收票費，喜愛仍然保留。':d.wins?`申請${d.count}場，有${d.wins}場中籤${d.wonDates?.length?`：${d.wonDates.map(date=>sessionLabel(d.pool,date)).join('、')}`:''}。只保留一場行程；也可以放下，生活不必圍著這次結果走。${timingNote}`:`申請已花掉的時間不會退回；沒有收票費，也不會扣掉興趣或保證下一輪更易中。${timingNote}`,[
      ...(d.wins?reserveChoices:[]),
      o('akb-result-home','把這份期待留在日常','先讀相關公開資料，保持關注；沒有新增親歷現場的紀錄。',{type:'home'}),
      o('akb-decline',d.wins?'今次不保留名額':'接受結果，繼續生活',waitlistFollows?'保留已登記的候補流程；不需要加購或另填模擬表。若初回中選則不進第二抽。':'不補抽、不扣粉絲身份，之後再遇別的機會。',{type:'decline'}),
    ],[`遊戲抽選，非官方中籤率／購票系統`,`申請 ${d.count} 場；至少一中事前機率 ${chanceLabel(d.pool.chance,d.count)}`,...(gameTimed?[`遊戲結果日期 ${d.resultDate??s.date}；官方公告沒有公開個別玩家的實際結果`]:[])],{pool:d.pool});
}
function attendance(s:State,b:Booking):Pending {
  if(personalBookingDay(s))return pending(s,'akb_attendance',b.pool.title+'：'+dateLabel(b.eventDate!),
    '出門的時間到了。你再看一次手上的票，拿起銀包，對一對回程和上班的時間。',[
      o('akb-attend','按目前安排前往','付旅費，留出來回的時間和假期。',{type:'attend'},b.pool.travel,b.pool.hours,b.pool.leave,55),
      o('akb-miss','這次放下行程，留在日常','票費已付。你可以把餘下的錢和時間留給今天。',{type:'skip'}),
    ],[`已付票費 ${b.paid}`],{pool:b.pool});
  return pending(s,'akb_attendance',`${b.pool.title}${b.eventDate?`：${dateLabel(b.eventDate)}`:'：到了活動月'}`,
    `${b.eventDate?`你選中的場次是${dateLabel(b.eventDate)}。`:'此前保留的機會來到眼前。'}按活動所在月份的生活容量結算行程；月度空檔仍只是請假代理，未模擬逐日批准。若安排已變，可以錯過而保留喜愛。`,[
      o('akb-attend','按目前安排前往','扣這段旅費／時間／空檔，留下虛構玩家的現場記憶。世界史實與成員人生不會被改寫。',{type:'attend'},b.pool.travel,b.pool.hours,b.pool.leave,55),
      o('akb-miss','這次放下行程，留在日常','不再花旅費；已付的遊戲票費不退。錯過不等於退坑，之後可以再規劃。',{type:'skip'}),
    ],[`已付票費 ${b.paid}，不能重複扣`,`月度結算，非逐日請假／官方票務資格認證`],{pool:b.pool});
}
function memoryEcho(s:State,echo:FanMemory):Pending {
  echo.echoed=true;const m=akbMoment(echo.id)!;
  if(echo.recollection && hasStoryJournal(s.version))return pending(s,'akb_echo','後來再想起：'+m.title,echo.recollection,[
    o('akb-echo','留一點時間回想','翻開這一頁，讓當時那個決定有個下文。',{type:'echo',id:echo.id},0,1),
    o('akb-echo-skip','知道那是走過的一段，繼續現在的生活','暫時把票放回原處。',{type:'close'})
  ],['這是你親自留下的一次出行記憶'],{moment:m.id,echo:echo.id});
  const focusedNames=(s.akb!.memberFocus??[]).filter(item=>item.moments.includes(echo.id)).map(item=>akbMember(item.memberId)?.nameJa??item.memberId).join('、');
  if(echo.response==='member_focus')for(const memory of s.akb!.memories)if(memory.id===echo.id&&memory.response==='member_focus')memory.echoed=true;
  const streamSession=echo.response.startsWith('stream-single:')?AKB_CONCERT_SCHEDULE_OVERRIDES['budokan-20']?.sessions.find(session=>session.dateTime===echo.response.slice('stream-single:'.length))?.label:null;
  const streamMemoryText=echo.response==='stream-pass'?`你在${echo.observed}選擇購買六場配信通行券。這份回憶記錄的是當時的預算與觀看安排；購票不等於看完任何一場或Watch Party。`:streamSession?`你在${echo.observed}為「${streamSession}」選擇單場配信券。這份回憶記錄購票選擇，不證明你實際觀看或平台在所在地可用。`:null;
  const team8EchoMatch=echo.response.match(/^team8-route-(check|plan):(kumamoto|tokushima|shizuoka|nagano)$/);
  const team8EchoRoute=team8EchoMatch?TEAM8_ROUTES.find(route=>route.slug===team8EchoMatch[2]):undefined;
  const team8MemoryText=team8EchoMatch&&team8EchoRoute?(team8EchoMatch[1]==='plan'?`你在${echo.observed}曾把${team8EchoRoute.prefecture}週末暫存為可能行程。後來再看，記得的是當時怎樣在工作、課堂或家庭日程中找空位；這不等於請假成功、實際旅行或到場。`:`你在${echo.observed}整理過${team8EchoRoute.prefecture}活動公告與自己的生活安排。這段回憶只記錄查詢，不證明交通、出席或最終出演情況。`):null;
  const tourEchoMatch=echo.response.match(/^tour-plan:(single|multi)(?::(.+))?$/);
  const tourMemoryText=echo.response==='tour-check'?`你在${echo.observed}整理過「${m.title}」的巡演資料；這段記憶只代表閱讀，不表示有柱の会會員資格、申請或到場。`:tourEchoMatch?`你在${echo.observed}把「${tourPlanLabel(echo.response)}」放進日程比較筆記。回想起來，那是一次按工作、課堂、家庭與地域交通作的私人考量；它不代表已提交FC申請、抽中、請假或實際觀演。`:null;
  const regionalTvMemoryText=echo.id===REGIONAL_TV_FIRST&&echo.response==='regional-tv-check'?`你在${echo.observed}核對過MBS預定節目、家中接收和日常安排。這份回憶只記錄查詢，Sony保存的時段表原始公開日期不明，也不證明節目實播或你當晚看過。`:echo.id===REGIONAL_TV_FIRST&&echo.response==='regional-tv-watch'?`你在${echo.observed}曾嘗試留意MBS預定時段。這段私人回憶不證明節目實際播出、訊號接收、完整收看或由此成為粉絲。`:echo.id===REGIONAL_TV_FOLLOWUP&&echo.response==='regional-tv-followup-read'?`你在${echo.observed}讀到同一作者翌晨談及夏まゆみ先生的個人反應。那是作者的日記，不是你自己的收看證明、普遍粉絲印象或AKB48成員發言。`:null;
  const teamBReportMemoryText=echo.id===TEAM_B_FIRST_STAGE&&echo.response==='team-b-report-read'?`你在${echo.observed}讀過一位觀眾的Team B舞台報告，記得官方「ステージデビュー」與目擊者「ゲネプロ」的用詞差異。這是讀報經歷，不代表你本人曾到劇場、抽中或看過演出。`:null;
  const teamBBeijingMemoryText=echo.id===TEAM_B_BEIJING_HEADLINE&&echo.response==='team-b-beijing-headline-read'?`你在${echo.observed}讀到日刊スポーツ的北京Live短訊。回想起來，當時記得Team B以中文問候並演唱六曲；「600名當地粉絲」是報道數字，沒有驗票核數，也不代表你曾到場。`:echo.id===TEAM_B_BEIJING_HEADLINE&&echo.response==='team-b-beijing-headline-save'?`你在${echo.observed}只把「Team B北京Live」記入自己的消息清單，沒有即時追完整報道。那是當時生活節奏下的一個小選擇，不表示你曾赴北京或已成為粉絲。`:echo.id===TEAM_B_BEIJING_DETAIL&&echo.response==='team-b-beijing-detail-read'?`你在${echo.observed}讀過livedoor的後續現場報道；後來仍記得「チィーパオ」的中文交流和那串六首歌名。文中成員感想是媒體記錄的公開演後說法，不是私人回應或你的現場記憶。`:null;
  const theater1000MemoryText=echo.id===THEATER_1000_REPORT&&echo.response==='theater-1000-report-read'?`你在${echo.observed}讀過一位觀演者對AKB48劇場第1000回公演的整理。後來記得的不只是「1000回」這個數字，還有Team A本篇之後接上的unit曲與「桜の花びらたち」。文章不是完整名單或官方逐字稿；讀報亦不表示你當晚到過劇場。`:echo.id===THEATER_1000_REPORT&&echo.response==='theater-1000-save'?`你在${echo.observed}只把「劇場1000回」留在消息記錄，沒有即時細讀。數年後回望，官方回顧的累計到場計算仍不等於獨立訪客數，而你的記憶只代表曾留意這個里程碑。`:null;
  const skeProjectMemoryText=echo.id===SKE_PROJECT_ANNOUNCEMENT&&echo.response==='ske-project-read'?`你在${echo.observed}讀過株式会社AKS及SKE48運営事務局署名的5月30日名古屋計畫公告；當時寫的是「今秋」及一場預定記者會。這段回憶只記錄你讀過計畫，不代表你知道後續內容、認識成員或親身參與。`:echo.id===SKE_PROJECT_ANNOUNCEMENT&&echo.response==='ske-project-save'?`你在${echo.observed}把公告列出的6月5日記者會日期存起來，等秋天再看計畫進度。保存提醒不是出席記錄，也不代表記者會必定按公告如期舉行。`:null;
  const nemousuMemoryText=echo.id===NEMOUSU_PREVIEW&&echo.response==='nemousu-preview-read'?`你在${echo.observed}讀過《AKB48 ネ申テレビ》的節目預告。後來回想，當年看到的是節目與預定時段的介紹，不是實際收視或完整首集的證明。`:echo.id===NEMOUSU_PREVIEW&&echo.response==='nemousu-access-check'?`你在${echo.observed}核對過深夜時段、家中可能的CS途徑與翌日安排。這段記憶只代表查核，不表示當時有訂閱、可以收看或真的熬夜觀看。`:echo.id===NEMOUSU_DVD_REPORT&&echo.response==='nemousu-dvd-read'?`你在${echo.observed}讀到RBB TODAY所報《ネ申テレビ》全12話DVD發售消息。這段記憶不證明購買、借閱、播放成功或看完，也不替2008年預定首播時段補作逐集實播紀錄。`:echo.id===NEMOUSU_DVD_REPORT&&echo.response==='nemousu-dvd-save'?`你在${echo.observed}把「DVD／全12話」留作日後線索，沒有安排購買或播放。後來記得的是自己保留了這個入口，並非已看過節目。`:null;
  const chocoloveMemoryText=echo.id===CHOCOLOVE_ANNOUNCEMENT&&echo.response==='chocolove-follow'?`你在${echo.observed}把Chocolove from AKB48的新企劃放進追看清單。回望時，記得的是自己決定多了解一條新路線；這不代表購買、赴大阪或成員知道你的存在。`:echo.id===CHOCOLOVE_ANNOUNCEMENT&&echo.response==='chocolove-defer'?`你在${echo.observed}先記下「明日は明日の君が生まれる」預定發行日，等歌曲推出才決定要不要深入。這段記憶不表示你買過CD或成功收聽。`:echo.id===CHOCOLOVE_OSAKA_REPORT&&echo.response==='chocolove-report-read'?`你在${echo.observed}讀過一位作者的4月1日大阪觀演記錄；文章稱主場於約18:35結束，其後記下Chocolove介紹與演唱，到約18:44結束。這是單一作者的描述，不是你的現場經歷或全體觀眾反應。`:echo.id===CHOCOLOVE_STREAM&&echo.response==='chocolove-stream-check'?`你在${echo.observed}查過Yahoo!動画免費串流報道與自己的設備／地區條件。這只記錄查詢，不證明當地服務可用、播放成功或看完整曲。`:echo.id===CHOCOLOVE_STREAM&&echo.response==='chocolove-stream-attempt'?`你在${echo.observed}按自己的網路與設備條件嘗試開啟歌曲串流。這份記憶記錄的是嘗試，不推定成功播放、完整收聽或任何付費。`:null;
  const kagekidanMemoryText=KAGEKIDAN_MOMENTS.includes(echo.id as typeof KAGEKIDAN_MOMENTS[number])&&KAGEKIDAN_RESPONSES.has(echo.response)?echo.response==='kagekidan-schedule-save-a'?`你在${echo.observed}偏好把A組日期留下；回望時，記得的是當年怎樣把舞台興趣放進課業、工時與家庭的空檔。這不表示你申請、買票或看過演出。`:echo.response==='kagekidan-schedule-save-b'?`你在${echo.observed}偏好把B組日期留下；這是一個私人日程選擇，不是購票、請假或入場紀錄。`:echo.response.startsWith('kagekidan-schedule')?`你在${echo.observed}整理過十四個預定時段與自己的生活日程。後來讀到開演前報道或觀眾日記時，仍能分清公告計劃與你自己的實際經歷。`:echo.response==='kagekidan-pia-read'?`你在${echo.observed}讀過Ticket Pia的公開彩排報道；記得作品如何重用劇場曲目，不代表自己看過彩排或任何一場。`:`你在${echo.observed}保存過一則觀演消息。那位作者的千秋樂經歷與感受，仍屬作者個人，沒有成為你的現場記憶。`:null;
  const budokanMemoryText=BUDOKAN_MOMENTS.includes(echo.id as typeof BUDOKAN_MOMENTS[number])&&BUDOKAN_RESPONSES.has(echo.response)?echo.id===BUDOKAN_FIRST?`你在${echo.observed}讀過或保存過スポニチ的初武道館消息；它仍是一則新聞記憶，不是赴東京或入場紀錄。`:`你在${echo.observed}讀過、保存或核對過WOWOW預定檔期；後來回望的是自己的班表與家庭日程選擇，不是已收看節目的證明。`:null;
  const recordAwardMemoryText=RECORD_AWARD_RESPONSES.has(echo.response)&&RECORD_AWARD_MOMENTS.includes(echo.id as typeof RECORD_AWARD_MOMENTS[number])?(echo.id===BEGINNER_RECORD_AWARD_NOMINATION?'你在'+echo.observed+'讀到《Beginner》入選優秀作品賞候選，留下的是自己的年末等待，不代表看過典禮。':echo.id===BEGINNER_RECORD_AWARD_RESULT?'你在'+echo.observed+'記下《Beginner》獲優秀作品賞、EXILE取得最高大賞；類別獎與本賞是兩件事。':'你在'+echo.observed+'讀到「フライングゲット」獲第53回大賞；若曾記得上一年提名，這才成為自己的兩年回聲。'):null;
  const maedaDomeMemoryText=MAEDA_DOME_RESPONSES.has(echo.response)&&(echo.id===MAEDA_ANNOUNCEMENT||echo.id===MAEDA_ELECTION_DECLINE||echo.id===MAEDA_DOME_RECAP)?'你在'+echo.observed+'閱讀／保存了前田敦子公告或東京ドーム回顧；這只記錄自己的媒體時間線，不代表到場、觀看影片或成員認得你。':null;
  const frenchKissMemoryText=FRENCH_KISS_RESPONSES.has(echo.response)&&(echo.id===FRENCH_KISS_ANNOUNCEMENT||echo.id===FRENCH_KISS_SCHEDULE||echo.id===FRENCH_KISS_RELEASE_REPORT)?'你在'+echo.observed+'讀過フレンチ・キス的單位／活動消息；這是你自己的媒體記憶，不代表成員認得你或你曾到場。':null;
  const animeExpoMemoryText=ANIME_EXPO_RESPONSES.has(echo.response)&&(echo.id===ANIME_EXPO_NOTICE||echo.id===ANIME_EXPO_REPORT)?(echo.id===ANIME_EXPO_NOTICE?'你在'+echo.observed+'讀過洛杉磯Anime Expo的官方暫定名單或會前行程；展會票不是演唱會票，演出安排仍可變。':'你在'+echo.observed+'讀過洛杉磯Anime Expo的兩類事後報道；展會估計人流和一位到場者故事不是同一種證據。'):null;
  const electionAppealMemoryText=ELECTION_APPEAL_RESPONSES.has(echo.response)&&echo.id===ELECTION_APPEAL_MOMENT?(echo.response==='election-appeal-access-check'?'你在'+echo.observed+'核對過2010年官方配信方式：1MB串流、不提供下載；沒有把查閱當作成功觀看。':echo.response==='election-appeal-save-date'?'你在'+echo.observed+'只保存了5月19日公告日期，日後仍可按自己的步調認識當時名單。':'你在'+echo.observed+'讀過5月19日四人配信名單；米沢瑠美的隊伍字樣按原頁保留，關係仍未解。'):null;
  const kamikyokutachiMemoryText=KAMIKYOKUTACHI_RESPONSES.has(echo.response)&&echo.id===KAMIKYOKUTACHI_ID?(echo.response==='kamikyokutachi-editions-compare'?'你在'+echo.observed+'比較過《神曲たち》官方目錄列出的兩個版別；這只記錄你的查閱，不表示購買、持有或任何店舖有貨。':echo.response==='kamikyokutachi-save-date'?'你在'+echo.observed+'保存了《神曲たち》的發售日、報道日與週榜期，不代表自己曾聽過或買過。':'你在'+echo.observed+'讀過ORICON對《神曲たち》專輯週榜第一的報道；29.5萬枚是初週作品銷量，不是買家或粉絲數。'):null;
  const skeExclusiveMemoryText=SKE_EXCLUSIVE_RESPONSES.has(echo.response)&&echo.id===SKE_EXCLUSIVE_MOMENT?(echo.response==='ske-exclusive-arc-compare'?'你在'+echo.observed+'把2008《大声ダイヤモンド》的回顧和2015松井珠理奈公開宣布SKE48專任方向接到自己的閱讀時間線；它們是兩個時點，不是因果。':echo.response==='ske-exclusive-headline-save'?'你在'+echo.observed+'只保存了一則公開發言日期，當時仍按自己的步調決定要不要繼續看。':'你在'+echo.observed+'讀過ORICON對公開電台發言的報道；正式解除兼任日期當時仍未定，這段記憶不證明你收聽直播或出席任何活動。'):null;
  const oriconAnnualMemoryText=ORICON_ANNUAL_RESPONSES.has(echo.response)&&echo.id===ORICON_2010_ANNUAL_CHART?(echo.response==='oricon-annual-compare'?'你在'+echo.observed+'分清作品枚數、作品金額與歌手總額三個ORICON分類；榜期與單位不是獨立買家／粉絲數。':'你在'+echo.observed+'留意或保存過《Beginner》與「ヘビーローテーション」的年度榜消息，不表示購買、收聽或當時已是粉絲。'):null;
  const akiMatsuriMemoryText=AKI_MATSURI_RESPONSES.has(echo.response)&&AKI_MATSURI_MOMENTS.includes(echo.id as typeof AKI_MATSURI_MOMENTS[number])?(echo.id===AKI_MATSURI_DAY?'你在'+echo.observed+'讀過秋祭首日報道；回望的是你如何注意雨勢、《Beginner》與NMB48消息，不表示自己到過葛西臨海公園。':'你在'+echo.observed+'讀過WEBザテレビジョン回顧；記得的是自己的新聞接觸次序，不表示曾入場、收看現場或認識任何成員。'):null;
  const yakushijiMemoryText=YAKUSHIJI_RESPONSES.has(echo.response)&&YAKUSHIJI_MOMENTS.includes(echo.id as typeof YAKUSHIJI_MOMENTS[number])?(echo.id===YAKUSHIJI_DVD?'你在'+echo.observed+'讀過官方DVD目錄，後來記得自己如何把事前排期與事後確認分開；這不表示你購買或看過DVD。':'你在'+echo.observed+'讀過或保存過薬師寺奉納公演消息；回望時記得的是自己的學業／工時／家庭與消息安排，不是入會、抽選、周邊消費或現場出席。'):null;
  const memoryText=echo.response==='local-attend'?`你在${echo.observed}按當時生活空檔到なんば店試了歌詞小測。這是虛構玩家的地方回憶；官方公告沒有證明你的答題結果或有否領取贈品。`:echo.response==='local-check'?`你在${echo.observed}花時間核對幕張活動的券種和生活安排。這份回憶只記錄你的查詢，沒有證明你已有活動券、獲批假期或實際到場。`:echo.response==='local-plan'?`你在${echo.observed}替幕張行程預留交通、時間和空檔。這是遊戲中的計劃，不證明活動實際照公告舉行、你取得活動券或真的出發。`:echo.response==='broadcast-check'&&echo.id==='akb-2019-akbingo-finale'?`你在${echo.observed}核對《AKBINGO!》最終回的地方播出、官方服務與班表。記憶只代表整理過資訊，不表示已持會員、最終回上架、所在地可用或已觀看。`:echo.response==='broadcast-watch'&&echo.id==='akb-2019-akbingo-finale'?`你在${echo.observed}選擇按當時可用的合法途徑收看《AKBINGO!》最終回。這是虛構玩家自己的觀看記憶；不推定所有地域都有訊號或服務，也不代表每位粉絲都看過。`:echo.response==='fan-video-watch'&&echo.id==='akb-2013-kfc-fan-version-global-submissions'?`你在${echo.observed}按所在地當時可用的途徑看了「恋するフォーチュンクッキー FAN Ver.」。這只記錄自己的觀看選擇，不代表你參與製作或來源所報14個國家的其中之一。`:echo.response==='fan-video-share'&&echo.id==='akb-2013-kfc-fan-version-global-submissions'?`你在${echo.observed}把「恋するフォーチュンクッキー FAN Ver.」官方連結分享給身邊的人。這段回憶記錄你的選擇，不推定對方看過、回覆或認識任何真實參與者。`:echo.response==='member_focus'?`你在${echo.observed}從「${m.title}」中記下想多了解${focusedNames||'一位成員'}。這是你當時的興趣，不表示成員知道你的存在；現在可以留下一段回憶，也可以略過，讓生活繼續。`:echo.response==='attend'?`你在${echo.observed}按當時安排看了「${m.title}」。當年的工作班表與生活餘裕，成為這段回憶的一部分；這不表示成員知道你的存在。`:echo.response==='missed'?`你曾為「${m.title}」預留過期待，最後沒有成行。當時的生活安排由你自己承擔；錯過一晚不等於否定喜歡，如今也可以有新的步調。`:echo.response==='buy'?`你在${echo.observed}買下一張CD留作自己的紀念。如今工作、家人和生活可能已不同，收藏可以只是你人生的一小段。`:echo.response==='dance'?`你在${echo.observed}和身邊的人試跳了一段。後來再想起時，可能記得的是一起練習的午後，不是影片有沒有被看見。`:echo.response==='note'?`你在${echo.observed}只記下「${m.title}」這個標題，當時沒有花時間細讀。現在可以重新留意，也可以讓它繼續只是人生掠過的一則消息。`:`你在${echo.observed}花時間了解這段消息。如今工作、家人和生活可能已不同；同一份記憶，可以有新的感受。`;
  const nationalDvdMemoryText=echo.id===NATIONAL_DVD_PREORDER&&echo.response==="national-dvd-budget-check"?"你在"+echo.observed+"比較了國立公演DVD未稅標價與自己的生活安排；這沒有產生預約或訂單。":echo.id===NATIONAL_DVD_PREORDER&&echo.response==="national-dvd-defer"?"你在"+echo.observed+"選擇等普通版日期再決定，沒有預留商品或承諾購買。":echo.id===NATIONAL_DVD_PACKAGE&&echo.response==="national-dvd-package-compare"?"你在"+echo.observed+"核對了兩種封面與特典；影像相同，這不是持有商品或抽中推し生寫真的證明。":echo.id===NATIONAL_DVD_VENUE&&echo.response==="national-dvd-venue-check"?"你在"+echo.observed+"查看過會場限定版的地點、販售時間和回程風險；這沒有證明你持票、入場、買到或延誤回家。":echo.id===NATIONAL_DVD_VENUE&&echo.response==="national-dvd-defer"?"你在"+echo.observed+"選擇不追會場限定版，等普通版或不購入都可以；這沒有懲罰。":echo.id===NATIONAL_DVD_RELEASE&&echo.response==="national-dvd-model-purchase"?"你在"+echo.observed+"做了一次本作的DVD預算模型選擇，扣除6個遊戲生活單位。這不等於現實下單、付款、收貨或看過影像。":echo.id===NATIONAL_DVD_RELEASE&&echo.response==="national-dvd-release-pass"?"你在"+echo.observed+"選擇不購入國立公演DVD，保留時間與生活預算；這不會降低你的粉絲興趣。":null;
  const existingResolvedMemoryText=echo.response==='local-check'&&echo.id==='akb-2017-okinawa-election-cancellation-notice'?`你在${echo.observed}回看沖繩總選戶外活動取消後的退款與替代觀看公告。這段記憶只代表你整理過資訊，不表示你當年持票、買旅行、收到退款或抽中劇場觀看。`:memoryText;
  const kokoroMemoryText=echo.id===KOKORO_STAFF&&echo.response==='kokoro-staff-read'?'你在'+echo.observed+'讀過STAFF Ver.製作公告；這不代表你看過影片或認識任何參與者。':echo.id===KOKORO_STAFF&&echo.response==='kokoro-staff-dance'?'你在'+echo.observed+'按自己的節奏試跳了一段，沒有上傳也留下了私人回憶。':echo.id===KOKORO_STAFF&&echo.response==='kokoro-staff-pass'?'你在'+echo.observed+'選擇略過影片，把時間留給當時生活。':echo.id===KOKORO_AWARD&&echo.response==='kokoro-award-terms-check'?'你在'+echo.observed+'查看過徵件索引與截止日期；這不是投稿、資格或入選紀錄。':echo.id===KOKORO_AWARD&&echo.response==='kokoro-award-project-plan'?'你在'+echo.observed+'寫下一個短片構想；沒有替同伴同意或影片公開作假設。':echo.id===KOKORO_AWARD&&echo.response==='kokoro-award-pass'?'你在'+echo.observed+'選擇不參加Video Award；沒有錯過懲罰。':echo.id===KOKORO_FIRST_WEEK&&echo.response==='kokoro-chart-read'?'你在'+echo.observed+'讀到首週榜單，分清銷量枚數和買家人數。':echo.id===KOKORO_FIRST_WEEK&&echo.response==='kokoro-chart-note'?'你在'+echo.observed+'只留下一筆初週數字，沒有因此購買商品。':echo.id===KOKORO_FIRST_WEEK&&echo.response==='kokoro-chart-pass'?'你在'+echo.observed+'略過銷量消息，興趣不因此受罰。':null;
  const electionMemoryText=echo.id===ELECTION_CANDIDACY&&echo.response==="election-candidate-read"?"你在"+echo.observed+"查看過成員自行立候補的規則；這沒有替任何成員報名。":echo.id===ELECTION_CANDIDATE_COUNT&&echo.response==="election-count-note"?"你在"+echo.observed+"記下296名候選與80個名次的官方快照，沒有把它當成完整在籍名冊。":echo.id===ELECTION_VOTE_WINDOW&&echo.response==="election-route-check"?"你在"+echo.observed+"花時間查看投票入口與資格；這不證明你符合資格、付款或投過任何一票。":echo.id===ELECTION_VOTE_WINDOW&&echo.response==="election-route-defer"?"你在"+echo.observed+"選擇不核對投票入口；沒投票不會抹去你對AKB48的興趣。":echo.id===ELECTION_BROADCAST&&echo.response==="election-broadcast-check"?"你在"+echo.observed+"核對播送時段和自己的班表；這沒有證明所在地訊號可用或你實際收看。":echo.id===ELECTION_BROADCAST&&echo.response==="election-broadcast-defer"?"你在"+echo.observed+"把晚間留給其他生活安排，之後讀摘要或完全略過都成立。":echo.id===ELECTION_HAKATA&&echo.response==="election-hakata-check"?"你在"+echo.observed+"讀過福岡CAFE&SHOP HAKATA的觀戰計劃；這沒有證明你住在福岡、抽到整理券、入場或看到開票。":echo.id===ELECTION_HAKATA&&echo.response==="election-hakata-pass"?"你在"+echo.observed+"選擇不追福岡店內觀戰；一個地方公告不代表所有粉絲都有相同活動。":echo.id===ELECTION_2014_RESULTS&&echo.response==="election-results-note"?"你在"+echo.observed+"記下前三名與票數口徑；總票數不是獨立粉絲人數，也不能估算你的個人影響。":echo.id===ELECTION_2014_RESULTS&&echo.response==="election-speech-note"?"你在"+echo.observed+"保存渡辺麻友得獎發言的媒體摘要；這是公開舞台內容，不是對玩家的私人回應。":echo.id===ELECTION_2014_RESULTS&&echo.response==="election-results-brief"?"你在"+echo.observed+"只讀了結果摘要，沒有展開完整演說或票數；以後仍可以再看。":echo.id===ELECTION_PENNANT&&echo.response==="election-points-compare"?"你在"+echo.observed+"把個人選舉榜和隊伍ペナントレース分項分開比較；這不是賽季最終排名。":echo.id===ELECTION_PENNANT&&echo.response==="election-points-note"?"你在"+echo.observed+"只記下部分隊伍勝點，無需追完整榜單或改變自己的應援方式。":null;
  const resolvedMemoryText=kokoroMemoryText??electionMemoryText??nationalDvdMemoryText??existingResolvedMemoryText;
  return pending(s,'akb_echo',`後來再想起：${m.title}`,streamMemoryText??chocoloveMemoryText??team8MemoryText??tourMemoryText??skeProjectMemoryText??nemousuMemoryText??theater1000MemoryText??teamBBeijingMemoryText??teamBReportMemoryText??regionalTvMemoryText??budokanMemoryText??kagekidanMemoryText??maedaDomeMemoryText??frenchKissMemoryText??animeExpoMemoryText??electionAppealMemoryText??kamikyokutachiMemoryText??skeExclusiveMemoryText??oriconAnnualMemoryText??recordAwardMemoryText??akiMatsuriMemoryText??yakushijiMemoryText??resolvedMemoryText,[
    o('akb-echo','留一點時間回想','保留那次接觸，讓它連到現在；不改寫當年的選擇。',{type:'echo',id:echo.id},0,1),
    o('akb-echo-skip','知道那是走過的一段，繼續現在的生活','可以懷念，也可以不再深入，沒有退坑懲罰。',{type:'close'}),
  ],[`回響來自實際個人記憶 ${echo.observed}`],{moment:m.id,echo:echo.id});
}
function recordEventOutcome(s:State,b:Booking,response:'attend'|'missed',recollection?:string):void {
  const p=b.pool;if(!p.moment)return;
  for(const memory of s.akb!.memories)if(memory.id===p.moment&&memory.response==='plan')memory.echoed=true;
  s.akb!.memories.push({id:p.moment,observed:b.eventDate??s.date,response,echoed:false,...(recollection?{recollection}:{})});
}
const PROJECTS=[
  {id:'setlist',title:'整理自己的歌單與公演筆記',text:'用自己的文字記下喜歡的舞台安排；不用分享影音或歌詞。',time:3,cost:0},
  {id:'letter',title:'寫一封應援信的草稿',text:'想想想傳達甚麼，不假設成員一定收到、回覆或認得你。',time:2,cost:0},
  {id:'birthday',title:'和虛構飯友商量生誕應援',text:'先討論分工、預算上限與各自能投入的時間；這只是粉絲企劃，不保證被官方採用。',time:4,cost:4},
  {id:'language',title:'練習讀懂官方日文公告',text:'把想了解的演出用語變成語言練習；興趣與技能可以互相影響。',time:4,cost:0},
  {id:'travel-note',title:'整理下一次遠征的預算筆記',text:'比較交通、住宿與工作安排；做筆記不等於訂好車票或保證請假。',time:3,cost:0},
] as const;
/** A confirmed individual session can interrupt the monthly diary on its actual day. */
export function personalBookingDay(s:State):string|undefined {
  if(!hasStoryJournal(s.version)||!s.annual)return;
  const day=s.akb?.booking?.eventDate?.slice(0,10);
  return day && /^\d{4}-\d{2}-\d{2}$/.test(day)?day:undefined;
}

export function nextAkbPending(s:State):Pending|null {
  const a=s.akb;if(!a)return null;
  if(a.scheduled&&s.date>=(a.scheduled.resultDate??a.scheduled.submitAt)){
    const scheduled=a.scheduled;a.scheduled=null;const count=scheduled.phase?scheduled.count:Math.min(scheduled.count,poolCapacity(s,scheduled.pool));
    if(!scheduled.phase&&count<scheduled.count)note(s,`原先安排${scheduled.count}場，執行時生活容量只容許${count}場；沒有補造請假。`,'mixed');
    return settleDraw(s,scheduled.pool,count,scheduled.submitAt,scheduled.dates?.slice(0,count),{phase:scheduled.phase,waitlistRegistered:scheduled.waitlistRegistered,resultDate:scheduled.resultDate});
  }
  if(a.booking){
    if(s.date.slice(0,7)>a.booking.pool.eventMonth){const missed=a.booking;a.missed.push(missed.pool.id);recordEventOutcome(s,missed,'missed');note(s,'行程月份已過，這次沒有成行。已付票費保留為實際支出，不補造現場記憶。');a.booking=null;}
    else if(s.date.slice(0,7)===a.booking.pool.eventMonth && s.date>=(personalBookingDay(s)??s.date))return attendance(s,a.booking);
  }
  const unresolved=a.draws.find(d=>!d.resolved);if(unresolved)return offer(s,unresolved);
  if(!canEncounterAkb(s))return null;
  const deferredStream=a.memories.find(memory=>memory.id==='budokan-hulu-streams-20'&&memory.response==='stream-defer'&&!memory.echoed);
  const streamMoment=deferredStream?akbMoment(deferredStream.id):undefined;
  if(deferredStream&&streamMoment?.closes){
    if(s.date>streamMoment.closes)deferredStream.echoed=true;
    else if(months(deferredStream.observed,s.date)>=1){deferredStream.echoed=true;return news(s,streamMoment);}
  }
  const deferred=a.deferredMemberRosters?.find(d=>{
    const moment=akbMoment(d.momentId);
    const roster=moment?rosterConfigFor(moment):undefined;
    return !!roster&&s.date>d.deferredAt&&s.date<=roster.selectableThrough&&s.fan.interest>=Math.max(AKB_RULES.memberSuggestionWideThreshold,d.interestAtDeferral)&&a.memories.length>d.memoryCountAtDeferral;
  });
  if(deferred){const moment=akbMoment(deferred.momentId)!;return deferredMemberRosterPending(s,moment);}
  const currentNews=AKB_MOMENTS.filter(x=>x.available<=s.date&&x.available>=s.origin.birthDate&&daysSince(x.available,s.date)<=AKB_RULES.newsWindowDays&&!a.seen.includes(x.id)&&momentReachable(s,x));
  const milestone=currentNews.find(x=>x.id===DECEMBER_2026_ANNOUNCEMENT||x.id===DECEMBER_2026_RECOLLECTION)
    ?? currentNews.find(x=>x.kind==='election'||x.kind==='anniversary');
  // The full public calendar is recorded independently. Personal encounters leave room
  // for work, school and family between headlines, even during busy release years.
  const newsGap = s.fan.active ? 3 : 5;
  const readyForNews = !s.annual || !s.last.personalHeadline || months(s.last.personalHeadline,s.date) >= newsGap;
  if(milestone && (readyForNews || milestone.id===DECEMBER_2026_RECOLLECTION)){
    a.seen.push(milestone.id);
    if(milestone.exposureChance===undefined||draw(s.rng,`akb.exposure:${milestone.id}`)<milestone.exposureChance)return news(s,milestone);
  }
  // Time-limited live plans must not disappear behind ordinary news in a dense month.
  const special=AKB_MOMENTS.find(m=>m.mode==='plan'&&s.date>=(m.opens??m.available)&&(m.closes?s.date<=m.closes:s.date<m.date.slice(0,7)+'-01')&&!a.seen.includes(m.id)&&!a.draws.some(d=>d.pool.id===m.id));
  if(special&&s.fan.active&&canPlanConcert(s,special)&&!a.booking&&!a.scheduled){
    const p=concertPool(s,special);if(p.eventMonth<=SIMULATION_END.slice(0,7)){a.seen.push(special.id);a.lastPlan=s.date;return lotteryPending(s,p);}
  }
  if (!readyForNews) return null;
  const attendedEcho=a.memories.find(x=>!x.echoed&&(x.response==='attend'||x.response==='missed')&&months(x.observed,s.date)>=AKB_RULES.echoMonths);
  if(attendedEcho)return memoryEcho(s,attendedEcho);
  // Keep delayed personal callbacks from being starved by a steady stream of current headlines.
  const echo=a.memories.find(x=>!x.echoed&&months(x.observed,s.date)>=AKB_RULES.echoMonths);
  if(echo)return memoryEcho(s,echo);
  // Public election, anniversary and plan announcements are easy to lose among same-period updates.
  const remainingNews=currentNews.filter(x=>!a.seen.includes(x.id));
  const m=remainingNews.find(x=>x.kind==='election'||x.kind==='anniversary'||x.mode==='plan')??remainingNews[0];
  if(m){a.seen.push(m.id);if(m.exposureChance!==undefined&&draw(s.rng,`akb.exposure:${m.id}`)>=m.exposureChance)return null;return news(s,m);}
  if(!special&&s.fan.active&&age(s)>=18&&!a.booking&&!a.scheduled&&(!a.lastPlan||months(a.lastPlan,s.date)>=AKB_RULES.planningCooldown)){
    const p=theaterPool(s);if(p.eventMonth<=SIMULATION_END.slice(0,7)){a.lastPlan=s.date;return lotteryPending(s,p);}
  }
  if(s.fan.aware&&(!a.lastProject||months(a.lastProject,s.date)>=12)){
    a.lastProject=s.date;const p=PROJECTS[Math.floor(draw(s.rng,'akb.project')*PROJECTS.length)];
    return pending(s,'akb_project',p.title,p.text,[o('akb-project','留一點時間做這件事','保存這段應援／練習經歷；不會增加真實成員私人好感。',{type:'project',id:p.id},p.cost,p.time),o('akb-project-skip','今次先不接更多安排','保留興趣與原有生活，不強迫成為應援委員或創作者。',{type:'close'})],['虛構粉絲日常，可與其他工作、家庭及興趣交錯']);
  }
  return null;
}
// Called after the engine validates and debits the selected choice exactly once.
function settleDraw(s:State,p:Pool,count:number,appliedAt:string,selectedDates?:string[],metadata:{phase?:'primary'|'waitlist';waitlistRegistered?:boolean;resultDate?:string}={}):Pending {
  const dates=p.schedule?(selectedDates?[...selectedDates]:p.schedule.slice(0,Math.min(count,p.schedule.length))):undefined;
  const stage=metadata.phase?`:${metadata.phase}`:'';
  const wonDates=dates?.filter(date=>draw(s.rng,`akb.draw:${p.id}${stage}:${date}`)<p.chance);
  const wins=wonDates?wonDates.length:Array.from({length:count},()=>draw(s.rng,`akb.draw:${p.id}${stage}`)<p.chance).filter(Boolean).length;
  const d:DrawRecord={pool:structuredClone(p),appliedAt,count,wins,resolved:false,status:wins?'offered':'lost',...(wonDates?{wonDates}:{}),...(dates?{selectedDates:[...dates]}:{}),...metadata};s.akb!.draws.push(d);
  note(s,`${p.title}：${count?`申請${count}場，${wins?'有中籤機會可考慮':'這輪未中籤'}`:'這次沒有可送出的申請'}。`,wins?'positive':count?'negative':'neutral',['只花整理時間，未扣票費；機率為遊戲假設',...(p.id===KASHIWAGI_2016_FIRST_TOUR?[`本次${metadata.phase==='waitlist'?'候補二次':'初回'}遊戲抽選排在${metadata.resultDate??s.date}，仍不代表歷史官方結果`]:[])],p.sources);
  return offer(s,d);
}
export function applyAkbAction(s:State,c:Choice):Pending|null {
  const e=c.effect.akb,a=s.akb;if(!e||!a)return null;
  if(e.type==='member_roster'){
    const m=akbMoment(e.momentId);
    if(!m||!rosterConfigFor(m))throw new Error('缺少事件限定成員名單');
    const deferred=a.deferredMemberRosters??(a.deferredMemberRosters=[]);
    if(e.response==='open'){
      const wasDeferred=deferred.some(item=>item.momentId===m.id);
      a.deferredMemberRosters=deferred.filter(item=>item.momentId!==m.id);
      return memberRosterPending(s,m,wasDeferred);
    }
    if(e.response==='defer'){
      const item={momentId:m.id,deferredAt:s.date,interestAtDeferral:s.fan.interest,memoryCountAtDeferral:a.memories.length};
      const i=deferred.findIndex(row=>row.momentId===m.id);if(i<0)deferred.push(item);else deferred[i]=item;
      note(s,'你決定先不急著選；日後再次接觸AKB、熟悉度提高時，這份初日名單仍可在期限內重看。','neutral',['延後提示門檻與期限是遊戲設計假設'],m.sources);
      return null;
    }
    a.deferredMemberRosters=deferred.filter(item=>item.momentId!==m.id);
    note(s,'你暫時不從這份名單選擇任何成員；生活仍可照自己的方向前進。','neutral',['官方名單保留作歷史背景；玩家可以不選'],m.sources);
    return null;
  }
  if(e.type==='react'){
    const m=akbMoment(e.id)!;
    const streamDefer=e.response==='stream-defer';
    const streamPurchase=e.response==='stream-pass'||e.response.startsWith('stream-single:');
    const deferredStream=streamDefer||streamPurchase?a.memories.find(memory=>memory.id===e.id&&memory.response==='stream-defer'):undefined;
    const passiveInterestChoice=(e.id===TEAM8_FIRST_ANNIVERSARY&&TEAM8_ANNIVERSARY_PASSIVE_RESPONSES.has(e.response))||(e.id===SIXTEENTH_ANNIVERSARY_REVEAL&&SIXTEENTH_REVEAL_PASSIVE_RESPONSES.has(e.response))||(e.id===ELECTION_VOTE_WINDOW&&ELECTION_PASSIVE_RESPONSES.has(e.response))||((e.id===KOKORO_STAFF||e.id===KOKORO_AWARD||e.id===KOKORO_FIRST_WEEK)&&KOKORO_PASSIVE_RESPONSES.has(e.response))||(e.id===HEART_ELEKI_FIRST_PERFORMANCE&&HEART_ELEKI_PASSIVE_RESPONSES.has(e.response))||(e.id===SAYONARA_CRAWL_FIRST_LINEUP&&SAYONARA_CRAWL_PASSIVE_RESPONSES.has(e.response))||(e.id===TEAM8_PROJECT_ANNOUNCEMENT&&TEAM8_PROJECT_PASSIVE_RESPONSES.has(e.response))||(CENTER_EXAM_MOMENTS.includes(e.id as typeof CENTER_EXAM_MOMENTS[number])&&CENTER_EXAM_PASSIVE_RESPONSES.has(e.response))||(e.id===TEACHER_SALES_RECORD&&TEACHER_SALES_PASSIVE_RESPONSES.has(e.response))||([ORICON_2018_HALF,ORICON_2018_ANNUAL].includes(e.id)&&ORICON_2018_CHART_PASSIVE_RESPONSES.has(e.response))||([IDOL_SHUGYO_NOTICE,IDOL_SHUGYO_FIRST_DAY].includes(e.id)&&IDOL_SHUGYO_PASSIVE_RESPONSES.has(e.response))||(THEATER13_MOMENTS.includes(e.id as typeof THEATER13_MOMENTS[number])&&THEATER13_PASSIVE_RESPONSES.has(e.response))||(STAGE_HANDOVER_MOMENTS.includes(e.id as typeof STAGE_HANDOVER_MOMENTS[number])&&STAGE_HANDOVER_PASSIVE_RESPONSES.has(e.response))||(REQUEST_HOUR_MOMENTS.includes(e.id as typeof REQUEST_HOUR_MOMENTS[number])&&REQUEST_HOUR_PASSIVE_RESPONSES.has(e.response))||(e.id===TAKAHASHI_GRADUATION_VIDEO_RELEASE&&TAKAHASHI_VIDEO_PASSIVE_RESPONSES.has(e.response))||((e.id===KFC_ELECTION_FINAL||e.id===KFC_32ND_SINGLE_RELEASE)&&KFC_LINEUP_PASSIVE_RESPONSES.has(e.response))||(THEATER8_MOMENTS.includes(e.id as typeof THEATER8_MOMENTS[number])&&THEATER8_PASSIVE_RESPONSES.has(e.response));
    if(e.response!=='ignore'){
      s.fan.aware=true;s.fan.encounters++;
      if(!streamDefer&&!passiveInterestChoice)s.fan.interest=clamp(s.fan.interest+(e.response==='note'?AKB_RULES.quickNoteInterest:e.response==='tour-check'||e.response==='regional-tv-check'||e.response==='regional-tv-followup-read'||e.response==='team-b-report-read'||e.response==='team-b-beijing-headline-read'||e.response==='team-b-beijing-headline-save'||e.response==='team-b-beijing-detail-read'||e.response==='theater-1000-report-read'||e.response==='theater-1000-save'||e.response==='ske-project-read'||e.response==='ske-project-save'||e.response==='nemousu-preview-read'||e.response==='nemousu-access-check'||e.response==='nemousu-dvd-read'||e.response==='nemousu-dvd-save'||e.response==='election-read'||e.response==='election-save'||e.response==='river-report-read'||e.response==='river-report-save'||e.response==='river-tour-read'||e.response==='river-tour-save'||e.response==='paris-expo-report-read'||e.response==='paris-expo-report-save'||KAGEKIDAN_RESPONSES.has(e.response)||BUDOKAN_RESPONSES.has(e.response)||TEAM_ROLLOUT_RESPONSES.has(e.response)||TEAM_OSAKA_RESPONSES.has(e.response)||JUNE2006_RESPONSES.has(e.response)||UEMURA_RESPONSES.has(e.response)||TEAM_K_OPENING_RESPONSES.has(e.response)||TEAM_K_FINALE_RESPONSES.has(e.response)||HANAYASHIKI_RESPONSES.has(e.response)||REGIONAL_TOUR_RESPONSES.has(e.response)||ANISON_RESPONSES.has(e.response)||(REQHOUR_RESPONSES.has(e.response)&&!REQHOUR_PURCHASES.has(e.response))||KOHAKU_RESPONSES.has(e.response)||HEAVY_RESPONSES.has(e.response)||JANKEN_RESPONSES.has(e.response)||CHANCE_RESPONSES.has(e.response)||RADIO_RESPONSES.has(e.response)||AKB600SEC_RESPONSES.has(e.response)||HONG_KONG_ELECTION_RESPONSES.has(e.response)||NMB_THEATER_RESPONSES.has(e.response)||TEAM8_OKINAWA_RESPONSES.has(e.response)||TEAM8_ANNIVERSARY_ACTIVE_RESPONSES.has(e.response)||SIXTEENTH_REVEAL_ACTIVE_RESPONSES.has(e.response)||DRAFT3_RESPONSES.has(e.response)||NAEBA_RESPONSES.has(e.response)||ASIA_FESTIVAL_RESPONSES.has(e.response)||BEGINNER_PV_RESPONSES.has(e.response)||UZA_FUKUOKA_RESPONSES.has(e.response)||NAGAOKA_RESPONSES.has(e.response)||DAREKA_RESPONSES.has(e.response)||BINGO_SHIBUYA_RESPONSES.has(e.response)||AKBINGO_2008_RESPONSES.has(e.response)||TEAM_B_WAITING_RESPONSES.has(e.response)||YAKUSHIJI_RESPONSES.has(e.response)||AKI_MATSURI_RESPONSES.has(e.response)||MAEDA_DOME_RESPONSES.has(e.response)||FRENCH_KISS_RESPONSES.has(e.response)||ANIME_EXPO_RESPONSES.has(e.response)||ELECTION_APPEAL_RESPONSES.has(e.response)||KAMIKYOKUTACHI_RESPONSES.has(e.response)||SKE_EXCLUSIVE_RESPONSES.has(e.response)||ORICON_ANNUAL_RESPONSES.has(e.response)||RECORD_AWARD_RESPONSES.has(e.response)||SEIBU_DOME_RESPONSES.has(e.response)||ELECTION_RESPONSES.has(e.response)||KOKORO_RESPONSES.has(e.response)||HEART_ELEKI_ACTIVE_RESPONSES.has(e.response)||SAYONARA_CRAWL_ACTIVE_RESPONSES.has(e.response)||TEAM8_PROJECT_ACTIVE_RESPONSES.has(e.response)||KFC_LINEUP_ACTIVE_RESPONSES.has(e.response)||CENTER_EXAM_ACTIVE_RESPONSES.has(e.response)||TEACHER_SALES_ACTIVE_RESPONSES.has(e.response)||ORICON_2018_CHART_ACTIVE_RESPONSES.has(e.response)||IDOL_SHUGYO_ACTIVE_RESPONSES.has(e.response)||THEATER13_ACTIVE_RESPONSES.has(e.response)||THEATER8_ACTIVE_RESPONSES.has(e.response)||KASHIWAGI_SOLO_RESPONSES.has(e.response)||e.response==='chocolove-defer'||e.response==='chocolove-report-read'||e.response==='chocolove-stream-check'||e.response==='women-only-check'||e.response==='women-only-defer'||e.response==='women-only-result-plan'||e.response==='women-only-contingency-check'||e.response==='women-only-recap-read'||e.response==='women-only-sl-check'||e.response==='women-only-media-read'||e.response==='seifuku-report-read'||e.response==='seifuku-release-check'||e.response.startsWith('team8-route-check:')?3:6));
      if(streamDefer||streamPurchase){
        if(deferredStream){deferredStream.observed=s.date;deferredStream.response=e.response;deferredStream.echoed=false;}
        else a.memories.push({id:e.id,observed:s.date,response:e.response,echoed:false});
      }else a.memories.push({id:e.id,observed:s.date,response:e.response,echoed:false});
      if(e.response==='buy')a.cds.push(e.id);
      if(e.response==='national-dvd-model-purchase'){a.modeledBudgetChoices??=[];if(!a.modeledBudgetChoices.includes('akb-2014-national-stadium-dvd'))a.modeledBudgetChoices.push('akb-2014-national-stadium-dvd');}
    }
    if (m.id === DECEMBER_2026_ANNOUNCEMENT || m.id === DECEMBER_2026_RECOLLECTION) {
      if (e.response !== 'ignore') {
        const entry = m.id === DECEMBER_2026_RECOLLECTION ? '你又翻開了關於16期生十周年公演的那頁手帳，在旁邊寫下自己的感想。'
          : e.response === 'note' ? '你在日曆上圈起12:30和18:30，比較兩個開演時間與自己的安排。'
          : '你在手帳寫下公告上的名字：黒須遥香、長友彩海、武藤小麟、山内瑞葵、山根涼羽。';
        note(s, entry, 'positive', ['個人閱讀與筆記'], m.sources);
      }
      return null;
    }
    if(THEATER8_MOMENTS.includes(e.id as typeof THEATER8_MOMENTS[number])&&THEATER8_RESPONSES.has(e.response)){
      const passive=THEATER8_PASSIVE_RESPONSES.has(e.response);
      const priorAnniversary=a.memories.some(memory=>memory.id===THEATER8_ANNIVERSARY_REPORT&&memory.observed<s.date&&THEATER8_RECALL_RESPONSES.has(memory.response));
      const text=e.id===THEATER8_ANNIVERSARY_REPORT
        ?'你讀到2013年12月8日劇場八周年報道：76名正規成員與10名研究生的報道數字、期別曲目由15期接至1期，以及最後的「桜の花びらたち」。官方保存日程列出的預定開演時間有17:00與18:00兩種；實際時間不確定。這是閱讀回憶，不是出席或觀看證明。'
        :e.response==='theater8-archive-check'?'你在2021年查閱了官方復刻配信公告。'+(priorAnniversary?'你曾在2013年保存或閱讀這段劇場報道，現在把它和八年後的月額回放窗口接成個人記憶。':'如果你此時才認識AKB48，這可以是你第一次回看2013年的公演資料。')+' 查詢不代表已有月額會員、服務可用、付款或實際觀看。':e.response==='theater8-archive-save'?'你保存了2021年11月30日至12月12日的官方回放窗口；這不代表你已有DMM會員或看過影片。':e.response==='theater8-archive-pass'?'你略過這次限期回放消息；不會因此失去興趣或被記成退坑。':e.response==='theater8-report-save'?'你免費保存了公演後報道，保留17:00／18:00預定時間差異，不推定當天行程。':'你略過公演細節；AKB48的歷史照常發生，你仍可把時間留給其他生活。';
      note(s,text+' '+theater8LifeCue(s,e.id===THEATER8_DMM_REVIVAL),passive?'neutral':'positive',passive?['免費保存／略過不增加隱藏興趣；不推定入場、付費或觀看']:['只記玩家讀取公開報道或核對回放公告；不推定票務、會員、服務資格、付款、觀看或成員私人回應'],m.sources);
      if(e.response==='theater8-report-pass'||e.response==='theater8-archive-pass'){const memory=a.memories[a.memories.length-1];if(memory?.id===e.id)memory.echoed=true;}
      return null;
    }
    if(TEAM8_PROJECT_RESPONSES.has(e.response)&&e.id===TEAM8_PROJECT_ANNOUNCEMENT){
      const passive=TEAM8_PROJECT_PASSIVE_RESPONSES.has(e.response);
      const text=e.response==='team8-project-read'?'你讀了AKB48 × TOYOTA Team 8企劃及公開甄選條件，並把按居住都道府縣招募、「会いに行くアイドル」與東京日常練習要求記下。這不代表你本人符合資格或報名，也沒有推定任何成員入選。':e.response==='team8-project-watch'?'你把Team 8首批名單留作稍後再看；尚未選定推し，也沒有自動把家鄉配給任何成員。':'你略過了Team 8招募消息；沒有興趣懲罰，日後仍可從4月公開名單或其他AKB事件開始。';
      note(s,text,passive?'neutral':'positive',passive?['免費延期／略過不改隱藏興趣；不推定申請或接觸']:['僅記錄官方公開企劃與甄選條款；不推定玩家申請、資格或入選'],m.sources);return null;
    }
    if(TEAM8_ANNIVERSARY_RESPONSES.has(e.response)&&e.id===TEAM8_FIRST_ANNIVERSARY){
      const passive=TEAM8_ANNIVERSARY_PASSIVE_RESPONSES.has(e.response);
      const text=e.response==='team8-anniversary-read'?'你讀了Team 8官方的一周年公演回顧：報道記載4月3日在TOKYO DOME CITY HALL舉行，並稱47名成員聚首、約2,000名觀眾。這是官方對活動的記述，不代表你曾在場。':e.response==='team8-anniversary-note'?'你把福岡新代表吉田華恋在這場公演首次公開登台，以及演唱「ロマンスかくれんぼ」的報道留作記憶；不由公開作品推測私人性格或回應。':e.response==='team8-anniversary-center-note'?'你把官方所列的小栗有以擔任「47の素敵な街へ」Center留作舞台資料；這不表示你曾到場或成員知道你的支持。':e.response==='team8-anniversary-save'?'你保存了Team 8一周年報道，日後可再讀；這只是消息提示，不等於購票、旅行或現場經歷。':'你略過了一周年報道，沒有興趣或錯過懲罰；日後仍可由沖繩二周年或其他事件認識Team 8。';
      note(s,text,passive?'neutral':'positive',passive?['免費保存／略過不改隱藏興趣；不推定接觸']:['只依Team 8官方一周年報告與福岡代表公告記錄公開活動；不推定玩家到場或成員私人反應'],m.sources);return null;
    }
    if(SIXTEENTH_REVEAL_RESPONSES.has(e.response)&&e.id===SIXTEENTH_ANNIVERSARY_REVEAL){
      const passive=SIXTEENTH_REVEAL_PASSIVE_RESPONSES.has(e.response);
      const text=e.response==='16th-reveal-report-read'?'你讀了ORICON對16期研究生首次公開的同期報道，記下19人、歌曲演出線索及團體成員消息；這只代表你讀過報道，不代表你在劇場或觀看直播。':e.response==='16th-reveal-taguchi-note'?'你把報道所列的「会いたかった」，以及田口愛佳獲選演出「渚のCHERRY」內前田敦子曾擔任Center的位置留作筆記；不推測她的私人感受或對玩家的回應。':e.response==='16th-reveal-sister-note'?'你把ORICON當時報道的武藤十夢與武藤小麟姊妹成員消息留作筆記；這是公開人物關係，不延伸成私人互動。':e.response==='16th-reveal-save'?'你保存了12月10日官方19人名單稍後回看的提示；沒有增加隱藏興趣或推定購買生寫真。':'你略過了首次公開報道；不扣興趣，也不影響日後從16期名單或其他AKB消息開始。';
      note(s,text,passive?'neutral':'positive',passive?['免費保存／略過不增加隱藏興趣；不推定到場']:['僅記錄ORICON同期報道的公開內容；不推定玩家出席、收看或成員私人回應'],m.sources);return null;
    }
    if(TEAM8_THIRD_RESPONSES.has(e.response)&&TEAM8_THIRD_MOMENTS.includes(e.id as typeof TEAM8_THIRD_MOMENTS[number])){
      const passive=TEAM8_THIRD_PASSIVE_RESPONSES.has(e.response);
      const prior=a.memories.some(memory=>memory.id!==e.id&&TEAM8_THIRD_MOMENTS.includes(memory.id as typeof TEAM8_THIRD_MOMENTS[number])&&TEAM8_THIRD_RECALL_RESPONSES.has(memory.response));
      const callback=prior?' 你之前讀過、比較過或保存過這條三周年消息；這次接回的是自己的閱讀次序，不補成申請、中選、出行或到場。':'';
      const text=e.id===TEAM8_THIRD_TICKET_NOTICE
        ?e.response==='team8-third-ticket-plan'?'你把申請期限、抽選結果日期與4月2日活動時段放在自己的班表／課表旁比較；沒有送出申請或得到官方抽選結果。':e.response==='team8-third-ticket-save'?'你保存了三周年前夜祭售票與限時攤位公告，日後可以再看；不代表申請、中選或負擔得起交通。':e.response==='team8-third-ticket-pass'?'你略過售票消息，沒有興趣或錯過懲罰。':'你讀了Team 8三周年前夜祭的官方售票公告，記下7,800円、每次最多兩張、超額才抽選，以及入場後隨機四區證與一小時攤位時限；官方未公布中選率或區域機率。'
        :e.id===TEAM8_THIRD_SSA_REPORT
          ?e.response==='team8-third-ssa-stage-note'?'你把官方回顧中的髙橋彩音與埼玉舞台線索記下；這是公開演出安排，不表示你在場或成員知道你的支持。':e.response==='team8-third-ssa-booth-note'?'你記下隨機區域參加證和一小時攤位限制；沒有自行推定區域機率，也沒有虛構抽中結果。':e.response==='team8-third-ssa-save'?'你保存了さいたまスーパーアリーナ回顧提示，暫時沒有改變隱藏興趣。':e.response==='team8-third-ssa-pass'?'你略過前夜祭回顧；可以把時間留給別的生活，不受錯過懲罰。':'你讀了Team 8官方的さいたまスーパーアリーナ三周年前夜祭回顧，記下報道所述的47人聚集和不同活動；這不代表你曾到場。'
          :e.response==='team8-third-theater-noda-note'?'你把官方回顧記載的野田陽菜乃自我介紹時落淚一幕留作舞台筆記；不由此推論私人性格或成員對玩家的回應。':e.response==='team8-third-theater-save'?'你保存了五位劇場初出演者的名單，之後可以選一位、延期或一直不選。':e.response==='team8-third-theater-pass'?'你略過五人名單，不扣興趣；過往成員仍可透過有來源的回顧被認識。':'你讀到官方對4月3日劇場三周年公演的回顧，記下野田陽菜乃、平野ひかる、髙橋彩香、寺田美咲、山田杏華五人首次登上AKB48劇場舞台，共演「7時12分の初恋」。';
      note(s,text+callback+team8ThirdLifeCue(s),passive?'neutral':'positive',['只按Team 8官方售票公告與兩篇事後回顧記錄公開資訊；不推定玩家申請、中選、購買、交通、請假、入場或成員私人回應'],m.sources);return null;
    }
    if(CENTER_EXAM_RESPONSES.has(e.response)&&CENTER_EXAM_MOMENTS.includes(e.id as typeof CENTER_EXAM_MOMENTS[number])){
      const passive=CENTER_EXAM_PASSIVE_RESPONSES.has(e.response);
      const prior=a.memories.some(memory=>memory.id!==e.id&&CENTER_EXAM_MOMENTS.includes(memory.id as typeof CENTER_EXAM_MOMENTS[number])&&!CENTER_EXAM_PASSIVE_RESPONSES.has(memory.response));
      const callback=prior?'你先前已讀過這條センター試験消息；這次把預告、成績或歌曲名單接成自己的追看順序，不代表曾觀看直播或購買作品。':'';
      const text=e.id===CENTER_EXAM_NOTICE
        ?e.response==='center-exam-notice-calendar'?'你把預定直播時間與自己的課表／班表並排；沒有代你取得平台、網絡或休假。':e.response==='center-exam-notice-save'?'你保存了3月15日成績發表預告，稍後再看也成立。':e.response==='center-exam-notice-pass'?'你略過直播預告，沒有興趣或錯過懲罰。':'你讀了官方預告：直播時間是21:00至21:45（予定），列名八人屬預定出演者，沒有用預告推定實際出席或玩家收看。'
        :e.id===CENTER_EXAM_RESULTS
          ?e.response==='center-exam-results-compare'?'你逐名對照日刊スポーツ報道的16人名單；這是成績選拔，不是粉絲投票，沒有推定所有成員或觀眾都看了直播。':e.response==='center-exam-results-save'?'你保存了結果報道入口，留待較有空時再整理。':e.response==='center-exam-results-pass'?'你略過成績排行，沒有扣興趣或產生未中選之類的虛構後果。':'你讀到同期報道所載向井地美音157／200分第一，以及岩立沙穂、柏木由紀135分並列第二；不採用口徑不一的考生總數。'
          :e.response==='center-exam-song-save'?'你保存了「君は僕の風」日文歌名與官方名單入口；以後可以再認識成員，也可以不選。':e.response==='center-exam-song-pass'?'你略過歌曲名單，沒有消費、播放或興趣懲罰。':'你讀了官方唱片名單，確認「君は僕の風」為センター試験選拔歌曲、向井地美音擔任Center；名單是公開作品關聯，不代表你曾購買或收聽。';
      note(s,text+callback+centerExamLifeCue(s),passive?'neutral':'positive',passive?['免費保存／略過不增加隱藏興趣；不推定直播觀看或購買']:['只按官方預告、同期結果報道及官方唱片目錄記錄；不推定玩家觀看、投票、購買或成員私人回應'],m.sources);return null;
    }
    if(TEACHER_SALES_RESPONSES.has(e.response)&&e.id===TEACHER_SALES_RECORD){
      const passive=TEACHER_SALES_PASSIVE_RESPONSES.has(e.response);
      const prior=a.memories.some(memory=>CENTER_EXAM_MOMENTS.includes(memory.id as typeof CENTER_EXAM_MOMENTS[number])&&!CENTER_EXAM_PASSIVE_RESPONSES.has(memory.response));
      const callback=prior?'你先前讀過センター試験或「君は僕の風」的公開消息；這次把歌曲名單與榜單報道連成自己的追看次序，並非當年購買或觀看證明。':'';
      const text=e.response==='teacher-sales-record-sequence'?'你把3月成績報道、5月30日單曲發行和6月5日ORICON榜單接成一條作品時間線；這仍是個人閱讀記憶。':e.response==='teacher-sales-record-discuss'?'你把歌曲名和榜單口徑寫成可分享的玩家筆記；這是虛構選擇，不代表當年粉絲圈有一致反應。':e.response==='teacher-sales-record-save'?'你保存了ORICON榜單文章入口，之後可回看首週統計範圍。':e.response==='teacher-sales-record-pass'?'你略過銷量話題，沒有興趣或錯過懲罰。':'你讀到ORICON記錄的1,661,038枚首週銷量、週榜第一、39作連續榜首、初週百萬連續第33作及累計第34作；唱片數字不等於獨立買家或粉絲人數。';
      note(s,text+callback+teacherSalesLifeCue(s),passive?'neutral':'positive',passive?['免費保存／略過不增加隱藏興趣；不推定購買或閱讀']:['數字依ORICON首週榜口徑；不推論買家數、個人購買或社會普遍討論'],m.sources);return null;
    }
    if(ORICON_2018_CHART_RESPONSES.has(e.response)&&[ORICON_2018_HALF,ORICON_2018_ANNUAL].includes(e.id)){
      const passive=ORICON_2018_CHART_PASSIVE_RESPONSES.has(e.response);
      const prior=a.memories.some(memory=>memory.id===ORICON_2018_HALF&&ORICON_2018_CHART_RECALL_RESPONSES.has(memory.response))||a.memories.some(memory=>memory.id===TEACHER_SALES_RECORD&&TEACHER_SALES_ACTIVE_RESPONSES.has(memory.response));
      const callback=e.id===ORICON_2018_ANNUAL&&prior?'你之前讀過或保存過年中榜單，現在把「連續第八年上半期第一但Top 2獨占告終」與年末Top 2紀錄放進自己的閱讀順序；這是玩家個人回望，不是當年即時知情證明。':'';
      const text=e.response==='oricon-half-read'?'你讀到ORICON公布的上半期單曲榜：AKB48「Teacher Teacher」第1、乃木坂46「シンクロニシティ」第2；連續八年年中第一延續，Top 2獨占則在今年終止。':e.response==='oricon-half-compare'?'你留下兩首歌的個人比較筆記；榜單位置與你的喜好分開記錄，也不代表其他粉絲的共同評價。':e.response==='oricon-half-save'?'你保存了ORICON上半期榜入口，保留第1位延續與Top 2變化兩個線索。':e.response==='oricon-half-pass'?'你略過年中榜單，沒有興趣或錯過懲罰。':e.response==='oricon-annual-read'?'你讀到年榜的「Teacher Teacher」第1、「センチメンタルトレイン」第2，以及AKB48連續第九年包辦年度單曲Top 2；唱片榜不等於個人購買或全體粉絲偏好。':e.response==='oricon-annual-dance-note'?'你記下ORICON年末回顧轉述柏木由紀談到「NO WAY MAN」舞蹈難度與反覆練習；這是公開工作話題，不是成員對玩家的私人回應。':e.response==='oricon-annual-save'?'你免費保存年度榜單與舞蹈回顧入口，稍後可以只看其中一個題目。':'你略過年度榜單，沒有興趣懲罰或固定推し後果。';
      note(s,text+callback+oricon2018ChartLifeCue(s),passive?'neutral':'positive',passive?['免費保存／略過不增加隱藏興趣；不推定購買或即時閱讀']:['依ORICON年中／年度榜單回顧；名次不是獨立買家、粉絲人數或全體偏好'],m.sources);return null;
    }
    if(IDOL_SHUGYO_RESPONSES.has(e.response)&&IDOL_SHUGYO_MOMENTS.includes(e.id as typeof IDOL_SHUGYO_MOMENTS[number])){
      const passive=IDOL_SHUGYO_PASSIVE_RESPONSES.has(e.response);
      const prior=a.memories.some(memory=>memory.id===IDOL_SHUGYO_NOTICE&&IDOL_SHUGYO_RECALL_RESPONSES.has(memory.response));
      const callback=e.id===IDOL_SHUGYO_FIRST_DAY&&prior?'你先前看過或保存過初日公告；現在把預定陣容更正和當日報道列出的實際16人名單連在自己的追看記憶裡，不代表曾申請、抽中或到場。':'';
      const text=e.response==='idol-shugyo-notice-read'?'你讀到官方4月29日公告：浅井七海因學業安排休演，由佐藤詩識代演。當時這仍是預定安排，實際演出以後續報道為準。':e.response==='idol-shugyo-ticket-terms'?'你記下當次票價、現金支付和入場權利限制；這是公告規則，不表示你符合資格、提交申請、抽中或購票。':e.response==='idol-shugyo-notice-save'?'你保存了初日公告，留待5月4日後再看實際演出報道。':e.response==='idol-shugyo-notice-pass'?'你略過初日公告，沒有興趣或錯過懲罰。':e.response==='idol-shugyo-stage-read'?'你讀到ORICON報道所列的16名實際出演者；預定名單與as-run名單分開保存，這不是完整在籍表。':e.response==='idol-shugyo-kashiwagi-note'?'你記下柏木由紀以製作人身份參與排練、曲目和造型安排的公開工作記錄，不推論私人性格或玩家與她有私下關係。':e.response==='idol-shugyo-yahagi-note'?'你記下矢作萌夏演唱唯一獨唱曲「虫のバラード」及報道轉述的合宿準備經過；沒有添加未經來源支持的成員台詞。':e.response==='idol-shugyo-stage-save'?'你保存了初日報道；16人日文名單可以自選一位、延期再選或略過。':'你略過初日公演回顧，沒有興趣或錯過懲罰。';
      note(s,text+callback+idolShugyoLifeCue(s),passive?'neutral':'positive',passive?['免費保存／略過不增加隱藏興趣；不推定購票或接觸']:['依官方公告與ORICON當日報道；不推定玩家申請、抽中、請假、赴場或成員私人回應'],m.sources);return null;
    }
    if(REQUEST_HOUR_RESPONSES.has(e.response)&&REQUEST_HOUR_MOMENTS.includes(e.id as typeof REQUEST_HOUR_MOMENTS[number])){
      const passive=REQUEST_HOUR_PASSIVE_RESPONSES.has(e.response);
      const priorVote=a.memories.some(memory=>memory.id===REQUEST_HOUR_VOTE_WINDOW&&['note','plan'].includes(memory.response));
      const callback=e.id===REQUEST_HOUR_RESULTS&&priorVote?'你先前讀過投票規則或留下個人預想；這段回響只記你的選擇，不表示你真的有資格、送出投票或影響名次。':'';
      const text=e.id===REQUEST_HOUR_VOTE_WINDOW?e.response==='note'?'你看到官方規則：投票對象是歌曲，期間11月27日至12月11日；會員入口、app Mail日本語音SIM等條款各有界線，沒有替你判定資格或投票。':e.response==='plan'?'你留下個人想聽的歌曲方向。這是玩家筆記，不是官方票、CD購買或候選歌數。':'你保存規則或略過，沒有消費與興趣懲罰。':e.id===REQUEST_HOUR_CINEMA?e.response==='listen'?'你讀到官方列出的四個影院直播時段與票價；場次供應、購票和實際觀看不作推定。':e.response==='plan'?'你把四場時間、票價與自己的工作／課業／照護和交通條件並排；沒有提交申請或付款。':'你不安排戲院行程，可以直接等榜單；沒有錯過懲罰。':e.response==='note'?'你讀到「47の素敵な街へ」第1、「ロマンティック病」第2及「センチメンタルトレイン」第3；Team 8首度奪冠以官方榜單與ORICON同期回顧為據。':'你把個人期待與已公布結果分開記錄；未曾投票、到場或看直播也能進入這條路線。';
      note(s,text+(callback?' '+callback:'')+requestHourModernLifeCue(s),passive?'neutral':'positive',passive?['免費保存／略過不增加隱藏興趣；不推定投票或觀看']:['官方投票規則、影院公告、官方Top100及同期ORICON；玩家筆記不代表實投或集體心情'],m.sources);return null;
    }    if(STAGE_HANDOVER_RESPONSES.has(e.response)&&STAGE_HANDOVER_MOMENTS.includes(e.id as typeof STAGE_HANDOVER_MOMENTS[number])){
      const passive=STAGE_HANDOVER_PASSIVE_RESPONSES.has(e.response);
      const priorMay=a.memories.some(memory=>memory.id===IDOL_SHUGYO_FIRST_DAY&&IDOL_SHUGYO_RECALL_RESPONSES.has(memory.response));
      const callback=e.id===STAGE_HANDOVER_STREAM_INDEX&&priorMay?'你在5月已讀過「アイドル修業中♡」初日；這次可由同一角色繼續記錄11月公演交接。這是你的追看筆記，不代表曾到場或成員知道你。':'';
      const text=e.id===STAGE_HANDOVER_ANNOUNCEMENT?(e.response==='note'?'你讀到官方公告：11月17日預定為「アイドル修業中」千秋樂，翌日11月18日研究生「パジャマドライブ」初日。兩個日期相連，但仍是公告安排。':e.response==='plan'?'你把兩個研究生公演分開放進個人追看清單；保留舊stage回憶與認識新stage可以同時成立。':'你選擇不在此刻安排；日期仍可日後再查。'):e.response==='listen'?'你看到AKB48官方NEWS索引列出的兩日配信標題；索引不等於平台成功交付、入場或本人觀看。':e.response==='plan'?'你保存官方配信索引作為稍後回看入口；沒有增加購票、請假或觀看紀錄。':'你沒有安排觀看或略過這段索引，沒有興趣與錯過懲罰。';
      note(s,text+(callback?' '+callback:'')+stageHandoverLifeCue(s),passive?'neutral':'positive',passive?['免費略過不改隱藏興趣；不推定觀看']:['官方公告與日期索引；只記玩家自己的閱讀／整理，不推定抽選、到場或配信成功'],m.sources);return null;
    }    if(THEATER13_RESPONSES.has(e.response)&&THEATER13_MOMENTS.includes(e.id as typeof THEATER13_MOMENTS[number])){
      const passive=THEATER13_PASSIVE_RESPONSES.has(e.response);
      const earlier=a.memories.some(memory=>memory.id!==e.id&&THEATER13_MOMENTS.includes(memory.id as typeof THEATER13_MOMENTS[number])&&THEATER13_RECALL_RESPONSES.has(memory.response));
      const yahagiMemory=s.akb?.memberFocus?.some(focus=>focus.memberId==='akb-person:dbb11db593bd'&&focus.moments.includes(IDOL_SHUGYO_FIRST_DAY));
      const callback=e.id===THEATER13_AS_RUN&&yahagiMemory?'你在5月曾選擇記下矢作萌夏的公開舞台；現在把自己的舊筆記與13周年的歌曲時間線接起來，這不是她知道你或對你作出私人回應。':e.id===THEATER13_AS_RUN&&!earlier?'如果你到13周年回顧才首次認識AKB，也可以從「会いたかった」及後續曲目開始，不用補造早年入坑記憶。':e.id===THEATER13_HANDOVER&&earlier?'你先前讀過13周年的其他報道；現在另看次期総監督的公開提名，這不是當日已完成正式職務交接。':e.id===THEATER13_PROMOTIONS&&earlier?'你先前讀過這場周年公演的其他報道；現在把昇格名單接到自己的閱讀順序，不代表曾在場或參與決定。':'';
      const text=e.id===THEATER13_NOTICE
        ?e.response==='theater13-notice-calendar'?'你把13:00前半部、17:30後半部與中間休息放進自己的日程筆記；沒有送出申請、換班或獲批假期。':e.response==='theater13-notice-save'?'你免費保存官方預告，等事後報道再回看；不代表購票或到場。':e.response==='theater13-notice-pass'?'你略過長場公告，沒有興趣或錯過懲罰。':'你讀到官方預告中的109人預定出演、二部時段、後半部重新抽選入場順序，以及男性3,900円、女性與小學生至高校生2,900円、未就學兒童免費但須成人陪同、日圓現金支付。這些只屬當次官方條款。'
        :e.id===THEATER13_STREAM
          ?e.response==='theater13-stream-save'?'你保存了官方前半部配信通知；費用、地域可用性與實際播放仍未確認。':e.response==='theater13-stream-pass'?'你不追當日直播，沒有收看或興趣懲罰。':'你記下官方公告所列13:00前半部直播、當日23:00開始的30日限定archive；未把公告推成實際觀看、付費或境外可用。'
        :e.id===THEATER13_AS_RUN
          ?e.response==='theater13-report-setlist'?'你按報道整理「NO WAY MAN」開場、再從「会いたかった」依發售順序回顧的曲目線索；這是自己的筆記，不是購買或收聽記錄。':e.response==='theater13-report-save'?'你保存了ORICON周年回顧入口；舞台、歷史場面及曲目順序可以分次讀。':e.response==='theater13-report-pass'?'你略過長篇周年回顧，不需要為了補完13年而追看。':'你讀到ORICON報道所記109人、兩部、六小時及57首單曲表題曲；峯岸みなみ、横山由依與向井地美音的公開舞台場面均只按該報道轉述。首公演20人、觀眾7人亦標作ORICON回顧口徑，不換算成每位粉絲的共同回憶。'
        :e.id===THEATER13_HANDOVER
          ?e.response==='theater13-handover-reflect'?'你把横山由依公開提名向井地美音為次期総監督這件事，記成自己的期待、疑問或單純觀察；這是你的觀看感受，不代表飯圈共識，也不代表交接已完成。':e.response==='theater13-handover-save'?'你免費保存了次期総監督提名報道；日後可再看正式任命與交接時間。':e.response==='theater13-handover-pass'?'你略過人事提名話題，沒有興趣或錯過懲罰。':'你讀到ORICON報道：横山由依在13周年公演中公開提名向井地美音為次期総監督，向井地亦於台上回應。此刻是公開提名，不是即日正式交接。'
        :e.response==='theater13-promotions-save'?'你免費保存了五人昇格報道，之後可打開事件名單或一直不選。':e.response==='theater13-promotions-pass'?'你略過五人昇格名單，不扣興趣；後來才認識成員亦可以由其他作品開始。':'你讀到ORICON列出的山根涼羽（Team A）、長友彩海與矢作萌夏（Team K）、大盛真歩（Team B）、多田京加（Team 4）昇格消息。名單只含五位研究生，不等於109人完整出演名冊。';
      note(s,text+(callback?' '+callback:'')+theater13LifeCue(s),passive?'neutral':'positive',passive?['免費保存／略過不改隱藏興趣；不推定讀完、購票、到場或觀看']:['依AKB48官方預告／配信公告及ORICON同日報道；不推定玩家申請、中選、請假、購買、收看或成員私人回應'],m.sources);return null;
    }
    if(e.id===TAKAHASHI_GRADUATION_VIDEO_RELEASE&&TAKAHASHI_VIDEO_RESPONSES.has(e.response)){
      const saved=e.response==='takahashi-video-save';
      const text=saved
        ?'你免費保存了AKB48官方目錄入口與2016年7月20日發售日期；這是一項可延後的閱讀提示，不代表購買或播放。'
        :'你把3月27日横浜演唱會與4月8日劇場公演放進同一條官方影像目錄時間線，並記下目錄所列高橋みなみ的31曲Center演出、前田敦子由首曲登場及三名具名OG。這只記錄玩家讀過的公開資料，不是本人觀看或現場回憶。';
      note(s,text+(saved?' 之後有空可再查；不需要補追早年粉絲經歷。':' '+takahashiVideoLifeCue(s)),saved?'neutral':'positive',saved?['免費保存不增加隱藏興趣；不推定購買或觀看']:['AKB48官方ディスコグラフィー；玩家選擇閱讀，不推定商品持有、播放、到場或成員私人回應'],m.sources);return null;
    }
    if(KFC_LINEUP_RESPONSES.has(e.response)&&[KFC_ELECTION_FINAL,KFC_32ND_SINGLE_RELEASE].includes(e.id as typeof KFC_ELECTION_FINAL|typeof KFC_32ND_SINGLE_RELEASE)){
      const passive=KFC_LINEUP_PASSIVE_RESPONSES.has(e.response);
      const orderedNames=KFC_32ND_SELECTION_NAMES.map((name,index)=>`${index+1}. ${name}`).join('、');
      const topThree=KFC_32ND_ELECTION_TOP_THREE.join('、');
      const text=e.response==='kfc-lineup-read'?`你對照了官方規則與ORICON同期結果表所列的32nd選拔16人：${orderedNames}。票數不在此顯示，也沒有記成你投票、購買或到場。`:e.response==='kfc-results-read'?`你讀了AKB48官方公布的最終結果摘要：前三名依次為${topThree}；結果頁列出第1至64名次，官方規則分為四組、每組16名。沒有把名次當成你的投票、購買、入場或成員對你的私人回應。`:e.response==='kfc-results-save'?'你免費保存了官方最終結果頁的回看提示；沒有增加隱藏興趣，也不推定你已閱讀完整榜單。':e.response==='kfc-results-pass'?'你略過了開票摘要，沒有興趣懲罰或錯過懲罰。':e.response==='kfc-lineup-defer'?'你存下8月21日發售提示；沒有增加隱藏興趣或推定購買。':'你略過了完整名單，沒有興趣懲罰或錯過懲罰。';
      note(s,text,passive?'neutral':'positive',passive?['免費保存／略過不改隱藏興趣；不推定接觸']:['只按AKB48官方結果公告、官方分組規則與ORICON同期名單整理；不把未核身份連到成員檔，不採用有差異的票數'],m.sources);return null;
    }
    if(SAYONARA_CRAWL_RESPONSES.has(e.response)&&[SAYONARA_CRAWL_FIRST_LINEUP,SAYONARA_CRAWL_RELEASE].includes(e.id as typeof SAYONARA_CRAWL_FIRST_LINEUP|typeof SAYONARA_CRAWL_RELEASE)){
      const passive=SAYONARA_CRAWL_PASSIVE_RESPONSES.has(e.response);
      const text=e.response==='sayonara-roster-note'?'你讀了日刊スポーツ所列的32人選拔與團體分布；報道稱這是在演唱會上向粉絲首次公開，不代表你曾到場。':e.response==='sayonara-crossgroup-note'?'你記下報道所提矢倉楓子首次進入AKB48單曲選拔，以及HKT48的五人名單；未把這個角度當成全部故事。':e.response==='sayonara-defer'?'你存了5月22日發售提醒，沒有增加隱藏興趣或推定買CD。':'你略過這則名單消息，不受興趣或錯過懲罰。';
      note(s,text,passive?'neutral':'positive',passive?['延期／略過不改興趣，不推定接觸']:['名單與人數只按同期媒體報道保存；不推定逐人出演、玩家到場或粉絲反應'],m.sources);return null;
    }
    if(HEART_ELEKI_RESPONSES.has(e.response)&&[HEART_ELEKI_FIRST_PERFORMANCE,HEART_ELEKI_SINGLE_RELEASE].includes(e.id as typeof HEART_ELEKI_FIRST_PERFORMANCE|typeof HEART_ELEKI_SINGLE_RELEASE)){
      const passive=HEART_ELEKI_PASSIVE_RESPONSES.has(e.response);
      const text=e.response==='heart-eleki-lineup-note'?'你讀了ORICON對33rd單曲初披露及16名選拔者的報道；沒有補成現場出席或收看記憶。':e.response==='heart-eleki-center-note'?'你記下ORICON所報小嶋陽菜首次擔任單曲Center；這是公開履歷，不代表私人互動。':e.response==='heart-eleki-defer'?'你把10月30日發售日存為稍後回看提示；沒有增加隱藏興趣，也不代表購買。':'你略過了初披露消息；沒有興趣懲罰或必經粉絲路線。';
      note(s,text,passive?'neutral':'positive',passive?['延期／略過不改隱藏興趣；不推定接觸']:['玩家選擇讀取公開報道；不推定到場、購買或成員回應'],m.sources);return null;
    }
    if(KOKORO_RESPONSES.has(e.response)&&[KOKORO_STAFF,KOKORO_AWARD,KOKORO_FIRST_WEEK].includes(e.id as typeof KOKORO_STAFF|typeof KOKORO_AWARD|typeof KOKORO_FIRST_WEEK)){
      const passive=KOKORO_PASSIVE_RESPONSES.has(e.response);
      const text=e.response==='kokoro-staff-read'?'你讀了官方STAFF Ver.製作公告；326人與約12日是公告對該影片的描述，不是公司普查。':e.response==='kokoro-staff-dance'?'你按自己的空間和體力試跳了一段《心のプラカード》，沒有拍片或上傳也成立。':e.response==='kokoro-staff-pass'?'你選擇不看這段影片，把時間留給生活。':e.response==='kokoro-award-terms-check'?'你查看了Video Award索引與期限；細則頁無法直接讀取，沒有替你投稿或推定資格。':e.response==='kokoro-award-project-plan'?'你只留下一個短片構想草稿，沒有假定他人同意、拍攝或官方採用。':e.response==='kokoro-award-pass'?'你這次沒有參加徵件；公告沒有說每位粉絲都必須投稿。':e.response==='kokoro-chart-read'?'你讀到首週約100.6萬枚的媒體報道；榜單枚數沒有換算成獨立買家或個人影響。':e.response==='kokoro-chart-note'?'你只把首週數字和報道日期記入筆記，沒有因此購買CD或握手券。':'你沒有追這則初週銷量消息。';
      note(s,text,passive?'neutral':e.response==='kokoro-staff-dance'?'positive':'neutral',passive?['略過不增加隱藏興趣；沒有錯過懲罰']:['只記玩家可選行動；不證明實際影片觀看、投稿、購買或成員回應'],m.sources);return null;
    }
    if(e.response==='plan'){a.lastPlan=s.date;return lotteryPending(s,concertPool(s,m));}
    if(NAEBA_RESPONSES.has(e.response)&&NAEBA_TOUR_MOMENTS.includes(e.id as typeof NAEBA_TOUR_MOMENTS[number])){
      const retrospective=e.id===NAEBA_TOUR_RETROSPECTIVE;
      const saved=e.response==='naeba-notice-save'||e.response==='naeba-retro-save';
      const budget=e.response==='naeba-budget-check'||e.response==='naeba-retro-compare';
      const callback=retrospective&&a.memories.some(memory=>memory.id===NAEBA_TOUR_NOTICE&&NAEBA_RESPONSES.has(memory.response))?'你先前曾留意官方公告；今天的回顧只和自己的讀報次序相連，不補成當年報名、付費或旅行經歷。':'';
      const text=retrospective
        ?saved?'你保存了2015年文章的轉述來源與未核實標籤，沒有補成官方售票統計或實際出席人數。':'你讀了多年後文章轉述的旅行數字，並保留「2010年雜誌原刊未查閱、官方售旅文件未取回」的資料界線；不以出席或消費衡量粉絲身分。'
        :saved?'你把官方的一泊二日公告和預定名單存作生活筆記；沒有預留假期、報名或出發。':budget?'你把行程和自己當時的課業、工作、收入、家庭安排並列考慮；這只是可行性筆記，沒有扣錢或替你請假。':'你閱讀官方預定名單和晚到安排；名單可能更改，不能視為最終出席或任何個人互動。';
      note(s,`${text}${callback}`,'neutral',[retrospective?'Nicheee／livedoor轉述的2010年《EX大衆》內容；原刊與官方售票文件未核實':'AKB48 Official Blog只證明預定名單與行程公告；不推定最終出席或玩家參與'],m.sources);return null;
    }
    if(ASIA_FESTIVAL_RESPONSES.has(e.response)&&ASIA_FESTIVAL_MOMENTS.includes(e.id as typeof ASIA_FESTIVAL_MOMENTS[number])){
      const priorNotice=a.memories.some(memory=>memory.id===ASIA_FESTIVAL_ANNOUNCEMENT&&ASIA_FESTIVAL_RESPONSES.has(memory.response));
      const callback=e.id!==ASIA_FESTIVAL_ANNOUNCEMENT&&priorNotice?'你先前已讀過3月的官方公告；這次把另一段公開消息接到自己的追看時間線，不會補成購票、收看、現場出席或退款。':'';
      const text=e.id===ASIA_FESTIVAL_ANNOUNCEMENT?'你整理了跨八團活動的日本時間與地區安排；這是新聞閱讀或日程比較，不證明所在地服務可用或你看過直播。'
        :e.id===ASIA_FESTIVAL_TP_UPDATE?'你記下台灣特定線下前夜場取消、退票適用範圍及線上主篇不受影響；沒有購票狀態就不會產生退款。'
        :e.id===ASIA_FESTIVAL_AFTERPARTY?'你留意到後夜祭採房間抽選並且不設回看；保存或比較日程都不代表申請、中選或與成員交談。'
        :e.id===ASIA_FESTIVAL_LINEUP?'你記下官方公開的出演名單變動，沒有推測成員私人狀況，也沒有把預定名單補成逐人出席。'
        :e.response==='asiafest-report-compare'?'你把兩篇同期媒體的140人與約150人報道並列，保留口徑差異，沒有任選一個當成官方最終總數。'
        :e.response==='asiafest-report-save'?'你保存了跨團演出的來源和未統一人數；這只是新聞記憶，不是直播、回看或現場觀演紀錄。'
        :'你讀了兩地媒體對跨團舞台的回顧與四位成員的具名公開發言；報道焦點不是完整出演名單，也不是對玩家說話。';
      note(s,`${text}${callback}`,'neutral',['模擬玩家選擇是閱讀／保存／日程比較；沒有生成購票、觀看、抽選、退款、旅行或私下成員互動'],m.sources);return null;
    }
    if(UZA_FUKUOKA_RESPONSES.has(e.response)&&UZA_FUKUOKA_MOMENTS.includes(e.id as typeof UZA_FUKUOKA_MOMENTS[number])){
      const prior=a.memories.some(memory=>memory.id!==e.id&&UZA_FUKUOKA_MOMENTS.includes(memory.id as typeof UZA_FUKUOKA_MOMENTS[number])&&UZA_FUKUOKA_RESPONSES.has(memory.response));
      const callback=prior?'你把初次公告與後來更新分成兩段個人讀報記憶；它們仍是事前安排，不是活動完成或本人到場證明。':'';
      const text=e.response==='uza-fukuoka-read'?'你讀了福岡九州場的官方公告，記下券種、時間、mini FM限制與禁止深夜排隊提醒；沒有取得入場券或安排交通。'
        :e.response==='uza-fukuoka-calendar'?'你按自己的生活條件比較了福岡場日期；沒有把行程草稿寫成獲批假期、預訂或現場出席。'
        :e.response==='uza-fukuoka-lanes-compare'?'你保留了公告日期、原16人表、26人lane表及六位明確追加／放送部成員之間的差異，沒有猜測另外四人的加入時間。'
        :e.response==='uza-fukuoka-lanes-save'?'你保存了當時的入場與場地提示，並保留所有姓名為預定安排；沒有記作活動日出席。'
        :'你讀到官方公告的福岡場lane和放送部更新；這是有日期的預定名單，不是最終完場名單。';
      note(s,`${text}${callback}`,'neutral',['沒有模擬購票、買CD、排隊、旅行、請假、入場、成員私人互動或完場出席'],m.sources);return null;
    }
    if(NAGAOKA_RESPONSES.has(e.response)&&NAGAOKA_MOMENTS.includes(e.id as typeof NAGAOKA_MOMENTS[number])){
      const prior=a.memories.some(memory=>memory.id!==e.id&&NAGAOKA_MOMENTS.includes(memory.id as typeof NAGAOKA_MOMENTS[number])&&NAGAOKA_RESPONSES.has(memory.response));
      const callback=prior?'你把長岡祭典的公告和回顧分成兩次個人讀報記憶；這不補成活動日出席。':'';
      const text=e.response==='nagaoka-date-plan'?'你把兩日舞台、工作／學業與交通安排並列考慮；這是日程草稿，沒有花費、請假批准或出席紀錄。'
        :e.response==='nagaoka-report-compare'?'你保留了16名預定名單與事後確認總數之間的界線；最終姓名及每日分配仍未知。'
        :e.response==='nagaoka-report-save'?'你保存一段官方刊出的成員公開心得；它是工作回顧，不是對玩家的私人發言。'
        :e.response==='nagaoka-report-read'?'你讀到官方兩日回顧及六位具名成員的公開心得；原文「計4000人」是報道所載兩日合計數字，不代表獨立觀眾或自己到場。'
        :'你讀了長岡祭典的預定公告；免費入場不等於沒有交通和時間成本。';
      note(s,`${text}${callback}`,'neutral',['沒有模擬購票、交通、住宿、請假、入場或成員私人回應'],m.sources);return null;
    }
    if(YAKUSHIJI_RESPONSES.has(e.response)&&YAKUSHIJI_MOMENTS.includes(e.id as typeof YAKUSHIJI_MOMENTS[number])){
      const prior=a.memories.some(memory=>memory.id!==e.id&&YAKUSHIJI_MOMENTS.includes(memory.id as typeof YAKUSHIJI_MOMENTS[number])&&YAKUSHIJI_RESPONSES.has(memory.response));
      const callback=prior?' 你之前留過這條薬師寺消息的個人讀報記憶；現在接上的仍是另一個公告／回顧時間點，不會補成你曾入會、抽選、消費或出席。':'';
      const text=e.id===YAKUSHIJI_NOTICE?(e.response==='yakushiji-notice-save'?'你保存了9月26日奈良薬師寺公演日期；柱の会先行申請只限7月15日前完成付款的既有會員，沒有因此取得申請資格。':'你讀到官方7月24日的公告：9月26日17:15開場、18:00開演，指定席6,800円並含800円拝観料；先行資格門檻已在公告前截止。')
        :e.id===YAKUSHIJI_LINEUP?'你讀到9月20日公告列出的22名預定出演者，並保留官方所說可能臨時更改的限制；這不是最終上台名單。'
        :e.id===YAKUSHIJI_LOGISTICS?'你整理了9月25日公布的周邊價目、14:00起排隊、15:00至17:00預售及17:00前清場安排；這不證明你排隊或買到商品。'
        :e.id===YAKUSHIJI_EVENT_DAY?'你把2010年9月26日記為官方原定公演日；此時事前公告仍不證明當天實際完演或個人到場。'
        :'你從2011年1月29日官方DVD目錄確認薬師寺公演於2010年9月26日舉行；目錄沒有最終出演姓名，也不表示你買過或看過DVD。';
      note(s,text+callback+yakushijiLifeCue(s),'neutral',['公告與後來官方DVD目錄分開記錄；沒有玩家入會、購票、消費、交通、請假批准、入場或成員私人互動'],m.sources);return null;
    }
    if(MAEDA_DOME_RESPONSES.has(e.response)&&(e.id===MAEDA_ANNOUNCEMENT||e.id===MAEDA_ELECTION_DECLINE||e.id===MAEDA_DOME_RECAP)){
      const prior=a.memories.some(x=>(x.id===MAEDA_ANNOUNCEMENT||x.id===MAEDA_ELECTION_DECLINE)&&MAEDA_DOME_RESPONSES.has(x.response));
      const detail=e.id===MAEDA_ANNOUNCEMENT?'你讀到3月25日的畢業公告':e.id===MAEDA_ELECTION_DECLINE?'你讀到4月4日公開不參選的同期報道':'你在翌日官方回顧／同期報道中讀到東京ドーム首曲與「1830m」長路';
      const bridge=e.id===MAEDA_DOME_RECAP?(prior?'你把自己先前保存的消息與8月回顧接起來。':'你從8月回顧第一次認識這段歷史，沒有虛構早年的追星經歷。'):e.id===MAEDA_ELECTION_DECLINE?(prior?'你把4月4日的決定和自己曾讀到的3月公告分開記下。':'這可以成為你第一次接觸前田敦子這段2012故事的入口。'):'你只記錄公開公告，不推定已到場或知道成員未公開的想法。';
      note(s,detail+'。'+bridge+'新聞接觸是玩家分支；海外可達性、觀看、抽票、出席及私人回應均不作推定。','neutral',['S2321/C2317：2012-03-25 ORICON畢業公告報道；S2322/C2318：2012-04-04同期不參選報道；S646/C642與S647/C642：8月24日演出及翌日回顧；玩家時間線為虛構。'],m.sources);return null;
    }
    if(FRENCH_KISS_RESPONSES.has(e.response)&&(e.id===FRENCH_KISS_ANNOUNCEMENT||e.id===FRENCH_KISS_SCHEDULE||e.id===FRENCH_KISS_RELEASE_REPORT)){
      const detail=e.id===FRENCH_KISS_ANNOUNCEMENT?'你讀到三人新單位、動畫片尾曲及配信時段':e.id===FRENCH_KISS_SCHEDULE?'你比較了有限名額、三個預告日期及CD版本價格':'你讀到發售日事後報道及四場活動的報道人數';
      const hadPriorFrenchKiss=a.memories.some(x=>(x.id===FRENCH_KISS_ANNOUNCEMENT||x.id===FRENCH_KISS_SCHEDULE)&&FRENCH_KISS_RESPONSES.has(x.response));
      const bridge=hadPriorFrenchKiss?'你把自己先前讀到的消息與現在這篇報道接在一起。':'你從這一則消息首次認識フレンチ・キス，不補造早期追星記憶。';
      note(s,detail+'。'+bridge+'活動規則、實際收視／配信、購買、申請、交通和玩家出席均未被記錄；成員沒有對玩家作私人回應。','neutral',['AKB15-C416/C417/C420/C421；S435/S436/S440/S441：同期報道中的單位公布、跨媒體安排、預告與事後活動報告；玩家分支為虛構'],m.sources);return null;
    }
    if(ANIME_EXPO_RESPONSES.has(e.response)&&(e.id===ANIME_EXPO_NOTICE||e.id===ANIME_EXPO_REPORT)){
      const notice=e.id===ANIME_EXPO_NOTICE;const hadPriorExpo=a.memories.some(memory=>memory.id===ANIME_EXPO_NOTICE&&ANIME_EXPO_RESPONSES.has(memory.response));const detail=e.response==='anime-expo-plan-check'?'你整理了展會通行證報價和預定演出時間，未把展會證當成演唱會票':'你讀到洛杉磯官方預定名單或事後記錄，並保留了名單會變、單一遊記不代表整體的界線';
      const bridge=notice?'這是事前資料，沒有記錄你赴美、買票或見到成員。':hadPriorExpo?'你先前看過事前消息；現在只把預告與兩種事後報道接成自己的閱讀次序。':'你可從這篇事後報道首次認識AKB48；作者個人入坑經驗不代表所有海外粉絲。';
      note(s,detail+'。'+bridge+'展會整體人流估計、展會通行證價格和AKB演唱會／個人Meet & Greet分開；不推定你的行程、抽選、實際入場或成員私人回應。','neutral',['AKB15-C1459–C1462 / S1453–S1456：官方預定安排、洛杉磯會前與事後媒體、單一到場者遊記；玩家個人分支屬虛構'],m.sources);return null;
    }
    if(ELECTION_APPEAL_RESPONSES.has(e.response)&&e.id===ELECTION_APPEAL_MOMENT){
      const detail=e.response==='election-appeal-access-check'?'你核對了頁面列出的登記方式、1MB串流及不提供下載':e.response==='election-appeal-save-date'?'你把2010年5月19日公告日期存入自己的日記':'你閱讀了當日四位配信名單，沒有把頁面標示未解的隊伍資訊自行更正';
      note(s,detail+'。這是玩家自己的閱讀／保存記憶；官方頁沒有提供影片逐字稿、播放結果、會員投票資格或私人互動。免費觀看的頁面描述與月額會員路徑分開保留，不推定零成本或境外可達。','neutral',['AKB15-C1400 / AKB15-S1393：2010年5月19日AKB48官方配信名單與條件；遊戲中接觸及興趣數值屬虛構玩家分支'],m.sources);return null;
    }
    if(KAMIKYOKUTACHI_RESPONSES.has(e.response)&&e.id===KAMIKYOKUTACHI_ID){
      const hadEarlierSong=a.memories.some(memory=>(memory.id==='oogoe-diamond-2008'||memory.id==='akb-2009-14th-river-release'||memory.id==='akb-2009-river-first-weekly-no1')&&memory.response!=='ignore');
      const callback=hadEarlierSong?' 你把此前留意過的一首歌與這張合輯接在自己的追看順序中，沒有推成每位粉絲都有相同經歷。':' 新飯可以從這一天開始認識曲目，不必補造早年經歷。';
      const detail=e.response==='kamikyokutachi-editions-compare'?'你查閱了通常盤與劇場盤的官方內容差異':e.response==='kamikyokutachi-save-date'?'你只保存發售日、報道日與週榜期':'你讀到ORICON對《神曲たち》首次專輯週榜第一的報道';
      note(s,detail+'。'+callback+'29.5萬枚按ORICON所述初週作品銷量保存，不是獨立買家或粉絲數；沒有記錄購買、聽歌、店舖供貨或玩家所在地觸及。','neutral',['AKB15-C1393/C1394/C1395；AKB15-S1387/S1388/S1389：AKB48官方目錄與ORICON同期報道；玩家個人記憶屬虛構分支'],m.sources);return null;
    }
    if(SKE_EXCLUSIVE_RESPONSES.has(e.response)&&e.id===SKE_EXCLUSIVE_MOMENT){
      const previousOogoe=a.memories.some(memory=>memory.id==='oogoe-diamond-2008'&&memory.response!=='ignore');
      const bridge=previousOogoe?' 你在2008年留下過自己的單曲接觸記憶；兩則新聞前後相隔七年，不構成因果。':' 若你較晚才入坑，這篇報道可以獨立成為入口，不會補造2008年的玩家經歷。';
      const detail=e.response==='ske-exclusive-arc-compare'?'你把七年前單曲的W Center回顧和2015年的公開職涯方向並列':e.response==='ske-exclusive-headline-save'?'你只保存了2015-10-22這則報道的日期':'你讀過ORICON對松井珠理奈公開電台發言的報道，並記得正式解除兼任日期當時仍未定';
      note(s,detail+'。'+bridge+'這是你的讀報／保存記憶，不代表看過直播、出席活動、改變成員職涯或知道任何私人想法。','neutral',['AKB15-C2316','AKB15-S364：ORICON同期報道；故事中的玩家記憶屬虛構分支'],m.sources);return null;
    }
    if(ORICON_ANNUAL_RESPONSES.has(e.response)&&e.id===ORICON_2010_ANNUAL_CHART){
      const albumCallback=a.memories.some(memory=>memory.id===KAMIKYOKUTACHI_ID&&KAMIKYOKUTACHI_RESPONSES.has(memory.response))?' 你春天曾讀過《神曲たち》專輯榜消息；此處另記單曲年度榜，兩者不互相替代。':'';
      const text=e.response==='oricon-annual-compare'?'你把作品枚數榜、作品金額榜及歌手總額榜分開記錄；作品榜列「Beginner」第一，歌手總銷售額榜第一為嵐。ORICON所述39,580間調查合作店是公司對其日／週／月榜資料網絡的說明，不是全市場交易普查。':e.response==='oricon-annual-save'?'你保存公布日、榜期及兩首歌曲的作品榜名次；沒有記錄購買、收聽或已成為粉絲。':'同期報道列《Beginner》作品枚數榜第一、「ヘビーローテーション」第二；約95.4萬枚與71.3萬枚是MANTANWEB歸因的四捨五入作品銷量，不是獨立買家數。';
      note(s,text+albumCallback+oriconAnnualLifeCue(s),'neutral',['AKB15-C1456/S1450：ORICON官方公告、榜期與分類；AKB15-C1457/S1451：MANTANWEB同期報道與約數'],m.sources);return null;
    }
    if(RECORD_AWARD_RESPONSES.has(e.response)&&RECORD_AWARD_MOMENTS.includes(e.id as typeof RECORD_AWARD_MOMENTS[number])){
      const prior=a.memories.some(memory=>memory.id!==e.id&&((RECORD_AWARD_MOMENTS.includes(memory.id as typeof RECORD_AWARD_MOMENTS[number])&&RECORD_AWARD_RESPONSES.has(memory.response))||(memory.id===ORICON_2010_ANNUAL_CHART&&ORICON_ANNUAL_RESPONSES.has(memory.response))));
      const callback=e.id===FLYING_GET_RECORD_AWARD_RESULT&&prior?' 你把2010年《Beginner》年度榜或獎季的個人消息接到2011年《フライングゲット》獲獎；兩種結果不同，沒有因果或全體粉絲共同經歷的暗示。':e.id===BEGINNER_RECORD_AWARD_RESULT&&prior?' 你先前讀過年度榜，現在又讀到唱片大賞結果；同一首歌出現在兩個不同評選制度中，這是你的讀報次序。':'';
      const text=e.id===BEGINNER_RECORD_AWARD_NOMINATION
        ?e.response==='record-award-nomination-track'?'你把「優秀作品賞候選」與12月30日的大賞結果分開記錄；18:30 TBS直播仍是會前預定，沒有推定你所在地可收看。':e.response==='record-award-nomination-defer'?'你先把課業、工時、輪班或家庭放在前面，等結果消息出現再決定是否閱讀。':'你只保存《Beginner》入選十項優秀作品賞候選這件事，沒有把提名寫成已獲大賞。'
        :e.id===BEGINNER_RECORD_AWARD_RESULT
          ?e.response==='record-award-result-reflect'?'你容許自己同時肯定作品獲優秀作品賞、又對最高大賞結果感到可惜；這是個人感受，不代表粉絲群體一致。':e.response==='record-award-result-save'?'你留下《Beginner》與EXILE「I Wish For You」分別取得的獎項記錄，沒有把「類別獎」改寫成全敗。':'你讀到官方結果：《Beginner》獲優秀作品賞，日本レコード大賞本賞由EXILE「I Wish For You」取得。'
          :e.response==='record-award-flying-get-compare'?(prior?'你以自己記得的2010年獎季作比較，將兩年的獎項結果接成一段私人時間線。':'你由2011年結果首次認識這段獎項歷史；沒有2010年追看記憶也可以是完整入坑路線。'):e.response==='record-award-flying-get-save'?'你保存了日本作曲家協會所列「フライングゲット」得獎日期；這不證明你曾收看典禮。':'你讀到第53回日本レコード大賞官方結果：AKB48「フライングゲット」獲本賞。';
      note(s,text+callback+recordAwardLifeCue(s),'neutral',['AKB15-C1451/C1452、AKB15-S1445/S1444/S1446：2010年獎項公告及結果；AKB15-C968/S972：2011年官方結果；若有年度榜回聲另依AKB15-C1456/C1457及S1450/S1451；個人收看與感受屬遊戲分支'],m.sources);return null;
    }
    if(AKI_MATSURI_RESPONSES.has(e.response)&&AKI_MATSURI_MOMENTS.includes(e.id as typeof AKI_MATSURI_MOMENTS[number])){
      const prior=a.memories.some(memory=>memory.id!==e.id&&AKI_MATSURI_MOMENTS.includes(memory.id as typeof AKI_MATSURI_MOMENTS[number])&&AKI_MATSURI_RESPONSES.has(memory.response));
      const callback=prior?' 你之前已讀過秋祭其中一則報道；現在接上的只是你的個人回顧次序，不是現場經歷。':'';
      const text=e.id===AKI_MATSURI_DAY
        ?e.response==='aki-matsuri-beginner-note'?'你記下《Beginner》在2010年10月9日秋祭首度披露、10月27日發售；六種Center編舞是報道中的公開介紹。':e.response==='aki-matsuri-nmb-follow'?'你把大阪・難波的NMB48首次公開亮相列入自己的新聞興趣；同期報道的26人數字不等於長期官方名冊。':'你讀到同期報道稱秋祭兩場合計約26,000人，途中雨勢接近豪雨；這是媒體估算，不是你到場或當日收視記錄。'
        :e.response==='aki-matsuri-compare'?'你把10月9日初披露與10月27日正式發售日期分開保存，沒有把讀報寫成購買或收聽。':e.response==='aki-matsuri-save'?'你只保存秋祭回顧或略過這條新聞，保留了時間和生活安排。':'你讀到WEBザテレビジョン對白天卡拉OK／才藝、晚間演唱會的回顧；每場約13,000仍屬媒體估算。';
      note(s,text+callback+akiMatsuriLifeCue(s),'neutral',['AKB15-S461於2010-10-09同期報道；AKB15-S460於2010-10-11後續回顧；沒有模擬購票、交通、請假、到場、收看或成員私人回應'],m.sources);return null;
    }
    if(TEAM_B_WAITING_RESPONSES.has(e.response)&&TEAM_B_WAITING_MOMENTS.includes(e.id as typeof TEAM_B_WAITING_MOMENTS[number])){
      const prior=a.memories.some(memory=>memory.id!==e.id&&TEAM_B_WAITING_MOMENTS.includes(memory.id as typeof TEAM_B_WAITING_MOMENTS[number])&&TEAM_B_WAITING_RESPONSES.has(memory.response));
      const callback=prior?'你把早前讀過的新隊制度／初日名單接到這次隊名消息；這只形成你自己的追看次序，不是到場或看完整演出的證明。':'';
      const text=e.response==='team-b-waiting-system-read'?'你整理了11月1日新Team體制、既有歌曲編成的ウェイティング公演，以及每場16人輪替的官方計畫。'
        :e.response==='team-b-waiting-system-compare'?'你把制度公告與自己的年齡、學校／工作、輪班、家庭和地域條件放在一起衡量；沒有生成請假、門票或旅行。'
        :e.response==='team-b-waiting-system-save'?'你保存了等待公演及輪替制度的官方線索；沒有推斷具體每場名單。'
        :e.response==='team-b-waiting-lineup-read'?'你讀了10月21日公告中的Team B初日預定名單；這是16位starting members，不是完整Team B名冊。'
        :e.response==='team-b-waiting-lineup-compare'?'你按自己的校曆／班表、家庭安排、生活預算和居住地比較11月3日18:30時段；沒有生成實際出席。'
        :e.response==='team-b-waiting-lineup-save'?'你保存了16人的預定名單和日期；來源沒有證明每位成員最終上台。'
        :e.response==='team-b-waiting-opening-recheck'?'你回看的是官方預定日期；本批沒有為Team B當晚是否完演、最終出演或個人觀演找到補充證據。'
        :e.response==='team-b-waiting-opening-reflect'?'你把公告日期與自己當時可能的上課、工作、輪班或家庭責任並列，沒有把忙碌寫成錯過入場的史實。'
        :e.response==='team-b-waiting-opening-save'?'你留下「原公告排定11月3日」的日期筆記，並保留完演及個人參與狀態未知。'
        :e.response==='team-b-waiting-name-read'?'你讀到官方後來採用「梅田チームB」的稱呼，並辨清前一代的「柏木チームB」。'
        :e.response==='team-b-waiting-name-compare'?'你把隊名變化連到自己的消息記憶；沒有先前記憶的玩家也能從這則後來公告開始。'
        :'你保存了官方隊伍稱呼沿革，沒有把消費、成員好感或到場當成追星成就。';
      note(s,`${text}${callback}${teamBWaitingLifeCue(s)}`,'neutral',['10月7日與10月21日官方公告只證制度和預定名單；11月3日當晚完演及逐人出席未由本批來源確認；11月19日官方來源只證隊名；沒有門票、旅程、准假或私人互動紀錄'],m.sources);return null;
    }
    if(AKBINGO_2008_RESPONSES.has(e.response)&&AKBINGO_2008_MOMENTS.includes(e.id as typeof AKBINGO_2008_MOMENTS[number])){
      const prior=a.memories.some(memory=>memory.id!==e.id&&AKBINGO_2008_MOMENTS.includes(memory.id as typeof AKBINGO_2008_MOMENTS[number])&&AKBINGO_2008_RESPONSES.has(memory.response));
      const callback=prior?'你之前已把《AKBINGO!》或相關節目表線索放進自己的追看時間線；這只連接個人消息先後，不證明你家電視收看、企劃結果或所有觀眾的共同反應。':'';
      const text=e.response==='akbingo08-start-read'?'你讀到NTV的2008-10-01節目條目和大堀めしべ企劃名稱；節目表不等於完整內容或你的收視紀錄。'
        :e.response==='akbingo08-watch-route'?'你在虛構玩家路線中按自己的設備、地方節目表和生活安排選擇嘗試收看；遊戲沒有核實訊號、錄影、收看成功或其他家庭也看得到。'
        :e.response==='akbingo08-region-read'?'你讀到一位作者的節目表搜尋觀察，但原頁與CTV連結表沒有直接取回；不把它改寫成關西／中京的台網結論。'
        :e.response==='akbingo08-region-compare'?'你只把當時自己實際找得到的節目表與來源並列；缺資料處留空，不替縣市、頻道或家庭推定有播／無播。'
        :e.response==='akbingo08-region-save'?'你保存了索引摘錄的日期和證據限制；單一作者的查表經驗不代表整個地區。'
        :e.response==='akbingo08-oct08-read'?'你讀到NTV列出的10月8日節目題目和同一大堀めしべ企劃；這是連續節目條目，不多算一項個人工作。'
        :e.response==='akbingo08-oct08-save'?'你保存了官方節目表的日期和題目；沒有生成逐位出演名單或實際觀看。'
        :e.response==='akbingo08-oct15-read'?'你讀到10月15日官方節目表再次列出同一企劃；來源未記企劃結果，也不證明你已跟完。'
        :e.response==='akbingo08-oct15-save'?'你把10月1、8、15日三條節目檔案歸在同一企劃線下；它仍只算一項成員topic。'
        :e.response==='akbingo19-retro-read'?'你讀到J-CAST對前身節目、AKBINGO!起步及後來地區擴大的回顧；早期只概括到關東，沒有逐台逐縣覆蓋表。'
        :e.response==='akbingo19-retro-compare'?'你把個人記憶與後來媒體回顧分開；媒體提到的網上惜別聲音不代表所有粉絲，也不能證明你當年的設備或收看。'
        :'你保存了節目沿革回顧及自己的感受，沒有替成員或全體觀眾捏造私人對話、共同反應或普遍可達性。';
      note(s,`${text}${callback}${akbingoLifeCue(s,e.id)}`,'neutral',['官方檔案只證明節目列目；J-CAST地域說法屬後來媒體回顧；2008同期地域Blog僅搜尋索引摘錄，原頁與CTV表未直接取回；沒有玩家收視或成員私人回應證據'],m.sources);return null;
    }
    if(BINGO_SHIBUYA_RESPONSES.has(e.response)&&BINGO_SHIBUYA_MOMENTS.includes(e.id as typeof BINGO_SHIBUYA_MOMENTS[number])){
      const prior=a.memories.some(memory=>memory.id!==e.id&&BINGO_SHIBUYA_MOMENTS.includes(memory.id as typeof BINGO_SHIBUYA_MOMENTS[number])&&BINGO_SHIBUYA_RESPONSES.has(memory.response));
      const callback=prior?'你之前已把同一則《BINGO!》公告家族中的一段安排留在自己的粉絲時間線；這只表示個人追讀次序，不證明曾購買、抽中、換票、入場或見到成員。':'';
      const text=e.response==='bingo-notice-read'?'你讀了指定店、限定日期和抽選券規則；一張CD只換一張抽選券，並不保證中選。'
        :e.response==='bingo-budget-check'?'你把指定店購買窗口、預算、地點和學業／工作安排並列衡量；沒有消費或抽選資格紀錄。'
        :e.response==='bingo-window-read'?'你讀到原公告預定7月19日中午公布中選編號；本作沒有補入實際結果或玩家持券狀態。'
        :e.response==='bingo-window-save'?'你保存了公告的公布時間與來源限制；沒有建立中選、落選或入場記憶。'
        :e.response==='bingo-eventday-read'?'你讀到公告預定的換票與另抽入場號安排；編號抽選券和入場券是兩個步驟，兩者都不代表你的實際經歷。'
        :e.response==='bingo-eventday-compare'?'你按自己的年齡、學校／工作班表、所在地和交通條件回看活動日；沒有把比較寫成獲批假期或赴場。'
        :e.response==='bingo-eventday-save'?'你保存一段早期商店抽選活動的規則記憶；消費不作為支持程度或粉絲資格。'
        :'你保存了原公告的購買窗口與活動安排，仍沒有模擬消費、抽選或個人握手。';
      note(s,`${text}${callback}${bingoShibuyaLifeCue(s)}`,'neutral',['只使用官方事前公告；沒有活動完場／個人出席證據；不虛構價格、抽選率、名額或成員對玩家的私人反應'],m.sources);return null;
    }
    if(DAREKA_RESPONSES.has(e.response)&&DAREKA_MOMENTS.includes(e.id as typeof DAREKA_MOMENTS[number])){
      const prior=a.memories.some(memory=>memory.id!==e.id&&DAREKA_MOMENTS.includes(memory.id as typeof DAREKA_MOMENTS[number])&&DAREKA_RESPONSES.has(memory.response));
      const callback=prior?'你已把公告和事後回顧排進自己的閱讀次序；這只是一段個人記憶，沒有補成購買、捐款、觀看或到場。':'';
      const text=e.response==='dareka-notice-read'?'你讀到官方當日的預定出演公告和T恤銷售條件；28人仍是預定名單，沒有確認最終出演。'
        :e.response==='dareka-tee-budget-check'?'你衡量了1,000円T恤是否適合自己的預算，但沒有實際購買或捐款；商品不是支持活動的必要條件。'
        :e.response==='dareka-theater-report-read'?'你讀到四座劇場同日18:30開演、各有不同曲序且門票免費的官方回顧；免費不保證取得座位，也不表示你曾入場。'
        :e.response==='dareka-stream-check'?'你保存了DMM免費配信公告期限至2013年4月10日22:59；所在地、設備與網絡可用性仍未知，沒有記成實際觀看。'
        :'你保存了四劇場同日公演的文字線索；沒有填入被災地經歷、現場記憶或成員對玩家的私人回應。';
      note(s,text+callback+darekaLifeCue(s),'neutral',['公告名單為預定cast；商品消費不構成粉絲成就；免費配信不代表跨地域可用或實際觀看'],m.sources);return null;
    }
    if(BEGINNER_PV_RESPONSES.has(e.response)&&BEGINNER_PV_MOMENTS.includes(e.id as typeof BEGINNER_PV_MOMENTS[number])){
      const prior=a.memories.some(memory=>memory.id!==e.id&&BEGINNER_PV_MOMENTS.includes(memory.id as typeof BEGINNER_PV_MOMENTS[number])&&BEGINNER_PV_RESPONSES.has(memory.response));
      const callback=prior?'你已把同一版本話題前一則報道放在自己的時間線；這是個人讀報回聲，不表示當時參加先行放映、下載或觀看。':'';
      const text=e.id===BEGINNER_PV_RUMOR?'你讀到一篇報道中的網上猜測與King Records答覆，保留為兩種來源歸屬不同的說法；沒有把傳聞當成廠牌決策原因。'
        :e.id===BEGINNER_PV_RELEASE?'你只讀了DVD VER.、節錄及原版配信的文字記錄；內容警示已保留，沒有播放、下載、購買或推定所在地服務可用。'
        :e.response==='beginner-pv-chart-compare'?'你分開了報道中的配信日榜、相對下載比較和未知絕對數；不把它們換算成觀看者或粉絲人數。'
        :e.response==='beginner-pv-chart-save'?'你保存了這則榜單報道的來源與限制；沒有記成自己的播放或下載紀錄。'
        :'你讀了一篇同期轉載報道所述的配信榜結果；原始平台榜單及絕對下載數仍未知。';
      note(s,`${text}${callback}`,'neutral',['僅提供文字摘要與內容提示；沒有實際播放、下載或消費'],m.sources);return null;
    }
    if(e.response==='local-check'&&e.id==='akb-2017-okinawa-election-cancellation-notice'){note(s,'你回看了沖繩總選戶外活動取消後的退款與替代觀看安排；只記錄資訊整理，不表示持票、赴沖繩或取得退款。','neutral',[],m.sources);return null;}
    if(e.response==='broadcast-check'&&e.id==='akb-2019-akbingo-finale'){note(s,'你核對了《AKBINGO!》最終回的地方電視播出與映像倉庫資訊；不記會員、最終回上架、跨地域可用或實際收看。','neutral',[],m.sources);return null;}
    if(e.response==='broadcast-watch'&&e.id==='akb-2019-akbingo-finale'){note(s,'在虛構玩家經歷中，你選擇按所在地當時可用的合法途徑收看最終回；不把此選擇推廣為各地普遍可看。','positive',['觀看途徑是玩家選擇的前提，不是歷史覆蓋率'],m.sources);return null;}
    if(e.response==='fan-video-watch'&&e.id==='akb-2013-kfc-fan-version-global-submissions'){note(s,'在虛構玩家經歷中，你按所在地當時可用的途徑選擇觀看「恋するフォーチュンクッキー FAN Ver.」；這不表示你參與製作或來自影片所報的14個國家。','positive',['觀看是玩家自行選擇；官方影片與ORICON報道不代表各地皆可連線'],m.sources);return null;}
    if(e.response==='fan-video-share'&&e.id==='akb-2013-kfc-fan-version-global-submissions'){note(s,'你把「恋するフォーチュンクッキー FAN Ver.」官方連結分享給身邊的人；這是虛構玩家的社交記憶，不推定對方觀看、回覆或與任何參與者相識。','neutral',['分享是玩家自行選擇；不推定他人反應'],m.sources);return null;}
    const team8Check=e.response.match(/^team8-route-check:(kumamoto|tokushima|shizuoka|nagano)$/);
    const team8Plan=e.response.match(/^team8-route-plan:(kumamoto|tokushima|shizuoka|nagano)$/);
    if(team8Check||team8Plan){
      const route=TEAM8_ROUTES.find(item=>item.slug===(team8Check??team8Plan)![1]);
      if(route&&(route.moment===m.id||m.id===TEAM8_ROUTE_OVERVIEW)){
        note(s,team8Check?`你在遊戲中花時間核對${route.prefecture}這站的官方預定安排與自己的日程；只記錄查詢，不代表獲批假期、買票、出發或到場。`:`你把${route.prefecture}這個週末暫存為可能行程。這是日程草案，不代表交通已安排、假期獲批、活動最終照公告舉行或玩家到場。`,'neutral',['虛構玩家選擇；官方公告是預定時程，不是最終出演／玩家出席證明'],m.sources);
        return null;
      }
    }
    if(e.response==='tour-check'){
      note(s,`你在遊戲中整理了「${m.title}」的官方巡演公告／同期報道；這只記錄閱讀，不代表你有柱の会資格、送出FC申請、買到門票或到場。`,'neutral',['原始公告／報道只證明各自所列的預定安排或媒體描述'],m.sources);
      return null;
    }
    if(e.response.startsWith('tour-plan:single:')||e.response==='tour-plan:single'||e.response.startsWith('tour-plan:multi:')||e.response==='tour-plan:multi'){
      const plannedLabel=tourPlanLabel(e.response)||'可能場次';
      note(s,`你曾把「${plannedLabel}」放入自己的巡演日程比較筆記。這只是玩家的暫定偏好；沒有提交柱の会申請、不推定會員資格、票價、中籤結果、假期批准或實際觀演。`,'neutral',['官方公告說可申請多場，但未提供票價或中籤率；此處只記遊戲內的比較選擇'],m.sources);
      return null;
    }
    if(e.response==='regional-tv-check'&&e.id===REGIONAL_TV_FIRST){
      note(s,'你核對過一位粉絲日記提到的MBS深夜節目與自己的家庭作息。這只記錄查詢，不代表家中能收MBS、節目實際播出或你曾觀看。','neutral',['同期日記只支持作者當晚預期MBS播出；不推定當時已有公開的完整地區排程'],m.sources);
      return null;
    }
    if(e.response==='regional-tv-watch'&&e.id===REGIONAL_TV_FIRST){
      note(s,'你選擇在家庭接收條件與生活作息容許時，嘗試留意MBS預定時段。這是虛構玩家的一次收看嘗試，不證明節目實播、訊號正常、看完整集或成為粉絲。','neutral',['作者預告的是預定節目；不推定玩家地區與家庭接收條件'],m.sources);
      return null;
    }
    if(e.response==='regional-tv-followup-read'&&e.id===REGIONAL_TV_FOLLOWUP){
      note(s,'你讀到一位同期觀眾翌晨的個人網誌反應。這是讀者的選擇，不等於自己收看或任何AKB48成員對玩家的回應。','neutral',['一則2007-01-28網誌只支持作者本人的節目感受'],m.sources);
      return null;
    }
    if(e.response==='team-b-report-read'&&e.id===TEAM_B_FIRST_STAGE){
      note(s,'你讀到一位觀演者記錄的Team B「青春ガールズ」初日相關報告。官方Blog稱同日為舞台出道，目擊者標題用「ゲネプロ」；這份個人記錄不代表你本人抽中、到場或入場規則。','neutral',['來源為一位同期觀演者；事件名稱差異保留，不推定完整在籍區間'],m.sources);
      return null;
    }
    if(e.response==='team-b-beijing-headline-read'&&e.id===TEAM_B_BEIJING_HEADLINE){
      note(s,'你讀到日刊スポーツ於2007年9月22日19:40 JST刊出的北京Live消息：報道稱Team B有16人、用中文問候並演唱六曲，也報出約600名當地粉絲。這是媒體記載，沒有驗票帳目；報道未列完整16人姓名。你留下的是讀報記憶，不是北京現場經歷。','neutral',['活動日2007-09-22；官方預告正文只說9月參加、沒有確切刊日或公開入場規則；遊戲按同日報道翌日呈現'],m.sources);return null;
    }
    if(e.response==='team-b-beijing-headline-save'&&e.id===TEAM_B_BEIJING_HEADLINE){
      note(s,'你把「Team B北京Live」留作稍後再看的標題，沒有安排赴北京或假設自己看過演出。次日的後續報道仍可成為另一個自選消息入口。','neutral',['這是玩家自己的媒體接觸；不推定公告刊日、票務、旅行或出席'],m.sources);return null;
    }
    if(e.response==='team-b-beijing-detail-read'&&e.id===TEAM_B_BEIJING_DETAIL){
      note(s,'你讀到livedoor於2007年9月23日20:30 JST刊出的後續報道：文章記述天安門廣場參觀、中文自我介紹、向觀眾學「チィーパオ」的發音，並列出六首歌。報道把演後公開感想歸於渡辺麻友及平嶋夏海；這不是她們對玩家的私下回應。文中約600人的說法仍沒有核數方法。','neutral',['演出於2007-09-22完成；此卡只記錄9月23日媒體報道後的模擬讀報，不生成玩家出席或完整名冊'],m.sources);return null;
    }
    if(e.response==='theater-1000-report-read'&&e.id===THEATER_1000_REPORT){
      note(s,'你讀到一位觀演者於2008年5月26日23:50整理的劇場第1000回報告：記錄了Team A「ただいま、恋愛中」本篇、五首Team A 1st Stage unit曲、「桜の花びらたち」，以及數位畢業成員返場的片段。這是單一作者的選擇性現場記錄，不是完整出演名單或官方逐字稿；你留下的是讀報經歷，不是當晚入場。','neutral',['官方支配人回顧確認5月26日為由2005年12月8日初日計起的第1000回；原文刊日不明，不用作當日玩家曝光','超過24萬是回顧所述的累計到場計算，無逐場台帳或稽核方法，不等於24萬名不同訪客'],m.sources);return null;
    }
    if(e.response==='theater-1000-save'&&e.id===THEATER_1000_REPORT){
      note(s,'你把「劇場1000回」留在自己的消息清單，暫時沒有細讀目擊者文章。官方後記稱累計到場數超過24萬，是累計計算而非不同訪客統計；這份記憶只記錄你曾保存里程碑，不代表你曾赴秋葉原或進入劇場。','neutral',['玩家在2008年5月27日模擬讀到5月26日23:50刊出的同期整理；官方回顧的原始刊日不明'],m.sources);return null;
    }
    if((e.response==='ske-project-read'||e.response==='ske-project-save')&&e.id===SKE_PROJECT_ANNOUNCEMENT){
      note(s,e.response==='ske-project-read'?'你讀到株式会社AKS及SKE48運営事務局於2008年5月30日發布的名古屋進出公告：原文稱「今秋」以SKE48名義展開，並列6月5日計畫記者會安排。這是計畫資訊，不等於SKE48已成團開演，也不表示你參與了記者會。':'你把公告中的6月5日記者會安排存作日後查閱提醒。公告只證明當時預定的日期和地點；保存提醒不等於你到過SUNSHINE SAKAE，也不表示記者會內容已知。','neutral',['計畫公告發布日2008-05-30；遊戲翌日呈現為日級模擬的保守延後','秋季啟動與6月5日記者會均按公告中的預定資訊呈現，不推定玩家出席或記者會實際流程'],m.sources);return null;
    }
    if(e.response==='nemousu-preview-read'&&e.id===NEMOUSU_PREVIEW){note(s,'你讀了シネマトゥデイ於2008年6月30日刊出的《AKB48 ネ申テレビ》節目預告。報道預告節目將於7月13日起在CSファミリー劇場逢週日25:00播出；25:00即翌日01:00，但這是預告時段，不是實際播出紀錄。你留下的是讀報記憶，並非家中收訊或觀看。','neutral',['遊戲於報道翌日作日級曝光；來源未證明你所在地可收CS、持有訂閱或當晚觀看'],m.sources);return null;}
    if(e.response==='nemousu-access-check'&&e.id===NEMOUSU_PREVIEW){note(s,'你核對了夜間時段、翌日課堂／工作與家中可能的CS收視途徑。來源沒有說明你的家庭是否訂閱、設備狀態或地域服務；查詢只留下生活安排記憶，不代表收到訊號或看過節目。','neutral',['預告時段不提供個人收視結果或地區可達性資料'],m.sources);return null;}
    if(e.response==='nemousu-dvd-read'&&e.id===NEMOUSU_DVD_REPORT){note(s,'你讀到RBB TODAY於2009年3月13日19:58 JST刊出的DVD報道：文章稱DVD當日發售並收錄已播出的全12話。它不補足2008年7月13日預定時段的逐集實播證據，也沒有記錄你買到、借到、播放成功或看完整季。','neutral',['遊戲翌日呈現為3月14日；DVD內容及發售按同期報道歸因'],m.sources);return null;}
    if(e.response==='nemousu-dvd-save'&&e.id===NEMOUSU_DVD_REPORT){note(s,'你把「ネ申テレビ DVD／全12話」記作日後查找的標題，沒有安排購買、借閱或播放。這是一條新的媒體線索，不代表已看過節目，也不必成為粉絲。','neutral',['DVD於2009年3月13日的消息來自同期報道；玩家僅保存標題'],m.sources);return null;}
    if((e.response==='election-read'||e.response==='election-save')&&ELECTION_MOMENTS.includes(e.id as typeof ELECTION_MOMENTS[number])){
      const reading=e.response==='election-read';
      const text=e.id===ELECTION_CAMPAIGN?reading?'你讀了AKB48官方Blog於2009年5月13日刊出的第13張單曲選拔總選舉公告。它列出通常盤《涙サプライズ！》、柱の会、有料AKB48 Mobile及DMM月額會員等投票資格，並明言劇場盤沒有投票權；6月23日至7月7日當時以預定期間公布。政見影片亦有劇場及翌日DMM安排。這段記憶只代表讀過公告。':'你把第13張單曲總選舉的日期與規則留作線索，沒有購買唱片、加入會員、登記服務或投票。公告中的投票日期仍是當時預定安排。':e.id===ELECTION_FIRST?reading?'你讀到AKB48官方Blog於2009年6月24日公布的速報：6月24日分開票速報剛在劇場發表。官方頁以圖片附上名單，本段沒有自行轉錄順位；你留住的是第一次公開速報的時間點，不是到場或投票經歷。':'你把「6月24日速報」留在時間線，沒有記下順位、投票或進場。這個節點可與之後的消息分開回看。':e.id===ELECTION_INTERIM?reading?'你讀到保存來源所記的7月1日中間結果公告。這一段只記錄中間更新曾公布；因本輪未能重新核對公告頁及同期報道，沒有將順位或票數寫進你的記憶。':'你把「7月1日中間結果」留作日期線索，沒有假設自己看過名單或知道順位變動。':reading?'你讀到日刊スポーツ於2009年7月8日20:59 JST刊出的開票報道。報道稱前12名屬媒體選拔、前21名演唱主曲、22至30名演唱c/w曲，並列前田敦子、大島優子、篠田麻里子為首三位。這是2009年當次結果與規則，不外推其他屆；你留下的是讀報，不是投票或直播經歷。':'你把第一屆開票日與幾個名次收進自己的回憶清單，沒有記成投票、購買、會員資格、到場或觀看直播。';
      note(s,text,'neutral',[reading?'玩家選擇閱讀可追溯的公開公告／同期報道':'玩家只保存日期標題；沒有生成投票、付費、會員、到場或觀看'],m.sources);return null;
    }
    if((e.response==='river-report-read'||e.response==='river-report-save')&&(e.id===RIVER_DAILY||e.id===RIVER_WEEKLY)){
      const reading=e.response==='river-report-read';
      const text=e.id===RIVER_DAILY?reading?'你讀到ORICON於2009年10月22日11:00 JST刊出的報道：文章稱《RIVER》發售初日售出8.8萬枚，並列在10/20付デイリーシングルランキング第1位。發售日與榜單標籤均按報道原文保留；這不是週間榜數字、出貨量、獨立購買人數或你的購買紀錄。':'你把《RIVER》發售首日的8.8萬枚日榜消息存作線索，沒有生成CD購買或實際收聽。':reading?'你讀到ORICON於2009年10月27日05:00 JST的首週報道：文章稱《RIVER》以17.9萬枚初動登上11/2付週間シングルランキング第1位，並稱是AKB48首次單曲週榜首位。スポニチ同日10:41的報道另稱10月25日よみうりランド發售紀念活動約有8,000人；這是報道估算，沒有核數方法，不等於獨立到場人數或你的活動經歷。初日與首週數據不相加。':'你把「AKB48首次單曲週間第1位」留在消息清單，沒有因此購買CD、到よみうりランド或成為必然粉絲。同期活動報道的約8,000是報紙估算，不是你的出席紀錄。';
      note(s,text,'neutral',[reading?'玩家閱讀ORICON／スポニチ同期報道；銷量與活動人數按來源口徑歸因':'玩家保存消息標題；沒有生成購買、收聽、旅行或到場'],m.sources);return null;
    }
    if((e.response==='river-tour-read'||e.response==='river-tour-save')&&RIVER_TOUR_MOMENTS.includes(e.id as typeof RIVER_TOUR_MOMENTS[number])){
      const reading=e.response==='river-tour-read';
      const cue=riverTourLifeCue(s);
      const text=reading?`你讀了AKB48官方公布的《RIVER》全國握手會預定路線與時段。日期、參加規則及名單均屬公告內容，不是最後舉行、最終出演或你的參與紀錄。${cue}`:`你只把《RIVER》全國握手會的站名與預定日期存作線索；沒有生成唱片或參加券、交通、住宿、請假、入場、握手或成員互動。${cue}`;
      note(s,text,'neutral',[reading?'玩家選擇閱讀主辦方的預定日程':'玩家選擇保存公告標題；未安排外部行動'],m.sources);return null;
    }
    if(e.id===TEAM_OSAKA_YOKOYAMA&&TEAM_OSAKA_RESPONSES.has(e.response)){
      const saved=e.response==='team-a-osaka-save';
      const followedTeamA=s.akb!.memories.some(memory=>memory.id===TEAM_A_MOKUGEKISHA&&TEAM_ROLLOUT_RESPONSES.has(memory.response));
      const callback=followedTeamA?' 你早前讀過或保存過Team A「目撃者」初日報道；這次是另一個有日期的地方巡演片段，接續的是你自己的追看記錄。':'';
      const text=saved?'你保存了官方報道記錄的「横山由依・研究生代演・大阪なんばHatch・2010-08-19」線索；沒有生成購票、交通或到場。':'你讀到AKB48官方對2010-08-19大阪なんばHatch第一場的記錄：篠田麻里子缺席，研究生横山由依代演；官方文章正面描述其演出。這只證明一場有日期的代演，不代表升格、長期替補、觀眾共識或你本人出席。';
      note(s,`${text}${callback}${teamOsakaLifeCue(s)}`,'neutral',[saved?'玩家保存公開舞台來源線索':'官方當日報告的一場研究生代演；不代表玩家到場或成員對玩家回應'],m.sources);return null;
    }
    if(e.id===JUNE2006_WEEK&&JUNE2006_RESPONSES.has(e.response)){
      const saved=e.response==='june2006-week-save';
      const memberDetail=e.response==='june2006-oku-read';
      const priorSkirt=s.akb!.memories.some(memory=>memory.id==='indie-second-skirt-hirari-2006'&&memory.response!=='ignore');
      const callback=priorSkirt?' 你較早已把《スカート、ひらり》發售期的消息留在個人記憶；現在讀到UDX與電視檔案，兩者只按你的接觸順序連起來，不表示這段媒體報道令你當時入坑。':'';
      const text=saved?'你把「6月4日UDX活動／6月9日MUSIC STATION檔案」存成兩個公開時間線索；沒有記成到場、收看、收訊或完整認識當週成員。':memberDetail?'你特別留意官方staff blog所記的一次排練插曲：文章稱Team K成員奥真奈美當時緊張，並記下她在手掌寫字、重覆三次的小動作。這是staff對一次公開排練的描述，不代表固定人設、其他成員反應或她認識玩家。':'你讀了AKB48 Official Blog對6月4日UDX活動與6月9日電視曝光的回顧，並對照テレビ朝日節目檔案。人數與隊列只按staff blog說法；MUSIC STATION檔案未列歌曲或完整名單，Music Fighter只有預定時段，亦沒有證明實際播出或你個人收看。';
      note(s,`${text}${callback}${june2006LifeCue(s)}`,'neutral',[saved?'玩家保存兩則公開媒體時間線索':memberDetail?'官方staff對奥真奈美單次排練片段的記述；不推成固定人格或玩家互動':'staff blog回顧與テレビ朝日節目檔案；不證玩家到場、收看或完整成員名單'],m.sources);return null;
    }
    if(e.id===UEMURA_NOTICE&&UEMURA_RESPONSES.has(e.response)){
      const text=e.response==='uemura-full-read'
        ?'你讀了AKB48 Official Blog於2006-06-17 12:00 JST刊出的Team K上村彩子公告。官方表示她此前因健康不佳缺席公演並在家療養，之後認為聲優學習與劇場公演在體力上難以兼顧，活動於當日結束；原文用語是「脱退」。這是官方公開說明，不是醫療診斷、獨立核實的私人原因或最後一次演出紀錄。'
        :e.response==='uemura-career-read'
          ?'你只記下上村彩子公開追求聲優工作的目標，以及AKB48 Official Blog於2006-06-17公布活動結束、原文使用「脱退」。健康相關全文保持未讀；你沒有替她推定後來的職涯、私人感受或最後舞台。'
          :'你只保存上村彩子、2006-06-17及官方用語「脱退」。你選擇不讀健康相關解釋；公告沒有核實她最後一次實際公演或正式加入日期。';
      note(s,`${text}${uemuraLifeCue(s)}`,'neutral',[e.response==='uemura-full-read'?'AKB48 Official Blog的健康與職涯說明只按官方原文歸因；無診斷、最後演出或私下動機':'玩家選擇只保存日期／職涯線索，避開健康細節；沒有推定成員私人回應'],m.sources);return null;
    }
    if(HANAYASHIKI_MOMENTS.includes(e.id as typeof HANAYASHIKI_MOMENTS[number])&&HANAYASHIKI_RESPONSES.has(e.response)){
      const later=e.id===HANAYASHIKI_REPORT;
      const saved=e.response.endsWith('-save');
      const priorNotice=later&&a.memories.some(memory=>memory.id===HANAYASHIKI_NOTICE&&memory.response!=='ignore');
      const callback=priorNotice?' 你先前已讀過或保存官方特典進度；現在看到的是另一位參加者的同日日記，這只連起你自己的閱讀次序，不證明你有得獎資格或曾到場。':'';
      const text=!later
        ?saved?'你保存了AKB48 Official Blog於2006-07-05發布的特典更新：A賞花やしきツアー預定7月23日，K賞日程未定，B賞DVD劇場換領與遠方郵寄仍有各自進度。個人資格、得獎與寄送完成未知。':'你讀到AKB48 Official Blog於2006-07-05發布的特典更新。文章分別說明A賞花やしきツアー預定日、K賞ゲネプロ待定日程，以及B賞DVD換領／遠方郵寄進度；沒有說明你的個人資格、抽選方法或最終履行。'
        :saved?'你只保存一位參加者對7月23日花やしきツアー日記的回看線索；飯糰、巴士抽籤、觀眾換號和強雨縮短流程仍只代表這位作者記下的當日經歷。':'你讀到墨田ペトリ堂在2006-07-23記下的一位參加者經歷：作者描述飯糰環節、分配巴士成員的抽籤、部分觀眾互換號碼，以及強雨令活動縮短。這不是官方完整名單、全體參加者的共同體驗或你的現場記憶。';
      note(s,`${text}${callback}${hanayashikiLifeCue(s)}`,'neutral',[later?'單一參加者同日日記；名單只屬部分記錄，雨勢與流程不外推':'AKB48 Official Blog的三種特典進度；資格、抽選、郵費及海外寄送未知'],m.sources);return null;
    }
    if(REGIONAL_TOUR_MOMENTS.includes(e.id as typeof REGIONAL_TOUR_MOMENTS[number])&&REGIONAL_TOUR_RESPONSES.has(e.response)){
      const later=e.id===REGIONAL_TOUR_REPORT;
      const saved=e.response.endsWith('-save');
      const priorOffer=later&&a.memories.some(memory=>memory.id===REGIONAL_TOUR_OFFER&&memory.response!=='ignore');
      const callback=priorOffer?' 你早前已讀過或保存同期旅行報道，這次再讀到一位參加者的路程；只連起你自己的媒體閱讀次序，不表示你曾出發。':'';
      const text=!later
        ?saved?'你保存了2006年「AKB48に会いに行ける応援ツアー」的出發地與路線差異；兩篇報道對250人名額的受理措辭仍不同。':'你比較了兩篇同期旅行／音樂報道中的出發地、巴士或航空及行程長短；BARKS的歷史廣告價格仍不是你的花費或承受能力。'
        :saved?'你保存一位參加者的放工後路程、休息及延誤記錄；作者個人花費不會變成遊戲固定票價或一般套餐成本。':'你讀到一位參加者的放工後出發、深夜抵達及翌晨集合記錄；交通延誤、豪雨和個人花費都只按作者所記，日記沒有具名完整出演名單。';
      note(s,`${text}${callback}${regionalFanSupportTourLifeCue(s)}`,'neutral',[later?'S558先前直讀日期為2026-10-26；本輪原頁無法重開，日記內容仍只歸因一位作者':'Travel Vision與BARKS兩篇同期行程報道；250名受理方式措辭差異保留，未推定預約或赴場'],m.sources);return null;
    }
    if(ANISON_MOMENTS.includes(e.id as typeof ANISON_MOMENTS[number])&&ANISON_RESPONSES.has(e.response)){
      const saved=e.response.endsWith('-save');
      const later=e.id!==ANISON_NOTICE;
      const priorNotice=later&&a.memories.some(memory=>memory.id===ANISON_NOTICE&&memory.response!=='ignore');
      const priorAttendee=e.id===ANISON_MEDIA_REPORT&&a.memories.some(memory=>memory.id===ANISON_ATTENDEE&&memory.response!=='ignore');
      const callback=priorAttendee?' 你之前讀過或保存過一位觀眾的歌曲次序；這篇媒體只確認AKB48來賓Live，沒有獨立確認歌曲或名單。':priorNotice&&e.id===ANISON_ATTENDEE?' 你早前讀過官方預告；現在看到的是活動後一位觀眾的個人記錄，兩者不等於你的申請或入場。':priorNotice?' 你早前保存過官方預告；現在讀到活動後報道，自己的追看次序有了後續，但未證你有收看播送。':'';
      const text=e.id===ANISON_NOTICE
        ?saved?'你保存了AKB48 Official Blog於2008年9月8日刊出的アニソングランプリ決勝觀覽公告：150組／300席、9月12日截止和預定曲目都只是公告內容，沒有申請母數或抽選率。':'你讀到官方的アニソングランプリ決勝觀覽公告：AKB48預定演出《大声ダイヤモンド》與《会いたかった》，並列150組／300個邀請席及申請期限。預告不是實際節目單，也沒有你的申請或中選記錄。'
        :e.id===ANISON_ATTENDEE
          ?saved?'你只保存一位觀眾對決勝Live與《大声ダイヤモンド》初披露的記述；作者列出的20名出演者非官方名單，歌曲次序及第一披露亦仍歸因作者。':'你讀到一位觀眾在翌日網誌描述現場歌曲次序及《大声ダイヤモンド》的首次お披露目。同期媒體沒有列歌曲表；這份記憶只代表你讀到該作者的文章，不表示你本人到場。'
          :saved?'你保存了アニメイトタイムズ的賽後報道及11月16日預定時段；實際播出、地區訊號和個人收看均未確認。':'你讀到同期報道確認決勝與AKB48來賓Live，另記下アニマックス預定檔期；文章不確認實際播出、地方收訊、歌曲、出演者或玩家收看。';
      note(s,`${text}${callback}${anisonLifeCue(s)}`,'neutral',[e.id===ANISON_NOTICE?'AKB48 Official Blog事前公告；名額不是抽選率或中選結果':e.id===ANISON_ATTENDEE?'一位觀眾的同期記述；非官方完整出演名單': 'アニメイトタイムズ賽後報道；排程不等於實際播出'],m.sources);return null;
    }
    if(HEAVY_MOMENTS.includes(e.id as typeof HEAVY_MOMENTS[number])&&HEAVY_RESPONSES.has(e.response)){
      const saved=e.response.endsWith('-save');
      const priorRelease=a.memories.some(memory=>memory.id===HEAVY_RELEASE&&(memory.response==='heavy-release-read'||memory.response==='heavy-release-save'));
      const callback=e.id===HEAVY_CHART&&priorRelease?' 你早前已保存同日發售和節目預告；如今再讀到首週榜單。這只記錄你的閱讀順序，不證明買碟、聽過歌或看過節目。':'';
      const text=e.id===HEAVY_RELEASE
        ?saved?'你保存了《ヘビーローテーション》發售日期和AKB48同日節目預告。官方目錄的原始上架時間未標示；BS2播出仍只是預定安排。':'你讀到AKB48官方對NHK-BS2「AKB48ライブ＠YYG」的同日公告：預定20:00–21:29播放7月代代木演出與後台內容，並稱會首次披露當日發售的新歌。公告不證節目確實播出或你曾收看。'
        :saved?'你保存ORICON報道的首週數字與大島優子首次擔任Center這項公開工作資訊；兩者共用一個歌曲年度題材，不另拆成多個成員事件。':'你讀到ORICON於8月24日的報道：初週52.7萬枚、8月30日付週間單曲榜首，並報大島優子首次擔任Center及其公開留言。銷量與紀錄口徑只按ORICON；不等於出貨、累計銷量或獨立買家。';
      const evidence=e.id===HEAVY_RELEASE?'KING RECORDS與AKB48官方目錄列2010-08-18發售；AKB48同日BS2公告只證預定，不證播出':'ORICON 2010-08-24同期榜單報道；首週與週榜口徑不等於出貨或獨立買家';
      const radioScheduleMemory=a.memories.some(memory=>memory.id===RADIO_SPECIAL&&RADIO_RESPONSES.has(memory.response));
      const radioReleaseEcho=m.id===HEAVY_RELEASE&&radioScheduleMemory?' 你曾為《ヘビーローテーション》發售日保存bayfm的預定時段；今日是節目公告所列日期，但這不證明節目各段如期播出或你有收訊／收聽。':'';
      note(s,text+callback+radioReleaseEcho+heavyRotationLifeCue(s),'neutral',[evidence],m.sources);return null;
    }
    if(JANKEN_MOMENTS.includes(e.id as typeof JANKEN_MOMENTS[number])&&JANKEN_RESPONSES.has(e.response)){
      const saved=e.response.endsWith('-save'),notice=e.id===JANKEN_NOTICE;
      const priorNotice=a.memories.some(memory=>memory.id===JANKEN_NOTICE&&(memory.response==='janken-notice-read'||memory.response==='janken-notice-save'));
      const callback=!notice&&priorNotice?' 你先前讀過／保存過影院公告；今次讀報接上你自己的消息次序，未證你曾有場館、票券或觀演。':'';
      const text=notice
        ?saved?'你保存了官方9月11日公告中的兩個預定中繼時段及票價。場館清單未核；無法由這份公告確認你所在城市有場次。':'你讀到AKB48官方9月11日影院中繼預告：9月21日17:30生中繼、19:00同日延遲中繼，29間影院／42個銀幕，鑑賞費2,400円含稅，售票預定9月13日開始。這些是預告，不是實際售票、放映、觀看或入場證明。'
        :saved?'你保存ORICON報道的內田眞由美冠軍、首次入選Center，以及石田晴香和小嶋陽菜的具名名次。完整51人名單來自次日個人網站轉錄，不冒充官方完整名冊。':'你讀到ORICON於9月21日22:00刊出的賽果報道：51人競逐16席，內田眞由美奪冠、首次入選並擔任Center，石田晴香第二、小嶋陽菜第三。次日逐場轉錄列出51位具名參賽者，官方DVD目錄只補證51種照片變體數量。';
      const evidence=notice?'AKB48官方9月11日公告；LiveSpire場館頁未能核實，場次及售票均只屬預定':'ORICON同期賽果報道；完整具名逐場表來自AKB48＠メモリスト，並由官方DVD目錄支持51種照片總數';
      note(s,text+callback+jankenLifeCue(s),'neutral',[evidence],m.sources);return null;
    }
    if(CHANCE_MOMENTS.includes(e.id as typeof CHANCE_MOMENTS[number])&&CHANCE_RESPONSES.has(e.response)){
      const saved=e.response.endsWith('-save'),release=e.id===CHANCE_RELEASE;
      const priorJanken=a.memories.some(memory=>memory.id===JANKEN_RESULT&&(memory.response==='janken-result-read'||memory.response==='janken-result-save'));
      const priorRelease=a.memories.some(memory=>memory.id===CHANCE_RELEASE&&(memory.response==='chance-release-read'||memory.response==='chance-release-save'));
      const callback=release&&priorJanken?' 你早前讀過猜拳賽果；今日遇到的是單曲發售日期，不是你親身見證。':!release&&priorRelease?' 你之前保存過單曲發售日，現在讀到ORICON首週報道；數據不證明你買過或聽過。':!release&&priorJanken?' 你早前讀過猜拳結果，現在才讀到ORICON年末榜單；兩者是你的閱讀次序，不宣稱賽果造成銷量。':'';
      const text=release
        ?saved?'你保存了AKB48官方唱片目錄記錄的《チャンスの順番》2010年12月8日發售日；原始頁面更新時間未標示，當日個人接觸、庫存和購買均未知。':'你讀到官方唱片目錄將《チャンスの順番》發售日列為2010年12月8日。這是單曲日期，不是你的購買、收聽或唱片行供應紀錄。'
        :saved?'你保存ORICON於12月14日刊出的首週統計：59.7萬枚與12月20日付週間榜首；年度五作首位及八位首次選拔亦只按該報歸因。':'你讀到ORICON於12月14日報道《チャンスの順番》首週59.7萬枚、12月20日付週間單曲榜首。報道稱AKB48年內五作榜首，與Pink Lady於1978年的數量並列女性歌手紀錄，並稱猜拳選拔16人中8人首次入選。59.7萬是首週口徑；不等於出貨、累計或獨立買家。文章稱歌曲為不放棄夢想者的應援歌，屬媒體描述。';
      const evidence=release?'AKB48官方唱片目錄的索引文字列出發售日期；本輪直開原頁僅返回網站外殼，頁面更新日期未知。':'ORICON同期報道（2010-12-14 04:00）；銷量、榜單、年度紀錄與16人中8位首次入選均歸因該報。';
      note(s,text+callback+chanceLifeCue(s),'neutral',[evidence],m.sources);return null;
    }
    if(e.id===RADIO_SPECIAL&&RADIO_RESPONSES.has(e.response)){
      const saved=e.response.endsWith('-save');
      const text=e.response==='radio-morning-save'?'你只保存BARKS列出的秋元才加約05:37留言時段；這是預定時間筆記，不是收音或聽取記錄。':e.response==='radio-evening-save'?'你只保存BARKS列出的21:00台大島優子與SDN48野呂佳代對談預告；來源沒有核實最終播出。':'你讀到日刊スポーツ與BARKS公布的bayfm預定時段：8月18日05:00至22:00，留言／生出演安排及約略時間依預告口徑保存。';
      note(s,`${text} 你可先把班表、課堂、照顧與休息放在前面；不用為節目犧牲日常。${radioLifeCue(s)}`,'neutral',['AKB15-S424同期預告、AKB15-S425約略時段表；不表示各段實際播出或玩家收聽'],m.sources);return null;
    }
    if(AKB600SEC_MOMENTS.includes(e.id as typeof AKB600SEC_MOMENTS[number])&&AKB600SEC_RESPONSES.has(e.response)){
      const saved=e.response.endsWith('-save');
      const isNotice=e.id===AKB600SEC_NOTICE;
      const text=isNotice
        ?saved?'你保存了《AKB600sec.》的預告：MANTANWEB稱日本テレビ安排週一至週四深夜1時29分、全16回。這是時段線索，不是看過任何一集的紀錄。':'你讀到MANTANWEB於7月2日報道的《AKB600sec.》企劃：每回跟拍一名成員的一日，剪成600秒並附短訪談；該文亦描述戲劇化的「覗き見」風格，不能把剪輯內容當未經處理的真實私生活。'
        :saved?'你保存了7月12日MANTANWEB所列的四位已登場成員，以及高橋みなみ當夜節目預告。原文所報時段與7月2日的一般時段不同，差異保持待查；保存不是你的收看紀錄。':'你讀到MANTANWEB對首批節目的回顧與當夜預告：文章稱板野友美、小嶋陽菜、柏木由紀、大島優子已登場，並預告高橋みなみ剪髮片段。這些是報道中的節目內容描述；不表示你看過或得知成員未公開的生活。';
      const priorNotice=a.memories.some(memory=>memory.id===AKB600SEC_NOTICE&&(memory.response==='akb600sec-notice-read'||memory.response==='akb600sec-notice-save'));
      const callback=e.id===AKB600SEC_JULY12&&priorNotice?' 你此前讀過開播預告，現在才遇到成員報道；這是你的個人媒體接觸順序。':'';
      const evidence=isNotice?'MANTANWEB 2010-07-02開播事前報道；預定時段不是實際收看證明':'MANTANWEB 2010-07-12節目報道／預告；1:09與早前1:29時段未合併，未證玩家收看';
      note(s,`${text}${callback}${akb600secLifeCue(s)}`,'neutral',[evidence],m.sources);return null;
    }
    if(e.id===HONG_KONG_ELECTION&&HONG_KONG_ELECTION_RESPONSES.has(e.response)){
      const saved=e.response==='hk-election-save';
      const compared=e.response==='hk-election-compare';
      const priorJapanResult=a.memories.some(memory=>memory.id==='election-2011'&&memory.response!=='ignore');
      const callback=priorJapanResult?' 你此前已讀過第三屆日本總選的公開發言；今次香港榜是分開的本地結果，不改動日本名次。':'';
      const text=compared
        ?'你對照官方結果頁與日刊スポーツ報道：官方頁列前田敦子156票、渡辺麻友87票、大島優子84票；日刊スポーツ稱香港總數1,045票，並說不計入日本6月9日的有效票。官方公布名次的票數加總與報道總數相差32票，兩份來源沒有解釋差額。媒體提及當地官方店曾出售附特別投票權的《Everyday、カチューシャ》，但投票換算、價格、資格與實際供應未知。'
        :saved
          ?'你保存了香港開票日6月10日、同期報道所稱結果於6月11日公布，以及兩個結果頁的刊出日期6月12日。官方前三名和日本總選仍分開記錄；保存不表示當時知情或參與。'
          :'你讀到AKB48官方公布的香港榜前三名：前田敦子156票、渡辺麻友87票、大島優子84票。這是香港本地活動的公開排名，不是日本6月9日第三屆選抜総選挙的結果，也不代表你的投票或到店經歷。';
      const evidence=compared?'AKB48官方結果頁AKB15-S576與日刊スポーツ同期報道AKB15-S577；官方名次票數差額尚未解釋':'AKB48官方香港選抜総選挙結果頁；不併入日本總選名次';
      note(s,`${text}${callback}${hongKongElectionLifeCue(s)}`,'neutral',[evidence],m.sources);return null;
    }
    if((e.id===NMB_FIRST_NOTICE||e.id===NMB_OPENING_REPORT)&&NMB_THEATER_RESPONSES.has(e.response)){
      const saved=e.response==='nmb-notice-save'||e.response==='nmb-report-save';
      const compared=e.response==='nmb-notice-compare';
      const priorNotice=a.memories.some(memory=>memory.id===NMB_FIRST_NOTICE&&(memory.response!=='ignore'));
      const callback=e.id===NMB_OPENING_REPORT&&priorNotice?' 你曾在初日前讀過或保存公告；現在讀到的，是活動後刊出的地方回顧。記憶只連接你自己的讀報先後，不補成申請或現場經歷。':'';
      const text=e.id===NMB_FIRST_NOTICE
        ?compared
          ?'你把跨年日程與難波開幕消息放在一起看：Mynavi News報道初日受付由12月6日18時至24日，25日通知；資料沒有交代資格、中選比例或你是否有空。日程表留了位置，生活安排仍可優先。'
          :saved
            ?'你保存了NMB48劇場預定於2011年元旦在難波開幕的消息，以及初日「誰かのために」公演的報道線索。這只是稍後回看的筆記，不是抽選申請。'
            :'你讀到NMB48劇場預定在元旦於大阪・難波開幕，首場為「誰かのために」。當時報道仍把Team N成員安排描述為預定於初日公布；你可以先認識這個新據點，不必立刻決定成為誰的粉絲。'
        :saved
          ?'你保存了WalkerPlus對NMB48劇場元旦初日的地方媒體回顧。16名出演者、240席、50名候補及滿場都是該篇文章的報道內容；沒有由此推算中選率或你的到場。'
          :'你讀到関西ウォーカー／WalkerPlus的事後報道，文章稱元旦首場「誰かのために」已舉行，並報稱16人出演與劇場滿場。這是地方媒體對開幕的回顧，不代表每位粉絲都知道或參加。';
      const evidence=e.id===NMB_FIRST_NOTICE?'ORICON 2010-12-04記者會報道 AKB15-S630；Mynavi News 同日公演及抽選受付報道 AKB15-S631':'関西ウォーカー／WalkerPlus 2011-01-06事後報道 AKB15-S634；場館數字與滿場描述歸因該篇文章';
      note(s,`${text}${callback}${nmbTheaterLifeCue(s)}`,'neutral',[evidence],m.sources);return null;
    }
    if(TEAM8_OKINAWA_MOMENTS.includes(e.id as typeof TEAM8_OKINAWA_MOMENTS[number])&&TEAM8_OKINAWA_RESPONSES.has(e.response)){
      const saved=e.response.endsWith('-save');
      const prior=a.memories.some(memory=>memory.id!==e.id&&TEAM8_OKINAWA_MOMENTS.includes(memory.id as typeof TEAM8_OKINAWA_MOMENTS[number])&&TEAM8_OKINAWA_RESPONSES.has(memory.response));
      const callback=prior?' 這是你自己的消息先後記憶；不補造成員私人回應、票券、旅行或到場紀錄。':'';
      const text=e.id===OKINAWA_ANNIVERSARY_NOTICE
        ?saved?'你保存了Team 8沖繩兩周年的預定日期與47人公告名單；預定名單不等於兩日到場名冊。':'你讀到Team 8官方公布的沖繩兩周年兩日安排與預定47人名單；成員可能缺席，這不是實際出席統計。'
        :e.id===OKINAWA_TICKET_NOTICE
          ?saved?'你保存了追加座位申請窗口與官方票價；申請數、中選率及個人結果仍未知。':'你讀到追加指定席公告：票價4,800円，超額時抽選而非先到先得；這不表示你提交申請或負擔得起交通。'
          :e.id===OKINAWA_SCHEDULE_UPDATE
            ?saved?'你保存了官方修訂後的時間與交通提醒；記錄不代表改過自己的行程。':'你讀到3月25日官方更新：開場12:00、祭典13:00–15:00、演唱會17:00；附近停車場資訊亦有改動，個人交通未知。'
            :e.id===OKINAWA_DAY1_REPORT
              ?saved?'你保存了首日回顧標題。三位不參加者及三人宣布畢業都只按官方報道記錄，正式離隊日期未知。':'你讀到首日官方回顧：横山結衣、佐藤栞、谷優里當日不參加；藤村菜月、山本亜依、岩﨑萌花宣布畢業。此公告不確定正式離隊日期。'
              :saved?'你保存了第二日回顧，記下「夢へのルート」首演與藤村菜月最後致意；報道數字仍按原文口徑。':'你讀到第二日官方回顧：「夢へのルート」首次演出、山田菜々美擔任Center，藤村菜月作為Team 8成員最後致意；約數不作售票或去重人數。';
      const source=e.id===OKINAWA_ANNIVERSARY_NOTICE?'S827官方預定公告；不作實際到場名冊':e.id===OKINAWA_TICKET_NOTICE?'S828官方追加座位案內；無抽選率':e.id===OKINAWA_SCHEDULE_UPDATE?'S829官方交通／時程修訂；個人路線未知':e.id===OKINAWA_DAY1_REPORT?'S830官方首日回顧；正式離隊日未知':'S831官方第二日回顧；「延べ4,800人」是報道口徑';
      note(s,text+callback+team8OkinawaLifeCue(s),'neutral',[source],m.sources);return null;
    }
    if(SEIBU_DOME_MOMENTS.includes(e.id as typeof SEIBU_DOME_MOMENTS[number])&&SEIBU_DOME_RESPONSES.has(e.response)){
      const saved=e.response.endsWith('-save');
      const compared=e.response.endsWith('-compare')||e.response.endsWith('-check');
      const priorNotice=a.memories.some(memory=>memory.id===SEIBU_DOME_NOTICE&&(memory.response==='seibu-notice-read'||memory.response==='seibu-notice-save'||memory.response==='seibu-notice-compare'));
      const priorGuide=a.memories.some(memory=>memory.id===SEIBU_DOME_GUIDE&&(memory.response==='seibu-guide-read'||memory.response==='seibu-guide-save'||memory.response==='seibu-guide-compare'));
      const priorDay1=a.memories.some(memory=>memory.id===SEIBU_DOME_DAY1&&memory.response!=='ignore');
      const priorTeam4=a.memories.some(memory=>memory.id===SEIBU_DOME_TEAM4&&memory.response!=='ignore');
      const callback=e.id===SEIBU_DOME_OVERSEAS&&priorNotice?' 你先前讀過或保存三日公告，現在才遇到官方英文海外特別路線；這只連起個人讀報順序，不表示申請、入境或中選。':e.id===SEIBU_DOME_DAY1&&priorGuide?' 你早前留意過首日防暑與入口提醒，現在再讀到官方的部分演出回顧；先前查閱不表示曾到場或搭乘臨時列車。':e.id===SEIBU_DOME_FINAL&&(priorNotice||priorGuide||priorDay1||priorTeam4)?' 你此前曾看過檔期、場館指引或前一日報道；這是你自己的新聞次序，不補成買票、請假、旅行、出席或連續追看。':'';
      const text=e.id===SEIBU_DOME_NOTICE
        ?compared?'你把7月22、23、24日三場放在自己的暑期班表旁，也記下柱の会先行申請窗口和公告價格。是否有會籍、實際資格、中選率、一般發售與交通成本仍未知；日程表不等於申請或請假。'
          :saved?'你保存了西武ドーム三日公演、各日開場時間及官方會員先行公告。這只是日期筆記；未記錄你的會員身分、買票或中選結果。'
          :'你讀到AKB48官方列出的三日公演安排和柱の会會員先行條件。未有抽選率或結果；同一週末可以吸引你，也可以只是日曆上一條消息。'
        :e.id===SEIBU_DOME_OVERSEAS
          ?compared?'你按官方英文頁逐項核對海外居住、入境證明、申請日、在日本收信和日圓付款條件。這條特別途徑不適用於居日外國人；沒有填表、寄信、核驗簽證或模擬中籤。'
            :saved?'你保存了海外特別路線與每場分開電郵申請的日期。官方沒給出價格、容量或中選結果，這份記錄不代表你符合條件或準備旅行。'
            :'你讀到官方為海外居住者列出的限量電郵抽選條件。它有明確的入境、收信和現場付款要求；當時是否能配合，仍由你自己的地域與生活安排決定。'
        :e.id===SEIBU_DOME_GUIDE
          ?compared?'你把防暑、救護、臨時列車和入口限制與工作班表、照顧、天氣準備和休息需要並列。官方指南是安全安排，不是事故紀錄或你到場的證明。'
            :saved?'你保存了當日防暑和入口提醒，記得三壘側16:00至16:30限制與一壘側替代入口。這是讀到指引的記憶，沒有替你記錄票位、交通或身體狀況。'
            :'你讀到官方場館指南對防暑、救護點、臨時列車及入口的提醒；這些安排可能影響有票觀眾的計劃，但不代表你有票或需要前往。'
        :e.id===SEIBU_DOME_DAY1
          ?compared?'你把三日排期與官方翌日挑選的首日節目片段並列。姊妹團、Team 4和研究生出現在部分報道中；完整歌單、逐曲演出名單與每個人的反應仍未知。'
            :saved?'你保存了7月22日首場已舉行、翌日刊出官方相片回顧的日期線索。這不是你的現場回憶，也沒有把選出的節目片段當成完整清單。'
            :'你讀到AKB48官方對7月22日首場的部分相片與節目回顧。Team 4／研究生及SKE48、NMB48、SDN48都在選出的舞台片段中；這不等於完整出演名冊。'
        :e.id===SEIBU_DOME_TEAM4
          ?compared?'你把兩則相鄰公告分開記下：7月22日官方相片回顧，及7月23日的大場美奈任命、阿部マリア與入山杏奈正式加入。阿部在研究生預備戰時的身分不由後來任命倒填。'
            :saved?'你保存了7月23日チーム4的三項公開人事。這是你選擇留意的工作消息，不是成員私人回應或整隊完整名單。'
            :'你讀到AKB48官方公布大場美奈擔任チーム4キャプテン，阿部マリア與入山杏奈正式加入。公告亦明確保留阿部當時尚未正式升格的時間點。'
        :compared?'你回看自己先前留下的檔期、入口提醒或首日新聞，再讀ORICON對最終場的統計。約9萬是三日合計、45曲與約3個半小時是7月24日最終場；來源沒有記錄你的出席。'
          :saved?'你保存了ORICON對首次巨蛋公演、三日合計約9萬人次和最終場摘要的報道。數字仍按該媒體口徑，不能拆作每場人數或不同觀眾數。'
          :'你讀到ORICON對7月24日最後一場的報道：全程45曲、約3個半小時，並記錄江口愛実登台；約9萬人次是三日合計。這是媒體回顧，不是你在場的證明。';
      const evidence=e.id===SEIBU_DOME_NOTICE?'AKB48官方柱の会先行公告 AKB15-S580；當時會員申請條件不等於玩家資格':e.id===SEIBU_DOME_OVERSEAS?'AKB48官方英文海外申請頁 AKB15-S581；頁面容量、價格與實際結果未知':e.id===SEIBU_DOME_GUIDE?'AKB48官方當日場館指南 AKB15-S583；安全指引不代表有事故':e.id===SEIBU_DOME_DAY1?'AKB48官方7月23日首日相片回顧 AKB15-S584；只列部分節目':e.id===SEIBU_DOME_TEAM4?'AKB48官方Team 4人事公告 AKB15-S585；不推完整在籍區間或私人互動':'ORICON 2011-07-25報道 AKB15-S586；約9萬為三日合計口徑';
      note(s,`${text}${callback}${seibuDomeLifeCue(s)}`,'neutral',[evidence],m.sources);return null;
    }
    if(KOHAKU_MOMENTS.includes(e.id as typeof KOHAKU_MOMENTS[number])&&KOHAKU_RESPONSES.has(e.response)){
      const saved=e.response.endsWith('-save');
      const kohakuReturnRead=s.akb!.memories.some(memory=>memory.id==='akb-2009-kohaku-return-selection'&&memory.response!=='ignore');
      const callback=e.id===KOHAKU_ABSENCE&&a.memories.some(memory=>memory.id===KOHAKU_REPORT&&(memory.response==='kohaku-report-read'||memory.response==='kohaku-report-save'))?' 你先前讀過NHK Hall演出報道，這次再看到公開名單；兩個節點只構成你的個人閱讀順序，不能說成缺席原因。':e.id===KOHAKU_NEWYEAR&&kohakuReturnRead?' 你早前留意2009年出場名單公告，現在遇上官方研究生網誌回望前夜舞台；這不代表你看過直播或跟完全部演出。':'';
      const text=e.id===KOHAKU_REPORT
        ?saved?'你保存了一篇2008年NHK Hall演出報道。89人與33曲是マイナビニュース的報述，照片說明的12人並非完整出演名冊。':'你讀到マイナビニュース對前一日NHK Hall演出的報道。文章報稱AKB48與SKE48合計89人、33曲，並引述成員對再次登上紅白的期待；這不是入選通知，也不是全體粉絲心聲。'
        :e.id===KOHAKU_ABSENCE
          ?saved?'你保存了第59回紅白完整名單線索：同期報道所列53組沒有AKB48。公開來源沒有寫出原因。':'你讀到同期公布的第59回紅白完整名單報道：53組中沒有AKB48。消息可能令你失望，也可能只是資料；當時未入坑、較遲讀到或不在意，都可以是你的經歷。來源不提供缺席原因。'
          :saved?'你保存了高松恵理2010年元旦網誌中的兩首曲名與研究生回顧；文章沒有完整出演名冊。':'你讀到9期研究生高松恵理於元旦發表的官方網誌。她回顧紅白前夜舞台，提到《RIVERサプライズ！紅白Remix》與研究生參與《涙サプライズ！》；這是公開網誌，不是全員上台名單或你的觀看紀錄。';
      const evidence=e.id===KOHAKU_REPORT?'マイナビニュース同期報道；89人、33曲及紅白期待均歸因報道':e.id===KOHAKU_ABSENCE?'日刊スポーツ公布53組名單報道與マイナビニュース完整名單；來源沒有缺席原因':'AKB48官方成員署名網誌；回顧不等於完整cast或玩家親歷';
      note(s,text+callback+kohakuLifeCue(s),'neutral',[evidence],m.sources);return null;
    }
    if(REQHOUR_MOMENTS.includes(e.id as typeof REQHOUR_MOMENTS[number])&&REQHOUR_RESPONSES.has(e.response)){
      const saved=e.response.endsWith('-save');
      const purchased=e.response==='reqhour-dvd-order'||e.response==='reqhour-photobook-order'||e.response==='reqhour-early-box-order';
      const reqHourRankingMemory=a.memories.some(memory=>memory.id===REQHOUR_FINAL&&(memory.response==='reqhour-ranking-read'||memory.response==='reqhour-ranking-save'));
      const reqHourProductMemory=a.memories.some(memory=>memory.id===REQHOUR_PRODUCT&&(memory.response==='reqhour-product-read'||memory.response==='reqhour-product-save'||REQHOUR_PURCHASES.has(memory.response)));
      const priorRanking=e.id!==REQHOUR_FINAL&&reqHourRankingMemory;
      if(purchased){a.modeledBudgetChoices??=[];a.modeledBudgetChoices.push(e.response==='reqhour-dvd-order'?'request-hour-2008:dvd':e.response==='reqhour-photobook-order'?'request-hour-2008:photobook':'request-hour-2008:early-box');}
      const text=e.id===REQHOUR_FINAL
        ?saved?'你保存了一位觀眾對首屆Request Hour最後一夜的榜單摘要；作者的個人感想沒有被寫成所有粉絲的共同反應。':'你讀到一位觀眾在2008年1月24日刊出的最後夜記錄：第25至1位依次倒數，榜首是「桜の花びらたち」。作者自述只看四晚中的兩晚；文中51名參與者為單一觀眾的名單，不是官方完整cast。'
        :e.id===REQHOUR_PRODUCT
          ?purchased?`你在本作的預算模型選了${e.response==='reqhour-dvd-order'?'DVD':e.response==='reqhour-photobook-order'?'写真集':'早鳥BOX'}路徑，扣除${c.cost}遊戲生活單位。來源公告並不證明你的實際資格、訂單、配送或後來觀看。${e.response==='reqhour-early-box-order'?' 選擇期限按公告至7月21日。':''}`:saved?'你保存了官方商品公告的內容、標價和預約期限；公告發售日與官方目錄索引的日期差異仍保留，不把預定商品寫成已送達。':'你讀到官方預約公告：DVD約370分鐘、三片收錄全100曲；写真集與BOX各有不同方案。線上運費／代引費另計，早鳥價有期限。官方頁的7月25日與目錄索引7月26日差異不裁定。'
          :saved?'你保存了ORICON在2014年回顧的首屆資料；這是後來才讀到的整理，不是2008年即時知情。':'你讀到ORICON在2014年對Request Hour的回顧：文章確認2008年初辦、粉絲投票格式及「桜の花びらたち」首屆第一。2008年投票規則與你的參與仍未知。';
      const callback=priorRanking&&e.id===REQHOUR_PRODUCT?' 你之前只讀過一位觀眾的榜單；這是後來的官方商品預約公告，不代表當時到場。':e.id===REQHOUR_RETRO&&(reqHourRankingMemory||reqHourProductMemory)?' 這段後見回顧接上你先前的閱讀／預算記憶；不補造成員熟悉度、購買完成或2008年投票。':'';
      note(s,`${text}${callback}${requestHourEarlyLifeCue(s)}`,'neutral',[e.id===REQHOUR_FINAL?'AKB15-S565單一觀眾當日文章；名單與感受歸因作者':e.id===REQHOUR_PRODUCT?'AKB15-S566官方預約公告；AKB15-S568為本輪無法讀取全文的目錄索引，日期差異未裁定':'AKB15-S567於2014年刊出的後見回顧；不倒推2008投票規則'],m.sources);return null;
    }
    if(e.id===TEAM_K_FINALE&&TEAM_K_FINALE_RESPONSES.has(e.response)){
      const saved=e.response==='team-k-finale-save';
      const text=saved
        ?'你只保存了Team K「PARTYが始まるよ」公演千秋樂和一位觀眾對時間、金錢及觀劇頻率的個人取捨；這不替你訂下往後追場密度，也不證明作者後來照計劃行事。'
        :'你讀到一位觀眾於2006-07-05 23:43刊出的千秋樂觀演記。作者自述抽選後第14巡入場、部分視線受柱影響，並描述演後有36名成員合唱《桜の花びらたち》；他亦回想自己此前密集追場，打算因時間與金錢降低頻率。這只是單一作者的所見、經歷和當時計劃，不是官方當晚完整名單、一般票務規則或粉絲共識。';
      note(s,`${text}${teamKFinaleLifeCue(s)}`,'neutral',[saved?'玩家保存的是單一觀眾的觀演節奏反思':'AKB48＠メモリスト同日觀演記；全部票序、視線、驚喜及未來計劃均歸因作者，不推定玩家到場或作者後續實際行為'],m.sources);return null;
    }
    if(TEAM_K_OPENING_MOMENTS.includes(e.id as typeof TEAM_K_OPENING_MOMENTS[number])&&TEAM_K_OPENING_RESPONSES.has(e.response)){
      const saved=e.response.endsWith('-save');
      const later=e.id===TEAM_K_SEATING_NOTE;
      const priorNotice=later&&a.memories.some(memory=>memory.id===TEAM_K_OPENING_NOTICE&&memory.response!=='ignore');
      const callback=priorNotice?' 你之前已把初日換票通知放進個人筆記；現在再看到官方同日座席補記，這只連起你自己的閱讀次序，不表示你當天入場。':'';
      const text=later
        ?saved?'你只保存了官方對椅席增加與立見區後移的摘要；實際容量、視線改善及觀眾整體反應仍未知。':'你讀到AKB48 Official Blog於2006-07-08刊出的Team K「青春ガールズ」初日補記。文章所述是座席安排與希望更多觀眾能坐下的目標，不是測量結果、完整出演名單或你的觀演記憶。'
        :saved?'你保存了Team K「青春ガールズ」7月8日初日及16:00換票提示；「購入予約券」取得方式與個人入場資格仍未知。':'你讀到AKB48 Official Blog於2006-07-05刊出的Team K初日通知：7月8日開演，劇場開門時間改為16:00，公告要求持「購入予約券」者自16:00起換票；預約券取得方式、票量與入場結果沒有說明。';
      note(s,text+callback+teamKOpeningLifeCue(s),'neutral',[later?'AKB48官方同日座席補記；只反映公告所述安排與目標':'AKB48官方事前換票通知；不推定預約券來源、玩家資格或入場'],m.sources);return null;
    }
    if(TEAM_ROLLOUT_MOMENTS.includes(e.id as typeof TEAM_ROLLOUT_MOMENTS[number])&&TEAM_ROLLOUT_RESPONSES.has(e.response)){
      const saved=e.response.endsWith('-save');
      const text=e.id===TEAM_SHUFFLE_NOTICE
        ?saved?'你只保存了「組閣祭り」新聞節點，沒有把staff所述的未具名成員反應套到任何一位實名成員身上。':'你讀到AKB48 Official Blog在組閣後的staff回顧。文中說有數名未具名成員受衝擊；名字未列出，這不代表所有成員或玩家的反應。'
        :e.id===TEAM_K_RESET
          ?saved?'你只留下「RESET」及初日日期作日後線索；沒有生成觀演或完整cast知識。':'你讀到一位觀演者對「RESET」初日的記錄。作者把16位台上演者與四位前座女孩分開記述；這是單篇觀演報告，不是官方完整首日名冊或你的入場記憶。'
          :e.id===TEAM_B_THEATER
            ?saved?'你只保存「シアターの女神」初日日期；沒有因此熟悉所有新隊員或舊隊陣容。':'你讀到日刊スポーツ對「シアターの女神」初日的報道：文章稱16人編成中有13人更替，並轉述柏木由紀的公開目標。數字與發言均只按該報口徑，不代替完整名冊或其他成員心聲。'
            :saved?'你只記下「目撃者」初日標題；兩度延期的原定日期仍未知。':'你讀到日刊スポーツ的「目撃者」初日報道。兩度延期及原因按該報的說法，沒有原定日期；篠田麻里子與前田敦子的公開舞台發言只按報道轉述。';
      note(s,`${text}${teamRolloutLifeCue(s)}`,'neutral',[saved?'玩家保存來源標題；不生成對隊伍或成員的完整認知':'來源限定的staff文章、單一觀演者報告或同期新聞；不代表玩家親歷或粉絲共識'],m.sources);return null;
    }
    if(BUDOKAN_MOMENTS.includes(e.id as typeof BUDOKAN_MOMENTS[number])&&BUDOKAN_RESPONSES.has(e.response)){
      const reading=e.response==='budokan-first-read'||e.response==='budokan-wowow-read';
      const text=e.id===BUDOKAN_FIRST
        ?reading?'你讀到スポニチ於2009年8月22日20:37 JST刊出的首日報道。文章稱AKB48首次登上日本武道館，並報道AKB48、研究生與SKE48合計74人、演唱30多首、約2小時40分鐘和約1萬人入場；數字與規模只歸因於該報，不是完整名單、獨立核數或你的出席紀錄。':'你保存了「AKB48初武道館」的報道日期與標題，沒有生成購票、交通、到場或觀演。'
        :e.response==='budokan-wowow-calendar'?'你把WOWOW公布的10月31日20:00 JST預定檔期與自己的工作／課堂／家庭日程並列，並記下還要核對當時服務與設備。這不代表成功接收或觀看。':e.response==='budokan-wowow-save'?'你保存了WOWOW新聞稿中的10月31日20:00 JST預定播送日期；公告不證明播送如期完成或你能收看。':'你讀了WOWOW於2009年8月31日發布的新聞稿。它預告8月23日公演於10月31日20:00獨家播送，並以播送方角度回顧舞台與新體制發表；沒有建立玩家訂閱、接收或觀看。';
      note(s,`${text}${budokanLifeCue(s,e.id===BUDOKAN_BROADCAST)}`,'neutral',[e.id===BUDOKAN_FIRST?'スポニチ同期報道中的人數和出演規模；非核數或完整名單':'WOWOW新聞稿的預定播送資訊；不證如期播出或個人接收'],m.sources);return null;
    }
    if(KAGEKIDAN_MOMENTS.includes(e.id as typeof KAGEKIDAN_MOMENTS[number])&&KAGEKIDAN_RESPONSES.has(e.response)){
      const text=e.id===KAGEKIDAN_NOTICE
        ?e.response==='kagekidan-schedule-read'?'你讀了AKB48官方Blog於2009年10月5日公布的《∞・Infinity》演員與公告日程。A組秋元才加・高橋みなみ、B組宮澤佐江・柏木由紀各有七個預定時段；公告列指定席5,500円及預售／一般發售日。你沒有申請或購票，實際票量與中籤結果也不在來源內。':e.response==='kagekidan-schedule-save-a'?'你只把A組日期留在私人日程比較筆記。它記錄的是當時偏好的演員組合，不是已申請、買票、請到假或看戲。':e.response==='kagekidan-schedule-save-b'?'你只把B組日期留在私人日程比較筆記。它記錄的是當時偏好的演員組合，不是已申請、買票、請到假或看戲。':'你花時間把14個官方預定時段與自己的學校、工作或家庭安排並列。這份比較沒有扣除公告票價，亦不生成票務結果、交通安排或出席。'
        :e.id===KAGEKIDAN_PRESS
          ?e.response==='kagekidan-pia-read'?'你讀到Ticket Pia於2009年10月30日20:00 JST刊出的報道：公開ゲネプロ及記者會在前一日舉行，報道列出四位主角與広井王子，並介紹作品從劇場公演曲目重新編排；文中稱全14公演，沒有提供逐場實演紀錄。':'你把Ticket Pia的公開彩排報道日期與標題存下；這只代表保存消息，不是看過彩排或任何一場演出。'
          :e.response==='kagekidan-diary-read'?'你讀到一位觀眾於2009年11月7日刊出的日記。作者自述觀看宮澤佐江・柏木由紀組當日下午最後一場，並稱首次到シアターGロッソ；這只代表作者個人經歷與觀感。':'你只留下「一位觀眾的Gロッソ日記」作回看線索，不把作者經歷寫成自己的現場記憶。';
      note(s,`${text}${kagekidanLifeCue(s)}`,'neutral',[e.id===KAGEKIDAN_DIARY?'一位作者的同期自述；不是粉絲整體觀點或玩家出席紀錄':e.id===KAGEKIDAN_PRESS?'Ticket Pia同期報道；不提供逐場as-run清單或玩家出席':'官方公告的演員與售票時程；遊戲日程偏好不代表票務申請'],m.sources);return null;
    }
    if((e.response==='paris-expo-report-read'||e.response==='paris-expo-report-save')&&e.id===PARIS_EXPO_REPORT){
      const reading=e.response==='paris-expo-report-read';
      const cue=parisExpoLifeCue(s);
      const text=reading?'你讀到日刊スポーツ於2009年7月4日刊出的巴黎現場報道：記者以7月3日為現場日期，稱AKB48唱跳10曲，當中包括《涙サプライズ！》。現場歡呼和日語回應只按該記者描述；文章沒有完整演出名單、分場觀眾數，亦沒有你的出席資料。':'你把「AKB48於巴黎Japan Expo演出」與報道日期存作回看線索；這不表示你曾赴法、看過演出或在當年接觸到日刊スポーツ。';
      note(s,`${text}${cue}`,'neutral',[reading?'玩家閱讀一篇日本同期媒體的事後報道':'玩家保存新聞標題；沒有生成旅行或現場活動'],m.sources);return null;
    }
    if(e.response==='chocolove-follow'&&e.id===CHOCOLOVE_ANNOUNCEMENT){note(s,'你決定把Chocolove from AKB48列入自己的追看清單。這是玩家興趣，不代表買CD、赴大阪、觀看動畫或成為任何成員的私人熟人。','neutral',['官方公告只說明組合與預定工作；追看方向由玩家選擇'],m.sources);return null;}
    if(e.response==='chocolove-defer'&&e.id===CHOCOLOVE_ANNOUNCEMENT){note(s,'你先記下歌曲預定的6月6日發行日，等有空再決定是否留意。沒有購買、持券、出行或收聽紀錄。','neutral',['發行日是公告中的預定日期；不推定玩家實際採取後續行動'],m.sources);return null;}
    if(e.response==='chocolove-report-read'&&e.id===CHOCOLOVE_OSAKA_REPORT){note(s,'你讀到一位作者對4月1日大阪巡演最終場的記述：主場落幕後，文章記下Chocolove介紹及三人演唱。這只代表讀報，不是你本人到場、觀眾共同反應或完整演出記錄。','neutral',['同期目擊報告只代表一位作者；官方公告是預定安排，不能代替當日完整紀錄'],m.sources);return null;}
    if(e.response==='chocolove-stream-check'&&e.id===CHOCOLOVE_STREAM){note(s,'你核對過同期媒體所報的免費串流期限與設備條件。這只記錄查詢，不表示Yahoo!動画在所在地可用、你的電腦相容或已成功播放。','neutral',['RBB TODAY報道服務期限至2007-07-05；所在區域及個人設備結果未知'],m.sources);return null;}
    if(e.response==='chocolove-stream-attempt'&&e.id===CHOCOLOVE_STREAM){note(s,'你按自己的網路、設備和日程試著開啟歌曲串流。只記錄一次虛構玩家嘗試，不宣稱成功播放、完整收聽或需要付費。','neutral',['媒體報道不證明個別玩家服務可用；結果刻意保留unknown'],m.sources);return null;}
    if(e.response==='women-only-apply'&&e.id===WOMEN_ONLY_NOTICE){
      if(s.date>'2007-05-27')throw new Error('女性限定公演的模擬申請已超過來源列明的截止日');
      const selected=draw(s.rng,'akb.women-only.application')<WOMEN_ONLY_GAME_SELECTION_CHANCE;
      for(let i=a.memories.length-1;i>=0;i--){if(a.memories[i]!.id===WOMEN_ONLY_NOTICE){a.memories[i]!.response=selected?'women-only-result-selected':'women-only-result-not-selected';break;}}
      note(s,'你選擇模擬寄出一封女性限定公演申請；本作把結果留到官方預定通知日5月28日才呈現，不記真實申請、資格審核或外部郵件送達。','neutral',[`抽選結果使用本作${Math.round(WOMEN_ONLY_GAME_SELECTION_CHANCE*100)}%遊戲參數，沒有歷史中籤率依據；來源只稱預約信件超過劇場定員`],m.sources);
      return null;
    }
    if((e.response==='women-only-check'||e.response==='women-only-defer')&&e.id===WOMEN_ONLY_NOTICE){
      note(s,e.response==='women-only-check'?'你核對了官方女性限定公演公告、電郵方法與5月27日截止日，再按自己的身份判斷是否適用。沒有送出外部申請或預約。':'你先不作申請，等公演後的官方回顧或媒體報道；延期不會變成當年出席。','neutral',['公告沒有刊登日、票價、名額、抽選率或詳細身份審核政策；玩家接觸渠道是虛構遭遇'],m.sources);return null;
    }
    if(e.response==='women-only-result-plan'&&e.id===WOMEN_ONLY_RESULT){
      note(s,`你把模擬當選名額放進日程比較，先看交通、工時、課堂及家庭同行。這是玩家計劃，不等於買票或假期獲批。${womenOnlyLifeCue(s)}`,'neutral',['來源公告預定5月28日通知當選者；個人模擬結果及計劃是遊戲假設'],m.sources);return null;
    }
    if(e.response==='women-only-contingency-check'&&e.id===WOMEN_ONLY_RESULT){
      note(s,'你讀了候補整理券與咖啡區螢幕安排。這只是了解替代路徑；沒有推定你到場、取得候補號或看到演出。','neutral',['官方規則列取消時按整理券號碼售票，沒有提供取消率或個別候補結果'],m.sources);return null;
    }
    if(e.id===WOMEN_ONLY_PERFORMANCE&&e.response==='women-only-attend'&&s.date==='2007-06-03'){
      a.visits.push({id:WOMEN_ONLY_PERFORMANCE,date:'2007-06-03',kind:'theater'});s.fan.active=true;s.fan.memories++;
      note(s,'你在虛構玩家經歷中按模擬當選與目前資源前往AKB48劇場。只留下遊戲內觀演記憶；票價為抽象生活單位，不是歷史票價，亦不證明任何真實玩家入場。'+meetAtVenue(s,WOMEN_ONLY_PERFORMANCE,s.date),'positive',['官方公告列6月3日13時公演及當選信12:20前購票；玩家行程與模擬抽選是GAME_ASSUMPTION'],m.sources);return null;
    }
    if(e.id===WOMEN_ONLY_PERFORMANCE&&e.response==='women-only-cafe'&&s.date==='2007-06-03'){
      a.visits.push({id:WOMEN_ONLY_PERFORMANCE,date:'2007-06-03',kind:'theater-cafe-monitor'});s.fan.active=true;s.fan.memories++;
      note(s,'你在虛構玩家經歷中選擇咖啡區螢幕觀看；這不等於進入劇場觀眾席、取得正式票或與成員互動。官方未列咖啡區收費，本作只計抽象交通與時間。','positive',['官方公告提供咖啡區螢幕作替代方案；個人觀演是玩家故事'],m.sources);return null;
    }
    if(e.id===WOMEN_ONLY_PERFORMANCE&&e.response==='women-only-standby'&&s.date==='2007-06-03'){
      note(s,'你在虛構玩家經歷中前往詢問取消候補整理券。這只記錄排隊／候補嘗試；沒有擲造取消、售票、觀眾席入場或咖啡區觀看結果。','neutral',['官方規則為若有取消才依整理券號碼售票；取消與個人候補結果unknown'],m.sources);return null;
    }
    if(e.id===WOMEN_ONLY_PERFORMANCE&&e.response==='women-only-decline'){
      note(s,'你沒有安排前往6月3日公演；工作、課堂、家庭、距離或個人選擇都可以先放在追星之前。錯過一場不會扣除興趣，也不表示退坑。','neutral',['是否申請、適用資格與能否到場屬虛構玩家路線'],m.sources);return null;
    }
    if(e.id===WOMEN_ONLY_AFTERMATH&&e.response==='women-only-recap-read'){
      note(s,'你讀到官方6月4日後記：粉絲執行委員事前準備螢光棒與mix指引，官方轉述問卷中不少人初次觀劇或看過未滿十場，並寫到演後Chocoloveハイタッチ及本月Team B女性限定公演的計劃。問卷分母與下一場日期都沒有公布。','neutral',['這是官方後記摘要；問卷屬官方轉述，不能代表所有女性粉絲；不推成完整Team K出演名單'],m.sources);return null;
    }
    if(e.id===WOMEN_ONLY_AFTERMATH&&e.response==='women-only-sl-check'){
      note(s,'你核對了官方後記所列的Second Life「Chocolove House」入口、免費註冊／下載資訊及圖像效能要求。這只記錄查詢，不表示所在地可連線、設備相容或帳戶已建立。','neutral',['官方後記稱虛擬場景於6月4日正午開放；個人接觸與服務可達性未知'],m.sources);return null;
    }
    if(e.id===WOMEN_ONLY_AFTERMATH&&e.response==='women-only-sl-attempt'){
      note(s,'你按自己的電腦與網路條件嘗試進入Second Life內的Chocolove House。只記錄虛構嘗試；不宣稱成功登入、看完演出、聽到歌曲或與任何成員聊天。','neutral',['官方後記提醒圖像效能可能令程式無法啟動；個人設備、地域連線及結果unknown'],m.sources);return null;
    }
    if(e.id===WOMEN_ONLY_MEDIA&&e.response==='women-only-media-read'){
      note(s,'你讀到BARKS記述：秋元才加、中西里菜、宮澤佐江在第二次安可演出「明日は明日の君が生まれる」與「チョコレート」，其後接受訪問。報道稱「300人もの女性ファン」，但沒有刊登日期或計數方法；這是媒體約數，不是稽核人數或你的出席紀錄。','neutral',['同一活動的媒體記述與6月4日官方後記分開保存；不把兩份名單以外推成完整出演名單'],m.sources);return null;
    }
    if(e.id===SEIFUKU_SHIBUYA_REPORT&&e.response==='seifuku-report-read'){
      note(s,'你讀到ORICON在2月1日19時刊出的消息：AKB48於《制服が邪魔をする》發售日到澀谷作街頭表演，三個大型螢幕播放MV，前田敦子談到在澀谷演出的期待。文章沒有列14名選拔全員或現場觀眾數；這是讀報記憶，不是你的目擊。','neutral',['事件日期2007-01-31；遊戲2月2日才呈現19時刊出的報道；不生成玩家到場'],m.sources);return null;
    }
    if(e.id===SEIFUKU_SHIBUYA_REPORT&&e.response==='seifuku-release-check'){
      note(s,'你查看Sony Music唱片目錄：單曲於2007-01-31發售，初回生產限定盤列「1,500円＋税」、兩枚裝，曲目包括「制服が邪魔をする」與「Virgin love」。遊戲沒有把歷史定價換算成玩家支出；查看目錄也不代表已購買。','neutral',['唱片規格／定價依Sony目錄；無玩家購買或活動資格紀錄'],m.sources);return null;
    }
    if(KASHIWAGI_SOLO_RESPONSES.has(e.response)) {
      const text=e.id===KASHIWAGI_SHORTCAKE_CHART_NOTICE?e.response==='kashiwagi-chart-read'?'你讀了Avex於2013年2月7日發布的公告：它稱「ショートケーキ」在2/6付ORICON日榜第一；不是週榜、銷量枚數或粉絲人數。':'你保存了公告列出的作品、日榜口徑與日期；未推定收聽或購買。':e.response==='kashiwagi-bluray-read'?'你查看了Avex目錄列示的2nd solo live Blu-ray名稱與2013年6月19日商品發售日期；不代表你持有或看過影像。':'你把官方影像商品列示日期存成日後回看線索；商品可得性、購買與播放未知。';
      note(s,text,'neutral',['來源只證明官方公告／目錄文字；玩家閱讀與保存是虛構選擇，不推定成員私人回應'],m.sources);return null;
    }
    const streamSession=streamPurchase&&e.response.startsWith('stream-single:')?AKB_CONCERT_SCHEDULE_OVERRIDES['budokan-20']?.sessions.find(session=>session.dateTime===e.response.slice('stream-single:'.length))?.label:null;
    note(s,e.response==='ignore'?`你沒有深入${m.title}，世界上的消息與自己的喜好可以不同。`:e.response==='local-attend'?`在遊戲生活模擬中，你按當時可用時間前往なんば店試了歌詞小測；未模擬答題結果、贈品資格或真實活動費用。`:e.response==='local-check'?`你核對了幕張公告中適用的初回限定盤活動券與自己的工作、家庭安排；這不證明你已持券、獲批假期或到場。`:e.response==='local-plan'?`你在遊戲中為幕張公告安排了交通生活單位、時間及空檔；這只是一項虛構計劃，沒有記錄購票或實際出席。`:e.response==='stream-defer'?`你先不買${m.title}的配信票；決定可在售票期限前再看一次。所在地服務、付款方式和觀看時間尚未由本作核實。`:e.response==='stream-pass'?`你在模擬中選擇購買${m.title}的六場通行券；只記錄玩家決定，不代表平台交易成功或實際觀看。`:`${m.title}成為你的一次接觸；${e.response==='buy'?'留下普通CD收藏，不附加活動資格。':streamSession?`選擇${streamSession}單場配信券；購票不代表已觀看。`:e.response==='dance'?'你和身邊的人練了一段舞；只記錄玩家選擇，不推定公開投稿或觀眾反應。':'尚未替你決定是否成為粉絲。'}`,'neutral',[],m.sources);
  }
  if(e.type==='member_focus'){
    const member=akbMember(e.memberId),m=akbMoment(e.momentId);
    if(!member||!m||!memberListedForMoment(m,member.id)||!memberIsEligible(member,s.date,m.id))throw new Error('成員提示與當時事件名單或可選時點不符');
    a.deferredMemberRosters=(a.deferredMemberRosters??[]).filter(item=>item.momentId!==m.id);
    const focus=a.memberFocus??(a.memberFocus=[]);
    if(!focus.some(x=>x.memberId===member.id))focus.push({memberId:member.id,firstNotedAt:s.date,moments:[m.id]});
    else {const existing=focus.find(x=>x.memberId===member.id)!;if(!existing.moments.includes(m.id))existing.moments.push(m.id);}
    s.fan.aware=true;s.fan.encounters++;s.fan.interest=clamp(s.fan.interest+6);
    a.memories.push({id:m.id,observed:s.date,response:'member_focus',echoed:false});
    note(s,`你記下了想多了解${member.nameJa}。這是自己的關注方向，不推定成員的私人想法或回應。`,'positive',['姓名與名單日期依事件列出的來源；個人興趣為玩家選擇'],m.sources);
  }
  if(e.type==='apply'){
    const p=s.pending!.akb!.pool!;
    if(p.id===KASHIWAGI_2016_FIRST_TOUR){
      a.scheduled={pool:structuredClone(p),count:e.count,submitAt:s.date,preparedAt:s.date,...(e.dates?{dates:[...e.dates]}:{}),resultDate:'2016-04-05',phase:'primary',waitlistRegistered:e.waitlist===true};
      note(s,`已按遊戲安排申請${e.count}場；遊戲時鐘會在4月5日顯示初回模擬抽選。${e.waitlist?'你亦選擇初回未中時參加4月8日的候補模擬抽選。':'這次只參加初回抽選。'}官方中選率未知，8%是遊戲假設。`,'neutral',['公告申請窗口與結果日期有官方來源；模擬勝率非史實'],p.sources);
      return null;
    }
    if(p.opens&&s.date<p.opens){a.scheduled={pool:structuredClone(p),count:e.count,submitAt:p.opens,preparedAt:s.date,...(e.dates?{dates:[...e.dates]}:{})};note(s,`已整理${p.title}的申請安排；等${p.opens}起才送出，現在不知道抽選結果。`);return null;}
    return settleDraw(s,p,e.count,s.date,e.dates);
  }
  if(['reserve','decline','home'].includes(e.type)){
    const d=a.draws.find(d=>!d.resolved);
    if(d){d.resolved=true;if(e.type==='reserve'){d.status='reserved';a.booking={pool:structuredClone(d.pool),paid:c.cost,bookedAt:s.date,...(e.eventDate?{eventDate:e.eventDate}:{})};}else if(d.wins)d.status='declined';
      if(d.pool.id===KASHIWAGI_2016_FIRST_TOUR&&d.phase==='primary'&&d.wins===0&&d.waitlistRegistered&&d.selectedDates?.length){
        a.scheduled={pool:structuredClone(d.pool),count:d.count,submitAt:s.date,preparedAt:s.date,dates:[...d.selectedDates],resultDate:'2016-04-08',phase:'waitlist',waitlistRegistered:true};
        note(s,'初回未中；你已預先登記候補，4月8日會再顯示一次獨立的遊戲模擬抽選。這不是官方抽選結果或保證中選。','neutral',['候補需在一般發售申請期間登記；官方公告的結果日期為4月8日'],d.pool.sources);
      }
    }
  }
  if(e.type==='attend'&&a.booking){
    const booking=a.booking,p=booking.pool,eventDate=booking.eventDate??s.date;
    const page=concertPage(s,booking,true);
    if(page)s.wellbeing=clamp(s.wellbeing+page.mood);
    recordEventOutcome(s,booking,'attend',page?.recollection);
    const encounter=hasJapaneseAudience(p)?meetAtVenue(s,p.id,eventDate):'';
    a.visits.push({id:p.id,date:eventDate,kind:p.kind});
    s.fan.active=true;s.fan.memories++;
    note(s,(page?.text??`你完成了${dateLabel(eventDate)}的${p.title}行程。舞台、旅途與當時的生活安排，成為自己的記憶。`)+encounter,'positive',['虛構玩家經歷；依公告所列日期及月度容量結算，不是官方實際入場證明'],p.sources);a.booking=null;
  }
  if(e.type==='skip'&&a.booking){
    const missed=a.booking,page=concertPage(s,missed,false);
    if(page)s.wellbeing=clamp(s.wellbeing+page.mood);
    recordEventOutcome(s,missed,'missed',page?.recollection);
    a.missed.push(missed.pool.id);a.booking=null;
    note(s,page?.text??'這次沒有成行。你把旅費與時間留給當前生活，喜愛不會因此被扣掉。',page && page.mood<0?'negative':'mixed');
  }
  if(e.type==='project'){a.projects.push(`${e.id}:${s.date}`);if(e.id==='language')s.skills.language=clamp(s.skills.language+1);}
  if(e.type==='echo')s.fan.memories++;
  if(e.type==='home')note(s,'你把關注留在日常，沒有新增現場親歷紀錄。');
  return null;
}
export function fandomLabel(s:State):string {return !s.fan.aware?'尚未接觸':s.fan.active?'正以自己的步調關注':s.fan.interest>=20?'熟悉的名字，仍在心裡':s.fan.interest>0?'開始有一點熟悉':'曾經聽過這個名字';}
