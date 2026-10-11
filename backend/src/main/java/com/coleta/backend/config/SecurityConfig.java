package com.coleta.backend.config;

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
// ATENÇÃO — esta é a FASE 1 da autenticação. O filtro JWT já existe, mas as
// rotas ainda estão liberadas de propósito: trancar tudo de uma vez derrubaria
// o sistema inteiro. O fechamento vem por grupo, nas fases seguintes.
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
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

            /* CSRF desligado ENQUANTO o token não está em cookie. Quando o
               cookie httpOnly entrar (fase 2), isto volta: com credencial em
               cookie, o navegador a envia sozinho e um site malicioso
               conseguiria disparar ações em nome do usuário. */
            .csrf(csrf -> csrf.disable())

            .cors(cors -> cors.configurationSource(corsConfigurationSource()))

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

                /* Quando uma exceção escapa, o Tomcat redespacha para /error.
                   Sem liberar este caminho, a cadeia de segurança avalia o
                   redespacho como anônimo e responde 401 — o front entende que
                   a sessão venceu e desloga a pessoa, escondendo o erro real. */
                .requestMatchers("/error").permitAll()

                // O rastreio em tempo real ainda não autentica — é a fase 6
                .requestMatchers("/ws/**").permitAll()

                // Só a cooperativa mexe no mural e na própria equipe
                .requestMatchers("/api/cooperativas/**").hasRole("COOPERATIVA")
                .requestMatchers(
                        "/api/coletas/disponiveis",
                        "/api/coletas/recusadas",
                        "/api/coletas/aceitar/**",
                        "/api/coletas/recusar/**",
                        "/api/coletas/atribuir/**",
                        "/api/coletas/excluir/**").hasRole("COOPERATIVA")

                // Só o morador pede coleta
                .requestMatchers(HttpMethod.POST, "/api/coletas/solicitar").hasRole("MORADOR")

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
       o localhost:5173. */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();

        config.setAllowedOriginPatterns(List.of("http://localhost:*", "https://*.ngrok-free.app", "https://*.ngrok.app"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));

        // Necessário para o navegador mandar o cookie do token junto
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);

        return source;
    }
}
