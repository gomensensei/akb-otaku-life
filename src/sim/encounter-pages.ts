import {hasResponsePages,hasChoicePages} from './journal-editions';
import type {State} from './engine';
import type {ExperienceOffer} from './experience-types';
import {hasPersonalScenes,hasSupper} from './journal-editions';

type Kind='pass'|'disc'|'ticket'|'keep'|'show';
export type Encounter={kind:Kind; title:string; year:number; who:string; personId:string; context?:'rest'|'walk'|'work'|'school'; told?:number; returned?:boolean};

export function recordEncounter(s:State,kind:Kind,title:string):void{
  if(!hasSupper(s.version) || !s.annual || !title)return;
  const pages=s.annual.encounterPages??=[];
  if(pages.some(p=>p.kind===kind))return;
  const friend=s.friends.find(f=>f.available);
  const evening=s.annual.personal?.ordinaryYears?.active.evening;
  const age=Number(s.date.slice(0,4))-Number(s.origin.birthDate.slice(0,4));
  const context=evening==='sleep'?'rest':evening==='walk'?'walk':s.job?'work':age>=6 && age<18?'school':undefined;
  pages.push({kind,title,...(context?{context}:{}),year:Number(s.date.slice(0,4)),who:friend?.name.replace(/（虛構）/gu,'')??'家人',personId:friend?.id??'family'});
}

function first(p:Encounter):string{
  const title='《'+p.title+'》', who=p.who;
  switch(p.kind){
    case 'pass':
      if(p.context==='rest')return who+'問你怎樣看'+title+'。你承認那晚沒有追下去，還想留一晚好好睡。「那就別補了。」對方將椅子移過來，說等你想聽才講。你本來連拒絕邀約的解釋都準備好了，一句也用不上。';
      if(p.context==='work')return '休息快完了，'+who+'提起'+title+'。你只看過消息，索性請對方講最想你聽的一句。到你要走時，對方終於說：「其實我想約你收工後見面，談甚麼都得。」';
      if(p.context==='school')return who+'考你'+title+'裏一個名字。你搖頭，那天看到消息便翻過去了。對方把題目掉過來：「那換你出一道你喜歡的。」你磨了好一會鉛筆才肯出題，第一個答錯的人終於也可以是對方。';
      if(p.context==='walk')return '走到上次折返的地方，'+who+'說起'+title+'。你說自己那天只看了標題。回程你們交換條件，各講一件另一個人從沒聽過的事。';
      return '說起'+title+'，'+who+'問你記得哪一段。你說那天看到消息就翻過去了。「那就由我講我看到的？」你把話留給對方。兩個人第一次談起這件事，你連歌名都不用猜。';
    case 'disc':return who+'拿起你買的'+title+'，見碟盒邊有個指甲印，問是哪裏碰壞了。你示範怎樣按一下就能把碟托起來。對方也試了一遍，你這才肯把手鬆開。';
    case 'ticket':return '收拾抽屜，'+who+'看見你買'+title+'時一起拿到的券，以為你已經見過台上的人。你把券翻到背面的條款，指給對方看。原來跨出門口前，還有這麼多事情要安排。';
    case 'keep':return '你當年在'+title+'旁補過一句話。'+who+'想借本手帳看看，你把那頁向內摺，翻開另一頁遞過去。對方接過時，拇指輕輕避開了摺角。';
    case 'show':return '聊起'+title+'，'+who+'還記得你把手帳推過來的樣子。這次對方從袋裏抽出自己的便條。「你那天讓我看你的，今天到我。」你挪開杯子，讓出桌面。';
  }
}
function later(p:Encounter):string{
  const title='《'+p.title+'》', who=p.who;
  switch(p.kind){
    case 'pass':
      if(p.context==='rest')return '你還記得'+who+'那句「那就別補了」。後來換對方累得不想說話，你也只給椅子讓了個位，沒有追問。'+title+'那晚留下來的約定，兩個人都用得上。';
      if(p.context==='school')return '別人拿不熟的事考你，你會想起'+who+'那回答錯的樣子。自從為'+title+'互換過出題人，你也懂得把鉛筆交給那個一直答不出來的人。';
      if(p.context==='work')return '聽見人說「這個你有沒有看過」，你偶爾會多問一句想不想吃飯。以前'+who+'兜了半天才把收工想見面的話說出口，你至今還記得話頭是'+title+'。';
      if(p.context==='walk')return '走到那個轉彎，你還記得'+who+'拿'+title+'換來你的一件小事。這回你先把步子放慢，想聽對方最近有甚麼可以交換。';
      return '再有人談起'+title+'，你記得最清楚的是'+who+'那句「由我講」。這回話題轉到你熟悉的事，你也先問了一句：「你想聽我說那次嗎？」';
    case 'disc':return '拿起'+title+'，你的手指自己找到了盒邊那道印。'+who+'當初小心翼翼試着托起唱片的樣子，比封套上的字還清楚。';
    case 'ticket':return '再翻到'+title+'，你想起曾把券翻過來給'+who+'看的那晚。現在有人相約，你總會先問幾時要回家，再決定那一晚能走多遠。';
    case 'keep':return '別人遞來一本簿，你看見摺角就翻過去。收回簿的人朝你點點頭。當年'+who+'借讀'+title+'那一頁時替你守住的事，現在你也懂得替別人守住。';
    case 'show':return '你忘了'+title+'那頁最初寫了多少字，卻記得'+who+'塞在袋裏的便條給杯底沾濕了一角。後來遇上好事，你總肯多坐一會，等對面的人也講完自己的。';
  }
}

function collectionMemory(s:State,p:Encounter,returned:boolean):string|undefined{
  if(!hasPersonalScenes(s.version) || (p.kind!=='disc' && p.kind!=='ticket'))return;
  const diary=s.annual?.personal?.ordinaryYears?.active.diary;
  const name=p.who, title='《'+p.title+'》';
  if(diary==='private'){
    if(p.kind==='disc')return returned?'你還記得'+name+'當時按着碟盒怕把它弄壞的手。盒裏你另夾了一張給自己寫的聽後記，只露出一角。今天你抽它出來，把當年不敢寫全的半句寫完，再塞回封套。':
      name+'把你買的'+title+'托起來。你讓對方看清楚怎樣把碟放回去，自己卻把藏在下面的小紙條收進口袋。那上面是你聽完之後才敢寫下來的事。';
    return returned?'那晚你翻過券，讓'+name+'看清楚要怎樣入場。如今整理'+title+'，你把券歸回盒裏，在自己的舊字旁寫下為甚麼當時那麼想去。合上蓋子，那句才算有了個地方。':
      name+'見到'+title+'的券就問：「你當時跟她講了甚麼？」你把條款翻過來，才讓對方明白拿到券和見到人還隔着一段路。你把預備說的那句抄回自己的本子，這次只讓對方看券。';
  }
  if(diary==='told'){
    if(p.kind==='disc')return returned?'拿起'+title+'，你還會用拇指按住盒心。那天'+name+'怕弄壞碟，你親手示範完，又把自己寫的那頁攤在桌上。最讓你意外的，是對方先讀你記下的那句，才問歌名。':
      name+'不敢拿起你的'+title+'。你替對方按住盒心，讓他把碟托起來，然後拿出自己那頁請他也看看。你本以為兩人會講聲音，最後倒說起你寫得最用力的那一行。';
    if(returned && hasResponsePages(s.version) && s.fanLife?.scenes?.loans && Object.keys(s.fanLife.scenes.loans).length){
      const habits=s.annual?.personal?.ordinaryYears?.threads;
      if(habits?.divided && (!habits.walk || p.personId!=='family'))return '上回你把券和手帳分開遞過去，請對方幫你看回程，自己去問入場。今天再碰面，你還沒翻到那頁，對方已問：「上次我只顧查末班車，忘了問，你想留下聽到哪一首？」你把碟從盒裏托起來交給他，約好下次換他播給你聽。';
      if(habits?.walk && p.personId==='family')return '上次家人以為拿了券就一定要去，你翻開自己的手帳給他看。今天你只約他走到街角。到了本來要分開的地方，他才問：「要是只想聽歌，在家陪你聽行嗎？」今天出門前，你從架上挑了那張碟借給對方。回來時，門還沒開，你已聽得出裏面播到了哪一段。';
      return '對方當初看見券就問你見到了誰。你索性把整本手帳攤在家裏的桌上遞過去，讓對方看你還在猶豫的那一頁。今天對方把家裏的唱機清出來：「上次是你讓我看，今次讓我播給你聽。」你把自己的碟連封套一起借出去。隔天還碟時，你們先談的是同一首歌裏各自等着聽的那一下。';
    }
    return returned?'你還記得'+name+'曾把票根錯當成赴約的證明。下回帶上'+title+'那頁，你先把自己的旁註讀出來：光是決定去不去，也值得找個人商量。':
      name+'見到'+title+'的券，以為你已入過場。你把條款翻給對方看，又把自己那頁拿出來，讓他指一指哪一段最難安排。原來他擔心的是回程，跟你算的那一段不同。';
  }
}
export function encounterPage(s:State):string[]{
  if(!hasSupper(s.version))return [];
  const year=Number(s.date.slice(0,4)),pages=s.annual?.encounterPages??[];
  const due=pages.find(p=>p.told!==undefined && !p.returned && year>=p.told+3);
  if(due){due.returned=true;return [collectionMemory(s,due,true)??later(due)];}
  const start=pages.find(p=>p.told===undefined && year>p.year && (p.personId==='family'||s.friends.some(f=>f.id===p.personId && f.available)));
  if(!start)return [];
  start.told=year;
  if(hasChoicePages(s.version) && start.kind==='pass' && start.context==='work' && s.log.some(row=>row.causes[0]==='留下一句交代，那晚安心歇息')){
    return ['休息快完，'+start.who+'問你收工後能不能一起聽那晚的歌。你只看過消息，最怕一開口便要答應整晚。以前你試過先跟人說一聲缺席，把時間留給自己睡，隔天照樣見得到面。這次你也直接說：「今晚我想早睡。你明早可以陪我吃點東西嗎？」對方把歌名收起，反過來問你想吃甚麼。'];
  }
  return [collectionMemory(s,start,false)??first(start)];
}

export function encounterInvitations(s:State):ExperienceOffer[]{
  if(!hasSupper(s.version))return [];
  return (s.annual?.encounterPages??[]).filter(p=>p.told && (p.personId==='family'||s.friends.some(f=>f.id===p.personId && f.available))).map(p=>{
    const object={disc:'有指甲印的碟盒',ticket:'印着條款的券',keep:'向內摺的一頁',show:'袋裏的便條',pass:'那次只看了標題的消息'}[p.kind];
    return {id:'encounter-'+p.kind,actor:{id:p.personId,name:p.who},place:'兩人坐下來的小桌',item:object,title:'你還記得我那天怎樣說嗎？',
      text:p.who+'提起《'+p.title+'》。你們上回講到'+object+'，這一次對方想知道，你現在還會怎樣記住那天。',
      options:[{label:'請對方講自己記得的那一刻',approach:'ask',habit:'hear-their-version',hours:1,change:{relationships:3,knowledge:1},text:p.who+'最記得你停下來等的那一下。你本以為對方早已忘記。',echo:'想起'+object+'，你還聽得見'+p.who+'那句「你肯等我講完」。'},
      {label:'把自己想留下的一句寫給對方',approach:'keep',habit:'write-a-line',hours:0.5,change:{happiness:2,relationships:1},text:'你在紙上寫下那天最怕說錯的一句。'+p.who+'把它對摺，放進衣袋。',echo:'關於《'+p.title+'》，你給'+p.who+'的那行字始終只有你們兩人讀過。'}]};
  });
}
