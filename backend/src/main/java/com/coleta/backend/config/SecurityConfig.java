package com.coleta.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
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

            .authorizeHttpRequests(rotas -> rotas
                // O preflight do CORS nunca leva credencial
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Fase 2: ainda liberado. O filtro já identifica quem tem token,
                // mas nenhuma rota exige login. O fechamento é a fase 3.
                .anyRequest().permitAll()
            )

            /* O filtro roda antes do de usuário e senha, que esta API não usa.
               Ele só IDENTIFICA quem tem token; não barra ninguém. */
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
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
