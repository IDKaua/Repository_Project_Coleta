package com.coleta.backend.service;

import com.coleta.backend.dto.SolicitarColetaRequest;
import com.coleta.backend.exception.ResourceNotFoundException;
import com.coleta.backend.exception.BusinessRuleException;
import com.coleta.backend.model.Coleta;
import com.coleta.backend.model.ColetaRecusada;
import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Cooperativa;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.ColetaRepository;
import com.coleta.backend.repository.ColetaRecusadaRepository;
import com.coleta.backend.repository.ColetorRepository;
import com.coleta.backend.repository.CooperativaRepository;
import com.coleta.backend.repository.FotoColetaRepository;
import com.coleta.backend.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

// Regras das coletas. Quem decide o que pode acontecer com uma coleta é aqui;
// o Controller só recebe o pedido e devolve a resposta HTTP.
@Service
public class ColetaService {

    @Autowired
    private ColetaRepository coletaRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ColetorRepository coletorRepository;

    @Autowired
    private CooperativaRepository cooperativaRepository;

    @Autowired
    private ColetaRecusadaRepository coletaRecusadaRepository;

    @Autowired
    private FotoColetaRepository fotoColetaRepository;

    /* Monta a coleta do zero, campo por campo, a partir do que a tela mandou.
     * O id nunca vem de fora, então o save() só pode criar uma coleta nova. E
     * ela sempre nasce no mural: sem cooperativa, sem coletor, sem rastreio. */
    public Coleta solicitar(Long usuarioId, SolicitarColetaRequest dados) {
        Usuario morador = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Erro: Morador não encontrado!"));

        // A trava de segurança! Um morador por vez, senão ele enche a fila da cooperativa.
        if (coletaRepository.existsByMoradorAndStatusNot(morador, "COLETADO")) {
            throw new BusinessRuleException(
                    "Erro: Você já possui uma coleta em andamento. Aguarde a finalização para solicitar outra.");
        }

        Coleta coleta = new Coleta();
        coleta.setNome(dados.nome());
        coleta.setEndereco(dados.endereco());
        coleta.setTelefone(dados.telefone());
        coleta.setTipoResiduo(dados.tipoResiduo());
        coleta.setDescricao(dados.descricao());
        coleta.setLatitude(dados.latitude());
        coleta.setLongitude(dados.longitude());

        coleta.setMorador(morador);
        coleta.setStatus("PENDENTE");

        return coletaRepository.save(coleta);
    }

    public Coleta atribuirColetor(Long coletaId, Long coletorId, Long cooperativaId) {
        Coleta coleta = buscar(coletaId);
        exigirQueSejaDona(coleta, cooperativaId);

        // Antes, se o id não existisse, a gente criava um coletor fictício aqui para os testes.
        // Isso acabou criando gente de verdade no banco, com CPF e senha que estão no código!
        Coletor coletor = coletorRepository.findById(coletorId)
                .orElseThrow(() -> new ResourceNotFoundException("Erro: Coletor " + coletorId + " não encontrado!"));

        coleta.setColetor(coletor);
        coleta.setStatus("EM ANDAMENTO");

        return coletaRepository.save(coleta);
    }

    /* Finalizar tem três donos legítimos: a cooperativa que aceitou, o coletor
     * que foi até lá e o próprio morador, que confirma pela tela de rastreio.
     * Por isso aqui o parâmetro é o usuário logado, e não a cooperativa. */
    public void finalizar(Long coletaId, Long usuarioId) {
        Coleta coleta = buscar(coletaId);

        boolean ehDona = coleta.getCooperativa() != null && coleta.getCooperativa().getId().equals(usuarioId);
        boolean ehColetor = coleta.getColetor() != null && coleta.getColetor().getId().equals(usuarioId);
        boolean ehMorador = coleta.getMorador() != null && coleta.getMorador().getId().equals(usuarioId);

        if (!ehDona && !ehColetor && !ehMorador) {
            throw new BusinessRuleException("Esta coleta não é sua.");
        }

        coleta.setStatus("COLETADO");
        coletaRepository.save(coleta);
    }

    public List<Coleta> listarDoMorador(Long moradorId) {
        return coletaRepository.findByMoradorId(moradorId);
    }

    public List<Coleta> listarDoColetor(Long coletorId) {
        return coletaRepository.findByColetorId(coletorId);
    }

    // O mural daquela cooperativa: o que ninguém pegou e ela não recusou
    public List<Coleta> listarDisponiveisPara(Long cooperativaId) {
        return coletaRepository.buscarDisponiveisPara(cooperativaId);
    }

    public List<Coleta> listarDaCooperativa(Long cooperativaId) {
        return coletaRepository.findByCooperativaId(cooperativaId);
    }

    public List<Coleta> listarRecusadasPor(Long cooperativaId) {
        return coletaRepository.buscarRecusadasPor(cooperativaId);
    }

    /* Aceita a coleta em nome da cooperativa, se ninguém tiver chegado antes.
     *
     * Não dá para ler, checar e gravar em passos separados: duas cooperativas
     * clicando junto passariam as duas na checagem. Quem decide é o UPDATE
     * condicional do repositório, que o banco resolve de uma vez só.
     */
    @Transactional
    public Coleta aceitar(Long coletaId, Long cooperativaId) {
        Coleta coleta = coletaRepository.findById(coletaId)
                .orElseThrow(() -> new ResourceNotFoundException("Erro: Coleta não encontrada!"));

        Cooperativa cooperativa = cooperativaRepository.findById(cooperativaId)
                .orElseThrow(() -> new ResourceNotFoundException("Erro: Cooperativa não encontrada!"));

        int linhasAlteradas = coletaRepository.aceitarSeAindaEstiverLivre(coletaId, cooperativa);

        if (linhasAlteradas == 0) {
            throw new BusinessRuleException("Esta coleta já foi aceita por outra cooperativa.");
        }

        // Recarrega para devolver a coleta já com a cooperativa preenchida
        return coletaRepository.findById(coleta.getId()).orElseThrow();
    }

    // Esconde a coleta do mural DESTA cooperativa. As outras continuam vendo.
    public void recusar(Long coletaId, Long cooperativaId) {
        if (coletaRecusadaRepository.existsByColetaIdAndCooperativaId(coletaId, cooperativaId)) {
            return;
        }

        Coleta coleta = coletaRepository.findById(coletaId)
                .orElseThrow(() -> new ResourceNotFoundException("Erro: Coleta não encontrada!"));

        if (coleta.getCooperativa() != null) {
            throw new BusinessRuleException("Esta coleta já foi aceita por outra cooperativa.");
        }

        Cooperativa cooperativa = cooperativaRepository.findById(cooperativaId)
                .orElseThrow(() -> new ResourceNotFoundException("Erro: Cooperativa não encontrada!"));

        ColetaRecusada recusa = new ColetaRecusada();
        recusa.setColeta(coleta);
        recusa.setCooperativa(cooperativa);

        coletaRecusadaRepository.save(recusa);
    }

    // Recusa é reversível: clique errado não pode custar a coleta
    public void desfazerRecusa(Long coletaId, Long cooperativaId) {
        coletaRecusadaRepository.findByColetaIdAndCooperativaId(coletaId, cooperativaId)
                .ifPresent(coletaRecusadaRepository::delete);
    }

    // As que o coletor ainda precisa atender, ou seja, tudo que não está COLETADO
    public List<Coleta> listarAtivasDoColetor(Long coletorId) {
        return coletaRepository.findByColetorIdAndStatusNot(coletorId, "COLETADO");
    }

    @Transactional
    public void excluir(Long coletaId, Long cooperativaId) {
        exigirQueSejaDona(buscar(coletaId), cooperativaId);

        // As recusas e as fotos apontam para a coleta, entao saem antes dela
        coletaRecusadaRepository.deleteByColetaId(coletaId);
        fotoColetaRepository.apagarDaColeta(coletaId);
        coletaRepository.deleteById(coletaId);
    }

    /* Guarda onde o caminhão está agora, para quem abrir a tela depois já ver
     * o caminhão no lugar certo em vez de um mapa vazio. */
    @Transactional
    public void gravarPosicao(Long coletaId, double latitude, double longitude) {
        coletaRepository.gravarPosicao(coletaId, latitude, longitude, java.time.Instant.now());
    }

    /* A última posição conhecida, ou null se o coletor ainda não começou a
     * rota. O Controller decide o que responder nesse caso. */
    public Coleta buscarParaAcompanhar(Long coletaId) {
        return buscar(coletaId);
    }

    /* Quem pode PUBLICAR a posição de uma coleta: só o coletor designado.
     * Sem isto, qualquer pessoa conectada mandava coordenada e o caminhão
     * aparecia onde ela quisesse na tela do morador. */
    public boolean podePublicarPosicao(Long coletaId, Long usuarioId) {
        return coletaRepository.findById(coletaId)
                .map(coleta -> coleta.getColetor() != null
                        && coleta.getColetor().getId().equals(usuarioId))
                .orElse(false);
    }

    /* Quem pode ACOMPANHAR: o morador que pediu, o coletor que vai buscar e a
     * cooperativa dona. Mais ninguém precisa saber por onde anda o caminhão,
     * nem o endereço de destino. */
    public boolean podeAcompanhar(Long coletaId, Long usuarioId) {
        return coletaRepository.findById(coletaId)
                .map(coleta -> ehDonoDaColeta(coleta, usuarioId))
                .orElse(false);
    }

    private boolean ehDonoDaColeta(Coleta coleta, Long usuarioId) {
        if (coleta.getMorador() != null && coleta.getMorador().getId().equals(usuarioId)) return true;
        if (coleta.getColetor() != null && coleta.getColetor().getId().equals(usuarioId)) return true;

        return coleta.getCooperativa() != null && coleta.getCooperativa().getId().equals(usuarioId);
    }

    private Coleta buscar(Long coletaId) {
        return coletaRepository.findById(coletaId)
                .orElseThrow(() -> new ResourceNotFoundException("Erro: Coleta não encontrada!"));
    }

    /* Impede uma cooperativa de mexer na coleta da outra.
     *
     * Enquanto não existir autenticação, o id vem do navegador e dá para
     * forjar. Mesmo assim vale: fecha o acidente, e quando o login de verdade
     * entrar basta o Controller passar o id do usuário autenticado — esta
     * regra continua igual. */
    private void exigirQueSejaDona(Coleta coleta, Long cooperativaId) {
        if (coleta.getCooperativa() == null || !coleta.getCooperativa().getId().equals(cooperativaId)) {
            throw new BusinessRuleException("Esta coleta não pertence à sua cooperativa.");
        }
    }
}
