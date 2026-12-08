const $=id=>document.getElementById(id),tour=$('tour'),directory=$('directory'),detail=$('detail'),position=$('position');
let selected=0,landscape=null;
const stage=document.querySelector('.stage'), lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
const routes=[
 {name:'沿江游线',enter:'入山游历',back:'回到舟上',forward:'面向航道',travel:'行舟',stops:['江口启舟','石拱过江','青峰望阁','远岫收烟'],at:[0,.10,.24,.63]},
 {name:'横览富春',enter:'泛舟富春',back:'回到水面',forward:'回望江岸',travel:'横游',stops:['远汀起渡','疏柳沙洲','临水草堂','竹岸收舟'],at:[0,.18,.57,.82]},
 {name:'循涧登高',enter:'循涧登山',back:'回到山径',forward:'仰望前山',travel:'登临',stops:['古木盘根','溪瀑石阶','云腰回望','主峰在前'],at:[0,.23,.54,.79]}
];
let relief=null,activeSite=0,worldState=null,seen=new Set();
function travelUpdate(p,active){$('routePosition').value=Math.round(p*1000);$('sail').textContent=active?'暂停导览':'随卷导览'}
try{landscape=buildLandscape($('land'),travelUpdate,worldUpdate)}catch(error){console.warn(error);$('enter').hidden=true}
try{relief=createRelief($('relief'),$('atlaspins'),openSite)}catch(error){console.warn(error);document.querySelector('.relief-room').classList.add('plain')}
const path=w=>'art/'+w.file+'.webp';
function card(w,i){
 const b=document.createElement('button');b.className='work';const im=new Image();im.src=path(w);im.alt='';im.style.objectPosition=(w.focus*100)+'% center';
 const caption=document.createElement('span'),title=document.createElement('strong'),by=document.createElement('small');title.textContent=w.title;by.textContent=w.era+' · '+w.author;caption.append(title,by);b.append(im,caption);b.onclick=()=>{select(i);if(directory.open)directory.close()};return b
}
for(const key of ['shelf','list'])works.forEach((w,i)=>$(key).append(card(w,i)));
function select(i){selected=i;stage.dataset.painting=works[i].file;
 if(location.hash!=='#'+works[i].file){try{history.replaceState(null,'','#'+works[i].file)}catch{}}
 const w=works[i];$('title').textContent=w.title;$('author').textContent=w.era+'　·　'+w.author;$('poem').textContent=w.poem;$('enter').lastChild.textContent='入画寻览';$('count').textContent=String(i+1).padStart(2,'0')+' / 03';stage.style.setProperty('--original','url('+path(w)+')');document.querySelectorAll('.work').forEach((b,k)=>b.setAttribute('aria-current',k%3===i));landscape?.select(i);relief?.select(i);$('caption').textContent='拖动转山　/　点签赏画';
 if(!relief){$('atlaspins').replaceChildren(...fieldGuides[i].sites.map((site,j)=>{const b=document.createElement('button');b.textContent=site.name;b.onclick=()=>openSite(j);return b}))}
}
function selectFromAddress(){const i=works.findIndex(w=>'#'+w.file===location.hash);select(i<0?0:i)}
selectFromAddress();
window.addEventListener('hashchange',()=>{if(tour.open)tour.close();if(stage.classList.contains('inside'))leaveScene();selectFromAddress()});
$('catalog').onclick=()=>directory.showModal();directory.querySelector('.close').onclick=()=>directory.close();directory.addEventListener('click',e=>{if(e.target===directory){const r=directory.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)directory.close()}});
let audioContext,gain,playingAudio=false;
$('audio').onclick=async()=>{try{if(!audioContext){
 audioContext=new AudioContext();gain=audioContext.createGain();gain.gain.value=0;gain.connect(audioContext.destination);
 const length=audioContext.sampleRate*5,buffer=audioContext.createBuffer(1,length,audioContext.sampleRate),data=buffer.getChannelData(0);let last=0;for(let i=0;i<length;i++){last=(last+.06*(Math.random()*2-1))/1.06;data[i]=last*3}const noise=audioContext.createBufferSource();noise.buffer=buffer;noise.loop=true;const f=audioContext.createBiquadFilter();f.type='lowpass';f.frequency.value=800;noise.connect(f).connect(gain);noise.start()}
 await audioContext.resume();playingAudio=!playingAudio;gain.gain.setTargetAtTime(playingAudio?.36:0,audioContext.currentTime,.28);$('audio').setAttribute('aria-pressed',playingAudio);$('audio').setAttribute('aria-label',playingAudio?'关闭环境声':'开启环境声');$('soundtext').textContent=playingAudio?'风声':'静音'
 }catch{$('soundtext').textContent='声音不可用'}};
let zoom=1,pos=.92,cross=.5,auto=false,sign=-1,prevTime=0,frame=0,drag=null,dw=0,dh=0;
function paint(){if(!detail.naturalWidth||!tour.open)return;const vw=tour.clientWidth,vh=tour.clientHeight,iw=detail.naturalWidth,ih=detail.naturalHeight;
 const s=Math.max(vw/iw,vh/ih)*zoom;dw=s*iw;dh=s*ih;const vert=works[selected].vertical;
 detail.style.width=dw+'px';detail.style.height=dh+'px';detail.style.top='0';detail.style.transform='translate3d('+((vw-dw)*(vert?cross:pos))+'px,'+((vh-dh)*(vert?pos:cross))+'px,0)';position.value=Math.round(pos*1000);
 $('plus').disabled=zoom>=4;$('minus').disabled=zoom<=1
}
function playback(v){auto=v;$('play').textContent=v?'暂停巡游':'自动巡游';$('play').setAttribute('aria-pressed',v)}
function tick(now){if(!tour.open)return;if(auto&&!document.hidden){const dt=Math.min(50,now-prevTime);pos+=sign*dt*.000014;if(pos<=0||pos>=1){pos=Math.max(0,Math.min(1,pos));sign=-sign}paint()}prevTime=now;frame=requestAnimationFrame(tick)}
$('original').onclick=()=>{const w=works[selected];pos=.94;cross=.5;zoom=1.13;sign=-1;detail.alt=w.title+'画作细节';detail.onload=paint;detail.src=path(w);$('viewtitle').textContent=w.title;$('spot').textContent=w.spot;$('reading').textContent=w.reading;$('note').hidden=true;$('note').replaceChildren();const n=document.createElement('strong');n.textContent=w.title+(w.file==='fuchun'?' · 无用师卷':'');const a=document.createElement('a');a.href=w.source;a.target='_blank';a.rel='noopener';a.textContent='图像来源';$('note').append(n,document.createElement('br'),w.era+' · '+w.author+'　'+w.medium,document.createElement('br'),w.museum+'藏',document.createElement('br'),a);
 tour.showModal();document.body.style.overflow='hidden';paint();playback(!matchMedia('(prefers-reduced-motion: reduce)').matches);prevTime=performance.now();frame=requestAnimationFrame(tick)};
$('exit').onclick=()=>tour.close();tour.addEventListener('close',()=>{cancelAnimationFrame(frame);document.body.style.overflow=stage.classList.contains('inside')?'hidden':'';drag=null});$('info').onclick=()=>$('note').hidden=!$('note').hidden;
$('play').onclick=()=>playback(!auto);position.oninput=()=>{playback(false);pos=Number(position.value)/1000;paint()};
function magnify(f){zoom=Math.max(1,Math.min(4,zoom*f));paint()}$('plus').onclick=()=>magnify(1.25);$('minus').onclick=()=>magnify(.8);
const viewer=tour.firstElementChild;viewer.onwheel=e=>{if(e.target.closest('button,input,aside'))return;e.preventDefault();magnify(e.deltaY<0?1.08:1/1.08)};
viewer.onpointerdown=e=>{if(e.target.closest('button,input,label,aside,a'))return;playback(false);drag=[e.clientX,e.clientY,pos,cross];viewer.setPointerCapture(e.pointerId)};
viewer.onpointermove=e=>{if(!drag)return;const dx=(e.clientX-drag[0])/Math.max(1,dw-tour.clientWidth),dy=(e.clientY-drag[1])/Math.max(1,dh-tour.clientHeight);const v=works[selected].vertical;pos=Math.max(0,Math.min(1,drag[2]-(v?dy:dx)));cross=Math.max(0,Math.min(1,drag[3]-(v?dx:dy)));paint()};viewer.onpointerup=viewer.onpointercancel=()=>drag=null;
window.addEventListener('resize',paint);

function leaveScene(){stage.classList.remove('inside');$('journey').hidden=true;$('mapPanel').hidden=true;document.body.style.overflow='';landscape?.exit();relief?.refresh();$('enter').focus({preventScroll:true})}
function enterWorld(site=null){if(!landscape)return;if(!stage.classList.contains('inside')){
 stage.classList.add('inside');$('journey').hidden=false;document.body.style.overflow='hidden';$('journeyTitle').textContent=works[selected].title;
 const sites=fieldGuides[selected].sites;
 $('worldpins').replaceChildren(...sites.map((p,i)=>{const b=document.createElement('button');b.className='worldpin';b.textContent=p.name;b.onclick=()=>openSite(i);b.hidden=true;return b}));
 $('mapList').replaceChildren(...sites.map((p,i)=>{const b=document.createElement('button');b.textContent=p.name;b.onclick=()=>{landscape.inspect(i);$('mapPanel').hidden=true};return b}));
 landscape.enter()}if(site!==null)landscape.inspect(site)}
function openSite(i){activeSite=i;const g=fieldGuides[selected],site=g.sites[i],im=reliefAssets[selected],img=new Image();seen.add(selected+'-'+i);
 $('siteName').textContent=site.name;$('siteBy').textContent=works[selected].title+'　/　原作局部';$('siteText').textContent=site.text;$('visitSite').textContent=site.action;$('visitSite').hidden=!landscape;
 const box=$('studyImage');box.replaceChildren(img);img.alt=site.name+'所在的原画局部';img.onload=()=>{if(!img.isConnected)return;const scale=Math.max(box.clientWidth/img.naturalWidth,box.clientHeight/(img.naturalHeight*site.patch));const w=img.naturalWidth*scale,h=img.naturalHeight*scale;img.style.width=w+'px';img.style.height=h+'px';img.style.left=Math.min(0,Math.max(box.clientWidth-w,box.clientWidth*.5-w*site.u))+'px';img.style.top=Math.min(0,Math.max(box.clientHeight-h,box.clientHeight*.5-h*site.v))+'px'};img.src='data:image/jpeg;base64,'+im.texture;
 if(!$('siteDetail').open)$('siteDetail').showModal()}
$('siteClose').onclick=()=>$('siteDetail').close();$('nextSite').onclick=()=>openSite((activeSite+1)%5);$('visitSite').onclick=()=>{$('siteDetail').close();enterWorld(activeSite)};
function worldUpdate(state){worldState=state;const mode=state.mode,guide=mode==='guide',sites=fieldGuides[selected].sites;
 $('waypoint').textContent=mode==='site'?sites[state.site].name:guide?routes[selected].name:'自由寻览';$('sail').textContent=guide&&state.running?'暂停导览':guide?'继续导览':'随卷导览';$('freeBtn').hidden=mode==='free';$('routeBar').hidden=!guide;
 $('navhint').textContent=mode==='site'?'拖动绕景 · 滚轮推近':matchMedia('(pointer:coarse)').matches?'摇杆移动 · 拖动画面环顾':'WASD 移动 · Q / E 升降 · 双击地面前往';
 const labels=[];[...$('worldpins').children].forEach((b,i)=>{const p=state.pins[i];const show=p&&p[0]>.06&&p[0]<.88&&p[1]>.17&&p[1]<.76&&p[2]<48&&!labels.some(q=>Math.abs(q[0]-p[0])*innerWidth<90&&Math.abs(q[1]-p[1])*innerHeight<36);
 b.hidden=!show;if(show){labels.push(p);b.style.left=p[0]*100+'%';b.style.top=p[1]*100+'%'}});
 if(!$('mapPanel').hidden)paintMap()}
function paintMap(){if(!worldState)return;const map=$('map'),c=map.getContext('2d'),w=map.width,h=map.height;c.drawImage(landscape.terrainMap(),0,0,w,h);
 const xy=(x,z)=>[(x+41)/82*w,(z+60)/84*h];fieldGuides[selected].sites.forEach((s,i)=>{const [x,y]=xy(s.xyz[0],s.xyz[2]);c.fillStyle='#934934';c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.fill();c.strokeStyle='#f2e6c4';c.stroke()});
 const [x,y]=xy(worldState.eye[0],worldState.eye[2]);c.save();c.translate(x,y);c.rotate(worldState.heading);c.fillStyle='#172f2e';c.strokeStyle='#f3e6bb';c.lineWidth=2;c.beginPath();c.moveTo(0,-12);c.lineTo(7,7);c.lineTo(0,4);c.lineTo(-7,7);c.closePath();c.fill();c.stroke();c.restore()}
$('map').onclick=e=>{const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*82-41,z=(e.clientY-r.top)/r.height*84-60;const i=fieldGuides[selected].sites.findIndex(s=>Math.hypot(s.xyz[0]-x,s.xyz[2]-z)<2.7);if(i>=0)landscape.inspect(i);else landscape.travelTo(x,z);$('mapPanel').hidden=true};
$('mapBtn').onclick=()=>{$('mapPanel').hidden=!$('mapPanel').hidden;paintMap()};$('mapClose').onclick=()=>$('mapPanel').hidden=true;
$('enter').onclick=()=>enterWorld();$('leave').onclick=leaveScene;$('sail').onclick=()=>{landscape.toggle();$('land').focus()};$('freeBtn').onclick=()=>{landscape.free();$('land').focus()};$('routePosition').oninput=e=>landscape.seek(+e.target.value/1000);$('compare').onclick=()=>$('original').click();
const pad=$('pad');function stick(e){const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.4),y=(e.clientY-r.top-r.height/2)/(r.height*.4),n=Math.max(1,Math.hypot(x,y));landscape.joystick(x/n,y/n);pad.firstElementChild.style.transform='translate('+x/n*19+'px,'+y/n*19+'px)'}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);stick(e)};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))stick(e)};pad.onpointercancel=pad.onpointerup=()=>{landscape.joystick(0,0);pad.firstElementChild.style.transform=''};
for(const [id,d] of [['upHill',1],['downHill',-1]]){const b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);landscape.climb(d)};b.onpointerup=b.onpointercancel=()=>landscape.climb(0)}
$('photo').onclick=()=>landscape.capture(source=>{const card=document.createElement('canvas'),margin=24;card.width=source.width+margin*2;card.height=source.height+96;const c=card.getContext('2d');c.fillStyle='#e7e1d1';c.fillRect(0,0,card.width,card.height);c.drawImage(source,margin,margin);c.fillStyle='#283b32';c.font='25px SimSun, serif';c.fillText(works[selected].title+'　·　'+$('waypoint').textContent,margin,card.height-27);const url=card.toDataURL('image/png');$('postImage').src=url;$('savePhoto').href=url;$('savePhoto').download=works[selected].title+'-游观留影.png';$('postcard').showModal()});
$('closePhoto').onclick=()=>$('postcard').close();
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('inside')&&!document.querySelector('dialog[open]')){if(!$('mapPanel').hidden)$('mapPanel').hidden=true;else leaveScene()}});
