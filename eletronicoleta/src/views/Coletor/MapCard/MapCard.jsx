import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
  Popup,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import SockJS from "sockjs-client";
import { Stomp } from "@stomp/stompjs";
import { requisitar, rotas, WS_URL } from "../../../services/api";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const ECO_LOC = [-9.654, -35.7315];
const ARRIVAL_M = 60;

const CLASSES_DO_MARCADOR =
  "flex h-11 w-11 items-center justify-center rounded-full border-[3px] " +
  "border-white text-white font-extrabold font-['Segoe_UI',sans-serif]";

const CLASSES_BOTAO_MAPA =
  "inline-flex cursor-pointer items-center gap-2 rounded-lg border-0 py-3 font-bold text-white shadow-[0_4px_6px_rgba(0,0,0,0.2)]";

const truckIcon = L.divIcon({
  className: "",
  html: `<div class="${CLASSES_DO_MARCADOR} bg-info text-base shadow-[0_3px_14px_rgba(74,144,226,0.55)]"><i class="fas fa-truck"></i></div>`,
  iconSize: [48, 48],
  iconAnchor: [24, 24],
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
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson&annotations=true`;
    const res = await fetch(url, { signal: AbortSignal.timeout(12_000) });
    const data = await res.json();
    if (data.routes?.[0]) {
      return data.routes[0].geometry.coordinates.map(([lon, lat]) => [lat, lon]);
    }
  } catch (e) {
    console.error("Erro OSRM:", e);
  }
  return [];
}

function MapResizer() {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 500);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

function AjustarCamera({ userLoc, truckPos }) {
  const map = useMap();
  const fitted = useRef(false);

  useEffect(() => {
    if (!userLoc || !truckPos) return;
    if (!fitted.current) {
      map.fitBounds(L.latLngBounds([userLoc, truckPos]), {
        padding: [50, 50],
        animate: true,
      });
      fitted.current = true;
    } else {
      map.panTo(truckPos, { animate: true, duration: 0.6 });
    }
  }, [truckPos, userLoc, map]);

  return null;
}

const MapCard = ({ coleta, coletaId, onChegou, onFinalizada, coletado }) => {
  const [destinoLoc, setDestinoLoc] = useState(() => {
    if (coleta?.latitude && coleta?.longitude) {
      return [coleta.latitude, coleta.longitude];
    }
    return null;
  });

  const [truckPos, setTruckPos] = useState(ECO_LOC);
  const [routeCoords, setRouteCoords] = useState([]);
  const [transmitindo, setTransmitindo] = useState(false);
  const [erroGps, setErroGps] = useState("");

  const truckPosRef = useRef(ECO_LOC);
  const chegouRef = useRef(false);
  const watchIdRef = useRef(null);
  const stompClientRef = useRef(null);
  const onChegouRef = useRef(onChegou);
  const onFinalizadaRef = useRef(onFinalizada);
  const destinoLocRef = useRef(destinoLoc);
  const ultimaPosicaoRotaRef = useRef(null);
  const cronometroRef = useRef(null);

  useEffect(() => { onChegouRef.current = onChegou; }, [onChegou]);
  useEffect(() => { onFinalizadaRef.current = onFinalizada; }, [onFinalizada]);
  useEffect(() => { destinoLocRef.current = destinoLoc; }, [destinoLoc]);

  useEffect(() => {
    if (coleta?.latitude && coleta?.longitude) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDestinoLoc([coleta.latitude, coleta.longitude]);
    } else if (coleta && coleta.endereco) {
      const enderecoLimpo = coleta.endereco.split(" (Ref:")[0];
      fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(enderecoLimpo)}&format=json&limit=1`
      )
        .then((res) => res.json())
        .then((data) => {
          if (data && data.length > 0) {
            setDestinoLoc([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
          }
        })
        .catch((err) => console.error("Erro geocoding:", err));
    }
  }, [coleta]);

  const atualizarTruck = useCallback(async (novaPosicao) => {
    if (chegouRef.current) return;
    truckPosRef.current = novaPosicao;
    setTruckPos([...novaPosicao]);

    const destinoAtual = destinoLocRef.current;
    if (!destinoAtual) return;

    const distAtual = haversine(novaPosicao, destinoAtual);

    if (distAtual <= ARRIVAL_M) {
      chegouRef.current = true;
      setRouteCoords([]);
      if (onChegouRef.current) onChegouRef.current();
      return;
    }

    if (
      !ultimaPosicaoRotaRef.current ||
      haversine(ultimaPosicaoRotaRef.current, novaPosicao) > 5
    ) {
      ultimaPosicaoRotaRef.current = novaPosicao;
      setRouteCoords([]);
      try {
        const rota = await buscarRota(novaPosicao, destinoAtual);
        if (rota.length > 1) setRouteCoords(rota);
      } catch (erro) {
        console.error("Erro ao recalcular a rota:", erro);
      }
    }
  }, []);

  useEffect(() => {
    if (!coletaId) return;
    const socket = new SockJS(WS_URL);
    const stompClient = Stomp.over(socket);
    stompClient.debug = () => {};
    stompClient.reconnect_delay = 5000;

    stompClient.connect({}, () => {
      stompClientRef.current = stompClient;
    });

    return () => {
      if (stompClientRef.current) stompClientRef.current.disconnect();
    };
  }, [coletaId]);

  const pararRota = () => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (cronometroRef.current) {
      clearInterval(cronometroRef.current);
      cronometroRef.current = null;
    }
    setTransmitindo(false);
  };

  const iniciarRotaReal = () => {
    if (!("geolocation" in navigator)) {
      setErroGps("Este navegador não oferece localização.");
      return;
    }

    if (!window.isSecureContext) {
      setErroGps(
        "A localização só funciona em HTTPS ou localhost. Abra esta página pelo endereço https://."
      );
      return;
    }

    if (!coletaId) {
      setErroGps("Coleta não identificada. Recarregue a página.");
      return;
    }

    setErroGps("");
    setTransmitindo(true);
    let ultimaPosicaoConhecida = null;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (posicao) => {
        setErroGps("");
        ultimaPosicaoConhecida = [posicao.coords.latitude, posicao.coords.longitude];
      },
      (erro) => {
        console.error("Erro de GPS:", erro);

        if (erro.code === erro.PERMISSION_DENIED) {
          pararRota();
          setErroGps(
            "Permissão de localização negada. Libere o acesso no navegador e tente novamente."
          );
          return;
        }

        setErroGps(
          erro.code === erro.TIMEOUT
            ? "Procurando sinal de GPS... verifique se a localização do aparelho está ligada."
            : "Sinal de GPS indisponível no momento. Continuando a tentar."
        );
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15_000 }
    );

    cronometroRef.current = setInterval(async () => {
      if (ultimaPosicaoConhecida) {
        await atualizarTruck(ultimaPosicaoConhecida);

        if (stompClientRef.current && stompClientRef.current.connected) {
          stompClientRef.current.send(
            `/app/rastreio/${coletaId}/atualizar`,
            {},
            JSON.stringify({
              lat: ultimaPosicaoConhecida[0],
              lng: ultimaPosicaoConhecida[1],
            })
          );
        }
      }
    }, 1000);
  };

  const handleFinalizar = async () => {
    if (!window.confirm("Confirmar que o material foi coletado com sucesso?"))
      return;

    try {
      await requisitar(rotas.finalizarColeta(coletaId), { metodo: "PUT" });
      alert("Coleta finalizada com sucesso!");
      pararRota();
      if (onFinalizadaRef.current) onFinalizadaRef.current();
    } catch (erro) {
      console.error("Erro ao finalizar a coleta:", erro);
      alert(erro.message || "Erro ao finalizar a coleta no servidor.");
    }
  };

  useEffect(
    () => () => {
      if (watchIdRef.current)
        navigator.geolocation.clearWatch(watchIdRef.current);
      if (cronometroRef.current) clearInterval(cronometroRef.current);
    },
    []
  );

  return (
    <div className="relative h-[500px] w-full overflow-hidden rounded-2xl border-2 border-[#e2e8f0]">
      <MapContainer center={ECO_LOC} zoom={14} style={{ height: "100%", width: "100%" }} zoomControl scrollWheelZoom>
        <MapResizer />
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <AjustarCamera userLoc={destinoLoc} truckPos={truckPos} />

        {routeCoords.length > 1 && !coletado && (
          <Polyline
            positions={routeCoords}
            color="#4a90e2"
            weight={5}
            opacity={0.8}
          />
        )}

        {destinoLoc && (
          <Marker position={destinoLoc} icon={coletaIcon}>
            <Popup>
              <i className="fas fa-box-open mr-1.5 text-eco-700" aria-hidden="true"></i>
              Ponto de Coleta
            </Popup>
          </Marker>
        )}

        <Marker position={truckPos} icon={truckIcon}></Marker>
      </MapContainer>

      {erroGps && (
        <div className="absolute left-1/2 top-4 z-[999] w-[85%] max-w-[420px] -translate-x-1/2 rounded-lg border border-[#fca5a5] bg-[#fee2e2] px-4 py-3 text-center text-[13px] font-semibold text-[#991b1b] shadow-[0_4px_12px_rgba(0,0,0,0.15)]">
          {erroGps}
        </div>
      )}

      {!coletado && (
        <div className="absolute bottom-5 left-1/2 z-[999] flex w-max -translate-x-1/2 gap-2.5">
          {transmitindo ? (
            <>
              <button
                type="button"
                onClick={pararRota}
                className={`${CLASSES_BOTAO_MAPA} bg-[#ef4444] px-5`}
              >
                <i className="fas fa-stop" aria-hidden="true"></i>
                Parar
              </button>
              <button
                type="button"
                onClick={handleFinalizar}
                className={`${CLASSES_BOTAO_MAPA} bg-[#3b82f6] px-5`}
              >
                <i className="fas fa-circle-check" aria-hidden="true"></i>
                Confirmar Coleta
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={iniciarRotaReal}
              className={`${CLASSES_BOTAO_MAPA} bg-[#10b981] px-6`}
            >
              <i className="fas fa-play" aria-hidden="true"></i>
              Iniciar Rota (GPS Real)
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default MapCard;