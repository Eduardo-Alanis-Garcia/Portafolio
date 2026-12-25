// En Inicio, los valores numéricos de orden van primero. Con null se respeta la secuencia del catálogo.
const projects = [
  {
    id: "biodiversidad",
    orden: null,
    cover: "assets/covers/biodiversidad.webp",
    title: "Sistema Estatal de Biodiversidad",
    year: "2026",
    category: "Mapas",
    description: "Mapa interactivo de más de 80 mil avistamientos de especies en Hidalgo. Permite explorar su distribución e identificar especies en riesgo.",
    features: [
      "Búsqueda por nombre común o científico.",
      "Filtros por familia, endemismo y categoría de riesgo.",
      "Mapa de calor con la concentración de avistamientos."
    ],
    technologies: ["JavaScript", "Leaflet", "Chart.js", "Papa Parse"],
    image: "assets/images/Sistema Estatal de Biodiversidad.png",
    imageSize: [1912, 911],
    mobileCrop: [525, 150, 880],
    alt: "Mapa de Hidalgo con las mayores concentraciones de avistamientos en amarillo y rojo.",
    url: "https://sigeh.hidalgo.gob.mx/pags/sistema_estatal_biodiversidad/",
    repository: "https://github.com/SIGEHgo/Productos_Publicos/tree/main/COESBIOH"
  },
  {
    id: "transporte",
    orden: null,
    cover: "assets/covers/transporte.webp",
    title: "Rutas de transporte de Pachuca",
    year: "2025",
    category: "Aplicaciones",
    description: "Aplicación para consultar los recorridos del transporte público convencional en la zona metropolitana de Pachuca.",
    features: [
      "Búsqueda de lugares y selección de puntos en el mapa.",
      "Consulta de rutas y visualización del recorrido seleccionado."
    ],
    technologies: ["R", "Shiny", "Leaflet", "shinyMobile"],
    image: "assets/images/Rutas-ZMP.png",
    imageSize: [1910, 907],
    mobileCrop: [650, 95, 860],
    alt: "Red de rutas en azul sobre las calles de Pachuca y dos puntos seleccionados.",
    url: "https://sigeh.hidalgo.gob.mx/coberturaTC/"
  },
  {
    id: "copriseh",
    orden: null,
    title: "Monitoreo sanitario de COPRISEH",
    year: "2026",
    category: "Tableros",
    description: "Tablero para revisar los resultados microbiológicos y fisicoquímicos de las muestras que toma COPRISEH en Hidalgo.",
    features: [
      "Agrupación de muestras por ubicación.",
      "Filtros por parámetro, motivo de muestreo y resultados fuera de norma.",
      "Descarga de los datos filtrados."
    ],
    technologies: ["JavaScript", "Leaflet", "SheetJS", "jsPDF"],
    image: "assets/images/COPRISEH.png",
    imageSize: [1907, 1071],
    mobileCrop: [500, 200, 1040],
    alt: "Puntos de muestreo agrupados en el mapa estatal junto a los filtros sanitarios.",
    url: "https://sigehgo.github.io/Productos_Publicos/COPRISEH/",
    repository: "https://github.com/SIGEHgo/Productos_Publicos/tree/main/COPRISEH"
  },
  {
    id: "cjmh",
    orden: null,
    title: "Atención a la violencia de género",
    year: "2026",
    category: "Tableros",
    description: "Visualizador de la atención que brinda el Centro de Justicia para las Mujeres del Estado de Hidalgo en la zona metropolitana de Pachuca.",
    features: [
      "Mapa de atenciones por colonia.",
      "Filtros por año, modalidad de violencia y tipo de atención.",
      "Gráficas y generación de reportes en PDF."
    ],
    technologies: ["JavaScript", "Leaflet", "Chart.js", "jsPDF"],
    image: "assets/images/CJMH.png",
    imageSize: [1911, 905],
    mobileCrop: [560, 130, 890],
    alt: "Colonias de la zona metropolitana de Pachuca coloreadas según el número de atenciones.",
    url: "https://sigehgo.github.io/Productos_Publicos/Centro_Justicia_Mujeres/Centro_Justicia_Mujeres_CEIEGH/index.html",
    repository: "https://github.com/SIGEHgo/Productos_Publicos/tree/main/Centro_Justicia_Mujeres/Centro_Justicia_Mujeres_CEIEGH"
  },
  {
    id: "salud",
    orden: null,
    title: "Acceso a servicios de salud",
    year: "2026",
    category: "Mapas",
    description: "Mapa de cobertura de la infraestructura de salud en Hidalgo. Estima cuánto tarda una persona en llegar desde su localidad al centro de salud más cercano.",
    features: [
      "Consulta de tiempos de traslado por zona.",
      "Selección del nivel de atención y de las capas de infraestructura."
    ],
    technologies: ["R", "Shiny", "Leaflet"],
    image: "assets/images/Salud.png",
    imageSize: [1902, 907],
    mobileCrop: [620, 176, 840],
    alt: "Unidades de salud y zonas de Hidalgo clasificadas por tiempo de traslado en minutos.",
    url: "https://jaires-riss-salud-ceiegh.share.connect.posit.cloud/",
    collaboration: true
  },
  {
    id: "comunidades",
    orden: null,
    title: "Transporte en comunidades indígenas",
    year: "2026",
    category: "Mapas",
    description: "Mapa de acceso al transporte público desde localidades indígenas de Hidalgo. Compara las distancias y los tiempos de traslado a las rutas cercanas.",
    features: [
      "Clasificación de localidades por acceso al transporte.",
      "Ficha por localidad con distancias y tiempos a pie."
    ],
    technologies: ["R", "Leaflet", "htmlwidgets"],
    image: "assets/images/Localidades-indigenas.png",
    imageSize: [1912, 907],
    mobileCrop: [430, 372, 660],
    alt: "Mapa de localidades indígenas con una ficha de distancia y tiempo de acceso al transporte.",
    url: "https://sigeh.hidalgo.gob.mx/pags/transporte_com_indig/",
    repository: "https://github.com/SIGEHgo/Productos_Publicos/tree/main/Cobertura_Transporte_Comunidades_Indigenas"
  },
  {
    id: "riesgos",
    orden: null,
    title: "Riesgos hidrometeorológicos",
    year: "2026",
    category: "Aplicaciones",
    description: "Herramienta para estimar cuántas personas y viviendas están expuestas a fenómenos hidrometeorológicos en un área de Hidalgo.",
    features: [
      "Superposición de capas vectoriales y ráster.",
      "Cálculo de población y viviendas dentro de un polígono.",
      "Consulta de caminos afectados y centros de acopio."
    ],
    technologies: ["R", "Shiny", "sf", "Leaflet"],
    image: "assets/images/Plataforma Mitigación Riesgos.png",
    imageSize: [1902, 900],
    mobileCrop: [820, 170, 620],
    alt: "Mapa de afectaciones registradas con selector de capas de emergencia e infraestructura.",
    url: "https://sigeh.hidalgo.gob.mx/pags/capas_emergencias/",
    repository: "https://github.com/SIGEHgo/Emergencias",
    collaboration: true
  },
  {
    id: "agua",
    orden: null,
    title: "Calidad del agua en Hidalgo",
    year: "2025",
    category: "Mapas",
    description: "Actualización del mapa de la Comisión Estatal del Agua y Alcantarillado con datos de 2025 y nuevas capas sobre las acciones de desinfección.",
    features: [
      "Consulta de indicadores de cloro residual libre por municipio.",
      "Selección de capas de infraestructura y tratamiento de agua."
    ],
    technologies: ["Python", "Dash", "GeoPandas", "Leaflet"],
    image: "assets/images/CEAA.png",
    imageSize: [1911, 905],
    mobileCrop: [545, 118, 900],
    alt: "Municipios de Hidalgo clasificados por los niveles de cloro residual libre en el agua.",
    url: "https://sigeh.hidalgo.gob.mx/ceaa/",
    repository: "https://github.com/SIGEHgo/CEEA_Ambos_Mapas"
  },
  {
    id: "movilidad",
    orden: null,
    title: "Hábitos de movilidad",
    year: "2025",
    category: "Tableros",
    description: "Tablero sobre los desplazamientos de las personas servidoras públicas entre sus hogares y centros de trabajo.",
    features: [
      "Mapa de zonas de trabajo y distribución por dependencia.",
      "Comparación de medios de transporte, frecuencia de viajes y gasto mensual."
    ],
    technologies: ["JavaScript", "Leaflet", "Chart.js"],
    image: "assets/images/Habitos-Movilidad.png",
    imageSize: [1907, 902],
    mobileCrop: [185, 85, 1010],
    alt: "Mapa y gráficas con el perfil de las personas encuestadas sobre sus hábitos de movilidad.",
    url: "https://sigehgo.github.io/Habitos_movilidad/index.html",
    repository: "https://github.com/SIGEHgo/Habitos_movilidad"
  },
  {
    id: "complejidad",
    orden: null,
    title: "Complejidad económica",
    year: "2025",
    category: "Tableros",
    description: "Modelo histórico y tablero para comparar la complejidad económica de los municipios de Hidalgo y seguir su evolución.",
    features: [
      "Mapa municipal del índice de complejidad económica.",
      "Series históricas por municipio y selección de la unidad de medida."
    ],
    technologies: ["Python", "Dash", "Plotly", "R"],
    image: "assets/images/Tablero-Complejidad.png",
    imageSize: [1862, 875],
    mobileCrop: [900, 58, 540],
    alt: "Mapa municipal y serie histórica del índice de complejidad económica de Pachuca de Soto.",
    url: "https://sigeh.hidalgo.gob.mx/ice/",
    repository: "https://github.com/SIGEHgo/Complejidad_Economica"
  },
  {
    id: "carreteras",
    orden: null,
    title: "Accesibilidad carretera",
    year: "2025",
    category: "Aplicaciones",
    description: "Aplicación para calcular el tiempo de acceso a puntos de interés a pie o en vehículo a través de la red carretera.",
    features: [
      "Carga de archivos vectoriales y selección de puntos en el mapa.",
      "Cálculo de accesibilidad con un tiempo máximo de recorrido.",
      "Descarga de resultados en formato TIFF."
    ],
    technologies: ["R", "Shiny", "sf", "Leaflet"],
    image: "assets/images/Accesibilidad-Carretera.png",
    imageSize: [1893, 901],
    mobileCrop: [0, 30, 950],
    alt: "Mapa de tiempos de acceso junto a una tabla de coordenadas y controles para descargar resultados.",
    url: "https://sigeh.hidalgo.gob.mx/accesibilidad_carretera/",
    repository: "https://github.com/SIGEHgo/Accesibilidad_a_puntos"
  },
  {
    id: "siniestralidad",
    orden: null,
    title: "Siniestralidad vial de 2019 a 2024",
    year: "2025",
    category: "Tableros",
    description: "Tablero para identificar dónde y cuándo se concentran los siniestros viales registrados por el INEGI en Hidalgo.",
    features: [
      "Mapa de calor con selector de año.",
      "Distribución de accidentes por mes, día de la semana y hora."
    ],
    technologies: ["JavaScript", "Leaflet", "Chart.js"],
    image: "assets/images/Siniestralidad.png",
    imageSize: [1906, 905],
    mobileCrop: [88, 221, 600],
    alt: "Mapa de concentración de siniestros y gráficas de su distribución en el tiempo.",
    url: "https://sigeh.hidalgo.gob.mx/pags/accidentes_vehiculares/",
    repository: "https://github.com/SIGEHgo/Accidentes_Mapa_publico"
  },
  {
    id: "actividades",
    orden: null,
    title: "Actividades económicas de Hidalgo",
    year: "2025",
    category: "Tableros",
    description: "Explorador de la distribución geográfica de las actividades económicas en el estado y sus cambios desde 2015.",
    features: [
      "Búsqueda y selección de la actividad económica.",
      "Comparación de distintos periodos mediante una línea de tiempo."
    ],
    technologies: ["Python", "Dash", "Leaflet"],
    image: "assets/images/Actividades-Economicas.png",
    imageSize: [1907, 902],
    mobileCrop: [616, 228, 700],
    alt: "Mapa de establecimientos con selector de actividad económica y controles de fecha.",
    url: "https://sigeh.hidalgo.gob.mx/pags/actividades_economicas/"
  },
  {
    id: "mapa-vial",
    orden: null,
    title: "Uso y percepción de vialidades",
    year: "2025",
    category: "Mapas",
    description: "Mapa que relaciona el número de viajes por las vialidades de Hidalgo con la opinión ciudadana sobre la infraestructura vial.",
    features: [
      "Capas de intensidad de uso y percepción de la infraestructura.",
      "Visualización de la correlación entre ambas variables."
    ],
    technologies: ["R", "Leaflet", "htmlwidgets"],
    image: "assets/images/Vialidades-Mayor-Transito.png",
    imageSize: [1910, 912],
    mobileCrop: [540, 60, 900],
    alt: "Distribución de viajes y valoraciones de la infraestructura vial en el mapa de Hidalgo.",
    url: "https://sigehgo.github.io/Nivel-de-uso-y-percepcion-de-vialidades/Mapa_web_Correlaciones.html",
    repository: "https://github.com/SIGEHgo/Nivel-de-uso-y-percepcion-de-vialidades"
  },
  {
    id: "indicadores",
    orden: null,
    title: "Hidalgo en el contexto nacional",
    year: "2025",
    category: "Tableros",
    description: "Tablero para situar los indicadores de Hidalgo en el contexto de las demás entidades federativas y consultar su evolución histórica.",
    features: [
      "Buscador de indicadores y navegación por tema.",
      "Comparación entre estados y consulta de series históricas de Hidalgo."
    ],
    technologies: ["JavaScript", "Leaflet", "Chart.js"],
    image: "assets/images/Tablero-Indicadores-Contexto-Nacional.png",
    imageSize: [1877, 897],
    mobileCrop: [407, 61, 1045],
    alt: "Pantalla de bienvenida al tablero con buscador y selección de indicadores por tema.",
    url: "https://labpoliticas.hidalgo.gob.mx/tablero",
    repository: "https://github.com/JairEsc/Tablero_Indicadores",
    collaboration: true
  },
  {
    id: "fauna",
    orden: null,
    title: "Incidentes con fauna feral",
    year: "2025",
    category: "Mapas",
    description: "Mapa de incidentes con perros y gatos ferales en Hidalgo. Muestra la distribución territorial de las mordeduras registradas.",
    features: [
      "Consulta de casos por unidad de salud.",
      "Cambio entre el número y el porcentaje de mordeduras."
    ],
    technologies: ["R", "sf", "Leaflet"],
    image: "assets/images/Incidentes-Fauna-Feral-Mapa-Web.png",
    imageSize: [1912, 897],
    mobileCrop: [540, 60, 900],
    alt: "Mapa de Hidalgo con los casos de mordeduras de perros por unidad de salud.",
    url: "https://sigeh.hidalgo.gob.mx/pags/mordeduras/",
    repository: "https://github.com/SIGEHgo/Mordeduras_perritos",
    collaboration: true
  },
  {
    id: "alimentacion",
    orden: null,
    title: "Índice de prioridad alimentaria",
    year: "2025",
    category: "Mapas",
    description: "Mapa de las zonas de atención alimentaria prioritaria en Hidalgo y su relación con la ubicación de los comedores.",
    features: [
      "Clasificación territorial por nivel de prioridad.",
      "Consulta de comedores y capas de cobertura."
    ],
    technologies: ["R", "Leaflet", "htmlwidgets"],
    image: "assets/images/Índice-Prioridad-Alimentaria-Mapa-Web.png",
    imageSize: [1911, 907],
    mobileCrop: [480, 180, 890],
    alt: "Mapa con niveles de prioridad alimentaria en colores y círculos de cobertura de comedores.",
    url: "https://sigeh.hidalgo.gob.mx/pags/alimentario/",
    collaboration: true
  },
  {
    id: "estudio-vial",
    orden: null,
    title: "Vialidades más transitadas de Hidalgo",
    year: "2025",
    category: "Publicaciones",
    description: "Estudio de las vías con mayor flujo vehicular en el estado. Combina datos de movilidad y percepción ciudadana para detectar necesidades de infraestructura.",
    features: [
      "Identificación de las vialidades con mayor demanda.",
      "Análisis de accesibilidad y conectividad regional."
    ],
    technologies: ["Análisis espacial", "Estadística descriptiva"],
    image: "assets/images/Vialidades-Transitadas.png",
    imageSize: [1851, 861],
    documentCrop: [409, 1019],
    alt: "Portada del estudio de vialidades, percepción y pertinencia de septiembre de 2025.",
    url: "https://labpoliticas.hidalgo.gob.mx/data/products/documents/5cfe9315023c97cd65c67b8c8b29ac371f0227556354901c6110997737573bbc.pdf"
  },
  {
    id: "desarrollo",
    orden: null,
    title: "Perspectivas económicas de Hidalgo",
    year: "2025",
    category: "Publicaciones",
    description: "Estudio de los sectores estratégicos de Hidalgo a partir de la especialización productiva de sus municipios.",
    features: [
      "Comparación de la concentración del empleo por actividad económica.",
      "Análisis de producción e inversión con datos del INEGI."
    ],
    technologies: ["Índice de Balassa", "SCIAN", "Análisis estadístico"],
    image: "assets/images/Análisis-Prospectivo-Desarrollo-Económico.png",
    imageSize: [1892, 852],
    documentCrop: [539, 816],
    alt: "Portada del análisis prospectivo del desarrollo económico de Hidalgo de junio de 2025.",
    url: "https://labpoliticas.hidalgo.gob.mx/data/products/documents/5ea42a943ecc6f36c70d21f86c5bd6083023d402661e9c801cf0f05d7f6b934d.pdf"
  },
  {
    id: "rastro-tif",
    orden: null,
    title: "Aptitud territorial para un rastro TIF",
    year: "2025",
    category: "Publicaciones",
    description: "Estudio para identificar zonas de Hidalgo donde sería viable instalar un rastro de tipo inspección federal para ganado bovino o porcino.",
    features: [
      "Ponderación de la producción pecuaria, el uso del suelo y los servicios disponibles.",
      "Identificación de 25 zonas de alta viabilidad."
    ],
    technologies: ["Análisis multicriterio", "Ráster", "Jerarquías analíticas"],
    image: "assets/images/Rasters_TIFF.png",
    imageSize: [1882, 852],
    documentCrop: [538, 816],
    alt: "Portada del estudio de aptitud territorial para un rastro TIF de abril de 2025.",
    url: "https://labpoliticas.hidalgo.gob.mx/data/products/documents/c9584655b1df26937219d95c31ec036d0fd809c3924d7026e913a058b229d781.pdf",
    unavailable: true
  },
  {
    id: "infografias",
    orden: null,
    title: "Hidalgo en números",
    year: "2024",
    category: "Publicaciones",
    description: "Colección de infografías que reúne datos estadísticos y geográficos de Hidalgo en distintas escalas territoriales.",
    features: [
      "Consulta por municipio, región, área metropolitana o estado.",
      "Descarga de infografías para cada ámbito geográfico."
    ],
    technologies: ["R", "Quarto", "dplyr", "Excel"],
    image: "assets/images/Infografias.png",
    imageSize: [1897, 877],
    mobileCrop: [430, 80, 990],
    alt: "Catálogo de infografías estatales, municipales, regionales y metropolitanas de Hidalgo.",
    url: "https://sigeh.hidalgo.gob.mx/pags/h_numeros.php",
    repository: "https://github.com/SIGEHgo/Infografias"
  }
];

// Datos iniciales para la primera ejecución del servidor y para la vista estática.
if (typeof module !== "undefined") module.exports = projects;
