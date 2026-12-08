"""Build the offline reading page after blind-story-reading.py final."""
import hashlib
import json
from pathlib import Path

BLIND = Path(__file__).resolve().parents[1] / 'output' / 'story-room-0.127' / 'blind'
OUTPUT = BLIND / '自己試讀.html'

PAGE = """<!doctype html>
<html lang="zh-HK">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>這一頁是誰的？｜人生手記盲讀</title>
<style>
*{box-sizing:border-box}html{background:#f6f2e9;color:#292623;font:16px/1.65 system-ui,sans-serif}
body{max-width:52rem;margin:0 auto;padding:0 1.25rem 3rem}
header{display:flex;align-items:center;gap:1rem;border-bottom:1px solid #b4a98f;padding:1.1rem 0 .7rem}
header strong{font-size:1.1rem;color:#672c43}header span{margin-left:auto;color:#635c52}
progress{display:block;width:100%;height:4px;margin:0;border:0;accent-color:#793c51}
progress::-webkit-progress-bar{background:#e3dac8}progress::-webkit-progress-value{background:#793c51}
h1,h2,p{margin:0}h1,h2,article{font-family:Georgia,'Songti TC','PMingLiU',serif}
h1{font-size:clamp(1.75rem,5vw,2.55rem);line-height:1.28;margin:1.6rem 0 .4rem}
h2{font-size:1.25rem;margin:.9rem 0 .5rem}
.hint,.form{color:#655e53;font-size:.9rem}
article{border-left:3px solid #875165;margin:1rem 0 1.4rem;padding:.7rem 1.2rem;background:#fffcf6;font-size:1.14rem;overflow-wrap:anywhere}
article p+p{margin-top:.65rem}
.choices{display:grid;gap:.5rem}
button{font:inherit;line-height:1.55;min-height:44px;border:1px solid #aa9e8a;border-radius:.4rem;background:#fffdf8;color:inherit;cursor:pointer;padding:.55rem .85rem}
button:hover:enabled{border-color:#71394e;background:#f7ecef}button:focus-visible{outline:3px solid #75465f;outline-offset:2px}
.person{text-align:left;display:flex;gap:.8rem;align-items:baseline}.person strong{color:#672c43;flex:none}
.person:disabled{opacity:1;cursor:default}.person.answer{border-color:#2c6354;background:#e9f3ed}.person.picked:not(.answer){border-color:#93634a;background:#f3e8df}
#unsure{display:block;margin-top:.6rem}.nav{display:flex;align-items:center;justify-content:space-between;gap:.75rem;margin-top:1rem}
.primary{background:#672c43;color:white;border-color:#672c43}.primary:hover:enabled{background:#4b2031;color:white}
.feedback{padding:.7rem 1rem;border-left:3px solid #527166;margin-top:1.1rem;background:#eef1e9}
.feedback:empty{display:none}.result{margin:1.5rem 0}.result p{margin:.45rem 0}
[hidden]{display:none!important}
@media(max-width:480px){body{padding:0 .85rem 2rem}h1{margin-top:1.15rem}.person{gap:.55rem}article{padding:.55rem .8rem;font-size:1.05rem}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
</style>
<header><strong>人生手記盲讀</strong><span id="progress-label"></span></header>
<progress id="progress" aria-label="已回答題數"></progress>
<main>
  <section id="card-panel">
    <h1 id="card-heading" tabindex="-1">這一頁是誰的？</h1>
    <p class="hint">日期、地點及數字已遮去。讀完手記，再選最像它主人的一個人。</p>
    <article id="excerpt" aria-label="手記事件"></article>
    <h2>誰曾這樣選？</h2>
    <div class="choices" id="people"></div>
    <button id="unsure" type="button">分唔出</button>
    <p id="feedback" class="feedback" aria-live="polite"></p>
    <div class="nav"><button id="back" type="button">上一頁</button><button id="next" type="button" class="primary" hidden>下一頁 →</button></div>
    <p class="hint" style="margin-top:1rem">鍵盤可按 A、B、C 選人物，0 選「分唔出」，← → 翻頁。</p>
  </section>
  <section id="result-panel" hidden>
    <h1 id="result-heading" tabindex="-1">你讀完了整本手記</h1>
    <div class="result" id="result"></div>
    <button type="button" id="review">從第一頁重看</button>
    <button type="button" id="start-fresh">清除這次作答，交給下一位讀者</button>
  </section>
</main>
<script id="deck" type="application/json">__DECK__</script>
<script>
'use strict';
const deck=JSON.parse(document.getElementById('deck').textContent);
const byId=id=>document.getElementById(id);
const total=deck.cards.length;
const key='otaku-life-story-room-'+deck.signature;
let picks={},index=0;
// file: URLs can restrict localStorage. The full page works in memory too.
try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved&&Array.isArray(saved.answers)){
    for(let i=0;i<Math.min(total,saved.answers.length);i++){
      const value=saved.answers[i];
      if(value!=='?'&&!Object.hasOwn(deck.cards[i].people,value))break;
      picks[i]=value;
    }
    const limit=Object.keys(picks).length;
    index=Number.isInteger(saved.index)?Math.min(Math.max(0,saved.index),limit):limit;
  }
}catch{}
function persist(){
  try{localStorage.setItem(key,JSON.stringify({answers:deck.cards.map((_,i)=>picks[i]??null),index}));}catch{}
}
function paragraph(root,text){
  const p=document.createElement('p');p.textContent=text;root.append(p);
}
function draw(moveFocus=false){
  const finished=index===total, count=Object.keys(picks).length;
  byId('progress-label').textContent=finished?'已完成 '+total+' 頁':'第 '+(index+1)+' / '+total+' 頁 · '+deck.cards[index].form;
  byId('progress').max=total;byId('progress').value=count;
  byId('card-panel').hidden=finished;byId('result-panel').hidden=!finished;
  if(finished){
    const correct=deck.cards.filter((c,i)=>picks[i]===deck.key[c.card]).length;
    const unsure=Object.values(picks).filter(answer=>answer==='?').length;
    const result=byId('result');result.replaceChildren();
    paragraph(result,'你為 '+correct+' 頁認出了主人，另有 '+unsure+' 頁選了「分唔出」。');
    paragraph(result,'其餘 '+(total-correct-unsure)+' 頁，你想起的是另一個人。');
    if(moveFocus)byId('result-heading').focus();return;
  }
  const card=deck.cards[index], picked=picks[index], answered=picked!==undefined;
  const excerpt=byId('excerpt');excerpt.replaceChildren();
  card.page.forEach(line=>paragraph(excerpt,line));
  const people=byId('people');people.replaceChildren();
  for(const [letter,profile] of Object.entries(card.people)){
    const button=document.createElement('button');button.type='button';button.className='person';
    const label=document.createElement('strong');label.textContent='人物 '+letter;
    const line=document.createElement('span');line.textContent=profile;
    button.append(label,line);button.disabled=answered;
    if(answered){
      if(letter===deck.key[card.card])button.classList.add('answer');
      if(letter===picked)button.classList.add('picked');
    }
    button.addEventListener('click',()=>answer(letter));people.append(button);
  }
  byId('unsure').disabled=answered;
  const feedback=byId('feedback');feedback.textContent='';
  if(answered){
    const right=deck.key[card.card];
    feedback.textContent=picked===right?'你認出了這一頁的主人，人物 '+right+'。':
      (picked==='?'?'你選了「分唔出」。':'你選了人物 '+picked+'。')+'這一頁屬於人物 '+right+'。';
  }
  byId('back').disabled=index===0;byId('next').hidden=!answered;
  byId('next').textContent=index===total-1?'看讀後結果 →':'下一頁 →';
  if(moveFocus)byId('card-heading').focus();
}
function answer(value){
  if(index===total||picks[index]!==undefined)return;
  if(value!=='?'&&!Object.hasOwn(deck.cards[index].people,value))return;
  picks[index]=value;persist();draw();byId('feedback').scrollIntoView({block:'nearest'});byId('next').focus({preventScroll:true});
}
function turn(by){
  if(by>0&&(index===total||picks[index]===undefined))return;
  if(by<0&&index===0)return;
  index+=by;persist();draw(true);
}
byId('unsure').addEventListener('click',()=>answer('?'));
byId('back').addEventListener('click',()=>turn(-1));byId('next').addEventListener('click',()=>turn(1));
byId('review').addEventListener('click',()=>{index=0;persist();draw(true);});
byId('start-fresh').addEventListener('click',()=>{picks={};index=0;persist();draw(true);});
document.addEventListener('keydown',event=>{
  if(event.repeat||event.altKey||event.metaKey||event.ctrlKey)return;
  const pressed=event.key.toUpperCase();
  if(pressed==='ARROWRIGHT'||pressed==='ARROWLEFT'){event.preventDefault();turn(pressed==='ARROWRIGHT'?1:-1);return;}
  if(pressed==='0'||['A','B','C'].includes(pressed)){event.preventDefault();answer(pressed==='0'?'?':pressed);}
});
draw();
</script></html>
"""


def render(cards, answers, expected_count=48):
    if len(cards) != expected_count or len({card['card'] for card in cards}) != expected_count:
        raise ValueError(f'需要 {expected_count} 張編號各異的卡')
    if {card['card'] for card in cards} != set(answers):
        raise ValueError('卡與答案的編號不相符')
    key = {}
    for card in cards:
        answer = answers[card['card']]['answer']
        people = card['people']
        if set(people) not in ({'A', 'B'}, {'A', 'B', 'C'}) or answer not in people:
            raise ValueError('候選人或答案無效：' + card['card'])
        if not card['page'] or not all(isinstance(s, str) and s.strip() for s in [*card['page'], *people.values()]):
            raise ValueError('手記或人物簡介缺少內容：' + card['card'])
        key[card['card']] = answer
    content = json.dumps({'cards': cards, 'key': key}, ensure_ascii=False, sort_keys=True)
    signature = hashlib.sha256(content.encode('utf-8')).hexdigest()[:16]
    data = json.dumps({'cards': cards, 'key': key, 'signature': signature}, ensure_ascii=False)
    return PAGE.replace('__DECK__', data.replace('<', '\\u003c'))


if __name__ == '__main__':
    cards = json.loads((BLIND / 'final-cards.json').read_text(encoding='utf-8'))
    answers = json.loads((BLIND / 'final-key.json').read_text(encoding='utf-8'))
    OUTPUT.write_text(render(cards, answers), encoding='utf-8')
    print(f'{OUTPUT.name} ({len(cards)} cards)')
