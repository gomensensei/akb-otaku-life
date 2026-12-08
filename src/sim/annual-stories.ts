// The people and incidents in this file belong to the protagonist's private life.
// The order of public AKB48 events is owned by the historical engine.
export type AnnualTheme = 'play' | 'school' | 'youth' | 'study' | 'home' | 'work' | 'later';
export type VitalChange = Partial<Record<'condition' | 'health' | 'happiness' | 'knowledge' | 'relationships', number>>;
type SmallScene = { key: string; line: string; change: VitalChange };
export const earlyYears: SmallScene[] = [
  {key:'voice', line:'晚飯時有人哼起兩個音。你把小手伸出去，對方就再哼一次。這是你們第一個遊戲。', change:{happiness:3,relationships:2}},
  {key:'steps', line:'你扶着桌邊走，離那雙伸過來的手還差半步。坐到地上時自己先笑了，歇一會又爬起來。', change:{health:3,knowledge:2}},
  {key:'cups', line:'大人收起杯子，你偏要把大小兩隻套在一起。第三次終於套進去，整個下午都要做給人看。', change:{knowledge:3,happiness:2}},
  {key:'door', line:'第一次在陌生門口與家人分開，你一直盯着門把。有人坐到你旁邊，陪你把積木排成一條路。', change:{happiness:-2,relationships:2}},
  {key:'chalk', line:'你在地上畫了一個歪圈。隔壁的小孩蹲下來替它添了兩隻耳朵。明天，你還想在這裏見到他。', change:{relationships:4,happiness:3}},
  {key:'button', line:'出門時你堅持自己扣鈕。全家在門邊等了一會，這次真的讓你自己來。你把外衣挺得筆直。', change:{condition:2,knowledge:3}},
];

export const ordinaryYears: Record<AnnualTheme, SmallScene[]> = {
  play:[
    {key:'kite',line:'風把紙做的玩具吹進草叢。你們找了半天，回家時兩手空空，卻笑了一路。',change:{relationships:3,health:2}},
    {key:'rule',line:'昨天還懂的遊戲，今天添了條大家都知道的規則。你站在圈外看了兩輪，才敢問誰肯再教一次。',change:{happiness:-3,knowledge:2}},
    {key:'snack',line:'同桌打開點心盒，把比較大的一塊推過來。你記住了那種不用先開口的感覺。',change:{relationships:4,happiness:3}},
    {key:'street',line:'你認得轉角的招牌了。回家那一小段路，家人讓你走在前面帶路。',change:{knowledge:3,happiness:2}},
    {key:'mud',line:'鞋底沾滿泥，球終於越過了線。你本來怕別人笑，回過頭，大家正叫你再踢一次。',change:{health:3,relationships:3}},
  ],
  school:[
    {key:'board',line:'老師把你的解法寫上黑板。原來那個被你擦掉兩次的答案，也值得別人聽一遍。',change:{knowledge:4,happiness:3}},
    {key:'erased',line:'下課才發現，大家約好玩的日子恰好是你要回家的那天。你把約定擦掉，紙上還留着凹痕。',change:{relationships:-2,happiness:-4}},
    {key:'desk',line:'換了座位，安靜的同桌在紙邊畫了一格漫畫。你在下一格添個表情，整堂課都忍着笑。',change:{relationships:4,happiness:2}},
    {key:'library',line:'下雨的午休，你翻完一本一直沒人借的書。第二天還記得裏面那張地圖，便憑記憶再畫一張。',change:{knowledge:4,condition:2}},
    {key:'relay',line:'接力棒差點跌在地上。隊友放慢一步等你，賽後你們談的是怎樣交棒，沒人提名次。',change:{health:3,relationships:4}},
  ],
  youth:[
    {key:'crush',line:'有人認真問你喜歡甚麼。你頭一次說了真話，回家才發現，自己沒有先看其他人的臉色。',change:{relationships:4,happiness:3}},
    {key:'mock',line:'傳到你手裏的紙條拿你的興趣開玩笑。你沒有笑，放學一個人走了另一條路。',change:{relationships:-4,happiness:-5}},
    {key:'exam',line:'以為十拿九穩的題目竟然答錯。你不服氣，找出草稿，總算看懂自己在哪一步走歪。',change:{knowledge:5,happiness:-2}},
    {key:'rain',line:'回家那天雨很大。你和同學坐在有蓋的門口等，從課業一直聊到將來想住的地方。',change:{relationships:4,condition:2}},
    {key:'concert',line:'學校演出的燈亮了，你在後排替朋友拍手。回家時手掌還痛，心裏倒很輕快。',change:{happiness:4,relationships:2}},
  ],
  study:[
    {key:'late',line:'你趕在關門前交了功課。走出門口才想起還沒有吃飯，書本和晚餐又擠在同一張小桌上。',change:{knowledge:4,health:-3}},
    {key:'notes',line:'請假的同學等着借筆記。你重新整理過一遍，才弄懂原本只會照抄的那一頁。',change:{knowledge:4,relationships:3}},
    {key:'tutor',line:'問過第三個人才聽到懂得回答的說法。你記下來，免得下次又裝作已經明白。',change:{knowledge:4,happiness:2}},
  ],
  home:[
    {key:'recipe',line:'家人終於肯讓你自己調味。味道跟記憶中的差得遠，大家卻把那一碟吃光。',change:{relationships:3,knowledge:3}},
    {key:'mirror',line:'翻日曆才發覺，你連續推了三次邀約。今夜房間很靜，你想有些話或許應該親口說。',change:{relationships:-3,happiness:-3}},
    {key:'walk',line:'你把一站車程換成走路。路上多了一間小店，原來每天趕着經過的地方也會變。',change:{health:3,condition:3}},
    {key:'repair',line:'你拆開家裏壞了的小物件，把每顆螺絲按次序排好。裝回去時多了一顆，只好笑着再拆一次。',change:{knowledge:4,happiness:2}},
    {key:'homephone',line:'有個很久沒來的電話，兩個人一時都找不到話題。快掛線了才聊起舊事，結果又談了半小時。',change:{relationships:5,happiness:3}},
    {key:'groceries',line:'在櫃前逐項算過，最後還是放回一件想要的東西。走出店門，那一刻有點委屈。',change:{happiness:-3,knowledge:2}},
    {key:'spare',line:'好不容易有個空白的下午。你睡醒時天還亮着，連平日刺耳的街聲都好聽了一點。',change:{condition:6,health:2}},
    {key:'garden',line:'窗邊那株一直沒理會的小苗開了花。你喊人過來看，聲音比自己想像中大。',change:{happiness:4,relationships:2}},
  ],
  work:[
    {key:'handover',line:'交更的人遲了，你留下把最後一件事說清楚。對方記住了，忙起來也會替你接一把。',change:{condition:-3,relationships:4}},
    {key:'mistake',line:'一個漏掉的步驟令你整個下午重做。你把原因寫在當眼處，這次的教訓總算沒有白費。',change:{condition:-4,knowledge:5}},
    {key:'teach',line:'新人拿着同一個問題走過來。這次你懂得怎樣慢慢解釋，才發現以前為難你的事已經上手。',change:{knowledge:4,relationships:3}},
    {key:'break',line:'幾個人難得能一起吃飯，沒有人再提工作。原來隔鄰每天沉默的人笑起來聲音最大。',change:{happiness:4,relationships:3}},
    {key:'credit',line:'交出成果時，你的名字漏了。你不想在大家面前爭，回家的路上卻越想越不是味兒。',change:{relationships:-3,happiness:-4}},
    {key:'morning',line:'這個月你提早十分鐘出門。避開最擠的一班車，站定以後還有餘裕吃完早餐。',change:{health:3,condition:4}},
    {key:'shift',line:'好朋友的空檔恰好撞上你的當值。你盯着兩本對不上的日曆，只好把晚飯再挪後。',change:{relationships:-2,happiness:-3}},
    {key:'fix',line:'人人見慣的麻煩，你忽然想到另一個做法。試通的那天，有人把你的辦法抄在工作本上。',change:{knowledge:5,happiness:4}},
    {key:'strain',line:'連續幾個晚上，回到家只想坐着。你發覺自己的週末都在補回平日欠下的精神。',change:{condition:-6,health:-3}},
    {key:'trust',line:'那次最棘手的交接，同事沒有繞過你去找別人。回想剛入行的自己，你有點想笑。',change:{relationships:4,happiness:3}},
    {key:'lastbus',line:'提早做完的那天，你竟趕得上平日只看得到車尾的車。多出來的晚上好像撿回來一樣。',change:{condition:4,happiness:4}},
  ],
  later:[
    {key:'photo',line:'舊相片背後有個快看不清的日子。你花了整個下午問人，終於拼回那天還有誰在場。',change:{relationships:4,knowledge:2}},
    {key:'distance',line:'以前一口氣走完的路，你在中途坐了一會。停下來才認得，旁邊的人也是這條路的老街坊。',change:{condition:-3,relationships:4}},
    {key:'share',line:'年輕人不大敢問的事，你用自己犯過的錯來解釋。講到最後，兩個人一起笑出聲。',change:{relationships:4,happiness:3}},
    {key:'sunday',line:'幾次聚會都碰不上日子，椅子在餐桌旁空着。你開始想，約人吃早餐會不會容易一點。',change:{happiness:-3,relationships:-2}},
    {key:'newroute',line:'慣走的小路封了。你慢慢試出另一條，意外發現有張朝陽的長椅，適合歇腳。',change:{knowledge:3,health:2}},
    {key:'radio',line:'收拾櫃子時翻出一本手抄的小冊。你還認得年輕時的字跡，那個自己原來一直都在。',change:{happiness:4,condition:2}},
  ],
};
