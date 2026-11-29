# EcoTech — Respostas e Ajustes das Pendências da AV2
**Projeto Acadêmico:** EcoTech — Coleta de Resíduos Eletrônicos  
**Equipe:** Pabllo Wyllams, Eduardo Leandro, Flavio Miguel, Cícero Barros e Edillan Kauã  
**Data de Referência:** Novembro de 2026  

---

Este documento reúne de forma direta, clara e técnica as respostas para cada um dos pontos com marcadores amarelos (`[confirmar]`, `[anexar...]`) do relatório final, com redação natural de projeto de software (sem clichês ou jargões artificiais).

---

## 1. Seção 3.4 — APIs e Integrações
* **Trecho original:** `[anexar lista de endpoints ou documentação da API]`
* **Como colocar no relatório:**

A API foi desenvolvida em Spring Boot e suas rotas respondem sob o prefixo `/api`, com autenticação via JWT em cookie `httpOnly`. A lista consolidada dos endpoints implementados:

| Método e Rota | Acesso | Descrição |
| :--- | :--- | :--- |
| `POST /api/usuarios/cadastrar` | Público | Cadastro de morador ou cooperativa |
| `POST /api/usuarios/login` | Público | Autenticação e criação da sessão |
| `POST /api/usuarios/logout` | Público | Encerramento de sessão e limpeza do cookie |
| `GET /api/usuarios/eu` | Autenticado | Dados do perfil logado |
| `PUT /api/usuarios/eu` | Autenticado | Atualização de dados cadastrais |
| `GET, PUT /api/usuarios/eu/foto` | Autenticado | Consulta e upload de foto de perfil |
| `GET, POST /api/enderecos` | Autenticado | Listagem e cadastro de endereços |
| `PUT, DELETE /api/enderecos/{id}` | Autenticado | Edição e exclusão de endereço |
| `GET /api/coletas/minhas` | Autenticado | Coletas vinculadas ao usuário logado |
| `POST /api/coletas/solicitar` | Morador | Abertura de pedido de coleta |
| `POST /api/coletas/{id}/fotos` | Envolvidos | Envio de fotos do material (até 3 fotos) |
| `GET /api/coletas/{id}/fotos/{fotoId}` | Envolvidos | Download/exibição da foto |
| `GET /api/coletas/{id}/posicao` | Envolvidos | Última coordenada do caminhão no mapa |
| `PUT /api/coletas/finalizar/{id}` | Envolvidos | Confirmação da coleta e disparo dos pontos |
| `GET /api/coletas/disponiveis` | Cooperativa | Mural de coletas abertas na região |
| `PUT /api/coletas/aceitar/{id}` | Cooperativa | Aceite da coleta pela cooperativa |
| `PUT /api/coletas/atribuir/{id}/{coletorId}` | Cooperativa | Designação de um coletor da equipe |
| `PUT /api/coletas/triagem/{id}/iniciar` | Cooperativa | Entrada do resíduo em triagem |
| `PUT /api/coletas/triagem/{id}/concluir` | Cooperativa | Registro de peso (kg) e destinação |
| `GET, POST /api/cooperativas/pontos-entrega` | Cooperativa | Gerenciamento dos contêineres de descarte |
| `GET /api/pontos` | Morador | Saldo e extrato de pontos acumulados |
| `GET /api/loja/cupons` | Público | Lista de cupons disponíveis para resgate |
| `POST /api/loja/cupons/{id}/trocar` | Morador | Resgate de cupom com débito de pontos |
| `WS /ws` | Autenticado | Rastreamento em tempo real via WebSocket (STOMP) |

---

## 2. Seção de Cronograma e Marcos
* **Trecho original:** `(2) decisão sobre piloto municipal [data a definir]`
* **Como colocar no relatório:**
> "Marcos do horizonte: (1) aceite da AV2 em 02 ou 03/12/2026; (2) reunião de alinhamento sobre o piloto municipal com parceiros locais **prevista para 15 de fevereiro de 2027**; (3) primeiros três meses de operação com meta de 300 a 500 usuários; (4) revisão anual do sistema."

---

## 3. Tabela 13 — Regra de Integridade CT-12 (Unicidade de Pontos)
* **Trecho original:** `sua existência deve ser confirmada no modelo [confirmar].`
* **Como colocar no relatório:**
> "Regra de integridade (CT-12): cada coleta concluída só pode gerar pontuação uma única vez. A restrição foi implementada no banco através da anotação `@Column(unique = true)` no campo `coletaId` da tabela `lancamento_pontos`. Além disso, o método `creditar()` no `PontosService` valida a existência de lançamento prévio antes de processar novos pontos."

---

## 4. Seção 3.8 — Armazenamento das Fotos e Limites do Banco
* **Trecho original:** `fotos enviadas: se forem guardadas no banco, aumentam rapidamente o armazenamento; a estratégia precisa ser definida [confirmar];`
* **Como colocar no relatório:**
> "* **fotos enviadas:** são salvas diretamente no banco PostgreSQL como vetor de bytes (`byte[]`). Para não estourar o limite de 500 MB da Neon, o front-end redimensiona e comprime as imagens via Canvas antes do upload (reduzindo fotos de 4 MB para 100–300 KB em JPEG) e limita a 3 imagens por pedido. Caso a aplicação saia do piloto e ganhe escala comercial, a migração para um storage de objetos (como AWS S3) é a solução planejada."

---

## 5. Seção 4.1 e 5.6 — Versão e Hash da Entrega
* **Trechos originais:** `identificada pela versão ou etiqueta de referência [informar tag ou hash do commit]` / `[tag ou hash]`
* **Como colocar no relatório:**
> "A entrega da AV2 é a versão integrada na branch `main`, identificada pelo **commit `15ebcef`** com estado de referência em 16/11/2026."

*(Nota: Corrigir também a URL do repositório no texto, que estava com o nome de outro projeto. O correto é: `https://github.com/IDKaua/Repository_Project_Coleta`)*.

---

## 6. Seção de Triagem Automática
* **Trecho original:** `sem reconhecimento por imagem [confirmar a regra implementada].`
* **Como colocar no relatório:**
> "O sistema não utiliza reconhecimento por imagem ou visão computacional. O morador declara o porte do equipamento (Pequeno, Médio ou Grande) no momento do pedido para fins de triagem prévia e apoio logístico da cooperativa. A triagem física definitiva é realizada e lançada manualmente pela cooperativa após a chegada do material, registrando peso em kg e destinação (reciclagem, reúso ou descarte especial)."

---

## 7. Tabela 19 — Links do Figma e Capturas dos Fluxos
* **Trechos originais:** `[anexar link]` e `[inserir capturas dos seis fluxos e indicar o endereço no catálogo de evidências]`
* **Como colocar no relatório:**
  * **Na coluna Figma:** Inserir a URL do projeto compartilhado no Figma.
  * **Nas capturas:** Anexar os prints das telas funcionais dos 6 fluxos (Login, Solicitação, Mural/Gestão da Coleta, Extrato de Pontos, Loja de Cupons e Mapa Operacional).
  * **Texto de fechamento:**  
    > "As capturas de tela dos seis fluxos funcionais foram reunidas e rotuladas no **Apêndice A (Catálogo de Evidências)**, demonstrando o sistema em operação local."

---

## 8. Tabela 23 — Registro e Retrospectivas das Sprints
* **Trecho original:** `[anexar atas ou anotações das Sprints realizadas]`
* **Como colocar no relatório (resumo para anexo):**

> **Registro de Sprints da Etapa Final:**
> * **Sprint 1 (Testes Funcionais):** Testes ponta a ponta dos cadastros, login com cookie e agendamento de coleta. Identificada a necessidade de validação mais rigorosa nos campos do formulário.
> * **Sprint 2 (Testes de Integração):** Integração do front-end com as rotas Spring Boot e WebSocket de rastreamento. Ajustadas políticas de CORS e compressão de imagens.
> * **Sprint 3 (Correções e Reteste):** Resolução de conflitos de merge, ajuste de segurança nos tokens JWT e persistência completa de endereços e histórico de triagem no PostgreSQL.
> * **Sprint 4 (Validação Final):** Homologação das regras de pontuação e troca de cupons na loja, revisão do README e congelamento da branch `main` no commit `15ebcef`.

---

## 9. Seção 5.3 e Tabela 25 — Quadro Kanban do GitHub
* **Trechos originais:** `[anexar captura do quadro]` e `[confirmar andamento]`
* **Como colocar no relatório:**
  * **No parágrafo:** Inserir a imagem da aba *Projects* do repositório no GitHub com as colunas *Backlog*, *Em andamento*, *Em teste* e *Concluído*, referenciando como **Figura X**.
  * **Na Tabela 25 (Linha Em andamento):**  
    > "Iniciado em 16/11/2026 conforme planejado, com execução dos roteiros de teste manuais pela equipe."

---

## 10. Seção 5.6 e Tabela 27 — Convenções e Proteção de Branch
* **Trecho original:** `não há registro de proteção de branch configurada na ferramenta [confirmar].`
* **Como colocar no relatório:**
> "Confirmado. A equipe utilizou uma branch principal (`main`) e realizou as integrações com base em testes locais e acordo interno de revisão. Não foram configuradas regras rígidas de bloqueio (*branch protection*) diretamente na interface do GitHub."

---

## 11. Registro Selecionado — Demanda D-01 (Mapa)
* **Trecho original:** `[anexar endereço do PR ou commit de D-01]`
* **Como colocar no relatório:**
> "**Registro selecionado:** A correção do mapa (Demanda D-01, RF-10, CT-15) está registrada no **commit `989099c`**, disponível em:  
> `https://github.com/IDKaua/Repository_Project_Coleta/commit/989099cc2cef9f7171779b7c23328144684fa5f0`.  
> O registro detalha a remoção de dados estáticos, a criação da entidade e rota de pontos de entrega e os testes manuais executados no painel e no mapa."

---

## 12. Seção 7.4 e Tabela 33 — Orçamento e Custos
* **Trechos originais:** `[informar horas totais e valor-hora usados]` e `[confirmar plano]`
* **Como colocar no relatório:**
  * **Texto da seção 7.4:**  
    > "O valor de R$ 68.000,00 registrado como investimento inicial refere-se ao custo de mão de obra acadêmica, calculado sobre **1.360 horas totais de esforço da equipe a uma taxa de R$ 50,00 por hora**, distribuídas entre os cinco integrantes ao longo do semestre."
  * **Na Tabela 33 (Linha Figma):**  
    > Quantidade: `—` | Valor unitário: `0,00` | Total: `0,00; uso do plano gratuito (Figma Starter / Educacional).`

---

## 13. Seção 8.3 — Plano de Testes
* **Trecho original:** `a existência de testes automatizados no código não foi confirmada [confirmar e, se houver, registrar a quantidade e o comando].`
* **Como colocar no relatório:**
> "Todos os testes realizados foram manuais, seguindo roteiros de validação na interface e testes das requisições da API. Não há testes automatizados implementados no código-fonte nesta entrega (o que consta como limitação documentada no README do projeto); a validação da conformidade foi feita de forma exploratória e manual pelos integrantes."
