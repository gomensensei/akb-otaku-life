import type {State} from './engine';
import type {VitalChange} from './annual-stories';
import type {FanLife, FanOption} from './fan-life';
import {hasAttachments} from './journal-editions';
import {saveShared} from './old-fan-friends';
import {experiencePerson} from './experience-types';
import {akbMember} from '../world/akb-members-v52';

// Dates are theatre graduation performances, not announcements or solo-career end dates.
const theatreFarewells:Record<string,string>={
  '前田敦子':'2012-08-27','篠田麻里子':'2013-07-22','板野友美':'2013-08-27','秋元才加':'2013-08-28',
  '大島優子':'2014-06-09','高橋みなみ':'2016-04-08','小嶋陽菜':'2017-04-19','渡辺麻友':'2017-12-26',
  '峯岸みなみ':'2021-05-28','横山由依':'2021-12-09','柏木由紀':'2024-04-30',
};
export function departureFor(id:string){
  const member=akbMember(id);
  if(!member)return;
  const theatre=theatreFarewells[member.nameJa];
  if(theatre)return {date:theatre,kind:'劇場畢業公演'};
  if(member.publiclyUnavailableFrom)return {date:member.publiclyUnavailableFrom,kind:'活動休止'};
  if(member.publiclyActiveThrough)return {date:member.publiclyActiveThrough,kind:'團體活動告一段落'};
}
type Relation = 'pick'|'add'|'switch'|'return'|'reread'|'empty'|'hold';
type View = 'flutter'|'watch'|'craft'|'duet'|'divide'|'begin'|'belong'|'quiet';
type Page = {member:string; old?:string; relation:Relation; date:string; view?:View; previous?:View; echo?:boolean; reply?:string; replyDate?:string; prompted?:boolean; notice?:string; former?:'also'|'archive'; practice?:string; practicedAt?:string; influence?:string; companion?:string};
export type PerspectiveBook = {pages:Page[]; blank?:string};
const name=(id:string)=>akbMember(id)?.nameJa??id;
const year=(date:string)=>Number(date.slice(0,4));
const months=(a:string,b:string)=>(year(b)-year(a))*12+Number(b.slice(5,7))-Number(a.slice(5,7));
export const hasPerspectives=(s:State)=>hasAttachments(s.version);
type Voice={label:string; thought:string; detail:string; question:string; answers:[string,string]; replies:[string,string]; change:VitalChange};
const voices:Record<View,Voice>={
  flutter:{label:'承認自己有點像暗戀',thought:'你在紙邊練習說「我很喜歡你」。寫到第三遍，還是把紙反扣。光是想像自己說出口，耳朵就熱了。',detail:'那張反扣的紙',question:'紙角透出最後一個「你」字。今天還想怎樣讀它？',answers:['把當年不敢說的話讀完','把紙翻過來，寫給當年的自己'],replies:['讀到末句，你居然還會害羞。這次你聽見自己把整句說完。','你在背面寫：「當時心跳得那麼快，辛苦你了。」兩面的字相隔了好些日子。'],change:{happiness:3,condition:-1}},
  watch:{label:'想像看女兒長大那樣看她走自己的路',thought:'你在紙上寫「希望她下一步……」，筆尖停住。末了，改成「很想知道她自己會怎樣選」。那種惦掛有點像看女兒長大。',detail:'那行擦過的願望',question:'「希望她……」後面還留着橡皮擦的痕。這次想留下甚麼？',answers:['留下問號，等她自己選','把這句念給也愛替人操心的自己'],replies:['你在空格畫了個問號。隔了這些年，最想看的仍是她作出自己選擇的一刻。','你讀到一半就笑了。原來最需要人提醒「讓她自己來」的，一直是拿筆的你。'],change:{condition:2,happiness:1}},
  craft:{label:'想弄懂自己為甚麼總在同一拍停下',thought:'你用指節在桌上敲那段節拍，總是早了半下。重來幾遍，才聽見換氣的空隙。紙上第一次記的是一個休止符。',detail:'畫歪的休止符',question:'那個休止符像一隻歪了頭的鳥。還記得手指當時怎樣敲嗎？',answers:['合上筆記再敲一次','把停頓留給下一個聽的人找'],replies:['指節敲到一半，自己停了下來。手比你先認出那個空隙。','你在那段旁邊寫了一個小問題。以後借人聽，想先聽對方的答案。'],change:{knowledge:3}},
  duet:{label:'想在同一首歌裏聽清楚兩個人',thought:'你把一張紙摺成兩半，一邊寫聽見甚麼，第二遍才填另一邊。攤平時，兩欄指向同一拍。原來加推也可以從一句合唱開始。',detail:'對摺過的兩欄筆記',question:'摺痕快穿了，左右兩欄還看得清。要把它怎樣收好？',answers:['把兩欄攤開貼在同一頁','今次從以前聽得少的一欄開始'],replies:['兩欄本來各有一個名字，你沿着那一拍畫了一條線，把它們連起來。','你先聽右欄，才發現當年在左邊畫的星，剛好把另一段遮住。這次在右欄也留了一句。'],change:{knowledge:2,happiness:2}},
  divide:{label:'承認同一晚只分得出一份心力',thought:'兩個名字下面本來各畫了一個圈。想到明天還要起床，你擦掉其中一個，在旁邊寫「下回從這裏開始」。心裏還是有點過意不去。',detail:'擦掉一個圈的安排表',question:'紙上剩一個圈。那次只能二選一，現在還想補回來嗎？',answers:['把當年擱下的一段聽完','保留空格，今晚也準時收起來'],replies:['當年擦掉的圈終於填上。你只補了自己真正掛念的那一段。','你照舊留白，到了自己定的時間就收好。這次合上本子時，心裏輕了一點。'],change:{condition:3,happiness:-1}},
  begin:{label:'為新本命重新寫一個理由',thought:'舊頁寫滿了，新頁只有名字。你差點把以前那句祝願抄過去，最後削好鉛筆，等到真的有一句想對這個人說的話才寫。',detail:'重新削過才落筆的新頁',question:'新頁第一句和舊頁最後一句，筆跡輕重很不同。今日想讀哪邊？',answers:['讀新頁最先寫下的一句','回頭替舊頁補一句道謝'],replies:['你認出那個特別深的筆點。當年你在這裏下了決心，再給一個人從頭吸引自己的機會。','你把遲了很久的「多謝」寫回舊頁。寫完，順手把書籤放回新的一邊。'],change:{happiness:3,condition:-1}},
  belong:{label:'想留住和其他歌迷並肩的感覺',thought:'散場般的寂靜原來在家中也聽得到。你在歌名下面寫「下次想問別人聽到甚麼」，總算替另一把聲音留了個位。',detail:'歌名下面那條問題',question:'當年給別人留了一個空位。今天還想在下面寫甚麼？',answers:['寫一句可以約人一起聽的開場白','留下自己一個人聽到的聲音'],replies:['你寫：「下次到這一句，讓我聽你哼。」讀起來，終於像一句邀請。','窗外車聲剛好接在尾音後面。那個晚上獨自聽歌，也有值得記低的聲音。'],change:{relationships:2,happiness:1}},
  quiet:{label:'這段日子想把喜歡留得安靜一點',thought:'你把那首歌抄在常用的小紙上。紙可以放進口袋，今天不用向任何人解釋自己到底還算多喜歡。',detail:'口袋裏那張歌名',question:'收拾口袋時，紙上的墨已淡了。要怎樣保存這首歌？',answers:['另抄一張帶在身邊','把舊紙貼回這段日子的手記'],replies:['新的紙條又摺成原來的大小。往後甚麼時候想聽，由你自己決定。','你用膠紙貼好四角，把口袋空出來。以後翻到這裏，依然認得這段日子。'],change:{condition:3}},
};
function latest(f:FanLife){return f.perspectives?.pages.at(-1);}
function previousView(f:FanLife,id:string){return f.perspectives?.pages.filter(p=>p.member===id && p.view).at(-1)?.view;}
export function rememberRelation(s:State,f:FanLife,member:string,relation:Relation,old?:string){
  if(!hasPerspectives(s))return;
  const book=f.perspectives??={pages:[]};
  if(relation==='pick' && book.blank){old=book.blank;relation='return';}
  const previous=previousView(f,member)??(old?previousView(f,old):undefined);
  const source=old??member;
  const event=departureFor(source);
  const notice=event && f.last.departure===source+event.date?event.kind:undefined;
  book.pages.push({member,relation,date:s.date,...(old?{old}:{}),...(previous?{previous}:{}),...(notice?{notice}:{})});
  if(relation==='empty')book.blank=member;
  else if(relation==='return')delete book.blank;
}
function intro(p:Page){
  const n=name(p.member),o=p.old && name(p.old);
  switch(p.relation){
    case 'add':return '本命仍是'+o+'。把'+n+'寫在旁邊那晚，';
    case 'switch':return (p.notice?o+'的'+p.notice+'之後，':'')+'把'+o+'的書籤移到'+n+'那一頁時，';
    case 'return':return (p.notice?o+'的'+p.notice+'之後，':'')+'你把本命那欄留過白。寫上'+n+'那天，';
    case 'reread':return '再翻開'+n+'那一頁時，';
    case 'hold':return '你把'+n+'的舊作留在第一頁。';
    case 'empty':return '你取出寫着'+n+'的書籤，把本命那一格留白。';
    default:return '第一次把'+n+'寫作本命那天，';
  }
}
function views(s:State,p:Page):View[]{
  const adult=s.date.slice(0,10)>=String(year(s.origin.birthDate)+18)+s.origin.birthDate.slice(4);
  const candidates:View[]=[...(p.relation==='add'?['duet','divide'] as View[]:[]),...(['switch','return'].includes(p.relation)?['begin'] as View[]:[]),'flutter',...(adult?['watch'] as View[]:[]),'craft','belong','quiet'];
  return candidates;
}
const act=(id:string,label:string,detail=''):FanOption=>({id,label,detail});
export function perspectiveOptions(s:State,f:FanLife):FanOption[]{
  if(!hasPerspectives(s)||!s.fan.active)return [];
  const p=latest(f),options:FanOption[]=[];
  if(p && !p.view && !['hold','empty'].includes(p.relation)){
    if(p.prompted)return views(s,p).map(k=>act('fan-feel:'+k,p.relation==='reread' && k===p.previous?'讀完舊頁，我仍然有這份心情':voices[k].label)).concat(act('fan-feel-close','先把這頁收起來'));
    options.push(act('fan-feel-open','寫下對'+name(p.member)+'的心情',intro(p)+'你心裏想的是甚麼？'));
  }
  const lastMain=f.perspectives?.pages.filter(row=>row.member===f.main).at(-1);
  if(f.main && (!lastMain || months(lastMain.date,s.date)>=24) && f.last.reread!==s.date.slice(0,7))
    options.push(act('fan-reread','今天還是同樣喜歡'+name(f.main)+'嗎？','翻看當年的自己，也可以重新寫。'));
  const changed=formerPage(f);
  if(changed?.old)options.push(act('fan-former:also','把'+name(changed.old)+'留在加推欄','新本命仍留在第一頁。'),
    act('fan-former:archive','把'+name(changed.old)+'收在舊作那頁','往後翻到這裏，再想起這段日子。'));
  const pract=practicePage(f);
  if(pract?.view){const activity=activities[pract.view];options.push({...act('fan-perspective-do',activity.label,name(pract.member)+' · '+activity.hours+' 小時'),...(s.freeHours<activity.hours?{blocked:'這趟空檔太短，等有時間再做。'}:{})});}
  const due=dueReply(s,f);
  if(due && due.view){const v=voices[due.view];options.push(...v.answers.map((a,i)=>act('fan-feel-reply:'+i,a,name(due.member)+' · '+v.question)));}
  return options;
}
type Activity={label:string; hours:number; outcome:(member:string,person:string)=>string; change:VitalChange; shared?:boolean};
const activities:Record<View,Activity>={
  flutter:{label:'試着對鏡子說完那句喜歡',hours:0.5,outcome:n=>'你把鏡子擱在桌邊，叫了一聲'+n+'。練習時總在笑的那句話，這回居然說得很清楚。',change:{happiness:2}},
  watch:{label:'重看一段演出，把掌聲留到最後',hours:0.5,outcome:n=>'重看'+n+'的演出，你一直等到最後一個音落下才拍手。手心微微發熱，你願意等她自己決定下一步。',change:{condition:2}},
  craft:{label:'用手指打拍，試一次不看畫面',hours:1,outcome:n=>'你關掉畫面，給'+n+'那段自己打拍子。再睜眼，手指和鞋尖竟在不同的地方停下。',change:{knowledge:3}},
  duet:{label:'請身邊的人負責聽另一段',hours:1,shared:true,outcome:(n,p)=>'這回你聽'+n+'，請'+p+'留意另一邊。播完你想立即解釋，對方已在跟你哼剛好接得上的下一句。',change:{relationships:3,knowledge:1}},
  divide:{label:'只聽完選中的一段便收起來',hours:0.5,outcome:n=>'你聽完為'+n+'留下的那段便收起耳機。另一頁的圈沒有補上，今晚卻多了坐下來吃點東西的餘裕。',change:{condition:3}},
  begin:{label:'單獨留一段時間認識新本命',hours:1,outcome:n=>'這一小時只播'+n+'的作品。有一下你又想找從前那把聲音，最後把歌聽完，竟找到一處想單獨重聽的地方。',change:{happiness:3,knowledge:1}},
  belong:{label:'請身邊的人揀一起聽的最後一首',hours:1,shared:true,outcome:(n,p)=>'你從'+n+'說起，最後把揀歌的位置讓給'+p+'。兩人爭的是哪一首適合收尾，連熟悉的沉默也回來了。',change:{relationships:4}},
  quiet:{label:'戴上耳機獨自聽一首',hours:0.5,outcome:n=>'你替'+n+'留了一首歌的時間。耳機摘下時，房間裏的鐘剛好響了一聲，你慢慢把線繞好。',change:{condition:3}},
};
function formerPage(f:FanLife){
  const row=f.perspectives?.pages.filter(p=>p.relation==='switch'||p.relation==='return'||p.relation==='pick'||p.relation==='empty').at(-1);
  return row?.old && row.old!==row.member && row.member===f.main && !row.former ? row:undefined;
}
function formerLine(p:Page){return !p.former||!p.old?'':p.former==='also'?'你把'+name(p.old)+'留在加推欄，以後同一首歌還有兩個人可以聽。':'你替'+name(p.old)+'那一頁摺了角。今後想聽舊作，手指還找得到那個位置。';}
function practicePage(f:FanLife){return f.perspectives?.pages.filter(p=>p.view && !p.practice && (p.member===f.main || f.others.includes(p.member))).at(-1);}
function dueReply(s:State,f:FanLife){return f.perspectives?.pages.find(p=>p.view && !p.reply && months(p.date,s.date)>=24);}
function felt(p:Page){return intro(p)+(p.previous && p.view && p.previous!==p.view?'你認得以前留下的'+voices[p.previous].detail+'。':'')+(p.view?voices[p.view].thought:'')+(p.influence??'')+formerLine(p);}
export function takePerspective(s:State,f:FanLife,id:string):{text:string;change:VitalChange}|undefined{
  if(!hasPerspectives(s))return;
  if(id==='fan-reread' && f.main){rememberRelation(s,f,f.main,'reread');latest(f)!.prompted=true;f.last.reread=s.date.slice(0,7);return {text:'翻到'+name(f.main)+'的名字。現在你最想記住甚麼？',change:{}};}
  const p=latest(f);
  if(!p)return;
  if(id==='fan-feel-open'||id==='fan-feel-close'){p.prompted=id==='fan-feel-open';return {text:p.prompted?intro(p)+'有哪句比較接近當時的心情？':'紙還夾在原處。',change:{}};}
  if(id==='fan-former:also'||id==='fan-former:archive'){
    const row=formerPage(f)!;
    row.former=id==='fan-former:also'?'also':'archive';
    f.others=f.others.filter(id=>id!==row.old);
    if(row.former==='also')f.others.push(row.old!);
    return {text:formerLine(row),change:row.former==='also'?{happiness:2}:{condition:2}};
  }
  if(id==='fan-perspective-do'){
    const row=practicePage(f)!,a=activities[row.view!],person=experiencePerson(s);
    s.freeHours-=a.hours;
    if(a.shared){saveShared(s,f,person,row.member,'music',a.label);row.companion=person.name;const friend=s.friends.find(item=>item.id===person.id);if(friend)friend.closeness=Math.min(100,friend.closeness+2);}
    row.practice=a.outcome(name(row.member),person.name);row.practicedAt=s.date;
    return {text:row.practice,change:a.change};
  }
  if(id.startsWith('fan-feel:')){const key=id.slice(9) as View;p.view=key;delete p.prompted;
    const colleague=s.annual?.experiences?.memories.filter(m=>m.id.startsWith('colleague-')).at(-1);
    if(colleague && key==='watch' && ['pencil','reverse','signal','arrows'].includes(colleague.habit))p.influence='你想起和'+colleague.actor.name+'那張交接卡。原來把筆留在對方手裏，自己也可以看得這樣高興。';
    if(colleague && key==='divide' && ['cover','leave','meal'].includes(colleague.habit))p.influence='想起跟'+colleague.actor.name+'說過的收尾更，你把聽歌的結束時間也圈了出來。';return {text:felt(p),change:voices[key].change};}
  if(id.startsWith('fan-feel-reply:')){const due=dueReply(s,f)!;const voice=voices[due.view!];due.reply=voice.replies[Number(id.slice(-1))];due.replyDate=s.date;return {text:'翻回'+name(due.member)+'那一頁，是'+voice.detail+'。'+due.reply,change:id.endsWith('0')?{happiness:2}:{condition:2}};}
}
const later:Record<View,[string,string]>={
  flutter:['再聽到開頭幾個音，你的手先往臉上摸了一下。紙早已收好，害羞倒是還在。','最早那句喜歡一直有自己的聲音。隔了這麼久，讀到最後一個字，你還是忍不住笑。'],
  watch:['從前你會急着猜下一步。如今看到頁邊那個問號，你竟有點享受還未知道答案的日子。','頁邊那行「希望她」有個擦得發亮的地方。像看女兒長大的那份惦掛，最後留了足夠的地方給她自己走。'],
  craft:['等車時，你無意中用鞋尖打了一遍節拍。到那半拍空白，腳居然自己停下來。','你忘了當初用了多少遍才記住，指節一落在桌上，仍知道哪半拍該空着。'],
  duet:['你本想抄回一欄才發現，少了旁邊那句，這邊竟像只寫了半首歌。','攤開那道摺痕，兩個名字各佔一邊。你最珍惜的，是兩把聲音在中間接上的那一拍。'],
  divide:['又遇上兩樣都捨不得的事，你先在末尾畫一個圈。那次只聽一段的晚上，竟教會你怎樣把時間留給自己。','留下來的安排表有一處擦得很薄。你看得出曾經兩邊都捨不得，也看得出最後是自己決定何時回家。'],
  begin:['重聽新頁上寫的那段，這次哼出口的竟是新的旋律。以前每一次，你總會接回舊的那首。','舊頁最後幾行很密，新頁的第一句很短。你找出當時肯再動心的那一筆，至今仍覺得它來得不容易。'],
  belong:['你在歌末留了片刻安靜。以前急着播下一首，後來才明白自己是在等人接一句。','回頭想起最捨不得散去的聲音，除了歌，還有歌完了以後可以跟人再談一會的那段時間。'],
  quiet:['穿回那件衣服才摸到口袋裏的歌名。日子忙得連唱片也很少翻，那幾個字你還是認得。','那張歌名摺到只剩兩指寬。這樣小的一樣東西，足夠盛得下沒向人交代過的喜歡。'],
};
function witness(p:Page){return p.companion?' 你記得，陪你聽完那一遍的是'+p.companion+'。':'';}
export function perspectiveAnnual(s:State):string[]{
  if(!hasPerspectives(s))return [];
  const pages=s.fanLife?.perspectives?.pages??[];
  const p=pages.filter(p=>!p.echo && year(p.date)<year(s.date) && (p.view || p.former || ['hold','empty'].includes(p.relation))).at(-1);
  if(!p)return [];
  p.echo=true;
  if(p.view)return [intro(p)+later[p.view][0]+witness(p)+formerLine(p)];
  if(p.former)return [intro(p)+formerLine(p)];
  return [intro(p)+(p.relation==='hold'?'書架上最順手的位置，始終留給那段熟悉的聲音。':'後來有人問起本命，你還記得第一次容許自己答「暫時沒有」的輕鬆。')];
}
export function perspectiveClosing(s:State,from:string):string|undefined{
  if(!hasPerspectives(s))return;
  const pages=s.fanLife?.perspectives?.pages??[];
  const p=pages.filter(p=>[p.replyDate,p.practicedAt,p.date].some(d=>!!d && d>=from) && (p.view||p.former||p.relation==='hold'||p.relation==='empty')).at(-1);
  if(!p)return;
  if(p.view){
    const past=p.previous && p.previous!==p.view?'你認得從前留下的'+voices[p.previous].detail+'。':'';
    const reply=pages.filter(row=>row.reply && row!==p && row.replyDate!>=p.date).sort((a,b)=>a.replyDate!.localeCompare(b.replyDate!)).at(-1);
    const returned=reply?' 後來你還翻回'+name(reply.member)+'那一頁。'+reply.reply:'';
    return intro(p)+past+later[p.view][1]+witness(p)+formerLine(p)+(p.influence??'')+(p.reply?' '+p.reply:'')+returned;
  }
  if(p.former)return intro(p)+formerLine(p);
  return intro(p)+(p.relation==='empty'?'往後有人問起，這一格留白也是你親自作過的決定。':'你至今還記得，當天自己為甚麼捨不得抽走那一頁。');
}
