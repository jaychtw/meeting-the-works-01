const assert=require('node:assert/strict');
const fs=require('node:fs');
const THREE=require('../vendor/three.min.js');
const {lane,path,total}=require('../src/route.js');
const model=file=>Uint8Array.from(fs.readFileSync('model/'+file+'.bin')).buffer;
const fleet=model('fleet');
const {openFleet,harbour,moorings}=new Function('THREE','path',
 fs.readFileSync('src/harbour.js','utf8')+'\nreturn {openFleet,harbour,moorings}')(THREE,path);
// Even a rider holding one direction must have room for the handlebars.
for(let j=0;j<=total*20;j++){
 const d=j/20,bounds=3.38*lane(d)+.34;
 assert.ok(lane(d)>0&&lane(d)<=1);
 if(d<380)assert.ok(bounds<1.66,'quay at '+d);
 else if(d>=1520)assert.ok(bounds<1.42,'deck at '+d);
 else assert.ok(bounds<3.73,'platform or footpath at '+d);
 if(j)assert.ok(Math.abs(lane(d)-lane(d-.05))<.002);
}
const models=openFleet(fleet);
assert.equal(models.length,4);
for(const [body,mirror] of models){
 assert.equal(body.index,mirror.index);
 assert.equal(body.attributes.position,mirror.attributes.position);
 assert.equal(body.attributes.position.count,body.attributes.color.count);
 assert.ok(body.index.count>3000);
 assert.ok(body.index.array.every(i=>i<body.attributes.position.count));
 body.computeBoundingBox();
 assert.ok(body.boundingBox.min.y<0&&body.boundingBox.max.y>.25);
 assert.ok(body.attributes.breeze.array.every(n=>n<=-80&&n>-81));
 assert.ok(mirror.attributes.breeze.array.every(n=>n<=-81&&n>-82));
}
const scene=new THREE.Scene(),update=harbour(scene,new THREE.MeshBasicMaterial(),fleet);
scene.updateMatrixWorld(true);
assert.equal(scene.children.length,moorings.length);
let minGap=Infinity;
const p=new THREE.Vector3();
for(const group of scene.children){
 const mesh=group.children[0],attr=mesh.geometry.attributes.position;
 for(let i=0;i<attr.count;i++){
   p.fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld);
   // The shader animates height alone, so the horizontal test covers every tide.
   minGap=Math.min(minGap,p.x-path(-p.z)-2.09);
 }
}
assert.ok(minGap>.2,'minimum quay clearance '+minGap);
update(0);assert.ok(scene.children.filter(g=>g.visible).length>1);
update(380);assert.ok(scene.children.every(g=>!g.visible));
console.log('All riding surfaces clear. Checked',scene.children.length,'moorings. Minimum gap in metres',minGap.toFixed(2));

