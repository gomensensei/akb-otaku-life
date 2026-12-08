"""Build isolated R09 UI functions from deterministic legal-command plans."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
template=(ROOT/'scripts/browser-family-transitions.template.cjs').read_text(encoding='utf-8')
assert template.count('__TRANSITION_PLAN__')==1
names=[]
for path in sorted((ROOT/'output/r09/routes').glob('*-route.json')):
    plan=json.loads(path.read_text(encoding='utf-8'))
    (ROOT/f"output/r09/browser-{plan['name']}.cjs").write_text(template.replace('__TRANSITION_PLAN__',json.dumps(plan,ensure_ascii=False)),encoding='utf-8')
    names.append(plan['name'])
(ROOT/'output/r09/browser-plans.json').write_text(json.dumps(names,indent=2),encoding='utf-8')
print(len(names),'branches ready')
