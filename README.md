# Portafolio de Eduardo Alanís García

Link para visualizar: https://eduardo-alanis-garcia.github.io/Portafolio/

La marca abre Inicio. Las teclas del 1 al 5 abren Inicio, Proyectos, Experiencia, Herramientas y Contacto en ese orden. `Ctrl + Alt + K` activa o desactiva los atajos numéricos y guarda la preferencia en el navegador. No se aplican dentro de formularios de texto ni de diálogos.

## Fichas de proyecto

Cada ficha tiene una URL como `#proyectos/biodiversidad`. Se puede abrir directamente o recargar en GitHub Pages sin configurar redirecciones.

Para añadir un proyecto, copia una entrada de [Code/data/projects.js](Code/data/projects.js) dentro del arreglo `projects`.

1. Elige un `id` único y estable con letras minúsculas sin tildes, números y guiones. El enlace depende de este valor.
2. Actualiza `title`, `year`, `category`, `description`, `features` y `technologies`. En `url` indica la dirección del proyecto en funcionamiento o del PDF.
3. Guarda la captura original en `assets/images/` y define `image` y `alt`. Usa una miniatura en `assets/previews/<id>.webp` o indica una portada personalizada en `cover`.

La navegación anterior y siguiente sigue el orden del catálogo y respeta los filtros activos al abrir una ficha desde los resultados. El último proyecto enlaza al primero. El campo `orden` solo afecta al carrusel de Inicio.

### Fondo y documento

El fondo de la ficha se genera a partir de sus propias imágenes. No hace falta indicar nada, pero dos campos opcionales permiten afinarlo.

| Campo | Cuándo usarlo | Ejemplo |
| --- | --- | --- |
| `mapFocus` | La captura muestra sobre todo un mapa. Se usa ampliado y en versión nocturna, centrado en ese punto horizontal y vertical. Elige una zona sin paneles ni leyendas. | `"62% 60%"` |
| `documentCrop` | La captura muestra un PDF dentro del visor. Indica el inicio y el ancho del documento, en píxeles de la captura original. Requiere `imageSize`. | `[539, 816]` |

Si el proyecto tiene `cover`, la portada ocupa el fondo. Conviene que mida al menos 1200 px de ancho. Sin ninguno de estos campos, el fondo toma los colores de la captura.

### Imágenes adaptables

Para activar las variantes WebP, guarda las dimensiones originales de la captura en `imageSize`, por ejemplo `[1912, 911]`. Exporta cada versión conservando sus proporciones y el nombre `<id>.webp`.

| Recurso | Directorio y ancho | Subdirectorios por ancho en píxeles |
| --- | --- | --- |
| Captura | `assets/previews/` (880 px) | `560/`, `1120/`, `1600/` |
| Portada personalizada opcional | `assets/covers/` (1200 px) | `560/`, `880/` |

Guarda también una miniatura de 176 px en el subdirectorio `176/` del recurso que se vea en la tarjeta. Se usa en los ejemplos de Herramientas. Si todavía no tienes las variantes, omite `imageSize` al copiar la entrada. El enlace para ampliar siempre abre el original.

Ejecuta `node --test` para comprobar el catálogo, las rutas y los recursos locales.
