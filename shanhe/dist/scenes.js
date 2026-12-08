/* Topography, landmarks and paths for the handscroll and hanging-scroll rooms.
   Geometry is built in the same coordinates used by the interactive camera. */
function createPaintingScenes({random, noise, tri, face, rod, vertex, normalize, detailed}) {
 const sat=n=>Math.min(1,Math.max(0,n));
 const blend=(a,b,t)=>a+(b-a)*t;
 const bell=(x,z,cx,cz,rx,rz)=>Math.exp(-(((x-cx)/rx)**2+((z-cz)/rz)**2));
 const ink=[.23,.235,.20], straw=[.65,.58,.425], paper=[.825,.79,.665], timber=[.37,.302,.217];
 const shore=x=>-8+2.25*Math.sin(x*.092)+1.4*Math.sin(x*.19+.7);
 function fuchunHeight(x,z) {
  const inland=shore(x)-z,bank=sat((inland+1.1)/3.5);
  const ridge=6.7*bell(x,z,18,-35,15,9)+4.9*bell(x,z,-18,-27,13,6)+3.7*bell(x,z,-39,-23,14,10)+3*bell(x,z,0,-55,27,6);
  const terraced=bank*(1.2+ridge*(.73+.47*noise(x*.23,z*.29))+.56*noise(x*.52,z*.29));
  const shoals=1.58*bell(x,z,-16,3,12,2.8)+1.4*bell(x,z,21,1.3,8.7,2.6)+1.15*bell(x,z,1,9,7.5,1.45);
  return -.85+terraced+shoals;
 }
 const brook=z=>-3+2.15*Math.sin(z*.135)+.055*z;
 const streamLevel=z=>z>4?.05:z>-7?2.1:z>-16?4.35:6.8;
 function springHeight(x,z) {
  const d=Math.abs(x-brook(z)),terrace=streamLevel(z)-.52;
  const slope=Math.min(7.1,Math.max(-.4,(12-z)*.21)),bed=blend(terrace,slope,sat((d-1.3)/5));
  const foothill=1.2+2*noise(x*.19,z*.18)+2.7*bell(x,z,9,4,9,11);
  const base=7*bell(x,z,5,-28,10,11)+6*bell(x,z,-14,-13,8,8)+4*bell(x,z,17,-6,7,10);
  return (bed+sat((d-.7)/3.2)*(foothill+base))*(.32+.68*Math.exp(-((x/34)**4+((z+14)/54)**4)));
 }
 function willow(x,y,z,s){
  const at=(a,b,c)=>[x+a*s,y+b*s,z+c*s],wood=[.28,.26,.19];
  rod(at(0,-.08,0),at(.13,.84,-.07),.094*s,.063*s,wood);
  rod(at(.13,.84,-.07),at(-.1,1.74,.04),.063*s,.029*s,wood);
  for(let j=0;j<10;j++){const t=j*2.4,l=.56+random()*.72,h=1.18+random()*.64;
   const tip=at(Math.cos(t)*l,h,Math.sin(t)*l*.72);
   rod(at(.06,1.0,0),tip,.029*s,.010*s,wood,5);
   for(let k=0;k<5;k++){const a=t+(k-2)*.11,ox=Math.cos(a)*s,oz=Math.sin(a)*s,len=(.42+random()*.66)*s;
    const p=[tip[0]+ox*.18,tip[1]+s*.07,tip[2]+oz*.16],q=[p[0]+ox*.15,p[1]-len*.45,p[2]+oz*.13],e=[q[0]+.035*s,q[1]-len*.55,q[2]];
    const c=[.37+random()*.065,.40+random()*.05,.286];rod(tip,p,.014*s,.01*s,c,3);rod(p,q,.016*s,.009*s,c,3);rod(q,e,.009*s,.002*s,c,3);
    for(let n=0;n<3;n++){const v=(n+1)/4,m=q.map((v0,j)=>blend(v0,e[j],v));tri(m,[m[0]+.085*s,m[1]-.11*s,m[2]+.025*s],[m[0]+.027*s,m[1]-.06*s,m[2]-.015*s],c)}
   }
  }
 }
 function cabin(x,z,s,angle){
  const y=fuchunHeight(x,z),co=Math.cos(angle),si=Math.sin(angle);
  const pt=(a,b,c)=>[x+s*(a*co-c*si),y+b*s,z+s*(a*si+c*co)];
  const wall=[.815,.77,.62],tile=[.40,.39,.315];
  face(pt(-1.32,0,-.85),pt(1.32,0,-.85),pt(1.32,1.36,-.85),pt(-1.32,1.36,-.85),wall);
  for(const a of [-1.32,1.32]){face(pt(a,0,-.85),pt(a,0,.78),pt(a,1.36,.78),pt(a,1.36,-.85),wall);tri(pt(a,1.36,-.85),pt(a,1.36,.78),pt(a,2.02,0),wall)}
  for(const [a,b] of [[-1.32,-.48],[.2,1.32]])face(pt(a,0,.77),pt(b,0,.77),pt(b,1.37,.77),pt(a,1.37,.77),wall);
  for(const a of [-1.33,-.48,.2,1.33])rod(pt(a,-.08,.8),pt(a,1.42,.8),.036*s,.036*s,timber,5);
  for(const side of [-1,1]){face(pt(-1.6,1.18,1.12*side),pt(1.6,1.18,1.12*side),pt(1.57,2.03,0),pt(-1.57,2.03,0),straw);
   for(let j=0;j<34;j++){const a=-1.55+j*.093;rod(pt(a,2.01,.05*side),pt(a+.035,1.14+random()*.08,side*(1.12+random()*.05)),.009*s,.014*s,j%4?straw:tile,3)}}
  rod(pt(-1.65,2.04,0),pt(1.65,2.04,0),.06*s,.06*s,timber,5);
  for(const a of [-1.06,-.92,-.78])rod(pt(a,.64,.80),pt(a,1.10,.80),.027*s,.027*s,tile,4);
  face(pt(.4,.65,.79),pt(.97,.65,.79),pt(.97,1.09,.79),pt(.4,1.09,.79),ink);
 }
 function jetty(x,z){
  const top=.72;for(let j=0;j<11;j++){const zz=z+j*.25;face([x-.62,top,zz],[x+.62,top,zz],[x+.62,top,zz+.225],[x-.62,top,zz+.225],j%2?timber:straw)}
  for(const dx of [-.48,.48])for(const dz of [0,1.2,2.5])rod([x+dx,-.45,z+dz],[x+dx,.9,z+dz],.07,.057,timber)
 }
 function skiff(x,z,s){
  const at=(a,b,c)=>[x+a*s,b*s,z+c*s],rim=[];
  for(let j=0;j<20;j++){const a=j*Math.PI/10,u=Math.cos(a);rim.push(at(u*1.48,.17+.19*Math.abs(u)**3,Math.sin(a)*.33))}
  for(let j=0;j<20;j++){tri(rim[j],rim[(j+1)%20],at(0,-.1,0),timber);tri(rim[(j+1)%20],rim[j],at(0,.09,0),[.46,.39,.25])}
  for(let k=0;k<8;k++){const a=k*Math.PI/8,b=(k+1)*Math.PI/8;
   const cover=(u,t)=>at(u,.23+.57*Math.sin(t),.34*Math.cos(t));
   face(cover(-.56,a),cover(.36,a),cover(.36,b),cover(-.56,b),k%2?straw:[.62,.554,.40])}
  rod(at(.4,.28,-.16),at(1.4,1.53,-.21),.025*s,.012*s,timber,4);
 }
 function riverGrove(x,y,z,s){
  const bark=[.28,.26,.216],base=[x,y-.08,z],fork=[x+.05*s,y+.72*s,z];
  rod(base,fork,.074*s,.047*s,bark,6);
  for(let j=0;j<7;j++){
   const a=j*2.4+random()*.34,l=(.37+random()*.44)*s,h=(.75+random()*.86)*s;
   const c=[x+Math.cos(a)*l,y+h,z+Math.sin(a)*l*.78];rod(fork,c,.038*s,.012*s,bark,5);
   for(let k=0;k<4;k++){
    const b=k*1.57+random(),rr=(.18+random()*.24)*s,px=c[0]+rr*Math.cos(b),pz=c[2]+rr*Math.sin(b),py=c[1]+s*.16*random();
    const t=random()*.14,col=[.31+t,.33+t,.267+t*.85],ring=[];
    for(let n=0;n<9;n++){const phi=n*.698,rad=rr*(.84+random()*.35);ring.push([px+rad*Math.cos(phi),py+s*.08*random(),pz+rad*Math.sin(phi)])}
    for(let n=0;n<9;n++){tri(ring[(n+1)%9],ring[n],[px+.08*s,py+rr*.62,pz],col);tri(ring[n],ring[(n+1)%9],[px,py-rr*.45,pz],col)}
   }
  }
 }
 function fuchunObjects(){
  for(const [x,z,s,a] of [[10,-11.1,1.18,.16],[15,-12.8,.80,-.25],[-22,-14,.66,.35],[33,-13,.87,.06]])cabin(x,z,s,a);
  jetty(10,shore(10)-.9);skiff(10.8,shore(10)+2.6,1.03);skiff(-10,3.5,.72);
  for(const [x,z,s] of [[6,-9,2.3],[13,-9.8,1.93],[-14,2.8,1.7],[-19,2.3,1.41],[21,.9,1.29],[30,-7.9,1.72],[-30,-13.2,1.62]])willow(x,Math.max(.01,fuchunHeight(x,z)),z,s);
  for(const [cx,cz,num] of [[6,-12,9],[17,-14,12],[-19,-13,9],[-32,-17,16],[28,-16,13],[-7,-18,6]]){
   for(let k=0;k<(detailed?num:Math.ceil(num/3));k++){const x=cx+(random()-.5)*5,z=cz+(random()-.5)*3.5;if(Math.hypot(x-10,z+11)<2.4)continue;riverGrove(x,fuchunHeight(x,z),z,.78+random()*.95)}
  }
  for(let j=0;j<(detailed?130:48);j++){const x=-41+random()*82,z=shore(x)-random()*7.5,y=fuchunHeight(x,z);if(y<.25||Math.abs(x-10)<4)continue;
   const h=.6+random()*1.16,c=[.31,.35,.244],a=[x,y-.07,z],b=[x+.11,y+h,z+.082];rod(a,b,.037,.017,c,4);
   for(let k=0;k<4;k++){const along=.30+.15*k,side=k%2?1:-1,xx=x+.11*along,yy=y+h*along;tri([xx,yy,z],[xx+.37*side,yy+.04,z+.08],[xx+.65*side,yy+.22,z+.1],c)}
  }
  for(let j=0;j<125;j++){const x=random()*72-36,z=shore(x)+.7+random()*5,y=fuchunHeight(x,z);if(y<-.15||y>.52)continue;
   rod([x,y,z],[x+.06,y+.43+random()*.35,z+.02],.016,.007,[.50,.46,.32],3)}
 }
 // A lobed granite outcrop. The changing centres and sloping shoulders produce
 // overhangs, which a single-valued elevation map cannot represent.
 function rock(x,y,z,rx,ry,rz,seed){
  const rings=[],sides=detailed?31:18,levels=detailed?18:10;
  for(let j=0;j<=levels;j++){
   const u=j/levels,cap=u>.79?Math.sqrt(Math.max(.0001,1-((u-.79)/.21)**2)):1;
   const skirt=1.40-.58*Math.min(u/.82,1),shift=Math.sin(u*4.9+seed)*rx*.14;
   const ring=[];for(let k=0;k<sides;k++){const a=k*Math.PI*2/sides;
    const theta=a+.13*Math.sin(u*6.2+seed)+.09*u,spurs=.16*Math.cos(theta*3+seed)+.085*Math.sin(theta*5.0+seed*2)+.059*Math.cos(theta*8.0-u*4.2);
    const split=.14*Math.abs(Math.sin(theta*3+u*1.8+seed));
    const radius=cap*skirt*(1+spurs-split+.055*Math.sin(u*15.1+theta*3));
    ring.push([x+shift+rx*radius*Math.cos(a),y+ry*(u+.055*Math.sin(a*2+seed)*cap*u),z+rz*radius*Math.sin(a)+rz*.11*Math.sin(u*4.8+seed)])
   }rings.push(ring)
  }
  const normals=rings.map((ring,j)=>ring.map((p,k)=>{
   const a=ring[(k+sides-1)%sides],b=ring[(k+1)%sides],c=rings[Math.max(0,j-1)][k],d=rings[Math.min(levels,j+1)][k];
   const du=b.map((v,i)=>v-a[i]),dv=d.map((v,i)=>v-c[i]);
   return normalize([dv[1]*du[2]-dv[2]*du[1],dv[2]*du[0]-dv[0]*du[2],dv[0]*du[1]-dv[1]*du[0]])
  }));
  function emit(j,k){const p=rings[j][k],n=normals[j][k],m=noise(p[0]*.6,p[2]*.7)*.15;
   vertex(p,[.475+m,.455+m,.376+m*.87],n,3)}
  for(let j=0;j<levels;j++)for(let k=0;k<sides;k++){
   const t=(k+1)%sides;emit(j,k);emit(j+1,k);emit(j+1,t);emit(j,k);emit(j+1,t);emit(j,t)
  }
 }
 function oldTree(x,y,z,s,twist){
  const bark=[.269,.244,.19],at=(a,b,c)=>[x+s*a,y+s*b,z+s*c];
  for(let j=0;j<8;j++){const a=j*2.399;rod(at(Math.cos(a)*.82,-.13,Math.sin(a)*.73),at(.02,.45,.02),.035*s,.15*s,bark,5)}
  const trunk=[at(0,0,0),at(-.18,.69,.02),at(.10,1.39,-.06),at(.58,1.80,.02),at(.43,2.32,.09),at(.71,2.75,.12)];
  for(let j=1;j<trunk.length;j++)rod(trunk[j-1],trunk[j],(.24-.036*(j-1))*s,(.24-.036*j)*s,bark,7);
  function branch(p,a,len,r,depth,rise){
   const bend=.3*Math.sin(a*2+depth);const mid=[p[0]+len*Math.cos(a)*.55,p[1]+len*rise*.28,p[2]+len*Math.sin(a)*.55];
   const q=[mid[0]+len*.45*Math.cos(a+bend),mid[1]+len*(rise*.72+.22),mid[2]+len*.45*Math.sin(a+bend)];
   rod(p,mid,r,r*.72,bark,5);rod(mid,q,r*.72,r*.47,bark,4);
   if(depth>0){branch(q,a+.39+random()*.68,len*.65,r*.52,depth-1,rise+.08);branch(mid,a-.6-random()*.7,len*.65,r*.48,depth-1,rise*.68)}
  }
  for(let k=0;k<6;k++)branch(trunk[1+k%5],twist+k*2.13,s*(1.04+.14*(k%3)),s*(.095-.006*k),detailed?3:2,.25+.11*(k%3))
 }
 const springPeaks=[
  [3,-31,6,13,5.1],[-.6,-28,4.8,11,4.2],[8,-30,4.5,10,4],[-12,-15,4.7,9,4.5],[15,-10,5.3,7.8,4.5],
  [-4,-20,3.4,8.4,4],[6,-15,3,5.7,3.9],[-19,-34,6,7,6.2],[19,-38,6,10,5]
 ];
 function springObjects(){
  for(const [x,z,rx,h,rz] of springPeaks){const base=springHeight(x,z)-2.5;
   rock(x,base,z,rx,h*1.60,rz,.9+x);
   rock(x-rx*.63,base-.35,z+rz*.45,rx*.64,h*1.06,rz*.72,2.5+x);
   rock(x+rx*.67,base-.3,z-rz*.26,rx*.59,h*1.27,rz*.64,1+x);
   oldTree(x+Math.sin(4.9+.9+x)*rx*.14,base+h*1.59,z+rz*.11*Math.sin(4.8+.9+x),.42,x);
  }
  for(const [x,z,rx,h,rz] of [[4,8,3.3,3.3,2.6],[7,6,2.3,3.8,2.2],[-8,5,3.5,3,2.3],[-7,-2,2.1,3.2,1.9],[6,-4,2.1,2.8,2.8],[-9,-12,2.1,2.4,2.1]]){
   const y=springHeight(x,z)-.85;rock(x,y,z,rx,h,rz,x*.72);oldTree(x+Math.sin(4.9+x*.72)*rx*.14,y+h-.24,z+rz*.11*Math.sin(4.8+x*.72),(x===4?1.62:1.04),x)
  }
  for(let k=0;k<48;k++){const z=-29+random()*49,x=brook(z)+(random()<.5?-1:1)*(2.1+random()*7),r=.3+random()*.88;rock(x,springHeight(x,z)-.30,z,r,r*(.58+random()),r*.78,k)}
  for(let k=0;k<25;k++){const z=-35+random()*44,x=brook(z)+(random()<.5?-1:1)*(5+random()*9);oldTree(x,springHeight(x,z),z,.33+random()*.44,k)}
  function ribbon(a,b,c,d,col){for(const p of [a,b,c,a,c,d])vertex(p,col,[0,.85,.45],4)}
  for(const [far,near,y] of [[-30,-16,6.8],[-16,-7,4.35],[-7,4,2.10],[4,20,.05]]){
   const width=.68;for(let z=far;z<near;z+=.5){
    const a=brook(z),b=brook(z+.5);ribbon([a-width,y,z],[a+width,y,z],[b+width,y,z+.5],[b-width,y,z+.5],[.67,.69,.62])}
   if(near===20)continue;
   const next=streamLevel(near+.1);
   for(let j=0;j<16;j++){const x=brook(near)+width*(j/8-1),w=width/8;
    ribbon([x,y,near],[x+w,y,near],[x+w+.07,next,near+.72],[x+.07,next,near+.72],j%4?[.79,.80,.715]:[.92,.91,.81])}
  }
 }
 function springPath(p){
  const z=18-33*p,x=brook(z)-.20;
  const smooth=t=>{t=sat(t);return t*t*(3-2*t)};
  const water=.05+2.05*smooth((5-z)/2)+2.25*smooth((-6-z)/2);
  return [x,water+2.12+3.2*p+5.5*p*p,z]
 }
 function fuchunPath(p){const x=-31+62*p;return [x,1.14+.1*Math.sin(p*6),shore(x)+6.9+1.5*Math.sin(p*7)]}
 return {fuchunHeight,springHeight,fuchunObjects,springObjects,fuchunPath,springPath,brook}
}
