// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import react from '@astrojs/react';
import mdx from '@astrojs/mdx';

// https://astro.build/config
export default defineConfig({
  // Dirección pública del sitio: Astro la usa para generar enlaces absolutos
  // (p. ej. al compartir en redes). Como usamos dominio propio, no hace falta `base`.
  site: 'https://locrodatos.com',

  integrations: [react(), mdx()],

  // Idiomas: español por defecto (URLs sin prefijo, p. ej. /sobre-mi)
  // e inglés para artículos seleccionados (URLs con prefijo, p. ej. /en/...).
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: {
      prefixDefaultLocale: false,
    },
  },

  // Fuentes de Google Fonts. Astro las descarga al compilar y las sirve desde
  // nuestro propio dominio (más rápido y sin rastreo de terceros).
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Fraunces',
      cssVariable: '--font-fraunces',
      weights: ['300 900'],
      styles: ['normal', 'italic'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: ['300 800'],
      styles: ['normal', 'italic'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
});
