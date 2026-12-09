import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const mount=document.getElementById("game");
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x8bc7d9);
scene.fog=new THREE.Fog(0x8bc7d9,35,85);
const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,150);
camera.position.set(0,17,30); camera.lookAt(0,0,0);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9f6ff,0x17405b,2.1));
const sun=new THREE.DirectionalLight(0xffffff,2.2); sun.position.set(-8,18,13); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);
const fill=new THREE.DirectionalLight(0x48bfe7,.8);fill.position.set(8,8,-10);scene.add(fill);

const mat=(color,rough=.55,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const poolMat=new THREE.MeshStandardMaterial({color:0x087ca4,roughness:.25,metalness:.12,transparent:true,opacity:.94});
const deckMat=mat(0xd8e4e9,.85), dark=mat(0x102b42), white=mat(0xf2fbff), skin=mat(0xb97955), skin2=mat(0x9d6047);
const blueMat=mat(0x087bc1,.38), redMat=mat(0xd83c51,.38), capBlue=mat(0x082f55), capRed=mat(0x761d2c), ballMat=mat(0xff8b22,.35);

const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),mat(0x648c9b));floor.rotation.x=-Math.PI/2;floor.position.y=-1.05;floor.receiveShadow=true;scene.add(floor);
const deck=new THREE.Mesh(new THREE.BoxGeometry(26,.55,13),deckMat);deck.position.y=-.42;deck.receiveShadow=true;scene.add(deck);
const waterGeo=new THREE.PlaneGeometry(24,11,80,40);waterGeo.rotateX(-Math.PI/2);
const water=new THREE.Mesh(waterGeo,poolMat);water.position.y=-.08;water.receiveShadow=true;scene.add(water);
const original=waterGeo.attributes.position.array.slice();
const laneMat=new THREE.MeshBasicMaterial({color:0xcaf8ff,transparent:true,opacity:.55});
function line(x,z,len,alongX=true){const m=new THREE.Mesh(new THREE.BoxGeometry(alongX?len:.035,.025,alongX?.035:len),laneMat);m.position.set(x,.01,z);scene.add(m);}
line(0,0,22);line(-10.9,0,1,false);line(10.9,0,1,false);line(-7,0,1,false);line(7,0,1,false);
for(const z of [-5.2,5.2]) line(0,z,24);
function goal(x,dir){
 const g=new THREE.Group();const frame=mat(0xffffff,.25,.25);
 const post1=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.95,12),frame);post1.position.set(0,.55,-1.35);
 const post2=post1.clone();post2.position.z=1.35;
 const bar=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,2.7,12),frame);bar.rotation.x=Math.PI/2;bar.position.set(0,1.02,0);
 g.add(post1,post2,bar);g.position.set(x,0,0);scene.add(g);
 const net=new THREE.Mesh(new THREE.BoxGeometry(.55,.85,2.65),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.22}));net.position.set(x+dir*.25,.5,0);scene.add(net);
}
goal(-11.8,-1);goal(11.8,1);

// Stadium stands and floodlights
for(const side of [-1,1]){
 const stand=new THREE.Mesh(new THREE.BoxGeometry(26,2.2,2.4),mat(side<0?0x193e58:0x20394d));stand.position.set(0,.65,side*7.5);scene.add(stand);
 for(let i=0;i<18;i++){const seat=new THREE.Mesh(new THREE.BoxGeometry(.75,.35,.55),mat(i%2?0x1684b5:0xe3f5fb));seat.position.set(-11.5+i*1.35,1.9,side*7.5);scene.add(seat);}
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,8,10),dark);pole.position.set(side*13,3,side*6);scene.add(pole);
 const lamp=new THREE.Mesh(new THREE.BoxGeometry(1.8,.35,.5),white);lamp.position.set(side*13,7,side*6);scene.add(lamp);
}

// Human-like water polo athlete built from articulated body parts
function capsule(radius,length,material){return new THREE.Mesh(new THREE.CapsuleGeometry(radius,length,5,10),material);}
function makePlayer(team,index){
 const root=new THREE.Group();const uniform=team===0?blueMat:redMat, cap=team===0?capBlue:capRed, flesh=index%2?skin:skin2;
 const torso=capsule(.34,.72,uniform);torso.rotation.z=Math.PI/2;torso.position.y=.43;root.add(torso);
 const shorts=new THREE.Mesh(new THREE.BoxGeometry(.72,.25,.58),uniform);shorts.position.set(-.05,.22,0);root.add(shorts);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),flesh);head.position.set(.53,.53,0);root.add(head);
 const capMesh=new THREE.Mesh(new THREE.SphereGeometry(.285,16,10,0,Math.PI*2,0,Math.PI/2),cap);capMesh.position.set(.53,.69,0);root.add(capMesh);
 const ear=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),flesh);ear.position.set(.52,.52,.27);root.add(ear);
 const arms=[],legs=[];
 for(const s of [-1,1]){
  const arm=capsule(.095,.55,flesh);arm.position.set(.05,.38,s*.43);arm.rotation.z=-.2;root.add(arm);arms.push(arm);
  const leg=capsule(.105,.5,flesh);leg.position.set(-.4,.03,s*.22);leg.rotation.z=.4;root.add(leg);legs.push(leg);
 }
 const number=new THREE.Mesh(new THREE.CircleGeometry(.12,16),white);number.position.set(.02,.45,.355);root.add(number);
 root.userData={team,index,arms,legs,torso,head,phase:Math.random()*6.28};
 return root;
}
const players=[[],[]];
const positionsBlue=[[-7,0],[-4,-3],[-4,3],[0,-4],[0,4],[4,0],[-10,0]];
const positionsRed=[[7,0],[4,3],[4,-3],[0,4],[0,-4],[-4,0],[10,0]];
for(let t=0;t<2;t++)for(let i=0;i<7;i++){
 const p=makePlayer(t,i);const pos=(t===0?positionsBlue:positionsRed)[i];p.position.set(pos[0],.05,pos[1]);p.rotation.y=t===0?0:Math.PI;scene.add(p);players[t].push(p);
}
const ball=new THREE.Mesh(new THREE.SphereGeometry(.25,24,18),ballMat);ball.castShadow=true;scene.add(ball);
const ballStripe=new THREE.Mesh(new THREE.TorusGeometry(.253,.018,6,32),white);ball.add(ballStripe);ballStripe.rotation.y=Math.PI/2;
const shadowBall=new THREE.Mesh(new THREE.CircleGeometry(.28,24),new THREE.MeshBasicMaterial({color:0x00283a,transparent:true,opacity:.25}));shadowBall.rotation.x=-Math.PI/2;shadowBall.position.y=.02;scene.add(shadowBall);

let running=false,practice=false,score=[0,0],clock=180,last=performance.now(),activeTeam=0,carrier=0,ballOwner={team:0,index:1},ballVel=new THREE.Vector3(),passTarget=null,shot=false;
let move={x:0,y:0},sprinting=false,tacklePressed=false,toastTimer=0;
const hud=document.getElementById("hud"),menu=document.getElementById("menu"),status=document.getElementById("status");
const blueScore=document.getElementById("blueScore"),redScore=document.getElementById("redScore"),clockEl=document.getElementById("clock"),toast=document.getElementById("toast");
function showToast(s){toast.textContent=s;toast.style.opacity=1;toastTimer=1.5;}
function updateScore(){blueScore.textContent=score[0];redScore.textContent=score[1];}
function start(isPractice=false){practice=isPractice;running=true;menu.style.display="none";hud.style.display="block";score=[0,0];clock=180;updateScore();resetPlay(0);showToast(isPractice?"PRACTICE":"MATCH START");}
function resetPlay(team){activeTeam=team;ballOwner={team,index:team===0?1:5};carrier=ballOwner.index;passTarget=null;ballVel.set(0,0,0);players[team][carrier].position.set(team===0?-1.5:1.5,.05,0);ball.position.set(players[team][carrier].position.x+.6,.55,0);}
function setOwner(team,index){ballOwner={team,index};activeTeam=team;carrier=index;passTarget=null;ballVel.set(0,0,0);}
function nearestPlayer(team,pos,exclude=-1){let best=0,d=1e9;players[team].forEach((p,i)=>{if(i===exclude)return;const n=p.position.distanceTo(pos);if(n<d){d=n;best=i;}});return best;}
function passBall(){
 if(!running||ballOwner.team!==0)return;
 const p=players[0][carrier];let target=-1,best=-1e9;
 players[0].forEach((mate,i)=>{if(i===carrier)return;const dx=mate.position.x-p.position.x;const forward=dx;const score=forward*1.3-Math.abs(mate.position.z-p.position.z)*.25;if(score>best){best=score;target=i;}});
 if(target<0)return;const dest=players[0][target].position;ball.position.set(p.position.x+.55,.65,p.position.z);ballVel.set(dest.x-p.position.x,0,dest.z-p.position.z).normalize().multiplyScalar(8);ballVel.y=2;passTarget={team:0,index:target};ballOwner=null;showToast("PASS!");
}
function shootBall(){
 if(!running||!ballOwner||ballOwner.team!==0)return;
 const p=players[0][carrier];ball.position.set(p.position.x+.6,.75,p.position.z);ballVel.set(12,3,-p.position.z*.25);ballOwner=null;passTarget=null;shot=true;showToast("SHOT!");
}
function tackle(){
 if(!running||ballOwner?.team!==1)return;
 const defender=players[0][carrier],op=players[1][ballOwner.index];
 if(defender.position.distanceTo(op.position)<2.0){if(Math.random()<.58){setOwner(0,carrier);showToast("STEAL!");}else showToast("TACKLE MISSED");}
 else {defender.position.x+=.7;showToast("CLOSING DOWN");}
}
function goalScored(team){score[team]++;updateScore();showToast(team===0?"AZURE GOAL!":"CORAL GOAL!");resetPlay(team===0?1:0);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function animatePlayers(dt,time){
 for(let t=0;t<2;t++)for(let i=0;i<7;i++){
  const p=players[t][i],u=p.userData;
  let targetX,targetZ;
  if(ballOwner&&ballOwner.team===t&&ballOwner.index===i){targetX=p.position.x;targetZ=p.position.z;}
  else if(t===1&&ballOwner?.team===0){targetX=players[0][carrier].position.x;targetZ=players[0][carrier].position.z+(i-3)*.75;}
  else if(t===0&&ballOwner?.team===1){targetX=players[1][ballOwner.index].position.x-1.1;targetZ=players[1][ballOwner.index].position.z+(i-3)*.55;}
  else if(t===0){targetX=[-6,-3,-3,0,0,4,-10][i];targetZ=[0,-3,3,-4,4,0,0][i];}
  else {targetX=[6,3,3,0,0,-4,10][i];targetZ=[0,3,-3,4,-4,0,0][i];}
  if(!(t===0&&i===carrier&&ballOwner?.team===0)){
   const dx=targetX-p.position.x,dz=targetZ-p.position.z,dist=Math.hypot(dx,dz);
   const speed=t===1?1.5:1.1;if(dist>.2){p.position.x+=dx/dist*Math.min(dist,speed*dt);p.position.z+=dz/dist*Math.min(dist,speed*dt);}
  }
  p.position.x=clamp(p.position.x,-10.8,10.8);p.position.z=clamp(p.position.z,-4.7,4.7);
  const moving=Math.sin(time*5+u.phase);
  u.arms.forEach((a,k)=>{a.rotation.z=-.2+moving*.35*(k?1:-1);a.rotation.x=Math.cos(time*4+u.phase+k)*.25;});
  u.legs.forEach((l,k)=>{l.rotation.z=.4+Math.sin(time*5+u.phase+k)*.35;});
  if(t===0&&i===carrier&&ballOwner?.team===0&&move.x+move.y!==0){p.rotation.y=Math.atan2(move.x,move.y); }
  else if(t===1)p.rotation.y=Math.PI;
 }
}
function update(dt,time){
 // Animate water vertices
 const a=waterGeo.attributes.position;
 for(let i=0;i<a.count;i++){const x=original[i*3],z=original[i*3+2];a.array[i*3+1]=Math.sin(x*.8+time*1.5)*.045+Math.cos(z*1.2+time*1.2)*.035;}
 a.needsUpdate=true;waterGeo.computeVertexNormals();
 animatePlayers(dt,time);
 if(ballOwner){
  const p=players[ballOwner.team][ballOwner.index];ball.position.set(p.position.x+.57,.57+Math.sin(time*7)*.045,p.position.z);
  if(ballOwner.team===0&&ballOwner.index===carrier){
   const dx=move.x, dz=move.y, speed=sprinting?4.3:2.5;
   p.position.x=clamp(p.position.x+dx*speed*dt,-10.5,10.5);
   p.position.z=clamp(p.position.z+dz*speed*dt,-4.5,4.5);
  }
 }else{
  ballVel.y-=9.8*dt;ball.position.addScaledVector(ballVel,dt);
  if(ball.position.y<.35){ball.position.y=.35;ballVel.y=Math.abs(ballVel.y)*.48;ballVel.multiplyScalar(.985);}
  ballVel.x*=Math.pow(.985,dt*60);ballVel.z*=Math.pow(.985,dt*60);
  if(passTarget){const p=players[passTarget.team][passTarget.index];if(ball.position.distanceTo(new THREE.Vector3(p.position.x+.45,.55,p.position.z))<1.15){setOwner(passTarget.team,passTarget.index);}}
  else if(shot&&ball.position.x>11.7&&Math.abs(ball.position.z)<1.35&&ball.position.y<1.8){goalScored(0);shot=false;}
  else if(shot&&ball.position.x< -11.7&&Math.abs(ball.position.z)<1.35&&ball.position.y<1.8){goalScored(1);shot=false;}
  if(ball.position.x>12.7||ball.position.x< -12.7){if(!shot){const t=ball.position.x>0?1:0;resetPlay(t);}else{ball.position.x=clamp(ball.position.x,-12,12);ballVel.x*=-.5;shot=false;}}
  if(ball.position.z>5||ball.position.z< -5){ball.position.z=clamp(ball.position.z,-4.8,4.8);ballVel.z*=-.5;}
  if(ball.position.y>.55)ball.rotation.z+=dt*5;
 }
 shadowBall.position.x=ball.position.x;shadowBall.position.z=ball.position.z;
 if(ballOwner?.team===1){
  const op=players[1][ballOwner.index];const defender=players[0][carrier];
  if(op.position.distanceTo(defender.position)<1.15&&Math.random()<dt*.7){setOwner(1,ballOwner.index);status.textContent="CORAL POSSESSION";}
 }
 if(ballOwner?.team===0)status.textContent="AZURE POSSESSION";
 if(ballOwner?.team===1)status.textContent="CORAL POSSESSION";
 if(passTarget)status.textContent="BALL IN TRANSIT";
 if(!practice){clock=Math.max(0,clock-dt);const m=Math.floor(clock/60),s=Math.floor(clock%60);clockEl.textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;if(clock===0){running=false;showToast("FULL TIME");setTimeout(()=>{menu.style.display="flex";hud.style.display="none";},1800);}}
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)toast.style.opacity=0;}
 // Broadcast-like camera follows the ball while retaining side-on view
 const cx=clamp(ball.position.x*.16,-2.2,2.2);camera.position.x+=(cx-camera.position.x)*dt*1.5;camera.lookAt(cx*.45,0,0);
}
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.033);last=now;if(running)update(dt,now/1000);renderer.render(scene,camera);}
requestAnimationFrame(loop);
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));}
addEventListener("resize",resize);

document.getElementById("kickoff").addEventListener("click",()=>start(false));
document.getElementById("practice").addEventListener("click",()=>start(true));
document.getElementById("pass").addEventListener("pointerdown",e=>{e.preventDefault();passBall();});
document.getElementById("shoot").addEventListener("pointerdown",e=>{e.preventDefault();shootBall();});
document.getElementById("tackle").addEventListener("pointerdown",e=>{e.preventDefault();tackle();});
const sprintBtn=document.getElementById("sprint");sprintBtn.addEventListener("pointerdown",()=>sprinting=true);["pointerup","pointercancel","pointerleave"].forEach(ev=>sprintBtn.addEventListener(ev,()=>sprinting=false));
document.getElementById("exit").addEventListener("click",()=>{running=false;hud.style.display="none";menu.style.display="flex";});
const joy=document.getElementById("joystick"),stick=document.getElementById("stick");let joyId=null;
function joyMove(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=42,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max;}stick.style.transform=`translate(${dx}px,${dy}px)`;move.x=dx/max;move.y=dy/max;}
joy.addEventListener("pointerdown",e=>{e.preventDefault();joyId=e.pointerId;joy.setPointerCapture(joyId);joyMove(e);});
joy.addEventListener("pointermove",e=>{if(e.pointerId===joyId)joyMove(e);});
function joyEnd(e){if(e.pointerId!==joyId)return;joyId=null;move={x:0,y:0};stick.style.transform="translate(0,0)";}
joy.addEventListener("pointerup",joyEnd);joy.addEventListener("pointercancel",joyEnd);
