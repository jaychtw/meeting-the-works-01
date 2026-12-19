const fs=require('node:fs');
const read=path=>fs.readFileSync(path,'utf8');
const THREE=require('../vendor/three.min.js');
const src=name=>read('src/'+name+'.js');
const base=['route','paint','harbour','land','ride'].map(src).join('\n');
const binary=name=>Uint8Array.from(fs.readFileSync('model/'+name+'.bin')).buffer;
const bikeBytes=binary('roadster'),fleetBytes=binary('fleet');
const profile=`
let passes=0,meshes=0,frames=0;
THREE.WebGLRenderer=class{
 setSize(w,h){if(!w||!h)throw Error('Missing viewport')}
 setRenderTarget(){} clear(){} clearDepth(){}
 render(scene,camera){
    passes++;scene.updateMatrixWorld();camera.updateMatrixWorld();
    scene.traverseVisible(o=>{
     if(!o.isMesh)return;
     if(!o.geometry.attributes.position.count||o.matrixWorld.elements.some(e=>!Number.isFinite(e)))throw Error('Invalid mesh');
     meshes++;
    });
 }
}
`;
const geometry=`let innerWidth=1280,innerHeight=720,devicePixelRatio=1;
const ride=makeRide(null,[{},{},{},{},{}],bikeBytes,fleetBytes),state=fresh();
for (const [w,h] of [[1280,720],[390,844],[844,390]]){
 innerWidth=w;innerHeight=h;
 for(const d of [0,18,99,210,351,380,480,760,785,898,1100,1280,1499,1530,1740,1899,1900]){
   state.d=d;ride.draw(state,d,1.5,false,.016);
   const uv=ride.position(-2,1,state.d+15);if(uv.some(x=>!Number.isFinite(x)))throw Error('Projection');
   frames++;
 }
}
let triangles=0;const bike=roadster(bikeBytes);
bike.traverse(obj=>{if(obj.isMesh)triangles+=obj.geometry.index.count/3});
return {frames,passes,meshes,triangles};`;
console.log(new Function('THREE','bikeBytes','fleetBytes',base+'\n'+profile+geometry)(THREE,bikeBytes,fleetBytes));
const mocks=`const noop=()=>{}, calls={}, makeCtx=()=>new Proxy({createRadialGradient:()=>({addColorStop:noop}),getImageData:()=>({data:new Uint8ClampedArray(420*320*4)})},{get:(t,k)=>t[k]||noop});
const node=()=>({hidden:false,open:false,style:{},dataset:{},children:[{}, {classList:{toggle:noop}}, {classList:{toggle:noop}}],textContent:'',firstElementChild:{style:{}},classList:{add:noop,remove:noop,toggle:noop},setAttribute:noop,focus:noop,querySelector:()=>node(),addEventListener:noop,close(){this.open=false},showModal(){this.open=true},getContext:makeCtx});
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
 act('help');expect(panel.innerHTML.includes('巡航'),'help');dismiss();
 await ride(0);expect(riding,'start');act('pause');expect(modal==='pause','pause');dismiss();
 for(let i=0;i<5;i++){
   s.d=i*lengthOfWork+110;s.x=findTarget(s,record).x;
   loop(20+i*8000);keysim('Space',true);expect(record.objects[i],'bell '+i);
   s.d=i*lengthOfWork+258;s.x=findTarget(s,record).x;keysim('ArrowDown',true);
   for(let j=0;j<100;++j)loop(i*8000+60+20*j);
   expect(record.frames[i]&&modal==='award','frame '+i);keysim('ArrowDown',false);act('resumeRide');
 }
 s.d=total;loop(48000);expect(modal==='finish','finish');
 act('gift');expect(panel.innerHTML.includes('專屬')||panel.innerHTML.includes('記憶中的光'),'gift');
 dismiss();act('lang');expect(!record.zh,'switch back');act('home');
 act('gallery');act('see3');expect(modal==='piece','view');
 await ride(page*lengthOfWork);expect(chapter===3&&count(record.frames)===5,'return');
 return ['bilingual',record.objects,record.frames,chapter];
}
return play();`;
const bundle={roadster:Buffer.from(bikeBytes).toString('base64'),fleet:Buffer.from(fleetBytes).toString('base64')};
const smoke=new Function('THREE','bundle',[mocks,profile,base,src('music'),src('game'),src('input'),controls].join('\n'));
smoke(THREE,bundle).then(console.log).catch(e=>{console.error(e);process.exitCode=1});
