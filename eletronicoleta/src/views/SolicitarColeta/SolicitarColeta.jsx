import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import UploadFotos from "./UploadFotos";
import InfoLixo from "./InfoLixo";
import Agendamento from "./Agendamento";
import { requisitar, rotas } from "../../services/api";
import { reduzirImagem } from "../../services/imagens";
import { EVENTOS, lerUsuarioLogado, notificar } from "../../services/autenticacao";
import { CARTAO_COLETA } from "./estilos";

/* O Leaflet monta os ícones dos marcadores a partir de caminhos relativos que
   não sobrevivem ao empacotamento do Vite. Apontar para o CDN resolve o
   clássico marcador invisível no mapa. */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/** Centro inicial do mapa: região de Maceió, onde o sistema opera. */
const CENTRO_INICIAL = [-9.6658, -35.735];
const ZOOM_INICIAL = 13;
const ZOOM_AO_FIXAR_PONTO = 16;

/**
 * Converte coordenadas em um endereço legível usando o serviço público
 * Nominatim (OpenStreetMap). Se a consulta falhar, devolve as próprias
 * coordenadas — melhor mostrar algo do que deixar o campo vazio.
 *
 * @param {number} lat Latitude.
 * @param {number} lng Longitude.
 * @returns {Promise<string>} Endereço por extenso, ou as coordenadas.
 */
async function descobrirEndereco(lat, lng) {
  const coordenadas = `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`;

  try {
    const resposta = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
    );
    const dados = await resposta.json();
    return dados.display_name || coordenadas;
  } catch (erro) {
    console.error("Erro ao converter coordenadas em endereço:", erro);
    return coordenadas;
  }
}

/**
 * Marcador do ponto de coleta dentro do mapa.
 *
 * Precisa ser um componente separado porque os ganchos do react-leaflet
 * (useMap, useMapEvents) só funcionam dentro de um MapContainer.
 *
 * @param {Array}    posicao              Coordenadas atuais, ou null.
 * @param {Function} setPosicao           Define o ponto ao clicar no mapa.
 * @param {Function} setEnderecoFormatado Guarda o endereço por extenso.
 */
function MarcadorDaColeta({ posicao, setPosicao, setEnderecoFormatado }) {
  const mapa = useMap();

  /* Centraliza o mapa com animação sempre que o ponto muda — inclusive quando
     ele vem do GPS, e não de um clique. */
  useEffect(() => {
    if (posicao) {
      mapa.flyTo(posicao, ZOOM_AO_FIXAR_PONTO, { animate: true, duration: 1.5 });
    }
  }, [posicao, mapa]);

  useMapEvents({
    async click(evento) {
      const { lat, lng } = evento.latlng;
      setPosicao([lat, lng]);
      setEnderecoFormatado(await descobrirEndereco(lat, lng));
    },
  });

  if (!posicao) return null;

  return (
    <Marker position={posicao}>
      <Popup>O caminhão virá aqui!</Popup>
    </Marker>
  );
}

/**
 * Tela de solicitação de coleta.
 *
 * Reúne num formulário só: fotos do material, tipo e quantidade, ponto exato
 * no mapa e data desejada. O ponto no mapa é obrigatório — é por ele que o
 * coletor encontra o endereço.
 */
const SolicitarColeta = () => {
  const navigate = useNavigate();
  const usuarioLogado = lerUsuarioLogado();

  const [formData, setFormData] = useState({
    tipo_residuo: "Computadores",
    quantidade: 1,
    porte: "Pequeno",
    telefone: usuarioLogado?.telefone || "",
    ponto_referencia: "",
    data: "",
    hora: "",
  });

  const [fotos, setFotos] = useState([]);
  const [posicaoExata, setPosicaoExata] = useState(null);
  const [enderecoFormatado, setEnderecoFormatado] = useState("");
  const [buscandoGPS, setBuscandoGPS] = useState(false);
  const [enviando, setEnviando] = useState(false);

  /* Rede de segurança: a rota já é protegida pelo ProtectedRoute, mas a tela
     depende do id do usuário para enviar a solicitação. */
  useEffect(() => {
    if (!usuarioLogado) {
      alert("Você precisa estar logado para solicitar uma coleta!");
      navigate("/login");
    }
  }, [usuarioLogado, navigate]);

  /** Atualiza um campo do formulário. */
  const handleChange = (evento) => {
    const { name, value } = evento.target;

    /* O campo de data aceita anos de mais de 4 dígitos ao digitar direto
       (vira 20256, por exemplo); esta checagem descarta esse caso. */
    if (name === "data") {
      const ano = value.split("-")[0];
      if (ano && ano.length > 4) return;
    }

    setFormData((anterior) => ({ ...anterior, [name]: value }));
  };

  /** Usa o GPS do aparelho para marcar o ponto de coleta. */
  const pegarLocalizacaoAtual = () => {
    if (!("geolocation" in navigator)) {
      alert("Seu navegador não suporta GPS.");
      return;
    }

    setBuscandoGPS(true);

    navigator.geolocation.getCurrentPosition(
      async (posicao) => {
        const { latitude, longitude } = posicao.coords;

        setPosicaoExata([latitude, longitude]);
        setEnderecoFormatado(await descobrirEndereco(latitude, longitude));
        setBuscandoGPS(false);
      },
      (erro) => {
        console.error("Erro ao obter a localização:", erro);
        alert("Não foi possível obter sua localização. Verifique as permissões.");
        setBuscandoGPS(false);
      },
      { enableHighAccuracy: true }
    );
  };

  /**
   * Envia a solicitação e leva o morador direto para o rastreio.
   * @param {Event} evento Envio do formulário.
   */
  const handleSubmit = async (evento) => {
    evento.preventDefault();
    if (!usuarioLogado) return;

    if (!posicaoExata) {
      alert(
        "Por favor, clique no mapa ou use sua localização para informar o local da coleta!"
      );
      return;
    }

    /* O porte ainda não tem campo no back-end: vai escrito na descrição, junto
       com a quantidade, porque o painel da cooperativa lê os dois de lá. */
    const dadosParaApi = {
      nome: usuarioLogado.nome || "Cliente",
      endereco: `${enderecoFormatado} (Ref: ${formData.ponto_referencia})`,
      telefone: formData.telefone || usuarioLogado.telefone || "",
      tipoResiduo: formData.tipo_residuo,
      descricao: `Coleta de ${formData.quantidade} item(ns) porte ${formData.porte}.`,
      quantidade: Number(formData.quantidade),
      latitude: posicaoExata[0],
      longitude: posicaoExata[1],
      dataAgendamento: formData.data,
      horaAgendamento: formData.hora,
    };

    setEnviando(true);

    try {
      const coleta = await requisitar(rotas.solicitarColeta(), {
        metodo: "POST",
        corpo: dadosParaApi,
      });

      /* As fotos vão num segundo envio, para a coleta recém-criada. Se elas
         falharem, a coleta já existe e continua valendo: avisa e segue em
         frente, em vez de fazer a pessoa pedir tudo de novo. */
      if (fotos.length > 0) {
        try {
          const envio = new FormData();
          for (const foto of fotos) {
            envio.append("fotos", await reduzirImagem(foto.file));
          }

          await requisitar(rotas.fotosDaColeta(coleta.id), {
            metodo: "POST",
            corpo: envio,
          });
        } catch (falhaNasFotos) {
          console.error("Erro ao enviar as fotos:", falhaNasFotos);
          alert(
            "A coleta foi solicitada, mas as fotos não foram enviadas: " +
              (falhaNasFotos.message || "erro desconhecido.")
          );
        }
      }

      alert("Sucesso! O caminhão da cooperativa foi acionado.");

      // Avisa o cabeçalho para exibir o atalho de rastreio imediatamente.
      notificar(EVENTOS.COLETA_SOLICITADA);

      navigate("/rastreio");
    } catch (falha) {
      console.error("Erro ao solicitar a coleta:", falha);
      alert(falha.message || "Erro ao solicitar a coleta. Verifique os dados.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#dcf2e3] pb-[50px] pt-cabecalho text-carvao-900">
      <main className="mx-auto w-full max-w-[1100px] px-5">
        <h1
          className="mb-8 mt-6 w-full text-center text-[1.5rem] font-bold uppercase leading-tight tracking-[2px]
                     md:mb-10 md:text-[2rem] md:tracking-[4px]
                     text-carvao-800 [text-shadow:1px_1px_2px_rgba(0,0,0,0.2)]
                     font-['Segoe_UI',Roboto,Helvetica,Arial,sans-serif]"
        >
          Nova Solicitação de Coleta
        </h1>

        <form onSubmit={handleSubmit} className="block w-full">
          <UploadFotos fotos={fotos} setFotos={setFotos} />

          {/* Duas colunas no desktop; uma só abaixo de 850px */}
          <div className="mt-[30px] grid w-full grid-cols-1 items-start gap-[30px] min-[850px]:grid-cols-2">
            <InfoLixo
              formData={formData}
              setFormData={setFormData}
              handleChange={handleChange}
            />

            <div className="flex w-full flex-col gap-5">
              {/* ---------- Local da coleta ---------- */}
              <div className={`${CARTAO_COLETA} p-[15px]`}>
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="m-0 font-bold">Local da Coleta:</p>

                  <button
                    type="button"
                    onClick={pegarLocalizacaoAtual}
                    disabled={buscandoGPS}
                    className="flex items-center gap-[5px] rounded-md border-0 bg-[#10b981]
                               px-3 py-1.5 text-xs font-bold text-white
                               disabled:cursor-not-allowed"
                  >
                    {buscandoGPS ? "⏳ Buscando..." : "Usar minha localização"}
                  </button>
                </div>

                <p className="mb-2.5 text-xs text-[#64748b]">
                  Clique no botão verde acima ou toque em qualquer lugar do mapa
                  para definir o ponto exato.
                </p>

                <div className="h-[250px] w-full overflow-hidden rounded-lg border-2 border-[#e2e8f0]">
                  <MapContainer
                    center={CENTRO_INICIAL}
                    zoom={ZOOM_INICIAL}
                    style={{ height: "100%", width: "100%" }}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <MarcadorDaColeta
                      posicao={posicaoExata}
                      setPosicao={setPosicaoExata}
                      setEnderecoFormatado={setEnderecoFormatado}
                    />
                  </MapContainer>
                </div>

                {enderecoFormatado && (
                  <p className="mt-2.5 text-center text-xs text-[#64748b]">
                    <strong>Endereço capturado:</strong> {enderecoFormatado}
                  </p>
                )}

                <input
                  type="text"
                  name="ponto_referencia"
                  placeholder="Ponto de Referência (Opcional)"
                  value={formData.ponto_referencia}
                  onChange={handleChange}
                  className="mt-2.5 w-full rounded-lg border border-[#cbd5e1] p-2.5"
                />
              </div>

              <Agendamento formData={formData} handleChange={handleChange} />
            </div>
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="mx-auto mb-2.5 mt-10 block w-full cursor-pointer sm:w-fit sm:min-w-[300px]
                       rounded-lg border-0 bg-eco-600 px-10 py-[15px] font-bold uppercase
                       text-white transition-colors duration-300 hover:bg-[#367537]
                       disabled:cursor-wait disabled:opacity-60"
          >
            {enviando ? "Enviando..." : "Enviar Solicitação"}
          </button>
        </form>
      </main>
    </div>
  );
};

export default SolicitarColeta;
