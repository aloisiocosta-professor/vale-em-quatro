let view:i32=0, gems:i32=0;
export function reset():void {view=0; gems=0;}
export function turn():void {view=(view+1)&3;}
export function collect():void {gems|=1<<view;}
export function angle():i32 {return view;}
export function found():i32 {return gems;}
