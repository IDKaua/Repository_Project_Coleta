import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** Onde o back-end Spring Boot está rodando nesta máquina. */
const BACKEND = "http://localhost:8080";

/**
 * Reescreve o cabeçalho `Origin` das requisições repassadas ao back-end.
 *
 * O back-end só aceita as origens listadas em `app.cors.origens`, no
 * application.properties — por padrão, só `http://localhost:5173` (vale para
 * a API e para o WebSocket). Quando alguém acessa o sistema por outro
 * endereço — o link de um túnel, ou o IP da máquina na rede local —, o
 * navegador envia a origem real e o back-end recusaria tudo com erro de CORS.
 *
 * Como o repasse acontece aqui no servidor de desenvolvimento, e não no
 * navegador, dá para apresentar a origem que o back-end espera. Assim o
 * projeto pode ser aberto de qualquer endereço sem precisar alterar o Java.
 */
const fingirOrigemLocal = (proxy) => {
  proxy.on("proxyReq", (req) => req.setHeader("origin", "http://localhost:5173"));
  proxy.on("proxyReqWs", (req) => req.setHeader("origin", "http://localhost:5173"));
};

/**
 * Configuração do Vite (empacotador do front-end).
 *
 * Plugins:
 *  - react()       -> habilita JSX e o Fast Refresh durante o desenvolvimento.
 *  - tailwindcss() -> plugin oficial do Tailwind v4. Substitui a antiga dupla
 *                     postcss + autoprefixer, que por isso foi removida.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    /* `host: true` faz o servidor atender em todos os endereços da máquina, e
       não só em localhost — é o que permite abrir o projeto pelo IP da rede
       local ou por um túnel. */
    host: true,

    /* Libera qualquer domínio de túnel a acessar o servidor de
       desenvolvimento. Sem isto o Vite recusa a conexão por segurança. */
    allowedHosts: true,

    /* O front-end chama a API por caminho relativo (/api/...) e o Vite repassa
       para o back-end. Com isso site e API ficam no MESMO endereço, e o
       navegador nem chega a fazer verificação de CORS. */
    proxy: {
      "/api": {
        target: BACKEND,
        changeOrigin: true,
        /* Anota o IP de quem chamou no cabeçalho X-Forwarded-For. Sem isto o
           back-end vê toda requisição vindo daqui (127.0.0.1), e o limite de
           tentativas por IP valeria para todo mundo junto. */
        xfwd: true,
        configure: fingirOrigemLocal,
      },
      // O rastreio em tempo real usa WebSocket, daí o `ws: true`.
      "/ws": {
        target: BACKEND,
        changeOrigin: true,
        ws: true,
        configure: fingirOrigemLocal,
      },
    },
  },

  define: {
    // A biblioteca sockjs-client (usada no rastreio em tempo real) foi escrita
    // para Node e espera encontrar a variável global `global`. No navegador ela
    // não existe, então apontamos para `window` para evitar o erro
    // "global is not defined" ao abrir a tela de rastreio.
    global: "window",
  },
});
