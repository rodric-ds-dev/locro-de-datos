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
    'marca.hechoAPulso': 'Hecho a pulso',
  },
  en: {
    'sitio.nombre': 'Locro de Datos',
    'sitio.lema': '[ESCRIBE AQUÍ: el lema en inglés]',
    'sitio.firma': 'by Rodrigo Crespo',
    'nav.inicio': 'Home',
    'nav.articulos': 'Stories',
    'nav.sobreMi': 'About me',
    'nav.saltar': 'Skip to content',
    'marca.hechoAPulso': '[ESCRIBE AQUÍ: "Hecho a pulso" en inglés]',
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
