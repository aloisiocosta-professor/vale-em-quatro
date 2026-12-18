// Browser rules ported from Ridge NES. Terrain and checkpoints come from
// the original generator; all gameplay state advances in WebAssembly.
const delta: i32[] = [32, 33, 1, -31, -32, -33, -1, 31];
const direction: i32[] = [0, 8, 24, 0, 0, 4, 28, 0, 16, 12, 20, 16, 0, 0, 0, 0];
const terrain = new StaticArray<u8>(1024);
const goals = new StaticArray<i32>(7);
let spawn: i32, pos: i32, prev: i32, angle: i32, found: i32, jump: i32, walk: i32, facing: i32, last: i32;
export function heightAt(cell:i32):i32 { return cell>=0 && cell<1024 ? terrain[cell] : 255; }
export function loadHeight(cell:i32, h:u8):void { if(cell>=0 && cell<1024) terrain[cell]=h; }
export function loadGoal(i:i32, cell:i32):void { if(i>=0 && i<7) goals[i]=cell; }
export function start(cell:i32):void { spawn=cell; reset(); }
export function reset():void { pos=spawn; prev=spawn; angle=0; found=0; jump=0; walk=0; facing=0; last=0; }
export function cell():i32 {return pos;}
export function oldCell():i32 {return prev;}
export function viewAngle():i32 {return angle;}
export function gemMask():i32 {return found;}
export function jumping():i32 {return jump;}
export function walking():i32 {return walk;}
export function face():i32 {return facing;}
function turnDir(a:i32):i32 {return ((a*8+30)/60)*4;}
export function tick(input:i32):void {
 const pressed = input & ~last;
 last=input;
 if(input&64){const before=angle;angle=(angle+((input&2)?59:1))%60;
  facing=(facing+turnDir(before)-turnDir(angle))&31;walk=0;return;}
 if(jump>0) jump--;
 else if(pressed&128) jump=32;
 if(walk>0){walk--;return;}
 const d=input&15;
 if(!d)return;
 facing=direction[d];
 const next=pos+delta[((facing+turnDir(angle)+2)&31)>>2];
 if(heightAt(next)==255)return;
 const heightChange=heightAt(next)-heightAt(pos);
 if(heightChange < -40 || heightChange >= (jump>0?40:15)) return;
 prev=pos; pos=next; walk=7;
 for(let i=0;i<7;i++) if(goals[i]==pos) found|=1<<i;
}
