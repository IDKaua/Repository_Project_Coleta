package com.coleta.backend.dto;

import com.coleta.backend.model.CupomResgatado;

import java.time.Instant;

// Um cupom que o morador já trocou, com o código para usar no parceiro
public record CupomResgatadoResponse(
        Long id,
        Long cupomId,
        String parceiro,
        String titulo,
        String codigo,
        int pontosGastos,
        Instant resgatadoEm,
        Instant venceEm,
        boolean vencido
) {

    public static CupomResgatadoResponse de(CupomResgatado troca) {
        return new CupomResgatadoResponse(
                troca.getId(),
                troca.getCupom().getId(),
                troca.getCupom().getParceiro(),
                troca.getCupom().getTitulo(),
                troca.getCodigo(),
                troca.getPontosGastos(),
                troca.getResgatadoEm(),
                troca.getVenceEm(),
                troca.getVenceEm().isBefore(Instant.now()));
    }
}
