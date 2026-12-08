"""Build isolated Playwright CLI functions from R07 legal-command plans."""
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
template=(root/'scripts/browser-family-culture.template.cjs').read_text(encoding='utf-8')
assert template.count('__FAMILY_PLAN__')==1
names=[]
for path in sorted((root/'output/r07/routes').glob('*-route.json')):
    plan=json.loads(path.read_text(encoding='utf-8'))
    (root/f"output/r07/browser-{plan['name']}.cjs").write_text(template.replace('__FAMILY_PLAN__',json.dumps(plan,ensure_ascii=False)),encoding='utf-8')
    names.append(plan['name'])
(root/'output/r07/browser-plans.json').write_text(json.dumps(names,indent=2),encoding='utf-8')
print(len(names),'branches ready')
