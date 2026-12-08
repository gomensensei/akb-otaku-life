"""Score sealed editorial verdicts against the two shuffled, matched reading sets."""
import json
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'output'
previous = root / 'story-room-20261206'
current = root / 'story-room-0.127'
blind = current / 'blind'

def read(path):
    return json.loads(path.read_text(encoding='utf-8'))

def write(path, obj):
    path.write_text(json.dumps(obj, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')

def score(edition, reading, years=False):
    prefix = edition + ('-years' if years else '')
    cards = read(blind / (prefix + ('.json' if years else '-cards.json')))
    key = read(blind / (prefix + '-key.json'))
    verdicts = read(blind / (reading + ('-years' if years else '') + '-reading.json'))
    assert len(cards) == (36 if years else 48) and set(key) == set(verdicts)
    groups = {}
    for card in cards:
        cid = card['card']
        record = key[cid]
        vote = verdicts[cid]
        assert vote['pick'] in {*card['people'], '?'} and vote['cue']
        result = 'undecided' if vote['pick'] == '?' else 'correct' if vote['pick'] == record['answer'] else 'wrong'
        groups.setdefault(card['form'], []).append(dict(route=record['route'], result=result, cue=vote['cue']))
    return {label: dict(total=len(rows), counts=dict(Counter(x['result'] for x in rows)), cards=rows)
            for label, rows in groups.items()}

def paired_coverage():
    before = read(previous / 'index.json')['rows']
    after = read(current / 'index.json')['rows']
    assert len(before) == len(after) == 36
    assert all(all(a[k] == b[k] for k in ('id','seed','birth','role','country','dateEnd')) for a,b in zip(before,after))
    chapter_pairs = 0
    for old in (previous / 'fandom/evidence').glob('*-[AB].json'):
        a,b = read(old),read(current / 'fandom/evidence' / old.name)
        assert (a['chapter'],a['route'],a['firstDate']) == (b['chapter'],b['route'],b['firstDate'])
        chapter_pairs += 1
    assert chapter_pairs == 12
    return dict(origins=len(set(x['seed'] for x in after)), fullLives=len(after), browserBranches=chapter_pairs,
                unchangedDisplayedChoiceAndDateFingerprints=sum(a['fingerprint']==b['fingerprint'] for a,b in zip(before,after)))

def year_texts(edition):
    cards = read(blind / (edition + '-years.json'))
    key = read(blind / (edition + '-years-key.json'))
    return {key[c['card']]['route']: (c['page'], sorted(c['people'].values()),
            c['people'][key[c['card']]['answer']]) for c in cards}

if __name__=='__main__':
    assert year_texts('current') == year_texts('final'), 'The final annual excerpts need fresh reading.'
    report = {'matched': paired_coverage()}
    report['previous'] = {**score('previous','first'),**score('previous','first',True)}
    report['firstRevision'] = score('current','second')
    report['current'] = {**score('final','third'),**score('current','second',True)}
    write(blind / 'recognition.json',report)
    for edition in ('previous','current'):
        print(edition, {k:v['counts'] for k,v in report[edition].items()})
