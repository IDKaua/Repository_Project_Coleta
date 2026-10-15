package com.coleta.backend.service;

import com.coleta.backend.exception.BusinessRuleException;
import com.coleta.backend.exception.ResourceNotFoundException;
import com.coleta.backend.model.Cupom;
import com.coleta.backend.model.CupomResgatado;
import com.coleta.backend.repository.CupomRepository;
import com.coleta.backend.repository.CupomResgatadoRepository;
import com.coleta.backend.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

// A loja: o morador troca os pontos das coletas por cupons das empresas parceiras.
@Service
public class LojaService {

    // Sem 0/O e 1/I/L, que se confundem quando alguém dita o código no caixa
    private static final String LETRAS_DO_CODIGO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    private static final SecureRandom SORTEIO = new SecureRandom();

    @Autowired
    private CupomRepository cupomRepository;

    @Autowired
    private CupomResgatadoRepository cupomResgatadoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PontosService pontosService;

    public List<Cupom> vitrine() {
        return cupomRepository.findAllByOrderByCustoAscIdAsc();
    }

    public List<CupomResgatado> cuponsDo(Long moradorId) {
        return cupomResgatadoRepository.findByMoradorIdOrderByResgatadoEmDescIdDesc(moradorId);
    }

    /* Troca pontos por um cupom e devolve o código gerado.
     *
     * A ordem importa. Primeiro trava o morador, para duas trocas dele não
     * gastarem o mesmo saldo. Só depois de conferir tudo baixa o estoque: se
     * algo falhar antes, nenhuma unidade se perde. E é tudo uma transação: se
     * a gravação do cupom falhar, o estoque volta. */
    @Transactional
    public CupomResgatado trocar(Long moradorId, Long cupomId) {
        usuarioRepository.travarParaTroca(moradorId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));

        Cupom cupom = cupomRepository.findById(cupomId)
                .orElseThrow(() -> new ResourceNotFoundException("Cupom não encontrado."));

        Instant agora = Instant.now();

        // Um código válido de cada cupom por vez, para o estoque render para mais gente
        if (cupomResgatadoRepository.existsByMoradorIdAndCupomIdAndVenceEmAfter(moradorId, cupomId, agora)) {
            throw new BusinessRuleException(
                    "Você já tem um código válido deste cupom. Ele está em Minha Conta, na aba Meus Cupons.");
        }

        long saldo = pontosService.saldoDo(moradorId);
        if (saldo < cupom.getCusto()) {
            throw new BusinessRuleException(
                    "Pontos insuficientes: faltam " + (cupom.getCusto() - saldo) + " pontos para este cupom.");
        }

        if (cupomRepository.baixarEstoque(cupomId) == 0) {
            throw new BusinessRuleException("Este cupom esgotou.");
        }

        CupomResgatado troca = new CupomResgatado();
        troca.setMorador(usuarioRepository.getReferenceById(moradorId));
        troca.setCupom(cupom);
        troca.setCodigo(gerarCodigo(cupom));
        troca.setPontosGastos(cupom.getCusto());
        troca.setResgatadoEm(agora);
        troca.setVenceEm(agora.plus(cupom.getValidadeDias(), ChronoUnit.DAYS));

        return cupomResgatadoRepository.save(troca);
    }

    /* NATURA-7K3P-Q9XF: o parceiro na frente, para o caixa saber de onde é, e
     * oito caracteres sorteados. Repetir é quase impossível, mas o banco tem
     * "unique" no código e aqui ainda se confere antes. */
    private String gerarCodigo(Cupom cupom) {
        String prefixo = cupom.getChave().split("-")[0].toUpperCase();

        String codigo;
        do {
            codigo = prefixo + "-" + sortear(4) + "-" + sortear(4);
        } while (cupomResgatadoRepository.existsByCodigo(codigo));

        return codigo;
    }

    private static String sortear(int tamanho) {
        StringBuilder trecho = new StringBuilder(tamanho);
        for (int i = 0; i < tamanho; i++) {
            trecho.append(LETRAS_DO_CODIGO.charAt(SORTEIO.nextInt(LETRAS_DO_CODIGO.length())));
        }
        return trecho.toString();
    }
}
