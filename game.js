import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// AQUA LEGEND — realistic-asset integration build.
// Real CC0 swimmer mesh: Mint Swimmer Character (19,882 tris, embedded textures).
// The asset is static (not rigged); see README for the remaining animation requirement.
const $ = id => document.getElementById(id);
const host = $("stage");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x071b2c);
scene.fog = new THREE.Fog(0x071b2c, 32, 75);
const camera = new THREE.PerspectiveCamera(43, innerWidth / innerHeight, 0.1, 120);
camera.position.set(0, 16.5, 21.5); camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:"high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.28;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc9f4ff, 0x123047, 2.0));
const sun = new THREE.DirectionalLight(0xffffff, 2.8); sun.position.set(-8,18,11); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
const fill = new THREE.DirectionalLight(0x56dfff, 1.0); fill.position.set(10,8,-12); scene.add(fill);
const mat = (color, roughness=.45, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});

// Pool shell and tiled floor.
const poolFloor = new THREE.Mesh(new THREE.PlaneGeometry(24,12), mat(0x08708f,.28));
poolFloor.rotation.x=-Math.PI/2; poolFloor.position.y=-2.2; poolFloor.receiveShadow=true; scene.add(poolFloor);
const poolWallsMat=mat(0x0a5270,.32);
for(const [x,z,w,d] of [[0,-6.12,24,.24],[0,6.12,24,.24],[-12.12,0,.24,12],[12.12,0,.24,12]]){
 const wall=new THREE.Mesh(new THREE.BoxGeometry(w,2.2,d),poolWallsMat);wall.position.set(x,-1.1,z);scene.add(wall);
}
const tileMat=mat(0x075b78,.42);
for(let x=-11;x<=11;x+=1) for(let z=-5;z<=5;z+=1){const tile=new THREE.Mesh(new THREE.PlaneGeometry(.96,.96),tileMat);tile.rotation.x=-Math.PI/2;tile.position.set(x,-2.185,z);scene.add(tile)}
const lineMat=new THREE.MeshBasicMaterial({color:0xe6fbff,transparent:true,opacity:.75});
function poolLine(x,z,w,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,.025,d),lineMat);m.position.set(x,.015,z);scene.add(m)}
poolLine(0,-5.6,23.8,.055);poolLine(0,5.6,23.8,.055);poolLine(-7,0,.045,11.2);poolLine(7,0,.045,11.2);poolLine(0,0,23.8,.04);

// A reflective-looking animated water surface with Fresnel highlights and multi-scale waves.
const waterGeo=new THREE.PlaneGeometry(24,12,100,64); waterGeo.rotateX(-Math.PI/2);
const waterMat=new THREE.MeshPhysicalMaterial({color:0x168eb0,roughness:.105,metalness:.18,clearcoat:1,clearcoatRoughness:.045,transparent:true,opacity:.72,depthWrite:false,side:THREE.DoubleSide});
waterMat.onBeforeCompile = shader => {
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWaterWorld; uniform float uTime;');
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat waveA=sin(position.x*1.25+uTime*1.6)*0.045; float waveB=cos(position.y*1.7-uTime*1.25)*0.032; float crossWave=sin((position.x+position.y)*2.8-uTime*2.1)*0.012; transformed.y += waveA+waveB+crossWave;');
 shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWaterWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWaterWorld; uniform float uTime;');
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat fres=pow(1.0-max(dot(normalize(vViewPosition),normal),0.0),3.0); float ripple=0.5+0.5*sin(vWaterWorld.x*3.0+vWaterWorld.z*2.0+uTime*2.0); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.72,0.94,1.0),fres*0.58+ripple*0.055);');
 shader.uniforms.uTime={value:0}; waterMat.userData.shader=shader;
};
const water=new THREE.Mesh(waterGeo,waterMat);water.position.y=0;water.renderOrder=5;scene.add(water);
const waterBase=waterGeo.attributes.position.array.slice();

// Lane ropes, deck, stands and goals.
for(const side of [-1,1]){const deck=new THREE.Mesh(new THREE.BoxGeometry(24.8,.5,1.2),mat(0xe3edf0,.75));deck.position.set(0,.05,side*6.65);scene.add(deck);const stand=new THREE.Mesh(new THREE.BoxGeometry(24.8,1.0,1.0),mat(0x102b42));stand.position.set(0,.7,side*7.8);scene.add(stand);for(let i=0;i<22;i++){const seat=new THREE.Mesh(new THREE.BoxGeometry(.6,.18,.28),mat(i%2?0x17a6ce:0xddeef4));seat.position.set(-11.2+i*1.06,1.3,side*7.8);scene.add(seat)}}
function makeGoal(x){
 const g=new THREE.Group(),white=mat(0xf7ffff,.22),netMat=new THREE.MeshBasicMaterial({color:0xe8fbff,wireframe:true,transparent:true,opacity:.34});
 for(const z of [-1.35,1.35]){
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,1.35,16),white);post.position.set(0,.67,z);g.add(post);
  const rear=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,1.1,10),white);rear.position.set(Math.sign(x)*.72,.55,z);g.add(rear);
  const rail=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.72,10),white);rail.rotation.x=Math.PI/2;rail.position.set(Math.sign(x)*.36,1.25,z);g.add(rail);
 }
 const bar=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,2.7,16),white);bar.rotation.x=Math.PI/2;bar.position.y=1.34;g.add(bar);
 const rearBar=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.7,10),white);rearBar.rotation.x=Math.PI/2;rearBar.position.set(Math.sign(x)*.72,.55,0);g.add(rearBar);
 const net=new THREE.Mesh(new THREE.BoxGeometry(.75,1.3,2.7),netMat);net.position.set(Math.sign(x)*.36,.65,0);g.add(net);
 g.position.x=x;scene.add(g);return g;
}
makeGoal(-11.9);makeGoal(11.9);

// Match ball and floating shadow.
const ball=new THREE.Mesh(new THREE.SphereGeometry(.23,28,20),mat(0xff8a22,.28));ball.castShadow=true;scene.add(ball);
const seam=new THREE.Mesh(new THREE.TorusGeometry(.234,.012,8,36),mat(0xfff2d8));seam.rotation.y=Math.PI/2;ball.add(seam);
const ballShadow=new THREE.Mesh(new THREE.CircleGeometry(.32,24),new THREE.MeshBasicMaterial({color:0x003346,transparent:true,opacity:.28}));ballShadow.rotation.x=-Math.PI/2;ballShadow.position.y=.025;scene.add(ballShadow);

// Splash particle pool. Particles are actual 3D droplets that arc and fall back to the surface.
const splashGroup=new THREE.Group();scene.add(splashGroup);const splashMat=new THREE.MeshBasicMaterial({color:0xdafaff,transparent:true,opacity:.78});
function splashAt(x,z,power=1){for(let i=0;i<9;i++){const drop=new THREE.Mesh(new THREE.SphereGeometry(.035+Math.random()*.035,8,6),splashMat.clone());drop.position.set(x,0.05,z);drop.userData.v=new THREE.Vector3((Math.random()-.5)*power*2,.6+Math.random()*power*1.8,(Math.random()-.5)*power*2);drop.userData.life=.45+Math.random()*.35;splashGroup.add(drop)}}

const wakeGroup=new THREE.Group();scene.add(wakeGroup);
function wakeAt(x,z){const r=new THREE.Mesh(new THREE.RingGeometry(.12,.19,32),new THREE.MeshBasicMaterial({color:0xb9f5ff,transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.set(x,.035,z);r.userData={life:.75,max:.75};wakeGroup.add(r)}
// Procedural articulated water-polo athletes. This replaces the old static swimmer mesh.
const teams=[[],[]]; let modelReady=true, modelError=false;
const loading=document.createElement('div');loading.id='assetLoading';loading.textContent='PREPARING AQUA LEGEND ATHLETES…';Object.assign(loading.style,{position:'fixed',zIndex:'8',left:'50%',top:'48%',transform:'translate(-50%,-50%)',padding:'14px 20px',borderRadius:'14px',background:'#041b2cdd',border:'1px solid #7beaff66',font:'900 12px system-ui',letterSpacing:'2px',color:'#dffaff',textAlign:'center'});document.body.appendChild(loading);
const starts=[[-5,-2.15],[-5,2.15],[-1.7,-3.35],[-1.2,0],[-1.7,3.35],[4.25,0],[-10.35,0]];
const startsR=starts.map(p=>[-p[0],p[1]]);
const ROLE_NAMES=['LEFT BACK','RIGHT BACK','LEFT WING','POINT','RIGHT WING','CENTER FORWARD','GOALKEEPER'];
const FORMATION_SPACING=1.05;
const skinMats=[0xc88e6b,0xa96f51,0xe0ae88,0x87563f,0xd49a76].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.72}));
const sphereGeo=new THREE.SphereGeometry(1,18,14);
function capsuleBetween(group,a,b,r,material){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),d=bv.clone().sub(av);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r*.78,r,d.length(),12,1),material);mesh.position.copy(av).add(bv).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());mesh.castShadow=true;group.add(mesh);for(const v of [av,bv]){const joint=new THREE.Mesh(sphereGeo,material);joint.position.copy(v);joint.scale.setScalar(r);joint.castShadow=true;group.add(joint)}return mesh}
function makeLimb(parent,upperLen,lowerLen,r,material){const pivot=new THREE.Group();parent.add(pivot);const upper=new THREE.Mesh(new THREE.CapsuleGeometry(r,upperLen-r*2,4,10),material);upper.position.y=-upperLen/2;upper.castShadow=true;pivot.add(upper);const elbow=new THREE.Group();elbow.position.y=-upperLen;pivot.add(elbow);const lower=new THREE.Mesh(new THREE.CapsuleGeometry(r*.78,lowerLen-r*1.6,4,10),material);lower.position.y=-lowerLen/2;lower.castShadow=true;elbow.add(lower);const hand=new THREE.Mesh(new THREE.SphereGeometry(r*1.22,14,10),material);hand.scale.set(.82,.55,1.35);hand.position.set(0,-lowerLen,0);hand.castShadow=true;elbow.add(hand);return {pivot,elbow,hand}}
function buildPlayer(team,index){
 const root=new THREE.Group(),rig=new THREE.Group();root.add(rig);
 const skin=skinMats[(index+team*2)%skinMats.length];
 const suitMat=mat(team===0?0x075e9c:0x9c233c,.56),trim=mat(team===0?0x38dafa:0xffb2b9,.34),capMat=mat(team===0?0x087ec4:0xd93655,.3),white=mat(0xf7fbff,.34),dark=mat(0x152b38,.82),mouthMat=mat(0x633d37,.8);
 // Human upper body: tapered rib cage, defined shoulders and a submerged waist.
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.30,.54,8,22),skin);torso.scale.set(1.18,1,.86);torso.position.set(0,-.12,0);torso.castShadow=true;rig.add(torso);
 const chestL=new THREE.Mesh(new THREE.SphereGeometry(1,18,14),skin);chestL.scale.set(.205,.205,.15);chestL.position.set(-.16,.02,.12);rig.add(chestL);
 const chestR=chestL.clone();chestR.position.x=.16;rig.add(chestR);
 const suit=new THREE.Mesh(new THREE.CapsuleGeometry(.30,.40,7,18),suitMat);suit.scale.set(1.04,1,.84);suit.position.set(0,-.46,0);rig.add(suit);
 // Suit straps and subtle team crest.
 for(const side of [-1,1]){const strap=new THREE.Mesh(new THREE.BoxGeometry(.075,.31,.055),trim);strap.position.set(side*.205,-.22,.16);strap.rotation.z=side*.12;rig.add(strap)}
 const crest=new THREE.Mesh(new THREE.CircleGeometry(.075,24),white);crest.position.set(0,-.31,.255);rig.add(crest);
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.105,.135,.22,18),skin);neck.position.y=.35;rig.add(neck);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.245,28,22),skin);head.scale.set(.91,1.12,.94);head.position.set(0,.59,0);head.castShadow=true;rig.add(head);
 // Close-fitting silicone cap, with a visible seam and ear protectors.
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.255,28,18),capMat);cap.scale.set(1.015,.48,1.0);cap.position.set(0,.79,-.012);rig.add(cap);
 const capSeam=new THREE.Mesh(new THREE.TorusGeometry(.205,.009,7,32),trim);capSeam.rotation.x=Math.PI/2;capSeam.position.set(0,.765,0);rig.add(capSeam);
 for(const side of [-1,1]){
  const ear=new THREE.Mesh(new THREE.SphereGeometry(.072,16,12),capMat);ear.scale.set(.62,1.05,1);ear.position.set(side*.22,.565,0);rig.add(ear);
  const earHole=new THREE.Mesh(new THREE.CircleGeometry(.026,16),dark);earHole.position.set(side*.263,.565,.035);earHole.rotation.y=side*.35;rig.add(earHole);
  const eyeWhite=new THREE.Mesh(new THREE.SphereGeometry(.031,12,10),white);eyeWhite.scale.set(1,.78,.42);eyeWhite.position.set(side*.079,.625,.205);rig.add(eyeWhite);
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.016,10,8),dark);eye.position.set(side*.079,.625,.229);rig.add(eye);
  const brow=new THREE.Mesh(new THREE.CapsuleGeometry(.014,.075,3,8),dark);brow.position.set(side*.078,.674,.207);brow.rotation.z=-side*.12;rig.add(brow);
 }
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.038,12,10),skin);nose.scale.set(.68,.82,1.2);nose.position.set(0,.555,.225);rig.add(nose);
 const mouth=new THREE.Mesh(new THREE.CapsuleGeometry(.012,.065,3,8),mouthMat);mouth.rotation.z=Math.PI/2;mouth.position.set(0,.49,.218);rig.add(mouth);
 // Submerged eggbeater legs and broad feet.
 const hip=new THREE.Group();hip.position.set(0,-.42,0);rig.add(hip);const legs=[];
 for(const side of [-1,1]){const thigh=new THREE.Mesh(new THREE.CapsuleGeometry(.115,.43,5,12),skin);thigh.position.set(side*.15,-.51,0);thigh.rotation.z=side*.12;hip.add(thigh);const shin=new THREE.Mesh(new THREE.CapsuleGeometry(.078,.39,5,12),skin);shin.position.set(side*.15,-.91,.025);hip.add(shin);const foot=new THREE.Mesh(new THREE.BoxGeometry(.13,.075,.27),skin);foot.position.set(side*.15,-1.15,.11);foot.rotation.x=-.12;hip.add(foot);legs.push({thigh,shin,foot})}
 const shoulders=[];
 for(const side of [-1,1]){const shoulder=new THREE.Group();shoulder.position.set(side*.30,.19,0);rig.add(shoulder);const deltoid=new THREE.Mesh(new THREE.SphereGeometry(.14,16,14),skin);deltoid.scale.set(1,.95,.9);shoulder.add(deltoid);const arm=makeLimb(shoulder,.40,.38,.108,skin);shoulders.push(arm)}
 // Large, legible squad number on the upper chest.
 const numberCanvas=document.createElement('canvas');numberCanvas.width=128;numberCanvas.height=128;const ctx=numberCanvas.getContext('2d');ctx.clearRect(0,0,128,128);ctx.fillStyle='#ffffff';ctx.font='900 82px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(index+1),64,66);const numberTex=new THREE.CanvasTexture(numberCanvas);const badge=new THREE.Mesh(new THREE.CircleGeometry(.105,24),new THREE.MeshBasicMaterial({map:numberTex,transparent:true,side:THREE.DoubleSide}));badge.position.set(0,-.04,.265);rig.add(badge);
 root.position.set((team?startsR:starts)[index][0],0,(team?startsR:starts)[index][1]);root.scale.setScalar(1.16);root.rotation.y=team?-Math.PI/2:Math.PI/2;
 root.userData={team,index,role:ROLE_NAMES[index],phase:Math.random()*6.28,swim:0,vel:new THREE.Vector3(),lastSplash:0,baseY:0,dive:0,diveSide:0,stroke:0,action:'idle',actionTime:0,rig:{torso,head,shoulders,legs,hip}};scene.add(root);teams[team].push(root);return root;
}
for(let t=0;t<2;t++)for(let i=0;i<7;i++)buildPlayer(t,i);
modelReady=true;loading.remove();

let live=false,training=false,score=[0,0],seconds=180,owner={team:0,index:1},active=1,ballVelocity=new THREE.Vector3(),passTarget=null,shot=false,shotState=null,move={x:0,z:0},sprint=false,toastLeft=0,lastClock=0;
function showScreen(id){document.querySelectorAll('.screen').forEach(el=>el.classList.toggle('active',el.id===id));}
function toast(s){$('toast').textContent=s;$('toast').style.opacity=1;toastLeft=1.35}
function setOwner(t,i){owner={team:t,index:i};active=i;ballVelocity.set(0,0,0);passTarget=null;shot=false}
function reset(t){
 setOwner(t,3);
 for(let team=0;team<2;team++)for(let i=0;i<7;i++){
  const p=teams[team][i],home=(team?startsR:starts)[i];
  p.position.set(home[0],0,home[1]);p.rotation.set(0,team===0?Math.PI/2:-Math.PI/2,0);p.userData.dive=0;
 }
 const p=teams[t][owner.index];if(!p)return;
 p.position.set(t===0?-1.0:1.0,0,0);ball.position.set(p.position.x+(t===0?.48:-.48),.55,0);
}
function start(pr=false){if(!modelReady){toast(modelError?'ATHLETE MODEL DID NOT LOAD':'ATHLETES STILL LOADING');return}training=pr;live=true;showScreen('');$('gameHud').style.display='block';score=[0,0];seconds=pr?0:Number($('matchLength').value||180);$('aScore').textContent='0';$('cScore').textContent='0';reset(0);toast(pr?'PRACTICE':'MATCH START')}
function pass(){
 if(!live||!owner||owner.team!==0)return;
 const passer=teams[0][owner.index];let target=-1,best=-1e9;
 teams[0].forEach((q,i)=>{
  if(i===owner.index||i===6)return;
  const dx=q.position.x-passer.position.x,dz=q.position.z-passer.position.z,dist=Math.hypot(dx,dz);
  const blocked=teams[1].some(d=>pointSegmentDistance(d.position,passer.position,q.position)<.72);
  const value=dx*1.8-Math.abs(dz)*.22-dist*.12-(blocked?2.6:0);
  if(value>best){best=value;target=i}
 });
 if(target<0)return;
 const receiver=teams[0][target],from=new THREE.Vector3(passer.position.x+.38,.78,passer.position.z);
 const to=new THREE.Vector3(receiver.position.x,.48,receiver.position.z),delta=to.clone().sub(from);
 const flight=Math.max(.42,delta.length()/11.5);
 ball.position.copy(from);ballVelocity.copy(delta).multiplyScalar(1/flight);ballVelocity.y+=1.2*flight;
 passTarget={team:0,index:target,expires:flight+1.1};passer.userData.stroke=1;passer.userData.action='pass';passer.userData.actionTime=.72;receiver.userData.action='catch';receiver.userData.actionTime=.5;owner=null;shot=false;toast('PASS');
}
function shoot(){
 if(!live||!owner||owner.team!==0)return;
 const shooter=teams[0][owner.index],from=new THREE.Vector3(shooter.position.x+.35,.9,shooter.position.z);
 const to=new THREE.Vector3(11.25,.72,clamp(-shooter.position.z*.32+(Math.random()-.5)*.35,-1.05,1.05));
 const flight=from.distanceTo(to)/15.5;
 ball.position.copy(from);ballVelocity.set((to.x-from.x)/flight,(to.y-from.y+4.905*flight*flight)/flight,(to.z-from.z)/flight);
 shooter.userData.stroke=1;shooter.userData.action='shot';shooter.userData.actionTime=.82;owner=null;passTarget=null;shot=true;shotState={keeperChecked:false};toast('SHOT!');
}
function pointSegmentDistance(point,a,b){
 const ab=new THREE.Vector3(b.x-a.x,0,b.z-a.z),ap=new THREE.Vector3(point.x-a.x,0,point.z-a.z);
 const t=clamp(ap.dot(ab)/Math.max(ab.lengthSq(),.001),0,1);
 return Math.hypot(ap.x-ab.x*t,ap.z-ab.z*t);
}
function tackle(){if(!live||!owner||owner.team!==1)return;const defender=teams[0][active],attacker=teams[1][owner.index];if(defender.position.distanceTo(attacker.position)<2.2&&Math.random()<.7){setOwner(0,active);toast('STEAL!')}else toast('PRESSURE')}
function goal(t){score[t]++;$('aScore').textContent=score[0];$('cScore').textContent=score[1];toast(t===0?'AZURE GOAL!':'CORAL GOAL!');splashAt(t===0?10.5:-10.5,0,2);reset(t===0?1:0)}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function updatePlayer(p,t,i,dt,time){
 const u=p.userData,keeper=i===6,home=(t?startsR:starts)[i],attackDir=t?-1:1;
 let tx=home[0],tz=home[1];
 if(keeper){tx=t?10.35:-10.35;tz=clamp(ball.position.z*.78,-1.55,1.55)}
 else if(owner&&owner.team===t&&owner.index===i){tx=clamp(p.position.x+attackDir*.9,-8.8,8.8);tz=clamp(p.position.z+move.z*.4,-4.4,4.4)}
 else if(owner&&owner.team===t){
  const offsets=[[-2.2,-1.7],[-2.2,1.7],[-.4,-3.2],[-.2,0],[-.4,3.2],[2.3,0]],off=offsets[i]||[0,0];
  const holder=teams[t][owner.index];tx=clamp(holder.position.x+off[0]*attackDir,-9.4,9.4);tz=clamp(holder.position.z+off[1],-4.5,4.5);
 }else if(owner&&owner.team!==t){
  const threat=teams[owner.team][owner.index];
  if(i<2){tx=clamp(threat.position.x-attackDir*1.35,-9.5,9.5);tz=home[1]*.7}
  else{tx=home[0]+attackDir*.65;tz=clamp(home[1]*.78+(threat.position.z-home[1])*.12,-4.5,4.5)}
 }else if(!owner&&!shot&&passTarget&&passTarget.team===t&&passTarget.index===i){tx=ball.position.x;tz=ball.position.z}
 const controlled=t===0&&i===active&&!keeper;
 if(controlled){
  const speed=sprint?2.6:1.65;u.vel.set(move.x*speed,0,move.z*speed);
  p.position.x=clamp(p.position.x+u.vel.x*dt,-10.1,10.1);p.position.z=clamp(p.position.z+u.vel.z*dt,-4.75,4.75);
 }else{
  const dx=tx-p.position.x,dz=tz-p.position.z,d=Math.hypot(dx,dz),speed=keeper?1.65:1.18;
  if(d>.08){p.position.x+=dx/d*Math.min(d,speed*dt);p.position.z+=dz/d*Math.min(d,speed*dt);u.vel.set(dx/d*speed,0,dz/d*speed)}
  else {u.vel.multiplyScalar(.72); if(!keeper){const drift=Math.sin(time*.72+u.phase)*.10;p.position.z=clamp(p.position.z+drift*dt,-4.7,4.7)}}
 }
 // Soft separation keeps teammates from occupying the same position.
 for(let j=0;j<7;j++){if(j===i)continue;const o=teams[t][j],dx=p.position.x-o.position.x,dz=p.position.z-o.position.z,d=Math.hypot(dx,dz);if(d>.001&&d<FORMATION_SPACING){const push=(FORMATION_SPACING-d)*.5;p.position.x+=dx/d*push;p.position.z+=dz/d*push}}
 const moving=Math.hypot(u.vel.x,u.vel.z)>.10;u.swim=THREE.MathUtils.damp(u.swim,moving?1:0,3.8,dt);
 if(moving&&!keeper)p.rotation.y=THREE.MathUtils.dampAngle(p.rotation.y,Math.atan2(u.vel.x,u.vel.z),5,dt);
 const phase=time*6.2+u.phase;p.position.y=.012+Math.sin(time*2.4+u.phase)*.025;
 p.rotation.z=Math.sin(phase)*.025*u.swim;p.rotation.x=Math.sin(phase*.5)*.018*u.swim;
 const r=u.rig,armL=r.shoulders[0],armR=r.shoulders[1];
 if(u.actionTime>0)u.actionTime=Math.max(0,u.actionTime-dt);else if(u.action!=='idle')u.action='idle';
 // Alternating freestyle recovery blended with water-polo eggbeater/treading posture.
 const swimWave=Math.sin(phase),tread=.42+u.swim*.58;
 // Continuous sculling keeps every athlete alive at rest; stronger alternating recovery while travelling.
 for(let side=0;side<2;side++){const arm=r.shoulders[side],sgn=side===0?-1:1;arm.pivot.rotation.x=.16+tread*(.22+Math.max(0,swimWave*sgn)*.92);arm.pivot.rotation.z=sgn*(.28+tread*.12)+Math.sin(phase*.72+side*Math.PI)*.12;arm.elbow.rotation.x=-.25-tread*(.18+Math.max(0,-swimWave*sgn)*.72);}
 r.hip.rotation.x=Math.sin(phase*1.7)*(.07+tread*.12);
 r.legs.forEach((leg,k)=>{leg.thigh.rotation.x=Math.sin(phase*1.7+k*Math.PI)*(.16+tread*.28);leg.shin.rotation.x=-.12+Math.max(0,Math.sin(phase*1.7+k*Math.PI))*(.16+tread*.28);leg.foot.rotation.x=.12+Math.sin(phase*1.7+k*Math.PI)*.18});
 if(u.action==='pass'||u.action==='shot'){
  const q=1-u.actionTime/(u.action==='shot'?.82:.72),wind=Math.sin(Math.min(1,q*1.4)*Math.PI/2);
  armR.pivot.rotation.x=-.65-wind*1.9;armR.pivot.rotation.z=2.15+wind*.48;armR.elbow.rotation.x=-1.0+wind*.7;
  armL.pivot.rotation.x=.8;armL.pivot.rotation.z=-.55;armL.elbow.rotation.x=-.8;
  r.torso.rotation.x=-.12-wind*.2;
 }else if(u.action==='catch'){
  const q=u.actionTime/.5;armL.pivot.rotation.x=-.8*q;armR.pivot.rotation.x=-.8*q;armL.pivot.rotation.z=-1.75*q;armR.pivot.rotation.z=1.75*q;
 }else{r.torso.rotation.x=0}
 if(keeper&&u.dive>0){
  u.dive=Math.max(0,u.dive-dt*1.25);p.rotation.z=u.diveSide*u.dive*.95;p.rotation.x=-.28*u.dive;
  p.position.z=THREE.MathUtils.damp(p.position.z,u.diveTargetZ||p.position.z,3.5,dt);p.position.y=.02+u.dive*.14;
  armL.pivot.rotation.x=-1.25*u.dive;armR.pivot.rotation.x=-1.25*u.dive;armL.pivot.rotation.z=-1.25*u.dive;armR.pivot.rotation.z=1.25*u.dive;
 }else if(keeper){p.rotation.z=0;p.rotation.x=0;p.position.x=t?10.35:-10.35}
 if(time-u.lastSplash>(moving?.22:1.25)){if(moving||!keeper||u.dive>.05){splashAt(p.position.x+(Math.random()-.5)*.48,p.position.z+(Math.random()-.5)*.48,moving?.72:.28);u.lastSplash=time}}
}
function update(dt,time){
 if(waterMat.userData.shader)waterMat.userData.shader.uniforms.uTime.value=time;
 const a=waterGeo.attributes.position;for(let i=0;i<a.count;i++){const x=waterBase[i*3],z=waterBase[i*3+2];a.array[i*3+1]=Math.sin(x*.85+time*1.55)*.035+Math.cos(z*1.35-time*1.2)*.025+Math.sin((x+z)*.55+time)*.018}a.needsUpdate=true;waterGeo.computeVertexNormals();
 for(let t=0;t<2;t++)for(let i=0;i<7;i++){updatePlayer(teams[t][i],t,i,dt,time);const pl=teams[t][i];if(pl.userData.swim>.35&&Math.random()<dt*2.2)wakeAt(pl.position.x-.25*Math.sign(pl.userData.vel.x||1),pl.position.z)}
 if(owner){const p=teams[owner.team][owner.index];ball.position.set(p.position.x+(owner.team===0?.48:-.48)+Math.sin(time*4.2)*.035,.58+Math.sin(time*7)*.055,p.position.z+.08+Math.cos(time*3.8)*.035);ball.rotation.x+=dt*3.2;ball.rotation.z+=dt*2.1;}
 else{
 ballVelocity.y-=9.81*dt;ball.position.addScaledVector(ballVelocity,dt);
 if(ball.position.y<.28){ball.position.y=.28;ballVelocity.y=Math.max(0,-ballVelocity.y*.24);ballVelocity.x*=.91;ballVelocity.z*=.91;if(Math.hypot(ballVelocity.x,ballVelocity.z)>.9&&Math.random()<.22)splashAt(ball.position.x,ball.position.z,.55)}
 ballVelocity.multiplyScalar(Math.pow(ball.position.y>.34?.997:.975,dt*60));
 if(passTarget){
  const q=teams[passTarget.team][passTarget.index],d=Math.hypot(ball.position.x-q.position.x,ball.position.z-q.position.z);
  if(d<.78&&ball.position.y<1.25&&ball.position.y>.18){setOwner(passTarget.team,passTarget.index);toast('CLEAN CATCH')}
  else if(passTarget.expires>0)passTarget.expires-=dt;else{passTarget=null;toast('LOOSE BALL')}
 }
 if(shot&&!shotState?.keeperChecked){
  const defendingTeam=ballVelocity.x>=0?1:0,keeper=teams[defendingTeam][6],goalLine=defendingTeam===1?11.25:-11.25,crossTime=(goalLine-ball.position.x)/ballVelocity.x;
  if(crossTime>0&&crossTime<.65){
   const pz=ball.position.z+ballVelocity.z*crossTime,py=ball.position.y+ballVelocity.y*crossTime-4.905*crossTime*crossTime;
   keeper.userData.dive=1;keeper.userData.action='save';keeper.userData.actionTime=.8;keeper.userData.diveSide=Math.sign(pz-keeper.position.z)||1;keeper.userData.diveTargetZ=clamp(pz,-1.5,1.5);shotState.keeperChecked=true;
   if(Math.abs(pz-keeper.position.z)<1.8&&py<2.05&&py>.25&&Math.random()<.76){
    ballVelocity.x=-Math.abs(ballVelocity.x)*.62;ballVelocity.z+=(pz-keeper.position.z)*1.1;ballVelocity.y=Math.max(1.4,ballVelocity.y*.45);
    shot=false;shotState=null;splashAt(keeper.position.x,keeper.position.z,2.1);toast('GOALKEEPER SAVE!')
   }
  }
 }
 if(shot&&ball.position.x>11.7&&Math.abs(ball.position.z)<1.35&&ball.position.y<1.34)goal(0);
 else if(shot&&ball.position.x< -11.7&&Math.abs(ball.position.z)<1.35&&ball.position.y<1.34)goal(1);
 if(Math.abs(ball.position.x)>12.2){ball.position.x=clamp(ball.position.x,-12.1,12.1);ballVelocity.x*=-.45;shot=false;shotState=null}
 if(Math.abs(ball.position.z)>5.5){ball.position.z=clamp(ball.position.z,-5.5,5.5);ballVelocity.z*=-.45}
}
 ballShadow.position.x=ball.position.x;ballShadow.position.z=ball.position.z;
 if(owner&&owner.team===0){let closest=-1,dist=1.12;for(let k=0;k<6;k++){const d=teams[1][k].position.distanceTo(teams[0][owner.index].position);if(d<dist){dist=d;closest=k}}if(closest>=0&&Math.random()<dt*.32){setOwner(1,closest);toast('OPPOSITION STEAL')}}
 // Update splash droplets.
 for(let i=splashGroup.children.length-1;i>=0;i--){const d=splashGroup.children[i];d.userData.life-=dt;d.userData.v.y-=3.4*dt;d.position.addScaledVector(d.userData.v,dt);if(d.userData.life<=0||d.position.y<.03){splashGroup.remove(d);d.geometry.dispose();d.material.dispose()}}
 $('status').textContent=owner?(owner.team===0?'AZURE POSSESSION':'CORAL POSSESSION'):'BALL IN TRANSIT';
 if(!training){seconds=Math.max(0,seconds-dt);$('timer').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;if(seconds<=0){live=false;toast('FULL TIME');setTimeout(()=>{$('gameHud').style.display='none';showScreen('home')},1500)}}
 if(toastLeft>0){toastLeft-=dt;if(toastLeft<=0)$('toast').style.opacity=0}
 const targetX=clamp(ball.position.x*.16,-2,2);camera.position.x+=(targetX-camera.position.x)*dt*1.5;camera.lookAt(targetX*.35,0,0);
}
let last=performance.now();function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.033);last=now;if(live)update(dt,now/1000);renderer.render(scene,camera)}requestAnimationFrame(frame);
function resize(){camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth/innerHeight<.7?47:40;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35))}addEventListener('resize',resize);resize();

// Profile and menus.
function enterHome(name){$('playerName').textContent=name;$('avatar').textContent=name[0].toUpperCase();$('profileTitle').textContent=name;showScreen('home')}
$('createProfile').onclick=()=>{const name=$('newName').value.trim();if(!name){$('signupError').textContent='Enter a player name first.';return}localStorage.setItem('aquaProfile',JSON.stringify({name,email:$('newEmail').value.trim()}));enterHome(name)};
try{const saved=JSON.parse(localStorage.getItem('aquaProfile')||'null');if(saved?.name)enterHome(saved.name)}catch{}
$('offlineBtn').onclick=()=>showScreen('setup');$('practiceBtn').onclick=()=>start(true);$('onlineBtn').onclick=()=>showScreen('online');$('startMatch').onclick=()=>start(false);
$('backHome1').onclick=$('backHome2').onclick=$('backHome3').onclick=()=>showScreen('home');$('backOnline').onclick=()=>showScreen('online');$('profileBtn').onclick=()=>showScreen('profile');
$('resetProfile').onclick=()=>{localStorage.removeItem('aquaProfile');showScreen('signup')};
$('createRoom').onclick=()=>{$('roomCode').textContent=Math.random().toString(36).slice(2,8).toUpperCase();showScreen('lobby')};
$('joinRoom').onclick=()=>{$('onlineNotice').textContent='Online multiplayer still needs the Cloudflare room server. This preview does not pretend a local code is an online room.'};
$('copyRoom').onclick=async()=>{try{await navigator.clipboard.writeText($('roomCode').textContent);$('copyRoom').textContent='COPIED'}catch{$('copyRoom').textContent='SELECT THE CODE'}};
$('pass').addEventListener('pointerdown',e=>{e.preventDefault();pass()});$('shoot').addEventListener('pointerdown',e=>{e.preventDefault();shoot()});$('tackle').addEventListener('pointerdown',e=>{e.preventDefault();tackle()});$('exit').onclick=()=>{live=false;$('gameHud').style.display='none';showScreen('home')};
const joy=$('joystick'),knob=$('knob');let pointer=null;function joyMove(e){const r=joy.getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),d=Math.hypot(dx,dy),max=43;if(d>max){dx=dx/d*max;dy=dy/d*max}knob.style.transform=`translate(${dx}px,${dy}px)`;const mag=Math.min(1,Math.hypot(dx,dy)/max);move.x=mag<.08?0:dx/max;move.z=mag<.08?0:dy/max}
joy.onpointerdown=e=>{e.preventDefault();pointer=e.pointerId;joy.setPointerCapture(pointer);joyMove(e)};joy.onpointermove=e=>{if(e.pointerId===pointer)joyMove(e)};function endJoy(e){if(e.pointerId!==pointer)return;pointer=null;move={x:0,z:0};knob.style.transform='translate(0,0)'}joy.onpointerup=endJoy;joy.onpointercancel=endJoy;
const sprintBtn=$('sprint');sprintBtn.onpointerdown=()=>sprint=true;['pointerup','pointercancel','pointerleave'].forEach(e=>sprintBtn.addEventListener(e,()=>sprint=false));
