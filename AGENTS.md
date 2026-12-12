# AGENTS.md — Especificación Técnica y Reglas de Desarrollo

## 1. Objetivo del Proyecto
Web estática de regalo de cumpleaños (100% cliente, sin backend ni base de datos) diseñada para abrirse desde el navegador interno de WhatsApp en móvil y desplegarse automáticamente en **GitHub Pages**.

## 2. Stack Tecnológico Obligatorio
- **Bundler:** Vite (Vanilla JS, **SIN React**).
- **Estilos:** Tailwind CSS + CSS mínimo personalizado en `src/style.css` (textura de papel, keyframes de ecualizador).
- **Animaciones:** `gsap` (usando `MotionPathPlugin` para la ruta curva del avión).
- **Confeti:** `canvas-confetti`.
- **Iconos:** `lucide` o SVGs inline limpios (cero emojis del sistema en UI crítica).

## 3. Agentes y Skills Disponibles
El proyecto cuenta con agentes y skills específicos en `.claude/` que deben usarse según la fase:
- **`.claude/agents/frontend-craftsman.md`**: Construcción de UI artesanal según `DESIGN.md`, SVGs propios, mapa estilizado y coreografía GSAP a 60fps.
- **`.claude/agents/mobile-qa-guardian.md`**: Auditoría obligatoria de audio (singleton y desbloqueo iOS/Safari), ergonomía móvil (`390x844`, `100dvh`, áreas táctiles >= `48px`) y rutas relativas en `dist/`.
- **`.claude/skills/media-prep/SKILL.md`**: Conversión y normalización de audios crudos a `.mp3` (`ffmpeg` con `loudnorm`) y compresión de fotos en `public/assets/`.
- **`.claude/skills/gh-pages-deploy/SKILL.md`**: Generación de `.github/workflows/deploy.yml` y verificación del build para GitHub Pages.

## 4. Reglas Críticas para GitHub Pages
1. **Rutas relativas:** Configurar `base: './'` en `vite.config.js`. Nunca usar rutas absolutas que empiecen por `/` para referenciar imágenes o audios (usar siempre `./assets/...`).
2. **Despliegue automático:** Mantener `.github/workflows/deploy.yml` compilando con `npm ci && npm run build` y publicando `./dist` en cada push a `main`.
3. **Privacidad básica:** Incluir `<meta name="robots" content="noindex, nofollow">` en `index.html`.
4. **Open Graph (WhatsApp preview):** Incluir etiquetas `og:title`, `og:description` y `og:image` (apuntando a la primera foto) en `index.html`.

## 5. Estructura de Carpetas
```text
/
├── index.html
├── vite.config.js
├── package.json
├── DESIGN.md
├── AGENTS.md
├── .github/
│   └── workflows/
│       └── deploy.yml
├── .claude/
│   ├── agents/
│   │   ├── frontend-craftsman.md
│   │   └── mobile-qa-guardian.md
│   └── skills/
│       ├── media-prep/SKILL.md
│       └── gh-pages-deploy/SKILL.md
├── public/
│   └── assets/
│       ├── img/          # foto-1.jpg, foto-2.jpg, foto-3.jpg...
│       └── audio/        # nieto-1.mp3, nieto-2.mp3, pareja-1.mp3, pareja-2.mp3
└── src/
    ├── main.js           # Orquestador de escenas e inicialización
    ├── style.css         # Tailwind + utilidades artesanales
    ├── data/
    │   └── content.js    # ÚNICA fuente de verdad para textos, fotos y audios
    ├── modules/
    │   ├── preloader.js  # Precarga silenciosa de imágenes en Escena 1
    │   ├── flight.js     # Timeline maestra de GSAP (avión + ruta + fotos)
    │   └── audio.js      # Gestor singleton de HTMLAudioElement y progreso
    └── components/
        └── mapSvg.js     # SVG del mapa estilizado y ruta curva ES -> AR

6. Configuración Centralizada (src/data/content.js)

Toda la información personalizable debe vivir exclusivamente en src/data/content.js:

    intro: título, subtítulo, texto del botón.

    memories: array de objetos { src: './assets/img/foto-1.jpg', caption: '...', rotation: -2 }.

    hearts: array de 4 objetos { id, sender, label, audioSrc: './assets/audio/...', theme: 'amber' | 'terracotta' }.
    Nota: Mientras no existan los archivos reales en public/assets/, usar placeholders limpios para que la experiencia sea testable desde el primer build.

7. Requisitos de Ingeniería y UX

    Desbloqueo de audio en móvil: Ningún audio puede reproducirse antes de que el usuario pulse el botón de Escena 1.

    Precarga silenciosa: Al cargar index.html, precargar las imágenes de memories en segundo plano para evitar parpadeos durante el vuelo en Escena 2.

    Coreografía GSAP (src/modules/flight.js):

        Registrar MotionPathPlugin.

        Duración total del vuelo: ~10 segundos (ajustable por constante).

        Sincronizar en un único gsap.timeline(): avance del avión por el <path> con auto-rotación, animación de strokeDashoffset de la estela punteada, y entrada/salida suave de cada foto Polaroid.

        Disparar canvas-confetti sutil al aterrizar y revelar los 4 corazones con stagger.

        Permitir reiniciar la timeline limpiamente al pulsar "Volver a ver el viaje".

    Gestor de Audio (src/modules/audio.js):

        Usar una única instancia de Audio (patrón singleton) para garantizar que nunca suenen dos audios simultáneamente.

        Tocar el corazón que ya está sonando lo pausa y resetea su UI.

        Tocar otro corazón detiene el anterior inmediatamente y reproduce el nuevo.

        Actualizar el stroke-dashoffset del anillo circular SVG mediante timeupdate.

        Al dispararse ended, marcar la tarjeta como escuchada (data-played="true") y resetear el estado activo.

        Compatibilidad iOS/Safari: todos los audios deben servirse en .mp3 normalizado (vía skill media-prep).

8. Criterios de Verificación antes de finalizar

    Ejecutar el agente mobile-qa-guardian y resolver cualquier punto en FAIL.

    Ejecutar npm run build y confirmar mediante la skill gh-pages-deploy que no hay rutas absolutas (/assets/...) en dist/.

    Verificar con npm run preview en viewport móvil (390x844) que no existe scroll horizontal, que 100dvh respeta la barra del navegador y que las animaciones corren fluidas.