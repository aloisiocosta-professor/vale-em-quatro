.setcpu "6502"
view=$00
found=$01
pad=$02
prev=$03
pressed=$04
ptr=$05
xpos=$07

.segment "HEADER"
.byte $4E,$45,$53,$1A,1,1,0,0,0,0,0,0,0,0,0,0

.segment "CODE"
reset:
  sei
  cld
  ldx #$ff
  txs
  inx
  stx $2000
  stx $2001
  stx $4010
  stx view
  stx found
  stx pad
  stx prev
  jsr wait_vblank
  jsr wait_vblank
  lda #$3f
  sta $2006
  stx $2006
  lda #$0f
  sta $2007
  lda #$12
  sta $2007
  lda #$2a
  sta $2007
  lda #$38
  sta $2007
  jsr draw
loop:
  jsr wait_vblank
  lda pad
  sta prev
  lda #1
  sta $4016
  lsr a
  sta $4016
  ldx #8
read:
  lda $4016
  lsr a
  rol pad
  dex
  bne read
  lda prev
  eor #$ff
  and pad
  sta pressed
  and #$10
  beq no_reset
  lda #0
  sta view
  sta found
  jmp changed
no_reset:
  lda pressed
  and #$40
  beq no_turn
  inc view
  lda view
  and #3
  sta view
no_turn:
  lda pressed
  and #$80
  beq compare
  ldx view
  lda bitmask,x
  ora found
  sta found
compare:
  lda pressed
  and #$c0
  beq loop
changed:
  jsr draw
  jmp loop

wait_vblank:
  bit $2002
  bpl wait_vblank
  rts
draw:
  lda #0
  sta $2001
  bit $2002
  lda #$20
  sta $2006
  lda #0
  sta $2006
  sta ptr
  lda view
  asl a
  asl a
  clc
  adc #>views
  sta ptr+1
  ldx #4
  ldy #0
page:
  lda (ptr),y
  sta $2007
  iny
  bne page
  inc ptr+1
  dex
  bne page

  ; Gem in the current view at (15,14), until collected.
  ldx view
  lda found
  and bitmask,x
  bne hud
  lda #$21
  sta $2006
  lda #$cf
  sta $2006
  lda #3
  sta $2007
hud:
  lda #$23
  sta $2006
  lda #$4e
  sta $2006
  ldx #0
badge:
  lda found
  and bitmask,x
  beq empty
  lda #6
  bne paint
empty:
  lda #5
paint:
  sta $2007
  inx
  cpx #4
  bne badge
  jsr wait_vblank
  lda #0
  sta $2005
  sta $2005
  lda #$0a
  sta $2001
  rts

interrupt:
  rti
bitmask:
.byte 1,2,4,8
.segment "MAPS"
.align 256
views: .incbin "views.bin"
.segment "VECTORS"
.word interrupt,reset,interrupt
.segment "CHR"
.incbin "tiles.chr"
