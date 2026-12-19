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
varying vec3 tint; varying float dist;
uniform float tm;
void main(){
 vec3 p=position;
 p.x+=breeze*(sin(tm*1.45+p.z*.45)+.3*sin(tm*.9+p.x*2.));
 if(breeze<0.)p.y+=breeze*sin(p.z*2.8+tm);
 vec4 mv=modelViewMatrix*vec4(p,1.);
 dist=-mv.z;tint=color;
 gl_Position=projectionMatrix*mv;
}`;
const terrainFrag=`
varying vec3 tint; varying float dist;
uniform sampler2D sky;
uniform vec2 res;
uniform float visibility;
void main(){
 vec3 mist=texture2D(sky,gl_FragCoord.xy/res).rgb;
 float amount=smoothstep(.05,1.1,dist)*(1.-smoothstep(8.,55.,dist))*visibility;
 gl_FragColor=vec4(mix(mist,tint,amount),1.);
}`;
function terrainChunk(n){
 const start=20*n,i=clamp(Math.floor(start/lengthOfWork),0,4),p=palettes[i];
 const random=seeded(n+745),R=(a,b)=>lerp(a,b,random()),pick=a=>a[Math.floor(random()*a.length)];
 const v=[],c=[],wind=[],colors={};
 function tri(a,b,d,col,w=0,g=1){
   v.push(...a,...b,...d);let rgb=colors[col]||(colors[col]=new THREE.Color(col).toArray());
   for(let k=0;k<3;k++)c.push(rgb[0]*g,rgb[1]*g,rgb[2]*g);
   wind.push(0,w,w);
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
 function craft(x,z,f){
   const s=f*R(.73,1.3),hull='#233943';
   for(let j=0;j<10;j++){
     let y=.055+j*.047;
     dab(x,.02,z+R(-.85,1),R(.48,1.8),.15,pick(['#354956','#38556a','#425869']),-.018,true);
     quad([x-s*(1.27+y),y+.11,z-.27],[x,y,z+.34],[x,y+.068,z+.34],[x-s*(1.3+y),y+.18,z-.27],j===9?'#db9460':hull,-.03,R(.85,1.2));
     quad([x,y,z+.34],[x+s*(1.19+y),y+.16,z],[x+s*(1.26+y),y+.21,z],[x,y+.067,z+.34],j===9?'#b88c6d':'#2b4556',-.03);
   }
   if(random()<.48){
     rod(x,.54,z,x+.1,4.42,z,.03,hull);
     tri([x+.12,4.05,z],[x+.14,.87,z],[x+s*1.25,1.04,z],'#dfcbb3',.052);
     tri([x+.02,3.86,z],[x-.04,1.18,z],[x-s*.81,1.32,z],'#afa299',.07);
   }else{
    for(let h=0;h<2;h++){
     let a=x+s*(h*.89-.5);
     dab(a,.96,z,.21,.68,hull,-.02);dab(a+.025,1.51,z,.12,.2,hull,-.02);dab(a,1.59,z,.18,.055,'#313b47');
     rod(a,1.12,z,a+.93,.044,z+.86,.019,'#3b3938');
    }
   }
 }
 for(let j=0;j<500;j++){
   let d=start+R(0,20),x=path(d)+R(-12,12);
   dab(x,R(.003,.019),-d,R(.033,.48),R(.024,.127),pick(p),i===0||i===4?-.016:0,true,R(.86,1.33));
 }
 for(let side of [-1,1]){
   const home=path(start+10);
   if(i===0){
     craft(home+side*R(6.7,12),-start-R(1,17),side);
     if(n%4!==1)for(let t=0;t<2;t++){
       let x=home+side*(5.1+t*.45),z=-start-5.4;
       rod(x,-.1,z,x+.03,1.28-t*.34,z,.11,'#463e38');dab(x,1.29-t*.34,z,.132,.066,'#c0a788');
       for(let j=0;j<4;j++)rod(x-.13,.78+j*.045,z+.126,x+.12,.78+j*.045,z+.126,.022,'#af835e');
     }
     for(let j=0;j<6;j++){
       let x=home+side*R(16,27),z=-start-R(0,20);
       rod(x,0,z,x,R(6,14),z,.035,'#3f5055');rod(x-2.1,4,z,x+1.9,4,z,.045,'#36474c');
       quad([x-3.8,.1,z],[x+3.8,.1,z],[x+4.7,1.21,z],[x-4.7,1.38,z],'#415563');
       rod(x-4,1.23,z,x,6,z,.022,'#364858');rod(x+3.93,1.23,z,x,8,z,.022,'#364858');
     }
   }
   if(i===1){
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
     for(let x of [4.5,6.2,8.8,10.5,1.04]){
       rod(x*side,.065,-start,x*side,.065,-start-20,.045,'#39373b');
       rod(x*side,.090,-start,x*side,.090,-start-20,.024,'#cca775');
     }
     for(let t=0;t<24;t++){let z=-start-t*.84;rod(side*.04,.04,z,side*1.4,.04,z,.07,'#584133')}
     if((n+(side===1?2:0))%4<3){
       let x=side*7.3,z=-start;
       for(let a=0;a<2;a++){
        let b=z-10*a,X=x-side*1.34;
        quad([X,.4,b],[X,3.67,b],[X,3.67,b-9.7],[X,.4,b-9.7],'#4d4743');
        quad([X,.4,b],[X,3.67,b],[X+side*2.68,3.67,b],[X+side*2.68,.4,b],'#34383d');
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