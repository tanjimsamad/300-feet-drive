// picture quality: four levels, an automatic choice that follows measured frame time, and view culling for instanced things
export const LEVELS=['low','medium','high','ultra'];
// cap: most device pixels per css pixel; px: most pixels drawn per frame; sw: shadow area width; hi: detailed cars within (m); td: detailed / middle trees within (m)
export const PRO={
 low:{name:'Low',cap:1,px:1.05e6,floor:.6,msaa:2,shadow:1536,sw:.72,se:2,mir:.25,mirE:3,mirD:300,hi:35,tn:18,td:[35,170],ao:6,ray:12,plant:14},
 medium:{name:'Medium',cap:1.25,px:2.1e6,floor:.7,msaa:2,shadow:2048,sw:.85,se:1,mir:.35,mirE:2,mirD:500,hi:50,tn:30,td:[55,240],ao:8,ray:18,plant:22},
 high:{name:'High',cap:1.5,px:3.8e6,floor:.75,msaa:4,shadow:4096,sw:1,se:1,mir:.5,mirE:1,mirD:900,hi:75,tn:48,td:[75,330],ao:12,ray:26,plant:35},
 ultra:{name:'Ultra',cap:2,px:8.4e6,floor:.75,msaa:4,shadow:4096,sw:1,se:1,mir:.5,mirE:1,mirD:1500,hi:95,tn:48,td:[110,330],ao:12,ray:26,plant:60}};
// a phone draws without multisampling and without the water mirror, as it always has here
export const phone=p=>({...p,msaa:0,shadow:Math.min(2048,p.shadow),td:[Math.min(38,p.td[0]),Math.min(130,p.td[1])],tn:Math.min(22,p.tn),hi:Math.min(34,p.hi),cap:Math.min(1.25,p.cap)});

// what the camera can see, tested on the ground plane; the same answer holds for the water mirror, which only flips the view upside down
export const VIEW={all:true,x:0,z:0,fx:0,fz:1,ca:1,sa:0,hx:0,hz:0};
export function aim(cam,sun){const e=cam.matrixWorld.elements,dx=-e[8],dy=-e[9],dz=-e[10],h=Math.hypot(dx,dz),v=Math.tan(cam.fov*Math.PI/360)/cam.zoom,k=h-v*Math.abs(dy);VIEW.x=e[12];VIEW.z=e[14];if(k<.12){VIEW.all=true;return}const a=Math.min(1.5,Math.atan(v*cam.aspect/k)+.03);VIEW.all=false;VIEW.fx=dx/h;VIEW.fz=dz/h;VIEW.ca=Math.cos(a);VIEW.sa=Math.sin(a);const y=Math.max(.1,sun.y);VIEW.hx=-sun.x/y;VIEW.hz=-sun.z/y}
const spot=(x,z,r)=>{const X=x-VIEW.x,Z=z-VIEW.z,f=X*VIEW.fx+Z*VIEW.fz;return f>-r&&Math.abs(X*VIEW.fz-Z*VIEW.fx)*VIEW.ca-f*VIEW.sa<r};
// r: radius, h: height. Something outside the picture still counts when its shadow reaches in
export function seen(x,z,r,h){if(VIEW.all||spot(x,z,r))return true;const l=Math.hypot(VIEW.hx,VIEW.hz)*h,k=l>70?70/l*h:h,n=Math.min(4,1+(Math.min(l,70)/(r*1.6)|0));for(let i=1;i<=n;i++){const q=k*i/n;if(spot(x+VIEW.hx*q,z+VIEW.hz*q,r))return true}return false}

// graphics time of a frame in ms where the browser can tell, else null
export function gpuTimer(gl){const X=gl.getExtension('EXT_disjoint_timer_query_webgl2');let q=null,on=false,ms=null,n=0;return{get ms(){return ms},reset(){ms=null},begin(){if(!X)return;if(q){if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)){if(++n>90){gl.deleteQuery(q);q=null}return}if(!gl.getParameter(X.GPU_DISJOINT_EXT)){const v=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;if(v>0)ms=ms===null?v:ms+(v-ms)*.12}gl.deleteQuery(q);q=null}n=0;q=gl.createQuery();gl.beginQuery(X.TIME_ELAPSED_EXT,q);on=true},end(){if(on){gl.endQuery(X.TIME_ELAPSED_EXT);on=false}}}}

export const gpuName=gl=>{const e=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||'')};
const mem={get(k){try{return localStorage.getItem('300ft.'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('300ft.'+k,v)}catch(e){}}};

// a first guess from the hardware, then only measurements decide
export function governor({gl,touch,timer,apply}){
 const name=gpuName(gl),soft=/swiftshader|llvmpipe|basic render|software/i.test(name);
 const guess=soft?0:touch?((navigator.deviceMemory||4)>=8?1:0):/RTX|GTX 1[06]|RX ?[5-9]\d{3}|Arc.*[AB]\d{3}|Apple M\d/i.test(name)?2:1;
 const q=new URLSearchParams(location.search).get('graphics');let sel=PRO[q]||q==='auto'?q:mem.get('graphics');if(!PRO[sel])sel='auto';const saved=LEVELS.indexOf(mem.get('auto:'+name.slice(0,60)));
 let lv=sel==='auto'?(saved>=0&&!soft?saved:guess):LEVELS.indexOf(sel),scale=1,top=1,t=0,n=0,bad=0,good=0,rest=2.5,cpu=0,raised=0;const failed={};
 const go=()=>{timer.reset();rest=1.2;t=n=bad=good=0;cpu=0;apply(LEVELS[lv],scale)},level=v=>{lv=v;scale=top=1;if(sel==='auto')mem.set('auto:'+name.slice(0,60),LEVELS[v]);go()};
 return{name,soft,get sel(){return sel},get level(){return LEVELS[lv]},get scale(){return scale},start(){apply(LEVELS[lv],scale)},
  pick(s){sel=s;mem.set('graphics',s);for(const k in failed)delete failed[k];level(s==='auto'?guess:LEVELS.indexOf(s))},
  resized(){top=1;rest=Math.max(rest,1)},pause(){rest=Math.max(rest,1.5);t=n=0;cpu=0},
  // dt: real seconds since the last frame, c: ms of script in it
  tick(dt,c){if(dt>.4)return;if(rest>0){rest-=dt;return}raised+=dt;t+=dt;cpu+=c;if(++n<20||t<.7)return;const f=t/n*1000,w=cpu/n,g=timer.ms;t=n=0;cpu=0;
   // slow only when the machine is really at work: a browser held at 30 by a power saver is left alone
   const idle=g!==null&&g+w<f*.55,slow=f>21.5&&!idle,free=g!==null?g<9.5&&w<9&&f<34:f<17.4;
   if(slow){good=0;if(++bad<2)return;if(raised<8){top=Math.max(.6,scale-.1)}const byCpu=g!==null&&w>g*1.5&&w>14,fl=PRO[LEVELS[lv]].floor;
    if(f>40&&sel==='auto'&&lv>0){failed[lv]=1;level(lv-1)}else if(scale>fl+.01&&!byCpu){scale=Math.max(fl,Math.round((scale-(f>34?.2:.1))*20)/20);go()}else if(sel==='auto'&&lv>0){failed[lv]=1;level(lv-1)}else bad=0}
   else{bad=0;if(!free){good=0;return}if(++good<6)return;good=0;if(scale<top-.01){const s=Math.min(top,scale+.1);if(g===null||g*(s/scale)**2<12){scale=Math.round(s*20)/20;raised=0;go()}}else if(sel==='auto'&&scale>=.99&&!failed[lv+1]&&lv<3&&!touch&&(lv<2?g===null||g<7:g!==null&&g<4.2&&w<6)){raised=0;level(lv+1)}}}}}
