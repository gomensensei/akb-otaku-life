"""Seal a new midlife reading against the actual 0.127 annual cards, then score it."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import random
import re
import runpy

SCRIPTS = Path(__file__).resolve().parent
OUT = SCRIPTS.parent / 'output'
REFERENCE = OUT / 'story-room-0.127'
EDITION = OUT / 'story-room-0.128'
mask = runpy.run_path(str(SCRIPTS / 'blind-story-reading.py'))
render = runpy.run_path(str(SCRIPTS / 'make-story-reading-room.py'))['render']
OLD_FILES = {
    'index.json': 'a573179f4c1bf4d43e7685b1a95f8ff2c36eb794944f2a825d34dbacf5787d6b',
    'blind/current-years.json': '4367934ae11a6ff3c3c6387287bb5070b4675071a50ecc394d49eec681f48e10',
    'blind/current-years-key.json': 'bde167b092253d95c22c42241c838ba5065e7a20cbc84d8c4a794cfb5ac6f921',
    'blind/second-years-reading.json': '3f78114cee5f52237436843fc901f6881b399d2cd9a375bc435ef52614bccde6',
}

def read(path):
    return json.loads(path.read_text(encoding='utf-8'))

def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def reference():
    for file, expected in OLD_FILES.items():
        if digest(REFERENCE / file) != expected:
            raise ValueError('The reference has changed: ' + file)
    cards = read(REFERENCE / 'blind/current-years.json')
    key = read(REFERENCE / 'blind/current-years-key.json')
    votes = read(REFERENCE / 'blind/second-years-reading.json')
    return {key[c['card']]['route'].removesuffix('-years'):
            (c, key[c['card']]['answer'], votes[c['card']]) for c in cards}

def sample(life):
    rows = [r for r in life['journal'] if r['annual'] and
            int(r['date'][:4]) - int(life['birth'][:4]) >= 10]
    return [rows[i] for i in sorted({(len(rows)-1)*q//4 for q in (1,2,3)})]

def outcome(vote, correct):
    return 'undecided' if vote == '?' else 'correct' if vote == correct else 'wrong'

def paired_pages(ref, checks, cards):
    by_id = {card['card']:card for card in cards}
    lines = ['# 十二條線的三個相同年份', '',
             '兩欄均為盲讀者實際讀到的原文。左邊是 0.127，右邊是 0.128。各段年份及候選簡介沿用第一次評讀的同一組。', '']
    for record in checks:
        if record['oldResult'] == 'correct':
            continue
        rid = record['route']
        old, answer, vote = ref[rid]
        new = by_id[record['card']]
        lines.extend([f'## {rid}', '', '這位主角的候選簡介寫着「'+old['people'][answer]+'」。', '',
            '上一位讀者寫道：「'+vote['cue']+'」', '', '| 年份 | 0.127 年記 | 0.128 年記 |', '|---|---|---|'])
        for date, a, b in zip(record['dates'],old['page'],new['page']):
            cells = [value.replace('|','\\|').replace('\n','<br>') for value in (date[:4],a,b)]
            lines.append('| '+' | '.join(cells)+' |')
        lines.extend(['',f'[0.127 完整人生](../../../story-room-0.127/lives/{rid}.json) · [0.128 完整人生](../../lives/{rid}.json)', ''])
    return '\n'.join(lines)

def prepare(label):
    ref = reference()
    new_index = read(EDITION / 'index.json')
    if new_index['version'] != 'growth-0.128.0':
        raise ValueError('Run the 0.128 cohort before preparing its cards.')
    before = read(REFERENCE / 'index.json')['rows']
    after = new_index['rows']
    assert len(before) == len(after) == len(ref) == 36 and len({r['seed'] for r in after}) == 12
    fields = ('id','seed','birth','role','country','dateEnd')
    assert all(all(a[field] == b[field] for field in fields) for a,b in zip(before,after))
    places = mask['masking_places']([read(REFERENCE / 'lives' / (r['id']+'.json')) for r in before])
    scrub = lambda t: mask['conceal'](t, places)
    rng = random.Random('midlife-notebook-0128-' + label)
    cards, key, checks = [], {}, []
    trace_checks, cohort_years = [], []
    for old_row, new_row in zip(before,after):
        rid = old_row['id']
        old_card, answer, old_vote = ref[rid]
        old = read(REFERENCE / 'lives' / (rid+'.json'))
        new = read(EDITION / 'lives' / (rid+'.json'))
        assert all(old[f] == new[f] for f in (*fields, 'place','family')) and new['id'] == rid
        rows = sample(old)
        assert len(rows) == 3 and [scrub(r['text']) for r in rows] == old_card['page'], rid
        dates = [r['date'] for r in rows]
        new_dates = {r['date']: r['text'] for r in new['journal'] if r['annual']}
        assert dates == [r['date'] for r in sample(new)] and all(date in new_dates for date in dates), rid
        page = [scrub(new_dates[day]) for day in dates]
        # Copy the original masked dossiers. Never rewrite a competitor to fit the new draft.
        source = old_card['people']
        order = list(source)
        rng.shuffle(order)
        people = {chr(65+i):source[v] for i,v in enumerate(order)}
        new_answer = chr(65+order.index(answer))
        token = f'{rng.getrandbits(72):018x}'
        assert token not in key and len(set(people.values())) == 3 and people[new_answer] == source[answer]
        assert not any(re.search(r'[0-9０-９¥￥$₩฿]',v) or any(loc in v for loc in places) for v in [*page,*people.values()]), rid
        cards.append(dict(card=token, form='年記', people=people, page=page))
        key[token] = {'route':rid, 'answer':new_answer}
        old_choices = [(s['date'],s['choice']) for s in old['scenes']]
        new_choices = [(s['date'],s['choice']) for s in new['scenes']]
        assert old_choices == new_choices and old_row['fingerprint'] == new_row['fingerprint'], rid
        old_years = {r['date']:r['text'] for r in old['journal'] if r['annual']}
        assert list(old_years) == list(new_dates), rid
        cohort_years.append((old_years,new_dates))
        checks.append(dict(route=rid, dates=dates, oldCard=old_card['card'], card=token,
            oldResult=outcome(old_vote['pick'],answer), sameChoicesAndDates=old_row['fingerprint']==new_row['fingerprint'],
            sameDossiers=sorted(people.values())==sorted(source.values()), changedPages=sum(x!=y for x,y in zip(old_card['page'],page))))
        trace_checks.append(dict(route=rid,choiceDatesAndLabels=len(old_choices),sameJournalDates=len(old_years),
            changedAnnualPages=sum(old_years[date]!=text for date,text in new_dates.items()),changedInBlindSample=checks[-1]['changedPages']))
    rng.shuffle(cards)
    directory = EDITION / label
    if (directory/'verdicts.json').exists() and (directory/'cards.json').is_file() and read(directory/'cards.json') != cards:
        raise ValueError('This deck already has a verdict. Use a new --round name for the revised pages.')
    write(directory / 'cards.json', cards)
    write(directory / 'evaluation/key.json', key)
    write(directory / 'evaluation/pairing.json', {'referenceSha256':OLD_FILES, 'cardsSha256':digest(directory/'cards.json'),
        'origins':12,'routes':36,'sampledAnnualEntries':sum(len(r['dates']) for r in checks),'routesChecked':checks})
    same = [0,0]
    compared = 0
    for start in range(0,36,3):
        dates = list(cohort_years[start][0])
        compared += len(dates)
        for version in range(2):
            group = [x[version] for x in cohort_years[start:start+3]]
            assert all(list(person)==dates for person in group)
            same[version] += sum(len({p[date] for p in group})==1 for date in dates)
    totals=dict(matchedLives=36,origins=12,fingerprintsIdentical=36,
        individualChoicesMatched=sum(r['choiceDatesAndLabels'] for r in trace_checks),
        annualDatesMatched=sum(r['sameJournalDates'] for r in trace_checks),
        annualPagesChanged=sum(r['changedAnnualPages'] for r in trace_checks),
        sampleDatesMatched=sum(len(r['dates']) for r in checks),
        samplePagesChanged=sum(r['changedInBlindSample'] for r in trace_checks),calendarYearsCompared=compared,
        identicalAllThreeBefore=same[0],identicalAllThreeAfter=same[1])
    write(directory/'evaluation/full-cohort-check.json',dict(summary=totals,cardsSha256=digest(directory/'cards.json'),rows=trace_checks))
    (directory/'evaluation/paired-pages.md').write_text(paired_pages(ref,checks,cards),encoding='utf-8')
    (directory/'自己試讀.html').write_text(render(cards,key,expected_count=36),encoding='utf-8')
    print(f'{label}: 36 matched lives, 108 matched annual dates; cards, separate key and offline reader ready.')

def score(label, verdicts, report):
    directory = EDITION / label
    ref = reference()
    cards = read(directory / 'cards.json')
    key = read(directory / 'evaluation/key.json')
    check = read(directory / 'evaluation/pairing.json')
    votes = read(verdicts or directory/'verdicts.json')
    assert digest(directory/'cards.json') == check['cardsSha256']
    assert set(key) == set(votes) == {c['card'] for c in cards} and len(votes)==36
    rows = []
    for c in cards:
        card = c['card']
        rid, correct = key[card]['route'], key[card]['answer']
        old_card, old_correct, old_vote = ref[rid]
        v = votes[card]
        assert v['pick'] in [*c['people'],'?'] and isinstance(v['cue'],str) and v['cue'].strip()
        rows.append(dict(route=rid, old=outcome(old_vote['pick'],old_correct),
            new=outcome(v['pick'],correct), cue=v['cue'], card=card, oldCard=old_card['card']))
    rows.sort(key=lambda r:r['route'])
    missed = [r for r in rows if r['old']!='correct']
    assert len(missed) == 12 and sum(r['old']=='wrong' for r in rows)==1
    stats = dict(old=Counter(r['old'] for r in rows),new=Counter(r['new'] for r in rows),
                 formerlyMissed=Counter(r['new'] for r in missed),
                 formerlyRecognised=Counter(r['new'] for r in rows if r['old']=='correct'))
    write(report or directory/'evaluation/results.json', {'counts':stats,'cardsSha256':check['cardsSha256'],'rows':rows})
    print(json.dumps(stats,ensure_ascii=False))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action',choices=['prepare','score'])
    parser.add_argument('--round',dest='label',default='blind')
    parser.add_argument('--votes',type=Path)
    parser.add_argument('--report',type=Path)
    args=parser.parse_args()
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',args.label):
        parser.error('Use a simple folder name for --round')
    if args.action=='prepare':
        prepare(args.label)
    else:
        score(args.label,args.votes,args.report)
