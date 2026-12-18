/* Interface de terminal para sim65. O motor de movimento vive em sim-core.s. */
#include <stdio.h>
extern unsigned int position;
extern unsigned char angle, found, hop;
extern const unsigned char terrain[],gems_lo[],gems_hi[];
extern const unsigned int spawn_cell;
extern void __fastcall__ step(unsigned char facing);

static void reset(void) {position=spawn_cell; angle=found=hop=0;}
static void status(void) {
 unsigned char i,n=0;
 for(i=0;i<7;++i) if(found&(1<<i)) ++n;
 printf("CELULA:%u VISTA:%u CRISTAIS:%u/7%s\n",position,angle,n,n==7?" VALE COMPLETO":"");
}
static void map(void) {
 int row,col,x,z; unsigned int c; unsigned char i; char ch;
 for(row=-4;row<=4;++row){
  for(col=-4;col<=4;++col){
   x=(position&31)+col;z=(position>>5)+row;
   if(x<0||x>31||z<0||z>31){putchar(' ');continue;}
   c=(unsigned int)z*32+x;
   ch=terrain[c]==255?'#':terrain[c]==0?'~':'.';
   for(i=0;i<7;++i) if(!(found&(1<<i))&&c==((unsigned int)gems_hi[i]<<8|gems_lo[i]))ch='*';
   putchar(c==position?'@':ch);
  }
  putchar('\n');
 }
}
int main(void) {
 int ch;
 reset();
 puts("EXPEDICAO RIDGE / 6502 SIM65");
 puts("WASD mover | B/V girar | J preparar pulo | R reiniciar | Q sair");
 puts("@ raposa  ~ rio  * cristal  # bloqueio. O mapa textual tem norte fixo.");
 puts("Digite um comando ou varios e pressione Enter.");
 map(); status();
 while((ch=getchar())!=EOF&&ch!='q'&&ch!='Q'){
  if(ch>='A'&&ch<='Z')ch+=('a'-'A');
  switch(ch){
   case 'w':step(16);break;
   case 'a':step(24);break;
   case 's':step(0);break;
   case 'd':step(8);break;
   case 'b':angle=(angle==59)?0:angle+1;break;
   case 'v':angle=(angle==0)?59:angle-1;break;
   case 'j':hop=1;break;
   case 'r':reset();break;
   default:continue;
  }
  map();status();
 }
 return 0;
}
