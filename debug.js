// development read-out: ?debug in the address, or F3. Not loaded otherwise
export function monitor({R,S,A,GR,post,gov,timer,box,size}){const el=document.createElement('pre');el.id='dbg';box.append(el);const N=600,f=new Float32Array(N);let n=0,t=0,vis=0,w={sim:0,car:0,ai:0,draw:0,all:0},k=0;const av=(a,b)=>a+(b-a)*.08;
 const m=tm=>{f[n++%N]=tm.ft;for(const q in w)w[q]=av(w[q],tm[q]);if((t+=tm.ft)<400)return;t=0;const L=[...f.subarray(0,Math.min(n,N))].sort((a,b)=>b-a),s=L.reduce((a,b)=>a+b,0),o=L.slice(0,Math.max(1,L.length/100|0)),lo=o.reduce((a,b)=>a+b,0)/o.length;
  if(k++%5===0){vis=0;S.traverseVisible(q=>{if(q.isMesh)vis++})}const near=A.near_().length,on=A.cars.reduce((a,c)=>a+(c.off?0:1),0),i=R.info,[W,H]=size(),me=performance.memory,p=Math.min(8,n);let r=0;for(let j=1;j<=p;j++)r+=f[(n-j)%N];
  el.textContent=`FPS       ${(1000/(r/p)).toFixed(0)}   average ${(1000*L.length/s).toFixed(0)}   1% low ${(1000/lo).toFixed(0)}
Frame     ${(s/L.length).toFixed(1)} ms   script ${w.all.toFixed(1)}   graphics ${timer.ms===null?'not readable':timer.ms.toFixed(1)}
Script    traffic ${w.ai.toFixed(2)}   car and rivals ${w.car.toFixed(2)}   drawing ${w.draw.toFixed(2)}
Drawing   ${i.render.calls} calls   ${(i.render.triangles/1e6).toFixed(2)} M triangles
Objects   ${vis} shown   ${i.memory.geometries} geometries   ${i.memory.textures} textures   ${i.programs.length} shaders
Traffic   ${near} near   ${on} in all
People    ${GR.root.visible?GR.root.userData.people??'at the building':'none near'}
Quality   ${gov.sel} / ${gov.level}   scale ${gov.scale.toFixed(2)}   ${W} x ${H}
Memory    ${me?(me.usedJSHeapSize/1e6).toFixed(0)+' MB':'not readable'}
${gov.name.slice(0,64)}`};m.off=()=>el.remove();return m}
