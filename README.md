<div align="center">

# 🎧 AI Wrapped

**Tu año con la IA, en formato Wrapped.**

Un video vertical y tarjetas para compartir, generados a partir de tu historial local de **Antigravity** y **Claude Code**.

![Remotion](https://img.shields.io/badge/Remotion-4.0-0B84F3?logo=remotion&logoColor=white)
![Node](https://img.shields.io/badge/Node-22.13%2B-339933?logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![License](https://img.shields.io/badge/license-MIT-F4EFE6)
![Privacidad](https://img.shields.io/badge/an%C3%A1lisis-100%25%20local-CDF54A)

<img src="docs/showcase/teaser.gif" width="300" alt="Teaser de AI Wrapped: prompts enviados, top de proyectos, temas, frase del año y personalidad de IA" />

<sub>🔊 [Ver el teaser con sonido](docs/showcase/teaser.mp4) · Ejemplo real con los datos de quien creó el proyecto</sub>

</div>

---

## ✨ Qué incluye

- 🎬 **Video 9:16 de ~85 s** con 13 historias: prompts, eras, proyectos, temas, hora pico, récords, frase del año, código escrito, la conversación más larga, el costo y tu personalidad de IA.
- 🖼️ **4 tarjetas 4:5** para el feed o un grupo de chat, y cada historia como imagen suelta.
- 🎞️ **Teaser de 15 s** con los mejores momentos.
- 🎵 **Banda sonora opcional** con tus propias canciones, cortadas al final de cada frase.
- 📝 **Kit para compartir** (`share-kit.md`) con las cifras y el texto alternativo, listo para redactar un post.
- 🌐 Textos en **inglés** o **español**.

## 🖼️ Showcase

<table>
  <tr>
    <td><img src="docs/showcase/card-1-overview.jpg" alt="Tarjeta de resumen: personalidad, top de proyectos y temas" /></td>
    <td><img src="docs/showcase/card-2-projects.jpg" alt="Tarjeta del top 5 de proyectos con sus portadas" /></td>
  </tr>
  <tr>
    <td><img src="docs/showcase/card-3-numbers.jpg" alt="Tarjeta con las cifras del año" /></td>
    <td><img src="docs/showcase/card-4-persona.jpg" alt="Tarjeta de la personalidad de IA" /></td>
  </tr>
</table>

## 🔒 Privacidad

> [!IMPORTANT]
> Tus conversaciones **nunca salen de tu computadora**. El análisis es local y solo genera `data/wrapped.json`, con números, nombres de proyecto y textos cortos. Lo revisas y apruebas antes de renderizar.

| Archivo | Contenido | ¿Se comparte? |
|---|---|---|
| `data/wrapped.json` | Cifras, proyectos y textos del Wrapped | ✅ Solo lo que apruebas (no se versiona) |
| `.private/digest.md` | Títulos y primeros mensajes de tus chats | ❌ Nunca |
| `public/music/`, `public/covers/` | Tus canciones y portadas | ❌ No se versionan |

## 🚀 Empezar

### Con Claude Code (recomendado)

```bash
git clone https://github.com/MeloDev2111/ai-wrapped.git
cd ai-wrapped
npm install
claude
> /ai-wrapped
```

La skill extrae tus datos, escribe los textos personalizados, te muestra todo para que lo revises y recién entonces renderiza.

### Manual

```bash
npm run extract   # analiza tu historial → data/wrapped.json (los textos personalizados quedan vacíos)
npm run studio    # vista previa interactiva
npm run build     # video, versión liviana, teaser, imágenes y kit para compartir
```

### Solo para probar

```bash
npm run demo      # copia datos de ejemplo ficticios a data/wrapped.json (no sobrescribe los tuyos)
npm run studio
```

## 📦 Qué se genera

```text
out/
├── ai-wrapped.mp4            🎬 video en máxima calidad
├── ai-wrapped-liviano.mp4    📱 mismo video, más liviano para enviar por chat
├── ai-wrapped-teaser.mp4     🎞️ teaser de 15 s
├── images/
│   ├── feed-4x5/             🖼️ 4 tarjetas para compartir
│   └── stories-9x16/         📲 cada historia como imagen
└── share-kit.md              📝 cifras y textos para redactar un post
```

| Comando | Qué hace |
|---|---|
| `npm run extract` | Analiza tu historial local |
| `npm run studio` | Abre la vista previa en el navegador |
| `npm run render` | Renderiza el video completo |
| `npm run render:light` | Crea la copia liviana (mismo audio, imagen más comprimida) |
| `npm run teaser` | Renderiza el teaser |
| `npm run stills` | Exporta las tarjetas y las historias como PNG |
| `npm run share-kit` | Escribe `out/share-kit.md` |
| `npm run build` | Todo lo anterior, en orden |
| `npm run demo` | Carga datos de ejemplo |

## 🎨 Personalizar

Todo se ajusta en `data/wrapped.json`. La skill te guía, pero también puedes editarlo a mano:

| Clave | Para qué |
|---|---|
| `groups` | Junta repos parecidos en un solo proyecto (por ejemplo, todos los `*-lab`) y oculta los que no quieras mostrar sin perder sus métricas |
| `aliases` | Renombra un proyecto |
| `covers` | Portada de cada proyecto (si falta, se genera una con sus iniciales) |
| `soundtrack` | Canciones en orden, con el segundo de entrada y de salida de cada una |
| `show.cost` | Muestra u oculta el costo estimado |
| `lang` | `en` o `es` |
| `insights` | Personalidad, eras, temas, frase del año y perfil |

## 🗂️ Estructura

| Carpeta | Contenido |
|---|---|
| `extractor/` | Análisis local del historial |
| `src/scenes/` | Las historias del video; cada una dura según su cantidad de texto |
| `src/cards.tsx` | Las tarjetas 4:5 |
| `src/Teaser.tsx` | El teaser de 15 s |
| `src/components/` | Fondo de tokens, portadas, tipografía y animaciones comunes |
| `scripts/` | Exportación de imágenes y del kit para compartir |
| `data/wrapped.example.json` | Datos de ejemplo ficticios |
| `docs/showcase/` | Imágenes de este README |
| `.claude/skills/ai-wrapped/` | La skill que guía todo el proceso |

## 📋 Requisitos

- **Node 22.13 o superior**, porque el extractor usa `node:sqlite`.
- Historial de **Antigravity** (`~/.gemini/antigravity/`) o de **Claude Code** (`~/.claude/projects/`), o ambos. Si solo tienes uno, las historias que dependen del otro se omiten solas.
- **Remotion** es gratis para uso personal y para equipos de hasta 3 personas. Revisa su [licencia](https://www.remotion.dev/license) si lo vas a usar en una empresa.

## 🎵 Música

Usa solo canciones que tengas derecho a usar, como las tuyas o canciones libres. Si quieres una canción comercial, agrégala tú en la app donde publiques.

## 📄 Licencia

[MIT](LICENSE) para el código de este proyecto. Remotion tiene su [propia licencia](https://www.remotion.dev/license).
