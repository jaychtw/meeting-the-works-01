// The meshes come from the same Blender scene as the editable collection.
// Positive x follows a vessel's keel. Local y=0 is its waterline.
function openFleet(buffer){
 const view=new DataView(buffer),models=[];
 let offset=0;
 for(let j=0;j<4;j++){
   const size=view.getUint32(offset,true),count=view.getUint32(offset+4,true);
   const pos=new Float32Array(3*size),hue=new Float32Array(3*size),idx=new Uint16Array(count);
   offset+=8;
   for(let n=0;n<size;n++,offset+=9)for(let k=0;k<3;k++){
     pos[3*n+k]=view.getInt16(offset+k*2,true)*.001;
     hue[3*n+k]=view.getUint8(offset+6+k)/255;
   }
   for(let n=0;n<count;n++,offset+=2)idx[n]=view.getUint16(offset,true);
   const base=new THREE.BufferGeometry();
   base.setAttribute('position',new THREE.BufferAttribute(pos,3));
   base.setAttribute('color',new THREE.BufferAttribute(hue,3));
   base.setIndex(new THREE.BufferAttribute(idx,1));
   models.push([80,81].map(mode=>{
     const g=new THREE.BufferGeometry();
     g.setIndex(base.index);
     for(let k of ['position','color'])g.setAttribute(k,base.attributes[k]);
     g.setAttribute('breeze',new THREE.BufferAttribute(new Float32Array(size).fill(-mode-j*.16),1));
     return g;
   }));
 }
 if(offset!==buffer.byteLength)throw Error('Fleet length mismatch');
 return models;
}
// depth along the quay, offset from the riding line, type, heading, scale
const moorings=[
 [15.6,9.95,1,.12,.875],[10.4,4.53,0,1.85,.84],[34,35,3,-.37,.89],[39,8.6,0,-.68,1],
 [56,12,2,1.16,.96],[72,6.3,0,1.21,.98],[89,16.8,1,-.42,.93],[104,9.7,3,1.06,.86],
 [129,5.15,0,1.4,1],[138,15.3,2,-.29,.89],[164,9,1,1.34,1],[188,6.48,0,1.02,1.07],
 [192,19,3,-.54,1.03],[212,10.85,2,.39,.95],[232,5.2,0,1.54,.98],[245,14.7,1,-.84,.93],
 [268,12.8,3,.48,.96],[281,5.4,0,1.33,.92],[297,8.57,2,.95,.93],[318,14.5,1,-.44,1.02],
 [333,6.2,0,1.04,1],[344,13,3,.82,.9],[355,8.2,0,-.48,.92],
 [70,36,2,-.8,1],[155,39,3,-.42,1.05],[211,29,1,-.9,.85],[294,36,3,.6,1]
];
function harbour(scene,material,data){
 const meshes=openFleet(data),pairs=[];
 for(let [d,x,type,angle,scale] of moorings){
   const group=new THREE.Group();
   for(const g of meshes[type])group.add(new THREE.Mesh(g,material));
   group.position.set(path(d)+x,-.55,-d);
   group.rotation.y=angle;group.scale.setScalar(scale);
   scene.add(group);pairs.push({group,d,type});
 }
 return d=>{for(const a of pairs)a.group.visible=a.d>d-8&&a.d<d+66};
}

// The wet stone tops, coping, landing steps, cast-iron fittings and pond deck all
// use the same path coordinates as steering, even where the route curves.
function shore(i,start,tools){
 const {tri,quad,rod,dab,pick,R}=tools;
 const xyz=(x,y,d)=>[path(d)+x,y,-d];
 function strip(a,b,h,H,d,l,c,mode=0,g=1){
   quad(xyz(a,h,d),xyz(b,H,d),xyz(b,H,d+l),xyz(a,h,d+l),c,mode,g)
 }
 function box(x,y,d,w,h,l,c){
   let a=x-w/2,b=x+w/2,k=d-l/2,j=d+l/2;
   strip(a,b,y+h,y+h,k,l,c);
   strip(a,a,y,y+h,k,l,c,0,.65);strip(b,b,y,y+h,k,l,c,0,.79);
   for (const u of [k,j])quad(xyz(a,y,u),xyz(b,y,u),xyz(b,y+h,u),xyz(a,y+h,u),c,0,.72);
 }
 function pole(x,d,sections,n=10){
  for(let j=1;j<sections.length;j++){
   let [h,r]=sections[j-1],[H,R,c]=sections[j];
   const p=(r,h,t)=>[path(d)+x+Math.cos(t)*r,h,-d+Math.sin(t)*r];
   for(let k=0;k<n;k++){
    let a=k*6.283/n,b=(k+1)*6.283/n;
    quad(p(r,h,a),p(r,h,b),p(R,H,b),p(R,H,a),c,0,.85+.24*Math.cos(a+.9));
   }
  }
 }
 function rope(x,y,d,l,sag,r,c){
   function v(t){return xyz(x,y-sag*4*t*(1-t),d+l*t)}
   for(let j=0;j<14;j++)rod(...v(j/14),...v((j+1)/14),r,c);
 }
 function lamp(x,d){
  const iron='#26333a',brass='#b07d44';
  pole(x,d,[[0,.23],[.13,.23,iron],[.18,.165,brass],[.32,.165,iron],[.41,.12,iron],[.9,.1,iron],[1,.08,brass],[3,.053,iron],[3.08,.11,brass],[3.21,.22,iron],[3.26,.22,brass],[3.78,.29,'#ffdf9d'],[3.82,.34,iron],[3.9,.26,iron],[4.08,.08,iron],[4.12,.068,brass],[4.26,.012,iron]],6);
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    rod(path(d)+x+.22*Math.cos(a),3.24,-d+.22*Math.sin(a),path(d)+x+.295*Math.cos(a),3.79,-d+.295*Math.sin(a),.018,iron)
  }
 }
 function chest(x,d,y,sz){
   const hue=pick(['#936542','#a36e47','#946948','#855e44']);
   box(x,y,d,sz,.74*sz,.87*sz,hue);
   for(let side of [-1,1]){
    box(x+side*sz*.426,y,d,sz*.092,sz*.78,sz*.92,'#bf9364');
    box(x,y+sz*(.36+.314*side),d,sz*1.03,.068,sz*.925,'#b58a5e');
   }
   rod(...xyz(x-sz*.42,y+.077,d-sz*.47),...xyz(x+sz*.42,y+.69*sz,d-sz*.47),.041,'#c29b6a')
 }
 if(i===0){
   for(let j=0;j<40;j++){
    let d=start+.5*j;
    for(let k=0;k<12;k++)strip(-15.94+k*1.5,-14.44+k*1.5,0,0,d,.5,'#8d7462',-10);
    strip(2.06,2.06,-.61,.069,d,.5,'#5c4d46');
    strip(-3.56,-3.21,.045,.045,d,.5,'#afa08d',-12);
   }
   for(let j=0;j<16;j++){
    const d=start+1.25*j;
    const hue=pick(['#c4b49e','#a79f92','#bab2a6','#b3a38c']);
    strip(1.69,2.09,.068,.068,d,1.241,hue,-12);
    strip(1.69,1.69,0,.069,d,1.247,'#76624e');
    strip(1.66,1.69,.045,.067,d,1.246,'#ead5ac');
    for(let k=0;k<4;k++)dab(path(d)+R(-3.2,1.45),.005,-d-R(0,1.2),R(.02,.14),R(.01,.046),pick(['#d4b894','#886b4c','#66594b','#655c56']),0,true);
   }
   for(let j=0;j<2;j++){
    const d=start+4.4+j*10;
    pole(1.91,d,[[.056,.18],[.125,.18,'#383537'],[.154,.13,'#635546'],[.49,.105,'#30363b'],[.52,.166,'#604e3e'],[.58,.166,'#403e3d'],[.63,.125,'#807364'],[.64,.001,'#a69479']]);
    if((start/20+j)%3===0){
     for(let k=0;k<4;k++)pole(1.91,d,[[.15+k*.048,.145],[.174+k*.048,.151,'#b99773'],[.197+k*.048,.142,'#8b6d4b']])
    }
    // low mooring shadow
    dab(path(d)+1.57,.009,-d+.29,.46,.15,'#544b43',0,true)
   }
   lamp(-3.36,start+9.85);
   for(let j=0;j<4;j++){
    const d=start+5*j;
    pole(-3.89,d,[[0,.086],[.95,.073,'#473934'],[1.03,.08,'#96785b'],[1.06,.001,'#c8aa8b']]);
    rope(-3.89,.86,d,5,.33,.026,'#6a5749');
   }
   for(let j=0;j<3;j++){
    let x=-R(4.75,6.1),d=start+R(2,5)+j*5,s=R(.77,1.24);
    chest(x,d,0,s);
    if(j%3===0)chest(x,d,.75*s,s*.88);
   }
   // Gabled quayside warehouses, slate roofs, inset doors and clerestory windows.
   for(let j=0;j<2;j++){
    const face=-R(7.7,10.7),d=start+5+j*10,h=R(4.68,6.49),half=R(3.8,4.8);
    const wall=pick(['#72716b','#766c65','#576370','#64646a']),iron='#3a434d',stone='#9b9081';
    const lo=d-half,hi=d+half,peak=h+1.7;
    box(face-3.1,0,d,6.2,h,half*2,wall);
    for(const z of [lo,hi]){
     tri(xyz(face,h,z),xyz(face-6.2,h,z),xyz(face-3.1,peak,z),wall,0,.7);
     for(const x of [face-.12,face-6]){
       box(x,0,z,.35,h,.22,stone);
       rod(...xyz(x,h,z-.1),...xyz(face-3.1,peak,z-.1),.089,iron);
     }
     box(face-3.1,.03,z,2.8,3.25,.08,iron);
     box(face-3.1,3.22,z,3,.19,.21,stone);
    }
    strip(face-6.5,face-3.1,h-.12,peak,lo-.24,2*half+.48,'#414953');
    strip(face-3.1,face+.34,peak,h-.12,lo-.24,2*half+.48,'#4c5966');
    box(face+.22,h-.17,d,.32,.17,2*half+.49,iron);
    box(face+.03,h-.53,d,.14,.113,2*half,'#968175');
    box(face+.02,.01,d,.111,.51,2*half,'#434853');
    box(face+.03,0,d,.30,2.92,2.68,'#434853');
    box(face+.12,2.91,d,.33,.24,3.17,stone);
    for(let m=-4;m<=4;m++)box(face+.19,.01,d+m*.31,.03,2.89,.033,'#373941');
    for(let k=-2;k<=2;k++){
      const z=d+k*half*.385,y=h-1.77;
      box(face+.055,y,z,.102,1.04,1.04,'#343d49');
      const glass=pick(['#afa189','#766f6a','#556576','#c4a06f']);
      for(const dz of [-.23,.23])box(face+.12,y+.08,z+dz,.04,.87,.401,glass);
      box(face+.13,y+.59,z,.065,.068,1,iron);
      box(face+.12,y-.09,z,.23,.12,1.21,stone);
    }
    box(face-3,peak-.35,d+2,.75,1.77,.82,'#75635a');
    box(face-3,peak+1.29,d+2,.91,.14,.96,'#544d4d');
   }
 }else if(i===4){
   if(start>total)return;
   if(start===total-20){
     for(let sign of [-1,1])lamp(sign*1.39,start+5.8);
   }
   const span=start===total?3.75:20;
   if(start===total){
     box(0,.025,start+span,2.99,.113,.15,'#394941');
     for(let sign of [-1,1])box(sign*1.49,0,start+span,.15,.4,.15,'#365851');
   }
   for(let j=0;j<span*4;j++){
    const d=start+.25*j;
    const hue=pick(['#96836b','#9c8668','#a79476','#917e62','#8c7d69']);
    for(let k=0;k<6;k++){
      const x=-1.49+k*2.98/6;
      strip(x,x+2.98/6,.03,.03,d,.25,'#4e5148');
      strip(x,x+2.98/6,.044,.044,d,.242,hue,-11);
    }
    for(let side of [-1,1]){
     let x=1.42*side;
     strip(x,x,.04,.14,d,.25,'#32635a');
     strip(x,x+side*.095,.14,.14,d,.25,'#8fa48a');
    }
   }
   for(let j=0;j*2.5<span;j++){
    for(let side of [-1,1]){
     const x=side*1.49,d=start+j*2.5;
     box(x,-.2,d,.13,.58,.13,'#365851');
     box(x,.37,d,.16,.048,.16,'#7b9175');
     rope(x,.315,d,Math.min(2.5,start+span-d),.135,.016,'#766e4e');
    }
   }
 }
}
