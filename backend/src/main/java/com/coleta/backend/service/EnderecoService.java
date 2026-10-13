package com.coleta.backend.service;

import com.coleta.backend.dto.EnderecoRequest;
import com.coleta.backend.exception.BusinessRuleException;
import com.coleta.backend.exception.ResourceNotFoundException;
import com.coleta.backend.model.Endereco;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.EnderecoRepository;
import com.coleta.backend.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

// Regras de "Meus Endereços". Todo método recebe o id de quem está logado e
// só enxerga os endereços dessa pessoa.
@Service
public class EnderecoService {

    // Ninguém precisa de mais que isso, e sem limite dá para encher o banco
    private static final int LIMITE_POR_USUARIO = 10;

    @Autowired
    private EnderecoRepository enderecoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    public List<Endereco> listar(Long usuarioId) {
        return enderecoRepository.findByUsuarioIdOrderByIdAsc(usuarioId);
    }

    public Endereco criar(Long usuarioId, EnderecoRequest dados) {
        if (enderecoRepository.countByUsuarioId(usuarioId) >= LIMITE_POR_USUARIO) {
            throw new BusinessRuleException(
                    "Você já tem " + LIMITE_POR_USUARIO + " endereços salvos. Remova um para adicionar outro.");
        }

        Usuario dono = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Conta não encontrada."));

        Endereco endereco = new Endereco();
        endereco.setUsuario(dono);
        preencher(endereco, dados);

        return enderecoRepository.save(endereco);
    }

    public Endereco atualizar(Long usuarioId, Long enderecoId, EnderecoRequest dados) {
        Endereco endereco = buscarDoUsuario(usuarioId, enderecoId);
        preencher(endereco, dados);

        return enderecoRepository.save(endereco);
    }

    public void remover(Long usuarioId, Long enderecoId) {
        enderecoRepository.delete(buscarDoUsuario(usuarioId, enderecoId));
    }

    /* O endereço de outra pessoa dá o mesmo "não encontrado" de um id que não
       existe: responder "não é seu" contaria quais ids existem. */
    private Endereco buscarDoUsuario(Long usuarioId, Long enderecoId) {
        return enderecoRepository.findByIdAndUsuarioId(enderecoId, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Endereço não encontrado."));
    }

    private static void preencher(Endereco endereco, EnderecoRequest dados) {
        endereco.setTipo(limpo(dados.tipo()));
        endereco.setNome(limpo(dados.nome()));
        endereco.setRua(limpo(dados.rua()));
        endereco.setNumero(limpo(dados.numero()));
        endereco.setBairro(limpo(dados.bairro()));
        endereco.setCidade(limpo(dados.cidade()));
        endereco.setUf(limpo(dados.uf()));
        endereco.setTelefone(limpo(dados.telefone()));
    }

    // Opcional vazio vira "", e não null: o formulário da tela quebra com null
    private static String limpo(String texto) {
        return texto == null ? "" : texto.trim();
    }
}
