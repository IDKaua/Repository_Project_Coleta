# 🌿 EcoTech — Coleta de Resíduos Eletrônicos

Plataforma que liga quem quer descartar lixo eletrônico a cooperativas de reciclagem em Maceió/AL.
O morador agenda a coleta, acompanha o caminhão em tempo real e segue o material até o destino final.
A cooperativa organiza a equipe, recebe as coletas e registra a triagem. Cada coleta concluída rende
pontos que o morador troca por cupons de empresas parceiras.

Projeto acadêmico desenvolvido pelo **Grupo Check-Point**.

| Integrante | Matrícula |
|---|---|
| Pabllo Wyllams Tavares Barbosa | 01633453 |
| Eduardo Leandro Santos | 01670259 |
| Flavio Miguel Guilherme dos Santos | 01647888 |
| Cícero Barros da Silva | 01638161 |
| Edillan Kauã da Silva Oliveira | 01611518 |

---

## Sumário

- [Funcionalidades](#funcionalidades)
- [As etapas de uma coleta](#as-etapas-de-uma-coleta)
- [Tecnologias](#tecnologias)
- [Como rodar o projeto](#como-rodar-o-projeto)
- [Estrutura das pastas](#estrutura-das-pastas)
- [API](#api)
- [Segurança](#segurança)
- [Limitações conhecidas](#limitações-conhecidas)

---

## Funcionalidades

O sistema tem três perfis. Todos entram pela mesma tela de login, com CPF (ou CNPJ) e senha, e cada um
é levado ao seu painel.

### 👤 Morador

- **Solicitar coleta:** fotos do material (até 3), tipo de equipamento, quantidade, porte, ponto exato no
  mapa e data e hora desejadas. Só uma coleta em aberto por vez.
- **Rastreio em tempo real:** posição do caminhão no mapa enquanto o coletor está a caminho.
- **Histórico com linha do tempo:** cada coleta mostra as cinco etapas, da solicitação ao destino final,
  com data e hora de cada uma.
- **Pontos:** cada coleta concluída rende pontos (veja abaixo), com saldo e extrato em "Meu Perfil".
- **Loja:** troca de pontos por cupons das empresas parceiras. Os códigos ficam em "Meus Cupons".
- **Pontos de entrega:** mapa com os contêineres onde dá para deixar o lixo eletrônico sem agendar.
- **Conta:** perfil, foto e endereços salvos.

### 🏢 Cooperativa

- **Mural de coletas:** toda coleta nova aparece para todas as cooperativas. A primeira que aceitar fica
  com ela. Recusar esconde só do próprio mural e pode ser desfeito.
- **Fila de coletas:** atribuir um coletor, acompanhar e, depois que o material chega, **iniciar e
  concluir a triagem**, informando o destino (reciclagem, reúso/doação ou descarte especial) e o peso.
- **Equipe:** cadastrar coletores pelo CPF de quem já tem conta no EcoTech, com a placa do veículo.
- **Pontos de entrega:** cadastrar os contêineres no mapa, com capacidade e ocupação.
- **Mapa operacional:** os coletores da cooperativa em rota, na última posição do GPS, e os pontos de
  entrega.
- **Histórico:** coletas recolhidas, etapa da triagem, peso e destino.

### 🚚 Coletor

- Vê as coletas atribuídas a ele, o endereço, o contato e as fotos do material.
- Inicia a rota, e o GPS do celular passa a enviar a posição para o morador e para a cooperativa.
- Confirma a coleta ao chegar.

### ⭐ Pontos e loja

| Itens na coleta | Pontos |
|---|---|
| até 3 | 50 |
| de 4 a 7 | 100 |
| 8 ou mais | 150 |

- A primeira coleta concluída vale **+50** de bônus.
- Só rende pontos a coleta aceita por uma cooperativa, e cada coleta credita uma vez só.
- Os pontos são calculados e guardados no servidor.
- A loja tem estoque e validade por cupom. Cada morador pode ter um código válido de cada cupom por vez.
- **Os cupons são uma demonstração:** as marcas são as da seção de parceiros, sem acordo real, e os
  códigos não valem nas lojas.

---

## As etapas de uma coleta

```text
PENDENTE ──▶ EM ANDAMENTO ──▶ COLETADO ──▶ EM TRIAGEM ──▶ DESTINADO
 (mural)     (coletor a        (material     (cooperativa    (reciclagem, reúso
              caminho)          recolhido)    separando)      ou descarte especial)
```

| Etapa | Quem avança | O que acontece |
|---|---|---|
| `PENDENTE` | morador, ao solicitar | A coleta entra no mural. Uma cooperativa aceita. |
| `EM ANDAMENTO` | cooperativa, ao atribuir um coletor | O coletor vai até o endereço, com rastreio em tempo real. |
| `COLETADO` | coletor, morador ou cooperativa, ao finalizar | O morador ganha os pontos. |
| `EM TRIAGEM` | cooperativa, na fila do painel | O material é identificado e separado. |
| `DESTINADO` | cooperativa, ao concluir a triagem | Destino e peso registrados, visíveis para o morador. |

Uma coleta é considerada **ativa** enquanto está `PENDENTE` ou `EM ANDAMENTO`. É isso que impede o
morador de pedir outra e define o que aparece para o coletor.

---

## Tecnologias

| Parte | Tecnologias |
|---|---|
| Back-end | Java 17, Spring Boot 4, Spring Security (JWT em cookie httpOnly), Spring Data JPA, WebSocket (STOMP) |
| Banco | PostgreSQL na nuvem (Neon) |
| Front-end | React 19, Vite, Tailwind CSS 4, React Router, Leaflet (mapas), SweetAlert2 e React-Toastify |
| Mapas | OpenStreetMap e Nominatim (endereço a partir do ponto marcado) |

O front funciona no celular. Abaixo de 1280px o menu vira ☰, e abaixo de 640px as tabelas viram cartões.

---

## Como rodar o projeto

### Pré-requisitos

- [Java JDK 17](https://adoptium.net/) ou mais novo
- [Node.js](https://nodejs.org/) 20.19+ ou 22.12+ (exigência do Vite 8; o 22 LTS é o recomendado)
- [Git](https://git-scm.com/)
- Acesso a um banco PostgreSQL (o do grupo fica no [Neon](https://neon.tech/))

O Maven não precisa ser instalado: o projeto traz o Maven Wrapper (`mvnw`).

### 1. Clonar

```bash
git clone https://github.com/IDKaua/Repository_Project_Coleta.git
cd Repository_Project_Coleta
```

### 2. Back-end

As credenciais ficam num arquivo que **não vai para o Git**. Copie o modelo e preencha:

```bash
cd backend
cp env.properties.example env.properties
```

No Windows (PowerShell), o comando é `Copy-Item env.properties.example env.properties`.

Abra o `env.properties` e preencha `DB_URL`, `DB_USER`, `DB_PASSWORD` e `JWT_SECRET`. O próprio arquivo
explica cada um e como gerar a chave.

```bash
./mvnw spring-boot:run        # Linux, macOS ou Git Bash
mvnw.cmd spring-boot:run      # Windows (cmd ou PowerShell)
```

A API sobe em `http://localhost:8080`. Ao iniciar, o back-end:

- cria ou atualiza as tabelas sozinho (não há script de banco para rodar);
- cadastra os cupons da loja que ainda não existem;
- credita os pontos de coletas antigas que ainda não renderam.

> Se aparecer `IllegalArgumentException: 'url' must start with "jdbc"`, o `env.properties` não existe ou
> está sem o `DB_URL`.

### 3. Front-end

Em **outro terminal**:

```bash
cd eletronicoleta
npm install
npm run dev
```

Abra `http://localhost:5173`. O Vite repassa `/api` e `/ws` para o back-end, então os dois precisam estar
rodando.

Para testar no celular, use a mesma rede Wi-Fi e abra `http://IP-DO-COMPUTADOR:5173`. O Vite mostra o
endereço ao iniciar.

### Primeiros passos

1. Crie uma conta de **morador** e outra de **cooperativa** (no cadastro, aba "Cooperativa").
2. Para ter um **coletor**, crie uma conta de usuário com o CPF dele. Depois, no painel da cooperativa,
   use "Novo Coletor" com esse CPF.
3. Como morador, solicite uma coleta. Como cooperativa, aceite, atribua o coletor e acompanhe.

---

## Estrutura das pastas

```text
backend/                     API em Spring Boot
  src/main/java/com/coleta/backend/
    config/                  segurança, CORS, WebSocket
    controller/              rotas HTTP e do WebSocket
    dto/                     o que entra e sai da API (nunca a entidade)
    exception/               erros de negócio e o tratamento global
    model/                   entidades JPA e enums (StatusColeta, DestinoColeta)
    repository/              consultas ao banco
    security/                JWT, cookie de sessão, limite de tentativas
    service/                 regras de negócio
  env.properties.example     modelo das credenciais

eletronicoleta/              front-end em React
  src/
    components/              Header, menu lateral, linha do tempo, campos
    constants/               etapas da coleta, parceiros, estados
    services/                chamadas à API, sessão, pontos, datas
    views/                   uma pasta por tela
```

---

## API

Todas as rotas começam com `/api`. Nenhuma recebe o id de quem está agindo: ele vem do token. A coluna
"Quem" é conferida pelo `SecurityConfig`, e o dono de cada recurso pelos services.

| Método e rota | Quem | Para quê |
|---|---|---|
| `POST /usuarios/cadastrar` | público | criar conta (morador ou cooperativa) |
| `POST /usuarios/login` · `POST /usuarios/logout` | público | entrar e sair (cookie de sessão) |
| `GET /usuarios/eu` | logado | quem está logado |
| `PUT /usuarios/eu` · `PUT /usuarios/eu/foto` · `GET /usuarios/eu/foto` | logado | perfil e foto |
| `GET POST /enderecos` · `PUT DELETE /enderecos/{id}` | logado | endereços salvos |
| `GET /coletas/minhas` | logado | coletas do morador, do coletor ou da cooperativa |
| `POST /coletas/solicitar` | morador | pedir coleta |
| `POST /coletas/{id}/fotos` · `GET /coletas/{id}/fotos/{fotoId}` | envolvidos | fotos do material |
| `GET /coletas/{id}/posicao` | envolvidos | última posição do caminhão |
| `PUT /coletas/finalizar/{id}` | envolvidos | marcar como coletada (credita os pontos) |
| `GET /coletas/disponiveis` · `GET /coletas/recusadas` | cooperativa | mural |
| `PUT /coletas/aceitar/{id}` · `PUT DELETE /coletas/recusar/{id}` | cooperativa | aceitar, recusar e desfazer a recusa |
| `PUT /coletas/atribuir/{id}/{coletorId}` | cooperativa | designar o coletor |
| `PUT /coletas/triagem/{id}/iniciar` | cooperativa | `COLETADO` → `EM TRIAGEM` |
| `PUT /coletas/triagem/{id}/concluir` | cooperativa | `EM TRIAGEM` → `DESTINADO` (destino e peso) |
| `DELETE /coletas/excluir/{id}` | cooperativa | excluir coleta |
| `GET /cooperativas/meus-coletores` · `GET /cooperativas/buscar-candidato` | cooperativa | equipe |
| `POST /cooperativas/cadastrar-coletor` · `DELETE /cooperativas/coletores/{id}` | cooperativa | incluir e tirar da equipe |
| `GET POST /cooperativas/pontos-entrega` · `PUT DELETE /cooperativas/pontos-entrega/{id}` | cooperativa | pontos de entrega |
| `GET /mapa` | logado | pontos de entrega (todos) e caminhões (só da cooperativa) |
| `GET /coletores/eu` | coletor | dados do coletor |
| `GET /pontos` | morador | saldo e extrato |
| `GET /loja/cupons` | público | vitrine da loja |
| `POST /loja/cupons/{id}/trocar` · `GET /loja/meus-cupons` | morador | trocar pontos e ver os códigos |

Rastreio em tempo real (WebSocket STOMP em `/ws`): o coletor publica em
`/app/rastreio/{coletaId}/atualizar`, e o morador e a cooperativa assinam o tópico da coleta.

---

## Segurança

- **Senhas** guardadas com BCrypt e nunca devolvidas pela API.
- **Sessão** com JWT num cookie `httpOnly`, que vale 8 horas e é apagado pelo "Sair".
- **Perfis:** morador, cooperativa e coletor só acessam as próprias rotas. O dono de cada coleta,
  endereço ou ponto é conferido no servidor.
- **Login protegido** contra tentativa de adivinhar senha: há um limite de tentativas por IP e por conta.
- **Dados conferidos no servidor** antes de gravar (tamanhos, faixas, datas no passado), e a API devolve
  só o necessário, sem CPF ou e-mail de terceiros.
- **Credenciais fora do Git**, no `env.properties`.

---

## Limitações conhecidas

- **Testes:** não há testes automatizados.
- **Banco:** o esquema é atualizado pelo Hibernate (`ddl-auto=update`). Para produção, o ideal são
  migrações versionadas (Flyway).
- **Cupons:** são de demonstração (veja [Pontos e loja](#-pontos-e-loja)).
- **Dados fixos:**
  - os "Dados Operacionais" da conta da cooperativa ainda são fixos;
  - o rodapé da Home tem textos provisórios.
- **Coletas antigas:** as de antes das datas por etapa e do agendamento aparecem sem essas datas.
