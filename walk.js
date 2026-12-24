// Walking outside the flat: street, gate, garage, stairs, lift lobby and up to the front door.
import * as T from 'three';
export function walker({A,GR,LEVEL}){const p={x:0,z:0,h:0,vh:0,yaw:0,pitch:0,vy:0,vp:0,sx:0,sz:0,bob:0,sp:0,rv:1.75},R=.24,tmp=[],I=.0254;let door=0,doorT=0;
 const bx=(x,z)=>[x/I+5,z/I+5],own=()=>Math.abs(p.h-LEVEL)<.5,zone=()=>{const[x,y]=bx(p.x,p.z);return x>314&&x<556&&y>-6&&y<230?'core':x>-60&&x<920&&y>-90&&y<575?'plot':'street'};
 const out=(cx,cz,r)=>{const X=p.x-cx,Z=p.z-cz,d=Math.hypot(X,Z);if(d<r&&d>1e-5){p.x=cx+X/d*r;p.z=cz+Z/d*r;return true}};
 const rect=(s,pad=0)=>{const qx=Math.max(s.x0,Math.min(s.x1,p.x)),qz=Math.max(s.z0,Math.min(s.z1,p.z));if(qx===p.x&&qz===p.z){const d=[p.x-s.x0,s.x1-p.x,p.z-s.z0,s.z1-p.z],m=Math.min(...d),i=d.indexOf(m);if(i===0)p.x=s.x0-R;else if(i===1)p.x=s.x1+R;else if(i===2)p.z=s.z0-R;else p.z=s.z1+R;return}out(qx,qz,R+pad)};
 const obb=c=>{const X=p.x-c.x,Z=p.z-c.z;if(X*X+Z*Z>60||Math.abs((c.y||0)-p.h)>2)return;const s=Math.sin(c.a),k=Math.cos(c.a);let l=X*k-Z*s,f=X*s+Z*k;const ol=c.hw+R-Math.abs(l),of=c.hl+R-Math.abs(f);if(ol<=0||of<=0)return;if(ol<of)l+=ol*(Math.sign(l)||1);else f+=of*(Math.sign(f)||1);p.x=c.x+l*k+f*s;p.z=c.z-l*s+f*k};
 // plot walls and garage parts by a small grid
 const C=1.5,grid=new Map(),put=(s,k)=>{let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(s)};for(const s of GR.rects)for(let i=Math.floor((s.x0-.4)/C);i<=Math.floor((s.x1+.4)/C);i++)for(let j=Math.floor((s.z0-.4)/C);j<=Math.floor((s.z1+.4)/C);j++)put(s,i+','+j);
 const doorBox={x0:419*I,x1:427*I,z0:184*I,z1:224*I,h0:LEVEL,h1:LEVEL+2.1};
 const solid=(hero,cars)=>{const z=zone(),f=p.h+.4,t=p.h+1.65;if(z!=='street'){for(const s of grid.get(Math.floor(p.x/C)+','+Math.floor(p.z/C))||[])if(s.h1>f&&s.h0<t)rect(s);for(const s of GR.dyn())if(s.h1>f&&s.h0<t)rect(s);if(door<.8&&own())rect(doorBox);if(p.h<2){for(const c of GR.parked)obb({...c,hl:A.DIM[c.k][0],hw:A.DIM[c.k][1],x:c.g.position.x,z:c.g.position.z,a:c.g.rotation.y,y:c.g.position.y+LEVEL});for(const c of GR.cars)if(c.g.visible)obb({x:c.g.position.x,z:c.g.position.z,a:c.g.rotation.y,y:c.g.position.y+LEVEL,hl:2.3,hw:.93});for(const q of GR.folk())if(Math.abs(q.y+LEVEL-p.h)<1.2)out(q.x,q.z,.5)}}
  if(z!=='core'){if(z==='street'||p.h<.3)for(const s of A.hash.near(p.x,p.z,.6,tmp)){if(z==='plot'&&s.y1===2)continue;if(p.h+.6<s.y0||p.h+.6>s.y1)continue;const ex=s.bx-s.ax,ez=s.bz-s.az,k=Math.max(0,Math.min(1,((p.x-s.ax)*ex+(p.z-s.az)*ez)/(ex*ex+ez*ez||1)));out(s.ax+ex*k,s.az+ez*k,R+.04)}for(const c of cars)obb(c);if(hero)obb(hero)}};
 const floor=()=>{const z=zone();const L=z==='street'?[A.road.height(p.x,p.z,p.h)]:GR.heights(p.x,p.z);let b=-99;for(const v of L)if(v<=p.h+.42&&v>b)b=v;return b===-99?Math.min(...L):b};
 const tick=dt=>{door+=(doorT-door)*Math.min(1,dt*2.3);if(Math.abs(door-doorT)<.004)door=doorT};
 // ix right, iz back; run is a multiplier
 function step(dt,ix,iz,run,hero,cars){const ly=1-Math.exp(-dt*18);{const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}const q=1-Math.exp(-dt*(l>.05?7.5:11));p.sx+=(ix-p.sx)*q;p.sz+=(iz-p.sz)*q;p.rv+=((run?4.6:1.75)-p.rv)*(1-Math.exp(-dt*(run?3.6:6)))}p.vy+=(p.yaw-p.vy)*ly;p.vp+=(p.pitch-p.vp)*ly;tick(dt);
  const st=GR.stairs(p.x,p.z)&&zone()==='core'?.72:1,v=p.rv*st,c=Math.cos(p.yaw),n=Math.sin(p.yaw);let mx=(p.sx*c+p.sz*n)*v*dt,mz=(-p.sx*n+p.sz*c)*v*dt;const q=Math.hypot(mx,mz);p.sp=q/Math.max(dt,1e-4);const N=Math.max(1,Math.ceil(q/.08));const x0=p.x,z0=p.z;for(let i=0;i<N;i++){p.x+=mx/N;p.z+=mz/N;solid(hero,cars)}if(!q)solid(hero,cars);
  const g=floor();if(p.air){p.vh-=9.81*dt;p.h+=p.vh*dt;if(p.vh<0&&p.h<=g){p.h=g;p.air=false;p.land=Math.min(1,-p.vh/5);p.vh=0}}else if(g<p.h-.45){p.vh-=9.81*dt;p.h=Math.max(g,p.h+p.vh*dt)}else{p.vh=0;p.h+=(g-p.h)*Math.min(1,dt*13)}const gone=Math.hypot(p.x-x0,p.z-z0);p.gone=gone;p.bob+=gone*4.1;return gone}
 const set=(x,z,yaw,h)=>{p.sp=0;p.rv=1.75;p.land=0;p.x=x;p.z=z;p.yaw=p.vy=yaw;p.pitch=p.vp=0;p.sx=p.sz=0;p.h=h??0;p.vh=0;p.air=false;const g=floor();p.h=g};
 const plan=(x,y,yaw,h)=>set((x-5)*I,(y-5)*I,yaw,h);
 // what can be done from here
 const act=(hero)=>{const[x,y]=bx(p.x,p.z);if(own()&&x>424&&x<486&&y>176&&y<230)return doorT?['door','Close the door']:['door','Open the door'];if(x>470&&x<540&&y>90&&y<150){if(p.h<1)return['up','Take the lift up'];if(own())return['down','Take the lift down'];return['down','Take the lift down']}return null};
 return{p,jump(){if(!p.air&&!GR.stairs(p.x,p.z)){p.air=true;p.vh=3.9}},step,tick,set,plan,zone,own,act,floor,get door(){return door},open(v=!doorT){doorT=v?1:0},setDoor(v){door=doorT=v},bx}}
