import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import {GLTFLoader} from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";

const host=document.querySelector("#stage"),scene=new THREE.Scene();scene.background=new THREE.Color(0x77b9cb);scene.fog=new THREE.Fog(0x77b9cb,35,90);
const camera=new THREE.OrthographicCamera(-13,13,6.8,-6.8,.1,100);camera.position.set(0,19,25);camera.lookAt(0,0,0);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe3faff,0x14394e,2.0));const key=new THREE.DirectionalLight(0xffffff,2.5);key.position.set(-8,18,12);key.castShadow=true;key.shadow.mapSize.set(1536,1536);scene.add(key);const rim=new THREE.DirectionalLight(0x42d9ff,.85);rim.position.set(8,8,-12);scene.add(rim);
const M=(c,r=.5,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),M(0x496f80));floor.rotation.x=-Math.PI/2;floor.position.y=-.9;floor.receiveShadow=true;scene.add(floor);
const deck=new THREE.Mesh(new THREE.BoxGeometry(24.6,.55,13),M(0xe3edf0,.8));deck.position.y=-.42;deck.receiveShadow=true;scene.add(deck);
const waterGeo=new THREE.PlaneGeometry(23.8,11.8,72,38);waterGeo.rotateX(-Math.PI/2);const waterMat=new THREE.MeshPhysicalMaterial({color:0x087ea6,roughness:.18,metalness:.12,clearcoat:1,clearcoatRoughness:.12,transparent:true,opacity:.94});const water=new THREE.Mesh(waterGeo,waterMat);water.position.y=-.04;scene.add(water);const waterBase=waterGeo.attributes.position.array.slice();
const lineMat=new THREE.MeshBasicMaterial({color:0xd9fbff,transparent:true,opacity:.72});
function line(x,z,w,d){const o=new THREE.Mesh(new THREE.BoxGeometry(w,.025,d),lineMat);o.position.set(x,.015,z);scene.add(o)}
line(0,-5.4,23.4,.045);line(0,5.4,23.4,.045);line(-11.5,0,.05,10.8);line(11.5,0,.05,10.8);line(-7,0,.045,10.8);line(7,0,.045,10.8);line(0,0,23.4,.035);
function makeGoal(x){const g=new THREE.Group(),f=M(0xffffff,.25,.25);for(const z of [-1.35,1.35]){let p=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.9,12),f);p.position.set(0,.45,z);g.add(p)}let bar=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,2.7,12),f);bar.rotation.x=Math.PI/2;bar.position.y=.9;g.add(bar);g.position.x=x;scene.add(g);const net=new THREE.Mesh(new THREE.BoxGeometry(.5,.8,2.7),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.18}));net.position.set(x+Math.sign(x)*.25,.45,0);scene.add(net)}
makeGoal(-12.05);makeGoal(12.05);
// Stands intentionally restrained so the pool dominates the screen.
for(const side of [-1,1]){const stand=new THREE.Mesh(new THREE.BoxGeometry(24.5,1.05,1.45),M(0x102d46));stand.position.set(0,.45,side*7.2);scene.add(stand);for(let i=0;i<24;i++){const seat=new THREE.Mesh(new THREE.BoxGeometry(.55,.22,.34),M(i%2?0x1689b4:0xdcecf3));seat.position.set(-11.7+i*1.02,1.1,side*7.2);scene.add(seat)}}
const ballMat=M(0xff8a24,.28),ball=new THREE.Mesh(new THREE.SphereGeometry(.24,24,18),ballMat);ball.castShadow=true;scene.add(ball);const seam=new THREE.Mesh(new THREE.TorusGeometry(.244,.014,6,32),M(0xffffff));ball.add(seam);seam.rotation.y=Math.PI/2;
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.27,24),new THREE.MeshBasicMaterial({color:0x00263a,transparent:true,opacity:.3}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.02;scene.add(shadow);

// Detailed swimmer fallback: anatomical proportions, separate limbs, face, ears, cap and waterline collar.
function makeFallback(team,n){
 const root=new THREE.Group(),kit=M(team===0?0x087fc0:0xd83d55,.38),skin=M(n%3===0?0x9a6047:n%3===1?0xc58b68:0xe0ad86),cap=M(team===0?0x07365e:0x7c1f31),white=M(0xf2fbff),dark=M(0x172532);
 function sph(parent,geo,mat,pos,scale){const o=new THREE.Mesh(geo,mat);o.position.set(...pos);if(scale)o.scale.set(...scale);o.castShadow=true;parent.add(o);return o}
 function limb(parent,a,b,r1,r2,material){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const o=new THREE.Mesh(new THREE.CapsuleGeometry(r1,Math.max(.01,d.length()-r1*2),5,10),material);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());o.castShadow=true;parent.add(o);return o}
 // Horizontal torso: head is toward +X.
 sph(root,new THREE.SphereGeometry(1,20,14),kit,[0,.32,0],[.78,.29,.36]);
 sph(root,new THREE.SphereGeometry(1,16,12),skin,[.78,.43,0],[.27,.29,.26]);
 sph(root,new THREE.SphereGeometry(1,16,10),cap,[.83,.62,0],[.29,.14,.27]);
 // Ears and facial features.
 for(const s of [-1,1]){sph(root,new THREE.SphereGeometry(.075,10,8),skin,[.77,.43,s*.25]);sph(root,new THREE.SphereGeometry(.035,8,6),dark,[.98,.49,s*.105]);}
 sph(root,new THREE.SphereGeometry(.065,10,8),skin,[1.02,.39,0],[.09,.07,.1]);
 // shoulders, arms, forearms, hands; swimmer arm reach.
 const arms=[];
 for(const s of [-1,1]){const upper=limb(root,[.28,.42,s*.28],[.02,.52,s*.58],.105,.105,skin);const fore=limb(root,[.02,.52,s*.58],[.32,.22,s*.85],.085,.085,skin);const hand=sph(root,new THREE.SphereGeometry(.105,12,8),skin,[.36,.2,s*.86],[1.2,.45,1]);arms.push({upper,fore,hand,side:s});}
 // hips, thighs, lower legs, feet (legs trail behind).
 const legs=[];for(const s of [-1,1]){const thigh=limb(root,[-.45,.28,s*.17],[-.78,.22,s*.22],.14,.14,skin);const shin=limb(root,[-.78,.22,s*.22],[-1.05,.16,s*.28],.09,.09,skin);const foot=sph(root,new THREE.SphereGeometry(.13,12,8),skin,[-1.13,.14,s*.29],[1.4,.5,.65]);legs.push({thigh,shin,foot,side:s});}
 // jersey number patch on back-facing side
 const patch=sph(root,new THREE.SphereGeometry(.12,12,8),white,[-.1,.53,-.31],[.8,.8,.12]);
 root.userData={arms,legs,phase:Math.random()*6.28};return root;
}
const teams=[[],[]],loader=new GLTFLoader();let rigTemplate=null,rigReady=false;
const RIG_URL="https://models.codelove.in/library/q-animated-human/animated-human.glb";
loader.load(RIG_URL,g=>{rigTemplate=g.scene;rigReady=true;},undefined,()=>{console.warn("External rig unavailable; using detailed swimmer models.");});
const starts=[[-7,0],[-4,-3.5],[-4,3.5],[0,-4],[0,4],[4,0],[-10.5,0]],startsR=starts.map(p=>[-p[0],p[1]]);
function addCap(root,team){const c=new THREE.Mesh(new THREE.SphereGeometry(.22,14,8,0,Math.PI*2,0,Math.PI/2),M(team===0?0x062f55:0x771a2b));c.position.set(.15,.78,0);root.add(c)}
function makeRig(team){const group=rigTemplate.clone(true);const box=new THREE.Box3().setFromObject(group),size=box.getSize(new THREE.Vector3());const sc=1.55/Math.max(size.y,.01);group.scale.setScalar(sc);group.rotation.z=-Math.PI/2;group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material=o.material.clone();o.material.color?.set(team===0?0x1688c9:0xd94b5d);}}});return group}
function createTeams(){for(let t=0;t<2;t++)for(let i=0;i<7;i++){const root=rigReady?makeRig(t):makeFallback(t,i);root.position.set((t?startsR:starts)[i][0],.08,(t?startsR:starts)[i][1]);root.rotation.y=t?Math.PI:0;if(rigReady)addCap(root,t);root.userData.team=t;root.userData.index=i;scene.add(root);teams[t].push(root)}}
createTeams();const fallbackTimer=setInterval(()=>{if(rigReady){for(let t=0;t<2;t++)for(let i=0;i<7;i++){const old=teams[t][i],p=old.position.clone();scene.remove(old);const fresh=makeRig(t);fresh.position.copy(p);fresh.rotation.y=t?Math.PI:0;addCap(fresh,t);fresh.userData.team=t;fresh.userData.index=i;scene.add(fresh);teams[t][i]=fresh;}clearInterval(fallbackTimer)}},500);
let live=false,training=false,score=[0,0],seconds=180,owner={team:0,index:1},active=1,velocity=new THREE.Vector3(),passTarget=null,shot=false,move={x:0,z:0},sprint=false,toastLeft=0;
const $=id=>document.getElementById(id),menu=$("menu"),hud=$("hud");
function toast(s){$("toast").textContent=s;$("toast").style.opacity=1;toastLeft=1.4}
function setOwner(t,i){owner={team:t,index:i};active=i;velocity.set(0,0,0);passTarget=null;shot=false}
function reset(t){setOwner(t,t===0?1:5);const p=teams[t][owner.index];p.position.set(t===0?-1.3:1.3,.08,0);ball.position.set(p.position.x+.85,.55,0)}
function start(pr=false){training=pr;live=true;menu.style.display="none";hud.style.display="block";score=[0,0];seconds=180;$("aScore").textContent="0";$("cScore").textContent="0";reset(0);toast(pr?"PRACTICE":"MATCH START")}
function nearest(t,pos,skip=-1){let best=0,d=1e9;teams[t].forEach((p,i)=>{if(i===skip)return;const v=p.position.distanceTo(pos);if(v<d){d=v;best=i}});return best}
function pass(){if(!live||!owner||owner.team!==0)return;const p=teams[0][owner.index];let target=-1,best=-1e9;teams[0].forEach((q,i)=>{if(i===owner.index)return;const v=(q.position.x-p.position.x)*1.25-Math.abs(q.position.z-p.position.z)*.2;if(v>best){best=v;target=i}});if(target<0)return;const q=teams[0][target].position;ball.position.set(p.position.x+.85,.7,p.position.z);velocity.set(q.x-p.position.x,1.5,q.z-p.position.z).normalize().multiplyScalar(8);passTarget={team:0,index:target};owner=null;toast("PASS")}
function shoot(){if(!live||!owner||owner.team!==0)return;const p=teams[0][owner.index];ball.position.set(p.position.x+.9,.75,p.position.z);velocity.set(13,3,-p.position.z*.22);owner=null;passTarget=null;shot=true;toast("SHOT")}
function tackle(){if(!live||!owner||owner.team!==1)return;const defender=teams[0][active],attacker=teams[1][owner.index];if(defender.position.distanceTo(attacker.position)<2.3&&Math.random()<.65){setOwner(0,active);toast("STEAL!")}else toast("PRESSURE")}
function goal(t){score[t]++;$("aScore").textContent=score[0];$("cScore").textContent=score[1];toast(t===0?"AZURE GOAL!":"CORAL GOAL!");reset(t===0?1:0)}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function animateSwimmer(p,t,dt,time){const u=p.userData;if(u.arms){u.arms.forEach((a,i)=>{const s=a.side||1;a.upper.rotation.z=Math.sin(time*5+u.phase+i)*.65;a.fore.rotation.z=Math.cos(time*5+u.phase+i)*.5;});u.legs.forEach((l,i)=>{l.thigh.rotation.z=Math.sin(time*6+u.phase+i)*.4;l.shin.rotation.z=Math.cos(time*6+u.phase+i)*.25;});}p.position.y=.07+Math.sin(time*3.5+(u.phase||0))*.035;}
function update(dt,time){
 const a=waterGeo.attributes.position;for(let i=0;i<a.count;i++){const x=waterBase[i*3],z=waterBase[i*3+2];a.array[i*3+1]=Math.sin(x*.8+time*1.5)*.045+Math.cos(z*1.1+time*1.3)*.035;}a.needsUpdate=true;waterGeo.computeVertexNormals();
 for(let t=0;t<2;t++)for(let i=0;i<7;i++){const p=teams[t][i];animateSwimmer(p,t,dt,time);let tx=(t?startsR:starts)[i][0],tz=(t?startsR:starts)[i][1];if(owner&&owner.team!==t){const target=teams[owner.team][owner.index];tx=target.position.x+(t===1?-.8:.8);tz=target.position.z+(i-3)*.65;}else if(owner&&owner.team===t&&i!==owner.index){tx=owner.team===0?Math.min(9,teams[0][owner.index].position.x+2+i*.25):Math.max(-9,teams[1][owner.index].position.x-2-i*.25);tz=(i-3)*1.1;}if(!(owner&&owner.team===t&&owner.index===i)){const dx=tx-p.position.x,dz=tz-p.position.z,d=Math.hypot(dx,dz);if(d>.2){p.position.x+=dx/d*dt*1.5;p.position.z+=dz/d*dt*1.5;}}p.position.x=clamp(p.position.x,-11,11);p.position.z=clamp(p.position.z,-5,5);}
 if(owner){const p=teams[owner.team][owner.index];if(owner.team===0&&owner.index===active){const speed=sprint?4.6:2.7;p.position.x=clamp(p.position.x+move.x*speed*dt,-11,11);p.position.z=clamp(p.position.z+move.z*speed*dt,-5,5);}ball.position.set(p.position.x+.82,.58+Math.sin(time*7)*.04,p.position.z);}
 else{velocity.y-=7*dt;ball.position.addScaledVector(velocity,dt);if(ball.position.y<.34){ball.position.y=.34;velocity.y=Math.abs(velocity.y)*.42;velocity.multiplyScalar(.985)}velocity.multiplyScalar(Math.pow(.986,dt*60));if(passTarget){const q=teams[passTarget.team][passTarget.index];if(ball.position.distanceTo(new THREE.Vector3(q.position.x+.8,.55,q.position.z))<1.35)setOwner(passTarget.team,passTarget.index);}if(shot&&ball.position.x>12.1&&Math.abs(ball.position.z)<1.35&&ball.position.y<2)goal(0);else if(shot&&ball.position.x< -12.1&&Math.abs(ball.position.z)<1.35&&ball.position.y<2)goal(1);if(ball.position.x>12.8||ball.position.x< -12.8){if(!shot)reset(ball.position.x>0?1:0);else{ball.position.x=clamp(ball.position.x,-12,12);velocity.x*=-.45;shot=false}}if(Math.abs(ball.position.z)>5.2){ball.position.z=clamp(ball.position.z,-5,5);velocity.z*=-.5}}
 shadow.position.x=ball.position.x;shadow.position.z=ball.position.z;
 if(owner&&owner.team===1){const d=teams[0][active].position.distanceTo(teams[1][owner.index].position);if(d<1.25&&Math.random()<dt*.55)setOwner(1,owner.index)}
 $("status").textContent=owner?(owner.team===0?"AZURE POSSESSION":"CORAL POSSESSION"):"BALL IN TRANSIT";
 if(!training){seconds=Math.max(0,seconds-dt);$("timer").textContent=`${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(Math.floor(seconds%60)).padStart(2,"0")}`;if(seconds<=0){live=false;toast("FULL TIME");setTimeout(()=>{hud.style.display="none";menu.style.display="grid"},1600)}}
 if(toastLeft>0){toastLeft-=dt;if(toastLeft<=0)$("toast").style.opacity=0}
 // Follow the action tightly; the pool fills the play area.
 const targetX=clamp(ball.position.x*.12,-1.4,1.4);camera.position.x+=(targetX-camera.position.x)*dt*2;camera.lookAt(targetX*.35,0,0);
}
let last=performance.now();function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.033);last=now;if(live)update(dt,now/1000);renderer.render(scene,camera)}requestAnimationFrame(frame);
function resize(){const aspect=innerWidth/innerHeight;const h=aspect<1?16.5:13.6;camera.left=-h*aspect/2;camera.right=h*aspect/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));}addEventListener("resize",resize);resize();
$("play").onclick=()=>start(false);$("training").onclick=()=>start(true);$("pass").onpointerdown=e=>{e.preventDefault();pass()};$("shoot").onpointerdown=e=>{e.preventDefault();shoot()};$("tackle").onpointerdown=e=>{e.preventDefault();tackle()};$("exit").onclick=()=>{live=false;hud.style.display="none";menu.style.display="grid"};
const joy=$("joystick"),knob=$("knob");let pointer=null;function joyMove(e){const r=joy.getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),d=Math.hypot(dx,dy),max=39;if(d>max){dx=dx/d*max;dy=dy/d*max}knob.style.transform=`translate(${dx}px,${dy}px)`;move.x=dx/max;move.z=dy/max}
joy.onpointerdown=e=>{e.preventDefault();pointer=e.pointerId;joy.setPointerCapture(pointer);joyMove(e)};joy.onpointermove=e=>{if(e.pointerId===pointer)joyMove(e)};function endJoy(e){if(e.pointerId!==pointer)return;pointer=null;move={x:0,z:0};knob.style.transform="translate(0,0)"}joy.onpointerup=endJoy;joy.onpointercancel=endJoy;
const sprintBtn=$("sprint");sprintBtn.onpointerdown=()=>sprint=true;["pointerup","pointercancel","pointerleave"].forEach(e=>sprintBtn.addEventListener(e,()=>sprint=false));
