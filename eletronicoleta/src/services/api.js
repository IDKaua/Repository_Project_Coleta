/* ==========================================================================
   Camada de acesso à API
   --------------------------------------------------------------------------
   Antes deste arquivo, o endereço "http://localhost:8080" estava escrito à mão
   em 18 pontos espalhados por 12 telas. Isso significava que publicar o sistema
   exigia editar arquivo por arquivo, e qualquer mudança de rota no back-end
   quebrava telas silenciosamente.

   Agora existe um único lugar que sabe onde o back-end mora e quais rotas ele
   expõe. Para apontar para outro servidor, basta criar um arquivo .env com:

       VITE_API_URL=https://meu-servidor.com

   Nenhuma linha de código precisa mudar.
   ========================================================================== */

import { sessaoExpirada } from "./autenticacao";

/**
 * Endereço base do back-end.
 *
 * Vazio significa "o mesmo endereço do site": as chamadas viram caminhos
 * relativos (/api/...) e quem as encaminha ao back-end é o repasse configurado
 * em vite.config.js. É o que permite abrir o sistema pelo IP da rede ou por um
 * link de túnel sem esbarrar em CORS.
 *
 * Preenchida, é usada como está — o caso de um back-end publicado em outro
 * domínio.
 *
 * ATENÇÃO à comparação com `undefined`: usar `||` aqui seria um bug silencioso,
 * porque string vazia é um valor falso em JavaScript e cairia no padrão. O
 * sintoma é cruel: funciona na máquina de quem desenvolve e falha em qualquer
 * outra, porque o navegador do visitante tentaria falar com o localhost DELE.
 */
const ENDERECO_CONFIGURADO = import.meta.env.VITE_API_URL;

export const API_URL =
  ENDERECO_CONFIGURADO === undefined ? "http://localhost:8080" : ENDERECO_CONFIGURADO;

/**
 * Endereço do WebSocket usado pelo rastreio em tempo real (SockJS + STOMP).
 * Fica no mesmo servidor do back-end, no endpoint /ws registrado pelo Java.
 */
export const WS_URL = `${API_URL}/ws`;

/* --------------------------------------------------------------------------
   Rotas da API
   --------------------------------------------------------------------------
   Mapa de todas as rotas que o front-end consome. Quem precisa chamar a API
   usa estas funções em vez de montar a URL na mão — assim o autocomplete do
   editor ajuda e um erro de digitação aparece na hora, não em produção.
   -------------------------------------------------------------------------- */
export const rotas = {
  // ----- Usuários e autenticação -----
  cadastrarUsuario: () => `${API_URL}/api/usuarios/cadastrar`,
  login: () => `${API_URL}/api/usuarios/login`,
  loginColetor: () => `${API_URL}/api/usuarios/login-coletor`,

  // ----- Coletas -----
  listarColetas: () => `${API_URL}/api/coletas/all`,
  solicitarColeta: (usuarioId) => `${API_URL}/api/coletas/solicitar/${usuarioId}`,
  atribuirColetor: (coletaId, coletorId, cooperativaId) =>
    `${API_URL}/api/coletas/atribuir/${coletaId}/${coletorId}/${cooperativaId}`,
  // usuarioId identifica quem finaliza: cooperativa, coletor ou morador
  finalizarColeta: (coletaId, usuarioId) =>
    `${API_URL}/api/coletas/finalizar/${coletaId}/${usuarioId}`,
  excluirColeta: (coletaId, cooperativaId) =>
    `${API_URL}/api/coletas/excluir/${coletaId}/${cooperativaId}`,
  coletasAtivasDoColetor: (coletorId) =>
    `${API_URL}/api/coletas/coletor/${coletorId}/ativos`,

  // ----- Mural de coletas (a cooperativa aceita ou recusa) -----
  coletasDisponiveis: (cooperativaId) =>
    `${API_URL}/api/coletas/disponiveis/${cooperativaId}`,
  coletasDaCooperativa: (cooperativaId) =>
    `${API_URL}/api/coletas/cooperativa/${cooperativaId}`,
  coletasRecusadas: (cooperativaId) =>
    `${API_URL}/api/coletas/recusadas/${cooperativaId}`,
  aceitarColeta: (coletaId, cooperativaId) =>
    `${API_URL}/api/coletas/aceitar/${coletaId}/${cooperativaId}`,
  recusarColeta: (coletaId, cooperativaId) =>
    `${API_URL}/api/coletas/recusar/${coletaId}/${cooperativaId}`,

  // ----- Cooperativas -----
  coletoresDaCooperativa: (cooperativaId) =>
    `${API_URL}/api/cooperativas/${cooperativaId}/meus-coletores`,
  cadastrarColetor: (cooperativaId) =>
    `${API_URL}/api/cooperativas/${cooperativaId}/cadastrar-coletor`,
};

/* --------------------------------------------------------------------------
   Funções auxiliares de requisição
   -------------------------------------------------------------------------- */

/**
 * Executa uma requisição e devolve o corpo já convertido de JSON.
 *
 * Centraliza o que antes era repetido em toda tela: montar o cabeçalho
 * Content-Type, converter o corpo para JSON e verificar se a resposta deu erro.
 *
 * @param {string} url      Endereço completo (use o objeto `rotas` acima).
 * @param {object} opcoes   Configurações extras do fetch.
 * @param {string} opcoes.metodo  Verbo HTTP: GET, POST, PUT ou DELETE.
 * @param {object} opcoes.corpo   Objeto que será enviado como JSON.
 * @returns {Promise<any>}  Corpo da resposta (objeto, ou texto se não for JSON).
 * @throws  {Error}         Se o servidor responder com status de erro. A
 *                          mensagem do erro é a que o back-end devolveu.
 */
export async function requisitar(url, { metodo = "GET", corpo } = {}) {
  const resposta = await fetch(url, {
    method: metodo,
    headers: corpo ? { "Content-Type": "application/json" } : undefined,
    body: corpo ? JSON.stringify(corpo) : undefined,
  });

  // O back-end responde ora com JSON, ora com texto puro (ex.: "Coleta
  // excluída com sucesso!"). Lemos como texto e só tentamos converter depois.
  const textoResposta = await resposta.text();

  let dados = textoResposta;
  try {
    dados = textoResposta ? JSON.parse(textoResposta) : null;
  } catch {
    // Não era JSON — mantemos o texto puro, que é uma resposta válida da API.
  }

  /* 401 é sessão vencida, não erro da tela: manda para o login em vez de
     deixar a pessoa olhando uma página que não carrega. */
  if (resposta.status === 401) {
    sessaoExpirada();
    throw new Error("Sua sessão expirou. Entre novamente.");
  }

  if (!resposta.ok) {
    throw new Error(
      typeof dados === "string" && dados
        ? dados
        : `Falha na requisição (erro ${resposta.status}).`
    );
  }

  return dados;
}
