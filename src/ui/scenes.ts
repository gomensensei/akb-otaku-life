import {age,JOBS,type State} from '../sim/engine';
import {hash} from '../sim/random';
export const SCENES={home:'家裡的普通日子',school:'課室與放學後',field:'田間的季節',factory:'工廠的早晚班',desk:'工作與自我練習',station:'出發前的月台',hotel:'遠征後的小房間',workshop:'飯友一起做應援',listening:'耳機裡的一首歌',counter:'服務櫃檯的交更時分',dome:'東京ドーム',budokan:'日本武道館',theater:'秋葉原劇場的舊舞台',theater_led:'換上 LED 的劇場',handshake:'握手會場'} as const;
export type SceneId=keyof typeof SCENES;
export const VENUE_SCENES=new Set<SceneId>(['dome','budokan','theater','theater_led','handshake']);
export function currentScene(s:State):SceneId {
  const pool=s.pending?.akb?.pool;
  const moment=s.pending?.akb?.moment ?? pool?.moment ?? pool?.id;
  if(moment==='budokan-20') return 'budokan';
  if(moment==='dome-2012') return 'dome';
  if(pool?.kind==='theater') return s.date>='2024-12-08'?'theater_led':'theater';
  if(moment==='10nen-release') return 'listening';
  if(moment==='gen22-handshake-plan') return 'handshake';
  const last=s.log.at(-1);if(last?.kind==='choice'&&last.text.includes('去東京'))return 'station';
  if(age(s)<6)return 'home';if(age(s)<18)return 'school';
  if(s.job&&JOBS[s.job].sector==='agriculture')return 'field';
  if(s.job&&JOBS[s.job].sector==='industry')return 'factory';
  if(s.job&&['hotel','shop','service','barista'].includes(s.job))return 'counter';
  if(s.fan.active&&!s.pending)return 'desk';
  if(s.job&&['office','digital','creative'].includes(JOBS[s.job].sector))return 'desk';return 'home';
}
export function sceneDescription(s:State,id:SceneId,preview:boolean):string {
  if(!preview&&s.akb&&VENUE_SCENES.has(id))return '相關場地的原創意象，並非精確平面圖；目前呈現觀覽規劃，成行與否以人生紀錄為準。';
  if(VENUE_SCENES.has(id))return '場景美術預覽：參考場地特徵的原創示意，並非精確平面圖；不代表當年場地狀態、活動已發生或角色已取得入場資格。';
  if(preview)return '日常場景美術預覽；人物是虛構組合，不會因觀看場景而新增人生經歷。';
  return `${SCENES[id]}。按年齡、家庭結構、季節及工作狀態組合的原創場景；人物與室內陳設均為虛構。${s.health.supportNeeds?'你最近需要為生活留出更多支援與休息空間。':''}`;
}
export function paintScene(canvas:HTMLCanvasElement,s:State,id:SceneId):void {
  const context=canvas.getContext('2d');if(!context)return;const g:CanvasRenderingContext2D=context;
  canvas.width=480;canvas.height=240;g.imageSmoothingEnabled=false;
  const c={ink:'#29334d',wall:'#f5d9cb',floor:'#c49e83',wood:'#815b56',rose:'#d66d99',pink:'#f3a6c6',sky:'#bad4ef',mint:'#90b6a3',shadow:'#5b6078',light:'#fdf0cb'};
  const rect=(x:number,y:number,w:number,h:number,color:string)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const line=(x:number,y:number,x2:number,y2:number,color:string,width=2)=>{g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();};
  const seed=(key:string)=>hash(`${s.config.seed}:${key}`);
  function person(x:number,y:number,key:string,scale=1,child=false){
    const skins=['#edbf9f','#c68d72','#a56e55','#81533e'];const tops=['#d56b9b','#638fa4','#738b70','#e8bc72','#8b79ad'];
    const skin=skins[seed(key)%skins.length],top=tops[seed(key+'top')%tops.length];const hair=['#403945','#604334','#353646'][seed(key+'hair')%3];
    g.save();g.translate(x,y);g.scale(scale,scale);rect(-7,-1,17,3,'#00000020');
    if(child){rect(0,-18,7,7,skin);rect(-1,-20,9,3,hair);rect(-1,-11,10,7,top);rect(0,-4,3,4,c.ink);rect(6,-4,3,4,c.ink);}
    else {rect(-2,-30,11,10,skin);rect(-3,-33,13,5,hair);rect(-3,-20,13,14,top);rect(-6,-18,3,12,skin);rect(10,-18,3,12,skin);rect(-2,-6,4,6,c.ink);rect(6,-6,4,6,c.ink);rect(5,-28,2,2,c.ink);}
    g.restore();
  }
  function window(x:number,y:number,w=70,h=53,night=false){rect(x-3,y-3,w+6,h+6,c.wood);rect(x,y,w,h,night?'#334360':c.sky);rect(x+w/2-2,y,4,h,c.wall);rect(x,y+h/2-2,w,4,c.wall);if(night)for(let i=0;i<4;i++)rect(x+8+i*13,y+10+(i%2)*12,2,2,c.light);}
  function lamp(x:number,y:number){line(x,y,x,y+25,c.ink);rect(x-12,y+24,24,7,c.light);rect(x-8,y+31,16,4,'#dfc998');}
  function tree(x:number,y:number){rect(x-3,y-25,7,28,c.wood);rect(x-15,y-48,30,22,'#688f77');rect(x-22,y-37,43,20,c.mint);rect(x-12,y-53,23,10,'#688f77');}
  function indoor(){rect(0,0,480,157,c.wall);rect(0,157,480,83,c.floor);rect(0,151,480,7,c.wood);for(let y=168;y<240;y+=18)line(0,y,480,y,'#af8873',1);}
  function desk(x:number,y:number,w=92){rect(x,y,w,8,c.wood);rect(x+5,y+8,5,32,c.wood);rect(x+w-11,y+8,5,32,c.wood);}
  function computer(x:number,y:number,old=false){rect(x,y,38,26,c.ink);rect(x+3,y+3,32,20,'#7fa7ba');if(!old){rect(x+7,y+7,13,3,c.pink);rect(x+7,y+13,24,2,c.light);}rect(x+16,y+26,6,6,c.ink);rect(x+7,y+32,26,3,c.ink);}
  function home(){indoor();window(34,35,92,64,Number(s.date.slice(5,7))>=11);rect(330,37,100,63,'#fff1da');rect(339,45,82,47,'#e1a3b4');rect(352,63,52,19,c.light);lamp(240,0);
    rect(24,176,153,47,'#ad8e9a');rect(31,166,144,21,'#c59fac');rect(36,178,61,33,'#e3b0be');rect(103,178,61,33,'#d6a0b2');
    desk(305,160,125);if(s.date>='2000-01-01')computer(323,125);else{rect(321,121,65,36,c.wood);rect(327,127,51,24,'#6f7f8c');}
    rect(206,199,79,29,'#e7c092');rect(199,196,93,5,c.wood);
    const guardians=s.origin.family.structure==='single_guardian'?1:s.origin.family.structure==='extended'?3:2;
    for(let i=0;i<guardians;i++)person(77+i*55,177,`guardian-${i}`,1,false);
    if(age(s)<2){rect(230,174,39,19,c.light);rect(234,174,13,9,'#edbf9f');rect(247,174,22,14,c.pink);}
    else person(254,194,'player',1,age(s)<12);
    if(age(s)<10){rect(275,216,9,9,c.rose);rect(284,209,8,16,c.sky);rect(294,216,10,9,c.mint);}tree(452,175);
  }
  function school(){indoor();rect(127,25,217,79,'#4b746a');rect(137,35,197,58,'#5d8c79');line(153,53,222,53,'#f0ead5');line(153,65,300,65,'#d5dece');line(153,80,255,80,'#d5dece');window(21,32,72,68);rect(379,31,48,48,c.light);rect(387,40,31,4,c.pink);rect(387,52,27,4,c.sky);
    for(let row=0;row<2;row++)for(let col=0;col<4;col++){const x=38+col*109,y=157+row*51;desk(x,y,74);rect(x+19,y-8,29,6,c.light);person(x+26,y+34,`class-${row}-${col}`,0.9,age(s)<12);}person(357,138,'teacher',1);}
  function field(){const autumn=[9,10,11].includes(Number(s.date.slice(5,7)));rect(0,0,480,120,autumn?'#dbb9a8':c.sky);rect(370,23,29,29,'#f7dfaa');
    for(let x=0;x<480;x+=4){const h=20+Math.sin(x/62)*13+Math.sin(x/23)*4;rect(x,105-h,4,h+35,'#90a398');}rect(0,130,480,110,autumn?'#c8a562':'#96ae73');
    for(let y=145;y<240;y+=18){rect(0,y,480,6,'#9b7f57');for(let x=9;x<480;x+=17){rect(x,y-7,3,9,autumn?'#dcbe70':'#548b65');rect(x-3,y-4,9,3,autumn?'#e6c880':'#689d68');}}
    rect(25,85,95,56,c.wall);for(let i=0;i<7;i++)rect(15+i*8,80-i*4,114-i*16,5,c.wood);window(43,102,24,24);rect(86,111,19,30,c.wood);tree(154,139);person(286,184,'player',1.15);rect(300,165,18,4,c.wood);rect(315,164,3,35,c.wood);rect(332,188,23,19,c.wood);rect(335,182,17,8,c.light);}
  function factory(){rect(0,0,480,151,'#bbc3ce');rect(0,151,480,89,'#798698');for(let x=32;x<480;x+=98){rect(x,0,8,153,'#8595a7');window(x+14,31,61,47,true);}for(let x=47;x<480;x+=119)lamp(x,0);
    rect(24,135,432,30,c.ink);rect(29,140,422,15,'#697b8b');for(let x=36;x<450;x+=31)rect(x,151,16,3,c.mint);rect(56,164,8,48,c.ink);rect(412,164,8,48,c.ink);
    for(let i=0;i<5;i++){rect(65+i*77,112,30,27,'#d1b48e');rect(77+i*77,112,5,27,'#a98b6d');}rect(354,91,71,42,'#d2d7da');rect(363,100,32,20,'#5a8998');rect(401,101,8,8,c.pink);person(221,196,'player',1.2);person(302,184,'coworker',1);rect(13,214,454,4,'#e4c171');}
  function study(){indoor();window(33,30,94,70,s.job!==null);rect(362,39,72,94,c.wood);for(let y=46;y<128;y+=25){rect(365,y+20,66,4,c.wood);for(let x=368;x<423;x+=11)rect(x,y,8,20,[c.pink,c.mint,c.sky,c.light][Math.floor(x/11)%4]);}desk(167,155,158);computer(217,116,s.date<'2000-01-01');rect(177,146,29,7,c.light);rect(284,143,15,12,c.rose);person(240,196,'player',1.2);rect(177,211,123,4,'#a37a70');lamp(255,0);}
  function station(){rect(0,0,480,116,'#a9c4df');rect(0,116,480,124,'#7f8d9f');rect(0,129,480,7,c.light);rect(0,185,480,12,'#c3a982');for(let x=0;x<480;x+=37)rect(x,219,25,5,c.wood);rect(0,206,480,4,c.ink);rect(0,230,480,4,c.ink);
    rect(0,54,480,13,c.ink);for(let x=35;x<480;x+=142){rect(x,55,9,82,c.ink);rect(x-13,25,38,17,'#e2e8e8');}rect(50,85,260,42,'#e8e8dc');rect(50,112,260,7,c.rose);for(let x=62;x<298;x+=40)rect(x,92,28,17,'#7798aa');person(363,174,'player',1.2);rect(383,152,15,22,c.wood);rect(387,145,7,7,c.ink);person(396,174,'friend',1);}
  function hotel(){indoor();window(305,27,112,72,true);rect(31,165,205,48,c.wood);rect(38,152,191,45,c.light);rect(40,157,184,38,'#c2b5cc');rect(44,148,49,16,'#fff8e8');rect(95,148,49,16,'#fff8e8');desk(305,158,113);rect(318,137,31,20,c.light);rect(354,139,20,18,c.pink);rect(237,180,27,34,'#64778c');person(276,187,'player',1.1);lamp(246,0);}
  function workshop(){indoor();window(32,26,80,53);desk(100,157,281);rect(119,146,227,11,c.light);for(let x=129;x<347;x+=37){rect(x,145,18,7,c.pink);rect(x+7,141,19,5,c.sky);}for(let i=0;i<4;i++)person(128+i*68,195,`workshop-${i}`,1);rect(364,46,66,69,c.light);rect(371,55,52,9,c.pink);for(let y=75;y<105;y+=12)rect(373,y,47,4,c.mint);lamp(238,0);}
  function dome(){rect(0,0,480,240,'#c8d8ef');rect(0,170,480,70,'#c6b9b8');
    for(let y=190;y<240;y+=17)line(0,y,480,y,'#af9f9e',1);for(let x=-50;x<530;x+=45)line(x,240,240+(x-240)*.7,170,'#af9f9e',1);
    rect(40,95,400,76,'#9facbd');for(let y=36;y<104;y+=4){const half=200*Math.sqrt(Math.max(0,1-((103-y)/69)**2));rect(240-half,y,half*2,5,'#f3f0dd');}
    for(let x=72;x<427;x+=41)line(x,103,240+(x-240)*.5,47,'#cecfc5',2);
    for(let x=53;x<430;x+=23){rect(x,107,16,49,'#648b9c');rect(x+2,110,11,43,'#8ab0c0');}rect(34,158,412,9,c.light);rect(21,167,439,6,'#8d98a8');
    for(let i=0;i<4;i++)rect(126-i*11,173+i*5,228+i*22,5,'#e3d8c9');tree(30,185);tree(451,186);
    person(154,221,'visitor-1',.9);person(188,211,'visitor-2',.7);person(327,220,'player',1);person(350,216,'friend',.9);rect(227,121,28,35,c.ink);
  }
  function budokan(){
    // Original, low-detail silhouette study: octagonal eaves, pale facade, park edge and gold finial.
    rect(0,0,480,240,'#c6d8e6');rect(0,151,480,89,'#a6b69d');rect(0,188,480,52,'#bdad99');
    for(let i=0;i<7;i++)tree(24+i*22,174+(i%2)*7);
    for(let i=0;i<7;i++)tree(456-i*22,174+(i%2)*7);
    rect(202,50,76,6,'#9d8a57');rect(222,40,36,12,'#d8be66');rect(234,24,12,17,'#dfc56d');rect(238,17,4,8,'#f0d98a');
    const roofRows=['#e6e5dc','#d4d6d3','#c4cbd0','#b7c3cc','#c5cdd0','#d4d7d1','#e8e5d9'];
    for(let i=0;i<roofRows.length;i++){const y=51+i*6,half=28+i*23;rect(240-half,y,half*2,6,roofRows[i]);}
    line(72,88,137,104,'#8998a6',3);line(408,88,343,104,'#8998a6',3);rect(68,89,344,8,'#f3eee0');rect(77,97,326,7,'#9aa6ad');
    rect(103,104,274,76,'#e5e4db');rect(115,110,250,8,'#f7f1e2');
    for(let x=121;x<365;x+=34){rect(x,119,7,52,'#b4bec2');rect(x+9,120,14,30,'#879ca8');rect(x+9,154,14,17,'#d5e0df');}
    rect(192,143,96,37,'#c4c7c1');rect(204,148,72,32,'#627987');rect(218,150,44,30,'#879ca4');
    for(let i=0;i<4;i++)rect(210+i*17,157,5,23,'#d9d7ca');
    rect(0,182,480,5,'#8e9a8f');rect(151,185,178,35,'#cbbba7');
    for(let x=168;x<319;x+=23)line(x,186,x-18,220,'#a99580',1);
    person(145,225,'budokan-visitor-a',.85);person(184,222,'budokan-visitor-b',.8);person(327,225,'budokan-player',1);person(355,223,'budokan-friend',.86);
  }
  function theater(led:boolean){rect(0,0,480,240,'#29263e');rect(40,31,400,97,led?'#584276':'#5c344b');rect(62,44,355,75,led?'#31586e':'#71404e');
    if(led){for(let x=67;x<417;x+=23)for(let y=49;y<116;y+=12)rect(x,y,17,6,(x+y)%3===0?c.sky:c.pink);}else{for(let x=42;x<440;x+=22)rect(x,31,8,94,'#8d5068');}
    rect(43,127,394,11,c.wood);rect(31,138,416,8,'#d1a2a0');
    for(let i=0;i<5;i++)person(150+i*43,126,`fictional-performer-${i}`,.8);
    for(let row=0;row<4;row++)for(let col=0;col<13;col++){const x=41+col*31,y=157+row*24;rect(x,y,23,17,'#8c435b');rect(x+2,y+2,19,10,'#b85c7c');rect(x+2,y+17,3,5,c.ink);rect(x+18,y+17,3,5,c.ink);}
    rect(116,16,17,178,led?'#524f6e':'#665464');rect(346,16,17,178,led?'#524f6e':'#665464');if(led){rect(119,48,11,83,'#79a2ae');rect(349,48,11,83,'#d87ca4');}
    for(let x=58;x<440;x+=53){rect(x,15,17,7,c.light);rect(x+4,22,9,4,c.pink);}person(221,232,'player',.95);
  }
  function handshake(){rect(0,0,480,240,'#c4c6cf');rect(0,148,480,92,'#abb0bc');for(let y=18;y<66;y+=19){line(0,y,480,y,'#626d80');for(let x=0;x<480;x+=60){line(x,y,x+30,y+19,'#788598');line(x+30,y+19,x+60,y,'#788598');}}
    for(let i=0;i<5;i++){const x=18+i*92;rect(x,83,76,66,'#dddce5');rect(x+5,90,66,37,'#f4e9eb');rect(x+9,129,58,17,c.pink);rect(x+9,146,58,6,c.wood);rect(x+30,66,18,14,c.ink);person(x+38,130,`fictional-staff-${i}`,.65);rect(x+13,106,50,3,'#a4bdcc');rect(x+13,105,2,24,'#87a9ba');
      for(let y=161;y<228;y+=24){rect(x+14,y,3,19,c.ink);rect(x+64,y,3,19,c.ink);line(x+15,y+1,x+65,y+1,c.rose,2);}person(x+34,181,`queue-${i}`,.8);if(i%2===0)person(x+44,211,`queue-b-${i}`,.8);}
    person(233,231,'player',1);}
  function listening() {
    indoor();
    window(306,26,118,66,true);
    desk(35,152,410);
    // A portable disc player beside handwritten song notes.
    rect(90,109,112,42,'#536476'); rect(94,104,104,40,'#aabbc3');
    rect(103,108,71,31,'#e1d5cb'); rect(122,117,31,12,'#9c7d91');
    rect(180,113,12,4,c.ink); rect(180,127,6,6,c.pink);
    line(202,130,228,143,c.ink,2); line(228,143,244,136,c.ink,2);
    g.strokeStyle=c.ink; g.lineWidth=6; g.beginPath(); g.arc(266,125,21,Math.PI,0); g.stroke();
    rect(241,123,9,15,c.rose); rect(281,123,9,15,c.rose);
    rect(312,124,69,22,c.light);
    for(let i=0;i<3;i++) rect(318,128+i*5,37+i*3,2,c.shadow);
    person(222,211,'player',1.35);
  }
  function counter() {
    indoor(); window(36,32,110,68,true);
    rect(311,33,98,64,c.light);
    for(let day=0;day<6;day++) for(let row=0;row<3;row++)
      rect(319+day*14,47+row*13,10,7,(day+row)%4===0?c.rose:c.mint);
    person(193,163,'player',1.2); person(246,161,'next-shift',1.1);
    rect(44,154,394,13,c.wood); rect(54,167,374,49,'#a17e82');
    rect(79,175,69,20,'#dfc1a7'); rect(332,135,52,19,c.ink);
    rect(339,137,37,9,c.sky); lamp(214,0);
  }
  const painters:Record<SceneId,()=>void>={home,school,field,factory,desk:study,station,hotel,workshop,listening,counter,dome,budokan,theater:()=>theater(false),theater_led:()=>theater(true),handshake};
  painters[id]();
  // No frame loop or random mutation: the same state and scene always produce the same image.
}
