/*
  Cálculos compartidos por los gráficos que muestran una imagen satelital con
  capas encima (ComparadorAntesDespues, PanelesIndice).

  Las imágenes están en longitud/latitud "planas" (EPSG:4326, sin proyectar).
  Cerca del ecuador un grado mide casi lo mismo en ambos ejes, así que:
  - la proporción del lienzo sale directamente de los grados del encuadre;
  - para pasar de lon/lat a píxeles basta una proyección identidad de D3
    estirada hasta ocupar el lienzo.
*/
import { geoIdentity, type GeoProjection } from 'd3';
import type { Feature, Polygon } from 'geojson';

/** Límites geográficos (en lon/lat), como vienen en los meta.json del análisis. */
export interface Limites {
  oeste: number;
  sur: number;
  este: number;
  norte: number;
}

/** Una imagen importada en el MDX (Astro da su dirección y su tamaño). */
export interface Imagen {
  src: string;
  width: number;
  height: number;
}

/** Un nombre de referencia sobre el mapa (barrio, cerro…). */
export interface Lugar {
  nombre: string;
  lon: number;
  lat: number;
}

/**
 * Prepara el lienzo para mostrar solo `encuadre` de una imagen que cubre `limites`.
 * Devuelve el alto del lienzo, cómo colocar la imagen (se agranda y desplaza, en %)
 * y la proyección para dibujar encima contornos, puntos y etiquetas.
 */
export function calcularEncuadre(limites: Limites, encuadre: Limites, ancho: number) {
  const anchoGrados = encuadre.este - encuadre.oeste;
  const altoGrados = encuadre.norte - encuadre.sur;
  const alto = Math.round((ancho * altoGrados) / anchoGrados);

  const colocacion = {
    width: `${((limites.este - limites.oeste) / anchoGrados) * 100}%`,
    height: `${((limites.norte - limites.sur) / altoGrados) * 100}%`,
    left: `${(-(encuadre.oeste - limites.oeste) / anchoGrados) * 100}%`,
    top: `${(-(limites.norte - encuadre.norte) / altoGrados) * 100}%`,
  };

  // reflectY: en el mapa la latitud crece hacia arriba; en la pantalla, hacia abajo.
  const { oeste, sur, este, norte } = encuadre;
  const recuadro: Feature<Polygon> = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [[[oeste, sur], [oeste, norte], [este, norte], [este, sur], [oeste, sur]]],
    },
  };
  const proyeccion = geoIdentity().reflectY(true).fitSize([ancho, alto], recuadro) as unknown as GeoProjection;

  return { alto, colocacion, proyeccion };
}

/** Coloca las etiquetas de lugares; cerca de un borde se alinean hacia dentro. */
export function colocarLugares(lugares: Lugar[], proyeccion: GeoProjection, ancho: number) {
  return lugares.map(({ nombre, lon, lat }) => {
    const [x, y] = proyeccion([lon, lat]) ?? [0, 0];
    const alineacion = x > ancho * 0.85 ? 'derecha' : x < ancho * 0.15 ? 'izquierda' : 'centro';
    return { nombre, x, y, alineacion };
  });
}
