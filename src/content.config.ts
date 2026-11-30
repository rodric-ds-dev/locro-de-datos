// Content collections: aquí se define qué "colecciones" de contenido tiene el
// sitio y qué campos debe llevar cada archivo. Si a un artículo le falta un campo
// obligatorio (o tiene uno mal escrito), Astro avisa con un error al compilar.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articulos = defineCollection({
  // Lee todos los .md y .mdx dentro de src/content/articulos/ (incluidas subcarpetas).
  // Convención: src/content/articulos/es/mi-articulo.mdx y .../en/my-article.mdx
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articulos' }),

  // Los campos del "frontmatter" (el bloque entre --- al inicio de cada artículo).
  schema: z.object({
    titulo: z.string(),
    descripcion: z.string(),
    fecha: z.coerce.date(),
    actualizado: z.coerce.date().optional(),
    idioma: z.enum(['es', 'en']).default('es'),
    // Mismo valor en la versión en español y en inglés de un artículo, para
    // poder enlazarlas desde el selector de idioma.
    claveTraduccion: z.string().optional(),
    etiquetas: z.array(z.string()).default([]),
    // Los borradores se ven con `npm run dev` pero no se publican.
    borrador: z.boolean().default(false),
  }),
});

export const collections = { articulos };
