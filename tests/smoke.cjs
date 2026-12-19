const fs=require('node:fs');
const read=path=>fs.readFileSync(path,'utf8');
const THREE=require('../vendor/three.min.js');
const src=name=>read('src/'+name+'.js');
const base=['route','paint','harbour','mirror','land','ride'].map(src).join('\n');
const binary=name=>Uint8Array.from(fs.readFileSync('model/'+name+'.bin')).buffer;
const bikeBytes=binary('roadster'),fleetBytes=binary('fleet'),mirrorBytes=binary('mirror');
const profile=`
let passes=0,meshes=0,frames=0,artView;
THREE.WebGLRenderer=class{
 setSize(w,h){if(!w||!h)throw Error('Missing viewport')}
 setRenderTarget(){} clear(){} clearDepth(){}
 render(scene,camera){
    passes++;scene.updateMatrixWorld();camera.updateMatrixWorld();
    scene.traverseVisible(o=>{
     if(!o.isMesh)return;
     if(o.material.uniforms?.artView)artView=o.material.uniforms.artView.value;
     if(!o.geometry.attributes.position.count||o.matrixWorld.elements.some(e=>!Number.isFinite(e)))throw Error('Invalid mesh');
     meshes++;
    });
 }
}
`;
const geometry=`let innerWidth=1280,innerHeight=720,devicePixelRatio=1;
const ride=makeRide(null,[{},{},{},{},{},{}],bikeBytes,fleetBytes,mirrorBytes),state=fresh();
for (const [w,h] of [[1280,720],[390,844],[844,390]]){
 innerWidth=w;innerHeight=h;
 for(const d of [0,18,99,210,351,380,480,760,785,898,1100,1280,1499,1530,1740,1899,1900]){
   state.d=d;ride.draw(state,d,1.5,false,.016);
   const uv=ride.position(-2,1,state.d+15);if(uv.some(x=>!Number.isFinite(x)))throw Error('Projection');
   frames++;
 }
}
for(const d of [870,1250]){
 for(const turn of [-1,1]){
   Object.assign(state,{d,x:3.38*turn,turn,pan:0,pitch:0});
   ride.draw(state,d,1.5,false,.016);
   if(!artView||artView.lengthSq()>1e-12)throw Error('Steering shifted the horizon');
   state.pan=turn*.3;state.pitch=.06;
   ride.draw(state,d,1.5,false,.016);
   if(!(artView.x*turn>0&&artView.y>0))throw Error('Drag look did not move the view');
 }
}
let triangles=0;const bike=roadster(bikeBytes);
const stand=glassStand(mirrorBytes,bike,new THREE.MeshBasicMaterial());
const roles=new Set(stand.geometry.attributes.breeze.array);
if(stand.position.z!==-(total+glassDistance)||!roles.has(-50)||!roles.has(-51))throw Error('Glass and gilt frame');
for(let i=0;i<5;i++)if(!roles.has(-55-i))throw Error('Missing enamel setting');
if(!stand.children[0].geometry.attributes.position.count)throw Error('Missing virtual roadster');
for(let mesh of [stand,stand.children[0]]){
 const n=mesh.geometry.attributes.position.count;
 if(!mesh.geometry.index.array.every(index=>index<n))throw Error('Mirror index out of bounds');
}
bike.traverse(obj=>{if(obj.isMesh)triangles+=obj.geometry.index.count/3});
return {frames,passes,meshes,triangles};`;
console.log(new Function('THREE','bikeBytes','fleetBytes','mirrorBytes',base+'\n'+profile+geometry)(THREE,bikeBytes,fleetBytes,mirrorBytes));
const mocks=`const noop=()=>{}, calls={}, makeCtx=()=>new Proxy({createRadialGradient:()=>({addColorStop:noop}),getImageData:()=>({data:new Uint8ClampedArray(420*320*4)})},{get:(t,k)=>t[k]||noop});
const node=()=>({hidden:false,open:false,style:{},dataset:{},children:[{}, {classList:{toggle:noop}}, {classList:{toggle:noop}}],textContent:'',firstElementChild:{style:{}},classList:{add:noop,remove:noop,toggle:noop},setAttribute:noop,removeAttribute:noop,focus:noop,querySelector:()=>node(),addEventListener:noop,close(){this.open=false},showModal(){this.open=true},getContext:makeCtx});
const nodes={},document={documentElement:node(),getElementById:k=>nodes[k]||(nodes[k]=node()),createElement:node,addEventListener:noop,querySelectorAll:()=>[]},innerWidth=1280,innerHeight=800;
const window={addEventListener:(k,fn)=>calls[k]=fn},matchMedia=()=>({matches:false}),requestAnimationFrame=noop,localStorage={getItem:()=>null,setItem:noop};
class Image{async decode(){}}

window.bundled=bundle;
const devicePixelRatio=1;
`;
const controls=`async function play(){
 const expect=(ok,k)=>{if(!ok)throw Error(k)};
 const keysim=(key,down)=>calls[down?'keydown':'keyup']({code:key,target:{closest:()=>null},preventDefault:noop});
 act('lang');expect(record.zh,'switch');
 act('help');expect(panel.innerHTML.includes('巡航')&&!panel.innerHTML.includes('<img'),'help hides portrait');dismiss();
 await ride(0);expect(riding,'start');act('pause');expect(modal==='pause','pause');dismiss();
 for(let i=0;i<5;i++){
   s.d=i*lengthOfWork+110;s.x=findTarget(s,record).x;
   loop(20+i*8000);
   if(i===2||i===3)expect(parseFloat($('target').style.top)>innerHeight*.65,'mark below painting');
   keysim('Space',true);expect(record.objects[i],'bell '+i);
   s.d=i*lengthOfWork+258;s.x=findTarget(s,record).x;keysim('ArrowDown',true);
   for(let j=0;j<100;++j)loop(i*8000+60+20*j);
   expect(record.frames[i]&&modal==='award','frame '+i);keysim('ArrowDown',false);act('resumeRide');
 }
 s.d=total;loop(48000);
 expect(s.arrived&&!modal&&!s.revealed&&s.settings===31,'arrive with five illuminated stones');
 expect(!s.v&&!s.turn&&!s.cruise&&record.position<total,'at rest');
 act('pause');loop(60000);expect(s.waited<.1,'pause at mirror');dismiss();
 keysim('Space',true);expect(s.chime===0,'last bell');
 for(let i=0;i<35;i++)loop(61000+i*20);
 expect(s.revealed&&!s.signed&&record.complete,'portrait appears before caption');
 for(let i=0;i<90;i++)loop(61800+i*20);
 expect(s.signed&&$('ending').innerHTML.includes('克勞德'),'rider');
 act('gallery');expect(modal==='finish'&&panel.innerHTML.includes('1886'),'gallery credits');
 dismiss();expect(s.signed&&!modal,'back to mirror');
 act('finish');
 act('gift');expect(panel.innerHTML.includes('專屬')||panel.innerHTML.includes('記憶中的光'),'gift');
 dismiss();act('lang');expect(!record.zh,'switch back');act('home');
 act('gallery');act('see3');expect(modal==='piece','view');
 await ride(page*lengthOfWork);expect(chapter===3&&count(record.frames)===5,'return');
 expect(!s.arrived&&$('ending').hidden,'leave mirror');
 const collections=[...record.objects];
 record.objects=empty();record.frames=empty();record.seen=empty();record.complete=false;
 act('home');act('gallery');expect(panel.innerHTML.includes('Ride the last stretch'),'bridge shortcut');
 act('bridge');expect(chapter===4&&s.d===total-34&&count(record.seen)===1,'visit only the bridge');
 for(let j=0;j<525;j++)loop(68000+j*50);
 expect(s.arrived&&s.signed&&s.revealed&&record.complete&&!s.settings,'automatic reveal with zero impressions');
 expect($('ending').innerHTML.includes('Claude Monet'),'English signature');
 act('restart');expect(s.d===0&&s.cruise&&!s.arrived&&!s.revealed&&!s.signed&&$('ending').hidden,'new ride');
 motion.matches=true;
 s.d=total;loop(102000);act('bell');loop(102050);
 expect(s.revealed&&!s.signed,'reduced motion reveal');
 for(let j=0;j<15;j++)loop(102100+j*50);
 expect(s.signed,'reduced motion caption');
 return ['bilingual',collections,'manual bell, automatic ending, gallery and replay passed'];
}
return play();`;
const bundle={mirror:Buffer.from(mirrorBytes).toString('base64'),roadster:Buffer.from(bikeBytes).toString('base64'),fleet:Buffer.from(fleetBytes).toString('base64')};
const smoke=new Function('THREE','bundle',[mocks,profile,base,src('music'),src('game'),src('arrival'),src('input'),controls].join('\n'));
smoke(THREE,bundle).then(console.log).catch(e=>{console.error(e);process.exitCode=1});
