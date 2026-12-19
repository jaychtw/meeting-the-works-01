function ringBell(){
 if(!riding||modal||ring<.34)return;
 if(s.arrived){lastBell();return}
 const goal=findTarget(s,record);ring=0;
 const found=goal&&!goal.k&&goal.near&&goal.aligned;
 sound.bell(found);
 $('wave').classList.remove('sing');void $('wave').offsetWidth;$('wave').classList.add('sing');
 if(found){
   record.objects[goal.i]=1;s.settings=stones();record.tones[goal.i]=Math.round(17*s.d+42*s.x+16*t);
   save();heading();notify(tr('Collected   ·   ','已收集   ·   ')+names()[chapter]+'    '+count(record.objects)+' / 5',4);
 }else if(!goal)notify(notes()[chapter],4);
 else until=0;
}
function aim(g){
 const target=$('target');target.hidden=!g;
 $('progress').firstElementChild.style.width=((s.d%lengthOfWork)/lengthOfWork*100)+'%';
 let msg=t<until?toast:'';
 if(s.d<4&&t-start<1.8&&s.cruise&&ring>2)msg='';
 if(g){
   const tag=g.k?'frame':'m'+g.i;
   if(target.dataset.name!==tag){target.innerHTML=icon(tag);target.dataset.name=tag}
   const coords=engine.position(g.x,1.04,s.d+Math.max(6,g.dz));
   let x=clamp(coords[0],43,innerWidth-43),y=clamp(coords[1],innerHeight*.35,innerHeight*.61);
   if(g.dz<46){const f=ramp(46,16,g.dz);x=lerp(x,innerWidth*.5+g.dx*innerWidth*.056,f);y=lerp(y,innerHeight*.47,f)}
   // Place discoveries in the moving foreground, clear of the figures.
   if(g.i===2||g.i===3)y=innerHeight*.64+Math.min(40,innerHeight*.076);
   target.style.left=x+'px';target.style.top=y+'px';
   target.style.width=target.style.height=lerp(27,66,ramp(88,8,g.dz))+'px';
   target.style.opacity=ramp(88,70,g.dz);
   target.classList.toggle('good',g.aligned&&g.near);
   const label=g.k?tr('Golden frame','金框'):names()[g.i];
   if(g.dz<63){
     if(!g.aligned)msg=label+'   ·   '+(g.dx<0?tr('Steer left  ←','向左轉  ←'):tr('Steer right  →','向右轉  →'));
     else if(!g.near)msg=label+'   ·   '+tr('Ride closer','再靠近一點');
     else if(!g.k)msg=tr('Ring the bell to collect','響鈴收集印象');
     else if(s.v>.55)msg=tr('Hold the brake   ↓   to frame this moment','長按煞車   ↓   讓這一刻定格');
     else msg=s.look?tr('Release the view','鬆開視角'):tr('Hold still…','靜待片刻⋯');
   }
 }else if(!msg&&s.v<.2&&!s.cruise)msg=tr('Pedal ↑ or tap the bicycle to cruise','踩踏 ↑ 或按單車圖示巡航');
 if(!msg&&s.d<30&&t-start>6)msg=tr('Ring the bell to notice a detail.','按鈴，留意畫中的細節。');
 if($('tip').textContent!==msg)$('tip').textContent=msg;
}
function act(name){
 if(loading)return;
 const prev=modal;
 switch(name){
   case 'lang':record.zh=!record.zh;save();until=0;controls();if(modal)show(modal,page,returnTo);break;
   case 'audio':record.muted=!record.muted;sound.listen(record.muted);if(!record.muted)sound.bell();save();controls();break;
   case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});break;
   case 'finish':show('finish');break;
   case 'help':case 'gallery':case 'gift':{
    const type=name==='gallery'&&riding&&s.revealed?'finish':name;
    show(type,chapter,prev==='pause'||prev==='award'||name==='gift'?prev:'');break;
   }
   case 'previous':case 'next':cover(poster+(name==='previous'?-1:1));break;
   case 'start':ride(resumePoint());break;
   case 'bridge':ride(total-34);break;
   case 'replay':ride(page*lengthOfWork);break;
   case 'restart':ride(0);break;
   case 'home':goHome();break;
   case 'pause':show('pause');break;
   case 'resumeRide':s.cruise=true;refreshCruise();dismiss();break;
   case 'back':dismiss();break;
   case 'cruise':if(s.arrived)break;s.cruise=!s.cruise;refreshCruise();until=0;break;
   case 'bell':ringBell();break;
   case 'download':{const a=document.createElement('a');a.href=$('gift').toDataURL();a.download='Light-Remembered.png';a.click();break}
   default:if(name.startsWith('see'))show('piece',Number(name.slice(3)),prev);
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
 const cmd=b.dataset.do;
 if(cmd.length===1){
   if(!e.detail){if(cmd==='B'){s.v=0;s.cruise=false;refreshCruise()}else if(cmd==='P')s.v=6;else s.x=clamp(s.x+(cmd==='L'?-.53:.53),-3.38,3.38)}
   return;
 }
 act(cmd);
});
const inputButtons=['L','R','P','B'];
$('drive').addEventListener('pointerdown',e=>{
 const b=e.target.closest('button'),cmd=b?.dataset.do;
 if(!inputButtons.includes(cmd))return;
 b.setPointerCapture(e.pointerId);b.classList.add('active');pointers.set(e.pointerId,cmd);until=0;
});
$('view').addEventListener('pointerdown',e=>{
 if(modal)return;
 if(s.arrived){if(!s.revealed)lastBell();return}
 drag={x:e.clientX,y:e.clientY,start:s.pan,pitch:s.pitch,id:e.pointerId};s.look=true;$('view').setPointerCapture(e.pointerId);
});
function lift(e){
 if(pointers.has(e.pointerId)){
   const cmd=pointers.get(e.pointerId);pointers.delete(e.pointerId);
   $('drive').querySelector('[data-do="'+cmd+'"]')?.classList.remove('active');
 }
 if(drag?.id===e.pointerId){s.look=false;drag=null}
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,lift);
document.addEventListener('pointermove',e=>{
 if(drag?.id===e.pointerId){
  s.pan=clamp(drag.start+(drag.x-e.clientX)/innerWidth*1.59,-.69,.69);
  s.pitch=clamp(drag.pitch+(drag.y-e.clientY)/innerHeight*.91,-.38,.42);
 }
});
const keymap={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'P',KeyW:'P',ArrowDown:'B',KeyS:'B'};
window.addEventListener('keydown',e=>{
 if(modal||e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.code;
 if(!riding){
   if(k==='ArrowLeft'||k==='ArrowRight')cover(poster+(k==='ArrowLeft'?-1:1));
   if(k==='Enter'&&!e.target.closest('button'))act('start');
   return;
 }
 if(s.arrived){
   if(k==='Space'||k==='Enter'){
     if(e.target.closest('button'))return;
     e.preventDefault();
     if(!e.repeat){if(s.signed)act('finish');else lastBell()}
     return;
   }
   if(keymap[k]||k==='KeyC')return;
 }
 if(keymap[k]){e.preventDefault();keys.add(keymap[k]);if(!e.repeat)until=0;return}
 if(k==='Space'&&e.target.closest('button:focus-visible')&&e.target.matches('[data-do=bell]'))return;
 const cmd=({Space:'bell',KeyC:'cruise',KeyG:'gallery',KeyM:'audio',Escape:'pause',KeyP:'pause',KeyH:'help'})[k];
 if(cmd){e.preventDefault();if(!e.repeat)act(cmd)}
});
window.addEventListener('keyup',e=>keys.delete(keymap[e.code]));
function held(k){return keys.has(k)||[...pointers.values()].includes(k)}
function pause(){resetInput();if(riding&&!modal){checkpoint();show('pause')}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',pause);
window.addEventListener('pagehide',()=>{if(riding)checkpoint()});
$('view').addEventListener('webglcontextlost',e=>{e.preventDefault();pause()});
$('view').addEventListener('webglcontextrestored',()=>{engine=null;goHome()});
function loop(ms){
 requestAnimationFrame(loop);
 if(modal||loading)return;
 const dt=time?clamp((ms-time)/1000,0,.087):.016;time=ms;
 if(!riding){
  if(ms-posterTime>=43){drawAir(ms/1000);posterTime=ms}
  return;
 }
 t+=dt;clock+=dt;ring+=dt;
 if(s.arrived){
   advanceArrival(dt);
   // Once the rider is identified, the water needs only a quiet refresh.
   if(!s.signed||ms-(s.lastDraw||0)>=50){
     engine.draw(s,t,ring,motion.matches,dt);
     s.lastDraw=ms;
   }
   return;
 }
 const input={turn:Number(held('R'))-Number(held('L')),pedal:held('P'),brake:held('B')};
 const hit=move(s,input,record,dt);
 if(input.brake)refreshCruise();
 const current=Math.min(4,Math.floor(s.d/lengthOfWork));
 if(chapter!==current)setChapter(current);
 if(s.d>=total){
   advanceArrival(dt);engine.draw(s,t,ring,motion.matches,dt);
   return;
 }
 if(clock>1.8){checkpoint();clock=0}
 engine.draw(s,t,ring,motion.matches,dt);
 sound.update(dt,chapter,s);aim(findTarget(s,record));
 if(hit){
    s.held=0;record.frames[hit.i]=1;save();heading();s.v=0;
    show('award',hit.i);
 }

}
function drawAir(sec){
 const canvas=$('air'),c=canvas.getContext('2d'),w=innerWidth,h=innerHeight;
 if(motion.matches&&sec&&canvas.width===w&&canvas.height===h)return;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 c.clearRect(0,0,w,h);
 if(poster!==0)return;
 const scale=Math.max(w/1600,h/1245),small=w<=640;
 const x=((1600*scale*.61+(w-1600*scale)*(small?.6:.32))-.16*w)*(small?1.06:1.13)+.16*w;
 const y=((1245*scale*.308+(h-1245*scale)*(small?.52:.45))-.34*h)*(small?1.06:1.13)+.34*h;
 const r=scale*27.5;
 const glow=c.createRadialGradient(x,y,0,x,y,r*8);glow.addColorStop(0,'#ff7e3380');glow.addColorStop(.32,'#ff7b362d');glow.addColorStop(1,'#ff641200');
 c.fillStyle=glow;c.fillRect(0,0,w,h);
 c.strokeStyle='#ffd48f88';c.lineWidth=.88;
 for(let i of [1.42,1.78]){
  c.beginPath();c.arc(x,y,r*i,-2.47+.134*i,3.14*(i===1.42?.74:.85));c.stroke();
 }
 const rnd=seeded(68);
 for(let i=0;i<63;i++){
  let q=rnd(),x1=x+(rnd()-.5)*r*(2.2+q*4)+Math.sin(sec*.85+i)*5,y1=y+h*.238+q*h*.39;
  c.fillStyle='rgba(255,203,129,'+(.18+.14*Math.sin(sec*1.2+i*8))+')';
  c.fillRect(x1,y1,rnd()*r*1.14,1+rnd()*1.5);
 }
 for(let i=0;i<5;i++){
   let px=((.72*w+sec*8+i*32)%(1.2*w))-.025*w,py=h*.134+22*Math.sin(i*.84+1.8)+5*Math.cos(i+sec*.51),length=i%3*3+6;
   let wing=Math.sin(sec*2.4+i)*4-2;
   c.beginPath();c.moveTo(px-length,py+wing);c.quadraticCurveTo(px-4,py-5,px,py);c.quadraticCurveTo(px+4,py-6,px+length,py+wing);
   c.strokeStyle='#152f3b9e';c.lineWidth=1.45;c.stroke();
 }
}
function paintGift(canvas){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d');
 const random=seeded(record.tones.reduce((a,v)=>Math.imul(a+v,31),59));
 ctx.fillStyle='#ede1c1';ctx.fillRect(0,0,w,h);
 ctx.save();ctx.beginPath();ctx.rect(43,43,w-86,h-154);ctx.clip();
 ctx.drawImage(images[0],43,43,w-86,h-154);
 // Build a landscape from each work's pigments, with a route-specific composition.
 const samples=images.slice(0,5).map(img=>{
   const c=document.createElement('canvas');c.width=420;c.height=320;const g=c.getContext('2d');g.drawImage(img,0,0,420,320);return g.getImageData(0,0,420,320).data
 });
 const sunX=710+random()*360;
 for(let layer=0;layer<3;layer++)for(let j=0;j<19000;j++){
   let u=random(),v=random(),x=43+u*(w-86),y=43+v*(h-154);
   let index=v>.59?4:v>.37&&u<.42?1:v>.47?0:v<.25?3:0;
   if(u<.145+Math.cos(9*v)*.045||u>.92+Math.sin(6*v)*.05)index=2;
   const data=samples[index],sx=clamp(u+random()*.044,0,.99),sy=index===3?.28+v*.43:index===4?(v-.58)*2.1:v;
   const pos=4*(Math.floor(sy*319)*420+Math.floor(sx*419)),f=1.13+random()*.09;
   const glow=(Math.hypot(x-sunX,y-279)<38&&v<.49)||(v>.5&&Math.abs(x-sunX)<random()*86&&random()<.19);
   ctx.fillStyle=glow?(random()<.52?'#ff8040':'#ffb05a'):'rgba('+Math.round(data[pos]*f)+','+Math.round(data[pos+1]*f)+','+Math.round(data[pos+2]*f)+',.82)';
   const size=[24,11,4][layer]*(.43+random());
   ctx.beginPath();ctx.ellipse(x,y,size,size*(random()*.26+.13),index===2?-1.24+random()*.9:(random()-.6)*.32,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();ctx.fillStyle='#1b3840';ctx.font='italic 35px Baskerville, Georgia, serif';ctx.fillText(tr('Light, remembered','記憶中的光'),46,h-44);
 ctx.textAlign='right';ctx.font='20px Georgia, serif';ctx.fillText('MEETING THE WORKS     /     I      ·      CLAUDE MONET',w-52,h-46);
}
controls();requestAnimationFrame(loop);
