import React from "react";

const CARTAO =
  "flex w-full flex-col gap-3 rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.08)] " +
  "md:gap-3.5 md:px-5 md:py-[18px]";

const ETIQUETA =
  "inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.6px] text-eco-700";

const SEM_TELEFONE = "Telefone não informado";

function ClienteInfo({ coleta, carregando }) {
  const cabecalho = (
    <div className="border-b border-[#f0f0f0] pb-3">
      <span className={ETIQUETA}>
        <i className="fas fa-clipboard-list text-xs" aria-hidden="true"></i>
        COLETA DE HOJE
      </span>
    </div>
  );

  if (carregando) {
    return (
      <div className={CARTAO}>
        {cabecalho}
        <p>Carregando informações da coleta...</p>
      </div>
    );
  }

  if (!coleta) {
    return (
      <div className={CARTAO}>
        {cabecalho}
        <p>Nenhuma coleta atribuída no momento.</p>
      </div>
    );
  }

  const nomeDoCliente = coleta.morador?.nome || coleta.nome || "Cliente";
  const tipoDoCliente =
    coleta.morador?.tipoUsuario === "MORADOR" ? "Cliente · Pessoa Física" : "Cliente";
  const endereco = coleta.endereco || "Endereço não informado";
  const telefone = coleta.morador?.telefone || coleta.telefone || SEM_TELEFONE;
  const status =
    coleta.status === "EM ANDAMENTO" ? "Em andamento" : coleta.status || "Pendente";

  const iniciais = nomeDoCliente
    .split(" ")
    .map((parte) => parte[0])
    .slice(0, 2)
    .join("");

  const temTelefone = telefone !== SEM_TELEFONE;

  const linhaDeInformacao = (icone, rotulo, valor) => (
    <div className="flex items-start gap-2.5 text-left">
      <span className="flex w-5 shrink-0 justify-center pt-0.5 text-sm text-eco-700">
        <i className={`fas ${icone}`} aria-hidden="true"></i>
      </span>
      <div>
        <p className="m-0 mb-0.5 text-[10px] font-bold uppercase tracking-[0.4px] text-[#aaa]">
          {rotulo}
        </p>
        <p className="m-0 text-[13px] font-semibold leading-[1.4] text-[#333]">
          {valor}
        </p>
      </div>
    </div>
  );

  return (
    <div className={CARTAO}>
      {cabecalho}

      <div className="flex items-center gap-3">
        <div
          className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full
                     bg-[linear-gradient(135deg,#2d8659,#4ab87a)] text-sm font-extrabold
                     tracking-[0.5px] text-white md:h-12 md:w-12 md:text-base"
        >
          {iniciais}
        </div>

        <div className="min-w-0 flex-1 text-left">
          <p className="m-0 mb-[3px] overflow-hidden text-ellipsis whitespace-nowrap text-[15px] font-bold text-[#222] md:text-base">
            {nomeDoCliente}
          </p>
          <p className="m-0 text-xs text-[#888]">{tipoDoCliente}</p>
        </div>

        <div className="flex shrink-0 items-center gap-[5px] whitespace-nowrap rounded-xl border border-[#fde68a] bg-[#fff8e7] px-2.5 py-1 text-[11px] font-bold text-[#92400e]">
          <span className="h-[7px] w-[7px] animate-piscar rounded-full bg-[#f59e0b]" />
          {status}
        </div>
      </div>

      {linhaDeInformacao("fa-location-dot", "Endereço", endereco)}
      {linhaDeInformacao("fa-phone", "Contato", telefone)}

      <a
        href={temTelefone ? `tel:${telefone.replace(/\D/g, "")}` : "#"}
        onClick={(evento) => {
          if (!temTelefone) evento.preventDefault();
        }}
        className="mt-0.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-eco-700 p-[11px]
                   text-center text-[13px] font-bold tracking-[0.4px] text-white no-underline
                   transition-all duration-[250ms] hover:-translate-y-0.5 hover:bg-[#215a44]
                   hover:shadow-[0_4px_12px_rgba(45,134,89,0.25)] active:translate-y-0"
      >
        <i className="fas fa-comments" aria-hidden="true"></i>
        Entrar em contato
      </a>
    </div>
  );
}

export default ClienteInfo;