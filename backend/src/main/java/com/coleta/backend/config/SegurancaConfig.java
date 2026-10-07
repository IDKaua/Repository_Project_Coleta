package com.coleta.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class SegurancaConfig {

    // O BCrypt vira um hash que não dá para desfazer, então um vazamento do banco
    // não entrega a senha de ninguém. O mesmo bean é usado no cadastro e no login,
    // senão a conferência nunca ia bater!
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
