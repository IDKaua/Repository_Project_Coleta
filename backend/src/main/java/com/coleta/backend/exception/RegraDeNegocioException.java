package com.coleta.backend.exception;

// Quando o pedido faz sentido mas esbarra numa regra do sistema, tipo o morador
// que já tem uma coleta em andamento. O TratadorDeErros transforma em 400.
public class RegraDeNegocioException extends RuntimeException {

    public RegraDeNegocioException(String mensagem) {
        super(mensagem);
    }
}
