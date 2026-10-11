package com.coleta.backend.config; // Ajuste para o nome do seu pacote

import com.coleta.backend.security.RastreioChannelInterceptor;
import com.coleta.backend.security.WebSocketHandshakeHandler;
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

    public WebSocketConfig(WebSocketHandshakeHandler handshakeHandler,
                           RastreioChannelInterceptor rastreioInterceptor) {
        this.handshakeHandler = handshakeHandler;
        this.rastreioInterceptor = rastreioInterceptor;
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
        // Registra o ponto de entrada /ws que colocamos no React e permite o Vite (5173) acessar
        /* O setHandshakeHandler identifica quem conecta pelo cookie. Sem ele,
           o rastreio aceitava qualquer conexão anônima. */
        registry.addEndpoint("/ws")
                .setHandshakeHandler(handshakeHandler)
                .setAllowedOrigins("http://localhost:5173")
                .withSockJS();
    }
}