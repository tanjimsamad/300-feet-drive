// Any car from the traffic can be driven: its wheels are cut free of the body once, then every copy shares the parts
import * as T from 'three';
const sub=(g,tri,o)=>{const ix=g.index,at=g.attributes,map=new Map(),id=[],src=[];for(const t of tri)for(let j=0;j<3;j++){const v=ix?ix.getX(t*3+j):t*3+j;let n=map.get(v);if(n===undefined){n=src.length;map.set(v,n);src.push(v)}id.push(n)}const r=new T.BufferGeometry();for(const k in at){const a=at[k],s=a.itemSize,b=new Float32Array(src.length*s);src.forEach((v,i)=>{for(let c=0;c<s;c++)b[i*s+c]=a.getComponent(v,c)});if(k==='position')for(let i=0;i<src.length;i++){b[i*3]-=o[0];b[i*3+1]-=o[1];b[i*3+2]-=o[2]}r.setAttribute(k,new T.BufferAttribute(b,s))}r.setIndex(id);return r};
const mid=(g,t)=>{const p=g.attributes.position,ix=g.index;let x=0,y=0,z=0;for(let j=0;j<3;j++){const v=ix?ix.getX(t*3+j):t*3+j;x+=p.getX(v)/3;y+=p.getY(v)/3;z+=p.getZ(v)/3}return[x,y,z]};
// how each one drives: weight on the road, share of the sports car's engine, grip, height of the roof, where the driver's door is
const shG=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
const SET={hatch:{M:1000,p:.24,mu:1.12,ht:1.5,dz:.25},sedan:{M:1250,p:.33,mu:1.18,ht:1.46,dz:.34},suv:{M:1750,p:.45,mu:1.1,ht:1.85,dz:.41},van:{M:1900,p:.32,mu:1.02,ht:1.95,dz:.67},bus:{M:2600,p:.27,mu:.92,ht:3.1,dz:4.0},truck:{M:2500,p:.27,mu:.92,ht:2.9,dz:2.48},cng:{M:560,p:.115,mu:.9,ht:1.7,dz:.1}};
export function rides({mk,DIM}){const cut={};
 const parts=k=>{if(cut[k])return cut[k];const src=mk.src.getObjectByName(k),ms=[];src.traverse(o=>{if(o.isMesh)ms.push([o.material.name,o.geometry])});const ty=ms.find(m=>m[0]==='tyre')[1],n=ty.index.count/3,C=[];
  // wheels are found as separate clumps of tyre, split by axle and side
  const c=[...Array(n)].map((_,t)=>mid(ty,t)),zs=c.map(q=>q[2]).sort((a,b)=>a-b),ax=[];let s=0;for(let i=1;i<=n;i++)if(i===n||zs[i]-zs[i-1]>.28){ax.push([zs[s],zs[i-1]]);s=i}ax.sort((a,b)=>b[0]-a[0]);
  c.forEach((q,t)=>{const a=ax.findIndex(r=>q[2]>=r[0]-1e-4&&q[2]<=r[1]+1e-4),sd=Math.abs(q[0])<.26?0:q[0]>0?1:-1;let w=C.find(w=>w.a===a&&w.sd===sd);if(!w)C.push(w={a,sd,b:new T.Box3(),t:[]});w.t.push(t);w.b.expandByPoint(new T.Vector3(...q))});
  for(const w of C){const v=w.b.getCenter(new T.Vector3());w.c=v.toArray();w.r=(w.b.max.y-w.b.min.y)/2;w.g=[['tyre',sub(ty,w.t,w.c)]]}
  for(const[m,g]of ms)if(m==='rim'){const L=C.map(()=>[]);for(let t=0;t<g.index.count/3;t++){const q=mid(g,t);let b=0,e=1e9;C.forEach((w,i)=>{const d=Math.hypot(q[2]-w.c[2],q[0]-w.c[0]);if(d<e){e=d;b=i}});L[b].push(t)}L.forEach((l,i)=>l.length&&C[i].g.push(['rim',sub(g,l,C[i].c)]))}
  return cut[k]={body:ms.filter(m=>m[0]!=='tyre'&&m[0]!=='rim'),C,na:ax.length}};
 const one=(g,m,cs=true)=>{const o=new T.InstancedMesh(g,m,1);o.setMatrixAt(0,new T.Matrix4());o.castShadow=cs;o.receiveShadow=true;return o};
 function make(k,color){const P=parts(k),[hl,hw]=DIM[k],g=new T.Group(),b=new T.Group();g.add(b);let aL=null;for(const[m,q]of P.body){if(m==='paint'){const G=q.clone();G.userData={own:1};aL=new T.InstancedBufferAttribute(new Float32Array([0,0,hw]),3);aL.setUsage(T.DynamicDrawUsage);G.setAttribute('aL',aL);const o=one(G,mk.PM[k]);o.setColorAt(0,color);b.add(o)}else b.add(one(q,mk.CM[m]||mk.trimM))}
  const W=[];const last=P.na-1;for(const[a,sd]of[[0,1],[0,-1],[last,1],[last,-1]]){const w=P.C.find(w=>w.a===a&&(w.sd===sd||w.sd===0&&sd===1)),o=new T.Group();if(w){o.position.set(...w.c);for(const[m,q]of w.g)o.add(one(q,mk.CM[m]||mk.trimM))}else o.position.set(0,.3,hl*.6);o.userData.b=o.position.clone();b.add(o);W.push(o)}
  for(let a=1;a<last;a++)for(const w of P.C)if(w.a===a)for(const[m,q]of w.g){const o=one(q,mk.CM[m]||mk.trimM);o.position.set(...w.c);b.add(o)}
  const s=new T.Mesh(shG,mk.csM);s.scale.set(hw*2+.9,1,hl*2+.6);s.position.y=.03;s.renderOrder=2;g.add(s);
  let br=-1;g.userData={w:W,sh:s,kind:k,M:{tail:{set emissiveIntensity(v){const q=v>5?1:0;if(q!==br&&aL){br=q;aL.setX(0,q);aL.needsUpdate=true}}}}};return g}
 function spec(k,g,base){const S=SET[k],[hl,hw,cm]=DIM[k],P=parts(k),f=P.C.find(w=>w.a===0),r=P.C.find(w=>w.a===P.na-1),q=S.M/1400,LF=f.c[2],LR=-r.c[2],TR=Math.max(.45,Math.abs(r.c[0])),R=r.r;return{...base,g,M:S.M,cm,IY:S.M*(hl*hl+hw*hw)/4.4,HG:k==='cng'?.3:.42,LF,LR,TR,R,K:34000*q,Dm:3300*q,TQ:r=>base.TQ(r)*S.p,MU:S.mu,CL:.2,CD:.46+S.ht*.2,BF:3600*q*.8,BR:2300*q*.8,GEAR:base.GEAR.map(v=>v*R/.384*(k==='bus'||k==='truck'?1.35:1.08)),YA:hl>3?4.2:5.6,AR:15000*Math.max(1,q),hl,hw,sp:.17,ht:S.ht,dz:S.dz}}
 return{make,spec,has:k=>k in SET}}
