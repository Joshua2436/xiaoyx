(()=>{
'use strict';
const R=Math.round, I=Math.floor, {min,max,abs,sin,cos,sqrt,PI}=Math, TAU=2*PI;
function clamp(x,l=0,h=1){return min(h,max(l,x))}
function lerp(a,b,p){return a+(b-a)*p}
function ease(p){return p*p*(3-2*p)}
function rng(seed){return function(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
function buffer(w,h){
 const c=document.createElement('canvas');c.width=R(w);c.height=R(h);
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;return g
}
function box(g,c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
function line(g,c,x,y,X,Y,d=1){
 const n=max(1,Math.ceil(max(abs(X-x),abs(Y-y))));g.fillStyle=c;
 for(let i=0;i<=n;i++){let p=i/n;g.fillRect(R(lerp(x,X,p)),R(lerp(y,Y,p)),d,d)}
}
function poly(g,c,a){
 let b=1e4,t=-1e4;for(let i=1;i<a.length;i+=2){b=min(b,a[i]);t=max(t,a[i])}
 g.fillStyle=c;
 for(let y=Math.ceil(b);y<t;y++){
  let cuts=[];
  for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
   let y0=a[j+1],y1=a[i+1];
   if((y<y0)!=(y<y1))cuts.push(R(a[j]+(y-y0)*(a[i]-a[j])/(y1-y0)))
  }
  cuts.sort((a,b)=>a-b);
  for(let i=0;i<cuts.length;i+=2)g.fillRect(cuts[i],y,cuts[i+1]-cuts[i],1)
 }
}
function oval(g,c,x,y,w,h){
 g.fillStyle=c;
 for(let j=-R(h);j<=R(h);j++){let s=R(w*sqrt(max(0,1-(j/(h+.2))**2)));g.fillRect(R(x)-s,R(y)+j,s*2+1,1)}
}
function glow(g,x,y,w,h,color,density=1){
 g.save();g.translate(x,y);g.scale(w,h);
 let grad=g.createRadialGradient(0,0,0,0,0,1);
 grad.addColorStop(0,'rgba('+color+','+density+')');grad.addColorStop(.43,'rgba('+color+','+density*.43+')');grad.addColorStop(1,'rgba('+color+',0)');
 g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
}
function gradient(g,from,to,colors){
 let grad=g.createLinearGradient(0,from,0,to);
 for(let i=0;i<colors.length;i++)grad.addColorStop(i/(colors.length-1),colors[i]);
 box(g,grad,0,from,g.canvas.width,to-from)
}
function shapeScene(width,height){
 let ratio=width/height, H=R(360+clamp((1.38-ratio)/.86)*100), W=max(R(H*ratio),235);
 if(ratio<235/H) H=min(630,R(W/ratio));
 let cx=I(W/2),compact=clamp((1.35-ratio)/.8),cy=R(H*(.737-.09*compact)),base=R(H*(.515-.176*compact));
 let heroScale=lerp(1.09,min(1.14,W/239),compact),pitch=lerp(1,clamp(H/360,1.10,1.56),compact);
 return {W,H,cx,cy,base,compact,heroScale,pitch,
  cottageX:cx-R(min(W*.287,216)), cottageY:base+4, cottageScale:min(1.1,.39+W/970),
  moonX:cx+R(min(W*(.165+.021*compact),103)),moonY:R(H*(.191+.025*compact)),
  rackX:cx+R(min(W*.355,248)),rackY:R(H*(.675-.306*compact)),rackScale:1-.5*compact,
  fireX:cx-R(min(W*.335,157)),fireY:R(H*(.755-.278*compact)),fireScale:1.18-.32*compact}
}

;
// End grain, bark and fissures use the same seed for both halves of each round.
const skinTones=[
 [0x1b1923,0x2e2428,0x403331,0x53423b,0x685449,0x806959,0x98816c,0xb19a80,0xcab198,0xe4c5a0,0xffdda8],
 [0x211d25,0x352d31,0x504443,0x746967,0x8d8281,0xa79e98,0xbeb7ad,0xd6cdc0,0xe6dccc,0xf5ecd8,0xfff7e3],
 [0x211923,0x38232a,0x502f2e,0x684034,0x825041,0x985f49,0xb67352,0xd08d69,0xe7a879,0xf3c995,0xffe0ac],
 [0x1a1721,0x2b2228,0x403335,0x53433e,0x66564b,0x786755,0x947c62,0xb19374,0xcfa878,0xe3bb87,0xffdda9]
];
const endTones=[
 [0x503831,0x754d37,0x906349,0xac7854,0xc28f63,0xd3a475,0xdfb783,0xecce96,0xf6dba8,0xffe6ba],
 [0x534137,0x7c5640,0x977559,0xae8c6a,0xc3a47e,0xd5b98e,0xe4cba3,0xecd8b2,0xf8e7c0,0xffedce],
 [0x56302c,0x774031,0x985643,0xb56f50,0xc5845e,0xd79c76,0xe1b086,0xeac799,0xf5d6a5,0xffe6bc],
 [0x4e3531,0x6a4234,0x875d40,0xa17451,0xb8885e,0xc99e70,0xdab381,0xe6c492,0xf4d6a5,0xffe4b2]
];
function timberSkins(index,kind,w,h,d){
 const rand=rng(1031+index*17681),birch=kind===1,elm=kind===3;
 const n=4*R(w*PI/2),skin=skinTones[kind],end=endTones[kind];
 const tones=new Float32Array(n*h),relief=new Float32Array(n*h),limbs=[];
 const at=(u,y)=>R(y)*n+(R(u)+n)%n;
 function streak(u,y,len,slant,tone){
  for(let i=0;i<len;i++){
   let v=R(y+i*slant);
   if(v>=0&&v<h)tones[at(u+i,v)]=tone
  }
 }
 if(birch){
  for(let y=0;y<h;y++)for(let u=0;u<n;u++){
   const a=u*TAU/n;
   tones[at(u,y)]=7.92+.29*sin(a*13+y*.11)+.23*sin(.32*y+.62*sin(a*7))+.48*(rand()-.5)
  }
  // Small lenticels and flaking paper, in broken horizontal groups.
  for(let i=0;i<n*.94;i++){
   let x=rand()*n,y=I(rand()*(h-3)),len=2+I(rand()**2*10),s=rand()*.23-.115;
   streak(x,y+1,len,s,8.8);
   streak(x,y,len,s,rand()<.32?1.8:3.7+rand()*1.85);
   if(len>=7)streak(x+2,y+2,len*.56,s,3+rand()*2.6)
  }
  for(let side of [0,1])for(let [u,v,size] of [[-.31,.19,11],[.25,.22,6],[.04,.48,9],[-.24,.76,6],[.34,.85,9]]){
   let x=n*(.25+side*.5+u*.5)+(rand()-.5)*13,y=h*v+(rand()-.5)*9;
   for(let i=0;i<41;i++){
    let f=(rand()-.5)*2,z=f*size,k=R(y+(rand()-.5)*(1-abs(f)*.76)*10+.12*z);
    let len=1+I(rand()*5);
    if(i%5===0)streak(x+z,k-1,len,.15,9);
    streak(x+z,k,len,-.1,rand()<.67?1.1:3.6)
   }
  }
 }else{
  // Staggered bark plates. The longest grooves wind along the fibres;
  // broken shorter cracks join them without repeating across the trunk.
  const count=R(n/[10.6,1,6,5.5][kind]),cell=n/count,grooves=[];
  for(let k=0;k<count;k++){
   const a=rand()*6.28,b=rand()*6.28,edge=k*cell+(rand()-.5)*cell*.44;
   const steps=new Int16Array(h);
   for(let y=0;y<h;y++){
    const wave=elm?2.4*sin(y*.179+k*.38)+1.8*cos(.085*y-k*.65):.91*sin(.16*y+a);
    steps[y]=R(edge+wave+.7*cos(y*.39+b)+.48*(rand()-.5))
   }
   grooves.push(steps)
  }
  for(let k=0;k<count;k++){
   let run=-I(rand()*13);
   while(run<h){
    let span=I(14+rand()*[25,0,37,49][kind]),tone=3.85+(rand()-.5)*2.15;
    let slant=(rand()-.5)*11,off=rand()*5;
    for(let y=max(0,run);y<min(h,run+span);y++){
     let start=grooves[k][y],stop=grooves[(k+1)%count][y]+(k===count-1?n:0);
     for(let u=start;u<stop;u++){
      const t=(u-start)/max(1,stop-start),v=(y-run+slant*t+1.6*sin(t*6+off)+span)%span;
      let gap=kind===0&&t<.175&&v>4&&v<span*.81;
      let groove=gap||t===0||v<1.1,lip=u===start+1||t<.24&&t>=.16||v<2;
      let ridge=.58*sin((u-start)*1.75+.21*y)+.32*cos(t*11+.07*y);
      tones[at(u,y)]=groove ? .2 : lip?tone+1.54:tone+ridge-1.26*t+.84*(rand()-.48)
     }
    }
    run+=span
   }
  }
  for(let i=0;i<n*1.02;i++){
   let u=I(rand()*n),v=I(rand()*h),len=I(2+rand()**2*17),lean=rand()-.5;
   for(let j=0;j<len&&v+j<h;j++){
    let key=at(u+lean*j*.46+sin(j*.55)*.68,v+j);
    tones[key]+=i%3===0?1.18:-1.63
   }
  }
 }
 // Fibres bow around the callus and frame a recessed, weathered cut branch.
 function knot(u,v,rx,ry){
  const skew=(rand()-.5)*.55,a=rand()*TAU;
  limbs.push({x:-w*cos(u*TAU/n),z:w*sin(u*TAU/n),y:v,rx,ry});
  for(let y=max(0,I(v-ry*2));y<min(h,v+ry*2);y++){
   let j=(y-v)/ry;
   for(let i=-rx*2;i<=rx*2;i++){
    let dx=i/rx-skew*j,k=at(u+i,y);
    let f=sqrt(dx*dx+j*j)+sin(j*6+a)*.066+cos(dx*7-a)*.047;
    if(f>1.8)continue;
    let lit=clamp(.34-dx-j*.72,-1,1),v0=tones[k];
    if(f>1.12){
     const bend=R(3.6*(1.8-f)*Math.sign(dx));
     relief[k]=tones[at(u+i-bend,y)]-v0+lit*.6;
    }else{
     let c=f>.99 ? .6 : f>.81 ? 4+lit*2.7 : f>.68 ? 1 : f>.56 ? 3.4+lit : f>.42 ? 1.3 : elm?8.7:2.4;
     if(f<.23)c=elm?6.5:.52;
     relief[k]=c+(rand()-.5)*1.21-v0
    }
   }
  }
 }
 for(let face of [0,1]){
  const knots=elm?[[-.29,.25,6,9],[.083,.65,9,12],[.22,.51,6,8],[-.16,.75,6,9],[.35,.18,4,6]]:
    birch?[[-.055,.76,4,5]]:kind===2?[[.16,.27,3,5],[-.24,.70,4,7]]:[[-.23,.60,3,5]];
  for(let [x,y,rx,ry] of knots){
   const X=face?-x*.9:x;
   knot(R(n*(.25+.5*face+.5*X)+(rand()-.5)*11),R(h*y+rand()*6-3),rx,ry)
  }
 }
 const out=Array.from({length:3},()=>({data:new Uint8ClampedArray(112*128*4)}));
 function pixel(data,x,y,palette,tone,warm=0){
  const rgb=palette[clamp(R(tone),0,palette.length-1)],i=4*((y+22)*112+x+56);
  data[i]=(rgb>>16)+warm*13;data[i+1]=((rgb>>8)&255)+warm*3;
  data[i+2]=(rgb&255)-warm*10;data[i+3]=255
 }
 for(let x=-w;x<=w;x++){
  const s=x/w,t=Math.asin(clamp(x/(w-1),-1,1)),a=R(n*(.25+t/TAU));
  const z=R(d*sqrt(max(0,1-s*s))),rim=abs(x)>w-3;
  for(let side=0;side<2;side++){
   const u=side?(n-a)%n:a;
   for(let y=-1;y<=h+2;y++){
    let key=at(u,clamp(y,0,h-1));
    let light=-s*1.8-1.15*s*s+.35-.88*(y/h)**3;
    let shade=tones[key]+relief[key]+light;
    if(rim)shade+=x>0 ? .7 : 1.1;
    if(y>=h||abs(x)===w)shade=min(y===h&&birch?3:1.3,shade);
    pixel(out[side].data,x,z+y,skin,shade,-s)
   }
  }
 }
 const zones=paintEndGrain(out,w,d,kind,rand,pixel,skin,end);
 const [source,rear,foot]=out.map(im=>({width:112,height:128,data:new Uint32Array(im.data.buffer)}));
 return {source,rear,foot,limbs,zones}
}
function paintEndGrain(out,w,d,kind,r,pixel,skin,end){
 const ox=(r()<.5?-1:1)*(.086+r()*.102),oy=(r()-.5)*.28,phase=r()*TAU;
 const coat=[.092,.04,.068,.10][kind],core=[.55,.27,.51,.64][kind];
 const rings=[0,.101,.223,.348,.407,.512,.663,.763,.814,.946,1.04,1.20].map(a=>a+.04*(r()-.5));
 const checks=Array.from({length:8},(_,i)=>[i*TAU/8+r()*.46,.58+r()*.34]);
 for(let side=0;side<3;side++){
  const base=side===2,sign=side===1?-1:1,data=out[side].data;
  for(let x=-w;x<=w;x++){
   const u=x/w,z=R(d*sqrt(1-u*u));
   for(let j=-z;j<=z;j++){
    if(side===1&&abs(x)>=w-1){
     const k=((22+j)*112+56+x)*4;
     data.set(out[0].data.subarray(k,k+4),k);continue
    }
    const v=j*sign/d,X=u-ox+(base?.05:0),Z=v-oy-(base?.05:0);
    let rad=sqrt(u*u+v*v),a=Math.atan2(v,u);
    const radius=sqrt(X*X+Z*Z),angle=Math.atan2(Z,X);
    const edge=rad+coat*(1+.18*sin(a*11+phase)+.16*cos(a*29))+.015*sin(x*2+j*5);
    const growth=radius*(1+.034*sin(angle*3+phase)+.026*cos(5*angle+radius*7)+.014*sin(11*angle+phase));
    let lit=.41-.86*u-.23*v+(base?-.48:0);
    const jitter=.61*(r()-.5)+.21*sin(u*61+v*14);
    if(edge>=1||abs(j)===z&&kind!==1){
     let c=3.5+lit*1.75+1.7*sin(a*36)+jitter;
     if(abs(j)===z)c+=j>0?-2:1;
     pixel(data,x,j,skin,c,-u);continue
    }
    let tone=(edge>.96?7.5:growth>core?6.64:growth>core*.78?5.08:4.58)+lit+jitter;
    for(let i=1;i<rings.length;i++){
     let diff=growth-rings[i];
     if(abs(diff)<.018)tone-=i%3===0?1.9:1.25;
     if(diff>=.018&&diff<.036)tone+=.36
    }
    if(growth<.057)tone=2.26+jitter;
    for(let [axis,inner] of checks){
     if(edge<inner||edge>.988)continue;
     let along=u*cos(axis)+v*sin(axis),cross=u*sin(axis)-v*cos(axis);
     if(along>0&&abs(cross+.017*sin(rad*28+axis))<.018)tone-=3.8
    }
    pixel(data,x,j,end,tone,-u)
   }
  }
 }
 return {ox,oy,phase,core,coat,rings}
}
function makeTimber(index){
 let r=rng(123+index*461),kind=[0,1,2,0,3,1,2,0,1,3,0,2][index%12];
 let w=[40,36,43,46][kind]+I(r()*4),h=[70,74,69,71][kind]+I(r()*5),d=R(w*.38);
 return {w,h,d,kind,index,left:-w,right:w,name:['松木','白桦木','红枫木','榆木疙瘩'][kind],
  density:[1,1.18,1.31,1.49][kind],resistance:kind===3 ? .98 : [.24,.29,.52][kind]*(w/42)**.48,grain:woodGrain(index,kind),...timberSkins(index,kind,w,h,d)}
}

// A fixed fibre field through one round. The same material coordinate
// gives the same point on both halves and after restoring a saved cut.
function woodGrain(index,kind){
 const r=rng(92483+index*70967);
 function field(n){
  const v=Array.from({length:n},()=>r()*2-1);
  return t=>{
   const u=clamp(t)*(n-1),i=min(n-2,I(u));
   return lerp(v[i],v[i+1],u-i)
  }
 }
 return {bow:field(7),tear:field(24),ridges:field(19),fuzz:field(49),
  branch:field(13),cross:field(29),twist:r()*TAU,dir:r()<.5?-1:1,
  knee:.34+r()*.34,rough:[1,.74,1.04,1.23][kind],bias:.055+.04*r(),
  flank:field(17),swell:field(9),lean:r()-.5}
}
// x is the blade line, u runs from the back (-1) to the front (+1).
// A long deflection around a knot is broken up by shorter fibre bundles.
// Mapping to the circle again keeps the bark on the original cylinder.
// The blade enters at the aimed point. On an outside cut the split
// runs out towards the bark, leaving a wedge with a narrow heel.
// Apply one continuous map to the billet and its matching remainder.
function rakeX(log,x,t){
 if(!(log.bevel&(x<0?1:2)))return x;
 const q=abs(x)/log.w;
 return x+Math.sign(x)*(log.w-abs(x))*clamp((q-.12)/.23)*.88*t
}
function splitPoint(log,x,u,y,material=false){
 x=rakeX(log,x,y/log.h);
 const {w,h,grain:g}=log,t=y/h,f=(1+u)/2;
 const edge=min(1,(w-abs(x))/9),k=t-g.knee+.09*u+.002*x;
 const sweep=(g.bow(t)-g.bow(0))*1.65+g.tear(t)*.84;
 const knot=(1-abs(clamp(k/.175,-1,1)))**2;
 const slip=clamp(k*41,-1,1)-clamp((k-.13)*12,-1,1);
 const across=g.ridges(f)*1.45+g.fuzz(f)*.72+u*(1.18*sin(g.twist+x*.084+t*4));
 const bend=(sweep+g.dir*(3.34*knot+slip*.87)+1.08*u*sin(10*t+.062*x+g.twist));
 const shift=across*(.88+.29*abs(u))+bend*min(1,t*5)+g.cross(f)*.69;
 // Runout follows the grain on both banks. Taper it at the perimeter
 // so even narrow recuts preserve the same cylindrical bark.
 const runout=(1-(x/w)**2)*(u*(3.4+3.8*g.lean)*g.dir+t*(6.6*g.lean+1.9*g.dir));
 const X=x+runout+edge*g.rough*clamp(shift,-4.8,4.8)*(.68+.32*clamp((h-y)/7));
 const radius=sqrt(max(0,w*w-X*X));
 const Z=u*radius+(1-u*u)*min(1,radius/12)*g.rough*
   (g.cross((x/w+1)/2)*2.2+g.branch(t)*1.24+sin(g.twist+x*.127+t*5)*.91);
 // Warp the entire material volume, including the two end caps. Keep
 // unbent coordinates for UVs and use exactly the same transform on
 // either bank of each split, even after the billet is subdivided.
 const U=X/w,V=Z/w,r2=U*U+V*V;
 const wav=g.twist+2.7*t;
 const drift=g.rough*(1.55*sin(t*PI)*g.dir+2.1*g.lean*t+.68*g.bow(t));
 const taper=(t-.46)*.045+.014*g.swell(t);
 const burl=(.022*sin(6.3*U+wav+2*V)+.015*cos(8.5*V-wav)
             +.017*g.flank(.5+.49*U+.025*t))*r2*g.rough;
 const P=drift+X*(1+taper+burl-.021*V)+Z*.036*g.dir;
 const Q=Z*(.965+taper+burl+.044*U)+1.1*g.branch(t)+X*.038*g.dir;
 return material?[P,y,Q,X,Z]:[P,y,Q]
}
// Area and first moment of a circular segment. The radius, length and
// density are common to all pieces, so their area ratio is their mass ratio.
function section(log,left,right){
 if(!log.bevel)return sliceArea(log,left,right);
 // Integrate the changing circular segments along the slanted fracture.
 let mass=0,moment=0;
 for(let i=0;i<12;i++){
  const t=(i+.5)/12,part=sliceArea(log,rakeX(log,left,t),rakeX(log,right,t));
  mass+=part.mass;moment+=part.cx*part.mass
 }
 return {mass:mass/12,cx:moment/mass}
}
function sliceArea(log,left,right){
 let a=Math.acos(clamp(right/log.w,-1,1)),b=Math.acos(clamp(left/log.w,-1,1));
 let area=b-a+cos(a)*sin(a)-cos(b)*sin(b);
 return {a,b,mass:area/PI,cx:log.w*2*(sin(b)**3-sin(a)**3)/(3*area)}
}
function slab(log,left,right,side){
 const {mass,cx}=section(log,left,right);
 return {log,left,right,side,cx,mass,cz:0}
}
function chooseCut(log,x){
 const {left,right,w}=log,mid=(left+right)/2,span=right-left;
 const margin=min(span*.37,max(7,R(w*.19)));
 let hit=x==null?mid:R(clamp(x,left+margin,right-margin));
 let a=sliceArea(log,left,hit).mass,b=sliceArea(log,hit,right).mass;
 let side=span>w*.72&&min(a,b)<.35*(a+b)?(a<b?-1:1):0;
 return {hit,side,local:hit,offset:0,parent:null,mass:a+b}
}

;
// Four sectors keep their original centre of mass. A longitudinal split
// and a transverse split intersect on the very same warped grain line.
function quarterSections(log,hit){
 const {w,index}=log,parts=[],seed=rng(513+index*197);
 const split=clamp(hit,-w+1,w-1);
 for(let front of [-1,1])for(let side of [-1,1]){
  const l=side<0?-w:split,r=side<0?split:w;
  const {cx,mass}=section(log,l,r);
  const cz=front*((r-l)-(r**3-l**3)/(3*w*w))/(PI*mass);
  // Send the near wedge towards the snow in front, and the far one
  // across the lip. Their projected silhouettes now part as well.
  const heading=(front>0?1.275:.405)+(seed()-.5)*.14;
  const nx=side*cos(heading),nz=front*sin(heading),arm=w-cx*nx-cz*nz;
  parts.push({quarter:true,log,side,front,left:l,right:r,mass:mass/2,
   cx,cz,nx,nz,arm,back:cx*nx+cz*nz-split*nx})
 }
 return parts
}

// Tapered flakes, the deep side of a torn ridge, and its sunlit lip.
// Both faces sample the same fibres from opposite sides of the break.
function grainImage(log,cut,dir){
 const {kind,h,w,index,zones,limbs}=log,width=2*w+1;
 const key=cut+','+dir,cache=log.faces||(log.faces=new Map());
 if(cache.has(key))return cache.get(key);
 const r=rng(index*73913+R((cut+61)*125)+8153);
 const height=h+1,data=new Uint32Array(width*height);
 const packed=rgb=>0xff000000|((rgb&255)<<16)|(rgb&0xff00)|(rgb>>16);
 const c=endTones[kind].map(packed),bark=skinTones[kind].map(packed);
 const tones=new Int8Array(width*height);
 function ink(tone,x,y,n=1){
  x=R(x);y=R(y);
  if(y<0||y>h)return;
  for(let k=max(0,x);k<min(width,x+n);k++)tones[y*width+k]=tone
 }
 const cross=cut>w,distance=cross?0:cut;
 const half=sqrt(max(1,w*w-distance*distance));
 // Project the largest branch crossing this plane from its scar back
 // toward the pith. Both banks expose the branch at the same depth.
 let knotX=w,knotY=h*log.grain.knee,knot=0;
 for(const limb of limbs){
  const d=cross?limb.z:limb.x,other=cross?limb.x:limb.z;
  let t=clamp(distance/(d||1),.17,.97);
  const width=limb.rx-abs(d*t-distance)*.65;
  if(width<=knot)continue;
  knot=width;knotX=R(w*(1+other*t/half));knotY=R(limb.y+(1-t)*h*.09)
 }
 const skew=3*(r()-.5);
 const drift=Array.from({length:h+1},(_,y)=>skew*y/h+log.grain.bow(y/h)*.85);
 function strand(x,y){
  const t=(y-knotY)/17,q=(x-knotX)/11;
  return x+drift[y]+clamp(q*4,-1,1)*knot*1.27*max(0,1-abs(t)*.85-abs(q)*.42)**2
 }
 for(let x=-4;x<=width+4;){
  let n=2+I(r()*6),tone=I(r()*3)-1,start=I(r()*h),sign=r()>.5?1:-1;
  for(let y=0;y<=h;y++){
   let X=R(strand(x,y)),l=R(strand(x+n,y));
   let v=clamp(tone+(y>start?sign:0),-1,1);
   ink(v,X,y,l-X+1);
   if(y<start||sign<0)ink(v-dir,X,y);
   if(y>start*.7)ink(v+dir,X+1,y)
  }
  x+=n
 }
 for(let j=0;j<width*1.17;j++){
  const x=r()*width,y=I(r()*h),len=7+I(r()*47),light=r()>.43;
  for(let i=0;i<len&&i+y<=h;i++){
   const X=strand(x,i+y)+i/len*(light?1:-1);
   ink((light?1:-1)*(j%4===0?2:1),X,i+y)
  }
 }
 if(knot>1.5){
  for(let j=0;j<4;j++){
   const tall=(1-j*.22)*min(10,1.6*knot);
   for(let y=-I(tall);y<=tall;y++){
    const span=R((1-j*.28)*.8*knot*sqrt(max(0,1-(y/tall)**2)));
    ink([-2,-4,0,-3][j],knotX+drift[knotY+y]-span,knotY+y,span*2+1)
   }
  }
  for(let i=0;i<6;i++)ink(-5,knotX+drift[knotY]-i/3,knotY-2+i)
 }
 for(let i=0;i<10;i++){
  const x=r()*width,len=3+r()*16;
  for(let j=0;j<len;j++){
   const y=i%2?j:h-j;
   ink(-3,x+j/len,y);
   if(j<len*.66)ink(2,x+1+j/len,y)
  }
 }
 // The pale sapwood, darker heart and narrow bark lip are continuous
 // with the cut ends. Colour and directional relief are separate.
 for(let x=0;x<width;x++){
  const u=x/w-1,m=cross?u:cut/w,n=cross?0:u*half/w;
  const edge=(1-sqrt(m*m+n*n))/zones.coat;
  for(let y=0;y<=h;y++){
   const i=y*width+x;
   if(edge<.68){
    const level=kind===1?5:2;
    data[i]=bark[clamp(R(level+tones[i]*.65+edge*3),1,9)];continue
   }
   const X=m-zones.ox+.05*y/h,Z=n-zones.oy-.05*y/h;
   const radius=sqrt(X*X+Z*Z);
   const base=radius>zones.core?7.3:radius>zones.core*.77?6.2:5.6;
   let tone=base+tones[i]*.83+.28*cos(radius*51+y*.034+zones.phase);
   if(edge<1)tone-=1.8;
   data[i]=c[clamp(R(tone),0,9)]
  }
 }
 // Evaluate relief across the *entire* seam rather than stretching the
 // same highlight sequence to the width of each successive offcut.
 const rise=[];
 for(let i=0;i<=24;i++){
  const u=i/12-1;
  rise.push(cross?splitPoint(log,w*u,0,h*.48)[2]:splitPoint(log,cut,u,h*.48)[0])
 }
 for(let x=0;x<width;x++){
  const i=min(23,I(x*12/w));
  const gain=1+clamp((rise[i+1]-rise[i])*dir*.09,-.22,.10);
  for(let offset=x;offset<data.length;offset+=width){
   const color=data[offset];
   data[offset]=0xff000000|(min(255,((color>>16)&255)*gain)<<16)|
    (min(255,((color>>8)&255)*gain)<<8)|min(255,(color&255)*gain)
  }
 }
 const result={data,width,height};cache.set(key,result);return result
}

// Construct each surface once in log coordinates. Shared perimeter samples
// keep the bark, rings and torn faces joined throughout the tumble.
function buildSection(p){
 const {log,left,right,front}=p,{h,w,d}=log;
 const a=front===1?0:-1,b=front===-1?0:1;
 // Clip the same circumferential lattice for every piece. Only columns
 // touching a new cut are subdivided, so bark detail stays registered.
 const lattice=[left];
 for(let j=-15;j<=15;j++){
  const x=w*sin(j*PI/32);
  if(x>left+.0001&&x<right-.0001)lattice.push(x)
 }
 lattice.push(right);
 const along=lattice.length-1,across=(b-a)*8,tall=18;
 const positions=[],patches=[],fibres=[];
 const original=log.source;
 function coord(t){
  const pos=t*along,i=min(along-1,I(pos));
  return lerp(lattice[i],lattice[i+1],pos-i)
 }
 function patch(cols,rows,texture,vertex,shade,winding){
  let start=positions.length/5;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const [x,y,z,u,v]=vertex(i/cols,j/rows);
   positions.push(x-p.cx,y-h/2,z-(p.cz||0),u,v)
  }
  patches.push({start,cols,rows,texture,shade,winding})
 }
 for(const end of [0,h]){
  patch(along,across,end?log.foot:original,(t,q)=>{
   const [X,Y,Z,m,n]=splitPoint(log,coord(t),lerp(a,b,q),end,true);
   return [X,Y,Z,56+m,22+n*d/w]
  },end?.81:1,end?-1:1)
 }
 for(const u of [a,b]){
  if(u===0)continue;
  patch(along,tall,u<0?log.rear:original,(t,q)=>{
   const [X,Y,Z,m]=splitPoint(log,coord(t),u,h*q,true);
   const col=clamp(m,1-w,w-1);
   return [X,Y,Z,56+col,22+Y+d*sqrt(1-(col/w)**2)]
  },u>0?1:.87,u)
 }
 function splitSurface(cut,dir,acrossLog){
  const material=grainImage(log,acrossLog?w+1:cut,dir);
  const sample=(t,y)=>acrossLog?splitPoint(log,coord(t),0,y):splitPoint(log,cut,lerp(a,b,t),y);
  const cols=acrossLog?along:across;
  patch(cols,tall,material,(t,q)=>{
   const [X,Y,Z]=sample(t,h*q);
   return [X,Y,Z,acrossLog?w+coord(t):w*(1+lerp(a,b,t)),Y]
  },dir<0?1.02:.9,acrossLog?dir:-dir);
  // Slivers remain rooted in the grain. Only their free tips peel away.
  const seed=R((cut+w+9)*271)+log.index*977+(acrossLog?81:0);
  const r=rng(seed*131+dir*1669);
  const count=acrossLog||front?8:15;
  for(let j=0;j<count;j++){
   const tornTip=j>3&&j<6;
   const t=j<4?(j%2?.015:.985):r();
   const start=tornTip?4+r()*6:h*(.08+.84*r());
   const end=tornTip?-1-r()*3.5:clamp(start+(r()<.52?-1:1)*(4+r()*12),0,h);
   const lift=(1.2+r()*3.6)*(tornTip?.55:j===1?1.65:j%4===0?1.29:1);
   const v=[];
   for(const [q,width] of [[0,0],[.47,.5],[1,1]]){
    const y=lerp(start,end,q),[x,,z]=sample(t,max(0,y));
    v.push(x-p.cx+(acrossLog?0:dir*lift*width),y-h/2,z-(p.cz||0)+(acrossLog?dir*lift*width:0))
   }
   fibres.push(v)
  }
 }
 if(left>-w)splitSurface(left,-1,false);
 if(right<w)splitSurface(right,1,false);
 if(front)splitSurface(0,-front,true);
 const xyz=new Float32Array(positions);
 return {xyz,patches,fibres,screen:xyz.slice()}
}

;
// Project the real, rotating piece onto its plane of travel. Only the
// two outer points at each height can touch the snow. Once the piece
// drops below the rim it keeps its yaw and can roll about these points.
function snowProfile(p){
 const A=p.nx*cos(p.roll)+p.nz*sin(p.roll),B=p.nz*cos(p.roll)-p.nx*sin(p.roll);
 const mesh=p.mesh||(p.mesh=buildSection(p)),v=mesh.xyz;
 // Index the shared horizontal rings once. Updating the yaw then only
 // needs a dot product and two support bounds per vertex.
 if(!p.contactShape){
  const map=new Map();
  for(let i=1;i<v.length;i+=5)map.set(v[i],0);
  const levels=[...map.keys()].sort((a,b)=>a-b),n=levels.length;
  levels.forEach((y,i)=>map.set(y,i));
  const row=new Uint16Array(v.length/5);
  for(let i=1,k=0;i<v.length;i+=5)row[k++]=map.get(v[i]);
  p.contactShape={points:[],edges:[],levels,row,lo:new Float64Array(n),hi:new Float64Array(n)}
 }
 const {points,edges,levels,row,lo,hi}=p.contactShape;
 points.length=edges.length=0;lo.fill(Infinity);hi.fill(-Infinity);
 for(let i=0,k=0;i<v.length;i+=5){
  const x=A*v[i]+B*v[i+2],j=row[k++];
  if(x<lo[j])lo[j]=x;
  if(x>hi[j])hi[j]=x
 }
 // Trace the convex silhouette. Its inward normals are also the
 // separating axes for contact with the upper corner of the block.
 for(let side=0;side<2;side++){
  const start=points.length;
  for(let k=0;k<levels.length;k++){
   const j=side?levels.length-1-k:k,x=side?lo[j]:hi[j],y=levels[j];
   for(let n=points.length;n>=start+4;n-=2){
    const dx=points[n-2]-points[n-4],dy=points[n-1]-points[n-3];
    if(dx*(y-points[n-1])>dy*(x-points[n-2]))break;
    points.length-=2
   }
   points.push(x,y)
  }
 }
 for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
  const x=points[j],y=points[j+1],u=y-points[i+1],v=points[i]-x;
  const len=sqrt(u*u+v*v);
  if(len>.0001)edges.push(u/len,v/len,-(x*u+y*v)/len)
 }
 p.contactShape.nx=p.nx;p.contactShape.nz=p.nz;p.contactShape.roll=p.roll;return p.contactShape
}

;
// Radial cross section of a billet. One scene unit is about 6 mm.
// Depth is projected only after the contact forces have been applied.
const gravity=1570, blockFriction=.17, dragOnBlock=.34*gravity, lip=74, snowLine=61;
function placeSection(p,offset){
 p.offset=offset;p.x=p.home=p.cx+offset;p.y=p.base=-p.log.h/2;
 p.a=p.tilt=p.roll=p.t=p.travel=0;p.quiet=p.done=p.landed=false;
 // A tilted bundle peels sooner on one side of the blade. Change
 // the moment arm, keeping the same impact energy for the pair.
 const g=p.log.grain;
 p.bias=g.dir*g.bias*p.side;
 p.restRoll=-p.side*(.17+.38*p.bias+.052*g.lean);
 p.vx=p.vy=p.spin=p.speed=0;p.fadeAt=Infinity;
 return p
}
function prepareBody(p,offset,keep,inner){
 const {log,side,cx}=p,half=log.h/2;
 placeSection(p,offset);p.keep=keep;
 if(!p.quarter){
  p.nx=side;p.nz=p.cz=0;
  // Direct the inside chip past the front of the adjoining upright half.
  if(inner){
   p.nx=side*(inner===2?.07:.135);
   p.nz=(inner===2?side:1)*sqrt(1-p.nx*p.nx)
  }
  p.arm=abs((side>0?p.right:p.left)-cx);
  p.back=p.right-p.left-p.arm;
  if(inner){
   const radius=sqrt(max(0,log.w**2-cx**2));
   p.arm=p.back=radius
  }
 }
 const projection=p.nx*p.home+p.nz*p.cz,perp=p.home*p.nz-p.cz*p.nx;
 p.limit=sqrt(max(0,lip*lip-perp*perp))-projection;
 p.inertia=(log.h**2+(p.arm+p.back)**2)/12;
 p.pivotInertia=p.inertia+p.arm*p.arm+half*half;
 p.stage='pivot';p.scale=1;p.depth=p.cz;
 p.y=p.base+p.cz*log.d/log.w;p.floor=snowLine+p.cz*log.d/log.w;
}
function scatter(parts,offset,effort,keep,second,source=second,neighbours=[]){
 const log=parts[0].log,quarter=parts[0].quarter;
 const totalMass=parts.reduce((a,p)=>a+p.mass,0);
 const density=log.density*(log.w/41)**2*log.h/72;
 const invMass=parts.reduce((a,p)=>a+(quarter?p.mass**(-.46):1/p.mass),0);
 // A single energy budget for both translation and rotation. Slivers
 // take less work from the wedge and their smaller mass accelerates faster.
 const kick=keep?18500+effort*12000:quarter?82200+12000*effort:57200+effort*14700;
 const impulse=sqrt(kick*(totalMass**(parts.length===1?.87:.68))/(density**0.32*invMass));
 // Between two standing billets, let the new pair clear front and rear.
 const roomLeft=second&&neighbours.some(o=>o.x<second.x),roomRight=second&&neighbours.some(o=>o.x>second.x);
 for(const p of parts){
  const inner=second&&!keep&&(roomLeft&&roomRight?2:roomLeft||roomRight?
   (p.side<0?roomLeft:roomRight):p.side!==second.side);
  prepareBody(p,offset,keep,inner);
  const half=log.h/2,arm=p.arm,v=impulse/(quarter?p.mass**.73:p.mass);
  // Account for frictional work on the way to the lip. A heavy
  // section without enough residual energy rocks back into place.
  const runway=max(0,p.limit);
  const loss=2*gravity*blockFriction*runway;
  if(keep||(!quarter&&parts.length>1&&v*v<loss*1.19)){
   if(inner)prepareBody(p,offset,true,false);
   p.keep=true;
   let room=inner?0:max(0,min(p.limit-p.arm-3,13,22-offset*p.side));
   if(keep&&second)for(const other of neighbours){
    const gap=p.side>0?other.left+other.offset-p.right-offset:p.left+offset-other.right-other.offset;
    if(gap>0)room=min(room,max(0,gap-14))
   }
   const rise=Math.hypot(half,p.arm)-half;
   const critical=sqrt(2*gravity*rise/p.pivotInertia);
   p.spin=min(.59*critical,v*half*.48*(1+p.bias)/p.pivotInertia);
   p.slide=min(sqrt(2*dragOnBlock*room),
    sqrt(max(0,v*v-(p.inertia+p.arm*p.arm)*p.spin*p.spin))-half*p.spin);
   p.slide=max(0,p.slide);
   p.restOffset=offset+p.side*p.slide*p.slide/(2*dragOnBlock);
  }else{
   // The outside bottom corner initially grazes the block. The impulse
   // at the blade has a moment about the centre of mass.
   const lever=log.h*.055*(1+(quarter?.38:1)*p.bias)*clamp((p.arm+p.back)/34,.67,1.02);
   const ratio=lever/p.inertia;
   // The wedge sheds excess energy into torn fibres. Light chips can
   // leave the lip quickly without being launched clear of the yard.
   const exit=(quarter?167:p.nz?149:126)+effort*26+23*(1-sqrt(p.mass));
   p.speed=min(v,sqrt(loss+exit*exit)*(parts.length===1?1.21:1))/sqrt(1+(p.inertia+arm*arm)*ratio*ratio);
   p.spin=ratio*p.speed;p.vy=-arm*p.spin;
   p.vx=p.nx*p.speed;
  }
 }
 bindTear(parts,offset,effort,source)
}
function restAt(p){
 p.offset=p.x-p.cx;p.stage='still';p.tearProgress=1;p.a=p.tilt=0;p.roll=p.keep?p.restRoll:0;p.y=p.base=-p.log.h/2;
 p.vx=p.vy=p.spin=p.slide=p.speed=0
}
function rock(p,dt){
 // Below the tipping barrier the outside corner remains supported.
 const half=p.log.h/2,r=p.arm;
 p.spin+=gravity*(half*sin(p.tilt)-r*cos(p.tilt))/p.pivotInertia*dt;
 p.tilt+=p.spin*dt;
 if(p.tilt<=0){
  if(!p.quiet&&p.spin<-.9){
   sound.drop(.11+p.mass*.21,clamp(p.x/115,-1,1),false);p.quiet=true
  }
  p.tilt=p.spin=0
 }
 const next=max(0,p.slide-dragOnBlock*dt);
 p.travel+=(p.slide+next)*.5*min(dt,p.slide/dragOnBlock);p.slide=next;
 p.x=p.home+p.side*(p.travel+half*sin(p.tilt)+r*(1-cos(p.tilt)));
 p.y=p.base=-half*cos(p.tilt)-r*sin(p.tilt);
 const u=ease(clamp((p.t-(p.tearTime||0))/.15));
 p.a=p.side*p.tilt;p.roll=lerp(p.fromRoll||0,p.restRoll-p.a*.45,u);
 if(!p.slide&&!p.tilt){p.x=p.cx+p.restOffset;restAt(p)}
}
// Contact impulses at the actual point of impact. u is out from the
// centre of the block and v points down. The normal faces the wood.
function resolveContact(p,nx,ny,x,y,depth,snow){
 p.travel+=nx*depth;p.base+=ny*depth;
 const arm=x*ny-y*nx,tangent=x*nx+y*ny;
 const closing=-(p.speed*nx+p.vy*ny+p.spin*arm);
 if(closing<=0)return;
 const restitution=snow&&closing>55?.075:0;
 const impulse=(1+restitution)*closing/(1+arm*arm/p.inertia);
 p.speed+=nx*impulse;p.vy+=ny*impulse;p.spin+=arm*impulse/p.inertia;
 const slip=-ny*p.speed+nx*p.vy+p.spin*tangent;
 // A foot jammed against the stump skids in the narrow strip of
 // compacted snow. It cannot roll freely through the wall.
 const bound=(snow?(p.atWall?.065:.71):blockFriction)*impulse;
 const friction=clamp(-slip/(1+tangent*tangent/p.inertia),-bound,bound);
 p.speed-=ny*friction;p.vy+=nx*friction;p.spin+=tangent*friction/p.inertia;
 if(snow&&!p.landed){
  p.landed=true;p.touch=p.t;
  const xHit=p.home+p.nx*(p.travel+x);
  sound.drop(clamp(sqrt(p.mass)*closing/470,.07,.7),clamp(xHit/135,-1,1),true);
  if(!reduceMotion)powder(xHit,snowLine+(p.cz+p.nz*(p.travel+x))*p.log.d/p.log.w,p.side,closing)
 }
}
function bedContact(p,c,s,dt,x,y,edge){
 const {points}=p.bed;
 // The rim and the snow can contact opposite ends of a piece at once.
 // A trapped foot slides as the other end tips past the lip.
 p.atWall=p.landed&&p.travel+edge<p.limit+.25;
 resolveContact(p,0,-1,x,y,p.base+y-snowLine,true);
 const drag=Math.exp(-dt*(p.t-p.touch<.081?24:2.2));
 p.speed*=drag;p.spin*=drag;
 if(!p.landed||p.speed*p.speed+p.vy*p.vy+p.inertia*p.spin*p.spin>34*34)return;
 // A low velocity at a turning point does not imply rest. The centre
 // of mass must sit above a contact patch, allowing for yielding snow.
 let lo=Infinity,hi=-Infinity;
 for(let i=0;i<points.length;i+=2){
  if(points[i]*s+points[i+1]*c<y-1.4)continue;
  const X=points[i]*c-points[i+1]*s;
  lo=min(lo,X);hi=max(hi,X)
 }
 if(lo<=0&&hi>=0){
  p.speed=p.vy=p.spin=0;p.stage='still';p.fadeAt=Infinity
 }else{
  // A buried corner ploughs through the snow on the unsupported side.
  // Its effective contact patch widens until a second edge meets the bed.
  const lever=clamp((x<0?1:-1)*7.5-x*.6,-12,12);
  p.spin+=gravity*lever/(p.inertia+.28*(x*x+y*y))*dt
 }
}
function stepBody(p,dt){
 if(p.landed){
  const sink=Math.exp(-dt*4);
  p.speed*=sink;p.spin*=sink
 }
 p.vy+=gravity*dt;
 p.travel+=p.speed*dt;p.base+=p.vy*dt;p.tilt+=p.spin*dt;
 const c=cos(p.tilt),s=sin(p.tilt);
 if(!p.bed&&p.yawTime!==p.t){
  const u=ease(clamp((p.t-(p.tearTime||0))/.23));
  p.roll=lerp(p.fromRoll||0,p.quarter||p.nz?0:clamp(-p.side*p.tilt*.21,-.29,.29),u);
  p.yawTime=p.t
 }
 const shape=p.contactShape?.roll===p.roll?p.contactShape:snowProfile(p);
 const {points,edges}=shape;
 let x=0,y=-Infinity,left=Infinity,up=0;
 for(let i=0;i<points.length;i+=2){
  const X=points[i]*c-points[i+1]*s,Y=points[i]*s+points[i+1]*c;
  if(Y>y){x=X;y=Y}
  if(X<left){left=X;up=Y}
 }
 // Choose the least penetration over the top, wall and all outward
 // facing edges. Keep the wall constraint active after first impact.
 const gap=p.travel-p.limit;
 if(p.base+y>0&&gap+left<0){
  let depth=p.base+y,nx=0,ny=-1,rx=x,ry=y;
  if(-gap-left<depth){depth=-gap-left;nx=1;ny=0;rx=left;ry=up}
  for(let i=0;i<edges.length;i+=3){
   const X=edges[i]*c-edges[i+1]*s,Y=edges[i]*s+edges[i+1]*c;
   if(X<0||Y>0)continue;
   const hit=edges[i+2]-X*gap-Y*p.base;
   if(hit<depth){depth=hit;nx=X;ny=Y;rx=-gap;ry=-p.base}
  }
  if(depth>0)resolveContact(p,nx,ny,rx,ry,depth,false)
 }
 if(p.stage==='pivot'&&p.base+y>.15)p.stage='fall';
 if(p.base>0||p.base+y>=snowLine)p.bed=shape;
 if(p.base+y>=snowLine)bedContact(p,c,s,dt,x,y,left)
}
function updateBodyPose(p){
 p.x=p.home+p.nx*p.travel;p.depth=p.cz+p.nz*p.travel;
 p.a=p.side*p.tilt;p.vx=p.nx*p.speed;
 p.scale=1+clamp((p.depth-p.cz)*.00084,-.095,.095);
 const z=p.log.d/p.log.w*p.depth;
 p.floor=snowLine+z;
 const ground=snowLine*ease(clamp((p.base+p.log.h/2)/(p.log.h/2)));
 p.y=p.base+z+(p.base-ground)*(p.scale-1)
}
// The reaction on the large bank is limited by its mass and friction.
// The uncut neighbour never receives the wedge's impulse.
function nudgeBank(p,chip,parent,offset,effort,neighbours){
 const dir=-chip.side,h=p.log.h/2;
 const speed=min(98,chip.speed*chip.mass/p.mass*(1.30+.23*effort));
 let room=dir>0?lip-5-p.right-offset:lip-5+p.left+offset;
 for(const other of neighbours){
  const gap=dir>0?other.left+other.offset-p.right-offset:p.left+offset-other.right-other.offset;
  if(gap>=0)room=min(room,max(0,gap-10))
 }
 const slide=min(max(0,room),max(0,17-dir*offset),speed*speed/(2*dragOnBlock));
 p.restOffset=offset+dir*slide;
 p.keep=!!parent;p.nx=dir;p.nz=p.cz=p.depth=0;
 p.roll=parent?.roll||0;
 const dx=parent?p.cx-parent.cx:0;
 p.reaction={dx:dx*(cos(p.roll)-1),dz:dx*sin(p.roll),offset,dir,
  heel:abs((dir>0?p.right:p.left)-p.cx),duration:.14+sqrt(2*slide/dragOnBlock),
  angle:min(.113,slide*.011+.006,Math.atan2(p.right-p.left,h)*.15)};
 p.stage='recoil';p.tearProgress=1;
 moveBank(p)
}
function moveBank(p){
 const r=p.reaction,u=clamp(p.t/r.duration),f=1-(1-u)**3;
 const a=p.tilt=r.angle*sin(PI*u)*(1-u)*1.7,h=p.log.h/2;
 p.offset=lerp(r.offset,p.restOffset,f);
 p.x=p.cx+p.offset+r.dx*(1-f)+r.dir*(h*sin(a)+r.heel*(1-cos(a)));
 p.base=-h*cos(a)-r.heel*sin(a);p.depth=r.dz*(1-f);
 p.y=p.base+p.depth*p.log.d/p.log.w;
 if(u===1){p.tilt=0;p.stage='still';p.reaction=null}
}
function advanceWood(p,dt){
 p.t+=dt;
 if(p.stage==='recoil'){moveBank(p);return}
 if(p.stage==='tearing'){advanceTear(p,dt);return}
 if(p.stage==='still')return;
 if(p.keep){rock(p,dt);return}
 const steps=Math.ceil(dt*480);
 for(let i=0;i<steps&&p.stage!=='still';i++)stepBody(p,dt/steps);
 updateBodyPose(p)
}
function powder(x,y,side,speed){
 if(abs(x)>s.W*.5/s.heroScale+12)return;
 for(let i=0;i<7;i++)shards.push({x,y,vy:-min(100,speed*.31)*(.18+Math.random()*.75),
  vx:side*(Math.random()-.28)*65,w:1+I(Math.random()*2),h:1,a:0,spin:2,
  color:i%2?'#c2e0ff':'#f3f4ff',t:.79,floor:y+1})
}
// Until a bundle parts the foot of each section still bears on the
// block. The separated ends rotate about that patch. The small opening
// at the heel grows slowly at first, then accelerates with the wedge.
function bindTear(parts,offset,effort,source){
 const log=parts[0].log,mass=parts.reduce((a,p)=>a+p.mass,0);
 const density=log.density;
 const period=(parts[0].quarter?.182:parts[0].keep?.096:.089)+.043*(density-1)+.019*sqrt(mass)-.032*effort;
 for(const p of parts){
  const twist=source?.roll||0,dx=source?p.cx-source.cx:0;
  p.fromRoll=p.roll=twist;
  const dz=source?p.cz-source.cz:0;
  p.originX=dx*(cos(twist)-1)-dz*sin(twist);
  p.originZ=dx*sin(twist)+dz*(cos(twist)-1);
  p.tearTime=clamp(period*(.91+.23*p.mass+.39*p.bias+.094*(p.front||0)),.068,.265);
  p.single=parts.length===1;p.tearProgress=0;p.stage='tearing';
  const shape=p.contactShape?.roll===p.roll&&p.contactShape.nx===p.nx&&p.contactShape.nz===p.nz?p.contactShape:snowProfile(p);
  p.foot=-Infinity;
  for(let i=0;i<shape.points.length;i+=2){
   if(shape.points[i+1]>=log.h*.5-.01)p.foot=max(p.foot,shape.points[i])
  }
  const half=log.h*.5;
  // The narrower bank has less rotational inertia. Its upper end
  // opens first while the foot is still bearing on the stump.
  const thin=clamp(1-1.65*p.mass);
  const peel=p.quarter?1.38:(1.46+1.56*thin+.19*effort)*(parts.length===1?1.63:1.24);
  const angle=p.keep?min(.141,.39*Math.atan2(max(0,p.foot),half),p.spin*p.tearTime*1.19):min(.61,p.spin*p.tearTime*peel);
  p.openAngle=angle;
  const avail=p.keep?abs(p.restOffset-offset):max(0,p.limit-p.foot);
  const drift=p.keep?p.slide:max(0,p.speed-(half*cos(angle)+p.foot*sin(angle))*p.spin);
  p.slip=min(avail*.54,drift*p.tearTime*.19,p.keep?4.6:6.3);
  p.slipExponent=clamp(p.tearTime*drift/max(.01,p.slip),2,5);
  if(p.keep){
   p.slide=sqrt(2*dragOnBlock*max(0,avail-p.slip));
   p.arm=p.foot;p.pivotInertia=p.inertia+p.arm*p.arm+half*half
  }
  p.x=p.home+p.originX;p.y=p.base+(p.cz+p.originZ)*log.d/log.w
 }
}
function tearAngle(p,u){return p.openAngle*u*(.87+.13*u)}
function advanceTear(p,dt){
 const u=p.tearProgress=clamp(p.t/p.tearTime),half=p.log.h/2;
 const sn=sin(p.tilt=tearAngle(p,u)),c=cos(p.tilt);
 const slip=p.slip*(.52*u*u+.48*u**p.slipExponent);
 p.travel=slip+half*sn+p.foot*(1-c);
 p.base=-half*c-p.foot*sn;
 p.a=p.side*p.tilt;
 const remaining=1-ease(u);
 p.x=p.home+p.nx*p.travel+p.originX*remaining;
 p.depth=p.cz+p.nz*p.travel+p.originZ*remaining;
 p.y=p.base+p.depth*p.log.d/p.log.w;
 if(u<1)return;
 p.stage='pivot';
 if(p.keep){
  // A retained billet has already gained potential energy while
  // opening. Only the energy left below the tipping barrier can rock it.
  const rise=Math.hypot(half,p.foot)+p.base;
  const limit=sqrt(2*gravity*max(0,rise)/p.pivotInertia);
  p.spin=min(.20*limit,.23*p.spin);p.travel=slip;
  if(p.foot<=0){p.tilt=p.spin=0;p.arm=0}
  return
 }
 // Drag at the last bundle absorbs a share of the rotation. Translation
 // is still driven by the wedge. The heel initially skims its support.
 p.spin*=p.quarter?.70:p.single?.68:.60;
 p.vy=(half*sn-p.foot*c)*p.spin;
 updateBodyPose(p)
}

// Pure initial conditions. Neither the worker nor a late fallback
// touches the game lists until the axe actually breaks the wood.
function prepareBodies(pieces,{offset,effort,keep,parent,neighbours,cross,hasBank}){
 const parts=hasBank?pieces.slice(0,-1):pieces;
 const second=cross||!neighbours.length?null:parent;
 scatter(parts,offset,effort,keep,second,parent,neighbours);
 if(hasBank)nudgeBank(placeSection(pieces.at(-1),offset),parts[0],parent,offset,effort,neighbours)
}

;
// Connect the two matching banks in their local material coordinates.
// Both ends follow their own rigid piece. A strand is retired for good
// once the opening exceeds its free length or its root tears out.
let stitches=[];
function linkFibres(log,cut,parts,retained){
 stitches=[];
 if(cut.loose)return;
 const pair=cut.cross?parts:parts.filter(p=>!p.quarter||p.front>0);
 if(retained)pair.push(retained);
 if(pair.length!==2)return;
 const a=pair[0],b=pair[1],r=rng(7193+log.index*7919+R(cut.local*47));
 const count=log.kind===3?11:log.kind===1?6:8;
 for(let i=0;i<count;i++){
  const ratio=(i+.66*r())/count,level=.48+ratio*.455;
  const u=.959+r()*.041,y=level*log.h;
  const x=cut.cross?lerp(cut.parent.left,cut.parent.right,.13+.74*r()):cut.local;
  const P=splitPoint(log,x,cut.cross?0:u,y);
  const Q=splitPoint(log,x,cut.cross?0:u,clamp(y+(i%2?1:-1)*(3+r()*6),0,log.h));
  const slack=(8+r()*4+10*(1-ratio))*(retained?.67:1);
  stitches.push({a,b,P,Q,slack,release:.735+ratio*.27,broken:0,curve:(r()-.6)*5,lit:i%3})
 }
}
function stitchPoint(p,point){
 const [X,Y,Z]=point,k=p.log.d/p.log.w,scale=p.scale||1;
 const C=cos(p.roll),S=sin(p.roll),nx=p.nx??p.side,nz=p.nz||0;
 const x=C*(X-p.cx)-S*(Z-p.cz),z=S*(X-p.cx)+C*(Z-p.cz),y=Y-p.log.h/2;
 const s=sin(p.tilt),c=cos(p.tilt),along=nx*x+nz*z,q=along*(c-1)-s*y;
 return [p.x+scale*(x+nx*q),p.y+scale*(along*s+c*y+k*(z+nz*q))]
}
function updateFibres(){
 for(const f of stitches){
  const t=min(f.a.tearProgress??1,f.b.tearProgress??1);
  f.A=stitchPoint(f.a,f.P);f.B=stitchPoint(f.b,f.Q);
  const dx=f.A[0]-f.B[0],dy=f.A[1]-f.B[1]-(f.P[1]-f.Q[1]);
  f.strain=max(t/f.release,Math.hypot(dx,dy)/f.slack);
  if(!f.broken&&f.strain>=1)f.broken=time
 }
 if(stitches.length&&stitches.every(f=>f.broken&&time-f.broken>.058))stitches=[]
}
function drawFibres(g){
 for(const f of stitches){
  if(!f.A||f.broken&&time-f.broken>.058)continue;
  const [x,y]=f.A,[X,Y]=f.B;
  if(Math.hypot(X-x,Y-y)<1.1||max(f.a.tearProgress||0,f.b.tearProgress||0)<.10)continue;
  const recoil=f.broken?clamp((time-f.broken)/.058):0;
  const color=['#f1d299','#fff3cd','#d9b880'][f.lit];
  const mid=(x+X)*.5,v=(y+Y)*.5+f.curve*(1-clamp(f.strain));
  for(const [u,w,end] of [[x,y,-1],[X,Y,1]]){
   const tx=lerp(mid,u,recoil),ty=lerp(v,w,recoil)+end*recoil*3;
   if(f.lit!==1)line(g,'#674630',u,w+1,tx,ty+1);
   line(g,color,u,w,tx,ty)
  }
 }
}

;
// The distant scene is painted once per viewport, in whole pixels.
function night(g,s,skyOnly=false,terrain=g){
 const {W,H,base,cx,moonX:mx,moonY:my}=s,r=rng(443);
 gradient(g,0,base+4,['#071129','#101f48','#213e70','#4266a1','#92aed0','#e9b2aa']);
 let offset=cx-310;
 for(let i=0;i<W*.29;i++){
  let x=R(r()*W),y=R(r()*base*.76);
  box(g,['#5475a9','#365487','#7da1ca','#94b5d0'][i%4],x,y);
  if(i%19===2){box(g,'#8290ae',x-1,y,3,1);box(g,'#8290ae',x,y-1,1,3);box(g,'#ffe8ce',x,y)}
 }
 glow(g,mx,my,86,86,'147,221,255',.27);
 glow(g,mx,my,43,43,'180,231,255',.52);
 let mr=R(16-s.compact*2);oval(g,'#aacce1',mx,my,mr+1,mr+1);oval(g,'#fffae6',mx,my,mr,mr);
 for(let i=0;i<20;i++){let a=r()*TAU,d=(.32+r()*.56)*mr;oval(g,'#ebeedc',mx+cos(a)*d,my+sin(a)*d,i%3+1,1)}
 for(let i=0;i<32+W*.018;i++){
  let x=r()*W,y=R(28+r()*.68*base);
  if(abs(x-mx)<75&&abs(y-my)<mr*.58)continue;
  g.save();g.globalAlpha=.08+r()*.17;
  let span=22+r()*101;g.fillStyle=i%3?'#769ad5':'#adacdc';
  for(let j=0;j<9;j++){
   let h=r()*5;g.fillRect(R(x+(r()-.5)*span),R(y-h),R(r()*span*.68),R(h)+1)
  }g.restore()
 }
 for(let j=0;j<9;j++)box(g,'#adc8e337',mx-65+j*8,my+mr*.65+R(sin(j)*2),15+r()*23,1);
 if(skyOnly)return;
 g=terrain;
 // Broken ridgelines and blue shadowed snowfields.
 const mountains=(seed,y,scale,tones)=>{
  let f=rng(seed),t=-110,cols=[];
  while(t<W+160){
   let w=R((47+f()*90)*scale),height=(24+f()*53)*scale;
   let a=[[0,1],[.26,.5],[.39,.44],[.51,0],[.6,.23],[.74,.31],[1,1]];
   let c=t+w*.51;
   for(let i=0;i<w;i++){
    let u=i/w,k=1;while(u>a[k][0])k++;
    let v=lerp(a[k-1][1],a[k][1],(u-a[k-1][0])/(a[k][0]-a[k-1][0]));
    let h=R(y-height*(1-v)+1.7*sin(.27*(t+i))+2*sin(.095*i)+3*f());
    if(t+i>=0&&t+i<W)cols[t+i]=min(cols[t+i]||H,h);
   }
   t+=R(w*.74)
  }
  for(let x=0;x<W;x++){
   let h=cols[x]??y,delta=(cols[max(0,x-9)]||h)-(cols[min(W-1,x+9)]||h);
   box(g,tones[0],x,h,1,base+15-h);
   let n=max(0,(y-h)*.52)*(delta<0?.30:.81);
   let d=R((.5+sin(.36*x)*.2+f()*.7)*n);
   line(g,delta<0?tones[1]:tones[2],x,h,x+R(d*.35),h+d);
   if(d>5)box(g,tones[3],x,h,1,min(d,1+f()*5));
  }
 };
 mountains(451,base-23,.81,['#425780','#536e98','#7089b7','#a4badd']);
 mountains(1357,base-6,1.07,['#2b466f','#3c5986','#536fa1','#7c97c0']);
 // Layered mist through the valley
 glow(g,cx,base-29,360,32,'129,171,224',.44);
}
function fir(g,x,bottom,height,tones,r,snow){
 x=R(x);bottom=R(bottom);let h=R(height),top=bottom-h,w=R(h*(.116+r()*.1)),trunk=max(1,R(h*.037));
 box(g,tones[0],x-I(trunk/2),top+3,trunk,h-3);
 box(g,tones[1],x-I(trunk/2),top+4,max(1,I(trunk/3)),h-6);
 let tiers=I(5+h*.046);
 for(let j=tiers;j>0;j--){
  let p=j/tiers,k=p**.84,by=top+h*(p*.84+.037),length=(.2+.94*k)*w,fall=h*(.09+.10*k);
  let peak=by-fall, hub=x+R((r()-.5)*w*.17);
  poly(g,tones[0],[hub,peak,hub-length*.67,by,hub,by-2,hub+length*.7,by]);
  for(let side of [-1,1]){
   let extent=R(length*(r()*.28+.75));
   let step=max(1,I(h/110)),wave=r()*9;
   for(let i=0;i<=extent;i+=step){
    let a=i/extent,xx=R(hub+i*side),
     y=R(peak+fall*(a**.61)*.93+sin(i*.65+wave)*h*.009), n=max(1,(1-a*.7)*(.44+r()*.49)*fall);
    box(g,tones[0],xx,y,step,R(n+1+r()*h*.027));
    box(g,tones[1],xx,y,step,max(1,n*.72));
    if(snow){
     let sh=R((.72+.26*sin(wave+i*.49)+r()*.24)*n*.57);
     box(g,tones[2],xx,y,step,max(1,sh));
     if(side===1||i<extent*.7||r()<.29)box(g,tones[3],xx,y,step,max(1,sh*.46));
     if(r()<.28)box(g,tones[2],xx+side*step,y+sh,1,1+r()*h*.021);
    }
   }
  }
 }
 poly(g,tones[1],[x,top-2,x-3-max(0,h/60),top+h*.17,x,top+h*.126,x+3+h/72,top+h*.18]);
 box(g,tones[2],x,top,1,max(1,h*.08))
}
function forest(g,s){
 let {W,H,cx,base,compact,cottageX}=s, r=rng(38409);
 let palettes=[['#273f66','#314f7a','#446192','#5e78a8'],['#172f53','#23426c','#385885','#4e6d9c'],['#0b203c','#15345b','#2b4d7a','#416599'],['#07162e','#0c2544','#22436b','#456998'],['#041128','#0a1c39','#173456','#2d537b']];
 for(let j=0;j<3;j++){
  let x=-18;
  while(x<W+35){
   let z=abs(x-cx)/(W*.5),h=(12+25*r()+j*12+z*(16+19*j));
   let by=base+R(2+j*3+sin(.02*x)*4);if(j===2&&abs(x-cx)<56)h*=.61;
   if(j===2&&abs(x-cottageX)<60)h*=.82;
   fir(g,x,by,h,palettes[j],r,j>0||r()<.5);
   x+=R(4+j*8+r()*11)
  }
 }
 for(let side of [1,-1])for(let j=0;j<4;j++){
  let x=cx+side*(W*.5-4-j*min(32,W*.05));
  let h=(1-j*.115)*(1-compact*.28)*H*(.61+r()*.16);
  fir(g,x,base+6,h,palettes[j%2===0?4:3],r,true)
 }
}
function snowField(g,s){
 let {W,H,cx,base,cottageX,cottageY,cy,compact}=s,r=rng(2123);
 gradient(g,base-1,H,['#6a8ab7','#5b7fb1','#416597','#274579','#102545']);
 // shallow drifts and long shadows
 for(let j=0;j<3;j++){
  let x=-20;
  while(x<W+45){
   let y=base+j*5+3*sin(.026*x+j)+r()*4,n=I(8+r()*30);
   oval(g,['#3c5b87','#7295bc','#6687b7'][j],x,y,n,3+r()*4);
   if(j===2)box(g,'#89a8ca',x-n*.55,y-4,n*.82,1); x+=R(n*.89)
  }
 }
 for(let i=0;i<W*.4;i++){
  let x=r()*W,y=base+5+r()*(H-base),q=(y-base)/(H-base);
  box(g,i%2?'#1c2e5c30':'#aed9f720',x,y,3+r()*(11+q*44),1+q*2)
 }
 for(let i=0;i<W*1.65;i++){
  let x=r()*W,y=base+r()*(H-base);
  box(g,r()>.45?'#eaf2ff4a':'#19254e47',x,y,1+r()*(y-base)*.016,1);
 }
 for(let side of [1,-1]){
  let x0=cx+side*(55-compact*26),y0=base+11;
  if(side===-1)x0=cottageX-88;
  for(let i=0;x0>=-35&&x0<W+35;i++){
   let x1=x0+side*R(23+i*3),y1=R(y0+i*.6),h=12+min(12,i*2);
   for(let k of [0,1]){
    let y=y0-h*(.75-.37*k);
    line(g,'#162445',x0,y,x1,y1-h*(.75-.37*k),3);
    line(g,'#63536a',x0,y,x1,y1-h*(.75-.37*k));
    line(g,'#9db4cf',x0,y-1,x1,y1-h*(.75-.37*k)-1)
   }
   box(g,'#1b263d',x0-2,y0-h,5,h);
   box(g,'#483a4e',x0-1,y0-h,2,h-2);oval(g,'#afc3da',x0,y0-h-1,3,1);
   oval(g,'#7796ba',x0,y0,6,2); x0=x1;y0=y1
  }
 }
 // tall grass and scattered stones
 for(let side of [-1,1])for(let j=0;j<28;j++){
  let x=cx+side*(84+r()*(W*.5-79)),y=base+31+r()*(H-base-17),scale=(y-base)/(H-base);
  if((side===1&&compact>.45&&y<cy+26)||(side===-1&&abs(x-s.fireX)<s.fireScale*48&&abs(y-s.fireY)<30))continue;
  oval(g,'#16284875',x,y,5+r()*9,1+3*scale);
  if(j%3===0){
   let w=R((4+scale*6)*(.6+r()));
   oval(g,'#192742',x,y-2,w,w*.58);oval(g,'#47628d',x-1,y-4,w*.91,w*.44);
   oval(g,'#7698bf',x-1,y-5,w*.82,w*.36)
  }else for(let i=0;i<7;i++){
   let a=(r()-.5)*2,n=3+r()*12*scale;line(g,i%3?'#1c3558':'#39557c',x+a*3,y,x+a*(n+2),y-abs(n*cos(a)));
   if(i%3===1)box(g,'#7b99c1',x+a*(n+2),y-abs(n*cos(a)),2,1)
  }
 }
 // Boot prints deepen and spread apart as the path approaches the stump.
 for(let j=0;j<14;j++){
  let f=j/13,sign=j%2?1:-1;
  let x=lerp(cottageX+14+sin(f*PI)*32+f*37,cx+16+sin(f*1.73)*W*.32,compact)+sign*(2+5*f),
   y=base+8+f*(cy-base)*.44+f*f*(cy-base)*.64;
  let size=1+f*(1.6+1.7*compact);
  oval(g,'#92acd2',x,y+1,size+1,size*1.4);
  oval(g,'#385587',x,y,size,size*1.45);
  oval(g,'#203f70',x,y-size*.6,size*.84,size*.86);
  if(f>.5){box(g,'#5f79a0',x-size,y+1,size*2,1);box(g,'#a9c1dc',x-size,y+size*1.43,size,1)}
 }
}
function landscape(s){
 // Keep the skyline above the moving light without redrawing any trees.
 const g=buffer(s.W,s.H),ridge=buffer(s.W,s.base+20);
 night(g,s,false,ridge);forest(ridge,s);
 s.ridge=ridge.canvas;g.drawImage(s.ridge,0,0);snowField(g,s);
 return g.canvas
}

;
(() => {
  'use strict';
  // 一格是一像素。木屋和投在雪上的光分层缓存，动画时只改变亮度。
  let building, decorated, glow, haze;
  function prepare() {
    const layer = (w, h) => {
      const a = document.createElement('canvas');
      a.width = w;
      a.height = h;
      return a;
    };
    building = layer(210, 150);
    glow = layer(210, 150);
    haze = layer(30, 22);
    let g = building.getContext('2d');
    g.translate(30, 20);
    let seed = 41981;
    const r = n => ((seed = (seed * 16807) % 2147483647) % n);
    const box = (x,y,w,h,c) => {
      g.fillStyle = c;
      g.fillRect(Math.round(x),Math.round(y),w,h);
    };
    const dot = (x,y,c) => box(x,y,1,1,c);
    function stroke(x,y,u,v,c,w=1,h=1) {
      const d=Math.max(1,Math.abs(u-x),Math.abs(v-y));
      for(let k=0;k<=d;k++) box(x+(u-x)*k/d,y+(v-y)*k/d,w,h,c);
    }
    // Scan-line fill keeps the edges sharp even when scaled by the game camera.
    function shape(c,...pts) {
      let low=Infinity,high=-Infinity;
      for(let i=1;i<pts.length;i+=2) {
        low=Math.min(low,pts[i]);
        high=Math.max(high,pts[i]);
      }
      for(let y=low;y<high;y++) {
        let hits=[];
        for(let j=0,k=pts.length-2;j<pts.length;k=j,j+=2) {
          const a=pts[j+1], b=pts[k+1];
          if((a<=y)!==(b<=y)) hits.push(Math.round(pts[j]+(y+.5-a)*(pts[k]-pts[j])/(b-a)));
        }
        hits.sort((a,b)=>a-b);
        for(let i=0;i<hits.length;i+=2) box(hits[i],y,hits[i+1]-hits[i],1,c);
      }
    }
    function oval(x,y,w,h,c) {
      for(let k=1-h;k<h;k++) {
        const a=Math.round(w*Math.sqrt(1-k*k/(h*h)));
        box(x-a,y+k,2*a+1,1,c);
      }
    }
    function halo(x,y,w,h,tint) {
      g.save();
      g.translate(x,y);
      g.scale(w,h);
      const p=g.createRadialGradient(0,0,0,0,0,1);
      p.addColorStop(0,tint);
      p.addColorStop(1,'rgba(255,135,42,0)');
      g.fillStyle=p;
      g.fillRect(-1,-1,2,2);
      g.restore();
    }
    const night='#14203c', black='#19182d', snow='#9dc5e6', frost='#cfebfb';
    // Cast shadow and the softly stepped edge of the snowbank.
    oval(72,97,80,8,'#20326944');
    oval(70,96,76,6,'#263666a8');
    oval(63,96,63,5,'#1a2f58');
    shape('#293d66',4,92,13,90,120,90,142,97,151,99,102,100,62,103,25,98,-6,96);
    // Timber courses of the shaded wall and the gable.
    shape(night,6,37,62,47,62,100,6,92);
    shape(black,59,53,96,10,140,53,140,95,59,100);
    for(let i=0;i<10;i++) {
      const y=91-5*i;
      stroke(7,y-4,61,y+3,'#29243c',1,4);
      stroke(7,y-4,60,y+3,i%2?'#594050':'#483849');
      stroke(9,y-3,61,y+4,i%2?'#39304a':'#312c46',1,2);
      for(let j=0;j<4;j++) {
        const x=10+r(40);
        box(x,y-4+Math.round((x-7)/8)+r(3),r(6)+1,1,j%2?'#453248':'#211e37');
      }
      box(5,y-4,5,4,black);
      box(6,y-4,3,3,'#49374b');
      box(6,y-4,2,1,'#796065');
    }
    for(let i=0;i<16;i++) {
      const y=98-i*5;
      const inset=Math.max(0,Math.round((i-8)*4.5));
      const a=60+inset,b=139-inset;
      if(b<=a) continue;
      stroke(a,y-4,b,y-8,i%2?'#56323a':'#603839',1,4);
      stroke(a,y-4,b,y-8,i%2?'#915145':'#834642');
      stroke(a,y-1,b,y-5,'#3b2435');
      for(let j=0;j<6;j++) {
        const x=a+r(b-a-5);
        box(x,y-3-Math.round((x-a)*4/(b-a))+r(2),1+r(5),1,r(2)?'#734039':'#462638');
      }
      if(i>7) continue;
      for(let x of [59,136]) {
        let v=y-(x===59?4:8);
        box(x-1,v-1,6,5,black);
        box(x,v,4,3,'#905344');
        box(x,v,4,1,'#bd7653');
        box(x+1,v+1,2,1,'#60343d');
      }
    }
    box(56,56,2,41,'#1f2034');
    box(135,53,1,41,'#312137');
    shape('#18142b8f',9,47,94,11,140,49,136,64,97,28,63,72,7,64);
    shape('#16153555',9,54,63,59,63,67,9,59);
    // Round attic light.
    halo(98,39,19,15,'#ff7c248c');
    oval(98,39,9,10,black);
    oval(98,39,8,9,'#9d543d');
    oval(98,39,7,8,'#3a202b');
    oval(98,39,6,7,'#ff8e34');
    oval(98,40,5,5,'#ffce57');
    oval(98,41,3,4,'#fff199');
    box(97,32,2,15,'#802f23');
    box(91,38,14,2,'#803023');
    box(92,47,13,1,'#b86a47');
    // Framed windows, glazed panes, snow-covered sills and silhouettes.
    function windowAt(x,y,w,h,side) {
      halo(x+w/2,y+h/2,w+12,h+14,side?'#fa7b254a':'#ff84287d');
      box(x-3,y-3,w+6,h+8,black);
      box(x-2,y-2,w+4,h+4,side?'#583036':'#a04e31');
      box(x-1,y-1,w+2,h+2,'#482331');
      for(let j=0;j<h;j++) {
        const warm=['#f97b22','#ff9a24','#ffaf32','#ffbf3a','#ffd658','#ffe275','#fff296'];
        box(x,y+j,w,1,warm[Math.min(6,Math.floor(j*.54)+(side?0:1))]);
      }
      for(const t of [0,w/2]) {
        box(x+t+2,y+4,w/2-3,h-7,'#fff6ae8c');
        box(x+t,y,1,h,'#cb4c1a');
        box(x+t+2,y+1,1,h-3,'#fffba94c');
      }
      shape('#cd4b22',x,y,x+4,y,x+1,y+8,x+3,y+h,x,y+h);
      shape('#d35726',x+w,y,x+w-4,y,x+w-1,y+8,x+w-3,y+h,x+w,y+h);
      let m=y+Math.floor(h*.48);
      box(x,m,w,1,'#aa4319');
      box(x,m-1,w,1,'#693022');
      box(x+w/2-1,y,2,h,'#6a2d21');
      box(x+w/2-1,y,1,h,'#943820');
      if(w>=20) for(let j=1;j<4;j+=2) box(x+w*j/4,y,1,h,'#923b20');
      // A candle and potted sprigs on the sill.
      box(x+w-6,y+h-3,3,3,'#6a2928');
      stroke(x+w-5,y+h-3,x+w-7,y+h-6,'#a64521');
      stroke(x+w-5,y+h-3,x+w-3,y+h-7,'#913c23');
      box(x+4,y+h-4,1,4,'#bd602c');
      box(x+4,y+h-6,1,2,'#fffce0');
      box(x-4,y+h+1,w+8,3,'#452537');
      box(x-3,y+h+1,w+6,1,'#db7441');
      box(x-3,y+h,w+5,1,'#e8c4a0');
      box(x-4,y+h,6,2,'#a58694');
      box(x+w-5,y+h-1,7,1,'#f9dcaf');
      box(x-3,y-4,w+6,2,'#3c263b');
      box(x-2,y-4,w+3,1,side?'#776374':'#cd7848');
    }
    windowAt(23,63,18,15,true);
    windowAt(108,60,20,18,false);
    // Recessed planked door with a glazed transom and riveted braces.
    halo(80,74,23,27,'#ff791679');
    box(76,57,22,40,black);
    box(77,57,2,38,'#bc663b');
    box(79,59,17,36,'#312035');
    box(96,57,2,38,'#724039');
    for(let i=0;i<5;i++) {
      box(80+3*i,60,2,34,i%2?'#774038':'#894636');
      box(80+3*i,62,1,24,'#a05738');
    }
    box(81,61,13,13,'#42202c');
    box(82,62,11,11,'#ff9b26');
    box(83,63,9,9,'#ffd75a');
    box(83,69,9,3,'#fff594');
    box(87,62,1,11,'#7b2e22');
    box(82,67,11,1,'#81321c');
    for(let v of [76,89]) {
      box(80,v,15,3,'#422138');
      box(80,v,15,1,'#b95e37');
      box(81,v+1,4,1,night);
    }
    box(91,80,3,4,'#361c28');
    box(91,81,2,2,'#ec9b3a');
    dot(91,81,'#fff2aa');
    box(74,56,26,3,'#3e2736');
    box(75,56,24,1,'#92533d');
    box(77,55,17,1,'#a1888c');
    // Hanging lamp at the entrance.
    box(68,64,9,2,'#311d30');
    box(70,64,1,5,black);
    box(67,68,7,10,black);
    box(66,68,9,1,night);
    box(68,69,5,7,'#ff9b1f');
    box(69,70,3,5,'#fff58e');
    box(70,70,1,5,'#ffffdd');
    box(68,77,5,1,'#cb7634');
    dot(70,79,'#361e2a');
    // Timber steps.
    for(let i=0;i<3;i++) {
      let x=77-i*2, y=94+3*i;
      box(x,y,23+4*i,3,'#251c34');
      box(x,y,23+4*i,1,i?'#d78959':'#ffb862');
      box(x+1,y+1,21+4*i,1,'#6b3e3f');
      box(x-1,y,4+i*2,1,'#b5bbd7');
      box(x+19+2*i,y,5+i*2,2,'#9c9ebb');
    }
    // Shingled roof with a timber fascia, heavy cap of drifting snow.
    shape(night,-2,44,37,1,97,6,149,53,146,59,137,58,98,21,57,65,-2,56);
    shape('#303049',0,49,58,55,57,62,0,54);
    shape('#573044',53,58,98,8,148,53,144,58,98,17,58,63);
    stroke(56,60,98,13,'#ad5945',2,2);
    stroke(98,13,144,55,'#985141',2,2);
    stroke(56,62,98,15,'#321f33',1,2);
    stroke(98,15,144,57,'#321f33',1,2);
    stroke(1,52,54,58,'#835256',1,1);
    for (const x of [60,132]) {
      const d=x<90?1:-1;
      stroke(x,64,x+9*d,54,black,4,3);
      stroke(x+1,62,x+9*d,54,'#824639',2,2);
      stroke(x+1,61,x+9*d,53,'#ab5c40',1,1);
    }
    // Underside of drifts.
    shape('#385581',-3,47,34,-1,99,5,149,51,149,55,145,56,98,13,56,61,-3,54);
    shape('#6281b0',-3,46,34,-1,99,5,149,51,147,54,98,10,56,58,-3,51);
    shape('#8db2da',-3,46,34,-1,99,5,148,50,145,51,98,8,55,55,-3,49);
    shape('#7495c3',-1,45,28,8,51,10,25,33,42,27,46,31,19,45,44,43,53,49,66,39,55,54,1,48);
    shape('#6586b5',4,41,17,25,28,21,19,34,41,27,37,33,17,38,11,45);
    shape('#a9c9e7',30,3,34,-1,99,5,148,50,146,52,98,10,57,54,71,35,62,38,79,19,60,24,76,11,44,16,50,8,27,10);
    shape('#8db2d8',36,6,75,11,53,18,58,14,37,14,44,10);
    shape(snow,0,44,17,40,12,44,25,43,21,47,44,45,53,49,58,48,55,54,0,48);
    stroke(34,0,98,6,'#c2e4f7',1,2);
    stroke(99,6,147,50,frost,2,2);
    stroke(55,54,97,7,'#c7e5f9',2,2);
    for(let i=0;i<25;i++) {
      const y=8+r(35),x=36-y*.78+r(45);
      box(x,y,1+r(5),1,i%3?'#a6c9e0':'#6689b5');
    }
    for(let x=0;x<55;) {
      let w=3+r(8), y=49+Math.floor(x/9), h=1+r(4);
      oval(x+3,y,w,Math.max(2,h),'#7193bc');
      oval(x+3,y-2,w,Math.max(2,h),snow);
      if(r(3)) {
        box(x+2,y+1,2,h+3,'#6387ab');
        box(x+2,y+2,1,h+3,'#aacee3');
      }
      x+=w+1;
    }
    for(let [x,y,h] of [[56,56,6],[62,49,5],[132,40,4],[143,50,8],[147,51,5]]) {
      box(x,y,2,h,'#7898bf');
      box(x+1,y+1,1,h+1,'#b0d9ee');
    }
    for(let [x,y] of [[11,46],[69,19],[79,26],[36,38],[91,10],[55,48]]) {
      box(x,y,2,1,'#d8f2ff');
      dot(x-2,y+1,'#b3dbf2');
    }
    // Mortared chimney sits over the near side of the roof.
    shape('#49699a',31,15,48,10,60,15,33,21,23,21);
    box(38,-6,17,21,night);
    box(39,-5,10,19,'#55364a');
    box(49,-5,5,19,'#352d45');
    for(let j=-4;j<14;j+=4) {
      box(39,j,15,1,'#231f34');
      box(39,j+1,10,1,'#96605a');
      box(41+2*r(4),j+1,1,3,'#29213b');
      box(50+r(3),j+1,1,3,'#27223c');
    }
    box(36,-10,21,6,night);
    box(37,-8,19,2,'#584356');
    box(36,-11,21,3,'#7191bc');
    box(37,-12,19,3,snow);
    box(39,-13,15,2,frost);
    box(41,-12,10,2,'#363752');
    oval(43,15,9,3,'#6885ad');
    oval(49,15,9,2,'#a4c4de');
    box(49,13,6,1,'#c5dbef');
    // Logs under cover along the side wall.
    for(let [x,y] of [[7,90],[14,91],[21,92],[10,85],[17,86],[13,80]]) {
      oval(x,y,4,4,night);
      oval(x,y,3,3,'#925546');
      oval(x,y,2,2,'#5c3542');
      box(x-2,y-1,2,1,'#e08853');
    }
    oval(13,78,6,2,'#91adc9');
    box(10,76,7,2,'#c2d6e9');
    oval(8,83,4,2,'#849ec1');
    // Banks partly bury the base, with a few pale facets catching moonlight.
    for(let [x,y,w,h] of [[6,94,12,4],[24,95,10,3],[37,95,11,4],[50,95,10,5],[62,97,8,4],[69,99,6,3],[112,95,13,4],[133,94,15,6],[145,96,10,4]]) {
      oval(x,y,w,h,'#466698');
      oval(x-1,y-1,w-1,h-1,'#6a8abb');
      oval(x-1,y-2,Math.floor(.65*w),2,'#91b0d3');
      box(x-w/3,y-h,Math.round(w*.5),1,'#b2cde2');
    }
    const bulbs=[[4,57],[16,58],[29,60],[42,61],[54,63],[65,57],[76,45],[86,34],[98,23],[110,33],[122,44],[133,54],[143,60]];
    for(let i=1;i<bulbs.length;i++) {
      const [x,y]=bulbs[i-1],[u,v]=bulbs[i];
      const mid=Math.round((x+u)/2),drop=Math.round((y+v)/2)-1;
      stroke(x,y-2,mid,drop,'#191629');
      stroke(mid,drop,u,v-2,'#191629');
    }
    for(const [x,y] of bulbs) {
      box(x,y-3,1,4,night);
      box(x-1,y,3,2,'#e17839');
      box(x,y,1,2,'#fff7a8');
    }
    g=glow.getContext('2d');
    g.translate(30,20);
    for(const [x,y] of bulbs) halo(x+.5,y+.5,5,5,'#ff9f366b');
    halo(70,73,23,22,'#ff790498');
    halo(70,72,8,8,'#ffbe258a');
    halo(87,67,15,15,'#ffa13457');
    halo(98,39,20,20,'#ff9a2459');
    halo(32,70,24,22,'#ff881463');
    halo(117,68,27,23,'#ff8a1173');
    halo(116,88,22,12,'#ff955942');
    halo(89,102,36,9,'#ffb35599');
    halo(119,101,23,8,'#ffae566e');
    halo(28,97,28,6,'#fa934848');
    shape('#ffa25a28',109,95,126,95,134,105,119,104,108,106);
    shape('#ffb76733',79,100,97,100,99,108,87,107,76,109);
    box(80,104,17,1,'#ffda885e');
    box(84,106,18,1,'#ffce7c46');
    box(113,100,13,1,'#ffdca33c');
    g=haze.getContext('2d');
    oval(12,12,10,8,'#adc9e477');
    oval(19,10,8,7,'#adc9e477');
    oval(13,10,9,8,'#cfe1ef88');
    oval(14,11,6,5,'#d8e8f799');
  }

  // Bake outdoor upgrades once. Keep smoke and window light animated.
  window.setCabinExterior = function(overlay) {
    decorated=null;
    if(!overlay&&!lots.rooms&&!lots.gardens&&!lots.front.things.length)return;
    if(!building)prepare();
    const copy=buffer(building.width,building.height);
    garden.annex(copy);copy.drawImage(building,0,0);
    if(overlay)copy.drawImage(overlay,30,20);garden.edge(copy);
    decorated=copy.canvas;
  };
  window.drawCabin = function drawCabin(ctx,x,y,scale=1,time=0,warmth=0,plain=false) {
    if (!building) prepare();
    const w=Math.max(0,Math.min(1,warmth));
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.translate(Math.round(x),Math.round(y));
    ctx.scale(scale,scale);
    const alpha=ctx.globalAlpha;
    for(let i=0;i<22;i++) {
      const t=(time*.14+i/22)%1;
      const drift=t*t*34+Math.sin(t*10-time*.93)*t*7;
      const width=Math.round(6+26*t+Math.sin(t*21-time*2.94)*2);
      ctx.globalAlpha=alpha*(1-t)*(1-t)*(.105+w*.05);
      ctx.drawImage(haze,Math.round(-28+drift-width/2),Math.round(-111-47*t-width*.38),width,Math.round(width*.91));
    }
    ctx.globalAlpha=alpha;
    ctx.drawImage(!plain&&decorated||building,-104,-120);
    ctx.globalAlpha=alpha*(.65+.29*w+.035*Math.sin(time*3.7)+.023*Math.sin(time*8.12));
    ctx.globalCompositeOperation='lighter';
    ctx.drawImage(glow,-104,-120);
    ctx.restore();
  };
})();

;
// A fuel rack in the snow. Each split adds two pieces to the stack.
function firewood(g,x,y,seed){
 let r=rng(1+seed*91),w=7,H=R(4+r()*3),shift=R(12+r()*9);
 let shade=['#bd5a27','#9d4926','#c47738'][seed%3];
 poly(g,'#161328',[x-w-1,y-H,x+shift,y-10-H,x+shift+w+1,y-7-H,x+shift+w,y+H-7,x+w,y+H+2,x-w-1,y+H]);
 for(let j=0;j<H*2-1;j++)line(g,['#462233','#563134','#754137','#301b2d'][j%4],x+w-1,y+H-j,x+w+shift-1,y+H-j-8);
 poly(g,'#9a6550',[x-w,y-H,x+shift-w+2,y-H-7,x+shift+w,y-H-6,x+w,y-H+1]);
 line(g,'#d49150',x-w,y-H,x+shift-w+2,y-H-7);line(g,'#f4bb6d',x-w,y-H,x+w-1,y-H);
 poly(g,'#422335',[x-w-1,y-H,x+w,y-H,x+w,y+H-1,x+3,y+H+2,x-4,y+H+1,x-w-1,y+H-2]);
 poly(g,shade,[x-w,y-H,x+w-1,y-H,x+w-1,y+H-2,x+2,y+H,x-4,y+H-1,x-w,y+H-2]);
 oval(g,'#ed9950',x-1,y-1,5,H-2);
 line(g,'#ffca69',x-w,y-H,x+w-2,y-H);line(g,'#7a3831',x-3,y-1,x+2,y-2);box(g,'#9a4f2d',x-1,y-1,1,2)
}
const piles=[];
function rackArt(count){
 if(piles[count])return piles[count];
 let g=buffer(152,110);g.translate(75,90);
 oval(g,'#15274d77',0,0,69,9);oval(g,'#17203d',1,-2,57,6);
 for(let side of [-1,1]){
  let x=side*50+4;
  box(g,'#171830',x,-51,8,50);box(g,'#643839',x+2,-49,4,46);
  box(g,'#926155',x+2,-48,1,28);oval(g,'#aac6e1',x+4,-51,5,2)
 }
 // Snow-covered rails and the empty slatted bed show how much room is left.
 for(let j=0;j<2;j++){
  let y=-37+j*17;
  box(g,'#18182c',-42,y,101,5);box(g,'#574150',-42,y+1,101,2);
  box(g,'#9daeca',-42,y-1,101,1)
 }
 for(let j=0;j<5;j++){
  let x=-52+j*20;
  poly(g,'#39253a',[x,-11,x+14,-20,x+34,-20,x+19,-11]);
  line(g,'#a76f4d',x+1,-12,x+14,-19,3);line(g,'#704339',x+8,-12,x+22,-19,4)
 }
 box(g,'#171327',-56,-13,107,12);box(g,'#704037',-54,-11,104,6);box(g,'#ca8954',-52,-11,102,1);
 box(g,'#442631',-45,-7,75,1);box(g,'#925334',-32,-9,54,1);
 for(let i=0;i<count;i++){
  let row=I(i/6),col=i%6;
  firewood(g,-44+col*15+row%2*2,-17-row*11,i)
 }
 for(let side of [-1,1]){
  let x=side*50-9;box(g,'#171429',x,-49,9,48);box(g,'#693c34',x+1,-48,6,44);
  box(g,'#ad7550',x+1,-44,1,35);box(g,'#4a2c2e',x+4,-38,1,30);
  oval(g,'#7689ae',x+4,-48,6,4);oval(g,'#c4d8ec',x+4,-50,6,3);
  oval(g,'#536d98',x+4,0,11,3);oval(g,'#8badd4',x+7,-2,10,3);
 }
 piles[count]=g.canvas;return g.canvas
}
// The stones and logs surround the moving flame on two cached layers.
function campfireArt(){
 const back=buffer(176,132),front=buffer(176,132),light=buffer(176,132);
 for(let c of [back,front,light]) c.translate(88,100);
 let r=rng(7309),g=back;
 glow(light,0,-6,86,32,'255,145,55',.97);
 glow(light,0,-6,66,23,'255,200,106',.96);
 glow(light,0,-34,75,65,'255,105,22',.70);
 for(let i=0;i<72;i++){
  let a=r()*TAU,d=.6+r()*.6;
  box(light,i%2?'#ffd38366':'#ffe0ab7e',cos(a)*59*d,-8+sin(a)*21*d,1+r()*5,1)
 }
 oval(g,'#51223963',0,-7,43,11);
 oval(g,'#37182b',0,-10,37,11);
 oval(g,'#861e1e',0,-12,31,9);
 oval(g,'#ff6420',0,-13,26,7);
 function stone(x,y,w,h){
  let k=x>0?-1:1,z=R(w*.55);
  poly(g,'#26172a',[x-w,y+2,x-w,y-2,x-z,y-h,x+z,y-h+1,x+w,y-1,x+w,y+2,x+z,y+h,x-z,y+h]);
  poly(g,'#5c2b34',[x-w+1,y+1,x-w+1,y-2,x-z,y-h+1,x+z,y-h+2,x+w-1,y,x+z,y+h-2,x-z,y+h-2]);
  poly(g,'#9c4030',[x-w+1,y-1,x-z,y-h,x+z,y-h+1,x+w-1,y,x-1,y+1]);
  poly(g,'#e26529',[x-k*z,y-h+1,x+k*2,y-h,x+k*(w-1),y-2,x+k*z,y,x-k*2,y-2]);
  line(g,'#ffa039',x-2,y-h,x+k*z,y-h+1);
  box(g,'#422030',x-k*3,y+1,3,1)
 }
 for(let i=0;i<9;i++)stone(R(31*cos(i*PI/8)),R(-12-9*sin(i*PI/8)),6,4);
 for(let i=0;i<64;i++)box(g,['#420f21','#ffe133','#ffa510','#e43612'][i%4],r()*47-24,-18+10*r(),1+3*r(),2);
 // Blackened bark, glowing fissures and split grain on the cut ends.
 function log(x,y,u,v,w){
  let d=x<u?1:-1;
  for(let j=-w;j<=w;j++)line(g,'#2b101c',x,y+j,u,v+j);
  oval(g,'#8f2819',u,v,w-1,w);
  oval(g,'#f05615',u,v-1,w-2,w-2);
  for(let j=-w+1;j<w;j++)line(g,j===1-w?'#ffb12c':j===2-w?'#ea4f16':j<0?'#7d261e':'#481722',x,y+j,u,v+j);
  for(let i=0;i<19;i++){
   let p=r()*.82,j=R((r()-.6)*w*1.5),q=p+.05+r()*.13;
   line(g,i%4?'#301222':i%8?'#ef451d':'#ffa526',lerp(x,u,p),lerp(y,v,p)+j,lerp(x,u,q),lerp(y,v,q)+j)
  }
  oval(g,'#291522',x,y,w,w);
  oval(g,'#984328',x,y-1,w-1,w-1);
  oval(g,'#da642c',x+d,y-1,w-2,w-2);
  oval(g,'#842526',x+d,y-1,w-3,w-3);
  line(g,'#ff992d',x-d*2,y-w+1,x+d*2,y-w+1);
  line(g,'#4f1820',x-d*(w-1),y+1,x,y-1)
 }
 log(-23,-14,15,-29,5);log(22,-15,-16,-26,5);
 g=front;
 log(-18,-11,15,-18,5);log(19,-11,-7,-16,4);
 for(let i=0;i<8;i++)stone(R(32*cos(i*PI/7)),R(-11+7*sin(i*PI/7)),6+i%3,4+i%2);
 const sprite=buffer(80,84),frame=sprite.createImageData(80,84);
 // Round plume sizes are shared by every puff, opacity and drift stay continuous.
 const smoke=buffer(37*25,29);
 for(let j=0;j<25;j++)oval(smoke,'#ffdbb6',j*37+18,14,6+R(j*.5),6+R(j/3));
 return {back:back.canvas,front:front.canvas,light:light.canvas,sprite,frame,smoke:smoke.canvas,
  heat:new Float32Array(80*84),colors:[0,0xf03a0f,0xff5809,0xff8510,0xffac0c,0xffda19,0xfff15b,0xfffa99,0xffffd4]}
}
let campfire;
function drawFire(g,x,y,scale=1,t=0,warmth=0,flash=0){
 if(!campfire)campfire=campfireArt();
 const {back,front,light,sprite,frame,heat,colors}=campfire;
 const warm=clamp(warmth),quiet=typeof reduceMotion!=='undefined'&&reduceMotion;
 const H=31+35*warm,W=.57+.43*warm;
 const draft=sin(t*1.82)+.61*sin(t*3.32+1.4);
 // Each row samples the gas that left a log a little earlier. The rising
 // current accelerates and carries the same eddies from the base to the tips.
 // Sampling the history analytically keeps the first frame fully alight.
 heat.fill(0);
 function plume(base,foot,length,width,lean,phase){
  const h=H*length,rate=8.7+2.2*cos(2.57*phase);
  for(let v=0;v<min(84-foot,h*1.095);v++){
   const p=v/h,z=v/H,u=t-(1.71*z-.39*z*z);
   const a=u*rate+phase,b=u*(rate*1.73+1.2)+phase*3;
   const bend=(1+4.15*z)*sin(.78*a)+(.6+1.24*z)*sin(b*.84);
   const c=40+W*(base+lean*p+bend+6*draft*z*z);
   const eddy=sin(a)+.58*sin(b)+.32*sin(b*1.61+phase);
   const energy=1.08-.718*p-max(0,p-.76)*1.32+(.088+.121*p)*eddy;
   if(energy<.12)continue;
   const radius=W*width*(1.18-1.04*p)*(.93+.18*eddy+.12*sin(b*.92+1.3));
   const offset=(83-v-foot)*80;
   for(let j=max(0,Math.ceil(c-radius));j<=min(79,c+radius);j++){
    let d=(c-j)/radius,strength=energy*(1-d*d);
    let old=heat[offset+j];
    heat[offset+j]=max(old,strength)+min(old,strength)*.19
   }
  }
 }
 plume(-16,4,.55,8,-4,.45);
 plume(16,4,.64,8,3,1.8);
 plume(-8,5,.77,11,-2,5.1);
 plume(9,4,.81,11,1,2.52);
 plume(0,4,.95,12,-2,3.4);
 plume(1,1,.36,20,1,6.18);
 const data=frame.data;
 let energy=0;
 for(let i=0;i<heat.length;i++){
  let value=heat[i],j=i*4;
  if(value<.12){data[j+3]=0;continue}
  energy+=min(1,value);
  const c=colors[min(8,1+I((value-.12)*7.5))];
  data[j]=c>>16;data[j+1]=(c>>8)&255;data[j+2]=c&255;data[j+3]=min(255,R((value-.1)*1400))
 }
 sprite.putImageData(frame,0,0);
 const pulse=clamp(.53+.39*warm+.77*(energy/(H*W*22)-.9)+.16*flash);
 g.save();g.imageSmoothingEnabled=false;g.translate(R(x),R(y));g.scale(scale,scale);
 const alpha=g.globalAlpha;
 g.globalAlpha=alpha*pulse;
 const radius=R(64+warm*30),lightHeight=R(66+41*warm);
 g.drawImage(light,-radius,-lightHeight,2*radius,R(lightHeight*1.32));
 g.globalAlpha=alpha;g.drawImage(back,-88,-100);
 for(let i=0;i<10;i++){
  const p=(t*.31+i*.1)%1;
  g.globalAlpha=alpha*.043*(1-p);
  const x=R(1+24*p*p+sin(t*1.2-10*p)*6+5*draft),y=R(-14-H*.62-p*63);
  g.drawImage(campfire.smoke,R(24*p)*37,0,37,29,x-18,y-14,37,29)
 }
 g.globalAlpha=alpha;
 g.drawImage(sprite.canvas,-40,-95);
 g.drawImage(front,-88,-100);
 glow(g,0,-15-H*.21,51*W,H*.53,'255,118,16',.18*pulse);
 if(!quiet){
  for(let i=0;i<15;i++){
   const a=i*17.72,p=(t*(.55+.12*sin(a))+i*.618)%1;
   const u=W*((11+16*p)*cos(a)+sin(9*p+a)*5+12*p*p)+5*draft*p;
   const v=-18-H*(.09+(p*1.36-.36*p*p)*(1.04+.32*sin(5*a)));
   g.globalAlpha=alpha*min(1,p*8,(1-p)*4,clamp(5+11*warm-i));
   box(g,p<.51?'#ffff99':'#ffac26',u,v,1+i%2,1+i%3);
   box(g,'#ff6326',u,v+1+i%3,1,1)
  }
  // Newly dropped wood kicks a short spray of sparks out of the coals.
  if(flash>0)for(let i=0;i<18;i++){
   const a=i*2.4,p=clamp(1-flash-i*.008);
   const u=cos(a)*(10+p*36)+6*p*p,v=-16-p*(54+29*sin(a*3.1))+31*p*p;
   g.globalAlpha=alpha*min(1,p*22,flash*3);
   box(g,flash>.52?'#fff6a3':'#ff9429',u,v,1+i%2,1+R(flash*2));
  }
 }
 g.restore();return pulse
}
function flurry(s){
 let r=rng(1740);
 return Array.from({length:I(s.W*s.H*.00156)},()=>({
  x:r()*(s.W+20),y:r()*s.H,v:r(),f:r()*6.28
 }))
}
function snow(g,s,flakes,t,front){
 const drift=sin(t*.37)*12;
 for(let p of flakes){
  if((p.v>.82)!==front)continue;
  let x=(p.x+t*(3+p.v*8)+sin(p.f+t*.89)*p.v*9+drift+s.W+20)%(s.W+20)-10,
    y=(p.y+t*(6+24*p.v*p.v))%(s.H+9)-4;
  g.globalAlpha=.37+.16*sin(p.f+t*2.05)+p.v*.39;
  if(p.v>.966){box(g,'#c7dcff8c',x-1,y,4,2);box(g,'#eff8ff',x,y-1,2,4)}
  else if(p.v>.69)box(g,'#f4feff',x,y,2,2);
  else box(g,p.v>.5?'#fffdf1':'#b9d7fe',x,y)
 }
 g.globalAlpha=1
}

;
function cutFace(g,x,y,w,h,r,old=false,birch=false){
 let dark=old?'#3a2031':'#673222',ring=old?'#975035':birch?'#cd8b54':'#cf7340',
 light=old?'#eead63':birch?'#fff1b0':'#ffda85';
 oval(g,'#201527',x,y+1,w+1,h+1);oval(g,dark,x,y,w+1,h);
 oval(g,old?'#98502f':'#ac5731',x,y-1,w,h);
 oval(g,light,x,y-1,w-2,h-1);
 oval(g,old?'#ca7741':birch?'#fcd991':'#f3ab5d',x,y-1,w-5,h-2);
 let ox=R(x+(r()-.5)*w*.23), oy=y-1;
 for(let j=1;j<(old?9:6);j++){
  let rad=(j+(r()-.5)*.44)/(old?9:6);
  for(let k=0;k<max(80,w*7);k++){
   let a=k/max(80,w*7)*TAU,sh=rad*(.981+.021*sin(a*4+j*.3)+.018*cos(a*7)),tx=lerp(ox,x,rad)+cos(a)*(w-4)*sh,ty=oy+sin(a)*(h-2)*sh;
   if(j%3===0)box(g,light,tx,ty+1);
   if(r()>.1)box(g,ring,tx,ty)
  }
 }
 oval(g,ring,ox,oy,old?5:3,1);box(g,dark,ox-1,oy,3,1);
 for(let j=0;j<(old?13:6);j++){
  let a=r()*TAU,dist=.43+r()*.46;let px=x+cos(a)*w,py=y-1+sin(a)*h;
  let sx=lerp(x,px,dist),sy=lerp(y-1,py,dist);
  line(g,j%3?ring:dark,px,py,sx,sy);if(j%3===0)line(g,ring,sx,sy,sx-4,sy+2);
 }
 for(let i=0;i<w*.46;i++)box(g,r()>.5?light:ring,x+(r()-.5)*w*1.4,y+(r()-.5)*h*.96,1+r()*3,1)
}
const oakPalette=['#15142b','#321e2b','#582630','#713424','#904228','#b66131','#df8c43','#ffb965'];
function bark(g,w,h,d,r,pal,root=false){
 // vertical flutes wrap the cylinder and widen at the foot of the block
 let at=(a,y)=>R(a+(root?a/w*max(0,y/h-.34)**2*18:0));
 let curve=a=>R(d*sqrt(max(0,1-(a/w)**2)));
 for(let i=-w;i<=w;i++){
  let y=curve(i);line(g,pal[0],i,y-5,at(i,h),y+h+2,2)
 }
 let i=-w;
 while(i<w){
  let a=i,b=min(w,i+I(4+r()*9)),m=R((a+b)/2),
   v=R(clamp(4.8-2.6*m/w+r()*1.6-1.35,2,6));
  if(m>w*.65)v=2;
  for(let x=a;x<=b;x++){
   let d0=curve(x),lit=x===b?1:x===a?min(7,v+1):x>b-(b-a)*.36?v-1:v;
   let y0=d0-4,x1=at(x,h),y1=d0+h+R(r()*2);
   line(g,pal[lit],x,y0,x1,y1,root?2:1);
   let q=.51+r()*.36;line(g,pal[max(1,lit-1)],lerp(x,x1,q),lerp(y0,y1,q),x1,y1);
   if(x===a||r()>.84)line(g,pal[min(7,v+2)],x,d0,x,d0+1+r()*h*.27);
   if(x===b-1||x===a+1){
    let t=.1+.66*r(),u=min(1,t+r()*.33);
    line(g,pal[max(0,v-2)],at(x,t*h),d0+t*h,at(x,u*h),d0+u*h)
   }
  }
  for(let j=0;j<4;j++){
   let t=r()*.88,u=min(1,t+.05+r()*.31),x=R(a+r()*(b-a-1));
   let clr=pal[clamp(v+(j%2===0?-2:1),1,7)];
   line(g,clr,at(x,t*h),curve(x)+t*h,at(x,u*h)+R(r()*2-1),curve(x)+u*h)
  }
  if(r()>.62){
   let py=curve(m)+h*(.23+r()*.39);
   oval(g,pal[min(7,v+1)],m,py,3,6);oval(g,pal[max(1,v-2)],m,py,2,5);
   oval(g,pal[v],m+1,py,1,3);box(g,pal[0],m,py,1,3);
  }
  i=b
 }
 for(let j=0;j<w*1.2;j++){
  let x=R((r()-.5)*2*(w-3)),y=R(r()*(h-4)+2),z=R(y+curve(x));
  let col=pal[j%3===0?1:clamp(4-R(x/w*2),1,6)];
  box(g,col,at(x,y),z,1+r()*2,1+r()*3)
 }
 line(g,'#8493b5',w,0,at(w,h*.66),h*.65);
 line(g,'#503143',w-1,3,at(w-1,h),h-1);
 line(g,pal[6],-w,0,at(-w,h*.8),h*.8)
}
let block;
function drawBlock(g){
 if(!block){
  let z=buffer(234,128);z.translate(117,34);let r=rng(38);
  oval(z,'#08112252',7,43,106,28);oval(z,'#0a122a8a',3,43,93,25);
  oval(z,'#13112c',0,43,85,24);
  bark(z,76,44,25,r,oakPalette,true);
  cutFace(z,0,0,76,25,r,true);
  for(let i=0;i<18;i++){
   let x=R((r()-.5)*88),y=R((r()-.5)*22);
   line(z,'#f3ba75',x,y+1,x+5,y+3);line(z,'#83412a',x,y,x+5,y+2);
  }
  for(let side of [-1,1]){
   for(let j=0;j<14;j++){
    let x=R(side*(57+r()*31)),y=R(61-(abs(x)-56)*.37),w=3+r()*10;
    oval(z,'#38517b',x,y+3,w,4);oval(z,'#6e8bbb',x,y,w,4);
    oval(z,side===-1?'#ffcc9b':'#aac1e0',x-2,y-2,w*.75,2)
   }
   for(let j=0;j<6;j++){
    let x=side*(58+r()*14),y=-7+r()*5;
    oval(z,'#596487',x,y+2,7,3);oval(z,side===-1?'#d9bbab':'#8ba6d2',x,y,7,3);
    oval(z,side===-1?'#ffdfad':'#caddf6',x,y-1,6,2)
   }
  }
  for(let i=0;i<36;i++){
   let side=i%2===0?-1:1,x=R(side*(38+r()*59)),y=R(62+r()*17-abs(x)*.08);
   line(z,'#142445',x-2,y+1,x+4,y+1,2);
   line(z,i%3?'#ce7940':'#754231',x-2,y,x+3,y-1,2);
   line(z,i%3?'#ffbe6b':'#db8145',x-2,y,x+2,y-1)
  }
  block=z.canvas
 }
 g.drawImage(block,-117,-34)
}
// The bark is painted once around the circumference. The views share both
// tangents so a turned piece exposes the other half without a texture seam.

;
// A piece becomes part of the yard at the exact pose where its
// centre of mass came to rest. Keep a bounded history of actual billets.
function stackPiece(p){
 p.done=true;
 for(const k of yard){
  if(!k.retire&&abs(k.p.x-p.x)<29&&abs(k.p.y-p.y)<23)k.retire=time
 }
 yard.push({p,arrived:time});
 while(yard.length>9)yard.shift()
}
function snowPile(g,behind){
 for(let i=yard.length-1;i>=0;i--){
  const k=yard[i];
  if((k.retire&&time-k.retire>.35)||time-k.arrived>9)yard.splice(i,1)
 }
 for(const {p,retire,arrived} of yard){
  if((p.nz<0)!==behind)continue;
  const alpha=retire?clamp(1-(time-retire)/.35):clamp((9-(time-arrived))/1.2);
  if(!alpha||abs(p.x)>s.W*.5/s.heroScale+85)continue;
  g.save();g.globalAlpha=alpha;
  drawPrism(g,p);
  const sink=clamp((time-arrived)*4);
  g.globalAlpha=alpha*sink*.81;
  const at=p.floor;
  for(let j=0;j<7;j++){
   const x=p.x+sin(7.4*j+p.side)*min(21,p.log.h*.3);
   box(g,j%2?'#8ca4c8':'#52688c',x,at+1+sin(j)*1.4,2+j%3,1)
  }
  g.restore()
 }
}
function feedPiece(log,x,mass){
 // One delivery per newly split volume. Recutting the same halves
 // cannot generate more fuel. Carry small kindling along a ballistic arc.
 kindling.push({t:0,x,mass,h:log.h,star:!cut.side&&starwood.split(log)})
}
function moveFuel(dt){
 for(const p of kindling)p.t+=dt;
 while(kindling.length&&kindling[0].t>=.46){
  const p=kindling.shift();
  if(p.star)starwood.serve();
  fuel=min(1,fuel+.27*p.mass);feedAt=time;
  feedStrength=sqrt(p.mass);
  sound.drop(.08+.1*feedStrength,-.55,false)
 }
}
function tossWood(g){
 if(reduceMotion)return;
 for(const p of kindling){
  const u=clamp(p.t/.46);
  // Small chips leave the exposed fibres at different angles.
  const count=p.mass>.42?3:1;
  for(let j=0;j<count;j++){
   const x=lerp(s.cx+s.heroScale*(p.x+j-1),s.fireX+4*j-4,u);
   const high=min(41+7*j,s.H*.12);
   const y=lerp(s.cy-s.heroScale*s.pitch*p.h,s.fireY-16,u)-4*u*(1-u)*high;
   const length=(10-j*2)*(1-.52*u);
   g.save();g.translate(R(x),R(y));g.rotate(.7*j-u*(5.2+j));
   box(g,'#814021',-length/2,0,length,2);
   box(g,p.star?'#fffbbe':'#ffdb83',-length/2,-1,length,1);
   if(p.star)box(g,'#ffb344',0,-3,2,5);
   box(g,'#e7944a',1,0,length*.4,1);
   g.restore()
  }
 }
}

;
// Hand-lettered title, drawn on a separate pixel grid to keep it crisp on mobile.
function titleMark(){
 let c=document.getElementById('mark'),g=c.getContext('2d');
 const glyph=[
 [
 '  ############  ',
 '       ##       ',
 ' ############## ',
 '##     ##     ##',
 '## ### ## ### ##',
 '       ##       ',
 '   ### ## ###   ',
 '                ',
 '  ############  ',
 '            ##  ',
 '            ##  ',
 '  ############  ',
 '            ##  ',
 '            ##  ',
 '  ############  ',
 '            ##  '],
 [
 '      ##        ',
 '       ##       ',
 '################',
 '     ##  ##     ',
 '    ##   ##     ',
 '    ##  ####### ',
 '   ##   ##   ## ',
 '  ###  ## #  ## ',
 ' ## # ##  ## #  ',
 '##  #  ##   ##  ',
 '    #   ## ##   ',
 '    #    ###    ',
 '    #   ####    ',
 '    #  ##  ##   ',
 '    # ##    ####',
 '    ###        #'],
 [
 ' ######   ##    ',
 ' #    # ########',
 ' ######  ##  ## ',
 ' #       ## ##  ',
 ' # #### ########',
 ' # #  #    ##   ',
 '## #  #  ###### ',
 '#  ####    ##   ',
 ' ############## ',
 '      ##        ',
 '################',
 '     ##      ## ',
 '    ##       ## ',
 '   ##        ## ',
 ' ###        ##  ',
 '##        ###   '],
 [
 '    ##   ##     ',
 ' ## ##   ##  ## ',
 ' ## #### ####   ',
 ' ## ##   ##    #',
 ' ## ##   ##   ##',
 ' ## ####  ##### ',
 '#####  ##       ',
 '       ##       ',
 '################',
 '     ######     ',
 '    ## ## ##    ',
 '   ##  ##  ##   ',
 ' ###   ##   ### ',
 '##     ##     ##',
 '       ##       ',
 '       ##       ']];
 for(let p=2;p>=0;p--){
  glyph.forEach((rows,k)=>rows.forEach((row,y)=>[...row].forEach((v,x)=>{
   if(v==='#')box(g,p===2?'#0c193a':p===1?'#7092b4':y>12?'#c6e7ff':'#f9fcff',27+k*21+x,3+y+p);
  })))
 }
 for(let side of [-1,1]){
  let x=66+side*49;
  box(g,'#d99945',x-3,11,7,1);box(g,'#ffd891',x,8,1,7);
  box(g,'#ffe9a6',x-1,10,3,3);box(g,'#fff5ce',x,11);
  line(g,'#c4985d',x+side*5,11,x+side*12,11);box(g,'#e3bd78',x+side*15,11);
 }
}

;
// Orthographic pixel renderer shared by intact rounds and rough sections.
const timberSize=184,woodPixels=timberSize*timberSize;
let timberLayer;
function makeLayer(){
 const ctx=buffer(timberSize,timberSize),frame=ctx.createImageData(timberSize,timberSize);
 return {ctx,frame,strand:new Float32Array(9),depth:new Float32Array(woodPixels),pixels:new Uint32Array(frame.data.buffer)}
}
function woodTriangle(layer,m,A,B,C,tex,shade,winding){
 const x=m[A],y=m[A+1],z=m[A+2];
 const X=m[B],Y=m[B+1],U=m[C],V=m[C+1];
 const a=X-x,b=Y-y,c=U-x,d=V-y,det=a*d-b*c;
 // The six surfaces share their edges. Reject back-facing triangles
 // before computing bounds, depth and per-pixel texture coordinates.
 if(det*winding<.0001)return;
 const l=max(0,Math.ceil(min(x,X,U))),r=min(timberSize-1,I(max(x,X,U)));
 const top=max(0,Math.ceil(min(y,Y,V))),bottom=min(timberSize-1,I(max(y,Y,V)));
 if(l>r||top>bottom)return;
 const {pixels,depth}=layer,{width,height,data}=tex;
 const da=d/det,db=-b/det,dc=-c/det,dd=a/det;
 const u=m[A+3],v=m[A+4],du=m[B+3]-u,dv=m[B+4]-v,eu=m[C+3]-u,ev=m[C+4]-v;
 const dz=m[B+2]-z,ez=m[C+2]-z;
 for(let j=top;j<=bottom;j++){
  let s=(l-x)*da+(j-y)*dc,t=(l-x)*db+(j-y)*dd;
  for(let i=l;i<=r;i++,s+=da,t+=db){
   if(s<-.0001||t<-.0001||s+t>1.0001)continue;
   const k=j*timberSize+i,h=z+dz*s+ez*t;
   if(h<=depth[k])continue;
   const tx=clamp(R(u+du*s+eu*t),0,width-1),ty=clamp(R(v+dv*s+ev*t),0,height-1);
   let color=data[ty*width+tx]||0xff291b32;
   if(shade!==1){
    const red=min(255,(color&255)*shade),green=min(255,((color>>8)&255)*shade);
    color=0xff000000|(min(255,((color>>16)&255)*shade)<<16)|(green<<8)|red
   }
   pixels[k]=color;depth[k]=h
  }
 }
}
function rasterize(p,layer){
 const mesh=p.mesh||(p.mesh=buildSection(p)),{screen,xyz,patches,fibres}=mesh;
 const {log}=p,nx=p.nx??p.side,nz=p.nz||0,k=log.d/log.w;
 const C=cos(p.roll),S=sin(p.roll),c=cos(p.tilt),s=sin(p.tilt),scale=p.scale||1;
 const {depth,pixels}=layer;
 const centre=timberSize/2;
 depth.fill(-999);pixels.fill(0);
 // Rotate about the centre of mass before projecting depth onto the snow.
 function project(v,i,out,j){
  const x=C*v[i]-S*v[i+2],y=v[i+1],z=S*v[i]+C*v[i+2];
  const along=nx*x+nz*z,q=along*(c-1)-s*y,Z=z+nz*q;
  out[j]=centre+scale*(x+nx*q);
  out[j+1]=centre+scale*(along*s+c*y+k*Z);
  out[j+2]=Z
 }
 // Bound the outline pass to the projected mesh plus its one-pixel border.
 let x0=timberSize,y0=timberSize,x1=0,y1=0;
 for(let i=0;i<xyz.length;i+=5){
  project(xyz,i,screen,i);
  x0=min(x0,screen[i]);x1=max(x1,screen[i]);
  y0=min(y0,screen[i+1]);y1=max(y1,screen[i+1]);
 }
 for(const {start,cols,rows,texture,shade,winding} of patches){
  const stride=(cols+1)*5;
  for(let j=0;j<rows;j++){
   let i=start*5+j*stride;
   for(let x=0;x<cols;x++,i+=5){
    woodTriangle(layer,screen,i,i+5,i+stride,texture,shade,winding);
    woodTriangle(layer,screen,i+5,i+stride+5,i+stride,texture,shade,winding)
   }
  }
 }
 // A one-pixel contour preserves the silhouette against the snow.
 const left=max(1,I(x0)-1),right=min(timberSize-2,Math.ceil(x1)+1);
 const bottom=min(timberSize-2,Math.ceil(y1)+1);
 for(let j=max(1,I(y0)-1);j<=bottom;j++){
  for(let i=left,idx=j*timberSize+left;i<=right;i++,idx++){
   if(depth[idx]>-999)continue;
   if(depth[idx-1]>-999||depth[idx+1]>-999||depth[idx+timberSize]>-999||depth[idx-timberSize]>-999)
    pixels[idx]=0xff393642
  }
 }
 const f=layer.strand;
 for(const v of fibres){
  for(let i=0;i<9;i+=3)project(v,i,f,i);
  for(let i=0;i<=3;i+=3){
   const dx=f[i+3]-f[i],dy=f[i+4]-f[i+1],dz=f[i+5]-f[i+2];
   const n=max(1,Math.ceil(max(abs(dx),abs(dy))));
   for(let j=0;j<=n;j++){
    const t=j/n,x=R(f[i]+dx*t),y=R(f[i+1]+dy*t),z=f[i+2]+dz*t;
    const b=y*timberSize+x;
    if(x<=1||x>=timberSize-1||z<depth[b]-1.1)continue;
    if(!i&&z>=depth[b+1]-.6)pixels[b+1]=0xff4a6b91;
    pixels[b]=i?0xffc0e1f7:0xff8aaece
   }
  }
 }
}
function renderSection(p){
 const layer=timberLayer||(timberLayer=makeLayer()),{ctx,depth,pixels,frame}=layer;
 const cached=p.frames?.[R(p.t*120)];
 if(cached&&(p.stage==='tearing'||p.stage==='recoil')){
  pixels.set(cached.pixels);depth.set(cached.depth)
 }else rasterize(p,layer);
 if(p.frames&&(p.t>.1||p.stage==='still'))p.frames=null;
 ctx.putImageData(frame,0,0);
 if(p.stage==='still'){
  const copy=buffer(timberSize,timberSize);
  copy.drawImage(ctx.canvas,0,0);p.art=copy.canvas;p.mesh=null;
  if(p.keep)p.faceDepth=depth.slice()
 }
 return ctx.canvas
}
function drawSection(g,p){
 const canvas=p.art||renderSection(p);
 g.drawImage(canvas,R(p.x)-timberSize/2,R(p.y)-timberSize/2);
 if(bladeWindow&&bladeWindow.log===p.log)overlapBlade(p,p.faceDepth||timberLayer.depth)
}
function drawPrism(g,p){
 const k=p.log.d/p.log.w,sine=sin(p.tilt),scale=p.scale;
 const drop=clamp((p.base+p.log.h/2)/snowLine);
 g.save();g.globalAlpha*=ease(clamp((p.fadeAt+.29-p.t)/.29));
 const ground=R(k*p.depth),shadeWidth=(min(21,(p.right-p.left)*.58)+17*abs(sine))*scale;
 const over=ease(clamp(.5+(p.travel-p.limit)/(2*max(10,shadeWidth))));
 if(over<1)oval(g,'rgba(20,15,41,'+(.37*(1-over))+')',p.x+3,ground,shadeWidth,6+3*abs(sine));
 if(over>0)oval(g,'rgba(20,15,41,'+(over*lerp(.07,.37,drop))+')',p.x+3,ground+snowLine,shadeWidth,6+3*abs(sine));
 drawSection(g,p);g.restore()
}
// Reuse the wood rasterizer's depth in a small window around the eye.
// It masks steel buried in the split but leaves the near handle in front.
const toolSize=88,bladeDepth=new Float32Array(toolSize*toolSize);
let bladeWindow=null;
function trackBlade(path,wood){
 bladeWindow=null;
 if(!path||path.z>70)return;
 bladeDepth.fill(-999);
 bladeWindow={log:wood,left:R(path.pose[0])-44,top:R(path.pose[1])-38}
}
function overlapBlade(p,depth){
 const dx=bladeWindow.left-R(p.x)+timberSize/2;
 const dy=bladeWindow.top-R(p.y)+timberSize/2;
 const l=max(0,-dx),r=min(toolSize,timberSize-dx);
 const top=max(0,-dy),bottom=min(toolSize,timberSize-dy);
 const cz=p.depth??p.cz;
 for(let y=top;y<bottom;y++){
  let k=y*toolSize+l,j=(y+dy)*timberSize+l+dx;
  for(let x=l;x<r;x++,k++,j++){
   const z=depth[j]+cz;
   if(z>bladeDepth[k])bladeDepth[k]=z
  }
 }
}
function clipBlade(g,path,pitch){
 const {left,top}=bladeWindow;
 const [X,Y,a,yaw]=path.pose;
 const vx=sin(yaw)*cos(a),vy=sin(a),vz=cos(a)*cos(yaw);
 const norm=vx*vx+vy*vy,radius=11*sqrt(norm);
 g.beginPath();g.rect(-2048,-2048,4096,4096);
 for(let j=0;j<toolSize;j++){
  const y=(top+j-Y)*pitch,head=path.z+max(11,23-y*.56);
  let start=-1;
  for(let i=0;i<=toolSize;i++){
   if(i<toolSize&&bladeDepth[j*toolSize+i]<=head&&start<0)continue;
   const x=left+i-X;
   const along=(x*vx+y*vy)/norm;
   const shaft=along>0&&abs(x*vy-y*vx)<radius;
   // The poll and haft are nearer than the embedded bit. A single depth
   // for the entire head shears off the eye as it passes the front bark.
   const front=shaft?max(head,path.z+along*vz+8):head;
   const covered=i<toolSize&&bladeDepth[j*toolSize+i]>front;
   if(covered&&start<0)start=i;
   if(!covered&&start>=0){g.rect(left+start,top+j,i-start,1);start=-1}
  }
 }
 g.clip('evenodd');bladeWindow=null
}

;
function drawTimber(g,log,lift){
 const {w,h,d,left,right}=log,mid=(left+right)/2,span=right-left;
 g.save();g.globalAlpha*=clamp(1-lift/150);
 const shift=log.remnant?.offset??log.shift??0;
 oval(g,'#64322790',shift+mid+4,2,span/2+9,d+2);
 oval(g,'#532528',shift+mid+2,1,span/2+2,d);
 g.restore();
 if(left===-w&&right===w){
  if(!log.standing){
   const p=placeSection(slab(log,-w,w,1),0);
   p.stage='still';log.standing=p
  }
  log.standing.y=-h/2-R(lift);drawSection(g,log.standing);return
 }
 // A side cut leaves the heavy section at the old coordinates.
 let p=log.remnant;
 if(!p||p.left!==left||p.right!==right){
  p=placeSection(slab(log,left,right,1),log.shift||0);p.stage='still';log.remnant=p
 }
 drawSection(g,p)
}
// Target, blade and crack all use the same point on the rolled top face.
function cutPoint(log,cut,u=0,y=0,x=cut.local){
 if(cut.cross){
  x=lerp(x,u<0?cut.parent.left:cut.parent.right,abs(u));u=0
 }
 let [X,Y,Z]=splitPoint(log,x,u,y);
 const p=cut.parent;
 if(p){
  const a=p.roll,c=p.cx;
  const v=(X-c)*sin(a)+Z*cos(a);X=c+(X-c)*cos(a)-Z*sin(a);Z=v
 }
 return [X+cut.offset,Y-log.h+Z*log.d/log.w]
}
function fissure(g,log,cut,progress,across=false){
 const {w,h}=log,path=[];
 const point=(x,u,y)=>cutPoint(log,cut,u,y,x);
 const push=(x,u,y)=>path.push(point(x,u,y));
 for(let j=0;j<=24;j++)push(cut.local,j/12-1,0);
 for(let i=1;i<=24;i++)push(cut.local,1,h*i/24);
 function trace(points,amount,weight){
  const reach=clamp(amount)*(points.length-1);
  for(let j=0;j<reach;j++){
   const [x,y]=points[j],[endX,endY]=points[j+1],u=clamp(reach-j);
   const X=lerp(x,endX,u),Y=lerp(y,endY,u);
   const width=1+R((weight-1)*(1-(j/reach)**1.55));
   const lip=I(width*.5)+1;
   if(width>1)line(g,log.kind===1?'#ffedce':'#f5d9a5',x+lip,y,X+lip,Y);
   line(g,'#35242a',x-I(width*.5),y,X-I(width*.5),Y,width);
   if(j>24&&j%7===2)line(g,'#543733',x,y,x+(j%2?2:-2),y+3)
  }
 }
 trace(path,progress,1+R(3*progress));
 if(across&&progress>.55){
  for(const dir of [-1,1]){
   if(across!==2&&across!==dir)continue;
   const cross=[];
   for(let i=0;i<=16;i++)cross.push(point(lerp(cut.local,dir*w,i/16),0,0));
   trace(cross,(progress-.55)/.45,2)
  }
 }
}

;
// The eye is the origin. The bit points down (+v), the ash haft runs
// towards the viewer (+z). Pitch the entire tool about its transverse axis.
const bitLength=40,seatDepth=11;
function axeView(angle,yaw=0){
 const c=cos(angle),s=sin(angle),cr=cos(yaw),sr=sin(yaw),f=670;
 return (x,v,z)=>{
  const depth=z*c-v*s;
  const scale=f/(f-depth*cr+x*sr);
  return [(x*cr+depth*sr)*scale,(v*c+z*s)*scale]
 }
}
const axeScale=.83;
function bitPose(x,y,angle,depth,pitch,yaw){
 const contact=axeView(angle,yaw)(0,bitLength-seatDepth*depth,0);
 return [x-axeScale*contact[0],y-axeScale*contact[1]/pitch,angle,yaw]
}
function forgePoll(g,view){
 function face(color,points){
  g.fillStyle=color;g.beginPath();g.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
  g.closePath();g.fill()
 }
 const p=(col,z,...pts)=>{
  let coords=[];
  for(let i=0;i<pts.length;i+=2)coords.push(...view(pts[i],pts[i+1],z));
  face(col,coords)
 };
 const l=(col,z,x,y,u,v,w=1)=>line(g,col,...view(x,y,z),...view(u,v,z),w);
 const panel=(color,...vertices)=>face(color,vertices.flatMap(v=>view(...v)));
 const dark='#100e22';
 // Tapered steel wedge, polished shoulders and glints from the fire.
 const edge=[[0,34,-27],[0,39,-14],[0,40,1],[0,38,14],[0,34,27]];
 const cheek=[[-13,4,-14],[-14,5,14],[-11,16,17]];
 p(dark,0,-14,-22,-11,-28,11,-28,14,-22,14,6,11,17,4,34,1,40,-1,40,-4,34,-11,17,-14,6);
 p('#344861',8,-12,-2,12,-2,12,10,9,23,0,39,-10,19,-12,9);
 p('#a5c7df',9,-12,2,-9,9,-6,21,0,37,-4,29,-10,16);
 p('#1a2239',9,-7,8,10,8,5,23,0,36,-5,19);
 p('#637d97',9,11,5,11,11,5,26,1,35,5,18);
 l('#ffdf9d',9,-12,5,-9,16);
 l('#edfaff',10,-9,16,-4,28);
 l('#b0d9f4',9,10,12,6,23);
 panel('#172134',[-12,5,14],[12,5,14],[10,16,17],[0,34,27],[-11,16,17]);
 panel('#46596b',[11,7,14],[8,13,17],[1,33,26],[9,16,16]);
 l('#c1e8fc',14,11,8,8,22);
 l('#ffd585',14,-13,9,-9,24,2);
 panel(dark,...cheek,...edge.slice().reverse(),[-11,16,-17]);
 panel('#354862',[-12,3,-13],[-12,4,13],[-9,15,17],[0,32,24],[0,36,10],[0,37,-14],[0,33,-24],[-10,16,-16]);
 panel('#768ca2',[-13,6,-13],[-11,17,-15],[-5,26,-18],[-3,27,-5],[-7,13,-4]);
 panel('#202a41',[-12,4,13],[-10,15,16],[-5,27,19],[-5,25,-9],[-9,12,-3]);
 panel('#a2c5de',[-3,27,-22],[-4,30,-8],[-3,30,14],[-3,26,21],...edge.slice().reverse());
 for(let i=1;i<edge.length;i++){
  line(g,i===4?'#ffcb83':'#f4fdff',...view(...edge[i-1]),...view(...edge[i]),2)
 }
 line(g,'#ffc57e',...view(-11,16,-16),...view(-4,29,-22));
 // The far and near edges of the red poll expose the top as the tool rises.
 const top=[[-11,-26,-15],[11,-26,-15],[14,-22,-12],[14,2,13],[11,7,14],[-11,7,14],[-14,2,13],[-14,-22,-12]];
 poly(g,dark,top.flatMap(v=>view(...v)));
 panel('#7d1924',[-13,-21,-12],[-13,-22,12],[-13,4,12],[-13,4,-13]);
 panel('#bf2a24',[-13,-20,-11],[-13,-21,7],[-13,-9,8],[-13,-8,-11]);
 panel('#ed4227',[-13,-7,-11],[-13,-8,8],[-13,1,10],[-13,2,-11]);
 l('#ff9861',-12,-13,-19,-13,3);
 line(g,'#5b2533',...view(-13,-7,-10),...view(-13,-7,10));
 line(g,'#fb7541',...view(-13,-21,-11),...view(-13,-21,11));
 const cap=(col,y,x,z,u,w)=>poly(g,col,[...view(-x,y,z),...view(x,y,z),...view(u,y,w),...view(-u,y,w)]);
 cap('#99302b',-25,10,-14,12,13);
 cap('#c9452d',-25,10,-11,11,7);
 cap('#661d29',-25,10,-6,11,-2);
 cap('#f26939',-25,11,7,11,11);
 p('#481925',14,-13,-23,-10,-26,10,-26,13,-23,13,2,10,8,-10,8,-13,2);
 p('#8c1f2a',14,-12,-22,-10,-25,10,-25,12,-22,12,2,8,6,-9,6,-12,1);
 p('#ce3226',14,-10,-22,8,-22,9,-3,-10,0);
 p('#ae2126',14,2,-21,9,-22,9,-5,1,-5);
 p('#f0482d',14,-12,-21,-9,-23,-8,0,-12,1);
 p('#69202b',14,9,-22,12,-20,12,1,9,4);
 l('#ff773f',15,-10,-24,9,-24,2);
 l('#ffb968',15,-10,-24,-4,-24);
 l('#ff9656',15,-11,-22,-11,-11);
 l('#ff7c45',15,-10,-7,-10,-4);
 l('#dc543b',15,-7,-18,0,-18);
 l('#793032',15,6,-11,10,-12);
 l('#94bdda',15,8,-24,10,-23);
 l('#ffb97f',15,-10,-18,-9,-17);
 l('#63202c',16,-7,-10,6,-10);
 oval(g,dark,...view(0,0,16),10,10);
 oval(g,'#683427',...view(0,0,16),8,8)
}

// A long ash handle disappears past the near edge of the viewport.
// The screen-space normal of the projected shaft gives its two silhouettes.
function ashHaft(g,view,angle,yaw){
 const dx=sin(yaw)*cos(angle),dy=sin(angle),len=Math.hypot(dx,dy);
 const nx=dy/len,ny=-dx/len;
 const point=(z,u=0)=>{
  const [x,y]=view(0,0,z);
  const w=lerp(6.3,8.3,clamp((z-80)/410))*670/(670-z*cos(angle)*cos(yaw));
  return [x+nx*u*w,y+ny*u*w]
 };
 // Four projected corners are enough. Canvas clips the long handle to
 // the viewport without allocating or sorting per-scanline intersections.
 const band=(color,u,v,a=13,b=553)=>{
  g.fillStyle=color;g.beginPath();g.moveTo(...point(a,u));
  g.lineTo(...point(a,v));g.lineTo(...point(b,v));g.lineTo(...point(b,u));g.closePath();g.fill()
 };
 // Pull the wood past the frame without ever drawing the cut end.
 band('#160f20',-1.18,1.18);band('#51242a',-1.02,1.02);
 band('#814128',-1,.76);band('#af5e2c',-.96,.33);
 band('#d78a41',-.85,-.13);band('#ffbf69',-.75,-.59);
 band('#8c4425',.14,.45);band('#4f2023',.72,.94);
 const grain=rng(914);
 for(let i=0;i<32;i++){
  let z=55+grain()*365,u=grain()*1.65-.82;
  line(g,i%3?'#632e226e':'#ffbc6d9a',...point(z,u),...point(z+10+grain()*48,u+grain()*.12-.06))
 }
 // Binding at the eye wraps across the rounded handle, lit on the fire side.
 const arc=(z,u)=>point(z-6*sqrt(max(0,1-u*u))+u*2,u*1.38);
 band('#271723',-1.45,1.45,12,47);
 for(let j=0;j<7;j++){
  const z=14+j*4.7;
  for(let i=-6;i<6;i++){
   const u=i/6,v=(i+1)/6;
   let col=i<-4?'#ab6d38':i<0?'#e9b563':i<3?'#c08d50':'#795033';
   line(g,'#502d25',...arc(z,u),...arc(z,v),2);
   line(g,col,...arc(z+2,u),...arc(z+2,v),2);
   if(i===-3)box(g,'#ffe2a0',...arc(z+2,u),2)
  }
 }
}
const axeLayer=buffer(96,104);
function drawAxe(g,pose,pitch,mask=Infinity){
 const [x,y,angle,yaw]=pose,view=axeView(angle,yaw);
 const z=axeLayer;
 z.clearRect(0,0,96,104);z.save();z.translate(48,46);
 if(Number.isFinite(mask)){z.beginPath();z.rect(-48,-46,96,46+R(mask));z.clip()}
 forgePoll(z,view);z.restore();
 g.save();g.translate(x,y);g.scale(axeScale,axeScale/pitch);
 g.drawImage(z.canvas,-48,-46);ashHaft(g,view,angle,yaw);
 g.restore()
}
function drawLodgedAxe(g,x,y,angle,depth,pitch,yaw,opening=0){
 const pose=bitPose(x,y,angle,depth,pitch,yaw);
 g.save();g.globalAlpha=1-opening;
 oval(g,'#4c212c65',x,y,12,3);oval(g,'#391728b3',x,y,6,2);
 g.restore();
 drawAxe(g,pose,pitch,(y-pose[1])*pitch/axeScale+opening*21)
}

;
// The bite, wedge and afterstroke are tied to one material point. A roll
// of a retained half changes the projected position of the next bite.
function planStroke(timber,cut){
 const [x,y]=cutPoint(timber,cut);
 const l=cutPoint(timber,cut,-.7),r=cutPoint(timber,cut,.7);
 const woodYaw=Math.atan2(r[0]-l[0],max(1,(r[1]-l[1])*timber.w/timber.d));
 const dx=x/timber.w,grip=Math.tanh(1.04*dx);
 // A slight offset at the wrist leaves the near seam in sight. Keep the
 // bit planted at its material coordinate, even on a rolled half.
 const yaw=cut.cross?cut.parent.side*1.29:clamp(.70*grip+.36*woodYaw+.18*(1-grip*grip),-.74,.74);
 return {x,y,yaw,log:timber,banks:[],reach:clamp(1.35*grip,-1,1)}
}
function axeTrack(){
 if(phase==='ready'||phase==='collect')return null;
 const {pitch,heroScale:k}=s;
 const low=(s.H-s.cy)/(k*pitch)+60;
 const impact=.506,seat=.437;
 function bit(X,Y,angle,depth,turn,clip=0,z=0){
  return {X,Y,angle,depth,turn,clip,z,pose:bitPose(X,Y,angle,depth,pitch,turn)}
 }
 // Bring the head up from the right shoulder. The same point begins the
 // downstroke if the hand lets go before reaching full height.
 if(phase==='lifting'||phase==='swing'){
  if(phase==='lifting'&&(charge<.15||reduceMotion))return null;
  const u=phase==='lifting'?0:clamp(age/swingDuration());
  const lift=ease(clamp((charge-.14)/.86));
  const q=1-u,arc=q*q*(3-2*q);
  const high=lerp((s.W*.5+38)/k,min(137,s.W*.28/k),lift);
  const top=lerp(-105,(s.H*.245-s.cy)/(k*pitch),lift);
  const x=strike?.x||0,y=strike?.y||0;
  const crest=(1-lift)*sin(PI*u)*95;
  return bit(lerp(x,high,arc),lerp(top,y,u*u)-crest,
    impact-.22*arc+.22*q*u,0,lerp(strike?.yaw||0,.91,arc))
 }
 const {x,y,yaw,reach,log:wood}=strike;
 if(phase==='fracture'){
  const d=hitSplit?clamp(age/fractureTime):1-(1-clamp(age/fractureTime))**2;
  return bit(x,y,lerp(impact,seat,d),d,yaw,1)
 }
 if(!hitSplit){
  const kick=reduceMotion?0:.057*sin(age*59)*Math.exp(-age*17);
  // Pry the edge out along its channel, then clear the crown before
  // swinging back to the grip. Fast repeats shorten only the recovery.
  const lift=ease(clamp((age-.15)/.076));
  if(lift<1)return bit(x,y,seat+kick-.086*lift,1-lift,yaw,1);
  const t=clamp((age-.226)/.119),q=ease(t);
  const dir=reach<-.3?-1:1;
  return bit(x+dir*(s.W*.5/k+40-dir*x)*q,y-32*sin(t*PI)+q*q*(low-y),
     seat-.086+.15*q,0,yaw+(.68*dir-yaw)*q,0,78*q)
 }
 const hard=burst,drive=hard?.135:trimmed?.099:.112;
 const through=clamp(age/drive),a=through*(1.65-.65*through);
 const recovery=hard?.21:.201,out=clamp((age-drive)/recovery);
 if(out>=1)return null;
 // Sample the moving seam at the current blade height. Both banks are
 // weighted equally: the blade passes through the gap, not the mass centre.
 const level=wood.h*a;
 const P=splitPoint(wood,cut.local,0,level);
 let mid=0,total=0;
 for(const p of strike.banks){
  const [sx]=stitchPoint(p,P);
  mid+=sx;total++
 }
 const limit=trimmed&&wood.bevel?wood.w*.62:8;
 const track=total?clamp(mid/total-x,-limit,limit):0;
 const deflect=cut.side?cut.side*2.1:0;
 const dwell=clamp((age-drive)/.072);
 // Match the last downward speed through the wood at the start of
 // the follow-through, even on a taller mobile viewport.
 const speed=clamp((-.35*(y+2)*recovery)/(drive*low));
 const pull=ease(out),slide=out*lerp(speed,1,out);
 const drawSide=reach*.87+wood.grain.dir*.09;
 const X=x+(track+deflect)*(trimmed?min(1,a*3):a)*(1-pull)+drawSide*out*out*(s.W*.56/k+20);
 const Y=lerp(y,-2,a)+low*slide;
 const angle=seat-.068*a+.045*dwell+.13*pull;
 // Draw the eye towards the near rim as the bit travels down the split.
 // Slivers have a much shorter chord and need less forward travel.
 const chord=sqrt(max(0,wood.w**2-cut.local**2));
 return bit(X,Y,angle,1-a,yaw+.086*reach*a+.07*reach*pull,1-clamp(a*3),
    chord*(.22+.47*ease(clamp(a*2.7)))+9*dwell+80*pull)
}
function axeMotion(g,path=axeTrack()){
 if(!path)return;
 const {X,Y,angle,depth,turn,pose,clip}=path;
 if(clip>0)drawLodgedAxe(g,X,Y,angle,depth,s.pitch,turn,1-clip);
 else drawAxe(g,pose,s.pitch)
}
function axeShadow(g,path){
 if(!path)return;
 const {X,Y,angle,turn}=path;
 const near=clamp(1-abs(Y)/170);
 const slope=sin(turn)/max(.28,Math.tan(angle));
 g.save();g.globalAlpha=near*(reduceMotion?.19:.33);
 const dx=slope*103+16,foot=clamp(Y,-4,68);
 poly(g,'#10112c',[X-4,foot,X+4,foot,X+dx+8,foot+109,X+dx-7,foot+109]);
 oval(g,'#141426',X,foot,9,3);g.restore()
}

;
function drawPieces(g,list,behind=false){
 for(let p of list){
  if((p.nz<0&&p.base>0)!==behind)continue;
  if(!p.keep){drawPrism(g,p);continue}
  g.save();
  if(phase==='collect')g.globalAlpha=clamp(1-age/.18);
  oval(g,'#10112669',p.x+2,0,(p.right-p.left)/2+3,p.log.d);
  drawSection(g,p);g.restore()
 }
}
function drawDebris(g){
 drawFibres(g);
 for(let p of shards){
  g.save();g.globalAlpha=clamp((1.24-p.t)*3.5);g.translate(R(p.x),R(p.y));g.rotate(p.a);
  if(p.w>7){
   line(g,'#935432',-p.w*.5,0,p.w*.22,1,2);
   line(g,'#f3c376',-p.w*.5,-1,p.w*.5,1);
   line(g,'#ffe1a0',-p.w*.23,-1,p.w*.38,0)
  }else{
   box(g,p.color,0,0,p.w,p.h);if(p.h>1)box(g,'#ffdf8e',0,0,p.w)
  }
  g.restore()
 }
}
function drawSkyEvent(g){
 let dt=time-celebrate;
 if(reduceMotion||dt>5)return;
 for(let j=0;j<9;j++){
  let q=(dt-j*.37)/.78;if(q<0||q>1)continue;
  let x=s.cx+(j%3-1)*s.W*.21+71-137*q,y=8+j%4*9+q*52;
  for(let k=0;k<29;k++){g.globalAlpha=(1-k/29)*sin(q*PI);box(g,'#ffe5a0',x+k,y-k*.38,2,1)}
  glow(g,x,y,11,11,'255,201,120',.52);g.globalAlpha=1;box(g,'#fffde0',x,y,2,2)
 }
}
// Hold-to-chop keeps the same cut until the pointer changes its position.
const guide=buffer(160,72);
let guideCut;
function drawGuide(g){
 if(guideCut!==cut){
  guideCut=cut;guide.setTransform(1,0,0,1,80,110);
  guide.clearRect(-80,-110,160,72);
  let a=cutPoint(log,cut,-1);
  for(let j=1;j<=14;j++){
   const b=cutPoint(log,cut,j/7-1);
   line(guide,'#58292b99',a[0]-1,a[1],b[0]-1,b[1],2);
   line(guide,'#ffe9ae',...a,...b);a=b
  }
 }
 g.drawImage(guide.canvas,-80,-110)
}
function paint(clock=time+weatherOffset){

 const g=ctx,k=s.heroScale,dt=time-hitTime;
 const weight=(.65+power)*sqrt(impactMass);
 const shake=!reduceMotion&&dt<.096?R((1-dt/.096)*sin(dt*98)*weight*2.15):0;
 let amt=stock(),warm=heat,fireTime=reduceMotion?clock*.34:clock;
 const listening=places.mode==='snow';
 g.drawImage(back,0,0);
 aurora.draw(g,s,clock);
 if(listening)stillness.paint(g,s);
 drawSkyEvent(g);
 drawCabin(g,s.cottageX,s.cottageY,s.cottageScale,clock,warm);
 if(warm>0)glow(g,s.cottageX+7,s.cottageY-19,125,77,'255,143,53',warm*.26);
 if(!reduceMotion)snow(g,s,flakes,clock,false);
 g.save();g.translate(s.rackX,s.rackY);g.scale(s.rackScale,s.rackScale);
 g.drawImage(rackArt(amt),-75,-90);g.restore();
 let flash=clamp(1-(time-feedAt)/.55),flare=flash*feedStrength;
 glow(g,s.fireX+9,s.fireY,146*s.fireScale,102*s.fireScale,'255,146,60',.1+warm*.61+flare*.24);
 const flicker=drawFire(g,s.fireX,s.fireY,s.fireScale,fireTime,clamp(warm+flare*.14),flash);
 tossWood(g);
 starwood.draw(g);
 visitors.paint(g,s);
 if(listening){if(!reduceMotion)snow(g,s,flakes,clock,true);return}
 g.save();g.translate(s.cx,s.cy+shake);g.scale(k,k*s.pitch);
 if(!reload&&warm>.2)poly(g,'#0b16384d',[0,25,46,12,113,86,70,95]);
 const path=axeTrack();
 trackBlade(phase==='return'&&hitSplit?path:null,strike?.log);
 snowPile(g,true);
 drawPieces(g,fragments,true);
 drawBlock(g);
 snowPile(g,false);
 axeShadow(g,path);
 if(rests.length)drawPieces(g,rests);
 else if(!reload||landing){
  let lift=0;
  if(landing){
   const p=clamp((age-dropDelay())/.26);
   lift=(1-p*p)*(reduceMotion?22:(s.cy+45)/(k*s.pitch));
   if(p===1)lift=2.4*sin(PI*clamp((age-dropDelay()-.26)/.06))
  }
  drawTimber(g,log,lift);g.globalAlpha=1
  if(starwood.marked(log))starwood.decorate(g,log,lift);
  if(!remaining&&!cracked)album.target(g,log,lift)
 }
 if(phase==='lifting'&&!cracked)drawGuide(g);
 if(crackDepth>0&&!cut.loose)fissure(g,log,cut,crackDepth,phase==='fracture'&&(burst?2:fork));

 glow(g,-68,-24,81,100,'255,148,42',.025+.13*warm+.085*flicker);
 drawPieces(g,fragments);
 g.save();if(bladeWindow)clipBlade(g,path,s.pitch);
 axeMotion(g,path);g.restore();drawDebris(g);g.restore();
 if(strike&&dt<.22&&!reduceMotion){
  const u=dt/.22;
  g.save();g.globalAlpha=.64*(1-u);
  for(let i=0;i<16;i++){
   const r=(4+i%6*5)*u;
   const x=s.cx+k*(strike.x+sin(i*9)*r);
   const y=s.cy+k*s.pitch*(strike.y-(6+i%5*4)*u+10*u*u);
   oval(g,i%2?'#ffeed2':'#f8c784',x,y,1+u*2,1+u)
  }
  g.restore()
 }
 if(focusPoint&&time-focusPoint.t<.36){
  g.save();g.globalAlpha=.63*clamp((.36-time+focusPoint.t)/.12);
  oval(g,'#eeefff',focusPoint.x*s.W,focusPoint.y*s.H,6,6);g.restore()
 }
 if(!reduceMotion)snow(g,s,flakes,clock,true);
 album.flight(g)
}

;
// Embedded field sounds and local foley. Respect browser autoplay and the saved sound preference.
const sound = (() => {
  'use strict';
  const rate = 32000;
  const clamp = v => Math.min(1, Math.max(0, Number(v) || 0));
  const rand = (min, max) => min + Math.random() * (max - min);
  const noise = () => Math.random() * 2 - 1;
  const clips=/* AUDIO_BANK */{}, decoded=Object.create(null);
  let ctx, master, fire, score, air, effects, impacts;
  let place="yard";
  let musicOn=true, effectsOn=true, indoors=false;
  let pressure = 0, lastContact = 0;
  let enabled = true, warmth = 0, unavailable = false, hasGesture = false;
  const running = () => ctx?.state==='running'||typeof ctx?.startRendering==='function';
  const audible = () => enabled && !document.hidden && running();

  function fade(node, level, seconds) {
    if (!node) return;
    const at = ctx.currentTime;
    node.gain.cancelScheduledValues(at);
    node.gain.setTargetAtTime(level, at, seconds);
  }

  function sync() {
    if (!ctx || !master) return;
    fade(master, audible() ? 0.84 : 0, 0.009);
    if (enabled && !document.hidden && !running() && hasGesture) {
      try { ctx.resume()?.catch(() => {}); } catch {}
    }
  }

  function play(buffer, level, pan, speed = 1, loop = false, output = effects) {
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = buffer;
    src.playbackRate.value = speed;
    src.loop = loop;
    gain.gain.value = level;
    src.connect(gain);
    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, Number(pan) || 0));
      gain.connect(panner);
      panner.connect(output);
    } else {
      gain.gain.value *= Math.SQRT1_2;
      gain.connect(output);
    }
    src.start();
    src.onended = () => { src.disconnect(); gain.disconnect(); };
  }

  // A small, irregular excitation striking a damped wooden surface.
  function resonance(samples, start, freq, seconds, strength, sr = rate) {
    const end = Math.min(samples.length, start + Math.ceil(sr * seconds * 6));
    const w = 2 * Math.PI * freq / sr;
    const r = Math.exp(-1 / (seconds * sr));
    const a = 2 * r * Math.cos(w), b = r * r;
    let prev = Math.sin(w) * strength, prev2 = 0;
    for (let i = start; i < end; i++) {
      samples[i] += prev;
      const next = a * prev - b * prev2;
      prev2 = prev;
      prev = next;
    }
  }

  function crunch(samples, start, seconds, strength, sr = rate) {
    const end = Math.min(samples.length, start + Math.ceil(sr * seconds * 6));
    const decay = Math.exp(-1 / (seconds * sr));
    let low = 0, amp = strength;
    for (let i = start; i < end; i++) {
      const n = noise();
      low += 0.32 * (n - low);
      samples[i] += (n - 0.67 * low) * amp;
      amp *= decay;
    }
  }

  // Band-limited friction: compressing snow is duller than fibres scraping steel.
  function rub(samples, start, seconds, strength, brightness) {
    const n = Math.min(samples.length - start, Math.round(rate * seconds));
    let high = 0, low = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      high += brightness * (1 - 0.6 * t) * (noise() - high);
      low += brightness * 0.18 * (high - low);
      const envelope = Math.min(1, 15 * t) * (1 - t) ** 2;
      samples[start + i] += (high - low) * strength * envelope;
    }
  }

  function contact(buffer, level, pan) {
    // Reserve headroom for two halves landing in the same frame.
    const now = ctx.currentTime;
    pressure *= Math.exp(-Math.max(0, now - lastContact) / 0.035);
    const excess = Math.max(0, pressure + level - 0.9);
    const gain = level / (1 + 1.6 * excess);
    pressure += level;
    lastContact = now;
    play(buffer, gain, pan, 1, false, impacts);
  }

  function setWarmth(value) {
    warmth = clamp(value);
    fade(fire, .092+.125*warmth, .37);
  }

  function mix(music, fx) {
    musicOn=music; effectsOn=fx;
    fade(score,musicOn?scoreLevel():0,.105);
    fade(effects,effectsOn?1:0,.018);
  }

  function bus(level) {
    const node=ctx.createGain();
    node.gain.value=level; node.connect(master);
    return node;
  }

  // Decode short transients first. Each loop runs on its own clock and
  // fades independently, so toggling music doesn't restart the fire.
  async function ambience() {
    const names=['hit0','hit1','hit2','hit3','snow','fire','music'];
    const downloads=names.map(async name=>{
      if(clips[name])return null;
      try{
        const response=await fetch('./audio/'+name+'.mp3');
        if(response.ok)return await response.arrayBuffer()
      }catch{}
      return null
    });
    for(const [index,name] of names.entries()){
      try {
        const b64=clips[name];
        const data=b64?(Uint8Array.fromBase64?Uint8Array.fromBase64(b64):Uint8Array.from(atob(b64),c=>c.charCodeAt(0))).buffer:
          await downloads[index];
        if(!data)continue;
        const buffer=await ctx.decodeAudioData(data);
        decoded[name]=buffer;
        if(name==='snow'){play(buffer,1,0,1,true,air);fade(air,indoors?.039:place==="snow"?.149:.118,.47)}
        if(name==='fire'){play(buffer,1,-.21,1,true,fire);setWarmth(warmth)}
        if(name==='music'){play(buffer,1,0,1,true,score);fade(score,musicOn?scoreLevel():0,.67)}
      } catch { /* The original procedural strike still works without a decoder. */ }
    }
  }

  function prepare() {
    if (unavailable) return;
    if (!ctx && enabled && !document.hidden) {
      try {
        const Engine = window.AudioContext || window.webkitAudioContext;
        if (!Engine) { unavailable = true; return; }
        ctx = new Engine({ latencyHint: 'interactive' });
        ctx.addEventListener?.('statechange',()=>{ if(running())sync() });
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        effects=bus(effectsOn?1:0);
        fire=bus(0); air=bus(0); score=bus(0);
        impacts = effects;
        if (ctx.createDynamicsCompressor) {
          // Only overlapping transients reach the limiter. The wind and fire
          // bypass it so their volume stays constant between blows.
          impacts = ctx.createDynamicsCompressor();
          impacts.threshold.value = -4;
          impacts.knee.value = 2;
          impacts.ratio.value = 16;
          impacts.attack.value = 0.001;
          impacts.release.value = 0.075;
          impacts.connect(effects);
        }
        document.addEventListener('visibilitychange', sync);
        // Keep the gesture's first swing responsive on slower phones.
        setTimeout(ambience, 0);
      } catch {
        unavailable = hasGesture;
        ctx = master = null;
        return;
      }
    }
    sync();
  }

  function unlock(){
    hasGesture=true;
    if(!ctx)prepare();
    else sync()
  }
  // Cold device creation and MP3 decode can otherwise occupy the first
  // downstroke. Browsers with autoplay restrictions resume on first input.
  function firstInput(e){
    if(!enabled||running()||e.target.closest?.('#introAudio,#sound'))return;
    unlock()
  }
  document.addEventListener('pointerdown',firstInput,true);
  document.addEventListener('keydown',firstInput,true);
  setTimeout(prepare, 0);

  function swing(power) {
    if (!master || !audible() || !effectsOn) return;
    const p = clamp(power), buf = ctx.createBuffer(1, rate * 0.17, rate);
    const data = buf.getChannelData(0);
    let fast = 0, slow = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      const env = Math.pow(4 * t * (1 - t), 3);
      fast += (0.093 + env * 0.17) * (noise() - fast);
      slow += (0.018 + 0.065 * t) * (fast - slow);
      data[i] = (fast - slow) * env;
    }
    play(buf, 0.045 + 0.045 * p, 0.17, rand(0.94, 1.02) + 0.17 * p);
  }

  function prepareStrike(power, split, density, pan, fraction) {
    if (!master || !audible() || !effectsOn) return;
    const p = clamp(power), hard = clamp((density - 1) * 2);
    const mass = Math.sqrt(clamp(fraction));
    const buf = ctx.createBuffer(1, rate * 0.18, rate);
    const data = buf.getChannelData(0);
    const scale = rand(0.94, 1.06) * (1.62 - 0.62 * mass) * (1 - 0.13 * hard);
    // The block stays put. Only the round's modes change with its mass.
    const weight = 0.45 + 0.55 * mass;
    resonance(data, 36, rand(91, 109), 0.023, weight * (0.43 + 0.2 * p));
    resonance(data, 10, 196 * scale, 0.021, 0.43 + 0.1 * hard);
    resonance(data, 19, 339 * scale, 0.016, -0.33);
    resonance(data, 0, 568 * scale, 0.011, 0.24);
    resonance(data, 3, rand(890, 1190) * scale, 0.006, 0.20 + 0.07 * hard);
    rub(data, 0, 0.032, 0.81, 0.24);
    crunch(data, 0, 0.003, 0.22 + 0.12 * p);
    // The fibres give way a moment after the blade hits. Keep this second
    // pulse distinct from the short thump of an axe which stays embedded.
    const release = rand(0.017, 0.026) * (1.16 - 0.25 * p);
    if (split) {
      const pos = Math.round(rate * release);
      const snap = (0.69 + 0.31 * mass) * (0.78 + 0.22 * p);
      resonance(data, pos, rand(238, 275) * scale, 0.014, -0.37 * snap);
      resonance(data, pos + 8, rand(472, 538) * scale, 0.010, 0.33 * snap);
      resonance(data, pos + 19, rand(760, 926) * scale, 0.007, 0.25 * snap);
      rub(data, pos, 0.023, snap, 0.57);
      crunch(data, pos, 0.003, 0.24 * snap);
    }
    const groups = split ? 2 + Math.round(3 * mass) : 1;
    let at = split ? release : rand(0.003, 0.008);
    for (let j = 0; j < groups; j++) {
      const amp = (split ? 0.34 : 0.14) * (1 - j / groups * 0.76);
      const count = 2 + Math.floor(rand(0, 2));
      for (let k = 0; k < count; k++) {
        const pos = Math.round(rate * (at + k * rand(0.001, 0.004)));
        const strength = amp * rand(0.6, 1.07);
        crunch(data, pos, rand(0.001, 0.0027), strength * 0.68);
        resonance(data, pos, rand(590, 1770) * scale, 0.004, strength * 0.89);
      }
      at += rand(0.005, 0.012) * (1 + j * 0.13);
    }
    // End the close sound before the physics system triggers each landing.
    let echo = 0;
    for (let i = 0; i < data.length; i++) {
      const reflected = i > 640 ? data[i - 640] * 0.055 : 0;
      echo += 0.3 * (reflected - echo);
      const tail = Math.min(1, (data.length - 1 - i) / 480);
      data[i] = Math.tanh((data[i] + echo) * 1.36) * tail;
    }
    const sample=decoded[!split?'hit0':mass<.57?'hit2':hard>.55?'hit3':'hit1'];
    let tear;
    if(sample&&split){
      const delay=.034+.044*hard+.015*mass-.014*p;
      tear=ctx.createBuffer(1,rate*.21,rate);
      const channel=tear.getChannelData(0);
      const pos=Math.floor(delay*rate);
      rub(channel,pos,.085,.78,.49);
      for(let i=0;i<6;i++){
        const t=pos+Math.floor(i*rand(.005,.011)*rate);
        crunch(channel,t,.0023,.19-i*.024);
        resonance(channel,t,rand(410,1370)*scale,.004,.092);
      }
    }
    return {buf,tear,sample,p,mass,hard,pan}
  }

  function strike(cue) {
    if(!cue||!audible()||!effectsOn)return;
    const {buf,tear,sample,p,mass,hard,pan}=cue;
    if(sample)play(sample,(.49+.32*p)*(.8+.2*mass),pan,rand(.965,1.035)*(1.16-.15*mass-.09*hard),false,impacts);
    contact(buf, (sample?.43:1)*(.58+.31*p)*(.7+.3*mass), pan);
    if(tear)contact(tear,.23+.21*mass,pan)
  }

  function drop(size, pan = 0, snow = false) {
    if (!master || !audible() || !effectsOn) return;
    const mass = Math.sqrt(clamp(size)), pitch = rand(0.91, 1.09) * (1.52 - 0.64 * mass);
    const buf = ctx.createBuffer(1, rate * 0.18, rate), data = buf.getChannelData(0);
    if (snow) {
      // A single wooden knock, then the rough edge drags through loose snow.
      resonance(data, 24, 91 * pitch, 0.021, 0.47);
      resonance(data, 42, 177 * pitch, 0.014, -0.26);
      resonance(data, 7, 346 * pitch, 0.010, 0.18);
      resonance(data, 3, 624 * pitch, 0.005, 0.105);
      rub(data, 0, 0.058, 1.21, 0.095);
      const drag = Math.round(rate * rand(0.009, 0.022));
      rub(data, drag, rand(0.079, 0.121), 0.46, 0.32);
      for (let i = 0; i < 7; i++) {
        rub(data, drag + Math.round(rand(0, 0.056) * rate), 0.014, 0.14, 0.41);
      }
    } else {
      // A fresh round set on the chopping block has a harder, hollow contact.
      resonance(data, 13, 112 * pitch, 0.026, 0.38);
      resonance(data, 6, 243 * pitch, 0.019, -0.29);
      resonance(data, 0, 437 * pitch, 0.012, 0.23);
      rub(data, 0, 0.038, 0.58, 0.32);
      crunch(data, 0, 0.004, 0.12);
    }
    contact(buf, snow ? 0.16 + 0.32 * mass : 0.10 + 0.31 * mass, pan);
  }

  function unstick(power, pan = 0) {
    if (!master || !audible() || !effectsOn) return;
    const p = clamp(power);
    const buf = ctx.createBuffer(1, rate * 0.14, rate), data = buf.getChannelData(0);
    const length = rand(0.068, 0.086) - 0.019 * p;
    rub(data, 0, length, 0.59, 0.23);
    // Fibres catch on the steel and slip more quickly as the blade loosens.
    for (let j = 0; j < 8; j++) {
      const t = j / 8;
      const at = Math.round(rate * length * (1 - (1 - t) ** 1.5));
      rub(data, at, 0.013, rand(0.23, 0.41), rand(0.31, 0.47));
      resonance(data, at, rand(325, 740), 0.004, rand(0.063, 0.16));
    }
    const release = Math.round(rate * length);
    resonance(data, release, rand(180, 255), 0.007, 0.18);
    rub(data, release, 0.026, 0.37, 0.36);
    contact(buf, 0.18 + 0.11 * p, pan);
  }

  // Soft cloth, footsteps and a wooden latch share the existing effects bus.
  function story(name){
    if(name==='inside'||name==='yard'||name==='wind'){
      indoors=name==='inside';
      fade(air,indoors?.039:place==="snow"?.149:.118,.43);
      if(name!=='wind'){setWarmth(indoors?.54:.13+.87*heat);return}
    }
    if(name==='coal')setWarmth(0);
    if(!master||!audible()||!effectsOn)return;
    const buf=ctx.createBuffer(1,rate*(name==='wind'?1.45:.57),rate),data=buf.getChannelData(0);
    if(name==='step'||name==='snow'){
      const snow=name==='snow';
      resonance(data,0,rand(86,109),.024,snow?.25:.45);
      resonance(data,90,rand(177,203),.016,snow?.09:.17);
      rub(data,0,snow?.23:.08,1.1,snow?.16:.085);
      if(snow)rub(data,630,.11,.46,.32)
    }else if(name==='axe'||name==='latch'||name==='coal'){
      const metal=name==='axe';
      for(let j=0;j<3;j++){
        const at=j*(metal?420:1050);
        resonance(data,at,metal?685+j*601:234+j*157,metal?.083:.029,.15/(j+1));
        crunch(data,at,.004,.14)
      }
    }else{
      rub(data,0,buf.duration,1.13,name==='wind'?.026:name==='cloth'?.27:.109);
      if(name==='cloth')rub(data,4900,.31,.68,.15)
    }
    play(buf,name==='wind'?.26:name==='snow'?.18:.115,0,rand(.94,1.04))
  }

  function scoreLevel(){return place==='snow'?.118:place==='room'?.173:.214}
  function scene(where){
    place=where;
    fade(score,musicOn?scoreLevel():0,.66);
    fade(air,place==='room'?.039:place==='snow'?.149:.118,.48);
    if(where==='room')setWarmth(.67+.21*heat)
  }

  // Cache each close sound once. Variations in tuning and pan stay on the
  // source node so rapid steps do not synthesize another long buffer.
  const sounds=Object.create(null),recent=Object.create(null);
  function foley(name,pan=0){
    if(!master||!audible()||!effectsOn)return;
    const now=ctx.currentTime;
    if(now-(recent[name]??-5)<(name==='purr'?1.95:name==='stoke'?.68:.12))return;
    recent[name]=now;
    if(!sounds[name]){
      const len=name==='purr'?2.22:name==='warm'?1.38:.72;
      const buf=ctx.createBuffer(1,Math.ceil(rate*len),rate),a=buf.getChannelData(0);
      let level=.16;
      if(name==='purr'){
        let f=0,lp=0,hp=0;
        for(let i=0;i<a.length;i++){
          const t=i/rate,b=Math.sin(5.9*t);
          f+=(24.8+1.85*b+.4*Math.sin(13*t))/rate;
          const pulse=(.5+.5*Math.sin(f*2*Math.PI))**3;
          lp+=.066*(noise()-lp);hp+=.011*(lp-hp);
          const env=Math.min(1,t*4,(len-t)*3)*(.22+.78*Math.abs(b));
          a[i]=env*(.53*Math.sin(8*Math.PI*f)+.21*Math.sin(14*Math.PI*f)+1.8*(lp-hp))*(.37+.63*pulse)
        }
        level=.18
      }else if(name==='bird'){
        let f=0;
        for(let i=0;i<a.length;i++){
          const t=i/rate,u=t<.22?t/.14:(t-.22)/.19;
          if(u>1)continue;
          f+=(t<.22?2650+550*Math.sin(u*2.6):2620-580*u+80*Math.sin(14*u))/rate;
          a[i]=Math.sin(f*2*Math.PI)*Math.sin(u*Math.PI)**2*.51
        }
        level=.042
      }else if(name==='ember'){
        // A single light ceramic clink when the sparks settle.
        resonance(a,22,1025,.089,.28);resonance(a,46,2382,.042,.12);
        resonance(a,112,568,.064,.19);level=.115
      }else if(name==='tea'){
        resonance(a,15,1310,.074,.18);resonance(a,19,3010,.036,.11);
        rub(a,5600,.44,.85,.052);
        for(let j=0;j<5;j++)resonance(a,5600+j*1060,rand(590,840),.012,.039)
      }else if(name==='stoke'||name==='warm'){
        rub(a,0,len,1.2,.074);
        if(name==='stoke'){
          resonance(a,30,165,.021,.34);resonance(a,1410,237,.022,.19);
          for(let j=0;j<14;j++)crunch(a,Math.floor(rand(1900,17300)),.002,rand(.08,.26))
        }else rub(a,10130,.68,.67,.178)
      }else if(name==='step'){
        resonance(a,19,102,.022,.44);resonance(a,45,186,.018,.16);
        rub(a,120,.13,.91,.14);level=.10
      }else if(name==='blanket'){
        rub(a,0,.32,.9,.29);rub(a,4600,.21,.49,.51);level=.095
      }else{
        const paw=name==='fox'||name==='rabbit';
        rub(a,0,paw?.19:.35,1.08,.14);
        if(paw){rub(a,5020,.22,.88,.16);resonance(a,5040,138,.018,.18)}
        if(name==='fox')rub(a,7930,.36,1.3,.048);
        level=.145
      }
      sounds[name]={buf,level}
    }
    const {buf,level}=sounds[name];
    play(buf,level,pan,rand(.951,1.052))
  }

  return {
    get playing(){return !!master && audible()},
    story, foley, scene,
    unlock, swing, prepareStrike, strike, drop, unstick, setWarmth, mix,
    setEnabled(value) {
      enabled = !!value;
      if (enabled && hasGesture) unlock();
      else sync();
    }
  };
})();

;
const el=id=>document.getElementById(id), canvas=el('field'), ctx=canvas.getContext('2d',{alpha:false}),
 game=el('game'), modal=el('rest'),hint=el('hint'), toast=el('toast'), gain=el('gain');
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SAVE='snow-night.woodpile.v1', goal=24;
let savedHouse,fireSave,lastDish=-1,dishMask=0,friendMask=0,embers=0,skyChoice=-1;
const pantry=Array(6).fill(0);
let total=0,rounds=0,enabled=true,music=true,fx=true,haptics=false,remaining=null,savedHalves=null,savedShift=0,savedBevel=0;
try{
 const data=JSON.parse(localStorage.getItem(SAVE)||'{}');
 if(Number.isSafeInteger(data.total)&&data.total>=0){
  total=data.total;
  // The first release always yielded exactly two pieces per log.
  rounds=Number.isSafeInteger(data.rounds)&&data.rounds>=0?data.rounds:I(total/2);
  remaining=data.remaining;savedBevel=data.bevel&3;savedHalves=data.halves;
  fireSave=data.starwood;savedHouse=data.cabin;
  const album=data.album;
  if(album){
   if(Number.isSafeInteger(album.embers)&&album.embers>=0)embers=album.embers;
   if(Number.isInteger(album.sky)&&album.sky>=-2&&album.sky<min(6,I(embers/6)))skyChoice=album.sky;
   dishMask=album.dishes&63;friendMask=album.friends&7
  }
  if(Array.isArray(data.pantry)){
   for(let i=0;i<6;i++)if(Number.isSafeInteger(data.pantry[i])&&data.pantry[i]>0)pantry[i]=data.pantry[i];
   for(let i=0;i<6;i++)if(pantry[i])dishMask|=1<<i;
   lastDish=Number.isInteger(data.lastDish)&&pantry[data.lastDish]>0?data.lastDish:pantry.findIndex(n=>n>0)
  }
  if(Number.isFinite(data.shift))savedShift=clamp(data.shift,-17,17)
 }
 enabled=data.sound!==false;music=data.music!==false;fx=data.fx!==false;haptics=data.haptics===true
}catch{}
let pendingSave=0;
function queueSave(){
 clearTimeout(pendingSave);
 pendingSave=setTimeout(save,160)
}
function flushSave(){if(pendingSave)save()}
function save(){
 clearTimeout(pendingSave);pendingSave=0;
 const halves=rests.map(p=>[p.left,p.right,p.side,p.restOffset]);
 try{localStorage.setItem(SAVE,JSON.stringify({total,rounds,remaining,halves,bevel:remaining?log.bevel:undefined,shift:remaining?log.shift:undefined,sound:enabled,music,fx,haptics,pantry,lastDish,cabin:workshop.save(),album:{embers,sky:skyChoice,dishes:dishMask,friends:friendMask},starwood:starwood.save()}));return true}catch{return false}
}
let s,back,flakes,frame,time=0,last=0,paused=false,hidden=document.hidden;
let weatherOffset=0;
let log=makeTimber(rounds),cracked=false,phase='ready',age=0,held=null;
if(Array.isArray(remaining)&&remaining.length===2&&remaining.every(x=>Number.isInteger(x)&&abs(x)<=log.w)&&remaining[1]-remaining[0]>10){
 [log.left,log.right]=remaining;log.shift=savedShift;log.bevel=savedBevel
}else remaining=null;
let target=null,cut=chooseCut(log,null),trimmed=false;
const rests=[],collect=el('collect');
if(!remaining&&rounds>0&&Array.isArray(savedHalves)&&savedHalves.length>0&&savedHalves.length<=3){
 const base=makeTimber(rounds-1);
 if(savedHalves.every(row=>Array.isArray(row)&&row.length===4&&row.every(Number.isFinite)&&
    row[0]>=-base.w&&row[1]<=base.w&&row[1]-row[0]>=5&&abs(row[2])===1&&abs(row[3])<24)){
  log=base;
  for(const [l,r,side,offset] of savedHalves){
   const p=placeSection(slab(log,l,r,side),offset);
   p.keep=true;p.restOffset=offset;restAt(p);rests.push(p)
  }
 }
}
const queue=[];
let strike=null,jamHits=0,focusPoint=null,burst=false;
const yard=[],kindling=[];
let power=0,hitSplit=false,charge=0,hitTime=-9,lastChop=-9,showUntil=-1,celebrate=-20;
let fragments=[],shards=[],landing=false,crackDepth=0,work=0,fractureTime=0,reload=false;
let followSwing=false,impactMass=1,existingCrack=0;
let fuel=.08,heat=.08,feedAt=-10,feedStrength=0,audioHeat=-1;

;
// Paint the six suppers, their rim light and steam once, off the swing path.
const supper=(()=>{
 const ink='#211529',crust='#6b2932',char='#873528',red='#cd4f24',
  ember='#ff862a',gold='#ffbc36',honey='#ffe17a',milk='#fff7c8',shine='#fffef1';
 function plate(id){
  const g=buffer(52,40),p=(c,...pts)=>poly(g,c,pts),b=(...a)=>box(g,...a),
   o=(...a)=>oval(g,...a),l=(...a)=>line(g,...a);
  if(id===0){
   // A purple sweet potato split open along its steaming, buttered centre.
   p(ink,3,24,9,21,11,15,21,9,33,8,40,6,48,9,44,14,43,19,37,26,26,31,14,32,7,29);
   p('#722649',5,24,12,19,22,12,39,8,46,9,42,14,41,20,34,26,24,30,14,30,8,28);
   p('#c53550',6,24,12,16,38,8,45,9,39,13,40,17,34,24,25,28,15,28,9,26);
   p('#fc6847',10,25,19,26,33,21,27,25,19,27,13,27);
   p(crust,10,21,13,15,20,10,29,9,39,11,39,17,32,21,22,25,13,24);
   p(ember,11,21,14,15,21,11,29,10,38,11,38,16,31,21,22,24,14,23);
   p(gold,12,21,17,15,23,11,36,11,37,14,30,18,27,22,21,23,16,22);
   p(honey,13,19,18,14,26,11,37,11,34,14,25,16,20,20);
   l(milk,16,16,22,12);b(shine,24,11,6);b(honey,29,17,4);
   p('#dc6928',20,16,26,14,30,16,30,19,24,21,20,19);
   p(milk,20,15,26,13,30,15,30,18,24,20,20,18);
   p(shine,20,15,26,13,30,15,24,17);b(honey,29,18,1,4);
   for(let i=0;i<4;i++)b(crust,14+i*6,28-R(i*i*.48),2);
   b('#ff8c66',12,17,2);b(honey,14,21,4);b(red,32,13,2);b(ember,18,18,2)
  }else if(id===1){
   // Trout on a willow stick. Dark back, seared skin, lemon-gold belly.
   l(ink,3,27,46,10,3);l('#f8b459',3,28,47,11);
   p(ink,12,21,7,20,2,17,3,24,6,27,5,34,14,30,15,25,22,24);
   p('#a44229',13,22,4,20,6,24,9,26,7,32,12,29,15,23);
   l(ember,5,21,10,25);l(gold,8,30,12,26);
   p(ink,16,19,13,10,22,10,28,13,31,21,30,30,24,28,22,24);
   p(red,17,18,15,12,22,12,28,15,30,27,26,26,21,19);
   p(ink,11,22,16,16,26,9,35,7,43,9,46,13,42,19,34,24,25,27,18,26,13,27);
   p('#762f31',12,23,19,16,28,10,35,8,42,10,44,13,40,19,30,24,24,26,14,25);
   p('#627087',13,22,25,12,35,8,42,10,43,12,30,14,20,21);
   l('#c8dfdd',26,12,35,9);b(milk,35,9,5);
   p('#db6b28',13,23,26,14,37,11,44,13,39,18,29,23,23,25,14,25);
   p(gold,14,24,27,16,38,14,43,13,40,17,31,22,23,25);
   l(milk,22,24,31,21);l(honey,32,21,39,17);
   for(let i=0;i<3;i++){
    let x=18+5*i,y=18-2*i;l(char,x,y,x+4,y+4,2);l(ink,x,y,x+3,y+3);l(milk,x+1,y-1,x+4,y+2)
   }
   l(crust,33,11,35,18);o(ink,39,12,2,2);b(shine,39,11);
   b(crust,41,15,4);b('#ff9947',16,23,3)
  }else if(id===2){
   // Corn, toasted in its husk.
   p(ink,5,33,10,25,12,18,34,4,40,4,45,8,45,14,40,19,18,31,11,31);
   p('#ae4323',9,29,14,18,34,5,40,6,44,10,43,15,33,22,16,30);
   for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    if(i===7&&(j===0||j===3))continue;
    const x=13+i*3+j*2,y=18-i*2+j*3,toast=(i*3+j*7)%11<2;
    b(toast?char:j===3?ember:gold,x,y,3,3);
    b(toast?red:j>1?gold:honey,x,y,2,2);b(toast?ember:j<2?shine:honey,x+1,y)
   }
   p(ink,4,31,9,25,5,18,2,16,11,16,19,21,20,26,34,24,29,29,17,33,10,32,7,35);
   p('#387053',5,31,11,26,6,18,12,19,18,22,17,29,29,26,24,30,13,31,7,33);
   p('#82b643',6,17,14,19,18,23,18,28,14,24);p('#94bc48',10,30,20,26,31,25,22,29);
   l('#ffeb7b',7,18,12,19);l(honey,20,27,26,26);l('#e69d43',5,31,11,28)
  }else if(id===3){
   // Two lacquered shiitake caps with cross cuts.
   l(ink,7,35,39,3,3);l('#efac4e',8,36,41,3);
   for(let i=0;i<2;i++){
    g.save();g.translate(31-i*13,11+i*12);
    p(ink,-10,2,-8,-6,-3,-9,3,-9,8,-6,10,1,8,5,2,8,-6,7);
    o(ink,-1,6,5,5);o('#df8545',-1,6,3,4);b(milk,-3,6,2,3);
    o('#bd562b',0,2,9,5);o('#ffd88b',0,3,8,3);
    for(let j=-3;j<=3;j++)l('#b66337',j,3,j*2,5);
    o(crust,0,-1,9,6);o('#9c3824',0,-2,8,6);o(red,-1,-3,7,4);
    l(ember,-7,-4,-3,-7);b(honey,-5,-6,2);
    l('#ffaf53',-4,-4,3,0,2);l('#ffaf53',3,-5,-4,1,2);
    l(milk,-4,-4,3,0);l(milk,3,-5,-4,1);b(gold,6,-2);g.restore()
   }
  }else if(id===4){
   // Honey glazed drumstick with a pale bone handle.
   l(ink,11,28,22,20,7);o(ink,8,29,4,4);o(ink,13,33,4,4);
   l('#eca762',12,29,23,20,4);o('#e29457',8,29,3,3);o('#e29457',13,33,3,3);
   l(milk,10,28,19,21,3);o(milk,8,28,3,2);o(milk,13,32,3,2);b(shine,6,27,4);
   p(ink,12,21,19,16,24,7,31,4,39,4,45,9,47,16,44,23,39,27,27,28,21,31,16,29);
   p(crust,14,21,21,16,25,8,31,5,39,6,44,10,45,17,42,23,37,26,25,27,21,29,17,27);
   p(red,14,21,20,17,24,10,31,6,39,6,44,12,44,18,38,24,26,25,20,28,17,26);
   o('#f66b23',33,14,10,8);o(ember,33,12,8,6);o(gold,32,10,7,3);
   l(honey,25,11,32,7,2);b(shine,32,7,5);b(milk,25,12,2);b(gold,23,15,2,2);
   l('#ff9c34',15,21,23,17,2);l(honey,16,21,19,19);
   for(let i=0;i<3;i++){
    let x=25+i*6,y=17-i*2;l(char,x,y,x+4,y+4,2);l(crust,x+1,y+2,x+3,y+4)
   }
   b(gold,36,22,3);b(honey,42,17,2);b(ember,20,26,3)
  }else{
   // Yaki onigiri: toasted grains, nori and sesame.
   p(ink,7,27,9,22,21,5,25,3,30,4,43,21,45,27,42,32,34,34,13,34,8,31);
   p('#c85525',9,26,12,20,23,6,29,5,42,22,43,28,39,32,13,32,9,30);
   p('#ffab48',9,27,12,20,23,6,29,5,42,23,39,29,13,31);
   p('#ffda81',10,26,12,20,23,6,29,5,40,22,36,27,13,29);
   p(milk,10,26,12,20,23,6,29,5,36,16,26,11,18,21);
   for(let i=0;i<46;i++){
    const y=8+7*i%21+I(i/7)%7,x=R(26+sin(i*2.4)*.65*(y-4));
    if(y>29)continue;
    b(i%5===0?char:i%3===0?ember:i%2?milk:gold,x,y,2,1+i%2)
   }
   p(ink,18,20,32,19,34,34,18,34);b('#143443',19,22,12,11);b('#28565a',20,21,10,6);
   b('#49796a',21,21,4);b('#588a6d',20,22,2,3);b('#779761',27,25,2);b(ink,30,25,1,5);
   b(honey,18,33,14);b('#ff9a37',14,32,4);l(shine,15,17,23,6)
  }
  return g.canvas
 }
 const count=6,plates=[];
 let light,steam;
 function prepare(){
  if(light)return;
  const halo=buffer(94,74);
  glow(halo,47,27,43,27,'32,17,42',.54);
  glow(halo,47,46,47,28,'255,170,60',.48);
  light=halo.canvas;
  // One 24-frame strip for all three wisps. Only the atlas index changes in play.
  const strip=buffer(24*24,32);
  for(let n=0;n<24;n++)for(let i=0;i<3;i++){
   const t=(n/24+i/3)%1;
   strip.globalAlpha=.8*sin(PI*t);
   for(let j=0;j<11;j++){
    const x=24*n+11+(i-1)*7+sin(6*t+.49*j+i)*1.9;
    box(strip,'#fff9de',x,31-j-t*16,j<8?2:1)
   }
  }
  steam=strip.canvas;
  for(let i=0;i<count;i++)plates.push(plate(i))
 }
 function draw(g,s,index,age){
  if(age<=0||age>=4||!plates[index])return;
  const alpha=ease(clamp(age/.57))*ease(clamp((4-age)/.8));
  const k=s.fireScale*(1+.10*s.compact),rise=reduceMotion?0:24*(1-ease(clamp(age/.88)))+sin(age*3);
  g.save();g.translate(s.fireX,R(s.fireY+s.fireScale*(rise-70)));g.scale(k,k);
  g.globalAlpha=alpha;g.drawImage(light,-47,-39);
  if(!reduceMotion){
   g.drawImage(steam,24*(I(age*18)%24),0,24,32,-11,-41,24,32);
   for(let i=0;i<3;i++){
    const a=age*.86-i*.6;
    if(a>0&&a<1){
     g.globalAlpha=alpha*sin(PI*a);
     const x=i%2?27:-26,y=5-i*5-12*a;
     box(g,honey,x-2,y,5);box(g,honey,x,y-3,1,7);box(g,shine,x-1,y-1,3,3)
    }
   }
  }
  g.globalAlpha=alpha;g.drawImage(plates[index],-26,-20);g.restore()
 }
 return {count,draw,prepare,sprite:id=>plates[id]}
})();

;
// The next marked round is independent of wood physics and the player's aim.
// Give one dish only when its last uncut core reaches the campfire.
const starwood=(()=>{
 let next=rounds+2+I(Math.random()*3),pending=-1,plate=-1,served=-10;
 const valid=v=>Number.isInteger(v)&&v>=0&&v<supper.count;
 if(Number.isSafeInteger(fireSave?.next)&&fireSave.next>=rounds&&fireSave.next<=rounds+9){
  next=fireSave.next;
  if(valid(fireSave.pending))pending=fireSave.pending
 }
 const marked=wood=>wood.index===next;
 function split(wood){
  if(!marked(wood))return false;
  next+=5+I(Math.random()*5);
  pending=I(Math.random()*supper.count);
  return true
 }
 function serve(){
  if(pending<0)return;
  plate=lastDish=pending;dishMask|=1<<plate;pantry[plate]=min(Number.MAX_SAFE_INTEGER,pantry[plate]+1);
  pending=-1;served=time;queueSave()
 }
 function draw(g){
  if(time-served<4)supper.draw(g,s,plate,time-served)
 }
 // A brass star and red thread follow the remaining bark, even after a side cut.
 const charm=buffer(25,25);
 const gold='#ffcc62',ivory='#fff4ac';
 for(let j=0;j<2;j++){
  const inset=2*j;
  poly(charm,j?gold:'#703430',[12,1+inset,16,8,23-inset,11,16,15,12,23-inset,8,15,1+inset,11,8,8])
 }
 box(charm,ivory,11,5,2,14);box(charm,ivory,6,10,13,2);
 box(charm,'#fffbe8',10,9,5,4);
 function decorate(g,wood,lift){
  const minX=wood.left,maxX=wood.right,span=maxX-minX;
  const x=R((wood.shift||0)+(minX+maxX)*.5),y=R(-wood.h*.36-lift);
  const scale=min(1,span/35);
  g.save();g.translate(x,y);g.scale(scale,scale);
  glow(g,0,0,19,18,'255,166,42',.34);
  for(let side of [-1,1]){
   const end=side*min(32,span*.36/scale);
   line(g,'#561f28',0,-3,end,-11,4);
   line(g,'#bf3f27',0,-3,end,-11,2);
   line(g,'#ff9843',0,-3,end,-11)
  }
  g.drawImage(charm.canvas,-12,-12);
  if(!reduceMotion){
   for(let i=0;i<3;i++){
    const u=(time*.49+i/3)%1;
    g.globalAlpha=sin(PI*u);
    const a=(i%2?-1:1)*(11+i*4),b=R(-4-u*29);
    box(g,gold,a-1,b,3);box(g,ivory,a,b-2,1,5)
   }
  }
  g.restore()
 }
 return {marked,split,serve,draw,decorate,save:()=>({next,pending})}
})();

;
// A delayed reply must never replace a moving piece or the next stroke.
let modelWorker,requestId=0,preparedLog;
function prepareStanding(wood,pixels,depth){
 if(wood.index!==log.index+1)return;
 wood.grain=woodGrain(wood.index,wood.kind);
 const p=placeSection(slab(wood,-wood.w,wood.w,1),0);
 const art=buffer(timberSize,timberSize);
 art.putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),timberSize,timberSize),0,0);
 p.art=art.canvas;p.faceDepth=depth;p.stage='still';wood.standing=p;preparedLog=wood
}
function nextTimber(index){
 const next=preparedLog?.index===index?preparedLog:makeTimber(index);
 preparedLog=null;
 try{modelWorker?.postMessage({nextIndex:index+1})}catch{closeWorker()}
 return next
}
function closeWorker(){
 modelWorker?.terminate();modelWorker=null;
 if(strike)strike.waiting=false
}
function startWorker(){
 if(!window.Worker)return;
 try{
  const inline=/* WORKER_TEXT */null;
  const url=inline?URL.createObjectURL(new Blob([inline],{type:'text/javascript'})):'./geometry.js?v=20';
  modelWorker=new Worker(url);
  if(inline)URL.revokeObjectURL(url);
  modelWorker.onerror=closeWorker;
  modelWorker.onmessage=({data:{id,bodies,frames,last,next,pixels,depth}})=>{
   if(next){prepareStanding(next,pixels,depth);return}
   if(id!==requestId||!strike?.waiting)return;
   const targets=strike.pending||strike.banks;
   if(bodies){
    bodies.forEach((body,j)=>Object.assign(targets[j],body,{frames:[]}));
    strike.prepared=true
   }else{
    frames.forEach((batch,j)=>{
     const p=targets[j];
     if(p.frames&&p.t<.1)p.frames.push(...batch)
    });
    if(last)strike.waiting=false
   }
  }
  modelWorker.postMessage({nextIndex:log.index+1})
 }catch{closeWorker()}
}
function requestMeshes(stroke){
 if(!modelWorker)return;
 const {w,h,d,kind,index,limbs,zones,bevel,density,source,rear,foot}=stroke.log;
 const parts=stroke.pending.map(({log,...p})=>p);
 const timber={w,h,d,kind,index,limbs,zones,bevel,density,source,rear,foot};
 stroke.waiting=true;
 try{modelWorker.postMessage({id:++requestId,timber,parts,plan:stroke.plan})}
 catch{closeWorker()}
}
startWorker();

;
function selectCut(x){
 if(cracked)return cut;
 if(!rests.length){
  const shift=log.shift||0,c=chooseCut(log,x==null?null:x-shift);
  c.offset=shift;c.hit+=shift;return c
 }
 const distance=p=>max(0,p.left+p.offset-x,x-p.right-p.offset);
 let parent=x==null?rests[0]:rests.reduce((a,b)=>distance(a)<=distance(b)?a:b);
 let {left,right,offset,mass}=parent,span=right-left;
 const margin=min(span*.42,6);
 // Invert the yaw of a standing section before applying blade clearance.
 const aim=x==null?(left+right)/2:parent.cx+(x-parent.x)/cos(parent.roll);
 let local=clamp(aim,left+margin,right-margin);
 const a=section(log,left,local).mass,b=mass-a;
 const side=span>21&&min(a,b)<mass*.27?(a<b?-1:1):0;
 // A radial cut through a broad half makes two wedges. It is only
 // available when both ends have a clear exit off this side of the block.
 const cross=rests.length>1&&span>=25&&abs(local-parent.cx)<span*.074&&
  ((left===-log.w&&parent.side<0)||(right===log.w&&parent.side>0));
 return {parent,local,hit:local+offset,offset,side,mass,loose:span<14,cross}
}
function beginSwing(){
 power=clamp(.34+.66*charge);strike=planStroke(log,cut);
 prepareCut();phase='swing';age=0;lastChop=time;followSwing=false
}
function swingDuration(){return .166-.054*charge}
let opening=[],bank=null,fork=0;
function prepareCut(){
 trimmed=Boolean(cut.side);
 const chord=sqrt(max(0,1-(cut.local/log.w)**2));
 existingCrack=cracked?crackDepth:0;
 work=log.resistance*chord*sqrt(cut.mass)*(trimmed?.34:cut.parent?.37:1)*(1-.91*existingCrack);
 hitSplit=power>=work||jamHits>=2;
 const whole=hitSplit&&!trimmed&&!cut.parent&&!remaining;
 burst=whole&&log.kind===3&&jamHits>0;
 // A knot diverts part of the wedge's energy through the thicker bank.
 // The opposite piece still spans the original front and back bark.
 const tough=log.kind===3, skew=cut.local/log.w;
 const branch=power-work>.46 && (log.kind===0||abs(skew)>.085||log.grain.lean>.28);
 fork=whole&&!burst&&power>.72&&(tough||branch)?(abs(skew)>.035?-Math.sign(skew):log.grain.dir):0;
 if(hitSplit&&trimmed&&!cut.parent&&abs(cut.local)>.23*log.w&&cut.local*cut.side>0){
  log.bevel|=cut.side<0?1:2
 }
 bank=null;opening=hitSplit?cutSections():[];
 strike.pending=bank?[...opening,bank]:opening;
 strike.mass=trimmed&&opening.length?opening[0].mass:cut.mass;
 if(hitSplit){
  strike.plan=releasePlan();
  requestMeshes(strike)
 }
 strike.cue=sound.prepareStrike(power,hitSplit,log.density,cut.hit/70,strike.mass);
}
function releasePlan(){
 const {parent,offset,local,cross,side,loose}=cut;
 const neighbours=rests.filter(p=>p!==parent).map(({left,right,x,offset})=>({left,right,x,offset}));
 const {left,right}=parent||log;
 const outer=parent&&(parent.side<0?local-left:right-local);
 const third=parent&&neighbours.length===1&&outer<(right-left)*.43&&
  outer>10&&min(local-left,right-local)>10&&power<.51&&
  neighbours.every(p=>max(left+offset-p.right-p.offset,p.left+p.offset-right-offset)>15);
 const room=parent?third||(!neighbours.length&&min(local-left,right-local)>11):!remaining;
 const keep=!cross&&!loose&&!side&&!burst&&!fork&&room&&power<.78&&power-work<.39;
 const source=parent&&{cx:parent.cx,cz:parent.cz,x:parent.x,roll:parent.roll,side:parent.side};
 return {offset,effort:clamp(power-work),keep,parent:source,neighbours,cross,hasBank:!!bank}
}
function warmSection(){
 if(!hitSplit)return;
 if(!strike.rackReady){
  rackArt((workshop.balance()+piecesAdded(opening)-1)%goal+1);strike.rackReady=true
 }
 if(strike.prepared||strike.waiting&&age<swingDuration()-.038)return;
 const p=strike.pending.find(p=>!p.mesh);
 if(p)p.mesh=buildSection(p);
 else prepareLocal()
}
function prepareLocal(){
 strike.waiting=false;
 prepareBodies(strike.pending,strike.plan);
 strike.prepared=true
}
function piecesAdded(parts){return cut.loose?0:cut.side?1:parts.length-(cut.parent?1:0)}
function cutSections(){
 const {hit,local,side,parent,loose}=cut,{left,right}=parent||log;
 if(burst)return quarterSections(log,hit);
 if(cut.cross)return quarterSections(log,parent.side<0?right:left).filter(p=>p.side===parent.side);
 if(fork){
  const pair=quarterSections(log,local).filter(p=>p.side===fork);
  pair.push(fork<0?slab(log,local,right,1):slab(log,left,local,-1));
  return pair
 }
 if(loose)return [slab(log,left,right,parent.side)];
 if(side){
  bank=slab(log,side<0?local:left,side>0?local:right,parent?parent.side:-side);
  return [side<0?slab(log,left,local,-1):slab(log,local,right,1)]
 }
 return [slab(log,left,local,-1),slab(log,local,right,1)]
}
function splitRound(){
 const {hit,local,side,parent}=cut;
 const before=I(workshop.balance()/goal),parts=opening;
 if(!strike.prepared)prepareLocal();
 album.split(log,cut);
 if(parent)rests.splice(rests.indexOf(parent),1);
 for(const p of parts)(p.keep?rests:fragments).push(p);
 if(bank){
  if(parent)rests.push(bank);
  else{
   if(side<0)log.left=local;else log.right=local;
   remaining=[log.left,log.right];log.remnant=bank;log.shift=bank.restOffset
  }
 }
 strike.banks=strike.pending;strike.pending=null;
 linkFibres(log,cut,parts,bank);
 opening=[];bank=null;
 if(!parent){
  if(!side){rounds++;remaining=null}
  impactMass=parts.reduce((sum,p)=>sum+p.mass,0);
  feedPiece(log,hit,impactMass)
 }
 const added=piecesAdded(parts);
 total+=added;queueSave();updateScore();
 if(burst){el('woodName').textContent='开了！';el('woodName').classList.add('stuck')}
 gain.classList.remove('show');
 if(added){
  gain.textContent='+'+added;gain.classList.add('show')
 }
 if(I(workshop.balance()/goal)>before){celebrate=time;message('柴架满了  ·  共劈了 '+rounds+' 根',2.7)}
 reload=!rests.length&&!remaining;
 if(trimmed&&!queue.length){held=null;target=null}
}
function contact(){
 phase='fracture';age=max(0,age-swingDuration());hitTime=time;
 impactMass=strike.mass;
 // Resist the bit for a moment before releasing either bank. A narrow
 // offcut opens sooner than a dense knot, without delaying the impact.
 fractureTime=hitSplit?.010+.008*sqrt(impactMass)+.010*(log.density-1)-.003*power:.049;
 // A contact can land part way through a physics step. Show the bite
 // on this frame even if the remaining step is shorter than a tick.
 if(hitSplit)crackDepth=lerp(existingCrack,.91,ease(clamp(age/fractureTime)));
 sound.strike(strike.cue);
 splinters(hitSplit);const beat=R((hitSplit?18:13)*(.73+power)*(.5+.5*sqrt(impactMass)));
 pulse(hitSplit&&impactMass>.28?[beat,R(fractureTime*1000)+12,burst?16:8]:beat)
}
function finishCut(){
 phase='return';age=max(0,age-fractureTime);landing=false;reload=false;
 if(hitSplit){
  cracked=false;crackDepth=0;jamHits=0;splitRound()
 }else{
  gain.classList.remove('show');cracked=true;jamHits++;labelLog(true);showControls()
 }
}

;
/* The hips are the pivot for the roll out of bed. Only the upper body
   rotates, on a small unsmoothed surface so the knitted pattern stays crisp. */
const drawWoodsman=(()=>{
 const ink='#171728',palette={
  X:ink,d:'#292137',a:'#492736',b:'#713a35',c:'#ad5741',h:'#df8847',
  l:'#7694b5',w:'#c3d9e7',i:'#fcf5d2',m:'#e4ac6d',u:'#ad6a49',
  e:'#641f36',r:'#9f2735',R:'#d73e35',T:'#f46139',Y:'#ffa353',
  f:'#ffb16c',s:'#eb8651',p:'#cd5940',q:'#ffda8c',n:'#9f4233',
  z:'#162337',t:'#1b344a',v:'#21566b',j:'#337e87',k:'#79b3ad'
 };
 const head=[
  '......XX...',
  '....XXwwXX',
  '...XlwiiiX...',
  '..XlwwiiiX.XXXXXX',
  '..XlwwiXXXeRRRTTTXXX',
  '...XllXerRRRTTTTTYTYX',
  '....XXerRRRTTTTTTTTTYX',
  '....XerRRRTTYTYTTTRTTYX',
  '...XerRRTTRTTTTTRRRTTYX',
  '...XeRRTTRRRRRTTTTTYTTYX',
  '..XeerRRTTTTTTTTTTTTTTYXX',
  '..XerRTTTTYYTTTTTTTTTTYYYX',
  '.XeeRRTiRTRRTiTRTRTiTRTTYX',
  '.XerRriRiRiRiRiRiRiRiRiTYX',
  '.XerrRRiRRRRRiRRRRRiRRRTYX',
  '.XerrrRRRRRRRRRRRRRRTTTTTX',
  '..XeeeeerrrrrrrrrrrreeeeXX',
  '..XddaaabbccbbbbbccbbcbacX',
  '.XddabbbcabbbbaabsscbsbbaXX',
  '.XdaadbaaaabafsffsfssffsaXX',
  '..XddaaduusssffffffffffqX',
  '.XddaXusfsfffffffffffffqX',
  '..XdaXfpfssffffffffffffqX',
  '..XdaXsnsassffffffqfffffX',
  '...XdaXpabsspppfffhffppfX',
  '...XXdaXabssspffffffffffX',
  '.....XXXaXasffffffffffqX',
  '.......XaaXasssfffffffX',
  '.........XaXXuussssuXX',
  '...........XXXXXXXXX'
 ];
 const coat=[
  '....XXXXXXX.....XXXX.',
  '..XXkvvjvvvXXXXXjjjmX',
  '.XkjjvvvtttvjjjjjjjmX',
  '.XjjvvvvtttttjjjjjjmmX',
  'XkjvvtttvvvvztvvvjjkmX',
  'XjvttttvvvvvztvjvjjjmX',
  'XvvtttvjvjjvztvjvjjjmX',
  'XvtzttvttttvztvvtttjmX',
  'XttztzvtvvvtztvvvvvjmX',
  'XtzztztvtttvztvvjvvkmX',
  'XzzttttvttttztvvvjjmX',
  'XzlwwwwwwwwwwmmiimmuX',
  '.XlllllluuuuuuuuuuuX',
  '..XXXXXXXXXXXXXXXXX'
 ];
 const scarf=[
  '...XXXXX.......XXXXX',
  '.XXlwwwwX.....XwiiimX',
  'XllwwwwwXXXXXXwiimmuX',
  'XlwwwiiiwwwwwwwimmuX',
  '.XllmuuuiiiiiimmuuX',
  '..XXerrruuuummmuXX',
  '....XrRRRRRRRRTYX',
  '.....XXerRRRTTYX',
  '.......XXXXXXXX'
 ];
 // Convert the knitted motifs to horizontal runs once.
 function compile(rows){
  const runs=[];
  rows.forEach((row,y)=>{
   for(let x=0;x<row.length;){
    const at=x,key=row[x++];while(row[x]===key)x++;
    if(palette[key])runs.push([palette[key],at,y,x-at])
   }
  });
  return (g,x,y)=>{for(const [col,i,j,n] of runs)box(g,col,x+i,y+j,n)}
 }
 const cap=compile(head),jacket=compile(coat),collar=compile(scarf);
 function face(g,x,y,eyes,cold){
  cap(g,x-13,y-44);
  const b=(col,i,j,w=1,h=1)=>box(g,palette[col],x+i,y+j,w,h);
  for(const eye of [0,9]){
   if(eyes<1){
    b('a',eye-1,-21,3);b('b',eye-2,-22);b('b',eye+2,-22)
   }else{
    b('X',eye-1,-22-eyes,3,eyes+1);b('b',eye-1,-22,2);
    if(eyes>1)b('i',eye,-24)
   }
   b('b',eye-1,-26,3)
  }
  b('q',5,-22,2);b('p',5,-21,2);
  if(cold){b('n',5,-19,3,2);b('a',6,-19)}
  else b('n',5,-19,3)
 }
 function limb(g,x,y,X,Y,r,shade,main,rim){
  const n=max(1,R(max(abs(X-x),abs(Y-y))));
  for(let i=0;i<=n;i++){
   const u=i/n;oval(g,shade,lerp(x,X,u),lerp(y,Y,u),r,r)
  }
  for(let i=0;i<=n;i++){
   const u=i/n;oval(g,main,lerp(x,X,u),lerp(y,Y,u),r-1,r-1)
  }
  line(g,rim,x-1,y-r+1,X-1,Y-r+1)
 }
 function leg(g,x,hip,X,Y,front){
  const bend=clamp((13-(Y-hip))*.74,0,6);
  const knee=(x+X)*.5+bend,kneeY=min(hip+3,Y-5);
  limb(g,x,hip-1,knee,kneeY,4,ink,front?palette.t:palette.z,palette.v);
  limb(g,knee,kneeY,X,Y-4,3,ink,palette.a,palette.b);
  box(g,ink,X-4,Y-6,9,7);box(g,ink,X-2,Y-4,10,5);
  box(g,palette.a,X-3,Y-5,7,5);box(g,palette.b,X-1,Y-3,7,3);
  box(g,front?palette.h:palette.c,X+2,Y-3,4);
  box(g,front?palette.w:palette.l,X-3,Y-6,7,2);
  box(g,palette.m,X+3,Y-6,1,2);box(g,palette.c,X-2,Y-1,8)
 }
 function arm(g,side,X,Y,bend,front){
  const x=side*8,y=-10;
  const sleeve=front?palette.v:palette.t;
  const elbowX=lerp(x,X,.31)-bend,elbowY=lerp(y,Y,.5)+bend;
  limb(g,x,y,elbowX,elbowY,4,ink,sleeve,front?palette.k:palette.v);
  limb(g,elbowX,elbowY,X,Y,4,ink,sleeve,front?palette.j:palette.v);
  const angle=Math.atan2(Y-elbowY,X-elbowX),dx=cos(angle),dy=sin(angle);
  line(g,palette.u,X-3*dx-3*dy,Y-3*dy+3*dx,X-3*dx+3*dy,Y-3*dy-3*dx,2);
  line(g,front?palette.w:palette.m,X-4*dx-3*dy,Y-4*dy+3*dx,X-4*dx+3*dy,Y-4*dy-3*dx);
  oval(g,ink,X,Y,4,4);oval(g,palette.b,X,Y,3,3);
  oval(g,palette.c,X+1,Y-1,2,2);
  box(g,palette.h,X,Y-3,3);box(g,palette.h,X+2,Y-2,1,2);
  oval(g,palette.b,X+2*dy,Y-2*dx,1,1)
 }
 let layer,headLayer;
 // Feet are pinned to the ground. Hand targets are given in the same
 // coordinates, so a prop stays attached while the torso turns or bobs.
 return function drawWoodsman(g,x,y,pose,t,p=0,opts=null){
  const asleep=pose==='sleep',rising=pose==='rise',cold=pose==='shiver',walk=pose==='walk'||pose==='carry';
  const upright=walk||pose==='stand'||pose==='reach';
  const rise=asleep?0:rising?ease(p):1;
  const reach=pose==='reach'?ease(p):0;
  const stride=walk?opts?.stride??1:0,step=walk?(t/.64%1+1)%1:0,swing=stride*cos(TAU*step);
  const hip=upright?-13+R((opts?.bend||0)-1.65*stride*sin(step*TAU)**2):0;
  const lean=-1.15*(1-rise)+(opts?.lean||0);
  function local([u,v]){
   return [R(u*cos(lean)+(v-hip)*sin(lean)),R((v-hip)*cos(lean)-u*sin(lean))]
  }
  const shudder=cold?clamp(min(p,1-p)*7):0;
  const shake=R(shudder*sin(t*43)),hunch=R(shudder*(1+sin(t*38)*.65));
  g.save();g.translate(R(x),R(y));
  if(upright||opts?.feet){
   for(const d of [1,-1]){
    const side=(step+(d===1?.5:0))%1;
    const foot=walk?side<.5?8-side*32:lerp(-8,8,ease(2*side-1)):0;
    const lift=side>.5?R(4*stride*sin(TAU*(side-.5))):0;
    const footXY=opts?.feet?.[d>0?0:1];
    leg(g,d*4,hip,footXY?.[0]??lerp(d*3,d+foot,stride),footXY?.[1]??-1-lift-(d>0?1:0),d<0)
   }
  }
  if(!layer)layer=buffer(80,72);
  const c=layer;c.clearRect(0,0,80,72);c.save();c.translate(38,48);
  const [palm,lift]=opts?.hand?local(opts.hand):[
   lerp(lerp(10+(pose==='carry'?2:6)*swing,23,reach),9+shake,shudder),
   lerp(lerp(-3,-10,reach),-11+shake,shudder)];
  if(shudder<.3)arm(c,1,palm,lift,2,false);
  jacket(c,-10,-13);
  for(const y of [-7,-3]){box(c,ink,3,y,3,3);box(c,palette.m,3,y,2,2);box(c,palette.i,3,y)}
  // The scarf tail follows a step a little later than the coat.
  if(!opts?.bare){
   const tail=R(2*stride*sin(TAU*step)),tip=-14-R(4*stride);
   limb(c,-6,-12,tip,-6+tail,3,ink,palette.r,palette.T);
   box(c,palette.m,tip,-7+tail,1,3);
   box(c,palette.T,tip-1,-7+tail,1,3)
  }
  collar(c,-10,-17+hunch);
  const blink=(t+.41)%3.21;
  const eyes=asleep?p<.76?0:p<.9?1:2:cold&&shudder>.5?0:blink<.105?0:2;
  const look=opts?.eyes??eyes,open=opts?.mouth??(cold&&shudder>.45);
  const headX=shake+R(2*reach+shudder),headY=hunch+R(reach);
  if(opts?.nod){
   headLayer??=buffer(34,34);headLayer.clearRect(0,0,34,34);
   face(headLayer,16,45,look,open);
   c.save();c.translate(headX,headY-16);c.rotate(opts.nod);
   c.drawImage(headLayer.canvas,-16,-29);c.restore()
  }else face(c,headX,headY,look,open);
  if(shudder>=.3)arm(c,1,palm,lift,3,false);
  const tucked=1-rise;
  const [nx,ny]=opts?.near?local(opts.near):[
   lerp(-9-7*swing,2+shake,max(shudder,tucked)),lerp(-3+abs(swing),-11-shake,max(shudder,tucked))];
  arm(c,-1,nx,ny,2,true);
  c.restore();
  g.translate(0,hip);if(lean)g.rotate(lean);
  g.drawImage(c.canvas,-38,-48);g.restore()
 }
})();

;
// All room coordinates are on the same pixel grid, including light and snow.
// The painted layers stay still while the camera tracks the character.
function buildBedroom(){
 const w=660,h=400,ox=100,oy=90,ink='#140f23',r=rng(193);
 function layer(){
  const g=buffer(w,h);g.translate(ox,oy);return g
 }
 const wall=layer(),trim=layer(),stage=layer(),door=buffer(58,91);
 let g=wall;
 const b=(...a)=>box(g,...a),l=(...a)=>line(g,...a),o=(...a)=>oval(g,...a),
  q=(color,...a)=>poly(g,color,a),light=(...a)=>glow(g,...a);
 function plank(x,y,w,h,tone,lit,shade){
  b(ink,x,y,w,h);b(tone,x+1,y+1,w-2,h-2);
  b(lit,x+1,y+1,w-2,1);b(shade,x+1,y+h-3,w-2,2);
  for(let i=0;i<w/5;i++)b(i%3?'#1d102633':'#f6ad7d1c',x+2+r()*(w-12),y+2+r()*(h-5),1+r()*8)
 }
 function post(x,y,w,h){
  b(ink,x,y,w,h);b('#3f2734',x+1,y,w-2,h);b('#653d40',x+2,y,2,h);
  for(let i=0;i<h/4;i++)b(i%3?'#170e2159':'#c2754c39',x+2+r()*(w-4),y+r()*h,1,r()*19);
  b('#20172ace',x+w-3,y,2,h)
 }
 function star(x,y,col,size=3){
  b(col,x-size,y,2*size+1);b(col,x,y-size,1,2*size+1);b(col,x-1,y-1,3,3);b('#fffbd4',x,y)
 }
 function firTwig(x,y,dx,dy){
  l('#281926',x,y,x+dx,y+dy,2);
  for(let j=0;j<24;j++){
   let a=j/24,u=x+dx*a,v=y+dy*a;
   l(['#152333','#1d3540','#284549','#496050'][j%4],u,v,u+dx*.28+(r()-.5)*10,v+dy*.2+(r()-.5)*12,1+r())
  }
 }
 function bricks(x,y,w,h){
  b('#26182c',x,y,w,h);
  for(let k=0;k<h/8;k++){
   for(let i=x-(k%2)*10;i<x+w;i+=20){
    let a=max(x,i),n=min(i+19,x+w)-a,Y=y+k*8;
    b(['#52323d','#432934','#613439','#4c2e3b'][I(r()*4)],a,Y,n,7);
    b('#92605488',a+1,Y,n-2);b('#2f2033',a,Y+6,n);b('#27153185',a+2,Y+3,n*r()*.7)
   }
  }
 }
 function lantern(x,y){
  o('#432039',x,y,10,2);b(ink,x-8,y-4,17,4);b('#b05624',x-7,y-4,15,2);
  o('#150e1d',x,y-10,8,9);o('#e56620',x,y-10,6,8);o('#ffa721',x,y-10,5,7);
  o('#ffeb82',x,y-8,4,4);q('#fffdda',x-3,y-6,x,y-16,x+3,y-6);
  for(let side of [-1,1]){
   l('#521d27',x+side*7,y-4,x+side*8,y-15);l('#ad5622',x+side*8,y-15,x+side*4,y-19);
   l('#211526',x+side*4,y-19,x+side*3,y-23);b('#fffab7',x+side*5,y-13,1,4)
  }
  b('#281327',x-7,y-19,15,3);b('#8d4026',x-5,y-20,11,2);b('#ffaf43',x-4,y-19,5);
  b('#291124',x-3,y-23,7);b('#ffb84c',x-6,y-5,12)
 }
 b('#0d1125',-ox,-oy,w,h);
 for(let j=0;j<15;j++){
  const y=-72+j*16;
  plank(-90,y,638,16,['#422a36','#3c2836','#482d38'][j%3],'#654048','#2b1b2d');
  for(let n=0;n<7;n++){
   let x=r()*508-59;
   o('#341d2c',x,y+7,7,2);o('#6a3c3b',x,y+7,5,1);b('#2c1c30',x-3,y+7,7)
  }
 }
 for(let x of [-58,46,190,330,413,513])post(x,-82,12,248);
 bricks(225,-53,81,215);
 plank(-89,-7,630,17,'#412837','#825148','#1c1426');
 b('#080f2859',-87,9,640,7);
 for(let x=-60;x<489;x+=62){
  q('#1f172a',x,-80,x+19,-80,x+36,-7,x+2,-7);l('#91625844',x+2,-7,x+3,-62,2)
 }
 plank(-88,154,634,10,'#432433','#6d4142','#2e1826');
 // Receding boards and pools of reflected light.
 for(let j=0,y=164;y<322;j++){
  let d=7+j*2;plank(-88,y,646,d,['#532f37','#462435','#492737'][j%3],'#74403e','#2f192a');
  for(let x=-62+r()*88;x<530;x+=68+r()*60){
   l('#24182d',x,y+1,x+(x-190)*.02,y+d-1);
   b('#ae7256',x+3,y+3);b('#201225',x-3,y+4)
  }
  y+=d
 }
 light(132,184,138,44,'85,119,188',.34);light(222,239,502,123,'14,9,31',.86);
 // Woven hearth rug, with two stepped diamond borders.
 for(let j=0;j<35;j++){
  const x=58-j,y=184+j,span=203+2*j;
  b(['#32182d','#d57e50','#6b2a37','#a3433b','#d9945a','#4c2032','#632635'][min(j,34-j,6)],x,y,span);
  if(j%2===0)for(let i of [x-8,x+span])b('#cd835a88',i,y,8)
 }
 for(let y=188;y<=214;y++)for(let x=51;x<264;x++){
  let d=abs((x+3)%26-13)+R(abs(y-201)*1.55);
  if(d>18&&y>193&&y<209)continue;
  if([0,1,2,7,8,11,14,18,19].includes(d))b(d<9?'#dd8555':d<16?'#a54d40':'#ad6350',x,y)
 }
 for(let i=0;i<900;i++)b('#150e2738',36+r()*238,185+r()*33,2+r()*5);
 // Window, moonlit ridge, dark overlapping conifers.
 light(123,76,141,130,'32,93,161',.51);
 b('#121126',55,24,135,91);plank(58,25,127,85,'#603543','#a96652','#30203a');
 let sky=g.createLinearGradient(0,30,0,108);
 ['#0a1d47','#244d89','#619acf','#c5def1'].forEach((c,i)=>sky.addColorStop(i/3,c));
 b(sky,64,30,115,75);
 for(let j=0;j<68;j++)b('#b5d9f8',65+r()*111,31+r()*40);
 light(140,51,38,38,'139,206,255',.79);o('#a5d6ff',140,51,12,12);o('#fffbdd',140,51,11,11);
 for(let j=0;j<8;j++)o('#eeeccf',135+r()*10,47+r()*10,1+r(),1);
 b('#e0f4ff60',126,60,29);b('#b1daf849',144,59,19);
 q('#42649a',64,87,79,58,94,79,111,63,130,82,143,72,166,51,179,77,179,104,64,104);
 q('#7ca1cf',88,84,111,63,106,73,103,71,98,82);q('#b4d2e5',144,73,166,51,160,66,158,62);
 g.save();g.beginPath();g.rect(64,30,115,75);g.clip();
 for(let j=0;j<2;j++)for(let x=60;x<188;x+=5+9*r()){
  fir(g,x,99+j*8,13+24*r()+abs(x-128)*.35,j?['#0d2042','#1c3462','#315a90','#759fd2']:['#284573','#43629b','#668ac1','#83aeda'],r,true)
 }
 g.restore();
 g=trim;
 for(let i=0;i<114;i++){
  const x=64+i;
  b('#8bb4d9',x,100+R(2*sin(i/10)),1,6);b('#d2edff',x,100+R(2*sin(i/10)),1,2)
 }
 b('#171530',118,29,6,77);b('#6e4550',119,30,2,75);b('#a2a8ce',123,30,1,75);
 b('#1a1731',64,70,115,5);b('#a5c3e6',65,69,113);b('#3d364d',65,71,113);
 for(let y of [30,75])for(let x of [64,124]){
  for(let j=0;j<53;j++)if(r()<.65)b('#c6ecffa0',x+j,y,1,1+r()*3);
  for(let j=0;j<26;j++)b('#aad9ffd0',x+r()*3,y+r()*22,1,2)
 }
 plank(53,106,139,7,'#663c3e','#a297a0','#331929');b('#bdcfe8',79,106,85);
 b('#14142f87',61,113,120,5);
 // Warm wool drapes tied back against the blue of the window.
 for(let side of [-1,1]){
  g.save();g.translate(side<0?58:185,0);g.scale(-side,1);
  for(let j=0;j<88;j++){
   let d=abs(j-53)/53,n=R(10+23*d*d);
   b(ink,-4,j+20,n+6);
   for(let i=0;i<=n;i++){
    const u=i/n;
    b(['#4a182d','#732037','#96303d','#b54743','#6d2436','#8a2b3c'][I(u*16)%6],i-3,j+20);
    if(i===n)b('#f79b5b',n-2,j+20,1)
   }
  }
  b('#491629',-4,71,18,6);b('#d4833e',-4,72,18,3);b('#ffcc72',-2,72,15);
  l('#ffa954',11,75,14,84);o('#e28741',14,85,2,3);b('#ffce71',13,85,1,4);
  g.restore()
 }
 b('#130f22',49,17,145,5);b('#ba6c40',49,18,145);
 for(let x of [48,195]){o('#2b1425',x,19,4,4);o('#bd7144',x,18,3,2);b('#fdd279',x-1,17,2)}
 light(124,78,91,83,'101,163,255',.14);
 // Small clock, bookshelf and warm garland along the beam.
 o('#130e21',22,63,17,17);o('#7c3c35',22,62,15,15);o('#ce7953',22,61,13,13);o('#46303b',22,61,12,12);o('#f3c485',22,61,10,10);
 for(let j=0;j<12;j++)b('#683448',22+sin(j*PI/6)*9,61+cos(j*PI/6)*9);
 l('#422333',22,61,19,56,2);l('#422333',22,61,28,58);
 for(let i=0;i<10;i++){
  let x=4+i*4,y=99-8-r()*12;b(ink,x,y,5,101-y);b(['#477383','#a64444','#bf7042'][i%3],x+1,y+1,3,98-y);
  b('#daa362',x+1,y+4,3)
 }
 plank(-1,100,51,5,'#673638','#b4613b','#2a1827');
 for(let i=-34;i<430;i++){
  let y=10+R(17*abs(sin((i-51)*PI/139)));
  b('#191725',i,y,1,2);
  if(i%13===0){
   b('#332338',i,y,2,5);o('#ff9a30',i+1,y+5,1,2);light(i+1,y+5,12,12,'255,135,30',.57);b('#fff5ad',i,y+4,2,2)
  }
 }
 for(let x of [53,191,329,410]){
  for(let j=0;j<6;j++)firTwig(x,8,(r()-.5)*51,2+r()*10);
  for(let j=0;j<7;j++)o(j%2?'#a1272d':'#e25a3a',x+r()*12-6,10+r()*6,1,1)
 }
 for(let [x,y] of [[98,54],[163,40],[207,41],[38,37],[317,63]]){
  b('#f6b564bb',x,11,1,y-11);star(x,y,'#ffcb5c',4);light(x,y,9,10,'255,156,63',.51)
 }
 // Waxed pine bed, pillow seams and a short nightstand.
 o('#100f23bf',123,176,97,9);o('#0b0e218e',19,171,38,6);
 for(let j=0;j<2;j++){
  let x=5+34*j;post(x,136,6,36);b('#bd6940',x+1,137,1,26)
 }
 plank(6,138,37,17,'#743538','#bc613a','#361a2b');plank(2,135,46,6,'#b45531','#f89940','#6c2e2a');
 o('#351c2b',24,148,3,2);b('#f8ae4e',22,146,4,2);
 light(23,125,70,67,'255,102,24',.61);lantern(23,134);
 for(let x of [47,186]){
  let y=x===47?110:137;post(x,y,10,179-y);
  o(ink,x+5,y,6,6);o('#9f4e37',x+5,y,4,4);b('#eb8752',x+2,y-3,5,2);b('#b0573d',x+2,y+5,2,166-y)
 }
 plank(53,148,136,21,'#773738','#c16a42','#44202e');
 plank(53,158,136,9,'#8d4838','#ce7747','#34182a');
 for(let x of [58,183]){b('#31172a',x,161,3,3);b('#eda95f',x,161,2)}
 b('#372239',55,141,132,13);b('#ce896b',56,142,130,10);b('#ffe0a4',57,142,126,3);b('#895155',60,149,128,3);
 q('#3c2941',54,143,58,131,56,127,68,125,98,129,105,142);
 q('#dea68a',56,142,60,132,59,129,68,127,96,130,103,141);
 q('#fff0c8',60,129,69,127,99,132,78,136,64,134,59,139);
 l('#ffdcab',60,141,88,139);l('#b67b72',63,138,70,136);
 // The little iron stove, copper pipe, worn red bricks and an empty wicker carrier.
 o('#120e20c2',267,164,70,7);
 post(248,-78,16,182);
 b('#182036',250,-77,12,179);b('#55627b',258,-77,3,179);b('#855344',250,-77,2,179);
 for(let y of [7,46,87]){b(ink,246,y,20,6);b('#624052',247,y+1,18,3);b('#a27769',247,y+1,17)}
 for(let x of [235,272]){
  b(ink,x,151,7,13);b('#563445',x+1,153,4,8);b('#171223',x-2,162,11,2)
 }
 b(ink,230,101,54,56);b('#323042',232,103,50,51);
 b('#5d4853',233,103,2,48);b('#66505a',279,109,2,42);
 for(let y of [99,150])plank(227,y,60,7,'#513244','#976052','#271727');
 b(ink,235,109,42,34);b('#8e5d52',236,110,40,31);b('#382739',237,111,38,29);
 b('#150f21',238,112,36,27);b('#361128',239,113,34,25);
 for(let x of [233,277])for(let y of [111,134]){b(ink,x,y,5,5);b('#cc8864',x,y,4,2)}
 for(let x=242;x<273;x+=5)b('#140e20',x,145,3,3);
 b('#d08042',276,122,10,3);b('#ffc67d',277,122,7);
 // Copper kettle.
 o(ink,274,88,9,11);o('#4a2c37',274,88,7,9);
 q(ink,264,99,265,87,278,86,289,81,286,90,282,98);
 q('#ae5735',265,98,266,88,279,88,287,84,281,97);
 o('#703440',273,92,9,6);o('#c56135',274,92,7,5);
 b('#ffbf59',277,89,2,6);b('#f3a455',266,86,14,2);b(ink,271,83,4,3);
 for(let j=0;j<2;j++){
  const x=207+j*12; b('#281325',x,57,1,9);b('#ddb496',x-4,61,9,5);b('#8b2941',x-4,66,9,13);o('#bd4040',x-1,78,5,5);
  b('#e97046',x-3,66,2,12);b('#f8c08c',x-4,69,9);o('#872b3b',x+5,73,2,4)
 }
 plank(202,54,26,5,'#7e4243','#cf8258','#2a1728');
 o(ink,308,162,21,4);
 q(ink,285,143,327,143,322,163,291,163);
 for(let j=0;j<16;j++){
  const d=I(j/4);
  b(['#b36941','#794038','#492236'][j%3],287+d,145+j,38-d*2)
 }
 for(let x=291;x<325;x+=6)l('#522534',x,146,x+(308-x)*.21,160,2);
 o('#e19a54',306,144,21,5);o('#341729',306,144,19,4);o('#160f21',306,145,17,3);
 for(let j=0;j<16;j++)b('#f0a559',296+r()*19,144+r()*2,1+r()*2);
 for(let i=0;i<49;i++){
  const x=306+15*cos(i*PI/48),y=144-18*sin(i*PI/48);
  b('#281325',x-2,y,4,3);b('#af6237',x-1,y,2,2);b('#d98d47',x-1,y)
 }
 light(261,140,90,71,'214,64,13',.14);
 // Door and its transom. The exterior is revealed from behind the moving leaf.
 post(337,65,10,101);post(403,65,10,101);
 plank(335,60,80,9,'#6c383b','#b27457','#311c2c');plank(333,164,82,5,'#6e3836','#c58b62','#26142a');
 b('#82c1eb',347,69,56,95);
 for(let x=340;x<413;x+=8)b('#472334',x,64,2,2);
 g=door;
 for(let j=0;j<6;j++){
  let x=j*10;
  post(x,0,10,91);b('#73403a',x+2,1,7,89);
  for(let i=0;i<15;i++)b(i%2?'#ba60443d':'#35182c73',x+2+r()*6,r()*87,1,r()*16)
 }
 for(let y of [2,40,83])plank(0,y,58,7,'#874639','#b8724d','#432132');
 b('#231425',6,8,45,31);b('#334b80',8,10,41,27);
 for(let i=0;i<43;i++)b('#83bce3',9+r()*38,11+r()*24,1,1);
 for(let j=0;j<41;j++)b('#9ac4e4',8+j,34+sin(j*.5),1,3);
 for(let x of [19,34])b('#382338',x,10,3,27);
 b('#462531',7,22,43,3);b('#cf854c',6,38,45);
 for(let y of [40,77]){q('#1b192a',30,y+3,56,y,56,y+7);b('#67454b',38,y+3,18);b('#ae866f',51,y+2,2,2)}
 b('#201125',3,64,8,16);o('#351327',7,70,5,5);o('#c77a3e',7,69,4,4);o('#ffdf84',6,68,2,1);
 b('#dfa44d',7,75,1,3);
 g=trim;
 // Framed view of the same mountain pass.
 plank(277,32,43,35,'#9c5942','#ce8356','#392238');b(ink,280,35,37,28);b('#536581',281,36,35,26);
 o('#ffd48b',304,43,4,4);q('#19223c',281,55,290,43,301,55,307,49,316,54,316,62,281,62);
 q('#b9a89a',284,52,290,43,295,50,290,48);b('#ce9265',282,57,33,3);
 for(let x of [284,289,314])fir(g,x,60,8+r()*6,['#17182c','#272440','#69404b','#916153'],r,false);
 return {wall:wall.canvas,trim:trim.canvas,door:door.canvas,stage,ox,oy}
}

;
// Secondary animation on the bedroom set.
function storyBreath(g,x,y,age,span=1.15){
 const p=age/span;if(p<=0||p>=1)return;
 g.save();
 for(let j=0;j<9;j++){
  const u=(p-j*.033)/.73;if(u<0||u>1)continue;
  g.globalAlpha=.35*sin(PI*sqrt(u));
  oval(g,'#e6f8ff',x+3+u*(20+j*1.3),y-u*u*13+sin(j*4+u*2)*2*u,1+3*u,1+2*u)
 }
 g.restore()
}
function drawQuilt(g,t,rise,off){
 const start=R(99+13*rise+24*off),end=185;
 for(let x=start;x<end;x++){
  const u=(x-start)/(end-start),fold=R(sin(x*.23)*1.4+cos(x*.6)*.5),
   y=R(130+fold+5*rise+2*off-4*sin(PI*off)*(1-u)**2+(1-rise)*(abs(u-.25)*10-4-sin(t*3)*.75)+4*u**4),
   bottom=157+fold+R(5*sin(PI*u)),dx=x-start;
  box(g,'#10162b',x,y-1,1,bottom-y+2);
  box(g,'#19324b',x,y,1,bottom-y);
  box(g,'#225a6b',x,y,1,bottom-y-4);
  box(g,'#388086',x,y,1,6+R(sin(.4*x)));
  box(g,'#75afaf',x,y,1,2);
  box(g,'#498997',x,bottom-4,1,1);
  box(g,'#f2c179',x,bottom-3,1,1);
  const border=dx+fold-I(4*(1-u));
  if(border<4){
   box(g,'#9d6760',x,y,1,bottom-y-1);
   box(g,'#edb477',x,y,1,bottom-y-5);
   box(g,'#ffe5ac',x,y,1,7);continue
  }
  const ix=abs(dx%16-8);
  for(let i=0;i<12;i++){
   let d=abs(i-6)+ix;
   if(d===6||d===2||d===0)box(g,d===6?'#75a6a5':'#f7d78e',x,bottom-16+i)
  }
  if(x%4===0)box(g,'#9dc4b4',x,y+3)
 }
}
// A curled-up tabby wakes a beat after the visitor and follows him with its eyes.
function drawTabby(g,t){
 g.save();g.translate(165,132+R(5*ease(clamp((t-2.5)/1.02))));
 const wake=ease(clamp((t-3.8)*2.7)),look=ease(clamp((t-7.75)*1.7)),breath=R(.65*sin(t*3));
 const o=(c,...a)=>oval(g,c,...a),b=(c,...a)=>box(g,c,...a),ink='#27162a';
 o('#142038b3',0,3,17,3);
 o(ink,3,-3,12,7+breath);o('#c55c33',3,-3,11,6+breath);o('#f19a49',3,-5,10,4+breath);
 for(let i=0;i<3;i++)b('#ab482d',1+i*4,-9-breath+i,2,4-i);
 g.save();g.translate(-7+R(4*look),-4-R(4*wake));
 for(let j of [-1,1]){
  poly(g,ink,[j*7,-8,j*7,0,j,-3]);poly(g,'#f89152',[j*6,-6,j*6,0,j*2,-2]);
  b('#ffc177',j*6,-7)
 }
 o(ink,0,0,7,5);o('#f49545',0,0,6,4);
 b('#be542b',-1,-4,2,3);b('#be542b',2,-4,1,2);
 g.translate(R(look*2),0);
 o('#ffe2a0',0,2,4,2);b('#923636',0,1);
 for(let side of [-1,1]){
  const x=side*3;
  if(wake<.6||t>7.1&&t<7.23){b(ink,x-1,0,3);b(ink,x+side,-1)}
  else{b(ink,x-1,-2,2,3);b('#fff8cf',x,-2)}
 }
 g.restore();
 for(let i=0;i<22;i++){
  const y=R(sin(i/22*PI)*2-(i/22)**3*(1+2*sin(4*t)));
  o(ink,12-i,y,2,2)
 }
 for(let i=0;i<22;i++){
  const y=R(sin(i/22*PI)*2-(i/22)**3*(1+2*sin(4*t)));
  o(i>17?'#ffe1a2':i%7<3?'#ae4c2e':'#ec853f',12-i,y,1,1)
 }
 g.restore()
}
function hearth(g,t){
 const power=1-ease(clamp((t-5.35)/.86)),flicker=.87+.09*sin(15*t)+.04*sin(39*t);
 const coals=(.55+.45*power)*(1-.74*ease(clamp((t-6)/.5)));
 glow(g,256,130,110,86,'255,88,9',.47*flicker*power);
 glow(g,250,166,94,14,'255,122,21',.34*flicker*power);
 for(let i=0;i<30;i++){
  let x=241+i,h=R(power*(9+4*sin(x*1.18+t*9)+3*sin(t*6+x*.42)+3*cos(t*11-x*.64)));
  if(!h)continue;
  box(g,'#cf3113',x,133-h,1,h);box(g,'#ff7013',x,133-h*.74,1,h*.74);
  box(g,'#ffdf45',x,133-h*.51,1,h*.51);box(g,'#fff6bb',x,133-h*.19,1,h*.19)
 }
 for(let j=0;j<16;j++){
  let x=241+j*7%30,y=132+j*5%6;
  oval(g,'#170f1c',x,y,2,1);
  g.globalAlpha=clamp(coals*(1.28+.65*sin(4*t+j*7)));
  box(g,['#ff4421','#ffb043','#ff6619'][j%3],x-1,y-1,3);g.globalAlpha=1
 }
 for(let i=0;i<10;i++){
  const p=(t*.8+i*.1)%1;
  g.globalAlpha=(1-p)*(t<6?1:clamp((6.65-t)*1.7));
  box(g,'#ffce49',244+i*7%22+sin(p*8)*2,132-p*20);g.globalAlpha=1
 }
 for(let x=242;x<=270;x+=7)box(g,'#351428',x,135,2,4);
 glow(g,255,132,35,29,'255,91,15',(.17*coals+.59*power)*flicker);
 glow(g,254,127,22,13,'255,195,49',.41*power*flicker);
 for(let j=0;j<11;j++){
  let u=(t*.89+j/11)%1;
  g.globalAlpha=.15*(1-u)*power;
  oval(g,'#ffdcc1',288+4*sin(u*5)+4*u,81-u*19,1+u*2,1+u*2);g.globalAlpha=1
 }
}
// Short acceleration and braking, linear in between, so stance feet don't skate.
function trailProgress(u,r=.1){
 const p=clamp(u);
 return (p<r?p*p/(2*r):p>1-r?1-r-(1-p)**2/(2*r):p-r*.5)/(1-r)
}
function bedroomFrame(room,t){
 const {stage:g,ox,oy}=room;
 const ramp=(a,b)=>ease(clamp((t-a)/(b-a)));
 const rise=ramp(2.50,3.52),off=ramp(6.66,7.15),sit=ramp(6.91,7.44),slide=ramp(7.4,7.72);
 const walk=trailProgress((t-7.95)/3.05),door=ramp(11.24,12.09),leave=trailProgress((t-11.49)/1.05,.16);
 g.drawImage(room.wall,-ox,-oy);
 for(let j=0;j<93;j++){
  let x=65+(j*41+300-t*(4+j%7)+3*sin(t+j))%111,y=31+(j*17+t*(9+j%13))%71;
  box(g,j%3?'#d7eeffbd':'#f8feff',x,y,j%13?1:2,j%13?1:2)
 }
 g.drawImage(room.trim,-ox,-oy);
 // Warm lamp motes and cold light that crosses the bed.
 glow(g,23,126,36,39,'255,157,51',.43+.052*sin(t*9)+.025*sin(t*28));
 glow(g,41,121,67,64,'255,163,47',.16);
 glow(g,130,98,87,68,'97,168,255',.21);
 poly(g,'#a8d7ff0f',[89,74,111,74,59,176,10,176]);poly(g,'#a8d7ff0c',[127,74,164,74,133,176,77,176]);
 for(let j=0;j<49;j++){
  g.globalAlpha=.25+.18*sin(t*1.6+j*8);
  box(g,j%2?'#f7b86d':'#e6f4ff',5+j*53%313+4*sin(t+j*3),154-(j*33+t*2)%115)
 }
 g.globalAlpha=1;
 hearth(g,t);
 // Moonlight through the door, cast onto the floor as the door swings out.
 if(door>0){
  g.save();g.beginPath();g.rect(347,69,56,95);g.clip();
  g.drawImage(room.wall,ox+66,oy+35,55,69,347,69,56,83);
  box(g,'#91bbeb',347,142,56,23);box(g,'#d4f6ff',347,142,56,3);g.restore();
  g.globalAlpha=door;
  poly(g,'#85caff6e',[347,164,347+door*55,164,248,303,24,303]);
  g.globalAlpha=1;
  glow(g,345,167,100,54,'115,188,255',.45*door)
 }
 const fold=R(56*(1-cos(1.48*door)));
 g.drawImage(room.door,347+fold,69,56-fold,95);
 if(door)glow(g,368,123,68,88,'175,230,255',.53*door);
 if(t<6.85){
  const breath=sin(t*3),y=142+R(.54*breath);
  if(t<2.5){
   // Blinking awake and tucking the chin precede the roll.
   const awake=ramp(1.48,2.17)*(1-ramp(2.24,2.42))+ramp(2.42,2.57);
   drawWoodsman(g,112,y,'sleep',t,0,{eyes:R(2*awake),nod:.15*ramp(2.30,2.5)})
  }else if(t<3.52){
   const push=sin(PI*rise);
   drawWoodsman(g,112,y,'rise',t,(t-2.5)/1.02,{nod:.15*(1-rise)+.1*push,
    lean:.11*push,near:[lerp(-9,-13,push),lerp(-5,0,push)]})
  }else if(t>=3.59&&t<5.18)drawWoodsman(g,112,y,'shiver',t,(t-3.59)/1.59);
  else{
   const tuck=ramp(6.48,6.91);
   drawWoodsman(g,112,y,'sit',t,0,{lean:.13*tuck,nod:.08*ramp(4.94,5.24)+.07*tuck,
    hand:[10+7*tuck,-3-6*tuck],near:[-9-3*tuck,-3+4*tuck]})
  }
 }
 drawQuilt(g,t,rise,off);drawTabby(g,t);
 if(t>=6.85){
  const x=112+9*sit+5*slide+207*walk+49*leave;
  const floorY=184-16*ramp(10,11)-8*leave;
  oval(g,'#110b2180',x,floorY,12+6*slide,3);
  if(t<7.95){
   // Swing each boot off the mattress before transferring weight to it.
   const settle=slide*(1-ramp(7.72,7.96)),push=ramp(7.02,7.38)*(1-ramp(7.43,7.92));
   const y=142+4*sit+25*slide+4*settle;
   const foot=(d,a)=>{
    const u=ramp(a,a+.4),v=sin(PI*u),end=ramp(7.36,7.72);
    return [lerp(20+d*3,d*3,u)+v*3,lerp(141+21*u-4*v,182.5-.5*d,end)-y]
   };
   const reveal=ramp(6.85,7.06),grasp=ramp(7.04,7.39);
   drawWoodsman(g,x,y,'sit',t,0,{lean:.13*(1-sit)+.22*push,nod:.15*(1-slide),
    feet:[foot(1,7.04),foot(-1,6.92)],
    hand:[17+4*reveal-11*grasp,-9+6*grasp],near:[-12-3*push+3*slide,1-4*slide]})
  }else{
   const stride=ramp(7.95,8.19)*(1-ramp(10.77,11))+ramp(11.49,11.7)*(1-ramp(12.35,12.54));
   const reach=ramp(10.95,11.23)*(1-ramp(11.61,11.95)),pace=(207*walk+49*leave)/50;
   const opts={stride,lean:.042*stride+.115*reach,nod:.14*reach};
   if(reach>0){
    // The brass knob follows the projected door leaf until the hand lets go.
    const handle=354+fold*.88;
    opts.hand=[lerp(10,min(26,handle-x),reach),lerp(-16,141-floorY+2*ramp(11.18,11.3),reach)]
   }
   drawWoodsman(g,x,floorY,stride?'walk':'stand',stride?pace:t,0,opts)
  }
 }
 storyBreath(g,119,124,t-3.79,1.09);storyBreath(g,120,123,t-4.64,.98);
 if(door>0){
  for(let i=0;i<160;i++){
   const u=((t-11.22)*1.15+i/160)%1;
   const a=366-u*150*door,b=83+(i*31%80)+u*54+6*sin(i+u*7);
   g.globalAlpha=(1-u)*door;
   line(g,'#e0f9ff',a,b,a+2+i%5,b-1)
  }
  g.globalAlpha=1;glow(g,365,116,157,143,'172,227,255',.22*door)
 }
 return g.canvas
}

;
// The same cabin and landscape seen at walking height.
function buildApproach(){
 const view={...shapeScene(640,360),cottageX:220,cottageY:186,base:181,cx:366,moonX:369,moonY:94,cy:244,fireX:342,fireY:238};
 const far=landscape(view),stage=buffer(640,360),flakes=flurry(view);
 aurora.draw(far.getContext("2d"),view,time+weatherOffset);
 const stump=buffer(220,210);stump.translate(110,128);drawBlock(stump);
 if(rests.length)drawPieces(stump,rests);
 else{
  drawTimber(stump,log,0);
  if(starwood.marked(log))starwood.decorate(stump,log,0)
 }
 return {view,far,stage,flakes,stump:stump.canvas}
}
function storyAxe(g,gripX,gripY,k,angle){
 g.save();g.translate(R(gripX),R(gripY));g.scale(k,k);g.rotate(angle);
 line(g,'#201428',-2,-8,-2,25,5);line(g,'#ac5530',-1,-8,-1,24,3);line(g,'#ffc371',0,-8,0,24);
 poly(g,'#0e142d',[-6,12,5,12,16,8,18,15,17,23,6,20,-6,20]);
 poly(g,'#617e9d',[-5,13,6,13,14,10,17,16,16,21,5,18,-5,18]);
 line(g,'#fff0c5',-5,13,7,13);line(g,'#a4c8de',8,13,15,10);
 line(g,'#d7f4ff',15,11,16,20,2);box(g,'#333d5b',-2,14,5,4);g.restore();
}
function approachFocus(p){
 return [237+p*(110+34*p),192+53*p,.79+.48*p]
}
function approachFrame(set,t,actor=true,mix=0){
 const {view,far,stage:g,flakes,stump}=set;
 g.drawImage(far,0,0);drawCabin(g,220,186,1.29,t,.15);
 snow(g,view,flakes,t,false);
 if(actor===true)approachWalker(g,t);
 else if(actor)actor(g);
 glow(g,320,273,90,50,'255,144,58',.28);drawFire(g,320,273,.81,t,.28,0);
 // Only the stump gains the close-up pitch. Keep the character upright.
 const pitch=lerp(1,s.pitch,ease(clamp(mix/.70)));
 g.drawImage(stump,393,214.47-55.47*pitch,95,91*pitch);
 snow(g,view,flakes,t,true);
 return g.canvas
}
function approachWalker(g,t){
 const ramp=(a,b)=>ease(clamp((t-a)/(b-a)));
 const reach=ramp(12.91,13.45),lift=ramp(13.55,14.28),turn=ramp(13.66,14.29);
 const u=trailProgress((t-14.32)/2.4),stride=u*9,pace=stride*.32;
 const [x,y,k]=approachFocus(u);
 for(let i=0;i<=stride;i++){
  const [a,b,r]=approachFocus(i/9),v=b+(i%2?-2:2);
  oval(g,'#91a8d3',a,v+1,5*r,2);oval(g,'#2f4e79',a,v,5*r,2);box(g,'#1e3464',a,v,4);
  const dt=stride-i;
  if(dt<.8)for(let j=0;j<7;j++)box(g,'#b4d2eb',a-(3+2*j)*dt,b-14*dt*(.8-dt)*(j%3+1),2,1)
 }
 // Reach, load the knees, then lift the weight before turning the edge forward.
 const taking=reach*(1-lift),push=sin(PI*lift),walk=ramp(14.32,14.56)*(1-ramp(16.48,16.72));
 const swing=cos(PI*stride),bob=walk*(1-swing*swing);
 const ready=ramp(15.93,16.65);
 const gripX=lerp(255,x+(10+2*walk*swing)*k,lift)+1.5*push+3*ready;
 const gripY=lerp(174,y-(16+1.6*bob)*k,lift)-7*push-7*ready;
 const shadow=1-turn;
 oval(g,'#192c54aa',x-2,y,20*k,4*k);
 if(shadow)oval(g,'#284975aa',257,194,9*shadow,2*shadow);
 storyAxe(g,gripX,gripY,k,.34-turn*(1.61+.04*swing*walk)-.13*push-1.38*ready);
 g.save();g.translate(R(x),R(y));g.scale(k,k);
 const hand=[lerp(10,(R(gripX)-R(x))/k,reach),lerp(-16,(R(gripY)-R(y))/k,reach)];
 drawWoodsman(g,0,0,walk?'carry':'stand',walk?pace:t,0,
  {hand,stride:walk,bend:4*taking,lean:.24*taking-.07*push+.035*walk,
   nod:.19*ramp(12.81,13.31)*(1-ramp(13.48,14.34))+.13*ramp(16.42,16.9)});
 storyBreath(g,7,-32,t-13.83);storyBreath(g,7,-32,t-15.56);g.restore()
}

;
// Keep the top of the stump registered as the player takes over the view.
// u=0 is the walking shot. u=1 leaves the already rendered yard untouched.
function blendApproach(frame,x,y,height,minWidth,u){
 const scale=max(s.W/frame.width,s.H/frame.height,min(s.H/height,s.W/minWidth));
 const dx=clamp(s.W/2-x*scale,s.W-frame.width*scale,0);
 const dy=clamp(s.H/2-y*scale,s.H-frame.height*scale,0);
 const kx=s.heroScale*220/95,ky=s.heroScale*210/91;
 const move=ease(clamp(u/.70));
 ctx.save();
 ctx.globalAlpha*=1-ease(clamp((u-.65)/.35));
 ctx.drawImage(frame,lerp(dx,s.cx-440.5*kx,move),lerp(dy,s.cy-214.47*ky,move),
  frame.width*lerp(scale,kx,move),frame.height*lerp(scale,ky,move));
 ctx.restore()
}
// The film owns the canvas only while active. No second animation loop or game timer.
const intro=(()=>{
 const duration=19.2,seenKey='snow-night.opening.v20';
 const mark=el('mark'),skip=el('skipIntro'),listen=el('introAudio');
 let room,outside,elapsed=0,active=false,heard=false,titleRect,idle=0;
 const cut=(t,a,b)=>ease(clamp((t-a)/(b-a)));
 const cues=[[0,'inside'],[2.54,'cloth'],[3.82,'breath'],[4.62,'breath'],[5.47,'coal'],
  [6.85,'cloth'],[7.71,'step'],[11.23,'latch'],[11.48,'wind'],[11.83,'step'],[12.16,'snow'],[12.49,'snow'],
  [13.53,'axe'],[13.86,'breath'],[15.58,'breath'],[17.34,'yard']];
 for(let i=1;i<=13;i++)cues.push([8.1+2.745*i/13,'step']);
 for(let i=1;i<=9;i++)cues.push([14.44+2.16*i/9,'snow']);
 function cue(from,to){
  for(const [at,name] of cues)if(from<at&&to>=at)sound.story(name)
 }
 function shot(source,x,y,height,minWidth){
  // Crop around the action. Portrait views get taller framing, never stretched sprites.
  const scale=max(s.W/source.width,s.H/source.height,min(s.H/height,s.W/minWidth));
  const w=s.W/scale,h=s.H/scale;
  ctx.drawImage(source,clamp(x-w/2,0,source.width-w),clamp(y-h/2,0,source.height-h),w,h,0,0,s.W,s.H)
 }
 function title(t){
  const u=cut(t,17.38,18.12),rest=cut(t,18.28,duration);
  if(!u)return;
  if(!titleRect)titleRect=mark.getBoundingClientRect();
  const width=lerp(min(s.W*.86,s.H*.81),titleRect.width*s.W/innerWidth,rest);
  const height=width*24/133,y=lerp(s.H*(.235-.09*s.compact)-height*.5+(1-u)*7,titleRect.top*s.H/innerHeight,rest);
  ctx.save();ctx.globalAlpha=u;
  glow(ctx,s.cx,y+height*.54,width*.64,height*1.23,'10,21,52',.69*(1-rest));
  ctx.drawImage(mark,R(s.cx-width*.5),R(y),R(width),R(height));
  for(let i=0;i<10;i++){
   const p=clamp((t-17.42-i*.08)/.73);
   if(p===0||p===1)continue;
   const x=s.cx+(i%2?-1:1)*width*(.13+.03*i+.06*p),v=y+height*(.63+.26*sin(i*7)-p*.41);
   ctx.globalAlpha=u*sin(PI*p);box(ctx,'#ffd180',x-2,v,5);box(ctx,'#ffe4aa',x,v-2,1,5);box(ctx,'#fffce9',x,v)
  }
  ctx.restore()
 }
 function render(t){
  const mobile=s.compact;
  if(heard!==sound.playing)showAudio();
  if(t<13){
   room??=buildBedroom();
   const frame=bedroomFrame(room,t),a=room.ox,b=room.oy;
   if(t<5.25){
    const dolly=cut(t,.15,2.72),p=cut(t,2.47,3.89),d=cut(t,4.5,5.65);
    shot(frame,a+lerp(165-51*mobile,104,dolly)+17*p+6*d,b+105+18*dolly-5*p,192-110*dolly+11*p-3*d,146-48*dolly+13*p)
   }else if(t<6.76){
    const p=cut(t,5.1,6.94);
    shot(frame,a+268+13*p,b+125+7*p,91-14*p,116-8*p)
   }else{
    const jump=cut(t,6.86,7.82),go=trailProgress((t-7.95)/3.05),end=cut(t,10.9,12.63);
    const x=126+go*207+9*jump+33*end;
    shot(frame,a+x,b+123+14*jump-11*end,128+19*jump-46*end,128-25*end)
   }
  }
  const blend=clamp((t-16.50)/1.42);
  if(blend>.65||blend&&s.W>900)paint(time+weatherOffset+t-16.5);
  if(t>=12.26&&blend<1){
   outside??=buildApproach();
   const p=trailProgress((t-14.32)/2.4),x=approachFocus(p)[0]+15-6*mobile+8*p;
   ctx.globalAlpha=cut(t,12.26,13);
   blendApproach(approachFrame(outside,t,true,blend),x,158+47*p,148+38*p,116+21*p,blend);
   ctx.globalAlpha=1
  }
  if(blend<1){
   ctx.globalAlpha=clamp((t-5.6)*.84)*.09*(1-blend)+.17*(1-cut(t,0,.88));
   box(ctx,'#0a1637',0,0,s.W,s.H);ctx.globalAlpha=1
  }
  if(t>17.38)title(t)
 }
 function finish(){
  if(!active)return;
  weatherOffset+=max(0,min(elapsed,duration)-16.5);
  if(idle){window.cancelIdleCallback(idle);idle=0}
  if(room)home.retain(room);
  active=false;room=outside=titleRect=null;
  try{sessionStorage.setItem(seenKey,'1')}catch{}
  sound.story('yard');game.classList.remove('opening');resetInput();
  paint();last=performance.now()
 }
 function showAudio(){
  heard=sound.playing;
  listen.textContent=!enabled?'开启声音':heard?'静音':'轻点听声音';
  listen.setAttribute('aria-pressed',String(enabled&&heard))
 }
 function unlock(toggle){
  if(toggle&&(!enabled||heard))toggleSound();
  if(enabled)sound.unlock();
  showAudio()
 }
 function start(replay=false){
  if(!replay){
   if(reduceMotion)return;
   try{if(sessionStorage.getItem(seenKey))return}catch{}
  }
  active=true;elapsed=0;showAudio();resetInput();
  game.classList.add('opening');cue(-1,0)
 }
 function advance(dt){
  cue(elapsed,elapsed+dt);elapsed+=dt;
  if(elapsed>5.4&&!outside&&!idle){
   const prepare=()=>{idle=0;if(active&&!outside)outside=buildApproach()};
   if(window.requestIdleCallback)idle=window.requestIdleCallback(prepare,{timeout:3500});
   else prepare()
  }
  if(elapsed>=duration)finish();else render(elapsed)
 }
 skip.addEventListener('click',()=>{sound.unlock();finish()});
 listen.addEventListener('click',()=>unlock(true));
 el('replayIntro').addEventListener('click',()=>{
  if(!paused)return;
  places.reset();togglePause();start(true);render(0)
 });
 return {get active(){return active},start,advance,render,cue,duration,unlock,finish,
  resized(){titleRect=null;render(elapsed)}}
})();

;
// Coordinates are pixel anchors on a 424 x 244 stage. All prices belong to
// the saved catalogue. Only the current lot is copied while editing it.
const lots=(()=>{
 const plans={
  home:['炉火小屋',0],yard:['门前雪地',0],
  glass:['月光花房',56],lake:['冰湖小径',48],
  study:['松木书房',88],grove:['白桦林地',76],
  loft:['观星阁楼',128],spring:['温泉庭院',112]
 };
 const light=id=>id==='stand'||id==='spruce'||id==='gate';
 const openAir=k=>['yard','lake','grove','spring'].includes(k);
 // id, name, cost, width, height, surface (both / inside / outside / wall / mat)
 const goods=[
  ['pot','山茶盆栽',6,32,35,'both'],['stool','圆绒凳',8,35,27,'both'],
  ['seat','靠背椅',14,38,49,'both'],['low','暖茶桌',18,62,36,'both'],
  ['stand','落地灯',20,34,67,'both'],['bench','松木长椅',24,76,44,'both'],
  ['print','雪山画',12,54,38,'wall'],['mat','星纹圆毯',16,94,28,'mat'],
  ['shelf','小书架',32,58,69,'in'],['sofa','双人沙发',42,88,49,'in'],
  ['spruce','灯雪松',22,62,91,'out'],['bird','喂鸟台',14,36,53,'out'],
  ['frost','围巾雪人',10,42,54,'out'],['fence','矮篱笆',8,64,25,'out'],
  ['well','许愿井',38,69,73,'out'],['gate','藤花架',52,91,90,'out']
 ].map(([id,name,cost,w,h,kind])=>({id,name,cost,w,h,kind}));
 const fixed={
  chair:[222,182,38,43,'炉边椅'],basket:[166,146,43,24,'猫窝'],
  clock:[24,98,44,71,'布谷钟'],lamp:[205,174,36,76,'琥珀灯'],rug:[148,224,288,44,'雪松毯']
 };
 const index=new Map(goods.map(a=>[a.id,a]));
 const item=id=>index.get(id),has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
 const empty=type=>({type,name:plans[type][0],things:[],shifts:{}});
 const allows=(type,k)=>k==='both'||(openAir(type)?k==='out':k!=='out');
 function fit(type,p){
  const {id}=p,f=has(fixed,id)?fixed[id]:null,a=item(id);
  const w=f?f[2]:a.w,wall=id==='clock'||a?.kind==='wall';
  const x=clamp(R(p.x),id==='basket'?34:Math.ceil(w/2)+1,id==='basket'?395:423-Math.ceil(w/2));
  let low=type==='home'?179:openAir(type)?142:157,high=237;
  if(wall){low=id==='clock'?77:46;high=119}
  if(id==='rug'){low=220;high=241}
  if(id==='basket'&&p.y<164)return {id,x:clamp(x,142,169),y:146,c:0};
  if(id==='chair')low=181;
  const z={id,x,y:clamp(R(p.y),low,high),c:f?0:clamp(p.c|0,0,3)};
  if(light(id)&&p.dim===true)z.dim=true;
  return z
 }
 function initial(id){const [x,y]=fixed[id];return {id,x,y,c:0}}
 function original(page,id){return page.shifts[id]||initial(id)}
 const nameOf=a=>item(a.id)?.name||fixed[a.id][4];
 const price=a=>plans[a.type][1]+a.things.reduce((s,p)=>s+item(p.id).cost,0);
 const clean=n=>typeof n==='string'?Array.from(n.replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,12).join(''):'';
 let pages=[empty('home'),empty('yard')],paid=0,front=1,pinned=false,last=0,rooms=0,gardens=0;
 function recount(){
  rooms=gardens=0;
  for(let i=2;i<pages.length;i++)openAir(pages[i].type)?gardens++:rooms++
 }
 function load(raw,available){
  if(!Array.isArray(raw?.pages))return;
  for(const [i,row] of raw.pages.entries()){
   if(!row||!has(plans,row.type)||(i<2?row.type!==pages[i].type:plans[row.type][1]===0))continue;
   const q=empty(row.type);
   if(plans[q.type][1]>available-paid)continue;
   q.name=clean(row.name)||q.name;
   const valid=p=>Number.isFinite(p?.x)&&Number.isFinite(p.y);
   if(!i)for(const id of Object.keys(fixed)){
    const p=row.shifts?.[id];if(valid(p))q.shifts[id]=fit(q.type,{id,x:p.x,y:p.y})
   }
   let cost=plans[q.type][1];
   if(Array.isArray(row.things))for(const p of row.things.slice(0,24)){
    const a=item(p?.id);
    if(valid(p)&&a&&allows(q.type,a.kind)&&cost+a.cost<=available-paid){q.things.push(fit(q.type,p));cost+=a.cost}
   }
   paid+=cost;
   if(i<2)pages[i]=q;else pages.push(q)
  }
  if(Number.isInteger(raw.last)&&pages[raw.last])last=raw.last;
  if(Number.isInteger(raw.front)&&openAir(pages[raw.front]?.type)){front=raw.front;pinned=raw.pinned===true}
  recount()
 }
 function commit(i,q,pin=false){
  const old=pages[i],previous=last,showing=front,wasPinned=pinned;
  if(i<0||i>pages.length||q.things.length>24)return false;
  const diff=price(q)-(old?price(old):0);
  if(diff>workshop.balance())return false;
  pages[i]=q;last=i;paid+=diff;
  if(pin)pinned=!(pinned&&front===i);
  if(openAir(q.type)&&(pin||!pinned))front=i;
  if(!save()){
   last=previous;front=showing;pinned=wasPinned;paid-=diff;
   if(old)pages[i]=old;else pages.pop();
   return false
  }
  if(!old)recount();
  woodcraft.invalidate();updateScore();
  return true
 }
 const offset=id=>{
  const a=pages[0].shifts[id],f=fixed[id];
  return a&&workshop.has(id)?[a.x-f[0],a.y-f[1]]:[0,0]
 };
 return {light,plans,goods,fixed,pages,load,openAir,fit,allows,empty,initial,original,item,nameOf,clean,commit,offset,
  save:()=>({pages,last,front,pinned}),get pinned(){return pinned},get last(){return last},get front(){return pages[front]},
  get paid(){return paid},get rooms(){return rooms},get gardens(){return gardens}}
})();

;
// Sprites are shared between the plans, the editor and the places themselves.
// Recompose only on a layout change. The main game never ticks this scene.
const garden=(()=>{
 const ink='#1e1429',wood='#70352a',honey='#e99b4c',milk='#fff1c5',cream='#ffd77a',snow='#e1f5ff',green='#20645d';
 const dyes=[['#882f42','#d65343','#ff9470'],['#15404d','#298381','#8cdec6'],['#383159','#7062a5','#c2a2ef'],['#9a4d2b','#e0913c','#ffd47d']];
 const icons=new Map();
 function sprite(id,color=0){
  const key=id+color;
  if(icons.has(key))return icons.get(key);
  const {w,h}=lots.item(id),g=buffer(w,h),[dark,mid,hi]=dyes[color],r=rng(534);
  g.translate(I(w/2),h-1);
  const b=(...a)=>box(g,...a),o=(...a)=>oval(g,...a),l=(...a)=>line(g,...a),p=(...a)=>poly(g,...a);
  function plank(x,y,u,v){
   b(ink,x,y,u,v);b(wood,x+1,y+1,u-2,v-2);b('#ad5630',x+1,y+1,u-2,v-4);
   b(honey,x+1,y+1,u-2);b('#ffcb78',x+1,y+1,2,max(1,v-5))
  }
  function pad(x,y,u,v){
   b(ink,x,y+2,u,v-4);b(ink,x+2,y,u-4,v);b(dark,x+1,y+2,u-2,v-4);
   b(mid,x+2,y+1,u-4,v-5);b(hi,x+3,y+1,u-6);b(hi,x+3,y+3,1,v-9);
   for(let i=x+5;i<x+u-4;i+=7)b(cream,i,y+v-5,3)
  }
  function berry(x,y){
   o(green,x,y+2,4,2);b(mid,x-2,y-3,5,6);b(hi,x-3,y-2,7,3);b(cream,x-1,y-1,3,2);b(milk,x,y-2)
  }
  function roof(w,y){
   p(ink,[-w,y,0,y-17,w,y,w,y+4,-w,y+4]);
   p(mid,[-w+3,y,0,y-15,w-2,y]);l(hi,-w+1,y-1,0,y-16,2);l(hi,0,y-16,w-2,y-1,2);
   b(cream,-w+2,y+1,2*w-4)
  }
  if(id==='pot'){
   for(let i=0;i<11;i++){
    const a=I(r()*24)-12,v=-14-I(r()*15);
    l(green,0,-9,a,v,2);o('#579162',a,v+4,3,2);berry(a,v)
   }
   plank(-12,-11,24,12);plank(-15,-14,30,6);b(mid,-10,-7,20,5);b(milk,-2,-6,4,3)
  }else if(['seat','stool','bench','sofa','low'].includes(id)){
   const u=I(w/2)-2;
   for(const x of [-u+3,u-9])plank(x,-18,6,19);
   if(id==='bench'||id==='seat'){
    for(const x of [-u+2,u-7])plank(x,2-h,5,h-13);
    for(let i=0;i<2;i++)plank(-u,2-h+i*10,u*2,9)
   }
   if(id==='sofa'){
    pad(-u+4,-47,u*2-8,34);
    for(let x of [-29,12]){pad(x,-40,18,20);b(milk,x+5,-34,8,4);b(cream,x+7,-36,4,8)}
    for(let x of [-u,u-11])pad(x,-32,11,25)
   }
   plank(-u,-16,u*2,9);
   if(id==='low'){
    b(mid,-13,-16,23,10);b(hi,-12,-15,21,2);
    for(const x of [-16,11]){
     o(ink,x+6,-21,4,4);o(honey,x+6,-21,3,3);o(wood,x+6,-21,2,2);
     b(ink,x-5,-26,12,10);b(mid,x-4,-24,10,6);b(milk,x-5,-26,12,2);b(cream,x-3,-24,2,6);
     l('#ffedc6ae',x,-29,x+2,-34)
    }
   }else pad(-u+1,-22,2*u-2,12)
  }else if(id==='stand'){
   plank(-4,-51,8,50);plank(-12,-6,24,7);p(ink,[-16,-39,-8,-65,8,-65,16,-39,16,-36,-16,-36]);
   p(mid,[-14,-40,-7,-63,7,-63,14,-40]);p(cream,[-9,-40,-5,-62,3,-62,7,-40]);
   b(milk,-4,-61,3,21);b(hi,-14,-39,28,2);l(honey,11,-36,11,-26);o(cream,11,-26,2,2)
  }else if(id==='shelf'){
   plank(-28,-67,56,68);b(ink,-24,-62,48,57);
   for(const y of [-46,-27,-8]){
    for(let x=-22;x<22;x+=5){
     const k=7+I(9*r());b([mid,'#a55241',green,'#4c3964'][I(4*r())],x,y-k,4,k);b(cream,x+1,y-k+2,3);b(honey,x,y-3,4)
    }
    plank(-25,y,50,5)
   }
  }else if(id==='mat'){
   for(const [j,c] of [ink,hi,mid,cream,dark].entries())o(c,0,-14,46-j*3,13-j);
   for(let i=-2;i<=2;i++){const x=i*15;p(i?hi:cream,[x-6,-14,x,-20,x+6,-14,x,-8]);b(mid,x-1,-15,3,3)}
  }else if(id==='print'){
   plank(-26,-36,52,37);b(dark,-22,-32,44,29);o(milk,8,-24,6,6);
   for(const x of [-11,3,12]){p(mid,[x-10,-5,x,-22,x+10,-5]);p(hi,[x-5,-14,x,-22,x+5,-14,x,-17])}
   b(snow,-22,-6,44,2)
  }else if(id==='frost'){
   for(const [y,u] of [[-14,16],[-33,12]]){o(ink,0,y,u+1,u);o('#91b4df',0,y,u,u-1);o(snow,-2,y-2,u-2,u-3)}
   b(dark,-14,-26,29,6);b(mid,-13,-26,26,4);b(hi,5,-25,5,14);b(mid,-13,-44,27,4);
   b(dark,-9,-52,18,9);b(mid,-7,-51,14,6);b(hi,-6,-51,4,7);
   for(const x of [-6,4])b(ink,x,-35,3,3);
   for(const y of [-16,-9])o(ink,0,y,2,2);
   p('#ff8e38',[0,-32,-10,-29,0,-28])
  }else if(id==='spruce'){
   plank(-5,-23,10,24);
   for(let j=0;j<5;j++){
    const u=30-j*4,y=-10-j*12;
    p(ink,[-u,y,0,y-30,u,y,0,y+5]);p(green,[-u+2,y-2,0,y-30,u-2,y-2,0,y+2]);
    p('#94c8de',[-u,y-3,0,y-30,u,y-3,0,y-10]);l(snow,-u,y-4,0,y-30,2);
    for(let k=-1;k<=1;k++){const x=k*u*.6;o(k?mid:cream,x,y-3-abs(x)*.2,2,2);b(milk,x,y-4-abs(x)*.2)}
   }
   b(cream,-1,-89,3,10);b(milk,-5,-86,11,3)
  }else if(id==='bird'){
   plank(-3,-32,7,33);plank(-14,-37,28,18);roof(16,-36);o(ink,0,-28,5,5);plank(-15,-23,30,5);
   b(hi,6,-26,7,4);b(milk,7,-28,4,3);b(ink,8,-27)
  }else if(id==='gate'||id==='well'){
   const wide=id==='gate',u=wide?42:33,y=wide?-80:-53;
   for(const x of [-u+5,u-10])plank(x,y,7,1-y);
   if(wide){
    plank(-44,y,89,8);
    for(let i=0;i<55;i++){
     const x=I(r()*79)-39,v=y+I(9*r())-3+abs(x)*.14;
     o(green,x,v,4,4);if(i%2)berry(x,v)
    }
    for(let j=0;j<9;j++){const x=j*8-32,v=y+12+sin(j*PI/8)*9;b(wood,x,v,1,6);o(cream,x,v+6,2,3);b(milk,x,v+6)}
   }else{
    roof(u,y);plank(-27,-38,54,6);l(milk,0,-36,0,-14);plank(-29,-19,58,20);plank(-32,-22,64,6);
    for(let j=-24;j<=24;j+=8)b(dark,j,-15,2,13);plank(-10,-28,16,11)
   }
  }else if(id==='fence'){
   for(const y of [-16,-8])plank(-31,y,62,6);
   for(let x=-28;x<=28;x+=14){plank(x-3,-21,7,22);b(hi,x-2,-18,5,13);b(snow,x-4,-23,9,3)}
  }
  icons.set(key,g.canvas);return g.canvas
 }
 function piece(g,p,held=false){
  const a=lots.item(p.id),{x,y}=p;
  if(a.kind!=='wall'&&a.kind!=='mat')oval(g,'#140e2457',x,y,a.w*.51,4);
  if(!p.dim&&lots.light(p.id))glow(g,x,y-a.h*.72,57,58,'255,168,65',.58);
  let pic=sprite(p.id,p.c);
  if(held&&p.id==='low'){
   const key='cup'+p.c+held;
   if(!icons.has(key)){
    const place=buffer(a.w,a.h);place.drawImage(pic,0,0);
    place.clearRect(held===1?8:34,0,21,19);icons.set(key,place.canvas)
   }
   pic=icons.get(key)
  }
  g.drawImage(pic,x-I(a.w/2),y-a.h+1);
  if(p.dim){
   const key='dim'+p.id+p.c;
   if(!icons.has(key)){
    const shade=buffer(a.w,a.h);shade.drawImage(pic,0,0);shade.globalCompositeOperation='source-atop';
    box(shade,'#17153299',0,0,a.w,a.h);icons.set(key,shade.canvas)
   }
   g.drawImage(icons.get(key),x-I(a.w/2),y-a.h+1)
  }
 }
 const depth=p=>['mat','print'].includes(p.id)?0:p.y;
 function arrange(q){return q.things.slice().sort((a,b)=>depth(a)-depth(b))}
 function backdrop(type,n){
  const g=buffer(424,244),r=rng(871+n*357);
  if(type==='home'){home.preview(g);return g.canvas}
  const yard=lots.openAir(type),b=(...a)=>box(g,...a),o=(...a)=>oval(g,...a),l=(...a)=>line(g,...a);
  const s={...shapeScene(424,244),W:424,H:244,cx:212,base:119,cy:220,moonX:162+I(r()*124),moonY:42,compact:0,cottageX:40,cottageY:120};
  night(g,s);forest(g,s);
  if(yard){
   snowField(g,s);
   if(type==='yard')drawCabin(g,185,128,1.02,2,.8,true);
   if(type==='grove')for(const x of [10,42,89,340,371,414]){
    const k=I(12*r())-6;
    for(let j=0;j<139;j++){
     const u=x+k*(j/100)+1.8*sin(j*.07);
     b('#243458',u,j,11);b('#8aa3c9',u+2,j,8);b('#dde6ee',u+5,j,5);
     if(j%11===3)b('#374870',u+2,j,5+r()*4,2);
     if(j%38===8)l('#36446c',u+4,j,u+(r()>.5?24:-24),j-22,3)
    }
    o('#b3cbea',x+k,140,14,4)
   }
   if(type==='lake'||type==='spring'){
    const warm=type==='spring';
    o('#b4d3e9',201,135,183,23);o('#274560',201,136,179,21);o(warm?'#237175':'#4277ad',201,135,178,19);
    glow(g,s.moonX,136,35,20,'206,249,255',.61);
    for(let i=0;i<130;i++){const x=R(r()*318)-159;b(i%3?'#bcf8ff77':'#1d2d5888',201+x,135+(r()*2-1)*16*sqrt(1-(x/160)**2),3+12*r())}
    if(warm)for(let i=0;i<30;i++){
     const a=i*TAU/30,x=201+179*sin(a),y=135+21*cos(a);
     o('#223351',x,y,18,6);o('#495d7e',x-1,y-3,16,6);o('#bcd4eb',x,y-6,13,3)
    }
   }
  }else{
   const study=type==='study',loft=type==='loft';
   const timber=(x,y,w,h)=>{
    b(ink,x,y,w,h);b('#532838',x+1,y+1,w-2,h-2);b('#7f3e30',x+2,y+1,w-4,h-4);b('#c57642',x+2,y+1,w-4)
   };
   for(let j=0;j<10;j++){
    const y=141+j*12;b('#291728',0,y,424,12);b(j%2?'#613238':'#713939',0,y+1,424,10);
    for(let i=0;i<24;i++)b(i%2?'#c777473d':'#2d18395e',r()*410,y+1+r()*9,5+r()*44);
    for(let x=j%2?37:85;x<424;x+=102)b(ink,x,y,1,11)
   }
   for(let i=0;i<4;i++)timber(0,104+10*i,424,11);
   for(let i=0;i<98;i++)b('#441c283a',r()*410,107+r()*34,5+r()*22);
   for(const x of [5,74,144,275,345,407])timber(x,0,12,136);
   for(const y of [4,20,97])timber(0,y,424,y===4?16:8);
   if(study)for(const x of [1,337]){
    b(ink,x,0,86,144);
    for(let j=0;j<5;j++){
     const y=25+27*j;
     for(let i=0;i<13;i++){
      const u=x+4+i*6,k=I(9*r())+13;
      b(['#944030','#b25a37','#294851','#67405b'][I(4*r())],u,y-k,5,k);
      b('#ecae65',u+1,y-k+2,4);b('#ecae65',u+1,y-4,4)
     }
     timber(x,y,86,7)
    }
   }
   if(loft)for(const d of [-1,1]){
    const x=d===-1?0:424;
    poly(g,'#281a2b',[x,0,x,115,205,0]);l('#7f452e',x,102,205,0,8);l(honey,x,103,205,0,2);
    for(let j=1;j<=6;j++)l('#512a32',x,j*13,205-d*(j*26),0,4)
   }
   if(type==='glass')for(let i=0;i<182;i++){
    const x=r()*424,y=R(r()*(15+9*sin(x*.09)));
    o(i%3?green:'#528063',x,y,4,4);if(i%7===0)o('#ea7568',x,y+3,2,2)
   }
   for(const x of [94,318]){
    b(ink,x,0,2,46);b(ink,x-8,43,18,23);b(honey,x-6,46,14,16);b(milk,x-3,46,8,16);
    glow(g,x,54,72,82,'255,148,41',.78);glow(g,x,154,120,65,'255,130,52',.3)
   }
   glow(g,212,103,102,82,'136,194,255',.19)
  }
  for(let j=0;j<3;j++)b('#1b0f2228',0,226+j*6,424,7);
  return g.canvas
 }
 // Compose small extensions behind the existing silhouette, and the selected
 // garden in front of it. No per-frame loop over furniture in the yard.
 function annex(g){
  for(let i=0;i<min(2,lots.rooms);i++){
   const x=i?141:2,y=i?69:76;
   box(g,ink,x,y,57,43);box(g,'#623338',x+2,y+3,53,38);
   for(let j=0;j<7;j++)box(g,'#ac694a',x+1,y+7+j*5,55);
   poly(g,ink,[x-2,y+4,x+7,y-13,x+47,y-13,x+58,y+4]);
   poly(g,'#84a4d5',[x-2,y+1,x+7,y-14,x+47,y-14,x+58,y+1]);box(g,snow,x+6,y-14,43,4);
   for(let k=0;k<40;k++){
    const a=x+5+k,b=y-10+I(1.3*sin(k/6));
    box(g,k%4?'#b6d5ed':'#98bde5',a,b,2,4+k%3);
    if(k%5===2)box(g,'#ffeaa7',a,y+3,2,3)
   }
   for(let j of [10,32]){
    box(g,ink,x+j,y+12,16,20);box(g,honey,x+j+2,y+14,12,16);box(g,milk,x+j+3,y+15,10,13);
    box(g,wood,x+j+7,y+14,2,17);box(g,wood,x+j+2,y+21,13,2);glow(g,x+j+8,y+21,21,24,'255,137,51',.6)
   }
  }
 }
 function edge(g){
  if(lots.gardens)for(const x of [3,167])g.drawImage(sprite('fence',1),x,114,40,16);
  for(const p of arrange(lots.front)){
   const pic=sprite(p.id,p.c),x=R(5+p.x*.46),y=R(116+(p.y-142)*.28);
   oval(g,'#19244180',x,y,pic.width*.18,2);
   g.drawImage(pic,x-R(pic.width*.17),y-R(pic.height*.34),R(pic.width*.34),R(pic.height*.34))
  }
 }
 return {sprite,piece,depth,arrange,backdrop,annex,edge}
})();

;
// Interior woodwork lives in room pixels. A single transparent layer is
// rebuilt after placement, never on a swing. The catalogue uses the same art.
const woodcraft=(()=>{
 const ink='#1c1225',deep='#432333',oak='#8b432d',cut='#c9753e',rim='#f5b963',ivory='#fff1bf',
 green='#214447',leaf='#488270',pine='#183743',sage='#9eb981',red='#b5383f',rose='#f66a45';
 let layer,companions,birdAt=-10,season=-1;
 function paint(g,id){
  const b=(...a)=>box(g,...a),o=(...a)=>oval(g,...a),l=(...a)=>line(g,...a),p=(...a)=>poly(g,...a);
  function beam(x,y,w,h){
   b(ink,x,y,w,h);b(deep,x+1,y+1,w-2,h-2);b(oak,x+1,y+1,w-2,h-3);
   if(w>h){b(cut,x+1,y+1,w-2);b(rim,x+2,y+1,w*.36);b('#6a332c',x+w*.38,y+3,w*.43)}
   else{b(cut,x+1,y+1,2,h-3);b(rim,x+1,y+1,1,h*.35);b('#69262a',x+w-3,y+4,1,h-8)}
  }
  function garland(x,y,w,d){
   for(let i=0;i<w;i++){
    const v=y+d*sin(i*PI/w);
    b(pine,x+i,v-1,2,5);b(i%4?green:leaf,x+i,v-i%3,1,4);
    if(i%4===1)b(sage,x+i,v-1-i%3,2);
    if(i%8===4){b(red,x+i-1,v+1,3,3);b(rose,x+i,v+1,2)}
   }
  }
  function lantern(x,y){
   b(ink,x-1,y-9,3,8);b(ink,x-6,y-3,13,14);b(cut,x-5,y-1,11,11);
   b('#ff9334',x-4,y,9,8);b('#ffdc74',x-3,y,7,7);b(ivory,x-1,y+1,3,5);
   b(ink,x-7,y-3,15,3);b(rim,x-6,y-3,11);b(ink,x-6,y+8,13,2);b(red,x-1,y+11,3,4)
  }
  if(id==='chair'){
   o('#160e2268',222,182,22,4);
   beam(208,143,7,38);beam(230,171,6,11);beam(211,175,24,4);g.save();g.translate(0,12);
   beam(205,128,13,6);beam(208,155,31,9);
   b(ink,212,151,25,8);b('#77333c',213,152,23,6);b(red,214,152,21,4);
   b('#fc8653',215,152,19);b('#f6b974',216,155,16);
   b('#5f2330',205,134,11,20);b(red,206,135,8,17);
   for(let j=0;j<4;j++){b(rim,205+j*3,150,1,6);b(rose,207,136+j*4,6)}
   beam(205,149,14,5);g.restore()
  }else if(id==='basket'){
   o(ink,166,137,22,9);o(cut,166,136,21,8);o(deep,166,137,19,6);o(red,166,137,17,5);
   for(let i=-20;i<=20;i++){
    const y=137+R(3*(1-(i/20)**2));
    b(ink,166+i,y,1,8);b(i%4<2&&i%4>-2?oak:cut,166+i,y,1,6);
    b(i%3?rim:ivory,166+i,y,1);b(i%3?cut:oak,166+i,y+4)
   }
   b('#732231',162,140,9,5);b(rose,163,140,7,2);b(rose,165,142,3,2);b(rose,166,144)
  }else if(id==='flowers'){
   beam(72,102,98,10);beam(70,101,102,5);
   for(let i=0;i<16;i++){
    const x=76+6*i,h=R(91+4*sin(14*i));
    l(pine,x,101,x+2,h,2);l(leaf,x+1,101,x+2,h);
    l(green,x,99,x-4,95,3);b(sage,x-4,95,3);l(leaf,x,101,x+4,96,2);
    if(i%3!==2){
     const petal=[[rose,'#ffd369','#fff5db','#d16e98'],['#a691fa','#fff9d6','#7097ff','#8fdef7'],['#fda450','#f78492','#c94536','#ffdc57']][I(total/24)%3][i%4];
     o('#773146',x+2,h+1,3,3);b(petal,x+1,h-3,3,7);b(petal,x-1,h-1,7,3);b('#ffba42',x+2,h,2,2);b(ivory,x+1,h-2)
    }
    b(rim,x,107,1,2)
   }
  }else if(id==='clock'){
   b(ink,9,42,30,37);b(oak,11,44,26,33);beam(5,74,38,6);
   p(ink,[2,48,23,28,46,48,41,52,23,37,6,52]);
   p(cut,[4,47,23,30,43,47,41,49,23,35,6,49]);
   l(rim,5,46,23,30,2);b(ink,19,41,10,10);o(ink,24,42,4,4);
   o(ink,24,62,12,12);o(rim,24,62,10,10);o('#ffe2a0',24,62,9,9);
   for(let i=0;i<12;i++)b(oak,24+sin(i*PI/6)*8,62+cos(i*PI/6)*8);
   l(deep,24,62,21,57,2);l(deep,24,62,29,60);b(red,24,62,2,2)
  }else if(id==='cabinet'){
   beam(1,160,46,19);beam(0,158,48,6);
   for(let x of [4,25]){beam(x,164,19,12);b(deep,x+3,167,13,6);b(rim,x+8,169,4,2)}
   for(let x of [3,41])beam(x,177,5,4);
   b('#317475',15,160,21,10);for(let i=0;i<7;i++)b('#f6d596',16+3*i,165,1,6)
  }else if(id==='rug'){
   for(let j=0;j<38;j++){
    const x=36-I(j*.88),w=242+I(j*.88)*2;
    b([ink,'#8e4b39',rim,deep,'#a13638',cut][min(j,37-j)]||'#245059',x,184+j,w);
    for(let i=1;i<w;i++){
     const a=R((i-w/2)*215/w),d=abs(a),f=abs((d+9)%18-9);
     if(j===0||j===37){if(i%4===1)b('#e2a66c',x+i,j===0?181:222,2,3);continue}
     if(j<6||j>31||d>101)continue;
     const y=abs(j-19),z=f+y;
     if(z===10||z===11)b('#497479',x+i,184+j);
     if(z<=3)b(z===3?rim:'#c7573f',x+i,184+j);
     if(d<22){b(y+d*.63<12?'#863039':z<8?green:'#2d5251',x+i,184+j);
      if(abs(y+d*.63-12)<1)b(rim,x+i,184+j);
      if(y+d<8&&min(y,d)<2||d+y<=4)b(ivory,x+i,184+j)}
     if((j===7||j===30)&&i%4<2)b(rim,x+i,184+j)
    }
   }
   for(const x of [67,98,193,224]){
    b(rim,x,197,2,16);
    for(let j=0;j<3;j++){const y=194+j*4,w=4+j*2;p(j===0?ivory:'#a2c9b1',[x-w,y+6,x,y-2,x+w,y+6])}
   }
  }else if(id==='lamp'){
   o(ink,205,172,12,3);o(cut,205,171,10,2);beam(202,109,6,62);beam(196,166,18,5);
   p(ink,[187,125,195,101,214,101,223,125,221,129,189,129]);
   p('#bc542d',[190,124,196,103,213,103,220,124]);
   p('#ffb442',[194,124,198,103,210,103,216,124]);p('#ffe6a1',[200,124,202,103,207,103,210,124]);
   if(!workshop.lampOn)p('#2f2336b8',[190,124,196,103,213,103,220,124]);
   b(rim,189,125,32,2);b(oak,197,99,16,4);b(ivory,203,99,3,2);
   l(rim,217,126,217,139);o(red,217,140,2,3)
  }else if(id==='mantel'){
   for(const x of [225,278]){
    beam(x,108,9,48);beam(x-2,148,13,9);beam(x-1,111,11,8);
    for(let i=0;i<4;i++)b(rim,x+3,122+i*6,2,2)
   }
   beam(220,101,72,10);garland(222,102,33,4);garland(255,102,33,4);
   for(const x of [224,230,282]){const top=x===224?87:92;b(oak,x-2,top-1,6,102-top);b('#ffe3a5',x-1,top,4,101-top);o('#ff9a2b',x,top-4,2,4);b(ivory,x,top-5,1,5)}
  }else if(id==='arch'){
   for(let x of [337,405]){beam(x,64,8,105);beam(x-3,152,14,16);beam(x-3,74,14,10);lantern(x+4,91)}
   beam(330,54,90,13);b(rim,335,62,80);garland(333,54,40,5);garland(373,54,41,5);
   o(red,375,60,7,6);o(rim,375,60,4,4);b(ivory,373,59,4,2)
  }
 }
 const bounds={chair:[202,125,40,62],basket:[142,125,48,24],flowers:[69,82,105,32],clock:[1,26,46,58],cabinet:[0,156,49,28],rug:[0,180,291,47],lamp:[185,97,40,80],mantel:[216,77,79,83],arch:[327,49,96,124]};
 function icon(id){
  const [x,y,w,h]=bounds[id],g=buffer(w,h);g.translate(-x,-y);paint(g,id);
  if(id==='clock')pendulum(g,0);
  if(id==='rug'){const a=buffer(128,47);a.drawImage(g.canvas,-81,0);return a.canvas}
  return g.canvas
 }
 function pendulum(g,t){
  const x=24+R(6*sin(t*2.6));
  line(g,ink,24,80,x,93,2);line(g,rim,24,80,x,93);
  oval(g,ink,x,94,4,4);oval(g,'#ca7b3d',x,94,3,3);box(g,'#ffda83',x-1,92,2,3);
  const age=t-birdAt<2.8?t-birdAt:t%15;
  if(age<2.8){const y=R(48-3*sin(age*PI/2.8));oval(g,'#ed8b38',24,y,3,2);box(g,ivory,23,y-1,2);box(g,ink,25,y-1);box(g,rim,27,y,2)}
 }
 function outside(){
  const tier=workshop.rank();
  if(!tier&&!workshop.has('arch')&&!workshop.has('flowers'))return null;
  const g=buffer(168,120),b=(...a)=>box(g,...a);
  if(tier>=1){
   for(const [x,y] of [[14,99],[144,99]]){
    oval(g,'#3c5273',x,y+1,6,2);b(ink,x-2,y-19,5,20);b(oak,x-1,y-18,2,18);
    glow(g,x,y-17,15,17,'255,157,62',.86);b(ink,x-4,y-23,9,11);b(rim,x-3,y-21,7,7);b(ivory,x-1,y-21,3,6);
    b(ink,x-6,y-24,13,2);b('#def4ff',x-5,y-25,10,2)
   }
  }
  if(tier>=2){
   // The covered stack grows onto the west wall at the second milestone.
   b(ink,22,87,31,14);b(oak,24,88,27,11);
   for(let i=0;i<9;i++){
    const x=27+i%5*5+(i>=5?2:0),y=i<5?96:91;
    oval(g,deep,x,y,3,3);oval(g,cut,x,y,2,2);b(rim,x-1,y-1,3,2);b(oak,x,y)
   }
   b(ink,20,85,35,4);b('#93b4d9',20,84,35,3);b('#e2f4ff',21,83,32,2)
  }
  if(workshop.has('flowers'))for(const x of [21,106]){
   b(ink,x,81,24,6);b(oak,x+1,82,22,4);b(cut,x,82,23);
   for(let j=0;j<6;j++){b(green,x+4*j,79,4,4);b(j%2?red:ivory,x+4*j,78,3,2)}
  }
  if(workshop.has('arch')){
   for(const x of [70,100]){b(ink,x,56,5,42);b(cut,x+1,58,2,39);b(rim,x+1,60,1,31)}
   b(ink,66,52,43,8);b(oak,67,53,41,5);b(cut,67,55,41);b('#aad1ed',66,51,43,4);b('#effbff',67,50,39,3)
  }
  if(tier>=3){
   for(let j=0;j<15;j++){
    const x=12+j*9,y=R(49+6*sin(PI*(j%7)/7));
    if(j)line(g,ink,x-9,R(49+6*sin(PI*((j-1)%7)/7)),x,y);
    glow(g,x,y+3,8,9,'255,144,42',.78);b(j%2?rim:rose,x-1,y+1,3,4);b(ivory,x,y+2,1,2)
   }
   for(let j=0;j<24;j++){const x=98+10*cos(j*PI/12),y=39+10*sin(j*PI/12);
    oval(g,j%3?green:leaf,x,y,2,2);if(j%3===0)b(rose,x,y,2,2)}
   b(red,94,47,9,3);b(rose,97,47,3,3)
  }
  return g.canvas
 }
 function party(g,t){
  companions??=[0,1,2].map(i=>{const node=buffer(84,49).canvas;visitors.portrait(node,i);return node});
  for(const [i,x,y,k] of [[0,196,211,.79],[1,307,214,.95],[2,253,225,.82]]){
   const phase=t*2+i,breath=R(.64*sin(phase)),bob=R(2*max(0,sin(phase*.63))**9);
   oval(g,'#170f2366',x,y,18,4);
   g.save();g.translate(x,y);g.scale(i===0?-1:1,1);
   g.drawImage(companions[i],-42*k,-44*k+breath+bob,84*k,49*k-breath-bob);
   g.restore()
  }
  oval(g,ink,252,197,30,8);oval(g,oak,252,195,29,7);oval(g,rim,252,193,29,6);oval(g,cut,252,194,27,5);
  for(let i=0;i<3;i++){
   const x=241+i*14,y=i===1?195:191;
   oval(g,ink,x,y,7,4);oval(g,'#bc5c31',x,y,6,3);oval(g,ivory,x,y-2,7,3);oval(g,'#cc4a1d',x,y-2,5,2);
   box(g,sage,x-1,y-3,3,2);
   for(let j=0;j<9;j++){
    const p=(t*.56+j/9)%1;
    g.globalAlpha=.55*(1-p);box(g,ivory,x+sin(p*8+t)*2,y-5-16*p,2,2)
   }
   g.globalAlpha=1
  }
 }
 function drawSet(g,page,tt,preview){
  for(const id of ['rug','basket','cabinet','flowers','clock','lamp','chair','mantel','arch']){
   if(!workshop.has(id))continue;
   const s=page.shifts[id],f=lots.fixed[id];
   g.save();if(s)g.translate(s.x-f[0],s.y-f[1]);paint(g,id);
   if(preview&&id==='clock')pendulum(g,tt);
   if(preview&&id==='lamp'&&workshop.lampOn)glow(g,205,116,65,74,'255,169,53',.53);
   g.restore()
  }
 }
 let clockDelta,lampDelta;
 function room(g,t,warm){
  if(!layer){
   const surface=buffer(424,244);
   drawSet(surface,lots.pages[0],0,false);
   clockDelta=lots.offset('clock');lampDelta=lots.offset('lamp');
   layer=surface.canvas
  }
  g.drawImage(layer,0,0);
  if(workshop.has('clock')){g.save();g.translate(...clockDelta);pendulum(g,t);g.restore()}
  if(workshop.has('lamp')&&workshop.lampOn)glow(g,205+lampDelta[0],116+lampDelta[1],65,74,'255,169,53',.54+.035*sin(t*2));
  if(workshop.has('mantel'))glow(g,230,92,34,34,'255,183,63',.48+.14*warm);
  if(workshop.has('arch'))for(const x of [341,409])glow(g,x,94,38,43,'255,171,45',.61);
  if(workshop.hosting)party(g,t)
 }
 function reveal(g,item,dt){
  if(dt<.42||dt>2.5)return;
  g.save();
  for(let j=0;j<8;j++){
   const p=clamp((dt-.42-.145*j)/.95),x=item.x+R(23*cos(j*2.4)),y=item.y-4+10*sin(j*3)-p*20;
   if(p>0&&p<1){g.globalAlpha=sin(PI*p);box(g,rim,x-2,y,5);box(g,rim,x,y-3,1,7);box(g,ivory,x,y)}
  }
  g.restore()
 }
 function arrive(){
  birdAt=-10;
  const now=I(total/24)%3;
  if(now!==season){season=now;layer=null}
 }
 return {drawSet,room,reveal,icon,arrive,chirp(t){birdAt=t},invalidate(){layer=null;setCabinExterior(outside())}}
})();

;
// No second counter for earnings. The woodpile already credits each billet
// once, including the old save. Building and hosting are its only debits.
const workshop=(()=>{
 const items=[
  ['chair','炉边椅',8,222,160,'烤火时，坐上铺着软垫的松木椅。'],
  ['basket','猫窝',16,166,138,'给橘猫一张编着红毛线的小床。'],
  ['flowers','窗台花箱',26,119,104,'每劈够 24 块柴，窗前就换一批花色。'],
  ['clock','布谷钟',36,24,63,'点一下布谷钟，小鸟会探头轻鸣。'],
  ['cabinet','茶橱',48,24,167,'换上樱桃木茶橱，在这里喝茶、吃晚餐。'],
  ['rug','雪松毯',62,148,201,'铺开绣有雪松与星星的厚毯。'],
  ['lamp','琥珀灯',78,205,119,'点一下灯罩，想亮就亮，想暗就暗。'],
  ['mantel','橡木炉架',96,255,106,'给壁炉镶上雕花橡木，松枝间点上蜡烛。'],
  ['arch','冬青门廊',128,376,70,'装上雪顶门廊，回家时有一对灯笼等你。']
 ].map(([id,name,cost,x,y,desc])=>({id,name,cost,x,y,desc}));
 const party={id:'party',name:'围炉小聚',cost:12,x:248,y:195,desc:'请雪兔、赤狐和山雀进屋取暖，陪你到下次出门。'};
 const lookup=id=>items.find(v=>v.id===id);
 const owned=new Set(),stored=new Set();
 let lampOn=savedHouse?.lampOn!==false;
 let spent=0,visits=0,lastItem=null,hosting=false,selected;
 for(const item of items){
  if(Array.isArray(savedHouse?.built)&&savedHouse.built.includes(item.id)&&item.cost<=total-spent){
   owned.add(item.id);spent+=item.cost;
   if(Array.isArray(savedHouse.stored)&&savedHouse.stored.includes(item.id))stored.add(item.id)
  }
 }
 if(Number.isSafeInteger(savedHouse?.visits)&&savedHouse.visits>0){
  visits=min(savedHouse.visits,I((total-spent)/party.cost));spent+=visits*party.cost;hosting=visits>0&&savedHouse.hosting===true
 }
 const has=id=>owned.has(id)&&!stored.has(id);
 if(has(savedHouse?.last))lastItem=lookup(savedHouse.last);
 lots.load(savedHouse?.land,total-spent);
 const balance=()=>total-spent-lots.paid;
 const rank=()=>I(owned.size/3);
 const book=el('bench'),grid=el('plans'),make=el('craftNow'),look=el('inspectPiece'),invite=el('suppertime');
 const display=()=>balance()<10000?String(balance()):balance()<1e8?(I(balance()/1000)/10)+'万':'1亿+';
 const saveState=()=>({land:lots.save(),built:[...owned],stored:[...stored],visits,hosting,lampOn,last:lastItem?.id});
 function select(item){
  selected=item;
  const {id,name,cost,desc}=item,guest=item===party,made=owned.has(id),locked=guest&&owned.size<3;
  for(const btn of [...grid.children,invite])btn.setAttribute('aria-pressed',String(btn.dataset.item===id));
  const info=el('planInfo');
  info.firstElementChild.textContent=name+(made?'':guest&&hosting?' · 正在围炉':' · '+cost+' 块柴');
  info.lastElementChild.textContent=locked?'做好任意三件家具，就能邀请三位小客人。':desc;
  const short=cost-balance();
  look.hidden=!made||!has(id);
  make.disabled=locked||!made&&(short>0||guest&&hosting);
  make.textContent=made?(has(id)?'收起来':'摆回去 · 免费'):locked?'还差 '+(3-owned.size)+' 件':guest&&hosting?'小客人在屋里':short>0?'还差 '+short+' 块柴':(guest?'邀请':'制作')+(places.mode==='yard'?'并回屋':'')+' · −'+cost
 }
 function show(){
  if(paused||intro.active||places.moving||places.mode==='snow')return;
  sound.unlock();resetInput();paused=true;cancelAnimationFrame(frame);
  const n=owned.size;
  el('balance').textContent='可用 '+balance()+' 块柴';
  el('houseRank').textContent=['初雪小屋','灯火小屋','松林暖居','雪夜家园'][rank()]+' · '+n+'/9';
  el('rankHint').textContent=n===9?'院子里的灯都亮了':('再做 '+(3-n%3)+' 件，'+['点亮门前的路灯','搭起屋旁的柴棚','挂上灯串和花环'][rank()]);
  grid.replaceChildren();
  for(const item of items){
   const button=document.createElement('button'),title=document.createElement('b'),price=document.createElement('span');
   const built=owned.has(item.id);button.dataset.item=item.id;
   title.textContent=item.name;
   price.textContent=built?(has(item.id)?'已摆放':'已收起'):item.cost+' 块柴';
   if(built)button.className='owned';
   button.append(woodcraft.icon(item.id),title,price);button.onclick=()=>select(item);grid.append(button)
  }
  invite.dataset.item=party.id;invite.lastElementChild.textContent=hosting?'围炉中':n<3?'造好 3 件后开放':'12 柴 · 本次回屋';
  select(items.find(a=>!owned.has(a.id))||party);
  book.showModal();book.scrollTop=0
 }
 function close(){
  book.close();el('roomCraft').blur();el('count').blur();paused=false;startFrames()
 }
 function visit(){
  close();
  if(places.mode==='room')home.reveal(selected===party?party:workshop.focus());
  else places.change('room')
 }
 function build(){
  if(!book.open||make.disabled)return;
  const {id,cost}=selected,guest=selected===party,built=owned.has(id),wasHere=has(id),oldLast=lastItem;
  if(!built&&cost>balance()||guest&&(owned.size<3||hosting))return;
  if(!built){
   spent+=cost;
   if(guest){visits++;hosting=true}else owned.add(id)
  }else if(wasHere)stored.add(id);else stored.delete(id);
  if(!guest)lastItem=wasHere?items.find(a=>has(a.id)):selected;
  // A failed write must not silently charge a player or promise an upgrade.
  if(!save()){
   if(!built){spent-=cost;if(guest){visits--;hosting=false}else owned.delete(id)}
   else if(wasHere)stored.delete(id);else stored.add(id);
   lastItem=oldLast;
   el('planInfo').lastElementChild.textContent='浏览器未能保存，已撤销这次操作。';return
  }
  woodcraft.invalidate();updateScore();sound.foley(wasHere?'blanket':'stoke');
  visit()
 }
 function init(){
  el('count').onclick=el('roomCraft').onclick=show;
  el('closeCraft').onclick=close;
  book.addEventListener('cancel',e=>{e.preventDefault();close()});
  invite.onclick=()=>select(party);
  look.onclick=()=>{if(book.open&&has(selected.id)){lastItem=selected;visit()}};
  make.onclick=build;woodcraft.invalidate();decor.init()
 }
 return {init,show,balance,display,rank,has,save:saveState,get open(){return book.open||decor.open},close,book,
  focus:()=>{
   if(hosting||!lastItem||!Object.hasOwn(lots.fixed,lastItem.id))return hosting?party:lastItem;
   const [dx,dy]=lots.offset(lastItem.id);return {...lastItem,x:lastItem.x+dx,y:lastItem.y+dy}
  },get hosting(){return hosting},
  get lampOn(){return lampOn},toggleLamp(){lampOn=!lampOn;woodcraft.invalidate();queueSave()},
  endVisit(){if(hosting){hosting=false;queueSave()}}}
})();

;
// A second sheet over the book. Changes remain a local draft until confirmed.
// Editing pauses the same character who will walk here after closing the sheet.
const decor=(()=>{
 const sheet=el('estate'),board=el('blueprint'),g=board.getContext('2d'),list=el('goods'),
 choice=el('lot'),help=el('lotHelp'),ok=el('placePiece'),walk=el('stroll'),paints=el('paintColors');
 let at=0,q,bg,pick=null,adding=false,drag=null,order=[],backKey='';
 g.imageSmoothingEnabled=false;
 const gardenLot=()=>lots.openAir(q.type);
 const msg=s=>help.textContent=s;
 function cost(){return adding?lots.plans[q.type][1]:pick?.fresh?lots.item(pick.p.id).cost:0}
 function start(){
  workshop.book.close();sheet.showModal();visit(places.mode==='room'?footpath.at:lots.last);sheet.scrollTop=0
 }
 function stop(){drag=null}
 function leave(book){
  stop();sheet.close();bg=null;backKey='';list.replaceChildren();
  if(places.mode==='room')home.sync();
  if(book){workshop.close();workshop.show()}else workshop.close()
 }
 function nav(){
  choice.replaceChildren();
  lots.pages.forEach((row,i)=>choice.add(new Option((i+1)+' · '+row.name,i)));
  choice.value=at;el('lotnav').hidden=false;el('nameLot').hidden=true;
  el('inStock').textContent=workshop.balance()+' 块柴'
 }
 function base(){
  const key=q.type+'-'+(adding?lots.pages.length:at);
  if(backKey!==key){bg=garden.backdrop(q.type,adding?lots.pages.length:at);backKey=key}
 }
 function visit(i,info){
  stop();adding=false;pick=null;at=(i+lots.pages.length)%lots.pages.length;
  q=structuredClone(lots.pages[at]);nav();base();catalogue();refresh(info)
 }
 function expand(type='glass'){
  stop();pick=null;adding=true;
  q=lots.empty(type);
  const n=lots.pages.filter(a=>a.type===type).length;
  if(n)q.name+=' · '+(n+1);
  el('nameLot').hidden=true;el('lotnav').hidden=false;
  base();catalogue();refresh('挑一处喜欢的风景。每块地都能单独取名、布置，喜欢的样式可以再建。')
 }
 function catalogue(){
  list.replaceChildren();
  const options=adding?Object.entries(lots.plans).filter(([,v])=>v[1]).map(([id,[name,cost]])=>({id,name,cost})):
   lots.goods.filter(a=>lots.allows(q.type,a.kind));
  el('shelfTitle').textContent=adding?'增建一处':'添置家具';
  const inventory=el('pieceList');
  inventory.hidden=adding;
  inventory.replaceChildren(new Option('已摆放 · '+q.things.length+'/24',''));
  if(!at&&!adding)for(const id of Object.keys(lots.fixed))if(workshop.has(id))inventory.add(new Option(lots.fixed[id][4],id));
  q.things.forEach((p,i)=>inventory.add(new Option((i+1)+' · '+lots.nameOf(p),String(i))));
  for(const a of options){
   const btn=document.createElement('button'),icon=buffer(adding?106:78,adding?61:49),tag=document.createElement('small');
   const art=adding?garden.backdrop(a.id,lots.pages.length):garden.sprite(a.id);
   const k=min(icon.canvas.width/art.width,icon.canvas.height/art.height);
   icon.drawImage(art,R((icon.canvas.width-art.width*k)/2),0,R(art.width*k),R(art.height*k));
   btn.dataset.plan=a.id;tag.textContent=a.cost+' 柴';btn.append(icon.canvas,a.name,tag);
   btn.onclick=()=>adding?expand(a.id):create(a);list.append(btn)
  }
 }
 function create(a){
  if(lots.pages[at].things.length>=24){msg('这里已摆满。可以回收一件，或再扩建一处。');return}
  q=structuredClone(lots.pages[at]);
  const p=lots.fit(q.type,{id:a.id,x:212,y:a.kind==='wall'?88:206});
  const used=q.things.filter(z=>lots.item(z.id).kind===a.kind||abs(z.y-p.y)<23);
  for(let j=0;j<11;j++){
   const x=212+((j%2?1:-1)*Math.ceil(j/2))*36;
   if(x>a.w/2&&x<424-a.w/2&&!used.some(z=>abs(z.x-x)<a.w*.55)){p.x=x;break}
  }
  q.things.push(p);pick={p,fresh:true};refresh()
 }
 function refresh(info){
  order=garden.arrange(q);
  const a=pick?.p,paid=cost(),short=paid-workshop.balance(),f=pick?.fixed;
  for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.plan===(adding?q.type:a?.id)));
  el('where').textContent=adding?'预览 · '+q.name:lots.plans[q.type][0]+'  ·  '+(lots.rooms+1)+' 间屋  '+(lots.gardens+1)+' 个院';
  walk.hidden=adding||!!pick;
  const pin=el('pinLot');
  pin.hidden=walk.hidden||!gardenLot();
  pin.textContent=lots.pinned&&lots.pages[at]===lots.front?'取消固定':'设为前院';
  el('changeLot').hidden=!pick&&!adding;
  sheet.classList.toggle('editing',!!pick);
  el('pieceList').value=!pick||pick.fresh?'':f?a.id:String(q.things.indexOf(a));
  el('picked').hidden=!pick;
  el('salvage').hidden=!pick||pick.fresh;
  paints.hidden=!!f;
  if(a){
   el('pieceTitle').textContent=lots.nameOf(a);
   if(!f){
    el('salvage').textContent='回收 +'+lots.item(a.id).cost;
    for(const b of paints.children)b.setAttribute('aria-pressed',String(+b.dataset.color===a.c))
   }else el('salvage').textContent='放回原位'
  }
  ok.disabled=short>0;
  ok.textContent=short>0?'还差 '+short+' 块柴':adding?'建造 · −'+paid:pick?.fresh?'制作 · −'+paid:'保存摆放';
  msg(info||(pick?'拖动或轻点新位置，方向键可微调。'+(f?'移动免费。':'换色免费，回收退还全部用柴。'):
    at===0?'点选椅、灯、钟、猫窝或地毯即可移动。也能添新家具。':gardenLot()?(lots.pinned?'前院已固定。可以随时换一座院子。':'劈柴时会看见最近布置的院子，也可以固定一座。'):'点「散步」走到这里，试试茶桌、书架和灯。'));
  paint()
 }
 function apply(recover=false,name){
  if(!name&&!adding&&!pick)return;
  if(!name&&!recover&&workshop.balance()<cost())return;
  const row=name?structuredClone(lots.pages[at]):structuredClone(q);
  if(name)row.name=name;
  if(recover){
   if(pick.fixed)delete row.shifts[pick.p.id];
   else row.things.splice(q.things.indexOf(pick.p),1)
  }
  const i=adding?lots.pages.length:at;
  if(!lots.commit(i,row)){msg('没有保存成功，柴和原来的摆放都已保留。');return}
  sound.foley(adding?'stoke':'blanket');
  const what=name?'名字已保存':adding?'新家建好了 · '+q.name+'，点「散步」走过去':recover&&!pick.fixed?'已退回 '+lots.item(pick.p.id).cost+' 块柴':'已摆好 · '+lots.nameOf(pick.p);
  backKey='';visit(i,what)
 }
 function rect(p){
  const a=lots.item(p.id),f=lots.fixed[p.id],w=a?a.w:f[2],h=a?a.h:f[3];
  return [p.x-I(w/2),p.y-h,w,h]
 }
 function paint(t=0){
  g.drawImage(bg,0,0);
  if(!adding&&at===0)woodcraft.drawSet(g,q,t,true);
  for(const p of order)garden.piece(g,p);
  if(pick){
   const [x,y,w,h]=rect(pick.p);
   for(const dx of [0,1])for(const dy of [0,1]){
    const a=clamp(x+w*dx+(dx?2:-2),1,421),b=clamp(y+h*dy+(dy?2:-2),1,241);
    for(const [c,k] of [['#362037',3],['#fff1a5',2]]){
     box(g,c,a-(dx?6:0),b,8,k);box(g,c,a,b-(dy?6:0),k,8)
    }
   }
  }
 }
 function xy(e){
  const r=board.getBoundingClientRect();
  return [R(424*(e.clientX-r.left)/r.width),R(244*(e.clientY-r.top)/r.height)]
 }
 function move(x,y){
  const p=pick.p;Object.assign(p,lots.fit(q.type,{...p,x,y}));order=garden.arrange(q);paint()
 }
 function down(e){
  if(e.button||!e.isPrimary||adding)return;
  const [x,y]=xy(e);
  const hit=p=>{const [u,v,w,h]=rect(p);return x>=u-3&&x<=u+w+3&&y>=v-4&&y<=v+h+4};
  if(!pick){
   const a=order.slice().reverse().find(hit);
   if(a)pick={p:a};
   else if(!at)for(const id of Object.keys(lots.fixed)){
    const p=lots.original(q,id);
    if(workshop.has(id)&&hit(p)){q.shifts[id]=p;pick={p,fixed:true};break}
   }
   if(!pick){msg('选择图样试摆，点「已摆放」可找到被遮住的物件。');return}
   // Reveal the toolbar only after release so the board stays under the finger.
   paint()
  }
  const p=pick.p,grip=hit(p);
  drag={id:e.pointerId,dx:grip?p.x-x:0,dy:grip?p.y-y:0};
  board.setPointerCapture(e.pointerId);
  if(!grip)move(x,y)
 }
 function stroll(){leave(false);places.stroll(at)}
 function init(){
  el('openEstate').onclick=()=>start();el('leaveEstate').onclick=()=>leave(false);el('toPlans').onclick=()=>leave(true);
  el('pinLot').onclick=()=>{
   if(lots.commit(at,q,true))visit(at,lots.pinned?'这座院子会一直出现在木墩旁。':'改为展示最近布置的院子。');
   else msg('未能保存，已保留原来的前院。')
  };
  el('expandLot').onclick=()=>expand();el('abortPiece').onclick=()=>visit(at);
  const travel=i=>visit(i);
  choice.onchange=()=>travel(+choice.value);el('prevLot').onclick=()=>travel(at-1);el('nextLot').onclick=()=>travel(at+1);
  el('pieceList').onchange=e=>{
   const id=e.target.value;
   if(!id)return visit(at);
   q=structuredClone(lots.pages[at]);
   if(Object.hasOwn(lots.fixed,id)){
    const p=lots.original(q,id);q.shifts[id]=p;pick={fixed:true,p}
   }else pick={p:q.things[+id]};
   refresh()
  };
  el('renameLot').onclick=()=>{
   visit(at);el('lotnav').hidden=true;el('nameLot').hidden=false;
   el('lotName').value=q.name;el('lotName').select()
  };
  el('cancelName').onclick=()=>visit(at);
  el('nameLot').onsubmit=e=>{e.preventDefault();const name=lots.clean(el('lotName').value);if(name)apply(false,name);else msg('给它取个名字吧。')};
  ok.onclick=()=>apply();el('salvage').onclick=()=>apply(true);walk.onclick=stroll;
  ['#d65343','#298381','#8675c6','#f4a642'].forEach((c,i)=>{
   const b=document.createElement('button');b.style.background=c;b.dataset.color=i;
   b.setAttribute('aria-label',['枫红','松绿','暮紫','蜂蜜'][i]);
   b.onclick=()=>{pick.p.c=i;refresh()};paints.append(b)
  });
  board.onpointerdown=down;
  board.onpointermove=e=>{if(drag&&drag.id===e.pointerId&&pick){const [x,y]=xy(e);move(x+drag.dx,y+drag.dy)}};
  board.onpointerup=board.onlostpointercapture=board.onpointercancel=e=>{
   if(drag?.id===e.pointerId){drag=null;if(pick)refresh()}
  };
  sheet.onkeydown=e=>{
   if(!pick||e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;
   const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
   if(d){e.preventDefault();const n=e.shiftKey?8:1;move(pick.p.x+d[0]*n,pick.p.y+d[1]*n)}
  };
  sheet.oncancel=e=>{e.preventDefault();if(pick||adding||!el('nameLot').hidden)visit(at);else leave(false)}
 }
 return {init,enter:start,get open(){return sheet.open}}
})();

;
// All gestures run on the room clock. Only a light switch changes saved data.
const life=(()=>{
 const actions={
  seat:['坐一会',Infinity],stool:['坐一会',Infinity],bench:['歇歇脚',Infinity],sofa:['靠一会',Infinity],
  low:['品热茶',5.1],shelf:['读本书',Infinity],mat:['闭目养神',Infinity],
  stand:['熄灯',1.18],spruce:['熄灯',1.18],gate:['熄灯',1.18],
  bird:['喂山雀',6.8],pot:['浇浇花',3.8],frost:['理围巾',3.3],print:['赏雪景',6],
  fence:['拂积雪',2.7],well:['许个愿',4.9]
 };
 const seats=new Set(['seat','stool','bench','sofa']);
 function dest(p,X,from){
  const {id}=p,{h}=lots.item(id),u=X+p.x;
  const [label,end]=actions[id],sit=seats.has(id),center=sit||id==='mat'||id==='gate';
  const space=id==='low'?33:id==='well'?34:id==='shelf'?32:id==='print'?22:25;
  const dir=p.x<space+12?-1:p.x>412-space?1:from<=u?1:-1;
  return {id:sit?'sit':id,p,label:p.dim?'点灯':label,end,u,v:p.y-h*.74,
   x:center?u:u-dir*space,y:id==='print'?187:p.y,dir}
 }
 function advance(a,was,t,cue){
  const at=n=>was<n&&n<=t;
  if(at(.59)){
   if(lots.light(a.id)){
    const p=a.p;
    if(p.dim)delete p.dim;else p.dim=true;
    if(!save()){
     if(p.dim)delete p.dim;else p.dim=true;
     message('没有保存成功，灯光已恢复')
    }else cue('ember')
   }else if(['sit','mat','shelf','fence','frost'].includes(a.id))cue('blanket')
  }
  if(a.id==='bird'&&at(2.3))cue('bird');
  if(a.id==='shelf'&&I((was+.1)/4)<I((t+.1)/4))cue('blanket');
  if(a.id==='well'&&at(1.64))cue('ember');
  if((a.id==='low'||a.id==='pot')&&at(1.2))cue('tea')
 }
 function pose(a,t,o){
  const {id,end}=a,q=ease(clamp(t/.56))*ease(clamp((end-t)/.55));
  const s=reduceMotion?0:sin(t*3);
  if(id==='shelf'){
   o.hand=[10+5*q,-16-5*q];o.near=[-9+14*q,-16-4*q];o.nod=.2*q
  }else if(id==='low'){
   const f=ease(clamp((t-.57)/.91))*ease(clamp((4.48-t)/.88));
   o.hand=[10+8*q-7*f,-16-6*q-9*f-3*sin(f*PI)];o.near=[-9+16*f,-16-12*f];
   o.nod=-.13*f;o.lean=.13*(q-f);if(f>.8)o.eyes=0
  }else if(id==='mat'){
   o.bend=11*q;o.feet=[[3+11*q,-1],[-3+12*q,-2]];o.near=[-9+12*q,-16+12*q];
   o.hand=[11,-16+10*q];if(q>.8)o.eyes=0
  }else if(id==='print'||id==='gate'){
   o.nod=-.21*q;o.hand=[12,-16-15*q];o.near=[-8,-15-7*q]
  }else{
   const height={pot:29,bird:26,frost:25,well:25,stand:28,spruce:31,fence:21}[id]||22;
   o.lean=.12*q;o.nod=.14*q;
   o.hand=[10+(8+2*s)*q,-16-(height-16+s)*q];o.near=[-9+15*q,-16-5*q];
   if(id==='well'&&t>1.6)o.eyes=0
  }
 }
 function effects(g,a,t,opts){
  const {id,dir,p,end}=a,u=(a.u-a.x)*dir,v=p.y-a.y;
  const [hx,hy]=opts.hand||[0,0],ink='#211528',milk='#fff3c9',gold='#ffca67';
  const b=(...z)=>box(g,...z),o=(...z)=>oval(g,...z),l=(...z)=>line(g,...z);
  const f=(start,len)=>clamp((t-start)/len),q=ease(f(.08,.5))*ease(clamp((end-t)/.55));
  const clock=reduceMotion?0:t;
  function gleam(x,y,r){
   glow(g,x,y,10,11,'255,186,76',.48);b(gold,x-r,y,2*r+1);b(milk,x,y-r,1,2*r+1)
  }
  if(id==='shelf'){
   const x=hx-5,y=hy-2,flip=ease(f(I(t/4)*4+.02,.65));
   g.save();g.globalAlpha=q;
   for(const side of [-1,1]){
    poly(g,ink,[x,y,x+side*10,y-4,x+side*10,y+8,x,y+11]);
    poly(g,milk,[x,y,x+side*9,y-3,x+side*9,y+6,x,y+9]);
    for(let j=0;j<3;j++)l('#bf7649',x+side*2,y+j*2+1,x+side*7,y+j*2)
   }
   poly(g,'#ffdb8a',[x,y,x+9*cos(flip*PI),y-4-4*sin(flip*PI),x+9*cos(flip*PI),y+5,x,y+9]);
   g.restore()
  }else if(id==='low'){
   const x=hx,y=hy;
   g.save();g.globalAlpha=q;
   o(ink,x+5,y-1,4,4);o(gold,x+5,y-1,3,3);o(ink,x+5,y-1,2,2);
   b(ink,x-5,y-6,11,10);b('#b64a32',x-4,y-5,9,8);b(milk,x-4,y-5,9,2);b(gold,x,y-2,2,4);
   for(let j=0;j<8;j++){
    const a=(j/8+clock*.6)%1;g.globalAlpha=.5*q*(1-a);o(milk,x+2*sin(8*a),y-8-a*14,1,2)
   }
   g.restore()
  }else if(id==='pot'){
   g.save();g.globalAlpha=q;
   o(ink,hx-6,hy-3,5,5);o(gold,hx-6,hy-3,4,4);o('#4b3533',hx-6,hy-3,3,3);
   b(ink,hx-5,hy-10,12,12);b('#429e91',hx-4,hy-9,10,9);b('#a5e6c4',hx-4,hy-9,10,2);
   l('#b4f7ed',hx+4,hy-4,hx+10,hy-8,3);
   for(let j=0;j<5;j++){
    const d=(clock*1.5+j*.2)%1;
    b('#b6f1ff',hx+10+d*3,hy-6+d*d*16,2,2)
   }
   g.restore()
  }else if(id==='bird'){
   const r=reduceMotion?1:ease(f(.52,1.67))*(1-ease(f(4.8,1.83)));
   for(let j=0;j<8;j++){
    const d=f(.41+j*.12,.63);
    if(d>0&&t<4.7-j*.18)b(gold,lerp(hx,u-13+j*2,d),lerp(hy,-23,d)-5*sin(PI*d),2,2)
   }
   const x=u+5+78*(1-r),y=-28-58*(1-r)-9*sin(PI*r)+(r===1?sin(clock*7)*1.5:0);
   g.save();g.globalAlpha=reduceMotion?q:clamp(r*3);
   o(ink,x,y,7,5);o('#89adbf',x,y,6,4);o(gold,x-2,y+1,4,3);
   o(ink,x-4,y-3,4,4);b(milk,x-6,y-4,2,2);b('#ffaa48',x-10,y-2,4,2);
   l('#304269',x+3,y,x+10,y-3,3);
   l('#445582',x,y,x+6,y+(r===1?-2:sin(clock*28)*7),3);g.restore()
  }else if(id==='well'){
   const d=f(.55,1.1);
   if(d>0&&d<1)gleam(lerp(18,u,d),-26-20*sin(PI*d),2);
   if(d===1)for(let j=0;j<6;j++){
    const r=f(1.65+j*.18,1.9);
    if(r>0&&r<1)gleam(u+14*sin(j*3.7+r),-25-45*r,1+R(sin(PI*r)))
   }
  }else if(id==='print'||id==='mat'){
   g.save();g.globalAlpha=q*.8;
   for(let j=0;j<9;j++){
    const r=(j*.37+clock*.23)%1;
    if(id==='print')b(milk,u-19+j*17%38,v-31+23*r,1,2);
    else if(!reduceMotion||j%3===0)gleam(32*cos(j*2.4),-9-26*r,1)
   }
   g.restore()
  }else if(id==='fence'){
   for(let j=0;j<25;j++){
    const d=f(.38+j*.048,.86);
    if(d>0&&d<1)b('#e1f8ff',u-18+j%11*3+d*10,-22-8*sin(d*PI)+22*d*d,2,2)
   }
  }else if(id==='frost'){
   g.save();g.globalAlpha=q;
   for(let j=0;j<9;j++)b('#ff9455',u+j+3,-24+j+2*sin(clock*4+j*.36),3,4);
   if(t>1&&t<2.85){b('#ff966f',u-10,-31,5,2);b('#ff966f',u+4,-31,5,2);gleam(u+14,-49,2)}
   g.restore()
  }
 }
 return {dest,pose,effects,advance}
})();
;
// Local anchors stay on their original 424px boards. Only the actor, camera
// and destinations use world coordinates. A 48px covered walk joins two boards.
const footpath=(()=>{
 const span=472, cache=new Map(),lanes=new Map(),slots=new Map(),bridges=[];
 const prints=[];
 const signs=[el('west'),el('here'),el('east')];
 let west=0,east=0,current=0,screen,stamp=0;
 const origin=n=>n*span;
 const slot=x=>clamp(I((x+24)/span),west,east);
 function sync(){
  cache.clear();prints.length=0;lanes.clear();slots.clear();west=east=0;
  function add(n,index){lanes.set(n,index);slots.set(index,n)}
  add(0,0);
  add(++east,lots.pages.indexOf(lots.front));
  lots.pages.forEach((q,i)=>{
   if(i&&q!==lots.front)add(lots.openAir(q.type)?++east:--west,i)
  });
  current=null
 }
 function update(x){
  const n=slot(x);
  if(current===n)return;
  const old=current;current=n;
  for(let j=-1;j<=1;j++){
   const q=lots.pages[lanes.get(n+j)],a=signs[j+1];
   a.hidden=!q;
   if(q){
    a.textContent=(j<0?'‹  ':'')+q.name+(j>0?'  ›':'');
    a.title=(j?'走到':'所在位置 · ')+q.name;
    if(j)a.setAttribute('aria-label',a.title)
   }
  }
  if(old===null||(old>0)!==(n>0))sound.scene(n>0?'snow':'room')
 }
 function bridge(kind){
  if(bridges[kind])return bridges[kind];
  const g=buffer(48,244),b=(...a)=>box(g,...a),ink='#211529',snow=kind===2;
  b(snow?'#16294f':ink,0,0,48,244);
  for(let j=0;j<13;j++){
   const y=11*j;b(snow?'#283962':'#572a31',1,y,46,10);
   b('#ca70413b',3,y+1,42)
  }
  b('#11152e',5,53,38,93);
  for(let j=0;j<8;j++)b(kind?'#324a75':'#6a3737',7,57+j*11,34,10);
  if(kind){
   for(let j=0;j<26;j++)b('#d6f2ff',7+j*11%34,58+j*17%72);
   b('#bad6eb',6,134,36,14)
  }
  for(let j=0;j<10;j++){
   const y=144+j*10;
   b(snow?'#a9c4e3':j%2?'#562835':'#70383a',0,y,48,10);
   b(snow?'#d1e6f5':'#b56846',0,y,48);
   b(snow?'#7796c7':'#301929',0,y+9,48);
   for(let k=0;k<3;k++)b('#27183338',(j*3+k*17)%39,y+3+k*2,8)
  }
  for(const x of [0,39]){
   b(ink,x,0,9,162);b('#693435',x+1,1,7,159);b('#c97c47',x+2,2,2,156);
   for(let j=0;j<3;j++)b(ink,x,32+56*j,9,5)
  }
  for(const y of [21,41,111]){b(ink,0,y,48,9);b('#914832',0,y+1,48,5);b('#dfa25b',0,y+1,48)}
  b(ink,23,49,2,21);b(ink,15,66,18,25);b('#da6135',17,69,14,19);
  b('#ffbb52',19,69,10,18);b('#fff6be',21,69,6,18);b('#ffc255',16,90,16,1);
  glow(g,24,80,33,48,'255,157,47',.8);
  glow(g,24,166,32,26,'255,173,67',.42);
  return bridges[kind]=g.canvas
 }
 function board(n){
  const i=lanes.get(n),q=lots.pages[i];
  let z=cache.get(n);
  if(!z||z.q!==q){
   const bg=n?garden.backdrop(q.type,i):null;
   z={q,bg,items:garden.arrange(q),used:0};
   cache.set(n,z);
   if(cache.size>3){
    let oldest=Infinity,key;
    for(const [j,row] of cache)if(j!==n&&row.used<oldest){oldest=row.used;key=j}
    cache.delete(key)
   }
  }
  z.used=++stamp;return z
 }
 function weather(g,n,type,t){
  if(reduceMotion)return;
  if(n>0){
   for(let j=0;j<104;j++){
    const x=(j*191+5*t+4*sin(j+t)+5)%424,y=(j*53+t*(8+j%15))%244;
    box(g,j%3?'#e2efffb3':'#fffeee',x,y,j%8?1:2,1)
   }
   if(type==='spring')for(let j=0;j<28;j++){
    const d=(j*.31+t*.29)%1;
    oval(g,'#dbfffa21',53+j*11+sin(t+j)*6,139-d*36,6+d*5,3+d*4)
   }
   if(type==='lake')for(let i=0;i<12;i++)box(g,'#dcfcff95',76+23*i+sin(t+i)*4,130+i*7%14,5+4*cos(t+i))
  }else if(n<0){
   for(let j=0;j<44;j++)box(g,'#ffdda29a',(j*79+sin(j+t)*5+6)%424,145-(j*31+t*2)%145);
   for(let j=0;j<51;j++)box(g,'#f9faffb5',105+(j*83+t*3)%166,26+(j*13+t*(5+j%12))%69)
  }
 }
 function track(x,y,t,step){
  if(reduceMotion||current<=0||x<origin(current)||x>origin(current)+424)return;
  if(prints.length===14)prints.shift();
  prints.push({x:R(x),y:R(y)+(step%2?2:-2),t})
 }
 function render(g,view,main,hero,x,y,t,active){
  const {x:left,y:top,w,h,W,H}=view;
  screen??=buffer(630,380);
  const c=screen;
  box(c,'#100e20',0,0,630,380);
  c.save();c.translate(-left,-top);
  const first=slot(left-24),last=slot(left+w-24);
  for(let n=first;n<=last;n++){
   const X=origin(n),z=board(n);
   c.save();c.translate(X,0);
   if(!n)main(c);
   else{
    c.drawImage(z.bg,0,0);
    // Extend the sky and the foreground, leaving a shaded margin for controls.
    c.drawImage(z.bg,0,0,424,1,0,-80,424,80);
    c.drawImage(z.bg,0,243,424,1,0,244,424,75);
    box(c,'#100c227a',0,-80,424,80);box(c,'#100c2294',0,244,424,75);
    weather(c,n,z.q.type,t);
    if(n>0)for(const p of prints)if(t-p.t<6&&p.x>=X&&p.x<X+424){
     c.globalAlpha=.56*(1-(t-p.t)/6);
     oval(c,'#cae1f9',p.x-X,p.y+1,4,2);oval(c,'#203256',p.x-X,p.y,4,2);
     c.globalAlpha=1
    }
   }
   if(n<east)c.drawImage(bridge(n<0?0:n===0?1:2),424,0);
   if(n===west||n===east){
    const side=n===west?-1:1;
    for(let k=0;k<8;k++)box(c,'#110f223a',side<0?0:424-2*k,0,k*2,244)
   }
   for(const p of z.items)if(garden.depth(p)<=y)garden.piece(c,p,p===active?.p?active.dir:0);
   c.restore()
  }
  hero(c);
  for(let n=first;n<=last;n++){
   const X=origin(n),z=board(n);
   c.save();c.translate(X,0);
   for(const p of z.items)if(garden.depth(p)>y){
    const a=lots.item(p.id);
    if(p.id!=='gate'&&abs(p.x+X-x)<a.w/2+13&&p.y-y<a.h+10)c.globalAlpha=.39;
    garden.piece(c,p,false);c.globalAlpha=1
   }
   c.restore()
  }
  c.restore();g.drawImage(c.canvas,0,0,w,h,0,0,W,H)
 }
 function hit(x,y,from){
  const n=slot(x),u=x-origin(n),a=board(n).items;
  for(let i=a.length-1;i>=0;i--){
   const p=a[i],d=lots.item(p.id);
   if(abs(u-p.x)<=d.w/2+2&&y>p.y-d.h-3&&y<p.y+4)return life.dest(p,origin(n),from)
  }
 }
 function near(x,y){
  const n=slot(x),u=x-origin(n);
  let found,d=Infinity;
  for(const p of board(n).items){
   const a=lots.item(p.id),dy=p.id==='print'?180:p.y;
   const score=max(0,abs(p.x-u)-a.w*.23)+abs(dy-y)*.62;
   if(score<=d){d=score;found=p}
  }
  if(found)return {dest:life.dest(found,origin(n),x),d}
 }
 const limit=x=>clamp(x,origin(west)+9,origin(east)+413);
 // Blend the depth limits across thresholds so feet never jump at a seam.
 function floor(x){
  if(x<0)return 163+18*ease(clamp((x+48)/48));
  if(x<424)return 174+7*ease(clamp((202-x)/12));
  return 174-17*ease(clamp((x-424)/48))
 }
 function towards(n,dir){return {x:origin(n)+(dir>0?139:285),y:202}}
 function next(dir){
  const n=current+dir;
  if(lanes.has(n))return towards(n,dir)
 }
 return {track,sync,update,hit,near,slot,origin,limit,floor,next,render,
  get at(){return lanes.get(current)??0},get current(){return current??0},get size(){return cache.size},
  center:i=>origin(slots.get(i)??0)+212,
  get left(){return origin(west)},get right(){return origin(east)+424}}
})();
;
// Shared character and clock across the whole estate. Coordinates measure feet on the floor,
// not the centre of a sprite. The camera and pointer inverse share one transform.
const home=(()=>{
 const sites=[
  {id:'tea',label:'喝热茶',x:54,y:181,dir:-1,u:26,v:155,w:25,h:23,end:4.2},
  {id:'nap',label:'睡一觉',x:115,y:181,dir:1,u:67,v:133,w:15,h:21,end:Infinity},
  {id:'book',label:'翻星图',x:88,y:182,dir:1,u:106,v:138,w:31,h:25,end:7.2},
  {id:'cat',label:'摸摸猫',x:142,y:185,dir:1,u:166,v:131,w:25,h:24,end:5.1},
  {id:'warm',label:'烤烤火',x:224,y:181,dir:1,u:256,v:127,w:29,h:40,end:Infinity},
  {id:'wood',label:'添把柴',x:290,y:175,dir:1,u:307,v:141,w:21,h:25,end:2.65},
  {id:'door',label:'去院子',x:334,y:174,dir:1,u:372,v:128,w:33,h:53,end:.94}
 ];
 const ink='#191124',pale='#fff2bb',amber='#ffb660';
 let room,x,y,t,face,vx,vy,target,action,age,gait,pace,focus,cam,view;
 let viewing=null;
 let arriving,nap=0,eaten=false,lastMeal=-1;
 let catLeap,catWait,stoked,edition=0,light,dish=-1;
 const ramp=(a,b,n=age)=>ease(clamp((n-a)/(b-a)));
 // The opening hands the room over once its final frame has been shown.
 // Reuse the same three bounded layers on every return to the cabin.
 function retain(stage){
  if(!room&&stage){
   room=stage;
   const {wall,trim,ox,oy}=room;
   dressRoom(trim.getContext('2d'));
   // The old opening layers become one backdrop and two small moving masks.
   const trees=buffer(55,69),panes=buffer(115,75);
   trees.drawImage(wall,ox+66,oy+35,55,69,0,0,55,69);
   panes.drawImage(trim,ox+64,oy+30,115,75,0,0,115,75);
   room.trees=trees.canvas;room.trim=panes.canvas;
   const a=wall.getContext('2d');
   a.save();a.beginPath();a.rect(-ox,-oy,wall.width,wall.height);
   a.rect(64,30,115,75);a.clip('evenodd');a.drawImage(trim,-ox,-oy);
   glow(a,220,16,303,100,'255,129,43',.14);a.restore()
  }
 }
 let catDx=0,catDy=0;
 function sync(reset=false){
  const at=reset?0:footpath.at,old=reset?0:footpath.current;
  footpath.sync();
  const delta=footpath.center(at)-212-footpath.origin(old);
  x+=delta;cam+=delta;footpath.update(x);
  if(action?.p){action=null;halt()}
  const warm=sites.find(a=>a.id==='warm'),cat=sites.find(a=>a.id==='cat');
  const [dx,dy]=lots.offset('chair');
  warm.x=224+dx;warm.y=181+dy;
  [catDx,catDy]=lots.offset('basket');
  cat.u=166+catDx;cat.x=142+catDx;cat.y=catDy?137+catDy:185;
  if(action&&(action===warm||action===cat||action.id==='sit')){action=null;halt()}
 }
 function preview(g){
  if(!room)retain(buildBedroom());
  const {ox,oy}=room;
  g.drawImage(room.wall,-ox,-oy);g.drawImage(room.trim,64,30);g.drawImage(room.door,347,69,56,95);
  glow(g,256,133,96,85,'255,126,36',.6);
  for(let j=0;j<13;j++)oval(g,j%2?'#ffac30':'#f96a28',244+2*j,131,2,4+j%5)
 }
 function pickDish(){
  const options=[];
  for(let i=0;i<pantry.length;i++)if(pantry[i]>0&&i!==lastMeal)options.push(i);
  dish=options.length?options[I(Math.random()*options.length)]:pantry.findIndex(n=>n>0);
  eaten=false
 }
 function enter(fromDoor=false){
  if(!room)retain(buildBedroom());
  arriving=fromDoor;nap=0;
  x=arriving?371:226;y=arriving?166:192;face=arriving?-1:1;cam=x;t=age=gait=pace=vx=vy=focus=catLeap=catWait=stoked=0;
  pickDish();sync(true);woodcraft.arrive();
  target=action=view=null;light=.6+.24*heat
 }
 function reveal(item=workshop.focus()){
  if(!item)return;
  if(footpath.at){go(item.id==='party'?'warm':({basket:'cat',cabinet:'tea',chair:'warm',flowers:'book'})[item.id]||'warm');return}
  if(eaten)pickDish();
  action=null;halt();viewing={item,start:t};
 }
 function halt(){viewing=null;target=null;vx=vy=pace=0}
 function leave(){halt();action=view=null}
 function nearest(){
  if(!Number.isFinite(x))return sites[0];
  const obj=footpath.near(x,y);
  if(footpath.current){
   if(obj)return obj.dest;
   return {id:'return',label:'回主屋',x:212,y:193,u:212,v:175}
  }
  let best=sites[0],score=Infinity;
  for(const a of sites){
   // Standing beside a prop and standing right in front of it both count.
   const d=abs((a.u+a.x)*.5-x)+.15*abs(a.y-y);
   if(d<score){best=a;score=d}
  }
  return obj&&obj.d<score+9?obj.dest:best
 }
 function walkTo(dest){
  viewing=null;
  if(eaten)pickDish();action=null;target=dest;age=0
 }
 function go(id){
  const a=sites.find(z=>z.id===id);
  if(a)walkTo(a)
 }
 function stride(dir){
  const dest=footpath.next(dir);if(dest)walkTo(dest)
 }
 function visit(i){
  if(footpath.at!==i)walkTo({x:footpath.center(i),y:202});else{action=null;halt()}
 }
 function act(){
  if(action||target){if(eaten)pickDish();action=null;halt();return}
  const a=nearest();
  if(a.id==='door')walkTo({...a,through:true});else walkTo(a)
 }
 function prompt(){
  if(action?.p)return action.id==='sit'||action.id==='mat'?'起身':action.id==='shelf'?'合书':'停下';
  if(action)return action.id==='nap'?'起床':action.id==='warm'?'起身':action.id==='door'?'留下':action.id==='book'?'合上':'停下';
  if(target)return '停下';
  const a=nearest();
  return a.id==='tea'&&dish>=0?'吃晚餐':a.label
 }
 function tap(px,py){
  if(!view)return;
  const u=px/view.k+view.x,v=py/view.k+view.y;
  const item=footpath.hit(u,v,x);
  if(item){
   if(action?.p===item.p||target?.p===item.p)act();else walkTo(item);
   return
  }
  const [lx,ly]=lots.offset('lamp'),[kx,ky]=lots.offset('clock'),[cx,cy]=lots.offset('chair');
  if(workshop.has('lamp')&&abs(u-205-lx)<20&&abs(v-116-ly)<21){
   workshop.toggleLamp();cue('step');return
  }
  if(workshop.has('clock')&&abs(u-24-kx)<19&&abs(v-63-ky)<34){
   woodcraft.chirp(t);cue('bird');return
  }
  if(workshop.has('chair')&&abs(u-220-cx)<17&&abs(v-157-cy)<20){
   if(action?.id==='warm')act();else go('warm');return
  }
  for(const a of sites){
   if(abs(u-a.u)<=a.w&&abs(v-(a.id==='cat'?catY()-7:a.v))<=a.h||
      a.id==='book'&&u>=64&&u<=179&&v>29&&v<=107||
      a.id==='warm'&&u>232&&u<288&&v>79&&v<=107){
    if(action===a)act();else walkTo(a.id==='door'?{...a,through:true}:a);return
   }
  }
  const n=footpath.slot(u),d=u-footpath.origin(n);
  if((d<0||d>424)&&u>footpath.left&&u<footpath.right){
   const dir=u>x?1:-1,adjacent=footpath.next(dir);
   if(adjacent){walkTo(adjacent);return}
  }
  walkTo({x:footpath.limit(u),y:clamp(v,footpath.floor(u),235)})
 }
 function cue(name){sound.foley(name,clamp((x-cam)/160,-.65,.65))}
 function begin(a){
  if(a.id==='return')return;
  action=a;age=0;face=a.dir;
  if(a.id==='warm')cue('warm');
  if(a.id==='nap')cue('blanket');
  if(a.id==='book'){edition=(edition+1)%3;cue('blanket')}
 }
 function advanceAction(dt){
  const id=action.id,was=age;age+=dt;
  const crossed=n=>was<n&&n<=age;
  if(action.p)life.advance(action,was,age,cue);
  if(id==='cat'){
   if(crossed(.57)||crossed(2.8))cue('purr')
  }else if(id==='tea'){
   if(crossed(1.12))cue('tea');
   if(crossed(4.82)&&dish>=0&&pantry[dish]>0){
    // Debit once, on the first bite. Cancelling the walk or drink costs nothing.
    lastMeal=dish;eaten=true;pantry[dish]--;cue('blanket');save()
   }
  }else if(id==='wood'){
   if(crossed(1.32)){stoked=18;face=-1;cue('stoke')}
  }else if(id==='book'&&crossed(3.28)){
   cue('blanket')
  }
  if(age>=(id==='tea'&&dish>=0?6.5:action.end)){
   const through=action.through;
   if(eaten)pickDish();action=null;
   if(id==='door'){if(through)stride(1);else backToYard()}
  }
 }
 function step(dt,dx=0,dy=0){
  t+=dt;
  if(dx||dy){viewing=null;if(eaten)pickDish();action=target=null}
  if(arriving){
   const q=clamp(t/1.72),travel=q<.9?q/.95:1-(1-q)**2/.19;
   x=371-145*travel;y=166+26*ramp(0,1.18,t);face=-1;pace=1-ramp(1.53,1.72,t);
   cam=lerp(cam,x-8,1-Math.exp(-dt*8));
   const next=travel*145;
   if(I(next/16)>I(gait/16))cue('step');
   gait=next;
   if(t-dt<.87&&t>=.87)sound.story('latch');
   if(travel===1){arriving=false;face=1}
   return
  }
  const resting=action?.id==='nap';
  nap=reduceMotion?(resting?1:0):clamp(nap+dt*(resting?.67:-.95));
  if(nap&&!resting){pace=0;return}
  if(action){advanceAction(dt);if(!room)return}
  const ox=x,oy=y;
  if(target){
   // Match time to stride length. Depth is foreshortened on the floor.
   const ax=target.x-x;
   // Follow the open strip in front of the furniture on longer walks.
   const lane=210,via=target.y+(lane-target.y)*ease(clamp((abs(ax)-38)/98));
   const ay=(via-y)*1.55;
   const d=Math.hypot(ax,ay);
   if(d<=dt*88+.01){
    x=target.x;y=target.y;
    const dst=target;halt();
    if(dst.id)begin(dst)
   }else{
    const heading=Math.hypot(ax,ay*max(1,abs(ax)/82));
    vx=ax/heading*88;vy=ay*max(1,abs(ax)/82)/heading*88;
    x+=vx*dt;y+=vy*dt/1.55
   }
  }else if(!action){
   const amount=1-Math.exp(-dt*(dx||dy?21:35));
   vx=lerp(vx,dx*93,amount);vy=lerp(vy,dy*93,amount);
   if(abs(vx)<.15)vx=0;if(abs(vy)<.15)vy=0;
   x=footpath.limit(x+vx*dt);y=clamp(y+vy*dt/1.55,footpath.floor(x),235)
  }
  footpath.update(x);
  const length=Math.hypot(x-ox,1.55*(y-oy));
  if(!action&&abs(x-ox)>.003)face=x>ox?1:-1;
  if(!action&&length>.001){
   const before=I(gait/16);
   gait+=length;
   if(before<I(gait/16)){cue('step');footpath.track(x,y,t,before)}
  }
  pace=lerp(pace,clamp(length/max(.0001,dt*52)),1-Math.exp(-dt*22));
  if(action?.id==='cat')catWait=2.6;
  else if(!(catWait>0&&abs(x-171-catDx)<19&&y<(catDy?147+catDy:195)))catWait=max(0,catWait-dt);
  catLeap=clamp(catLeap+dt*(catWait?2.25:-2.03));
  if(stoked>0)stoked=max(0,stoked-dt);
  const warmth=.6+.24*heat+(action?.id==='warm'?.12:0)+.46*clamp(stoked/12);
  light=lerp(light,clamp(warmth),1-Math.exp(-dt*(warmth>light?4.1:.6)));
  if(viewing&&t-viewing.start>3.5)viewing=null;
  const anchor=viewing?(view?.w>=424?212:viewing.item.x):action?.id==='warm'&&workshop.has('chair')?x:action?.id==='nap'?121:action?(action.u+x)*.5:x;
  cam=lerp(cam,anchor,reduceMotion?1:1-Math.exp(-dt*(viewing?3:5)));
  const zoom=action&&!reduceMotion?1:0;
  focus=lerp(focus,zoom,1-Math.exp(-dt*2.8));
  if(abs(focus-zoom)<.0008)focus=zoom
 }
 function inspect(){
  return {x,y,t,at:footpath.at,view,cached:footpath.size,dx:vx,dy:vy,age,action:action?.id||null,target:target?.id||(target?'floor':null),
   nearest:nearest().id,light,stoked,catLeap,dish,
   sites:sites.map(a=>{
    const sx=view?(a.u-view.x)*view.k:0,sy=view?((a.id==='cat'?catY()-7:a.v)-view.y)*view.k:0;
    return {id:a.id,label:a.label,x:a.x,y:a.y,sx,sy,visible:!!view&&sx>=0&&sy>=0&&sx<view.W&&sy<view.H}
   })}
 }

 // The fixed dressing, like the window mullions, sits in front of the snow.
 function dressRoom(g){
  const r=rng(215);
  drawQuilt(g,12,1,1);
  for(const [a,b] of [[-35,31],[424,43]]){
   box(g,ink,a,b,37,131);box(g,'#2a192c',a+2,b+3,33,126);
   for(let j=0;j<4;j++){
    const y=b+27+j*30;
    for(let i=0;i<6;i++){
     const x=a+4+i*5,h=R(11+12*r());
     box(g,['#66323b','#874436','#3c565b','#64404c','#9a6340'][I(r()*5)],x,y-h,4,h);
     box(g,'#bd8155',x+1,y-h+3,2);box(g,'#db8c4f',x+1,y-4,2)
    }
    box(g,ink,a-1,y,39,5);box(g,'#81423b',a,y+1,37,2);box(g,'#cc7751',a+1,y+1,35)
   }
  }
  for(let n=0;n<25;n++){
   const d=I(n*.6),x=330-d,w=78+2*d;
   box(g,['#17132c','#835446','#aa794f','#332032','#173040','#29505a'][min(n,24-n,5)],x,173+n,w);
   for(let i=0;i<w-10;i++){
    const p=abs((x+i)%16-8)+abs(n-12);
    if(n>4&&n<20&&[0,3,7,11].includes(p))box(g,p===3?'#e4975f':'#568284',x+i+5,173+n)
   }
  }
  for(let i=0;i<3;i++){
   const x=271+i*16,y=202+i*8;
   for(let n=0;n<4;n++)box(g,'#c3804730',x+27*r(),y+r()*4,2+r()*10)
  }
  for(const n of [5,41]){
   box(g,ink,n,162,5,15);box(g,'#7e403d',n+1,163,3,12);box(g,'#dd8051',n+1,164,1,9)
  }
  box(g,ink,2,162,45,5);box(g,'#733237',3,163,43,3);box(g,'#ed9363',3,163,43);
  oval(g,ink,25,161,20,2);oval(g,'#bf784f',25,161,18,1);
  for(let i=0;i<8;i++){
   const x=431+i*4;
   line(g,i%2?'#193139':'#486455',444,32,x,24-8*r(),2);
   oval(g,'#c13d37',x,25-8*r(),1,1)
  }
  oval(g,ink,445,36,10,7);oval(g,'#863c3c',445,36,8,6);
  box(g,'#ffc674',438,33,13);
  // Cold lamp spill and the reflected amber from the eaves.
  glow(g,366,111,82,86,'111,146,230',.18);
  glow(g,22,139,53,45,'255,146,58',.16)
 }
 function sparkle(g,x,y,col,size=2){
  box(g,col,x-size,y,2*size+1);box(g,col,x,y-size,1,2*size+1);box(g,'#fff8dd',x,y)
 }
 function sky(g){
  aurora.indoor(g,64,30,115,75);
  const tt=reduceMotion?0:t;
  for(let i=0;i<79;i++){
   const a=65+(i*41+111-tt*(2+i%7)%111+2*sin(tt+i)+111)%111,b=31+(i*17+tt*(6+i%13))%71;
   box(g,i%3?'#daedffbc':'#f8feff',a,b,i%17?1:2,i%17?1:2)
  }
  if(action?.id!=='book')return;
  const phase=age>3.42?age-3.42:age,second=age>3.42?1:0;
  const pts=[
   [[82,42],[89,54],[103,55],[110,46],[95,44],[84,38]],
   [[83,45],[89,54],[96,40],[104,49],[111,39]],
   [[82,48],[93,39],[106,43],[108,54],[95,59],[93,39]]
  ][(edition+second)%3];
  const amount=ramp(.42,2.12,phase)*(pts.length-1);
  g.save();g.globalAlpha=1-ramp(2.95,3.4,phase);
  for(let j=0;j<pts.length;j++){
   const u=clamp(amount-j);
   if(!u&&j>amount)break;
   const [x,y]=pts[j];
   if(u){
    const [X,Y]=pts[j+1];
    line(g,'#ffe1a6c9',x,y,lerp(x,X,u),lerp(y,Y,u))
   }
   glow(g,x,y,9,9,'255,219,112',.85);
   sparkle(g,x,y,'#ffdb93',j%2?1:2)
  }
  g.restore()
 }
 function smoke(g,x,y,h,alpha){
  const tt=reduceMotion?0:t;
  g.save();
  for(let j=0;j<12;j++){
   const p=(tt*.66+j/12)%1;
   g.globalAlpha=alpha*(1-p);
   oval(g,'#fff5d9',x+sin(7*p+tt*2)*(1+p*2)+p*2,y-p*h,1+p*2,1+p*2)
  }
  g.restore()
 }
 function stove(g){
  const tt=reduceMotion?t*.14:t,power=light*(.93+.035*sin(tt*15)+.035*sin(tt*24)+.05*sin(tt*2.6));
  const flare=ramp(0,.28,18-stoked)*(1-ramp(.32,1.4,18-stoked));
  glow(g,254,137,131,116,'255,100,14',.54*power);
  glow(g,258,183,98,37,'255,114,16',.42*power);
  for(let i=0;i<31;i++){
   const x=241+i,h=clamp(R((8+7*power+4*flare+3*sin(i*.61+tt*6)+3*sin(i*.86-tt*4)+sin(i*3+tt*6))*Math.pow(sin((i+.3)*PI/31),.35)),1,20);
   box(g,'#bd2a13',x,134-h,1,h);box(g,'#fc5b0f',x,134-h*.78,1,h*.78);
   box(g,'#ffb726',x,134-h*.48,1,h*.48);box(g,'#fff4a4',x,134-h*.25,1,h*.25)
  }
  for(let i=0;i<15;i++){
   const x=242+i*11%29,y=133+(i%2)*2;
   oval(g,'#32121d',x,y,2,1);box(g,i%2?'#ec4310':'#ff9824',x-1,y-1,3)
  }
  for(let x=242;x<=270;x+=7)box(g,'#351428',x,135,2,4);
  for(let i=0;i<10;i++){
   const p=(tt*.82+i*.1)%1;
   box(g,p>.73?'#ff7b34':'#ffe897',244+i*7%22+sin(p*8)*2,132-p*19)
  }
  glow(g,255,132,38,32,'255,85,5',power*.69);
  glow(g,254,127,24,15,'255,190,31',power*.51);
  smoke(g,288,81,20,.21*power);
  const collecting=action?.id==='wood'&&age>.43;
  for(let j=0;j<(collecting?3:4);j++){
   const u=293+j%3*10+(j===3?6:0),v=j===3?137:142;
   line(g,ink,u-3,v-6,u+4,v,9);line(g,'#7e3830',u-2,v-6,u+4,v-1,7);
   line(g,'#dd7841',u-2,v-6,u+5,v-2,2);
   oval(g,ink,u+6,v+1,5,4);oval(g,'#eba85e',u+6,v+1,4,3);oval(g,'#aa5032',u+6,v+1,2,2);
   box(g,'#f5ae5f',u+6,v,2)
  }
 }
 function latch(g){
  const f=arriving?1-ramp(.37,.87,t):action?.id==='door'?ramp(.26,.78):0,fold=R(51*f);
  if(f){
   g.drawImage(room.trees,347,69,56,83);
   box(g,'#91bbeb',347,142,56,23);box(g,'#d4f6ff',347,142,56,3);
   g.globalAlpha=f;
   poly(g,'#85caff6e',[347,164,347+f*55,164,299,303,86,303]);g.globalAlpha=1;
   glow(g,345,167,100,54,'115,188,255',.45*f)
   for(let i=0;i<37;i++){
    const p=((reduceMotion?0:t)*.9+i*.137)%1;
    box(g,'#fff7dfba',349+i*7%52-2*p,71+p*71)
   }
  }
  g.drawImage(room.door,347+fold,69,56-fold,95);
  if(f)glow(g,368,123,72,86,'175,230,255',.52*f)
 }

 function catY(){return catDy?137+catDy:137+46*catLeap*catLeap-10*sin(catLeap*PI)}
 function cat(g){
  const leap=catLeap,down=clamp((leap-.8)*5),snuggle=action?.id==='cat'?ramp(.48,.78):0;
  const sway=sin(t*3.8),blink=nap>.75||(t+.5)%4.1<.14||snuggle>.4;
  const bodyX=167+catDx+R(4*leap+3*sin(PI*leap)),bodyY=R(catY());
  const o=(...a)=>oval(g,...a),b=(...a)=>box(g,...a);
  o('#100e2198',167+catDx,137+catDy,16*(1-leap),2);
  if(leap>0)o('#160f2490',172+catDx,catDy?138+catDy:184,17*leap,3*leap);
  g.save();g.translate(bodyX,bodyY);
  function tail(){for(let r of [2,1])for(let i=0;i<20;i++){
   const u=i/19,v=sin(PI*u)*2-u*u*(2+sway);
   const xp=lerp(12-i,8+11*sin(u*2.5)+4*u*u*sway,leap);
   const yp=lerp(v,-3-18*u**2-3*sin(u*PI),leap);
   o(r===2?ink:i>16?'#ffe0a2':i%6<3?'#dc6736':'#ffa556',xp,yp,r,r)
  }}
  if(leap>=.5)tail();
  const lung=R(.59*sin(t*2.6)),hips=R(3*leap);
  o(ink,3,-4-hips,12,7+hips+lung);o('#bf532e',3,-4-hips,11,6+hips+lung);
  o('#f29949',3,-5-hips,10,4+hips+lung);o('#ffb968',1,-6-hips,7,2+hips+lung);
  for(let i=0;i<3;i++)b('#b8492d',1+i*4,-10-hips*2-lung+i,2,4-i);
  if(leap<.5)tail();
  const look=x>175+catDx&&!down?1:-1;
  if(leap>.2)for(let j of [-6,0,9]){
   const lift=R(sin(leap*PI)*(j===9?-4:3));
   o(ink,j,lift,3,3);o('#ffdd98',j,lift,2,2);
   b('#d28550',j,lift+1,1,2)
  }
  const tilt=snuggle*sin((age-.5)*5);
  g.save();g.translate(-5+look*2,-6-8*leap-tilt);
  for(let j of [-1,1]){
   poly(g,ink,[j*8,-9,j*8,0,j,-3]);poly(g,'#f88f42',[j*7,-7,j*7,0,j*2,-2]);
   b('#ffc387',j*6,-6,1,4)
  }
  o(ink,0,0,8,6);o('#f6994c',0,0,7,5);
  b('#bf502b',-1,-5,2,3);b('#bf502b',2,-5,1,2);b('#bf502b',-4,-4,1,2);
  g.translate(look,0);o('#ffe6b0',0,2,4,2);b('#853333',0,1,2);
  for(let side of [-1,1]){
   const ex=side*3;
   if(blink){b(ink,ex-1,0,3);b(ink,ex+side,-1)}
   else{b(ink,ex-1,-2,2,3);b('#fffbd7',ex,-2)}
   b('#ffe2a7',side===1?5:-9,1,4);b('#ffcf88',side===1?6:-8,3,2)
  }
  g.restore();g.restore();
  if(snuggle&&!reduceMotion){
   const p=((age-.55)/2.25)%1;
   if(p>0&&p<.78){
    g.save();g.globalAlpha=clamp(sin(p/.78*PI)*2);
    const px=179+catDx+sin(7*p)*2,py=(catDy?117+catDy:163)-p*27;
    glow(g,px,py,10,10,'255,120,80',.51);
    poly(g,'#ff7863',[px-3,py-2,px,py-1,px+3,py-2,px+3,py,px,py+3,px-3,py]);
    b('#fff1b0',px-2,py-2,2);g.restore()
   }
  }
 }
 function tea(g){
  const drink=action?.id==='tea',up=drink?ramp(.43,1.14)*(1-ramp(2.8,3.7)):0;
  const u=R(lerp(dish>=0?16:27,42,up)),v=R(156-9*up-11*sin(PI*up));
  if(dish>=0){
   const lift=drink?ramp(4.08,4.8)*(1-ramp(5.56,6.1)):0;
   const bite=lift*sin(6*age);
   const a=R(35+4*lift),b=R(154-6*lift+bite-2*sin(PI*lift));
   oval(g,ink,35,160,11,2);oval(g,'#fcd084',35,160,10,1);
   const portion=eaten?1-.45*ramp(4.82,5.02)-.55*ramp(5.3,5.57):1;
   if(portion>0){
    glow(g,a,b,17,14,'255,164,54',.32*portion);
    g.drawImage(supper.sprite(dish),a-R(12*portion),b-R(9*portion),R(24*portion),R(18*portion))
   }
   if(lift>.93&&!reduceMotion){
    for(let j=0;j<3;j++){
     const p=(age*2.2+.27*j)%1;
     box(g,'#ffda7c',a+5-p*4+j,b+4+p*9,1,1)
    }
   }
  }
  g.save();g.translate(u,v);g.rotate(up*.37);
  oval(g,ink,-5,0,4,4);oval(g,'#de904c',-5,0,3,3);oval(g,ink,-5,0,2,2);
  box(g,ink,-5,-5,11,10);box(g,'#b94b34',-4,-4,9,8);box(g,'#e8703a',-3,-3,6,6);
  box(g,'#fff3bf',-4,-4,9);box(g,'#ffe9ad',-1,-2,2,5);box(g,'#ffe9ad',-2,-1,4,2);
  oval(g,'#ffde91',0,-5,5,1);box(g,'#803534',-3,-5,7);
  g.restore();smoke(g,u,v-7,15,.23)
 }
 function atlas(g){
  const held=action?.id==='book',up=held?ramp(.31,.94)*(1-ramp(6.43,7.1)):0;
  const u=R(106-10*up),v=R(138+25*up);
  g.save();g.translate(u,v);
  for(let j of [-1,1]){
   g.save();g.scale(j,1);
   const span=R(7+up*3);
   poly(g,ink,[-1,-4,span,-7,span,5,-1,7]);
   poly(g,'#425788',[0,-3,span-1,-6,span-1,4,0,6]);
   line(g,'#edb36c',0,-3,span-1,-6);
   line(g,'#ffc673',1,5,span-2,3);
   sparkle(g,5,-1,'#ffe499',2);box(g,pale,2,2);box(g,pale,7,-3);
   g.restore()
  }
  if(held&&age>3.16&&age<3.62){
   const f=ramp(3.16,3.62);
   poly(g,'#ffdfa4',[0,-4,9*cos(PI*f),-6-4*sin(PI*f),9*cos(PI*f),4-3*sin(PI*f),0,5])
  }
  g.restore();
  if(up)glow(g,u,v,28,25,'255,186,65',.23*up)
 }
 function napPose(g){
  const sit=ramp(.04,.34,nap),cover=ramp(.25,.56,nap),lay=ramp(.42,1,nap);
  const px=R(115-3*lay),py=R(168-26*sit+lay*.7*sin(t*2.1)+4*sin(sit*PI*2));
  const feet=[[3+7*cover,11-10*cover],[-3+11*cover,12-11*cover]];
  oval(g,'#100d2666',115,181,16*(1-sit),4);
  drawWoodsman(g,px,py,'rise',t,1-lay,{eyes:lay>.57?0:2,feet:cover<.97?feet:null,bare:true});
  drawQuilt(g,t,1-lay,1-cover);
  if(lay){
   box(g,'rgba(15,20,58,'+(.2*lay)+')',-100,-90,660,400);
   glow(g,106,128,66,43,'255,147,71',.17*lay)
  }
 }
 function player(g){
  const id=action?.id,opts={stride:pace,bend:pace>.1?0:.57*sin(t*2.4)};
  let dir=face,carried=false;
  if(action?.p&&id!=='sit')life.pose(action,age,opts);
  else if(id==='sit'){
   const q=ramp(0,.46);
   opts.bend=q*3;opts.lean=.08*q;opts.feet=[[3+9*q,-1],[-3+7*q,-1]];
   if(sin(age*1.1)>.4)opts.eyes=0
  }else if(id==='warm'){
   const q=ramp(0,.61),u=.5+.5*sin(age*2.7);
   opts.bend=q*(3+u);
   if(workshop.has('chair')){
    opts.bend=q*2;opts.lean=.12*q;
    opts.feet=[[3+9*q,-1],[-3+7*q,-1]]
   }opts.lean=.09*q;
   opts.near=[lerp(-9,11+u*3,q),-16-q*(6+u)];opts.hand=[10+11*q,-16-q*(10-2*u)];
   opts.nod=.13*q*(1-u);
   if(q===1&&u<.58)opts.eyes=0
  }else if(id==='cat'){
   const q=ramp(.28,.68)*(1-ramp(4.64,5.1)),u=sin((age-.5)*5);
   opts.lean=.11*q;opts.nod=.17*q;opts.bend=5*q;
   opts.hand=[10+(13+u*5)*q,-16-q*(6+1.6*u)];
   opts.near=[-9+12*q,-16+6*q];if(u>.62&&q>.7)opts.eyes=0
  }else if(id==='tea'){
   const q=ramp(0,.43)*(1-ramp(3.7,4.2)),p=ramp(.43,1.14)*(1-ramp(2.8,3.7));
   const bite=dish<0?0:ramp(4.08,4.8)*(1-ramp(5.56,6.1));
   const snack=dish<0?0:ramp(3.71,4.08)*(1-ramp(6.1,6.5));
   opts.hand=[10+(lerp(dish>=0?33:25,12,p)-10)*q+snack*(9-2*bite),-16-(7+7*p+11*sin(PI*p))*q-snack*(7+6*bite)];
   opts.near=[-9+14*p+13*bite,-16-9*p-9*bite];opts.nod=-.17*p+.12*bite;
   opts.lean=.09*(q-p);if(p>.84||bite>.93)opts.eyes=0
  }else if(id==='book'){
   const q=ramp(0,.31)*(1-ramp(7.1,7.2)),p=ramp(.31,.94)*(1-ramp(6.43,7.1));
   opts.hand=[10+(10-3*p)*q,-16-24*(1-p)*q];
   opts.near=[-9+9*p,-16-1*p];opts.nod=.17*p;opts.bend=2*p
  }else if(id==='wood'){
   const q=ramp(0,.43)*(1-ramp(1.3,1.78)),p=ramp(.43,1.32);
   dir=p<.5?1:-1;
   // Pull the log in, turn at the hips, then reach toward the open grate.
   const d=lerp(19,-21,p);
   opts.hand=[10+q*(dir*d-10),-16-q*(15+6*p-7*sin(PI*p))];opts.nod=.12*q;
   opts.lean=.08*q;opts.near=[-9+15*q,-16-5*q];
   carried=age>.42&&age<1.33
  }else if(id==='door'){
   const q=ramp(0,.26)*(1-ramp(.3,.67));
   opts.hand=[10+12*q,-16-17*q];opts.lean=.1*q
  }
  const px=R(x),py=R(y);
  oval(g,'#0f0b1f61',px+3,py+1,21,5);oval(g,'#0e0b209f',px,py,14,3);
  g.save();g.translate(px,py);g.scale(dir,1);
  drawWoodsman(g,0,0,pace>.01?'walk':'stand',pace>.01?gait/50:t,0,opts);
  if(action?.p)life.effects(g,action,age,opts);
  if(carried){
   const [u,v]=opts.hand;
   g.save();g.translate(u,v);g.scale(dir,1);
   line(g,ink,-8,-5,2,-3,7);line(g,'#863726',-7,-4,2,-2,5);
   line(g,'#df823b',-7,-4,2,-2);
   oval(g,ink,5,1,4,4);oval(g,'#ffc072',5,1,3,3);oval(g,'#c16c3a',5,1,1,1);
   g.restore()
  }
  g.restore();
  if(x>140&&x<390)glow(g,252,152,78,65,'255,146,40',light*(id==='warm'?.46:.26))
 }

 function mainRoom(out){
  const {stage:c,ox,oy}=room,tt=reduceMotion?0:t;
  c.drawImage(room.wall,-ox,-oy);sky(c);c.drawImage(room.trim,64,30);
  glow(c,127,91,97,106,'92,170,250',.22);
  glow(c,21,119,47,49,'255,144,28',.32+.045*sin(tt*8));
  for(let i=0;i<47;i++){
   c.globalAlpha=.19+.18*sin(tt*1.35+i*8);
   box(c,i%2?'#ffda88':'#e6f4ff',7+i*53%386+4*sin(tt+i*3),161-(i*33+tt*2)%122)
  }
  c.globalAlpha=1;
  stove(c);latch(c);woodcraft.room(c,tt,light);if(nap)napPose(c);cat(c);
  if(action?.id!=='book'&&nap<.24)atlas(c);
  if(action?.id!=='tea')tea(c);
  if(viewing&&!reduceMotion)woodcraft.reveal(c,viewing.item,t-viewing.start);
  out.drawImage(c.canvas,ox,0,424,400,0,-oy,424,400)
 }
 function actor(c){
  if(!nap)player(c);
  if(action?.id==='book')atlas(c);
  if(action?.id==='tea')tea(c);
  if(!action&&!arriving&&!nap&&!viewing){
   const a=target||nearest(),u=a.u??a.x;
   if(a.id==='return')return;
   const v=a.id==='cat'?catY()-32:a.id?a.v-19:a.y;
   const sy=R(v+(reduceMotion?0:1.5*sin(t*2)));
   glow(c,u,sy,11,11,'255,179,71',.53);sparkle(c,u,sy,amber,3)
  }
 }
 function paint(g,s){
  if(!room)return;
  const {W,H}=s,ratio=W/H,compact=clamp((1.5-ratio)/.99);
  const threshold=arriving?1-ramp(.22,1.64,t):0;
  const height=lerp(262,322,compact)/(1+focus*lerp(.23,.12,compact)+threshold*lerp(.71,.43,compact));
  const k=max(W/627,H/height),w=W/k,h=H/k;
  const a=clamp(cam-w*.5,footpath.left-min(27,max(12,(w-424)/2)),footpath.right+16-w);
  const b=122+(y-181)*.47+focus*3+threshold*9-h*.5;
  view={x:R(a),y:R(clamp(b,-72,304-h)),k,W,H,w,h};
  footpath.render(g,view,mainRoom,actor,x,y,t,action?.id==='low'&&age>.2&&age<4.95?action:null)
 }
 return {stride,visit,sync,preview,reveal,enter,leave,step,paint,tap,act,prompt,inspect,go,halt,retain}
})();

;
// The clearing by the rack is a safe pocket, separate from the cut line.
// A visitor uses the yard clock; nothing runs in a timer while inside or paused.
const visitors=(()=>{
 const types=['rabbit','fox','bird'],random=rng(27019);
 const ink='#17203b',ice='#a1b7d7',snow='#e5f4ff',ivory='#fff5d6';
 const palette={
  X:ink,d:'#354363',a:'#647ca7',s:ice,l:'#caddf2',w:snow,i:ivory,
  j:'#ffd89b',p:'#d88283',q:'#ffb3a1',e:'#613142',
  r:'#863735',t:'#b2472a',o:'#e36932',n:'#ff963f',y:'#ffc164',
  b:'#21192a',f:'#472338',v:'#305079',k:'#36768e',m:'#58a1b0'
 };
 // A one-pixel ink line, cool moonlight to the right and amber on the fire side.
 // Rasterise the hand-drawn layers only when the species first arrives.
 function sprite(rows){
  let image;
  return (g,x,y)=>{
   if(!image){
    const tile=buffer(max(...rows.map(row=>row.length)),rows.length);
    rows.forEach((row,j)=>{
     for(let i=0;i<row.length;i++){
      const c=palette[row[i]];if(c)box(tile,c,i,j)
     }
    });
    image=tile.canvas
   }
   g.drawImage(image,R(x),R(y))
  }
 }
 const rabbitCoat=sprite([
  '.........XXXXXXX',
  '.......XXllwwwwwXX',
  '......XwiwwwwwwllwXX',
  '.....XwwiiwwllllllwwX',
  '....XiwwwwlllllllsllwX',
  '...XiwwwlwlllllsssllwwX',
  '..XjwiwlllllllsssslsslwX',
  '..XiwwwlllwwllllsssssslX',
  '.XiwwwwlllwwwwllssassslwX',
  '.XiwwwllllllllllssaassllX',
  '.XjwwwllsllslllssaaassllX',
  '.XiwlwllssllssssaaaasslsX',
  '.XjwllllsssssaaaadaasslsX',
  '.XjllllssssaaadddaasslsX',
  '..XjllssaaaadddddaaassX',
  '...XaaaadddddddadaaaXX',
  '....XXXXXXXXXXXXXXXX'
 ]);
 const rabbitFace=sprite([
  '.....XXXXXXX',
  '...XXiwwwwwlXX',
  '..XiwwwwwlllwX',
  '..XiwwwwwwlllwX',
  '.XiwiwwwwwwllwX',
  '.XiwwwwwwlwwllX',
  'XiwwwwwwwwwlllX',
  'XiiwwwwwwwwllslX',
  'XqiwiwwilqqlsswX',
  '.XiiiwiiwwlllssX',
  '..XjjiiwwwllssX',
  '...XjjwwllllasX',
  '....XllsllssaX',
  '.....XXXssaaX',
  '........XXXX'
 ]);
 function ear(g,x,y,dx,dy,near){
  for(let j=0;j<dy;j++){
   const u=j/dy,mid=R(x+dx*u),w=j===dy-1?1:u<.32||u>.75?2:3;
   box(g,ink,mid-w,y+j,2*w+1);
   if(j===0)continue;
   box(g,near?snow:ice,mid-w+1,y+j,2*w-1);
   if(j>2&&u<.8)box(g,near?j<6?'#e38f97':'#ffb99e':'#927798',mid-1,y+j,w-1);
   if(near)box(g,ivory,mid-w+1,y+j)
  }
 }
 function drawRabbit(g,a){
  const {t,jump,ears,pet,blink,breath,sniff}=a;
  const wash=pet*sin(12*t),crouch=R(sniff*4+wash);
  const neck=R(-23+breath+crouch-2*ears-2*pet),face=-15-R(jump*3+sniff);
  const bodyY=R(-18+breath*.7-2*jump);
  // Extended hind feet at takeoff and paired paws on landing.
  oval(g,ink,14+2*jump,bodyY+9,4,4);
  oval(g,snow,14+2*jump,bodyY+8,3,3);
  oval(g,ice,14+2*jump,bodyY+10,3,2);
  oval(g,'#caddf2',13+2*jump,bodyY+9,3,2);
  rabbitCoat(g,-10,bodyY);
  oval(g,ink,4,bodyY+10,7,6);oval(g,ice,4,bodyY+10,6,5);
  oval(g,'#caddf2',3,bodyY+9,6,4);oval(g,snow,3,bodyY+8,5,3);
  box(g,ivory,0,bodyY+6,5);
  const hind=R(3+jump*9),fore=-8-R(jump*6);
  oval(g,ink,hind,-2,6,2);oval(g,ice,hind,-2,5,1);
  box(g,snow,hind-4,-3,6,2);box(g,ivory,hind-4,-3,4);
  oval(g,ink,fore,-2,3,2);oval(g,snow,fore,-2,2,1);
  const tilt=R(3+1.1*sin(t*2)+jump*6+sniff*4+pet*6-ears*3);
  const len=R(14-tilt*.42);
  ear(g,face+5-tilt*.3,neck-len+1,tilt*.3,len+1,false);
  ear(g,face+10+tilt,neck-len,-tilt,len+3,true);
  rabbitFace(g,face,neck);
  if(blink||pet>.24){
   line(g,ink,face+4,neck+6,face+5,neck+7);
   line(g,ink,face+6,neck+7,face+8,neck+6)
  }else{
   oval(g,ink,face+6,neck+6,2,2);
   box(g,ivory,face+5,neck+5,2,1);box(g,'#b57964',face+7,neck+7)
  }
  box(g,'#b3586b',face+(sin(18*t)>0?0:1),neck+8,2);
  box(g,'#e89488',face+8,neck+9,3);
  if(pet>.025){
   const x=R(-6-6*pet),y=R(-4-9*pet+wash*1.5);
   line(g,ice,-6,-7,x,y,4);
   oval(g,ink,x,y,2,3);oval(g,snow,x,y,1,2);box(g,ivory,x-1,y-2,2)
  }
  return [face,neck+8]
 }
 const foxCoat=sprite([
  '....XXXX.............XXXXXX',
  '..XXnnnnXXXXXXX...XXXnnnnonXX',
  '.XynnnnnononnnnXXXnnnnooooonnX',
  'XynnnnnooooonnnnnnnnooottooornX',
  'XjynonooooooonnonoooooottoottonX',
  'XijynnoooonoooooooooooottootttotX',
  'XiijyooooooooooooooooooooootttorX',
  'XiwijnoootoooooootttooootottttttX',
  'XliwwyoootttototttttttootttttttrX',
  'XslwijyotttttrrttttrttttttttttrrX',
  '.XsiwlyotttrrrrrrrrtrrtttttttrreX',
  '..XlsjnotrrrereerrererttttttrreX',
  '...XawstreerfeeeeeefertrtttrreX',
  '....XXXeeefXXXXXXXXXXertrrrreX',
  '......XXXX...........XeerreXX',
  '......................XXXXX'
 ]);
 const foxFace=sprite([
  '......XXXXXXXXX',
  '....XXynnnnnnonyXX',
  '...XynnnnyonnnnnooX',
  '...XyynnnnnoooooonoX',
  '..XyynnyynnnnotooonX',
  '..XyyionnnoooootoootX',
  '.XjynnonnnnooottttonXX',
  'XbjyyonnnnnoyjwiwwsssX',
  'bbjijyyoooyjiiwwlllX',
  '.XijiiijjjiiwwllllssX',
  '..XjjijjiiwwwllsslX',
  '....XXXjjiiwllssX',
  '.......XjjwwlaaX',
  '........XlllsaX',
  '.........XsaX',
  '..........XX'
 ]);
 function foxEar(g,x,y,d,tilt){
  const dx=d*R(3+tilt*3);
  poly(g,ink,[x-4,y+2,x+dx-1,y-9,x+dx+2,y-8,x+4,y+2]);
  poly(g,'#d6582e',[x-3,y+2,x+dx,y-6,x+3,y+2]);
  if(d>0)poly(g,'#6a2932',[x-3,y+1,x+dx,y-5,x+1,y+1])
 }
 function brush(g,t,curl,base){
  // The plume makes a continuous arc from behind the hind leg, then
  // sweeps across the snow to cover the paws while the fox nods off.
  const tip=32-51*curl,dir=tip<11?-1:1;
  const length=R(abs(tip-11)),end=-5+(1-curl)*(3*sin(t*2.45)-6);
  if(length<5){
   oval(g,ink,14,base+9,5,6);oval(g,'#dd622f',14,base+9,4,5);return
  }
  for(let j=0;j<=length;j++){
   const p=j/length,q=sin(PI*p),x=11+dir*j;
   const y=R(lerp(base+7,end,p)+q*(4-2*curl));
   const w=R((2+2.6*q+2*p-3*p**7)*min(1,length/9));
   const light=p>.68,top=y-w,h=w*2;
   box(g,ink,x,top,1,h+1);
   if(j===length||w<2)continue;
   box(g,light?ice:'#973328',x,top+1,1,h-1);
   box(g,light||p>.57&&j%4===1?'#d8ecff':'#d85d2a',x,top+1,1,w+1);
   box(g,light?snow:'#ffab4c',x,top+1,1,j%3?1:2)
  }
 }
 function drawFox(g,a){
  const {t,pet,ears,cycle,moving,blink,sniff,breath}=a;
  const crouch=R(6*pet);
  const gait=R(moving*abs(sin(TAU*cycle))*1.5);
  const base=R(-22-gait+crouch+breath*.65);
  if(pet<.44)brush(g,t,pet,base);
  for(const side of [1,-1])for(const leg of [1,-1]){
   // Two diagonal pairs. Only the returning foot rises.
   const u=(cycle+(leg===side?.5:0))%1;
   const foot=R(leg*10+side*2+moving*(u<.5?-6+24*u:6-12*ease(2*u-1)));
   const lift=R(4*moving*max(0,-sin(u*TAU)));
   line(g,ink,leg*11-2,base+9,foot-2,-5-lift,5);
   line(g,side>0?'#532336':'#753435',leg*11-1,base+9,foot-1,-6-lift,3);
   oval(g,ink,foot-1,-2-lift,3,1);
   box(g,'#552332',foot-3,-3-lift,4)
  }
  foxCoat(g,-15,base);
  const neck=R(base-6+10*sniff+2*pet-ears*2);
  const face=-23+R(4*pet);
  const twitch=sin(3.1*t)**12;
  foxEar(g,face+6,neck+1,-1,pet+.46*twitch);
  foxEar(g,face+15,neck+2,1,pet+.6*twitch);
  foxFace(g,face,neck);
  if(blink||pet>.4){
   line(g,ink,face+6,neck+5,face+7,neck+6);
   line(g,ink,face+8,neck+6,face+10,neck+5)
  }else{
   oval(g,ink,face+8,neck+5,2,2);
   box(g,ivory,face+7,neck+4,2);box(g,'#dd8651',face+8,neck+6,2)
  }
  box(g,ivory,face+7,neck+2,3);
  box(g,'#6d5665',face,neck+7);
  if(pet>=.44)brush(g,t,pet,base);
  return [face,neck+8]
 }
 const birdHead=sprite([
  '.....XXXXXXX',
  '...XXmmkkvsdX',
  '..XkmkvvvvvdXX',
  '.XmvvdddddvvvX',
  '.XvddXXXXXXdvvX',
  'XXddXXXwwwllwvX',
  'XXXXXiiwwllllX',
  '.XXXjjiiiwlllX',
  '..XrrXjjiilXX',
  '...XtorXrrX',
  '....XnnortX'
 ]);
 const birdBody=sprite([
  '......XXXXXXXX',
  '....XXkvkmmkkkXX',
  '..XXtovkkkmmmkkkX',
  '.XoonnokvvkmmmkkkX',
  'XnnyyynokvvkkkmmkvX',
  'XynnyyynovvvkmmkkvX',
  'XynnynnnoovvkkvvvdX',
  'XynnnnnoootddvvvdX',
  '.XnoonoootttrrddX',
  '..XooooootrrrsaX',
  '...XtttjiiwssaX',
  '.....XXllssaXX',
  '.......XXXXX'
 ]);
 function drawBird(g,a){
  const {t,blink,breath,sniff,pet,moving,ears}=a;
  const base=R(-16+breath-.5*pet),song=pet*max(0,sin(18*t));
  for(const x of [-4,1]){
   line(g,ink,x-1,-6,x+1,-1);box(g,ink,x-1,-1,4)
  }
  const tail=base+5+R(2*sin(5*t)-7*pet);
  line(g,ink,3,base+6,15,tail,4);line(g,'#5ba1b8',3,base+6,16,tail+1,2);
  birdBody(g,-10,base);
  const wing=R(-14*moving*sin(t*32)-pet*(5+4*sin(t*17)));
  for(let j=0;j<3;j++){
   const x=12-j,y=base+6+wing-j*2;
   line(g,ink,0,base+3,x,y,3);
   line(g,['#7da5c0',ivory,'#32637c'][j],0,base+4,x,y+1,1)
  }
  const neck=base-5+R(8*sniff-3*song-2*ears);
  birdHead(g,-13,neck);
  line(g,ink,-15,neck+6,-12,neck+6,2);box(g,'#ffcc73',-15,neck+6,3);
  if(song>.4)box(g,ink,-15,neck+9,3);
  if(!blink){
   oval(g,ink,-7,neck+4,2,2);box(g,ivory,-8,neck+3,2)
  }else box(g,'#5b6986',-8,neck+4,3);
  if(pet>.15){
   for(let i=0;i<2;i++){
    const p=(t*1.45+i*.5)%1;
    const x=R(-16-7*p),y=R(neck+3-p*12);
    box(g,'#ffe092',x-1,y,3);box(g,ivory,x,y-1,1,3)
   }
  }
  return [-15,neck+6]
 }
 const prints=[];
 let layer,drawAt=-1,drawHit=-1,drawPet=-1,muzzle;
 let clock=0,due=4,next=0,guest=null,heard=-1;
 function begin(){
  const name=types[next++%3];
  const trip=reduceMotion?.8:name==='bird'?1.45:2.56;
  const stay=12+5*random()+min(3,heat*4);
  guest={name,trip,at:clock,until:clock+trip+stay,pet:-9,duration:name==='fox'?3.65:2.3,print:0};
 }
 function ground(p,out){
  const {W,cx,cy,compact,rackX,rackY}=s;
  const endX=clamp(rackX-lerp(66,4,compact),cx+81,W-36);
  const endY=R(lerp(rackY+38,rackY+(cy-rackY)*.46,compact));
  const x=lerp(endX,min(W+40,endX+224),p),y=endY-p*(out?6:16+18*compact);
  return {x:R(x),y:R(y+2*sin(p*PI))};
 }
 function pose(){
  const {name,trip,at,until,pet,duration}=guest;
  const t=clock-at,out=clock>=until;
  const u=clamp((out?clock-until:t)/trip);
  const moving=out||t<trip?1:0,span=ground(1,false).x-ground(0,false).x;
  const hops=max(2,R(span/38)),hop=hops*u,cycle=hop%1;
  const fly=clamp(cycle/.72);
  const jump=!reduceMotion&&name==='rabbit'?4*fly*(1-fly):0;
  const travel=name==='rabbit'?(I(hop)+fly)/hops:u;
  const p=reduceMotion?0:out?travel:1-travel;
  const {x,y}=ground(p,out);
  const height=R(jump*11+(name==='bird'?p*(78+sin(t*8)*5):0));
  const elapsed=clock-pet;
  const react=elapsed<duration?ease(clamp(min(elapsed,duration-elapsed)/.42)):0;
  const opacity=reduceMotion?(out?1-u:u):clamp((1-p)*5);
  return {name,x,y:y-height,foot:y,opacity,out,t,p,jump,react,cycle:u*span/24%1,
    moving:reduceMotion?0:moving,progress:u,state:out?'leaving':t<trip?'arriving':'resting'};
 }
 function step(dt){
  clock+=dt;
  if(prints.length&&clock-prints[0].at>10)prints.shift();
  if(!guest&&clock>=due)begin();
  if(!guest)return;
  if(clock>=guest.until+guest.trip){
   guest=null;due=clock+6+random()*4;return
  }
  if(reduceMotion||guest.name==='bird')return;
  const a=pose(),span=ground(1,false).x-ground(0,false).x;
  const count=a.name==='rabbit'?max(2,R(span/38)):R(span/12);
  const k=I(a.progress*count)+(a.out?count:0);
  if(k>guest.print){
   guest.print=k;
   prints.push({at:clock,p:a.p,out:a.out,side:k%2?1:-1,rabbit:a.name==='rabbit'});
   if(prints.length>24)prints.shift()
  }
 }
 function paint(g){
  if(!guest&&!prints.length)return;
  g.save();
  for(const mark of prints){
   const {x,y}=ground(mark.p,mark.out);
   g.globalAlpha=.69*clamp((10-clock+mark.at)*.27);
   for(let j=0;j<(mark.rabbit?3:1);j++){
    const X=x+(j===2?-5:0),Y=y+(mark.rabbit?(j-1)*3:mark.side*2);
    box(g,'#b6cfef',X-2,Y+1,4);box(g,'#243758',X-2,Y-1,4,2);
    box(g,'#476597',X-1,Y,2)
   }
  }
  if(!guest){g.restore();return}
  const a=pose(),{x,y,t,p,name,foot,opacity,out,moving,react}=a;
  const bird=name==='bird',fox=name==='fox';
  g.globalAlpha=opacity*(1-.72*p);
  oval(g,'#16244564',x+4,foot+1,fox?27:bird?14:20,4);
  oval(g,'#1519369e',x,foot+1,fox?17:bird?8:13,2);
  g.globalAlpha=opacity;
  g.translate(x,y);
  if(out)g.scale(-1,1);
  // Only the body needs a new pixel pose. Position and breath move on every
  // rendered frame. Keep a single bounded layer across all three species.
  if(clock-drawAt>=(moving?1/30:react?1/20:1/12)-.0001||drawHit!==hitTime||drawPet!==guest.pet){
   if(!layer){layer=buffer(84,60);layer.translate(42,48)}
   layer.clearRect(-42,-48,84,60);
   const v=reduceMotion?0:t;
   const ears=reduceMotion?0:clamp((.68-(time-hitTime))/.42)*(1-react);
   const sniff=sin(max(0,sin(v*1.1))**9*PI*.5)*(1-moving)*(1-react)*(1-ears);
   const state={...a,t:v,pet:react,ears,sniff,blink:t%3.87<.12,breath:sin(v*2.95)*.83};
   muzzle=bird?drawBird(layer,state):fox?drawFox(layer,state):drawRabbit(layer,state);
   drawAt=clock;drawHit=hitTime;drawPet=guest.pet
  }
  g.drawImage(layer.canvas,-42,-48);
  const [nose,chin]=muzzle;
  if(!reduceMotion&&!bird&&!moving){
   for(let j=0;j<3;j++){
    const u=(t*.42+j*.055)%1;
    if(u>.48)continue;
    g.globalAlpha=sin(u*6.5)*.19;
    oval(g,snow,nose-1-u*22,chin-u*16,1+u*5,1+u*4)
   }
  }
  g.restore()
 }
 function inspect(){
  if(!guest)return {name:null,state:'waiting',prints:prints.length};
  const a=pose();
  return {name:a.name,x:a.x,y:a.y-(a.name==='bird'?10:14),state:a.state,
   reacting:clock-guest.pet<guest.duration,prints:prints.length}
 }
 function tap(x,y){
  if(!guest||x<s.cx+52*s.heroScale||pose().opacity<.18)return false;
  const a=inspect();
  if(abs(x-a.x)>(a.name==='fox'?32:22)||y<a.y-26||y>a.y+19)return false;
  // Never send a tap aimed at a departing animal into the axe queue.
  if(a.state!=='leaving'&&!a.reacting){
   const bit=1<<types.indexOf(a.name);
   if(!(friendMask&bit)){friendMask|=bit;queueSave();album.friend(a.name)}
   guest.pet=clock;guest.until=max(guest.until,clock+guest.duration+4);
   if(clock-heard>1.8){sound.foley(a.name,clamp(a.x/s.W*2-1,0,.72));heard=clock}
  }
  return true
 }
 function portrait(canvas,i){
  const g=canvas.getContext('2d');g.translate(42,44);
  [drawRabbit,drawFox,drawBird][i](g,{t:1,jump:0,ears:0,pet:0,blink:false,breath:0,sniff:0,cycle:0,moving:0})
 }
 return {step,paint,tap,inspect,portrait}
})();

;
// A small drawing surface independent of the score and timber. Lower strokes
// displace snow. Above the ridge a finger leaves a short-lived line of light.
const stillness=(()=>{
 let sky,ink,mask,veil,stamp,elapsed=0,old=null,at=-9,last=-1,puffs=[],salt=rng(379);
 function setup(){
  sky=buffer(s.W,s.base);night(sky,s,true);
  // Keep only sky pixels that survived mountain, tree and mist compositing.
  const a=sky.getImageData(0,0,s.W,s.base);
  const b=back.getContext('2d').getImageData(0,0,s.W,s.base).data;
  for(let j=0;j<b.length;j+=4){
   const d=abs(a.data[j]-b[j])+abs(a.data[j+1]-b[j+1])+abs(a.data[j+2]-b[j+2]);
   a.data[j+3]=R(255*clamp(1-d/26))
  }
  sky.putImageData(a,0,0);mask=sky.canvas;
  ink=buffer(s.W,s.H);veil=buffer(s.W,s.base);last=-1;
  stamp=buffer(4,96);
  const grad=stamp.createLinearGradient(0,0,0,96);
  for(const [u,c] of [[0,'#8268ff00'],[.29,'#8963ed45'],[.68,'#4bc4fa79'],[.87,'#5ceabede'],[.90,'#9cffe2f5'],[.94,'#3cdcc182'],[1,'#289ebb00']])grad.addColorStop(u,c);
  box(stamp,grad,0,0,4,96);old=null;puffs=[]
 }
 function start(){
  if(!ink||ink.canvas.width!==s.W||ink.canvas.height!==s.H)setup()
 }
 function step(dt){
  elapsed+=dt;
  if(ink&&time-at>1.2&&time-at<18){
   ink.save();ink.globalCompositeOperation='destination-out';
   ink.globalAlpha=1-Math.exp(-dt*.32);box(ink,'black',0,0,s.W,s.H);ink.restore()
  }else if(ink&&time-at>=18&&at>-8){ink.clearRect(0,0,s.W,s.H);at=-9}
  while(puffs.length&&elapsed-puffs[0].at>.69)puffs.shift()
 }
 function mark(x,y){
  start();const ground=y>s.base+3;
  if(!old||old.ground!==ground)old={x,y,ground};
  const len=Math.hypot(x-old.x,y-old.y),n=max(1,R(len/1.2));
  for(let j=1;j<=n;j++){
   const u=lerp(old.x,x,j/n),v=lerp(old.y,y,j/n);
   if(ground){
    const r=1.5+2*clamp((v-s.base)/(s.H-s.base));
    oval(ink,'#badcf7b8',u,v+1,r+1,r*.87);
    oval(ink,'#132c54',u,v-1,r,r*.82);
    oval(ink,'#274b7a',u,v,r-1,r*.68)
   }else{
    oval(ink,'#6ac8fb23',u,v,4,4);box(ink,'#ffe9a9',u,v,2,1)
   }
   if(!reduceMotion&&(j===1||salt()<.11)){
    puffs.push({x:u,y:v,at:elapsed,vx:24*salt()-12,vy:8+salt()*16,ground});
    if(puffs.length>92)puffs.shift()
   }
  }
  if(time-at>.24)sound.foley('powder',x/s.W-.5);
  at=time;old={x,y,ground}
 }
 function light(t){
  const k=veil,W=s.W,H=s.base;
  k.clearRect(0,0,W,H);
  for(let j=0;j<2;j++){
   for(let x=0;x<W;x+=2){
    const q=x/W,fold=sin(9*q+t*.18+1.2*j),a=q+.033*fold;
    const y=H*(.35-.12*j+.105*fold+.07*sin(16*a-t*.31+4*j)+.028*sin(40*a+t*.2));
    const len=H*(.45+.07*cos(x*.047+t*.21)+.1*sin(9*q+t*.2)+.02*sin(x));
    k.globalAlpha=(j?.25:.59)*(.7+.2*sin(x*.041+t*.29)+.1*cos(3.77*x))*(.6+.4*sin(PI*q));
    k.drawImage(stamp.canvas,x,R(y-len*.89),2,R(len))
   }
  }
  k.globalAlpha=1;k.globalCompositeOperation='destination-in';k.drawImage(mask,0,0);k.globalCompositeOperation='source-over'
 }
 function paint(g){
  start();const t=reduceMotion?0:elapsed;
  if(I(t*12)!==last){last=I(t*12);light(t)}
  g.save();g.globalCompositeOperation='lighter';g.drawImage(veil.canvas,0,0);
  glow(g,s.cx,s.H*.78,s.W*.41,s.H*.21,'90,187,214',.15);
  g.restore();g.drawImage(ink.canvas,0,0);
  g.save();
  for(const p of puffs){
   const u=(elapsed-p.at)/.7;
   const x=p.x+p.vx*u,y=p.y-p.vy*u+(p.ground?24*u*u:0);
   g.globalAlpha=clamp(1-u);
   if(!p.ground){box(g,'#ffd789',x-1,y,3);box(g,'#fff5ae',x,y-1,1,3)}
   else box(g,'#dbeeff',x,y,2,1)
  }
  g.restore()
 }
 return {start,step,paint,mark,end(){old=null}}
})();

;
// Six original star maps, sketched on a 100 × 50 grid. Only draw cached
// layers on the axe path. Window, yard and notebook use the same palette.
const aurora=(()=>{
 const maps=[
  ['青岚 · 雪兔','83,245,198','82,134,255',[[14,28],[23,20],[19,4],[32,18],[36,3],[40,23],[60,18],[74,27],[81,23],[76,39],[53,40],[29,40],[26,33],[14,28]]],
  ['暮霞 · 赤狐','255,157,120','222,108,222',[[8,22],[17,18],[18,5],[30,14],[35,8],[34,23],[52,27],[67,23],[85,8],[90,22],[81,35],[61,40],[33,37],[25,28],[8,22]]],
  ['霜海 · 鲸歌','89,195,255','149,117,250',[[5,25],[17,16],[35,15],[55,25],[69,28],[75,18],[71,8],[82,13],[94,9],[86,21],[82,31],[65,37],[43,38],[36,44],[31,38],[15,36],[5,25]]],
  ['春芽 · 松林','184,244,130','38,202,191',[[10,40],[23,24],[18,24],[32,6],[45,24],[40,24],[52,40],[10,40],null,[53,34],[65,21],[60,21],[71,8],[82,21],[77,21],[90,34],[53,34]]],
  ['绛雪 · 飞羽','255,136,178','133,97,223',[[7,11],[26,15],[44,25],[51,15],[73,4],[60,24],[74,21],[83,24],[70,29],[54,38],[27,43],[36,34],[19,28],[7,11]]],
  ['金夜 · 木屋','255,217,116','234,109,139',[[13,25],[47,3],[65,15],[65,6],[74,6],[74,21],[82,25],[75,25],[75,41],[56,41],[56,28],[41,28],[41,41],[21,41],[21,25],[13,25]]]
 ];
 const layers=[],charts=[];
 function prepare(id){
  if(id<0||layers[id])return;
  const [,lo,hi,points]=maps[id],rand=rng(id+425),g=buffer(320,96);
  for(let x=0;x<320;x++){
   const m=x/320,phase=id*.82+m*6.4,fold=sin(phase)+.28*sin(phase*3.7+.72);
   const y=52+20*fold+1.1*rand()+4*sin(phase*5.9);
   const energy=.35+.65*(.5+.5*sin(m*39+1.2*fold+id));
   const a=(.7+rand()*.3)*energy,h=32+22*energy+rand()*13;
   const grad=g.createLinearGradient(x,y-h,x,y+12);
   grad.addColorStop(0,'rgba('+hi+',0)');
   grad.addColorStop(.38,'rgba('+hi+','+a*.43+')');
   grad.addColorStop(.8,'rgba('+lo+','+a*.63+')');
   grad.addColorStop(.85,'rgba('+lo+','+a*.76+')');
   grad.addColorStop(1,'rgba('+lo+',0)');
   g.fillStyle=grad;g.fillRect(x,R(y-h),1,R(h+12))
  }
  layers[id]=g.canvas;
  const c=buffer(100,50);
  for(let i=0;i<points.length;i++){
   const pt=points[i];
   if(!pt)continue;
   const [x,y]=pt;
   if(points[i-1])line(c,'#f6fff589',...points[i-1],x,y);
   glow(c,x,y,6,6,lo,.67);
   if(i%3===1){box(c,'#fff1aa',x-2,y,5);box(c,'#fff1aa',x,y-2,1,5)}
   box(c,'#fffbe5',x,y,i%3===2?2:1,1)
  }
  charts[id]=c.canvas
 }
 const count=()=>min(6,I(embers/6));
 const latest=()=>embers>=6?(I(embers/6)-1)%6:-1;
 const current=()=>skyChoice===-1?latest():skyChoice;
 let lit=-40,displayed=current();
 function light(){
  lit=time;displayed=current()
 }
 function prewarm(){
  prepare(current());prepare(I(embers/6)%6)
 }
 function draw(g,s,clock){
  const id=displayed;if(id<0||!layers[id])return;
  const dt=time-lit,peak=reduceMotion?0:clamp((10-dt)*.15),t=reduceMotion?0:clock;
  const alpha=ease(clamp(dt/1.16)),sway=sin(t*.29+id),m=s.compact;
  const height=R(s.base*(.61+.052*m)),width=s.W;
  g.save();g.globalCompositeOperation='lighter';
  g.globalAlpha=alpha*(.52+.37*peak+.075*sway);
  g.drawImage(layers[id],R(-width*(.06+.046*sway)),R(height*(.072+.04*cos(t*.19))),R(width*1.12),height);
  g.globalAlpha*=.48;g.drawImage(layers[id],R(-width*(.11-.071*sway)),0,R(width*1.21),R(height*.78));
  const w=R(min(s.W*(.16+.06*m),height*.95));
  g.globalAlpha=alpha*(.66+peak*.28);
  g.drawImage(charts[id],R(s.W*(.27+.065*m)-w*.5),R(height*(.56+.27*m)-w*.25),w,R(w*.5));
  g.restore();
  const h=R(height*1.13);g.drawImage(s.ridge,0,0,width,h,0,0,width,h)
 }
 function indoor(g,x,y,w,h){
  const id=current();if(!layers[id])return;
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.48;
  g.drawImage(layers[id],x,y,w,R(h*.67));
  g.globalAlpha=.82;g.drawImage(charts[id],x+6,y+4,42,21);g.restore()
 }
 function preview(canvas,id){
  const g=canvas.getContext('2d'),r=rng(472);
  g.imageSmoothingEnabled=false;
  gradient(g,0,96,['#060d26','#1c3667','#4b6494','#efb98d']);
  if(id>=0){prepare(id);g.globalCompositeOperation='lighter';g.drawImage(layers[id],0,0);g.globalCompositeOperation='source-over'}
  for(let i=0;i<110;i++)box(g,i%4?'#a4d0d9ac':'#f7ecd4',320*r(),r()*68);
  glow(g,259,26,33,33,'169,210,255',.58);oval(g,'#fdf8d8',259,26,9,9);
  for(let x=0;x<320;x++){
   const height=R(66+abs(sin(x*.047))*7+sin(x*.037+1.24)*10+sin(x*.18)*2+r()*2);
   box(g,'#88a4c3',x,height,1,32);box(g,'#324977',x,height+1+r()*4,1,29);
   box(g,'#172d54',x,77+sin(x*.06)*6+r()*2,1,28)
  }
  for(let i=0;i<65;i++){
   const x=r()*320,h=(.4+r()*.6)*(9+32*(abs(x-160)/160)**2);
   box(g,'#101d3e',x,96-h,1,h);
   for(let j=0;j<4;j++){
    const b=h*(.38+j*.168),w=b*.27;
    poly(g,'#101d3e',[x-w,96-h+b,x,94-h+b*.35,x+w,96-h+b])
   }
  }
  if(id>=0)g.drawImage(charts[id],99,14,122,61)
 }
 return {draw,indoor,preview,light,prewarm,count,latest,current,select(){displayed=current();lit=-40},names:maps.map(a=>a[0])}
})();

;
// Rewards follow material coordinates. Loose pieces never create another
// complete round. A side cut spends the glint even after saving the remnant.
const album=(()=>{
 const journal=el('journal'),pips=el('pips'),book=el('album');
 const dishNames=['烤红薯','串烤鱼','烤玉米','香菇','蜜鸡腿','饭团'],guests=['雪兔','赤狐','山雀'];
 let at=-10,before=0,gained=0,fromX,fromY,toX,toY,shown=-1,warmAt=Infinity,settled=true;
 const spot=wood=>R(wood.w*[-.43,.38,-.15,.58,-.31,.19,-.55,.35,-.18,.49,-.37,.16][wood.index%12]);
 const precise=(wood,x)=>abs(x-spot(wood))<=max(7,wood.w*.19);
 function star(g,x,y,size,lit){
  const c=lit?'#ffe074':'#708bb4';
  box(g,c,x-1,y-2,3,5);box(g,c,x-2,y-1,5,3);
  box(g,c,x,y-size,1,size*2+1);box(g,c,x-size,y,size*2+1);
  box(g,lit?'#fffde6':'#18284b',x-1,y-1,3,3)
 }
 function progress(n){
  if(n===shown)return;
  shown=n;
  const g=pips.getContext('2d');g.clearRect(0,0,59,11);
  const k=n%6;
  for(let i=0;i<6;i++)star(g,4+10*i,5,4,i<k);
  journal.setAttribute('aria-label','打开星册，星火 '+k+'/6，夜空 '+aurora.count()+'/6')
 }
 const marks=[false,true].map(focus=>{
  const g=buffer(32,32);g.translate(16,16);
  glow(g,0,0,14,12,'255,202,50',focus?.95:.61);
  const r=focus?8:6;
  poly(g,'#874221',[0,-r-2,3,-2,r+2,0,3,3,0,r+2,-3,3,-r-2,0,-3,-2]);
  poly(g,focus?'#fffde8':'#ffca3f',[0,-r,2,-2,r,0,2,2,0,r,-2,2,-r,0,-2,-2]);
  box(g,'#fffde2',-3,0,7);box(g,'#fffde2',0,-4,1,9);
  return g.canvas
 });
 function target(g,wood,lift){
  if(lift>=60||phase==='return'&&!landing)return;
  const x=spot(wood),y=-wood.h-R(lift);
  const focus=phase==='lifting'&&precise(wood,cut.local);
  g.save();g.translate(x,y);g.scale(1,1/s.pitch);g.globalAlpha=clamp(1-lift/60);
  g.drawImage(marks[focus?1:0],-16,-16);
  if((!reduceMotion&&sin(time*3.4)>.42)||focus){box(g,'#fffabb',6,-5,3);box(g,'#fffabb',7,-6,1,3)}
  g.restore()
 }
 function split(wood,c){
  if(c.parent)return;
  const extra=!remaining&&precise(wood,c.local);
  gained=(c.side?0:1)+(extra?2:0);
  if(!gained)return;
  at=time;fromX=c.hit;fromY=-wood.h;
  before=embers;embers+=gained;settled=false
 }
 function tick(){
  if(!settled&&time-at>.53){
   settled=true;
   const lit=I(before/6)!==I(embers/6);
   progress(embers);
   if(lit){
    if(skyChoice===-1)aurora.light();
    warmAt=time+.58;
    const name=aurora.names[aurora.latest()];
    if(before<36)message('点亮了 '+name,2.35)
   }
   if(lit||gained>1)sound.foley('ember',-.28)
  }
  if(time>=warmAt){
   warmAt=Infinity;
   if(window.requestIdleCallback)requestIdleCallback(aurora.prewarm,{timeout:1300});
   else aurora.prewarm()
  }
 }
 function flight(g){
  const age=time-at;
  if(reduceMotion||age>.83||age<0)return;
  const x=s.cx+s.heroScale*fromX,y=s.cy+s.heroScale*s.pitch*fromY;
  g.save();
  for(let i=0;i<gained;i++){
   const t=clamp((age-.046*i)/.57);if(t===1)continue;
   for(let j=4;j>=0;j--){
    const u=clamp(t-.037*j),v=ease(u);
    const X=lerp(x,toX,v)+(i-1)*24*sin(u*PI),Y=lerp(y,toY,v)-min(39,s.H*.08)*sin(PI*u);
    g.globalAlpha=(1-j/5)*clamp((1-u)*7);
    if(j)box(g,j%2?'#ffc158':'#fff5a3',X,Y,2,2);
    else star(g,X,Y,4,true)
   }
  }
  if(gained>1){
   g.globalAlpha=clamp(age*12)*clamp((.82-age)*3.5);
   const X=x+10,Y=R(y-12-24*age);
   g.translate(X,Y);g.scale(1.5,1.5);
   box(g,'#402635ce',-1,-1,14,8);
   box(g,'#fff7ae',0,2,5);box(g,'#fff7ae',2,0,1,5);
   for(let j=0;j<3;j++)box(g,'#ffe28a',7,j*2,4);
   box(g,'#ffe28a',10,0,1,3);box(g,'#ffe28a',gained===3?10:7,2,1,3)
  }
  g.restore()
 }
 function resize(){
  const rect=pips.getBoundingClientRect();if(!rect.width)return;
  toX=R((rect.left+rect.width*.5)*s.W/innerWidth);toY=R((rect.top+rect.height*.5)*s.H/innerHeight)
 }
 function friend(name){
  message(['雪兔','赤狐','山雀'][['rabbit','fox','bird'].indexOf(name)]+' 来过了 · 已记入星册',1.85)
 }
 function group(node,mask,names,animals=false){
  const row=el(node);row.replaceChildren();
  names.forEach((name,i)=>{
   const item=document.createElement('span'),pic=document.createElement('canvas');
   const found=mask&(1<<i);
   pic.width=animals?84:52;pic.height=animals?49:40;
   if(animals)visitors.portrait(pic,i);else pic.getContext('2d').drawImage(supper.sprite(i),0,0);
   if(!found)item.className='unknown';
   item.append(pic,document.createTextNode(found?name:'？'));row.append(item)
  })
 }
 function showSky(){
  const id=aurora.current(),n=aurora.count();
  aurora.preview(el('skyCard'),id);
  el('skyName').textContent=id<0?'初雪 · 月夜':aurora.names[id];
  el('skyCount').textContent='夜空 '+n+' / 6';
  el('nextSky').textContent='劈完一根 +1，劈中金星再得 2 颗。'+(n<6?'还差 '+(6-embers%6)+' 颗点亮下一片夜空。':'已集齐，选「随星火」可自动轮换夜色。');
  const sw=el('swatches');sw.replaceChildren();
  for(let i=-2;i<6;i++){
   const b=document.createElement('button');
   b.type='button';b.textContent=i===-2?'月夜':i===-1?'随星火':i>=n?'·':String(i+1);
   b.disabled=i>=n;b.title=i>=n?'尚未点亮':i>=0?aurora.names[i]:b.textContent;
   b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(i===skyChoice));
   b.onclick=()=>{skyChoice=i;aurora.select();queueSave();showSky();sw.children[i+2].focus({preventScroll:true})};
   sw.append(b)
  }
 }
 function open(){
  if(workshop.open||intro.active||book.open||game.classList.contains('travel'))return;
  if(!paused){
   resetInput();paused=true;cancelAnimationFrame(frame)
  }
  progress(embers);showSky();
  group('meals',dishMask,dishNames);
  group('pets',friendMask,guests,true);
  el('dishCount').textContent=pantry.reduce((a,b)=>a+b,0)+' 份在屋里';
  el('friendCount').textContent=guests.filter((_,i)=>friendMask&(1<<i)).length+' / 3';
  book.showModal();book.scrollTop=0
 }
 function close(){
  book.close();
  if(!modal.open){journal.blur();paused=false;startFrames()}
 }
 function init(){
  progress(embers);aurora.prewarm();
  journal.onclick=el('viewBook').onclick=open;
  el('closeAlbum').onclick=el('shutBook').onclick=close;
  book.addEventListener('cancel',e=>{e.preventDefault();close()});
  window.addEventListener('keydown',e=>{
   if(e.code==='KeyJ'&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.repeat){e.preventDefault();if(book.open)close();else open()}
  })
 }
 return {target,split,flight,tick,resize,friend,init,get open(){return book.open}}
})();

;
// Return along the path from the opening, with the same snow and cabin art.
// Neither the frozen yard nor the room is copied back into the game state.
const journey=(()=>{
 const arrival=3.34,duration=5.12;
 let set,t=0;
 const ramp=(a,b)=>ease(clamp((t-a)/(b-a)));
 function start(){
  t=0;
  set=buildApproach();
  const before=buffer(s.W,s.H);before.drawImage(canvas,0,0);set.before=before.canvas;
  home.enter(true);
 }
 function stop(){
  set=null;game.classList.remove('travel')
 }
 function step(dt){
  const prev=t;t+=dt;
  const crossed=n=>prev<n&&n<=t;
  for(let i=0;i<8;i++)if(crossed(.32+i*.246))sound.story('snow');
  if(crossed(2.75))sound.story('axe');
  if(crossed(3.03))sound.story('latch');
  if(crossed(arrival)){sound.story('inside');sound.scene('room')}
  if(t>arrival)home.step(min(dt,t-arrival));
  return t>=duration
 }
 function paintTrip(ctx,s){
  const blend=ramp(arrival,arrival+.45);
  if(blend)home.paint(ctx,s);
  if(blend===1)return;
  const mix=clamp(1-t/.68),turn=ramp(.12,.71);
  const walk=clamp((t-.32)/1.968),drop=ramp(2.33,2.75),open=ramp(3.03,3.41),enter=ramp(3.18,3.75);
  // Shorter strides as the snow path recedes. Each heel print is stationary.
  const px=u=>381-154*u+38*u*u,py=u=>245-51*u-9*sin(PI*u);
  const x=px(walk)-28*enter,y=py(walk)-16*enter;
  const k=1.27-.47*walk-.09*enter;
  const stride=ramp(.19,.49)*(1-ramp(2.14,2.33))+sin(PI*enter);
  const swing=stride*cos(PI*(walk*8+enter*2));
  const clock=time+weatherOffset+t;
  const frame=approachFrame(set,clock,g=>{
   if(open){
    const w=R(20*open);
    box(g,'#e68637',246-w,135,w,44);box(g,'#ffd772',246-w,137,w,39);
    poly(g,'#ffcc725c',[246-w,177,246,177,303,209,302-w*4,209]);
    glow(g,241,164,66,68,'255,171,69',.58*open)
   }
   for(let i=0;i<walk*8;i++){
    const a=px(i/8),b=py(i/8)+(i%2?2:-2),p=walk*8-i;
    oval(g,'#abbbdd',a,b+1,5,2);oval(g,'#334864',a,b,5,2);
    if(p<.8)for(let j=0;j<7;j++)box(g,'#c6e4ff',a+(3+2*j)*p,b-16*p*(.8-p)*(j%3+1),2)
   }
   const gx=lerp(x+lerp(10*k+3,-(10+2*swing)*k,turn),255,drop);
   const gy=lerp(y-(16+2*stride*(1-swing*swing))*k-7,174,drop)-5*sin(PI*drop);
   storyAxe(g,gx,gy,lerp(k,.79,drop),lerp(lerp(TAU-2.65,1.64+swing*.05,turn),.34,drop));
   oval(g,'#192c54aa',x+2,y,19*k,4*k);
   g.save();g.translate(R(x),R(y));
   const dir=turn<.5?1:-1;g.scale(dir*k,k);
   const letGo=ramp(2.8,3),reach=ramp(2.87,3.1)*(1-ramp(3.13,3.46));
   const opts={stride,hand:[lerp(dir*(gx-x)/k,10,letGo)+17*reach,lerp((gy-y)/k,-16,letGo)-27*reach],
    nod:.16*drop*(1-letGo),lean:.1*drop*(1-letGo)+.14*reach};
   drawWoodsman(g,0,0,'carry',.32*(walk*8+2*enter),0,opts);
   storyBreath(g,7,-32,t-.5);storyBreath(g,7,-32,t-2.2);g.restore();
  },mix);
  if(mix)ctx.drawImage(set.before,0,0,s.W,s.H);
  const zoom=ramp(.04,3.45),a=x+lerp(23,-28,ramp(.18,1.19))+15*zoom,b=y-40;
  ctx.save();ctx.globalAlpha=1-blend;
  blendApproach(frame,a,b,186-74*zoom,137-34*zoom,mix);ctx.restore()
 }
 return {start,stop,step,paint:paintTrip,get active(){return !!set}}
})();

;
// All three views share one animation clock. An already committed chop
// finishes before the view changes. No gesture is carried across the cut.
const places=(()=>{
 const stick=el('stick'),knob=stick.firstElementChild,keys=new Set(),map=el('map'),act=el('act');
 const house=el('house'),listen=el('listen'),veil=el('veil'),how=el('how'),defaultHelp=how.innerHTML;
 const original=canvas.getAttribute('aria-label');
 const arrows={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
 let destination=null;
 let skip=false,mode='yard',going=null,fading=0,joy=null,ink=null,mx=0,my=0,boxRect,lastAction='',stoked=-5;
 function menu(show=false){
  if(show)map.querySelector('[data-site="visit"]').textContent=footpath.at?'回主屋':'逛家园';
  if(show)map.querySelector('[data-site="tea"]').textContent=pantry.some(n=>n>0)?'吃晚餐':'喝热茶';
  map.hidden=!show;el('mapBtn').setAttribute('aria-expanded',String(show))
 }
 function dropStick(){
  joy=null;mx=my=0;knob.style.transform=''
 }
 function stop(){
  keys.clear();dropStick();ink=null;stillness.end()
 }
 function clear(keepWalk=false){
  stop();menu();if(mode==='room'&&!keepWalk)home.halt()
 }
 function switchTo(dest,arrived=false){
  if(mode==='room'){home.leave();workshop.endVisit()}
  mode=dest;clear();flushSave();toast.classList.remove('show');showUntil=-1;
  const room=dest==='room',quiet=dest==='snow';
  if(room&&!arrived)home.enter();
  if(room){if(destination===null)home.reveal();else home.visit(destination);destination=null}
  game.classList.toggle('inside',room);game.classList.toggle('listening',quiet);
  house.lastElementChild.textContent=room?'回木墩':'进屋';
  listen.lastElementChild.textContent=quiet?'劈柴':'听雪';
  el('resume').textContent=room?'继续散步':quiet?'继续听雪':'继续劈柴';
  how.innerHTML=room?'向左逛新房，向右去院子，点路牌也能走过去<br>用摇杆或 WASD 走动，轻点家具或按 E 互动<br>再按一次停下，H 回到木墩':quiet?'用手指或鼠标在雪地上画画<br>摸摸来访的小动物，轻点篝火添一把火<br>点月亮或「劈柴」回到木墩':defaultHelp;
  canvas.setAttribute('aria-label',room?'家园。向左逛新房，向右去院子，方向键或 WASD 走动，E 互动，H 回木墩':quiet?'听雪。在雪地上画画，N 回木墩':original);
  sound.story(room?'inside':'yard');sound.scene(dest);
  if(quiet)stillness.start();
  if(dest==='yard'){album.resize();showControls();if(cracked)labelLog(true)}
 }
 function change(dest){
  if(going||intro.active||paused||dest===mode)return;
  sound.unlock();resetInput();going=dest;skip=false;
  if(dest==='room'&&!reduceMotion)game.classList.add('travel')
 }
 function advance(dt){
  if(going==='room'&&!reduceMotion){
   if(phase!=='ready'||kindling.length)return false;
   if(!skip&&!journey.active){
    fading=0;veil.style.opacity='0';flushSave();journey.start()
   }
   if(!skip&&!journey.step(dt))return true;
   journey.stop();going=null;switchTo('room',!skip)
  }else if(going&&phase==='ready'&&!kindling.length){
   if(!fading&&(mode==='room'||going==='room'))sound.story('latch');
   fading+=dt/(reduceMotion?.035:.255);
   if(fading>=1){
    switchTo(going);going=null;fading=1
   }
   veil.style.opacity=String(ease(clamp(fading)))
  }else if(!going&&fading){
   fading=max(0,fading-dt/(reduceMotion?.04:.38));
   veil.style.opacity=String(ease(fading))
  }
  if(mode!=='room'){
   visitors.step(dt);
   if(mode==='snow')stillness.step(dt);
   return false
  }
  let x=mx,y=my;
  for(const code of keys){const [dx,dy]=arrows[code];x+=dx;y+=dy}
  const d=max(1,Math.hypot(x,y));
  home.step(dt,x/d,y/d);
  const prompt=home.prompt();
  if(prompt!==lastAction)act.lastElementChild.textContent=lastAction=prompt;
  if(toast.classList.contains('show')&&(showUntil-=dt)<time)toast.classList.remove('show');
  return true
 }
 function tilt(e){
  const {left,top,width:w}=boxRect;
  const x=e.clientX-left-w/2,y=e.clientY-top-w/2,r=Math.hypot(x,y);
  const m=clamp((r/w-.055)/.235),k=r?m/r:0;mx=x*k;my=y*k;
  knob.style.transform='translate('+R(mx*w*.28)+'px,'+R(my*w*.28)+'px)'
 }
 stick.addEventListener('pointerdown',e=>{
  if(mode!=='room'||going||paused||joy!==null||e.button!==0)return;
  e.preventDefault();menu();sound.unlock();joy=e.pointerId;boxRect=stick.getBoundingClientRect();
  stick.setPointerCapture(joy);tilt(e)
 });
 stick.addEventListener('pointermove',e=>{if(e.pointerId===joy)tilt(e)});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{
  if(e.pointerId===joy)dropStick()
 });
 function action(){
  if(mode==='room'&&!going&&!paused){menu();stop();sound.unlock();home.act()}
 }
 function key(e){
  if(paused)return false;
  const k=e.code;
  if(going==='room'&&(k==='Escape'||k==='Space'||k==='KeyH')){
   if(!e.repeat)skip=true;
   return true
  }
  if(k==='Escape'&&!map.hidden){menu();return true}
  if(k==='KeyH'){if(!e.repeat)change(mode==='room'?'yard':'room');return true}
  if(k==='KeyN'&&mode!=='room'){if(!e.repeat)change(mode==='snow'?'yard':'snow');return true}
  if(mode==='room'&&arrows[k]){
   if(!e.repeat&&!going){sound.unlock();menu();keys.add(k)}return true
  }
  if(mode==='room'&&(k==='KeyE'||k==='Space'&&e.target.tagName!=='BUTTON')){
   if(!e.repeat)action();return true
  }
  return k==='Space'&&(mode!=='yard'||going)&&e.target.tagName!=='BUTTON'
 }
 window.addEventListener('keyup',e=>keys.delete(e.code));
 function point(e){
  const x=e.clientX*s.W/innerWidth,y=e.clientY*s.H/innerHeight;
  if(going)return true;
  if(mode==='room'){
   sound.unlock();stop();if(!map.hidden)menu();else home.tap(x,y);return true
  }
  if(held!==null)return false;
  sound.unlock();
  if(visitors.tap(x,y))return true;
  if(Math.hypot(x-s.moonX,y-s.moonY)<20){change(mode==='snow'?'yard':'snow');return true}
  if(abs(x-s.cottageX-8*s.cottageScale)<61*s.cottageScale&&y>s.cottageY-74*s.cottageScale&&y<s.cottageY+4){
   change('room');return true
  }
  if(Math.hypot((x-s.fireX)*.86,y-s.fireY+16*s.fireScale)<26*s.fireScale){
   if(time-stoked>.8){
    stoked=time;feedAt=time;feedStrength=.72;fuel=min(1,fuel+.36);
    sound.foley('stoke',-.5)
   }
   return true
  }
  if(mode==='snow'){
   ink=e.pointerId;game.setPointerCapture(ink);stillness.mark(x,y);return true
  }
  return false
 }
 game.addEventListener('pointermove',e=>{
  if(e.pointerId===ink)stillness.mark(e.clientX*s.W/innerWidth,e.clientY*s.H/innerHeight)
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(type,e=>{
  if(e.pointerId===ink){ink=null;stillness.end()}
 });
 function bind(btn,fn){
  btn.addEventListener('click',e=>{
   if(e.detail)btn.blur();
   if(!paused&&!intro.active&&!going)fn()
  })
 }
 el('skipTrip').addEventListener('click',()=>{if(!paused&&going==='room')skip=true});
 bind(house,()=>change(mode==='room'?'yard':'room'));
 bind(listen,()=>change(mode==='snow'?'yard':'snow'));
 bind(el('mapBtn'),()=>{stop();menu(map.hidden)});
 bind(act,action);
 for(const [id,dir] of [['west',-1],['east',1]])bind(el(id),()=>{
  if(mode!=='room')return;
  stop();menu();sound.unlock();home.stride(dir)
 });
 for(const btn of map.children)bind(btn,()=>{
  if(mode!=='room')return;
  menu();stop();sound.unlock();
  if(btn.dataset.site==='visit'){if(footpath.at)home.visit(0);else home.stride(lots.rooms?-1:1);return}
  home.go(btn.dataset.site)
 });
 function draw(g,s){
  if(journey.active)journey.paint(g,s);
  else if(mode==='room')home.paint(g,s);
  else paint()
 }
 function stroll(i){
  if(mode==='room')home.visit(i);
  else{destination=i;change('room');skip=true}
 }
 return {stroll,paint:draw,advance,point,key,clear,change,get moving(){return !!going},get mode(){return mode},
  reset(){destination=null;journey.stop();going=null;fading=0;veil.style.opacity='0';switchTo('yard')}
 }
})();
function backToYard(){places.change('yard')}

;
function pulse(length){
 if(haptics&&typeof navigator.vibrate==='function')try{navigator.vibrate(length)}catch{}
}
function configureHaptics(){
 let button=el('vibrate');button.hidden=!navigator.maxTouchPoints||typeof navigator.vibrate!=='function';
 button.setAttribute('aria-pressed',String(haptics));button.title=button.ariaLabel=haptics?'关闭振动':'开启振动'
}
function toggleHaptics(){haptics=!haptics;configureHaptics();pulse(32);save()}
function labelLog(stuck=false){
 let label=el('woodName');label.textContent=stuck?(jamHits>1?'裂了，再来':'卡住了，再来'):log.name;
 if(!stuck&&starwood.marked(log))label.textContent='星纹'+log.name;
 label.classList.toggle('stuck',stuck)
}
function showControls(){
 let divided=rests.length>0;
 collect.hidden=!divided;
 el('helpHold').hidden=divided;
 el('tip').textContent=divided?'点木块再劈':cracked?'顺裂缝补劈':remaining?'点余木继续':embers<6?'劈中金星 +2':'点哪儿，劈哪儿';
 hint.classList.toggle('faint',!divided&&!cracked&&!remaining&&lastChop>0)
}
function onResize(){
 const next=shapeScene(innerWidth,innerHeight);
 if(s&&s.W===next.W&&s.H===next.H)return;
 s=next;canvas.width=s.W;canvas.height=s.H;ctx.imageSmoothingEnabled=false;
 album.resize();back=landscape(s);flakes=flurry(s);
 places.clear();
 if(intro.active)intro.resized();else places.paint(ctx,s)
}
function stock(){const n=workshop.balance();return n===0?0:((n-1)%goal)+1}
function updateScore(){
 let pile=stock();el('amount').textContent=workshop.display();el('fill').style.width=(pile/goal*100)+'%';
 el('yardCount').textContent=rounds?'在这院子里一共劈了 '+rounds+' 根':'';
 el('count').setAttribute('aria-label','布置木屋，可用 '+workshop.balance()+' 块柴，当前柴架 '+pile+' 块');
 labelLog()
}
function message(text,seconds=2.2){toast.textContent=text;toast.classList.add('show');showUntil=time+seconds}
function configureAudio(){
 const btn=el('sound');
 btn.setAttribute('aria-pressed',String(enabled));
 btn.setAttribute('aria-label',enabled?'静音':'开启声音');btn.title=(enabled?'静音':'开启声音')+' (M)';
 const note=el('music');
 note.setAttribute('aria-pressed',String(music));
 const label=music?'关闭背景音乐':'开启背景音乐';
 note.setAttribute('aria-label',label);note.title=label+' (B)';
 el('musicPref').checked=music;el('fxPref').checked=fx;
 sound.mix(music,fx);
 sound.setEnabled(enabled&&!paused)
}
function toggleMusic(){
 music=!music;configureAudio();if(!paused&&enabled)sound.unlock();save();
 if(!paused)message(music?(enabled?'背景音乐已开启':'音乐已选中 · 当前静音'):'背景音乐已关闭',1.35)
}
el('musicPref').addEventListener('change',toggleMusic);
el('fxPref').addEventListener('change',()=>{fx=el('fxPref').checked;configureAudio();save()});
function toggleSound(){enabled=!enabled;configureAudio();if(enabled)sound.unlock();save()}
function fullscreen(){
 if(!document.fullscreenEnabled)return;
 let change=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
 change?.catch(()=>message('浏览器未开启全屏权限'))
}
function resetInput(keepWalk=false){
 places.clear(keepWalk===true);
 held=null;queue.length=0;target=null;
 if(phase==='lifting'){
  phase='ready';age=charge=0;
  if(cracked)labelLog(true);
  showControls()
 }
}
function togglePause(){
 if(!paused){
  resetInput(true);paused=true;el('total').textContent='已劈 '+rounds+' 根原木  ·  共 '+total+' 块柴';
  const unlocked=pantry.filter((n,i)=>dishMask&(1<<i)).length;
  if(unlocked)el('total').textContent+='  ·  晚餐 '+unlocked+'/6';
  modal.showModal();sound.setEnabled(false);cancelAnimationFrame(frame)
 }else{
  paused=false;modal.close();el('pause').blur();last=performance.now();configureAudio();sound.unlock();startFrames()
 }
}
function startLift(x=target){
 game.classList.remove('quiet');
 phase='lifting';charge=0;age=0;hint.classList.add('faint');collect.hidden=true;
 if(cracked)labelLog(true);
 cut=selectCut(x)
}
function press(key,x=null){
 if(paused||hidden||held!==null||album.open)return;
 sound.unlock();held=key;target=x;
 // Keep a quick triple tap responsive without building a long backlog.
 if(phase==='ready')startLift();
 else if(queue.length<2){queue.push(x)}
}
function release(key){
 if(held!==key)return;
 held=null;target=null;
 if(phase==='lifting')beginSwing()
}
function aimAt(e){
 const x=(e.clientX*s.W/innerWidth-s.cx)/s.heroScale;
 const y=(e.clientY*s.H/innerHeight-s.cy)/(s.heroScale*s.pitch);
 if(e.clientX||e.clientY)focusPoint={x:e.clientX/innerWidth,y:e.clientY/innerHeight,t:time};
 return abs(x)<=log.w+26&&y>-log.h-log.d-22&&y<log.d+23?x:null
}
game.addEventListener('pointerdown',e=>{
 if(e.target.closest('nav,dialog,button,#stick,#count')||e.button!==0||!e.isPrimary||paused)return;
 if(intro.active){e.preventDefault();intro.unlock(false);return}
 e.preventDefault();if(places.point(e))return;
 game.setPointerCapture(e.pointerId);press(e.pointerId,aimAt(e))
});
game.addEventListener('pointermove',e=>{
 if(e.pointerId!==held||phase!=='lifting'||cracked)return;
 const x=aimAt(e);
 if(x!=null){target=x;cut=selectCut(x)}
});
game.addEventListener('pointerup',e=>release(e.pointerId));
for(let type of ['pointercancel','lostpointercapture'])game.addEventListener(type,e=>{if(e.pointerId===held)resetInput()});
game.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||workshop.open||album.open)return;
 if(intro.active){
  if(e.code==='Escape'||(e.code==='Space'||e.code==='Enter')&&e.target.tagName!=='BUTTON'){
   e.preventDefault();if(!e.repeat){sound.unlock();intro.finish()}
  }else if(e.code==='KeyM'&&!e.repeat)intro.unlock(true);
  return
 }
 if(e.code==='KeyG'&&!paused&&!e.repeat&&!places.moving&&places.mode!=='snow'){e.preventDefault();workshop.show();if(workshop.book.open)decor.enter();return}
 if(!paused&&(e.code==='KeyC'||e.target===el('count')&&['Space','Enter'].includes(e.code))){e.preventDefault();if(!e.repeat)workshop.show();return}
 if(places.key(e)){e.preventDefault();return}
 if(e.code==='Space'&&!paused&&e.target.tagName!=='BUTTON'){
  e.preventDefault();if(!e.repeat)press('key')
 }else if(!e.repeat){
  if(e.code==='KeyP'||(e.code==='Escape'&&!paused&&!document.fullscreenElement)){e.preventDefault();togglePause()}
  if(e.code==='KeyB'&&!paused)toggleMusic();
  if(e.code==='KeyM'&&!paused)toggleSound();
  if(e.code==='KeyF'&&!paused)fullscreen()
 }
});
window.addEventListener('keyup',e=>{if(e.code==='Space')release('key')});
window.addEventListener('blur',resetInput);
window.addEventListener('pagehide',flushSave);
document.addEventListener('visibilitychange',()=>{hidden=document.hidden;if(hidden)flushSave();resetInput();startFrames()});
window.addEventListener('resize',onResize);
modal.addEventListener('cancel',e=>{e.preventDefault();togglePause()});
for(let [id,fn] of [['pause',togglePause],['resume',togglePause],['music',toggleMusic],['sound',toggleSound],['expand',fullscreen],['vibrate',toggleHaptics]]){
 el(id).addEventListener('click',e=>{if(e.detail>0)el(id).blur();fn()})
}
if(!document.fullscreenEnabled)el('expand').style.display='none';
document.addEventListener('fullscreenchange',()=>{
 let label=document.fullscreenElement?'退出全屏':'全屏';el('expand').title=label+' (F)';
 el('expand').setAttribute('aria-label',label)
});
collect.addEventListener('click',takeHalves);

;
function tendFire(dt){
 // Heat and crackle rise after the kindling reaches the coals.
 if(time-feedAt>2.6)fuel=max(0,fuel-dt*(.03+fuel*.023));
 heat+=(fuel-heat)*(1-Math.exp(-dt*(fuel>heat?7.2:2.4)));
 if(abs(heat-audioHeat)>.015){
  audioHeat=heat;sound.setWarmth(.13+.87*heat)
 }
}
function splinters(split){
 let n=reduceMotion?3:split?R((9+power*12)*sqrt(impactMass)):5;
 for(let j=0;j<n;j++){
  let side=cut.side&&j%5?cut.side:j%2?-1:1,v=(21+Math.random()*113)*(.8+power*.32);
  shards.push({x:strike.x+side*Math.random()*6,y:strike.y-Math.random()*4,
   vx:v*side,vy:-28-Math.random()*119,
   w:split&&j%5===0?9+I(Math.random()*7):1+I(Math.random()*5),h:1+I(Math.random()*2),a:Math.random()*TAU,spin:(Math.random()-.5)*25,
   color:['#ffda7b','#e39039','#843928','#f7ae50','#ffeaa9'][j%5],
   t:0,floor:45+Math.random()*26,bounces:0})
 }
}
function takeHalves(){
 if(paused||phase!=='ready'||!rests.length)return;
 sound.unlock();resetInput();
 // The two pieces were credited at the cut. Gathering them adds no others.
 phase='collect';age=0;landing=false;reload=true;hint.classList.add('faint');
 collect.hidden=true;collect.blur();sound.drop(.24,0,false);burst=false
}
function movePieces(dt){
 if(log.remnant?.reaction)advanceWood(log.remnant,dt);
 for(let p of rests)advanceWood(p,dt);
 for(let p of fragments){
  advanceWood(p,dt);
  if(!p.stacked&&p.landed&&p.stage==='still'){
   p.stacked=true;stackPiece(p)
  }
 }
 updateFibres();fragments=fragments.filter(p=>!p.done);
 for(let p of shards){
  p.t+=dt;p.x+=dt*p.vx;p.vy+=dt*gravity;p.y+=dt*p.vy;p.a+=dt*p.spin;
  if(p.y>p.floor){p.y=p.floor;p.vy*=-.13;p.vx*=.4;p.spin*=.32;p.bounces++}
 }
 shards=shards.filter(p=>p.t<1.25)
}
function readyForNext(){
 phase='ready';age=0;charge=0;reload=false;landing=false;showControls();
 game.classList.toggle('quiet',!cracked&&!rests.length&&!remaining);
 if(held!==null||queue.length){
  const next=queue.length?queue.shift():target;
  startLift(next);
  if(held===null||queue.length>0)beginSwing()
 }
}
function tick(dt){
 time+=dt;age+=dt;album.tick();movePieces(dt);moveFuel(dt);tendFire(dt);
 if(time>showUntil&&toast.classList.contains('show'))toast.classList.remove('show');
 if(phase==='lifting'){
  charge=clamp(age/.39);if(charge>=1)beginSwing()
 }else if(phase==='swing'){
  if(!followSwing){followSwing=true;sound.swing(power)}
  if(age>=swingDuration())contact()
 }else if(phase==='fracture'){
  const reached=hitSplit?.91:jamHits?.81:clamp(.19+.61*power/work,.38,.72);
  crackDepth=lerp(existingCrack,reached,ease(clamp(age/fractureTime)));
  if(age>=fractureTime)finishCut()
 }else if(phase==='return'||phase==='collect'){
  const wait=dropDelay();
  if(cracked&&age-dt<.16&&age>=.16)sound.unstick(.5,cut.hit/64);
  if(reload&&age-dt<wait-.06&&age>=wait-.06)game.classList.add('dropping');
  if(reload&&!landing&&age>=wait){
   if(rests.length){rests.length=0;save()}
   log=nextTimber(rounds);landing=true;labelLog()
  }
  if(reload&&age-dt<wait+.26&&age>=wait+.26){game.classList.remove('dropping');sound.drop(.56,0,false);pulse(11)}
  if(age>=(reload?wait+.32:cracked?.345:queue.length?.335:.371)&&!rests.some(p=>p.stage!=='still'))readyForNext()
 }else if(phase==='ready'&&!cracked&&!rests.length&&time-lastChop>9){
  let tip=remaining?'点余木继续':total?'点边缘削片':embers<6?'劈中金星 +2':'点哪儿，劈哪儿';
  if(el('tip').textContent!==tip)el('tip').textContent=tip;
  hint.classList.remove('faint')
 }
}
function dropDelay(){return phase==='collect'?.17:burst?.66:.455}
function animate(now){
 if(hidden||paused)return;
 let elapsed=min(.066,max(0,(now-last)*.001));last=now;
 if(intro.active){
  intro.advance(elapsed);frame=requestAnimationFrame(animate);return
 }
 if(places.advance(elapsed)){
  places.paint(ctx,s);frame=requestAnimationFrame(animate);return
 }
 while(elapsed>.00001){let step=min(elapsed,1/120);tick(step);elapsed-=step}
 if(phase==='swing')warmSection();
 paint();frame=requestAnimationFrame(animate)
}
function startFrames(){
 cancelAnimationFrame(frame);if(paused||hidden)return;
 last=performance.now();frame=requestAnimationFrame(animate)
}
supper.prepare();starwood.serve();
album.init();workshop.init();
configureHaptics();showControls();
titleMark();configureAudio();intro.start();onResize();updateScore();game.classList.remove('loading');startFrames();

})();