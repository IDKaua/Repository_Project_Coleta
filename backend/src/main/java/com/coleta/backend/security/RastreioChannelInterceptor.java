package com.coleta.backend.security;

import com.coleta.backend.service.ColetaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.lang.NonNull;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.stereotype.Component;

import java.security.Principal;

/* Decide quem pode ESCUTAR o rastreio de cada coleta.
 *
 * O destino carrega o id: /topic/rastreio/42. Sem conferência, bastava assinar
 * um id qualquer para acompanhar a entrega de um estranho — e com ela o
 * endereço de destino.
 *
 * Publicar quem controla é o RastreioController; aqui é o outro lado. */
@Component
public class RastreioChannelInterceptor implements ChannelInterceptor {

    private static final String PREFIXO = "/topic/rastreio/";
    private static final String PREFIXO_COOPERATIVA = "/topic/cooperativa/";

    private final ColetaService coletaService;

    /* @Lazy porque o interceptador é montado junto com a infraestrutura de
       mensagens, antes dos serviços estarem prontos. */
    @Autowired
    public RastreioChannelInterceptor(@Lazy ColetaService coletaService) {
        this.coletaService = coletaService;
    }

    @Override
    public Message<?> preSend(@NonNull Message<?> mensagem, @NonNull MessageChannel canal) {
        StompHeaderAccessor cabecalho = StompHeaderAccessor.wrap(mensagem);

        if (!StompCommand.SUBSCRIBE.equals(cabecalho.getCommand())) {
            return mensagem;
        }

        String destino = cabecalho.getDestination();
        if (destino == null) {
            return mensagem;
        }

        if (destino.startsWith(PREFIXO_COOPERATIVA)) {
            Principal remetente = cabecalho.getUser();
            if (!(remetente instanceof UsuarioPrincipal principal)) {
                return null;
            }
            Long cooperativaId = extrairId(destino, PREFIXO_COOPERATIVA);
            if (cooperativaId == null || !cooperativaId.equals(principal.usuario().id())) {
                return null;
            }
            return mensagem;
        }

        if (!destino.startsWith(PREFIXO)) {
            return mensagem;
        }

        Principal remetente = cabecalho.getUser();
        if (!(remetente instanceof UsuarioPrincipal principal)) {
            return null;
        }

        Long coletaId = extrairId(destino, PREFIXO);
        if (coletaId == null || !coletaService.podeAcompanhar(coletaId, principal.usuario().id())) {
            // Devolver null derruba a assinatura sem entregar nada
            return null;
        }

        return mensagem;
    }

    private Long extrairId(String destino, String prefixo) {
        try {
            return Long.valueOf(destino.substring(prefixo.length()));
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
