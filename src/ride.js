// A metric roadster front end with swept bars, brake levers, coach lines, stitched grips and a struck bell.
function roadster(buffer){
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
 // The export groups the rigid front end, rolling wheel and bell striker separately.
 const view=new DataView(buffer);let at=0;
 const pivot=[new V(),new V(0,-.548,-.198),new V(.136,.046,-.033)];
 const parts=[bike,wheels,hammer];
 parts.forEach((part,k)=>{
   part.position.copy(pivot[k]);
   for(let m=0;m<materials.length;m++){
     const n=view.getUint32(at,true),ni=view.getUint32(at+4,true);at+=8;
     if(!n)continue;
     const pos=new Float32Array(3*n),normal=new Float32Array(3*n),indices=new Uint16Array(ni);
     for(let j=0;j<n;j++,at+=9)for(let q=0;q<3;q++){
       pos[3*j+q]=view.getInt16(at+q*2,true)/10000-pivot[k].getComponent(q);
       normal[j*3+q]=view.getInt8(at+6+q)/127;
     }
     for(let j=0;j<ni;j++,at+=2)indices[j]=view.getUint16(at,true);
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(normal,3));
     g.setIndex(new T.BufferAttribute(indices,1));
     part.add(new T.Mesh(g,materials[m]));
   }
 });
 if(at!==buffer.byteLength)throw Error('Roadster length mismatch');
 bike.userData={hammer,wheels};
 return bike;
}
function makeRide(canvas,images,data,fleet,mirror){
 const T=THREE,V=T.Vector3,render=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
 render.autoClear=false;
 const cam=new T.PerspectiveCamera(58,1,.08,110),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const handleCam=new T.PerspectiveCamera(43,1,.017,5),rig=new T.Scene(),bike=roadster(data);
 rig.add(bike);
 const paper=getPaper(),tex=images.slice(0,6).map(img=>{let t=new T.Texture(img);t.needsUpdate=true;return t});
 const far=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),world=new T.WebGLRenderTarget(1,1),field=new T.Scene();
 const uniforms={};
 for(let [k,v] of Object.entries({tm:0,a:0,b:1,blend:0,phase:0,ring:2,travel:0,visibility:1,sky:far.texture,sceneTex:world.texture,paper,nearArt:tex[0],farArt:tex[1],cloud:tex[3],portrait:tex[5],chime:-1,settings:0,revealed:0,eye:cam.position,artView:new T.Vector2(),right:new V(),forward:new V(),up:new V(),res:new T.Vector2(),pixel:new T.Vector2()}))uniforms[k]={value:v};
 function plane(fragmentShader){
   const o=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:screenVertex,fragmentShader,uniforms,depthTest:false,depthWrite:false}));
   o.frustumCulled=false;return o;
 }
 const painter=plane(paintFragment),post=plane(pigmentFragment),copy=plane('varying vec2 st;uniform sampler2D sky;void main(){gl_FragColor=texture2D(sky,st);}');
 const chunks=new Map(),material=new T.ShaderMaterial({uniforms,vertexColors:true,vertexShader:terrainVert,fragmentShader:terrainFrag,side:T.DoubleSide});
 const moveFleet=harbour(field,material,fleet);
 const glass=glassStand(mirror,bike,material);
 field.add(glass);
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
   const p=new V(path(d)+x*lane(d),y,-d).project(cam);
   return [(p.x*.5+.5)*width,(.5-.5*p.y)*height,p.z];
 }
 function draw(s,tm,ring,reduced,dt){
   if(width!==innerWidth||height!==innerHeight)resize();
   if(ticks++<145&&dt>.036)slow++;
   if(ticks===145&&slow>60){quality=.74;resize()}
   const d=s.d,i=Math.min(4,Math.floor(d/lengthOfWork)),p=d/lengthOfWork-i,trans=i===4?0:ramp(.826,1,p);
   const wave=reduced?0:Math.sin(d*2.85)*.009*clamp(s.v/4);
   moveFleet(d);
   glass.visible=d>total-53;
   const arrival=ramp(total-14,total,d);
   const narrow=1-ramp(.68,1.36,cam.aspect);
   // Preserve the full carved crest and both feet, even on a narrow phone.
   const desiredHeight=Math.max(3.23,2.63/cam.aspect);
   const fov=lerp(clamp(60/Math.sqrt(cam.aspect/1.6),49,83),2*Math.atan(desiredHeight/(2*glassDistance))*180/Math.PI,arrival);
   if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
   uniforms.revealed.value=s.d===total&&s.revealed?1:0;
   uniforms.settings.value=s.settings||0;
   uniforms.chime.value=reduced?-1:(s.chime??-1);
   cam.position.set(path(d)+s.x*lane(d)*(1-arrival),1.52+wave*(1-arrival),-d);
   const quayLook=.118+(.096+.089*(1-ramp(0,18,d)))*(1-ramp(.46,1.24,cam.aspect));
   const glance=quayLook*(1-ramp(311,371,d));
   const yaw=-glance-(path(d+13)-path(d))*.062-s.turn*.033-s.pan;
   const openGround=ramp(709,760,d)*(1-ramp(1465,1520,d));
   const lens=Math.tan(cam.fov*Math.PI/360);
   const rest=lerp(-.103-.036*(1-ramp(300,380,d)),Math.atan(.138*lens),openGround);
   const pitch=lerp(rest-s.pitch,-.071-narrow*.118,arrival);
   uniforms.artView.value.set(Math.tan(s.pan)/(2*lens),(Math.tan(rest)-Math.tan(rest-s.pitch))/(2*lens));
   cam.rotation.set(pitch,yaw*(1-arrival),reduced?0:-s.turn*.026*(1-arrival),'YXZ');cam.updateMatrixWorld();
   const u=uniforms,h=Math.tan(cam.fov*Math.PI/360);
   u.forward.value.set(0,0,-1).applyQuaternion(cam.quaternion);u.right.value.set(h*cam.aspect,0,0).applyQuaternion(cam.quaternion);u.up.value.set(0,h,0).applyQuaternion(cam.quaternion);
   u.tm.value=reduced?0:tm;u.travel.value=d;u.ring.value=ring;
   u.a.value=i;u.b.value=Math.min(4,i+1);
   u.nearArt.value=tex[i];u.farArt.value=tex[u.b.value];u.phase.value=p;u.blend.value=trans;
   u.visibility.value=1-.68*Math.sin(trans*Math.PI);
   const block=Math.floor(d/20);
   for(const [k,mesh] of chunks)if(k<block-1||k>block+3){field.remove(mesh);mesh.geometry.dispose();chunks.delete(k)}
   for(let k=Math.max(block-1,0);k<=Math.min(97,block+3);k++){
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
   handleCam.rotation.set(-1.008+Math.atan(.625*Math.tan(handleCam.fov*Math.PI/360))-.42*s.pitch*(1-arrival)+arrival*(.144+.067*narrow)+openGround*.074,-s.pan*.92*(1-arrival)-.65*glance,0,'YXZ');
   bike.rotation.y=-.182*s.turn*(1-arrival);
   bike.rotation.z=reduced?0:(-s.turn*.027+wave*.5)*(1-arrival);
   bike.position.y=wave*.48;
   bike.userData.wheels.rotation.x=-d/.349;
   bike.userData.hammer.rotation.y=reduced?0:Math.max(0,.29-ring)*Math.sin(ring*66)*2.55;
   render.render(rig,handleCam);
   render.setRenderTarget(null);render.render(post,ortho);
 }
 return {draw,position};
}
