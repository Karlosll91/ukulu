# Ukulu 🌺 — aprende a tocar ukelele

Ukulu es una app instalable en Android (PWA) para aprender ukelele desde cero, jugando.

## Qué trae

- **Afinador con micrófono**: detección de tono con el algoritmo YIN, aguja en cents y clavijero interactivo. Las cuerdas afinadas se encienden en verde. Afinaciones: estándar GCEA, Sol grave (low G), en Re y barítono. Incluye tonos de referencia para afinar de oído.
- **Ruta de 20 lecciones** en 5 unidades: partes del ukelele, postura, cuerdas, primeros acordes, ritmo, canciones, chuck, escala y cejillas. Cada lección tiene sonido, ejemplos interactivos y una pregunta de comprobación.
- **23 acordes** en 4 niveles, con diagramas a color: cada dedo tiene su color en toda la app. Puedes oír cada acorde rasgueado o cuerda por cuerda. Con el micrófono, Ukulu reconoce si lo estás tocando bien.
- **Práctica**: 7 patrones de rasgueo con flechas y acompañamiento, 9 canciones tradicionales o de dominio público para tocar junto a la app, metrónomo con "Marcar" para medir el tempo de una canción, y el reto de cambios en un minuto (cuenta a mano o con el micrófono).
- **Juegos**: ¿Qué acorde es?, Dedos en su lugar, Oído musical (cuerdas, mayor/menor, acordes) y Escúchame tocar.
- **Progreso**: XP, 8 niveles, racha diaria y 15 logros.
- **Ajustes**: modo zurdo, nombres Do-Re-Mi y sonido. Funciona sin internet.

## ¿Por qué web y no nativa?

Todo lo que Ukulu necesita lo ofrece Chrome para Android: micrófono (`getUserMedia`), audio en tiempo real (Web Audio API), vibración, pantalla siempre encendida (Wake Lock) e instalación como WebAPK. La app queda con ícono propio, pantalla completa y funciona sin conexión. Si algún día quieres publicarla en Google Play, se puede empaquetar tal cual como APK/AAB con [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) (Trusted Web Activity).

## Instalar en el teléfono

1. Abre la URL de GitHub Pages en **Chrome** para Android.
2. Toca el menú ⋮ y luego **Instalar app** (o **Agregar a la pantalla principal**).
3. La primera vez que uses el afinador, acepta el permiso del micrófono.

## Desarrollo

No necesita compilación: HTML, CSS y módulos de JavaScript.

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

Si cambias archivos, sube `VERSION` en `sw.js` para que los teléfonos descarguen la versión nueva.

```
index.html            estructura y navegación
css/app.css           estilos
js/main.js            rutas, ajustes, perfil
js/audio.js           síntesis Karplus-Strong, metrónomo, secuenciador
js/mic.js             detección de tono (YIN) y cromagrama para reconocer acordes
js/listen.js          reconocimiento de acordes por micrófono
js/progress.js        XP, racha y logros (localStorage)
js/diagram.js         diagramas de acordes en SVG
js/components.js      reproductor de rasgueos, tablatura, anatomía
js/views/*.js         Aprender, Afinar, Acordes, Practicar, Jugar
js/data/*.js          acordes, lecciones, patrones y canciones
```

Fuentes: Bagel Fat One y Lexend, bajo licencia SIL Open Font License 1.1.
