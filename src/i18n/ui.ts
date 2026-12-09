// Textos de la interfaz (navegación, botones, avisos) en cada idioma.
// El contenido de los artículos NO va aquí: va en los archivos MDX.
// Para añadir un texto nuevo: ponlo en `es` y luego en `en` con la misma clave.

export const idiomas = {
  es: 'Español',
  en: 'English',
} as const;

export type Idioma = keyof typeof idiomas;
export const idiomaPorDefecto: Idioma = 'es';

export const ui = {
  es: {
    'sitio.nombre': 'Locro de Datos',
    'sitio.lema': 'Historias con datos, servidas calientes.',
    'sitio.firma': 'por Rodrigo Crespo',
    'nav.inicio': 'Inicio',
    'nav.articulos': 'Artículos',
    'nav.sobreMi': 'Sobre mí',
    'nav.saltar': 'Saltar al contenido',
    'marca.hechoAPulso': 'Made with a heartbeat',
    'portada.titulo': 'Artículos',
    'portada.vacia': 'Todavía no hay artículos publicados.',
    'articulo.actualizado': 'Actualizado el',
    'articulo.creditoFoto': 'Foto:',
    'articulo.metodo': 'Detrás de la cocina',
    'grafico.fuente': 'Fuente',
    'grafico.verDatos': 'Ver los datos',
    'grafico.ayudaTeclado': 'Usa las flechas izquierda y derecha para recorrer los datos.',
    'comparador.antes': 'Antes',
    'comparador.despues': 'Después',
    'comparador.ayuda': 'Arrastra para comparar antes y después',
  },
  en: {
    'sitio.nombre': 'Locro de Datos',
    'sitio.lema': '[ESCRIBE AQUÍ: el lema en inglés]',
    'sitio.firma': 'by Rodrigo Crespo',
    'nav.inicio': 'Home',
    'nav.articulos': 'Stories',
    'nav.sobreMi': 'About me',
    'nav.saltar': 'Skip to content',
    'marca.hechoAPulso': 'Made with a heartbeat',
    'portada.titulo': 'Stories',
    'portada.vacia': 'No stories published yet.',
    'articulo.actualizado': 'Updated on',
    'articulo.creditoFoto': 'Photo:',
    'articulo.metodo': 'From the kitchen',
    'grafico.fuente': 'Source',
    'grafico.verDatos': 'See the data',
    'grafico.ayudaTeclado': 'Use the left and right arrow keys to move through the data.',
    'comparador.antes': 'Before',
    'comparador.despues': 'After',
    'comparador.ayuda': 'Drag to compare before and after',
  },
} as const;

export type ClaveUI = keyof (typeof ui)['es'];

/** Devuelve una función `t('clave')` con los textos del idioma indicado. */
export function usarTraducciones(idioma: Idioma) {
  return function t(clave: ClaveUI): string {
    return ui[idioma][clave] ?? ui[idiomaPorDefecto][clave];
  };
}

/** Detecta el idioma a partir de la URL: /en/... → 'en'; cualquier otra → 'es'. */
export function idiomaDesdeUrl(url: URL): Idioma {
  const [, primerSegmento] = url.pathname.split('/');
  return primerSegmento in idiomas ? (primerSegmento as Idioma) : idiomaPorDefecto;
}

/** Formatea una fecha según el idioma: "30 de noviembre de 2026" / "November 30, 2026". */
export function formatearFecha(fecha: Date, idioma: Idioma): string {
  return fecha.toLocaleDateString(idioma === 'es' ? 'es-EC' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Fecha corta, sin año, para etiquetas de gráficos: "12 sep" / "Sep 12". */
export function formatearFechaCorta(fecha: Date, idioma: Idioma): string {
  const dia = fecha.getUTCDate();
  // Mes abreviado a 3 letras y sin punto ("sept." → "sep").
  const mes = fecha
    .toLocaleDateString(idioma === 'es' ? 'es-EC' : 'en-US', { month: 'short', timeZone: 'UTC' })
    .replace('.', '')
    .slice(0, 3);
  return idioma === 'es' ? `${dia} ${mes}` : `${mes} ${dia}`;
}
