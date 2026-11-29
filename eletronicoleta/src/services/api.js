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
  // Apaga o cookie do token. Só o servidor consegue: ele é httpOnly
  logout: () => `${API_URL}/api/usuarios/logout`,
  // PUT com os campos alterados em "Meu Perfil" (ou no perfil da cooperativa)
  atualizarPerfil: () => `${API_URL}/api/usuarios/eu`,
  // PUT (multipart, campo "foto") troca; GET devolve a imagem
  fotoDePerfil: () => `${API_URL}/api/usuarios/eu/foto`,

  // ----- Meus Endereços (sempre os de quem está logado) -----
  enderecos: () => `${API_URL}/api/enderecos`,
  endereco: (enderecoId) => `${API_URL}/api/enderecos/${enderecoId}`,

  /* ----- Coletas -----
     Nenhuma destas leva id de quem está agindo: o back-end tira do token.
     Antes bastava trocar o número na URL para agir por outra cooperativa. */
  minhasColetas: () => `${API_URL}/api/coletas/minhas`,
  // Última posição gravada do caminhão, para a tela abrir já com ele no mapa
  posicaoDaColeta: (coletaId) =>
    `${API_URL}/api/coletas/${coletaId}/posicao`,
  solicitarColeta: () => `${API_URL}/api/coletas/solicitar`,
  // Saldo e extrato de pontos do morador logado
  pontos: () => `${API_URL}/api/pontos`,

  /* ----- Mapa e pontos de entrega -----
     O mapa traz os pontos de todas as cooperativas e, só para a cooperativa,
     os caminhões dela. O cadastro de pontos é só da cooperativa dona. */
  mapa: () => `${API_URL}/api/mapa`,
  pontosDeEntrega: () => `${API_URL}/api/cooperativas/pontos-entrega`,
  pontoDeEntrega: (pontoId) => `${API_URL}/api/cooperativas/pontos-entrega/${pontoId}`,

  /* ----- Loja -----
     A vitrine é pública; trocar e ver os próprios cupons exige ser morador. */
  cuponsDaLoja: () => `${API_URL}/api/loja/cupons`,
  trocarCupom: (cupomId) => `${API_URL}/api/loja/cupons/${cupomId}/trocar`,
  meusCupons: () => `${API_URL}/api/loja/meus-cupons`,
  // POST (multipart, campo "fotos") anexa as fotos do material
  fotosDaColeta: (coletaId) => `${API_URL}/api/coletas/${coletaId}/fotos`,
  // A imagem de uma foto, para usar direto no src de um <img>
  fotoDaColeta: (coletaId, fotoId) =>
    `${API_URL}/api/coletas/${coletaId}/fotos/${fotoId}`,
  atribuirColetor: (coletaId, coletorId) =>
    `${API_URL}/api/coletas/atribuir/${coletaId}/${coletorId}`,
  finalizarColeta: (coletaId) => `${API_URL}/api/coletas/finalizar/${coletaId}`,
  excluirColeta: (coletaId) => `${API_URL}/api/coletas/excluir/${coletaId}`,
  // Triagem, feita pela cooperativa depois que a coleta foi recolhida
  iniciarTriagem: (coletaId) => `${API_URL}/api/coletas/triagem/${coletaId}/iniciar`,
  concluirTriagem: (coletaId) => `${API_URL}/api/coletas/triagem/${coletaId}/concluir`,

  // ----- Mural de coletas (a cooperativa aceita ou recusa) -----
  coletasDisponiveis: () => `${API_URL}/api/coletas/disponiveis`,
  coletasRecusadas: () => `${API_URL}/api/coletas/recusadas`,
  aceitarColeta: (coletaId) => `${API_URL}/api/coletas/aceitar/${coletaId}`,
  recusarColeta: (coletaId) => `${API_URL}/api/coletas/recusar/${coletaId}`,

  // ----- Cooperativas -----
  coletoresDaCooperativa: () => `${API_URL}/api/cooperativas/meus-coletores`,
  perfilColetor: () => `${API_URL}/api/coletores/eu`,
  // Passo 1 do cadastro de coletor: achar a pessoa que já se cadastrou
  buscarCandidato: (documento) =>
    `${API_URL}/api/cooperativas/buscar-candidato?documento=${encodeURIComponent(documento)}`,
  cadastrarColetor: () => `${API_URL}/api/cooperativas/cadastrar-coletor`,
  removerColetor: (coletorId) =>
    `${API_URL}/api/cooperativas/coletores/${coletorId}`,
};

/**
 * Endereço da foto de perfil do usuário, pronto para o src de um <img>, ou
 * null se ele não tem foto.
 *
 * O `?v=` muda a cada troca de foto. O back-end manda o navegador guardar a
 * imagem por bastante tempo; sem a versão na URL, a foto antiga continuaria
 * aparecendo depois da troca.
 *
 * @param {object|null} usuario Usuário logado (a sessão salva no navegador).
 * @returns {string|null}
 */
export function urlDaFotoDePerfil(usuario) {
  return usuario?.fotoVersao ? `${rotas.fotoDePerfil()}?v=${usuario.fotoVersao}` : null;
}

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
 * @param {object} opcoes.corpo   Objeto que será enviado como JSON, ou um
 *                          FormData para envio de arquivos.
 * @param {boolean} opcoes.autenticando  true só na chamada de login: nela, 401
 *                          é senha errada, e não sessão vencida.
 * @returns {Promise<any>}  Corpo da resposta (objeto, ou texto se não for JSON).
 * @throws  {Error}         Se o servidor responder com status de erro. A
 *                          mensagem do erro é a que o back-end devolveu.
 */
export async function requisitar(url, { metodo = "GET", corpo, autenticando = false } = {}) {
  /* FormData (upload de fotos) vai como está e SEM Content-Type: quem monta o
     cabeçalho é o navegador, porque ele precisa incluir a "fronteira" que
     separa os arquivos. Escrito à mão, o servidor não consegue ler o envio. */
  const ehFormulario = corpo instanceof FormData;

  const resposta = await fetch(url, {
    method: metodo,
    headers: corpo && !ehFormulario ? { "Content-Type": "application/json" } : undefined,
    body: corpo ? (ehFormulario ? corpo : JSON.stringify(corpo)) : undefined,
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
     deixar a pessoa olhando uma página que não carrega.

     Menos no próprio login, onde 401 é "CPF/CNPJ ou senha incorretos." e a
     mensagem do back-end segue adiante como qualquer outro erro. Antes quem só
     errava a senha lia "Sua sessão expirou". */
  if (resposta.status === 401 && !autenticando) {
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
