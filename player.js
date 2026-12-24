// The playing character, made after the owner's own pictures: walks, runs and stands.
import * as T from 'three';
import{glb}from'./city.js';
export async function player(){const L=new T.TextureLoader(),q=await glb('me'),tx=async(n,s=true)=>{const t=await L.loadAsync('w/p_me_'+n);t.flipY=false;t.anisotropy=8;if(s)t.colorSpace=T.SRGBColorSpace;return t},[hd,hn,bd,bn,op,hr,fu]=await Promise.all([tx('head.jpg'),tx('hn.jpg',false),tx('body.jpg'),tx('bn.jpg',false),tx('opac.webp'),tx('hair.webp'),tx('fur.webp')]);
 // hair is shaded as one soft mass: both faces of a strand take the light from outside the head
 const soft=o=>{const m=new T.MeshPhysicalMaterial({side:T.DoubleSide,alphaToCoverage:true,...o});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')};m.customProgramCacheKey=()=>'hair';return m};
 const S=(o)=>new T.MeshStandardMaterial({roughness:.82,...o}),M={head:S({map:hd,normalMap:hn,roughness:.56}),body:S({map:bd,normalMap:bn}),opac:S({map:op,color:0x2a211e,alphaTest:.4,side:T.DoubleSide}),frame:S({color:0x0b0b0c,roughness:.4,metalness:.15}),lens:new T.MeshPhysicalMaterial({color:0xdfe8ea,roughness:.02,specularIntensity:.45,transparent:true,opacity:.035,depthWrite:false}),curl:soft({map:hr,alphaTest:.42,roughness:.7,specularIntensity:.07}),jacket:S({color:0x070708,normalMap:bn,roughness:.78,side:T.DoubleSide}),lapel:S({color:0x0a0a0c,roughness:.62,side:T.DoubleSide}),button:S({color:0x050506,roughness:.25,side:T.DoubleSide})};for(let i=1;i<6;i++)M['fur'+i]=soft({map:fu,alphaTest:.22+i*.09,roughness:.75,specularIntensity:.25});
 const g=new T.Group();q.scene.traverse(o=>{if(!o.isMesh)return;o.material=M[o.material.name.split('_')[1].split('.')[0]]||M.body;const fn=o.material===M.lens||/fur/.test(o.material===M.body?'':Object.keys(M).find(k=>M[k]===o.material));o.castShadow=!fn;o.receiveShadow=o.material!==M.lens;o.frustumCulled=false});g.add(q.scene);const mx=new T.AnimationMixer(q.scene),A={};for(const k of['walk','run','idle']){const a=A[k]=mx.clipAction(q.animations.find(a=>a.name.includes(k)));a.play();a.setEffectiveWeight(k==='idle'?1:0)}
 // One gait clock drives walk and run together. Its rate is the step rate people really use at that speed: walking after
 // measured gait (101 steps a minute at 1.0 m/s, 118 at 1.32, 141 at 1.87), running about 160 to 172. What the step rate does not
 // cover the legs do, by reaching further from the hip, so the planted foot travels exactly as fast as the ground
 const CAD=[[0,58],[.5,76],[1,101],[1.32,118],[1.87,141],[2.4,152],[3,160],[4.4,170],[6,178]],cadence=s=>{for(let i=1;i<CAD.length;i++)if(s<=CAD[i][0]){const[a,b]=CAD[i-1],[c,d]=CAD[i];return b+(d-b)*(s-a)/(c-a)}return 178};
 const bone=n=>q.scene.getObjectByName(T.PropertyBinding.sanitizeNodeName('Bip01 '+n)),B={};for(const[k,n]of Object.entries({pel:'Pelvis',sp:'Spine',sp1:'Spine1',hd:'Head',nk:'Neck',lt:'L Thigh',rt:'R Thigh',lc:'L Calf',rc:'R Calf',lf:'L Foot',rf:'R Foot',la:'L UpperArm',ra:'R UpperArm',le:'L Forearm',re:'R Forearm',lo:'L Toe0',ro:'R Toe0'}))B[k]=bone(n);
 const D={walk:A.walk.getClip().duration,run:A.run.getClip().duration},off={walk:0,run:0},V0={walk:1.02,run:3.0},GY={walk:0,run:0},v=new T.Vector3(),u=new T.Vector3();A.walk.timeScale=A.run.timeScale=0;
 const only=k=>{for(const j in A)A[j].setEffectiveWeight(j===k?1:0)};
 // read both clips once: when each foot leads, and how fast the planted foot travels under the hips
 for(const k of['walk','run']){only(k);let c=0,s=0,N=48;const F=[];for(let i=0;i<N;i++){A[k].time=i/N*D[k];mx.update(0);q.scene.updateMatrixWorld(true);const p=[B.lo||B.lf,B.ro||B.rf].map(f=>f.getWorldPosition(v).toArray());F.push(p);const d=p[0][2]-p[1][2];c+=d*Math.cos(i/N*6.28318);s+=d*Math.sin(i/N*6.28318)}off[k]=Math.atan2(s,c)/6.28318;const lo=[0,1].map(f=>Math.min(...F.map(p=>p[f][1]))),L=[];GY[k]=Math.min(...lo);for(let i=0;i<N;i++)for(const f of[0,1]){const a=F[i][f],b=F[(i+1)%N][f];if(a[1]<lo[f]+.022&&b[1]<lo[f]+.022)L.push(-(b[2]-a[2])/(D[k]/N))}L.sort((a,b)=>a-b);const m=L[L.length>>1];if(m>.4&&m<8)V0[k]=m}
 const w={walk:0,run:0,idle:1};let h=0,ph=0,jump=0,dip=0,low=0,turn=0,acc=0,sp0=0,look=0;only('idle');
 // bend a joint about a line fixed to the body: x is across, y is up
 const qa=new T.Quaternion(),qp=new T.Quaternion(),X=new T.Vector3(),Y=new T.Vector3(0,1,0);const bend=(b,ax,r)=>{if(!b||Math.abs(r)<.002)return;b.parent.getWorldQuaternion(qp);qa.setFromAxisAngle(ax,r);b.quaternion.premultiply(qp.clone().invert().multiply(qa).multiply(qp))};
 // legs reach k times as far fore and aft: each foot is moved along the way of travel and hip and knee are solved for it
 const LG=[['lt','lc','lf'],['rt','rc','rf']].map(n=>({n,H:new T.Vector3(),K:new T.Vector3(),A:new T.Vector3(),G:new T.Vector3()})),e1=new T.Vector3(),e2=new T.Vector3(),e3=new T.Vector3(),q0=new T.Quaternion(),q1=new T.Quaternion();
 const turnW=(b,qw)=>{b.parent.getWorldQuaternion(qp);b.quaternion.premultiply(qp.clone().invert().multiply(qw).multiply(qp));b.updateWorldMatrix(false,true)};
 let sink=0;const stride=(k,c)=>{const fx=Math.sin(h),fz=Math.cos(h);let dn=0;for(const l of LG){B[l.n[0]].getWorldPosition(l.H);B[l.n[1]].getWorldPosition(l.K);B[l.n[2]].getWorldPosition(l.A);l.a=l.H.distanceTo(l.K);l.b=l.K.distanceTo(l.A);const f=(l.A.x-l.H.x)*fx+(l.A.z-l.H.z)*fz;l.G.set(l.A.x+fx*f*(k-1),l.A.y,l.A.z+fz*f*(k-1));const L=(l.a+l.b)*.992,hz=Math.hypot(l.G.x-l.H.x,l.G.z-l.H.z);dn=Math.max(dn,(l.H.y-l.G.y)-Math.sqrt(Math.max(.01,L*L-hz*hz)))}
  // when a long step would overstretch the leg the hips come down, as they do at every double support
  sink=Math.max(0,Math.min(.085,dn));q.scene.position.y-=sink;g.updateMatrixWorld(true);
  for(const l of LG){const[t,s_,f]=l.n.map(n=>B[n]);l.H.y-=sink;l.K.y-=sink;l.A.y-=sink;f.getWorldQuaternion(q0);const d=Math.min((l.a+l.b)*.998,Math.max(.2,l.H.distanceTo(l.G))),ang=(x)=>Math.acos(Math.max(-1,Math.min(1,(l.a*l.a+l.b*l.b-x*x)/(2*l.a*l.b)))),now=ang(l.H.distanceTo(l.A)),nx=ang(d);
   // knees only fold backwards: the axis runs across the body
   e1.subVectors(l.H,l.K);e2.subVectors(l.A,l.K);e3.crossVectors(e2,e1);if(e3.lengthSq()<1e-5||e3.dot(X)<0)e3.copy(X);e3.normalize();qa.setFromAxisAngle(e3,now-nx);turnW(s_,qa.clone());f.getWorldPosition(l.A);
   e1.subVectors(l.A,l.H).normalize();e2.subVectors(l.G,l.H).normalize();qa.setFromUnitVectors(e1,e2);turnW(t,qa.clone());
   // the foot keeps the angle it had to the ground
   f.getWorldQuaternion(q1);turnW(f,q0.clone().multiply(q1.invert()))}};
 // s: x y z on the ground, sp speed, dir way of travel or null, air, land 0..1, low 0..1 for bending into a car, face fixed heading, cam heading of the camera
 const update=(dt,s)=>{const sp=s.sp;let dh=0;if(s.face!==undefined&&s.face!==null){dh=Math.atan2(Math.sin(s.face-h),Math.cos(s.face-h))*Math.min(1,dt*14);h+=dh}else if(sp>.12&&s.dir!==null){let e=Math.atan2(Math.sin(s.dir-h),Math.cos(s.dir-h));dh=Math.max(-10*dt,Math.min(10*dt,e*(1-Math.exp(-dt*10))));h+=dh}
  const e9=1-Math.exp(-dt*9),dt_=Math.max(dt,.001);turn+=(dh/dt_-turn)*e9;acc+=((sp-sp0)/dt_-acc)*(1-Math.exp(-dt*7));sp0=sp;jump+=((s.air?1:0)-jump)*(1-Math.exp(-dt*(s.air?13:16)));if(s.land)dip=Math.max(dip,s.land);dip*=Math.exp(-dt*7.5);low=s.low||0;
  g.position.set(s.x,s.y,s.z);g.rotation.y=h;if(!g.visible)return;
  const r=Math.min(1,Math.max(0,(sp-2.0)/1.3)),m=Math.min(1,sp/.8),t={idle:1-m,walk:m*(1-r),run:m*r};for(const k in w){w[k]+=(t[k]-w[k])*e9;A[k].setEffectiveWeight(w[k])}
  const st=Math.max(.5,(w.walk*V0.walk*D.walk+w.run*V0.run*D.run+1e-4)/(w.walk+w.run+1e-4)),want=sp/Math.max(.05,cadence(sp)/120*st),reach=Math.max(.72,Math.min(1.5,want)),mv=Math.min(1,(w.walk+w.run)*1.05);ph=(ph+(s.air?.25:1)*sp*dt/(st*reach))%1;for(const k of['walk','run'])A[k].time=((ph+off[k])%1+1)%1*D[k];mx.update(dt);
  const lean=Math.max(-.15,Math.min(.15,turn*sp*.012));q.scene.rotation.set(Math.max(-.10,Math.min(.13,acc*.018)),0,-lean);
  const c=low+dip*.42,TH=low*1.42+dip*.40,KN=low*1.42+dip*.82,AB=KN-TH,base=s.air?0:Math.max(0,GY.run-GY.walk)*w.run,drop=.43*(1-Math.cos(TH))+.43*(1-Math.cos(AB));q.scene.position.y=-drop-base;
  g.updateMatrixWorld(true);X.set(Math.cos(h),0,-Math.sin(h));const go=(b,ax,r)=>{bend(b,ax,r);b&&b.updateWorldMatrix(false,true)};
  if(mv>.05&&!s.air&&low<.05)stride(1+(reach-1)*mv,c);
  // a runner leans a few degrees from the hips and keeps the head level; arms swing further as the stride opens
  if(w.run>.02){go(B.sp,X,.055*w.run);go(B.sp1,X,.035*w.run);go(B.nk,X,-.08*w.run)}
  if(mv>.05){const a=Math.sin((ph)*6.28318),k=Math.max(0,reach-1)*mv*(w.run>.5?.75:.55);go(B.la,X,Math.cos(ph*6.28318)*k);go(B.ra,X,-Math.cos(ph*6.28318)*k)}
  if(c>.01){go(B.lt,X,-TH);go(B.lc,X,KN);go(B.lf,X,-AB);go(B.rt,X,-TH);go(B.rc,X,KN);go(B.rf,X,-AB);const bw=dip*.24+Math.sin(Math.min(1,low)*Math.PI)*.42;go(B.sp,X,bw*.6);go(B.sp1,X,bw*.4);go(B.nk,X,-bw*.6);if(low){go(B.ra,X,-low*.5);go(B.la,X,-low*.5);go(B.re,X,-low*.35);go(B.le,X,-low*.35)}}
  // a hand to the door
  if(s.arm>.01){const b=s.side>0?'l':'r';go(B[b+'a'],X,-s.arm*1.05);go(B[b+'e'],X,-s.arm*.35)}
  if(jump>.01){go(B.lt,X,-jump*.75);go(B.lc,X,jump*1.05);go(B.rt,X,-jump*.12);go(B.rc,X,jump*.75);go(B.la,X,-jump*.5);go(B.ra,X,jump*.45);go(B.sp,X,jump*.10)}
  // the head turns a little to where the player looks
  if(s.cam!==undefined&&s.cam!==null){let e=Math.atan2(Math.sin(s.cam-h),Math.cos(s.cam-h));e=Math.abs(e)>1.9?0:Math.max(-.8,Math.min(.8,e));look+=(e*(1-c)-look)*(1-Math.exp(-dt*5));go(B.nk,Y,look*.35);go(B.hd,Y,look*.45)}};
 return{g,M,hair:[M.curl,...Object.keys(M).filter(k=>k.startsWith('fur')).map(k=>M[k])],update,get h(){return h},cadence,gait:{V0,off,D,GY},bones:B,face(a){h=a;turn=0;g.rotation.y=a}}}
