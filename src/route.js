/* Coordinates in metres. Movement and optional encounters are independent of the renderer. */
const lengthOfWork=380, total=5*lengthOfWork, motifAt=120, frameAt=264;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b)), lerp=(a,b,t)=>a+(b-a)*t;
function ramp(a,b,x){let f=clamp((x-a)/(b-a));return f*f*(3-2*f)}
const signs=[-1,1,-1,1,-1], viewSigns=[1,-1,1,-1,1];
function lane(d){
 return .39+.61*ramp(380,408,d)-.72*ramp(1470,1520,d);
}
function path(d){
 if(d<=380)return (Math.sin(.033*d)*2.35+.72*Math.sin(.049*d))*Math.sin(Math.PI*d/380)**2;
  const p=clamp(d/lengthOfWork,0,4.999),i=Math.floor(p);
  return (i===1?0:1)*Math.sin(Math.PI*(p-i))**2*(5*Math.sin(.044*d)+2*Math.cos(.062*d));
}
function fresh(){return {d:0,x:0,v:0,turn:0,arrived:false,chime:-1,waited:0,revealed:false,signed:false,settings:0,pan:0,pitch:0,cruise:false,held:0,look:false}}
function findTarget(s,record){
  const i=Math.min(4,Math.floor(s.d/lengthOfWork)),u=s.d-i*lengthOfWork;
  for(let k=0;k<2;k++){
    const flag=k?'frames':'objects',dz=(k?frameAt:motifAt)-u,x=k?viewSigns[i]*1.67:signs[i]*2.15;
    if(!record[flag][i]&&dz>=-14&&dz<88)
      return {i,k,flag,dz,x,dx:x-s.x,near:dz<=16,aligned:Math.abs(x-s.x)<(k?.66:1.17)};
  }
  return null;
}
function move(s,input,record,dt){
  const target=findTarget(s,record);
  let speed=input.brake?0:input.pedal?8.3:s.cruise?lerp(1.35,4.35,ramp(0,13,s.d)):0;
  // The final metres coast to a stop, even if the rider keeps pedalling.
  speed=Math.min(speed,.26+.53*(total-s.d));
  if(input.brake)s.cruise=false;
  if(target&&target.dz<29&&target.dz>-5&&!input.pedal)speed=Math.min(speed,1.22+Math.max(target.dz-10,0)*.17);
  s.v=lerp(s.v,speed,1-Math.exp(-dt*(input.brake?5.9:speed?1.3:.68)));
  if(!speed&&s.v<.025)s.v=0;
  s.turn=lerp(s.turn,input.turn,1-Math.exp(-7.5*dt));
  s.x=clamp(s.x+s.turn*dt*(2.35+.33*s.v),-3.38,3.38);
  if(!input.turn&&!target)s.x*=Math.exp(-dt*.3);
  if(!s.look){
    s.pan*=Math.exp(-dt*1.9);s.pitch*=Math.exp(-dt*1.9);
  }
  s.d=clamp(s.d+dt*s.v,0,total);
  if(s.d===total){
    s.v=s.x=s.turn=s.pan=s.pitch=0;
    s.cruise=s.look=false;
    return null;
  }
  const success=target?.k&&target.near&&target.aligned&&s.v<.56&&Math.abs(s.pan)<.13&&Math.abs(s.pitch)<.1&&!s.look;
  s.held=success?s.held+dt:0;
  return s.held>.85?target:null;
}
if(typeof module!=='undefined')module.exports={lengthOfWork,findTarget,fresh,move,total,lane,path};
