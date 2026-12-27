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
// Predict just the deterministic tear, never a collision. Each batch
// transfers its pixel and depth buffers once, without copying them.
function bake(piece,i,transfer){
 const p={...piece,t:i/120};
 if(p.stage==='recoil')moveBank(p);
 else if(p.t<p.tearTime)p.tilt=tearAngle(p,p.t/p.tearTime);
 else return null;
 const pixels=new Uint32Array(woodPixels),depth=new Float32Array(woodPixels);
 rasterize(p,{pixels,depth,strand:new Float32Array(9)});
 transfer.push(pixels.buffer,depth.buffer);
 return {pixels,depth}
}
// While the current log is still on the block, prepare one replacement.
// Functions aren't transferable. Recreate the small grain field from the index.
function prepareNext(index){
 const log=makeTimber(index),p=placeSection(slab(log,-log.w,log.w,1),0);
 const pixels=new Uint32Array(woodPixels),depth=new Float32Array(woodPixels);
 rasterize(p,{pixels,depth,strand:new Float32Array(9)});
 const {grain,...next}=log;
 self.postMessage({next,pixels,depth},[pixels.buffer,depth.buffer,log.source.data.buffer,log.rear.data.buffer,log.foot.data.buffer])
}
self.onmessage=({data:{id,timber,parts,plan,nextIndex}})=>{
 if(nextIndex!=null){prepareNext(nextIndex);return}
 const log={...timber,grain:woodGrain(timber.index,timber.kind)};
 for(const p of parts){p.log=log;p.mesh=buildSection(p)}
 prepareBodies(parts,plan);
 self.postMessage({id,bodies:parts.map(({log,...body})=>body)});
 for(const [start,end] of [[0,3],[3,7],[7,12]]){
  const transfer=[];
  const frames=parts.map(p=>Array.from({length:end-start},(_,i)=>bake(p,start+i,transfer)));
  self.postMessage({id,frames,last:end===12},transfer)
 }
};

})();