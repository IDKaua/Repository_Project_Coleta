package com.coleta.backend.config;

import com.coleta.backend.security.RastreioChannelInterceptor;
import com.coleta.backend.security.WebSocketHandshakeHandler;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final WebSocketHandshakeHandler handshakeHandler;
    private final RastreioChannelInterceptor rastreioInterceptor;

    // A mesma lista do CORS (app.cors.origens), para a API e o rastreio
    // aceitarem os mesmos endereços
    private final String[] origensPermitidas;

    public WebSocketConfig(WebSocketHandshakeHandler handshakeHandler,
                           RastreioChannelInterceptor rastreioInterceptor,
                           @Value("${app.cors.origens}") String[] origensPermitidas) {
        this.handshakeHandler = handshakeHandler;
        this.rastreioInterceptor = rastreioInterceptor;
        this.origensPermitidas = origensPermitidas;
    }

    /* Confere quem pode assinar o rastreio de cada coleta. */
    @Override
    public void configureClientInboundChannel(ChannelRegistration registro) {
        registro.interceptors(rastreioInterceptor);
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Habilita um broker simples na rota /topic (onde moradores e empresa vão "escutar")
        config.enableSimpleBroker("/topic");
        
        // Prefixo para as rotas onde o coletor vai "enviar" os dados
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // Registra o ponto de entrada /ws que o React usa no rastreio
        /* O setHandshakeHandler identifica quem conecta pelo cookie. Sem ele,
           o rastreio aceitava qualquer conexão anônima. */
        registry.addEndpoint("/ws")
                .setHandshakeHandler(handshakeHandler)
                .setAllowedOrigins(origensPermitidas)
                .withSockJS();
    }
}