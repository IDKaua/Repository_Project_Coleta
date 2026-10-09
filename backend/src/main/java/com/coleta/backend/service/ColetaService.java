package com.coleta.backend.service;

import com.coleta.backend.exception.RecursoNaoEncontradoException;
import com.coleta.backend.exception.RegraDeNegocioException;
import com.coleta.backend.model.Coleta;
import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.ColetaRepository;
import com.coleta.backend.repository.ColetorRepository;
import com.coleta.backend.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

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

    public Coleta solicitar(Long usuarioId, Coleta coleta) {
        Usuario morador = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Erro: Morador não encontrado!"));

        // A trava de segurança! Um morador por vez, senão ele enche a fila da cooperativa.
        if (coletaRepository.existsByMoradorAndStatusNot(morador, "COLETADO")) {
            throw new RegraDeNegocioException(
                    "Erro: Você já possui uma coleta em andamento. Aguarde a finalização para solicitar outra.");
        }

        coleta.setMorador(morador);
        coleta.setStatus("PENDENTE");

        return coletaRepository.save(coleta);
    }

    public Coleta atribuirColetor(Long coletaId, Long coletorId) {
        Coleta coleta = coletaRepository.findById(coletaId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Erro: Coleta não encontrada!"));

        // Antes, se o id não existisse, a gente criava um coletor fictício aqui para os testes.
        // Isso acabou criando gente de verdade no banco, com CPF e senha que estão no código!
        Coletor coletor = coletorRepository.findById(coletorId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Erro: Coletor " + coletorId + " não encontrado!"));

        coleta.setColetor(coletor);
        coleta.setStatus("EM ANDAMENTO");

        return coletaRepository.save(coleta);
    }

    public void finalizar(Long coletaId) {
        Coleta coleta = coletaRepository.findById(coletaId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Erro: Coleta não encontrada!"));

        coleta.setStatus("COLETADO");
        coletaRepository.save(coleta);
    }

    public List<Coleta> listarTodas() {
        return coletaRepository.findAll();
    }

    // As que o coletor ainda precisa atender, ou seja, tudo que não está COLETADO
    public List<Coleta> listarAtivasDoColetor(Long coletorId) {
        return coletaRepository.findByColetorIdAndStatusNot(coletorId, "COLETADO");
    }

    public void excluir(Long coletaId) {
        if (!coletaRepository.existsById(coletaId)) {
            throw new RecursoNaoEncontradoException("Coleta não encontrada!");
        }

        coletaRepository.deleteById(coletaId);
    }
}
