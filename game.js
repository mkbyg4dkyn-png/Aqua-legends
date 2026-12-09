import * as THREE from "three";

const $=id=>document.getElementById(id);
const stage=$("stage");
let profile=JSON.parse(localStorage.getItem("aquaLegendProfile")||"null");
let live=false,training=false,seconds=180,score=[0,0],active=3,owner={team:0,index:3},sprint=false;
let move={x:0,z:0},last=performance.now(),toastTimer=0,ballVelocity=new THREE.Vector3(),passTarget=null,shot=false;
let renderer,scene,camera,waterGeo,waterBase,waterMesh,ball,ballShadow,teams=[[],[]],swimmers=[],ripples=[];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const screens=["signup","home","setup","online","lobby","profile"];
function showScreen(id){screens.forEach(s=>$(s).classList.toggle("active",s===id));$("gameHud").style.display="none";live=false}
function toast(msg){$("toast").textContent=msg;$("toast").style.opacity=1;toastTimer=1.15}
function saveProfile(){localStorage.setItem("aquaLegendProfile",JSON.stringify(profile))}
function updateProfileUI(){if(!profile)return;$("playerName").textContent=profile.name.toUpperCase();$("avatar").textContent=profile.name[0].toUpperCase();$("profileTitle").textContent=profile.name.toUpperCase();$("played").textContent=profile.played||0;$("goals").textContent=profile.goals||0}
if(profile){updateProfileUI();showScreen("home")}else showScreen("signup");

$("createProfile").onclick=()=>{const name=$("newName").value.trim();if(name.length<2){$("signupError").textContent="Please enter a name with at least 2 characters.";return}profile={name,email:$("newEmail").value.trim(),played:0,goals:0};saveProfile();updateProfileUI();showScreen("home")};
$("offlineBtn").onclick=()=>showScreen("setup");
$("practiceBtn").onclick=()=>{training=true;startGame(true)};
$("onlineBtn").onclick=()=>showScreen("online");
$("profileBtn").onclick=()=>showScreen("profile");
$("resetProfile").onclick=()=>{localStorage.removeItem("aquaLegendProfile");profile=null;$("newName").value="";showScreen("signup")};
$("backHome1").onclick=$("backHome2").onclick=$("backHome3").onclick=()=>showScreen("home");
$("startMatch").onclick=()=>{training=false;seconds=Number($("matchLength").value)||180;startGame(false)};
$("createRoom").onclick=()=>{const code=Math.random().toString(36).slice(2,8).toUpperCase();$("roomCode").textContent=code;showScreen("lobby");};
$("joinRoom").onclick=()=>{$("onlineNotice").textContent="Online matchmaking is not connected yet. After Cloudflare setup, this will validate and join real rooms.";};
$("copyRoom").onclick=async()=>{try{await navigator.clipboard.writeText($("roomCode").textContent);toast("CODE COPIED")}catch{toast("SELECT THE CODE TO COPY")}};
$("backOnline").onclick=()=>showScreen("online");
$("exit").onclick=()=>{live=false;$("gameHud").style.display="none";showScreen("home")};

function init3D(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x79b7c7);scene.fog=new THREE.Fog(0x79b7c7,36,85);
 camera=new THREE.OrthographicCamera(-13,13,6.8,-6.8,.1,100);camera.position.set(0,19,25);camera.lookAt(0,0,0);
 renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;stage.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xe3faff,0x14394e,2.1));
 const key=new THREE.DirectionalLight(0xffffff,2.3);key.position.set(-8,18,12);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
 const rim=new THREE.DirectionalLight(0x42d9ff,1.1);rim.position.set(8,8,-12);scene.add(rim);
 const mat=(c,r=.45,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),mat(0x456c7c));floor.rotation.x=-Math.PI/2;floor.position.y=-.95;floor.receiveShadow=true;scene.add(floor);
 const deck=new THREE.Mesh(new THREE.BoxGeometry(25,.55,13),mat(0xe7f1f4));deck.position.y=-.42;deck.receiveShadow=true;scene.add(deck);
 waterGeo=new THREE.PlaneGeometry(24,12,84,48);waterGeo.rotateX(-Math.PI/2);waterBase=waterGeo.attributes.position.array.slice();
 const waterMat=new THREE.MeshPhysicalMaterial({color:0x087fa9,roughness:.14,metalness:.12,clearcoat:1,clearcoatRoughness:.08,transparent:true,opacity:.94});
 waterMesh=new THREE.Mesh(waterGeo,waterMat);waterMesh.position.y=-.03;scene.add(waterMesh);
 const lineMat=new THREE.MeshBasicMaterial({color:0xd9fbff,transparent:true,opacity:.78});
 function line(x,z,w,d){const o=new THREE.Mesh(new THREE.BoxGeometry(w,.025,d),lineMat);o.position.set(x,.012,z);scene.add(o)}
 line(0,-5.55,23.8,.045);line(0,5.55,23.8,.045);line(-11.8,0,.05,11);line(11.8,0,.05,11);line(-7,0,.04,11);line(7,0,.04,11);line(0,0,23.8,.03);
 function goal(x){const g=new THREE.Group(),white=mat(0xf4ffff,.25,.2);for(const z of [-1.35,1.35]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.9,12),white);p.position.set(0,.45,z);g.add(p)}const bar=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,2.7,12),white);bar.rotation.x=Math.PI/2;bar.position.y=.9;g.add(bar);g.position.x=x;scene.add(g);const net=new THREE.Mesh(new THREE.BoxGeometry(.5,.8,2.7),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.2}));net.position.set(x+Math.sign(x)*.25,.45,0);scene.add(net)}
 goal(-12.05);goal(12.05);
 // Poolside stands and rows of seats
 for(const side of [-1,1]){const stand=new THREE.Mesh(new THREE.BoxGeometry(24.8,1.05,1.5),mat(0x102e48));stand.position.set(0,.45,side*7.25);scene.add(stand);for(let i=0;i<25;i++){const seat=new THREE.Mesh(new THREE.BoxGeometry(.56,.22,.36),mat(i%3===0?0x23a4ca:0xd9e9ef));seat.position.set(-11.9+i*.99,1.1,side*7.25);scene.add(seat)}}
 const bm=mat(0xff922f,.25);ball=new THREE.Mesh(new THREE.SphereGeometry(.24,24,18),bm);ball.castShadow=true;scene.add(ball);
 const seam=new THREE.Mesh(new THREE.TorusGeometry(.244,.012,6,32),mat(0xffffff));seam.rotation.y=Math.PI/2;ball.add(seam);
 ballShadow=new THREE.Mesh(new THREE.CircleGeometry(.29,24),new THREE.MeshBasicMaterial({color:0x00263a,transparent:true,opacity:.3}));ballShadow.rotation.x=-Math.PI/2;ballShadow.position.y=.015;scene.add(ballShadow);
 createTeams();
}
function capsuleBetween(parent,a,b,r,material){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(r,Math.max(.02,d.length()-2*r),4,8),material);mesh.position.copy(A.add(B).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());mesh.castShadow=true;parent.add(mesh);return mesh}
function makeAthlete(team,index){
 const root=new THREE.Group(),blue=team===0,kit=new THREE.MeshStandardMaterial({color:blue?(index===0?0x063e70:0x087fbd):(index===0?0x761d35:0xd53d57),roughness:.38}),skin=new THREE.MeshStandardMaterial({color:[0x8d563e,0xb87955,0xd49b78,0x9b684d][index%4],roughness:.65}),cap=new THREE.MeshStandardMaterial({color:blue?0x062d55:0x851e34,roughness:.35}),white=new THREE.MeshStandardMaterial({color:0xf3fbff}),dark=new THREE.MeshStandardMaterial({color:0x14232d});
 const sphere=(parent,geo,material,pos,scale)=>{const o=new THREE.Mesh(geo,material);o.position.set(...pos);if(scale)o.scale.set(...scale);o.castShadow=true;parent.add(o);return o};
 // Upright chest and head are tilted forward to create a water-polo eggbeater posture.
 const torso=new THREE.Group();torso.position.set(0,.44,0);torso.rotation.z=-.10;root.add(torso);
 sphere(torso,new THREE.CapsuleGeometry(.31,.48,5,10),kit,[0,0,0],[.82,1,.72]);
 sphere(torso,new THREE.SphereGeometry(.19,16,12),skin,[0,.48,0],[.9,1,.9]);
 sphere(torso,new THREE.SphereGeometry(.205,16,12),cap,[0,.62,0],[1,.55,1]);
 // ears, eyes and nose face toward camera (+X).
 for(const s of [-1,1]){sphere(torso,new THREE.SphereGeometry(.045,8,6),skin,[.13,.49,s*.17]);sphere(torso,new THREE.SphereGeometry(.025,8,6),dark,[.17,.5,s*.09])}
 sphere(torso,new THREE.SphereGeometry(.035,8,6),skin,[.2,.42,0],[1,.8,1]);
 const arms=[],legs=[];
 for(const s of [-1,1]){
  const shoulder=new THREE.Group();shoulder.position.set(.02,.25,s*.24);torso.add(shoulder);
  capsuleBetween(shoulder,[0,0,0],[.13,-.25,s*.1],.105,skin);
  const fore=new THREE.Group();fore.position.set(.13,-.25,s*.1);shoulder.add(fore);
  capsuleBetween(fore,[0,0,0],[.13,-.28,s*.08],.075,skin);
  sphere(fore,new THREE.SphereGeometry(.085,10,8),skin,[.15,-.31,s*.08],[1,.55,.8]);
  arms.push({shoulder,fore,side:s});
  const hip=new THREE.Group();hip.position.set(-.02,-.3,s*.13);torso.add(hip);
  capsuleBetween(hip,[0,0,0],[-.06,-.23,s*.06],.09,skin);
  const shin=new THREE.Group();shin.position.set(-.06,-.23,s*.06);hip.add(shin);
  capsuleBetween(shin,[0,0,0],[.12,-.2,s*.05],.065,skin);
  legs.push({hip,shin,side:s});
 }
 // Number panel and water polo cap ear guards
 const number=new THREE.Mesh(new THREE.PlaneGeometry(.18,.2),new THREE.MeshBasicMaterial({color:0xffffff}));number.position.set(.265,.38,0);number.rotation.y=Math.PI/2;torso.add(number);
 root.userData={torso,arms,legs,phase:Math.random()*6.28,team,index};
 return root;
}
const starts=[[-8,-3],[-8,-1],[-8,1],[-8,3],[-4,-2],[-4,2],[-10,0]];
const startsR=starts.map(([x,z])=>[-x,z]);
function createTeams(){for(let t=0;t<2;t++)for(let i=0;i<7;i++){const p=makeAthlete(t,i);p.position.set(...(t?startsR[i]:starts[i]),.05);p.rotation.y=t?Math.PI:0;scene.add(p);teams[t].push(p);swimmers.push(p)}resetPlay(0)}
function resetPlay(t){owner={team:t,index:3};active=3;ballVelocity.set(0,0,0);passTarget=null;shot=false;teams.forEach((team,side)=>team.forEach((p,i)=>{const a=side?startsR[i]:starts[i];p.position.set(a[0],.04,a[1]);p.rotation.y=side?Math.PI:0}));}
function setOwner(t,i){owner={team:t,index:i};passTarget=null;shot=false;ballVelocity.set(0,0,0);if(t===0)active=i}
function nearest(team,pos,skip=-1){let bi=0,bd=1e9;teams[team].forEach((p,i)=>{if(i===skip)return;const d=p.position.distanceTo(pos);if(d<bd){bd=d;bi=i}});return bi}
function passBall(){if(!live||!owner||owner.team!==0)return;const p=teams[0][owner.index];let target=-1,best=-1e9;teams[0].forEach((q,i)=>{if(i===owner.index)return;const v=(q.position.x-p.position.x)*1.2-Math.abs(q.position.z-p.position.z)*.22;if(v>best){best=v;target=i}});if(target<0)return;const q=teams[0][target].position;ball.position.set(p.position.x+.35,.9,p.position.z);ballVelocity.set(q.x-p.position.x,1.3,q.z-p.position.z).normalize().multiplyScalar(9);passTarget={team:0,index:target};owner=null;toast("PASS")}
function shootBall(){if(!live||!owner||owner.team!==0)return;const p=teams[0][owner.index];ball.position.set(p.position.x+.35,1,p.position.z);ballVelocity.set(14,3,-p.position.z*.2);owner=null;passTarget=null;shot=true;toast("SHOT")}
function tackle(){if(!live||!owner||owner.team!==1)return;const defender=teams[0][active],attacker=teams[1][owner.index];if(defender.position.distanceTo(attacker.position)<2.4&&Math.random()<.7){setOwner(0,active);toast("STEAL!")}else toast("PRESSURE")}
function scoreGoal(t){score[t]++;$("aScore").textContent=score[0];$("cScore").textContent=score[1];toast(t===0?"AZURE GOAL!":"CORAL GOAL!");resetPlay(t===0?1:0)}
function addRipple(x,z){const mesh=new THREE.Mesh(new THREE.RingGeometry(.08,.13,24),new THREE.MeshBasicMaterial({color:0xc8f7ff,transparent:true,opacity:.55,side:THREE.DoubleSide}));mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.035,z);scene.add(mesh);ripples.push({mesh,age:0})}
function animateAthlete(p,time,dt){const u=p.userData;u.arms.forEach((a,i)=>{const phase=time*5+u.phase+i*Math.PI; a.shoulder.rotation.z=Math.sin(phase)*.6;a.fore.rotation.z=Math.cos(phase*1.2)*.55;a.shoulder.rotation.x=a.side*.2});u.legs.forEach((l,i)=>{const phase=time*6+u.phase+i*Math.PI;l.hip.rotation.z=Math.sin(phase)*.48;l.shin.rotation.z=Math.cos(phase)*.35});u.torso.rotation.x=Math.sin(time*2.2+u.phase)*.035;p.position.y=.04+Math.sin(time*3.2+u.phase)*.035}
function update(dt,time){
 const a=waterGeo.attributes.position;for(let i=0;i<a.count;i++){const x=waterBase[i*3],z=waterBase[i*3+2];a.array[i*3+1]=Math.sin(x*.8+time*1.5)*.055+Math.cos(z*1.05+time*1.3)*.04+Math.sin((x+z)*.55-time)*.018}a.needsUpdate=true;waterGeo.computeVertexNormals();
 teams.forEach((team,t)=>team.forEach((p,i)=>{animateAthlete(p,time,dt);let tx=(t?startsR:starts)[i][0],tz=(t?startsR:starts)[i][1];if(owner&&owner.team!==t){const target=teams[owner.team][owner.index];tx=target.position.x+(t?-.8:.8);tz=target.position.z+(i-3)*.65}else if(owner&&owner.team===t&&i!==owner.index){const target=teams[t][owner.index];tx=target.position.x+(t?-2:2);tz=(i-3)*1.05}if(!(owner&&owner.team===t&&owner.index===i)){const dx=tx-p.position.x,dz=tz-p.position.z,d=Math.hypot(dx,dz);if(d>.18){p.position.x+=dx/d*dt*1.25;p.position.z+=dz/d*dt*1.25}}p.position.x=clamp(p.position.x,-11,11);p.position.z=clamp(p.position.z,-5,5)}));
 if(owner){const p=teams[owner.team][owner.index];if(owner.team===0&&owner.index===active){const speed=sprint?5:3.2;p.position.x=clamp(p.position.x+move.x*speed*dt,-11,11);p.position.z=clamp(p.position.z+move.z*speed*dt,-5,5)}ball.position.set(p.position.x+.34,.76+Math.sin(time*7)*.05,p.position.z);if(Math.random()<dt*2.5)addRipple(p.position.x,p.position.z)}
 else{ballVelocity.y-=6.5*dt;ball.position.addScaledVector(ballVelocity,dt);if(ball.position.y<.32){ball.position.y=.32;ballVelocity.y=Math.abs(ballVelocity.y)*.4;ballVelocity.multiplyScalar(.985)}ballVelocity.multiplyScalar(Math.pow(.99,dt*60));if(passTarget){const q=teams[passTarget.team][passTarget.index];if(ball.position.distanceTo(new THREE.Vector3(q.position.x+.3,.65,q.position.z))<1.4)setOwner(passTarget.team,passTarget.index)}if(shot&&ball.position.x>12.05&&Math.abs(ball.position.z)<1.35&&ball.position.y<2.2)scoreGoal(0);else if(shot&&ball.position.x< -12.05&&Math.abs(ball.position.z)<1.35&&ball.position.y<2.2)scoreGoal(1);if(Math.abs(ball.position.z)>5.2){ball.position.z=clamp(ball.position.z,-5,5);ballVelocity.z*=-.45}}
 ballShadow.position.x=ball.position.x;ballShadow.position.z=ball.position.z;
 if(owner&&owner.team===1){const d=teams[0][active].position.distanceTo(teams[1][owner.index].position);if(d<1.35&&Math.random()<dt*.6)setOwner(1,owner.index);else if(Math.random()<dt*.12){const target=nearest(1,teams[1][owner.index].position,owner.index);const q=teams[1][target].position;ballVelocity.set(q.x-ball.position.x,1,q.z-ball.position.z).normalize().multiplyScalar(7);owner=null;passTarget={team:1,index:target}}}
 $("status").textContent=owner?(owner.team===0?"AZURE POSSESSION":"CORAL POSSESSION"):"BALL IN TRANSIT";
 if(!training){seconds=Math.max(0,seconds-dt);$("timer").textContent=`${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(Math.floor(seconds%60)).padStart(2,"0")}`;if(seconds<=0){live=false;if(profile){profile.played=(profile.played||0)+1;saveProfile();updateProfileUI()}toast("FULL TIME");setTimeout(()=>{if(!live){$("gameHud").style.display="none";showScreen("home")}},1500)}}
 ripples.forEach((r,i)=>{r.age+=dt;r.mesh.scale.setScalar(1+r.age*1.5);r.mesh.material.opacity=Math.max(0,.55-r.age*.5);if(r.age>1.1){scene.remove(r.mesh);ripples.splice(i,1)}});
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("toast").style.opacity=0}
 const tx=clamp(ball.position.x*.12,-1.3,1.3);camera.position.x+=(tx-camera.position.x)*dt*2;camera.lookAt(tx*.35,0,0);
}
function startGame(practice){training=practice;live=true;score=[0,0];$("aScore").textContent="0";$("cScore").textContent="0";seconds=Number($("matchLength").value)||180;$("timer").textContent=`${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;resetPlay(0);screens.forEach(s=>$(s).classList.remove("active"));$("gameHud").style.display="block";toast(practice?"PRACTICE":"MATCH START")}
function resize(){if(!renderer)return;const aspect=innerWidth/innerHeight,h=aspect<1?16.5:13.6;camera.left=-h*aspect/2;camera.right=h*aspect/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))}
function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.033);last=now;if(live)update(dt,now/1000);if(renderer)renderer.render(scene,camera)}
init3D();resize();window.addEventListener("resize",resize);requestAnimationFrame(frame);

// Touch and mouse joystick
const joy=$("joystick"),knob=$("knob");let joyId=null;
function joyMove(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=39,d=Math.hypot(dx,dy)||1,k=Math.min(1,max/d);move.x=dx/d*k;move.z=dy/d*k;knob.style.left=(34+move.x*34)+"px";knob.style.top=(34+move.z*34)+"px"}
function joyEnd(){joyId=null;move={x:0,z:0};knob.style.left="34px";knob.style.top="34px"}
joy.addEventListener("pointerdown",e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);joyMove(e)});joy.addEventListener("pointermove",e=>{if(e.pointerId===joyId)joyMove(e)});joy.addEventListener("pointerup",joyEnd);joy.addEventListener("pointercancel",joyEnd);
$("pass").onclick=passBall;$("shoot").onclick=shootBall;$("tackle").onclick=tackle;
$("sprint").onpointerdown=()=>sprint=true;$("sprint").onpointerup=()=>sprint=false;$("sprint").onpointercancel=()=>sprint=false;
