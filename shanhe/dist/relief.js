function createRelief(canvas,markers,onSite){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
 const ctx=gl?null:canvas.getContext('2d');
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x)),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
 let program,buffer,texture,loc={},att=[],index=0,grid,meta,guide,verts,soft=[],total=0,angle=-.16,elevation=.55,zoom=1,grab=null,dirty=true,buttons=[],serial=0;
 if(gl){
  const vs='attribute vec3 pos,normal,color;attribute vec2 uv;attribute float face;uniform vec3 eye,right,up,forward;uniform vec2 lens;varying vec3 col,n;varying vec2 coords;varying float mat;void main(){vec3 d=pos-eye;float z=dot(d,forward);gl_Position=vec4(dot(d,right)/lens.x,dot(d,up)/lens.y,z*1.002-.12,z);n=normal;col=color;coords=uv;mat=face;}';
  const fs='precision mediump float;uniform sampler2D tex;varying vec3 col,n;varying vec2 coords;varying float mat;void main(){vec3 normal=normalize(n);float light=dot(normal,normalize(vec3(-.52,.82,.36)));vec3 c=col;if(mat<.5){c=texture2D(tex,coords).rgb;c*=.78+.36*light;c=mix(vec3(dot(c,vec3(.28,.58,.14))),c,1.20);c=pow(c,vec3(.94));}else{c*=.75+.24*light;}gl_FragColor=vec4(c,1.);}';
  program=gl.createProgram();for(const [kind,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const sh=gl.createShader(kind);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(program,sh)}
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  for(const name of ['eye','right','up','forward','lens'])loc[name]=gl.getUniformLocation(program,name);
  att=['pos','normal','color','uv','face'].map(n=>gl.getAttribLocation(program,n));
  buffer=gl.createBuffer();texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  for(const c of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,c,gl.CLAMP_TO_EDGE);
  for(const c of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,c,gl.LINEAR);
 }
 function position(u,v){
  const gx=clamp(u,0,1)*(meta.nx-1),gy=clamp(v,0,1)*(meta.ny-1),x=Math.floor(gx),y=Math.floor(gy);
  const h=(i,j)=>grid[(Math.min(j,meta.ny-1)*meta.nx+Math.min(i,meta.nx-1))*4+3]/255;
  const t=gx-x,s=gy-y,a=h(x,y)*(1-t)+h(x+1,y)*t,b=h(x,y+1)*(1-t)+h(x+1,y+1)*t;
  return [(u-.5)*guide.width,(a*(1-s)+b*s)*guide.vertical,(v-.5)*guide.depth]
 }
 function build(){
  verts=[];soft=[];const step=gl?1:2;
  function leaf(p,n,c,u,v,m){return [...p,...n,...c,u,v,m]}
  function triangle(a,b,c){if(gl){verts.push(...a,...b,...c);return}
   const nn=a.slice(3,6),light=.81+.29*dot(nn,[-.52,.82,.36]),color=a.slice(6,9).map((x,j)=>Math.round(clamp((x+b[j+6]+c[j+6])/3*light,0,1)*255));soft.push([a.slice(0,3),b.slice(0,3),c.slice(0,3),'rgb('+color.join(',')+')'])}
  const rows=[];for(let y=0;y<meta.ny;y+=step){const row=[];for(let x=0;x<meta.nx;x+=step){const u=x/(meta.nx-1),v=y/(meta.ny-1),q=(y*meta.nx+x)*4;
   const n=unit(cross(sub(position(u,v+.007),position(u,v-.007)),sub(position(u+.006,v),position(u-.006,v))));
   row.push(leaf(position(u,v),n,[grid[q]/255,grid[q+1]/255,grid[q+2]/255],u,v,0))}rows.push(row)}
  for(let j=1;j<rows.length;j++)for(let k=1;k<rows[j].length;k++){let a=rows[j-1][k-1],b=rows[j][k-1],c=rows[j][k],d=rows[j-1][k];triangle(a,b,c);triangle(a,c,d)}
  const boundary=[...rows[0],...rows.slice(1).map(r=>r.at(-1)),...rows.at(-1).slice(0,-1).reverse(),...rows.slice(1,-1).reverse().map(r=>r[0])];
  const bronze=[.45,.36,.22],edge=[.22,.253,.219],silk=[.61,.54,.37],gold=[.75,.65,.41],tier=[[0,0,silk],[-.10,.003,gold],[-.14,0,bronze],[-.32,-.003,edge],[-.36,-.008,gold],[-.39,-.014,edge]];
  for(let j=0;j<boundary.length;j++){const a=boundary[j],b=boundary[(j+1)%boundary.length],normal=unit([b[2]-a[2],0,a[0]-b[0]]);
   const pl=(p,level,c)=>{const [y,d]=level;return leaf([p[0]*(1+d),y,p[2]*(1+d)],normal,c,0,0,1)};
   let prev=[a[1],0],prevB=[b[1],0];for(const level of tier){const c=level[2],a1=pl(a,prev,c),b1=pl(b,prevB,c),a2=pl(a,level,c),b2=pl(b,level,c);triangle(a1,a2,b2);triangle(a1,b2,b1);prev=prevB=level}
  }
  if(gl){total=verts.length/12;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);verts=[]}
 }
 function select(i){
  index=i;guide=fieldGuides[i];meta=reliefAssets[i];grid=Uint8Array.from(atob(meta.grid),s=>s.charCodeAt(0));angle=[-.16,-.19,.22][i];elevation=[.63,.68,.67][i];zoom=1;build();
  buttons=guide.sites.map((s,j)=>{const b=document.createElement('button');b.type='button';b.className='atlaspin';b.innerHTML='<i></i><span></span>';b.lastChild.textContent=s.name;b.setAttribute('aria-label','赏析'+s.name);b.onclick=()=>onSite(j);return b});markers.replaceChildren(...buttons);
  const version=++serial;if(gl){const img=new Image();img.onload=()=>{if(version!==serial)return;gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);dirty=true};img.src='data:image/jpeg;base64,'+meta.texture}
  dirty=true
 }
 function render(){requestAnimationFrame(render);if(!guide||!dirty||!canvas.clientWidth||document.querySelector('.stage.inside'))return;dirty=false;
  const cw=canvas.clientWidth,ch=canvas.clientHeight,dpr=gl?Math.min(2,devicePixelRatio):1,w=Math.round(cw*dpr),h=Math.round(ch*dpr);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}const aspect=w/h,ly=.33;
  const distance=Math.max(guide.width*.61/aspect/ly,guide.width*.39/ly,10.6)/zoom;
  const target=[0,guide.vertical*.23,0],eye=[distance*Math.sin(angle)*Math.cos(elevation),target[1]+distance*Math.sin(elevation),distance*Math.cos(angle)*Math.cos(elevation)];
  const f=unit(sub(target,eye)),r=unit(cross(f,[0,1,0])),up=cross(r,f);
  function project(p){const d=sub(p,eye),z=dot(d,f);return [(dot(d,r)/(ly*aspect*z)+1)*w/2,(1-dot(d,up)/(ly*z))*h/2,z]}
  if(gl){gl.useProgram(program);gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3fv(loc.eye,eye);gl.uniform3fv(loc.right,r);gl.uniform3fv(loc.up,up);gl.uniform3fv(loc.forward,f);gl.uniform2f(loc.lens,ly*aspect,ly);
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bindTexture(gl.TEXTURE_2D,texture);[3,3,3,2,1].forEach((v,i)=>{gl.enableVertexAttribArray(att[i]);gl.vertexAttribPointer(att[i],v,gl.FLOAT,false,48,[0,12,24,36,44][i])});gl.drawArrays(gl.TRIANGLES,0,total)
  }else{ctx.clearRect(0,0,w,h);const triangles=soft.map(t=>{const a=project(t[0]),b=project(t[1]),c=project(t[2]);return [a[2]+b[2]+c[2],a,b,c,t[3]]});triangles.sort((a,b)=>b[0]-a[0]);ctx.lineWidth=.55;for(const [,a,b,c,col] of triangles){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath();ctx.fillStyle=ctx.strokeStyle=col;ctx.fill();ctx.stroke()}}
  const used=[];buttons.forEach((b,i)=>{const s=guide.sites[i],p=project(position(s.u,s.v));const x=p[0]/dpr,y=p[1]/dpr;const hide=x<8||x>cw-33||y<21||y>ch-9||used.some(q=>Math.abs(q[0]-x)<95&&Math.abs(q[1]-y)<33);b.hidden=hide;if(!hide)used.push([x,y]);b.style.left=x+'px';b.style.top=y+'px'})
 }
 canvas.onpointerdown=e=>{grab=[e.clientX,e.clientY,angle,elevation];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(grab){angle=grab[2]-(e.clientX-grab[0])*.007;elevation=clamp(grab[3]+(e.clientY-grab[1])*.005,.22,1.33);dirty=true}};
 canvas.onpointerup=canvas.onpointercancel=()=>grab=null;
 canvas.onwheel=e=>{if(!e.ctrlKey&&!canvas.matches(':focus')&&canvas.clientWidth<600)return;e.preventDefault();zoom=clamp(zoom-e.deltaY*.0008,.72,1.62);dirty=true};
 canvas.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(e.key))return;e.preventDefault();if(e.key==='Home'){angle=-.16;zoom=1;elevation=.63}else if(e.key==='ArrowLeft')angle-=.14;else if(e.key==='ArrowRight')angle+=.14;else if(e.key==='ArrowUp')elevation=clamp(elevation+.08,.22,1.33);else if(e.key==='ArrowDown')elevation=clamp(elevation-.08,.22,1.33);else zoom=clamp(zoom+(e.key==='+'?.1:-.1),.72,1.62);dirty=true};
 new ResizeObserver(()=>dirty=true).observe(canvas);requestAnimationFrame(render);return {select,refresh(){dirty=true}}
}
