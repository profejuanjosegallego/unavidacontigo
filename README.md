# Laura & Juan: Una vida contigo

*Nuestra historia, un recuerdo a la vez.*

Un videojuego web en pixel art con nuestra historia: 13 mundos, un mundo secreto, 13 fotografías reales, 25 mensajes escondidos y un final. Funciona en computador y celular, sin cuentas, servidores ni analítica. El progreso se guarda solo en el navegador de quien juega.

## Jugar en este computador

Necesitas [Node.js](https://nodejs.org) 20.19 o superior.

```bash
npm install
npm run dev
```

Abre la dirección que aparece en la terminal. No sirve abrir `index.html` con doble clic: los navegadores bloquean los módulos en archivos locales.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Juego en modo desarrollo |
| `npm run build` | Revisa los tipos y genera `dist/` |
| `npm run preview` | Muestra la versión de `dist/` |
| `npm run typecheck` | Solo revisa los tipos |
| `npm test` | Pruebas automáticas (requieren `npm run build` antes y Google Chrome instalado) |

## Controles

| Acción | Teclado | Celular |
|---|---|---|
| Caminar (en los mundos y en el mapa) | WASD o flechas | Palanca izquierda |
| Interactuar y avanzar diálogos | E, Espacio o Enter | Botón del corazón o tocar el diálogo |
| Álbum / Mapa / Pausa | R / M / Esc | Botones de arriba |

## Publicar en GitHub Pages

> **Antes de publicar:** todo lo que hay en un sitio de GitHub Pages es público, incluidas las fotografías y los textos. La etiqueta `noindex` pide a los buscadores que no muestren la página, pero **no es una protección**: cualquiera con el enlace puede verla. Y si el repositorio es público, las fotos también se ven ahí y quedan en su historial.

1. Sube el proyecto a la rama `main` del repositorio `unavidacontigo`.
2. En GitHub, entra a **Settings → Pages** y en **Source** elige **GitHub Actions**.
3. El flujo `.github/workflows/deploy.yml` construye y publica en cada cambio a `main`. También se puede lanzar a mano desde **Actions**. Si el primer intento falló porque Pages aún no estaba activo, vuelve a lanzarlo.

La dirección será `https://profejuanjosegallego.github.io/unavidacontigo/`. Las rutas son relativas, así que funciona igual con otro nombre de repositorio.

En una cuenta gratuita, GitHub Pages exige que el repositorio sea público.

## Cambiar fechas, textos y fotos

Todo el contenido está en `src/data/`; no hace falta tocar el código.

| Archivo | Contenido |
|---|---|
| `relationship.json` | Fechas, lugares e inicio del contador |
| `memories.json` | Título, mensaje y archivo de cada foto |
| `dialogues.json` | Introducción, diálogos, mensajes secretos, carta final y créditos |
| `worlds.json` | Nombre, fecha, música y tesoro de cada mundo |
| `achievements.json` | Logros |

**Por confirmar:** el año en que empezaron a vivir juntos figura como 24 de mayo de 2024 y está marcado con `"confirmada": false` en `relationship.json`. Si es otro, cambia ahí `texto`.

Las fotos están en `public/assets/photos/`, sin recortes, filtros ni metadatos (sin ubicación GPS). Para cambiar una, reemplaza el archivo conservando el nombre exacto, incluido `priemracita.webp`. Si falta alguna, el juego muestra un marco y sigue funcionando. Los `.jpeg` originales de la carpeta principal no se suben al repositorio; `scripts/preparar_fotos.py` los convierte.

## Estructura

```
src/art/        Personajes, objetos, suelos e iconos dibujados por código
src/audio/      Diez canciones originales e instrumentos sintetizados
src/data/       Contenido editable
src/entities/   Laura, Juan y los demás personajes
src/minigames/  Ordenar, arcade y constelación
src/scenes/     Menú, introducción, mapa, mundos y final
src/systems/    Guardado, audio, controles, diálogos, recuerdos y logros
src/ui/         Interfaz, álbum, menús y final
tests/          Pruebas automáticas
```

## Créditos técnicos

Phaser 3, TypeScript y Vite. El arte y la música son originales y se generan en el navegador; por eso no hay carpetas de sprites ni de audio. Tipografías Pixelify Sans y Nunito, con licencia SIL Open Font License incluida en `src/styles/fonts/`.
