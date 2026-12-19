// A five-part score with procedurally synthesized effects
function score(){
 let ctx,out,noise,wind,quiet=false,timer=0,k=0,tick=0;
 function tone(f,d,a,dt=0,end=f){
   if(!ctx||quiet)return;
   let osc=ctx.createOscillator(),env=ctx.createGain(),t=ctx.currentTime+dt;
   osc.frequency.value=f;osc.frequency.linearRampToValueAtTime(end,t+d);
   env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(a,t+.016);env.gain.exponentialRampToValueAtTime(.00003,t+d);
   osc.connect(env).connect(out);osc.start(t);osc.stop(t+d+.025)
 }
 function listen(muted){
   quiet=muted;
   try{
    if(!ctx&&!quiet){
      ctx=new AudioContext();out=ctx.createGain();out.gain.value=.46;out.connect(ctx.destination);
      const buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),x=buf.getChannelData(0);
      for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;
      const hiss=ctx.createBufferSource();hiss.buffer=buf;hiss.loop=true;
      noise=ctx.createBiquadFilter();noise.type='lowpass';noise.frequency.value=400;
      wind=ctx.createGain();wind.gain.value=.03;hiss.connect(noise).connect(wind).connect(out);hiss.start();
    }
    if(ctx){ctx.resume().catch(()=>{});out.gain.setTargetAtTime(muted?0:.46,ctx.currentTime,.03)}
   }catch{ctx=null}
 }
 const keys=[[0,7,14,16,19,14,12,9],[0,7,10,14,17,19,17,14],[0,4,9,12,16,14,12,7],[0,7,11,14,19,23,21,14],[0,7,14,21,24,19,16,14]];
 function update(dt,i,s){
   if(!ctx||quiet)return;
   timer-=dt;
   wind.gain.setTargetAtTime((.043+.011*s.v)*(i===1?1.65:.85),ctx.currentTime,.18);
   noise.frequency.setTargetAtTime([390,870,580,740,470][i]+s.v*45,ctx.currentTime,.11);
   if(timer<=0){
     const base=[146.83,110,130.813,146.83,98][i],step=k%8,f=base*2**(keys[i][step]/12);
     if(step===0){tone(base*.5,5,.22);tone(base*1.5,3,.051)}
     if(k%16!==13){tone(f,3.3,.135);tone(f*2.003,1.3,.038);tone(f,2,.033,.35)}
     if(i===1&&k%16===5){tone(330,2,.08,0,307);tone(486,1.7,.046,.08,466)}
     if((i===2||i===3)&&k%12===3)for(let j=0;j<3;j++)tone(1620+j*94,.155,.038,j*.18,2010+j*94);
     k++;timer=[.76,.55,.69,.64,.93][i]*(step===7?2.42:1);
   }
   if(s.d>tick+.6){tick=s.d;tone(378,.056,.011,0,230)}else if(s.d<tick)tick=s.d;
 }
 function bell(win=false){
  for(let t of [0,.109])for(let [q,v] of [[1,.27],[2.49,.085],[3.64,.033]])tone(1060*q,1.65,v,t);
  if(win)[523.25,659.25,783.99,1174.66].forEach((f,j)=>tone(f,2.5,.14,.24+j*.14));
 }
 // A low C resolves the fifth chapter's open G as the glass clears.
 function coda(){
   [130.813,195.998,293.66,329.63,523.25].forEach((f,i)=>{
     tone(f,5.6-i*.31,.13,.58+i*.16);
     tone(f*2.004,3.1,.027,.65+i*.16);
   });
   if(ctx&&wind)wind.gain.setTargetAtTime(.013,ctx.currentTime,.7);
 }
 return {listen,update,bell,coda,hush(){if(ctx)out.gain.setTargetAtTime(0,ctx.currentTime,.06)}};
}
