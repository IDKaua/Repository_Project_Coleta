package com.coleta.backend.dto;

import com.coleta.backend.model.Coleta;
import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Usuario;

// O que as telas recebem de uma coleta, e NADA além disso.
//
// Antes as rotas devolviam a entidade Coleta, e o Spring levava junto o morador,
// o coletor e a cooperativa INTEIROS. Qualquer cooperativa que abrisse o mural
// recebia o CPF e o e-mail de quem pediu a coleta; o morador, na tela de
// rastreio, recebia o CPF, o e-mail e a rua de casa do coletor. A tela não
// mostrava, mas estava no navegador, a um F12 de distância.
//
// Campo novo numa tela? Acrescente aqui, não volte a devolver a entidade.
public record ColetaResponse(
        Long id,
        String nome,
        String endereco,
        String telefone,
        String tipoResiduo,
        String descricao,
        String status,
        Double latitude,
        Double longitude,
        MoradorResumo morador,
        ColetorResumo coletor
) {

    // Do morador, só o que o coletor e a cooperativa precisam para atender
    public record MoradorResumo(Long id, String nome, String telefone, String tipoUsuario) {
    }

    // Do coletor, só o que o morador precisa para reconhecer o caminhão
    public record ColetorResumo(Long id, String nome, String placaVeiculo) {
    }

    public static ColetaResponse de(Coleta coleta) {
        return new ColetaResponse(
                coleta.getId(),
                coleta.getNome(),
                coleta.getEndereco(),
                coleta.getTelefone(),
                coleta.getTipoResiduo(),
                coleta.getDescricao(),
                coleta.getStatus(),
                coleta.getLatitude(),
                coleta.getLongitude(),
                resumir(coleta.getMorador()),
                resumir(coleta.getColetor()));
    }

    private static MoradorResumo resumir(Usuario morador) {
        if (morador == null) return null;
        return new MoradorResumo(morador.getId(), morador.getNome(), morador.getTelefone(), morador.getTipoUsuario());
    }

    private static ColetorResumo resumir(Coletor coletor) {
        if (coletor == null) return null;
        return new ColetorResumo(coletor.getId(), coletor.getNome(), coletor.getPlacaVeiculo());
    }
}
