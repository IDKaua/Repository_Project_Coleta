package com.coleta.backend.service;

import com.coleta.backend.dto.MapaResponse;
import com.coleta.backend.dto.PontoDeEntregaRequest;
import com.coleta.backend.dto.PontoDeEntregaResponse;
import com.coleta.backend.exception.BusinessRuleException;
import com.coleta.backend.exception.ResourceNotFoundException;
import com.coleta.backend.model.Cooperativa;
import com.coleta.backend.model.PontoDeEntrega;
import com.coleta.backend.model.StatusColeta;
import com.coleta.backend.repository.ColetaRepository;
import com.coleta.backend.repository.CooperativaRepository;
import com.coleta.backend.repository.PontoDeEntregaRepository;
import com.coleta.backend.security.UsuarioAutenticado;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

// Os pontos de entrega das cooperativas e o mapa operacional que os mostra
@Service
public class PontoDeEntregaService {

    // Folga para uma cooperativa grande, e um teto para ninguém encher o mapa
    private static final int MAXIMO_POR_COOPERATIVA = 50;

    @Autowired
    private PontoDeEntregaRepository pontoRepository;

    @Autowired
    private CooperativaRepository cooperativaRepository;

    @Autowired
    private ColetaRepository coletaRepository;

    public List<PontoDeEntrega> listarDa(Long cooperativaId) {
        return pontoRepository.findByCooperativaIdOrderByNomeAsc(cooperativaId);
    }

    public PontoDeEntrega cadastrar(Long cooperativaId, PontoDeEntregaRequest dados) {
        if (pontoRepository.countByCooperativaId(cooperativaId) >= MAXIMO_POR_COOPERATIVA) {
            throw new BusinessRuleException("Limite de " + MAXIMO_POR_COOPERATIVA + " pontos de entrega por cooperativa.");
        }

        Cooperativa cooperativa = cooperativaRepository.findById(cooperativaId)
                .orElseThrow(() -> new ResourceNotFoundException("Cooperativa não encontrada."));

        PontoDeEntrega ponto = new PontoDeEntrega();
        ponto.setCooperativa(cooperativa);
        preencher(ponto, dados);
        return pontoRepository.save(ponto);
    }

    // Serve tanto para corrigir o endereço quanto para atualizar a ocupação
    public PontoDeEntrega atualizar(Long cooperativaId, Long pontoId, PontoDeEntregaRequest dados) {
        PontoDeEntrega ponto = buscarDa(cooperativaId, pontoId);
        preencher(ponto, dados);
        return pontoRepository.save(ponto);
    }

    public void excluir(Long cooperativaId, Long pontoId) {
        pontoRepository.delete(buscarDa(cooperativaId, pontoId));
    }

    /* O mapa. Todos veem os pontos de entrega; só a cooperativa vê os
     * próprios caminhões, que são as coletas dela com coletor a caminho. */
    public MapaResponse mapaPara(UsuarioAutenticado quem) {
        List<PontoDeEntregaResponse> pontos = pontoRepository.findAllByOrderByNomeAsc().stream()
                .map(PontoDeEntregaResponse::de)
                .toList();

        List<MapaResponse.Caminhao> caminhoes = quem.ehCooperativa()
                ? coletaRepository.findByCooperativaIdAndStatus(quem.id(), StatusColeta.EM_ANDAMENTO).stream()
                        .map(MapaResponse.Caminhao::de)
                        .toList()
                : List.of();

        return new MapaResponse(pontos, caminhoes);
    }

    // O ponto de outra cooperativa responde "não encontrado", não "proibido":
    // não confirma para ninguém que aquele id existe
    private PontoDeEntrega buscarDa(Long cooperativaId, Long pontoId) {
        return pontoRepository.findByIdAndCooperativaId(pontoId, cooperativaId)
                .orElseThrow(() -> new ResourceNotFoundException("Ponto de entrega não encontrado."));
    }

    private static void preencher(PontoDeEntrega ponto, PontoDeEntregaRequest dados) {
        ponto.setNome(dados.nome().trim());
        ponto.setEndereco(dados.endereco().trim());
        ponto.setLatitude(dados.latitude());
        ponto.setLongitude(dados.longitude());
        ponto.setCapacidadeKg(dados.capacidadeKg());
        ponto.setOcupacao(dados.ocupacao());
        ponto.setAtualizadoEm(Instant.now());
    }
}
