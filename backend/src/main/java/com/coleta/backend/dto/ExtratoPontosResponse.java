package com.coleta.backend.dto;

import com.coleta.backend.model.CupomResgatado;
import com.coleta.backend.model.LancamentoPontos;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

// Saldo e extrato de pontos do morador logado: entradas pelas coletas
// concluídas e saídas pelas trocas na loja, do mais recente para o mais antigo.
public record ExtratoPontosResponse(int saldo, List<Lancamento> lancamentos) {

    /* Uma linha do extrato.
     *
     * O id leva uma letra na frente ("C12" para crédito, "T5" para troca)
     * porque as duas origens vêm de tabelas diferentes e os números se repetem.
     * Os pontos das trocas vêm negativos; coletaId só existe nos créditos. */
    public record Lancamento(String id, String tipo, Long coletaId, int pontos, String descricao, Instant criadoEm) {

        public static Lancamento de(LancamentoPontos credito) {
            return new Lancamento(
                    "C" + credito.getId(),
                    "CREDITO",
                    credito.getColetaId(),
                    credito.getPontos(),
                    credito.getDescricao(),
                    credito.getCriadoEm());
        }

        public static Lancamento de(CupomResgatado troca) {
            return new Lancamento(
                    "T" + troca.getId(),
                    "TROCA",
                    null,
                    -troca.getPontosGastos(),
                    "Cupom " + troca.getCupom().getParceiro() + ": " + troca.getCupom().getTitulo(),
                    troca.getResgatadoEm());
        }
    }

    public static ExtratoPontosResponse de(List<LancamentoPontos> creditos, List<CupomResgatado> trocas) {
        List<Lancamento> lancamentos = Stream.concat(
                        creditos.stream().map(Lancamento::de),
                        trocas.stream().map(Lancamento::de))
                .sorted(Comparator.comparing(Lancamento::criadoEm).reversed())
                .toList();

        int saldo = lancamentos.stream().mapToInt(Lancamento::pontos).sum();
        return new ExtratoPontosResponse(saldo, lancamentos);
    }
}
