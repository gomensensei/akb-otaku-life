import type {State} from './engine';
import {hasLaterPages} from './journal-editions';
import type {OrdinaryYears} from './ordinary-years';

function keptAnEvening(s:State):boolean{
  const a=s.annual;
  return !!a?.personalScenes?.invitations?.some(entry=>a.experiences?.onShelf?.includes(entry.id));
}

// The later invitation belongs to the person who originally cooked, even when the player's friends change.
export function elderYear(s:State):string|undefined{
  const a=s.annual, family=a?.origins?.family;
  if(!hasLaterPages(s.version) || !a || family?.id!=='family-soup' || family.second===undefined || !family.secondDate)return;
  const y=Number(s.date.slice(0,4));
  const elapsed=y-Number(family.secondDate.slice(0,4))-Number(s.date.slice(5)<family.secondDate.slice(5));
  if(elapsed<3)return;
  const memory=a.personalScenes??={used:{}};
  const photo=memory.used['elder:portrait'];
  const quiet=keptAnEvening(s);
  const written=a.personal?.ordinaryYears?.active.diary;
  if(photo===undefined){
    memory.used['elder:portrait']=y;
    const begin=family.first===0 && family.second===0?'以前你鼓起勇氣端出自己做的菜，家裏有人想改味道。那位第一個嘗的長輩，今天拿了兩件襯衣來找你。':family.first===0?'從前教你閉着眼辨味的長輩，今天把兩件襯衣搭在背上，來問你哪一件好看。':'從前跟你輪流掌勺的長輩，今天拿了兩件襯衣來找你。';
    return begin+'原來他想影一張自己喜歡的相。家人替他挑了素色那件；你把門掩上，他才敢換上那件花的。'+(quiet?'你本來推了邀約，打算把下午留給自己，只答應陪到影完。他挑中笑得眼角起紋那張，便把你送到門外，自己留下來等相。「剩下半日是你的，快去。」':written==='told'?'你把自己夾在手帳裏的相片攤開，告訴他你最喜歡那張也有點矇。他挑中笑得眼角起紋那張，請你第一個看。':'他揀了笑得眼角起紋那張。你原以為他會嫌不好看，回家才敢在那天的記錄裏，把自己當時那句猜測劃掉。');
  }
  if(elapsed<7 || y-photo<4 || memory.used['elder:audience']!==undefined)return;
  memory.used['elder:audience']=y;
  const first='信封裏是一張小小的節目單。以前總在廚房等大家坐好的那位長輩，這回報了名上台朗讀。角落印着他親自揀的花襯衣相。';
  if(quiet)return first+'你怕他失望，差點把本來想歇一晚的約又答應下來。他在電話裏聽出你正翻日曆：「你若是想聽，我現在讀也得。」你合上日曆。他頭一句念錯了，你們又從頭來；讀完他才講，原來明晚他最怕的是台下太靜。你用手指在話筒邊輕輕拍了兩下，他在那邊笑了。';
  if(written==='told')return first+'他把台詞也寄給你，卻在末行留了個空位。你曾把自己寫的東西攤給人看，知道等第一句回話有多難。你讀了一遍給他聽；讀到空位，他終於搶過話頭，自己講出最想留給台下的那一句。';
  return first+'他來電問開場怎麼說。你差點逐句替他改，末了只在紙背記下自己第一次聽他的感覺。隔天他唸到昨晚停住的地方，抬起頭，用回自己的口吻；你到散場才把紙背那幾句交給他。';
}

// A lesson at school can reach another person long before an adult job or a fan notebook exists.
export function deskReturn(s:State,h:OrdinaryYears,kind:string,stage:number):string|undefined{
  if(!hasLaterPages(s.version))return;
  if(kind==='later' && stage<3 && keptAnEvening(s))return [
    '朋友想約你放學後幫手。上次你想一個人留下來，把話拖到人家快走才講。這次你先把要還的書遞過去：「我想自己看完這一節。明早你還想問，我會早點來。」第二朝他真的留了旁邊的位置。',
    '有人把剪了一半的紙樣交到你手上，說放學留下就能一塊兒做完。你摸到袋裏給自己借的書，決定照舊把今天空出來，問他肯不肯先借你那張剪錯的。隔天你拿去還，兩張紙疊在一起，他才看見你昨晚自己試過的地方。',
    '朋友說想等你一起走。你以前總等到人都走清才敢自己做事，這回直接說想獨自弄懂手上的一段。他在門邊晃了一下，還是先走了。隔天他問你昨晚做到哪裏，你第一次覺得，拒絕一次也可以有下文。'
  ][stage];
  const family=s.annual?.origins?.family;
  if(kind==='bench' && stage===2 && keptAnEvening(s) && family?.id==='family-two-plans' && family.first===0){
    return '家人約你來搓麵糰，你這回想自己過一個下午。從前你去陪人修門鈴，廚房那位不知道你幾時回來，替你留的麵包都扁了。你這次在麵粉還沒開袋就說清楚。傍晚回來，他把最後一個分成兩半：「這個是我想跟你一起吃的，沒要你補做甚麼。」你洗了手坐到他身旁。';
  }
  if(kind==='scores' && stage===2 && keptAnEvening(s))return '以前推掉約會，你老怕隔天說不上話。這次朋友來問你想不想留下幫忙，你想了一會，坦白說想有個晚上自己把書看完。他走後你才發現，書裏夾了他留下的紙條：「看到最好笑那段，明天告訴我。」第二朝你自己去找他了。';
  if(kind!=='diagram' || stage>2)return;
  const one=h.active.yard==='wall' || h.active.teams==='invitation';
  if(one)return [
    '有人把一本自己釘的小冊子塞到你手裏，叫你看完別作聲。你也有一頁一直怕人笑，想了想先攤給他看。他用指頭按住最歪的那行：「這裏是你自己寫的吧？」你點頭，他才肯講自己的最後一頁。',
    '你曾在別人不知怎麼下手時，肯把自己做到一半的東西攤開。這回對方帶了一張沒寫完的來。你們各留一段給對方讀。走到門邊他才追回來問，明天可否由他先讀你的。',
    '放學收拾東西，你把自己寫過的那一頁放到朋友手上，答應讓他帶回家。他起初捏得很輕，怕弄皺。隔天拿回來，你看到他反覆翻的那一角，才知原來你隨口講過的話有人認真讀。'
  ][stage];
  if(h.active.yard==='ran' || h.active.yard==='refused' || h.active.teams==='captain' || h.active.teams==='sidelined')return [
    '要替大家介紹新做的東西，你又先站了起來。回家重看自己的講稿，最熟的地方反而漏了一句：你當時其實怕得手都僵了。你把這半句寫在背面，沒拿去給人改。下次再開口，手心貼着那行字，竟講得慢了一點。',
    '散了以後你還留着自己那張開場稿。台下有人說你很鎮定。你回家把沒講出口的「其實我也想坐下」寫在背面。隔天交回大家合寫的那份時，這張你收進了自己袋裏。',
    '朋友問你當眾開了口，怎麼一句自己的事也沒講。你當下答不上，回家拆開寫過的那段，把原來省掉的半句補回去。下次又有人請你開場，你帶着那張紙去了，最後還是留了幾個字只給自己讀。'
  ][stage];
}
