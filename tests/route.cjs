const {fresh,move,findTarget,lengthOfWork,total}=require('../src/route.js');
const assert=require('node:assert/strict');
const blank=()=>({objects:Array(5).fill(0),frames:Array(5).fill(0)});
for(const hz of [15,30,60,120]){
 let record=blank(),s=fresh(),frames=0;
 s.cruise=true;
 for(;s.d<total&&frames<hz*950;frames++){
   const g=findTarget(s,record);
   const turn=g&&Math.abs(g.dx)>.31?Math.sign(g.dx):0;
   const brake=!!(g?.k&&g.near);
   if(g?.near&&g.aligned&&!g.k)record.objects[g.i]=1;
   const hit=move(s,{turn,brake},record,1/hz);
   if(hit){
     assert.ok(hit.k&&hit.near&&hit.aligned);
     record.frames[hit.i]=1;s.cruise=true;
   }
   assert.ok(s.d>=0&&s.d<=total&&Math.abs(s.x)<=3.38);
 }
 assert.equal(s.d,total);
 assert.ok(record.objects.every(Boolean)&&record.frames.every(Boolean));
 console.log('All five works and ten discoveries',hz,'Hz',Math.round(frames/hz),'seconds');
}
let s=fresh(),log=blank();
s.cruise=true;
for(let j=0;j<60*900;j++)move(s,{turn:0},log,1/60);
assert.equal(s.d,total);
assert.ok(!log.objects.some(Boolean)&&!log.frames.some(Boolean));
s=fresh();s.d=lengthOfWork*3+120;
const g=findTarget(s,log);
assert.equal(g.i,3);assert.ok(!g.aligned);
s.x=g.x;assert.ok(findTarget(s,log).aligned);
log.objects[3]=1;assert.equal(findTarget(s,log),null);
s.d=lengthOfWork*3+264;s.x=findTarget(s,log).x;
s.look=true;
for(let i=0;i<80;i++)assert.equal(move(s,{turn:0,brake:true},log,1/60),null);
s.look=false;
for(let i=0;i<60;i++)move(s,{turn:0,brake:true},log,1/60);
assert.ok(s.held>.85);
console.log('Passed cruise, optional discoveries, replay and steady framing');
