// Volumetric foreground, batched in twenty-metre sections
const palettes=[
 ['#314e68','#c5c0ae','#e2b694','#517384','#5a919e','#8eabb2'],
 ['#272c41','#9ca1af','#dbb386','#72544a','#564b46','#9b8a72'],
 ['#213d32','#e4cb64','#9baf57','#395338','#526446','#8b9d52'],
 ['#57713e','#d6b552','#afc953','#f3df84','#6b904b','#a1b84c'],
 ['#2a5b71','#6e979f','#79b5c0','#447480','#99aec2','#3e7292']
];
const terrainVert=`
attribute float breeze;
varying vec3 tint,local;
varying float dist,kind;
uniform float tm;
uniform vec3 eye;
void main(){
 vec3 p=position;
 kind=breeze<=-1.?floor(-breeze+.001):0.;
 if(kind>79.){
   float t=tm*.95+fract(-breeze)*22.;
   p.y+=.033*sin(t)+p.x*.008*cos(t*.79)+p.z*.019*sin(1.56*t);
 }else if(abs(kind-52.)<.25){
   float distanceGlass=eye.z+1902.86;
   float f=distanceGlass/(2.*distanceGlass+p.z-.46);
   float magnification=mix(1.,3.2,1.-smoothstep(2.86,10.,distanceGlass));
   p.xy=mix(eye.xy,vec2(0.,.83)+p.xy*magnification,f);
   // The lower bevel bows the reflected handlebars beneath the portrait.
   p.y-=.322*(1.-smoothstep(2.86,10.,distanceGlass));
   p.z=.015-.023*p.z;
 }else if(kind<.5){
   p.x+=breeze*(sin(tm*1.45+p.z*.45)+.3*sin(tm*.9+p.x*2.));
   if(breeze<0.)p.y+=breeze*sin(p.z*2.8+tm);
 }
 local=p;
 if(kind>80.5)p.y=-p.y;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 dist=-mv.z;tint=color;
 gl_Position=projectionMatrix*mv;
 if(kind>80.5){
   float y=gl_Position.y/max(gl_Position.w,.03);
   gl_Position.x+=gl_Position.w*min(1.,abs(p.y)*2.)*(.014*sin(y*142.+tm)+.012*cos(y*253.+tm*1.3));
 }
}`;
const terrainFrag=`
varying vec3 tint,local;
varying float dist,kind;
uniform sampler2D sky,paper;
uniform vec2 res;
uniform float visibility,tm;
float noiseAt(vec2 v){return texture2D(paper,v).r;}
${silvering}
void main(){
 vec2 uv=gl_FragCoord.xy/res;
 vec3 mist=texture2D(sky,uv).rgb;
 float amount=smoothstep(.05,1.1,dist)*(1.-smoothstep(8.,55.,dist))*visibility;
 vec3 c=tint;
 vec2 world=vec2(local.x,-local.z);
 if(kind>79.){
   if(local.y<0.)discard;
   float grain=noiseAt((local.xy+local.zy)*vec2(.027,.12));
   c*=.91+.16*grain;
   c=mix(c,vec3(.64,.72,.78),.115+.14*smoothstep(10.,40.,dist));
   if(kind>80.5){
      float wave=noiseAt(uv*vec2(.68,3.47)+vec2(.016*tm,.009*tm));
      if(wave<.23)discard;
      amount*=mix(.60,.18,smoothstep(0.,2.5,local.y))*(.6+.63*wave);
      c=mix(c,vec3(.14,.29,.35),.28);
   }
 }else if(kind>49.5){
   amount=1.-smoothstep(16.,54.,dist);
   if(kind<50.5)c=glass(local);
   else if(kind<51.5){
     c*=.92+.16*noiseAt(local.xy*.24);
     c+=vec3(.062,.046,.022)*smoothstep(.4,.93,c.r);
   }else if(kind<52.5){
     if(length((local.xy-vec2(0.,1.44))/vec2(.762,.963))>1.)discard;
     c=mix(c,vec3(.29,.49,.59),.13);
   }else{
     float lit=mod(floor(settings/exp2(floor(kind-54.5))),2.);
     c=mix(vec3(.16,.23,.23)+tint*.26,tint*1.24+.19,lit);
   }
 }else if(kind>9.5&&kind<10.5){
   c=mist;
 }else if(kind>9.5){
   // Bridge timber and stone coping
   vec2 v=world*vec2(.20,.046);
   float wide=noiseAt(v*.13),chip=noiseAt(v*.38),grit=noiseAt(v*1.04);
   float roughness=wide*.43+chip*.37+grit*.2;
   if(kind<11.5){
    c*=.68+.63*noiseAt(world*vec2(.024,.65));
    c=mix(c,vec3(.31,.54,.52),.23+.19*wide);
    if(world.y>1901.){
      vec2 contact=vec2(abs(world.x)-1.058,world.y-1902.86);
      float feet=exp(-dot(contact*vec2(5.,1.7),contact*vec2(5.,1.7)));
      float base=exp(-dot(contact*vec2(.8,2.3),contact*vec2(.8,2.3)));
      c*=1.-.49*feet-.30*base;
    }
   }else c*=.64+.69*roughness;
   amount=visibility*(1.-smoothstep(13.,64.,dist));
 }
 gl_FragColor=vec4(mix(mist,c,amount),1.);
}`;
function terrainChunk(n){
 const start=20*n,i=clamp(Math.floor(start/lengthOfWork),0,4),p=palettes[i];
 const random=seeded(n+745),R=(a,b)=>lerp(a,b,random()),pick=a=>a[Math.floor(random()*a.length)];
 const v=[],c=[],wind=[],colors={};
 function tri(a,b,d,col,w=0,g=1){
   v.push(...a,...b,...d);let rgb=colors[col]||(colors[col]=new THREE.Color(col).toArray());
   for(let k=0;k<3;k++)c.push(rgb[0]*g,rgb[1]*g,rgb[2]*g);
   wind.push(w<=-1?w:0,w,w);
 }
 function quad(a,b,d,e,col,w,g){tri(a,b,d,col,w,g);tri(a,d,e,col,w,g)}
 function rod(x,y,z,X,Y,Z,r,col,g=1){
   let a=[x-r,y,z],b=[x+r,y,z],d=[X+r,Y,Z],e=[X-r,Y,Z];
   if(Math.abs(X-x)>Math.abs(Y-y)+Math.abs(Z-z)){
     a=[x,y-r,z];b=[x,y+r,z];d=[X,Y+r,Z];e=[X,Y-r,Z];
   }
   quad(a,b,d,e,col,0,g);
   quad([x,y,z-r],[x,y,z+r],[X,Y,Z+r],[X,Y,Z-r],col,0,g*.84);
 }
 function dab(x,y,z,s,h,col,w=0,ground=false,g=1){
   let dx=R(-.46,.46)*s;
   if(ground)quad([x-s,y,z],[x+dx,y,z-h],[x+s,y,z-.2*h],[x-dx,y,z+h],col,w,g);
   else quad([x-s,y,z],[x+dx,y+h*.8,z],[x+s,y+h*.33,z],[x-dx,y-h*.57,z+.03],col,w,g);
 }
 function leaf(x,y,z,size,bloom){
   let col=pick(['#527555','#65895f','#869054','#315a5b','#72934e']);
   dab(x,y-.02,z,size*1.36,size*1.12,'#294e60',-.008,true);
   for(let j=0;j<9;j++){
     let a=j*.662,b=a+.69;
     tri([x,y,z],[x+size*Math.sin(a),y+.01,z+size*Math.cos(a)],[x+size*Math.sin(b),y+.01,z+size*Math.cos(b)],col,-.012,R(.84,1.23));
   }
   dab(x,y+.019,z+.012,size*.74,size*.29,'#a6b769',-.015,true);
   if(!bloom)return;
   for(let j=0;j<22;j++){
    let a=j*2.4,w=size*.19;
    tri([x-w,y+.02,z],[x+w,y+.021,z],[x+Math.sin(a)*size*.6,y+R(.26,.67)*size,z+Math.cos(a)*size*.53],pick(['#bd68a2','#eb9fcc','#ffdddf','#fcfff7','#eadbea']),-.017);
   }
   dab(x,y+.34*size,z+size*.22,size*.17,.047,'#ffc254');
 }
 function clump(x,y,z,s,shade=1){
   for(let j=0;j<93;j++){
     const a=random()*6.28,q=Math.sqrt(random()),h=Math.sin(a)*q;
     dab(x+s*Math.cos(a)*q,y+s*.81*h,z+R(-.63,.63)*s,s*R(.09,.32),s*R(.095,.23),pick(h>.2?[p[2],p[4],p[5],'#798448']:[p[0],p[3],p[4],p[3]]),.055,false,shade*(.89+h*.21)*R(.83,1.14));
   }
 }
 function tree(x,z,side){
   const h=R(4.9,7.8),lean=-side*R(.2,1.8);
   for(let l=0;l<10;l++){
     let off=R(-.28,.28);rod(x+off,-.1,z,x+lean+off*.59,h,z,.066,pick(['#322e2b','#46362e','#614d3e','#354133','#272733']));
   }
   for(let j=0;j<7;j++){
     let x2=x+lean+R(-3.1,3.1),y=h+R(-1,1.3),z2=z+R(-1.8,1.8);
     rod(x+lean*.42,h*.43,z,x2,y,z2,.085,'#392f2c');
     clump(x2,y,z2,R(1.6,2.45),R(.78,1.08));
   }
 }
 if(i===0||i===4)shore(i,start,{tri,quad,rod,dab,pick,R});
 for(let j=0;j<500;j++){
   let d=start+R(0,20),x=path(d)+R(-12,12);
   if(i===0&&x<path(d)+2.25)continue;
   dab(x,i===0?-.546:R(.003,.019),-d,R(.033,.48),R(.024,.127),pick(p),i===0||i===4?-.016:0,true,R(.86,1.33));
 }
 for(let side of [-1,1]){
   const home=path(start+10);
   if(i===1){
     // Short spans keep the near plane from cutting long platform triangles.
     for(let j=0;j<40;j++){
       let z=-start-.5*j;
       for(let k=0;k<3;k++){
         let x=side*3.86*k/3,X=side*3.86*(k+1)/3;
         quad([x,.03,z],[X,.03,z],[X,.03,z-.5],[x,.03,z-.5],'#8d8274',-12);
       }
       quad([side*3.73,.035,z],[side*3.73,.035,z-.5],[side*3.86,.035,z-.5],[side*3.86,.035,z],'#e0c596',-12);
     }
     for(let j=0;j<2;j++){
       const z=-start-j*10,x=side*5.4;
       for(let m of [-1,1])rod(x+.13*m,0,z,x+.13*m,6,z,.085,'#302e34');
       for(let h=.1;h<6;h+=.41)rod(x-.13,h,z,x+.13,h+.38,z,.03,'#574639');
       rod(x,5.96,z,0,8.6,z,.139,'#2d3137');rod(x,4,z,x*.42,7.54,z,.086,'#454043');
       rod(x,5.85,z,0,5.85,z,.041,'#293239');rod(x,5.85,z,x,5.85,z-10,.13,'#282d38');
       for(let m=1;m<7;m++){
        let a=m/7,b=(m+1)/7,y=8.59-a*2.61;
        rod(a*x,5.85,z,a*x,y,z,.025,'#373939');rod(a*x,5.85,z,b*x,y-.33,z,.024,'#333842');
        rod(a*x,y,z,a*x,y,z-10,.036,'#544d48');
       }
       rod(x,4.36,z,x-side*.95,4.36,z,.032,'#292c34');rod(x-side*.94,4.39,z,x-side*.94,3.61,z,.02,'#242532');
       dab(x-side*.94,3.54,z,.183,.264,'#ffc27a');dab(x-side*.94,3.77,z,.23,.085,'#493731');
     }
     for(let x of [4.5,6.2,8.8,10.5]){
       rod(x*side,.065,-start,x*side,.065,-start-20,.045,'#39373b');
       rod(x*side,.090,-start,x*side,.090,-start-20,.024,'#cca775');
     }
     for(let t=0;t<24;t++){let z=-start-t*.84;rod(side*3.94,.04,z,side*6.72,.04,z,.07,'#584133')}
     if((n+(side===1?2:0))%4<3){
       let x=side*7.3,z=-start;
       for(let a=0;a<2;a++){
        let b=z-10*a,X=x-side*1.34;
        for(let t=0;t<10;t++){
          const z0=b-.97*t;
          quad([X,.67,z0],[X,3.67,z0],[X,3.67,z0-.97],[X,.67,z0-.97],'#4d4743');
          quad([X+side*.18,.39,z0],[X+side*.18,.69,z0],[X+side*.18,.69,z0-.97],[X+side*.18,.39,z0-.97],'#323338');
        }
        for(let z0 of [b-1.2,b-2.2,b-7.5,b-8.5]){
          const axle=X+side*.25;
          for(let k=0;k<14;k++){
            const rim=a=>[axle,.47+.41*Math.sin(a),z0+.41*Math.cos(a)];
            tri([axle,.47,z0],rim(k*.449),rim((k+1)*.449),'#282b32');
          }
        }
        quad([X,.4,b],[X,3.67,b],[X+side*2.68,3.67,b],[X+side*2.68,.4,b],'#34383d');
        for(let m of [.4,2.27])rod(X+side*m,.42,b+.09,X+side*m,3.59,b+.09,.054,'#806856');
        for(let h of [.57,3.55])rod(X,h,b+.09,X+side*2.68,h,b+.09,.065,'#826f58');
        for(let h of [1.1,1.38,2,3.24,3.61])rod(X-.04*side,h,b,X-.04*side,h,b-9.7,.031,'#816542');
        rod(X,1.7,b,X,1.7,b-9.7,.046,'#c18a53');
        for(let h=0;h<8;h++){
         let t=b-.22-1.16*h,q=X-side*.04;
         rod(q,1.6,t+.135,q,3.49,t+.135,.054,'#382d30');
         quad([q,2,t],[q,3.18,t],[q,3.18,t-.84],[q,2,t-.84],pick(['#8190a0','#ccb178','#988978']));
        }
       }
     }
   }
   if(i===2||i===3){
     if(i===2){
      for(let j=0;j<3;j++)tree(path(start+j*7)+side*R(5.25,7.6),-start-j*7,side);
      for(let j=0;j<14;j++)clump(path(start+j*1.4)+side*R(5.4,7),.84,-start-j*1.4,R(.64,1.42));
     }
     const flower=i===2?['#ffecc9','#efeaf7','#f59189','#f9b8bc','#f5e3d7']:['#f3331b','#cd3526','#eb5232','#eeb627','#ffdb49','#f4eed0'];
     for(let j=0;j<1740;j++){
       let d=start+R(0,20),z=-d,t=R(3.76,12),x=path(d)+side*t,h=R(.14,.84)+(t-4)*.103,b=R(.05,.45)*.62;
       tri([x-.079,-.05,z],[x+.081,0,z],[x+b,h,z+.08],pick(p),R(.065,.176),R(.78,1.26));
       if(random()<.21){
         let s=R(.033,.114),f=pick(flower);
         dab(x+b,h,z,s,s,f,.13);dab(x+b+s*.4,h+.027,z,s*.75,s*.48,'#ffe28e',.13);
       }
     }
   }
   if(i===4){
    for(let j=0;j<11;j++){
     let d=start+R(.2,19.8),x=path(d)+side*R(3.3,10);
     for(let k=0;k<10;k++)leaf(x+R(-1.9,1.9),R(.033,.082),-d+R(-1.55,1.55),R(.135,.475),k<2);
    }
    if(n>80&&n%3===1)for(let j=0;j<84;j++){
      let x=home+side*R(3.8,8.8),z=-start+R(-1,1),h=R(1.32,5.7);
      for(let k=0;k<30;k++)dab(x+.16*Math.cos(k*.12),h+k*.19,z,.092,.19,pick(['#587950','#5e7e50','#a3ac65','#51785b']),.19);
    }
   }
 }
 const geo=new THREE.BufferGeometry();
 for(const [key,ar,m] of [['position',v,3],['color',c,3],['breeze',wind,1]])geo.setAttribute(key,new THREE.Float32BufferAttribute(ar,m));
 return geo;
}
