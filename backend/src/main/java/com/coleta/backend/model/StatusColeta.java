package com.coleta.backend.model;

import java.util.List;

/* As etapas de uma coleta, na ordem em que acontecem.
 *
 *   PENDENTE      no mural, ou aceita por uma cooperativa sem coletor ainda
 *   EM ANDAMENTO  um coletor foi designado e está a caminho
 *   COLETADO      o material saiu da casa do morador
 *   EM TRIAGEM    na cooperativa, sendo identificado e classificado
 *   DESTINADO     encaminhado ao destino final (reciclagem, reúso ou descarte)
 *
 * Antes o status era texto livre com só as três primeiras, e a Home já
 * prometia acompanhar a triagem depois da coleta.
 *
 * O `codigo` é o texto gravado no banco e enviado ao front. Fica igual ao de
 * antes ("EM ANDAMENTO", com espaço) para as coletas que já existem
 * continuarem válidas sem migrar nada. Quem converte é o StatusColetaConverter. */
public enum StatusColeta {
    PENDENTE("PENDENTE"),
    EM_ANDAMENTO("EM ANDAMENTO"),
    COLETADO("COLETADO"),
    EM_TRIAGEM("EM TRIAGEM"),
    DESTINADO("DESTINADO");

    // Ainda dependem do caminhão: o morador não pode pedir outra coleta e o
    // coletor ainda tem trabalho a fazer
    public static final List<StatusColeta> ATIVOS = List.of(PENDENTE, EM_ANDAMENTO);

    // O material já saiu da casa do morador: a coleta rende pontos
    public static final List<StatusColeta> JA_COLETADOS = List.of(COLETADO, EM_TRIAGEM, DESTINADO);

    private final String codigo;

    StatusColeta(String codigo) {
        this.codigo = codigo;
    }

    public String codigo() {
        return codigo;
    }

    public boolean ativa() {
        return ATIVOS.contains(this);
    }

    public boolean jaColetada() {
        return JA_COLETADOS.contains(this);
    }

    public static StatusColeta doCodigo(String codigo) {
        for (StatusColeta status : values()) {
            if (status.codigo.equals(codigo)) return status;
        }
        throw new IllegalArgumentException("Status de coleta desconhecido: " + codigo);
    }
}
