function seeded(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
// Render the painting as a distant field, and project brush marks in metres below the horizon.
const screenVertex=`
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const paintFragment=`
varying vec2 st;
uniform vec3 eye,forward,right,up;
uniform float tm,travel,blend,a,b,phase,ring;
uniform sampler2D nearArt,farArt,paper,cloud;
vec2 fold(vec2 p){return 1.-abs(mod(p,2.)-1.);}
float rough(vec2 p){return texture2D(paper,p).r;}
// Intersection of a view ray with the quay at wheel height. The mesh writes
// depth for the boats and their reflections. The stone pattern stays continuous
// through the near plane and around the edges of a wide, panned view.
float stoneHash(vec2 p){return fract(sin(dot(p,vec2(43.23,98.68)))*412.12);}
vec3 paving(vec2 world){
   vec2 v=world*vec2(.20,.046);
   float wide=rough(v*.13),chip=rough(v*.38),grit=rough(v*1.04);
   float roughness=wide*.43+chip*.37+grit*.2;
    vec2 block=world*vec2(2.32,4.7);
    block.x+=.49*mod(floor(block.y),2.);
    vec2 f=fract(block+.05*(chip-.5));
    float crack=min(min(f.x,1.-f.x)*1.7,min(f.y,1.-f.y));
    float gap=1.-smoothstep(.003,.041,crack);
    float tooth=stoneHash(floor(block));
    float wet=smoothstep(.22,.75,wide+.13*(chip-.5));
    float shadow=.78+.22*smoothstep(-3.,.72,world.x);
    vec3 c=mix(vec3(.313,.304,.324),vec3(.66,.54,.403),.13+.53*tooth+.24*roughness);
    c+=vec3(.058,.129,.185)*wet;
    c*=shadow*(.6+.72*roughness);
    c-=.126*gap;
    c+=.11*(1.-smoothstep(.0,.071,abs(f.y-.068)))*(.45+tooth);
    c+=vec3(.74,.42,.21)*pow(max(0.,1.-abs(st.x-.61)*3.6),3.)*smoothstep(.43,.79,roughness)*.7;
    return c;
}
vec3 paint(sampler2D art,float i,vec3 r,vec2 angle,vec2 ground,float d,float progress){
 bool port=i<.5,train=abs(i-1.)<.1,garden=abs(i-2.)<.1,hill=abs(i-3.)<.1,pond=i>3.5;
 float grain=rough(ground*.012);
 vec2 uv=angle*(port?vec2(.54,.69):train?vec2(.49,.67):garden?vec2(1.67,1.35):hill?vec2(2.11,1.683):vec2(.61,.625));
 uv*=1.-.067*sin(progress*3.14159);
 uv+=vec2(.5+.021*sin(travel*.017)-.011*eye.x,port?.56:train?.327:garden?.432:hill?.529:.55);
 // Extend the edges using peripheral haze. The sun appears only once
 // even at the widest angle when looking out across the basin.
 if(port){
   vec2 delta=uv-clamp(uv,vec2(.13,.15),vec2(.865,.86));
   uv-=delta;
   uv+=vec2(.12,.13)*sin(delta/vec2(.12,.13));
   uv.y+=.014*smoothstep(.0,.28,abs(delta.x))*(rough(angle*.26)-.5);
 }
 if(hill||garden){
   float x=uv.x;
   uv.y+=smoothstep(.43,.76,abs(x-.5))*.08*(rough(uv*.09)-.5);
   if(x<.03)uv.x=.03+.14*abs(sin((x-.03)*7.));
   if(x>.972)uv.x=.972-.08*abs(sin((x-.972)*12.));
   if(uv.y>.986)uv.y=.986-.009*abs(sin((uv.y-.986)*16.));
 }
 vec3 sky=texture2D(art,fold(uv)).rgb;
 if(garden||hill){
   float flank=smoothstep(.45,.69,abs(angle.x)*(garden?1.67:2.11));
   vec2 clouds=vec2(.146+.11*sin(4.7*angle.x+angle.y*2.),.51+.37*angle.y+.036*rough(angle*.5));
   if(garden)clouds=vec2(.52+.023*sin(4.*angle.x+angle.y*2.),.77+.12*angle.y);
   vec3 sides=texture2D(art,fold(clouds)).rgb;
   if(hill)sky=mix(sky,sides,smoothstep(.924,1.014,.529+angle.y*1.683));
   sky=mix(sky,sides,flank);
 }
 if(port){
   sky=pow(sky,vec3(1.09,1.03,.992))*vec3(.95,1.03,1.12);
   float glow=length((uv-vec2(.61,.692))*vec2(1.28,1.));
   sky+=vec3(.48,.16,.042)*exp(-glow*8.5)+vec3(.37,-.12,-.05)*(1.-smoothstep(.016,.022,glow));
   sky+=vec3(.18,.048,.012)*smoothstep(.52,.8,uv.y);
 }
 if(train)sky=sky*vec3(1.,1.02,1.17)+.06;
 if(garden)sky=pow(sky,vec3(.8,.735,.86))*vec3(.98,1.08,.95);
 if(hill)sky=sky*vec3(1.04,1.12,1.18)+.027;
 if(pond){
   vec2 cu=vec2(.14+.066*sin(5.2*angle.x+angle.y*3.)+.02*angle.y,.58+.26*angle.y+.11*sin(angle.x*4.)+.03*rough(angle*.29));
   vec3 clouds=texture2D(cloud,fold(cu)).rgb*vec3(1.08,1.15,1.21)+.06;
   clouds=mix(vec3(.41,.697,.94),clouds,.46+.40*rough(angle*.18));
   sky=mix(clouds,sky,smoothstep(.06,.53,progress));
 }
 vec2 p=ground+vec2(0.,.11*tm);
 float noise=rough(p*vec2(.008,.037));
 vec2 sampleAt=vec2(.15+p.x*.033+grain*.2,.009+.111*abs(sin(p.y*.022+.58*grain)));
 if(train)sampleAt.y*=.65;
 if(garden)sampleAt.x=.74+.198*sin(p.x*1.35+noise);
 if(hill)sampleAt.y=.04+.198*noise;
 if(pond)sampleAt=vec2(.55+.16*sin(p.x*.39+p.y*.07),.38+.17*sin(p.y*.34));
 vec3 floorC=texture2D(art,fold(sampleAt)).rgb;
 if(port||pond){
   float rng=length(vec2(p.x-eye.x,p.y+eye.z-.11*tm-2.5)*vec2(.74,1.));
   float waves=sin(d*5.-tm*.7+6.*grain)+sin(rng*11.-tm*3.);
   float shine=smoothstep(.66,.85,noise+.056*waves);
   if(port){
    floorC=mix(floorC,vec3(.052,.29,.404),.66-.2*grain);
    float sun=abs(angle.x-.195+.14*(grain-.5));
    floorC+=vec3(1.,.47,.12)*exp(-sun*13.)*(shine+.7*noise*noise);
   }else{
    floorC=mix(sky*.92,floorC,.08+.88*smoothstep(.13,.52,progress));
    floorC*=vec3(1.05,1.109,1.15);
   }
   floorC+=shine*.14+waves*.019;
   floorC+=.24*exp(-abs(rng-ring*4.8)*8.)*max(0.,1.-ring*.65);
 }else{
   float side=smoothstep(2.8,4.3,abs(p.x-eye.x));
   vec3 earth=train?vec3(.368,.32,.29):garden?vec3(.76,.60,.438):vec3(.74,.679,.427);
   floorC=mix(floorC,earth,.69)*(.67+.38*grain+.19*noise);
   if(!train)floorC=mix(floorC,vec3(.27,.385,.174)*(.54+grain),side*.77);
 }
 float threshold=port?.015:train?.04:garden?.029:hill?.012:.022;
 float opacity=smoothstep(threshold,.28,-r.y+.038*(grain-.5));
 vec3 result=mix(sky,floorC,opacity);
 if(port && d<68. && ground.y<380.){
   float bend=sin(3.14159265*ground.y/380.);
   float bank=(sin(.033*ground.y)*2.35+.72*sin(.049*ground.y))*bend*bend;
   if(ground.x<bank+2.06)result=mix(paving(ground),result,smoothstep(13.,64.,d));
 }
 return result;
}
void main(){
 vec3 r=forward+(2.*st.x-1.)*right+(2.*st.y-1.)*up;
 float d=min(98.,eye.y/max(.0001,-r.y));
 vec2 p=vec2(eye.x+r.x*d,-eye.z-r.z*d);
 vec2 ang=vec2(r.x,r.y)/max(.45,-r.z);
 vec3 col=paint(nearArt,a,r,ang,p,d,phase);
 if(blend>.0){
   float mist=rough(st*.33+tm*.002)*.54+rough(st*.75-tm*.009)*.24+.22*st.x;
   float f=smoothstep(.0,.51,blend*1.53-mist);
   col=mix(col,paint(farArt,b,r,ang,p,d,0.),f);
   col+=vec3(.30,.287,.25)*sin(blend*3.14159)*(.28+.51*mist);
 }
 gl_FragColor=vec4(col,1.);
}`;
const pigmentFragment=`
varying vec2 st;
uniform sampler2D sceneTex,paper;
uniform vec2 pixel;
uniform float tm,a,travel;
void main(){
 vec2 q=st/pixel;
 vec3 grit=texture2D(paper,q/256.).rgb;
 vec2 flow=texture2D(paper,q*vec2(.0007,.00146)).rg-.5;
 vec2 uv=st+pixel*((grit.rg-.5)*1.4+flow*.97);
 vec3 c=texture2D(sceneTex,uv).rgb;
 vec3 d=texture2D(sceneTex,uv+pixel*vec2(1.3,-1.4)).rgb;
 float raised=texture2D(paper,(q+vec2(.6,1.))/256.).r-grit.r;
 c+=(c-d)*.20+raised*.10+(grit.b-.5)*.053;
 c=(c-.42)*1.105+.425;
 c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.135);
 if(abs(a-1.)<.1){
   vec2 drift=vec2(st.x*.14-tm*.009,st.y*.14-tm*.019);
   float steam=texture2D(paper,drift).r+.32*texture2D(paper,drift*3.).g;
   c=mix(c,vec3(.87,.89,.96),smoothstep(.48,1.03,steam)*smoothstep(.24,.65,st.y)*(.45+.34*sin(travel*.17)));
 }
 c*=1.-.31*dot(st-.5,st-.5);
 gl_FragColor=vec4(c,1.);
}`;
function getPaper(){
 const size=256,raw=new Uint8Array(size*size*4);
 const r=seeded(37);
 for(let i=0;i<23200;i++){
  const x=r()*size,y=r()*size,v=r(),w=r()*8+2,h=r()*3+.7,k=r()-.67,g=r()*255;
  for(let j=0;j<w;j++)for(let a=0;a<h;a++){
   const q=(((Math.floor(y+k*j+a)&255)*size)+(Math.floor(x+j)&255))*4;
   raw[q]=v*202+r()*53;raw[q+1]=g;raw[q+2]=r()*255;raw[q+3]=255;
  }
 }
 const tex=new THREE.DataTexture(raw,size,size,THREE.RGBAFormat);
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;
 tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}