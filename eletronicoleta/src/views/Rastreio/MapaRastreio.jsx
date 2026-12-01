import React, { useState, useEffect, useRef, useCallback } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import SockJS from "sockjs-client";
import { Stomp } from "@stomp/stompjs";
import { requisitar, rotas, WS_URL } from "../../services/api";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const ECO_LOC = [-9.654, -35.7315];
const ARRIVAL_M = 60;
const SEM_SINAL_APOS_S = 30;

const CLASSES_DO_MARCADOR =
  "flex h-11 w-11 items-center justify-center rounded-full border-[3px] " +
  "border-white text-white font-extrabold font-['Segoe_UI',sans-serif]";

const truckIcon = L.divIcon({
  className: "",
  html: `<div class="${CLASSES_DO_MARCADOR} bg-info text-base shadow-[0_3px_14px_rgba(74,144,226,0.55)]"><i class="fas fa-truck"></i></div>`,
  iconSize: [44, 44],
  iconAnchor: [22, 22],
  popupAnchor: [0, -26],
});

const coletaIcon = L.divIcon({
  className: "",
  html: `<div class="${CLASSES_DO_MARCADOR} border-2 bg-[#27ae60] text-base shadow-[0_4px_10px_rgba(0,0,0,0.3)]"><i class="fas fa-box-open"></i></div>`,
  iconSize: [44, 44],
  iconAnchor: [22, 44],
  popupAnchor: [0, -46],
});

function haversine([lat1, lon1], [lat2, lon2]) {
  const R = 6_371_000;
  const r = (d) => (d * Math.PI) / 180;
  const a =
    Math.sin(r(lat2 - lat1) / 2) ** 2 +
    Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function buscarRota(from, to) {
  const url = `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson&annotations=true`;
  const res = await fetch(url, { signal: AbortSignal.timeout(12_000) });
  const data = await res.json();
  if (data.routes?.[0]) {
    return {
      coords: data.routes[0].geometry.coordinates.map(([lon, lat]) => [lat, lon]),
      duracao: data.routes[0].duration,
      distancia: data.routes[0].distance,
    };
  }
  return null;
}

function AjustarCamera({ destino, truckPos }) {
  const map = useMap();
  const fitted = useRef(false);

  useEffect(() => {
    if (!destino || !truckPos) return;
    if (!fitted.current) {
      map.fitBounds(L.latLngBounds([destino, truckPos]), { padding: [70, 70], animate: true });
      fitted.current = true;
    } else {
      map.panTo(truckPos, { animate: true, duration: 0.6 });
    }
  }, [truckPos, destino, map]);

  return null;
}

const MapaRastreio = ({ coletaId, status, coletaCoords, onProgress, onChegou }) => {
  const [truckPos, setTruckPos] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [backendVivo, setBackendVivo] = useState(false);
  const [recebeuAlguma, setRecebeuAlguma] = useState(false);
  const [semSinal, setSemSinal] = useState(false);

  const recebidoEmRef = useRef(null);

  useEffect(() => {
    const intervalo = setInterval(() => {
      const ultima = recebidoEmRef.current;
      setSemSinal(ultima !== null && Date.now() - ultima > SEM_SINAL_APOS_S * 1000);
    }, 5000);

    return () => clearInterval(intervalo);
  }, []);

  const destinoOficialRef = useRef(null);
  const ultimaPosicaoRotaRef = useRef(null);
  const onProgressRef = useRef(onProgress);
  const onChegouRef = useRef(onChegou);
  const truckPosRef = useRef(null);
  const chegouRef = useRef(false);
  const stompClientRef = useRef(null);

  useEffect(() => { destinoOficialRef.current = coletaCoords; }, [coletaCoords]);
  useEffect(() => { onProgressRef.current = onProgress; }, [onProgress]);
  useEffect(() => { onChegouRef.current = onChegou; }, [onChegou]);

  const isPendente = status === "PENDENTE" || status === "Pendente";

  const atualizarTruck = useCallback(async (novaPosicao) => {
    if (chegouRef.current) return;

    truckPosRef.current = novaPosicao;
    setTruckPos([...novaPosicao]);

    const destino = destinoOficialRef.current;
    if (!destino) return;

    const distAtual = haversine(novaPosicao, destino);

    if (distAtual <= ARRIVAL_M) {
      chegouRef.current = true;
      setRouteCoords([]);
      onChegouRef.current?.();
      onProgressRef.current?.(0, 0);
      return;
    }

    if (!ultimaPosicaoRotaRef.current || haversine(ultimaPosicaoRotaRef.current, novaPosicao) > 5) {
      ultimaPosicaoRotaRef.current = novaPosicao;
      setRouteCoords([]);

      try {
        const resultado = await buscarRota(novaPosicao, destino);
        if (resultado) {
          setRouteCoords(resultado.coords);
          onProgressRef.current?.(resultado.duracao, resultado.distancia);
        }
      } catch (erro) {
        console.warn("Rota indisponível:", erro);
      }
    }
  }, []);

  useEffect(() => {
    if (isPendente || !coletaId) return;

    let cancelado = false;

    const buscarUltimaPosicao = async () => {
      try {
        const posicao = await requisitar(rotas.posicaoDaColeta(coletaId));
        if (cancelado || !posicao?.lat) return;
        setTruckPos([posicao.lat, posicao.lng]);
      } catch (erro) {
        console.error("Erro ao buscar a última posição:", erro);
      }
    };

    buscarUltimaPosicao();
    return () => { cancelado = true; };
  }, [coletaId, isPendente]);

  useEffect(() => {
    if (isPendente || !coletaId) return;

    const socket = new SockJS(WS_URL);
    const stompClient = Stomp.over(socket);
    stompClient.debug = () => {};
    stompClient.reconnect_delay = 5000;
    stompClient.onWebSocketClose = () => setBackendVivo(false);

    stompClient.connect({}, () => {
      stompClientRef.current = stompClient;
      setBackendVivo(true);

      stompClient.subscribe(`/topic/rastreio/${coletaId}`, (msg) => {
        const data = JSON.parse(msg.body);

        recebidoEmRef.current = Date.now();
        setRecebeuAlguma(true);
        setSemSinal(false);

        if (data?.lat && data?.lng) {
          const novaPosicao = [data.lat, data.lng];
          if (!truckPosRef.current || haversine(truckPosRef.current, novaPosicao) > 2) {
            atualizarTruck(novaPosicao);
          }
        }
      });
    });

    return () => {
      if (stompClientRef.current) stompClientRef.current.disconnect();
    };
  }, [coletaId, isPendente, atualizarTruck]);

  const aoVivo = !isPendente && backendVivo && recebeuAlguma && !semSinal;

  const situacaoDaTransmissao = isPendente
    ? "Aguardando coletor..."
    : !backendVivo
    ? "Sem conexão"
    : !recebeuAlguma
    ? "Aguardando o coletor iniciar"
    : semSinal
    ? "Sinal perdido"
    : "Ao vivo";

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#f0f0f0]">
      <MapContainer center={coletaCoords ?? ECO_LOC} zoom={13} style={{ height: "100%", width: "100%", borderRadius: "16px" }} zoomControl scrollWheelZoom>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <AjustarCamera destino={coletaCoords} truckPos={truckPos} />

        {!isPendente && routeCoords.length > 1 && (
          <Polyline positions={routeCoords} color="#4a90e2" weight={5} opacity={0.82} />
        )}

        {coletaCoords && (
          <Marker position={coletaCoords} icon={coletaIcon}>
            <Popup>
              <i className="fas fa-box-open mr-1.5 text-eco-700" aria-hidden="true"></i>
              Ponto de Coleta
            </Popup>
          </Marker>
        )}

        {!isPendente && truckPos && (
          <Marker position={truckPos} icon={truckIcon}>
            <Popup>
              <i className="fas fa-truck mr-1.5 text-info" aria-hidden="true"></i>
              Caminhão EcoTech
            </Popup>
          </Marker>
        )}
      </MapContainer>

      <div
        className="pointer-events-none absolute left-3 top-3 z-[1000] flex items-center gap-1.5
                   rounded-[20px] border border-eco-300 bg-white/95 px-[13px] py-[5px]
                   text-xs font-bold text-eco-700 shadow-[0_2px_10px_rgba(0,0,0,0.1)]
                   transition-[background-color,color] duration-300"
      >
        <span
          className={`h-2 w-2 shrink-0 animate-piscar rounded-full ${
            aoVivo ? "bg-[#ef4444]" : "bg-current"
          }`}
        />
        {situacaoDaTransmissao}
      </div>
    </div>
  );
};

export default MapaRastreio;