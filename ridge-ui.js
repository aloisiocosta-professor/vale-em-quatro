(() => {
const data=JSON.parse(document.querySelector('#ridge-data').textContent);
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const projection=bytes(data.projection),terrain=bytes(data.heights);
const status=document.querySelector('#status'), canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
const stage=document.querySelector('#stage'), buttons=[...document.querySelectorAll('[data-key]')];
const held=new Map(), sampled=new Set(), keys={ArrowRight:1,ArrowLeft:2,ArrowDown:4,ArrowUp:8,b:64,a:128};
const arc=[0,4,8,12,16,19,22,25,27,29,31,32,34,35,36,36,36,36,36,35,34,32,31,29,27,25,22,19,16,12,8,4,0];
const peaks=[169,142,126,106,95,84,71], tune=[169,134,112,84,112,84,67,56];
const frames=new Map(), pending=new Map();
let sprites,g,frame=0,phase=0,budget=0,stamp=0,cx=0,cy=0,needsCenter=true,shown=-1,audio,skipped=false;
function image(src){
 return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error(src));i.src=src;});
}
function load(n){
 if(frames.has(n))return Promise.resolve(frames.get(n));
 if(pending.has(n))return pending.get(n);
 const p=image('./ridge/'+n+'.png').then(i=>{frames.set(n,i);return i;}).finally(()=>pending.delete(n));
 pending.set(n,p);return p;
}
function prefetch(v){
 for(let d=-3;d<=6;d++)load((v+d+60)%60).catch(()=>{});
 for(const k of frames.keys())if((k-v+60)%60>8&&(v-k+60)%60>5)frames.delete(k);
}
function place(v,c){
 const n=(1024*v+c)*6, f=projection[n+2];
 return [projection[n]+256*(f&3),projection[n+1]+64*(f&4),(f>>3)&15,n+3];
}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function statusFor(mask){
 if(mask===shown)return;
 shown=mask;const count=data.gems.filter((_,i)=>mask&(1<<i)).length;
 status.textContent=count+'/7 cristais'+(count===7?' · Vale completo!':'');
}
function gem(x,y){
 ctx.fillStyle='#7e3c00';ctx.fillRect(x-2,y-5,5,8);
 ctx.fillStyle='#f0a954';ctx.fillRect(x-3,y-3,7,4);
 ctx.fillStyle='#fff2a2';ctx.fillRect(x-1,y-5,3,6);
}
function draw(){
 const v=g.viewAngle(), p=g.cell(), w=g.walking(), jump=g.jumping(), mask=g.gemMask();
 let [x,y,size,n]=place(v,p);
 const past=g.oldCell();
 if(w){const [px,py,,pn]=place(v,past);x=Math.round((x*(8-w)+px*w)/8);y=Math.round((y*(8-w)+py*w)/8);if(w>=5)n=pn;}
 const tx=clamp(x-128,0,512),ty=clamp(y-132,0,255);
 if(needsCenter){cx=tx;cy=ty;needsCenter=false;}
 const shift=(a,b,m)=>a+clamp(b-a-Math.sign(b-a)*Math.min(Math.abs(b-a),m),-4,4);
 cx=shift(cx,tx,27);cy=shift(cy,ty,18);
 const scene=frames.get(v);if(!scene)return;
 ctx.imageSmoothingEnabled=false;ctx.drawImage(scene,cx,cy,256,240,0,0,256,240);
 data.gems.forEach((c,i)=>{
  if(mask&(1<<i)){gem(14+i*8,17);return;}
  const [gx,gy,,gn]=place(v,c);
  if(!(projection[gn+1]&1))gem(gx-cx,gy-cy-8-[2,3,4,3][(frame>>3)&3]);
 });
 const dir=g.face()>>2, pose=jump?2:(w>=4?1:0), lift=arc[jump];
 const inWater=terrain[w>=5?past:p]===0&&!jump;
 if(inWater){ctx.fillStyle='#75a6e6';ctx.fillRect(x-cx-9,y-cy-1,4+((frame>>2)&3),1);ctx.fillRect(x-cx+5,y-cy+1,5,1);}
 const fx=x-cx-12, fy=y-cy-40-lift+(inWater?8:0);
 for(let col=0;col<3;col++)for(let row=0;row<5;row++){
  const bits=projection[n+col]>>Math.min(7,(lift+4)>>3);
  if((bits>>(5-row))&1 || (inWater&&row===4))continue;
  ctx.drawImage(sprites,dir*24+col*8,size*120+pose*40+row*8,8,8,fx+col*8,fy+row*8,8,8);
 }
 ctx.fillStyle='#000';ctx.fillRect(0,0,256,8);ctx.fillRect(0,232,256,8);ctx.fillRect(0,8,8,224);ctx.fillRect(248,8,8,224);
 statusFor(mask);
}
function unlock(){try{audio ||= new AudioContext();if(audio.state==='suspended')void audio.resume().catch(()=>{});}catch{}}
function sound(div,when=0){
 if(audio?.state!=='running')return;
 const t=audio.currentTime+when,osc=audio.createOscillator(),vol=audio.createGain();
 osc.type='square';osc.frequency.value=1789773/(16*(div+1));vol.gain.setValueAtTime(.035,t);vol.gain.exponentialRampToValueAtTime(.001,t+.105);
 osc.connect(vol).connect(audio.destination);osc.start(t);osc.stop(t+.11);
}
function sim(){
 let input=0; for(const [id,k] of held){input|=k;sampled.add(id);}
 const before=g.viewAngle(), mask=g.gemMask(), j=g.jumping();
 if(input&64){
  const next=(before+(input&2?59:1))%60;
  if(phase++%4!==0||!frames.has(next)){
   if(!frames.has(next))load(next).catch(()=>{});
   return;
  }
 } else phase=0;
 g.tick(input);
 if(g.viewAngle()!==before){needsCenter=true;prefetch(g.viewAngle());}
 const flags=g.gemMask()^mask;
 if(!j&&g.jumping())sound(216);
 if(flags){for(let i=0;i<7;i++)if(flags&(1<<i))sound(peaks[i]); if(g.gemMask()===127)tune.forEach((n,i)=>sound(n,.16+i*.13));}
 frame++;
}
function loop(time){
 if(skipped||document.hidden){stamp=time;budget=0;requestAnimationFrame(loop);return;}
 if(stamp)budget+=Math.min(time-stamp,50);
 stamp=time;
 let dirty=false;
 while(budget>=1000/60){sim();budget-=1000/60;dirty=true;}
 if(dirty)draw();
 requestAnimationFrame(loop);
}
function release(id){const key=held.get(id);held.delete(id);sampled.delete(id);if(![...held.values()].includes(key))buttons.find(b=>Number(b.dataset.key)===key)?.removeAttribute('data-held');}
function clear(){for(const id of held.keys())release(id);}
function reset(){if(!g)return;clear();g.reset();phase=0;needsCenter=true;shown=-1;prefetch(0);draw();}
stage.addEventListener('contentvisibilityautostatechange',e=>{skipped=e.skipped;if(skipped)clear();});
addEventListener('blur',clear);
addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
for(const b of buttons){
 b.addEventListener('pointerdown',e=>{e.preventDefault();if(!g)return;unlock();b.setPointerCapture(e.pointerId);
  held.set(e.pointerId,Number(b.dataset.key));b.dataset.held='true';});
 for(const event of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(event,e=>{if(held.has(e.pointerId)){
  // A press shorter than one frame is still one input sample.
  if(event==='pointerup'&&held.get(e.pointerId)===Number(b.dataset.key)&&!sampled.has(e.pointerId))sim();
  release(e.pointerId);}});
 b.addEventListener('click',e=>{if(e.detail!==0||!g)return;unlock();const id='activate';held.set(id,Number(b.dataset.key));sim();release(id);});
}
addEventListener('keydown',e=>{
 if(!g||e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.key.length===1?e.key.toLowerCase():e.key;
 if(k==='Enter'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();if(!e.repeat)reset();}
 if(k in keys){e.preventDefault();unlock();held.set(k,keys[k]);}
});
addEventListener('keyup',e=>release(e.key.length===1?e.key.toLowerCase():e.key));
document.querySelector('#reset').onclick=reset;
Promise.all([WebAssembly.instantiate(bytes(data.wasm),{env:{abort(){throw new Error('Wasm abort');}}}),image('./ridge/fox.png'),load(0)]).then(([module,fox])=>{
 sprites=fox;g=module.instance.exports;
 terrain.forEach((h,i)=>g.loadHeight(i,h));data.gems.forEach((p,i)=>g.loadGoal(i,p));g.start(data.spawn);
 prefetch(0);draw();requestAnimationFrame(loop);
}).catch(e=>{status.textContent='Não foi possível carregar a expedição.'; console.error(e);});
})();
