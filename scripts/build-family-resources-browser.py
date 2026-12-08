"""Build isolated R08 UI replay plans from legal-command witnesses."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
template=(ROOT/'scripts/browser-family-resources.template.cjs').read_text(encoding='utf-8')
assert template.count('__RESOURCE_PLAN__')==1
names=[]
for path in sorted((ROOT/'output/r08/routes').glob('*-route.json')):
    plan=json.loads(path.read_text(encoding='utf-8'))
    start=next((m for m in plan['checkpoints']if m['name']=='course-started'),None)
    snapshot=json.loads((ROOT/f"output/r08/routes/{plan['name']}-{start['name'] if start else 'final'}.json").read_text(encoding='utf-8'))['checkpoint']
    plan['completionsAtStart']=sum('完成六個可持續參與的語言' in l['text']for l in snapshot['log'])
    (ROOT/f"output/r08/browser-{plan['name']}.cjs").write_text(template.replace('__RESOURCE_PLAN__',json.dumps(plan,ensure_ascii=False)),encoding='utf-8')
    names.append(plan['name'])
(ROOT/'output/r08/browser-plans.json').write_text(json.dumps(names,indent=2),encoding='utf-8')
print(len(names),'branches ready')
