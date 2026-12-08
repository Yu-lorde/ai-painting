function populateBanks({theme,river,height,noise,tri,face,rod,vertex,random}){
 const planks=[.384,.277,.177],linen=[.786,.729,.569],ink=[.238,.247,.203],tile=[.22,.294,.277];
 function figure(x,y,z,s,angler){
  const p=(a,b,c)=>[x+a*s,y+b*s,z+c*s];
  rod(p(0,0,0),p(0,.54,.02),.19*s,.105*s,angler?[.48,.421,.30]:[.51,.555,.445],9);
  rod(p(0,.54,.02),p(.025,.78,.01),.11*s,.12*s,linen,8);
  rod(p(.025,.76,.01),p(0,.85,-.01),.216*s,.04*s,angler?linen:ink,12);
  rod(p(.04,.47,.02),p(.26,.36,.08),.075*s,.033*s,planks);
  if(angler){rod(p(.22,.37,.08),p(1.04,1.39,.37),.021*s,.006*s,planks,4);
   rod(p(1.04,1.39,.37),p(1.16,-.12,.44),.005*s,.002*s,linen,3)}
 }
 function house(x,z,s,turn){
  const y=height(x,z),co=Math.cos(turn),si=Math.sin(turn);
  const p=(a,b,c)=>[x+(a*co-c*si)*s,y+b*s,z+(a*si+c*co)*s],wall=[.76,.705,.543];
  face(p(-1.5,-.45,.83),p(1.5,-.45,.83),p(1.5,1.17,.83),p(-1.5,1.17,.83),wall);
  for(const dx of [-1.5,1.5]){face(p(dx,-.5,.83),p(dx,-.5,-.83),p(dx,1.17,-.83),p(dx,1.17,.83),wall);tri(p(dx,1.17,-.83),p(dx,1.17,.83),p(dx,1.79,0),wall)}
  for(const q of [-1,-.35,.5]){face(p(q,.44,.844),p(q+.36,.44,.844),p(q+.36,.98,.844),p(q,.98,.844),ink);for(let k=1;k<4;k++)rod(p(q+k*.09,.44,.856),p(q+k*.09,.98,.856),.012*s,.012*s,planks,4)}
  for(const side of [-1,1]){const e=(x)=>1.10+.13*Math.abs(x/1.83)**4;
   for(let k=0;k<18;k++){const a=-1.83+k*.203,b=a+.203;
    face(p(a,e(a),side*1.12),p(b,e(b),side*1.12),p(b,1.43,side*.48),p(a,1.43,side*.48),tile);
    face(p(a,1.43,side*.48),p(b,1.43,side*.48),p(b,1.81,0),p(a,1.81,0),tile);
    rod(p(a,e(a),side*1.12),p(a,1.43,side*.48),.019*s,.022*s,[.374,.383,.302],4);
   }}
  rod(p(-1.88,1.82,0),p(1.88,1.82,0),.055*s,.055*s,ink);
 }
 if(theme===0){
  for(const [x,z,s,a] of [[7.2,-11,.79,-.30],[9.7,-12.3,.68,.04],[6.5,-15,.68,.2],[-6,-32,.64,-.35],[-7.8,-33.8,.72,-.12]])house(x,z,s,a);
  const cx=river(-27);figure(cx+1.9,2.02,-27,.81,false);figure(cx-2.4,2.02,-27,.67,false);
 }
 if(theme===1){figure(10.2,.74,-5.3,.87,true);
  for(let n=0;n<8;n++)rod([6+n*.125,.045,-.5],[6.03+n*.125,.055,1.92],.072,.059,planks,7);
  for(const z of [.03,1.52])rod([5.95,.11,z],[7,.11,z],.047,.043,ink,5);
  figure(6.5,.13,.69,.77,true);
 }
 if(theme===2){for(let j=0;j<40;j++){
  const z=7.8-j*.375,x=-5.7+1.12*Math.sin(j*.14),y=height(x,z)+.08,dx=.47+random()*.16;
  face([x-dx,y,z+.19],[x+dx,y+.02,z+.19],[x+dx*.85,y+.04,z-.20],[x-dx*.92,y+.01,z-.20],[.52,.49,.393]);
  face([x-dx,y-.15,z+.19],[x+dx,y-.15,z+.19],[x+dx,y+.02,z+.19],[x-dx,y,z+.19],[.407,.396,.316])
 }figure(-5.35,height(-5.35,-1.3)+.12,-1.3,1.01,false)}
 // The wings, body, neck and tail share the flock's motion in world space.
 for(let j=0;j<(theme===2?4:8);j++){
  const x=-10+j*.93,z=-12+Math.abs(j-3)*1.05,y=theme===2?19+j*.23:6.8+j*.18,s=.47+random()*.17;
  const at=(a,b,c)=>[x+a*s,y+b*s,z+c*s];
  const wing=(a,b,c,color,flap)=>{for(const p of [a,b,c])vertex(at(...p),color,[p[1],flap?Math.abs(p[0]):0,0],7)};
  const white=[.9,.889,.765],tip=[.25,.27,.219];
  for(const side of [-1,1]){wing([0,0,0],[side*.69,.19,-.07],[side*.52,.08,.27],white,true);
   wing([side*.69,.19,-.07],[side*1.22,.24,.16],[side*.52,.08,.27],tip,true)}
  wing([-.1,.03,.17],[.1,.03,.17],[0,.045,-.67],white,false);wing([-.07,0,.11],[.07,0,.11],[0,-.03,.6],tip,false)
 }
}
