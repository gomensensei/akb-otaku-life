"""Build R12 isolated browser acceptance functions from verified legal-command plans."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
template=(ROOT/'scripts/browser-workload.template.cjs').read_text(encoding='utf-8')
assert template.count('__WORKLOAD_PLAN__')==1
names=[]
for path in sorted((ROOT/'output/r12/routes').glob('*-route.json')):
    plan=json.loads(path.read_text(encoding='utf-8'))
    (ROOT/f"output/r12/browser-{plan['name']}.cjs").write_text(template.replace('__WORKLOAD_PLAN__',json.dumps(plan,ensure_ascii=False)),encoding='utf-8')
    names.append(plan['name'])
(ROOT/'output/r12/browser-plans.json').write_text(json.dumps(names,indent=2),encoding='utf-8')
print(len(names),'branches ready')
