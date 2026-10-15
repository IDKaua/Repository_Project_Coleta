package com.coleta.backend.model;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

// Grava o StatusColeta pelo código ("EM ANDAMENTO"), e não pelo nome da
// constante ("EM_ANDAMENTO"): assim as coletas que já estavam no banco
// continuam sendo lidas sem migração.
@Converter(autoApply = true)
public class StatusColetaConverter implements AttributeConverter<StatusColeta, String> {

    @Override
    public String convertToDatabaseColumn(StatusColeta status) {
        return status == null ? null : status.codigo();
    }

    @Override
    public StatusColeta convertToEntityAttribute(String codigo) {
        return codigo == null ? null : StatusColeta.doCodigo(codigo);
    }
}
