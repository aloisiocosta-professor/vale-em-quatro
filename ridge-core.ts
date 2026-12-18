// Browser rules ported from Ridge NES. Terrain and checkpoints come from
// the original generator; all gameplay state advances in WebAssembly.
/** Offsets dos oito rumos na grade linear de 32 × 32, começando para baixo. */
const delta: i32[] = [32, 33, 1, -31, -32, -33, -1, 31];
/** Direção de tela (0–31) para cada combinação de bits do direcional. */
const direction: i32[] = [0, 8, 24, 0, 0, 4, 28, 0, 16, 12, 20, 16, 0, 0, 0, 0];
/** Altura por célula. 255 indica célula bloqueada; 0 é a superfície do rio. */
const terrain = new StaticArray<u8>(1024);
/** Índices de célula dos sete cristais, na ordem usada pela máscara de coleta. */
const goals = new StaticArray<i32>(7);
let spawn: i32, pos: i32, prev: i32, angle: i32, found: i32, jump: i32, walk: i32, facing: i32, last: i32;
/**
 * Retorna a altura de uma célula ou 255 fora dos limites.
 * @param cell Índice linear de 0 a 1023.
 */
export function heightAt(cell:i32):i32 { return cell>=0 && cell<1024 ? terrain[cell] : 255; }
/**
 * Configura uma altura antes da partida; ignora índices fora da grade.
 * @param cell Índice linear.
 * @param h Altura em unidades do mapa, de 0 a 255.
 */
export function loadHeight(cell:i32, h:u8):void { if(cell>=0 && cell<1024) terrain[cell]=h; }
/**
 * Associa um cristal à célula em que ele pode ser coletado.
 * @param i Índice do cristal (0–6).
 * @param cell Índice da célula no mapa.
 */
export function loadGoal(i:i32, cell:i32):void { if(i>=0 && i<7) goals[i]=cell; }
/**
 * Define a célula inicial e zera o estado da partida.
 * @param cell Índice inicial escolhido pelo gerador.
 */
export function start(cell:i32):void { spawn=cell; reset(); }
/** Reinicia a partida sem substituir os dados de terreno ou cristais. */
export function reset():void { pos=spawn; prev=spawn; angle=0; found=0; jump=0; walk=0; facing=0; last=0; }
/** Índice da célula ocupada pela raposa no estado atual. */
export function cell():i32 {return pos;}
/** Célula anterior, usada pela interface para interpolar o passo. */
export function oldCell():i32 {return prev;}
/** Índice de câmera de 0 a 59; não é um valor em graus. */
export function viewAngle():i32 {return angle;}
/** Sete bits de coleta, um por cristal; 127 representa vitória. */
export function gemMask():i32 {return found;}
/** Quadros restantes de salto, de 32 até 0. */
export function jumping():i32 {return jump;}
/** Quadros restantes do passo, de 7 até 0. */
export function walking():i32 {return walk;}
/** Orientação relativa à câmera em 32 posições; a arte tem oito direções. */
export function face():i32 {return facing;}
/** Converte o índice da câmera na orientação discreta do movimento. */
function turnDir(a:i32):i32 {return ((a*8+30)/60)*4;}
/**
 * Avança as regras um passo. Ao girar, não caminha; com a câmera parada,
 * aplica salto, espera o fim do passo e só então testa o próximo terreno.
 * Coleta é por ocupação de célula, não pelo botão de pulo.
 * @param input Máscara: direita 1, esquerda 2, baixo 4, cima 8, giro 64, pulo 128.
 * Esquerda + giro percorre as vistas no sentido contrário.
 */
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
