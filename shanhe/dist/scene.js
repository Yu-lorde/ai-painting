/* A bent silk scroll and turned wooden rollers, projected in perspective. */
function makeExhibit(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
 const fallback=document.getElementById('fallback');
 if(!gl||location.protocol==='file:')return silkFallback()
 const vs=`attribute vec3 pos;attribute vec2 uv;attribute float material;uniform mediump float upright;uniform vec2 angles;uniform vec2 scale;varying vec2 vuv;varying float mat;varying float depth;
 void main(){vec3 p=pos;if(upright>.5)p=vec3(-p.y,p.x*.64,p.z);float a=angles.x,b=angles.y;
 p=vec3(p.x*cos(a)+p.z*sin(a),p.y,-p.x*sin(a)+p.z*cos(a));
 p=vec3(p.x,p.y*cos(b)-p.z*sin(b),p.y*sin(b)+p.z*cos(b));
 float r=.108;p.xy=mat2(cos(r),sin(r),-sin(r),cos(r))*p.xy;
 float w=8.-p.z;gl_Position=vec4(p.xy*scale*8.,-p.z*.2,w);vuv=uv;mat=material;depth=pos.z;}`;
 const fs=`precision mediump float;varying vec2 vuv;varying float mat;varying float depth;uniform sampler2D painting;uniform mediump float upright;
 void main(){float u=vuv.x,v=vuv.y;vec3 c;
 if(mat<.5){float e=min(v,1.-v);float side=min(u,1.-u);
 if(e<.056||side<.024){float weave=sin(u*1200.)*sin(v*450.);float vine=sin(u*300.+2.*sin(v*140.))*sin(v*130.);c=vec3(.68,.62,.45)+weave*.024+smoothstep(.34,.72,vine)*.055;
 if(abs(e-.046)<.0027||abs(side-.021)<.0018)c=vec3(.50,.43,.30);
 }else{vec2 coords=(vuv-vec2(.024,.056))/vec2(.952,.888);if(upright>.5)coords=vec2(coords.y,1.-coords.x);c=texture2D(painting,coords).rgb;}
 c*=.91+.095*cos(u*7.2-.8)+.055*sin(u*13.5)+.025*v;
 }else{float lighting=.44+.55*max(0.,cos(u*6.283-1.2));float grain=.035*sin(v*101.+2.*sin(u*45.));c=(mat<1.5?vec3(.43,.25,.12):mat<2.5?vec3(.78,.65,.39):vec3(.19,.115,.071))*(lighting+grain)+.15*pow(max(0.,cos(u*6.283-1.1)),16.);}
 gl_FragColor=vec4(c,1.);}`;
 function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const vertices=[];function quad(a,b,c,d){vertices.push(...a,...b,...c,...a,...c,...d)}
 const curve=u=>.24*Math.sin(u*6.8-.5)+.073*Math.sin(u*13.);
 const surface=(u,v)=>[(u-.5)*4.75,(.5-v)*1.98,curve(u),u,v,0];
 for(let i=0;i<150;i++){let u=i/150,n=(i+1)/150;quad(surface(u,0),surface(n,0),surface(n,1),surface(u,1))}
 // Each change of radius is a shoulder or a rim on the scroll handle.
 const profile=[[-1.21,0,3],[-1.21,.092,3],[-1.19,.097,3],[-1.16,.09,1],[-1.155,.094,2],[-1.14,.094,2],[-1.135,.077,1],[-1.04,.077,1],[-1.03,.104,2],[-1.006,.108,2],[-1.,.095,1],[1.,.095,1],[1.006,.108,2],[1.03,.104,2],[1.04,.077,1],[1.135,.077,1],[1.14,.094,2],[1.155,.094,2],[1.16,.09,1],[1.19,.097,3],[1.21,.092,3],[1.21,0,3]];
 for(const end of [0,1]){for(let j=1;j<profile.length;j++){const m=profile[j][2];const point=(k,t)=>{const [y,r]=profile[k];return [(end-.5)*4.75+r*Math.sin(t*2*Math.PI),y,curve(end)+r*Math.cos(t*2*Math.PI),t,(y+1.21)/2.42,m]};for(let i=0;i<48;i++)quad(point(j-1,i/48),point(j-1,(i+1)/48),point(j,(i+1)/48),point(j,i/48))}}
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
 for(const [key,size,offset] of [['pos',3,0],['uv',2,12],['material',1,20]]){const loc=gl.getAttribLocation(program,key);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,24,offset)}
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
 const scale=gl.getUniformLocation(program,'scale'),ang=gl.getUniformLocation(program,'angles');gl.enable(gl.DEPTH_TEST);
 let yaw=-.19,pitch=.15,targetYaw=yaw,targetPitch=pitch,grab=null,ready=false,version=0,vertical=false;
 canvas.onpointerdown=e=>{grab=[e.clientX,e.clientY,targetYaw,targetPitch];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(grab){targetYaw=Math.max(-.75,Math.min(.7,grab[2]+(e.clientX-grab[0])*.005));targetPitch=Math.max(-.45,Math.min(.55,grab[3]-(e.clientY-grab[1])*.004))}};
 canvas.onpointerup=canvas.onpointercancel=()=>{grab=null};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(t){requestAnimationFrame(draw);if(!ready||document.hidden||document.getElementById('tour').open)return;
 const ratio=Math.min(devicePixelRatio,2),w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);if(!w||!h)return;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
 const k=Math.min(w/5.52,h/(vertical?3.9:3.06));gl.uniform2f(scale,2*k/w,2*k/h);yaw+=(targetYaw-yaw)*.06;pitch+=(targetPitch-pitch)*.06;gl.uniform2f(ang,yaw+(reduced.matches?0:.032*Math.sin(t*.00031)),pitch);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,vertices.length/6)}
 requestAnimationFrame(draw);
 return (url,focus=.5,portrait=false)=>{const ticket=++version,img=new Image();img.onload=()=>{if(ticket!==version)return;const frame=document.createElement('canvas');frame.width=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE));vertical=portrait;gl.uniform1f(gl.getUniformLocation(program,'upright'),portrait?1:0);const aspect=portrait?.69:2.5;if(portrait)frame.width=1000;frame.height=Math.round(frame.width/aspect);const iw=img.naturalWidth,ih=img.naturalHeight,sw=Math.min(iw,ih*aspect),sh=sw/aspect;frame.getContext('2d').drawImage(img,(iw-sw)*focus,(ih-sh)*.45,sw,sh,0,0,frame.width,frame.height);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,frame);ready=true;targetYaw=-.19;targetPitch=.15};img.src=url}
}
function silkFallback(){
 const frame=document.getElementById('fallback');frame.hidden=false;frame.replaceChildren();const paper=document.createElement('div');paper.className='paper';frame.append(paper);
 const rollLeft=document.createElement('div'),rollRight=document.createElement('div');rollLeft.className='roller left';rollRight.className='roller right';paper.append(rollLeft,rollRight);
 const strips=[];for(let i=0;i<56;i++){const strip=document.createElement('span');strip.className='strip';paper.append(strip);strips.push(strip)}
 const stage=frame.parentElement;let x=-13,y=8,down=null,art=null,focus=.5,vertical=false,rev=0;
 const bend=u=>Math.sin(u*6.4-.4)*.046+.012*Math.sin(u*12);
 function layout(){if(!art)return;const w=paper.clientWidth,h=paper.clientHeight,k=Math.max(w/art.width,h/art.height),iw=art.width*k,ih=art.height*k;
 strips.forEach((s,i)=>{const u=i/strips.length,v=(i+1)/strips.length,z=bend(u)*w,dz=(bend(v)-bend(u))*w,dx=w/strips.length;
 s.style.left=(u*w)+'px';s.style.width=(Math.hypot(dx,dz)+.85)+'px';s.style.transform='translateZ('+z+'px) rotateY('+(-Math.atan2(dz,dx))+'rad)';s.style.backgroundSize=iw+'px '+ih+'px';s.style.backgroundPosition=((w-iw)*focus-u*w)+'px '+(h-ih)*.4+'px';s.style.filter='brightness('+(1+.09*Math.cos(u*6.4)+.035*Math.sin(u*14))+')'});
 rollLeft.style.transform='translateZ('+bend(0)*w+'px)';rollRight.style.transform='translateZ('+bend(1)*w+'px)';paper.style.transform='rotateZ(-6deg) rotateX('+y+'deg) rotateY('+x+'deg)'}
 new ResizeObserver(layout).observe(paper);stage.onpointerdown=e=>{down=[e.clientX,e.clientY,x,y];stage.setPointerCapture(e.pointerId)};stage.onpointermove=e=>{if(!down)return;x=Math.max(-42,Math.min(40,down[2]+(e.clientX-down[0])*.15));y=Math.max(-23,Math.min(30,down[3]-(e.clientY-down[1])*.13));layout()};stage.onpointerup=stage.onpointercancel=()=>down=null;
 return(url,f=.5,v=false)=>{const id=++rev,img=new Image();img.onload=()=>{if(id!==rev)return;art=img;focus=f;vertical=v;frame.classList.toggle('vertical',vertical);strips.forEach(s=>s.style.backgroundImage='url("'+url+'")');layout()};img.src=url}
}
