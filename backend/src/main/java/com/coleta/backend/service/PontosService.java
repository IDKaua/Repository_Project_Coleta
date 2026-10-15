package com.coleta.backend.service;

import com.coleta.backend.dto.ExtratoPontosResponse;
import com.coleta.backend.model.Coleta;
import com.coleta.backend.model.LancamentoPontos;
import com.coleta.backend.model.StatusColeta;
import com.coleta.backend.repository.ColetaRepository;
import com.coleta.backend.repository.CupomResgatadoRepository;
import com.coleta.backend.repository.LancamentoPontosRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// Pontos do morador: quanto cada coleta concluída rende, o saldo e o extrato.
// Antes isto tudo rodava no navegador; agora quem credita é só o servidor.
// Quem gasta é a LojaService, ao trocar pontos por cupom.
@Service
public class PontosService {

    // Até 3 itens, até 7, ou mais que isso
    static final int PONTOS_COMUM = 50;
    static final int PONTOS_GRANDE = 100;
    static final int PONTOS_MUITOS = 150;

    // Extra na primeira coleta que o morador conclui
    static final int BONUS_PRIMEIRA = 50;

    // Coletas de antes do campo quantidade guardavam o número só no texto
    private static final Pattern QUANTIDADE_NA_DESCRICAO = Pattern.compile("Coleta de (\\d+) item");

    @Autowired
    private LancamentoPontosRepository lancamentoRepository;

    @Autowired
    private ColetaRepository coletaRepository;

    @Autowired
    private CupomResgatadoRepository cupomResgatadoRepository;

    /* Dá ao morador os pontos de uma coleta concluída. Pode ser chamado mais de
     * uma vez para a mesma coleta: só a primeira credita.
     *
     * Só rende pontos a coleta que uma cooperativa aceitou. O próprio morador
     * pode finalizar a coleta dele; sem esta regra, bastava pedir e finalizar
     * em seguida para ganhar pontos sem coleta nenhuma. */
    @Transactional
    public void creditar(Coleta coleta) {
        if (coleta.getStatus() == null || !coleta.getStatus().jaColetada()) return;
        if (coleta.getCooperativa() == null || coleta.getMorador() == null) return;
        if (lancamentoRepository.existsByColetaId(coleta.getId())) return;

        boolean primeira = !lancamentoRepository.existsByMoradorId(coleta.getMorador().getId());
        int pontos = pontosPelaQuantidade(quantidadeDe(coleta)) + (primeira ? BONUS_PRIMEIRA : 0);

        LancamentoPontos lancamento = new LancamentoPontos();
        lancamento.setMorador(coleta.getMorador());
        lancamento.setColetaId(coleta.getId());
        lancamento.setPontos(pontos);
        lancamento.setDescricao("Coleta #" + coleta.getId() + " concluída" + (primeira ? " (Bônus 1ª Coleta)" : ""));
        lancamento.setCriadoEm(Instant.now());

        lancamentoRepository.save(lancamento);
    }

    public ExtratoPontosResponse extratoDo(Long moradorId) {
        return ExtratoPontosResponse.de(
                lancamentoRepository.findByMoradorIdOrderByCriadoEmDescIdDesc(moradorId),
                cupomResgatadoRepository.findByMoradorIdOrderByResgatadoEmDescIdDesc(moradorId));
    }

    // O que ganhou com coletas menos o que gastou na loja
    public long saldoDo(Long moradorId) {
        return lancamentoRepository.somarCreditosDo(moradorId) - cupomResgatadoRepository.somarGastosDo(moradorId);
    }

    /* Ao subir, credita as coletas concluídas que ainda não renderam pontos no
     * servidor: as de antes de os pontos saírem do navegador. Depois da
     * primeira vez a consulta volta vazia, então rodar a cada início é barato. */
    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void creditarColetasAntigas() {
        coletaRepository.buscarConcluidasSemPontos(StatusColeta.JA_COLETADOS).forEach(this::creditar);
    }

    static int pontosPelaQuantidade(int quantidade) {
        if (quantidade <= 3) return PONTOS_COMUM;
        if (quantidade <= 7) return PONTOS_GRANDE;
        return PONTOS_MUITOS;
    }

    private static int quantidadeDe(Coleta coleta) {
        if (coleta.getQuantidade() != null) return coleta.getQuantidade();

        if (coleta.getDescricao() != null) {
            Matcher achado = QUANTIDADE_NA_DESCRICAO.matcher(coleta.getDescricao());
            if (achado.find()) return Integer.parseInt(achado.group(1));
        }
        return 1;
    }
}
