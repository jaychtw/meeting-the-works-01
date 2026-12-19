// At the end of the path the world stays in view. The last bell works with
// the keyboard, touch and hands-free cruise, regardless of discoveries.
function stones(){
 return record.objects.reduce((mask,yes,i)=>mask|(yes?1<<i:0),0);
}
function clearArrival(){
 $('ending').hidden=true;
 $('ending').innerHTML='';
 $('app').classList.remove('arrived','signed');
 $('view').removeAttribute('aria-label');
}
function endingText(focus=false){
 if(!s.arrived)return;
 const out=$('ending');
 out.hidden=false;
 const wait=tr('Ring the bell','按下車鈴');
 const label=tr('Claude Monet','克勞德・莫內');
 const line=tr('You’ve been riding through your own paintings.','原來，你一路騎過的風景，全都出自自己的畫筆。');
 $('view').setAttribute('aria-label',s.revealed?
   tr('Monet’s self-portrait appears above your handlebars in the mirror.','鏡中的單車把手上方，映出了莫內的自畫像。'):
   tr('An oval mirror at the end of a bridge reflects your bicycle and the lily pond.','木橋盡頭的橢圓鏡映著單車與睡蓮池。'));
 if(s.signed){
   out.innerHTML='<div class="signature"><div class="eyebrow">'+icon('mark')+tr('The rider','鏡中人')+'</div>'+
    '<h2>'+label+'</h2><p>'+line+'</p><div class="ending-actions">'+
    button('finish',tr('Open gallery','進入畫廊'),'album','primary',true)+textBtn('restart',tr('Ride again','再騎一次'))+
    '</div></div>';
 }else if(s.chime<0){
   out.innerHTML='<div class="last-bell">'+button('bell',wait,'bell','primary',true)+'</div>';
 }else out.innerHTML='';
 if(focus)out.querySelector('button')?.focus({preventScroll:true});
}
function arrive(){
 resetInput();
 s.arrived=true;s.waited=0;s.chime=-1;
 until=0;ring=4;
 $('app').classList.add('arrived');
 $('tip').textContent='';
 $('target').hidden=true;
 $('progress').firstElementChild.style.width='100%';
 // A reload before the reveal returns to the bridge.
 record.position=total-18;
 save();endingText(true);
}
function lastBell(){
 if(s.chime>=0||!s.arrived)return;
 s.chime=0;ring=0;
 sound.bell();
 sound.coda();
 endingText();
}
function advanceArrival(dt){
 if(!s.arrived)arrive();
 if(s.chime<0){
   s.waited+=dt;
   if(s.waited>=7.5)lastBell();
   return;
 }
 s.chime+=dt;
 if(!s.revealed&&s.chime>=(motion.matches?0:.64)){
   s.revealed=true;
   record.complete=true;record.position=total;
   save();endingText();
 }
 if(!s.signed&&s.chime>=(motion.matches ? .65 : 2.35)){
   s.signed=true;
   $('app').classList.add('signed');endingText(true);
 }
}
function resumePoint(){
 if(record.position>=total&&record.complete)return 0;
 return clamp(record.position,0,total-1);
}
function checkpoint(){
 record.position=s.arrived&&!s.revealed?total-18:s.d;
 save();
}
