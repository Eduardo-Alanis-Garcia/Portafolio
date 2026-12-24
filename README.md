# Portafolio de Eduardo Alanís García

Link para visualizar: https://eduardo-alanis-garcia.github.io/Portafolio/

## Fichas de proyecto

Cada ficha tiene una URL como `#proyectos/biodiversidad`. Se puede abrir directamente o recargar en GitHub Pages sin configurar redirecciones.

Para añadir un proyecto, copia una entrada de [Code/data/projects.js](Code/data/projects.js) dentro del arreglo `projects`.

1. Elige un `id` único y estable con letras minúsculas sin tildes, números y guiones. El enlace depende de este valor.
2. Actualiza `title`, `year`, `category`, `description`, `features` y `technologies`. En `url` indica la dirección del proyecto en funcionamiento o del PDF.
3. Guarda la captura original en `assets/images/` y define `image` y `alt`. Usa una miniatura en `assets/previews/<id>.webp` o indica una portada personalizada en `cover`.

El orden del arreglo determina el proyecto anterior y el siguiente. El último enlaza al primero. El campo `orden` solo afecta al carrusel de Inicio.

Ejecuta `node --test` para comprobar el catálogo, las rutas y los recursos locales.
