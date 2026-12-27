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
function night(g,s){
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
 let g=buffer(s.W,s.H);night(g,s);forest(g,s);snowField(g,s);return g.canvas
}

;
(() => {
  'use strict';
  // 一格是一像素。木屋和投在雪上的光分层缓存，动画时只改变亮度。
  let building, glow, haze;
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

  window.drawCabin = function drawCabin(ctx,x,y,scale=1,time=0,warmth=0) {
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
    ctx.drawImage(building,-104,-120);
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
 return {back:back.canvas,front:front.canvas,light:light.canvas,sprite,frame,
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
  oval(g,'#ffdbb6',1+24*p*p+sin(t*1.2-10*p)*6+5*draft,-14-H*.62-p*63,6+12*p,6+8*p)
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
 for(let p of flakes){
  if((p.v>.82)!==front)continue;
  let x=(p.x+t*(3+p.v*8)+sin(p.f+t*.89)*p.v*9+sin(t*.37)*12+s.W+20)%(s.W+20)-10,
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
 for(let i=0;i<xyz.length;i+=5){
  project(xyz,i,screen,i);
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
 for(let j=1;j<timberSize-1;j++){
  for(let i=1,idx=j*timberSize+1;i<timberSize-1;i++,idx++){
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
  const y=(top+j-Y)*pitch;
  let start=-1;
  for(let i=0;i<=toolSize;i++){
   if(i<toolSize&&bladeDepth[j*toolSize+i]<=path.z+11&&start<0)continue;
   const x=left+i-X;
   const along=(x*vx+y*vy)/norm;
   const shaft=along>8&&abs(x*vy-y*vx)<radius;
   const front=path.z+(shaft?max(11,along*vz+5):11);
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
 // At the centre the handle faces the viewer. Moving to a side changes
 // the whole tool around the edge, including the shadow of its grip.
 const yaw=cut.cross?cut.parent.side*1.29:clamp(.70*grip+.36*woodYaw,-.74,.74);
 return {x,y,yaw,log:timber,banks:[],reach:clamp(1.35*grip,-1,1)}
}
function axeTrack(){
 if(!strike||phase==='ready'||phase==='collect'||phase==='lifting')return null;
 const {x,y,yaw,reach,log:wood}=strike;
 const {pitch,heroScale:k}=s;
 const high=(s.cy/(k*pitch)+y+65),low=(s.H-s.cy)/(k*pitch)+60;
 const impact=.506,seat=.437;
 function bit(X,Y,angle,depth,turn,clip=0,z=0){
  return {X,Y,angle,depth,turn,clip,z,pose:bitPose(X,Y,angle,depth,pitch,turn)}
 }
 if(phase==='swing'){
  const u=clamp(age/swingDuration()),q=1-u;
  const sweep=q*(1+.48*u),hand=reach<-.28?-1:1;
  // Start beyond the top corner. The grip arcs through the foreground
  // and squares up with the edge before it makes contact.
  const arc=ease(clamp(q*1.24));
  return bit(x+hand*(s.W/k*.32+6)*arc,y-high*(1-u*u)*(1-.42*u*u),
    impact+.18*sweep-.45*arc,0,lerp(yaw,hand*.97,arc))
 }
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
 const release=drive-.018;
 const out=clamp((age-release)/(hard?.21:.201));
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
 const pull=ease(out),slide=out*(.19+.81*out);
 const drawSide=reach*.87+wood.grain.dir*.09;
 const X=x+(track+deflect)*(trimmed?min(1,a*3):a)*(1-pull)+drawSide*slide*(s.W*.56/k+20);
 const Y=lerp(y,-2,a)+low*slide;
 const angle=seat-.068*a+.045*dwell+.13*pull;
 return bit(X,Y,angle,1-a,yaw+.086*reach*a+.07*reach*pull,1-clamp(a*3),
    5*a+10*dwell+85*pull)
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
function paint(clock=time+weatherOffset){

 const g=ctx,k=s.heroScale,dt=time-hitTime;
 const weight=(.65+power)*sqrt(impactMass);
 const shake=!reduceMotion&&dt<.096?R((1-dt/.096)*sin(dt*98)*weight*2.15):0;
 let amt=stock(),warm=heat,fireTime=reduceMotion?clock*.34:clock;
 g.drawImage(back,0,0);drawSkyEvent(g);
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
  if(starwood.marked(log))starwood.decorate(g,log,lift)
 }
 if(phase==='lifting'&&!cracked){
  let a=cutPoint(log,cut,-1);
  for(let j=1;j<=14;j++){
   const b=cutPoint(log,cut,j/7-1);
   line(g,'#58292b99',a[0]-1,a[1],b[0]-1,b[1],2);
   line(g,'#ffe9ae',...a,...b);a=b
  }
 }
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
 if(!reduceMotion)snow(g,s,flakes,clock,true)
}

;
// Embedded field sounds and local foley. Output stays silent until the first gesture.
const sound = (() => {
  'use strict';
  const rate = 32000;
  const clamp = v => Math.min(1, Math.max(0, Number(v) || 0));
  const rand = (min, max) => min + Math.random() * (max - min);
  const noise = () => Math.random() * 2 - 1;
  const clips=/* AUDIO_BANK */{}, decoded=Object.create(null);
  let ctx, master, fire, score, air, effects, impacts;
  let musicOn=true, effectsOn=true, indoors=false;
  let pressure = 0, lastContact = 0;
  let enabled = true, warmth = 0, unavailable = false, hasGesture = false;
  const audible = () => hasGesture && enabled && !document.hidden;

  function fade(node, level, seconds) {
    if (!node) return;
    const at = ctx.currentTime;
    node.gain.cancelScheduledValues(at);
    node.gain.setTargetAtTime(level, at, seconds);
  }

  function sync() {
    if (!ctx || !master) return;
    fade(master, audible() ? 0.84 : 0, 0.009);
    if (audible() && ctx.state !== 'running') {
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
    fade(score,musicOn?.225:0,.105);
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
        if(name==='snow'){play(buffer,1,0,1,true,air);fade(air,indoors?.039:.118,.47)}
        if(name==='fire'){play(buffer,1,-.21,1,true,fire);setWarmth(warmth)}
        if(name==='music'){play(buffer,1,0,1,true,score);fade(score,musicOn?.225:0,.67)}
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
        if(!hasGesture&&ctx.state==='running')ctx.suspend().catch(()=>{});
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
  // downstroke. The suspended context stays silent until an input gesture.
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
      fade(air,indoors?.039:.118,.43);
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

  return {
    story,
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
let fireSave;
let total=0,rounds=0,enabled=true,music=true,fx=true,haptics=false,remaining=null,savedHalves=null,savedShift=0,savedBevel=0;
try{
 const data=JSON.parse(localStorage.getItem(SAVE)||'{}');
 if(Number.isSafeInteger(data.total)&&data.total>=0){
  total=data.total;
  // The first release always yielded exactly two pieces per log.
  rounds=Number.isSafeInteger(data.rounds)&&data.rounds>=0?data.rounds:I(total/2);
  remaining=data.remaining;savedBevel=data.bevel&3;savedHalves=data.halves;
  fireSave=data.starwood;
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
 try{localStorage.setItem(SAVE,JSON.stringify({total,rounds,remaining,halves,bevel:remaining?log.bevel:undefined,shift:remaining?log.shift:undefined,sound:enabled,music,fx,haptics,starwood:starwood.save()}))}catch{}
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
 return {count,draw,prepare}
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
  plate=pending;pending=-1;served=time;queueSave()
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
  const url=inline?URL.createObjectURL(new Blob([inline],{type:'text/javascript'})):'./geometry.js?v=15';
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
  rackArt((total+piecesAdded(opening)-1)%goal+1);strike.rackReady=true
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
 const before=I(total/goal),parts=opening;
 if(!strike.prepared)prepareLocal();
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
 if(I(total/goal)>before){celebrate=time;message('柴架满了  ·  共劈了 '+rounds+' 根',2.7)}
 reload=!rests.length&&!remaining;
 if(trimmed&&!queue.length){held=null;target=null}
}
function contact(){
 phase='fracture';age=max(0,age-swingDuration());hitTime=time;
 fractureTime=hitSplit?(burst?.016:.008):.049;
 impactMass=strike.mass;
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
  const bend=(13-(Y-hip))*.74;
  const knee=(x+X)*.5+bend;
  limb(g,x,hip-1,knee,hip+3,4,ink,front?palette.t:palette.z,palette.v);
  limb(g,knee,hip+3,X,Y-4,3,ink,palette.a,palette.b);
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
 let layer;
 return function drawWoodsman(g,x,y,pose,t,p=0){
  const asleep=pose==='sleep',rising=pose==='rise',cold=pose==='shiver',walk=pose==='walk'||pose==='carry';
  const upright=walk||pose==='stand'||pose==='reach';
  const rise=asleep?0:rising?ease(p):1;
  const reach=pose==='reach'?ease(p):0;
  const step=walk?t/.64%1:0,swing=walk?cos(TAU*step):0;
  const bob=walk?-R(1.65*sin(step*TAU)**2):0;
  const hip=upright?-13+bob:0;
  const shudder=cold?clamp(min(p,1-p)*7):0;
  const shake=R(shudder*sin(t*43)),hunch=R(shudder*(1+sin(t*38)*.65));
  g.save();g.translate(R(x),R(y));
  if(upright){
   for(const d of [1,-1]){
    const side=(step+(d===1?.5:0))%1;
    const foot=walk?side<.5?8-side*32:lerp(-8,8,ease(2*side-1)):0;
    const lift=walk&&side>.5?R(4*sin(TAU*(side-.5))):0;
    leg(g,d*4,hip,d*(walk?1:3)+foot,-1-lift-(d>0?1:0),d<0)
   }
  }
  if(!layer)layer=buffer(64,56);
  const c=layer;c.clearRect(0,0,64,56);c.save();c.translate(24,46);
  const palm=lerp(lerp(10+(pose==='carry'?2:6)*swing,23,reach),9+shake,shudder);
  const lift=lerp(lerp(-3,-10,reach),-11+shake,shudder);
  if(shudder<.3)arm(c,1,palm,lift,2,false);
  jacket(c,-10,-13);
  for(const y of [-7,-3]){box(c,ink,3,y,3,3);box(c,palette.m,3,y,2,2);box(c,palette.i,3,y)}
  // The scarf tail follows a step a little later than the coat.
  const tail=walk?R(2*sin(TAU*step)):0;
  const tip=walk?-18:-14;
  limb(c,-6,-12,tip,-6+tail,3,ink,palette.r,palette.T);
  box(c,palette.m,tip,-7+tail,1,3);
  box(c,palette.T,tip-1,-7+tail,1,3);
  collar(c,-10,-17+hunch);
  const blink=(t+.41)%3.21;
  const eyes=asleep?p<.76?0:p<.9?1:2:cold&&shudder>.5?0:blink<.105?0:2;
  face(c,shake+R(2*reach+shudder),hunch+R(reach),eyes,cold&&shudder>.45);
  if(shudder>=.3)arm(c,1,palm,lift,3,false);
  const tucked=1-rise;
  arm(c,-1,lerp(-9-7*swing,2+shake,max(shudder,tucked)),
       lerp(-3+abs(swing),-11-shake,max(shudder,tucked)),2,true);
  c.restore();
  g.translate(0,hip);if(rise<1)g.rotate(-1.15*(1-rise));
  g.drawImage(c.canvas,-24,-46);g.restore()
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
   y=R(130+fold+5*rise+2*off+(1-rise)*(abs(u-.25)*10-4-sin(t*3)*.75)+4*u**4),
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
 g.save();g.translate(165,132+R(5*ease(clamp((t-2.67)/.69))));
 const wake=ease(clamp((t-3.8)*2.7)),look=ease(clamp((t-7.43)*1.7)),breath=R(.65*sin(t*3));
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
function bedroomFrame(room,t){
 const {stage:g,ox,oy}=room;
 const ramp=(a,b)=>ease(clamp((t-a)/(b-a)));
 const rise=ramp(2.67,3.36),jump=clamp((t-6.94)/.48),walk=clamp((t-7.42)/3.54),
  door=ramp(11.22,11.92),leave=clamp((t-11.89)/.87);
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
  g.drawImage(room.wall,ox+103,oy+30,63,74,347,69,56,83);
  box(g,'#91bbeb',347,142,56,23);box(g,'#d4f6ff',347,142,56,3);g.restore();
  g.globalAlpha=door;
  poly(g,'#85caff6e',[347,164,347+door*55,164,248,303,24,303]);
  g.globalAlpha=1;
  glow(g,345,167,100,54,'115,188,255',.45*door)
 }
 const fold=R(51*door);
 g.drawImage(room.door,347+fold,69,56-fold,95);
 if(door)glow(g,368,123,68,88,'175,230,255',.53*door);
 let x=112+20*jump+195*walk+50*leave,y=142;
 if(t<6.94){
  if(t<2.67)drawWoodsman(g,x,y+R(.52*sin(t*3)),'sleep',t,clamp((t-1.83)/.83));
  else if(t<3.36)drawWoodsman(g,x,y,'rise',t,(t-2.67)/.69);
  else if(t<3.59||t>=5.18)drawWoodsman(g,x,y,'sit',t);
  else drawWoodsman(g,x,y,'shiver',t,(t-3.59)/1.59)
 }
 drawQuilt(g,t,rise,ramp(6.8,7.13));drawTabby(g,t);
 if(t>=6.94){
  y=155+29*jump*jump-9*sin(jump*PI)-walk-17*ramp(10.25,11.02)-8*leave;
  oval(g,'#110b21ac',x,y+29*(1-jump),15+3*jump,3);
  if(walk>0&&walk<1||leave>0)drawWoodsman(g,x,y,'walk',(walk*195+leave*50)/50);
  else if(t>10.96)drawWoodsman(g,x,y,'reach',t,ramp(10.96,11.24)*(1-ramp(11.48,11.86)));
  else drawWoodsman(g,x,y,'stand',t)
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
 const stump=buffer(220,210);stump.translate(110,128);drawBlock(stump);
 drawTimber(stump,remaining||rests.length||phase!=='ready'?makeTimber(0):log,0);
 return {view,far,stage,flakes,stump:stump.canvas}
}
function approachFrame(set,t){
 const {view,far,stage:g,flakes,stump}=set;
 const reach=ease(clamp((t-12.82)/.35)),lift=ease(clamp((t-13.17)/.42));
 const u=clamp((t-13.41)/2.34),stride=u*8,pace=stride*.32;
 const x=237+u*(100+32*u),y=192+53*u,k=.79+.48*u;
 g.drawImage(far,0,0);drawCabin(g,220,186,1.29,t,.15);
 snow(g,view,flakes,t,false);
 for(let i=0;i<=stride;i++){
  const p=i/8,a=237+p*(100+32*p),b=192+53*p+(i%2?-2:2);
  oval(g,'#91a8d3',a,b+1,5,2);oval(g,'#2f4e79',a,b,5,2);box(g,'#1e3464',a,b,4);
  const dt=stride-i;
  if(dt<.8)for(let j=0;j<7;j++)box(g,'#b4d2eb',a-(3+2*j)*dt,b-14*dt*(.8-dt)*(j%3+1),2,1)
 }
 // The axe waits at the threshold. Follow the palm through the pickup.
 const swing=u>0&&u<1?cos(TAU*pace/.64):0,bob=u>0&&u<1?R(1.65*(1-swing*swing)):0;
 const handX=x+(10+2*swing)*k,handY=y-(16+bob)*k;
 const gripX=lerp(255,handX,lift),gripY=lerp(174,handY,lift);
 g.save();g.translate(R(gripX),R(gripY));g.scale(k,k);g.rotate(.34-lift*(1.61+.04*swing));
 line(g,'#201428',-2,-8,-2,25,5);line(g,'#ac5530',-1,-8,-1,24,3);line(g,'#ffc371',0,-8,0,24);
 poly(g,'#0e142d',[-6,12,5,12,16,8,18,15,17,23,6,20,-6,20]);
 poly(g,'#617e9d',[-5,13,6,13,14,10,17,16,16,21,5,18,-5,18]);
 line(g,'#fff0c5',-5,13,7,13);line(g,'#a4c8de',8,13,15,10);
 line(g,'#d7f4ff',15,11,16,20,2);box(g,'#333d5b',-2,14,5,4);g.restore();
 oval(g,'#192c54aa',x-2,y,20*k,4*k);
 g.save();g.translate(R(x),R(y));g.scale(k,k);
 if(u>0&&u<1)drawWoodsman(g,0,0,'carry',pace);
 else drawWoodsman(g,0,0,'reach',t,reach*(1-lift));
 storyBreath(g,7,-32,t-13.1);storyBreath(g,7,-32,t-15.3);g.restore();
 glow(g,332,264,90,50,'255,144,58',.28);drawFire(g,332,264,.81,t,.28,0);
 g.drawImage(stump,393,159,95,91);
 snow(g,view,flakes,t,true);
 return g.canvas
}

;
// The film owns the canvas only while active. No second animation loop or game timer.
const intro=(()=>{
 const duration=18,seenKey='snow-night.opening.v15';
 const mark=el('mark'),skip=el('skipIntro'),listen=el('introAudio');
 let room,outside,elapsed=0,active=false,heard=false,titleRect,idle=0;
 const cut=(t,a,b)=>ease(clamp((t-a)/(b-a)));
 const cues=[[0,'inside'],[2.69,'cloth'],[3.82,'breath'],[4.62,'breath'],[5.47,'coal'],
  [6.86,'cloth'],[7.4,'step'],[11.2,'latch'],[11.33,'wind'],[11.96,'step'],[12.25,'snow'],[12.54,'snow'],
  [13.27,'axe'],[15.5,'breath'],[16.48,'yard']];
 for(let i=1;i<=12;i++)cues.push([7.42+16*i*3.54/195,'step']);
 for(let i=0;i<=8;i++)cues.push([13.41+i*2.34/8,'snow']);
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
  const u=cut(t,16.1,16.93),rest=cut(t,17.1,duration);
  if(!u)return;
  if(!titleRect)titleRect=mark.getBoundingClientRect();
  const width=lerp(min(s.W*.86,s.H*.81),titleRect.width*s.W/innerWidth,rest);
  const height=width*24/133,y=lerp(s.H*(.235-.09*s.compact)-height*.5+(1-u)*7,titleRect.top*s.H/innerHeight,rest);
  ctx.save();ctx.globalAlpha=u;
  glow(ctx,s.cx,y+height*.54,width*.64,height*1.23,'10,21,52',.69*(1-rest));
  ctx.drawImage(mark,R(s.cx-width*.5),R(y),R(width),R(height));
  for(let i=0;i<10;i++){
   const p=clamp((t-16.18-i*.08)/.73);
   if(p===0||p===1)continue;
   const x=s.cx+(i%2?-1:1)*width*(.13+.03*i+.06*p),v=y+height*(.63+.26*sin(i*7)-p*.41);
   ctx.globalAlpha=u*sin(PI*p);box(ctx,'#ffd180',x-2,v,5);box(ctx,'#ffe4aa',x,v-2,1,5);box(ctx,'#fffce9',x,v)
  }
  ctx.restore()
 }
 function render(t){
  const mobile=s.compact;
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
    const jump=cut(t,6.86,7.66),go=clamp((t-7.42)/3.54),end=cut(t,10.9,12.63);
    const x=130+go*195+12*jump+32*end;
    shot(frame,a+x,b+123+14*jump-11*end,128+19*jump-46*end,128-25*end)
   }
  }
  if(t>15.9)paint(time+weatherOffset+t-15.9);
  if(t>=12.26&&t<16.55){
   outside??=buildApproach();
   const p=clamp((t-13.32)/2.6);
   const x=lerp(272-mobile*29,401-mobile*12,p*(.77+.23*p));
   ctx.globalAlpha=cut(t,12.26,13)*(1-cut(t,15.9,16.55));
   shot(approachFrame(outside,t),x,154+40*p,191-48*p,128-11*p);
   ctx.globalAlpha=1
  }
  if(t<16.55){
   ctx.globalAlpha=clamp((t-5.6)*.84)*.09*(1-cut(t,15.9,16.55))+.17*(1-cut(t,0,.88));
   box(ctx,'#0a1637',0,0,s.W,s.H);ctx.globalAlpha=1
  }
  if(t>16.1)title(t)
 }
 function finish(){
  if(!active)return;
  weatherOffset+=max(0,min(elapsed,duration)-15.9);
  if(idle){window.cancelIdleCallback(idle);idle=0}
  active=false;room=outside=titleRect=null;
  try{sessionStorage.setItem(seenKey,'1')}catch{}
  sound.story('yard');game.classList.remove('opening');resetInput();
  paint();last=performance.now()
 }
 function showAudio(){
  listen.textContent=!enabled?'开启声音':heard?'静音':'轻点听声音';
  listen.setAttribute('aria-pressed',String(enabled&&heard))
 }
 function unlock(toggle){
  if(toggle&&(!enabled||heard))toggleSound();
  if(enabled){sound.unlock();heard=true}
  showAudio()
 }
 function start(replay=false){
  if(!replay){
   if(reduceMotion)return;
   try{if(sessionStorage.getItem(seenKey))return}catch{}
  }
  active=true;elapsed=0;heard=replay;showAudio();resetInput();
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
  togglePause();start(true);render(0)
 });
 return {get active(){return active},start,advance,render,cue,duration,unlock,finish,
  resized(){titleRect=null;render(elapsed)}}
})();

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
 el('tip').textContent=divided?'点木块再劈':cracked?'顺裂缝补劈':remaining?'点余木继续':'点哪儿，劈哪儿';
 hint.classList.toggle('faint',!divided&&!cracked&&!remaining&&lastChop>0)
}
function onResize(){
 const next=shapeScene(innerWidth,innerHeight);
 if(s&&s.W===next.W&&s.H===next.H)return;
 s=next;canvas.width=s.W;canvas.height=s.H;ctx.imageSmoothingEnabled=false;
 back=landscape(s);flakes=flurry(s);
 if(intro.active)intro.resized();else paint()
}
function stock(){return total===0?0:((total-1)%goal)+1}
function updateScore(){
 let pile=stock();el('amount').textContent=String(pile);el('fill').style.width=(pile/goal*100)+'%';
 el('yardCount').textContent=rounds?'在这院子里一共劈了 '+rounds+' 根':'';
 el('count').setAttribute('aria-label','当前柴架有 '+pile+' 块柴，目标 24 块');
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
function resetInput(){
 held=null;queue.length=0;target=null;
 if(phase==='lifting'){
  phase='ready';age=charge=0;
  if(cracked)labelLog(true);
  showControls()
 }
}
function togglePause(){
 if(!paused){
  resetInput();paused=true;el('total').textContent='已劈 '+rounds+' 根原木  ·  共 '+total+' 块柴';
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
 if(paused||hidden||held!==null)return;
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
 if(e.target.closest('nav,dialog,button')||e.button!==0||!e.isPrimary||paused)return;
 if(intro.active){e.preventDefault();intro.unlock(false);return}
 e.preventDefault();game.setPointerCapture(e.pointerId);press(e.pointerId,aimAt(e))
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
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(intro.active){
  if(e.code==='Escape'||(e.code==='Space'||e.code==='Enter')&&e.target.tagName!=='BUTTON'){
   e.preventDefault();if(!e.repeat){sound.unlock();intro.finish()}
  }else if(e.code==='KeyM'&&!e.repeat)intro.unlock(true);
  return
 }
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
 time+=dt;age+=dt;movePieces(dt);moveFuel(dt);tendFire(dt);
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
  let tip=remaining?'点余木继续':total?'点边缘削片':'点哪儿，劈哪儿';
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
 while(elapsed>.00001){let step=min(elapsed,1/120);tick(step);elapsed-=step}
 if(phase==='swing')warmSection();
 paint();frame=requestAnimationFrame(animate)
}
function startFrames(){
 cancelAnimationFrame(frame);if(paused||hidden)return;
 last=performance.now();frame=requestAnimationFrame(animate)
}
supper.prepare();starwood.serve();
configureHaptics();showControls();
titleMark();configureAudio();intro.start();onResize();updateScore();game.classList.remove('loading');startFrames();

})();