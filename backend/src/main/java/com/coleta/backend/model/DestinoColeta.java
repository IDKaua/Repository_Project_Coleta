package com.coleta.backend.model;

// Para onde o material foi depois da triagem. É a última etapa da coleta.
public enum DestinoColeta {
    RECICLAGEM("Reciclagem"),
    REUSO("Reúso / doação"),
    DESCARTE_ESPECIAL("Descarte especial");

    private final String rotulo;

    DestinoColeta(String rotulo) {
        this.rotulo = rotulo;
    }

    public String rotulo() {
        return rotulo;
    }
}
