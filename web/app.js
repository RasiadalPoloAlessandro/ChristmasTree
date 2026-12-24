import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const host = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x071421, 0.035);
const camera = new THREE.PerspectiveCamera(42, host.clientWidth / host.clientHeight, 0.1, 100);
camera.position.set(7.5, 6.2, 10.5);
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(host.clientWidth, host.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
host.appendChild(renderer.domElement);
// Controlli orbitali semplici integrati.
const cameraTarget = new THREE.Vector3(0, 2.7, 0);
let cameraRadius = camera.position.distanceTo(cameraTarget);
let cameraTheta = Math.atan2(camera.position.x - cameraTarget.x, camera.position.z - cameraTarget.z);
let cameraPhi = Math.acos((camera.position.y - cameraTarget.y) / cameraRadius);
let dragging = false, pointerX = 0, pointerY = 0;
renderer.domElement.style.touchAction = 'none';
renderer.domElement.addEventListener('pointerdown', e => {
  dragging = true; pointerX = e.clientX; pointerY = e.clientY;
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - pointerX, dy = e.clientY - pointerY;
  pointerX = e.clientX; pointerY = e.clientY;
  cameraTheta -= dx * 0.006;
  cameraPhi = THREE.MathUtils.clamp(cameraPhi + dy * 0.006, 0.18, Math.PI - 0.18);
});
function stopDrag() { dragging = false; }
renderer.domElement.addEventListener('pointerup', stopDrag);
renderer.domElement.addEventListener('pointercancel', stopDrag);
renderer.domElement.addEventListener('wheel', e => {
  e.preventDefault();
  cameraRadius = THREE.MathUtils.clamp(cameraRadius + e.deltaY * 0.008, 5, 20);
}, { passive: false });
function updateCamera() {
  const sinPhi = Math.sin(cameraPhi);
  camera.position.set(
    cameraTarget.x + cameraRadius * sinPhi * Math.sin(cameraTheta),
    cameraTarget.y + cameraRadius * Math.cos(cameraPhi),
    cameraTarget.z + cameraRadius * sinPhi * Math.cos(cameraTheta)
  );
  camera.lookAt(cameraTarget);
}
updateCamera();

const ambient = new THREE.AmbientLight(0xb9d8ff, 0.45); scene.add(ambient);
const key = new THREE.PointLight(0xffd69a, 85, 24); key.position.set(4,7,5); scene.add(key);
const fill = new THREE.PointLight(0x5b9cff, 35, 20); fill.position.set(-5,3,-4); scene.add(fill);
const tree = new THREE.Group(); scene.add(tree);
const green = new THREE.MeshStandardMaterial({color:0x0b633e, roughness:.83, metalness:.02});
const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,1.15,12), new THREE.MeshStandardMaterial({color:0x68401f,roughness:1}));
trunk.position.y=.55; tree.add(trunk);
for(let i=0;i<5;i++){
  const radius=2.15-i*.34, height=2.45, y=1.1+i*.82;
  const layer=new THREE.Mesh(new THREE.ConeGeometry(radius,height,48,1),green);
  layer.position.y=y; layer.castShadow=true; layer.receiveShadow=true; tree.add(layer);
}
const gold = new THREE.MeshStandardMaterial({color:0xf4c96b,metalness:.75,roughness:.22,emissive:0x7a3d08,emissiveIntensity:.18});
const starShape = new THREE.Shape();
for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2===0?.48:.21; const x=Math.cos(a)*r,y=Math.sin(a)*r;i===0?starShape.moveTo(x,y):starShape.lineTo(x,y);}
starShape.closePath();
const star = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape,{depth:.12,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:2}),gold);
star.position.set(0,5.75,0); tree.add(star);
const topperLight=new THREE.PointLight(0xffd45e,18,5);topperLight.position.set(0,6,0);tree.add(topperLight);

const palette = {
 classic:[0xd92735,0xf5c451,0x258bd0,0xf4eee0],
 gold:[0xf5c451,0xd6a85e,0xffe6ad,0x9f7535],
 ice:[0xbfeaff,0xeaf6ff,0x7bbce8,0x8799b4],
 rainbow:[0xf02c68,0xffa52f,0x34c7a1,0x7765e8,0xf4df43]
};
let ornaments=[];
const sphereGeo=new THREE.SphereGeometry(.115,20,16);
function buildOrnaments(mode='classic'){
  ornaments.forEach(o=>{tree.remove(o);o.geometry.dispose();o.material.dispose();}); ornaments=[];
  const colors=palette[mode];
  for(let row=0;row<5;row++){
    const y=1.2+row*.82, maxR=1.85-row*.34;
    const count=11+row*3;
    for(let j=0;j<count;j++){
      const a=j/count*Math.PI*2+(row%2)*.18;
      const r=maxR*(.76+Math.random()*.17);
      const mat=new THREE.MeshStandardMaterial({color:colors[(j+row*2)%colors.length],metalness:.68,roughness:.2,emissive:colors[(j+row*2)%colors.length],emissiveIntensity:.12});
      const ball=new THREE.Mesh(sphereGeo,mat);
      ball.position.set(Math.cos(a)*r,y+(Math.random()-.5)*.24,Math.sin(a)*r);
      ball.castShadow=true; tree.add(ball); ornaments.push(ball);
    }
  }
}
buildOrnaments();

const bulbs=[];
const bulbColors=[0xffd45c,0xff4c68,0x55dfff,0x8cff9a,0xd78aff];
const bulbGeo=new THREE.SphereGeometry(.055,12,10);
for(let strand=0;strand<3;strand++){
  const turns=2.2, count=95;
  for(let i=0;i<count;i++){
    const t=i/(count-1), y=.85+t*4.55, a=t*Math.PI*2*turns+strand*2.1;
    const r=2.02-t*1.72;
    const mat=new THREE.MeshBasicMaterial({color:bulbColors[(i+strand*7)%bulbColors.length]});
    const bulb=new THREE.Mesh(bulbGeo,mat); bulb.position.set(Math.cos(a)*r,y,Math.sin(a)*r);tree.add(bulb);bulbs.push(bulb);
  }
}
const bulbLights=bulbs.filter((_,i)=>i%18===0).map((b,i)=>{const l=new THREE.PointLight(bulbColors[i%bulbColors.length],2.2,2.2);b.add(l);return l;});

// Pavimento circolare e pacchi regalo
const floor=new THREE.Mesh(new THREE.CircleGeometry(4.8,64),new THREE.MeshStandardMaterial({color:0x102638,roughness:.8,metalness:.12}));
floor.rotation.x=-Math.PI/2;floor.position.y=-.04;scene.add(floor);
const ring=new THREE.Mesh(new THREE.TorusGeometry(3.2,.018,8,100),new THREE.MeshBasicMaterial({color:0xc9a65a}));
ring.rotation.x=Math.PI/2;ring.position.y=.02;scene.add(ring);
for(let i=0;i<9;i++){
 const a=i/9*Math.PI*2,r=2.65,x=Math.cos(a)*r,z=Math.sin(a)*r;
 const c=[0x9e2335,0x1d7b59,0xd5a64c][i%3];
 const box=new THREE.Mesh(new THREE.BoxGeometry(.55,.48,.5),new THREE.MeshStandardMaterial({color:c,roughness:.45}));
 box.position.set(x,.24,z);box.castShadow=true;scene.add(box);
 const ribbon=new THREE.Mesh(new THREE.BoxGeometry(.09,.5,.52),gold);ribbon.position.set(x,.24,z);scene.add(ribbon);
}
const snowGeo=new THREE.BufferGeometry(), snowCount=700, positions=new Float32Array(snowCount*3);
for(let i=0;i<snowCount;i++){positions[i*3]=(Math.random()-.5)*18;positions[i*3+1]=Math.random()*11;positions[i*3+2]=(Math.random()-.5)*18;}
snowGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
const snow=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xd9edff,size:.035,transparent:true,opacity:.75}));scene.add(snow);

let speed=.7, spinning=true, lightsOn=true, brightness=.75, last=0;
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.05), t=clock.elapsedTime;
 if(spinning) tree.rotation.y+=dt*speed*.42;
 bulbs.forEach((b,i)=>{const pulse=.45+.55*(.5+.5*Math.sin(t*3.1+i*.31));b.scale.setScalar(lightsOn?(.65+pulse*.65):.01);});
 bulbLights.forEach((l,i)=>l.intensity=lightsOn?brightness*(1.2+Math.sin(t*3+i*2)*.65):0);
 topperLight.intensity=lightsOn?18*brightness:0;
 const p=snow.geometry.attributes.position;
 for(let i=0;i<snowCount;i++){p.array[i*3+1]-=dt*(.35+(i%7)*.07);if(p.array[i*3+1]<0)p.array[i*3+1]=11;}
 p.needsUpdate=true;
 updateCamera();renderer.render(scene,camera);
}
animate();
document.querySelector('#loading').remove();
function bindRange(id,output,format,fn){const el=document.getElementById(id),out=document.getElementById(output);el.addEventListener('input',()=>{out.textContent=format(el.value);fn(Number(el.value));});}
bindRange('speed','speedValue',v=>`${Number(v).toFixed(1)}×`,v=>speed=v);
bindRange('brightness','brightnessValue',v=>`${v}%`,v=>{brightness=v/100;renderer.toneMappingExposure=.8+brightness*.5;});
bindRange('ambience','ambienceValue',v=>`${v}%`,v=>ambient.intensity=v/100);
document.querySelector('#ornamentColor').addEventListener('change',e=>buildOrnaments(e.target.value));
document.querySelector('#pauseSpin').addEventListener('click',e=>{spinning=!spinning;e.currentTarget.textContent=spinning?'⏸ Ferma rotazione':'▶ Riprendi rotazione';});
document.querySelector('#toggleLights').addEventListener('click',e=>{lightsOn=!lightsOn;e.currentTarget.textContent=lightsOn?'💡 Spegni luci':'✨ Accendi luci';});
const audio=document.querySelector('#audio');
document.querySelector('#audioFile').addEventListener('change',e=>{const file=e.target.files?.[0];if(file){if(audio.dataset.url)URL.revokeObjectURL(audio.dataset.url);const url=URL.createObjectURL(file);audio.src=url;audio.dataset.url=url;audio.load();}});
window.addEventListener('resize',()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);});
