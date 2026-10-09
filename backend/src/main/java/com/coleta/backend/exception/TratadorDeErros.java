package com.coleta.backend.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

// Transforma as exceções dos Services em resposta HTTP, assim nenhuma rota
// precisa de try/catch para erro esperado.
//
// A resposta é TEXTO PURO de propósito: é assim que o requisitar() do React lê a
// mensagem. Se devolvêssemos JSON aqui, o usuário veria "Falha na requisição
// (erro 404)" no lugar do motivo de verdade.
@RestControllerAdvice
public class TratadorDeErros {

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    public ResponseEntity<String> naoEncontrado(RecursoNaoEncontradoException erro) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(erro.getMessage());
    }

    @ExceptionHandler(RegraDeNegocioException.class)
    public ResponseEntity<String> regraDeNegocio(RegraDeNegocioException erro) {
        return ResponseEntity.badRequest().body(erro.getMessage());
    }

    @ExceptionHandler(CredenciaisInvalidasException.class)
    public ResponseEntity<String> credenciaisInvalidas(CredenciaisInvalidasException erro) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(erro.getMessage());
    }
}
