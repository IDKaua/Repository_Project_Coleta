package com.coleta.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter.ReferrerPolicy;
import com.coleta.backend.security.JwtAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.io.IOException;
import java.util.List;

// Configuração de segurança do sistema.
//
// O BCrypt guarda a senha como hash: a partir dele não dá para voltar à senha
// original, e mesmo assim dá para conferir se a digitada confere. Ele também
// embute um sal aleatório, então duas pessoas com a mesma senha geram valores
// diferentes no banco.
//
// Quem entrou carrega um token JWT num cookie httpOnly. O filtro JWT lê esse
// cookie e diz quem é a pessoa; as regras de authorizeHttpRequests, abaixo,
// decidem o que cada perfil pode acessar. Fora login, cadastro e logout, toda
// rota exige estar logado.
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    // Lista do application.properties (app.cors.origens). O WebSocketConfig
    // usa a mesma, para as duas portas de entrada não divergirem.
    private final List<String> origensPermitidas;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter,
                          @Value("${app.cors.origens}") List<String> origensPermitidas) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.origensPermitidas = origensPermitidas;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // A API não usa formulário nem HTTP Basic: quem identifica é o token.
            .httpBasic(basic -> basic.disable())
            .formLogin(form -> form.disable())

            // Sem sessão no servidor. Cada requisição se identifica sozinha.
            .sessionManagement(sessao -> sessao.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

            /* CSRF desligado, mesmo com a credencial em cookie. O risco do CSRF
               é um site malicioso disparar uma ação em nome de quem está logado,
               porque o navegador manda o cookie sozinho. Aqui isso não acontece:
                - o cookie é SameSite=Lax (CookieDeSessao), e o navegador não o
                  envia em POST, PUT ou DELETE que partam de outro site;
                - os GET da API só leem, e ler pela página de outro site
                  esbarra no CORS abaixo.
               Se um dia o cookie virar SameSite=None, ou surgir um GET que
               altera dados, o CSRF tem de voltar. */
            .csrf(csrf -> csrf.disable())

            .cors(cors -> cors.configurationSource(corsConfigurationSource()))

            /* O Spring Security já manda, por padrão, X-Content-Type-Options,
               X-Frame-Options: DENY, Cache-Control: no-store e, em HTTPS, o
               HSTS. Aqui entram os que faltam.

               A CSP vale para as respostas DESTA API, que são JSON e texto:
               nada nelas deve carregar recurso nem ser aberto dentro de outro
               site. Ela NÃO protege as telas do React, que são entregues pelo
               Vite (ou por quem hospedar o front). A CSP das telas vai no
               servidor que entrega o index.html. */
            .headers(cabecalhos -> cabecalhos
                .contentSecurityPolicy(csp -> csp.policyDirectives("default-src 'none'; frame-ancestors 'none'"))
                .referrerPolicy(referrer -> referrer.policy(ReferrerPolicy.NO_REFERRER)))

            /* Sem isto o Spring devolve 403 tanto para quem não entrou quanto
               para quem entrou e não tem perfil — e o front não consegue
               distinguir "faça login" de "você não pode". Em texto puro, que é
               como o requisitar() do React lê a mensagem. */
            .exceptionHandling(erros -> erros
                .authenticationEntryPoint((requisicao, resposta, falha) ->
                        responder(resposta, 401, "Você precisa entrar para acessar isto."))
                .accessDeniedHandler((requisicao, resposta, falha) ->
                        responder(resposta, 403, "Seu perfil não tem acesso a isto.")))

            .authorizeHttpRequests(rotas -> rotas
                // O preflight do CORS nunca leva credencial
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                /* Públicas: é por aqui que se entra. Exigir login nelas
                   deixaria ninguém conseguir logar. */
                .requestMatchers(HttpMethod.POST,
                        "/api/usuarios/cadastrar",
                        "/api/usuarios/login",
                        "/api/usuarios/logout").permitAll()

                // Responde 401 por conta própria quando não há ninguém logado
                .requestMatchers(HttpMethod.GET, "/api/usuarios/eu").permitAll()

                // A vitrine da loja é aberta; trocar e ver os próprios cupons, não
                .requestMatchers(HttpMethod.GET, "/api/loja/cupons").permitAll()

                /* Quando uma exceção escapa, o Tomcat redespacha para /error.
                   Sem liberar este caminho, a cadeia de segurança avalia o
                   redespacho como anônimo e responde 401 — o front entende que
                   a sessão venceu e desloga a pessoa, escondendo o erro real. */
                .requestMatchers("/error").permitAll()

                /* O aperto de mão do rastreio fica aberto aqui porque quem o
                   autentica é o WebSocketHandshakeHandler, pelo mesmo cookie, e
                   quem decide o que cada um assina ou publica é o
                   RastreioChannelInterceptor e o RastreioController. */
                .requestMatchers("/ws/**").permitAll()

                // Só a cooperativa mexe no mural e na própria equipe
                .requestMatchers("/api/cooperativas/**").hasRole("COOPERATIVA")
                .requestMatchers(
                        "/api/coletas/disponiveis",
                        "/api/coletas/recusadas",
                        "/api/coletas/aceitar/**",
                        "/api/coletas/recusar/**",
                        "/api/coletas/atribuir/**",
                        "/api/coletas/triagem/**",
                        "/api/coletas/excluir/**").hasRole("COOPERATIVA")

                // Só o morador pede coleta e junta pontos
                .requestMatchers(HttpMethod.POST, "/api/coletas/solicitar").hasRole("MORADOR")
                .requestMatchers(HttpMethod.GET, "/api/pontos").hasRole("MORADOR")
                .requestMatchers("/api/loja/**").hasRole("MORADOR")

                // O perfil do coletor em campo
                .requestMatchers(HttpMethod.GET, "/api/coletores/eu").hasRole("COLETOR")

                /* O resto exige login, sem exigir perfil. Finalizar coleta cai
                   aqui de propósito: cooperativa, coletor e morador podem, e
                   quem confere se é a coleta certa é o ColetaService. */
                .anyRequest().authenticated()
            )

            /* O filtro roda antes do de usuário e senha, que esta API não usa.
               Ele só IDENTIFICA quem tem token; não barra ninguém. */
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    private static void responder(HttpServletResponse resposta, int status, String mensagem) throws IOException {
        resposta.setStatus(status);
        resposta.setContentType("text/plain;charset=UTF-8");
        resposta.getWriter().write(mensagem);
    }

    /* As origens ficam aqui, centralizadas. Antes cada Controller declarava a
       sua com @CrossOrigin, e elas divergiam: alguns aceitavam "*" e outros só
       o localhost:5173. Não use @CrossOrigin nos Controllers.

       A lista é exata, sem curinga. Antes valia qualquer porta do localhost e
       qualquer subdomínio do ngrok — e qualquer pessoa cria um túnel ngrok de
       graça, então a API confiava, com cookie, em sites de estranhos. */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();

        config.setAllowedOrigins(origensPermitidas);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));

        // Necessário para o navegador mandar o cookie do token junto
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);

        return source;
    }
}
