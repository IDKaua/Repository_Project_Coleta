package com.coleta.backend.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.util.stream.Collectors;

// Transforma as exceções dos Services em resposta HTTP, assim nenhuma rota
// precisa de try/catch para erro esperado.
//
// A resposta é TEXTO PURO de propósito: é assim que o requisitar() do React lê a
// mensagem. Se devolvêssemos JSON aqui, o usuário veria "Falha na requisição
// (erro 404)" no lugar do motivo de verdade.
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<String> handleNotFound(ResourceNotFoundException exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(exception.getMessage());
    }

    @ExceptionHandler(BusinessRuleException.class)
    public ResponseEntity<String> handleBusinessRule(BusinessRuleException exception) {
        return ResponseEntity.badRequest().body(exception.getMessage());
    }

    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<String> handleInvalidCredentials(InvalidCredentialsException exception) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(exception.getMessage());
    }

    @ExceptionHandler(TooManyAttemptsException.class)
    public ResponseEntity<String> handleTooManyAttempts(TooManyAttemptsException exception) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(exception.getMessage());
    }

    /* Algum campo do DTO furou uma regra (@NotBlank, @Email, @Size...).
     * Devolve as mensagens das regras, uma por linha — por exemplo "E-mail
     * inválido." —, e não o relatório técnico do Spring. A ordem entre elas
     * não é garantida. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<String> handleValidation(MethodArgumentNotValidException exception) {
        String mensagens = exception.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .distinct()
                .collect(Collectors.joining("\n"));

        return ResponseEntity.badRequest().body(mensagens);
    }

    // Arquivo maior que o spring.servlet.multipart do application.properties.
    // O Spring barra antes de chegar ao Controller, por isso o aviso é aqui.
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<String> handleArquivoGrande(MaxUploadSizeExceededException exception) {
        return ResponseEntity.status(HttpStatus.CONTENT_TOO_LARGE)
                .body("A imagem é grande demais. Envie fotos de até 5 MB.");
    }

    // JSON quebrado, ou texto onde era número (latitude "abc", por exemplo)
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<String> handleJsonInvalido(HttpMessageNotReadableException exception) {
        return ResponseEntity.badRequest().body("Os dados enviados estão em formato inválido.");
    }
}
