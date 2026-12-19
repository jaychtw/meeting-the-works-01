// Cheval glass at Giverny. Geometry is measured from the bridge centreline.
// The virtual roadster is projected from the rider's eye onto the silvering.
const glassDistance=2.86;
function glassStand(buffer,bike,material){
 const T=THREE,view=new DataView(buffer);
 const n=view.getUint32(0,true),ni=view.getUint32(4,true);
 if(8+n*10+ni*2!==buffer.byteLength)throw Error('Mirror length mismatch');
 const pos=new Float32Array(3*n),color=new Float32Array(3*n),role=new Float32Array(n);
 let at=8;
 for(let i=0;i<n;i++,at+=10){
   for(let k=0;k<3;k++){
     pos[i*3+k]=view.getInt16(at+2*k,true)*.0001;
     color[i*3+k]=view.getUint8(at+6+k)/255;
   }
   role[i]=-view.getUint8(at+9);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(pos,3));
 g.setAttribute('color',new T.BufferAttribute(color,3));
 g.setAttribute('breeze',new T.BufferAttribute(role,1));
 const idx=new Uint16Array(ni);
 for(let j=0;j<ni;j++,at+=2)idx[j]=view.getUint16(at,true);
 g.setIndex(new T.BufferAttribute(idx,1));
 const stand=new T.Mesh(g,material);
 stand.position.z=-(total+glassDistance);
 // Re-use the front end from the opposite viewpoint. Its silver and brass
 // read the cool pond light here instead of the warm direct sunlight.
 bike.updateMatrixWorld(true);
 const light=new T.Vector3(-.44,.79,-.49).normalize();
 const normal=new T.Vector3(),p=new T.Vector3();
 const positions=[],pigment=[],indices=[];
 bike.traverse(part=>{
   if(!part.isMesh||part.parent===bike.userData.wheels)return;
   const {position:a,normal:b}=part.geometry.attributes,base=positions.length/3;
   const {tint,polish}=part.material.uniforms;
   for(let j=0;j<a.count;j++){
     p.fromBufferAttribute(a,j).applyMatrix4(part.matrixWorld);
     positions.push(p.x,p.y,p.z);
     normal.fromBufferAttribute(b,j).transformDirection(part.matrixWorld);
     const lum=.54+.57*Math.abs(normal.dot(light));
     const spec=polish.value*(.42*Math.pow(Math.abs(normal.z),6)+.24*Math.pow(Math.abs(normal.y),4));
     const rgb=tint.value;
     pigment.push(rgb.r*lum+spec,rgb.g*lum+spec*.94,rgb.b*lum+spec*.85);
   }
   for(const i of part.geometry.index.array)indices.push(base+i);
 });
 const r=new T.BufferGeometry();
 r.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 r.setAttribute('color',new T.Float32BufferAttribute(pigment,3));
 r.setAttribute('breeze',new T.BufferAttribute(new Float32Array(positions.length/3).fill(-52),1));
 r.setIndex(indices);
 const image=new T.Mesh(r,material);
 image.frustumCulled=false;
 stand.add(image);
 return stand;
}

// At rest the glass swaps only the view behind the bicycle.
const silvering=`
uniform sampler2D portrait,nearArt;
uniform float revealed,settings,chime;
uniform vec3 eye;
vec3 glass(vec3 point){
 vec2 q=(point.xy-vec2(0.,1.44))/vec2(.765,.968);
 float r2=dot(q,q);
 vec3 ray=normalize(vec3(point.xy-eye.xy,eye.z+1902.86));
 // The moving pond and the receding boards are seen from behind.
 float wave=.004*sin(31.*q.y+tm*.54)+.003*sin(19.*q.x+.51*tm);
 vec2 st=clamp(vec2(.48,.56)+ray.xy*1.66+vec2(wave,0.),.012,.988);
 vec3 c=texture2D(nearArt,st).rgb;
 c=mix(c,vec3(.43,.75,.81),.27);
 float depth=(eye.z+1902.86)/max(.1,eye.y-point.y);
 vec2 wharf=vec2(eye.x+(point.x-eye.x)*depth*1.475,depth*1.475);
 if(wharf.y<38. && abs(wharf.x)<1.49){
   float plank=smoothstep(.04,.13,fract(wharf.y*4.));
   c=mix(c,vec3(.39,.41,.36)+.14*plank+.09*noiseAt(wharf*.051),.65*(1.-smoothstep(8.,37.,wharf.y)));
 }
 if(revealed>.5){
   // Keep the painting still and preserve the 960:1212 reproduction's aspect.
   vec2 portraitUV=vec2(.5)+q*vec2(.497,.498);
   c=texture2D(portrait,clamp(portraitUV,.001,.999)).rgb;
   c=c*vec3(.90,.95,.98)+vec3(.01,.026,.031);
 }
 float bevel=smoothstep(.68,1.,r2);
 c=mix(c,vec3(.14,.35,.36),.36*bevel);
 float gleam=1.-smoothstep(.02,.24,abs(q.x-.39*q.y+.63));
 float edge=1.-smoothstep(.002,.013,abs(r2-.942));
 c+=vec3(.81,.94,1.)*(.15*gleam+.28*edge+.045*bevel);
 if(chime>=0.){
   float light=1.-smoothstep(.0,.64,abs(chime-.64));
   float ring=1.-smoothstep(.035,.16,abs(sqrt(r2)-chime*1.58));
   c=mix(c,vec3(1.,.949,.796),light*.98)+ring*.43;
 }
 return c;
}`;
