'use strict';
const $=id=>document.getElementById(id);
const storeName='mtw.monet.ride.1';
const empty=()=>[0,0,0,0,0],count=a=>a.filter(Boolean).length;
let record={seen:empty(),objects:empty(),frames:empty(),tones:empty(),position:0,complete:false,muted:false,zh:false};
try{let old=JSON.parse(localStorage.getItem(storeName));if(old?.seen?.length===5)Object.assign(record,old)}catch{}
function save(){try{localStorage.setItem(storeName,JSON.stringify(record))}catch{}}
const tr=(en,zh)=>record.zh?zh:en;
const titles=()=>tr(['Impression, Sunrise','The Gare Saint-Lazare','Women in the Garden','Woman with a Parasol','Water Lilies'],['印象・日出','聖拉札爾車站','花園裡的女人們','撐陽傘的女人','睡蓮']);
const years=['1872','1877','1866','1875','1906'],numerals=['I','II','III','IV','V'];
const places=()=>tr(['Le Havre','Paris','Ville-d’Avray','Argenteuil','Giverny'],['勒阿弗爾','巴黎','阿夫賴城','阿讓特伊','吉維尼']);
const names=()=>tr(['Ember of sunrise','Curl of steam','White blossom','Green parasol','Water lily'],['初升的紅日','一縷蒸汽','白色花朵','綠色陽傘','睡蓮']);
const notes=()=>tr(['Look below the sun. A handful of broken marks carries its light all the way to you.','The iron roof holds its shape. The steam redraws the station every second.','Follow the sunlight from the path to the folds in the white dresses.','Look at the veil and the grass. You can almost tell which way the wind blows.','There is no horizon here. Even the sky is beneath you.'],['看向紅日下方。幾抹斷續的筆觸，讓晨光一路延伸到你面前。','鐵架撐起了屋頂，蒸汽卻每秒都在重畫這座車站。','沿著小徑的日光，望向白色洋裝上的皺褶。','看看面紗和草葉，幾乎就能猜出風的方向。','這裡沒有地平線。連天空都在腳下。']);
const thought=()=>tr(['Can you ride along a reflection?','The mist becomes steam.','Beyond the steam, a sunlit path.','Follow the wind up the hill.','Is that the sky beneath your wheels?'],['能沿著倒影騎行嗎？','薄霧漸漸化為蒸汽。','穿過蒸汽，一條灑滿陽光的小徑。','跟著風，騎上山丘。','車輪底下，是天空嗎？']);
const portable=!!window.packaged&&!window.bundled;
let initialPage='';
if(portable)document.addEventListener('DOMContentLoaded',()=>{
  // Only the fixed game markup and its embedded scripts belong in a saved copy.
  const root=document.documentElement.cloneNode(true);
  root.querySelectorAll('#toolbar,#intro,#credit,#drive,#panel,#art,#tip,#target,#place,#work').forEach(el=>{
     el.innerHTML='';el.removeAttribute('style');el.removeAttribute('open');
  });
  initialPage='<!doctype html>'+root.outerHTML;
},{once:true});
async function saveOffline(){
 const button=panel.querySelector('[data-do=offline]');
 try{
   button.disabled=true;button.textContent=tr('Saving…','儲存中⋯');
   const pictures=await Promise.all(images.map(async im=>{
    await im.decode();
    const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;
    c.getContext('2d').drawImage(im,0,0);
    return c.toDataURL('image/jpeg',.945);
   }));
   const content=initialPage.replace('<head>',()=>'<head><script>window.bundled='+JSON.stringify({art:pictures})+';<'+ '/script>');
   const url=URL.createObjectURL(new Blob([content],{type:'text/html;charset=utf-8'}));
   const a=document.createElement('a');a.href=url;a.download='Meeting-the-Works-I-offline.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
   button.textContent=tr('Save another copy','再次儲存');
 }catch{button.textContent=tr('Images unavailable · Retry','圖片尚未載入，請重試')}
 finally{button.disabled=false}
}
const art=window.bundled?.art||["https://upload.wikimedia.org/wikipedia/commons/5/54/Claude_Monet,_Impression,_soleil_levant.jpg","https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/La_Gare_Saint-Lazare_-_Claude_Monet.jpg/1280px-La_Gare_Saint-Lazare_-_Claude_Monet.jpg","https://upload.wikimedia.org/wikipedia/commons/c/c1/Monet_-_Frauen_im_Garten.jpg","https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Claude_Monet_-_Woman_with_a_Parasol_-_Madame_Monet_and_Her_Son_-_Google_Art_Project.jpg/960px-Claude_Monet_-_Woman_with_a_Parasol_-_Madame_Monet_and_Her_Son_-_Google_Art_Project.jpg","https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Claude_Monet_-_Water_Lilies_-_1933.1157_-_Art_Institute_of_Chicago.jpg/1280px-Claude_Monet_-_Water_Lilies_-_1933.1157_-_Art_Institute_of_Chicago.jpg","https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Autoportret_Claude_Monet.jpg/960px-Autoportret_Claude_Monet.jpg"];
const images=art.map((url,i)=>{
 const im=new Image();im.crossOrigin='anonymous';im.referrerPolicy='no-referrer';
 im.onerror=()=>{im.onerror=null;const u=url.replace('thumb.wikimedia','upload.wikimedia').replace('/thumb/','/').replace(/\/\d+px-[^/]+$/,'');if(u!==url){im.src=u;art[i]=u}};
 im.src=url;return im;
});
const icon=s=>'<svg aria-hidden="true" class="'+s+'"><use href="#'+s+'"/></svg>';
const button=(id,label,sym,kind='round',show=false)=>'<button type="button" data-do="'+id+'" aria-label="'+label+'" title="'+label+'" class="'+kind+'">'+icon(sym)+(show?'<span>'+label+'</span>':'')+'</button>';
const textBtn=(id,label,kind='secondary')=>'<button type="button" class="'+kind+'" data-do="'+id+'"><span>'+label+'</span></button>';
const go=(id,label)=>'<button data-do="'+id+'" class="primary">'+icon('bike')+label+icon('right')+'</button>';
const titleBack=()=>tr('Title screen','回到首頁'),galleryName=()=>tr('Gallery','畫廊'),startText=()=>tr('Begin ride','開始騎行'),helpText=()=>tr('How to ride','騎行指南'),resume=()=>tr('Continue','繼續騎行');
const sound=score(),motion=matchMedia('(prefers-reduced-motion: reduce)');
let s=fresh(),chapter=0,poster=0,riding=false,engine=null,loading=false,ring=10,t=0,time=0,clock=0,toast='',until=0,start=0,posterTime=0;
let keys=new Set(),pointers=new Map(),drag=null,modal='',page=0,returnTo='';
const panel=$('panel');
const startLabel=()=>record.position>2&&record.position<total-1?resume():startText();
function intro(){
 $('intro').innerHTML='<div class="eyebrow">'+tr('Volume I','第一輯')+'<i class="rule"></i>'+tr('Claude Monet','克勞德・莫內')+'</div><h1>'+tr('Meeting<br>the <em>Works</em>','走進<br>名作之中')+'</h1><p class="tagline">'+tr('A Ride Through Light','在光影裡騎行')+'</p><div class="ctas">'+go('start',loading?tr('Preparing…','準備中⋯'):startLabel())+textBtn('help',helpText())+'</div>';
 $('intro').querySelector('button').disabled=loading;cover(poster);
}
function cover(i){
 poster=(i+5)%5;
 const a=$('art');a.style.backgroundImage='url("'+art[poster]+'")';
 a.style.backgroundPosition=poster?['','center','center 60%','center 26%','center'][poster]:'';
 $('credit').innerHTML='<span><em>'+titles()[poster]+'</em><small>'+years[poster]+'</small></span><div>'+button('previous',tr('Previous cover','上一張封面'),'left')+button('next',tr('Next cover','下一張封面'),'right')+'</div>';
 drawAir(0);
}
function controls(){
 document.documentElement.lang=record.zh?'zh-Hant':'en';
 const audio=record.muted?tr('Enable sound','開啟音效'):tr('Mute sound','靜音');
 $('toolbar').innerHTML=button('gallery',galleryName(),'album','glass',true)+button('audio',audio,record.muted?'mute':'sound')+
 '<button data-do="lang" class="round'+(riding?' optional':'')+'" aria-label="'+tr('繁體中文','English')+'">'+tr('繁','EN')+'</button>'+
 (riding?button('pause',tr('Pause','暫停'),'pause'):'');
 $('drive').innerHTML='<div class="pod">'+button('L',tr('Steer left','向左'),'left')+button('R',tr('Steer right','向右'),'right')+'</div><div class="pod">'+button('cruise',tr('Cruise','巡航'),'bike','glass',true)+button('bell',tr('Bell','響鈴'),'bell','round ring')+button('B',tr('Brake','煞車'),'stop')+button('P',tr('Pedal','踩踏'),'up')+'</div>';
 refreshCruise();if(!riding)intro();else heading();
}
function refreshCruise(){
 const b=$('drive').querySelector('[data-do=cruise]');b.classList.toggle('active',s.cruise);b.setAttribute('aria-pressed',String(s.cruise));
}
function heading(){
 $('place').textContent=numerals[chapter]+'  /  V    ·    '+places()[chapter];
 $('work').textContent=titles()[chapter];
 $('progress').children[1].classList.toggle('found',!!record.objects[chapter]);
 $('progress').children[2].classList.toggle('found',!!record.frames[chapter]);
}
function notify(v,duration=3.5){toast=v;until=t+duration}
function resetInput(){keys.clear();pointers.clear();drag=null;s.look=false;document.querySelectorAll('#drive .active:not([data-do=cruise])').forEach(b=>b.classList.remove('active'))}
function setChapter(i){
 chapter=i;record.seen[i]=1;record.position=s.d;heading();save();if(s.d>5)notify(thought()[i],5);
}
function goHome(){
 if(riding){record.position=s.d;save()}
 modal='';panel.close();resetInput();sound.hush();riding=false;time=0;
 $('ride').hidden=true;$('home').hidden=false;$('app').classList.remove('playing');controls();
}
async function load(){
 await Promise.all(images.slice(0,5).map(async (im,i)=>{
   try{await im.decode()}catch{
    await new Promise(resolve=>setTimeout(resolve,90));await im.decode()
   }
 }));
 return makeRide($('view'),images);
}
async function ride(d){
 if(loading)return;
 loading=true;modal='';panel.close();resetInput();sound.listen(record.muted);
 if(!riding)intro();
 try{
  if(!engine)engine=await load();
  s=fresh();s.d=clamp(d,0,total-1);s.cruise=true;
  riding=true;time=0;ring=3;start=t;until=0;
  $('home').hidden=true;$('app').classList.add('playing');$('ride').hidden=false;
  chapter=Math.floor(s.d/lengthOfWork);controls();setChapter(chapter);sound.bell();
  engine.draw(s,t,ring,motion.matches,.016);
  if(d<1)notify(tr('Cruise is on. Steer with ← → and drag to look around.','已開啟巡航。用 ← → 轉向，拖曳畫面環顧四周。'),6);
 }catch(err){console.error(err);riding=false;$('ride').hidden=true;$('home').hidden=false;$('app').classList.remove('playing');sound.hush();show('error')}
 finally{loading=false;if(!riding)intro()}
}
function dismiss(){
 if(modal==='finish'){goHome();return}
 if(returnTo){let prev=returnTo;returnTo='';show(prev);return}
 modal='';panel.close();time=0;if(riding)sound.listen(record.muted);
}
function show(type,i=chapter,from=''){
 modal=type;page=i;returnTo=from;resetInput();sound.hush();
 const close=button('back',tr('Close','關閉'),'close','round close');
 const language=textBtn('lang',tr('繁體中文','English'));
 const head=(top,title)=>'<div class="eyebrow">'+top+'</div><h2 id="heading">'+title+'</h2>';
 const foot=(...buttons)=>'<footer>'+buttons.join('')+'</footer>';
 const back=textBtn('back',from?from==='gallery'?galleryName():tr('Back','返回'):riding?resume():titleBack(),'primary');
 const tally=count(record.objects),golds=count(record.frames);
 let html='';
 panel.className=type;
 if(type==='error'){
   html=head('Meeting the Works',tr('The ride could not start','無法啟動遊戲'))+'<p>'+tr('The five artworks need a network connection and the ride needs WebGL. Check the connection and reload.','請檢查網路連線，並使用支援 WebGL 的瀏覽器重新載入畫作。')+'</p>'+foot(back);
 }else if(type==='help'){
   html='<img class="portrait" alt="'+tr('Monet’s self-portrait','莫內自畫像')+'" src="'+art[5]+'">'+head(tr('Claude Monet · 1840–1926','克勞德・莫內 · 1840–1926'),helpText())+
    '<p>'+tr('See through Monet’s eyes. Follow the light across five paintings, at your own pace.','透過莫內的雙眼，跟著光穿越五幅畫，享受自己的步調。')+'</p><dl>'+
    [['bike',tr('Cruise or pedal','巡航與踩踏'),tr('Cruise starts automatically. Toggle it with C or the bicycle. Hold ↑ to go faster, ↓ to brake. Use ← → to steer. Drag to look around.','出發時自動巡航，按 C 或單車圖示切換。長按 ↑ 加速，↓ 煞車。用 ← → 轉向，拖曳環顧四周。')],
     ['bell',tr('Collect five impressions','收集五個印象'),tr('Steer toward the first glowing mark in each work. When it turns ivory, ring the bell with Space or the bell button.','靠近每幅畫的第一個光點，轉向對準。光點變成象牙白時，按空白鍵或鈴鐺。')],
     ['frame',tr('Find the golden frames','尋找金框'),tr('Steer into the second mark. Brake and hold still. Release the view to let the composition settle.','對準第二個光點，煞車停住，鬆開視角，讓畫面定格。')],
     ['album',tr('Return whenever you like','隨時回來'),tr('Open the gallery to revisit any discovered work. Collect all five impressions to paint a keepsake. No time limit.','在畫廊重訪走過的作品。收齊五個印象，即可繪製紀念畫。不限時間。')]].map(([sym,a,b])=>'<dt>'+icon(sym)+a+'</dt><dd>'+b+'</dd>').join('')+'</dl>'+foot(riding?back:go('start',startLabel()),language,portable?textBtn('offline',tr('Save offline copy','儲存離線版')):'');
 }else if(type==='pause'){
   html=head(tr('Ride paused','已暫停'),titles()[chapter])+'<p>'+tr('Your discoveries are kept when you ride again.','再次出發時，已收集的印象和金框都會保留。')+'</p>'+foot(back,textBtn('help',helpText()),textBtn('gallery',galleryName()),language)+foot(textBtn('replay',tr('Retry this work','重遊本幅')),textBtn('restart',tr('Ride from the beginning','從頭騎行')),textBtn('home',titleBack()));
 }else if(type==='gallery'||type==='finish'){
   panel.className='gallery';
   const finish=type==='finish';
   html=head(tr('Claude Monet   ·   Volume I','克勞德・莫內   ·   第一輯'),finish?tr('The ride is yours to keep.','這趟旅程，留給你。'):galleryName())+
    '<p>'+count(record.seen)+tr(' of 5 works   ·   ',' / 5 幅作品　·　')+tally+tr(' impressions   ·   ',' 個印象　·　')+golds+tr(' golden frames',' 個金框')+'</p><div class="cards">'+
    titles().map((title,j)=>'<button class="'+(!record.seen[j]?'unseen':record.frames[j]?'framed':'')+'" '+(!record.seen[j]?'disabled':'')+' data-do="see'+j+'"><img alt="" src="'+art[j]+'"><small>'+numerals[j]+'　'+(record.objects[j]?icon('m'+j):'')+(record.frames[j]?icon('frame'):'')+'</small><b>'+title+'</b></button>').join('')+'</div>'+
    '<p>'+tr('Revisit a work to find anything you missed.','重遊畫作，找回錯過的細節。')+' '+(tally===5?tr('Your personal painting is ready.','你的專屬紀念畫完成了。'):tr('Find all five impressions to unlock a personal painting.','集滿五個印象，即可解鎖專屬紀念畫。'))+'</p>'+
    foot(tally===5?textBtn('gift',tr('Your painting','你的畫作'),'primary'):'',finish?textBtn('restart',tr('Ride again','再次出發'),'primary'):back,finish?textBtn('home',titleBack()):'',language);
 }else if(type==='piece'||type==='award'){
   panel.className='piece';
   html=head((type==='award'?tr('Golden frame   ·   ','獲得金框   ·   '):'Claude Monet   ·   ')+years[i],titles()[i])+
    '<img alt="'+titles()[i]+'" class="'+(record.frames[i]?'framed':'')+'" src="'+art[i]+'"><p>'+notes()[i]+'</p><div class="rewards">'+
    icon('m'+i)+names()[i]+(record.objects[i]?' ✓':' —')+'　'+icon('frame')+tr('Golden frame','金框')+(record.frames[i]?' ✓':' —')+'</div>'+
    foot(type==='award'?go('resumeRide',resume()):go('replay',tr('Ride here','重遊此地')),type==='award'?textBtn('gallery',galleryName()):back);
 }else if(type==='gift'){
   panel.className='piece';
   html=head(tr('A keepsake from your ride','旅程紀念畫'),tr('Light, remembered','記憶中的光'))+
   '<canvas width="1400" height="940" id="gift"></canvas><p>'+tr('Your route chose the colors. Five paintings share one horizon.','你走過的路，決定了畫裡的色彩。五幅畫，共用一道地平線。')+'</p>'+foot(textBtn('download',tr('Save painting','儲存畫作'),'primary'),textBtn('back',galleryName()));
 }
 panel.innerHTML=close+html;if(!panel.open)panel.showModal();
 panel.scrollTop=0;panel.querySelector('.primary,button:not(.close)')?.focus({preventScroll:true});
 if(type==='gift'){
  const sheet=$('gift'),saveButton=panel.querySelector('[data-do=download]');saveButton.disabled=true;
  Promise.all(images.slice(0,5).map(im=>im.decode())).then(()=>{
    if(sheet!==$('gift'))return;
    paintGift(sheet);saveButton.disabled=false
  }).catch(()=>{saveButton.textContent=tr('Reopen after the paintings load','待畫作載入後請重開')});
 }
}
panel.addEventListener('cancel',e=>{e.preventDefault();dismiss()});