package com.coleta.backend.dto;

import com.coleta.backend.model.Coleta;
import com.coleta.backend.model.Coletor;
import com.coleta.backend.model.Usuario;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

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
        Integer quantidade,
        String status,
        Double latitude,
        Double longitude,
        LocalDate dataAgendamento,
        LocalTime horaAgendamento,
        // Quando cada etapa começou; nulo enquanto ela não chegou
        Etapas etapas,
        // Resultado da triagem: só existem a partir de DESTINADO
        String destino,
        Double pesoKg,
        MoradorResumo morador,
        ColetorResumo coletor,
        // Só os ids: cada foto se busca em /api/coletas/{id}/fotos/{fotoId}
        List<Long> fotos
) {

    // A linha do tempo da coleta, na ordem do StatusColeta
    public record Etapas(Instant solicitadaEm, Instant atribuidaEm, Instant coletadaEm,
                         Instant triagemIniciadaEm, Instant destinadaEm) {
    }

    // Do morador, só o que o coletor e a cooperativa precisam para atender
    public record MoradorResumo(Long id, String nome, String telefone, String tipoUsuario) {
    }

    // Do coletor, só o que o morador precisa para reconhecer o caminhão
    public record ColetorResumo(Long id, String nome, String placaVeiculo) {
    }

    // As fotos vêm de fora porque não ficam na entidade: quem monta a lista
    // busca os ids de todas as coletas numa consulta só (FotoService).
    public static ColetaResponse de(Coleta coleta, List<Long> fotos) {
        return new ColetaResponse(
                coleta.getId(),
                coleta.getNome(),
                coleta.getEndereco(),
                coleta.getTelefone(),
                coleta.getTipoResiduo(),
                coleta.getDescricao(),
                coleta.getQuantidade(),
                coleta.getStatus() == null ? null : coleta.getStatus().codigo(),
                coleta.getLatitude(),
                coleta.getLongitude(),
                coleta.getDataAgendamento(),
                coleta.getHoraAgendamento(),
                new Etapas(
                        coleta.getSolicitadaEm(),
                        coleta.getAtribuidaEm(),
                        coleta.getColetadaEm(),
                        coleta.getTriagemIniciadaEm(),
                        coleta.getDestinadaEm()),
                coleta.getDestino() == null ? null : coleta.getDestino().rotulo(),
                coleta.getPesoKg(),
                resumir(coleta.getMorador()),
                resumir(coleta.getColetor()),
                fotos);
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
