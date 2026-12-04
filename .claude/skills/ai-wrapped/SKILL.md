---
name: ai-wrapped
description: Genera el "AI Wrapped" del año (un resumen estilo Wrapped del uso de IA) a partir del historial local de Antigravity y Claude Code, y lo renderiza como video vertical e imágenes con Remotion. Úsala cuando la persona pida su recompilado, su wrapped de IA o su resumen anual de uso de IA.
---

# AI Wrapped: tu año con la IA

Todo se analiza **en el equipo de la persona**. Lo único que sale es `data/wrapped.json`, que contiene números, nombres de proyecto y textos cortos. La persona lo revisa y aprueba antes de renderizar.

## 1. Preparar

- Necesita Node 22.13 o superior (usa `node:sqlite`). Si no está, pide que lo instalen y detente.
- Si falta `node_modules`, ejecuta `npm install`.
- Para probar sin datos propios: `npm run demo` copia `data/wrapped.example.json` (ficticio) a `data/wrapped.json` sin sobrescribir nada.

## 2. Extraer las estadísticas (local)

```bash
npm run extract            # año actual
npm run extract -- --year 2026
```

El comando lee:
- **Antigravity**: `~/.gemini/antigravity/conversation_summaries.db` (índice local; los `.pb` están cifrados y no se usan).
- **Claude Code**: `~/.claude/projects/*/*.jsonl`.

Escribe `data/wrapped.json` (lo que se comparte) y `.private/digest.md` (títulos y el primer mensaje de cada conversación). El digest es privado: nunca lo copies, lo resumas textualmente ni lo publiques.

Si solo existe una de las dos fuentes, la escena que depende de la otra se omite sola.

## 3. Escribir los textos personalizados

Lee `.private/digest.md` y `data/wrapped.json`. Completa `insights` en `data/wrapped.json` con esta forma exacta:

```json
"insights": {
  "persona":     {"title": "2–4 palabras, ingenioso", "line": "una frase que lo justifique con algo concreto"},
  "eras":        [{"name": "Era …", "tool": "Antigravity", "months": "mar – sep", "line": "≤ 70 caracteres"}],
  "topics":      [{"name": "≤ 24 car.", "detail": "las 2–5 cosas que agrupa, separadas por ·"}],
  "catchphrase": {"display": "la frase tal como la escribe la persona", "line": "remate corto"},
  "profile":     {"style": "≤ 20 car.", "place": "≤ 24 car.", "mode": "≤ 30 car."}
}
```

Reglas:
- Basa cada texto en datos reales del digest o de las estadísticas (`peakHour`, `claudeCode.catchphrase`, meses, proyectos). No inventes.
- Cada frase debe entenderse sin contexto: nada de códigos internos, números de serie ni nombres de carpeta (por ejemplo, "lab 019"). Léela en voz alta antes de dejarla.
- Usa un tono cómplice y breve, como un Wrapped, sin burlas. Escribe en el idioma en que te habla la persona.
- Usa un lenguaje neutro en género, salvo que la persona indique cómo referirse a ella.
- **Privacidad**: nada de nombres de clientes o empresas, datos personales, credenciales, salud ni temas íntimos. Ante la duda, generaliza ("un proyecto para un cliente").
- **Temas:** que sean áreas de la vida de la persona, no una copia del top de proyectos. Clasifica cada conversación por proyecto (y por título si el proyecto es genérico), suma mensajes por tema, agrupa los afines (por ejemplo, Reactor + MongoDB + Kafka = "Backend engineering") y pon el detalle en `detail`. Muéstrale la tabla completa antes de elegir los 5.
- `eras` lleva 1 o 2 elementos. Si hubo un cambio claro de herramienta o de tema a lo largo del año, úsalo como hilo de la historia.

Escribe los textos en el idioma de `lang` (`en` por defecto; `es` también está soportado).

### Agrupar proyectos

Si hay muchos repos parecidos (labs, microservicios de un mismo sistema), agrúpalos en `"groups"` para que el top muestre proyectos y no carpetas sueltas. Los grupos propios tienen prioridad; los repos `*-lab` ya se juntan solos en "Study Labs".

```json
"groups": [
  {"name": "Song Workshop", "match": ["**/suno-songwriter"]},
  {"name": "Reactive Steam", "match": ["**/reactive-steam-*"]}
]
```

Después vuelve a ejecutar `npm run extract`. Cada grupo muestra sus subproyectos.

### Portadas de proyectos (opcional)

Busca imágenes reales de los proyectos del top: capturas o portadas en el portfolio de la persona, logos, mascotas o íconos en los repos locales. Recórtalas cuadradas (480 px) en `public/covers/` y decláralas por nombre de grupo. Si un proyecto no tiene imagen, se genera una portada con sus iniciales.

```json
"covers": {"Study Labs": "covers/study-labs.jpg", "Portfolio": "covers/portfolio.jpg"}
```

No uses capturas que muestren datos personales (nombre completo, correo, teléfono); prefiere el logo o el ícono.

### Música (opcional)

Copia los audios a `public/music/` y decláralos en `"soundtrack"`, en el orden en que suenan. Las canciones van una tras otra, sin depender de las historias:
- `from` y `to` están en segundos de la canción. La última no lleva `to` porque dura hasta el final del video.
- `fadeOut` dice cuántos segundos dura el fundido de salida.
- `cover` muestra la portada de la canción en el rótulo "Now playing".

```json
"soundtrack": [
  {"file": "music/a.mp3", "title": "…", "artist": "…", "cover": "covers/song-a.jpg", "from": 36.5, "to": 73.6, "fadeOut": 0.4},
  {"file": "music/b.mp3", "title": "…", "artist": "…", "from": 172}
]
```

Para elegir los cortes:
- Usa la letra sincronizada (`*.lyrics.json`, con `start` y `end` por línea) si existe. Entra 0.3–0.5 s antes de la primera palabra del coro y sal al terminar una frase, nunca a mitad.
- El `end` de la última línea antes de un tramo instrumental suele venir inflado. Confirma el final real con la energía del audio en pasos de 0.1 s.
- Si justo después de la frase hay un golpe (un remate de batería), incluirlo y fundir en ~1 s suena más natural que cortar antes.
- La primera canción debe cubrir la intro y los primeros datos, y la última debe tener su parte más intensa sobre el resumen final. El video dura ~85 s; revisa con `npm run studio`.
- El audio se usa tal cual, sin ecualizar ni comprimir y al 100 %. Las canciones se enciman 0.3 s.

Si las canciones vienen de un catálogo con estados (galería, archivo, recomendadas), usa primero las recomendadas y nunca las archivadas. Usa solo música que la persona tenga derecho a usar, como canciones propias o sin derechos. Si quiere una canción comercial, que la agregue ella misma al publicar.

## 4. Revisión de la persona (obligatoria)

Muestra un resumen de lo que saldrá en el video: totales, top 5 de proyectos, temas, la personalidad, la frase del año y el costo si `show.cost` es `true`. Pregunta si quiere:
- renombrar proyectos con `"aliases": {"nombre-real": "alias"}` (vuelve a ejecutar `npm run extract` para aplicarlos);
- ocultar el costo con `"show": {"cost": false}`;
- cambiar algún texto.

No renderices hasta que la persona lo apruebe.

## 5. Renderizar

```bash
npm run build     # todo lo de abajo, en orden
npm run render        # out/ai-wrapped.mp4 (1080×1920, ~85 s, máxima calidad)
npm run teaser        # out/ai-wrapped-teaser.mp4: 15 s con los mejores momentos y la primera canción
npm run render:light  # out/ai-wrapped-liviano.mp4: mismo video y mismo audio, imagen más comprimida (< 30 MB, para enviar por chat)
npm run stills        # out/images/stories-9x16/*.png (una por historia, 9:16) y out/images/feed-4x5/*.png (4 tarjetas 4:5)
npm run share-kit     # out/share-kit.md: datos publicables, archivos y texto alternativo, para redactar un post
npm run studio    # vista previa interactiva en el navegador
```

Cada historia dura según su cantidad de texto y elementos (`sceneFrames` en `src/scenes/scenes.tsx`), así que no hace falta ajustar tiempos a mano.

Entrega las rutas absolutas del video, de `out/images/stories-9x16/`, de `out/images/feed-4x5/` y de `out/share-kit.md`.
