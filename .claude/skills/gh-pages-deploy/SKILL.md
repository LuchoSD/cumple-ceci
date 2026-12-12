---
name: gh-pages-deploy
description: Configura y verifica el despliegue automático de Vite en GitHub Pages mediante GitHub Actions sin errores de rutas relativas.
---

# Skill: gh-pages-deploy

Usa esta skill cuando el proyecto esté listo para publicarse en GitHub Pages.

## Pasos a ejecutar
1. Verifica que `vite.config.js` tenga `base: './'`.
2. Crea `.github/workflows/deploy.yml` usando las acciones oficiales (`actions/checkout@v4`, `actions/setup-node@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`) para compilar con `npm ci && npm run build` y publicar `./dist` en cada push a `main`.
3. Ejecuta localmente `npm run build` y verifica con `grep` que `dist/index.html` no contenga referencias absolutas rotas (`/assets/`).
4. Recuerda al usuario el único paso manual en GitHub: ir a **Settings → Pages → Build and deployment → Source** y seleccionar **GitHub Actions**.