import * as THREE from './vendor/three.module.min.js';

// Use the same relief for the visible mesh, water depth and walkable ground.
export function ridgeHeight(theme,x,y,z) {
  const {smoothstep, lerp} = THREE.MathUtils;
  const {sin,cos,exp} = Math;
  const fold = sin(1.7*x + .48*z + sin(z)) + .48*cos(3*x - .9*z);
  if (theme === 1) {
    const rear = smoothstep(-z,21,29) * smoothstep(y,5,11);
    return y + rear * (.58*fold + 2.9*exp(-((x+21)**2)/65) + 1.4*sin(.44*x+.18*z));
  }
  if (z < -30) {
    // Trace the offset summit and hanging right shoulder in the painting's projection.
    const u = .5 + x*52/((28-z)*26.8);
    const lobe = (c,r) => exp(-(((u-c)/r)**4));
    const top = .53 + Math.max(.29*lobe(.455,.094), .39*lobe(.538,.078), .34*lobe(.61,.071), .335*lobe(.727,.076));
    const depth = -z - 40 - 1.6*sin(24*u);
    const h = 16.5 + (39*top-16.75)*(28-z)/52 - .32*depth*depth + .58*fold;
    const weight = smoothstep(-z,31,36)*smoothstep(u,.31,.395)*(1-smoothstep(u,.77,.86));
    return lerp(y,Math.max(y,h),weight) + smoothstep(-z,30,35)*smoothstep(y,12,22)*.36*fold;
  }
  if (z > -10 || z < -18 || x < -5 || x > 1 || y < -.28) return y;
  const d=-z-10, axis=-1.96+.52*Math.sin(d*1.08);
  const bank=THREE.MathUtils.smoothstep(Math.abs(x-axis),.33,2.12);
  const end=THREE.MathUtils.smoothstep(d,4.8,8);
  return THREE.MathUtils.lerp(y,-.28,(1-bank)*(1-end)*THREE.MathUtils.smoothstep(d,0,.6));
}

// Batch the shore, brush and joinery separately so only the ground participates in foot rays.
export function rebuildBank(root, slot) {
  const fu = slot.cfg.id === 1;
  const { sin, cos, exp } = Math;
  let seed = 731;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const p = [], ink = [], brush = [], indices = [];
  function vertex(x,y,z,kind,shade) {
    p.push(x,y,z);
    ink.push(0.42,y/25,0.12,shade);
    brush.push(kind,shade,y);
  }
  function batch(name) {
    const g = new THREE.BufferGeometry();
    for (const [key,a,size] of [['position',p,3],['color',ink,4],['aBrush',brush,3]]) {
      g.setAttribute(key,new THREE.Float32BufferAttribute(a,size));
      a.length = 0;
    }
    g.setIndex(indices.slice()); indices.length = 0;
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g); mesh.name = name;
    root.add(mesh);
    return mesh;
  }
  for (const name of ['Gallery','Pines']) root.getObjectByName(name)?.removeFromParent();
  if (!fu) root.getObjectByName('Strata')?.removeFromParent();
  const hills = fu ? [
    [6.4,-12.46,2.45,1.26,.34],[4.1,-12.42,1.24,.82,.48],[8.66,-12.85,1.32,1.04,.62],
    [16.4,-13.85,2.6,1.16,1.12],[19.8,-13.27,1.86,.83,.88],[21.7,-13.92,1.46,.85,1.35]
  ] : [
    [-3.94,-9.76,1.24,1.16,.78],[-3.61,-8.69,.75,.68,.38],[-.74,-9.09,.64,.61,.36],
    [-.25,-10.45,1.04,.74,.74],[1.54,-10.09,.92,.74,.88],[3.27,-10.36,1.26,.96,1.25],
    [5.48,-10.38,1.58,1.1,1.15],[6.96,-10.14,.75,.58,.96]
  ];
  const ledges = [
    [-5.1,-10.89,1.48,1.41,1.35],[-3.96,-10.33,1.13,.85,.92],[-3.26,-11.7,1.19,1.06,1.24],
    [-.1,-11.64,1.37,1,1.18],[1.65,-11.35,1.52,1.27,1.42],[2.45,-10.04,1.16,.83,.92],
    [-2.87,-10.78,.75,.49,.58],[-2.47,-10.56,.42,.31,.36],[-2.09,-11.44,.37,.51,.42],
    [-.94,-10.92,.52,.58,.58],[-1.27,-10.59,.34,.32,.36],[-.78,-9.63,.55,.45,.44],
    [3.68,-11.32,1.89,1.69,1.68],[4.26,-9.84,1.12,1.04,1.12],[5.65,-10.45,1.57,1.41,1.38],
    [6.84,-10.94,1.07,1.3,1.52],[7.83,-10.33,1.09,.94,1.02],[6.5,-9.28,1.09,.69,.72]
  ];
  function height(x,z) {
    const ripple = sin(5*x+3*z)*.06 + sin(13*z-8*x)*.028 + cos(22*x+17*z)*.014;
    let y = 0;
    for (const [a,b,w,d,h] of hills) {
      const r = ((x-a+ripple)/w)**2 + ((z-b+ripple)/d)**2;
      y += h*exp(-r*(fu ? 1.15 : 1.48));
    }
    if (!fu) {
      // Round overlapping shoulders, with a recessed cleft behind the footbridge.
      for (const [a,b,w,d,h] of ledges) {
        const u=(x-a+.12*sin(2*z)+ripple)/w, v=(z-b+.12*sin(3*x)+ripple*.65)/d;
        const cap=h*Math.sqrt(Math.max(0,1-u*u-v*v));
        y=.5*(y+cap+Math.hypot(y-cap,.07));
      }
      return y*(1+.34*ripple)-.24;
    }
    return y*(1+ripple) - .24;
  }
  function patch(x,z,w,d) {
    const nx = Math.round(w*18), nz = Math.round(d*18);
    for (let j=0;j<=nz;j++) for (let i=0;i<=nx;i++) {
      const a=x+i/18,b=z+j/18,y=height(a,b),k=p.length/3;
      vertex(a,y,b,0,.76+.18*sin(a*4+b));
      if (!fu && i>=4 && j>=4) {
        const stride=nx+1, center=k-2*stride-2, c=3*center+1;
        const hollow=p[c-6]+p[c+6]+p[c-6*stride]+p[c+6*stride]-4*p[c];
        ink[center*4+3]=THREE.MathUtils.clamp(.81-hollow,.22,.98);
      }
      if(i&&j) indices.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1);
    }
  }
  if(fu) { patch(2,-15,9,5); patch(12,-16,13,5); }
  else patch(-6,-13,15,6);
  const bank=batch('NearBank');
  bank.userData.interactKind='terrain';
  slot.terrainMeshes.push(bank); slot.pickMeshes.push(bank);

  const box = new THREE.BoxGeometry(), stem = new THREE.CylinderGeometry(.55,1,1,6);
  const up = new THREE.Vector3(0,1,0), v = new THREE.Vector3();
  function part(g,center,size,q,kind) {
    const offset=p.length/3, shade=.53+.46*random();
    for(let i=0;i<g.attributes.position.count;i++) {
      v.fromBufferAttribute(g.attributes.position,i).multiply(size).applyQuaternion(q).add(center);
      vertex(v.x,v.y,v.z,kind,shade);
    }
    for(const i of g.index.array) indices.push(i+offset);
  }
  function limb(a,b,r) {
    const axis=b.clone().sub(a);
    part(stem,a.clone().lerp(b,.5),new THREE.Vector3(r,axis.length(),r),new THREE.Quaternion().setFromUnitVectors(up,axis.normalize()),1);
  }
  function trunk(points,h) {
    const path=new THREE.CatmullRomCurve3(points);
    const sides=10, steps=points.length*3;
    for(let i=0;i<=steps;i++) {
      const t=i/steps, c=path.getPoint(t), start=p.length/3;
      const width=h*(.003+.031*(1-t)+.014*exp(-t*21));
      for(let j=0;j<sides;j++) {
        const angle=j*2*Math.PI/sides+.46*sin(5*t);
        const r=width*(1+.096*sin(angle*4+t*8));
        vertex(c.x+r*cos(angle),c.y,c.z+r*sin(angle),1,.65+.23*cos(angle*3));
        if(i) {
          const a=start+j,b=start+(j+1)%sides;
          indices.push(a-sides,a,b,b,b-sides,a-sides);
        }
      }
    }
  }
  function pine(x,z,h,lean) {
    rootWash(x,z,h);
    let a=new THREE.Vector3(x,height(x,z)-.28,z);
    for(let k=0;k<4;k++) {
      const u=x+.052*h*cos(k*2.4),w=z+.052*h*sin(k*2.4);
      limb(a.clone().add(new THREE.Vector3(0,.16,0)),new THREE.Vector3(u,height(u,w)-.18,w),.012*h);
    }
    const points=[a];
    for(let i=1;i<=8;i++) {
      const b=a.clone().add(new THREE.Vector3(h*(lean+.04*sin(i*1.4+x)),h/8,h*.028*cos(i+x)));
      points.push(b); a=b;
      if(i<3) continue;
      const angle=i*2.4+x, reach=h*(.47-.05*i);
      const tip=b.clone().add(new THREE.Vector3(cos(angle)*reach,.06*h,sin(angle)*reach));
      limb(b,tip,h*.009);
      for(let k=0;k<7;k++) {
        const c=tip.clone().add(new THREE.Vector3(random()-.5,random()*.24,random()-.5).multiplyScalar(.29*h));
        limb(tip,c,h*.004);
        for(let m=0;m<28;m++) {
          const t=m*2.4,r=h*(.034+random()*.062),dx=r*cos(t),dz=r*sin(t),j=p.length/3;
          vertex(c.x-dz*.14,c.y,c.z+dx*.14,2,.7);
          vertex(c.x+dz*.14,c.y,c.z-dx*.14,2,.7);
          vertex(c.x+dx,c.y+h*(.01+.05*random()),c.z+dz,2,random());
          indices.push(j,j+1,j+2);
        }
      }
    }
    trunk(points,h);
  }
  // Darken the ground at each root, following the bank rather than projecting a flat disc.
  function rootWash(x,z,h) {
    const { position, color } = bank.geometry.attributes;
    const radius = .21*h;
    for(let i=0;i<position.count;i++) {
      const d=((position.getX(i)-x)**2+(position.getZ(i)-z)**2)/radius**2;
      if(d<1) color.setW(i,color.getW(i)*(1-.68*(1-d)**2));
    }
  }
  const trees=fu ? [[3.4,-12.4,1.68,-.023],[8.8,-12.8,2.45,.028],[9.3,-12.9,1.53,-.02],[15.7,-13.3,2.1,.04],[17.2,-13.8,1.62,-.032],[19.8,-13.2,2.53,.024],[20.5,-13.3,1.57,-.025]] : [[-4.13,-9.42,2.92,.03],[-3.68,-9.95,1.62,-.05],[.06,-10.27,1.78,.044],[2.85,-10,2.46,.035],[5.1,-9.8,2.97,-.04],[6.3,-10,1.92,.03]];
  // Hooked winter boughs: long rising forks taper into short downward tips.
  function claw(a,angle,slope,len,r,depth) {
    const bend=angle+random()-.5;
    const b=a.clone().add(new THREE.Vector3(cos(angle),slope,sin(angle)).multiplyScalar(len*.5));
    const c=b.clone().add(new THREE.Vector3(cos(bend),slope-.42,sin(bend)).multiplyScalar(len*.5));
    limb(a,b,r); limb(b,c,r*.73);
    if (!depth) return;
    claw(c,bend+.42,random()*.88-.28,len*.67,r*.6,depth-1);
    claw(b,angle-.92,random()*.85+.08,len*.7,r*.55,depth-1);
  }
  function winterTree(x,z,h,lean) {
    rootWash(x,z,h);
    let a=new THREE.Vector3(x,height(x,z)-.32,z);
    for(let k=0;k<4;k++) {
      const u=x+.045*h*cos(k*2.4),w=z+.045*h*sin(k*2.4);
      limb(a.clone().add(new THREE.Vector3(0,.16,0)),new THREE.Vector3(u,height(u,w)-.20,w),.010*h);
    }
    const points=[a];
    for(let i=0;i<10;i++) {
      const b=a.clone().add(new THREE.Vector3(lean+.041*sin(i*1.1+x),.1,.028*sin(i+x)).multiplyScalar(h));
      points.push(b);
      if(i>=3) claw(b,x+i*2.41,random()*.6+.32,h*(.285-.018*i),h*(.022-.0018*i),4);
      a=b;
    }
    trunk(points,h);
  }
  for(const [i,tree] of trees.entries()) {
    if(!fu && i%2===0) winterTree(...tree);
    else pine(...tree);
  }
  if(!fu) {
    winterTree(4.32,-9.61,1.62,-.055);
    winterTree(-1.14,-11.67,1.23,-.036);
    pine(1.84,-10.34,1.52,-.018);
    pine(4.83,-9.58,1.08,.021);
    winterTree(-2.98,-11.45,1.94,.048);
    pine(6.72,-10.82,1.38,-.018);
  }
  for(let i=0;i<1200;i++) {
    const [x,z,w,d]=hills[i%hills.length];
    const a=x+(random()-.5)*w*2,b=z+(random()-.5)*d*2,y=height(a,b);
    if(y<.026 || y>.38 || (fu && a>5 && a<7.7)) continue;
    for(let k=0;k<9;k++) {
      const j=p.length/3,t=random()*6.28,r=.025+random()*.11;
      const dx=r*cos(t),dz=r*sin(t),h=.04+random()*.14;
      vertex(a-.008,y-.026,b,5,.4);vertex(a+.008,y-.026,b,5,.5);
      vertex(a+.32*dx-.005,y+.64*h,b+.32*dz,5,.6);
      vertex(a+.32*dx+.005,y+.64*h,b+.32*dz,5,.7);
      vertex(a+dx,y+h,b+dz,5,.9);
      indices.push(j,j+1,j+2,j+2,j+1,j+3,j+2,j+3,j+4);
    }
  }
  batch('BankPines');
  /* v21: Removed incongruous white pergola in Fuchun (replaced by museum-grade Fuchun_WoodenPier)
     and removed duplicate white bridge in Zaochun (CreekBridgeBoat GLB already spans the creek cleanly). */
}
