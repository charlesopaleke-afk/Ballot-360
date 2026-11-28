import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const cast = [
 {id:"tunde",name:"Tunde",role:"First-time voter",place:[-7,0,-4],colour:0x3e9b72,task:"A neighbour offers Tunde cash for his vote. Help him choose a safe, independent response.",choices:[["Decline calmly and walk away","Good call. He keeps his choice independent and avoids escalating the encounter.",20],["Take the cash and promise a vote","A vote is a private choice. Accepting pressure can undermine independence.",0],["Start an argument in the street","Confrontation can escalate. Disengage and use lawful reporting channels.",5]]},
 {id:"ada",name:"Ada",role:"Informed voter",place:[7,0,-6],colour:0xd28c45,task:"Ada sees a viral message claiming the polling unit has moved, but it has no source or date.",choices:[["Check an official notice before sharing","Exactly. Verify the source, date and details through official channels.",20],["Forward it to every group","Unverified messages can mislead neighbours. Pause before sharing.",0],["Ask who first sent the message","A useful first step. Confirm it with an authoritative source before acting.",10]]},
 {id:"mama",name:"Mama Bisi",role:"Community voice",place:[-8,0,7],colour:0xb8758a,task:"Mama Bisi is worried because someone demands a photo proving how she voted.",choices:[["Keep the ballot secret and refuse","Correct. No one is entitled to proof of your private choice.",20],["Send a photo to avoid trouble","This can compromise ballot secrecy and expose you to coercion.",0],["Hand over the phone","Keep control of your device. Move to a safer place if pressured.",0]]},
 {id:"cashman",name:"Mr. Cashman",role:"Fictional campaign agent",place:[8,0,7],colour:0x9b6b4b,task:"Mr. Cashman pressures residents with gifts and asks them to support a particular option.",choices:[["Reject inducement without confrontation","A calm refusal protects independent decision-making and personal safety.",20],["Ask for a bigger gift","Vote buying weakens free choice and can create further pressure.",0],["Threaten him publicly","Avoid escalation. Prioritise safety and consider appropriate lawful reporting.",5]]},
 {id:"observer",name:"Observer",role:"Evidence-based guide",place:[0,0,-11],colour:0x5f87b5,task:"The Observer asks how you would respond to a suspicious claim about election-day procedures.",choices:[["Record what you know and verify through official sources","Good practice: distinguish observation from rumour and verify before sharing.",20],["Publish the allegation immediately","Unverified claims can spread confusion. Check credible evidence first.",0],["Add details you heard from a friend","Separate facts from hearsay. Do not embellish an account.",0]]},
 {id:"peace",name:"Peace Officer",role:"Community safety guide",place:[0,0,11],colour:0x7d8b58,task:"A crowd nearby becomes hostile after an argument. People urge you to join them.",choices:[["Move to safety and avoid confrontation","Safety first. Avoid escalation and use appropriate lawful channels.",20],["Join the crowd","Crowd situations can escalate quickly. Do not put yourself or others at risk.",0],["Post an accusation without checking","Unverified claims can inflame tensions. Verify before posting.",0]]}
];

const buildings = [
 {name:"Community Hall",x:-11,z:-1,w:5,h:3.2,d:4,c:0xe6d9bd,roof:0x4c7059},
 {name:"Neighbourhood Market",x:11,z:-1,w:5,h:3.4,d:4,c:0xe9c98d,roof:0x9a6844},
 {name:"Polling Unit",x:-1,z:-12,w:5.2,h:3.1,d:4,c:0xdce8dd,roof:0x47785c},
 {name:"Civic Information Centre",x:-1,z:12,w:5.5,h:3.5,d:4,c:0xd8e2ee,roof:0x58799d}
];

function makePerson(colour, isPlayer=false) {
 const group=new THREE.Group();
 const skin=new THREE.MeshStandardMaterial({color:0x8b5b40,roughness:.9});
 const shirt=new THREE.MeshStandardMaterial({color:colour,roughness:.85});
 const trousers=new THREE.MeshStandardMaterial({color:isPlayer?0x273b35:0x34443c,roughness:.9});
 const head=new THREE.Mesh(new THREE.SphereGeometry(.28,16,12),skin); head.position.y=1.55; group.add(head);
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.58,4,8),shirt); body.position.y=.98; group.add(body);
 const legs=new THREE.Mesh(new THREE.BoxGeometry(.18,.52,.2),trousers); legs.position.set(-.12,.38,0); group.add(legs);
 const leg2=legs.clone(); leg2.position.x=.12; group.add(leg2);
 const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.38,3,6),skin); arm.position.set(-.34,1.02,0); arm.rotation.z=-.25; group.add(arm);
 const arm2=arm.clone(); arm2.position.x=.34; arm2.rotation.z=.25; group.add(arm2);
 return group;
}

export default function World3D({state="Ogun"}) {
 const canvasRef=useRef(null), worldRef=useRef(null), keys=useRef({}), playerPosition=useRef(new THREE.Vector3(0,0,1));
 const [playerName,setPlayerName]=useState(()=>localStorage.getItem("b360_world_name")||"");
 const [nameDraft,setNameDraft]=useState("");
 const [nearest,setNearest]=useState(null);
 const [dialogue,setDialogue]=useState(null);
 const [completed,setCompleted]=useState(()=>JSON.parse(localStorage.getItem("b360_world_missions")||"[]"));
 const [score,setScore]=useState(()=>Number(localStorage.getItem("b360_world_score")||0));
 const [toast,setToast]=useState("Explore the neighbourhood. Walk close to a character and tap TALK.");
 const [showMap,setShowMap]=useState(false);
 const [avatar,setAvatar]=useState("Explorer");
 const [webglError,setWebglError]=useState(false);

 useEffect(()=>{
  const canvas=canvasRef.current; if(!canvas) return;
  let renderer,frame=0,alive=true,lastUi=0;
  try {
   renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
   renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
   renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
   renderer.outputColorSpace=THREE.SRGBColorSpace;
   renderer.setClearColor(0xa9c7bb,1);
   const scene=new THREE.Scene(); scene.background=new THREE.Color(0xa9c7bb); scene.fog=new THREE.Fog(0xa9c7bb,27,62);
   const camera=new THREE.PerspectiveCamera(48,canvas.clientWidth/canvas.clientHeight,.1,120);
   camera.position.set(0,10,15);
   scene.add(new THREE.HemisphereLight(0xf1f6e8,0x657a67,2.0));
   const sun=new THREE.DirectionalLight(0xfff1d5,2.5); sun.position.set(-10,20,8); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
   const ground=new THREE.Mesh(new THREE.PlaneGeometry(54,54),new THREE.MeshStandardMaterial({color:0x82a77c,roughness:1})); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
   const roadMat=new THREE.MeshStandardMaterial({color:0x777f78,roughness:1});
   const road=new THREE.Mesh(new THREE.PlaneGeometry(5.2,48),roadMat); road.rotation.x=-Math.PI/2; road.position.y=.015; scene.add(road);
   const cross=new THREE.Mesh(new THREE.PlaneGeometry(48,4.5),roadMat); cross.rotation.x=-Math.PI/2; cross.position.y=.018; scene.add(cross);
   const pathMat=new THREE.MeshStandardMaterial({color:0xd4c7a8,roughness:1});
   for(const [x,z,w,d] of [[-1,-12,2,8],[-1,12,2,8],[-11,-1,8,2],[11,-1,8,2]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),pathMat);p.rotation.x=-Math.PI/2;p.position.set(x,.025,z);scene.add(p);}
   const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.92});
   // Low-rise community buildings, verandas, windows and roofs.
   buildings.forEach(b=>{
    const base=new THREE.Mesh(new THREE.BoxGeometry(b.w,b.h,b.d),mat(b.c));base.position.set(b.x,b.h/2,b.z);base.castShadow=true;base.receiveShadow=true;scene.add(base);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(Math.max(b.w,b.d)*.78,.9,4),mat(b.roof));roof.rotation.y=Math.PI/4;roof.scale.set(1,.75,.9);roof.position.set(b.x,b.h+.35,b.z);roof.castShadow=true;scene.add(roof);
    for(let i=-1;i<=1;i++){const win=new THREE.Mesh(new THREE.BoxGeometry(.62,.75,.08),mat(0x547b7a));win.position.set(b.x+i*1.25,b.h*.57,b.z+b.d/2+.045);scene.add(win);}
    const door=new THREE.Mesh(new THREE.BoxGeometry(.72,1.55,.1),mat(0x775b43));door.position.set(b.x,b.h*.25,b.z+b.d/2+.06);scene.add(door);
   });
   // Trees, compound walls and street lamps.
   for(let i=0;i<22;i++){
    const x=((i*17)%43)-21,z=((i*23)%43)-21;
    if(Math.abs(x)<4.5||Math.abs(z)<4.2||buildings.some(b=>Math.abs(x-b.x)<4&&Math.abs(z-b.z)<4)) continue;
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,1.4,7),mat(0x79583e));trunk.position.set(x,.7,z);scene.add(trunk);
    const crown=new THREE.Mesh(new THREE.SphereGeometry(.85,9,7),mat(i%2?0x477a4c:0x5b8951));crown.position.set(x,1.85,z);crown.scale.y=1.25;crown.castShadow=true;scene.add(crown);
   }
   for(let z=-18;z<=18;z+=9){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.07,3.7,7),mat(0x485d55));pole.position.set(3.8,1.85,z);scene.add(pole);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),mat(0xf5e5a8));lamp.position.set(3.8,3.75,z);scene.add(lamp);}
   const player=makePerson(avatar==="Builder"?0x9a7447:avatar==="Student"?0x4f80a0:0x26714e,true);player.position.copy(playerPosition.current);scene.add(player);
   const npcRefs=cast.map(n=>{const g=makePerson(n.colour);g.position.set(n.place[0],0,n.place[2]);g.userData.npcId=n.id;scene.add(g);return g;});
   const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
   const onPointer=(e)=>{const rect=canvas.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(npcRefs.flatMap(g=>g.children),false);if(hits.length){const group=npcRefs.find(g=>g.children.includes(hits[0].object));if(group){const npc=cast.find(n=>n.id===group.userData.npcId);if(npc){const dist=player.position.distanceTo(group.position);if(dist<5.8) setNearest(npc); else setToast("Walk closer to "+npc.name+" to start a conversation.");}}}};
   canvas.addEventListener("pointerdown",onPointer);
   const resize=()=>{if(!alive)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
   const observer=new ResizeObserver(resize);observer.observe(canvas);
   const tick=()=>{
    if(!alive)return;frame=requestAnimationFrame(tick);
    const p=player.position, k=keys.current;let dx=0,dz=0;
    if(k.ArrowUp||k.w)dz-=1;if(k.ArrowDown||k.s)dz+=1;if(k.ArrowLeft||k.a)dx-=1;if(k.ArrowRight||k.d)dx+=1;
    if(dx||dz){const len=Math.hypot(dx,dz);dx/=len;dz/=len;p.x=THREE.MathUtils.clamp(p.x+dx*.105,-22,22);p.z=THREE.MathUtils.clamp(p.z+dz*.105,-22,22);player.rotation.y=Math.atan2(dx,dz);}
    player.position.y=Math.abs(Math.sin(Date.now()*.009))*((dx||dz)?0.045:0);
    camera.position.lerp(new THREE.Vector3(p.x,p.y+8.4,p.z+11.5),.075);camera.lookAt(p.x,p.y+1,p.z-1.5);
    npcRefs.forEach((g,i)=>{g.rotation.y=Math.sin(Date.now()*.0007+i)*.09;});
    renderer.render(scene,camera);
    if(Date.now()-lastUi>220){lastUi=Date.now();let best=null,dist=99;cast.forEach(n=>{const d=p.distanceTo(new THREE.Vector3(n.place[0],0,n.place[2]));if(d<dist){best=n;dist=d;}});setNearest(dist<4.3?best:null);}
   };
   worldRef.current={scene,player,npcRefs,renderer,observer,canvas,onPointer};tick();
   return ()=>{alive=false;cancelAnimationFrame(frame);observer.disconnect();canvas.removeEventListener("pointerdown",onPointer);renderer.dispose();};
  } catch(e){setWebglError(true);return ()=>{alive=false;if(renderer)renderer.dispose();};}
 },[]);

 useEffect(()=>{const player=worldRef.current?.player;if(player?.children?.[1]?.material){player.children[1].material.color.setHex(avatar==="Builder"?0x9a7447:avatar==="Student"?0x4f80a0:0x26714e);}},[avatar]);
 useEffect(()=>{const down=e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","w","a","s","d","W","A","S","D"].includes(e.key)){e.preventDefault();keys.current[e.key.toLowerCase().startsWith("arrow")?e.key:e.key.toLowerCase()]=true;}};const up=e=>{keys.current[e.key.toLowerCase().startsWith("arrow")?e.key:e.key.toLowerCase()]=false;};window.addEventListener("keydown",down);window.addEventListener("keyup",up);return()=>{window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);};},[]);
 const start=()=>{const n=nameDraft.trim();if(!n)return;localStorage.setItem("b360_world_name",n);setPlayerName(n);setToast("Welcome, "+n+". Your first mission is waiting in the neighbourhood.");};
 const talk=()=>{if(!nearest)return;setDialogue(nearest);};
 const choose=(index)=>{const choice=dialogue.choices[index];if(!completed.includes(dialogue.id)){const next=[...completed,dialogue.id];setCompleted(next);localStorage.setItem("b360_world_missions",JSON.stringify(next));const total=score+choice[2];setScore(total);localStorage.setItem("b360_world_score",String(total));setToast(dialogue.name+": "+choice[1]);}else setToast("You have already completed this character's mission. Explore another part of the community.");setDialogue(null);};
 const press=(key)=>{keys.current[key]=true;};
 const release=(key)=>{keys.current[key]=false;};
 const styles={panel:{background:"rgba(13,39,32,.88)",color:"#f4f7ef",border:"1px solid rgba(255,255,255,.16)",borderRadius:14,backdropFilter:"blur(14px)",boxShadow:"0 12px 35px #142a2430"},button:{border:0,borderRadius:10,padding:"11px 14px",fontWeight:800,cursor:"pointer",minHeight:44}};
 return <section style={{padding:"22px clamp(12px,3vw,30px) 40px",maxWidth:1400,margin:"0 auto",color:"#173329"}}>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"end",gap:12,flexWrap:"wrap",marginBottom:14}}><div><div style={{fontSize:10,fontWeight:900,letterSpacing:2,color:"#4d8965"}}>BALLOT 360 · COMMUNITY SIMULATOR</div><h1 style={{fontSize:"clamp(26px,4vw,42px)",letterSpacing:-1.5,margin:"7px 0 4px"}}>Welcome to Greenfield</h1><p style={{margin:0,color:"#6d7d73",fontSize:13}}>A fictional Nigerian neighbourhood · Learning context: {state}</p></div><div style={{display:"flex",gap:8,flexWrap:"wrap"}}><span style={{background:"#e3eee4",padding:"9px 12px",borderRadius:30,fontSize:11,fontWeight:800}}>⭐ {score} learning points</span><span style={{background:"#e3eee4",padding:"9px 12px",borderRadius:30,fontSize:11,fontWeight:800}}>✓ {completed.length}/6 missions</span></div></div>
  <div style={{position:"relative",height:"min(70vh,680px)",minHeight:480,borderRadius:18,overflow:"hidden",background:"#9bb8aa",boxShadow:"0 22px 55px #173a2822",border:"1px solid #cbd9ce"}}>
   <canvas ref={canvasRef} style={{width:"100%",height:"100%",display:"block",touchAction:"none"}}/>
   <div style={{position:"absolute",top:14,left:14,padding:"12px 14px",...styles.panel,maxWidth:245}}><div style={{fontSize:9,letterSpacing:1.6,color:"#a9d4b6",fontWeight:900}}>YOUR CHARACTER</div><b style={{display:"block",marginTop:5}}>{playerName||"New resident"}</b><span style={{fontSize:10,color:"#c5d4c9"}}>{avatar} · Greenfield community</span></div>
   <div style={{position:"absolute",top:14,right:14,padding:"12px 14px",...styles.panel,maxWidth:225}}><div style={{fontSize:9,letterSpacing:1.5,color:"#a9d4b6",fontWeight:900}}>CURRENT OBJECTIVE</div><b style={{display:"block",fontSize:12,marginTop:5}}>Meet your neighbours</b><span style={{fontSize:10,color:"#c5d4c9"}}>Walk around and talk to all six characters</span></div>
   <div style={{position:"absolute",left:14,bottom:14,padding:"10px 13px",...styles.panel,fontSize:10,color:"#d8e6dc"}}>WASD / arrow keys to walk · Drag or tap characters to select</div>
   <div style={{position:"absolute",right:14,bottom:14,display:"grid",gridTemplateColumns:"repeat(3,44px)",gap:4}}>
    <span/><button style={{...styles.button,background:"#ffffffdc",color:"#173329"}} onPointerDown={()=>press("w")} onPointerUp={()=>release("w")} onPointerLeave={()=>release("w")} aria-label="Walk forward">↑</button><span/>
    <button style={{...styles.button,background:"#ffffffdc",color:"#173329"}} onPointerDown={()=>press("a")} onPointerUp={()=>release("a")} onPointerLeave={()=>release("a")} aria-label="Walk left">←</button>
    <button style={{...styles.button,background:"#ffffffdc",color:"#173329"}} onPointerDown={()=>press("s")} onPointerUp={()=>release("s")} onPointerLeave={()=>release("s")} aria-label="Walk backward">↓</button>
    <button style={{...styles.button,background:"#ffffffdc",color:"#173329"}} onPointerDown={()=>press("d")} onPointerUp={()=>release("d")} onPointerLeave={()=>release("d")} aria-label="Walk right">→</button>
   </div>
   {webglError&&<div style={{position:"absolute",inset:0,display:"grid",placeItems:"center",background:"#e8eee8",padding:25,textAlign:"center",color:"#234333"}}><div><b>3D graphics are unavailable in this browser.</b><p>Try enabling hardware acceleration or opening Ballot 360 in a browser with WebGL support.</p></div></div>}
   {nearest&&!dialogue&&<div style={{position:"absolute",left:"50%",bottom:18,transform:"translateX(-50%)",...styles.panel,padding:12,display:"flex",alignItems:"center",gap:12,minWidth:240}}><div><b style={{display:"block",fontSize:13}}>{nearest.name}</b><span style={{fontSize:10,color:"#c5d4c9"}}>{nearest.role}</span></div><button onClick={talk} style={{...styles.button,background:"#bde2c5",color:"#143b2b",marginLeft:"auto"}}>TALK</button></div>}
   {dialogue&&<div style={{position:"absolute",inset:0,background:"#071c16a8",display:"grid",placeItems:"center",padding:16}}><div style={{...styles.panel,width:"min(480px,100%)",padding:22}}><div style={{fontSize:9,letterSpacing:1.5,color:"#b6dfc0",fontWeight:900}}>COMMUNITY CONVERSATION</div><h2 style={{margin:"8px 0 2px",fontSize:25}}>{dialogue.name}</h2><div style={{fontSize:11,color:"#c3d5c8"}}>{dialogue.role}</div><p style={{fontSize:13,lineHeight:1.7,color:"#eef4ef",margin:"18px 0"}}>{dialogue.task}</p><div style={{fontSize:9,letterSpacing:1.3,color:"#a9d4b6",fontWeight:900,marginBottom:9}}>HOW WILL YOU RESPOND?</div>{dialogue.choices.map((c,i)=><button key={i} onClick={()=>choose(i)} style={{display:"block",width:"100%",textAlign:"left",marginTop:8,padding:12,borderRadius:9,border:"1px solid #ffffff2b",background:"#ffffff12",color:"#f4f7ef",fontSize:12,minHeight:48,cursor:"pointer"}}>{String.fromCharCode(65+i)}. {c[0]}</button>)}<button onClick={()=>setDialogue(null)} style={{...styles.button,background:"transparent",color:"#d3e3d7",marginTop:10}}>Leave conversation</button></div></div>}
  </div>
  <div style={{display:"grid",gridTemplateColumns:"minmax(0,1.35fr) minmax(240px,.65fr)",gap:14,marginTop:14}}>
   <div style={{...styles.panel,background:"#fff",color:"#1b382b",border:"1px solid #e0e9e1",padding:16,boxShadow:"none"}}><div style={{fontSize:9,letterSpacing:1.5,fontWeight:900,color:"#668a70"}}>NEIGHBOURHOOD MISSIONS</div><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:8,marginTop:12}}>{cast.map(n=><div key={n.id} style={{border:"1px solid #e5ece5",borderRadius:10,padding:10,background:completed.includes(n.id)?"#edf6ee":"#fff"}}><b style={{fontSize:11}}>{completed.includes(n.id)?"✓ ":""}{n.name}</b><div style={{fontSize:9,color:"#809087",marginTop:3}}>{n.role}</div><div style={{fontSize:9,color:completed.includes(n.id)?"#4b8a5d":"#a27b43",marginTop:8,fontWeight:800}}>{completed.includes(n.id)?"MISSION COMPLETE":"NOT YET MET"}</div></div>)}</div></div>
   <div style={{...styles.panel,background:"#fff",color:"#1b382b",border:"1px solid #e0e9e1",padding:16,boxShadow:"none"}}><div style={{fontSize:9,letterSpacing:1.5,fontWeight:900,color:"#668a70"}}>FIELD GUIDE</div><p style={{fontSize:11,lineHeight:1.65,color:"#718078"}}>Explore the hall, market, polling unit and civic information centre. Every character is fictional. Your choices teach integrity, information literacy, ballot secrecy and peaceful participation.</p><div style={{fontSize:10,fontWeight:800,color:"#477b55"}}>Progress saves on this browser · No login required</div><button onClick={()=>{localStorage.removeItem("b360_world_name");localStorage.removeItem("b360_world_missions");localStorage.removeItem("b360_world_score");setPlayerName("");setCompleted([]);setScore(0);setToast("Create a new character to begin again.");}} style={{...styles.button,background:"#edf4ee",color:"#42694d",marginTop:12}}>Reset game</button></div>
  </div>
  {toast&&<div role="status" style={{marginTop:12,padding:"11px 14px",borderRadius:10,background:"#e8f1e9",color:"#426b4d",fontSize:11}}>{toast}</div>}
  {!playerName&&<div style={{position:"fixed",inset:0,zIndex:60,background:"#071c16b8",display:"grid",placeItems:"center",padding:18}}><form onSubmit={e=>{e.preventDefault();start();}} style={{width:"min(420px,100%)",background:"#fff",borderRadius:18,padding:25,boxShadow:"0 25px 80px #071c1655"}}><div style={{fontSize:9,letterSpacing:1.6,fontWeight:900,color:"#4d8965"}}>CREATE YOUR CHARACTER</div><h2 style={{fontSize:28,margin:"8px 0"}}>Your story starts here.</h2><p style={{fontSize:12,color:"#718078",lineHeight:1.6}}>Choose a name and a look for your resident. No account or personal information is needed.</p><label style={{display:"block",fontSize:11,fontWeight:800,marginTop:17}}>Character name<input autoFocus value={nameDraft} onChange={e=>setNameDraft(e.target.value)} maxLength={18} placeholder="e.g. Chidi" style={{display:"block",width:"100%",padding:12,marginTop:7,border:"1px solid #dce6dd",borderRadius:9,font:"inherit"}}/></label><label style={{display:"block",fontSize:11,fontWeight:800,marginTop:13}}>Character style<select value={avatar} onChange={e=>setAvatar(e.target.value)} style={{display:"block",width:"100%",padding:12,marginTop:7,border:"1px solid #dce6dd",borderRadius:9,font:"inherit",background:"#fff"}}><option>Explorer</option><option>Builder</option><option>Student</option></select></label><button type="submit" disabled={!nameDraft.trim()} style={{...styles.button,width:"100%",marginTop:18,background:"#1d6a4c",color:"#fff",opacity:nameDraft.trim()?1:.5}}>Enter Greenfield community →</button><div style={{fontSize:9,color:"#89958d",marginTop:12}}>Greenfield is a fictional learning environment, not a real location or election report.</div></form></div>}
 </section>;
}
