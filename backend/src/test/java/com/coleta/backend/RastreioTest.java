package com.coleta.backend;

import com.coleta.backend.model.Coleta;
import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Cooperativa;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.ColetaRepository;
import com.coleta.backend.repository.ColetorRepository;
import com.coleta.backend.repository.CooperativaRepository;
import com.coleta.backend.repository.UsuarioRepository;
import com.coleta.backend.service.ColetaService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

// Quem pode publicar e quem pode acompanhar a posição do caminhão.
// Roda no H2, nunca no Neon.
//
// @Transactional desfaz o que cada teste gravou. Sem isso o segundo teste
// recria o mesmo cenário e esbarra no CPF único do primeiro.
@SpringBootTest
@Transactional
class RastreioTest {

    @Autowired private ColetaService coletaService;
    @Autowired private ColetaRepository coletaRepository;
    @Autowired private UsuarioRepository usuarioRepository;
    @Autowired private ColetorRepository coletorRepository;
    @Autowired private CooperativaRepository cooperativaRepository;

    private Coleta coleta;
    private Usuario morador;
    private Coletor coletor;
    private Cooperativa cooperativa;
    private Usuario estranho;

    @BeforeEach
    void prepararCenario() {
        cooperativa = new Cooperativa();
        cooperativa.setNome("Coop do teste");
        cooperativa.setDocumento("11.111.111/1111-11");
        cooperativa.setTipoUsuario("COOPERATIVA");
        cooperativa = cooperativaRepository.save(cooperativa);

        coletor = new Coletor();
        coletor.setNome("Coletor do teste");
        coletor.setDocumento("111.111.111-11");
        coletor.setTipoUsuario("COLETOR");
        coletor.setCooperativa(cooperativa);
        coletor = coletorRepository.save(coletor);

        morador = new Usuario();
        morador.setNome("Morador do teste");
        morador.setDocumento("222.222.222-22");
        morador.setTipoUsuario("MORADOR");
        morador = usuarioRepository.save(morador);

        estranho = new Usuario();
        estranho.setNome("Estranho");
        estranho.setDocumento("333.333.333-33");
        estranho.setTipoUsuario("MORADOR");
        estranho = usuarioRepository.save(estranho);

        coleta = new Coleta();
        coleta.setMorador(morador);
        coleta.setColetor(coletor);
        coleta.setCooperativa(cooperativa);
        coleta.setStatus("EM ANDAMENTO");
        coleta = coletaRepository.save(coleta);
    }

    @Test
    void soOColetorDesignadoPublicaPosicao() {
        assertTrue(coletaService.podePublicarPosicao(coleta.getId(), coletor.getId()));

        // Ninguém mais, nem quem tem interesse legítimo na coleta
        assertFalse(coletaService.podePublicarPosicao(coleta.getId(), morador.getId()));
        assertFalse(coletaService.podePublicarPosicao(coleta.getId(), cooperativa.getId()));
        assertFalse(coletaService.podePublicarPosicao(coleta.getId(), estranho.getId()));
    }

    @Test
    void soQuemTemRelacaoComAColetaAcompanha() {
        assertTrue(coletaService.podeAcompanhar(coleta.getId(), morador.getId()));
        assertTrue(coletaService.podeAcompanhar(coleta.getId(), coletor.getId()));
        assertTrue(coletaService.podeAcompanhar(coleta.getId(), cooperativa.getId()));

        // O estranho veria por onde anda o caminhão e o endereço de destino
        assertFalse(coletaService.podeAcompanhar(coleta.getId(), estranho.getId()));
    }

    @Test
    void posicaoGravadaSobreviveAoRecarregarDaTela() {
        // Antes de o coletor sair, não há posição: a tela mostra o mapa sem caminhão
        assertNull(coletaRepository.findById(coleta.getId()).orElseThrow().getRastreioLatitude());

        coletaService.gravarPosicao(coleta.getId(), -9.6501, -35.7051);

        /* Lê de volta do banco, não da instância em memória: é isso que a tela
           faz quando o morador recarrega a página. */
        Coleta recarregada = coletaRepository.findById(coleta.getId()).orElseThrow();
        assertEquals(-9.6501, recarregada.getRastreioLatitude());
        assertEquals(-35.7051, recarregada.getRastreioLongitude());
        assertNotNull(recarregada.getRastreioAtualizadoEm());
    }

    @Test
    void posicaoNovaSubstituiAAnterior() {
        coletaService.gravarPosicao(coleta.getId(), -9.6501, -35.7051);
        coletaService.gravarPosicao(coleta.getId(), -9.6600, -35.7200);

        Coleta recarregada = coletaRepository.findById(coleta.getId()).orElseThrow();
        assertEquals(-9.6600, recarregada.getRastreioLatitude());
    }

    @Test
    void coletaInexistenteNaoLiberaNinguem() {
        assertFalse(coletaService.podePublicarPosicao(999999L, coletor.getId()));
        assertFalse(coletaService.podeAcompanhar(999999L, morador.getId()));
    }
}
