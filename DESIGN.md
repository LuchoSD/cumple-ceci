# DESIGN.md — Postal de Cumpleaños (España → Argentina)

## 1. Concepto y Dirección de Arte
**Estilo:** "Postal de Viaje & Álbum Editorial Cálido".
La experiencia debe sentirse como un regalo artesanal y tangible (una carta aérea y un álbum de fotos), nunca como una web genérica ni sobrecargada de emojis del sistema. Todo debe ser luminoso, emotivo, de alto contraste y extremadamente fácil de usar en un teléfono móvil.

## 2. Paleta de Colores
- **Fondo principal (Papel algodón):** `#FAF6F0` (con una textura muy sutil de grano/papel mediante ruido SVG en CSS, opacidad ~0.03).
- **Superficies / Tarjetas:** `#FFFFFF` con borde suave `#EDE4D8` y sombras cálidas difusas (`rgba(44, 37, 35, 0.08)`).
- **Tinta principal (Texto):** `#2C2523` (carbón cálido, evitar `#000000` puro).
- **Tinta secundaria (Subtítulos/etiquetas):** `#7A6B63`.
- **Mapa / Elementos arena:** `#EFE6D8` (tierra) y `#F7F1E8` (océano sutil).
- **Acento 1 — Terracota cálido (Ruta, avión y corazones de pareja):** `#D95D4E` (hover/activo: `#C24A3C`).
- **Acento 2 — Ámbar dorado (Corazones del nieto / detalles festivos):** `#E09F3E` (hover/activo: `#C98B2E`).

## 3. Tipografía (Google Fonts)
- **Títulos y frases emotivas:** `'Fraunces', serif` (pesos 500, 700, cursiva opcional para pies de foto).
- **UI, botones y etiquetas:** `'Plus Jakarta Sans', sans-serif` (pesos 400, 600, 700).

## 4. Layout y Ergonomía (Mobile-First Estricto)
- Contenedor principal centrado con `max-w-[430px]`, `min-h-[100dvh]`, padding generoso (`px-5 py-6`). En escritorio se visualiza como una tarjeta vertical elegante centrada sobre fondo `#F2EBE1`.
- **Objetivos táctiles:** Todos los botones y corazones deben tener un área mínima de `48px x 48px`.
- **Cero emojis del sistema en UI crítica:** Usar SVGs limpios (Lucide o SVGs propios) para el avión, corazones, sello postal, indicador de sonido y controles.

## 5. Diseño por Escenas (3 Actos)

### Escena 1: La Invitación (`#scene-intro`)
- Estética de sobre/postal cerrada con un sello postal decorativo en la esquina superior derecha (*"CORREO AÉREO • ES → AR"*).
- Título emotivo en *Fraunces*: *"Desde España hasta Argentina..."*
- Subtítulo breve y cálido.
- Botón principal grande tipo píldora en `#D95D4E` con texto blanco: *"Abrir regalo"*.

### Escena 2: El Viaje (`#scene-flight`)
- **Mapa SVG minimalista:** Silueta limpia y estilizada que muestra España (arriba a la derecha) y Argentina (abajo a la izquierda) conectados por una ruta curva suave (SVG `<path>`).
- **Avión SVG:** Sigue la curva exacta del `<path>` rotando automáticamente su dirección, mientras la línea punteada de la ruta se dibuja progresivamente detrás de él.
- **Aparición de fotos (Polaroids):** En puntos clave del recorrido (repartidos uniformemente), las fotos aparecen suavemente sobre el escenario con:
  - Marco blanco tipo Polaroid (`p-2.5 pb-8 bg-white shadow-xl`).
  - Pequeña tira de *washi tape* translúcida en el borde superior central.
  - Inclinación orgánica alterna (`-2deg`, `2deg`, `-1.5deg`).
  - Pie de foto breve en *Fraunces* cursiva debajo de la imagen.

### Escena 3: El Aterrizaje y Los 4 Corazones (`#scene-hearts`)
- Al finalizar el vuelo, transición suave con una ráfaga sutil de confeti en tonos `#D95D4E`, `#E09F3E`, `#FAF6F0` y `#8BB8E8` (guiño sutil celeste).
- Encabezado: *"¡Feliz Cumpleaños!"* + indicación clara *"Tocá cada corazón para escucharnos"*.
- **Grid 2x2 de Corazones:**
  - 2 tarjetas con acento Ámbar (`#E09F3E`) para los audios del nieto.
  - 2 tarjetas con acento Terracota (`#D95D4E`) para los audios de la pareja.
  - Cada tarjeta muestra: icono de corazón SVG rodeado por un **anillo SVG de progreso circular**, título del mensaje (ej. *"Te extraño abuela"*) y autor.
  - **Estado reproduciendo:** El corazón late suavemente, el anillo circular se rellena en tiempo real según el progreso del audio y aparecen 3 barritas animadas de ecualizador.
  - **Estado ya escuchado:** Un pequeño destello/check discreto en la esquina superior de la tarjeta.
- **Mini galería inferior:** Carrusel horizontal deslizable (`overflow-x-auto snap-x`) con las fotos del viaje para que pueda verlas con calma mientras escucha los audios.
- **Pie:** Botón secundario discreto (*"Volver a ver el viaje"*).