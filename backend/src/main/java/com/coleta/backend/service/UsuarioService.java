package com.coleta.backend.service;

import com.coleta.backend.dto.AtualizarPerfilRequest;
import com.coleta.backend.dto.CadastroRequest;
import com.coleta.backend.exception.InvalidCredentialsException;
import com.coleta.backend.exception.ResourceNotFoundException;
import com.coleta.backend.exception.BusinessRuleException;
import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Cooperativa;
import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.ColetorRepository;
import com.coleta.backend.repository.CooperativaRepository;
import com.coleta.backend.repository.UsuarioRepository;
import com.coleta.backend.security.LimitadorDeTentativas;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Duration;

// Regras de cadastro e login. Nenhuma senha entra ou sai daqui em texto puro.
@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private CooperativaRepository cooperativaRepository;

    @Autowired
    private ColetorRepository coletorRepository;

    // Quem transforma a senha em hash no cadastro e confere no login
    @Autowired
    private PasswordEncoder passwordEncoder;

    // Hash BCrypt (mesmo custo do PasswordEncoder) de um texto aleatório que
    // ninguém conhece. Serve só para o login gastar o mesmo tempo quando o CPF
    // não existe.
    private static final String HASH_SEM_DONO =
            "$2a$10$Tz5CU6fYPUMFEpwduZ7FlO9dUSsPxzbyA2D.0l3JSIxqemJvb.Qpi";

    /* Limites contra quem tenta no atacado. Quem usa o sistema normalmente
       nunca chega perto deles. */
    // 5 senhas erradas no mesmo CPF bloqueiam aquele CPF por 15 minutos
    private final LimitadorDeTentativas loginsPorDocumento =
            new LimitadorDeTentativas(5, Duration.ofMinutes(15), Duration.ofMinutes(15));
    // 20 erros do mesmo IP, em CPFs quaisquer, bloqueiam o IP por 15 minutos.
    // Pega quem testa uma senha comum em muitos CPFs, que o limite por CPF não vê
    private final LimitadorDeTentativas loginsPorIp =
            new LimitadorDeTentativas(20, Duration.ofMinutes(15), Duration.ofMinutes(15));
    // No máximo 10 cadastros por hora vindos do mesmo IP
    private final LimitadorDeTentativas cadastrosPorIp =
            new LimitadorDeTentativas(10, Duration.ofHours(1), Duration.ofHours(1));

    /* Monta a conta do zero, campo por campo, a partir do que a tela mandou.
     * O id nunca vem de fora: o objeto nasce sem ele, e o save() só pode criar
     * uma conta nova — nunca sobrescrever a de outra pessoa. */
    public Usuario cadastrar(CadastroRequest dados, String ip) {
        /* Conta toda tentativa, e não só as que deram certo: a resposta "já
           está cadastrado" também conta a um curioso quais CPFs têm conta. */
        cadastrosPorIp.exigirLiberado(ip);
        cadastrosPorIp.registrar(ip);

        // O Java verifica a palavra exata que o React enviou
        boolean ehCooperativa = "COOPERATIVA".equals(dados.tipoUsuario());

        exigirDocumentoValido(dados.documento(), ehCooperativa);

        /* Antes o banco é que barrava o repetido, pela coluna única, e isso
           virava um erro 500 genérico: a tela tinha que adivinhar o motivo. */
        if (usuarioRepository.findByDocumento(dados.documento()).isPresent()) {
            throw new BusinessRuleException("Este CPF/CNPJ já está cadastrado.");
        }

        if (ehCooperativa) {
            Cooperativa coop = new Cooperativa();
            preencher(coop, dados, "COOPERATIVA");

            // Salva usando o CooperativaRepository, para cair na tabela cooperativa
            return cooperativaRepository.save(coop);
        }

        // Se não for cooperativa, força o tipo MORADOR e salva na tabela comum
        Usuario morador = new Usuario();
        preencher(morador, dados, "MORADOR");

        return usuarioRepository.save(morador);
    }

    /* Login. A resposta é a MESMA para CPF inexistente e para senha errada:
     * antes eram "Usuário não encontrado!" (404) e "Senha incorreta!" (401), e
     * bastava digitar um CPF com qualquer senha para saber se ele tinha conta
     * no EcoTech. */
    public Usuario autenticar(String documento, String senha, String ip) {
        String chaveDocumento = soDigitos(documento);
        loginsPorIp.exigirLiberado(ip);
        loginsPorDocumento.exigirLiberado(chaveDocumento);

        String senhaDigitada = senha == null ? "" : senha;
        Usuario usuario = documento == null ? null
                : usuarioRepository.findByDocumento(documento).orElse(null);

        /* O matches refaz o hash do que a pessoa digitou e compara com o do banco.
           Não dá para fazer o caminho contrário e descobrir a senha a partir do hash.

           Quando o CPF não existe, o BCrypt roda do mesmo jeito, contra um hash
           que não é de ninguém. Sem isso a resposta voltava ~100 ms mais rápido
           e o cronômetro denunciava o que a mensagem escondia. */
        String hashGuardado = usuario != null ? usuario.getSenha() : HASH_SEM_DONO;
        boolean senhaConfere = passwordEncoder.matches(senhaDigitada, hashGuardado);

        if (usuario == null || !senhaConfere) {
            // O CPF inexistente também conta: bloquear só os que existem
            // revelaria, pelo bloqueio, quais existem
            loginsPorIp.registrar(ip);
            loginsPorDocumento.registrar(chaveDocumento);
            throw new InvalidCredentialsException("CPF/CNPJ ou senha incorretos.");
        }

        loginsPorDocumento.zerar(chaveDocumento);
        return usuario;
    }

    /* Grava o que a pessoa mudou na tela de perfil. Só os campos que vieram:
     * null quer dizer "não mexer". O id vem do token, então cada um só
     * altera a própria conta. */
    public Usuario atualizarPerfil(Long usuarioId, AtualizarPerfilRequest dados) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Conta não encontrada."));

        if (dados.nome() != null) usuario.setNome(dados.nome().trim());
        if (dados.email() != null) usuario.setEmail(dados.email().trim());
        if (dados.telefone() != null) usuario.setTelefone(dados.telefone().trim());
        if (dados.endereco() != null) usuario.setEndereco(dados.endereco().trim());

        return usuarioRepository.save(usuario);
    }

    // Com e sem máscara são o mesmo CPF para o limitador; senão, trocar a
    // formatação daria mais 5 tentativas
    private static String soDigitos(String documento) {
        return documento == null ? "" : documento.replaceAll("\\D", "");
    }

    /* Copia só os campos permitidos. O tipo vem decidido pelo Service, nunca
     * direto do JSON: senão qualquer um se cadastraria como COLETOR. */
    private void preencher(Usuario usuario, CadastroRequest dados, String tipo) {
        usuario.setNome(dados.nome());
        usuario.setEmail(dados.email());
        usuario.setDocumento(dados.documento());
        usuario.setTelefone(dados.telefone());
        usuario.setSenha(passwordEncoder.encode(dados.senha()));
        usuario.setTipoUsuario(tipo);

        // Dados de endereço
        usuario.setCep(dados.cep());
        usuario.setRua(dados.rua());
        usuario.setNumero(dados.numero());
        usuario.setBairro(dados.bairro());
        usuario.setCidade(dados.cidade());
        usuario.setEstado(dados.estado());
        usuario.setComplemento(dados.complemento());
        usuario.setEndereco(dados.endereco());
    }

    /* Confere só o FORMATO, com ou sem máscara: 000.000.000-00 para morador,
     * 00.000.000/0000-00 para cooperativa. Não faz a conta dos dígitos
     * verificadores, então um número inventado no formato certo passa.
     *
     * Fica aqui, e não no CadastroRequest, porque qual dos dois vale depende do
     * tipoUsuario — e uma anotação só enxerga o próprio campo. */
    private void exigirDocumentoValido(String documento, boolean ehCooperativa) {
        if (ehCooperativa && !documento.matches("\\d{2}\\.?\\d{3}\\.?\\d{3}/?\\d{4}-?\\d{2}")) {
            throw new BusinessRuleException("CNPJ inválido. Use o formato 00.000.000/0000-00.");
        }

        if (!ehCooperativa && !documento.matches("\\d{3}\\.?\\d{3}\\.?\\d{3}-?\\d{2}")) {
            throw new BusinessRuleException("CPF inválido. Use o formato 000.000.000-00.");
        }
    }
}
