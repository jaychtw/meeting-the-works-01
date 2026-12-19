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
// Two portraits belong to the distant landscape. Their scale and anchor
// depend only on the viewport and an intentional look around. The path,
// wind, handlebars and passing vegetation are all nearer to the viewer.
uniform vec2 artView;
// Overlapping patches from unoccupied parts of each canvas fill wide
// views. Keep brush marks close to their original pixel aspect ratio.
// A patch cannot include a hat, a skirt, the child or the parasol.
vec3 patchAt(sampler2D art,bool garden,vec2 cell,vec2 rel,float y){
 float seed=stoneHash(cell*vec2(.137,.31)+vec2(4.57,8.34));
 float alt=stoneHash(cell.yx*vec2(.36,1.23)+vec2(3.32,7.18));
 vec2 at;
 if(garden){
   at=vec2(.227+.446*seed,.153+.044*alt);
   at+=rel*vec2(.252,.19);
 }else{
   float center=mix(.118,.872,step(.5,seed));
   float altitude=mix(.086,.425,smoothstep(.0,.58,y))+.225*(alt-.5);
   at=vec2(center,clamp(altitude,.092,.439))+rel*vec2(.147,.118);
 }
 return texture2D(art,vec2(at.x,1.-at.y)).rgb;
}
vec3 wings(sampler2D art,bool garden,vec2 q){
 vec2 stride=garden?vec2(.26,.21):vec2(.19,.149);
 // Alternate overlapping cells so a sampler changes tiles only when
 // its weight is zero. Mipmap derivatives stay continuous at the joins.
 vec2 ij=vec2(q.x+.086*sin(q.y*4.9),q.y+.043*sin(q.x*5.2))/stride;
 vec2 even=floor(.5*ij+.5)*2.;
 vec2 odd=floor(.5*ij)*2.+1.;
 float fray=.163*(rough(q*.38)-.5);
 vec2 w=smoothstep(vec2(.359),vec2(.641),abs(ij-even)+fray);
 vec2 oe=vec2(odd.x,even.y);
 vec2 eo=vec2(even.x,odd.y);
 vec3 a=patchAt(art,garden,even,ij-even,q.y);
 vec3 b=patchAt(art,garden,oe,ij-oe,q.y);
 vec3 c=patchAt(art,garden,eo,ij-eo,q.y);
 vec3 d=patchAt(art,garden,odd,ij-odd,q.y);
 return mix(mix(a,b,w.x),mix(c,d,w.x),w.y);
}
vec3 horizonPainting(sampler2D art,bool garden,vec2 q){
 // q runs down from the original canvas's top edge.
 vec2 uv=vec2(q.x,1.-q.y);
 float edge=min(q.x,1.-q.x);
 float blade=rough(q*.28)-.5;
 float crown=rough(q*.051)-.5;
 if(garden){
   vec3 core=texture2D(art,clamp(uv,vec2(.014,.011),vec2(.977,.997))).rgb;
   if(edge<.24||q.y<.135){
     vec3 foliage=wings(art,true,q)*vec3(.953,1.056,.91);
     foliage*=.98+.24*crown+.09*sin(8.*q.x+q.y);
     vec2 canopy=vec2(.5+.34*cos(q.x*1.93+.71),.907+.057*sin(q.y*5.98+q.x));
     foliage=mix(foliage,texture2D(art,canopy).rgb,.39);
     float lip=.018+.036*blade+.055*crown;
     lip+=smoothstep(.40,.58,q.y)*(.018*sin(33.*q.y+.8)+.045*blade+.012);
     float soft=1.-smoothstep(.20,.34,q.y);
     float left=smoothstep(.014,.055+soft*.14,q.x-max(.0,lip));
     float right=1.-smoothstep(.853-.069*soft,.976,q.x+.062*blade+.04*crown);
     float top=smoothstep(.0,.113,q.y+.025*blade);
     core=mix(foliage,core,left*right*top);
   }
   return pow(core,vec3(.84,.78,.89))*vec3(.97,1.055,.96);
 }
 vec3 core=texture2D(art,clamp(uv,.008,.992)).rgb;
 if(edge<.21||q.y<.117){
   vec3 sky=wings(art,false,q);
   float ridge=.627+.021*sin(7.*q.x)+.027*crown;
   float field=smoothstep(ridge-.023,ridge+.083,q.y+.051*blade);
   float u=.47+.411*sin(1.94*q.x+1.86)+.042*blade;
   vec3 grass=texture2D(art,vec2(u,clamp(.838-q.y+.023*blade,.018,.268))).rgb;
   vec3 side=mix(sky,grass,field);
   float join=smoothstep(.011,.184,edge+.037*blade);
   // Keep the tip of the parasol intact as the surrounding sky opens.
   float cap=1.-smoothstep(.055,.241,abs(q.x-.464));
   float edgeY=q.y+(blade*.037+.031*crown)*(1.-cap);
   float ceiling=smoothstep(.006,mix(.083,.022,cap),edgeY);
   core=mix(side,core,join*ceiling);
 }
 return core*vec3(1.005,1.068,1.104)+.012;
}

vec3 landscape(sampler2D art,bool garden,vec2 ground,float d){
 float aspect=length(right)/length(up);
 vec2 point=vec2((st.x-.5)*aspect,1.-st.y)+artView;
 float height=garden?min(.947,aspect/.78):min(.796,aspect/.637);
 float width=height*(garden?1261./1536.:960./1193.);
 float focus=garden?mix(.489,.601,smoothstep(.64,1.23,aspect)):.478;
 float baseline=garden?.635:.6;
 float hem=garden?.893:.706;
 vec2 q=vec2(focus+point.x/width,hem+(point.y-baseline)/height);
 vec3 backdrop=horizonPainting(art,garden,q);
 // The painted soil below each figure stays opaque. Only the foreground
 // enters the moving path, with an irregular brush edge in the grass.
 float bank=garden?(.898-.094*smoothstep(.556,.676,q.x)):.735;
 if(q.y<bank-.009||d>75.)return backdrop;
 float fleck=rough(ground*vec2(.013,.022));
 float noise=rough(ground*vec2(.007,.033));
 float seam=(rough(q*.35)-.5)*.023;
 float k=smoothstep(bank,garden?.985:.909,q.y+seam);
 vec2 sampleAt=vec2(.71+.095*sin(ground.x*.65+noise),.05+.024*fleck);
 if(!garden)sampleAt=vec2(.35+.28*sin(ground.x*.48+noise),.069+.136*noise);
 vec3 earth=garden?vec3(.68,.488,.356):vec3(.733,.666,.437);
 vec3 pathColor=mix(texture2D(art,sampleAt).rgb,earth,.75)*(.71+.32*fleck+.19*noise);
 float side=smoothstep(2.35,4.3,abs(ground.x-eye.x)+.48*(fleck-.5));
 vec3 verge=(garden?vec3(.196,.255,.092):vec3(.37,.46,.188))*(.45+fleck);
 return mix(backdrop,mix(pathColor,verge,.88*side),k);
}

vec3 paint(sampler2D art,float i,vec3 r,vec2 angle,vec2 ground,float d,float progress){
 bool port=i<.5,train=abs(i-1.)<.1,garden=abs(i-2.)<.1,hill=abs(i-3.)<.1,pond=i>3.5;
 if(garden||hill)return landscape(art,garden,ground,d);
 float grain=rough(ground*.012);
 vec2 uv=angle*(port?vec2(.54,.69):train?vec2(.49,.67):vec2(.61,.625));
 uv*=1.-.067*sin(progress*3.14159);
 uv+=vec2(.5+.021*sin(travel*.017)-.011*eye.x,port?.56:train?.327:.55);
 // Extend the edges using peripheral haze. The sun appears only once
 // even at the widest angle when looking out across the basin.
 if(port){
   vec2 delta=uv-clamp(uv,vec2(.13,.15),vec2(.865,.86));
   uv-=delta;
   uv+=vec2(.12,.13)*sin(delta/vec2(.12,.13));
   uv.y+=.014*smoothstep(.0,.28,abs(delta.x))*(rough(angle*.26)-.5);
 }
 vec3 sky=texture2D(art,fold(uv)).rgb;
 if(port){
   sky=pow(sky,vec3(1.09,1.03,.992))*vec3(.95,1.03,1.12);
   float glow=length((uv-vec2(.61,.692))*vec2(1.28,1.));
   sky+=vec3(.48,.16,.042)*exp(-glow*8.5)+vec3(.37,-.12,-.05)*(1.-smoothstep(.016,.022,glow));
   sky+=vec3(.18,.048,.012)*smoothstep(.52,.8,uv.y);
 }
 if(train)sky=sky*vec3(1.,1.02,1.17)+.06;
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
   floorC=mix(floorC,vec3(.368,.32,.29),.69)*(.67+.38*grain+.19*noise);
 }
 float threshold=port?.015:train?.04:.022;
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
