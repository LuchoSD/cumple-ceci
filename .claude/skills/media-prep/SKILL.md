---
name: media-prep
description: Prepara fotos crudas y audios (WhatsApp .ogg/.opus/.m4a) para la web, convirtiendo audios a MP3 normalizados y comprimiendo imágenes en public/assets/.
---

# Skill: media-prep

Usa esta skill cuando el usuario entregue fotos o audios crudos para integrarlos en `public/assets/`.

## Pasos a ejecutar
1. Verifica que `ffmpeg` esté disponible en el entorno. Si no lo está, indícale al usuario el comando exacto para instalarlo o la alternativa.
2. **Audios (`public/assets/audio/`):**
   - Convierte cada archivo a `.mp3` (128kbps, 44.1kHz) aplicando normalización de volumen (`loudnorm`) para que todas las voces suenen al mismo nivel:
     ```bash
     ffmpeg -y -i "<input>" -af loudnorm=I=-16:TP=-1.5:LRA=11 -codec:a libmp3lame -b:a 128k "public/assets/audio/<output>.mp3"
     ```
   - Renombra siguiendo la convención de `src/data/content.js` (`nieto-1.mp3`, `nieto-2.mp3`, `pareja-1.mp3`, `pareja-2.mp3`).
3. **Imágenes (`public/assets/img/`):**
   - Redimensiona a un máximo de `900px` de ancho manteniendo proporción y comprime en JPG ligero (calidad ~80%, peso objetivo menor a 200KB por foto) para que la animación del vuelo cargue sin tirones en datos móviles.
4. Actualiza `src/data/content.js` si cambió el número de fotos o sus nombres de archivo.