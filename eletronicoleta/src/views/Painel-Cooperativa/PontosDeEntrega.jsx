import React, { useCallback, useEffect, useState } from "react";
import { CircleMarker, MapContainer, TileLayer, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import Campo from "../../components/FormCampo/Formulario";
import { requisitar, rotas } from "../../services/api";
import {
  BOTAO_CANCELAR,
  BOTAO_EXCLUIR,
  BOTAO_NOVO,
  CABECALHO_CARTAO,
  CARTAO_PAINEL,
  CELULA,
  CELULA_CABECALHO,
  CORES_DA_ETIQUETA,
  ETIQUETA,
  TABELA,
  TITULO_CARTAO,
} from "./estilos";

/** Centro do mapa de cadastro: Maceió, onde o sistema opera. */
const CENTRO_INICIAL = [-9.6658, -35.735];

const FORMULARIO_VAZIO = { nome: "", endereco: "", capacidadeKg: "", ocupacao: "0" };

/** Ocupação → cor da etiqueta: até 49% verde, até 79% âmbar, daí vermelho. */
const corDaOcupacao = (ocupacao) => {
  if (ocupacao >= 80) return CORES_DA_ETIQUETA.vermelho;
  if (ocupacao >= 50) return CORES_DA_ETIQUETA.ambar;
  return CORES_DA_ETIQUETA.verde;
};

/**
 * Endereço por extenso de um ponto clicado, pelo Nominatim (OpenStreetMap).
 * Só preenche o campo se ele estiver vazio: a cooperativa pode corrigir.
 */
async function descobrirEndereco(lat, lng) {
  try {
    const resposta = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
    );
    const dados = await resposta.json();
    return dados.display_name || "";
  } catch {
    return "";
  }
}

/**
 * O clique no mapa marca onde fica o ponto. Componente à parte porque os
 * ganchos do react-leaflet só funcionam dentro do MapContainer.
 */
function MarcadorDoPonto({ posicao, aoEscolher }) {
  useMapEvents({
    click(evento) {
      aoEscolher([evento.latlng.lat, evento.latlng.lng]);
    },
  });

  // CircleMarker e não Marker: não depende das imagens de ícone do Leaflet
  return posicao ? (
    <CircleMarker center={posicao} radius={10} pathOptions={{ color: "#2d8659", fillOpacity: 0.6 }} />
  ) : null;
}

/**
 * Pontos de entrega (PEV) da cooperativa.
 *
 * Substitui a antiga "Lista de contêineres", que era fixa no código com dois
 * endereços de exemplo e um botão "Novo Contêiner" que não fazia nada. Agora
 * a cooperativa cadastra, atualiza a ocupação e exclui; os pontos aparecem no
 * Mapa Operacional e no mapa que o morador consulta.
 */
export const ListaPontosDeEntrega = () => {
  const [pontos, setPontos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [formData, setFormData] = useState(FORMULARIO_VAZIO);
  const [posicao, setPosicao] = useState(null);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      const dados = await requisitar(rotas.pontosDeEntrega());
      setPontos(Array.isArray(dados) ? dados : []);
    } catch (erro) {
      console.error("Erro ao carregar os pontos de entrega:", erro);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const aoMudar = (evento) =>
    setFormData((anterior) => ({ ...anterior, [evento.target.name]: evento.target.value }));

  /** Marca o ponto no mapa e, se o endereço ainda está vazio, sugere um. */
  const escolherPosicao = async (novaPosicao) => {
    setPosicao(novaPosicao);

    if (!formData.endereco.trim()) {
      const endereco = await descobrirEndereco(novaPosicao[0], novaPosicao[1]);
      if (endereco) {
        setFormData((anterior) => (anterior.endereco.trim() ? anterior : { ...anterior, endereco }));
      }
    }
  };

  const fecharFormulario = () => {
    setMostrarFormulario(false);
    setFormData(FORMULARIO_VAZIO);
    setPosicao(null);
  };

  const handleSalvar = async (evento) => {
    evento.preventDefault();

    if (!posicao) {
      toast.error("Toque no mapa para marcar onde fica o ponto.");
      return;
    }

    setSalvando(true);
    try {
      await requisitar(rotas.pontosDeEntrega(), {
        metodo: "POST",
        corpo: {
          nome: formData.nome,
          endereco: formData.endereco,
          latitude: posicao[0],
          longitude: posicao[1],
          capacidadeKg: Number(formData.capacidadeKg),
          ocupacao: Number(formData.ocupacao),
        },
      });

      toast.success("Ponto de entrega cadastrado.");
      fecharFormulario();
      carregar();
    } catch (erro) {
      toast.error(erro.message || "Não foi possível cadastrar o ponto.");
    } finally {
      setSalvando(false);
    }
  };

  /** Atualiza só a ocupação, que é o que muda no dia a dia. */
  const atualizarOcupacao = async (ponto) => {
    const { value: valor } = await Swal.fire({
      title: `Ocupação de ${ponto.nome}`,
      input: "number",
      inputValue: ponto.ocupacao,
      inputLabel: "Quanto do contêiner está cheio (0 a 100%)",
      inputAttributes: { min: "0", max: "100", step: "1" },
      showCancelButton: true,
      confirmButtonText: "Salvar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#438e44",
      inputValidator: (texto) => {
        const numero = Number(texto);
        if (texto === "" || !Number.isInteger(numero) || numero < 0 || numero > 100) {
          return "Use um número inteiro de 0 a 100.";
        }
        return null;
      },
    });
    if (valor === undefined) return;

    try {
      await requisitar(rotas.pontoDeEntrega(ponto.id), {
        metodo: "PUT",
        corpo: {
          nome: ponto.nome,
          endereco: ponto.endereco,
          latitude: ponto.latitude,
          longitude: ponto.longitude,
          capacidadeKg: ponto.capacidadeKg,
          ocupacao: Number(valor),
        },
      });
      toast.success("Ocupação atualizada.");
      carregar();
    } catch (erro) {
      toast.error(erro.message || "Não foi possível atualizar a ocupação.");
    }
  };

  const excluir = async (ponto) => {
    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: `Excluir ${ponto.nome}?`,
      text: "O ponto sai do mapa dos moradores e do Mapa Operacional.",
      showCancelButton: true,
      confirmButtonText: "Sim, excluir",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
    });
    if (!isConfirmed) return;

    try {
      await requisitar(rotas.pontoDeEntrega(ponto.id), { metodo: "DELETE" });
      setPontos((anteriores) => anteriores.filter((p) => p.id !== ponto.id));
    } catch (erro) {
      toast.error(erro.message || "Não foi possível excluir o ponto.");
    }
  };

  return (
    <section className={CARTAO_PAINEL}>
      <div className={CABECALHO_CARTAO}>
        <i className="fas fa-box text-base text-eco-600"></i>
        <h3 className={TITULO_CARTAO}>Pontos de entrega</h3>

        {mostrarFormulario ? (
          <button type="button" onClick={fecharFormulario} className={BOTAO_CANCELAR}>
            Cancelar
          </button>
        ) : (
          <button type="button" onClick={() => setMostrarFormulario(true)} className={BOTAO_NOVO}>
            <i className="fas fa-plus"></i> Novo Ponto
          </button>
        )}
      </div>

      {mostrarFormulario && (
        <form onSubmit={handleSalvar} className="mb-5 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4 text-left sm:p-5">
          <p className="m-0 mb-4 text-sm text-[#555]">
            Toque no mapa onde fica o contêiner. O endereço é sugerido pelo ponto
            marcado, e você pode corrigir.
          </p>

          {/* Altura fixa e o mapa por cima (inset 0): numa coluna flex sem
              altura definida, height 100% vira zero — veja Mapa.jsx */}
          <div className="relative z-[1] mb-4 h-[260px] overflow-hidden rounded-lg border border-[#e5e7eb]">
            <MapContainer center={CENTRO_INICIAL} zoom={13} style={{ position: "absolute", inset: 0 }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <MarcadorDoPonto posicao={posicao} aoEscolher={escolherPosicao} />
            </MapContainer>
          </div>

          <div className="flex flex-wrap gap-x-4">
            <Campo
              label="Nome"
              name="nome"
              required
              value={formData.nome}
              onChange={aoMudar}
              placeholder="Ex.: PEV Centro"
              maxLength={80}
              className="min-w-[200px]"
            />
            <Campo
              label="Capacidade (kg)"
              name="capacidadeKg"
              type="number"
              required
              value={formData.capacidadeKg}
              onChange={aoMudar}
              min="1"
              max="100000"
              className="min-w-[140px]"
            />
            <Campo
              label="Ocupação (%)"
              name="ocupacao"
              type="number"
              required
              value={formData.ocupacao}
              onChange={aoMudar}
              min="0"
              max="100"
              className="min-w-[120px]"
            />
          </div>

          <Campo
            label="Endereço"
            name="endereco"
            required
            value={formData.endereco}
            onChange={aoMudar}
            placeholder="Rua, número, bairro"
            maxLength={200}
          />

          <button type="submit" disabled={salvando} className={`${BOTAO_NOVO} mt-2 w-full disabled:opacity-60`}>
            {salvando ? "Salvando..." : "Cadastrar ponto"}
          </button>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className={TABELA}>
          <thead>
            <tr>
              {["Nome", "Endereço", "Capacidade", "Ocupação", ""].map((coluna) => (
                <th key={coluna || "acoes"} className={CELULA_CABECALHO}>
                  {coluna}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {!carregando && pontos.length === 0 && (
              <tr>
                <td className={CELULA} colSpan={5}>
                  Nenhum ponto de entrega cadastrado. Use &quot;Novo Ponto&quot; para cadastrar o primeiro.
                </td>
              </tr>
            )}

            {pontos.map((ponto) => (
              <tr key={ponto.id} className="hover:bg-[#f9fafb]">
                {/* data-rotulo: o nome da coluna no cartão do celular */}
                <td className={CELULA} data-rotulo="Nome">{ponto.nome}</td>
                <td className={CELULA} data-rotulo="Endereço">{ponto.endereco}</td>
                <td className={CELULA} data-rotulo="Capacidade">
                  {ponto.capacidadeKg.toLocaleString("pt-BR")} kg
                </td>
                <td className={CELULA} data-rotulo="Ocupação">
                  <span className={`${ETIQUETA} ${corDaOcupacao(ponto.ocupacao)}`}>{ponto.ocupacao}%</span>
                </td>
                <td className={CELULA}>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => atualizarOcupacao(ponto)}
                      className="cursor-pointer whitespace-nowrap rounded-lg border border-[#d1d5db] bg-white px-2.5 py-1.5
                                 text-xs font-semibold text-[#374151] transition-colors duration-200
                                 hover:border-eco-600 hover:text-eco-600"
                    >
                      Atualizar ocupação
                    </button>
                    <button
                      type="button"
                      title="Excluir ponto"
                      onClick={() => excluir(ponto)}
                      className={BOTAO_EXCLUIR}
                    >
                      <i className="fas fa-trash" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
