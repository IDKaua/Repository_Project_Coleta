package com.coleta.backend.dto;

// O que a tela de cadastro pode mandar, e NADA além disso.
//
// Antes a rota recebia a entidade Usuario inteira, e o Spring preenchia
// qualquer campo que viesse no JSON — inclusive o id. Com id preenchido, o
// save() do JPA faz UPDATE em vez de INSERT: bastava mandar "id": 5 para trocar
// o CPF e a senha da conta 5 e entrar no lugar da pessoa.
//
// Aqui não existe campo id, então um "id" no JSON é simplesmente ignorado.
// Campo novo no cadastro? Acrescente aqui E no UsuarioService.
public record CadastroRequest(
        String nome,
        String email,
        String documento,
        String telefone,
        String senha,
        String tipoUsuario,
        String cep,
        String rua,
        String numero,
        String bairro,
        String cidade,
        String estado,
        String complemento,
        String endereco
) {
}
