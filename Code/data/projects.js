// En Inicio, los valores numéricos de orden van primero. Con null se respeta la secuencia del catálogo.
const projects = [
  {
    id: "biodiversidad",
    orden: 1,
    cover: "assets/covers/biodiversidad.webp",
    title: "Sistema Estatal de Biodiversidad",
    year: "2026",
    category: "Mapas",
    description: "El mapa reúne más de 82 mil avistamientos en Hidalgo para explorar dónde se concentran las especies y cuáles están en riesgo.",
    features: [
      "Búsqueda por nombre común o científico y filtros por familia y endemismo.",
      "Consulta de especies por categoría de riesgo de la NOM-059-SEMARNAT-2010.",
      "Mapa de calor y conteo de observaciones en el área seleccionada."
    ],
    technologies: ["JavaScript", "Leaflet", "Chart.js", "Papa Parse", "R"],
    image: "assets/images/Sistema Estatal de Biodiversidad.png",
    imageSize: [1912, 911],
    mobileCrop: [525, 150, 880],
    alt: "Mapa de Hidalgo con las mayores concentraciones de avistamientos en amarillo y rojo.",
    url: "https://sigeh.hidalgo.gob.mx/pags/sistema_estatal_biodiversidad/",
    repository: "https://github.com/SIGEHgo/Productos_Publicos/tree/main/COESBIOH"
  },
  {
    id: "riesgo-operacional",
    orden: 2,
    title: "Riesgo operacional en abonos SPEI",
    year: "2026",
    category: "Proyectos propios",
    description: "Con datos bancarios sintéticos, el tablero estima el costo de las demoras en abonos SPEI y compara tres escenarios de riesgo operacional.",
    features: [
      "Evolución mensual de los incidentes, los abonos demorados y el tiempo de resolución.",
      "Desglose del costo por causa y consulta de incidentes por folio.",
      "20,000 simulaciones por escenario para estimar el costo anual y sus percentiles 95 y 99."
    ],
    technologies: ["R", "Quarto", "JavaScript"],
    image: "assets/images/Riesgo-Operacional.png",
    imageSize: [2220, 1152],
    mobileCrop: [1310, 510, 800],
    alt: "Indicadores de abonos SPEI demorados en 2025, evolución mensual de los incidentes y costo por causa con datos sintéticos.",
    url: "https://eduardo-alanis-garcia.github.io/proyecto-riesgo-operacional/web/",
    repository: "https://github.com/Eduardo-Alanis-Garcia/proyecto-riesgo-operacional"
  },
  {
    id: "transporte",
    orden: 3,
    cover: "assets/covers/transporte.webp",
    title: "Rutas de transporte de Pachuca",
    year: "2025",
    category: "Aplicaciones",
    description: "La aplicación muestra qué rutas de transporte público conectan dos puntos de la zona metropolitana de Pachuca.",
    features: [
      "Selección de puntos mediante el buscador de lugares o directamente en el mapa.",
      "Consulta de rutas por clave y visualización del recorrido seleccionado."
    ],
    technologies: ["R", "Shiny", "Leaflet", "shinyMobile"],
    image: "assets/images/Rutas-ZMP.png",
    imageSize: [1910, 907],
    mobileCrop: [400, 95, 850],
    alt: "Rutas de transporte en azul sobre las calles de Pachuca y un marcador en el punto seleccionado.",
    url: "https://sigeh.hidalgo.gob.mx/coberturaTC/"
  },
  {
    id: "complejidad",
    orden: 4,
    title: "Complejidad económica",
    year: "2025",
    category: "Tableros",
    description: "El tablero compara la complejidad económica de los municipios de Hidalgo a partir del personal ocupado y del número de establecimientos.",
    features: [
      "Cálculo del índice con distintas ediciones del Directorio Estadístico Nacional de Unidades Económicas (DENUE).",
      "Serie histórica desde 2015 y desglose de las principales actividades del municipio seleccionado."
    ],
    technologies: ["Python", "Dash", "Plotly", "R"],
    image: "assets/images/Tablero-Complejidad.png",
    imageSize: [2080, 1063],
    mobileCrop: [959, 79, 620],
    alt: "Mapa del índice de complejidad económica, actividades con más personal en Mineral del Chico y serie histórica del municipio.",
    url: "https://sigeh.hidalgo.gob.mx/ice/",
    repository: "https://github.com/SIGEHgo/Complejidad_Economica"
  },
  {
    id: "cjmh",
    orden: 5,
    title: "Atención a la violencia de género",
    year: "2026",
    category: "Tableros",
    description: "Con datos del Centro de Justicia para las Mujeres de Hidalgo, el tablero compara el número de usuarias por colonia en seis municipios.",
    features: [
      "Consulta de cifras anuales y acumuladas de 2022 a 2025.",
      "Filtros por municipio, tipo de violencia y modalidad.",
      "Gráficas comparativas y fichas descargables por colonia."
    ],
    technologies: ["JavaScript", "Leaflet", "Chart.js", "jsPDF", "R"],
    image: "assets/images/CJMH.png",
    imageSize: [2160, 1110],
    mobileCrop: [628, 315, 910],
    alt: "Mapa por colonia de las usuarias del Centro de Justicia para las Mujeres en Pachuca de Soto en 2025.",
    url: "https://sigehgo.github.io/Productos_Publicos/Centro_Justicia_Mujeres/Centro_Justicia_Mujeres_CEIEGH/index.html",
    repository: "https://github.com/SIGEHgo/Productos_Publicos/tree/main/Centro_Justicia_Mujeres/Centro_Justicia_Mujeres_CEIEGH"
  },
  {
    id: "salud",
    orden: 6,
    title: "Acceso a servicios de salud",
    year: "2026",
    category: "Mapas",
    description: "El mapa estima el tiempo de traslado desde las localidades de Hidalgo hasta la unidad de salud más cercana según el nivel de atención.",
    features: [
      "Tiempos de acceso por área geoestadística básica (AGEB) y localidad rural.",
      "Filtros por nivel de atención y por unidades públicas o privadas."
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
    orden: 7,
    title: "Transporte en comunidades indígenas",
    year: "2026",
    category: "Mapas",
    description: "El mapa identifica las localidades indígenas de Hidalgo que tienen una ruta de transporte a menos de 500 metros y estima el tiempo de acceso a pie.",
    features: [
      "Modelo de accesibilidad que incorpora la pendiente, el uso del suelo y la red vial del INEGI.",
      "Fichas por localidad con población, distancia a la ruta y tiempo de caminata.",
      "Consulta de recorridos y descarga de datos por localidad y municipio."
    ],
    technologies: ["R", "Leaflet", "htmlwidgets"],
    image: "assets/images/Localidades-indigenas.png",
    imageSize: [2160, 1110],
    mobileCrop: [519, 310, 978],
    alt: "Rutas de transporte y ficha de El Palmar, en Santiago de Anaya, con distancias y tiempos de acceso a pie.",
    url: "https://sigeh.hidalgo.gob.mx/pags/transporte_com_indig/",
    repository: "https://github.com/SIGEHgo/Productos_Publicos/tree/main/Cobertura_Transporte_Comunidades_Indigenas"
  },
  {
    id: "siniestralidad",
    orden: 8,
    title: "Siniestralidad vial de 2019 a 2025",
    year: "2025",
    category: "Tableros",
    description: "El tablero vincula los registros del INEGI con un mapa de calor para identificar dónde y cuándo se concentran los siniestros viales en Hidalgo.",
    features: [
      "Gráficas por mes, día de la semana y hora que se actualizan al cambiar la zona del mapa.",
      "Selección de periodos desde las gráficas y consulta de cada siniestro al acercar el mapa."
    ],
    technologies: ["JavaScript", "Leaflet", "Chart.js", "R"],
    image: "assets/images/Siniestralidad.png",
    imageSize: [2188, 1119],
    mobileCrop: [133, 243, 624],
    alt: "Mapa de calor de siniestros viales en 2025 y gráficas por mes, día de la semana y hora.",
    url: "https://sigeh.hidalgo.gob.mx/pags/accidentes_vehiculares/",
    repository: "https://github.com/SIGEHgo/Accidentes_Mapa_publico"
  },
  {
    id: "copriseh",
    orden: 9,
    title: "Monitoreo sanitario de COPRISEH",
    year: "2026",
    category: "Tableros",
    description: "El tablero de COPRISEH permite localizar muestras con resultados fuera de norma y comparar 13 parámetros de monitoreo sanitario en Hidalgo.",
    features: [
      "Mapa de puntos de muestreo agrupados por ubicación y búsqueda por folio.",
      "Filtros por parámetro, procedencia, motivo de muestreo y municipio.",
      "Descarga de los registros seleccionados en Excel."
    ],
    technologies: ["JavaScript", "Leaflet", "SheetJS", "jsPDF", "R"],
    image: "assets/images/COPRISEH.png",
    imageSize: [2080, 1063],
    mobileCrop: [700, 227, 1000],
    alt: "Muestras agrupadas por ubicación en Hidalgo, con filtros por parámetro y un resumen de los resultados fuera de norma.",
    url: "https://sigehgo.github.io/Productos_Publicos/COPRISEH/",
    repository: "https://github.com/SIGEHgo/Productos_Publicos/tree/main/COPRISEH"
  },
  {
    id: "el-chico",
    orden: 10,
    title: "Pérdida de cobertura forestal en El Chico",
    year: "2026",
    category: "Mapas",
    description: "El mapa compara imágenes de 2020 y 2026 para localizar y clasificar la pérdida de cobertura forestal en el Parque Nacional El Chico, Hidalgo.",
    features: [
      "Divisor deslizante para observar el mismo sitio en ambos años.",
      "Tres niveles de deforestación con opacidad ajustable.",
      "Capas de cultivos, cuerpos de agua, escurrimientos y vías de comunicación."
    ],
    technologies: ["JavaScript", "Leaflet", "AWS", "R"],
    image: "assets/images/Deforestacion-El-Chico.png",
    imageSize: [2075, 1095],
    mobileCrop: [756, 180, 1030],
    alt: "Comparación de imágenes del Parque Nacional El Chico en 2020 y 2026 con las tres capas de deforestación activas.",
    url: "https://main.d2vwemh2cif5yq.amplifyapp.com/"
  },
  {
    id: "cuidado-animales",
    orden: null,
    title: "Cuidado de animales de compañía",
    year: "2026",
    category: "Mapas",
    description: "El mapa de Hidalgo reúne en una misma vista las veterinarias y las unidades de salud que atienden mordeduras de perro.",
    features: [
      "Búsqueda por municipio o localidad y agrupación de veterinarias por proximidad.",
      "Consulta del número de mordeduras y del porcentaje que representan entre los casos atendidos en cada unidad."
    ],
    technologies: ["R", "Leaflet", "htmlwidgets", "JavaScript"],
    image: "assets/images/Cuidado-Animales.png",
    imageSize: [2160, 1110],
    mobileCrop: [636, 238, 1025],
    alt: "Mapa de mordeduras de perro con marcadores de veterinarias individuales y agrupadas en el centro de Hidalgo.",
    url: "https://sigehgo.github.io/Productos_Publicos/Cuidado_Animales_Compa%C3%B1ia/",
    repository: "https://github.com/SIGEHgo/Productos_Publicos/tree/main/Cuidado_Animales_Compa%C3%B1ia"
  },
  {
    id: "mcdi-primer-semestre",
    orden: null,
    title: "Primer semestre de la MCDI",
    year: "2026",
    category: "Proyectos propios",
    description: "El repositorio reúne código, experimentos e informes de cuatro asignaturas de la Maestría en Ciencia de Datos e Información de INFOTEC.",
    features: [
      "Comparación en Julia de cinco algoritmos de ordenamiento con datos aleatorios y casi ordenados.",
      "Inferencia estadística y regresión en R, además de ejercicios de optimización matemática.",
      "Clasificación de textos en Python con TF-IDF y evaluación mediante una matriz de confusión."
    ],
    technologies: ["Python", "R", "Julia", "Quarto"],
    image: "assets/images/MCDI-Primer-Semestre.png",
    imageSize: [2400, 1200],
    alt: "Tiempo mediano de ejecución de cinco algoritmos de ordenamiento en arreglos casi ordenados de 4 a 512 elementos.",
    url: "https://github.com/Eduardo-Alanis-Garcia/MCDI_1er_Semestre",
    repository: "https://github.com/Eduardo-Alanis-Garcia/MCDI_1er_Semestre"
  },
  {
    id: "riesgos",
    orden: null,
    title: "Riesgos hidrometeorológicos",
    year: "2026",
    category: "Aplicaciones",
    description: "Al delimitar un área en el mapa de Hidalgo, la aplicación estima su población y muestra las afectaciones por fenómenos hidrometeorológicos.",
    features: [
      "Cruce de capas vectoriales y ráster con el área seleccionada.",
      "Consulta de localidades y caminos afectados, deslizamientos registrados y centros de acopio."
    ],
    technologies: ["R", "Shiny", "sf", "Leaflet"],
    image: "assets/images/Plataforma Mitigación Riesgos.png",
    imageSize: [2080, 1063],
    mobileCrop: [800, 188, 837],
    alt: "Área delimitada sobre el mapa de afectaciones de Hidalgo con la estimación de población dentro del rectángulo.",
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
    description: "El mapa de la Comisión Estatal del Agua y Alcantarillado integra datos de 2025 sobre cloro residual e infraestructura de desinfección en Hidalgo.",
    features: [
      "Comparación de los niveles de cloro residual libre por municipio.",
      "Ubicación de dosificadores de cloro, purificadoras y potabilizadores."
    ],
    technologies: ["Python", "Dash", "GeoPandas", "Leaflet", "R"],
    image: "assets/images/CEAA.png",
    imageSize: [2080, 1063],
    mobileCrop: [493, 130, 1150],
    alt: "Municipios de Hidalgo clasificados por nivel de cloro residual libre y ubicación de potabilizadores en azul.",
    url: "https://sigeh.hidalgo.gob.mx/ceaa/",
    repository: "https://github.com/SIGEHgo/CEEA_Ambos_Mapas"
  },
  {
    id: "movilidad",
    orden: null,
    title: "Hábitos de movilidad",
    year: "2025",
    category: "Tableros",
    description: "A partir de una encuesta, el tablero compara cómo se traslada al trabajo el personal del Gobierno de Hidalgo, cuánto tarda y cuánto gasta.",
    features: [
      "Mapa de zonas de trabajo y distribución de las personas encuestadas por dependencia.",
      "Medios de transporte, frecuencia de los viajes y gasto mensual.",
      "Comparación de horarios y tiempos de viaje de ida y vuelta."
    ],
    technologies: ["JavaScript", "Leaflet", "Chart.js", "R"],
    image: "assets/images/Habitos-Movilidad.png",
    imageSize: [2160, 1110],
    mobileCrop: [1524, 613, 618],
    alt: "Mapa y gráficas sobre medios de transporte, frecuencia de viajes, viajes intermedios y gasto mensual del personal encuestado.",
    url: "https://sigehgo.github.io/Habitos_movilidad/index.html",
    repository: "https://github.com/SIGEHgo/Habitos_movilidad"
  },
  {
    id: "carreteras",
    orden: null,
    title: "Accesibilidad carretera",
    year: "2025",
    category: "Aplicaciones",
    description: "Un modelo de grafos estima el tiempo mínimo para llegar a pie o por carretera al destino más cercano entre los puntos seleccionados.",
    features: [
      "Cálculo con la red vial de Hidalgo, las velocidades de circulación, el uso del suelo y la elevación.",
      "Selección de destinos en el mapa o mediante archivos vectoriales.",
      "Límite de tiempo configurable y descarga del mapa en formato TIFF."
    ],
    technologies: ["R", "Shiny", "sf", "Leaflet"],
    image: "assets/images/Accesibilidad-Carretera.png",
    imageSize: [1893, 901],
    mobileCrop: [42, 130, 800],
    alt: "Mapa de tiempos de acceso junto a una tabla de coordenadas y controles para descargar resultados.",
    url: "https://sigeh.hidalgo.gob.mx/accesibilidad_carretera/",
    repository: "https://github.com/SIGEHgo/Accesibilidad_a_puntos"
  },
  {
    id: "actividades",
    orden: null,
    title: "Actividades económicas de Hidalgo",
    year: "2025",
    category: "Tableros",
    description: "El tablero permite localizar los establecimientos de una actividad económica en Hidalgo y seguir los cambios en su distribución desde 2015.",
    features: [
      "Buscador de actividades y mapa de concentración de establecimientos.",
      "Línea de tiempo para comparar periodos o reproducir la evolución de la actividad seleccionada."
    ],
    technologies: ["Python", "Dash", "Leaflet", "R"],
    image: "assets/images/Actividades-Economicas.png",
    imageSize: [2080, 1063],
    mobileCrop: [464, 160, 1110],
    alt: "Concentración de agencias de cobranza y comunicaciones en Hidalgo en el primer periodo de 2026, con la serie desde 2015.",
    url: "https://sigeh.hidalgo.gob.mx/pags/actividades_economicas/"
  },
  {
    id: "mapa-vial",
    orden: null,
    title: "Uso y percepción de vialidades",
    year: "2025",
    category: "Mapas",
    description: "El mapa relaciona el volumen de viajes en automóvil con la percepción ciudadana sobre la calidad de las vialidades de Hidalgo.",
    features: [
      "Asignación de los trayectos de una semana de 2023 a la vía más cercana de la red del INEGI.",
      "Estimación de la percepción mediante densidad de kernel con 6,060 registros de la encuesta estatal de 2025.",
      "Correlación local de Pearson entre el uso y la valoración de la infraestructura vial."
    ],
    technologies: ["R", "Leaflet", "htmlwidgets"],
    image: "assets/images/Vialidades-Mayor-Transito.png",
    imageSize: [2160, 1110],
    mobileCrop: [645, 225, 1000],
    alt: "Mapa de correlación de Pearson entre el número de viajes y la percepción de las vialidades, con una escala de −1 a 1.",
    url: "https://sigehgo.github.io/Nivel-de-uso-y-percepcion-de-vialidades/Mapa_web_Correlaciones.html",
    repository: "https://github.com/SIGEHgo/Nivel-de-uso-y-percepcion-de-vialidades"
  },
  {
    id: "indicadores",
    orden: null,
    title: "Hidalgo en el contexto nacional",
    year: "2025",
    category: "Tableros",
    description: "El tablero permite comparar indicadores de Hidalgo, como los ingresos por remesas, con los de las demás entidades y seguir su evolución.",
    features: [
      "Búsqueda por tema con información sobre la fuente, la unidad de medida y la periodicidad.",
      "Mapa y gráfica de barras para comparar entidades en el periodo seleccionado.",
      "Serie histórica de Hidalgo con línea de tendencia."
    ],
    technologies: ["JavaScript", "Leaflet", "Chart.js", "R"],
    image: "assets/images/Tablero-Indicadores-Contexto-Nacional.png",
    imageSize: [2090, 1056],
    mobileCrop: [1054, 228, 1034],
    alt: "Ingresos por remesas en el tercer trimestre de 2026, con Hidalgo resaltado en el mapa de México y en la gráfica por entidad.",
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
    description: "El mapa muestra dónde se atienden más mordeduras de perro en Hidalgo y qué proporción representan entre los casos de cada unidad de salud.",
    features: [
      "Búsqueda por ubicación y ficha con el nombre del establecimiento y su municipio.",
      "Cambio entre cifras absolutas y porcentajes en un mapa de círculos proporcionales."
    ],
    technologies: ["R", "sf", "Leaflet"],
    image: "assets/images/Incidentes-Fauna-Feral-Mapa-Web.png",
    imageSize: [2160, 1110],
    mobileCrop: [481, 288, 682],
    alt: "Ficha de la unidad de salud de la colonia Cubitos, en Pachuca de Soto, con el número y el porcentaje de casos de mordeduras de perro.",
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
    description: "El mapa contrasta la prioridad de atención alimentaria de las localidades de Hidalgo con la ubicación y la cobertura de los comedores.",
    features: [
      "Clasificación en cuatro niveles de prioridad alimentaria, de nula a alta.",
      "Comparación de métodos de cálculo del índice, entre ellos la puntuación z y la clasificación por rangos.",
      "Superposición de las áreas de cobertura de los comedores."
    ],
    technologies: ["R", "Leaflet", "htmlwidgets"],
    image: "assets/images/Índice-Prioridad-Alimentaria-Mapa-Web.png",
    imageSize: [2100, 1140],
    mobileCrop: [766, 381, 922],
    alt: "Niveles de prioridad alimentaria de las localidades y zonas de cobertura de los comedores representadas con círculos azules.",
    url: "https://sigeh.hidalgo.gob.mx/pags/alimentario/",
    collaboration: true
  },
  {
    id: "ciudades-seguras",
    orden: null,
    title: "Ciudades más seguras en Hidalgo",
    year: "2026",
    category: "Publicaciones",
    description: "Guía técnica que contrasta los reportes al 911 con las carpetas de investigación para orientar la prevención del delito en Hidalgo.",
    features: [
      "Mapas de calor por categoría para las cinco macrorregiones y los 84 municipios.",
      "Identificación de las colonias y los horarios con más reportes en los municipios prioritarios.",
      "Estrategias de prevención y criterios para evaluar su aplicación."
    ],
    technologies: ["Mapas de calor", "Análisis espacial", "Estadística descriptiva", "R"],
    image: "assets/images/Ciudades-Seguras.png",
    imageSize: [2128, 1064],
    documentCrop: [554, 1020],
    alt: "Portada de la guía técnica para promover ciudades más seguras en Hidalgo, de agosto de 2026.",
    url: "https://labpoliticas.hidalgo.gob.mx/productos/guia-tecnica-para-promover-ciudades-mas-seguras-en-hidalgo-con-base-en-la-dinamica-del-delito/documento.pdf",
    collaboration: true
  },
  {
    id: "tula-tepeji",
    orden: null,
    title: "Inversión comercial en Tula-Tepeji",
    year: "2026",
    category: "Publicaciones",
    description: "Nota de inversión que evalúa el potencial del comercio minorista en Tula-Tepeji a partir del gasto de los hogares y la oferta comercial.",
    features: [
      "Comparación de la especialización y la complejidad económica de cuatro municipios.",
      "Selección de zonas según su conectividad vial, infraestructura y uso del suelo."
    ],
    technologies: ["Índice de Balassa", "Complejidad económica", "Análisis espacial", "R"],
    image: "assets/images/Inversion-Tula-Tepeji.png",
    imageSize: [2128, 1064],
    documentCrop: [554, 1020],
    alt: "Portada de la nota de inversión sobre la región Tula-Tepeji como destino comercial, de abril de 2026.",
    url: "https://labpoliticas.hidalgo.gob.mx/productos/nota-de-inversion-region-tula-tepeji/documento.pdf",
    collaboration: true
  },
  {
    id: "estudio-vial",
    orden: null,
    title: "Vialidades más transitadas de Hidalgo",
    year: "2025",
    category: "Publicaciones",
    description: "Estudio que relaciona los viajes por vialidad con la percepción ciudadana sobre el estado de las carreteras de Hidalgo para priorizar obras.",
    features: [
      "Análisis de 1,140,646 trayectos en automóvil registrados del 2 al 8 de octubre de 2023.",
      "Correlación espacial entre el uso de las vialidades y los resultados de una encuesta de 2025 en los 84 municipios.",
      "Índice de pertinencia de obras carreteras y análisis de sensibilidad."
    ],
    technologies: ["Análisis espacial", "Estadística descriptiva", "R"],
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
    description: "Estudio prospectivo que identifica sectores estratégicos en las 12 regiones de Hidalgo a partir de la especialización productiva municipal.",
    features: [
      "Índice de especialización municipal calculado con datos de empleo de los Censos Económicos de 2014 y 2019 del INEGI.",
      "Análisis de desafíos y oportunidades para fortalecer las cadenas productivas regionales."
    ],
    technologies: ["Índice de Balassa", "SCIAN", "Análisis estadístico", "R"],
    image: "assets/images/Análisis-Prospectivo-Desarrollo-Económico.png",
    imageSize: [1892, 852],
    documentCrop: [539, 816],
    alt: "Portada del análisis prospectivo del desarrollo económico de Hidalgo de junio de 2025.",
    url: "https://labpoliticas.hidalgo.gob.mx/data/products/documents/5ea42a943ecc6f36c70d21f86c5bd6083023d402661e9c801cf0f05d7f6b934d.pdf"
  },
  {
    id: "mujer-de-maiz",
    orden: null,
    title: "Mujer de Maíz",
    year: "2025",
    category: "Publicaciones",
    description: "Diagnóstico de la cobertura del programa Mujer de Maíz y del perfil socioeconómico de las mujeres indígenas que recibieron molinos en Hidalgo.",
    features: [
      "Comparación del padrón de beneficiarias con datos del Censo de Población y Vivienda 2020 del INEGI.",
      "Distribución de los 601 molinos entregados en 2024 en 269 localidades de 29 municipios."
    ],
    technologies: ["Estadística descriptiva", "Cartografía", "R"],
    image: "assets/images/Mujer-de-Maiz.png",
    imageSize: [2128, 1064],
    documentCrop: [554, 1020],
    alt: "Portada del diagnóstico de Mujer de Maíz, de junio de 2025, con una fotografía de la molienda de maíz.",
    url: "https://labpoliticas.hidalgo.gob.mx/productos/mujer-de-maiz/documento.pdf",
    collaboration: true
  },
  {
    id: "unidades-paisajisticas",
    orden: null,
    title: "Selección de unidades paisajísticas",
    year: "2025",
    category: "Publicaciones",
    description: "Estudio que delimita tres áreas de Hidalgo donde el pago por servicios ambientales podría favorecer la conservación del paisaje.",
    features: [
      "Clasificación del territorio en 15 grupos mediante un modelo de mezclas gaussianas.",
      "Selección de áreas según su extensión, continuidad geográfica y régimen de propiedad."
    ],
    technologies: ["Análisis espacial", "Mezclas gaussianas", "Ráster", "R"],
    image: "assets/images/Unidades-Paisajisticas.png",
    imageSize: [2128, 1064],
    documentCrop: [554, 1020],
    alt: "Portada del estudio sobre la selección de unidades paisajísticas para su protección, de abril de 2025.",
    url: "https://labpoliticas.hidalgo.gob.mx/productos/seleccion-de-unidades-paisajisticas-para-implementar-esquemas-de-proteccion-a-traves-de-certificados-ambientales/documento.pdf",
    collaboration: true
  },
  {
    id: "rastro-tif",
    orden: null,
    title: "Aptitud territorial para un rastro TIF",
    year: "2025",
    category: "Publicaciones",
    description: "Análisis espacial que identifica en Hidalgo 25 zonas de alta viabilidad para instalar un rastro Tipo Inspección Federal (TIF).",
    features: [
      "Evaluación de la producción bovina y porcina, la capacidad de sacrificio, el uso del suelo y el acceso a servicios.",
      "Ponderación de criterios mediante comparaciones por pares y combinación de capas ráster."
    ],
    technologies: ["Análisis multicriterio", "Ráster", "Jerarquías analíticas", "R"],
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
    description: "Colección de infografías que reúne indicadores de población, salud, vivienda y economía para comparar los territorios de Hidalgo.",
    features: [
      "Cálculo de porcentajes sobre población, empleo y vivienda a partir de datos municipales.",
      "Consulta y descarga de fichas municipales, regionales, metropolitanas y estatales."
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
