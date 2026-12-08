"""Order R13 primary newborn UI runs before forks of their real browser exports."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
template=(ROOT/'scripts/browser-akb-life.template.cjs').read_text(encoding='utf-8')
order=['lottery-booked-attend','history-election-echo','lottery-single-loss','lottery-win-decline','lottery-booked-miss','lottery-free-home','history-free-contact','history-cd','history-ignore','history-annual-calendar','lottery-restricted-recovery']+[f'compat-v{v:02}' for v in range(3,10)]
forks={
 'lottery-single-loss':('same-planning-root','lottery-root-browser.json'),
 'lottery-win-decline':('multiple-win','lottery-win-browser.json'),
 'lottery-booked-miss':('activity-month','lottery-activity-browser.json'),
 'lottery-free-home':('same-planning-root','lottery-root-browser.json'),
 'lottery-restricted-recovery':('same-planning-root','lottery-root-browser.json'),
 'history-free-contact':('release-news','release-root-browser.json'),
 'history-cd':('release-news','release-root-browser.json'),
 'history-ignore':('release-news','release-root-browser.json'),
 'history-annual-calendar':('annual-start','lottery-booked-attend-browser.json'),
}
for name in order:
 plan=json.loads((ROOT/f'output/r13/routes/{name}-route.json').read_text(encoding='utf-8'))
 plan['allCommands']=plan.get('allCommands',plan['commands'])
 if name in forks:
  mark,file=forks[name]
  if name=='lottery-restricted-recovery':
   base=json.loads((ROOT/'output/r13/routes/lottery-booked-attend-route.json').read_text(encoding='utf-8'))
   point=next(m for m in base['checkpoints'] if m['name']==mark)
   assert plan['allCommands'][:point['index']]==base['commands'][:point['index']]
  else:point=next(m for m in plan['checkpoints'] if m['name']==mark)
  plan['startIndex']=point['index'];plan['startChecksum']=point['checksum'];plan['startFile']='output/r13/'+file
 elif plan.get('compat'):
  birth=json.loads((ROOT/f'output/r13/routes/{name}-birth.json').read_text(encoding='utf-8'));plan['startIndex']=len(birth['commands']);plan['startChecksum']=plan['birthChecksum'];plan['startFile']=f'output/r13/routes/{name}-birth.json'
 else:
  plan['startIndex']=0;plan['startChecksum']=plan['birthChecksum'];plan['startFile']=f'output/r13/routes/{name}-birth.json'
 (ROOT/f'output/r13/browser-{name}.cjs').write_text(template.replace('__AKB_PLAN__',json.dumps(plan,ensure_ascii=False)),encoding='utf-8')
(ROOT/'output/r13/browser-plans.json').write_text(json.dumps(order,indent=2)+'\n',encoding='utf-8')
print(len(order),'browser branches')
