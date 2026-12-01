import { sessaoExpirada } from "./autenticacao";

// Sem VITE_API_URL definida, usa caminhos relativos (/api e /ws) via proxy do Vite.
const ENDERECO_CONFIGURADO = import.meta.env.VITE_API_URL;

export const API_URL = (ENDERECO_CONFIGURADO ?? "").replace(/\/$/, "");

export const WS_URL = `${API_URL}/ws`;

export const rotas = {
  // ----- Usuários e autenticação -----
  cadastrarUsuario: () => `${API_URL}/api/usuarios/cadastrar`,
  login: () => `${API_URL}/api/usuarios/login`,
  logout: () => `${API_URL}/api/usuarios/logout`,
  atualizarPerfil: () => `${API_URL}/api/usuarios/eu`,
  fotoDePerfil: () => `${API_URL}/api/usuarios/eu/foto`,

  // ----- Meus Endereços -----
  enderecos: () => `${API_URL}/api/enderecos`,
  endereco: (enderecoId) => `${API_URL}/api/enderecos/${enderecoId}`,

  // ----- Coletas -----
  minhasColetas: () => `${API_URL}/api/coletas/minhas`,
  posicaoDaColeta: (coletaId) => `${API_URL}/api/coletas/${coletaId}/posicao`,
  solicitarColeta: () => `${API_URL}/api/coletas/solicitar`,
  pontos: () => `${API_URL}/api/pontos`,

  // ----- Mapa e pontos de entrega -----
  mapa: () => `${API_URL}/api/mapa`,
  pontosDeEntrega: () => `${API_URL}/api/cooperativas/pontos-entrega`,
  pontoDeEntrega: (pontoId) => `${API_URL}/api/cooperativas/pontos-entrega/${pontoId}`,

  // ----- Loja -----
  cuponsDaLoja: () => `${API_URL}/api/loja/cupons`,
  trocarCupom: (cupomId) => `${API_URL}/api/loja/cupons/${cupomId}/trocar`,
  meusCupons: () => `${API_URL}/api/loja/meus-cupons`,

  // ----- Fotos e operação da coleta -----
  fotosDaColeta: (coletaId) => `${API_URL}/api/coletas/${coletaId}/fotos`,
  fotoDaColeta: (coletaId, fotoId) => `${API_URL}/api/coletas/${coletaId}/fotos/${fotoId}`,
  atribuirColetor: (coletaId, coletorId) => `${API_URL}/api/coletas/atribuir/${coletaId}/${coletorId}`,
  finalizarColeta: (coletaId) => `${API_URL}/api/coletas/finalizar/${coletaId}`,
  excluirColeta: (coletaId) => `${API_URL}/api/coletas/excluir/${coletaId}`,
  iniciarTriagem: (coletaId) => `${API_URL}/api/coletas/triagem/${coletaId}/iniciar`,
  concluirTriagem: (coletaId) => `${API_URL}/api/coletas/triagem/${coletaId}/concluir`,

  // ----- Mural de coletas -----
  coletasDisponiveis: () => `${API_URL}/api/coletas/disponiveis`,
  coletasRecusadas: () => `${API_URL}/api/coletas/recusadas`,
  aceitarColeta: (coletaId) => `${API_URL}/api/coletas/aceitar/${coletaId}`,
  recusarColeta: (coletaId) => `${API_URL}/api/coletas/recusar/${coletaId}`,

  // ----- Cooperativas e coletores -----
  coletoresDaCooperativa: () => `${API_URL}/api/cooperativas/meus-coletores`,
  perfilColetor: () => `${API_URL}/api/coletores/eu`,
  buscarCandidato: (documento) =>
    `${API_URL}/api/cooperativas/buscar-candidato?documento=${encodeURIComponent(documento)}`,
  cadastrarColetor: () => `${API_URL}/api/cooperativas/cadastrar-coletor`,
  removerColetor: (coletorId) => `${API_URL}/api/cooperativas/coletores/${coletorId}`,
};

export function urlDaFotoDePerfil(usuario) {
  return usuario?.fotoVersao ? `${rotas.fotoDePerfil()}?v=${usuario.fotoVersao}` : null;
}

export async function requisitar(url, { metodo = "GET", corpo, autenticando = false } = {}) {
  const ehFormulario = corpo instanceof FormData;

  const resposta = await fetch(url, {
    method: metodo,
    credentials: "include",
    headers: corpo && !ehFormulario ? { "Content-Type": "application/json" } : undefined,
    body: corpo ? (ehFormulario ? corpo : JSON.stringify(corpo)) : undefined,
  });

  const textoResposta = await resposta.text();

  let dados = textoResposta;
  try {
    dados = textoResposta ? JSON.parse(textoResposta) : null;
  } catch {
    // Resposta em texto puro (ex.: mensagens de sucesso ou erro da API)
  }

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