"""Assemble native Canvas exports without resizing or changing source pixels."""
from pathlib import Path
import json
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[1]
labels={'dome':'東京ドーム・外觀','theater':'劇場・舊式舞台意象','handshake':'握手會・會場意象','theater_led':'劇場・LED舞台意象','home':'家裡的普通日子','school':'課室與放學後','field':'田間的季節','factory':'工廠的早晚班','desk':'工作與自我練習','station':'出發前的月台','hotel':'遠征後的小房間','workshop':'飯友一起做應援'}
font=ImageFont.truetype('C:/Windows/Fonts/msjh.ttc',18)
reports=[]
for key in labels:
    image=Image.open(ROOT/f'assets/scenes/{key}.png').convert('RGBA')
    assert image.size==(480,240),(key,image.size)
    assert image.getchannel('A').getextrema()==(255,255),key
    reports.append({'id':key,'size':list(image.size),'fully_opaque':True,'bytes':(ROOT/f'assets/scenes/{key}.png').stat().st_size})
def make(keys,target):
    rows=(len(keys)+2)//3;out=Image.new('RGB',(1480,rows*286+12),'#fff4f8');draw=ImageDraw.Draw(out)
    for i,key in enumerate(keys):
        x=10+(i%3)*492;y=10+(i//3)*286
        draw.text((x,y),labels[key],font=font,fill='#602844')
        out.paste(Image.open(ROOT/f'assets/scenes/{key}.png').convert('RGB'),(x,y+32))
    out.save(ROOT/target)
make(list(labels),'assets/scene-contact-sheet.png')
make(['dome','theater','handshake'],'assets/venues-preview.png')
(ROOT/'output/scene-asset-report.json').write_text(json.dumps({'asset_count':len(reports),'reports':reports},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
manifest_path=ROOT/'assets/scene-manifest.json';manifest=json.loads(manifest_path.read_text(encoding='utf-8'))
manifest['acceptance']='native Canvas and browser inspected; see output/scene-asset-report.json and output/browser-scenes.log'
manifest['derived_assets']=reports;manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'count':len(reports),'sizes':'all 480x240','opaque':'all','contact_sheets':2}))
