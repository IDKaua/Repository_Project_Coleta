package com.coleta.backend.dto;

import com.coleta.backend.model.Usuario;

// Os dados da própria pessoa, devolvidos no login e no cadastro.
//
// São dela mesma, por isso o CPF e o endereço ficam: as telas de "Minha Conta"
// usam. O que sai é o que vinha pendurado — no login de um coletor, a
// cooperativa inteira, com CNPJ e e-mail.
public record UsuarioResponse(
        Long id,
        String nome,
        String email,
        String documento,
        String telefone,
        String tipoUsuario,
        String cep,
        String rua,
        String numero,
        String bairro,
        String cidade,
        String estado,
        String complemento,
        String endereco,
        // Null se não tem foto. Senão, um número que muda a cada troca: a tela
        // põe na URL da foto para o navegador não mostrar a antiga do cache.
        Long fotoVersao
) {

    public static UsuarioResponse de(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getDocumento(),
                usuario.getTelefone(),
                usuario.getTipoUsuario(),
                usuario.getCep(),
                usuario.getRua(),
                usuario.getNumero(),
                usuario.getBairro(),
                usuario.getCidade(),
                usuario.getEstado(),
                usuario.getComplemento(),
                usuario.getEndereco(),
                usuario.getFotoAtualizadaEm() == null ? null : usuario.getFotoAtualizadaEm().toEpochMilli());
    }
}
