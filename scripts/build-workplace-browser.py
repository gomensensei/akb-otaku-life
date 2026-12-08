"""Build R11 isolated browser acceptance functions from verified legal-command plans."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
template=(ROOT/'scripts/browser-workplace.template.cjs').read_text(encoding='utf-8')
assert template.count('__WORKPLACE_PLAN__')==1
names=[]
for path in sorted((ROOT/'output/r11/routes').glob('*-route.json')):
    plan=json.loads(path.read_text(encoding='utf-8'))
    (ROOT/f"output/r11/browser-{plan['name']}.cjs").write_text(template.replace('__WORKPLACE_PLAN__',json.dumps(plan,ensure_ascii=False)),encoding='utf-8')
    names.append(plan['name'])
(ROOT/'output/r11/browser-plans.json').write_text(json.dumps(names,indent=2),encoding='utf-8')
print(len(names),'branches ready')
