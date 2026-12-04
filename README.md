# AI Wrapped

Tu año con la IA en formato de historias, al estilo Wrapped. Funciona con el historial local de **Antigravity** y **Claude Code**.

**Privacidad:** el análisis se hace en tu equipo. Solo se genera `data/wrapped.json`, con números, nombres de proyecto y textos cortos, y lo revisas antes de renderizar. Tus chats no salen de tu computadora.

## Uso con Claude Code (recomendado)

```bash
git clone <este-repo> && cd ai-wrapped && npm install
claude
> /ai-wrapped
```

La skill extrae tus datos, escribe tus textos personalizados, te pide que los revises y renderiza el video.

## Uso manual

```bash
npm run extract   # genera data/wrapped.json (los textos personalizados quedan vacíos)
npm run studio    # vista previa
npm run build     # video, versión liviana, imágenes y kit para compartir
```

## Qué se genera

| Archivo | Para qué |
|---|---|
| `out/ai-wrapped.mp4` | Video 9:16 en máxima calidad (historias de Instagram, TikTok, Reels) |
| `out/ai-wrapped-liviano.mp4` | El mismo video con la imagen más comprimida, para enviar por chat |
| `out/images/stories-9x16/*.png` | Cada historia como imagen 9:16 |
| `out/images/feed-4x5/*.png` | 4 tarjetas 4:5 para el feed o un grupo |
| `out/share-kit.md` | Datos publicables, lista de archivos y texto alternativo, listo para redactar un post (por ejemplo, con Rakim Studio) |

## Estructura

| Carpeta | Contenido |
|---|---|
| `extractor/` | Análisis local del historial → `data/wrapped.json` y `.private/digest.md` (privado, nunca se comparte) |
| `src/scenes/` | Las historias del video y su duración según el texto |
| `src/cards.tsx` | Las tarjetas 4:5 |
| `src/components/` | Fondo de tokens, tipografía y animaciones comunes |
| `scripts/` | Exportación de imágenes y del kit para compartir |
| `public/music/`, `public/covers/` | Canciones y portadas propias (no se versionan) |
| `.claude/skills/ai-wrapped/` | La skill que guía todo el proceso |

Requisitos: Node 22.13 o superior. Remotion es gratis para uso personal y equipos de hasta 3 personas.
