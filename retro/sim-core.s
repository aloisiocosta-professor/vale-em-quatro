; Motor de exploração para 6502. A interface serial está em sim.c.
; Cada comando representa um passo de jogo, não um quadro de vídeo.
.export _step, _position, _angle, _found, _hop
.import _terrain, _gems_lo, _gems_hi, _directions
.segment "ZEROPAGE"
p: .res 2
.segment "BSS"
_position: .res 2
_angle: .res 1
_found: .res 1
_hop: .res 1
prevHeight: .res 1
targetHeight: .res 1
nextCell: .res 2
.segment "RODATA"
dLo: .byte 32,33,1,225,224,223,255,31
dHi: .byte 0,0,0,255,255,255,255,0
mask: .byte 1,2,4,8,16,32,64
.segment "CODE"
; fastcall: A = rumo na tela (0, 8, 16 ou 24).
.proc _step
 ldx _angle
 clc
 adc _directions,x
 clc
 adc #2
 and #31
 lsr
 lsr
 tax
 clc
 lda _position
 adc dLo,x
 sta nextCell
 lda _position+1
 adc dHi,x
 cmp #4
 bcs done
 sta nextCell+1
 ; Busca altura em memória por endereço base + deslocamento de 16 bits.
 jsr setBase
 clc
 lda p
 adc nextCell
 sta p
 lda p+1
 adc nextCell+1
 sta p+1
 ldy #0
 lda (p),y
 cmp #255
 beq done
 sta targetHeight
 jsr setBase
 clc
 lda p
 adc _position
 sta p
 lda p+1
 adc _position+1
 sta p+1
 lda (p),y
 sta prevHeight
 lda targetHeight
 sec
 sbc prevHeight
 clc
 adc #40
 ldx _hop
 beq walking
 cmp #80
 bcs done
 bcc move
walking:
 cmp #55
 bcs done
move:
 lda nextCell
 sta _position
 lda nextCell+1
 sta _position+1
 ldx #6
scan:
 lda _gems_lo,x
 cmp _position
 bne skip
 lda _gems_hi,x
 cmp _position+1
 bne skip
 lda _found
 ora mask,x
 sta _found
skip:
 dex
 bpl scan
done:
 lda #0
 sta _hop
 rts
setBase:
 lda #<_terrain
 sta p
 lda #>_terrain
 sta p+1
 rts
.endproc
