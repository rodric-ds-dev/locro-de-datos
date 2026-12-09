/*
  Comparador "antes / después" de Locro de Datos (React + D3).

  Dos imágenes del mismo lugar, apiladas una sobre otra. Una línea vertical
  que el lector arrastra decide cuánto se ve de cada una: a la izquierda de la
  línea, "antes"; a la derecha, "después". Los botones "Antes" y "Después"
  llevan la línea de golpe a cada extremo.

  - Encima va siempre el contorno de la cicatriz medida (un GeoJSON).
  - Con `lugares` se ponen etiquetas semitransparentes con nombres de barrios.
  - Con `encuadre` se muestra solo una parte de las imágenes (un recorte en
    coordenadas geográficas); las imágenes no se modifican.

  Reparto de tareas:
  - El deslizador es un <input type="range"> del navegador, invisible y del
    tamaño de la imagen: así funcionan el ratón, el dedo, el teclado y los
    lectores de pantalla sin programarlos aparte.
  - D3 hace las MATEMÁTICAS del contorno (pasar de longitud/latitud a píxeles,
    ver mapaImagen.ts); React lo DIBUJA como <path> en un SVG.
*/
import { useMemo, useRef, useState } from 'react';
import { geoPath } from 'd3';
import type { FeatureCollection } from 'geojson';
import { formatearFechaCorta, usarTraducciones, type Idioma } from '../../i18n/ui';
import { useAncho } from './useAncho';
import { calcularEncuadre, colocarLugares, type Imagen, type Limites, type Lugar } from './mapaImagen';
import './graficos.css';

interface Props {
  antes: Imagen;
  despues: Imagen;
  /** Fechas de cada imagen, en formato "2024-09-12". */
  fechaAntes: string;
  fechaDespues: string;
  /** Límites de las imágenes (en lon/lat, EPSG:4326). */
  limites: Limites;
  /** Parte de las imágenes que se muestra (en lon/lat). Sin él, se ven enteras. */
  encuadre?: Limites;
  /** Contorno de la cicatriz (GeoJSON en lon/lat). Se dibuja siempre. */
  contorno: FeatureCollection;
  /** Etiquetas de referencia (barrios, cerros…) en lon/lat. */
  lugares?: Lugar[];
  /** Descripción de lo que muestran las imágenes, para quien no puede verlas. */
  alt: string;
  titulo: string;
  subtitulo?: string;
  fuente: string;
  idioma?: Idioma;
}

export default function ComparadorAntesDespues({
  antes,
  despues,
  fechaAntes,
  fechaDespues,
  limites,
  encuadre = limites,
  contorno,
  lugares = [],
  alt,
  titulo,
  subtitulo,
  fuente,
  idioma = 'es',
}: Props) {
  const t = usarTraducciones(idioma);
  const contenedor = useRef<HTMLDivElement>(null);
  const ancho = useAncho(contenedor, 640);

  // Posición de la línea, en % desde la izquierda (100 = todo "antes", 0 = todo "después").
  const [posicion, setPosicion] = useState(50);
  // Solo se anima cuando se pulsa un botón; al arrastrar, la línea sigue al dedo sin retraso.
  const [animado, setAnimado] = useState(false);

  const { alto, colocacion, trazo, etiquetas } = useMemo(() => {
    const { alto, colocacion, proyeccion } = calcularEncuadre(limites, encuadre, ancho);
    return {
      alto,
      colocacion,
      trazo: geoPath(proyeccion)(contorno) ?? '',
      etiquetas: colocarLugares(lugares, proyeccion, ancho),
    };
  }, [limites, encuadre, contorno, lugares, ancho]);

  const irA = (valor: number) => {
    setAnimado(true);
    setPosicion(valor);
  };

  const fecha = (texto: string) => formatearFechaCorta(new Date(texto), idioma);

  return (
    <figure className="grafico comparador">
      <figcaption>
        <p className="grafico-titulo">{titulo}</p>
        {subtitulo && <p className="grafico-subtitulo">{subtitulo}</p>}
      </figcaption>

      <div
        className={`grafico-lienzo mapa-lienzo${animado ? ' comparador--animado' : ''}`}
        ref={contenedor}
        style={{ height: alto }}
      >
        {/* "Después" debajo; "antes" encima, recortado hasta la línea */}
        <div className="mapa-capa">
          <img src={despues.src} alt={alt} width={despues.width} height={despues.height} style={colocacion} />
        </div>
        <div className="mapa-capa comparador-antes" style={{ clipPath: `inset(0 ${100 - posicion}% 0 0)` }}>
          <img src={antes.src} alt="" width={antes.width} height={antes.height} style={colocacion} />
        </div>

        <svg className="mapa-contorno" width={ancho} height={alto} aria-hidden="true">
          <path className="mapa-contorno-halo" d={trazo} />
          <path className="mapa-contorno-linea" d={trazo} />
        </svg>

        {etiquetas.map(({ nombre, x, y, alineacion }) => (
          <span key={nombre} className={`mapa-lugar mapa-lugar--${alineacion}`} style={{ left: x, top: y }}>
            {nombre}
          </span>
        ))}

        {/* Fechas en las esquinas: "antes" a la izquierda, "después" a la derecha */}
        <span className="mapa-etiqueta mapa-etiqueta--izquierda" aria-hidden="true">
          {t('comparador.antes')} · {fecha(fechaAntes)}
        </span>
        <span className="mapa-etiqueta mapa-etiqueta--derecha" aria-hidden="true">
          {t('comparador.despues')} · {fecha(fechaDespues)}
        </span>

        {/* La línea y su tirador son solo dibujo; quien se mueve es el input de abajo */}
        <div className="comparador-linea" style={{ left: `${posicion}%` }} aria-hidden="true">
          <span className="comparador-tirador" />
        </div>

        <input
          className="comparador-control"
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={posicion}
          aria-label={t('comparador.ayuda')}
          aria-valuetext={`${Math.round(posicion)} %`}
          onChange={(e) => {
            setAnimado(false);
            setPosicion(Number(e.target.value));
          }}
        />
      </div>

      <div className="comparador-botones">
        <button type="button" aria-pressed={posicion === 100} onClick={() => irA(100)}>
          {t('comparador.antes')}
        </button>
        <button type="button" aria-pressed={posicion === 0} onClick={() => irA(0)}>
          {t('comparador.despues')}
        </button>
      </div>

      <p className="grafico-pie">
        {t('grafico.fuente')}: {fuente} · <span className="grafico-marca">Locro de Datos</span>
      </p>
    </figure>
  );
}
