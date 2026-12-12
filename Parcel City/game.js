const P=42,N=8,END=P*N,hud=document.getElementById('hud'),card=document.getElementById('card');
const scene=new THREE.Scene();scene.background=new THREE.Color('#f6c9a0');scene.fog=new THREE.Fog('#f6c9a0',90,300);
const cam=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,600);
const ren=new THREE.WebGLRenderer({antialias:true});ren.setSize(innerWidth,innerHeight);document.body.appendChild(ren.domElement);
ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.35;
const dome=new THREE.SphereGeometry(450,32,16),tint=[],low=new THREE.Color('#ffb3c6'),high=new THREE.Color('#1e6fff');
for(let i=0;i<dome.attributes.position.count;i++){const c=low.clone().lerp(high,Math.sqrt(Math.max(0,dome.attributes.position.getY(i)/450)));tint.push(c.r,c.g,c.b)}
dome.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
const sky=new THREE.Mesh(dome,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false}));
const skyOnly=new THREE.Scene();skyOnly.add(sky.clone());scene.environment=new THREE.PMREMGenerator(ren).fromScene(skyOnly,0,1,600).texture;scene.add(sky);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
scene.add(new THREE.HemisphereLight('#cfe4ff','#5a4a45',.75));
const sun=new THREE.DirectionalLight('#ffd9a0',.9);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0005;
Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,far:300});scene.add(sun,sun.target);

const mats={};
const mat=c=>mats[c]||(mats[c]=new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:.05}));
function mesh(geo,m,x,y,z,parent=scene){const o=new THREE.Mesh(geo,typeof m=='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
const box=(w,h,d,c,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),c,x,y,z,parent);
const ball=(r,c,x,y,z,parent)=>mesh(new THREE.SphereGeometry(r,12,10),c,x,y,z,parent);
const tube=(a,b,h,c,x,y,z,parent)=>mesh(new THREE.CylinderGeometry(a,b,h,12),c,x,y,z,parent);
function facade(c,h){
  const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');
  g.fillStyle=c;g.fillRect(0,0,128,128);
  for(let x=0;x<4;x++)for(let y=0;y<4;y++){g.fillStyle='#f3ead8';g.fillRect(x*32+6,y*32+5,20,24);g.fillStyle=Math.random()<.25?'#ffd57a':'#31506e';g.fillRect(x*32+8,y*32+7,16,20)}
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,Math.max(1,Math.round(h/12)));t.anisotropy=8;
  return new THREE.MeshStandardMaterial({map:t,roughness:.4,metalness:.35});
}
function tree(x,z){tube(.3,.45,3,'#6e4a2f',x,1.5,z);ball(2,'#4f8a4c',x,4.2,z);ball(1.4,'#6aa35a',x+.8,5.3,z+.4)}

const tar=document.createElement('canvas');tar.width=tar.height=256;const tg=tar.getContext('2d');tg.fillStyle='#4a4e55';tg.fillRect(0,0,256,256);
for(let i=0;i<5000;i++){tg.fillStyle=i%2?'#575b62':'#3d4147';tg.fillRect(Math.random()*256,Math.random()*256,2,2)}
const road=new THREE.CanvasTexture(tar);road.wrapS=road.wrapT=THREE.RepeatWrapping;road.repeat.set(60,60);road.anisotropy=8;
box(600,1,600,new THREE.MeshStandardMaterial({map:road,roughness:.9}),END/2,-.5,END/2);
for(let i=1;i<N;i++)for(let j=1;j<N;j++)for(let s=-4;s<=4;s+=2){box(1,.03,2.5,'#e8e8e8',i*P+s,.03,j*P-8);box(2.5,.03,1,'#e8e8e8',i*P-8,.03,j*P+s)}
for(let i=0;i<=N;i++)for(let k=0;k<END;k+=8){box(.3,.02,3,'#ffffff',i*P,.02,k);box(3,.02,.3,'#ffffff',k,.02,i*P)}
const colors=['#ff6b6b','#20c997','#ffd43b','#4dabf7','#da77f2','#ff922b'];
const trueRandom=Math.random;let seed=7;Math.random=()=>(seed=(seed*16807)%2147483647)/2147483647;
const rnd=a=>a[Math.random()*a.length|0];
for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  const cx=(i+.5)*P,cz=(j+.5)*P;
  box(30,.2,30,(i+j)%2?'#e8c9a0':'#c9d6ea',cx,.1,cz);
  for(let k=-12;k<=12;k+=4)ball(.45,['#ff3d7f','#ffd60a','#9b5de5','#00d1b2'][(k+12)/4%4],cx+k,.55,cz+14.4);
  box(8,1.4,.3,new THREE.MeshBasicMaterial({color:['#ff2d95','#00f5d4','#fee440'][(i+j)%3]}),cx,5.2,cz-13.2);
  if(Math.random()<.15){
    box(26,.1,26,'#7bb35a',cx,.25,cz);tube(5,5,.8,'#d8d2c4',cx,.6,cz);tube(4.3,4.3,.85,'#4aa8d8',cx,.62,cz);
    for(let t=0;t<8;t++)tree(cx+Math.cos(t*.785)*10,cz+Math.sin(t*.785)*10);
  }else{
    const kind=(i+j*3)%4,c=rnd(colors),roof=mat('#7d7470');
    const block=(w,h,d,x,y,z,col=c)=>{const f=facade(col,h);box(w,h,d,[f,f,roof,roof,f,f],x,y+h/2,z)};
    if(kind==0)for(const a of[-6.5,6.5])for(const b of[-6.5,6.5]){
      block(10,6,10,cx+a,0,cz+b,rnd(colors));
      mesh(new THREE.ConeGeometry(7.8,4,4),rnd(['#a8432f','#5b3a2e','#3d5a6c']),cx+a,8,cz+b).rotation.y=Math.PI/4;
    }else if(kind==1){
      block(22,20,22,cx,0,cz,'#4d7ea8');block(16,16,16,cx,20,cz,'#4d7ea8');block(9,12,9,cx,36,cz,'#6fa3c7');tube(.2,.4,10,'#d9d9d9',cx,53,cz);
    }else if(kind==2){
      block(25,7,25,cx,0,cz);
      for(const s of[-13,13]){box(22,.4,2,rnd(['#e63946','#2a9d8f','#f4a261']),cx,3.6,cz+s);box(2,.4,22,rnd(['#e63946','#2a9d8f','#f4a261']),cx+s,3.6,cz)}
      box(12,3,1,'#14213d',cx,8.5,cz+11);ball(3,'#d9d3c2',cx-5,7,cz-5);
    }else{
      const h=14+Math.random()*22;block(25,h,25,cx,0,cz);
      box(26,1,26,'#efe6d5',cx,h,cz);box(6,3,6,'#9a918a',cx+5,h+2,cz-4);tube(2,2,3,'#8b5e3c',cx-6,h+2.5,cz+5);
    }
  }
  for(const s of[-1,1]){
    tube(.15,.2,6,'#2f3540',cx+s*14,3,cz+s*14);ball(.6,new THREE.MeshBasicMaterial({color:'#fff0b0'}),cx+s*14,6.2,cz+s*14);
    tree(cx+s*14,cz-s*5);
  }
}

Math.random=trueRandom;
const man=new THREE.Group();
tube(.48,.38,1.2,'#ef476f',0,1.7,0,man);ball(.38,'#c68d65',0,2.65,0,man);tube(.4,.4,.2,'#ffd166',0,2.98,0,man);box(.5,.08,.35,'#ffd166',0,2.9,.4,man);box(.65,.75,.35,'#8d5a2b',0,1.8,-.55,man);
for(const x of[-.6,.6])tube(.14,.12,1.1,'#ef476f',x,1.7,0,man);
const legs=[-.22,.22].map(x=>{const g=new THREE.Group();g.position.set(x,1.1,0);box(.35,1.1,.4,'#1d3557',0,-.55,0,g);man.add(g);return g});
scene.add(man);
const van=new THREE.Group();
function slab(pts,width,c){
  const s=new THREE.Shape();pts.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));
  const geo=new THREE.ExtrudeGeometry(s,{depth:width,bevelEnabled:false});geo.rotateY(-Math.PI/2);geo.translate(width/2,0,0);
  return mesh(geo,c,0,0,0,van);
}
slab([[-2.5,.5],[2.8,.5],[2.8,.7],[.9,1.35],[-2.5,1.5]],2.5,'#118ab2');
slab([[-1.2,1.35],[1.1,1.3],[.1,2],[-.7,2]],1.9,'#1b2a41');
for(const x of[-1.3,1.3])for(const z of[-1.6,1.8]){tube(.6,.6,.45,'#16181d',x,.6,z,van).rotation.z=Math.PI/2;tube(.35,.35,.5,'#cfd3da',x,.6,z,van).rotation.z=Math.PI/2}
box(2.8,.12,.7,'#16181d',0,2.05,-2.3,van);
for(const x of[-.9,.9]){box(.15,.6,.25,'#16181d',x,1.7,-2.3,van);box(.7,.1,.1,'#fff6c0',x,.68,2.82,van);box(.8,.12,.1,'#e63946',x,1.2,-2.52,van)}
scene.add(van);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.5,60,20,1,true),new THREE.MeshBasicMaterial({color:'#ffd166',transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false}));
scene.add(beam);
const arrow=new THREE.Mesh(new THREE.ConeGeometry(.35,1.2,12),mat('#ffd166'));arrow.geometry.rotateX(Math.PI/2);scene.add(arrow);

let driving,speed,time,left,m=0,run=false,walk=0,keys={};
const missions=[
  {name:'First shift',text:'Walk to your car and press E.',count:1},
  {name:'First delivery',text:'Drive the parcel to the light beam.',count:1,min:80,max:160,mode:'van'},
  {name:'Rush order',text:'Urgent medicine. Deliver it in 40 seconds.',count:1,min:140,max:220,mode:'van',time:40},
  {name:'Spilled parcels',text:'Get out and pick up 4 parcels on foot.',count:4,min:20,max:45,mode:'foot',time:90},
  {name:'City sprint',text:'Drive through 5 checkpoints in 60 seconds.',count:5,min:60,max:130,mode:'van',time:60}
];
function newDrop(){
  const q=missions[m],from=(driving?van:man).position;
  if(!m){beam.position.set(van.position.x,30,van.position.z);return}
  for(let i=0;i<999;i++){
    const road=(1+Math.random()*(N-1)|0)*P,along=10+Math.random()*(END-20);
    Math.random()<.5?beam.position.set(road,30,along):beam.position.set(along,30,road);
    const d=Math.hypot(beam.position.x-from.x,beam.position.z-from.z);
    if(d>q.min&&d<q.max)break;
  }
}
function begin(){left=missions[m].count;time=missions[m].time||0;newDrop()}
function pause(title,text,btn){
  run=false;keys={};card.hidden=false;document.getElementById('go').hidden=false;document.getElementById('modes').hidden=true;
  (title=='Mission failed'?[300,220,150]:[523,659,784,1047]).forEach((f,i)=>beep(f,.25,i*.13,'triangle'));card.querySelector('h1').textContent=title;
  card.querySelector('p').textContent=text;card.querySelectorAll('p').forEach((e,i)=>e.hidden=i>0);
  document.getElementById('go').textContent=btn;
}
function reset(){
  man.position.set(P*4,0,P*4);van.position.set(P*4+4,0,P*4+4);man.rotation.y=van.rotation.y=0;
  man.visible=true;driving=false;speed=0;begin();
}
function blocked(x,z,r){
  if(x<-4||z<-4||x>END+4||z>END+4)return true;
  if(x<0||z<0||x>END||z>END)return false;
  return Math.abs(x%P-P/2)<12.5+r&&Math.abs(z%P-P/2)<12.5+r;
}
function update(dt){
  const who=driving?van:man,f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),t=(keys.a||keys.arrowleft?1:0)-(keys.d||keys.arrowright?1:0);
  if(driving){
    speed+=(f*(f<0?14:42)-speed)*Math.min(1,dt*1.2);
    who.rotation.y+=t*dt*1.8*Math.max(-1,Math.min(1,speed/10));
  }else{speed=f*(keys.shift?14:7);who.rotation.y+=t*dt*2.8}
  const r=driving?2:.5,nx=who.position.x+Math.sin(who.rotation.y)*speed*dt,nz=who.position.z+Math.cos(who.rotation.y)*speed*dt;
  if(!blocked(nx,nz,r)){who.position.x=nx;who.position.z=nz}else speed=0;
  if(driving)man.position.copy(van.position);
  walk+=Math.abs(speed)*dt*1.4;
  legs.forEach((l,i)=>l.rotation.x=!driving&&speed?Math.sin(walk+i*Math.PI)*.7:0);
  if(mode=='race')return race(dt);
  if(mode!='missions')return;
  const q=missions[m],right=!q.mode||(q.mode=='van')==driving;
  const hit=m?right&&Math.hypot(who.position.x-beam.position.x,who.position.z-beam.position.z)<4:driving;
  if(hit){
    if(--left){beep(880,.2);newDrop()}
    else if(++m<missions.length){begin();pause('Mission '+(m+1)+': '+missions[m].name,missions[m].text,'Start mission')}
    else{m=0;pause('All missions complete','Every job is done. You are the best courier in the city.','Play again');reset()}
    return;
  }
  if(q.time&&(time-=dt)<=0){begin();pause('Mission failed','Time ran out. Try '+q.name+' again.','Retry')}
}
function toggle(){
  if(driving||man.position.distanceTo(van.position)<5)beep(110,.15,0,'square');
  if(driving){
    const a=van.rotation.y,side=[[1,0],[-1,0]].map(([s])=>[van.position.x+Math.cos(a)*s*2.5,van.position.z-Math.sin(a)*s*2.5]).find(([x,z])=>!blocked(x,z,.5));
    if(!side)return;
    man.position.set(side[0],0,side[1]);man.rotation.y=a;man.visible=true;driving=false;speed=0;
  }else if(man.position.distanceTo(van.position)<5){driving=true;man.visible=false;speed=0}
}
const want=new THREE.Vector3();
let last=0;
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(run)update(dt);
  const who=driving?van:man,a=who.rotation.y,back=driving?13:8;
  want.set(who.position.x-Math.sin(a)*back,driving?7:5,who.position.z-Math.cos(a)*back);
  cam.position.lerp(want,Math.min(1,dt*5));
  cam.lookAt(who.position.x,2.5,who.position.z);
  arrow.position.set(who.position.x,driving?5:4,who.position.z);arrow.lookAt(beam.position.x,arrow.position.y,beam.position.z);
  sun.position.set(who.position.x+50,70,who.position.z+30);sun.target.position.copy(who.position);
  const q=missions[m];
  hud.innerHTML=`<b>Mission ${m+1} of ${missions.length}: ${q.name}</b><br>${q.text}<br>${q.time?'Time '+Math.ceil(Math.max(0,time))+'<br>':''}${q.count>1?'Left '+left+'<br>':''}Drop is ${Math.round(Math.hypot(who.position.x-beam.position.x,who.position.z-beam.position.z))} m away`;
  if(mode!='missions')hud.innerHTML=modeHud();
  beam.visible=arrow.visible=mode=='missions'||mode=='race';
  const menu=!card.hidden&&!document.getElementById('modes').hidden;
  document.getElementById('garage').hidden=!menu;hud.style.display=menu?'none':'';
  if(menu){
    const t=now/4000;van.position.set(P*4,0,P*4);van.rotation.y=.6;driving=false;
    man.visible=true;man.position.set(P*4+2.6,0,P*4-2);man.rotation.y=t;
    cam.position.set(P*4+Math.sin(t)*8,4,P*4+Math.cos(t)*8);cam.lookAt(P*4,1.5,P*4);
    beam.visible=arrow.visible=false;
    if(innerWidth>700)cam.setViewOffset(innerWidth,innerHeight,-innerWidth*.2,0,innerWidth,innerHeight);
  }else if(cam.view&&cam.view.enabled)cam.clearViewOffset();
  sky.position.copy(cam.position);net(now,dt);life(dt,now/1000);sound();
  hud.innerHTML+='<br><small>H horn, M music, N sound on/off</small>';
  if(room&&mode=='multi')hud.innerHTML+=`<br>Other players here: ${others.size}`;
  ren.render(scene,cam);requestAnimationFrame(loop);
}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if(k.startsWith('arrow'))e.preventDefault();if(run&&k=='e'&&!e.repeat)toggle()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
addEventListener('blur',()=>keys={});
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();ren.setSize(innerWidth,innerHeight)});
document.getElementById('go').onclick=e=>{e.target.blur();if(mode=='race'){showMenu();return}startAudio();run=true;card.hidden=true};
van.children[0].material=new THREE.MeshStandardMaterial({color:'#118ab2',metalness:.7,roughness:.25});
let room=null,sent=0;const others=new Map();
if(window.claude)claude.use('room').then(r=>room=r);
function avatar(id){
  let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))%360;
  const paint=new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(h/360,.7,.5),roughness:.4,metalness:.3});
  const foot=man.clone(),car=van.clone();for(const i of[0,5,6])foot.children[i].material=paint;car.children[0].material=paint;
  scene.add(foot,car);return{foot,car,fresh:true};
}
function net(now,dt){
  if(!room)return;
  if(now-sent>100){sent=now;const w=driving?van:man;room.presence({x:w.position.x,z:w.position.z,a:w.rotation.y,v:driving,on:mode=='multi',k:carKind}).catch(()=>{})}
  const here=new Set();
  for(const q of room.peers()){
    const s=q.presence;
    if(q.sameTab||mode!='multi'||!s.on||q.kind!='viewer'||![s.x,s.z,s.a].every(Number.isFinite))continue;
    here.add(q.peer);
    const o=others.get(q.peer)||avatar(q.peer);others.set(q.peer,o);
    const b=s.v?o.car:o.foot,k=o.fresh?1:Math.min(1,dt*10);o.fresh=false;
    o.foot.visible=!s.v;o.car.visible=!!s.v;showCar(o.car,(s.k>>>0)%4);
    for(const g of[o.foot,o.car]){g.position.x+=(s.x-g.position.x)*k;g.position.z+=(s.z-g.position.z)*k}
    b.rotation.y=s.a;
  }
  for(const[id,o]of others)if(!here.has(id)){scene.remove(o.foot,o.car);others.delete(id)}
}
const paints=['#e63946','#f1faee','#2a9d8f','#264653','#9b5de5','#f77f00'];
function vehicle(type){
  const g=new THREE.Group(),c=type=='taxi'?'#ffca3a':rnd(paints),glass='#31506e';
  const wheels=(w,zs,r)=>{for(const x of w)for(const z of zs)tube(r,r,.35,'#16181d',x,r,z,g).rotation.z=Math.PI/2};
  if(type=='bus'){box(2.8,2.8,9,c,0,2.2,0,g);box(2.85,1,8.2,glass,0,2.7,0,g);wheels([-1.4,1.4],[-3,3],.65)}
  else if(type=='truck'){box(2.8,3,5.5,'#e9e9e9',0,2.4,-1,g);box(2.6,2.2,2,c,0,1.8,3,g);box(2.65,.8,.6,glass,0,2.3,3.75,g);wheels([-1.4,1.4],[-2.8,0,3],.65)}
  else if(type=='bike'){box(.35,.5,1.8,c,0,.9,0,g);box(.6,.9,.4,c,0,1.6,-.1,g);ball(.35,'#222831',0,2.3,0,g);wheels([0],[-.9,.9],.45)}
  else{box(2.2,.8,4.4,c,0,1,0,g);box(2,.8,2.2,glass,0,1.8,-.3,g);box(2.05,.15,1.9,c,0,2.25,-.3,g);wheels([-1.1,1.1],[-1.4,1.4],.5);if(type=='taxi')box(.8,.3,.4,'#fff6c0',0,2.5,-.3,g)}
  scene.add(g);return g;
}
const traffic=[...Array(48)].map((_,n)=>({m:vehicle(['car','car','taxi','bus','truck','bike'][n%6]),z:n%2==0,road:(1+n%(N-1))*P,d:n%4<2?1:-1,p:Math.random()*END,v:8+Math.random()*8}));
const people=[...Array(90)].map((_,n)=>{
  const g=new THREE.Group(),skin=rnd(['#f6d3b3','#e0ac82','#c68d65','#9a6440','#6b4226']),top=rnd(paints),low=rnd(['#1d3557','#3d405b','#6b705c','#222222']);
  tube(.4,.3,1.1,top,0,1.65,0,g);ball(.33,skin,0,2.5,0,g);
  if(n%3)ball(.34,rnd(['#1b1b1b','#5a3825','#c9a227','#b8b8b8']),0,2.65,-.08,g);else tube(.25,.6,.8,top,0,1,0,g);
  const legs=[-.18,.18].map(x=>box(.25,1.1,.3,low,x,.55,0,g));
  g.scale.setScalar(.7+Math.random()*.4);scene.add(g);
  return{g,legs,cx:(n%N+.5)*P,cz:(Math.random()*N|0)*P+P/2,t:Math.random()*110,v:(n%2?1:-1)*(1.5+Math.random()*2)};
});
function plane(c){
  const g=new THREE.Group();tube(1.4,1.4,14,c,0,0,0,g).rotation.x=Math.PI/2;ball(1.4,c,0,0,7,g);
  box(18,.3,2.8,c,0,0,0,g);box(6,.3,1.6,c,0,0,-6,g);box(.3,3.5,2,rnd(paints),0,2,-6,g);scene.add(g);return g;
}
const planes=[plane('#f1f1f1'),plane('#cfd8e3')];
const copters=[0,1].map(()=>{const g=new THREE.Group();ball(2,rnd(paints),0,0,0,g);box(.5,.5,6,'#2f3540',0,.3,-4,g);box(3,.15,.3,'#2f3540',0,-2.2,0,g);const rotor=box(11,.1,.5,'#222222',0,2.3,0,g);scene.add(g);return{g,rotor}});
const balloon=new THREE.Group();ball(7,'#e63946',0,0,0,balloon);tube(7.1,7.1,2,'#ffd166',0,0,0,balloon);box(2.5,2,2.5,'#8b5e3c',0,-10,0,balloon);scene.add(balloon);
function life(dt,t){
  const me=(driving?van:man).position;
  for(const c of traffic){
    const x=c.z?c.road+3*c.d:c.p,z=c.z?c.p:c.road-3*c.d;
    const ahead=((c.z?me.z:me.x)-c.p)*c.d,side=Math.abs(c.z?me.x-x:me.z-z);
    if(!(ahead>0&&ahead<9&&side<2.5))c.p=(c.p+c.d*c.v*dt+END)%END;
    c.m.position.set(c.z?x:c.p,0,c.z?c.p:z);c.m.rotation.y=c.z?(c.d>0?0:Math.PI):c.d*Math.PI/2;
  }
  const S=27.6,H=S/2;
  for(const q of people){
    q.t=(q.t+q.v*dt+4*S)%(4*S);
    const e=q.t/S|0,u=q.t%S-H,[x,z]=[[u,-H],[H,u],[-u,H],[-H,-u]][e];
    q.g.position.set(q.cx+x,.2,q.cz+z);q.g.rotation.y=[1,0,-1,2][e]*Math.PI/2+(q.v<0?Math.PI:0);
    q.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*6+i*Math.PI)*.6);
  }
  planes.forEach((g,i)=>{const p=(t*30+i*350)%700-180;g.position.set(i?p:END*.3,60+i*12,i?END*.7:p);g.rotation.y=i?Math.PI/2:0});
  copters.forEach((h,i)=>{const a=t*.25+i*3;h.g.position.set(END/2+Math.cos(a)*(60+i*50),46+i*6,END/2+Math.sin(a)*(60+i*50));h.g.rotation.y=-a;h.rotor.rotation.y=t*25});
  balloon.position.set(END/2+Math.sin(t*.04)*140,62+Math.sin(t*.5)*3,END/2+Math.cos(t*.04)*140);
}
let ac,master,engine,engineVol,hum,music=true,muted=false,step=0,note=0,nextNote=0;
function startAudio(){
  if(ac){ac.resume();return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  ac=new A();master=ac.createGain();master.gain.value=muted?0:.5;master.connect(ac.destination);
  const filter=f=>{const n=ac.createBiquadFilter();n.type='lowpass';n.frequency.value=f;return n};
  engine=ac.createOscillator();engine.type='sawtooth';engineVol=ac.createGain();engineVol.gain.value=0;
  engine.connect(filter(500)).connect(engineVol).connect(master);engine.start();
  const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const src=ac.createBufferSource();src.buffer=buf;src.loop=true;hum=ac.createGain();hum.gain.value=.06;
  src.connect(filter(350)).connect(hum).connect(master);src.start();
}
function beep(f,len,delay=0,type='sine',vol=.2){
  if(!ac)return;
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
  o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);
  o.connect(g).connect(master);o.start(t);o.stop(t+len);
}
function sound(){
  if(!ac)return;
  const t=ac.currentTime,s=Math.abs(speed);
  engine.frequency.setTargetAtTime(45+s*4,t,.1);
  engineVol.gain.setTargetAtTime(run&&driving?.12+s*.003:0,t,.1);
  if(run&&!driving&&s&&Math.floor(walk/Math.PI)!=step){step=Math.floor(walk/Math.PI);beep(90,.08,0,'triangle',.3)}
  if(run&&Math.random()<.003)beep(rnd([330,370,415]),.3,0,'square',.03);
  if(music&&t>nextNote){
    nextNote=t+.3;
    beep([262,330,392,440,392,330,294,349,440,523,440,349][note%12],.28,0,'sine',.08);
    if(note%6==0)beep(note%12?147:131,1.6,0,'triangle',.12);
    note++;
  }
}
addEventListener('keydown',e=>{
  if(e.repeat)return;
  const k=e.key.toLowerCase();
  if(k=='m')music=!music;
  if(k=='n'){muted=!muted;if(ac)master.gain.value=muted?0:.5}
  if(k=='h'&&run&&driving){beep(349,.5,0,'square',.15);beep(440,.5,0,'square',.15)}
});
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
let mode='free',rivals=[],points=[],cp=0,count=0,finished=0;
function showMenu(){
  pause('Parcel City','Pick a mode. Press Esc at any time to come back here.','');
  document.getElementById('go').hidden=true;document.getElementById('modes').hidden=false;
}
function startRace(){
  if(!rivals.length)rivals=[24,28,32].map(v=>({m:vehicle('car'),v}));
  points=[];let x=4,z=4;
  while(points.length<8){const a=1+Math.random()*7|0,b=1+Math.random()*7|0;if(Math.abs(a-x)+Math.abs(b-z)>2){points.push([a*P,b*P]);x=a;z=b}}
  cp=0;count=3;finished=0;driving=true;man.visible=false;van.position.set(P*4,0,P*4);man.position.copy(van.position);
  rivals.forEach((r,i)=>{r.i=0;r.m.position.set(P*4+(i-1)*3.5,0,P*4+6)});
  beam.position.set(points[0][0],30,points[0][1]);
}
function race(dt){
  if(count>0){count-=dt;speed=0;van.position.set(P*4,0,P*4);return}
  for(const r of rivals){
    if(r.i>=8)continue;
    const p=r.m.position,[tx,tz]=points[r.i],alongX=Math.abs(tx-p.x)>.1,d=alongX?tx-p.x:tz-p.z,step=Math.min(Math.abs(d),r.v*dt)*Math.sign(d);
    if(alongX)p.x+=step;else p.z+=step;
    r.m.rotation.y=alongX?Math.sign(d)*Math.PI/2:d>0?0:Math.PI;
    if(Math.hypot(tx-p.x,tz-p.z)<1&&++r.i==8)finished++;
  }
  if(Math.hypot(van.position.x-beam.position.x,van.position.z-beam.position.z)<6){
    beep(880,.2);
    if(++cp<8)beam.position.set(points[cp][0],30,points[cp][1]);
    else pause('Race over','You finished in place '+(finished+1)+' of 4.','Back to menu');
  }
}
function modeHud(){
  if(mode=='race')return `<b>Race</b><br>${count>0?'Ready '+Math.ceil(count):'Checkpoint '+Math.min(8,cp+1)+' of 8'}`;
  return `<b>${mode=='multi'?'Multiplayer':'Open world'}</b><br>Explore the city. Press E to get in or out.`;
}
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{
  b.blur();startAudio();mode=b.dataset.mode;m=0;reset();
  rivals.forEach(r=>r.m.visible=mode=='race');
  if(mode=='race'){startRace();rivals.forEach(r=>r.m.visible=true)}
  run=true;card.hidden=true;
};
addEventListener('keydown',e=>{if(e.key=='Escape')showMenu()});
const bodyPaint=van.children[0].material,wedgeParts=van.children.length;
const carNames=['Wedge GT','Dune Buggy','Hauler Pickup','Bubble Mini'];
for(let k=1;k<4;k++){
  const g=new THREE.Group();van.add(g);
  const r=k==1?.85:.55;
  for(const x of[-1.35,1.35])for(const z of[-1.6,1.7])tube(r,r,.5,'#16181d',x,r,z,g).rotation.z=Math.PI/2;
  if(k==1){box(2,.4,4,bodyPaint,0,1.1,0,g);for(const x of[-.9,.9]){box(.14,1.4,.14,'#e9e9e9',x,2,.5,g);box(.14,1.4,.14,'#e9e9e9',x,2,-1.2,g);box(.14,.14,1.8,'#e9e9e9',x,2.7,-.35,g)}box(1.9,.14,.14,'#e9e9e9',0,2.7,.5,g);box(1.4,.6,1,'#2f3540',0,1.6,-1.6,g)}
  if(k==2){box(2.5,.7,5,bodyPaint,0,1.1,0,g);box(2.4,1.2,1.8,bodyPaint,0,2,.6,g);box(2.45,.65,1.5,'#1b2a41',0,2.2,.65,g);for(const x of[-1.15,1.15])box(.2,.6,2.1,bodyPaint,x,1.7,-1.45,g)}
  if(k==3){box(2.3,.9,3.6,bodyPaint,0,1.05,0,g);const d=ball(1.25,'#1b2a41',0,1.5,-.2,g);d.scale.set(.9,.8,1.15);const top=ball(1,bodyPaint,0,2.15,-.25,g);top.scale.set(1.05,.45,1.2);for(const x of[-.7,.7])ball(.25,'#fff6c0',x,1.2,1.8,g)}
}
function showCar(car,k){car.children.forEach((c,i)=>c.visible=k?i==wedgeParts+k-1:i<wedgeParts)}
let carKind=0,carColor='#118ab2';
try{const s=JSON.parse(localStorage.getItem('parcelCar'));if(s){carKind=(s.k>>>0)%4;carColor=s.c}}catch(e){}
function applyCar(){
  showCar(van,carKind);bodyPaint.color.set(carColor);document.getElementById('carName').textContent=carNames[carKind];
  try{localStorage.setItem('parcelCar',JSON.stringify({k:carKind,c:carColor}))}catch(e){}
}
for(const [id,d]of[['prev',3],['next',1]])document.getElementById(id).onclick=e=>{carKind=(carKind+d)%4;applyCar();e.target.blur()};
for(const c of['#118ab2','#ef233c','#ffbe0b','#06d6a0','#8338ec','#f8f9fa']){
  const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label','Paint '+c);
  b.onclick=()=>{carColor=c;applyCar();b.blur()};document.getElementById('swatches').appendChild(b);
}
applyCar();
reset();cam.position.set(P*4,5,P*4-8);requestAnimationFrame(loop);
