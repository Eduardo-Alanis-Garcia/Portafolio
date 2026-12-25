# Portafolio de Eduardo Alanís García

Link para visualizar: https://eduardo-alanis-garcia.github.io/Portafolio/

La marca abre Inicio. Las teclas del 1 al 5 abren Inicio, Proyectos, Experiencia, Herramientas y Contacto en ese orden. `Ctrl + Alt + K` activa o desactiva los atajos numéricos y guarda la preferencia en el navegador. No se aplican dentro de formularios de texto ni de diálogos.

## Fichas de proyecto

Cada ficha tiene una URL como `#proyectos/biodiversidad`. Se puede abrir directamente o recargar en GitHub Pages sin configurar redirecciones.

Para añadir un proyecto, copia una entrada de [Code/data/projects.js](Code/data/projects.js) dentro del arreglo `projects`.

1. Elige un `id` único y estable con letras minúsculas sin tildes, números y guiones. El enlace depende de este valor.
2. Actualiza `title`, `year`, `category`, `description`, `features` y `technologies`. En `url` indica la dirección del proyecto en funcionamiento o del PDF.
3. Guarda la captura original en `assets/images/` y define `image` y `alt`. Usa una miniatura en `assets/previews/<id>.webp` o indica una portada personalizada en `cover`.

La navegación anterior y siguiente sigue el orden del catálogo y respeta los filtros activos al abrir una ficha desde los resultados. El último proyecto enlaza al primero. El campo `orden` decide qué cinco proyectos aparecen en los destacados de Inicio. Los que tienen número van primero y, si faltan, se completan con los primeros del catálogo.

### Capturas de documentos

Si la captura muestra un PDF dentro del visor, `documentCrop` deja solo el documento en la ficha. Indica el inicio y el ancho del documento, en píxeles de la captura original, y requiere `imageSize`. Es opcional.

```js
imageSize: [1892, 852],
documentCrop: [539, 816],
```

### Imágenes adaptables

Para activar las variantes WebP, guarda las dimensiones originales de la captura en `imageSize`, por ejemplo `[1912, 911]`. Exporta cada versión conservando sus proporciones y el nombre `<id>.webp`.

| Recurso | Directorio y ancho | Subdirectorios por ancho en píxeles |
| --- | --- | --- |
| Captura | `assets/previews/` (880 px) | `560/`, `1120/`, `1600/` |
| Portada personalizada opcional | `assets/covers/` (1200 px) | `560/`, `880/` |

Guarda también una miniatura de 176 px en el subdirectorio `176/` del recurso que se vea en la tarjeta. Se usa en los ejemplos de Herramientas. Si todavía no tienes las variantes, omite `imageSize` al copiar la entrada. El enlace para ampliar siempre abre el original.

## Animaciones

El movimiento usa el motor de [Scroll Craft](https://github.com/nateherkai/scroll-craft) (licencia MIT), copiado sin cambios en [Code/vendor/scrollcraft](Code/vendor/scrollcraft). [motion.js](Code/JS/motion.js) lo monta solo en la sección visible y [motion.css](Code/css/motion.css) define cómo se ve cada estado. Se controla con atributos en el HTML.

| Atributo | Efecto |
| --- | --- |
| `data-sc-in` | El elemento aparece una sola vez al entrar en pantalla |
| `data-sc-stagger="70"` | Junto con el anterior, sus hijos aparecen con 70 ms de diferencia |
| `data-sc-act="pan"` | La sección se fija y el desplazamiento recorre el riel marcado con `data-sc-pan` |
| `data-sc-when="(min-width: 1000px)"` | Limita ese acto a las pantallas que cumplen la condición |
| `data-sc-act="flow" data-sc-words` | El párrafo se ilumina palabra por palabra al leerlo |

Si el visitante pide movimiento reducido o el motor no carga, todo el contenido se muestra completo y sin animar.

## Pruebas

Ejecuta `node --test` para comprobar el catálogo, las rutas y los recursos locales.
