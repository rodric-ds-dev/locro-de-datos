# Locro de Datos — reglas del proyecto

Sitio personal de Rodrigo Crespo, científico de datos en Ecuador: blog de ensayos
visuales con datos (al estilo de The Pudding) que también funciona como portafolio.
Dominio: https://locrodatos.com · Repo: github.com/rodric-ds-dev/locro-de-datos

## Regla principal: "Hecho a pulso"

El contenido del sitio es humano, no producido por IA. Las ideas, los análisis y
los textos los escribe Rodrigo; la IA ayuda con el código.

- **Claude NO escribe el contenido de los artículos ni de "Sobre mí".** Tampoco
  redacta títulos, resúmenes, conclusiones, pies de gráfico con hallazgos ni
  textos editoriales de ningún tipo.
- Donde haga falta texto, deja un marcador claro con este formato:
  `[ESCRIBE AQUÍ: qué va en este lugar]`
- Los datos de ejemplo o de relleno van marcados como tales (por ejemplo,
  "Datos de ejemplo") y nunca se presentan como reales.
- Claude sí puede escribir: código, textos de interfaz (botones, navegación, "Leer
  más", avisos de error), la documentación técnica y los comentarios del código.

## Cómo trabajamos

- Rodrigo está aprendiendo D3 con React (curso de Yan Holtz) y no tiene
  experiencia en desarrollo web: explica brevemente cada paso y cada archivo
  importante.
- Se trabaja por etapas y se confirma con él antes de pasar a la siguiente.
- Conversación en español.

## Stack

- **Astro** + integración de **React** + **MDX**. Despliegue en **GitHub Pages**
  con GitHub Actions.
- Los artículos se escriben en MDX dentro de una *content collection* de Astro y
  llevan componentes de React + D3 en medio del texto, como "islas" interactivas
  (`client:visible` por defecto).
- **i18n**: el sitio está en español (idioma por defecto, sin prefijo en la URL).
  Algunos artículos seleccionados tendrán versión en inglés bajo `/en/`. No
  escribas cadenas de interfaz sueltas en los componentes: pásalas por el sistema
  de traducciones del proyecto.
- Comandos: `npm run dev` (servidor local), `npm run build` (compila a `dist/`),
  `npm run preview` (sirve la versión compilada).
- Para dejar el servidor de desarrollo en segundo plano: `npx astro dev --background`;
  se gestiona con `astro dev stop`, `astro dev status` y `astro dev logs`.
- Documentación de Astro: https://docs.astro.build. Consúltala antes de trabajar en
  [rutas](https://docs.astro.build/en/guides/routing/),
  [componentes de frameworks](https://docs.astro.build/en/guides/framework-components/),
  [content collections](https://docs.astro.build/en/guides/content-collections/),
  [estilos](https://docs.astro.build/en/guides/styling/) o
  [i18n](https://docs.astro.build/en/guides/internationalization/).

## Identidad de marca

- **Nombre:** Locro de Datos. **Firma:** "por Rodrigo Crespo" (para firmar
  artículos; no va en la cabecera del sitio).
- **Pie de página:** "© {año} rodric-ds-dev".
- **Lema:** "Historias con datos, servidas calientes."
- **Tono:** curioso, claro y cercano. Se tutea al lector (también en los textos de
  interfaz).

### Colores

| Nombre          | Hex       | Variable         | Uso                                         |
| --------------- | --------- | ---------------- | ------------------------------------------- |
| Cilantro        | `#285C43` | `--cilantro`     | Fondo de cabecera y pie                     |
| Crema de queso  | `#F8EEDB` | `--crema`        | Fondo general                               |
| Queso fresco    | `#FFFCF5` | `--queso-fresco` | Tarjetas (solo en la portada)               |
| Choclo          | `#E9B949` | `--choclo`       | Botones y detalles                          |
| Achiote         | `#C46A35` | `--achiote`      | Acentos y frases destacadas                 |
| Aguacate        | `#78964B` | `--aguacate`     | Color principal de la visualización de datos |
| Cebolla morada  | `#7A3E6B` | `--cebolla`      | Solo como color de reserva en gráficos      |
| Tinta           | `#26332E` | `--tinta`        | Texto, ejes                                 |

- **Dos capas de variables** en `src/styles/global.css`: los ingredientes de arriba y
  los **roles** (`--color-fondo`, `--color-cabecera`, `--color-boton`,
  `--color-acento`, `--color-tarjeta`…). Los componentes usan los roles.
- **Choclo:** contraste muy bajo sobre crema (1,6:1). Solo como relleno (botones,
  detalles), nunca como texto ni línea fina. Sobre choclo, el texto va en tinta.
- **Achiote como texto:** solo en tamaño grande (≥ 24 px, o ≥ 19 px en negrita); en
  texto normal y etiquetas pequeñas, no. Sí sirve para subrayados y bordes.
- **Sobre cilantro** (cabecera y pie) el texto va en crema y los acentos en choclo.
- Usa siempre las variables CSS del proyecto en lugar de escribir los hex a mano.

### Tipografías (Google Fonts)

- **Fraunces** para títulos.
- **Inter** para el texto y los gráficos, con números tabulares
  (`font-variant-numeric: tabular-nums`) en cifras, ejes y tablas.

### Estilo de gráficos

- Fondo crema y cuadrícula muy suave.
- Anotaciones y etiquetas directas sobre los datos en lugar de leyendas apartadas.
- El título del gráfico dice la conclusión, no solo describe las variables. (El
  texto lo escribe Rodrigo: usa `[ESCRIBE AQUÍ: título-conclusión]`.)
- Al pie de cada gráfico: la fuente de los datos + "Locro de Datos".
- **Despensa de colores** (`src/components/graficos/paleta.ts`): aguacate, achiote,
  cilantro, cebolla morada y choclo. Cada gráfico elige el color de cada serie
  **por nombre** con la prop `colores` (p. ej. `{ Quito: 'aguacate' }`), solo entre
  esos ingredientes; nunca hex sueltos. Conviene que una misma serie tenga el
  mismo color en todos los gráficos de un artículo.
- Sin `colores`, el orden por defecto es aguacate → achiote → cilantro → cebolla.
- Con `resaltar={['…']}` solo esas series van en color; el resto queda en
  `--gris-contexto`, más fino.
- **Choclo** solo en rellenos amplios (barras, áreas), nunca en líneas.
- Como el contraste de los colores de datos es moderado, acompáñalos siempre de
  etiquetas directas.

### Elemento "Hecho a pulso"

Componente `src/components/HechoAPulso.astro`, solo en la cabecera (debajo del
título; no va en el pie). Ciclo de 7,5 s en bucle: se dibuja un latido
(electrocardiograma) en crema suave, la línea traza un corazón en choclo que late
dos veces, desaparece en un "¡puf!" de chispas (choclo y crema) y en su lugar
aparece la frase **"Made with a heartbeat"** (Fraunces cursiva, en crema), que
luego se desvanece. Los colores los define la cabecera con variables `--pulso-*`. Enlaza a la nota del principio en "Sobre mí" (`#hecho-a-pulso`).
Con "reducir movimiento" se muestra quieto. El nombre del principio sigue siendo
"Hecho a pulso"; la frase visible está en `src/i18n/ui.ts` (`marca.hechoAPulso`).
