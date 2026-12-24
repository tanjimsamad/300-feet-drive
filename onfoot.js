// On foot: the camera over the shoulder, and getting in and out of cars
import * as T from 'three';
const cl=(v,a,b)=>v<a?a:v>b?b:v,ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),ease=t=>{t=cl(t,0,1);return t*t*(3-2*t)};
export function onfoot({A,PH,WK,GR,cam,LEVEL,view}){// view: yaw, pitch and the time of the last look, shared with the mouse code
 const pv={x:0,y:0,z:0},st={zoom:3.2,d:3.2,k:1,seq:null,run:0,hold:0},tmp=[],R3=[0,-.17,.17],W3=[-.55,.55];
 const rel=(c,l,f)=>{const s=Math.sin(c.a),k=Math.cos(c.a);return[c.x+l*k+f*s,c.z-l*s+f*k]};
 // --- what stands between two points: walls and buildings, then cars. Gives the free share of the way, 0 to 1
 let walls=[];const gather=(x,z,r)=>{walls=A.hash.near(x,z,r,tmp).filter(s=>!s.pole&&Math.hypot(s.bx-s.ax,s.bz-s.az)>.5&&s.y1-s.y0>1)};
 const cars=()=>[...A.near_().filter(c=>!c.hide),...PH.yard,PH.body()];let cs=[];
 const ray=(ax,ay,az,bx,by,bz)=>{let t=1;const dx=bx-ax,dz=bz-az,dy=by-ay;for(const s of walls){const ex=s.bx-s.ax,ez=s.bz-s.az,q=dx*ez-dz*ex;if(Math.abs(q)<1e-7)continue;const u=((s.ax-ax)*ez-(s.az-az)*ex)/q;if(u<0||u>=t)continue;const v=((s.ax-ax)*dz-(s.az-az)*dx)/q;if(v<-.02||v>1.02)continue;const y=ay+dy*u;if(y>s.y0-.1&&y<s.y1+.12)t=u}
  for(const c of cs){const s=Math.sin(c.a),k=Math.cos(c.a),X=ax-c.x,Z=az-c.z,lx=X*k-Z*s,lz=X*s+Z*k,vx=dx*k-dz*s,vz=dx*s+dz*k;let a=0,b=t,ok=true;for(const[o,v,h]of[[lx,vx,c.hw+.08],[lz,vz,c.hl+.08],[ay-c.y-(c.ht||HT[c.k]||1.5)/2,dy,(c.ht||HT[c.k]||1.5)/2+.05]]){if(Math.abs(v)<1e-7){if(Math.abs(o)>h){ok=false;break}continue}let p=(-h-o)/v,q=(h-o)/v;if(p>q)[p,q]=[q,p];a=Math.max(a,p);b=Math.min(b,q);if(a>=b){ok=false;break}}if(ok&&a>0&&a<t)t=a}return t};
 const HT={sedan:1.46,hatch:1.5,suv:1.85,van:1.95,bus:3.1,truck:2.9,cng:1.7};
 const boxed=(x,z,h)=>{for(const s of GR.rects)if(h>s.h0-.06&&h<s.h1+.06&&x>s.x0-.13&&x<s.x1+.13&&z>s.z0-.13&&z<s.z1+.13)return true;return false};
 // --- the camera
 function camera(dt,me,tp){const p=WK.p,far=Math.hypot(p.x-pv.x,p.z-pv.z)>3||Math.abs(p.h-pv.y)>2.5;if(far||dt>=1){pv.x=p.x;pv.z=p.z;pv.y=p.h;st.d=Math.min(st.d,st.zoom)}else{const a=1-Math.exp(-dt*17),b=1-Math.exp(-dt*9);pv.x+=(p.x-pv.x)*a;pv.z+=(p.z-pv.z)*a;pv.y+=(p.h-pv.y)*b}
  const run=cl((p.sp-2)/2.4,0,1);st.run+=(run-st.run)*(1-Math.exp(-dt*3));
  if(!me||!tp){const b=Math.min(1,p.sp/1.5);cam.position.set(p.x,p.h+1.56-.5*(st.low||0)+Math.sin(p.bob*2)*.016*b-LEVEL,p.z);cam.rotation.set(p.vp,p.vy,Math.sin(p.bob)*.0016*b,'YXZ');lens(66,.09);if(me)me.g.visible=false;return}
  const z=WK.zone(),core=z==='core',plot=z==='plot',want=st.zoom*(core?.52:plot?.74:1)+st.run*.35,c=Math.cos(p.vy),s=Math.sin(p.vy),cp=Math.cos(p.vp),bx=s*cp,by=-Math.sin(p.vp),bz=c*cp,sh=(core?.2:.36)*Math.min(1,want/2.6),y=pv.y+1.5-.45*(st.low||0);
  gather(pv.x,pv.z,want+1.2);cs=cars().filter(q=>Math.abs(q.x-pv.x)+Math.abs(q.z-pv.z)<want+8&&(q.b&&q.kind!=='parked'?Math.hypot(q.vx,q.vz):Math.abs(q.v||0))<1.5);
  const k=Math.max(0,ray(pv.x,y,pv.z,pv.x+c*(sh+.25),y,pv.z-s*(sh+.25))*(sh+.25)-.25),ox=pv.x+c*k,oz=pv.z-s*k,L=want+.3;
  // the middle rays are a hard stop, the wide ones ease the camera in before a corner arrives
  let hard=L,soft=L;for(const q of R3)hard=Math.min(hard,ray(ox,y,oz,ox+bx*L+c*q,y+by*L,oz+bz*L-s*q)*L);for(const q of W3)soft=Math.min(soft,Math.max(.35,ray(ox,y,oz,ox+bx*L+c*q,y+by*L,oz+bz*L-s*q))*L);
  if(core||plot)for(let t=.15;t<L;t+=.12)if(boxed(ox+bx*t,oz+bz*t,y+by*t)){hard=Math.min(hard,t+.1);break}
  hard=Math.max(.02,Math.min(want,hard-.3));soft=Math.min(want,Math.max(.6,soft-.3),hard+.6);if(soft<st.d-.02){st.d+=(soft-st.d)*(1-Math.exp(-dt*9));st.hold=.25}else if((st.hold-=dt)<0)st.d+=(soft-st.d)*(1-Math.exp(-dt*3.2));if(st.d>hard)st.d=hard;const d=st.d;
  const X=ox+bx*d,Z=oz+bz*d;let Y=y+by*d;const g=A.road.height(X,Z,pv.y+.5)+.28;Y=Math.max(core||plot?pv.y+.28:g,Y);if(core||plot&&pv.y<2)Y=Math.min(pv.y+2.28,Y);
  cam.position.set(X,Y-LEVEL,Z);cam.rotation.set(p.vp,p.vy,0,'YXZ');lens(58+st.run*4,.16);const q=st.seq;me.g.visible=d>.78&&!(q&&q.door&&(q.k==='out'&&q.t<.13||q.k==='in'&&q.t>q.T-.03))}
 const lens=(f,n)=>{if(Math.abs(cam.fov-f)>.03||cam.near!==n){cam.fov=f;cam.near=n;cam.updateProjectionMatrix()}};
 // --- one camera glides into the next instead of cutting
 const B={t:1,T:1,p:new T.Vector3(),q:new T.Quaternion(),f:60};const glide=T_=>{B.p.copy(cam.position);B.q.copy(cam.quaternion);B.f=cam.fov;B.t=0;B.T=T_};
 const blend=dt=>{if(B.t>=1)return;B.t=Math.min(1,B.t+dt/B.T);const k=ease(B.t);cam.position.lerpVectors(B.p,cam.position,k);const q=cam.quaternion.clone();cam.quaternion.slerpQuaternions(B.q,q,k);cam.fov=B.f+(cam.fov-B.f)*k;cam.updateProjectionMatrix()};
 // --- cars
 const gap=c=>{const X=WK.p.x-c.x,Z=WK.p.z-c.z,s=Math.sin(c.a),k=Math.cos(c.a);return Math.hypot(Math.max(0,Math.abs(X*k-Z*s)-c.hw),Math.max(0,Math.abs(X*s+Z*k)-c.hl))};
 // the nearest car within reach that is standing and on its wheels
 function reach(){let b=null,m=1.7;for(const c of cars()){if(Math.abs(c.x-WK.p.x)+Math.abs(c.z-WK.p.z)>9||Math.abs((c.y||0)-WK.p.h)>1.1||c.race||c.tip||c.air||c.gone)continue;if((c.b&&c.kind!=='parked'?Math.hypot(c.vx,c.vz):Math.abs(c.v||0))>1.4)continue;const d=gap(c);if(d<m){m=d;b=c}}return b}
 const free=(x,z,y,from,self)=>{if(Math.abs(A.road.height(x,z,y+.4)-y)>.5)return false;gather(x,z,3);cs=cars().filter(c=>c!==self&&!(self&&self.me&&c.me));if(ray(from[0],y+.9,from[1],x,y+.9,z)<1)return false;for(const s of walls){const ex=s.bx-s.ax,ez=s.bz-s.az,k=cl(((x-s.ax)*ex+(z-s.az)*ez)/(ex*ex+ez*ez||1),0,1);if(y+.6>s.y0&&y+.6<s.y1&&Math.hypot(x-s.ax-ex*k,z-s.az-ez*k)<.3)return false}for(const c of cs){const X=x-c.x,Z=z-c.z,s=Math.sin(c.a),k=Math.cos(c.a);if(Math.abs((c.y||0)-y)<2&&Math.abs(X*k-Z*s)<c.hw+.3&&Math.abs(X*s+Z*k)<c.hl+.3)return false}return!boxed(x,z,y+.8)};
 const doors=c=>{const dz=c.dz??.2;const D=PH.DOOR[c.k];return[[-1,dz],[1,dz]].map(([s,f])=>D?({s,out:rel(c,s*(c.hw+.72),f-(D.slide?0:.34)),by:rel(c,s*(c.hw+.22),f-.05),sill:rel(c,s*(c.hw-.58),f-.12),sy:D.sy}):({s,out:rel(c,s*(c.hw+.55),f),by:rel(c,s*(c.hw+.3),f),sill:rel(c,s*(c.hw+.05),f),sy:0}))};
 // out by the driver's door on the right, else the left, else round the back or front. False when there is no room at all
 function leave(me){const c=PH.body(),D=doors(c),o=[c.x,c.z];let q=D.find(d=>free(...d.out,c.y,rel(c,0,c.dz??.2),c));if(!q){const e=[[0,-c.hl-.6],[0,c.hl+.6],[-c.hw-.6,-c.hl*.8],[c.hw+.6,-c.hl*.8]].map(v=>rel(c,...v)).find(v=>free(...v,c.y,o,c));if(!e)return false;q={out:e,sill:e,by:e,sy:0}}
  view.yaw=c.a+Math.PI;view.pitch=-.10;WK.set(q.out[0],q.out[1],view.yaw,c.y+.2);WK.p.vp=WK.p.pitch=view.pitch;const f0=Math.atan2(q.out[0]-c.x,q.out[1]-c.z);if(me)me.face(q.s?c.a-q.s*-Math.PI/2:f0);st.d=st.zoom;pv.x=q.out[0];pv.z=q.out[1];pv.y=WK.p.h;const door=!!q.s&&!!PH.DOOR[c.k]&&PH.DR.move(c.g,c.k,q.s,1);st.low=1;st.sy=q.sy;const S0=door?.34:0;p_(q.sill);st.seq={k:'out',t:0,S:S0,T:.95+S0,door,c,side:q.s,a:q.sill,m:q.by,b:q.out,f0:q.s?c.a+q.s*Math.PI/2:f0,f1:c.a};return true}
 function p_(v){WK.p.x=v[0];WK.p.z=v[1]}
 const two=(q,k)=>{const a=k<.5?q.a:q.m,b=k<.5?q.m:q.b,u=k<.5?k*2:k*2-1;WK.p.x=a[0]+(b[0]-a[0])*u;WK.p.z=a[1]+(b[1]-a[1])*u};
 // in: walk to the nearer door, open it, sit down, pull it shut
 function enter(c){const D=doors(c).map(d=>({...d,m:Math.hypot(d.out[0]-WK.p.x,d.out[1]-WK.p.z),ok:free(...d.out,c.y,rel(c,0,c.dz??.2),c)})).sort((a,b)=>(a.ok?0:9)+a.m-(b.ok?0:9)-b.m)[0];st.seq={k:'go',t:0,c,d:D};}
 // runs in place of the walking keys while a sequence is on. Returns 'drive' when seated
 function sequence(dt,input){const q=st.seq,p=WK.p;q.t+=dt;if(q.k==='out'){const u=cl((q.t-q.S)/(q.T-q.S),0,1);two(q,ease(u));p.sp=0;st.low=1-ease(u*1.25);q.face=q.door?q.f1+ang(q.f0-q.f1)*ease(u*3)*(1-ease((u-.62)/.38)):q.f0+ang(q.f1-q.f0)*ease((u-.45)/.55);q.arm=0;if(u>=1){if(q.door){PH.DR.move(q.c.g,q.c.k,q.side,0,()=>st.thud&&st.thud())}st.seq=null;st.low=0}return}
  if(q.k==='go'){if(input&&q.t>.25){st.seq=null;return'stop'}const X=q.d.out[0]-p.x,Z=q.d.out[1]-p.z,m=Math.hypot(X,Z);if(m<.16||q.t>2.6){const door=!!PH.DOOR[q.c.k]&&PH.DR.move(q.c.g,q.c.k,q.d.s,1);if(door&&st.click)st.click();Object.assign(q,{k:'in',t:0,S:door?.42:0,T:(door?.42:0)+.85,door,side:q.d.s,a:[p.x,p.z],m:q.d.by,b:q.d.sill});st.sy=q.d.sy;return}const w=Math.min(1,m*2.2)/m,c=Math.cos(p.yaw),n=Math.sin(p.yaw);
   // round the corner of the car when the door is on its far side
   let wx=X*w,wz=Z*w;const C=q.c,s=Math.sin(C.a),k=Math.cos(C.a),l=(p.x-C.x)*k-(p.z-C.z)*s,f=(p.x-C.x)*s+(p.z-C.z)*k,ld=(q.d.out[0]-C.x)*k-(q.d.out[1]-C.z)*s;if(l*ld<0||Math.abs(l)<C.hw+.1&&Math.abs(f)>C.hl-.1){const gl=Math.sign(ld)*(C.hw+.5),gf=Math.sign(f)*(C.hl+.5),[tx,tz]=rel(C,Math.abs(f)>C.hl?gl:l,gf),dx=tx-p.x,dz=tz-p.z,dm=Math.hypot(dx,dz)||1;wx=dx/dm;wz=dz/dm}
   WK.step(dt,wx*c-wz*n,wx*n+wz*c,m>2.6,null,cars());return}
  if(q.k==='in'){const u=cl((q.t-q.S)/(q.T-q.S),0,1);two(q,ease(u));p.sp=0;st.low=ease((u-.2)/.8);q.arm=q.door?ease(q.t/.22)*(1-ease((q.t-.4)/.25)):0;{const s=Math.sin(q.c.a),c=Math.cos(q.c.a);const f=Math.atan2(-q.d.s*c,q.d.s*s);q.face=f+ang(q.c.a-f)*ease((u-.35)/.55)}if(q.t>=q.T){if(q.door)PH.DR.move(q.c.g,q.c.k,q.d.s,0,()=>st.thud&&st.thud());st.seq=null;st.low=0;return'drive'}}}
 return{st,camera,glide,blend,reach,leave,enter,sequence,cars,ray:(...a)=>{gather((a[0]+a[3])/2,(a[2]+a[5])/2,Math.hypot(a[3]-a[0],a[5]-a[2])/2+1);cs=cars();return ray(...a)},get gliding(){return B.t<1}}}
