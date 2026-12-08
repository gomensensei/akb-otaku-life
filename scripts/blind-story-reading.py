"""Prepare shuffled, place- and number-masked reading sheets from matched games."""
from pathlib import Path
import argparse
import hashlib
import json
import random
import re

ROOT = Path(__file__).resolve().parents[1] / 'output'
OLD = ROOT / 'story-room-20261206'
NEW = ROOT / 'story-room-0.127'
BLIND = NEW / 'blind'
read = lambda path: json.loads(path.read_text(encoding='utf-8'))
def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

CHAPTERS = {
    'hk': ('放學同同學交換喜好，後來買碟借給身邊的人。','放學先聊別的，同樣買碟借給身邊的人。'),
    'distant': ('買了附券版，算過旅費後留家，之後翻手帳。','把買碟的頁面收起，暫時淡出，隔一段日子重新聽。'),
    'concert': ('已選好場次並付票費。工作趕時，向同事提出分攤。','已選好場次並付票費。工作趕時，照原有安排做。'),
    'handshake': ('把名字寫在本命欄，又加推另一人，留券排了行程。','把活動日留給家中，後來借出唱片。'),
    'single': ('把路過遇上的唱片買回家，後來借了給家人。','讀過唱片發售的消息，翻到往年的手帳，再拿出來和身邊人談。'),
    'modern': ('記下周年公演，到下一個周年逐一抄下名單。','也記下周年公演，下一個周年把空檔留給自己的日常。'),
}

# Only profile earlier choices actually offered and picked in the reference run.
PATTERNS = [
    '跑進去接球|邀旁邊的人一起練|先坐下來看他們怎樣玩',
    '替大家分隊|先叫對方的名字|替比賽記分|把解法講給同桌|約好下課再教',
    '帶班的位置|教會新人|有津貼的帶班試任|能做的時段|重新列一星期的支出|以前一起工作的人',
    '那一趟接下來|一起把事情拆開來做|好好睡|短短的散步|薄薄的參考書',
    '拿給身邊的人看|把當時想說的話補上|留一晚|暫時放低追星|今次不新增安排',
]

def profile(j):
    options = [r['choice'] for r in j['scenes'] if r['date'] < j['dateEnd']]
    found = []
    for pat in PATTERNS:
        match = next((v for v in options if re.search(pat,v)), None)
        if match and match not in found: found.append(match)
    return '；'.join(found) or '；'.join(dict.fromkeys(options[:3]))

def conceal(text, places):
    for loc in places:
        text=text.replace(loc,'某地')
    text=re.sub(r'(?:(?:日本|美國|印尼|泰國|韓國|台灣|中國內地|馬來西亞|某地)・[^，。；「」\n]+)','某地',text)
    text=re.sub(r'某地(?:メッセ|スタジアム|劇場|ドーム|競馬場|Hatch|ファクトリーホール)', '會場',text)
    text=re.sub(r'(?:(?:HK|US|NT|CN|RM|Rp)\$?|¥|￥|₩|₱|฿|\$)\s*[\d,.]+','一筆錢',text)
    text=re.sub(r'\d{4}-\d\d-\d\d','當天',text)
    text=re.sub(r'\d+(?:[,.]\d+)*\s*(?:歲|年|月|日|小時|次|元|張|期生)?','…',text)
    text=re.sub(r'[一二三四五六七八九十百零兩]+(?:歲|周年|期生|日圓|港元)','某年',text)
    return re.sub(r'(?:某地[・、]?){2,}','某地',text)

def chapter_excerpt(run):
    if run['final']['ending']:
        return [run['final']['ending']]
    beats=[]
    for s in run['steps'][1:]:
        for row in s['newLines']:
            line=row['line']
            if ('entry life' in row['kind'] or 'entry choice' in row['kind']) and line and '→' not in line and line not in beats:
                beats.append(line)
    # Fixed sampling for both editions: one middle beat and the last two private entries.
    if len(beats)>3: return [beats[(len(beats)-1)//2],*beats[-2:]]
    return beats

def masking_places(baseline):
    places={part for j in baseline for part in j['place'].split('・') if len(part)>1}
    places.update('東京 秋葉原 香港 幕張 札幌 大阪 日本武道館 日本武道舘 武道館 横浜 橫濱 広島 埼玉 難波 名古屋 台北 沖繩 山梨 茨城 奈良 西九龍中心 Rexburg 笛吹市 幕張メッセ 東京ドーム サッポロファクトリーホール なんばHatch 栃木 千葉 山梨 徳島 岐阜 茨城 兵庫 秋田 福岡 沖縄 海口 金門 檳城 雅加達 美國 日本 香港 台灣 泰國 韓國 中國 馬來西亞 芭堤雅 秋葉原 西武ドーム リクエストアワー会場 日比谷野外大音楽堂'.split())
    return sorted(places,key=len,reverse=True)

def prepare(folder, name, salt):
    rng=random.Random(salt)
    baseline=[read(f) for f in sorted((OLD/'lives').glob('L*.json'))]
    places=masking_places(baseline)
    cards=[]; key={}
    def add(raw_id, candidates, correct, excerpt, kind):
        order=list(range(len(candidates)));rng.shuffle(order)
        token=hashlib.sha256((salt+raw_id).encode()).hexdigest()[:9]
        cards.append(dict(card=token,form=kind,people={chr(65+i):conceal(candidates[idx],places) for i,idx in enumerate(order)},
                          page=[conceal(line,places) for line in excerpt]))
        key[token]={'route':raw_id,'answer':chr(65+order.index(correct))}
    for i,b in enumerate(baseline):
        group=i//3*3
        actual=read(folder/'lives'/(b['id']+'.json'))
        assert actual['seed']==b['seed'] and actual['birth']==b['birth'] and actual['role']==b['role']
        add(b['id'],[profile(j) for j in baseline[group:group+3]],i%3,actual['closing'],'末頁')
    for chapter,people in CHAPTERS.items():
        for i,branch in enumerate('AB'):
            route=chapter+'-'+branch
            run=read(folder/'fandom/evidence'/(route+'.json'))
            add(route,people,i,chapter_excerpt(run),'片段')
    assert len(cards)==48 and all(c['page'] for c in cards)
    rng.shuffle(cards);BLIND.mkdir(parents=True,exist_ok=True)
    write(BLIND/(name+'-cards.json'),cards)
    write(BLIND/(name+'-key.json'),key)
    # Separate test of actual yearly writing, without the ending or playground scene.
    cards=[]; key={}
    for i,b in enumerate(baseline):
        group=i//3*3
        actual=read(folder/'lives'/(b['id']+'.json'))
        years=[r['text'] for r in actual['journal'] if r['annual'] and int(r['date'][:4])-int(b['birth'][:4])>=10]
        assert years
        ix=sorted({(len(years)-1)*q//4 for q in (1,2,3)})
        add(b['id']+'-years',[profile(j) for j in baseline[group:group+3]],i%3,[years[k] for k in ix],'年記')
    rng.shuffle(cards)
    write(BLIND/(name+'-years.json'),cards)
    write(BLIND/(name+'-years-key.json'),key)

if __name__=='__main__':
    arg=argparse.ArgumentParser()
    arg.add_argument('edition',choices=['previous','current','final'])
    what=arg.parse_args().edition
    prepare(OLD if what=='previous' else NEW,what,{'previous':'notebook-jade-416','current':'notebook-coral-763','final':'notebook-maple-250'}[what])
