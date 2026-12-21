# Portafolio de Eduardo Alanís García

Desarrollo web, análisis de datos y cartografía para Hidalgo, México. El sitio utiliza HTML, CSS y JavaScript nativo. Se puede abrir directamente en `index.html` o publicar la carpeta en un servidor estático sin compilar.

## Vista local

Ejecuta `python -m http.server 4173 --bind 127.0.0.1` desde la raíz y abre [la portada](http://127.0.0.1:4173/). El servidor local permite probar la API del portapapeles en navegadores que la limitan al abrir archivos.

## Actualizar el contenido

- **Proyectos.** Añade una ficha en `Code/data/projects.js` con un identificador único. Coloca la captura original en `assets/images/` y una versión WebP de unos 880 píxeles de ancho en `assets/previews/<id>.webp`. El campo opcional `cover` permite usar una portada distinta de la captura.
- **Proyectos destacados.** El carrusel de Inicio muestra todo el catálogo. Asigna `orden: 1`, `orden: 2`, etc. a las fichas que quieras mostrar primero. Las demás (`orden: null` o sin el campo) aparecen después. Los empates conservan la secuencia del catálogo, que permanece intacta en Proyectos.
- **Enlaces.** Usa `repository` para el código, `collaboration` para contribuciones, `notice` para avisos y `unavailable` para sustituir un destino caído por la captura. Al recuperar un recurso quita la marca de indisponibilidad.
- **Perfil.** Edita los contactos, la cronología y las habilidades en `Code/data/profile.js`. La presentación, los metadatos, el contacto sin JavaScript y los datos estructurados están en `index.html`.
- **Diseño.** Los colores, la tipografía, los espacios y el movimiento reducido se configuran en `Code/css/base.css`. Los demás estilos se agrupan por componente. Inter se sirve localmente con su [licencia OFL](assets/fonts/OFL.txt).
- **Navegación.** Cada enlace del menú corresponde al identificador de una sección. Los botones del 1 al 5 cambian de sección en escritorio. El icono de teclado permite desactivar los atajos. La barra, el tema y los atajos conservan su preferencia en el navegador.

El formulario prepara un borrador mediante `mailto:`. El visitante lo revisa y envía desde su cliente de correo. Los campos no se transmiten a un servidor ni se guardan en el almacenamiento del sitio.

## Validación

Con Node.js 22 o superior ejecuta `node --test` para comprobar las rutas locales, la navegación, el catálogo, las búsquedas, el perfil y la codificación del correo. Las pruebas no hacen peticiones a plataformas externas.
