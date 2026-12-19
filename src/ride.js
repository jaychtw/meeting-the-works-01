// A metric roadster front end with swept bars, brake levers, coach lines, stitched grips and a struck bell.
function roadster(){
 const T=THREE,V=T.Vector3,bike=new T.Group(),hammer=new T.Group(),wheels=new T.Group();
 bike.add(hammer,wheels);
 const materials=[0xb9d0d2,0xe69b34,0x0b504c,0x813819,0x181416,0xf9cf83,0x965225,0x5a2416].map((val,i)=>new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{tint:{value:new T.Color(val)},polish:{value:[.91,.88,.36,.083,.04,.05,.63,.08][i]}},
   vertexShader:`varying vec3 N,P;
    void main(){N=normalMatrix*normal;vec4 pos=modelViewMatrix*vec4(position,1.);P=pos.xyz;gl_Position=projectionMatrix*pos;}`,
   fragmentShader:`varying vec3 N,P; uniform vec3 tint;uniform float polish;
   void main(){
    vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
    vec3 eye=normalize(P),ray=reflect(eye,n);
    float l=dot(n,normalize(vec3(-.62,.83,.4)));
    vec3 base=tint*(.65+.57*l+.12*n.y);
    float y=ray.y+.055*sin(ray.x*13.);
    vec3 sky=mix(vec3(.99,.96,.88),vec3(.26,.5,.74),smoothstep(.08,.96,y));
    vec3 metal=mix(vec3(.14,.105,.083)+.16*abs(y),sky,smoothstep(-.12,-.047,y));
    metal+=vec3(1.,.86,.65)*(.52*exp(-abs(y+.24)*29.)+.59*exp(-abs(y-.23)*17.));
    metal*=.88+.12*sin(ray.x*15.+ray.z*7.);
    float sun=pow(max(0.,dot(ray,normalize(vec3(.61,.34,-.71)))),28.);
    float edge=pow(1.-abs(dot(n,eye)),3.);
    vec3 value=mix(base,metal*tint*1.36,polish)+polish*(sun+.36*edge);
    gl_FragColor=vec4(value,1.);
   }`
 }));
 function place(g,id,x,y,z,group=bike){
  const o=new T.Mesh(g,materials[id]);o.position.set(x,y,z);group.add(o);return o;
 }
 const ball=new T.SphereGeometry(1,26,12);
 function cap(x,y,z,r,h,mat,group){const o=place(ball,mat,x,y,z,group);o.scale.set(r,h,r);return o}
 function bar(a,b,r,id,group=bike,R=r){
   const v=new V(...a),u=new V(...b),center=v.clone().lerp(u,.5);
   const o=place(new T.CylinderGeometry(R,r,v.distanceTo(u),16),id,...center.toArray(),group);
   o.quaternion.setFromUnitVectors(new V(0,1,0),u.sub(v).normalize());return o;
 }
 function pipe(points,r,id){
   const curve=new T.CatmullRomCurve3(points.map(x=>new V(...x)));
   return place(new T.TubeGeometry(curve,points.length*5,r,12,false),id,0,0,0);
 }
 function bolt(x,y,z){
   place(new T.CylinderGeometry(.007,.007,.004,6),0,x,y,z);cap(x,y+.003,z,.0048,.0025,1);
   bar([x-.003,y+.005,z+.001],[x+.003,y+.005,z-.001],.00059,4);
 }
 for(let side of [-1,1]){
   pipe([[0,0,0],[side*.1,.004,-.016],[side*.158,.021,-.021],[side*.193,.031,-.007],[side*.226,.038,.026],[side*.321,.046,.13]],.011,0);
   const grip=t=>[side*(.221+.681*t),.038+.046*t,.021+.731*t];
   for(let [a,b,r,m] of [[-.048,-.044,.013,1],[-.044,-.029,.013,2],[-.029,-.026,.013,1],[0,.013,.017,1],[.013,.14,.0168,7],[.14,.146,.0175,1],[.146,.15,.015,6],[.15,.152,.011,2]]){
     bar(grip(a),grip(b),r,m)
   }
   for(let j=0;j<16;j++){
    let t=.014+j*.00775;
    bar(grip(t),grip(t+.0071),.01725,3,bike,.01797);
    const stitch=u=>{const p=grip(u);p[1]+=.0177;return p};
    bar(stitch(t+.001),stitch(t+.0057),.00064,5);
   }
   bar([side*.025,0,0],[side*.044,0,-.005],.0126,1);
   const pivot=[side*.242,.031,-.03];
   bar(grip(-.04),pivot,.008,6);bolt(side*.242,.04,-.03);
   pipe([pivot,[side*.269,.031,-.011],[side*.32,.034,.04],[side*.347,.039,.057]],.0046,0);
   cap(side*.347,.039,.057,.006,.006,0);
   pipe([[side*.235,.026,-.034],[side*.158,.016,-.112],[side*.043,-.065,-.121],[-side*.055,-.2,.051]],.0026,4);
   bar([side*.235,.026,-.034],[side*.22,.024,-.058],.0048,0);
   pipe([[side*.015,-.142,.073],[side*.038,-.239,-.025],[side*.043,-.437,-.106],[side*.047,-.55,-.2]],.012,2);
 }
 bar([0,-.29,.095],[0,-.11,.095],.023,2);bar([0,-.11,.095],[0,.01,.095],.014,0);
 for(let y of [-.173,-.147,-.111])bar([0,y,.095],[0,y+.006,.095],.024,1);
 bar([0,.004,.095],[0,.004,0],.015,0);bolt(0,.019,.095);
 bar([-.026,0,0],[.026,0,0],.02,2);bolt(0,.021,0);
 const x=.136,z=-.033;
 bar([x,.01,z],[x,.048,z],.012,6);bar([x,.045,z],[x,.053,z],.043,4);
 cap(x,.055,z,.045,.035,1);bar([x,.051,z],[x,.057,z],.0455,1);bolt(x,.092,z);
 for(let rr of [.026,.022]){
    const ring=place(new T.TorusGeometry(rr,.00063,6,42),6,x,.055+.035*Math.sqrt(1-(rr/.045)**2),z);ring.rotation.x=Math.PI/2;
 }
 hammer.position.set(x,.046,z);bar([0,0,0],[.043,0,.056],.004,6,hammer);cap(.043,.004,.056,.012,.005,4,hammer);
 wheels.position.set(0,-.548,-.198);
 for(let [radius,tube,mat] of [[.329,.0199,4],[.307,.006,1],[.302,.005,0]]){
   const rim=place(new T.TorusGeometry(radius,tube,10,64),mat,0,0,0,wheels);rim.rotation.y=Math.PI/2;
 }
 for(let j=0;j<24;j++)bar([.035*(-1)**j,0,0],[0,.303*Math.cos(j*Math.PI/12),.303*Math.sin(j*Math.PI/12)],.0011,0,wheels);
 const fender=(r,h,w)=>Array.from({length:15},(_,j)=>[w,-.548+r*Math.cos(j*.15-.9)+h,-.198-r*Math.sin(j*.15-.9)]);
 pipe(fender(.34,0,0),.024,2);
 for(let offset of [-.014,.014])pipe(fender(.36,0,offset),.00152,1);
 pipe(fender(.364,.001,0),.0024,0);
 bike.userData={hammer,wheels};
 return bike;
}
function makeRide(canvas,images){
 const T=THREE,V=T.Vector3,render=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
 render.autoClear=false;
 const cam=new T.PerspectiveCamera(58,1,.08,110),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const handleCam=new T.PerspectiveCamera(43,1,.017,5),rig=new T.Scene(),bike=roadster();
 rig.add(bike);
 const paper=getPaper(),tex=images.slice(0,5).map(img=>{let t=new T.Texture(img);t.needsUpdate=true;return t});
 const far=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),world=new T.WebGLRenderTarget(1,1),field=new T.Scene();
 const uniforms={};
 for(let [k,v] of Object.entries({tm:0,a:0,b:1,blend:0,phase:0,ring:2,travel:0,visibility:1,sky:far.texture,sceneTex:world.texture,paper,nearArt:tex[0],farArt:tex[1],cloud:tex[3],eye:cam.position,right:new V(),forward:new V(),up:new V(),res:new T.Vector2(),pixel:new T.Vector2()}))uniforms[k]={value:v};
 function plane(fragmentShader){
   const o=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:screenVertex,fragmentShader,uniforms,depthTest:false,depthWrite:false}));
   o.frustumCulled=false;return o;
 }
 const painter=plane(paintFragment),post=plane(pigmentFragment),copy=plane('varying vec2 st;uniform sampler2D sky;void main(){gl_FragColor=texture2D(sky,st);}');
 const chunks=new Map(),material=new T.ShaderMaterial({uniforms,vertexColors:true,vertexShader:terrainVert,fragmentShader:terrainFrag,side:T.DoubleSide});
 let width,height,quality=1,ticks=0,slow=0;
 function resize(){
   width=innerWidth;height=innerHeight;
   const scale=Math.min(devicePixelRatio,1.7,Math.sqrt(1850000/(width*height)))*quality;
   const w=Math.round(width*scale),h=Math.round(height*scale);
   render.setSize(w,h,false);far.setSize(w,h);world.setSize(w,h);
   uniforms.res.value.set(w,h);uniforms.pixel.value.set(1/w,1/h);
   cam.aspect=handleCam.aspect=w/h;
   cam.fov=clamp(60/Math.sqrt(cam.aspect/1.6),49,83);
   handleCam.fov=clamp(49/Math.pow(cam.aspect/1.6,.42),39,79);
   cam.updateProjectionMatrix();handleCam.updateProjectionMatrix();
 }
 function position(x,y,d){
   const p=new V(path(d)+x,y,-d).project(cam);
   return [(p.x*.5+.5)*width,(.5-.5*p.y)*height,p.z];
 }
 function draw(s,tm,ring,reduced,dt){
   if(width!==innerWidth||height!==innerHeight)resize();
   if(ticks++<145&&dt>.036)slow++;
   if(ticks===145&&slow>60){quality=.74;resize()}
   const d=s.d,i=Math.min(4,Math.floor(d/lengthOfWork)),p=d/lengthOfWork-i,trans=i===4?0:ramp(.826,1,p);
   const wave=reduced?0:Math.sin(d*2.85)*.009*clamp(s.v/4);
   cam.position.set(path(d)+s.x,1.52+wave,-d);
   const yaw=-(path(d+13)-path(d))*.062-s.turn*.033-s.pan;
   cam.rotation.set(-.103-s.pitch,yaw,reduced?0:-s.turn*.026,'YXZ');cam.updateMatrixWorld();
   const u=uniforms,h=Math.tan(cam.fov*Math.PI/360);
   u.forward.value.set(0,0,-1).applyQuaternion(cam.quaternion);u.right.value.set(h*cam.aspect,0,0).applyQuaternion(cam.quaternion);u.up.value.set(0,h,0).applyQuaternion(cam.quaternion);
   u.tm.value=reduced?0:tm;u.travel.value=d;u.ring.value=ring;
   u.a.value=i;u.b.value=Math.min(4,i+1);
   u.nearArt.value=tex[i];u.farArt.value=tex[u.b.value];u.phase.value=p;u.blend.value=trans;
   u.visibility.value=(1-.86*Math.sin(trans*Math.PI))*(i===4?.10+.9*ramp(.05,.41,p):i===3?1-.9*trans:1);
   const block=Math.floor(d/20);
   for(const [k,mesh] of chunks)if(k<block-1||k>block+3){field.remove(mesh);mesh.geometry.dispose();chunks.delete(k)}
   for(let k=Math.max(block-1,0);k<=Math.min(94,block+3);k++){
    if(!chunks.has(k)){
      const obj=new T.Mesh(terrainChunk(k),material);obj.frustumCulled=false;chunks.set(k,obj);field.add(obj);
    }
    chunks.get(k).visible=k*20-d<55&&k*20+23>d;
   }
   render.setRenderTarget(far);render.render(painter,ortho);
   render.setRenderTarget(world);render.clear();render.render(copy,ortho);render.render(field,cam);
   render.clearDepth();
   const extra=clamp((1.32-cam.aspect)*.66,0,.52);
   handleCam.position.set(0,.765+extra,.46+extra*.6);
   handleCam.rotation.set(-1.008+Math.atan(.625*Math.tan(handleCam.fov*Math.PI/360))-.42*s.pitch,-s.pan*.77,0,'YXZ');
   bike.rotation.y=-.182*s.turn;
   bike.rotation.z=reduced?0:-s.turn*.027+wave*.5;
   bike.position.y=wave*.48;
   bike.userData.wheels.rotation.x=-d/.349;
   bike.userData.hammer.rotation.y=reduced?0:Math.max(0,.29-ring)*Math.sin(ring*66)*2.55;
   render.render(rig,handleCam);
   render.setRenderTarget(null);render.render(post,ortho);
 }
 return {draw,position};
}