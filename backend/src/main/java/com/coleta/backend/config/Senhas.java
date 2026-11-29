package com.coleta.backend.config;

import com.coleta.backend.model.Usuario;
import com.coleta.backend.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

// Converte para BCrypt as senhas que foram salvas antes, quando guardávamos em texto puro.
// Sem isso quem já tinha cadastro não conseguiria mais entrar!
// Roda sozinho quando o sistema sobe. Quando não sobrar nenhuma senha antiga, pode apagar esta classe.
@Component
public class Senhas implements CommandLineRunner {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        List<Usuario> convertidos = new ArrayList<>();

        for (Usuario usuario : usuarioRepository.findAll()) {
            String senha = usuario.getSenha();

            // Hash do BCrypt sempre começa com $2, então dá para saber quem já foi convertido
            if (senha != null && !senha.startsWith("$2")) {
                usuario.setSenha(passwordEncoder.encode(senha));
                convertidos.add(usuario);
            }
        }

        if (!convertidos.isEmpty()) {
            usuarioRepository.saveAll(convertidos);
            // Mostra só a quantidade. Imprimir a senha aqui seria o mesmo problema de novo!
            System.out.println("Senhas convertidas para BCrypt: " + convertidos.size());
        }
    }
}
