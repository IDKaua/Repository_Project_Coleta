/* ==========================================================================
   Sessão do usuário
   --------------------------------------------------------------------------
   O sistema guarda o usuário logado no localStorage do navegador. A leitura
   desse dado estava copiada em vários componentes, cada um tratando os erros
   de um jeito — e alguns não tratando, o que derrubava a tela quando o valor
   salvo estava corrompido.

   Este arquivo concentra tudo: ler, salvar e encerrar a sessão, além dos
   nomes dos eventos que avisam a interface quando algo muda.

   ATENÇÃO — limite de segurança: isto identifica o usuário para a INTERFACE,
   não o autentica. Qualquer pessoa pode editar o localStorage pelo DevTools e
   se declarar COOPERATIVA. A checagem que vale é a do back-end, que ainda
   precisa ser implementada (hoje as rotas da API são abertas).
   ========================================================================== */

/** Chave usada no localStorage para guardar os dados do usuário logado. */
const CHAVE_USUARIO = "usuarioLogado";

/**
 * Eventos que a aplicação dispara no `window` para manter as telas em sincronia.
 * Como o localStorage não notifica mudanças na mesma aba, o componente que
 * altera a sessão avisa os demais por aqui.
 */
export const EVENTOS = {
  /** Login, logout ou troca de perfil — o cabeçalho escuta para se atualizar. */
  USUARIO_ATUALIZADO: "usuarioAtualizado",
  /** Uma nova coleta foi solicitada — libera o atalho de rastreio no menu. */
  COLETA_SOLICITADA: "coletaSolicitada",
  /** A coleta foi finalizada — esconde o atalho de rastreio. */
  COLETA_CONCLUIDA: "coletaConcluida",
};

/**
 * Devolve o usuário logado, ou null se não houver ninguém.
 *
 * O try/catch não é preciosismo: o localStorage costuma guardar a string
 * "undefined" quando algum ponto do código salva um valor indefinido, e o
 * JSON.parse quebra a aplicação inteira nesse caso.
 *
 * @returns {object|null} Dados do usuário, ou null.
 */
export function lerUsuarioLogado() {
  try {
    const bruto = localStorage.getItem(CHAVE_USUARIO);

    if (bruto && bruto !== "undefined" && bruto !== "null") {
      return JSON.parse(bruto);
    }
  } catch (erro) {
    console.error("Não foi possível ler o usuário salvo no navegador:", erro);
  }

  return null;
}

/**
 * Salva o usuário logado e avisa a interface para se atualizar.
 * @param {object} usuario Dados devolvidos pela API no login.
 */
export function salvarUsuarioLogado(usuario) {
  try {
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
  } catch (erro) {
    console.error("Não foi possível salvar o usuário no navegador:", erro);
  }

  notificar(EVENTOS.USUARIO_ATUALIZADO);
}

/**
 * Encerra a sessão: apaga os dados e avisa a interface.
 */
export function encerrarSessao() {
  try {
    localStorage.removeItem(CHAVE_USUARIO);
  } catch (erro) {
    console.error("Não foi possível encerrar a sessão:", erro);
  }

  notificar(EVENTOS.USUARIO_ATUALIZADO);
}

/**
 * Dispara um dos eventos de sincronização da interface.
 * @param {string} evento Um dos valores de EVENTOS.
 */
export function notificar(evento) {
  window.dispatchEvent(new Event(evento));
}

/**
 * Indica para qual painel o usuário deve ser levado, conforme o perfil dele.
 * Usado no cabeçalho e logo após o login.
 *
 * @param {object|null} usuario Usuário logado.
 * @returns {string} Caminho da rota de destino.
 */
export function rotaDoPainel(usuario) {
  switch (usuario?.tipoUsuario) {
    case "COOPERATIVA":
      return "/painel-cooperativa";
    case "COLETOR":
      return "/coletor";
    default:
      return "/minha-conta";
  }
}
